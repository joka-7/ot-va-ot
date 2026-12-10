"""The English translation of the Tanakh, read a book at a time.

``scripts/build_tanakh_english.py`` writes ``data/tanakh.en.zip``: a member per book, its chapters
lined up with the Hebrew's verses. The Hebrew keeps coming from ``data/tanakh.json.gz``; this holds
the English alone, so a book the archive lacks is simply shown in Hebrew.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from .commentary import DATA_DIR, DEFAULT_CACHE_SIZE, BookArchive

DEFAULT_PATH = DATA_DIR / "tanakh.en.zip"


@dataclass(frozen=True)
class TranslatedChapter:
    """One chapter's English, a string for each Hebrew verse, empty where there is none."""

    license: str
    verses: tuple[str, ...]

    def as_dict(self) -> dict[str, object]:
        """The chapter as the API sends it."""
        return {"license": self.license, "verses": list(self.verses)}


class TanakhTranslation:
    """The books that have an English translation, and a reader of their chapters."""

    def __init__(self, path: Path = DEFAULT_PATH, cache_size: int = DEFAULT_CACHE_SIZE):
        """Open the archive, if there is one.

        Args:
            path: The archive; with no file there nothing is translated.
            cache_size: How many books to keep in memory.
        """
        self._archive = BookArchive(path, cache_size) if path.is_file() else None

    def chapter(self, book_en: str, chapter: int, verse_count: int) -> TranslatedChapter | None:
        """The English of one chapter, or ``None`` if there is none.

        Args:
            book_en: The book's English name.
            chapter: The chapter number, from 1.
            verse_count: How many verses the Hebrew chapter has; the English is cut or padded to it.
        """
        stored = self._archive.book(book_en) if self._archive else None
        if stored is None or not 1 <= chapter <= len(stored.chapters) or stored.license is None:
            return None
        verses = list(stored.chapters[chapter - 1][:verse_count])
        verses += [""] * (verse_count - len(verses))
        return TranslatedChapter(stored.license, tuple(verses))

    def verse(self, book_en: str, chapter: int, number: int) -> str:
        """The English of one verse.

        Args:
            book_en: The book's English name.
            chapter: The chapter number, from 1.
            number: The verse number, from 1.

        Returns:
            The verse's English, or an empty string where the translation has none.
        """
        stored = self._archive.book(book_en) if self._archive else None
        if stored is None or not 1 <= chapter <= len(stored.chapters):
            return ""
        verses = stored.chapters[chapter - 1]
        return verses[number - 1] if 1 <= number <= len(verses) else ""

    @property
    def available(self) -> bool:
        """Whether there is a translation at all."""
        return self._archive is not None
