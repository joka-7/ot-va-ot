"""Tests for app/tanakh_translation.py and GET /api/chapter/translation."""

import json
import zipfile

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.tanakh_translation import TanakhTranslation


@pytest.fixture(scope="module")
def client():
    return TestClient(app)


def write_archive(path, chapters):
    book = {"en": "Genesis", "he": "בראשית", "license": "CC-BY-NC", "chapters": chapters}
    with zipfile.ZipFile(path, "w") as archive:
        archive.writestr("header.json", json.dumps({"id": "tanakh", "books": [book]}))
        archive.writestr("Genesis.json", json.dumps(book))


class TestTanakhTranslationChapter:
    @pytest.mark.parametrize(
        ("book", "chapter", "verse_count", "verses"),
        [
            ("Genesis", 1, 2, ("one", "two")),
            ("Genesis", 1, 1, ("one",)),  # English past the Hebrew's verses is cut
            ("Genesis", 1, 3, ("one", "two", "")),  # English short of them is padded
            ("Genesis", 2, 1, ("three",)),
        ],
    )
    def test_gives_the_english_of_a_chapter_lined_up_with_the_hebrew(
        self, tmp_path, book, chapter, verse_count, verses
    ):
        write_archive(tmp_path / "t.zip", [["one", "two"], ["three"]])

        found = TanakhTranslation(tmp_path / "t.zip").chapter(book, chapter, verse_count)

        assert (found.license, found.verses) == ("CC-BY-NC", verses)

    @pytest.mark.parametrize(
        ("book", "chapter"),
        [
            ("Exodus", 1),
            ("Genesis", 0),
            ("Genesis", 3),
        ],  # a book it lacks, and chapters off both ends
    )
    def test_a_book_or_chapter_it_lacks_gives_nothing(self, tmp_path, book, chapter):
        write_archive(tmp_path / "t.zip", [["one", "two"], ["three"]])

        assert TanakhTranslation(tmp_path / "t.zip").chapter(book, chapter, 2) is None

    def test_without_an_archive_nothing_is_translated(self, tmp_path):
        assert TanakhTranslation(tmp_path / "none.zip").chapter("Genesis", 1, 31) is None


class TestChapterTranslationEndpoint:
    def test_gives_the_english_verses_of_a_chapter_with_their_license(self, client):
        found = client.get("/api/chapter/translation", params={"book": "בראשית", "chapter": 1})

        body = found.json()
        assert found.status_code == 200
        assert body["license"] == "CC-BY-NC"
        assert len(body["verses"]) == 31
        assert body["verses"][0].startswith("IN THE BEGINNING")

    def test_a_chapter_that_does_not_exist_is_a_404(self, client):
        found = client.get("/api/chapter/translation", params={"book": "בראשית", "chapter": 999})

        assert found.status_code == 404

    def test_an_unknown_book_is_a_404(self, client):
        found = client.get("/api/chapter/translation", params={"book": "ספר", "chapter": 1})

        assert found.status_code == 404
