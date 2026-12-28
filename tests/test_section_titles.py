"""Tests for static/section-titles.*.json: the titles above the sections of a chapter."""

import json
import re
from pathlib import Path

import pytest

from app.corpus import load_corpus

STATIC = Path(__file__).resolve().parent.parent / "static"
MAX_TITLE_LENGTH = {"he": 45, "en": 60, "fr": 60}
HEBREW_LETTER = re.compile("[\u05d0-\u05ea]")
Titles = dict[str, dict[str, dict[str, str]]]


def load_titles(locale: str) -> Titles:
    titles: Titles = json.loads(
        (STATIC / f"section-titles.{locale}.json").read_text(encoding="utf-8")
    )
    return titles


TITLES = load_titles("he")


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


@pytest.mark.parametrize("locale", MAX_TITLE_LENGTH)
class TestSectionTitlesInEachLanguage:
    def test_the_sections_are_the_same_as_in_hebrew(self, locale: str) -> None:
        def sections(titles: Titles) -> dict[str, dict[str, list[str]]]:
            return {
                book: {chapter: list(verses) for chapter, verses in chapters.items()}
                for book, chapters in titles.items()
            }

        assert sections(load_titles(locale)) == sections(TITLES)

    def test_every_title_is_short_not_blank_and_in_its_language(self, locale: str) -> None:
        titles = [
            title
            for book in load_titles(locale).values()
            for chapter in book.values()
            for title in chapter.values()
        ]

        assert all(title == title.strip() and title for title in titles)
        assert max(map(len, titles)) <= MAX_TITLE_LENGTH[locale]
        assert all(bool(HEBREW_LETTER.search(title)) == (locale == "he") for title in titles)

    def test_the_file_is_kept_for_use_offline(self, locale: str) -> None:
        worker = (STATIC / "sw.js").read_text(encoding="utf-8")

        assert f'"/section-titles.{locale}.json"' in worker
