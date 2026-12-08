"""Tests for app/source_search.py and /api/phrase?sources=, on the real data."""

import pytest
from fastapi.testclient import TestClient

from app import main
from app.commentary import KNOWN_COMMENTARIES, CommentaryStore, CommentaryStores
from app.corpus import load_corpus
from app.hebrew import normalize
from app.phrase import PhraseQuery
from app.source_search import (
    CommentarySource,
    RashiSource,
    SearchSource,
    SourceConfigError,
    SourceError,
    SourceIndex,
    SourceIndexes,
    search_source,
)

BY_ID = {info.id: info for info in KNOWN_COMMENTARIES}
GENESIS_1_1 = 0


@pytest.fixture(scope="module")
def corpus():
    return load_corpus()


@pytest.fixture(scope="module")
def stores():
    return CommentaryStores.from_environ({})


@pytest.fixture(scope="module")
def client():
    return TestClient(main.app)


class FakeSource:
    """A source whose text is given in the test, so the case reads without scrolling."""

    info = SearchSource("fake", "בדיקה", "Fake", "Fake")

    def __init__(self, texts: dict[int, str]):
        self._texts = texts

    def units(self):
        return iter(self._texts.items())

    def text(self, verse_index: int) -> str:
        return self._texts[verse_index]


def run(corpus, texts: dict[int, str], query: str, ordered: bool = True, limit: int = 100):
    index = SourceIndex(FakeSource(texts))
    return search_source(corpus, index, PhraseQuery.parse(query, ordered=ordered), limit)


class TestSearchSource:
    def test_whole_word_match_names_the_verse_and_the_source(self, corpus):
        result = run(corpus, {GENESIS_1_1: "אמר רבי יצחק בראשית ברא"}, "בראשית")

        assert result["source"]["id"] == "fake"
        assert result["total"] == 1
        (match,) = result["matches"]
        assert match["ref"] == corpus.verses[GENESIS_1_1].ref
        assert match["book"]["en"] == "Genesis"
        assert match["partial"] is False

    @pytest.mark.parametrize(
        ("text", "query", "ordered", "found"),
        [
            ("אמר רבי יצחק", "רבי יצחק", True, True),
            ("אמר רבי יצחק", "יצחק רבי", True, False),
            ("אמר רבי יצחק", "יצחק רבי", False, True),
            ("אמר רבי יצחק", "בראשית", True, False),
            ("אמר רבי יצחק", "רבִּי", True, True),  # niqqud in the query is ignored here
            ("", "רבי", True, False),
            ("בראשית בראשית", "בראשית ברא", True, False),  # ברא is not a prefix of a word's stem
            ("בראשית בראשית", "בראשית ברא", False, False),
            ("בראשית וברא", "בראשית ברא", True, True),  # an attached ו is fine
        ],
    )
    def test_matching_rules(self, corpus, text, query, ordered, found):
        result = run(corpus, {GENESIS_1_1: text}, query, ordered=ordered)

        assert (result["total"] == 1) is found

    def test_a_word_inside_a_longer_word_is_a_partial_match_after_whole_words(self, corpus):
        result = run(corpus, {0: "והאור טוב", 1: "אור גדול"}, "אור")

        assert [m["partial"] for m in result["matches"]] == [False, True]
        assert result["exact"] == 1

    def test_highlights_cover_the_matched_words_in_the_excerpt(self, corpus):
        (match,) = run(corpus, {0: "אמר <b>רבי</b> יצחק"}, "רבי")["matches"]

        (highlight,) = match["highlights"]
        assert normalize(match["text"][highlight["start"] : highlight["end"]]) == "רבי"
        assert "<" not in match["text"]

    def test_a_long_comment_is_cut_around_the_match(self, corpus):
        filler = " ".join(["מילה"] * 100)
        (match,) = run(corpus, {0: f"{filler} רבי {filler}"}, "רבי")["matches"]

        assert match["cutBefore"] is True
        assert match["cutAfter"] is True
        assert len(match["text"].split()) < 60

    @pytest.mark.parametrize(
        ("before", "after", "shown"),
        [(1, 1, "ג רבי ד"), (2, 0, "ב ג רבי"), (0, 2, "רבי ד ה")],
    )
    def test_context_words_set_how_much_surrounds_the_match(self, corpus, before, after, shown):
        texts = {0: "א ב ג רבי ד ה ו"}
        index = SourceIndex(FakeSource(texts))

        result = search_source(
            corpus, index, PhraseQuery.parse("רבי"), 10, before_words=before, after_words=after
        )

        assert result["matches"][0]["text"] == shown

    def test_a_scope_keeps_only_comments_on_verses_of_those_books(self, corpus):
        joshua_1_1 = corpus.chapter_spans[(5, 1)][0]
        texts = {GENESIS_1_1: "אמר רבי", joshua_1_1: "אמר רבי"}
        index = SourceIndex(FakeSource(texts))
        query = PhraseQuery.parse("רבי")

        everywhere = search_source(corpus, index, query, 100)
        torah = search_source(corpus, index, query, 100, books=corpus.book_indexes("תורה"))

        assert everywhere["total"] == 2
        assert [m["book"]["he"] for m in torah["matches"]] == ["בראשית"]
        assert torah["total"] == 1

    def test_limit_caps_the_matches_but_not_the_total(self, corpus):
        texts = {n: "רבי" for n in range(5)}

        result = run(corpus, texts, "רבי", limit=2)

        assert result["total"] == 5
        assert len(result["matches"]) == 2


