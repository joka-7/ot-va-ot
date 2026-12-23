"""Tests for the corpus, the matching logic, and the HTTP API.

These assert against the real committed corpus rather than a fixture: the point
of most of them is that the *actual* Tanakh gives the answer we expect.
"""

import json
import re
from itertools import pairwise
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import main
from app.corpus import ScopeError, load_corpus
from app.hebrew import MARKS, normalize
from app.main import SECURITY_HEADERS, app
from app.rate_limit import RateLimitConfig, RateLimiter
from app.search import Name, search, search_name


@pytest.fixture(scope="session")
def corpus():
    return load_corpus()


@pytest.fixture(scope="session")
def client():
    return TestClient(app)


class TestCorpus:
    def test_verse_and_book_counts(self, corpus):
        assert len(corpus) == 23206
        assert len(corpus.books) == 39  # the 24 books, as Sefaria's 39 files

    def test_canonical_order(self, corpus):
        assert corpus.verses[0].ref == "בראשית א׳:א׳"
        assert corpus.books[0]["he"] == "בראשית"
        assert corpus.books[-1]["he"] == "דברי הימים ב"

    def test_chapter_spans_cover_every_verse_once_in_reading_order(self, corpus):
        spans = [corpus.chapter_spans[key] for key in corpus.chapter_order]
        assert len(spans) == 929
        assert spans[0][0] == 0 and spans[-1][1] == len(corpus)
        assert all(end > start for start, end in spans)
        assert all(a[1] == b[0] for a, b in pairwise(spans))

    @pytest.mark.parametrize(
        ("scope", "size", "first_book"),
        [
            ("תורה", 5, "בראשית"),
            ("נביאים", 21, "יהושע"),
            ("כתובים", 13, "תהילים"),
            ("שמות", 1, "שמות"),
        ],
    )
    def test_a_scope_names_a_section_or_one_book(self, corpus, scope, size, first_book):
        indexes = corpus.book_indexes(scope)

        assert len(indexes) == size
        assert corpus.books[min(indexes)]["he"] == first_book

    @pytest.mark.parametrize("everything", ["", "   "])
    def test_no_scope_means_the_whole_tanakh(self, corpus, everything):
        assert corpus.book_indexes(everything) is None

    @pytest.mark.parametrize("unknown", ["nope", "תנך", "Genesis"])
    def test_an_unknown_scope_is_refused_with_a_stable_code(self, corpus, unknown):
        with pytest.raises(ScopeError) as refused:
            corpus.book_indexes(unknown)

        assert refused.value.code == "unknown_scope"

    def test_every_verse_has_letters(self, corpus):
        assert all(verse.letters for verse in corpus.verses)

    def test_every_book_has_all_three_names(self, corpus):
        """Every book carries he/en/fr names -- catches a missing translation."""
        for book in corpus.books:
            assert book["he"] and book["en"] and book["fr"]

    def test_known_book_names_in_all_languages(self, corpus):
        genesis = next(b for b in corpus.books if b["he"] == "בראשית")
        assert genesis["en"] == "Genesis"
        assert genesis["fr"] == "Genèse"


