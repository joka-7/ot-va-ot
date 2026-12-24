"""Tests for app/body_limit.py: the cap on a request's body."""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import PlainTextResponse
from starlette.routing import Route

from app.body_limit import MAX_BODY_BYTES, BodyLimitMiddleware
from app.main import app


async def _echo_size(request: Request) -> PlainTextResponse:
    return PlainTextResponse(str(len(await request.body())))


def _chunks(size: int) -> Iterator[bytes]:
    for _ in range(size):
        yield b"x"


class TestBodyLimitMiddleware:
    @pytest.fixture
    def client(self) -> TestClient:
        inner = Starlette(routes=[Route("/", _echo_size, methods=["GET", "POST"])])
        return TestClient(BodyLimitMiddleware(inner, max_bytes=10))

    @pytest.mark.parametrize("size", [0, 1, 10])
    @pytest.mark.parametrize("chunked", [False, True])
    def test_passes_on_a_body_within_the_limit(
        self, client: TestClient, size: int, chunked: bool
    ) -> None:
        response = client.post("/", content=_chunks(size) if chunked else b"x" * size)

        assert (response.status_code, response.text) == (200, str(size))

    @pytest.mark.parametrize("chunked", [False, True])
    def test_refuses_a_body_over_the_limit(self, client: TestClient, chunked: bool) -> None:
        response = client.post("/", content=_chunks(11) if chunked else b"x" * 11)

        assert response.status_code == 413
        assert response.json()["code"] == "body_too_large"

    def test_passes_on_a_request_with_no_body(self, client: TestClient) -> None:
        assert client.get("/").text == "0"


class TestAppBodyLimit:
    def test_the_app_refuses_a_large_body_with_the_security_headers(self) -> None:
        response = TestClient(app).post("/api/client-error", content=b"x" * (MAX_BODY_BYTES + 1))

        assert response.status_code == 413
        assert response.headers["X-Content-Type-Options"] == "nosniff"
