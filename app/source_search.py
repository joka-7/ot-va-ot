"""Word and phrase search inside Rashi and the commentaries.

``phrase.py`` searches the verses. This searches the text written *on* the verses, so
a word can be found where a commentator uses it. It is built to stay small enough for a
512MB host: a source is indexed as one string of normalized words per comment (the
text itself is not kept -- it is read back from its archive only for the results shown),
and a source is indexed the first time it is searched, not at boot.

Only Hebrew commentaries on the verses can be searched. Midrashim are shown in their own
block rather than under a verse, and Rav Hirsch is in English, so neither is offered.
"""

from __future__ import annotations

import re
import threading
from collections.abc import Iterator, Mapping, Sequence
from dataclasses import dataclass
from typing import Protocol

from .commentary import KNOWN_COMMENTARIES, CommentaryStore, CommentaryStores
from .corpus import Corpus, Verse
from .hebrew import word_spans, words
from .phrase import (
    PhraseQuery,
    QueryWord,
    inside_word_source,
    match_highlights,
    matched_word_indexes,
)
from .search import Highlight, Payload

SEARCH_SOURCES_ENV = "ENABLED_SEARCH_SOURCES"
RASHI_ID = "rashi"

# An excerpt shows this many words either side of the match, and never more than
# MAX_EXCERPT_WORDS after the first match, so a comment on a common word stays readable.
CONTEXT_WORDS = 12
MAX_CONTEXT_WORDS = 50
MAX_EXCERPT_WORDS = 60

# Matches returned per source. A comment is read back from its archive and split into
# words for every match shown, which is what a search of many sources spends its time on;
# the total is always reported, so the page can say "25 of 311".
MAX_SOURCE_MATCHES = 25

_TAG = re.compile(r"<[^>]*>")


class SourceError(LookupError):
    """A search request that cannot be served; ``code`` is the stable API error code."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


class SourceConfigError(RuntimeError):
    """``ENABLED_SEARCH_SOURCES`` names something that cannot be searched."""


@dataclass(frozen=True)
class SearchSource:
    """Who a searchable source is, as the API names it."""

    id: str
    he: str
    en: str
    fr: str

    def as_dict(self) -> dict[str, str]:
        """The JSON shape of one entry in ``GET /api/books``'s ``searchSources``."""
        return {"id": self.id, "he": self.he, "en": self.en, "fr": self.fr}


class TextSource(Protocol):
    """What a source must offer for its text to be searched."""

    @property
    def info(self) -> SearchSource:
        """Who it is."""
        ...

    def units(self) -> Iterator[tuple[int, str]]:
        """Each comment as ``(index of the verse it is on, its text)``."""
        ...

    def text(self, verse_index: int) -> str:
        """The comment on one verse, as it is stored."""
        ...


class RashiSource:
    """Rashi, whose text sits in the corpus beside the verses."""

    info = SearchSource(RASHI_ID, "רש״י", "Rashi", "Rashi")

    def __init__(self, corpus: Corpus):
        self._corpus = corpus

    def units(self) -> Iterator[tuple[int, str]]:
        """Each verse Rashi wrote on, with his text."""
        return ((verse.index, verse.rashi) for verse in self._corpus.verses if verse.rashi)

    def text(self, verse_index: int) -> str:
        """Rashi on one verse (empty if he wrote nothing)."""
        return self._corpus.verses[verse_index].rashi


class CommentarySource:
    """A display-only commentary, read a book at a time from its archive."""

    def __init__(self, corpus: Corpus, store: CommentaryStore):
        self._corpus = corpus
        self._store = store
        self.info = SearchSource(store.info.id, store.info.he, store.info.en, store.info.fr)

    def units(self) -> Iterator[tuple[int, str]]:
        """Each comment with the verse it is on; text past a chapter's last verse is dropped."""
        for book_index, book in enumerate(self._corpus.books):
            stored = self._store.book(book["en"])
            if stored is None:
                continue
            for chapter, comments in enumerate(stored.chapters, start=1):
                span = self._corpus.chapter_spans.get((book_index, chapter))
                if span is None:
                    continue
                first, end = span
                for number, text in enumerate(comments, start=1):
                    if text and first + number - 1 < end:
                        yield first + number - 1, text

    def text(self, verse_index: int) -> str:
        """The comment on one verse (empty if it has none)."""
        verse = self._corpus.verses[verse_index]
        stored = self._store.book(verse.book_en)
        if stored is None or verse.chapter > len(stored.chapters):
            return ""
        comments = stored.chapters[verse.chapter - 1]
        return comments[verse.number - 1] if verse.number <= len(comments) else ""