class TestCleanedText:
    """The export's editorial apparatus must not leak into the verse text.

    Each of these was a real bug: parasha markers alone gave 3,048 verses the
    wrong final letter, since פ and ס are themselves Hebrew letters.
    """

    def test_no_parasha_markers(self, corpus):
        assert not any("(" in verse.text or ")" in verse.text for verse in corpus.verses)

    def test_no_ketiv_qere_brackets(self, corpus):
        assert not any("[" in verse.text or "]" in verse.text for verse in corpus.verses)

    def test_no_html(self, corpus):
        assert not any("<" in verse.text for verse in corpus.verses)

    def test_no_unpointed_leftovers(self, corpus):
        """Every word is pointed; a bare word would be a stray ketiv."""
        stray = [
            (verse.ref, word)
            for verse in corpus.verses
            for word in verse.text.split()
            if normalize(word) and not MARKS.search(word)
        ]
        assert stray == []

    def test_parasha_marker_no_longer_ends_a_verse(self, corpus):
        """Genesis 1:5 ends "יוֹם אֶחָד׃ (פ)" in the export — its last letter is ד."""
        verse = next(v for v in corpus.verses if v.ref == "בראשית א׳:ה׳")
        assert verse.last == "ד"

    def test_qere_is_kept_over_ketiv(self, corpus):
        """Job 38:1: ketiv מנ הסערה, qere מִן הַסְּעָרָה."""
        verse = next(v for v in corpus.verses if v.ref == "איוב ל״ח:א׳")
        assert "מִ֥ן" in verse.text
        assert "מנ" not in verse.text.split()

    def test_ketiv_velo_qere_is_dropped(self, corpus):
        """Ruth 3:12 writes אם but does not read it."""
        verse = next(v for v in corpus.verses if v.ref == "רות ג׳:י״ב")
        assert "אם" not in verse.text.split()


class TestLetterMatch:
    """The primary custom: verse opens with the name's first letter, closes with its last."""

    @pytest.mark.parametrize(
        "name, expected",
        [("אברהם", 297), ("שרה", 76), ("דוד", 4), ("יונתן", 21)],
    )
    def test_counts(self, corpus, name, expected):
        parsed = Name.parse(name)
        assert len(corpus.letter_matches(parsed.first, parsed.last)) == expected

    def test_matched_verses_really_start_and_end_correctly(self, corpus):
        parsed = Name.parse("אברהם")
        for index in corpus.letter_matches(parsed.first, parsed.last):
            verse = corpus.verses[index]
            assert verse.letters[0] == "א"
            assert verse.letters[-1] == "מ"

    def test_final_letter_names_match_regular_letters(self, corpus):
        """ם and מ are the same letter for this purpose."""
        assert Name.parse("אברהם").last == Name.parse("אברהמ").last


class TestNameInVerse:
    def test_exact_word_is_the_clean_signal(self, corpus):
        # Raw substring matching finds שרה in 918 verses (אשרה, ישרה, the verb
        # שרה); as a standalone word it is 28.
        assert len(corpus.exact_word_matches("שרה")) == 28

    def test_tiers_never_overlap(self, corpus):
        exact = set(corpus.exact_word_matches("שרה"))
        partial = set(corpus.partial_word_matches("שרה"))
        assert exact and partial
        assert not (exact & partial)

    def test_partial_finds_attached_prefixes(self, corpus):
        """ולשרה / השרה live in the partial tier, not the exact one."""
        partial = corpus.partial_word_matches("שרה")
        assert any(
            any("שרה" in word and word != "שרה" for word in corpus.verses[i].word_set)
            for i in partial
        )

    def test_name_is_matched_with_finals_folded(self, corpus):
        assert corpus.exact_word_matches(normalize("אברהם")) == corpus.exact_word_matches("אברהמ")

    @pytest.mark.parametrize("typed", ["בת שבע", "בת־שבע", "בַּת שֶׁבַע"])
    def test_a_name_of_several_words_is_found_as_a_run_of_words(self, corpus, typed):
        name = Name.parse(typed)
        exact = corpus.phrase_matches(name.words, partial=False)
        partial = corpus.phrase_matches(name.words, partial=True)
        # "בת שבע" stands as two words in 13 verses: 10 as they are, 3 with a prefix (ובת).
        assert (len(exact), len(partial)) == (10, 3)
        assert all(
            ("בת", "שבע") in pairwise(corpus.verses[i].word_list)
            for i in exact
        )

    def test_a_name_of_several_words_highlights_each_word(self, corpus):
        result = search_name(corpus, Name.parse("בת שבע"), 1)
        verse = result["exactWord"]["verses"][0]
        marked = [verse["text"][h["start"] : h["end"]] for h in verse["highlights"]]
        assert [normalize(text) for text in marked] == ["בת", "שבע"]


