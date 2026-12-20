#!/usr/bin/env python3
"""Write ``static/offline/tanakh.json``: the whole Tanakh, for reading and searching with no server.

The page reads this file only when the API cannot be reached, and answers ``/api/search``,
``/api/phrase``, ``/api/chapter`` and ``/api/books`` from it with ``static/offline.js``,
once the visitor has saved it on the device from the settings; it is never saved without
asking. Rashi and the other commentaries are left out: they would more than double the file,
and they stay on the server.

    python -m scripts.build_offline
"""

from __future__ import annotations

import gzip
import json
import sys
from pathlib import Path
from typing import Any

from app.corpus import DATA_PATH

TARGET = Path(__file__).resolve().parent.parent / "static" / "offline" / "tanakh.json"


def offline_dataset(dataset: dict[str, Any]) -> dict[str, Any]:
    """The parts of ``data/tanakh.json.gz`` the offline engine needs: each book's names,
    section and verse text, chapter by chapter."""
    return {
        "version": dataset["version"],
        "source": dataset["source"],
        "license": dataset["license"],
        "books": [
            {
                "he": book["he"],
                "en": book["en"],
                "fr": book["fr"],
                "section": book["sectionHe"],
                "chapters": book["chapters"],
            }
            for book in dataset["books"]
        ],
    }


def render(dataset: dict[str, Any]) -> str:
    """The file's exact text, so a rebuild from the same data changes nothing."""
    return json.dumps(offline_dataset(dataset), ensure_ascii=False, separators=(",", ":"))


def load_dataset() -> dict[str, Any]:
    """The full dataset the server loads, ``data/tanakh.json.gz``."""
    with gzip.open(DATA_PATH, "rt", encoding="utf-8") as handle:
        dataset: dict[str, Any] = json.load(handle)
    return dataset


def main() -> int:
    dataset = load_dataset()
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    TARGET.write_text(render(dataset), encoding="utf-8")
    print(f"Wrote {TARGET.stat().st_size / 1048576:.1f} MB", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
