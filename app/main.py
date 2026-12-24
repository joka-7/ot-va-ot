"""FastAPI application.

Serves the JSON search API and, from ``static/``, the mobile web UI.

Historically those were always the same origin, so CORS never came up. The UI
is now *also* deployed to Vercel (see ``static/config.js`` for why — in short,
a CDN has nothing to wake, so the page paints while this service is still
starting), which makes that copy cross-origin. Both deployments are served from
the same ``static/`` directory and the same routes below; the only difference is
the CORS allowlist a cross-origin caller has to pass.
"""

from __future__ import annotations

import logging
import os
import random
import time
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path
from typing import Annotated, Any, Literal

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field

from . import ai
from .access_log import hide_visitor_details
from .body_limit import BodyLimitMiddleware
from .client_errors import ClientErrorReport, log_client_error
from .commentary import RASHI_ID, CommentaryError, CommentaryStores, RashiTranslation
from .corpus import ScopeError, load_corpus
from .english_search import (
    EnglishSearchError,
    EnglishSearchIndex,
    english_highlights,
    query_words,
)
from .feedback import (
    FeedbackConfig,
    FeedbackDeliveryError,
    FeedbackNotConfiguredError,
    FeedbackReport,
    file_feedback,
)
from .parasha import ParashaError, week_plan
from .phrase import InvalidPhrase, PhraseQuery, search_phrase
from .rate_limit import (
    RateLimitConfig,
    RateLimiter,
    client_address,
    hop_address,
    retry_after_header,
)
from .reader import ReaderError, chapter_page, list_books
from .search import (
    DEFAULT_LIMIT,
    MAX_LIMIT,
    MAX_NAMES,
    Name,
    Payload,
    letter_highlights,
    search,
    serialize,
)
from .source_search import (
    CONTEXT_WORDS,
    MAX_CONTEXT_WORDS,
    SourceError,
    SourceIndexes,
    search_source,
)
from .tanakh_translation import TanakhTranslation

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"

# Names may be separated by a comma (Latin or Arabic) or a semicolon.
SEPARATORS = ",،;"


logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Load and index the corpus at boot, rather than on the first request.

    Roughly 1.5 seconds of work that would otherwise land on whoever searches
    first — on a cold-starting host, that is the user.
    """
    corpus = load_corpus()
    # uvicorn configures only its own loggers; without this the app's INFO lines are dropped.
    logging.basicConfig(level=logging.INFO, format="%(levelname)s:     %(name)s: %(message)s")
    hide_visitor_details()
    logger.info("Loaded %s verses from %d books.", f"{len(corpus):,}", len(corpus.books))
    yield


app = FastAPI(
    title="אות ואות",
    description="Finds Tanakh verses matching a personal name, per the Jewish custom.",
    version="1.0.0",
    lifespan=lifespan,
)


# Innermost, so that a refused request still counts against the rate limit and carries the
# CORS and security headers.
app.add_middleware(BodyLimitMiddleware)

# Registered before CORS and the security headers so that they wrap it: a refused
# request still carries both. Only the API is limited; the page and its assets are not.
rate_limit_config = RateLimitConfig.from_environ(os.environ)
rate_limiter = RateLimiter(rate_limit_config, time.monotonic)
# A looser limit per last proxy address, which holds back a caller who forges a new
# first X-Forwarded-For entry on every request (app/rate_limit.py).
hop_limiter = RateLimiter(rate_limit_config.for_hops(), time.monotonic)


@app.middleware("http")
async def limit_api_rate(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    """Answer 429, with Retry-After, to a client past its share of API requests."""
    if not request.url.path.startswith("/api/"):
        return await call_next(request)
    peer = request.client.host if request.client else None
    forwarded_for = request.headers.get("x-forwarded-for")
    wait = rate_limiter.retry_after(client_address(forwarded_for, peer))
    # Only behind a proxy: there the last entry is the proxy's, not the caller's.
    if wait == 0 and forwarded_for:
        wait = hop_limiter.retry_after(hop_address(forwarded_for, peer))
    if wait > 0:
        return JSONResponse(
            status_code=429,
            headers={"Retry-After": retry_after_header(wait)},
            content={"error": "Too many requests; try again shortly.", "code": "rate_limited"},
        )
    return await call_next(request)


# Who may call this API from a browser on another origin.
#
# An explicit allowlist rather than "*". Nothing here is secret — the API is
# read-only and anonymous — but an allowlist costs nothing and keeps this
# service from quietly becoming someone else's backend. allow_credentials stays
# False: there are no cookies and no auth, so there is nothing for a
# credentialed cross-origin request to carry.
#
# Override in the Render dashboard (ALLOWED_ORIGINS, comma-separated) when the
# frontend moves to a custom domain.
DEFAULT_ALLOWED_ORIGINS = "https://ot-va-ot.vercel.app,https://localhost,http://localhost:3000,http://127.0.0.1:3000"

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("ALLOWED_ORIGINS", DEFAULT_ALLOWED_ORIGINS).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    # Vercel gives every branch and every deploy its own preview hostname, so
    # those can't be listed one by one. Matched in full, and against this
    # project's name, so it covers this app's previews and nothing else.
    allow_origin_regex=r"https://ot-va-ot-[a-z0-9-]+\.vercel\.app",
    # The GET endpoints are "simple" requests and never trigger a preflight; only the
    # JSON POST of /api/chat/prompt does, and only in a split setup (the deployed page
    # is same-origin through the Vercel rewrite).
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
    allow_credentials=False,
)


@app.middleware("http")
async def no_cache_static_assets(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    """Force revalidation on every load of the page and its static assets.

    static/*.js and static/*.css have no cache-busting in their URLs -- they
    are always "/app.js", "/i18n.js", "/styles.css" -- so without this, a
    browser (or an intermediate cache) that already has a copy can go on
    serving it after a deploy changes the file's content. A translation key
    added to i18n.js today would then render as its own literal key name in
    a browser holding yesterday's cached copy, until that cache happened to
    expire.

    "no-cache" does not mean "don't cache" -- the browser still keeps its
    copy, but must revalidate with the server (a cheap conditional request)
    before using it, so a change always takes effect on the next load.
    """
    response = await call_next(request)
    path = request.url.path
    if path == "/" or path.endswith((".html", ".js", ".css")):
        response.headers["Cache-Control"] = "no-cache"
    return response


# The page keeps the visitor's AI keys and Google Drive token in localStorage, so no
# script but ours may run on it: scripts come only from this origin and Google's
# sign-in. Styles may be inline because the page injects <style> (the HTML exports,
# and the vendored daf renderer in shas-radar). connect-src stays open to any https
# origin and to localhost, because the AI settings take any provider's address,
# Ollama on this machine included. vercel.json sends the same headers for the copy
# on Vercel; a test keeps the two equal.
CONTENT_SECURITY_POLICY = "; ".join(
    [
        "default-src 'self'",
        "script-src 'self' https://accounts.google.com/gsi/client",
        "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
        "font-src 'self'",
        "img-src 'self' data: blob: https:",
        "connect-src 'self' https: http://localhost:* http://127.0.0.1:*",
        "frame-src https://accounts.google.com/gsi/",
        "worker-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
    ]
)

SECURITY_HEADERS = {
    "Content-Security-Policy": CONTENT_SECURITY_POLICY,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
}


@app.middleware("http")
async def security_headers(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    """Send ``SECURITY_HEADERS`` with every response, the API's included."""
    response = await call_next(request)
    response.headers.update(SECURITY_HEADERS)
    return response


def error(code: str, message: str) -> Payload:
    """An HTTPException detail carrying both a Hebrew message, for a direct API
    caller, and a stable machine-readable code the frontend can localize into
    whichever of Hebrew/English/French the UI is currently showing.
    """
    return {"code": code, "message": message}


def parse_names(raw: str) -> list[Name]:
    """Split the query into one or two validated names."""
    for separator in SEPARATORS[1:]:
        raw = raw.replace(separator, SEPARATORS[0])
    parts = [part.strip() for part in raw.split(SEPARATORS[0])]
    parts = [part for part in parts if part]

    if not parts:
        raise HTTPException(status_code=400, detail=error("empty", "לא הוזן שם לחיפוש"))
    if len(parts) > MAX_NAMES:
        raise HTTPException(
            status_code=400, detail=error("too_many", "אפשר לחפש בין שם אחד לשלושה שמות")
        )

    try:
        return [Name.parse(part) for part in parts]
    except ValueError:
        raise HTTPException(
            status_code=400, detail=error("invalid_name", "יש להזין שם באותיות עבריות")
        ) from None


@app.get("/api/health")
def health() -> Payload:
    """Liveness check that also reports what corpus is loaded."""
    corpus = load_corpus()
    return {
        "status": "ok",
        "verses": len(corpus),
        "books": len(corpus.books),
        "version": corpus.version,
        "source": corpus.source,
        "license": corpus.license,
    }


@app.get("/api/search")
def search_endpoint(
    names: str = Query(..., description="One name, or two separated by a comma"),
    limit: int = Query(DEFAULT_LIMIT, ge=1, le=MAX_LIMIT),
) -> Payload:
    """Search the Tanakh for verses matching one or two names."""
    return search(load_corpus(), parse_names(names), limit=limit)


PHRASE_ERRORS = {
    "empty_text": "לא הוזן טקסט לחיפוש",
    "invalid_phrase": "יש להזין טקסט באותיות עבריות",
    "too_short": "יש להזין לפחות שתי אותיות",
    "too_long": "הטקסט ארוך מדי",
    "unknown_source": "מקור החיפוש המבוקש אינו קיים",
    "unknown_scope": "התחום המבוקש אינו קיים",
    "invalid_english": "יש להזין מילים באותיות לטיניות",
    "english_unavailable": "החיפוש באנגלית אינו זמין כעת",
}

commentary_stores = CommentaryStores.from_environ(os.environ)
rashi_translation = RashiTranslation()
source_indexes = SourceIndexes.from_environ(os.environ, load_corpus(), commentary_stores)


def english_phrase_search(raw: str, ordered: bool, limit: int, scope: str) -> Payload:
    """The verses whose English translation holds the words, shaped like a Hebrew answer.

    Each verse is the Hebrew verse (with its Rashi) plus ``english``, the translation, and
    ``highlights`` are offsets into that English. Nothing is a partial match.
    """
    words = query_words(raw)
    if not words:
        raise HTTPException(
            status_code=400, detail=error("invalid_english", PHRASE_ERRORS["invalid_english"])
        )
    corpus = load_corpus()
    try:
        books = corpus.book_indexes(scope)
        total, found = english_index.search(corpus, words, ordered, books, limit)
    except ScopeError as exc:
        raise HTTPException(
            status_code=400, detail=error(exc.code, PHRASE_ERRORS[exc.code])
        ) from None
    except EnglishSearchError:
        raise HTTPException(
            status_code=503,
            detail=error("english_unavailable", PHRASE_ERRORS["english_unavailable"]),
        ) from None
    verses = []
    for index in found:
        verse = corpus.verses[index]
        english = tanakh_translation.verse(verse.book_en, verse.chapter, verse.number)
        shaped = serialize(verse, english_highlights(english, words, ordered))
        verses.append({**shaped, "english": english, "lang": "en"})
    return {
        "query": {
            "text": raw.strip(),
            "words": len(words),
            "ordered": ordered,
            "niqqud": False,
            "lang": "en",
        },
        "exact": {"total": total, "verses": verses},
        "partial": {"total": 0, "verses": []},
    }


@app.get("/api/phrase")
def phrase_endpoint(
    q: str = Query(..., description="A word or phrase to find in the Tanakh"),
    ordered: bool = Query(True, description="True: consecutive words in order; False: anywhere"),
    limit: int = Query(DEFAULT_LIMIT, ge=1, le=MAX_LIMIT),
    sources: str | None = Query(
        None, description="Also search these commentaries, comma-separated; see /api/books"
    ),
    scope: str = Query(
        "", description="Only these books: a section (תורה, נביאים, כתובים) or one Hebrew book name"
    ),
    before: int = Query(
        CONTEXT_WORDS,
        ge=0,
        le=MAX_CONTEXT_WORDS,
        description="Commentary words shown before a match",
    ),
    after: int = Query(
        CONTEXT_WORDS,
        ge=0,
        le=MAX_CONTEXT_WORDS,
        description="Commentary words shown after a match",
    ),
    lang: Literal["he", "en"] = Query(
        "he", description="'en' searches the English translation instead of the Hebrew text"
    ),
) -> Payload:
    """Search the Tanakh for a word or phrase, with or without niqqud, and optionally Rashi
    and the commentaries."""
    if lang == "en":
        return english_phrase_search(q, ordered, limit, scope)
    try:
        query = PhraseQuery.parse(q, ordered=ordered)
        books = load_corpus().book_indexes(scope)
        parts = (part.strip() for part in (sources or "").split(","))
        wanted = list(dict.fromkeys(part for part in parts if part))
        indexes = [source_indexes.get(source_id) for source_id in wanted]
    except (InvalidPhrase, SourceError, ScopeError) as exc:
        raise HTTPException(
            status_code=400, detail=error(exc.code, PHRASE_ERRORS[exc.code])
        ) from None
    corpus = load_corpus()
    answer = search_phrase(corpus, query, limit=limit, books=books)
    if indexes:
        answer["sources"] = [
            search_source(corpus, index, query, limit, books, before, after) for index in indexes
        ]
    return answer


@app.get("/api/books")
def books_endpoint() -> Payload:
    """The books and their chapter counts, and the commentaries on offer, for the reader."""
    return {
        "books": list_books(load_corpus()),
        "commentaries": [info.as_dict() for info in commentary_stores.infos()],
        "searchSources": [info.as_dict() for info in source_indexes.infos()],
    }


READER_ERRORS = {
    "unknown_book": "הספר המבוקש אינו קיים",
    "chapter_not_found": "הפרק המבוקש אינו קיים",
    "unknown_commentary": "הפירוש המבוקש אינו קיים",
}


@app.get("/api/chapter")
def chapter_endpoint(
    book: str = Query(..., description="The book, by Hebrew name; see /api/books"),
    chapter: int = Query(..., ge=1, le=999, description="The chapter number"),
) -> Payload:
    """One chapter's verses, with Rashi, for reading it straight through."""
    try:
        page = chapter_page(load_corpus(), book, chapter)
    except ReaderError as exc:
        raise HTTPException(
            status_code=404, detail=error(exc.code, READER_ERRORS[exc.code])
        ) from None
    return page.as_dict()


tanakh_translation = TanakhTranslation()
english_index = EnglishSearchIndex(tanakh_translation)


@app.get("/api/chapter/translation")
def chapter_translation_endpoint(
    book: str = Query(..., description="The book, by Hebrew name; see /api/books"),
    chapter: int = Query(..., ge=1, le=999, description="The chapter number"),
) -> Payload:
    """The English translation of one chapter's verses, empty where there is none."""
    try:
        page = chapter_page(load_corpus(), book, chapter)
    except ReaderError as exc:
        raise HTTPException(
            status_code=404, detail=error(exc.code, READER_ERRORS[exc.code])
        ) from None
    found = tanakh_translation.chapter(page.book["en"], chapter, len(page.verses))
    return found.as_dict() if found else {"license": None, "verses": []}


PARASHA_ERRORS = {"no_portion": "לא נמצאה פרשה לשבוע זה"}


@app.get("/api/parasha")
def parasha_endpoint(
    day: Annotated[date, Query(description="A date in the week, YYYY-MM-DD, in the reader's zone")],
    israel: Annotated[bool, Query(description="Follow the Israeli reading schedule")] = True,
) -> Payload:
    """The week's portion cut into seven days, Saturday (ראשון) to Friday (שביעי)."""
    try:
        return week_plan(load_corpus(), day, israel).as_dict()
    except ParashaError as exc:
        raise HTTPException(
            status_code=404, detail=error(exc.code, PARASHA_ERRORS[exc.code])
        ) from None


@app.get("/api/commentary")
def commentary_endpoint(
    book: str = Query(..., description="The book, by Hebrew name; see /api/books"),
    chapter: int = Query(..., ge=1, le=999, description="The chapter number"),
    commentary: str = Query(..., description="A commentary's id; see /api/books"),
    lang: Literal["he", "en"] = Query(
        "he", description="en for the English translation, where the commentary has one"
    ),
) -> Payload:
    """One commentary's text on each verse of a chapter.

    ``rashi`` is only Rashi's English translation: his Hebrew comes with ``/api/chapter``.
    """
    try:
        page = chapter_page(load_corpus(), book, chapter)
        if commentary == RASHI_ID:
            found = rashi_translation.on_chapter(page.book["en"], chapter, len(page.verses))
        else:
            found = commentary_stores.on_chapter(
                commentary, page.book["en"], chapter, len(page.verses), lang
            )
    except (ReaderError, CommentaryError) as exc:
        raise HTTPException(
            status_code=404, detail=error(exc.code, READER_ERRORS[exc.code])
        ) from None
    # `verse.number` is the verse's place in the chapter, as the commentary is lined up.
    return found.as_dict()


@app.get("/api/random")
def random_endpoint(name: str = Query(..., description="A single name")) -> Payload:
    """One random verse whose first and last letters match the name.

    Used by the UI's empty state to show the custom in action.
    """
    corpus = load_corpus()
    parsed = parse_names(name)[0]
    matches = corpus.letter_matches(parsed.first, parsed.last)
    if not matches:
        raise HTTPException(status_code=404, detail=error("not_found", "לא נמצא פסוק מתאים"))
    verse = corpus.verses[random.choice(matches)]
    return {"name": parsed.raw, "verse": serialize(verse, letter_highlights(verse))}


class ChatTurn(BaseModel):
    """One turn of a chat, sent back by the client on every question.

    There is no server-side session: the whole exchange rides along with each request.
    """

    model_config = ConfigDict(str_max_length=2000)

    role: Literal["user", "assistant"]
    content: str


class ChatPage(BaseModel):
    """The chapter the visitor has open, as plain text, to ground a chat in."""

    model_config = ConfigDict(extra="forbid")

    citation: str = Field(max_length=200)
    text: str = Field(max_length=20000)


class ChatBody(BaseModel):
    """One chat turn: the exchange so far (ending with the new question) and the open chapter.

    Unknown fields are rejected so that a client can never hand this server a key.
    """

    model_config = ConfigDict(extra="forbid")

    locale: str = "he"
    page: ChatPage | None = None
    selection: str = Field(default="", max_length=4000)
    history: list[ChatTurn] = Field(min_length=1, max_length=ai.MAX_HISTORY_TURNS)


class AnalyzeResultItem(BaseModel):
    """A verse the visitor ticked: where it is and its text."""

    model_config = ConfigDict(str_max_length=2000)

    citation: str = ""
    text: str = ""


class AnalyzeGroup(BaseModel):
    """One search's query and the verses of it that were ticked."""

    model_config = ConfigDict(str_max_length=2000)

    query: str
    results: list[AnalyzeResultItem] = Field(
        default_factory=list, max_length=ai.MAX_RESULTS_PER_GROUP
    )


class AnalyzeBody(BaseModel):
    """One analysis turn: the ticked verses, the UI locale and any follow-up history.

    Unknown fields are rejected so that a client can never hand this server a key.
    """

    model_config = ConfigDict(extra="forbid")

    groups: list[AnalyzeGroup] = Field(min_length=1, max_length=ai.MAX_GROUPS)
    locale: str = "he"
    history: list[ChatTurn] = Field(default_factory=list, max_length=ai.MAX_HISTORY_TURNS)


@app.post("/api/analyze/prompt")
def analyze_prompt_endpoint(body: AnalyzeBody) -> dict[str, Any]:
    """The exact prompt for finding a connection between verses, for the browser to send.

    No model call and no key: the browser calls the vendor directly (see app/ai.py).
    """
    prompt = ai.build_analysis_prompt(
        [group.model_dump() for group in body.groups],
        body.locale,
        [turn.model_dump() for turn in body.history],
    )
    return {"system": prompt.system, "messages": prompt.messages}


@app.post("/api/chat/prompt")
def chat_prompt_endpoint(body: ChatBody) -> dict[str, Any]:
    """The exact prompt for a chat, for the browser to send with the visitor's own key.

    No model call and no key: the browser calls the vendor directly (see app/ai.py), so a
    visitor's key, and the model's answer, never reach this server.
    """
    prompt = ai.build_chat_prompt(
        body.page.model_dump() if body.page else None,
        body.selection,
        body.locale,
        [turn.model_dump() for turn in body.history],
    )
    return {"system": prompt.system, "messages": prompt.messages}


FEEDBACK_REPOSITORY = "joka-7/ot-va-ot"
# A few reports at once, then one a minute: enough for a person, little for a script.
feedback_limiter = RateLimiter(RateLimitConfig(per_minute=1, burst=3), time.monotonic)
# All visitors' reports together, whatever addresses a script forges: at most ten at once,
# then one a minute, so the repository cannot be flooded with issues.
feedback_total_limiter = RateLimiter(RateLimitConfig(per_minute=1, burst=10), time.monotonic)


@app.post("/api/feedback", status_code=201)
async def feedback_endpoint(report: FeedbackReport, request: Request) -> dict[str, bool]:
    """File a visitor's feedback as an issue in the app's repository."""
    if report.website:  # only a bot fills the hidden field: answer as if it had worked
        return {"ok": True}
    peer = request.client.host if request.client else None
    wait = feedback_limiter.retry_after(
        client_address(request.headers.get("x-forwarded-for"), peer)
    )
    if wait == 0:
        wait = feedback_total_limiter.retry_after("all")
    if wait > 0:
        raise HTTPException(
            status_code=429,
            headers={"Retry-After": retry_after_header(wait)},
            detail=error("rate_limited", "Too many reports; try again shortly."),
        )
    config = FeedbackConfig.from_environ(os.environ, FEEDBACK_REPOSITORY)
    try:
        await file_feedback(report, config)
    except FeedbackNotConfiguredError:
        raise HTTPException(
            status_code=501, detail=error("feedback_unavailable", "Feedback is not set up here.")
        ) from None
    except FeedbackDeliveryError:
        raise HTTPException(
            status_code=500, detail=error("feedback_failed", "The report could not be sent.")
        ) from None
    return {"ok": True}


# Errors from visitors' browsers (static/telemetry.js). A few at once from one visitor, and all
# visitors' together are bounded too, so a script cannot fill the log.
client_error_limiter = RateLimiter(RateLimitConfig(per_minute=5, burst=10), time.monotonic)
client_error_total_limiter = RateLimiter(RateLimitConfig(per_minute=60, burst=120), time.monotonic)


@app.post("/api/client-error", status_code=204)
async def client_error_endpoint(report: ClientErrorReport, request: Request) -> Response:
    """Write an error that a visitor's browser reported to the server log."""
    peer = request.client.host if request.client else None
    wait = client_error_limiter.retry_after(
        client_address(request.headers.get("x-forwarded-for"), peer)
    )
    if wait == 0:
        wait = client_error_total_limiter.retry_after("all")
    if wait > 0:
        raise HTTPException(
            status_code=429,
            headers={"Retry-After": retry_after_header(wait)},
            detail=error("rate_limited", "Too many error reports; try again shortly."),
        )
    log_client_error(report, request.headers.get("user-agent"))
    return Response(status_code=204)


@app.exception_handler(HTTPException)
def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """Return errors as {"error": "<hebrew message>", "code": "<stable code>"}.

    ``error`` is kept as a plain Hebrew string for a direct API caller (and for
    backward compatibility); ``code`` lets the frontend show the message in
    whichever locale the UI is currently in. ``code`` is null for an
    HTTPException raised outside this module, which won't carry one.
    """
    detail = exc.detail
    if isinstance(detail, dict):
        content = {"error": detail.get("message", ""), "code": detail.get("code")}
    else:
        content = {"error": detail, "code": None}
    return JSONResponse(status_code=exc.status_code, content=content)


def _known_location(error: Any) -> tuple[object, ...]:
    """Where a validation error is, without the key name a client made up for an unknown field."""
    location: tuple[object, ...] = tuple(error["loc"])
    return location[:-1] if error["type"] == "extra_forbidden" else location


@app.exception_handler(RequestValidationError)
def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Return FastAPI's own 422s in the ``{error, code}`` shape every other error uses.

    ``code`` is null, as for any error without a stable code, so the page shows its generic
    message; ``error`` names each invalid field for a direct API caller. The submitted values
    are left out: they are the caller's input, not ours to echo.
    """
    problems = "; ".join(
        f"{'.'.join(str(part) for part in _known_location(error))}: {error['msg']}"
        for error in exc.errors()
    )
    return JSONResponse(
        status_code=422, content={"error": f"Invalid request: {problems}", "code": None}
    )


# Mounted last so that /api/* routes win; html=True serves index.html at "/".
app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
