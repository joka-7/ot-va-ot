"""Search in the English translation of the Tanakh, through an index kept in a file on disk.

The translation (``data/tanakh.en.zip``, see ``app/tanakh_translation.py``) is lined up with the
Hebrew verses. This module builds, from it, one SQLite full-text (FTS5) file and asks it which
verses hold some words. The index is read from disk by each query and never held in memory, so
it costs the server almost nothing but disk. It is built on first use, kept in a cache
directory, and rebuilt when the archive changes.
"""

from __future__ import annotations

import contextlib
import os
import re
import sqlite3
import tempfile
import threading
from collections.abc import Iterable
from pathlib import Path

from .corpus import Corpus
from .search import Highlight
from .tanakh_translation import DEFAULT_PATH, TanakhTranslation

WORD = re.compile(r"[A-Za-z0-9]+(?:'[A-Za-z]+)?")
SCHEMA_VERSION = 1


class EnglishSearchError(Exception):
    """The English index cannot be built or read; the message says why."""


def query_words(raw: str) -> tuple[str, ...]:
    """The words of an English query, lower-cased; punctuation and quotes are dropped."""
    return tuple(word.lower() for word in WORD.findall(raw))


def _stem(word: str) -> str:
    # A word of the query matches a word of the text that starts with these letters, which is how
    # a stemmed match ("loves" for "love") is found again to be shown.
    return word[: max(3, len(word) - 2)]


def english_highlights(text: str, words: tuple[str, ...], ordered: bool) -> list[Highlight]:
    """Where the query is in an English verse.

    Args:
        text: The verse's English.
        words: The query's words.
        ordered: Whether the words must follow one another, as a phrase; otherwise every word
            of the verse that is one of the query's is marked.

    Returns:
        Non-overlapping highlights, in order; none where the query is not found.
    """
    stems = [_stem(word) for word in words]
    spans = [(m.start(), m.end(), m.group().lower()) for m in WORD.finditer(text)]
    if not ordered:
        return [
            {"start": start, "end": end, "kind": "match"}
            for start, end, word in spans
            if any(word.startswith(stem) for stem in stems)
        ]
    found: list[Highlight] = []
    at = 0
    while at + len(stems) <= len(spans):
        window = spans[at : at + len(stems)]
        if all(word.startswith(stem) for (_, _, word), stem in zip(window, stems, strict=True)):
            found.append({"start": window[0][0], "end": window[-1][1], "kind": "match"})
            at += len(stems)
        else:
            at += 1
    return found


def _match_expression(words: tuple[str, ...], ordered: bool) -> str:
    # Each word is quoted so that nothing a visitor types can be read as FTS5 syntax.
    if ordered:
        return '"' + " ".join(words) + '"'
    return " AND ".join(f'"{word}"' for word in words)


class EnglishSearchIndex:
    """A word-and-phrase search over the English of the Tanakh, backed by a file."""

    def __init__(
        self,
        translation: TanakhTranslation,
        archive: Path = DEFAULT_PATH,
        cache_dir: Path | None = None,
    ):
        """Say where the translation is and where the index file is kept; builds nothing yet.

        Args:
            translation: The English, read a verse at a time when the index is built.
            archive: The translation's archive, whose size and date say when to rebuild.
            cache_dir: Where the index file lives; the system's temporary directory by default.
        """
        self._translation = translation
        self._archive = archive
        directory = cache_dir if cache_dir is not None else Path(tempfile.gettempdir())
        self._path = directory / "ot-va-ot-en.sqlite"
        self._lock = threading.Lock()
        self._ready = False

    @property
    def available(self) -> bool:
        """Whether there is a translation to search."""
        return self._translation.available and self._archive.is_file()

    def _stamp(self) -> str:
        stat = self._archive.stat()
        return f"{SCHEMA_VERSION}:{stat.st_size}:{stat.st_mtime_ns}"

    def _is_current(self) -> bool:
        if not self._path.is_file():
            return False
        try:
            with (
                contextlib.closing(sqlite3.connect(f"file:{self._path}?mode=ro", uri=True)) as db,
                db,
            ):
                row = db.execute("SELECT value FROM meta WHERE key = 'stamp'").fetchone()
        except sqlite3.Error:
            return False
        return bool(row) and row[0] == self._stamp()

    def _build(self, corpus: Corpus) -> None:
        partial = self._path.with_suffix(f".{os.getpid()}.part")
        try:
            self._path.parent.mkdir(parents=True, exist_ok=True)
            partial.unlink(missing_ok=True)
            with contextlib.closing(sqlite3.connect(partial)) as db, db:
                db.execute("CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
                db.execute(
                    "CREATE TABLE verse (id INTEGER PRIMARY KEY, book_index INTEGER NOT NULL)"
                )
                db.execute(
                    "CREATE VIRTUAL TABLE fts USING fts5(text, content='',"
                    " tokenize='porter unicode61 remove_diacritics 2')"
                )
                for verse in corpus.verses:
                    english = self._translation.verse(verse.book_en, verse.chapter, verse.number)
                    if not english:
                        continue
                    db.execute("INSERT INTO verse VALUES (?, ?)", (verse.index, verse.book_index))
                    db.execute(
                        "INSERT INTO fts (rowid, text) VALUES (?, ?)", (verse.index, english)
                    )
                db.execute("INSERT INTO meta VALUES ('stamp', ?)", (self._stamp(),))
            os.replace(partial, self._path)
        except (OSError, sqlite3.Error, ValueError) as exc:
            with contextlib.suppress(OSError):
                partial.unlink(missing_ok=True)
            raise EnglishSearchError(repr(exc)) from exc

    def _ensure(self, corpus: Corpus) -> None:
        if self._ready:
            return
        with self._lock:
            if not self._ready:
                if not self._is_current():
                    self._build(corpus)
                self._ready = True

    def search(
        self,
        corpus: Corpus,
        words: tuple[str, ...],
        ordered: bool,
        books: Iterable[int] | None,
        limit: int,
    ) -> tuple[int, list[int]]:
        """The verses whose English holds ``words``, in canonical order.

        Args:
            corpus: The Tanakh the translation is lined up with (needed to build the index).
            words: The query's words, from :func:`query_words`; a word matches its other forms.
            ordered: Whether the words must follow one another; otherwise all must be present.
            books: Indexes into ``corpus.books`` to search, or ``None`` for all.
            limit: The most verses to return.

        Returns:
            How many verses match, and the indexes (``Verse.index``) of the first ``limit``.

        Raises:
            EnglishSearchError: If the index cannot be built or read.
        """
        if not words or not self.available:
            return 0, []
        self._ensure(corpus)
        where = "fts MATCH ?"
        args: list[object] = [_match_expression(words, ordered)]
        if books is not None:
            chosen = sorted(books)
            where += f" AND verse.book_index IN ({','.join('?' * len(chosen))})"
            args += chosen
        join = "FROM fts JOIN verse ON verse.id = fts.rowid"
        try:
            with (
                contextlib.closing(sqlite3.connect(f"file:{self._path}?mode=ro", uri=True)) as db,
                db,
            ):
                db.execute("PRAGMA cache_size = -2000")
                total = db.execute(f"SELECT count(*) {join} WHERE {where}", args).fetchone()[0]
                rows = db.execute(
                    f"SELECT verse.id {join} WHERE {where} ORDER BY verse.id LIMIT ?",
                    [*args, limit],
                ).fetchall()
        except sqlite3.Error as exc:
            raise EnglishSearchError(repr(exc)) from exc
        return total, [row[0] for row in rows]
