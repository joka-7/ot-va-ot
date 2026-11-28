"""Tests for scripts/build_weeks.py: the weeks of the parasha plan shipped with the page."""

import json
from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.main import app
from scripts import build_weeks as build


class TestSaturdays:
    @pytest.mark.parametrize(
        ("first", "last", "expected_count", "expected_last"),
        [
            (date(2025, 1, 4), date(2025, 1, 4), 1, date(2025, 1, 4)),
            (date(2025, 1, 4), date(2025, 1, 10), 1, date(2025, 1, 4)),
            (date(2025, 1, 4), date(2025, 1, 11), 2, date(2025, 1, 11)),
        ],
    )
    def test_lists_each_saturday_up_to_the_last_day(
        self, first, last, expected_count, expected_last
    ):
        listed = build.saturdays(first, last)

        assert len(listed) == expected_count
        assert listed[-1] == expected_last

    def test_rejects_a_first_day_that_is_not_a_saturday(self):
        with pytest.raises(ValueError, match="not a Saturday"):
            build.saturdays(date(2025, 1, 5), date(2025, 2, 1))


class TestShippedFile:
    @pytest.mark.parametrize("saturday", ["2025-01-04", "2026-11-28", "2028-10-07", "2031-12-27"])
    def test_a_shipped_week_equals_what_the_api_answers(self, saturday):
        shipped = json.loads((build.TARGET).read_text(encoding="utf-8"))

        answer = TestClient(app).get("/api/parasha", params={"day": saturday})

        assert shipped[saturday] == answer.json()

    def test_covers_every_saturday_of_the_years_it_names(self):
        shipped = json.loads((build.TARGET).read_text(encoding="utf-8"))

        expected = {d.isoformat() for d in build.saturdays(build.FIRST_DAY, build.LAST_DAY)}
        assert expected <= set(shipped)
