#!/usr/bin/env python3
"""Write ``static/chapters/<Book>.json`` and ``static/books.json``: what the API answers for them.

A file maps a chapter number to exactly what ``GET /api/chapter`` answers for it. The page reads
them first for the weeks it keeps ready, so the week's portion is on the device after one visit
even while the server is asleep or unreachable. One file a book, not a file a chapter, to keep the
repository's file map short. Only the Torah is written: it is what the weekly portion reads.
The list of books is what the calendar and the pickers need with no connection.

    python -m scripts.build_chapters
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app

TARGET_DIR = Path(__file__).resolve().parent.parent / "static" / "chapters"
BOOKS_FILE = TARGET_DIR.parent / "books.json"
TORAH = "תורה"


def book_file(book_en: str) -> str:
    """The file name of one book, e.g. ``Genesis.json``."""
    return f"{book_en}.json"


def main() -> int:
    client = TestClient(app)
    listing = client.get("/api/books").json()
    BOOKS_FILE.write_text(
        json.dumps(listing, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    books = [b for b in listing["books"] if b["section"] == TORAH]
    TARGET_DIR.mkdir(parents=True, exist_ok=True)
    written = 0
    for book in books:
        chapters: dict[str, object] = {}
        for chapter in range(1, book["chapters"] + 1):
            response = client.get("/api/chapter", params={"book": book["he"], "chapter": chapter})
            if response.status_code != 200:
                raise SystemExit(f"{book['en']} {chapter}: HTTP {response.status_code}")
            chapters[str(chapter)] = response.json()
        target = TARGET_DIR / book_file(book["en"])
        target.write_text(
            json.dumps(chapters, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
        )
        written += len(chapters)
    size = sum(f.stat().st_size for f in TARGET_DIR.glob("*.json")) / 1048576
    print(f"Wrote {written} chapters in {len(books)} files, {size:.1f} MB", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
