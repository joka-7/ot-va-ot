"""Tests for static/section-titles.json: the titles above the sections of a chapter."""

import json
from pathlib import Path

import pytest

from app.corpus import load_corpus

TITLES_FILE = Path(__file__).resolve().parent.parent / "static" / "section-titles.json"
MAX_TITLE_LENGTH = 45
TITLES: dict[str, dict[str, dict[str, str]]] = json.loads(TITLES_FILE.read_text(encoding="utf-8"))


def section_starts(book_en: str) -> list[tuple[int, int]]:
    """The (chapter, verse) each section of a book starts at, in the file's order."""
    return [
        (int(chapter), int(verse))
        for chapter, titles in TITLES[book_en].items()
        for verse in titles
    ]


def book_verses(book_en: str) -> list[tuple[int, int]]:
    """Every (chapter, verse) of a book, in reading order."""
    corpus = load_corpus()
    index = next(i for i, book in enumerate(corpus.books) if book["en"] == book_en)
    return [
        (chapter, verse.number)
        for chapter in range(1, corpus.books[index]["chapters"] + 1)
        for verse in corpus.verses[slice(*corpus.chapter_spans[index, chapter])]
    ]


@pytest.mark.parametrize("book_en", TITLES)
class TestSectionTitles:
    def test_every_section_starts_at_a_verse_of_the_book(self, book_en: str) -> None:
        assert set(section_starts(book_en)) <= set(book_verses(book_en))

    def test_the_sections_cover_the_book_in_order(self, book_en: str) -> None:
        # A section runs until the next one starts, so a first section at the first verse and
        # starts that only go forward leave no verse out and none in two sections.
        starts = section_starts(book_en)

        assert starts[0] == book_verses(book_en)[0]
        assert starts == sorted(set(starts))

    def test_every_title_is_short_and_not_blank(self, book_en: str) -> None:
        titles = [title for chapter in TITLES[book_en].values() for title in chapter.values()]

        assert all(title == title.strip() and title for title in titles)
        assert max(map(len, titles)) <= MAX_TITLE_LENGTH
