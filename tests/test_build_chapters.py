"""Tests for scripts/build_chapters.py: the Torah chapters shipped with the page."""

import json
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app
from scripts import build_chapters as build

APP_JS = Path(build.TARGET_DIR).parent / "app.js"


class TestChapterFile:
    @pytest.mark.parametrize(
        ("book", "chapter", "expected"),
        [("Genesis", 37, "Genesis-37.json"), ("Deuteronomy", 1, "Deuteronomy-1.json")],
    )
    def test_names_the_file_by_book_and_chapter(self, book, chapter, expected):
        assert build.chapter_file(book, chapter) == expected


class TestShippedFiles:
    @pytest.mark.parametrize(
        ("book", "chapter"),
        [("בראשית", 1), ("בראשית", 37), ("שמות", 20), ("ויקרא", 12), ("דברים", 34)],
    )
    def test_a_shipped_chapter_equals_what_the_api_answers(self, book, chapter):
        client = TestClient(app)
        english = next(b["en"] for b in client.get("/api/books").json()["books"] if b["he"] == book)
        shipped = json.loads(
            (build.TARGET_DIR / build.chapter_file(english, chapter)).read_text(encoding="utf-8")
        )

        answer = client.get("/api/chapter", params={"book": book, "chapter": chapter})

        assert shipped == answer.json()

    def test_has_a_file_for_every_chapter_of_the_torah(self):
        books = [
            b
            for b in TestClient(app).get("/api/books").json()["books"]
            if b["section"] == build.TORAH
        ]

        expected = {
            build.chapter_file(b["en"], c) for b in books for c in range(1, b["chapters"] + 1)
        }

        assert expected <= {f.name for f in build.TARGET_DIR.glob("*.json")}

    def test_the_page_names_each_book_of_the_torah_as_the_files_do(self):
        books = [
            b
            for b in TestClient(app).get("/api/books").json()["books"]
            if b["section"] == build.TORAH
        ]
        mapping = dict(re.findall(r'"([^"]+)": "([A-Za-z]+)"', APP_JS.read_text(encoding="utf-8")))

        assert {b["he"]: b["en"] for b in books}.items() <= mapping.items()
