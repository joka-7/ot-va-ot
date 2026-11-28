#!/usr/bin/env python3
"""Build the midrashim the reader shows under a verse of the Torah but never searches.

A midrash is not indexed by verse the way a commentary is, so it is lined up through
Sefaria's table of links: each link joins a passage of the midrash to the Torah verse it
explains. The links are streamed once (about 700 MB) and only the Torah rows of the chosen
midrashim are kept. Each is written as ``data/<id>.zip`` in the shape ``app/commentary.py``
reads for any commentary: a ``header.json`` and a member per book, one block per verse.

A midrash whose only versions are not under an allowed license is left out and reported,
not guessed at. A link over a range longer than ``MAX_LINKED_VERSES`` is skipped, since a
passage tied to a whole parasha explains none of its verses in particular.

    python -m scripts.build_midrashim                      # all, or --midrash mekhilta

Source : https://github.com/Sefaria/Sefaria-Export
"""

from __future__ import annotations

import argparse
import csv
import gzip
import io
import json
import re
import sys
import urllib.parse
import urllib.request
import zipfile
from collections import defaultdict
from collections.abc import Iterator, Mapping, Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from app.hebrew import he_number
from scripts.build_commentaries import DATA_DIR, EXPORT, TANAKH_PATH, fetch_json
from scripts.build_dataset import clean_rashi_comment

LINK_FILES = 18
MAX_LINKED_VERSES = 5
MAX_PASSAGES_PER_VERSE = 6
MAX_PASSAGE_CHARS = 1500
TORAH_BOOKS = ("Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy")
TORAH_REF = re.compile(
    r"^(?P<book>[A-Za-z]+) (?P<chapter>\d+):(?P<verse>\d+)"
    r"(?:-(?:(?P<end_chapter>\d+):)?(?P<end_verse>\d+))?$"
)
# A third number (a line within a verse) is read past: the verse is shown whole.
CITATION_TAIL = re.compile(r"^ (?P<chapter>\d+)(?::(?P<segment>\d+))?(?::\d+)*(?:-.*)?$")

MEKHILTA_TRACTATES = {
    "Tractate Pischa": "פסחא",
    "Tractate Vayehi Beshalach": "ויהי בשלח",
    "Tractate Shirah": "שירתא",
    "Tractate Vayassa": "ויסע",
    "Tractate Amalek": "עמלק",
    "Tractate Bachodesh": "בחודש",
    "Tractate Nezikin": "נזיקין",
    "Tractate Kaspa": "כספא",
    "Tractate Shabbata": "שבתא",
}


@dataclass(frozen=True)
class Source:
    """One text in the export, and how a passage of it is headed."""

    toc_title: str  # its title in the table of contents
    he_title: str
    node_names: Mapping[str, str] | None = None  # English section key -> Hebrew, if sectioned
    book: str | None = None  # the book of the Torah it comments on, if it is on one
    node_books: Mapping[str, str] | None = None  # section key -> book, if its sections are


@dataclass(frozen=True)
class MidrashSpec:
    """One archive: the text(s) it is built from, and which licenses may be shown."""

    id: str
    sources: tuple[Source, ...]
    allowed_licenses: frozenset[str]


BOOKS_EN = {
    "בראשית": "Genesis",
    "שמות": "Exodus",
    "ויקרא": "Leviticus",
    "במדבר": "Numbers",
    "דברים": "Deuteronomy",
}


def _portions() -> list[dict[str, Any]]:
    portions: list[dict[str, Any]] = json.loads(
        (DATA_DIR / "parashot.json").read_text(encoding="utf-8")
    )
    return portions


def _parasha_names() -> dict[str, str]:
    names = {portion["en"]: portion["he"] for portion in _portions()}
    return {**names, **{f"Appendix to {en}": f"נספח {he}" for en, he in names.items()}}


def _parasha_books() -> dict[str, str]:
    books = {portion["en"]: BOOKS_EN[portion["book"]] for portion in _portions()}
    return {**books, **{f"Appendix to {en}": book for en, book in books.items()}}


# The books of the Torah as a midrash keys its sections: by English or by transliterated name.
TORAH_SECTIONS = {
    "Genesis": "בראשית",
    "Exodus": "שמות",
    "Leviticus": "ויקרא",
    "Numbers": "במדבר",
    "Deuteronomy": "דברים",
    "Bereshit": "בראשית",
    "Shemot": "שמות",
    "Vayikra": "ויקרא",
    "Bamidbar": "במדבר",
    "Devarim": "דברים",
}
TORAH_SECTION_BOOKS = {
    "Genesis": "Genesis",
    "Exodus": "Exodus",
    "Leviticus": "Leviticus",
    "Numbers": "Numbers",
    "Deuteronomy": "Deuteronomy",
    "Bereshit": "Genesis",
    "Shemot": "Exodus",
    "Vayikra": "Leviticus",
    "Bamidbar": "Numbers",
    "Devarim": "Deuteronomy",
}
PUBLIC = frozenset({"Public Domain", "CC0"})

