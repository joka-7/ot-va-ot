"""Errors that visitors' browsers report, written to the server log.

The page has no error tracker of its own: ``static/telemetry.js`` sends each uncaught error
in the browser to ``POST /api/client-error``, and the server writes one warning line per
report, so the browser's failures show up in the same log as the server's (on Render, search
the logs for ``client error``). Nothing is stored. A report carries no address, query or hash:
the browser sends the page's path only, and the fields are cut to a fixed length here too, so a
search or a note typed into the page cannot end up in the log. The message is scrubbed as well:
e-mail addresses, addresses of pages, IP addresses, long numbers, long tokens and any quoted text
that is not a plain name are replaced, so only the kind of error is kept.
"""

import logging
import re
from typing import Literal

from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

MAX_MESSAGE = 300
MAX_PATH = 200

# Anything from the first "?" or "#": the query and the hash name what the visitor was doing.
_QUERY_OR_HASH = re.compile(r"[?#].*", re.DOTALL)
_CONTROL = re.compile(r"[\x00-\x1f\x7f]+")

# Parts of an error message that can name a person or what they typed. Each is replaced by a
# marker; the order matters (an address is replaced before the words inside it are looked at).
_EMAIL = re.compile(r"[^\s@<>\"']+@[^\s@<>\"']+\.[^\s@<>\"']+")
_ADDRESS = re.compile(r"\b[a-z][a-z0-9+.-]*://[^\s\"'<>)]*", re.IGNORECASE)
_IPV4 = re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}\b")
_LONG_NUMBER = re.compile(r"\d{6,}")
_LONG_TOKEN = re.compile(r"[A-Za-z0-9_\-+/=]{24,}")
_QUOTED = re.compile(r"([\"'`\u2018\u201c\u05f4])(.*?)([\"'`\u2019\u201d\u05f4])", re.DOTALL)
_PLAIN_NAME = re.compile(r"[\w$.\-]{0,40}", re.ASCII)


class ClientErrorReport(BaseModel):
    """One uncaught error in a visitor's browser.

    Attributes:
        kind: "error" for an exception, "rejection" for a promise nobody caught.
        message: The error's message.
        source: The script it was thrown in, as a path on this site or an address.
        line: The line in that script, 0 when the browser did not say.
        column: The column in that line, 0 when the browser did not say.
        page: The path of the page that was open.
    """

    kind: Literal["error", "rejection"]
    message: str = Field(max_length=2_000)
    source: str = Field(default="", max_length=2_000)
    line: int = Field(default=0, ge=0, le=10_000_000)
    column: int = Field(default=0, ge=0, le=10_000_000)
    page: str = Field(default="", max_length=2_000)


def _clean(text: str, limit: int) -> str:
    return _CONTROL.sub(" ", text).strip()[:limit]


def _quoted(match: re.Match[str]) -> str:
    inner = match.group(2)
    if _PLAIN_NAME.fullmatch(inner):
        return match.group(0)
    return f"{match.group(1)}<text>{match.group(3)}"


def scrub(message: str) -> str:
    """Remove from an error message what could identify a person or repeat what they typed.

    Args:
        message: The message as the browser reported it.

    Returns:
        The message with e-mail addresses, addresses of pages, IP addresses, long numbers, long
        tokens and quoted text that is not a plain name replaced by markers.
    """
    scrubbed = _EMAIL.sub("<email>", message)
    scrubbed = _ADDRESS.sub(lambda found: _path_only(found.group(0)) or "<address>", scrubbed)
    scrubbed = _IPV4.sub("<ip>", scrubbed)
    scrubbed = _LONG_NUMBER.sub("<number>", scrubbed)
    scrubbed = _LONG_TOKEN.sub("<token>", scrubbed)
    return _QUOTED.sub(_quoted, scrubbed)


def _path_only(address: str) -> str:
    return _clean(_QUERY_OR_HASH.sub("", address), MAX_PATH)


def describe(report: ClientErrorReport, user_agent: str | None) -> str:
    """The one log line for a report: kind, message, where it was thrown and on which page.

    Args:
        report: The report as the browser sent it.
        user_agent: The browser's User-Agent header, if it sent one.

    Returns:
        A single line with no query, hash or control characters, of bounded length.
    """
    where = _path_only(report.source) or "?"
    return (
        f"client error ({report.kind}): {_clean(scrub(report.message), MAX_MESSAGE) or '?'}"
        f" at {where}:{report.line}:{report.column}"
        f" on {_path_only(report.page) or '?'}"
        f" [{_clean(user_agent or '', MAX_PATH) or '?'}]"
    )


def log_client_error(report: ClientErrorReport, user_agent: str | None) -> None:
    """Write a report to the server log as a warning.

    Args:
        report: The report as the browser sent it.
        user_agent: The browser's User-Agent header, if it sent one.
    """
    logger.warning(describe(report, user_agent))
