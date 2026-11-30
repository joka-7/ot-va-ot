#!/usr/bin/env python3
"""Write ``static/chapters/<Book>-<n>.json``: each Torah chapter, as ``/api/chapter`` answers it.

The page reads these first for the weeks it keeps ready, so the week's portion is on the device
after one visit even while the server is asleep or unreachable. The files are the API's own
answers, so what the reader shows from them is what it shows from the server. Only the Torah is
written: it is what the weekly portion reads.

    python -m scripts.build_chapters
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app

TARGET_DIR = Path(__file__).resolve().parent.parent / "static" / "chapters"
TORAH = "תורה"


def chapter_file(book_en: str, chapter: int) -> str:
    """The file name of one chapter, e.g. ``Genesis-37.json``."""
    return f"{book_en}-{chapter}.json"


def main() -> int:
    client = TestClient(app)
    books = [b for b in client.get("/api/books").json()["books"] if b["section"] == TORAH]
    TARGET_DIR.mkdir(parents=True, exist_ok=True)
    written = 0
    for book in books:
        for chapter in range(1, book["chapters"] + 1):
            response = client.get("/api/chapter", params={"book": book["he"], "chapter": chapter})
            if response.status_code != 200:
                raise SystemExit(f"{book['en']} {chapter}: HTTP {response.status_code}")
            target = TARGET_DIR / chapter_file(book["en"], chapter)
            target.write_text(
                json.dumps(response.json(), ensure_ascii=False, separators=(",", ":")),
                encoding="utf-8",
            )
            written += 1
    size = sum(f.stat().st_size for f in TARGET_DIR.glob("*.json")) / 1048576
    print(f"Wrote {written} chapters, {size:.1f} MB", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
