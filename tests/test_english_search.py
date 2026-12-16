"""Tests for app/english_search.py and /api/phrase?lang=en, on a small archive and the real one."""

import gc
import json
import warnings
import zipfile
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.english_search import (
    EnglishSearchError,
    EnglishSearchIndex,
    english_highlights,
    query_words,
)
from app.main import app
from app.tanakh_translation import TanakhTranslation

CHAPTERS = [
    ["In the beginning God created.", "And God said: love thy neighbour."],
    ["God loved Avraham."],
]


def verse(index, book_index, chapter, number):
    return SimpleNamespace(
        index=index, book_index=book_index, book_en="Genesis", chapter=chapter, number=number
    )


# Genesis 1:1, 1:2, 2:1 -- the last in another "book", for the scope.
CORPUS = SimpleNamespace(verses=[verse(0, 0, 1, 1), verse(1, 0, 1, 2), verse(2, 1, 2, 1)])


@pytest.fixture
def archive(tmp_path: Path) -> Path:
    path = tmp_path / "t.zip"
    book = {"en": "Genesis", "he": "בראשית", "license": "CC-BY-NC", "chapters": CHAPTERS}
    with zipfile.ZipFile(path, "w") as out:
        out.writestr("header.json", json.dumps({"id": "tanakh", "books": [book]}))
        out.writestr("Genesis.json", json.dumps(book))
    return path


@pytest.fixture
def index(archive: Path, tmp_path: Path) -> EnglishSearchIndex:
    return EnglishSearchIndex(TanakhTranslation(archive), archive, tmp_path / "cache")


@pytest.fixture(scope="module")
def client() -> TestClient:
    return TestClient(app)


class TestQueryWords:
    @pytest.mark.parametrize(
        ("raw", "words"),
        [("Love thy Neighbour", ("love", "thy", "neighbour")), ("שלום", ()), ("", ())],
    )
    def test_lowercases_and_drops_punctuation_and_other_scripts(self, raw, words):
        assert query_words(raw) == words


class TestEnglishHighlights:
    @pytest.mark.parametrize(
        ("text", "words", "ordered", "spans"),
        [
            ("God loved Avraham", ("love",), True, ["loved"]),
            ("And God said to Avraham", ("god", "said"), True, ["God said"]),
            ("said God", ("god", "said"), True, []),  # not in that order
            ("said God", ("god", "said"), False, ["said", "God"]),
            ("nothing here", ("zebra",), True, []),
        ],
    )
    def test_marks_the_matched_words_as_offsets_into_the_text(self, text, words, ordered, spans):
        found = english_highlights(text, words, ordered)
        assert [text[h["start"] : h["end"]] for h in found] == spans
        assert {h["kind"] for h in found} <= {"match"}


class TestTanakhTranslationVerse:
    @pytest.mark.parametrize(
        ("book", "chapter", "number", "english"),
        [
            ("Genesis", 1, 2, "And God said: love thy neighbour."),
            ("Genesis", 2, 1, "God loved Avraham."),
            ("Genesis", 1, 9, ""),  # no such verse
            ("Genesis", 5, 1, ""),  # no such chapter
            ("Nope", 1, 1, ""),  # a book that is not translated
        ],
    )
    def test_gives_one_verse_or_an_empty_string(self, archive, book, chapter, number, english):
        assert TanakhTranslation(archive).verse(book, chapter, number) == english


