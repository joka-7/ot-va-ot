"""Tests for scripts/build_commentaries.py, on synthetic data (no network)."""

import json
import urllib.error
import zipfile

import pytest

from scripts import build_commentaries as build
from scripts.build_dataset import BOOKS

BOOK_NAMES = [name for _, name in BOOKS]
BIG = {"license": "Public Domain", "text": [["א", "ב", "ג", "ד"]]}


class TestBaseBook:
    @pytest.mark.parametrize(
        ("title", "prefix", "expected"),
        [
            ("Ibn Ezra on Genesis", "Ibn Ezra on ", "Genesis"),
            ("Onkelos Genesis", "Onkelos ", "Genesis"),
            ("Ibn Ezra HaKatzar on Exodus", "Ibn Ezra on ", None),  # a sibling, not this one
            ("Second Version of Ibn Ezra on Esther", "Ibn Ezra on ", None),
            ("Ibn Ezra on Nowhere", "Ibn Ezra on ", None),
        ],
    )
    def test_names_the_book_only_for_the_commentarys_own_title(self, title, prefix, expected):
        assert build.base_book(title, prefix, BOOK_NAMES) == expected


class TestAlign:
    @pytest.mark.parametrize(
        ("text", "counts", "expected"),
        [
            # Short chapters and short books are padded to the verses the book has.
            ([["א"]], [3, 2], [["א", "", ""], ["", ""]]),
            # Several comments on a verse run together; a comment keeps its <b>.
            ([[["א", "<b>ב</b>"]]], [1], [["א <b>ב</b>"]]),
            # More commentary than verses: the chapter is skipped, not misaligned.
            ([["א", "ב", "ג"], ["ד"]], [2, 1], [["", ""], ["ד"]]),
            # A tag outside the allowed few is stripped; an allowed one loses its attributes.
            ([["<i>א</i>"]], [1], [["א"]]),
            ([['<b onmouseover="x()">א</b><br/>']], [1], [["<b>א</b><br>"]]),
        ],
    )
    def test_lines_the_commentary_up_with_the_books_verses(self, text, counts, expected):
        assert build.align(text, counts, "Test") == expected


class TestInlineFootnotes:
    @pytest.mark.parametrize(
        ("text", "expected"),
        [
            (
                'x<sup class="footnote-marker">א</sup><i class="footnote">הערה</i>y',
                "x<small>(א) הערה</small>y",
            ),
            ("no notes", "no notes"),
        ],
    )
    def test_sets_an_embedded_footnote_in_place_as_small_text(self, text, expected):
        assert build.inline_footnotes(text) == expected


class TestBodyOf:
    @pytest.mark.parametrize(
        ("text", "expected"),
        [
            ({"": [["א"]], "Intro": ["ב"]}, [["א"]]),
            ([["א"]], [["א"]]),
            ({"Genesis": []}, {"Genesis": []}),
        ],
    )
    def test_takes_the_chapters_from_under_the_empty_key_when_there_is_an_introduction(
        self, text, expected
    ):
        assert build.body_of(text) == expected


class TestBuildSectioned:
    def test_gives_each_book_the_text_has_lined_up_with_the_verses(self, monkeypatch):
        version = {"license": "Public Domain", "text": {"Genesis": [["א", "ב"]], "Exodus": []}}
        monkeypatch.setattr(build, "choose_version", lambda base, spec: version)
        spec = build.SPECS["siftei-chakhamim"]
        leaf = {"categories": ["Tanakh"], "title": "Siftei Chakhamim"}
        tanakh = {
            "books": [
                {"en": "Genesis", "he": "בראשית", "chapters": [[1, 1, 1]]},
                {"en": "Exodus", "he": "שמות", "chapters": [[1]]},
            ]
        }

        books = build.build_sectioned(spec, leaf, tanakh)

        assert books == [
            {
                "en": "Genesis",
                "he": "בראשית",
                "license": "Public Domain",
                "chapters": [["א", "ב", ""]],
            }
        ]


class TestUsableText:
    @pytest.mark.parametrize(
        ("text", "verses"),
        [
            ([["א", "ב"], [["ג"]]], 3),
            ([["", "ב"]], 1),
            ({"Introduction": ["א"]}, 0),  # keyed by section
            (["א", "ב"], 0),  # a bare string where a chapter's verses belong
            ([[{"x": 1}]], 0),
        ],
    )
    def test_counts_commented_verses_or_rejects_a_shape_it_cannot_line_up(self, text, verses):
        assert build.usable_text(text) == verses