def pair_group(result: dict, name_a: str, name_b: str) -> dict:
    """Find the pair group for a specific duo, regardless of list order."""
    for group in result["pairs"]:
        if set(group["names"]) == {name_a, name_b}:
            return group
    raise AssertionError(f"no pair group for {name_a!r}/{name_b!r}")


class TestPairs:
    def test_abraham_and_sarah_have_exactly_one_consecutive_pair(self, corpus):
        result = search(corpus, [Name.parse("אברהם"), Name.parse("שרה")])
        assert len(pair_group(result, "אברהם", "שרה")["consecutive"]) == 1

    def test_pair_verses_are_adjacent_and_ordered(self, corpus):
        result = search(corpus, [Name.parse("אברהם"), Name.parse("שרה")])
        pair = pair_group(result, "אברהם", "שרה")["consecutive"][0]
        assert pair["first"]["book"] == pair["second"]["book"]
        assert pair["second"]["verse"] == pair["first"]["verse"] + 1

    def test_pairs_never_cross_a_book_boundary(self, corpus):
        """A book's last verse has no neighbour in the next book."""
        for index, verse in enumerate(corpus.verses[:-1]):
            following = corpus.verses[index + 1]
            if verse.book_index != following.book_index:
                assert corpus.neighbour(verse, 1) is None

    def test_near_miss_leaves_one_verse_between(self, corpus):
        result = search(corpus, [Name.parse("אברהם"), Name.parse("שרה")])
        for pair in pair_group(result, "אברהם", "שרה")["nearMiss"]:
            assert pair["second"]["verse"] - pair["first"]["verse"] == 2

    def test_single_name_search_has_no_pairs_key(self, corpus):
        assert "pairs" not in search(corpus, [Name.parse("דוד")])

    def test_two_names_produce_one_pair_group(self, corpus):
        result = search(corpus, [Name.parse("אברהם"), Name.parse("שרה")])
        assert len(result["pairs"]) == 1

    def test_three_names_produce_every_combination(self, corpus):
        names = [Name.parse(n) for n in ("אברהם", "יצחק", "יעקב")]
        result = search(corpus, names)
        assert result["query"]["mode"] == "multi"
        assert len(result["pairs"]) == 3  # C(3,2)
        raw = {n.raw for n in names}
        seen = set()
        for group in result["pairs"]:
            pair = frozenset(group["names"])
            assert pair not in seen  # each combination appears exactly once
            seen.add(pair)
            assert set(group["names"]) <= raw

    def test_three_names_still_finds_a_known_pair(self, corpus):
        """אברהם/שרה's one known consecutive pair still turns up among three names."""
        names = [Name.parse(n) for n in ("אברהם", "שרה", "יצחק")]
        result = search(corpus, names)
        assert len(pair_group(result, "אברהם", "שרה")["consecutive"]) == 1


class TestVerseShape:
    def test_book_carries_all_three_languages(self, corpus):
        result = search(corpus, [Name.parse("דוד")])
        verse = result["names"][0]["letterMatch"]["verses"][0]
        assert set(verse["book"]) == {"he", "en", "fr"}
        assert all(verse["book"][lang] for lang in ("he", "en", "fr"))

    def test_gematria_and_plain_numbers_agree(self, corpus):
        from app.hebrew import he_number

        result = search(corpus, [Name.parse("דוד")])
        verse = result["names"][0]["letterMatch"]["verses"][0]
        assert verse["chapterHe"] == he_number(verse["chapter"])
        assert verse["verseHe"] == he_number(verse["verse"])
        assert verse["ref"].endswith(f"{verse['chapterHe']}:{verse['verseHe']}")

    def test_every_verse_carries_a_rashi_field(self, corpus):
        """Present (even if empty) on every verse, so the client never has to
        special-case its absence."""
        result = search(corpus, [Name.parse("דוד")])
        for verse in result["names"][0]["letterMatch"]["verses"]:
            assert "rashi" in verse
            assert isinstance(verse["rashi"], str)


