#!/usr/bin/env python3
"""Write ``static/offline/sizes.json``: how much each thing the settings offer to save weighs.

The settings show a size beside every choice before the visitor taps, so the page needs them
without asking the server. They are measured from the data files the API answers from, as the
UTF-8 size of the text (close to what the saved answers take), and rounded to the kilobyte:

    {"text": bytes, "ahead": bytes, "bundle": bytes,
     "books": {"<Hebrew name>": [with targum, with everything]}}

``text`` is ``static/offline/tanakh.json``; a book "with targum" is its verses and Rashi, its
English and its targum; "with everything" adds every other commentary and midrash; ``bundle``
is every book with its targum, the settings' one-tap choice; ``ahead`` is the most the coming
days download when kept ready: the largest Torah file in ``static/chapters/`` (the run reads
those first) and ``AHEAD_CHAPTERS`` average chapters.

    python -m scripts.build_offline_sizes
"""

from __future__ import annotations

import gzip
import json
import sys
import zipfile
from pathlib import Path
from typing import Any

from app.corpus import DATA_PATH

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "static" / "offline" / "sizes.json"
TEXT_FILE = ROOT / "static" / "offline" / "tanakh.json"
DATA_DIR = ROOT / "data"
CHAPTER_FILES = ROOT / "static" / "chapters"
TARGUMS = ("onkelos.zip", "targum-jonathan.zip")
AHEAD_CHAPTERS = 40


def _text_size(value: Any) -> int:
    return len(json.dumps(value, ensure_ascii=False).encode("utf-8"))


def _members(archive: Path) -> dict[str, int]:
    with zipfile.ZipFile(archive) as opened:
        return {info.filename: info.file_size for info in opened.infolist()}


def sizes(
    dataset: dict[str, Any], data_dir: Path, text_bytes: int, shipped_bytes: int
) -> dict[str, Any]:
    """The sizes, from the full dataset and the commentary archives in ``data_dir``."""
    english = _members(data_dir / "tanakh.en.zip")
    archives = {
        path.name: _members(path)
        for path in sorted(data_dir.glob("*.zip"))
        if not path.name.endswith(".en.zip")
    }
    books: dict[str, list[int]] = {}
    chapters = 0
    chapter_bytes = 0
    for book in dataset["books"]:
        member = f"{book['en']}.json"
        own = _text_size(book["chapters"]) + _text_size(book.get("rashi") or [])
        chapters += len(book["chapters"])
        chapter_bytes += own
        base = own + english.get(member, 0)
        base += sum(archives.get(name, {}).get(member, 0) for name in TARGUMS)
        others = sum(
            members.get(member, 0) for name, members in archives.items() if name not in TARGUMS
        )
        books[book["he"]] = [round(base, -3), round(base + others, -3)]
    ahead = round(shipped_bytes + chapter_bytes * AHEAD_CHAPTERS // chapters, -3)
    bundle = sum(pair[0] for pair in books.values())
    return {"text": round(text_bytes, -3), "ahead": ahead, "bundle": bundle, "books": books}


def render(dataset: dict[str, Any], data_dir: Path = DATA_DIR) -> str:
    """The file's exact text."""
    shipped = max(path.stat().st_size for path in CHAPTER_FILES.glob("*.json"))
    found = sizes(dataset, data_dir, TEXT_FILE.stat().st_size, shipped)
    return json.dumps(found, ensure_ascii=False, separators=(",", ":"))


def main() -> int:
    with gzip.open(DATA_PATH, "rt", encoding="utf-8") as handle:
        dataset = json.load(handle)
    TARGET.write_text(render(dataset), encoding="utf-8")
    print(f"Wrote {TARGET.stat().st_size} bytes", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