class TestEnglishSearchIndex:
    def test_finds_verses_in_canonical_order(self, index):
        assert index.search(CORPUS, ("god",), True, None, 10) == (3, [0, 1, 2])

    def test_finds_other_forms_of_a_word(self, index):
        assert index.search(CORPUS, ("love",), True, None, 10) == (2, [1, 2])

    def test_finds_words_in_a_row_as_a_phrase_or_anywhere(self, index):
        assert index.search(CORPUS, ("created", "god"), True, None, 10)[0] == 0
        assert index.search(CORPUS, ("created", "god"), False, None, 10)[0] == 1
        assert index.search(CORPUS, ("god", "said"), True, None, 10)[1] == [1]

    def test_counts_every_match_but_returns_only_the_limit(self, index):
        assert index.search(CORPUS, ("god",), True, None, 1) == (3, [0])

    def test_can_be_limited_to_some_books(self, index):
        assert index.search(CORPUS, ("god",), True, {1}, 10) == (1, [2])

    def test_finds_nothing_for_no_words_or_unknown_ones(self, index):
        assert index.search(CORPUS, (), True, None, 10) == (0, [])
        assert index.search(CORPUS, ("zebra",), True, None, 10) == (0, [])

    def test_does_not_read_a_query_as_search_syntax(self, index):
        assert index.search(CORPUS, ("god", "or", "NOT"), False, None, 10)[0] == 0

    def test_finds_nothing_without_a_translation(self, tmp_path):
        missing = tmp_path / "none.zip"
        index = EnglishSearchIndex(TanakhTranslation(missing), missing, tmp_path / "cache")
        assert not index.available
        assert index.search(CORPUS, ("god",), True, None, 10) == (0, [])

    def test_reuses_its_file_until_the_archive_changes(self, archive, tmp_path):
        cache = tmp_path / "cache"
        make = lambda: EnglishSearchIndex(TanakhTranslation(archive), archive, cache)  # noqa: E731
        make().search(CORPUS, ("god",), True, None, 1)
        built = (cache / "ot-va-ot-en.sqlite").stat().st_mtime_ns
        make().search(CORPUS, ("god",), True, None, 1)
        assert (cache / "ot-va-ot-en.sqlite").stat().st_mtime_ns == built
        with zipfile.ZipFile(archive, "a") as out:
            out.writestr("extra.txt", "changes the archive's size")
        make().search(CORPUS, ("god",), True, None, 1)
        assert (cache / "ot-va-ot-en.sqlite").stat().st_mtime_ns != built

    def test_closes_every_database_connection_it_opens(self, archive, tmp_path):
        # Arrange: a cache the second index finds already built, so building, checking and
        # searching all open a connection.
        cache = tmp_path / "cache"
        make = lambda: EnglishSearchIndex(TanakhTranslation(archive), archive, cache)  # noqa: E731

        # Act
        with warnings.catch_warnings(record=True) as caught:
            warnings.simplefilter("always", ResourceWarning)
            make().search(CORPUS, ("god",), True, None, 1)
            make().search(CORPUS, ("god",), True, None, 1)
            gc.collect()

        # Assert
        assert [w for w in caught if issubclass(w.category, ResourceWarning)] == []

    def test_raises_when_the_index_cannot_be_written(self, archive, tmp_path):
        blocked = tmp_path / "blocked"
        blocked.write_text("a file, not a directory")
        index = EnglishSearchIndex(TanakhTranslation(archive), archive, blocked)
        with pytest.raises(EnglishSearchError):
            index.search(CORPUS, ("god",), True, None, 1)


class TestEnglishPhraseEndpoint:
    def test_gives_verses_shaped_like_the_hebrew_ones_with_their_english(self, client):
        body = client.get(
            "/api/phrase", params={"q": "God said to Avraham", "lang": "en", "limit": 5}
        ).json()
        assert body["query"]["lang"] == "en"
        assert body["partial"] == {"total": 0, "verses": []}
        first = body["exact"]["verses"][0]
        assert first["lang"] == "en" and first["text"] and first["ref"]
        text = first["english"]
        assert text[first["highlights"][0]["start"] : first["highlights"][0]["end"]]
        assert body["exact"]["total"] >= len(body["exact"]["verses"])

    def test_limits_the_search_to_a_scope(self, client):
        params = {"q": "God", "lang": "en", "limit": 3}
        everywhere = client.get("/api/phrase", params=params).json()["exact"]["total"]
        torah = client.get("/api/phrase", params={**params, "scope": "תורה"}).json()
        assert 0 < torah["exact"]["total"] < everywhere
        assert {v["section"] for v in torah["exact"]["verses"]} == {"תורה"}

    @pytest.mark.parametrize(
        ("params", "code"),
        [
            ({"q": "שלום"}, "invalid_english"),
            ({"q": "!!!"}, "invalid_english"),
            ({"q": "God", "scope": "nowhere"}, "unknown_scope"),
        ],
    )
    def test_refuses_a_bad_query_or_scope(self, client, params, code):
        response = client.get("/api/phrase", params={**params, "lang": "en"})
        assert (response.status_code, response.json()["code"]) == (400, code)

    def test_still_searches_hebrew_by_default(self, client):
        body = client.get("/api/phrase", params={"q": "אברהם", "limit": 1}).json()
        assert body["exact"]["verses"][0].get("lang") is None