SPECS: dict[str, MidrashSpec] = {
    spec.id: spec
    for spec in (
        # Beeri's edition is CC-BY-NC, the only version Sefaria has of it, as with Onkelos.
        MidrashSpec(
            "mekhilta",
            (
                Source(
                    "Mekhilta DeRabbi Yishmael",
                    "מכילתא דרבי ישמעאל",
                    MEKHILTA_TRACTATES,
                    book="Exodus",
                ),
            ),
            frozenset({"CC-BY-NC"}),
        ),
        MidrashSpec(
            "tanchuma-buber",
            (
                Source(
                    "Midrash Tanchuma Buber",
                    "תנחומא בובר",
                    _parasha_names(),
                    node_books=_parasha_books(),
                ),
            ),
            PUBLIC,
        ),
        MidrashSpec(
            "sifrei-devarim", (Source("Sifrei Devarim", "ספרי דברים", book="Deuteronomy"),), PUBLIC
        ),
        # Sefaria's only Hebrew version of each Rabbah is licensed "unknown" (the Torat Emet
        # text), which the page says in its credit line rather than showing the word as a license.
        MidrashSpec(
            "midrash-rabbah",
            (
                Source("Bereshit Rabbah", "בראשית רבה", book="Genesis"),
                Source("Shemot Rabbah", "שמות רבה", book="Exodus"),
                Source("Vayikra Rabbah", "ויקרא רבה", book="Leviticus"),
                Source("Bamidbar Rabbah", "במדבר רבה", book="Numbers"),
                Source("Devarim Rabbah", "דברים רבה", book="Deuteronomy"),
            ),
            frozenset({"unknown"}),
        ),
        # Wikisource's text, CC-BY-SA: shown with its license, and the archive is under it too.
        MidrashSpec(
            "sifrei-bamidbar",
            (Source("Sifrei Bamidbar", "ספרי במדבר", book="Numbers"),),
            frozenset({"CC-BY-SA"}),
        ),
        MidrashSpec(
            "yalkut-shimoni",
            (Source("Yalkut Shimoni on Torah", "ילקוט שמעוני"),),
            frozenset({"CC-BY-NC"}),
        ),
        MidrashSpec(
            "lekach-tov",
            (
                Source(
                    "Midrash Lekach Tov", "לקח טוב", TORAH_SECTIONS, node_books=TORAH_SECTION_BOOKS
                ),
            ),
            PUBLIC,
        ),
        MidrashSpec(
            "sekhel-tov",
            (
                Source(
                    "Midrash Sekhel Tov", "שכל טוב", TORAH_SECTIONS, node_books=TORAH_SECTION_BOOKS
                ),
            ),
            PUBLIC,
        ),
        MidrashSpec(
            "midrash-aggadah",
            (
                Source(
                    "Midrash Aggadah", "מדרש אגדה", TORAH_SECTIONS, node_books=TORAH_SECTION_BOOKS
                ),
            ),
            PUBLIC,
        ),
        MidrashSpec(
            "midrash-tannaim",
            (Source("Midrash Tannaim on Deuteronomy", "מדרש תנאים", book="Deuteronomy"),),
            PUBLIC,
        ),
        MidrashSpec(
            "aggadat-bereshit",
            (Source("Aggadat Bereshit", "אגדת בראשית", book="Genesis"),),
            PUBLIC,
        ),
        MidrashSpec(
            "tanchuma",
            (
                Source(
                    "Midrash Tanchuma", "תנחומא", _parasha_names(), node_books=_parasha_books()
                ),
            ),
            PUBLIC,
        ),
    )
}


