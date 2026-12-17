"""Write ``static/daily.json``: what each daily Tanakh cycle reads on each date.

Four cycles are shipped, so the daily tab needs no server:

* ``tanakhYomi``: the "Tanakh Yomi" of the Daf HaBayit site (Prophets and Writings by sedarim, on
  weekdays), as Hebcal lists it;
* ``nachYomi``: the "Nach Yomi" app (nachyomi.app): two chapters a day of the Prophets and Writings,
  from 6 Sivan for a Hebrew year, read from ``data/nach_yomi.json``;
* ``929``: one chapter a day, Sunday to Thursday, worked out from a fixed anchor (see
  ``nine29_readings``) and checked against Sefaria's calendar;
* ``psalms``: the whole Book of Psalms each Hebrew month (30 days; a 29-day month joins the last
  two readings), as Hebcal lists it.

Hebcal is read once here, at build time, and the result is committed; the page never
calls them. Refs are mapped to this app's Hebrew book names.

    python -m scripts.build_daily
"""

from __future__ import annotations

import json
import re
import sys
import time
import urllib.error
import urllib.request
from collections.abc import Iterator, Sequence
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Any

from app.corpus import load_corpus
from app.reader import list_books

FIRST_DAY = date(2025, 1, 1)
LAST_DAY = date(2030, 12, 31)
NACH_YOMI = Path(__file__).resolve().parent.parent / "data" / "nach_yomi.json"
TARGET = Path(__file__).resolve().parent.parent / "static" / "daily.json"

HEBCAL = "https://www.hebcal.com/hebcal"
# 929 on 2025-01-01 is Job 11. After the last chapter of the cycle (II Chronicles 36)
# one weekday is left empty and the cycle starts again at Genesis 1: a cycle is 930 weekdays.
NINE29_ANCHOR = (date(2025, 1, 1), "Job", 11)
# Sefaria's calendar, which the schedule was checked against, has nothing after mid-2029.
NINE29_LAST_DAY = date(2028, 12, 31)

# Where a ref's English book name differs from the one this app's corpus uses.
SEFARIA_ALIASES = {"Nachum": "Nahum"}

HEBREW_VALUES = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400)

CYCLES = [
    {"id": "tanakhYomi", "he": "תנ״ך יומי", "en": "Tanakh Yomi", "fr": "Tanakh Yomi"},
    {"id": "nachYomi", "he": "נ״ך יומי", "en": "Nach Yomi", "fr": "Nach Yomi"},
    {"id": "929", "he": "תנ״ך 929", "en": "929", "fr": "929"},
    {"id": "psalms", "he": "תהילים חודשי", "en": "Monthly Psalms", "fr": "Psaumes du mois"},
]

REF = re.compile(
    r"^(?P<book>[A-Za-z][A-Za-z ]*?)[ .](?P<c1>\d+)(?:[:.](?P<v1>\d+))?"
    r"(?:-(?P<a>\d+)(?:[:.](?P<b>\d+))?)?$"
)


class DailyBuildError(Exception):
    """Base class for errors while building the daily cycles."""


class UnreadableRefError(DailyBuildError):
    """A ref that is not a book and a chapter, with or without verses."""


class UnknownBookError(DailyBuildError):
    """A ref to a book this app does not have."""


@dataclass(frozen=True)
class Spot:
    """A chapter, and a verse in it unless the whole chapter is meant."""

    chapter: int
    verse: int | None = None

    def as_dict(self) -> dict[str, int]:
        """The spot as the page reads it; a whole chapter has no ``verse``."""
        return (
            {"chapter": self.chapter}
            if self.verse is None
            else {
                "chapter": self.chapter,
                "verse": self.verse,
            }
        )


