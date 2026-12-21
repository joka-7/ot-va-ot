"""Tests for app/feedback.py and POST /api/feedback."""

import asyncio
import json
import time
import urllib.request

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app import main
from app.feedback import (
    FeedbackConfig,
    FeedbackDeliveryError,
    FeedbackNotConfiguredError,
    FeedbackReport,
    file_feedback,
    issue_payload,
)
from app.main import app
from app.rate_limit import RateLimitConfig, RateLimiter

CONFIG = FeedbackConfig("token-value", "owner/repo", "my-app")


def report(**fields):
    return FeedbackReport(**{"kind": "bug", "message": "The page jumps", **fields})


class TestFeedbackReport:
    @pytest.mark.parametrize(
        "fields",
        [
            {"kind": "praise"},
            {"message": "no"},
            {"message": "x" * 2001},
            {"contact": "x" * 201},
            {"unexpected": "field"},
        ],
    )
    def test_rejects_what_the_form_cannot_send(self, fields):
        with pytest.raises(ValidationError):
            report(**fields)


class TestFeedbackConfig:
    @pytest.mark.parametrize(
        ("environ", "expected"),
        [
            ({}, FeedbackConfig(None, "default/repo", "repo", False)),
            ({"FEEDBACK_GITHUB_TOKEN": "  "}, FeedbackConfig(None, "default/repo", "repo", False)),
            (
                {"FEEDBACK_GITHUB_TOKEN": " t ", "FEEDBACK_GITHUB_REPO": "a/b"},
                FeedbackConfig("t", "a/b", "repo", True),
            ),
        ],
    )
    def test_reads_the_token_and_the_repository(self, environ, expected):
        assert FeedbackConfig.from_environ(environ, "default/repo") == expected


class TestIssuePayload:
    def test_titles_the_issue_by_kind_and_first_line(self):
        payload = issue_payload(
            report(kind="idea", message="\n  Add a dark mode\nplease"), "my-app"
        )

        assert payload["title"] == "[my-app] [idea] Add a dark mode"

    def test_shortens_a_long_title(self):
        payload = issue_payload(report(message="word " * 40), "my-app")

        assert len(payload["title"]) <= len("[my-app] [bug] ") + 70
        assert payload["title"].endswith("…")

    def test_keeps_the_visitors_text_inside_a_code_fence(self):
        body = issue_payload(report(message="@someone see [x](http://evil) ```` end"), "my-app")[
            "body"
        ]

        fence = body.split("\n")[3]
        assert set(fence) == {"`"}
        assert len(fence) > 4  # longer than the longest run in the text
        assert body.count(fence) == 2

    def test_names_the_app_the_report_came_from(self):
        body = issue_payload(report(), "my-app")["body"]

        assert body.startswith("**App:** my-app\n")

    def test_leaves_the_email_out_unless_the_repository_is_private(self):
        body = issue_payload(report(contact="me@example.com"), "my-app")["body"]

        assert "me@example.com" not in body

    def test_puts_the_email_in_a_fence_in_a_private_repository(self):
        body = issue_payload(report(contact=" me@example.com "), "my-app", True)["body"]

        assert "**Contact:**\n```\nme@example.com\n```" in body

    def test_skips_the_contact_section_when_no_email_was_given(self):
        body = issue_payload(report(contact="  "), "my-app", True)["body"]

        assert "Contact" not in body


class TestFileFeedback:
    def run(self, config=CONFIG, status=201, error=None):
        sent = []

        def send(request: urllib.request.Request) -> int:
            sent.append(request)
            if error:
                raise error
            return status

        asyncio.run(file_feedback(report(), config, send))
        return sent

    def test_posts_the_issue_to_the_repository_with_the_token(self):
        (request,) = self.run()

        assert request.full_url == "https://api.github.com/repos/owner/repo/issues"
        assert request.get_header("Authorization") == "Bearer token-value"
        assert json.loads(request.data)["title"] == "[my-app] [bug] The page jumps"

    @pytest.mark.parametrize(
        "config", [FeedbackConfig(None, "a/b", "x"), FeedbackConfig("t", "a b", "x")]
    )
    def test_refuses_without_a_token_or_with_a_bad_repository(self, config):
        with pytest.raises(FeedbackNotConfiguredError):
            self.run(config)

    @pytest.mark.parametrize("kwargs", [{"status": 422}, {"error": OSError("down")}])
    def test_reports_a_refusal_or_an_unreachable_github(self, kwargs):
        with pytest.raises(FeedbackDeliveryError):
            self.run(**kwargs)


class TestFeedbackEndpoint:
    @pytest.fixture
    def client(self, monkeypatch):
        monkeypatch.setattr(
            main,
            "feedback_limiter",
            RateLimiter(RateLimitConfig(per_minute=1, burst=3), time.monotonic),
        )
        monkeypatch.setattr(
            main,
            "feedback_total_limiter",
            RateLimiter(RateLimitConfig(per_minute=1, burst=10), time.monotonic),
        )
        self.filed = []

        async def fake(report, config):
            self.filed.append(report)

        monkeypatch.setattr(main, "file_feedback", fake)
        return TestClient(app)

    def post(self, client, **fields):
        return client.post(
            "/api/feedback", json={"kind": "idea", "message": "More cycles", **fields}
        )

    def test_files_the_report(self, client):
        response = self.post(client)

        assert (response.status_code, response.json()) == (201, {"ok": True})
        assert self.filed[0].message == "More cycles"

    def test_answers_a_bot_as_if_it_worked_and_files_nothing(self, client):
        response = self.post(client, website="http://spam")

        assert response.status_code == 201
        assert self.filed == []

    def test_refuses_the_fourth_report_in_a_row(self, client):
        statuses = [self.post(client).status_code for _ in range(4)]

        assert statuses == [201, 201, 201, 429]

    def test_caps_the_reports_of_all_visitors_together(self, client, monkeypatch):
        monkeypatch.setattr(
            main,
            "feedback_total_limiter",
            RateLimiter(RateLimitConfig(per_minute=1, burst=2), time.monotonic),
        )
        statuses = [
            client.post(
                "/api/feedback",
                json={"kind": "idea", "message": "More cycles"},
                headers={"X-Forwarded-For": f"198.51.100.{n}, 76.76.21.9"},
            ).status_code
            for n in range(3)
        ]

        assert statuses == [201, 201, 429]

    def test_rejects_a_malformed_report(self, client):
        assert self.post(client, message="x").status_code == 422

    @pytest.mark.parametrize(
        ("error", "status", "code"),
        [
            (FeedbackNotConfiguredError(), 501, "feedback_unavailable"),
            (FeedbackDeliveryError("x"), 500, "feedback_failed"),
        ],
    )
    def test_says_why_it_could_not_file(self, client, monkeypatch, error, status, code):
        async def fail(report, config):
            raise error

        monkeypatch.setattr(main, "file_feedback", fail)

        response = self.post(client)

        assert response.status_code == status
        assert response.json()["code"] == code