class TestChooseVersion:
    @staticmethod
    def export(monkeypatch, versions):
        def fetch(url):
            if url.endswith("merged.json"):
                return {"versions": [[name, "src"] for name in versions]}
            name = url.rsplit("/", 1)[1].removesuffix(".json").replace("%20", " ")
            return versions[name]

        monkeypatch.setattr(build, "fetch_json", fetch)

    @pytest.mark.parametrize(
        ("versions", "chosen"),
        [
            ({"a": BIG}, "a"),
            ({"a": dict(BIG, license="unknown"), "b": BIG}, "b"),  # a license not allowed
            ({"a": {"license": "Public Domain", "text": [["א"]]}, "b": BIG}, "b"),  # too thin
            (
                {"a": BIG, "b": {"license": "Public Domain", "text": [["א", "ב", "ג", "ד", "ה"]]}},
                "b",  # the fuller of two
            ),
            ({"a": dict(BIG, license="CC-BY-SA")}, None),  # nothing allowed
        ],
    )
    def test_takes_the_fullest_allowed_version(self, monkeypatch, versions, chosen):
        self.export(monkeypatch, versions)
        found = build.choose_version("https://x/", build.SPECS["ibn-ezra"])
        assert found == (versions[chosen] if chosen else None)

    def test_a_commentary_with_no_version_in_the_language_is_none(self, monkeypatch):
        def missing(url):
            raise urllib.error.HTTPError(url, 404, "Not Found", {}, None)

        monkeypatch.setattr(build, "fetch_json", missing)
        assert build.choose_version("https://x/", build.SPECS["ibn-ezra"]) is None


class TestDropThinEnglish:
    @pytest.mark.parametrize(
        ("english_verses", "hebrew_verses", "kept"),
        [
            (10, 10, True),
            (5, 10, True),  # exactly the share
            (4, 10, False),  # a few translated verses among many untranslated
            (3, 0, True),  # no Hebrew to compare with: nothing to fall short of
        ],
    )
    def test_keeps_a_book_only_if_it_covers_enough_of_the_hebrew(
        self, english_verses, hebrew_verses, kept
    ):
        book = {"chapters": [["x"] * english_verses]}
        found = build.drop_thin_english({"Genesis": book}, {"Genesis": hebrew_verses})
        assert ("Genesis" in found) is kept


class TestHebrewVerseCounts:
    def test_counts_rashis_verses_from_the_tanakh_dataset_not_from_an_archive(self):
        counts = build.hebrew_verse_counts("rashi")
        assert counts["Genesis"] > 1000
        assert set(counts) <= set(BOOK_NAMES)


class TestWriteArchive:
    def test_writes_a_header_and_a_member_per_book(self, tmp_path):
        books = [{"en": "Genesis", "he": "בראשית", "license": "CC-BY-NC", "chapters": [["א"]]}]
        target = tmp_path / "x.zip"
        build.write_archive(target, build.SPECS["onkelos"], books)
        with zipfile.ZipFile(target) as archive:
            header = json.loads(archive.read("header.json"))
            member = json.loads(archive.read("Genesis.json"))
        assert header == {
            "id": "onkelos",
            "books": [{"en": "Genesis", "he": "בראשית", "license": "CC-BY-NC"}],
        }
        assert member["chapters"] == [["א"]]


class TestSpecs:
    def test_every_spec_has_a_commentary_the_app_serves_and_an_archive_under_its_licenses(self):
        from app.commentary import KNOWN_COMMENTARIES
        from scripts import build_midrashim

        specs = {**build.SPECS, **build_midrashim.SPECS}
        specs.pop("rashi")  # his Hebrew is in the Tanakh dataset; only his English is built here
        assert set(specs) == {info.id for info in KNOWN_COMMENTARIES}
        for info in KNOWN_COMMENTARIES:
            with zipfile.ZipFile(info.data_path) as archive:
                header = json.loads(archive.read("header.json"))
            licenses = {book["license"] for book in header["books"]}
            assert licenses <= specs[info.id].allowed_licenses, info.id

    def test_every_english_archive_is_under_the_english_licenses(self):
        archives = sorted(build.DATA_DIR.glob("*.en.zip"))
        assert archives
        for path in archives:
            with zipfile.ZipFile(path) as archive:
                header = json.loads(archive.read("header.json"))
            licenses = {book["license"] for book in header["books"]}
            assert licenses <= build.ENGLISH_LICENSES, path.name