class SourceIndex:
    """One source's comments as normalized words, one string per comment."""

    def __init__(self, source: TextSource):
        """Index every comment of a source.

        Args:
            source: The text to index; only its words are kept.
        """
        self.source = source
        indexed = [(verse_index, " ".join(words(text))) for verse_index, text in source.units()]
        kept = [(verse_index, forms) for verse_index, forms in indexed if forms]
        self.verse_indexes: tuple[int, ...] = tuple(verse_index for verse_index, _ in kept)
        self.forms: tuple[str, ...] = tuple(forms for _, forms in kept)


def _unpointed(query: PhraseQuery) -> PhraseQuery:
    """The query with its niqqud dropped: commentary text is compared on letters alone."""
    return PhraseQuery(
        raw=query.raw,
        words=tuple(QueryWord(word.plain, None) for word in query.words),
        ordered=query.ordered,
    )


def _excerpt(
    text: str,
    plain_words: Sequence[str],
    query: PhraseQuery,
    matched: list[int],
    partial: bool,
    before_words: int,
    after_words: int,
) -> tuple[str, list[Highlight], bool, bool]:
    """The part of a comment around its first match, with highlights inside it.

    ``before_words`` and ``after_words`` are how many words of the comment to keep on each side.

    Returns:
        The excerpt, its highlights (offsets into the excerpt), and whether text was
        cut off before and after it.
    """
    spans = word_spans(text)
    highlights = match_highlights(text, plain_words, query, matched, plain_words, partial, spans)
    low = max(0, matched[0] - before_words)
    high = min(len(spans) - 1, matched[-1] + after_words, matched[0] + MAX_EXCERPT_WORDS)
    start, end = spans[low].start, spans[high].end
    inside = [
        {
            **highlight,
            "start": int(highlight["start"]) - start,
            "end": int(highlight["end"]) - start,
        }
        for highlight in highlights
        if int(highlight["start"]) >= start and int(highlight["end"]) <= end
    ]
    return text[start:end], inside, low > 0, high < len(spans) - 1


def _match(
    verse: Verse,
    comment: str,
    plain_words: Sequence[str],
    query: PhraseQuery,
    matched: list[int],
    partial: bool,
    before_words: int,
    after_words: int,
) -> Payload:
    text = _TAG.sub(" ", comment)
    excerpt, highlights, cut_before, cut_after = _excerpt(
        text, plain_words, query, matched, partial, before_words, after_words
    )
    return {
        "book": {"he": verse.book, "en": verse.book_en, "fr": verse.book_fr},
        "chapter": verse.chapter,
        "verse": verse.number,
        "chapterHe": verse.chapter_he,
        "verseHe": verse.verse_he,
        "ref": verse.ref,
        "text": excerpt,
        "highlights": highlights,
        "cutBefore": cut_before,
        "cutAfter": cut_after,
        "partial": partial,
    }


def _inside_patterns(needed: Sequence[str]) -> list[re.Pattern[str]]:
    """One pattern per query word, matching it as a word with prefix letters and a short ending."""
    return [re.compile(f"(?<![^ ]){inside_word_source(word)}(?![^ ])") for word in needed]


def _in_a_row(forms: str, patterns: Sequence[re.Pattern[str]]) -> bool:
    """Whether the words fit ``patterns`` one after another, each in its own word of ``forms``."""
    tokens = forms.split(" ")
    return any(
        all(
            pattern.fullmatch(token)
            for pattern, token in zip(patterns, tokens[start:], strict=False)
        )
        for start in range(len(tokens) - len(patterns) + 1)
    )


def _tier_of(
    forms: str, query: PhraseQuery, phrase: str, inside: Sequence[re.Pattern[str]]
) -> int | None:
    """Which tier a comment belongs to: ``0`` whole words, ``1`` inside words, else ``None``.

    The same answer :func:`matched_word_indexes` gives, from string checks that run in C:
    it is asked about every comment that passes the substring filter, so it must be cheap.
    """
    padded = f" {forms} "
    if query.ordered:
        if f" {phrase} " in padded:
            return 0
        return 1 if _in_a_row(forms, inside) else None
    if all(f" {word.plain} " in padded for word in query.words):
        return 0
    return 1 if all(pattern.search(forms) for pattern in inside) else None


