"""User feedback: validate a report and file it as an issue in the app's GitHub repository.

The visitor needs no GitHub account; the server files the issue with a token that only
lets it create issues. Nothing is kept here: the report goes straight on, and neither the
token nor GitHub's answer is ever sent back to the browser.
"""

from __future__ import annotations

import asyncio
import json
import re
import urllib.error
import urllib.request
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

GITHUB_API = "https://api.github.com"
TIMEOUT_SECONDS = 10.0
TITLE_LENGTH = 70
REPOSITORY = re.compile(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")
KIND_LABELS = {"bug": "bug", "idea": "idea", "question": "question"}


class FeedbackError(Exception):
    """Base class for errors filing feedback."""


class FeedbackNotConfiguredError(FeedbackError):
    """No token is set, so feedback cannot be filed."""


class FeedbackDeliveryError(FeedbackError):
    """GitHub did not accept the issue."""


class FeedbackReport(BaseModel):
    """What the feedback form sends."""

    model_config = ConfigDict(extra="forbid")

    kind: Literal["bug", "idea", "question"]
    message: str = Field(min_length=5, max_length=2000)
    # An optional email for a reply; only written into an issue in a private repository.
    contact: str = Field(default="", max_length=200)
    website: str = Field(default="", max_length=200)  # a field people never see; a bot fills it


@dataclass(frozen=True)
class FeedbackConfig:
    """Where feedback goes.

    Attributes:
        token: A GitHub token allowed to create issues, or ``None`` where none is set.
        repository: ``owner/name`` of the repository that receives them.
        app: This app's name, put in each issue so a repository shared by several apps
            shows where a report came from.
        contact_private: Whether the repository is private, so a visitor's email may be written
            into the issue. True only where FEEDBACK_GITHUB_REPO is set explicitly.
    """

    token: str | None
    repository: str
    app: str
    contact_private: bool = False

    @classmethod
    def from_environ(cls, environ: Mapping[str, str], default_repository: str) -> FeedbackConfig:
        """The token in FEEDBACK_GITHUB_TOKEN and the repository in FEEDBACK_GITHUB_REPO."""
        token = environ.get("FEEDBACK_GITHUB_TOKEN", "").strip() or None
        repository = environ.get("FEEDBACK_GITHUB_REPO", "").strip() or default_repository
        explicit = bool(environ.get("FEEDBACK_GITHUB_REPO", "").strip())
        return cls(token, repository, default_repository.rsplit("/", 1)[-1], explicit)


def _fenced(text: str) -> str:
    """The text inside a code fence, so markdown, links and @mentions in it do nothing."""
    longest = max((len(run) for run in re.findall(r"`+", text)), default=0)
    fence = "`" * max(3, longest + 1)
    return f"{fence}\n{text}\n{fence}"


def issue_payload(report: FeedbackReport, app: str, with_contact: bool = False) -> dict[str, str]:
    """The issue's title and body for a report from the app called ``app``.

    The visitor's email goes in only when ``with_contact`` is set: the issue must then be
    in a private repository, because anyone can read a public one.
    """
    first_line = next((line.strip() for line in report.message.splitlines() if line.strip()), "")
    title = first_line if len(first_line) <= TITLE_LENGTH else first_line[: TITLE_LENGTH - 1] + "…"
    body = [f"**App:** {app}", f"**Type:** {KIND_LABELS[report.kind]}", "", _fenced(report.message)]
    contact = report.contact.strip()
    if with_contact and contact:
        body += ["", "**Contact:**", _fenced(contact)]
    body += ["", "_Sent from the in-app feedback form._"]
    return {"title": f"[{app}] [{KIND_LABELS[report.kind]}] {title}", "body": "\n".join(body)}


def send_request(request: urllib.request.Request) -> int:
    """Send a request to GitHub and give the HTTP status (an error status is an answer too).

    Raises:
        OSError: If GitHub cannot be reached.
    """
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:  # nosec B310
            return int(response.status)
    except urllib.error.HTTPError as exc:
        return exc.code


async def file_feedback(
    report: FeedbackReport,
    config: FeedbackConfig,
    send: Callable[[urllib.request.Request], int] = send_request,
) -> None:
    """Create the issue for a report.

    Args:
        report: The validated report.
        config: The token and repository.
        send: Sends the request and gives its status; replaced in tests.

    Raises:
        FeedbackNotConfiguredError: If there is no token.
        FeedbackDeliveryError: If GitHub is unreachable or refuses the issue.
    """
    if config.token is None or not REPOSITORY.fullmatch(config.repository):
        raise FeedbackNotConfiguredError
    request = urllib.request.Request(
        f"{GITHUB_API}/repos/{config.repository}/issues",
        data=json.dumps(issue_payload(report, config.app, config.contact_private)).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {config.token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json",
            "User-Agent": "feedback-form",
        },
        method="POST",
    )
    try:
        status = await asyncio.to_thread(send, request)
    except OSError as exc:
        raise FeedbackDeliveryError(type(exc).__name__) from None
    if status != 201:
        raise FeedbackDeliveryError(f"GitHub answered {status}")
