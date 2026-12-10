"""AI: the prompts for a free chat and for finding connections across search results.

Optional feature layered on top of the search and the reader. This server never
calls an AI model and never holds a key: the visitor's browser asks
``POST /api/chat/prompt`` (or ``/api/analyze/prompt``) for the prompt built here, then
sends it to the vendor with the visitor's own key (frontend/src/browserAi.ts, on
modeldispatcher-browser-agent). So the operator never sees a visitor's key or the
model's answer, and the prompt stays defined in one place.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

# The exchange is resent in full on every turn, so this bounds how much of it keeps growing with the
# prompt. Re-checked here, not just trusted from the request body's own limit in app/main.py.
MAX_HISTORY_TURNS = 20

# What the open chapter contributes: enough of its text to answer from, so the prompt (and the
# visitor's bill) stays small.
MAX_PAGE_WORDS = 700
MAX_SELECTION_WORDS = 300

# A line the model starts with this marker is a search worth running; app.js makes it a button.
# English in every locale: it is a protocol token, never shown.
SEARCH_MARKER = "SEARCH:"
MAX_SUGGESTED_SEARCHES = 3

_LANGUAGE_NAMES = {"he": "Hebrew", "en": "English", "fr": "French"}

# The most search groups and, in each, verses an analysis prompt carries; the browser lets the
# visitor tick at most this many verses in all, and the server enforces it again.
MAX_GROUPS = 5
MAX_RESULTS_PER_GROUP = 15
VERSE_WORD_CAP = 60

_ANALYSIS_SYSTEM_PROMPT = (
    "You are a study companion for the Tanakh. The user ran a search for one or more "
    "names, words or phrases (up to {max_groups} at once) and picked some of the verses "
    "found. Given only the verses below (a citation plus the verse), find what connects "
    "them: a shared story or theme, the same person or place, a quoted or echoed phrase, "
    "a law and its application, a prophecy and its fulfilment, or a plausible reason "
    "someone would search these together. With a single search term, look for a pattern "
    "across its own different occurrences instead. Be concrete and point to the book, "
    "chapter and verse you mean. If the verses genuinely show no connection or pattern, "
    "say so plainly rather than inventing one. Keep the whole answer under roughly 180 "
    "words. The verse text itself stays in Hebrew exactly as given; write your own "
    "analysis in {language}. Plain prose only -- the app displays this as plain text "
    "verbatim, so no markdown (no **bold**, no list markers, no # headings)."
)

_CHAT_SYSTEM_PROMPT = (
    "You are a study companion for the Tanakh, inside an app that searches every verse "
    "by a personal name (its first and last letters) or by any word or phrase, and reads a "
    "chapter with its commentaries. Answer the user's questions about what they are "
    "studying. {context} Be concrete, point to the book, chapter and verse you mean, and "
    "say plainly when you are unsure rather than inventing a source. If a search would "
    "help the user, suggest at most {max_searches}: put each on its own line that starts "
    "with {marker} followed by the Hebrew word or phrase to search for, and nothing else "
    "on that line. The verse text itself stays in Hebrew exactly as given; write your own "
    "words in {language}. Plain prose only -- the app displays this as plain text "
    "verbatim, so no markdown (no **bold**, no list markers, no # headings). Keep answers "
    "under roughly 200 words."
)

_NO_PAGE_CONTEXT = (
    "No chapter is open: answer from general knowledge and say so when a source matters."
)


@dataclass(frozen=True, slots=True)
class ChatPrompt:
    """Everything a model needs for one chat turn, vendor-neutral.

    ``messages`` is the conversation after the system prompt, each
    ``{"role": "user"|"assistant", "content": ...}``.
    """

    system: str
    messages: list[dict[str, str]]


def _cap_words(text: str, limit: int) -> str:
    return " ".join(text.split()[:limit])


def _page_context(page: dict[str, str] | None, selection: str) -> str:
    """The open chapter and the selected passage, as text for the system prompt."""
    if page is None:
        return _NO_PAGE_CONTEXT
    lines = [
        f"The user has open: {page.get('citation', '')}. Its text:",
        _cap_words(page.get("text", ""), MAX_PAGE_WORDS),
    ]
    if selection.strip():
        selected = _cap_words(selection, MAX_SELECTION_WORDS)
        lines.append(f"The user selected this passage: {selected}")
    return "\n".join(lines)


def build_chat_prompt(
    page: dict[str, str] | None,
    selection: str,
    locale: str,
    history: list[dict[str, str]],
) -> ChatPrompt:
    """Build the prompt for a chat: the user's questions, with the open chapter as background.

    Pure: no keys, no network. ``POST /api/chat/prompt`` returns this to the browser.

    Args:
        page: ``{"citation", "text"}``, or ``None`` when no chapter is open.
        selection: A passage the visitor selected, or an empty string.
        locale: ``he``, ``en`` or ``fr``; anything else is answered in Hebrew.
        history: The exchange so far, ending with the new question; only the newest
            ``MAX_HISTORY_TURNS`` turns are used. Any role other than ``"assistant"`` is
            sent as ``"user"``.

    Returns:
        The system prompt and the messages to send.
    """
    language = _LANGUAGE_NAMES.get(locale, _LANGUAGE_NAMES["he"])
    messages = [
        {
            "role": "assistant" if turn.get("role") == "assistant" else "user",
            "content": turn.get("content", ""),
        }
        for turn in history[-MAX_HISTORY_TURNS:]
    ]
    return ChatPrompt(
        system=_CHAT_SYSTEM_PROMPT.format(
            context=_page_context(page, selection),
            max_searches=MAX_SUGGESTED_SEARCHES,
            marker=SEARCH_MARKER,
            language=language,
        ),
        messages=messages,
    )


@dataclass(frozen=True, slots=True)
class AnalysisPrompt:
    """Everything a model needs for one analysis turn, vendor-neutral.

    ``messages`` is the conversation after the system prompt: the formatted search groups as the
    first user turn, then any follow-up history.
    """

    system: str
    messages: list[dict[str, str]]


def _format_groups(groups: list[dict[str, Any]]) -> str:
    """Each group's query and chosen verses as plain text for the prompt."""
    blocks = []
    for group in groups[:MAX_GROUPS]:
        lines = [f"Query: {group.get('query', '')}"]
        for result in group.get("results", [])[:MAX_RESULTS_PER_GROUP]:
            verse = _cap_words(result.get("text", ""), VERSE_WORD_CAP)
            lines.append(f"- ({result.get('citation', '')}) {verse}".strip())
        blocks.append("\n".join(lines))
    return "\n\n".join(blocks)


