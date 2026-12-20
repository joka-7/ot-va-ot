"""Loading and indexing the Tanakh corpus.

The corpus lives in ``data/tanakh.json.gz``, committed to the repository and
built by ``scripts/build_dataset.py``. It is read once at process start, kept in
memory, and never refetched — the running application makes no network calls.
"""

from __future__ import annotations

import functools
import gzip
import json
from pathlib import Path
from typing import Any

from .hebrew import he_number, normalize, words

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "tanakh.json.gz"


class ScopeError(LookupError):
    """A scope that names no section or book; ``code`` is the stable API error code."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


class Verse:
    """A single verse, with its normalized forms precomputed.

    ``index`` is the verse's position in the whole corpus, in canonical order.
    Two verses are adjacent when their indexes differ by one *and* they share a
    ``book_index`` — which lets a pair span a chapter boundary (genuinely the
    next verse) while never spanning the seam between two books.
    """

    __slots__ = (
        "book",
        "book_en",
        "book_fr",
        "book_index",
        "chapter",
        "chapter_he",
        "first",
        "index",
        "last",
        "letters",
        "number",
        "rashi",
        "ref",
        "section",
        "text",
        "verse_he",
        "word_list",
        "word_set",
    )

    def __init__(
        self,
        index: int,
        book_index: int,
        book: str,
        book_en: str,
        book_fr: str,
        section: str,
        chapter: int,
        number: int,
        text: str,
        rashi: str = "",
    ):
        self.index = index
        self.book_index = book_index
        self.book = book
        self.book_en = book_en
        self.book_fr = book_fr
        self.section = section
        self.chapter = chapter
        self.number = number
        self.text = text
        # Rashi's commentary on this verse, already joined and HTML-cleaned at
        # build time (see scripts/build_dataset.py); empty when he wrote
        # nothing on it, which is true of well over a third of the Tanakh.
        self.rashi = rashi
        # Gematria forms, precomputed once: the Hebrew-locale UI shows these
        # rather than Arabic numerals, and the traditional citation format
        # (used for copy-to-clipboard) always uses them regardless of locale.
        self.chapter_he = he_number(chapter)
        self.verse_he = he_number(number)
        self.ref = f"{book} {self.chapter_he}:{self.verse_he}"

        # Normalized forms, computed once at startup so that searching is cheap.
        self.letters = normalize(text)
        self.first = self.letters[0] if self.letters else ""
        self.last = self.letters[-1] if self.letters else ""
        self.word_list = tuple(words(text))
        self.word_set = frozenset(self.word_list)


class Corpus:
    """The full Tanakh plus the indexes the search relies on."""

    def __init__(self, dataset: dict[str, Any]):
        self.source: str = dataset["source"]
        self.version: str = dataset["version"]
        self.license: str = dataset["license"]

        self.verses: list[Verse] = []
        self.books: list[dict[str, Any]] = []
        # (book_index, chapter) -> the half-open range of verse indexes it covers, and
        # the chapters in reading order: what the reader needs to serve one chapter
        # and to find the chapters on either side of it.
        self.chapter_spans: dict[tuple[int, int], tuple[int, int]] = {}
        self.chapter_order: list[tuple[int, int]] = []

        for book_index, book in enumerate(dataset["books"]):
            self.books.append(
                {
                    "he": book["he"],
                    "en": book["en"],
                    "fr": book["fr"],
                    "section": book["sectionHe"],
                    "chapters": len(book["chapters"]),
                }
            )
            # "rashi" is missing from a dataset built before this field existed --
            # fall back to no commentary anywhere rather than fail to load.
            rashi_book = book.get("rashi")
            for chapter_number, chapter in enumerate(book["chapters"], start=1):
                rashi_chapter = rashi_book[chapter_number - 1] if rashi_book else None
                first_verse = len(self.verses)
                for verse_number, text in enumerate(chapter, start=1):
                    rashi = rashi_chapter[verse_number - 1] if rashi_chapter else ""
                    self.verses.append(
                        Verse(
                            index=len(self.verses),
                            book_index=book_index,
                            book=book["he"],
                            book_en=book["en"],
                            book_fr=book["fr"],
                            section=book["sectionHe"],
                            chapter=chapter_number,
                            number=verse_number,
                            text=text,
                            rashi=rashi,
                        )
                    )
                self.chapter_spans[(book_index, chapter_number)] = (first_verse, len(self.verses))
                self.chapter_order.append((book_index, chapter_number))

        # Index 1: verses grouped by their (first letter, last letter) pair.
        # This is the primary custom, so it must be an O(1) lookup.
        self.by_letter_pair: dict[tuple[str, str], list[int]] = {}
        # Index 2: verses containing a given word, for exact-word name matches.
        self.by_word: dict[str, list[int]] = {}

        for verse in self.verses:
            if verse.letters:
                self.by_letter_pair.setdefault((verse.first, verse.last), []).append(verse.index)
            for word in verse.word_set:
                self.by_word.setdefault(word, []).append(verse.index)

    def __len__(self) -> int:
        return len(self.verses)

    def book_indexes(self, scope: str) -> frozenset[int] | None:
        """The books a search is limited to.

        Args:
            scope: A section (``תורה``, ``נביאים``, ``כתובים``) or one book, by Hebrew name;
                empty for the whole Tanakh.

        Returns:
            The indexes into ``books`` of the books in scope, or ``None`` for all of them.

        Raises:
            ScopeError: With code ``unknown_scope`` if it names neither a section nor a book.
        """
        scope = scope.strip()
        if not scope:
            return None
        chosen = frozenset(
            index for index, book in enumerate(self.books) if scope in (book["section"], book["he"])
        )
        if not chosen:
            raise ScopeError("unknown_scope")
        return chosen

    def letter_matches(self, first: str, last: str) -> list[int]:
        """Verse indexes whose first and last letters match the given pair."""
        return self.by_letter_pair.get((first, last), [])

    def exact_word_matches(self, name: str) -> list[int]:
        """Verse indexes containing ``name`` as a standalone word."""
        return self.by_word.get(name, [])

    def partial_word_matches(self, name: str) -> list[int]:
        """Verse indexes where ``name`` appears inside a longer word.

        Covers attached prefixes (ו, ה, ב, כ, ל, מ, ש) and suffixes. Verses that
        already contain the name as a standalone word are excluded, so the two
        tiers never overlap. A linear scan is fast enough here — roughly 230k
        short substring checks, a few milliseconds — and avoids carrying a
        suffix index for a secondary result group.
        """
        exact = set(self.exact_word_matches(name))
        return [
            verse.index
            for verse in self.verses
            if verse.index not in exact and any(name in word for word in verse.word_set)
        ]

    def phrase_matches(self, name_words: tuple[str, ...], partial: bool) -> list[int]:
        """Verse indexes where ``name_words`` stand one after another, for a name of several words.

        With ``partial`` false each must be a whole word, as in ``exact_word_matches``. With it
        true each may sit inside a longer word (an attached prefix or suffix), and verses that
        already hold the whole-word run are left out, so the two tiers never overlap.
        """
        if not partial:
            candidates = self.by_word.get(name_words[0], [])
            return [i for i in candidates if _has_run(self.verses[i].word_list, name_words, False)]
        exact = set(self.phrase_matches(name_words, partial=False))
        return [
            verse.index
            for verse in self.verses
            if verse.index not in exact and _has_run(verse.word_list, name_words, True)
        ]

    def neighbour(self, verse: Verse, offset: int) -> Verse | None:
        """The verse ``offset`` positions away, if it is in the same book."""
        target = verse.index + offset
        if not 0 <= target < len(self.verses):
            return None
        candidate = self.verses[target]
        return candidate if candidate.book_index == verse.book_index else None


def _has_run(verse_words: tuple[str, ...], name_words: tuple[str, ...], inside: bool) -> bool:
    """True if ``name_words`` occur one after another in ``verse_words``.

    With ``inside`` each name word may be part of the verse word in its place; without it the
    two must be equal.
    """
    span = len(name_words)
    return any(
        all(
            (wanted in verse_words[start + k]) if inside else (wanted == verse_words[start + k])
            for k, wanted in enumerate(name_words)
        )
        for start in range(len(verse_words) - span + 1)
    )


@functools.lru_cache(maxsize=1)
def load_corpus(path: Path | None = None) -> Corpus:
    """Load and index the corpus. Cached, so this only happens once per process."""
    with gzip.open(path or DATA_PATH, "rt", encoding="utf-8") as handle:
        return Corpus(json.load(handle))
