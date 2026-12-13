"""Tests for scripts/build_daily.py: the daily Tanakh cycles shipped with the page."""

import json
from datetime import date
from pathlib import Path

import pytest

from scripts import build_daily as build

NAMES = {"Amos": "עמוס", "II Samuel": "שמואל ב", "Nahum": "נחום", "Genesis": "בראשית"}


class TestParseRef:
    @pytest.mark.parametrize(
        ("ref", "expected"),
        [
            ("Amos 5", ("Amos", build.Spot(5), build.Spot(5))),
            ("Amos.5", ("Amos", build.Spot(5), build.Spot(5))),
            ("II Samuel 18:27-19:39", ("II Samuel", build.Spot(18, 27), build.Spot(19, 39))),
            ("II_Samuel.18.27-19.39", ("II Samuel", build.Spot(18, 27), build.Spot(19, 39))),
            ("Genesis 1:1-5", ("Genesis", build.Spot(1, 1), build.Spot(1, 5))),
            ("Genesis 1-2", ("Genesis", build.Spot(1), build.Spot(2))),
        ],
    )
    def test_gives_the_book_and_where_it_starts_and_ends(self, ref, expected):
        assert build.parse_ref(ref) == expected

    @pytest.mark.parametrize("ref", ["", "Amos", "5", "Amos five", "Amos 5:"])
    def test_rejects_what_is_not_a_book_and_a_chapter(self, ref):
        with pytest.raises(build.UnreadableRefError):
            build.parse_ref(ref)


class TestReading:
    @pytest.mark.parametrize(
        ("ref", "expected"),
        [
            ("Amos 5", {"book": "עמוס", "start": {"chapter": 5}, "end": {"chapter": 5}}),
            (
                "II Samuel 18:27-19:39",
                {
                    "book": "שמואל ב",
                    "start": {"chapter": 18, "verse": 27},
                    "end": {"chapter": 19, "verse": 39},
                },
            ),
            ("Nachum 1", {"book": "נחום", "start": {"chapter": 1}, "end": {"chapter": 1}}),
        ],
    )
    def test_names_the_book_in_hebrew_and_keeps_a_whole_chapter_whole(self, ref, expected):
        assert build.reading(ref, NAMES) == expected

    def test_a_book_this_app_lacks_is_an_error(self):
        with pytest.raises(build.UnknownBookError):
            build.reading("Tobit 1", NAMES)


class TestHebcalReadings:
    def test_maps_each_dated_link_to_its_reading_and_skips_a_day_without_one(self):
        items = [
            {"date": "2026-12-01", "link": "https://www.sefaria.org/Amos.5?lang=bi&utm=x"},
            {"date": "2026-12-02", "link": "https://www.sefaria.org/II_Samuel.5.10-7.15?lang=bi"},
            {"date": "2026-12-03"},
        ]

        days = build.hebcal_readings(items, NAMES)

        assert list(days) == ["2026-12-01", "2026-12-02"]
        assert days["2026-12-02"][0]["end"] == {"chapter": 7, "verse": 15}


class TestWeekdays:
    def test_lists_sunday_to_thursday_only(self):
        listed = list(build.weekdays(date(2026, 12, 10), date(2026, 12, 15)))

        assert listed == [
            date(2026, 12, 10),
            date(2026, 12, 13),
            date(2026, 12, 14),
            date(2026, 12, 15),
        ]


class TestNine29Readings:
    CHAPTERS = (("Genesis", 1), ("Genesis", 2), ("Amos", 5))

    def test_gives_one_chapter_a_weekday_then_leaves_one_empty_and_starts_again(self, monkeypatch):
        monkeypatch.setattr(build, "NINE29_ANCHOR", (date(2026, 12, 13), "Genesis", 2))
        days = list(build.weekdays(date(2026, 12, 13), date(2026, 12, 17)))

        readings = build.nine29_readings(days, self.CHAPTERS, NAMES)

        assert {day: item[0]["start"]["chapter"] for day, item in readings.items()} == {
            "2026-12-13": 2,
            "2026-12-14": 5,
            "2026-12-16": 1,
            "2026-12-17": 2,
        }
        assert "2026-12-15" not in readings

    def test_rejects_an_anchor_that_is_not_a_chapter(self, monkeypatch):
        monkeypatch.setattr(build, "NINE29_ANCHOR", (date(2026, 12, 13), "Genesis", 99))

        with pytest.raises(build.DailyBuildError):
            build.nine29_readings([date(2026, 12, 13)], self.CHAPTERS, NAMES)


DAILY = Path(__file__).resolve().parent.parent / "static" / "daily.json"


class TestShippedFile:
    @pytest.fixture(scope="class")
    def shipped(self):
        return json.loads(DAILY.read_text(encoding="utf-8"))

    def test_every_cycle_has_days_and_every_reading_is_a_real_chapter(self, shipped):
        from app.corpus import load_corpus
        from app.reader import list_books

        chapters = {book["he"]: book["chapters"] for book in list_books(load_corpus())}
        for cycle in shipped["cycles"]:
            days = shipped["days"][cycle["id"]]
            assert days, cycle["id"]
            for readings in days.values():
                for item in readings:
                    assert item["book"] in chapters
                    assert 1 <= item["start"]["chapter"] <= item["end"]["chapter"]
                    assert item["end"]["chapter"] <= chapters[item["book"]]
