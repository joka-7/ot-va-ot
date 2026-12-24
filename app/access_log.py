"""Keeps what visitors search out of the server's access log.

uvicorn writes the full address of every request, and a search's address holds the words
that were searched, next to the visitor's IP address. The path alone is enough to follow
what the server does.
"""

import logging

ACCESS_LOGGER = "uvicorn.access"
# uvicorn's access record: client address, method, address, HTTP version, status.
_ADDRESS = 2
_FIELDS = 5


class QueryStringFilter(logging.Filter):
    """Cuts the query string from the address in uvicorn's access records."""

    def filter(self, record: logging.LogRecord) -> bool:
        """Shorten the record's address; every record is kept."""
        args = record.args
        if isinstance(args, tuple) and len(args) == _FIELDS:
            path = str(args[_ADDRESS]).split("?", 1)[0]
            record.args = (*args[:_ADDRESS], path, *args[_ADDRESS + 1 :])
        return True


def hide_query_strings() -> None:
    """Install the filter on uvicorn's access logger, once however often it is called."""
    access_logger = logging.getLogger(ACCESS_LOGGER)
    if not any(isinstance(found, QueryStringFilter) for found in access_logger.filters):
        access_logger.addFilter(QueryStringFilter())