def build_analysis_prompt(
    groups: list[dict[str, Any]],
    locale: str = "he",
    history: list[dict[str, str]] | None = None,
) -> AnalysisPrompt:
    """Build the prompt for finding what connects the chosen verses of some searches.

    Pure: no keys, no network. ``POST /api/analyze/prompt`` returns this to the browser.

    Args:
        groups: ``{"query", "results": [{"citation", "text"}]}`` for each search; only the first
            ``MAX_GROUPS`` groups and ``MAX_RESULTS_PER_GROUP`` verses of each are used.
        locale: ``he``, ``en`` or ``fr``; anything else is answered in Hebrew.
        history: A follow-up conversation about an earlier answer, starting with that answer;
            only the first ``MAX_HISTORY_TURNS`` turns are used. Any role other than
            ``"assistant"`` is sent as ``"user"``.

    Returns:
        The system prompt and the messages to send.
    """
    language = _LANGUAGE_NAMES.get(locale, _LANGUAGE_NAMES["he"])
    messages = [{"role": "user", "content": _format_groups(groups)}]
    messages.extend(
        {
            "role": "assistant" if turn.get("role") == "assistant" else "user",
            "content": turn.get("content", ""),
        }
        for turn in (history or [])[:MAX_HISTORY_TURNS]
    )
    return AnalysisPrompt(
        system=_ANALYSIS_SYSTEM_PROMPT.format(max_groups=MAX_GROUPS, language=language),
        messages=messages,
    )