def torah_links() -> Iterator[Link]:
    """Every link from a passage of a midrash to a verse of the Torah, from the export.

    Yields:
        ``(text title, passage citation, Torah reference)``, e.g.
        ``("Sifrei Devarim", "Sifrei Devarim 32:1", "Deuteronomy 10:20")``.
    """
    for number in range(LINK_FILES):
        print(f"  links{number}.csv", file=sys.stderr)
        with urllib.request.urlopen(  # nosec B310 - fixed https host
            f"{EXPORT}/links/links{number}.csv", timeout=300
        ) as response:
            for row in csv.reader(io.TextIOWrapper(response, encoding="utf-8")):
                if len(row) < 7:
                    continue
                first, second, _, title_1, title_2, category_1, category_2 = row[:7]
                for citation, torah, title, category, other in (
                    (first, second, title_1, category_1, category_2),
                    (second, first, title_2, category_2, category_1),
                ):
                    if category == "Midrash" and other == "Tanakh" and TORAH_REF.match(torah):
                        yield title, citation, torah


def verses_of(ref: str, verse_counts: Mapping[str, Sequence[int]]) -> list[tuple[str, int, int]]:
    """The ``(book, chapter, verse)`` of each verse a Torah reference covers.

    Returns an empty list for a range longer than ``MAX_LINKED_VERSES`` or one that does
    not lie inside the book.
    """
    match = TORAH_REF.match(ref)
    if match is None or match["book"] not in verse_counts:
        return []
    book = match["book"]
    counts = verse_counts[book]
    chapter, verse = int(match["chapter"]), int(match["verse"])
    end_chapter = int(match["end_chapter"] or chapter)
    end_verse = int(match["end_verse"] or verse)
    found: list[tuple[str, int, int]] = []
    while (chapter, verse) <= (end_chapter, end_verse):
        if chapter > len(counts):
            return []
        if verse > counts[chapter - 1]:
            chapter, verse = chapter + 1, 1
            continue
        found.append((book, chapter, verse))
        if len(found) > MAX_LINKED_VERSES:
            return []
        verse += 1
    return found


def shorten(text: str, limit: int = MAX_PASSAGE_CHARS) -> str:
    """``text`` cut at a word boundary within ``limit`` characters, with an ellipsis."""
    if len(text) <= limit:
        return text
    return text[:limit].rsplit(" ", 1)[0].rstrip(" ,;:.") + "…"


def _pieces(part: object) -> list[str]:
    """The strings in a passage, however it is nested; an empty placeholder (``false``) is none."""
    if isinstance(part, str):
        return [part]
    if isinstance(part, list):
        return [piece for item in part for piece in _pieces(item)]
    if part is None or part is False:
        return []
    raise ValueError(f"unexpected {type(part).__name__} in a midrash's text")


def passage_at(text: Any, node: str, chapter: int, segment: int | None) -> str | None:
    """One cleaned passage of a midrash, or ``None`` if the text has nothing there.

    Args:
        text: The version's ``text``: sections of chapters of segments, or chapters of
            segments for a midrash with no sections.
        node: The section's key, or ``""`` if the midrash has none.
        chapter: The chapter, from 1.
        segment: The segment, from 1, or ``None`` for the whole chapter.
    """
    body = text.get(node) if isinstance(text, dict) else text
    if not isinstance(body, list) or not 1 <= chapter <= len(body):
        return None
    chapter_text = body[chapter - 1]
    if segment is not None:
        chapter_text = chapter_text[segment - 1] if 1 <= segment <= len(chapter_text) else []
    pieces = [clean_rashi_comment(piece) for piece in _pieces(chapter_text)]
    return " ".join(piece for piece in pieces if piece) or None


def chosen_text(source: Source, allowed: frozenset[str]) -> tuple[Any, str]:
    """The text and license of the allowed version with the most text, or ``SystemExit``."""
    toc = fetch_json(f"{EXPORT}/table_of_contents.json")
    leaf = next(leaf for leaf in _leaves(toc) if leaf.get("title") == source.toc_title)
    path = urllib.parse.quote("/".join([*leaf["categories"], leaf["title"]]))
    base = f"{EXPORT}/json/{path}/Hebrew/"
    best: tuple[int, Any, str] | None = None
    for name, *_ in fetch_json(base + "merged.json")["versions"]:
        version = fetch_json(base + urllib.parse.quote(f"{name}.json"))
        if version.get("license") not in allowed:
            continue
        size = len(json.dumps(version["text"], ensure_ascii=False))
        if best is None or size > best[0]:
            best = (size, version["text"], version["license"])
    if best is None:
        raise SystemExit(f"{source.toc_title}: no version under {sorted(allowed)}")
    return best[1], best[2]


def _leaves(nodes: Any) -> Iterator[dict[str, Any]]:
    for node in nodes:
        if "contents" in node:
            yield from _leaves(node["contents"])
        else:
            yield node


