"""Keeps what identifies a visitor out of the server's access log.

uvicorn writes each request's client address and its full address, and a search's address
holds the words that were searched. The method, the path and the status are enough to follow
what the server does.
"""

import logging

ACCESS_LOGGER = "uvicorn.access"
# uvicorn's access record: client address, method, address, HTTP version, status.
_FIELDS = 5
_NO_CLIENT = "-"


class VisitorDetailsFilter(logging.Filter):
    """Drops the client address and the query string from uvicorn's access records."""

    def filter(self, record: logging.LogRecord) -> bool:
        """Strip the record's details; every record is kept."""
        args = record.args
        if isinstance(args, tuple) and len(args) == _FIELDS:
            _, method, address, version, status = args
            path = str(address).split("?", 1)[0]
            record.args = (_NO_CLIENT, method, path, version, status)
        return True


def hide_visitor_details() -> None:
    """Install the filter on uvicorn's access logger, once however often it is called."""
    access_logger = logging.getLogger(ACCESS_LOGGER)
    if not any(isinstance(found, VisitorDetailsFilter) for found in access_logger.filters):
        access_logger.addFilter(VisitorDetailsFilter())