class TestRashi:
    """Rashi's commentary, matched up to the verse it comments on."""

    def test_most_verses_have_rashi(self, corpus):
        """Rashi covers the whole Tanakh, but not every single verse -- well
        over half of it is a safe floor without being an exact, brittle count."""
        with_rashi = sum(1 for verse in corpus.verses if verse.rashi)
        assert with_rashi > len(corpus.verses) * 0.5

    def test_genesis_one_one(self, corpus):
        """Rashi's famous opening comment, asking why the Torah doesn't begin
        with the first commandment instead of the story of creation. Compared
        with niqqud stripped out (via ``normalize``) since the exact placement
        of combining marks in the source isn't something to pin a test to."""
        verse = next(v for v in corpus.verses if v.ref == "בראשית א׳:א׳")
        assert "רבייצחק" in normalize(verse.rashi)

    def test_only_the_allowed_tags_survive(self, corpus):
        """The commentary is rendered as innerHTML client-side, so only the
        hand-verified <b>/<small>/<br> tags may ever appear in it."""
        stray = re.compile(r"<(?!/?(?:b|small|br)\b)")
        assert not any(stray.search(verse.rashi) for verse in corpus.verses)

    def test_no_verse_has_more_rashi_than_it_should(self, corpus):
        """Every verse's Rashi is plain, well-formed text, not leftover JSON
        structure from a misaligned chapter (see build_dataset.align_rashi)."""
        assert all(isinstance(verse.rashi, str) for verse in corpus.verses)

    def test_serialized_rashi_matches_the_verse(self, corpus):
        result = search(corpus, [Name.parse("אברהם")])
        verse = next(
            v for v in result["names"][0]["exactWord"]["verses"] if v["ref"] == "בראשית י״ז:י״ז"
        )
        assert "אַבְרָהָם" in verse["rashi"] or "אברהם" in verse["rashi"]


class TestHighlights:
    def test_letter_highlights_land_on_the_first_and_last_letters(self, corpus):
        result = search(corpus, [Name.parse("אברהם")])
        for verse in result["names"][0]["letterMatch"]["verses"]:
            kinds = {h["kind"]: h for h in verse["highlights"]}
            text = verse["text"]
            assert normalize(text[kinds["first"]["start"] : kinds["first"]["end"]]) == "א"
            assert normalize(text[kinds["last"]["start"] : kinds["last"]["end"]]) == "מ"

    def test_highlights_are_sorted_and_within_bounds(self, corpus):
        result = search(corpus, [Name.parse("שרה")])
        for group in ("letterMatch", "exactWord", "partialWord"):
            for verse in result["names"][0][group]["verses"]:
                offsets = [(h["start"], h["end"]) for h in verse["highlights"]]
                assert offsets == sorted(offsets)
                assert all(0 <= s < e <= len(verse["text"]) for s, e in offsets)

    def test_name_highlight_covers_the_name(self, corpus):
        result = search(corpus, [Name.parse("אברהם")])
        for verse in result["names"][0]["exactWord"]["verses"]:
            spans = [h for h in verse["highlights"] if h["kind"] == "name"]
            assert spans
            assert all(normalize(verse["text"][h["start"] : h["end"]]) == "אברהמ" for h in spans)


class TestLimits:
    def test_group_reports_the_true_total_while_capping_verses(self, corpus):
        result = search(corpus, [Name.parse("אברהם")], limit=10)
        group = result["names"][0]["letterMatch"]
        assert group["total"] == 297
        assert len(group["verses"]) == 10


