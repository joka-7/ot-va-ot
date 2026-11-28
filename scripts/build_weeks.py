#!/usr/bin/env python3
"""Write ``static/weeks.json``: the weekly portion's plan for every week the page can open offline.

It maps a week's Saturday (``YYYY-MM-DD``) to exactly what ``GET /api/parasha`` answers for that
week on the Israeli schedule, so the parasha tab paints from a file served with the page and only a
week outside it asks the server. A week the schedule has no portion for is left out.

    python -m scripts.build_weeks
"""

from __future__ import annotations

import json
import sys
from datetime import date, timedelta
from pathlib import Path

from app.corpus import load_corpus
from app.parasha import ParashaError, week_plan

FIRST_DAY = date(2025, 1, 4)  # a Saturday
LAST_DAY = date(2031, 12, 31)
TARGET = Path(__file__).resolve().parent.parent / "static" / "weeks.json"


def saturdays(first: date, last: date) -> list[date]:
    """Every Saturday from ``first`` (itself a Saturday) up to ``last``."""
    if first.weekday() != 5:
        raise ValueError(f"{first} is not a Saturday")
    return [first + timedelta(weeks=index) for index in range((last - first).days // 7 + 1)]


def main() -> int:
    corpus = load_corpus()
    weeks: dict[str, object] = {}
    for saturday in saturdays(FIRST_DAY, LAST_DAY):
        try:
            plan = week_plan(corpus, saturday, True).as_dict()
        except ParashaError:
            continue
        weeks[plan["weekStart"]] = plan
    TARGET.write_text(
        json.dumps(weeks, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    print(
        f"Wrote {TARGET.name}: {len(weeks)} weeks, {TARGET.stat().st_size / 1024:.0f} KB",
        file=sys.stderr,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