def parse_ref(ref: str) -> tuple[str, Spot, Spot]:
    """Split a Sefaria-style ref into its English book name and where it starts and ends.

    Args:
        ref: ``"Amos 5"``, ``"II Samuel 18:27-19:39"``, ``"II_Samuel.18.27-19.39"`` or
            ``"Genesis 1:1-5"``.

    Returns:
        The book's English name, and the first and last spot.

    Raises:
        UnreadableRefError: If ``ref`` is none of those shapes.
    """
    match = REF.match(ref.strip().replace("_", " "))
    if not match:
        raise UnreadableRefError(ref)
    book = match["book"].strip()
    first = int(match["c1"])
    verse = int(match["v1"]) if match["v1"] else None
    if match["a"] is None:
        return book, Spot(first, verse), Spot(first, verse)
    after, after_verse = int(match["a"]), match["b"]
    if after_verse is not None:
        return book, Spot(first, verse), Spot(after, int(after_verse))
    if verse is not None:  # "1:1-5": a verse of the same chapter
        return book, Spot(first, verse), Spot(first, after)
    return book, Spot(first), Spot(after)  # "1-2": whole chapters


def reading(ref: str, hebrew_names: dict[str, str]) -> dict[str, Any]:
    """One reading, as the page stores it.

    Args:
        ref: The ref, as :func:`parse_ref` takes it.
        hebrew_names: This app's Hebrew book name by English name.

    Returns:
        ``{"book", "start", "end"}`` with a Hebrew book name.

    Raises:
        UnreadableRefError: If ``ref`` cannot be read.
        UnknownBookError: If the book is not one of this app's.
    """
    english, start, end = parse_ref(ref)
    english = SEFARIA_ALIASES.get(english, english)
    if english not in hebrew_names:
        raise UnknownBookError(english)
    return {"book": hebrew_names[english], "start": start.as_dict(), "end": end.as_dict()}


def hebcal_readings(items: list[dict[str, Any]], hebrew_names: dict[str, str]) -> dict[str, list]:
    """The readings of a Hebcal daily-learning feed, by date.

    Args:
        items: The feed's ``items``; each has a ``date`` and a Sefaria ``link``.
        hebrew_names: This app's Hebrew book name by English name.

    Returns:
        Each date's readings (a day with no ``link`` is left out).
    """
    days: dict[str, list] = {}
    for item in items:
        match = re.search(r"sefaria\.org/([^?]+)", item.get("link", ""))
        if match:
            days.setdefault(item["date"], []).append(reading(match[1], hebrew_names))
    return days


def fetch_json(url: str) -> Any:
    """GET a URL and read its JSON, trying again a few times (and waiting out a 429)."""
    if not url.startswith("https://"):
        raise DailyBuildError(f"refusing to read a non-https url: {url}")
    last: Exception | None = None
    for attempt in range(6):
        try:
            with urllib.request.urlopen(url, timeout=60) as response:  # nosec B310 - scheme checked
                return json.load(response)
        except urllib.error.HTTPError as error:
            last = error
            time.sleep(20 * (attempt + 1) if error.code == 429 else 1)
        except OSError as error:
            last = error
            time.sleep(1)
    raise DailyBuildError(f"could not read {url}: {last}")


def hebcal_feed(flag: str) -> list[dict[str, Any]]:
    """Hebcal's items for one daily-learning flag over the whole range."""
    query = (
        f"?v=1&cfg=json&start={FIRST_DAY}&end={LAST_DAY}&i=off&{flag}=on"
        "&F=off&maj=off&min=off&nx=off&mf=off&ss=off&c=off&s=off&o=off"
    )
    items: list[dict[str, Any]] = fetch_json(HEBCAL + query)["items"]
    return items


def hebrew_number(letters: str) -> int:
    """A number written in Hebrew letters, such as ``לד`` -> 34.

    Raises:
        DailyBuildError: If ``letters`` has a character that is not a Hebrew numeral letter.
    """
    values = {c: v for c, v in zip("אבגדהוזחטיכלמנסעפצקרשת", HEBREW_VALUES, strict=True)}
    try:
        return sum(values[c] for c in letters.replace("״", "").replace("׳", ""))
    except KeyError:
        raise DailyBuildError(f"not a Hebrew number: {letters!r}") from None


def is_leap_hebrew_year(year: int) -> bool:
    """Whether a Hebrew year has a second Adar."""
    return (7 * year + 1) % 19 < 7