class TestApi:
    def test_health(self, client):
        body = client.get("/api/health").json()
        assert body["status"] == "ok"
        assert body["verses"] == 23206
        assert body["license"] == "Public Domain"

    def test_chapter_serves_a_chapter(self, client):
        body = client.get("/api/chapter", params={"book": "בראשית", "chapter": 1}).json()
        assert body["ref"] == "בראשית א׳"
        assert len(body["verses"]) == 31

    @pytest.mark.parametrize(
        ("params", "status", "code"),
        [
            ({"book": "nope", "chapter": 1}, 404, "unknown_book"),
            ({"book": "בראשית", "chapter": 99}, 404, "chapter_not_found"),
            ({"book": "בראשית", "chapter": 0}, 422, None),  # outside 1..999
            ({"book": "בראשית", "chapter": 1000}, 422, None),
            ({"book": "בראשית", "chapter": "x"}, 422, None),
        ],
    )
    def test_chapter_reports_what_it_cannot_serve(self, client, params, status, code):
        response = client.get("/api/chapter", params=params)
        assert response.status_code == status
        if code:
            assert response.json()["code"] == code

    def test_books_lists_the_books_with_hebrew_chapter_numerals(self, client):
        books = client.get("/api/books").json()["books"]
        assert len(books) == 39
        assert books[0]["chaptersHe"][0] == "א׳"

    def test_single_name(self, client):
        body = client.get("/api/search", params={"names": "דוד"}).json()
        assert body["query"]["mode"] == "single"
        assert body["names"][0]["letterMatch"]["total"] == 4

    def test_two_names(self, client):
        body = client.get("/api/search", params={"names": "אברהם, שרה"}).json()
        assert body["query"]["mode"] == "multi"
        assert len(body["names"]) == 2
        assert len(body["pairs"]) == 1
        assert len(body["pairs"][0]["consecutive"]) == 1

    def test_three_names(self, client):
        body = client.get("/api/search", params={"names": "אברהם, יצחק, יעקב"}).json()
        assert body["query"]["mode"] == "multi"
        assert len(body["names"]) == 3
        assert len(body["pairs"]) == 3  # every duo among the three

    def test_multi_word_name_without_a_comma_is_one_compound_name(self, client):
        """'אסתר מלכה' (no comma) is a single name: first letter of the first
        word, last letter of the last word -- not two separate names."""
        body = client.get("/api/search", params={"names": "אסתר מלכה"}).json()
        assert body["query"]["mode"] == "single"
        assert len(body["names"]) == 1
        entry = body["names"][0]
        assert entry["first"] == "א"
        assert entry["last"] == "ה"

    @pytest.mark.parametrize("separator", [",", "،", ";"])
    def test_accepted_separators(self, client, separator):
        body = client.get("/api/search", params={"names": f"אברהם{separator} שרה"}).json()
        assert body["query"]["names"] == ["אברהם", "שרה"]

    def test_non_hebrew_is_rejected(self, client):
        response = client.get("/api/search", params={"names": "David"})
        assert response.status_code == 400
        body = response.json()
        assert "עבריות" in body["error"]
        assert body["code"] == "invalid_name"

    def test_four_names_are_rejected(self, client):
        response = client.get("/api/search", params={"names": "אברהם, שרה, יצחק, יעקב"})
        assert response.status_code == 400
        body = response.json()
        assert body["error"]
        assert body["code"] == "too_many"

    def test_empty_query_is_rejected(self, client):
        response = client.get("/api/search", params={"names": "  ,  "})
        assert response.status_code == 400
        assert response.json()["code"] == "empty"

    def test_error_code_is_a_stable_contract(self, client):
        """The frontend keys its i18n error text off these exact strings."""
        assert client.get("/api/search", params={"names": "  ,  "}).json()["code"] == "empty"
        assert client.get("/api/search", params={"names": "David"}).json()["code"] == "invalid_name"
        resp = client.get("/api/search", params={"names": "א, ב, ג, ד"})
        assert resp.json()["code"] == "too_many"

    def test_random_verse_matches_the_name(self, client):
        body = client.get("/api/random", params={"name": "דוד"}).json()
        letters = normalize(body["verse"]["text"])
        assert letters[0] == "ד" and letters[-1] == "ד"

    def test_random_not_found_carries_a_code(self, client, corpus):
        # גג (first=last=ג) has no letter-match verses in the corpus.
        assert not corpus.letter_matches("ג", "ג")
        response = client.get("/api/random", params={"name": "גג"})
        assert response.status_code == 404
        assert response.json()["code"] == "not_found"

    @pytest.mark.parametrize("path", ["/", "/app.js", "/api/books"])
    def test_every_response_carries_the_security_headers(self, client, path):
        response = client.get(path)
        assert {name: response.headers.get(name) for name in SECURITY_HEADERS} == SECURITY_HEADERS

    def test_a_caller_forging_new_visitors_is_held_back_by_its_proxy_address(
        self, client, monkeypatch
    ):
        monkeypatch.setattr(
            main, "hop_limiter", RateLimiter(RateLimitConfig(per_minute=60, burst=2), lambda: 0.0)
        )
        statuses = [
            client.get(
                "/api/health", headers={"X-Forwarded-For": f"198.51.100.{n}, 203.0.113.9"}
            ).status_code
            for n in range(3)
        ]

        assert statuses == [200, 200, 429]

    def test_a_client_over_its_limit_gets_429_and_others_do_not(self, client, monkeypatch):
        monkeypatch.setattr(
            main, "rate_limiter", RateLimiter(RateLimitConfig(per_minute=60, burst=1), lambda: 0.0)
        )
        visitor = {"X-Forwarded-For": "203.0.113.7, 76.76.21.9"}

        first = client.get("/api/health", headers=visitor)
        refused = client.get("/api/health", headers=visitor)
        other = client.get("/api/health", headers={"X-Forwarded-For": "198.51.100.2"})
        page = client.get("/", headers=visitor)

        assert first.status_code == 200
        assert refused.status_code == 429
        assert refused.json()["code"] == "rate_limited"
        assert refused.headers["Retry-After"] == "1"
        assert (
            refused.headers["Content-Security-Policy"]
            == SECURITY_HEADERS["Content-Security-Policy"]
        )
        assert other.status_code == 200
        assert page.status_code == 200

    def test_page_opens_with_a_link_that_skips_to_the_main_content(self, client):
        """The first Tab stop jumps past the header to <main>, named in every language."""
        page = client.get("/").text
        body = page[page.index("<body>") + len("<body>") :].lstrip()
        i18n = (Path(__file__).resolve().parent.parent / "static" / "i18n.js").read_text()

        assert body.startswith('<a class="skip-link" href="#main" data-i18n="a11y.skipToMain">')
        assert 'id="main" tabindex="-1"' in page
        assert i18n.count('"a11y.skipToMain":') == 3

    def test_daily_reminder_is_offered_in_every_language(self, client):
        """The daily view carries the reminder controls, and each language has their words."""
        page = client.get("/").text
        i18n = (Path(__file__).resolve().parent.parent / "static" / "i18n.js").read_text()

        for element_id in (
            "daily-reminder-card",
            "reminder-items",
            "reminder-add-time",
            "reminder-alarm",
            "daily-reminder-app",
            "daily-reminder-save",
        ):
            assert f'id="{element_id}"' in page
        for key in (
            "reminderHeading",
            "reminderTime",
            "reminderSave",
            "reminderTitle",
            "reminderToast",
            "reminderApp",
            "reminderAppOff",
            "reminderAppOn",
            "reminderAppTitle",
            "reminderNote",
            "reminderAddTime",
            "reminderDays",
            "reminderMore",
            "reminderAlarm",
            "reminderGoogle",
            "reminderAllDays",
            "reminderClock",
        ):
            assert i18n.count(f'"daily.{key}":') == 3

    def test_reader_offers_the_day_before_in_every_language(self, client):
        """A day opened from the calendar can switch to the day before in the reader."""
        page = client.get("/").text
        i18n = (Path(__file__).resolve().parent.parent / "static" / "i18n.js").read_text()

        assert 'id="reader-day-switch"' in page
        for key in ("dayPrev", "dayPrevOther", "dayBack", "dayBackOther"):
            assert i18n.count(f'"reader.{key}":') == 3

    def test_reader_can_count_how_many_times_a_page_was_learned(self, client):
        """The reader has a plus and a minus beside the learned mark, in every language."""
        page = client.get("/").text
        i18n = (Path(__file__).resolve().parent.parent / "static" / "i18n.js").read_text()

        for element_id in ("reader-done-times", "reader-times-minus", "reader-times-plus"):
            assert f'id="{element_id}"' in page
        for key in ("doneOnce", "doneTimes", "timesMore", "timesLess"):
            assert i18n.count(f'"reader.{key}":') == 3

    def test_footer_has_the_healing_names_before_the_memorial_ones(self, client):
        """The healing list comes first in the footer row, so it sits right of the memorial one."""
        page = client.get("/").text
        i18n = (Path(__file__).resolve().parent.parent / "static" / "i18n.js").read_text()

        assert page.index("footer-healing") < page.index('data-i18n="footer.memorialTitle"')
        assert "לרפואת" in page
        assert i18n.count('"footer.healingTitle":') == 3

    def test_learned_mark_is_repeated_below_the_text_and_logged_in_the_calendar(self, client):
        """The learned mark repeats below the text; the calendar lists a day's learned pages."""
        page = client.get("/").text
        i18n = (Path(__file__).resolve().parent.parent / "static" / "i18n.js").read_text()

        for element_id in (
            "reader-done-bottom",
            "reader-done-times-bottom",
            "reader-times-minus-bottom",
            "reader-times-plus-bottom",
            "daily-learned-log",
        ):
            assert f'id="{element_id}"' in page
        assert i18n.count('"daily.learnedOnDay":') == 3
        assert i18n.count('"chat.externalEmpty":') == 3

    def test_reader_has_the_ai_button_and_the_info_line(self, client):
        """The AI button sits by the note button and the page information has its own line."""
        page = client.get("/").text
        i18n = (Path(__file__).resolve().parent.parent / "static" / "i18n.js").read_text()

        for element_id in ("reader-ai-toggle", "reader-info"):
            assert f'id="{element_id}"' in page
        for key in (
            "reader.aiToggle",
            "reader.aiOnPart",
            "reader.infoLink",
            "chat.quoteHeading",
            "chat.quoteMore",
            "chat.quoteLess",
            "chat.quoteRemove",
        ):
            assert i18n.count(f'"{key}":') == 3

    def test_vercel_sends_the_same_security_headers_as_the_server(self):
        config = json.loads((Path(__file__).parent.parent / "vercel.json").read_text())
        rules = [rule for rule in config["headers"] if rule["source"] == "/(.*)"]
        assert [{h["key"]: h["value"] for h in rule["headers"]} for rule in rules] == [
            SECURITY_HEADERS
        ]

    def test_spa_is_served_at_the_root(self, client):
        response = client.get("/")
        assert response.status_code == 200
        assert 'dir="rtl"' in response.text

    @pytest.mark.parametrize("path", ["/", "/app.js", "/i18n.js", "/styles.css"])
    def test_static_assets_force_revalidation(self, client, path):
        """static/*.js and static/*.css have no cache-busting in their URLs,
        so a stale cached copy must never outlive a deploy: a translation key
        added today should never render as its own literal name in a browser
        holding yesterday's cached i18n.js."""
        response = client.get(path)
        assert response.headers["cache-control"] == "no-cache"

    def test_api_responses_are_not_forced_no_cache(self, client):
        """The no-cache override is scoped to static assets, not the API."""
        response = client.get("/api/health")
        assert "cache-control" not in {k.lower() for k in response.headers}


class TestValidationExceptionHandler:
    def test_a_missing_field_gets_the_error_envelope_naming_it(self, client):
        response = client.get("/api/search")

        assert response.status_code == 422
        assert response.json() == {
            "error": "Invalid request: query.names: Field required",
            "code": None,
        }

    @pytest.mark.parametrize(
        "body", [{"groups": "do-not-echo-me"}, {"groups": [], "do-not-echo-me": 1}]
    )
    def test_a_submitted_value_or_key_is_not_echoed_back(self, client, body):
        response = client.post("/api/analyze/prompt", json=body)

        assert response.status_code == 422
        assert "do-not-echo-me" not in response.json()["error"]
