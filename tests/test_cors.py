"""Which origins other than the API's own may call it from a browser."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.mark.parametrize(
    ("origin", "allowed"),
    [
        ("https://ot-va-ot.vercel.app", True),
        ("https://localhost", True),  # the Android app (mobile/)
        ("https://example.com", False),
    ],
)
def test_preflight_from_origin_is_answered_by_the_allowlist(origin: str, allowed: bool) -> None:
    client = TestClient(app)

    response = client.options(
        "/api/health", headers={"Origin": origin, "Access-Control-Request-Method": "GET"}
    )

    assert (response.headers.get("access-control-allow-origin") == origin) is allowed