def nach_yomi_readings(
    starts: list[tuple[date, int]], schedule: dict[str, Any], hebrew_names: dict[str, str]
) -> dict[str, list]:
    """The Nach Yomi chapters of each date, for each year of the cycle.

    Args:
        starts: The 6 Sivan of each cycle: its date, and the Hebrew year it ends in (the year
            whose Adars decide which list is read).
        schedule: ``data/nach_yomi.json``: ``simple`` and ``leap``, a list of days, each a list of
            ``{"book", "chapter"}`` (``chapter`` in Hebrew letters; Psalms 119 has ``from``/``to``).
        hebrew_names: This app's Hebrew book names, to check the schedule against.

    Returns:
        Each date and its readings.

    Raises:
        UnknownBookError: If the schedule names a book this app does not have.
    """
    known = set(hebrew_names.values())
    days: dict[str, list] = {}
    for first, ends_in in starts:
        plan = schedule["leap" if is_leap_hebrew_year(ends_in) else "simple"]
        for offset, chapters in enumerate(plan):
            items = []
            for chapter in chapters:
                if chapter["book"] not in known:
                    raise UnknownBookError(chapter["book"])
                number = hebrew_number(chapter["chapter"])
                items.append(
                    {
                        "book": chapter["book"],
                        "start": Spot(number, chapter.get("from")).as_dict(),
                        "end": Spot(number, chapter.get("to")).as_dict(),
                    }
                )
            days[(first + timedelta(days=offset)).isoformat()] = items
    return days


def shavuot_starts() -> list[tuple[date, int]]:
    """Each 6 Sivan in the range (and the one before it), with the Hebrew year it ends in."""
    query = f"?v=1&cfg=json&start={FIRST_DAY.year - 1}-05-01&end={LAST_DAY}&maj=on"
    starts = []
    for item in fetch_json(HEBCAL + query)["items"]:
        if item["title"] == "Shavuot I":
            starts.append((date.fromisoformat(item["date"]), int(item["hdate"].split()[-1]) + 1))
    return starts


def weekdays(first: date, last: date) -> Iterator[date]:
    """Sunday to Thursday between two dates: the days 929 has a new chapter."""
    day = first
    while day <= last:
        if day.weekday() not in (4, 5):
            yield day
        day += timedelta(days=1)


def nine29_readings(
    days: list[date], chapters: Sequence[tuple[str, int]], hebrew_names: dict[str, str]
) -> dict[str, list]:
    """The 929 chapter of each day that has one.

    The cycle is every chapter of the Tanakh in order, one per weekday (Sunday to Thursday), then
    one empty weekday, then again.

    Args:
        days: The weekdays to ask about, in order, starting with ``NINE29_ANCHOR``'s date.
        chapters: Every (English book name, chapter) of the Tanakh in order.
        hebrew_names: This app's Hebrew book name by English name.

    Returns:
        Each day that has a chapter, mapped to its reading.

    Raises:
        DailyBuildError: If the anchor chapter is not in ``chapters``.
    """
    _, book, chapter = NINE29_ANCHOR
    try:
        start = chapters.index((book, chapter))
    except ValueError:
        raise DailyBuildError(f"929 anchor {book} {chapter} is not a chapter") from None
    cycle = len(chapters) + 1
    readings: dict[str, list] = {}
    for offset, day in enumerate(days):
        slot = (start + offset) % cycle
        if slot < len(chapters):
            name, number = chapters[slot]
            readings[day.isoformat()] = [reading(f"{name} {number}", hebrew_names)]
    return readings


def main() -> int:
    books = list_books(load_corpus())
    names = {book["en"]: book["he"] for book in books}
    cycles = {
        "tanakhYomi": hebcal_readings(hebcal_feed("dty"), names),
        "nachYomi": nach_yomi_readings(
            shavuot_starts(), json.loads(NACH_YOMI.read_text("utf-8")), names
        ),
        "929": nine29_readings(
            list(weekdays(NINE29_ANCHOR[0], NINE29_LAST_DAY)),
            [(book["en"], number) for book in books for number in range(1, book["chapters"] + 1)],
            names,
        ),
        "psalms": hebcal_readings(hebcal_feed("dps"), names),
    }
    body = {
        "firstDay": FIRST_DAY.isoformat(),
        "lastDay": LAST_DAY.isoformat(),
        "cycles": CYCLES,
        "days": cycles,
    }
    TARGET.write_text(json.dumps(body, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    counts = ", ".join(f"{name}: {len(days)} days" for name, days in cycles.items())
    print(f"Wrote {TARGET.name} ({TARGET.stat().st_size / 1024:.0f} KB): {counts}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