def search_source(
    corpus: Corpus,
    index: SourceIndex,
    query: PhraseQuery,
    limit: int,
    books: frozenset[int] | None = None,
    before_words: int = CONTEXT_WORDS,
    after_words: int = CONTEXT_WORDS,
) -> Payload:
    """Find the comments containing the query, whole-word matches before partial ones.

    Args:
        corpus: The Tanakh, to say which verse each comment is on.
        index: The source to search.
        query: The validated query; its niqqud is ignored.
        limit: The most matches to return (at most ``MAX_SOURCE_MATCHES``); the total
            is always reported.
        books: Indexes into ``corpus.books`` to search (``Corpus.book_indexes``); all if ``None``.
        before_words: Words of the comment to show before the match (at most ``MAX_CONTEXT_WORDS``).
        after_words: Words of the comment to show after the match (at most ``MAX_CONTEXT_WORDS``).
    """
    limit = min(limit, MAX_SOURCE_MATCHES)
    before_words = min(before_words, MAX_CONTEXT_WORDS)
    after_words = min(after_words, MAX_CONTEXT_WORDS)
    plain_query = _unpointed(query)
    needed = [word.plain for word in plain_query.words]
    phrase = " ".join(needed)
    inside = _inside_patterns(needed)
    tiers: tuple[list[int], list[int]] = ([], [])
    for verse_index, forms in zip(index.verse_indexes, index.forms, strict=True):
        if all(word in forms for word in needed):
            if books is not None and corpus.verses[verse_index].book_index not in books:
                continue
            tier = _tier_of(forms, plain_query, phrase, inside)
            if tier is not None:
                tiers[tier].append(verse_index)

    shown = [(verse_index, False) for verse_index in tiers[0]]
    shown += [(verse_index, True) for verse_index in tiers[1]]
    matches = []
    for verse_index, partial in shown[:limit]:
        comment = index.source.text(verse_index)
        plain_words = words(_TAG.sub(" ", comment))
        matched = matched_word_indexes(plain_query, plain_words, plain_words, partial=partial)
        matches.append(
            _match(
                corpus.verses[verse_index],
                comment,
                plain_words,
                plain_query,
                matched,
                partial,
                before_words,
                after_words,
            )
        )
    return {
        "source": index.source.info.as_dict(),
        "total": len(shown),
        "exact": len(tiers[0]),
        "matches": matches,
    }


class SourceIndexes:
    """The enabled searchable sources, each indexed the first time it is searched."""

    def __init__(self, sources: Sequence[TextSource]):
        """Register sources without reading any of them.

        Raises:
            SourceConfigError: If a source is listed twice.
        """
        ids = [source.info.id for source in sources]
        if len(set(ids)) != len(ids):
            raise SourceConfigError("a search source is listed more than once")
        self._sources = {source.info.id: source for source in sources}
        self._built: dict[str, SourceIndex] = {}
        self._lock = threading.Lock()

    @classmethod
    def from_environ(
        cls, environ: Mapping[str, str], corpus: Corpus, stores: CommentaryStores
    ) -> SourceIndexes:
        """Build the registry from ``ENABLED_SEARCH_SOURCES`` (comma-separated ids).

        Unset or empty means none: text search then covers the Tanakh alone, as before.
        Every indexed source stays in memory, so list only what the host has room for
        (``docs/HLD.md`` has the measured cost of each).

        Raises:
            SourceConfigError: If an id is unknown, not searchable, listed twice, or names
                a commentary that ``ENABLED_COMMENTARIES`` does not serve.
        """
        ids = [part.strip() for part in environ.get(SEARCH_SOURCES_ENV, "").split(",")]
        ids = [source_id for source_id in ids if source_id]
        searchable = {
            info.id
            for info in KNOWN_COMMENTARIES
            if info.kind == "commentary" and info.lang == "he"
        }
        unknown = [i for i in ids if i != RASHI_ID and i not in searchable]
        if unknown:
            raise SourceConfigError(
                f"{SEARCH_SOURCES_ENV} names sources that cannot be searched {unknown}; "
                f"known: {sorted(searchable | {RASHI_ID})}"
            )
        served = {info.id for info in stores.infos()}
        missing = [i for i in ids if i != RASHI_ID and i not in served]
        if missing:
            raise SourceConfigError(
                f"{SEARCH_SOURCES_ENV} names commentaries not served: {missing}"
            )
        sources: list[TextSource] = [
            RashiSource(corpus) if i == RASHI_ID else CommentarySource(corpus, stores.store(i))
            for i in ids
        ]
        return cls(sources)

    def infos(self) -> list[SearchSource]:
        """The enabled sources, in configured order."""
        return [source.info for source in self._sources.values()]

    def get(self, source_id: str) -> SourceIndex:
        """A source's index, built on first use.

        Raises:
            SourceError: With code ``unknown_source`` if it is not enabled.
        """
        source = self._sources.get(source_id)
        if source is None:
            raise SourceError("unknown_source")
        with self._lock:
            if source_id not in self._built:
                self._built[source_id] = SourceIndex(source)
            return self._built[source_id]