class TestSourceIndexes:
    def test_unset_means_no_source_is_searchable(self, corpus, stores):
        assert SourceIndexes.from_environ({}, corpus, stores).infos() == []

    def test_builds_the_listed_sources_in_order(self, corpus, stores):
        environ = {"ENABLED_SEARCH_SOURCES": "ibn-ezra, rashi"}

        indexes = SourceIndexes.from_environ(environ, corpus, stores)

        assert [info.id for info in indexes.infos()] == ["ibn-ezra", "rashi"]

    @pytest.mark.parametrize("bad", ["nope", "mekhilta", "hirsch", "rashi,rashi"])
    def test_rejects_ids_that_cannot_be_searched(self, corpus, stores, bad):
        with pytest.raises(SourceConfigError):
            SourceIndexes.from_environ({"ENABLED_SEARCH_SOURCES": bad}, corpus, stores)

    def test_rejects_a_source_whose_commentary_is_not_served(self, corpus):
        only_onkelos = CommentaryStores([BY_ID["onkelos"]])

        with pytest.raises(SourceConfigError):
            SourceIndexes.from_environ({"ENABLED_SEARCH_SOURCES": "ibn-ezra"}, corpus, only_onkelos)

    def test_an_unlisted_source_is_refused_and_a_listed_one_is_built_once(self, corpus, stores):
        indexes = SourceIndexes.from_environ({"ENABLED_SEARCH_SOURCES": "rashi"}, corpus, stores)

        with pytest.raises(SourceError) as refused:
            indexes.get("ibn-ezra")

        assert refused.value.code == "unknown_source"
        assert indexes.get("rashi") is indexes.get("rashi")


class TestRashiSource:
    def test_offers_each_verse_rashi_wrote_on_with_his_text(self, corpus):
        source = RashiSource(corpus)

        units = dict(source.units())

        assert len(units) == sum(1 for verse in corpus.verses if verse.rashi)
        assert source.text(GENESIS_1_1) == corpus.verses[GENESIS_1_1].rashi


class TestCommentarySource:
    def test_maps_its_text_onto_the_verses_it_comments_on(self, corpus):
        store = CommentaryStore(BY_ID["ibn-ezra"])
        source = CommentarySource(corpus, store)

        verse_index, text = next(iter(source.units()))

        verse = corpus.verses[verse_index]
        assert verse.book_en == "Exodus"  # Ibn Ezra's archive starts at Exodus
        assert source.text(verse_index) == text
        assert text in store.book(verse.book_en).chapters[verse.chapter - 1]


class TestPhraseEndpointSources:
    def test_sources_adds_a_group_per_requested_source(self, client, corpus, stores, monkeypatch):
        indexes = SourceIndexes.from_environ({"ENABLED_SEARCH_SOURCES": "rashi"}, corpus, stores)
        monkeypatch.setattr(main, "source_indexes", indexes)

        body = client.get("/api/phrase", params={"q": "רבותינו", "sources": "rashi"}).json()

        assert [group["source"]["id"] for group in body["sources"]] == ["rashi"]
        assert body["sources"][0]["total"] > 0
        assert "exact" in body  # the Tanakh answer is still there

    def test_scope_applies_to_the_commentaries_too(self, client, corpus, stores, monkeypatch):
        indexes = SourceIndexes.from_environ({"ENABLED_SEARCH_SOURCES": "rashi"}, corpus, stores)
        monkeypatch.setattr(main, "source_indexes", indexes)

        body = client.get(
            "/api/phrase", params={"q": "רבותינו", "sources": "rashi", "scope": "שמות"}
        ).json()

        books = {match["book"]["he"] for match in body["sources"][0]["matches"]}
        assert books == {"שמות"}

    @pytest.mark.parametrize(
        ("before", "after", "status"), [(0, 50, 200), (-1, 5, 422), (5, 51, 422)]
    )
    def test_context_words_are_bounded(self, client, before, after, status):
        params = {"q": "רבותינו", "before": before, "after": after}

        assert client.get("/api/phrase", params=params).status_code == status

    def test_without_sources_the_answer_is_unchanged(self, client):
        body = client.get("/api/phrase", params={"q": "בראשית"}).json()

        assert "sources" not in body

    def test_an_unlisted_source_is_a_400_with_a_stable_code(self, client, monkeypatch):
        monkeypatch.setattr(main, "source_indexes", SourceIndexes([]))

        response = client.get("/api/phrase", params={"q": "בראשית", "sources": "rashi"})

        assert response.status_code == 400
        assert response.json()["code"] == "unknown_source"

    def test_books_endpoint_lists_the_searchable_sources(self, client, corpus, stores, monkeypatch):
        indexes = SourceIndexes.from_environ({"ENABLED_SEARCH_SOURCES": "rashi"}, corpus, stores)
        monkeypatch.setattr(main, "source_indexes", indexes)

        body = client.get("/api/books").json()

        assert [source["id"] for source in body["searchSources"]] == ["rashi"]
