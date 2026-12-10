#!/usr/bin/env python3
"""Build the English translation of the Tanakh, ``data/tanakh.en.zip``.

The reader shows it beside the Hebrew when the page is not in Hebrew, and under a verse found by
a search (``app/tanakh_translation.py``). One translation is used for every book, the Koren
Jerusalem Bible: translators differ in voice, and a reader going from book to book would hear the
change. A book it lacks, or covers only in part, is left out and reported, not filled from
another translation.

    python -m scripts.build_tanakh_english

Source : https://github.com/Sefaria/Sefaria-Export
"""

from __future__ import annotations

import gzip
import html
import json
import re
import sys
import urllib.error
import urllib.parse
import zipfile
from collections.abc import Sequence
from pathlib import Path
from typing import Any

from scripts.build_commentaries import (
    DATA_DIR,
    EXPORT,
    MIN_ENGLISH_SHARE,
    TANAKH_PATH,
    commented_verses,
    fetch_json,
)

VERSION = "The Koren Jerusalem Bible"
LICENSE = "CC-BY-NC"
TARGET = DATA_DIR / "tanakh.en.zip"

FOOTNOTE = re.compile(
    r'<sup class="footnote-marker">.*?</sup><i class="footnote">.*?</i>', re.DOTALL
)
TAG = re.compile(r"<[^>]+>")
WHITESPACE = re.compile(r"\s+")


def clean_verse(text: str) -> str:
    """One verse as plain text: footnotes and markup dropped, entities decoded."""
    text = TAG.sub("", FOOTNOTE.sub("", text))
    return WHITESPACE.sub(" ", html.unescape(text)).strip()


def align(text: Sequence[Any], verse_counts: Sequence[int], book: str) -> list[list[str]]:
    """Line the translation's chapters up with the Hebrew book's, one verse of text each.

    Short chapters are padded (Sefaria trims trailing empty verses). A chapter with more verses
    than the Hebrew has is left empty: it is divided against another boundary, so position
    would be wrong.

    Args:
        text: The version's chapters, each a list of verses.
        verse_counts: How many verses each chapter of the Hebrew book has.
        book: The book's English name, for the warning.

    Returns:
        A list of chapters, each exactly as long as the Hebrew's.
    """
    aligned: list[list[str]] = []
    for index, count in enumerate(verse_counts):
        chapter = text[index] if index < len(text) else []
        if len(chapter) > count:
            print(
                f"  warning: {book} ch.{index + 1} has {len(chapter)} verses against {count} "
                "-- skipping",
                file=sys.stderr,
            )
            aligned.append([""] * count)
            continue
        verses = [clean_verse(verse) if isinstance(verse, str) else "" for verse in chapter]
        aligned.append(verses + [""] * (count - len(verses)))
    return aligned


def build_book(entry: dict[str, Any]) -> dict[str, Any] | None:
    """One book's translation, shaped for the archive, or ``None`` if it cannot be shown."""
    name = urllib.parse.quote(entry["en"])
    version = urllib.parse.quote(f"{VERSION}.json")
    url = f"{EXPORT}/json/Tanakh/{entry['section']}/{name}/English/{version}"
    try:
        version_json = fetch_json(url)
    except urllib.error.HTTPError:
        print(f"  {entry['en']}: no {VERSION}, left out", file=sys.stderr)
        return None
    if version_json.get("license") != LICENSE:
        print(
            f"  {entry['en']}: license is {version_json.get('license')}, left out", file=sys.stderr
        )
        return None
    chapters = align(
        version_json["text"], [len(chapter) for chapter in entry["chapters"]], entry["en"]
    )
    book = {"en": entry["en"], "he": entry["he"], "license": LICENSE, "chapters": chapters}
    hebrew = sum(len(chapter) for chapter in entry["chapters"])
    if commented_verses(book) < MIN_ENGLISH_SHARE * hebrew:
        print(f"  {entry['en']}: covers too little of the Hebrew, left out", file=sys.stderr)
        return None
    print(f"  {entry['en']:<14} {commented_verses(book):>5} of {hebrew} verses", file=sys.stderr)
    return book


def write_archive(target: Path, books: Sequence[dict[str, Any]]) -> None:
    """Write ``header.json`` and a member per book, in canonical book order."""
    header = {
        "id": "tanakh",
        "books": [{"en": b["en"], "he": b["he"], "license": b["license"]} for b in books],
    }
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        archive.writestr(
            "header.json", json.dumps(header, ensure_ascii=False, separators=(",", ":"))
        )
        for book in books:
            member = json.dumps(book, ensure_ascii=False, separators=(",", ":"))
            archive.writestr(f"{book['en']}.json", member)


def main() -> int:
    """Fetch every book of the Tanakh in English and write the archive."""
    with gzip.open(TANAKH_PATH, "rt", encoding="utf-8") as handle:
        tanakh = json.load(handle)
    print(f"Fetching {VERSION}: {len(tanakh['books'])} books…", file=sys.stderr)
    books = [book for entry in tanakh["books"] if (book := build_book(entry)) is not None]
    if not books:
        raise SystemExit(f"no book had {VERSION}")
    write_archive(TARGET, books)
    print(
        f"wrote {TARGET.name}: {len(books)} books, {TARGET.stat().st_size / 1e6:.1f} MB",
        file=sys.stderr,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
