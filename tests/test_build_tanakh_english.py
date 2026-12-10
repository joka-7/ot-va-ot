"""Tests for scripts/build_tanakh_english.py: cleaning and lining up the translation."""

import pytest

from scripts.build_tanakh_english import align, clean_verse


class TestCleanVerse:
    @pytest.mark.parametrize(
        ("raw", "clean"),
        [
            ("In the beginning", "In the beginning"),
            ("a<br>b", "ab"),
            (
                'Hear<sup class="footnote-marker">a</sup><i class="footnote">Or: obey</i> me',
                "Hear me",
            ),
            ("God &amp; man", "God & man"),
            ("  spaced \n out  ", "spaced out"),
            ("", ""),
        ],
    )
    def test_gives_plain_text_without_footnotes_or_markup(self, raw, clean):
        assert clean_verse(raw) == clean


class TestAlign:
    @pytest.mark.parametrize(
        ("text", "counts", "expected"),
        [
            ([["a", "b"]], [2], [["a", "b"]]),
            ([["a"]], [3], [["a", "", ""]]),  # a short chapter is padded
            ([["a", "b", "c"]], [2], [["", ""]]),  # a longer one is divided elsewhere: left empty
            ([["a"]], [1, 2], [["a"], ["", ""]]),  # a chapter the version lacks
        ],
    )
    def test_lines_the_chapters_up_with_the_hebrews_verse_counts(self, text, counts, expected):
        assert align(text, counts, "Genesis") == expected
