"""Tests for app/client_errors.py: the log line written for a browser's error report."""

import logging
import time

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app import main
from app.client_errors import MAX_MESSAGE, ClientErrorReport, describe, log_client_error, scrub
from app.main import app
from app.rate_limit import RateLimitConfig, RateLimiter


class TestDescribe:
    @pytest.mark.parametrize(
        ("report", "user_agent", "expected"),
        [
            (
                ClientErrorReport(
                    kind="error", message="boom", source="/app.js", line=3, column=9, page="/"
                ),
                "Firefox",
                "client error (error): boom at /app.js:3:9 on / [Firefox]",
            ),
            (
                ClientErrorReport(kind="rejection", message="", page=""),
                None,
                "client error (rejection): ? at ?:0:0 on ? [?]",
            ),
            (
                ClientErrorReport(
                    kind="error",
                    message="bad\nline",
                    source="https://x.test/app.js?token=1",
                    page="/daf/a/2/a?q=secret#q=word",
                ),
                "UA",
                "client error (error): bad line at https://x.test/app.js:0:0 on /daf/a/2/a [UA]",
            ),
        ],
    )
    def test_writes_one_bounded_line_without_queries(
        self, report: ClientErrorReport, user_agent: str | None, expected: str
    ) -> None:
        assert describe(report, user_agent) == expected

    def test_cuts_a_long_message(self) -> None:
        line = describe(ClientErrorReport(kind="error", message="ab " * 500), None)

        assert "ab " * (MAX_MESSAGE // 3 - 1) in line
        assert "ab " * (MAX_MESSAGE // 3 + 2) not in line


class TestScrub:
    @pytest.mark.parametrize(
        ("message", "expected"),
        [
            (
                "Cannot read properties of undefined (reading 'addEventListener')",
                "Cannot read properties of undefined (reading 'addEventListener')",
            ),
            ("write to a@b.co failed", "write to <email> failed"),
            (
                "Failed to fetch https://x.test/api/search?q=word&k=1",
                "Failed to fetch https://x.test/api/search",
            ),
            ("from 192.168.1.20 for 123456789", "from <ip> for <number>"),
            ("key abcdefghijklmnopqrstuvwxyz0123", "key <token>"),
            ("Unexpected token 'some typed words' in JSON", "Unexpected token '<text>' in JSON"),
            ('"שלום עולם" is not valid', '"<text>" is not valid'),
            ("x is not a function", "x is not a function"),
        ],
    )
    def test_keeps_the_kind_of_error_and_drops_what_could_be_private(
        self, message: str, expected: str
    ) -> None:
        assert scrub(message) == expected

    def test_the_log_line_carries_the_scrubbed_message(self) -> None:
        report = ClientErrorReport(kind="error", message="bad 'my private note' for a@b.co")

        line = describe(report, None)

        assert "my private note" not in line
        assert "a@b.co" not in line


class TestClientErrorReport:
    @pytest.mark.parametrize(
        "fields",
        [
            {"kind": "warning", "message": "m"},
            {"kind": "error", "message": "m" * 2_001},
            {"kind": "error", "message": "m", "line": -1},
        ],
    )
    def test_refuses_a_malformed_report(self, fields: dict[str, object]) -> None:
        with pytest.raises(ValidationError):
            ClientErrorReport.model_validate(fields)


class TestLogClientError:
    def test_logs_a_warning(self, caplog: pytest.LogCaptureFixture) -> None:
        with caplog.at_level(logging.WARNING, logger="app.client_errors"):
            log_client_error(ClientErrorReport(kind="error", message="boom"), "UA")

        assert [r.getMessage() for r in caplog.records] == [
            "client error (error): boom at ?:0:0 on ? [UA]"
        ]


class TestClientErrorEndpoint:
    @pytest.fixture
    def client(self, monkeypatch: pytest.MonkeyPatch) -> TestClient:
        monkeypatch.setattr(
            main,
            "client_error_limiter",
            RateLimiter(RateLimitConfig(per_minute=1, burst=2), time.monotonic),
        )
        monkeypatch.setattr(
            main,
            "client_error_total_limiter",
            RateLimiter(RateLimitConfig(per_minute=1, burst=3), time.monotonic),
        )
        return TestClient(app)

    def post(self, client: TestClient, forwarded_for: str = "203.0.113.7, 76.76.21.9") -> int:
        response = client.post(
            "/api/client-error",
            json={"kind": "error", "message": "boom", "page": "/?q=secret"},
            headers={"X-Forwarded-For": forwarded_for, "User-Agent": "UA"},
        )
        return response.status_code

    def test_logs_the_report(self, client: TestClient, caplog: pytest.LogCaptureFixture) -> None:
        with caplog.at_level(logging.WARNING, logger="app.client_errors"):
            status = self.post(client)

        assert status == 204
        assert [r.getMessage() for r in caplog.records] == [
            "client error (error): boom at ?:0:0 on / [UA]"
        ]

    def test_refuses_a_malformed_report(self, client: TestClient) -> None:
        response = client.post("/api/client-error", json={"kind": "nope", "message": "m"})

        assert response.status_code == 422

    def test_limits_one_visitor(self, client: TestClient) -> None:
        assert [self.post(client) for _ in range(3)] == [204, 204, 429]

    def test_limits_all_visitors_together(self, client: TestClient) -> None:
        statuses = [self.post(client, f"198.51.100.{n}, 76.76.21.9") for n in range(4)]

        assert statuses == [204, 204, 204, 429]
