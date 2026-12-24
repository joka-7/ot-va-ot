"""Tests for the page's stylesheet and strings: a readable header, a message for each failure."""

import re
from pathlib import Path

import pytest

STATIC = Path(__file__).resolve().parent.parent / "static"
# WCAG AA for normal text.
MIN_CONTRAST = 4.5


def _luminance(colour: str) -> float:
    channels = [int(colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    red, green, blue = (
        c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in channels
    )
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def test_the_dark_header_is_dark_enough_for_its_white_text() -> None:
    styles = (STATIC / "styles.css").read_text(encoding="utf-8")
    dark_header = re.search(
        r"@media \(prefers-color-scheme: dark\) \{\s*\.header \{ background: ([^;]+);", styles
    )

    assert dark_header, "the header has no background of its own in the dark theme"
    colours = re.findall(r"#[0-9a-f]{6}", dark_header.group(1))
    assert colours
    assert all(1.05 / (_luminance(colour) + 0.05) >= MIN_CONTRAST for colour in colours)


@pytest.mark.parametrize("key", ["error.offline", "error.offlineHint", "error.unreachable"])
def test_a_failed_connection_has_a_message_in_every_language(key: str) -> None:
    strings = (STATIC / "i18n.js").read_text(encoding="utf-8")

    assert strings.count(f'"{key}":') == 3
