"""static/offline.js answers four API calls on the device; these runs hold it to the server.

Each path below goes both to the app and to the offline engine under Node, and the two answers
must match, apart from what the device does not carry: Rashi, and the commentaries on offer.
Skipped where Node is not installed.
"""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path
from typing import Any
from urllib.parse import urlencode

import pytest
from fastapi.testclient import TestClient

from app.main import app
from scripts import build_offline, build_offline_sizes

HARNESS = Path(__file__).with_name("offline_harness.js")
NODE = shutil.which("node")


def search(names: str, **extra: Any) -> str:
    return "/api/search?" + urlencode({"names": names, **extra})


def phrase(q: str, **extra: Any) -> str:
    return "/api/phrase?" + urlencode({"q": q, **extra})


def chapter(book: str, number: int) -> str:
    return "/api/chapter?" + urlencode({"book": book, "chapter": number})


PATHS = [
    search("שרה"),
    search("יעקב", limit=3),
    search("בת שבע"),
    search("דוד, שרה"),
    search("אסתר; מרדכי، המן"),
    search("אברהם", limit=0),
    search(""),
    search("abc"),
    search("א,ב,ג,ד"),
    phrase("על פני"),
    phrase("ברא"),
    phrase("בְּרֵאשִׁית"),
    phrase("אלהים ארץ", ordered="false"),
    phrase("משה", scope="תורה", limit=5),
    phrase("משה", scope="יהושע"),
    phrase("משה", scope="אין כזה"),
    phrase("שָׁלוֹם"),
    phrase("א"),
    phrase("   "),
    phrase("abc"),
    phrase("א" * 201),
    chapter("בראשית", 1),
    chapter("בראשית", 50),
    chapter("מלאכי", 3),
    chapter("דברי הימים ב", 36),
    chapter("אין כזה", 1),
    chapter("בראשית", 51),
    "/api/books",
]


def without_device_gaps(value: Any) -> Any:
    """Blank what the device does not carry: Rashi on each verse, and the commentary lists."""
    if isinstance(value, dict):
        blank: dict[str, Any] = {"rashi": "", "commentaries": [], "searchSources": []}
        return {
            key: blank[key] if key in blank else without_device_gaps(item)
            for key, item in value.items()
        }
    if isinstance(value, list):
        return [without_device_gaps(item) for item in value]
    return value


@pytest.fixture(scope="module")
def offline_answers(tmp_path_factory: pytest.TempPathFactory) -> list[dict[str, Any]]:
    if NODE is None:
        pytest.skip("node is not installed")
    corpus = tmp_path_factory.mktemp("offline") / "tanakh.json"
    corpus.write_text(build_offline.render(build_offline.load_dataset()), encoding="utf-8")
    run = subprocess.run(
        [NODE, str(HARNESS), str(corpus)],
        input=json.dumps(PATHS),
        capture_output=True,
        text=True,
        check=True,
        timeout=300,
    )
    answers: list[dict[str, Any]] = json.loads(run.stdout)
    return answers


@pytest.mark.parametrize("index", range(len(PATHS)), ids=PATHS)
def test_offline_answer_matches_the_server(offline_answers, index):
    path = PATHS[index]
    server = TestClient(app).get(path)
    local = offline_answers[index]

    assert local["status"] == server.status_code
    if server.status_code == 200:
        assert local["body"] == without_device_gaps(server.json())
    else:
        assert local["body"]["code"] == server.json()["code"]


def test_the_committed_file_is_current():
    committed = build_offline.TARGET.read_text(encoding="utf-8")

    assert committed == build_offline.render(build_offline.load_dataset())


def test_the_file_carries_every_verse_and_no_commentary():
    data = json.loads(build_offline.TARGET.read_text(encoding="utf-8"))

    assert sum(len(c) for book in data["books"] for c in book["chapters"]) == 23206
    assert all("rashi" not in book for book in data["books"])


def test_the_committed_sizes_are_current():
    """The settings show these sizes before anything is saved, so they follow the data."""
    committed = build_offline_sizes.TARGET.read_text(encoding="utf-8")
    assert committed == build_offline_sizes.render(build_offline.load_dataset())


def test_every_part_has_its_books_and_total():
    sizes = json.loads(build_offline_sizes.TARGET.read_text(encoding="utf-8"))
    body = TestClient(app).get("/api/books").json()
    books = {book["he"] for book in body["books"]}
    parts = sizes["parts"]
    assert set(parts["rashi"]["books"]) == books
    assert {"rashi", "english"} | {c["id"] for c in body["commentaries"]} >= set(parts)
    for part in parts.values():
        assert set(part["books"]) <= books
        assert part["bytes"] == sum(part["books"].values()) > 0
    assert sizes["text"] > 0
    assert sizes["ahead"] > 0
