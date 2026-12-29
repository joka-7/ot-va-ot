"""Tests for scripts/build_chapters.py: the Torah chapters shipped with the page."""

import json
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app
from scripts import build_chapters as build

APP_JS = Path(build.TARGET_DIR).parent / "app.js"


def torah_books() -> list[dict]:
    books = TestClient(app).get("/api/books").json()["books"]
    return [b for b in books if b["section"] == build.TORAH]


class TestBookFile:
    @pytest.mark.parametrize(
        ("book", "expected"), [("Genesis", "Genesis.json"), ("Deuteronomy", "Deuteronomy.json")]
    )
    def test_names_the_file_by_book(self, book, expected):
        assert build.book_file(book) == expected


class TestShippedFiles:
    @pytest.mark.parametrize(
        ("book", "chapter"),
        [("בראשית", 1), ("בראשית", 37), ("שמות", 20), ("ויקרא", 12), ("דברים", 34)],
    )
    def test_a_shipped_chapter_equals_what_the_api_answers(self, book, chapter):
        client = TestClient(app)
        english = next(b["en"] for b in torah_books() if b["he"] == book)
        shipped = json.loads(
            (build.TARGET_DIR / build.book_file(english)).read_text(encoding="utf-8")
        )

        answer = client.get("/api/chapter", params={"book": book, "chapter": chapter})

        assert shipped[str(chapter)] == answer.json()

    def test_the_shipped_list_of_books_equals_what_the_api_answers(self):
        shipped = json.loads(build.BOOKS_FILE.read_text(encoding="utf-8"))

        assert shipped == TestClient(app).get("/api/books").json()

    def test_has_every_chapter_of_every_book_of_the_torah(self):
        for book in torah_books():
            shipped = json.loads(
                (build.TARGET_DIR / build.book_file(book["en"])).read_text(encoding="utf-8")
            )

            assert set(shipped) == {str(c) for c in range(1, book["chapters"] + 1)}, book["en"]

    def test_the_page_names_each_book_of_the_torah_as_the_files_do(self):
        mapping = dict(re.findall(r'"([^"]+)": "([A-Za-z]+)"', APP_JS.read_text(encoding="utf-8")))

        assert {b["he"]: b["en"] for b in torah_books()}.items() <= mapping.items()