def label(source: Source, node: str, chapter: int, segment: int | None) -> str:
    """The heading of a passage, e.g. ``תנחומא בובר בלק כ׳:א׳``."""
    parts = [source.he_title]
    if node:
        parts.append((source.node_names or {}).get(node, node))
    spot = he_number(chapter) + (f":{he_number(segment)}" if segment is not None else "")
    return " ".join([*parts, spot])


Link = tuple[str, str, str]  # (text title, passage citation, Torah reference)


def links_of(source: Source, links: Sequence[Link]) -> list[Link]:
    """The links whose passage is in ``source``'s text."""
    return [
        link
        for link in links
        if link[0] == source.toc_title or link[0].startswith(source.toc_title + ", ")
    ]


def build(spec: MidrashSpec, tanakh: dict[str, Any], links: Sequence[Link]) -> list[dict[str, Any]]:
    """The midrash lined up with each book of the Torah that it is linked to."""
    verse_counts = {
        book["en"]: [len(chapter) for chapter in book["chapters"]]
        for book in tanakh["books"]
        if book["en"] in TORAH_BOOKS
    }
    found: dict[tuple[str, int, int], dict[tuple[int, int, str, int, int], str]] = defaultdict(
        dict
    )
    licenses = set()
    for position, source in enumerate(spec.sources):
        text, source_license = chosen_text(source, spec.allowed_licenses)
        licenses.add(source_license)
        for title, citation, torah in links_of(source, links):
            node = title[len(source.toc_title) + 2 :]
            tail = CITATION_TAIL.match(citation[len(title) :])
            if tail is None:
                continue
            chapter = int(tail["chapter"])
            segment = int(tail["segment"]) if tail["segment"] else None
            passage = passage_at(text, node, chapter, segment)
            if passage is None:
                continue
            html = f"<b>{label(source, node, chapter, segment)}</b> {shorten(passage)}"
            own_book = (source.node_books or {}).get(node, source.book)
            for verse in verses_of(torah, verse_counts):
                # A passage on another book that only quotes this verse comes after those on it.
                quoted = 0 if own_book is None or own_book == verse[0] else 1
                found[verse][(quoted, position, node, chapter, segment or 0)] = html
    if len(licenses) != 1:
        raise SystemExit(f"{spec.id}: its texts are under different licenses: {sorted(licenses)}")
    (license_name,) = licenses

    books = []
    for book in tanakh["books"]:
        if book["en"] not in TORAH_BOOKS:
            continue
        chapters = [
            [
                "<br><br>".join(
                    found[(book["en"], number, verse)][key]
                    for key in sorted(found[(book["en"], number, verse)])[:MAX_PASSAGES_PER_VERSE]
                )
                for verse in range(1, len(chapter) + 1)
            ]
            for number, chapter in enumerate(book["chapters"], start=1)
        ]
        covered = sum(1 for chapter in chapters for block in chapter if block)
        print(f"  {book['en']:<12} {covered:>5} verses", file=sys.stderr)
        if covered:
            books.append(
                {"en": book["en"], "he": book["he"], "license": license_name, "chapters": chapters}
            )
    return books


def write_archive(target: Path, archive_id: str, books: Sequence[dict[str, Any]]) -> None:
    """Write ``header.json`` and a member per book, in canonical book order."""
    header = {
        "id": archive_id,
        "books": [{"en": b["en"], "he": b["he"], "license": b["license"]} for b in books],
    }
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        archive.writestr(
            "header.json", json.dumps(header, ensure_ascii=False, separators=(",", ":"))
        )
        for book in books:
            member = json.dumps(book, ensure_ascii=False, separators=(",", ":"))
            archive.writestr(f"{book['en']}.json", member)


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build a midrash's archive under data/.")
    parser.add_argument("--midrash", choices=sorted(SPECS), action="append")
    chosen = parser.parse_args(argv).midrash or sorted(SPECS)
    specs = [SPECS[name] for name in chosen]
    with gzip.open(TANAKH_PATH, "rt", encoding="utf-8") as handle:
        tanakh = json.load(handle)
    print("Reading the links…", file=sys.stderr)
    wanted = [
        link
        for link in torah_links()
        if any(links_of(source, [link]) for spec in specs for source in spec.sources)
    ]
    for spec in specs:
        print(f"Building {spec.id}…", file=sys.stderr)
        books = build(spec, tanakh, wanted)
        if not books:
            raise SystemExit(f"{spec.id}: no verse of the Torah is linked to it")
        target = DATA_DIR / f"{spec.id}.zip"
        write_archive(target, spec.id, books)
        print(f"Wrote {target}: {target.stat().st_size / 1024 / 1024:.2f} MB", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
