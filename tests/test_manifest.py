"""Tests for static/manifest.json: what the installed app is allowed to do."""

import json
from pathlib import Path

MANIFEST = Path(__file__).resolve().parent.parent / "static" / "manifest.json"


class TestRelatedApplications:
    def test_names_this_site_among_at_most_three_apps_and_does_not_replace_installing_it(self):
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        related = manifest["related_applications"]
        assert related[0]["url"] == "https://ot-va-ot.vercel.app/manifest.json"
        assert len(related) <= 3  # Chrome reads no more
        assert not manifest.get("prefer_related_applications", False)  # else no offer to install
