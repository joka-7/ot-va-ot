"""Tests for static/privacy.html: it names every kind of data the app keeps in the browser."""

import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
PRIVACY_PAGE = ROOT / "static" / "privacy.html"

# The phrase on the privacy page that covers each kind of data.
SETTINGS = "הגדרות התצוגה"
STUDY = "הלימוד שלכם"
SAVED = "פרקים וחיפושים ששמרתם"
AI = "מפתחות API"
DRIVE = "אישור הגישה של Google"
ACCOUNT = "כתובת הדוא״ל של החשבון"
DEVICE = "מזהה אקראי של המכשיר"
OTHER_DEVICES = "האחרונים שהגיעו ממכשירים אחרים"
MARKS = "סימונים טכניים"
OFFLINE = "עותק של קבצי האפליקציה"
RETURN = "אז קבענו"

# Every name the code stores data under in this browser (localStorage, sessionStorage, IndexedDB
# and the service worker's cache), with the phrase that covers it. A new name fails
# test_every_stored_name_is_covered until it is added here: the moment to check that the privacy
# page still says what stays on the device.
COVERED_BY = {
    "pasuk-leshem:keep-ahead": SETTINGS,
    "pasuk-leshem:keep-ahead-wifi": SETTINGS,
    "pasuk-leshem:locale": SETTINGS,
    "pasuk-leshem:reminder-time": MARKS,
    "pasuk-leshem:search-lang": SETTINGS,
    "pasuk-leshem:text-lang": SETTINGS,
    "pasuk-leshem:show-numbers": SETTINGS,
    "pasuk-leshem:section-titles": SETTINGS,
    "pasuk-leshem:reader-buttons": SETTINGS,
    "pasuk-leshem:theme": SETTINGS,
    "pasuk-leshem:text-size": SETTINGS,
    "pasuk-leshem:reader-commentaries": SETTINGS,
    "pasuk-leshem:reader-midrash": SETTINGS,
    "pasuk-leshem:reader-rashi": SETTINGS,
    "pasuk-leshem:search-scope": SETTINGS,
    "pasuk-leshem:search-sources": SETTINGS,
    "pasuk-leshem:calendar": SETTINGS,
    "pasuk-leshem:daily": SETTINGS,
    "pasuk-leshem:bookmarks": STUDY,
    "pasuk-leshem:places": STUDY,
    "pasuk-leshem:notes": STUDY,
    "pasuk-leshem:done": STUDY,
    "pasuk-leshem:done-times": STUDY,
    "pasuk-leshem:daily-done": STUDY,
    "pasuk-leshem:reader-position": STUDY,
    "pasuk-leshem:week-plans": STUDY,
    "pasuk-leshem:week-progress": STUDY,
    "pasuk-leshem:ai-config": AI,
    "pasuk-leshem:ai-external-chat-favorite": AI,
    "pasuk-leshem:drive-on": DRIVE,
    "pasuk-leshem:drive-token": DRIVE,
    "pasuk-leshem:drive-ledger": DRIVE,
    "pasuk-leshem:drive-marks": DRIVE,
    "pasuk-leshem:drive-deleted": DRIVE,
    "pasuk-leshem:drive-account": ACCOUNT,
    "pasuk-leshem:drive-device": DEVICE,
    "pasuk-leshem:drive-recent-sig": DEVICE,
    "pasuk-leshem:recent-remote": OTHER_DEVICES,
    "pasuk-leshem:recent-hidden": OTHER_DEVICES,
    "pasuk-leshem:storage-persist-asked": MARKS,
    "pasuk-leshem:locale-changed": MARKS,
    "pasuk-leshem:recent-limit": MARKS,
    "ot-va-ot:tour-seen": MARKS,
    "ot-va-ot:guide-tried": MARKS,
    "ot-va-ot:guide-saved": MARKS,
    "pasuk-leshem:installed": MARKS,
    "pasuk-leshem:install-offer": MARKS,
    "pasuk-leshem:offline-offer": MARKS,
    "pasuk-leshem": SAVED,
    "pasuk-leshem-shell-v2": OFFLINE,
    "ot-va-ot-offline-v1": OFFLINE,
    "kavanu-return": RETURN,
}

# A storage name written out as a string, and the keys drive-sync.js builds from its prefix. A name
# assembled any other way (`KEY.replace(...)`) is not seen; give such names their own literal.
STORED_NAME = re.compile(r"[\"'`]((?:pasuk-leshem|ot-va-ot)(?:[:-][\w.-]+)?|kavanu-return)[\"'`]")
DRIVE_KEY = re.compile(r'prefix \+ ":([\w-]+)"')


def stored_names() -> set[str]:
    """Every storage name in the page's code (static/*.js and the React sources)."""
    sources = [*(ROOT / "static").glob("*.js"), *(ROOT / "frontend" / "src").rglob("*.ts*")]
    names: set[str] = set()
    for path in sources:
        code = path.read_text(encoding="utf-8")
        names |= set(STORED_NAME.findall(code))
        names |= {f"pasuk-leshem:{suffix}" for suffix in DRIVE_KEY.findall(code)}
    return names


class TestPrivacyPage:
    def test_every_stored_name_is_covered(self):
        assert stored_names() - COVERED_BY.keys() == set()

    def test_lists_no_name_the_code_no_longer_uses(self):
        assert COVERED_BY.keys() - stored_names() == set()

    @pytest.mark.parametrize("phrase", sorted(set(COVERED_BY.values())))
    def test_names_each_kind_of_stored_data(self, phrase):
        assert phrase in PRIVACY_PAGE.read_text(encoding="utf-8")
