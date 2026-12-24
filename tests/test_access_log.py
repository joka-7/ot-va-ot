"""Tests for app/access_log.py: visitors' details stay out of the access log."""

import logging
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.access_log import ACCESS_LOGGER, VisitorDetailsFilter, hide_visitor_details
from app.main import app


def _record(args: tuple[object, ...]) -> logging.LogRecord:
    message = '%s - "%s %s HTTP/%s" %d' if len(args) == 5 else "%s"
    return logging.LogRecord(ACCESS_LOGGER, logging.INFO, "", 0, message, args, None)


@pytest.fixture
def access_logger() -> Iterator[logging.Logger]:
    logger = logging.getLogger(ACCESS_LOGGER)
    before = list(logger.filters)
    logger.filters.clear()
    yield logger
    logger.filters[:] = before


class TestVisitorDetailsFilter:
    @pytest.mark.parametrize(
        ("address", "logged"),
        [
            ("/api/search?q=%D7%A9%D7%91%D7%AA&limit=2", "/api/search"),
            ("/api/search?q=a?b", "/api/search"),
            ("/api/health", "/api/health"),
        ],
    )
    def test_filter_keeps_the_path_without_the_client(self, address: str, logged: str) -> None:
        record = _record(("1.2.3.4:5", "GET", address, "1.1", 200))

        assert VisitorDetailsFilter().filter(record)
        assert record.getMessage() == f'- - "GET {logged} HTTP/1.1" 200'

    def test_filter_leaves_another_record_as_it_is(self) -> None:
        record = _record(("why?",))

        assert VisitorDetailsFilter().filter(record)
        assert record.getMessage() == "why?"


def test_hide_visitor_details_installs_one_filter(access_logger: logging.Logger) -> None:
    hide_visitor_details()
    hide_visitor_details()

    assert len(access_logger.filters) == 1


def test_the_app_installs_the_filter_at_startup(access_logger: logging.Logger) -> None:
    with TestClient(app):
        assert any(isinstance(found, VisitorDetailsFilter) for found in access_logger.filters)
