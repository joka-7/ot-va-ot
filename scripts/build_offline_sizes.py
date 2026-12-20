#!/usr/bin/env python3
"""Write ``static/offline/sizes.json``: how much each thing the settings offer to save weighs.

The settings and the reader show a size beside every choice before the visitor taps, so the page
needs them without asking the server. They are measured from the data files the API answers from,
as the UTF-8 size of the text (close to what the saved answers take), rounded to the kilobyte:

    {"text": bytes, "ahead": bytes,
     "parts": {"<part>": {"bytes": total, "books": {"<Hebrew name>": bytes},
                          "name": {"he": ..., "en": ..., "fr": ...}}}}

``text`` is ``static/offline/tanakh.json``. A part is one kind of content, saved for the whole
Tanakh or for one book: "rashi" is each chapter as the reader asks for it (the verses with Rashi),
"english" its English translation, and every other part a commentary by its id (the targums
first), from ``data/<id>.zip``, with its name in each language so the page can name it before
the server answers. A book a part has nothing on is left out of its ``books``.
``ahead`` is the most the coming days download when kept ready: the largest Torah file in
``static/chapters/`` (the run reads those first) and ``AHEAD_CHAPTERS`` average chapters.

    python -m scripts.build_offline_sizes
"""

from __future__ import annotations

import gzip
import json
import sys
import zipfile
from pathlib import Path
from typing import Any

from app.commentary import KNOWN_COMMENTARIES
from app.corpus import DATA_PATH

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "static" / "offline" / "sizes.json"
TEXT_FILE = ROOT / "static" / "offline" / "tanakh.json"
CHAPTER_FILES = ROOT / "static" / "chapters"
DATA_DIR = ROOT / "data"
AHEAD_CHAPTERS = 40


def _text_size(value: Any) -> int:
    return len(json.dumps(value, ensure_ascii=False).encode("utf-8"))


def _members(archive: Path) -> dict[str, int]:
    with zipfile.ZipFile(archive) as opened:
        return {info.filename: info.file_size for info in opened.infolist()}


def _part(books: dict[str, int]) -> dict[str, Any]:
    kept = {name: round(size, -3) for name, size in books.items() if size}
    return {"bytes": sum(kept.values()), "books": kept}


def sizes(
    dataset: dict[str, Any], data_dir: Path, text_bytes: int, shipped_bytes: int
) -> dict[str, Any]:
    """The sizes, from the full dataset and the commentary archives in ``data_dir``."""
    chapters = {
        book["he"]: _text_size(book["chapters"]) + _text_size(book.get("rashi") or [])
        for book in dataset["books"]
    }
    english = _members(data_dir / "tanakh.en.zip")
    parts = {
        "rashi": _part(chapters),
        "english": _part({b["he"]: english.get(f"{b['en']}.json", 0) for b in dataset["books"]}),
    }
    for commentary in KNOWN_COMMENTARIES:
        if not (data_dir / commentary.data_file).is_file():
            continue
        members = _members(data_dir / commentary.data_file)
        parts[commentary.id] = _part(
            {b["he"]: members.get(f"{b['en']}.json", 0) for b in dataset["books"]}
        )
        name = {"he": commentary.he, "en": commentary.en, "fr": commentary.fr}
        parts[commentary.id]["name"] = name
    count = sum(len(book["chapters"]) for book in dataset["books"])
    ahead = round(shipped_bytes + sum(chapters.values()) * AHEAD_CHAPTERS // count, -3)
    return {"text": round(text_bytes, -3), "ahead": ahead, "parts": parts}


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
