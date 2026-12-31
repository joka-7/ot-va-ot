# Low-level design — אות ואות

Per-module contracts, the exact response shapes, and the non-obvious logic.
System-level context is in [`HLD.md`](HLD.md).

## `app/hebrew.py` — normalization primitives

Pure functions over `str`. No knowledge of verses, HTTP, or the corpus.

| Function | Contract |
| --- | --- |
| `strip_marks(text)` | Drop niqqud and cantillation, keep letters and spacing |
| `letters_only(text)` | Hebrew letters only — no marks, punctuation or spaces |
| `normalize_finals(text)` | Fold ך ם ן ף ץ onto כ מ נ פ צ |
| `normalize(text)` | `letters_only` + `normalize_finals` — the comparison form |
| `words(text)` | Normalized words, in order |
| `first_last(text)` | `(first letter, last letter)` of the whole string, finals folded |
| `has_hebrew(text)` | Whether any Hebrew letter is present |
| `he_number(value)` | Integer → gematria (`15 → ט״ו`, not `יה`) |
| `is_letter` / `is_mark` | Single-character classification |
| `mark_end(text, index)` | Index just past the marks attached to the letter at `index` |
| `letter_positions(text)` | Indices of every Hebrew letter |
| `word_spans(text)` | `Word` objects carrying each word's normalized form and offsets |

**Why final-letter folding is load-bearing.** A name ending in ן must match
a verse ending in נ — the same letter, positionally spelled. Every
comparison in `search.py` runs on `normalize`d text, so this happens once
here rather than at each call site.

**Why maqaf (`־`) is a separator, not a stripped mark.** It joins two words
in the source text (`עַל־פְּנֵי`). Stripping it like an ordinary mark would fuse
the two words into one for matching purposes; treating it as a boundary
keeps `על` and `פני` as two words, matching how a reader would say them.

**`he_number` special case.** 15 and 16 are written ט״ו and ט״ז rather than
יה and יו, which would spell a divine name. The function short-circuits
both before reaching the general gematira table.

## `app/corpus.py` — model and indexes

### `Verse`

A `__slots__` record. Beyond the raw fields (`book`, `book_en`, `book_fr`,
`section`, `chapter`, `number`, `text`, `rashi`) it precomputes at load
time:

- `letters` — `normalize(text)`, the comparison form
- `first`, `last` — the folded first and last letters
- `word_list`, `word_set` — normalized words, tuple and frozenset
- `chapter_he`, `verse_he`, `ref` — gematira forms and the citation string

Precomputing is the reason search is fast: the per-verse string work
happens once at boot for all ~23,206 verses, never per request. `rashi` is
carried as pre-cleaned HTML (see `scripts/build_dataset.py`) or `""` when
Rashi wrote nothing on that verse.

### `Corpus`

```python
Corpus(dataset: dict[str, Any])
```

Builds two indexes while walking the verses, and records where each chapter sits:

| Index | Type | Serves |
| --- | --- | --- |
| `by_letter_pair` | `dict[tuple[str, str], list[int]]` | `letter_matches(first, last)` |
| `by_word` | `dict[str, list[int]]` | `exact_word_matches(name)` |
| `chapter_spans` | `dict[tuple[int, int], tuple[int, int]]` | `(book_index, chapter)` → the half-open range of verse ids it covers; read by `app/reader.py` |
| `chapter_order` | `list[tuple[int, int]]` | every `(book_index, chapter)` in reading order, so a chapter's neighbours can run on across books |

Each entry of `Corpus.books` also carries `chapters`, its chapter count.

| Method | Contract |
| --- | --- |
| `letter_matches(first, last)` | Verse ids opening with `first`, closing with `last` — dict hit |
| `exact_word_matches(name)` | Verse ids where `name` is a whole normalized word — dict hit |
| `partial_word_matches(name)` | Verse ids where `name` is a substring of a longer word, excluding exact matches — linear scan, the one unindexed path |
| `neighbour(verse, offset)` | The verse `offset` positions away, or `None` if that crosses a book boundary |
| `__len__` | Verse count |

`neighbour` deliberately allows crossing a *chapter* boundary but not a
*book* one: the last verse of a chapter and the first of the next genuinely
are consecutive, whereas two different books are not.

`load_corpus(path=None)` is `@functools.lru_cache(maxsize=1)`, so the gzip
read and the whole indexing pass happen once per process. Passing an
explicit `path` is how tests load a fixture instead of the real corpus.

## `app/search.py` — matching and shaping

Two aliases carry the shapes:

```python
Highlight = dict[str, int | str]  # {"start": int, "end": int, "kind": str}
Payload = dict[str, Any]  # a JSON object shaped for the response
```

`kind` is one of `"first"`, `"last"`, `"name"` — the client styles each
differently.

### `Name`

`Name.parse(raw)` strips, rejects input with no Hebrew (`ValueError`), and
stores `raw`, `normalized`, `first`, `last`. A multi-word name with no
comma is one name: whitespace is stripped before comparison, so its first
letter comes from the first word and its last from the last word.

`matches_letters(verse)` is the letter-custom predicate.

### Search functions

| Function | Returns |
| --- | --- |
| `letter_highlights(verse)` | Spans for the verse's first and last letters |
| `name_highlights(verse, name)` | A span per occurrence of the name |
| `serialize(verse, highlights=None)` | One verse as a `Payload`, including `rashi`, highlights sorted by `start` |
| `search_name(corpus, name, limit)` | The three result groups for one name |
| `find_pairs(corpus, a, b, gap)` | Verse N matching `a` and verse N+`gap` matching `b` |
| `build_pair_group(corpus, a, b)` | `consecutive` (gap 1), `reversed`, `nearMiss` (gap 2) |
| `search_multi(corpus, names)` | A pair group per unique combination of two names |
| `search(corpus, names, limit)` | The whole response |

Each result group reports `{"total": <all matches>, "verses": [<up to
limit>]}`, so the client can say "showing 10 of 297" without a second
request.

`search_multi` uses `itertools.combinations(..., 2)`: two names give one
group, three give three.

Constants: `DEFAULT_LIMIT = 100`, `MAX_LIMIT = 500`, `MAX_NAMES = 3`,
`PAIR_LIMIT = 50`.

## `app/reader.py` — one chapter of the Tanakh

`chapter_page(corpus, book_he, chapter)` returns a `ChapterPage`: the chapter's
`Verse`s in reading order (a slice of `Corpus.verses` by `chapter_spans`), and the
`previous` and `next` chapters as `ChapterRef(book, chapter)`, which run on across
a book boundary and are `None` only at the very start and end. Its `as_dict()` is
the JSON of `GET /api/chapter`: `book` (`he`/`en`/`fr`), `section`, `chapter`,
`chapterHe`, `ref` (the chapter's Hebrew citation), `verses[]` of `verse`,
`verseHe`, `text` and `rashi` (pre-cleaned HTML, `""` where Rashi wrote nothing),
and `previous`/`next` (`{book, chapter}` or `null`).

`list_books(corpus)` is `GET /api/books`: per book its names, `section`, `chapters`
count and `chaptersHe`, the Hebrew numeral of each chapter, from `he_number`, so
the client carries no gematria of its own. A book is looked up by its Hebrew name,
which is unique across the 39 files.

`ReaderError(LookupError)` carries a stable `code`, the same pattern as
`InvalidPhrase`: `unknown_book` or `chapter_not_found`.

## `app/phrase.py` — free-text search

Text search, kept apart from `search.py` because the input means something
different: a comma is punctuation here, not a name separator. It reuses
`serialize()` and the `Highlight`/`Payload` shapes from `search.py` and
nothing else of it.

Constants: `MIN_LETTERS = 2`, `MAX_WORDS = 12`, `MAX_QUERY_LENGTH = 200`.
Result limits are `search.py`'s `DEFAULT_LIMIT` / `MAX_LIMIT`.

### Contracts

| Name | Role |
| --- | --- |
| `InvalidPhrase(ValueError)` | A rejected query; `.code` is `empty_text`, `invalid_phrase`, `too_short` or `too_long` |
| `QueryWord` | `plain` (letters, finals folded) and `pointed` (niqqud kept, accents dropped) — `pointed` is `None` when the word was typed without vowels |
| `PhraseQuery` | `raw`, `words: tuple[QueryWord, ...]`, `ordered`; `PhraseQuery.parse(raw, ordered=True)` validates and raises `InvalidPhrase`; `uses_niqqud` |

### Functions

| Function | Returns |
| --- | --- |
| `pointed_words(text)` | Words with niqqud, no cantillation, marks in NFC order, finals folded |
| `matched_word_indexes(query, plain, pointed, partial)` | Positions of the verse words that satisfy the query, `[]` for no match |
| `search_phrase(corpus, query, limit)` | `{"query": {...}, "exact": group, "partial": group}` |

`matched_word_indexes` is the matching rule. *Ordered*: the query words must
equal (or, when `partial`, be `is_inside_word` of: the query word with up to 3 attached
prefix letters from ו ה ב כ ל מ ש ד and one of the inflection `ENDINGS` (ים, ות, ותיהם …), so `ברא` is not found
inside `בראשית`) consecutive verse words, and every
occurrence is reported. *Anywhere*: each query word must match some verse
word; all matching words are reported. A query word with niqqud is compared
against the pointed form, one without against the plain form.

`search_phrase` classifies each candidate verse once: an `exact` match wins,
otherwise a `partial` one counts, so the groups never overlap. A verse is a
candidate only if every query word is a substring of `verse.letters` — a
necessary condition that removes almost every verse before the precise check.

### Invariants

- `pointed_words(text)`, `words(text)` and `word_spans(text)` split a text
  into the same number of words. This holds by construction — the accent set
  and the niqqud set together are exactly `hebrew.MARKS` — and a test checks
  every mark and every verse. Highlighting indexes the three together.
- The pointed index (`_pointed_index`, one entry per verse) is built lazily on
  the first query with niqqud and cached for the process.
- Highlights use `kind: "match"`. An exact match highlights the whole word; a
  partial match highlights only the matched part, except with niqqud, where
  it highlights the whole word rather than guess where inside it.

## `app/main.py` — HTTP boundary

### Wiring

`lifespan` loads the corpus at boot and logs the counts. `load_corpus()`
being cached means every later call in a handler is a dict lookup, not a
reload.

The `no_cache_static_assets` middleware forces revalidation:
`static/*.js`/`*.css` have no cache-busting in their URLs, so without it a
returning visitor can be served a stale bundle indefinitely.

The `security_headers` middleware sends `SECURITY_HEADERS` with every response: a
Content-Security-Policy (scripts only from this origin and Google's sign-in, inline
styles allowed, `connect-src` open to https and localhost for the AI providers, no
framing) and `nosniff`, `Referrer-Policy`, `Permissions-Policy`. `vercel.json` repeats
them for the copy on Vercel; `tests/test_search.py` fails if the two differ.

**Rate limit.** The `limit_api_rate` middleware (`app/rate_limit.py`) gives each client
a token bucket: `RATE_LIMIT_BURST` requests at once (default 200), refilled at
`RATE_LIMIT_PER_MINUTE` (default 600; `0` turns the limit off), generous because a school
behind one address is one client. Past it, an `/api/` request
gets 429 with `Retry-After` and `{"error", "code": "rate_limited"}`; the page and its assets
are never limited. The client is the first and the last `X-Forwarded-For` entry together:
Vercel overwrites that header with the visitor's address and the proxies in front of Render
append theirs. A caller that reaches Render directly can forge the first entry but not the
last, so it gets a bucket of its own rather than using up the visitor's; if the last proxy's
address varies, a visitor gets several buckets, which loosens the limit and never wrongly
throttles. A caller that forges a new first entry on every request would get a new bucket each time, so a second bucket, ten times as large (`hop_limiter`, `RateLimitConfig.for_hops`), is kept per last entry alone and is checked only behind a proxy. At most 10,000 clients are tracked, least recently seen dropped first. The buckets live in the process, so
a restart or a second instance starts them afresh. A bad value stops startup.

**Body size.** `BodyLimitMiddleware` (`app/body_limit.py`) answers 413 with
`{"error", "code": "body_too_large"}` to a body over 256KB, by its `Content-Length` or, for a
chunked body, as soon as the bytes read pass the limit. Pydantic's own length caps run only
after the whole body is in memory, so they alone would not keep a huge request from
exhausting the container.

**Access log.** uvicorn logs the client's IP address and the full address of each request, and
a search's address holds the words searched. `hide_visitor_details` (`app/access_log.py`),
called in `lifespan`, drops both, so the log keeps the method, the path and the status.
`static/privacy.html` says so; change the two together.

**CORS.** `ALLOWED_ORIGINS` is an explicit allowlist (default:
`ot-va-ot.vercel.app` plus localhost), overridable via the environment
without a code change when the frontend moves to a custom domain. The
methods are `GET`, `POST` and `OPTIONS` (with the `Content-Type` header): only the JSON
`POST /api/chat/prompt` triggers a preflight, and only in a split setup.
`allow_credentials` stays `False` — there is no auth and nothing for a
credentialed cross-origin request to carry, so a plain allowlist is enough
rather than a stricter per-request check.

### Routes

| Route | Query | Response |
| --- | --- | --- |
| `GET /api/health` | — | `status`, `verses`, `books`, `version`, `source`, `license` |
| `GET /api/search` | `names` (required), `limit` (1..500) | `query`, `names[]`, and `pairs` when ≥2 names |
| `GET /api/phrase` | `q` (required), `ordered` (default `true`), `limit` (1..500), `sources` (comma-separated ids from `searchSources`), `scope` (a section or one book by Hebrew name), `before` / `after` (0..50 commentary words around a match), `lang` (`en` searches the English of `data/tanakh.en.zip` through `app/english_search.py`: each verse also has `english`, its `highlights` are offsets into it and it carries `lang: "en"`; `partial` is empty, commentaries are not searched; 400 `invalid_english`, 503 `english_unavailable`) | `query`, `exact`, `partial`, and `sources[]` of `source`, `total`, `exact`, `matches[]` when asked for |
| `GET /api/random` | `name` (required) | `{"name", "verse"}` — one random letter-match |
| `GET /api/books` | — | `books[]` of `he`, `en`, `fr`, `section`, `chapters`, `chaptersHe[]`; and `commentaries[]` of `id`, `he`, `en`, `fr` (and `clamp: true` on the midrashim and the four long Torah commentaries, whose notes the page shortens, `lang: "en"` on Rav Hirsch, which the page sets left to right, and `kind: "midrash"` on the twelve midrashim, which the page keeps out of the verses and lists in one block under a Torah chapter), the enabled display-only ones |
| `GET /api/chapter` | `book` (Hebrew name, required), `chapter` (1..999, required) | `book`, `section`, `chapter`, `chapterHe`, `ref`, `verses[]`, `previous`, `next` — see `app/reader.py` |
| `GET /api/chapter/translation` | `book` (Hebrew name), `chapter`: `license` and `verses[]`, one English string per Hebrew verse from `data/tanakh.en.zip` (`app/tanakh_translation.py`); `{license: null, verses: []}` where there is none; 404 on an unknown book or chapter |
| `GET /api/parasha` | `day` (`YYYY-MM-DD`, required: any date in the week, in the reader's own zone), `israel` (default `true`) | `weekStart`, `readOn`, `portions[]` of `he`, `en`, `verses` and `bookVerses` (the verse counts of the reading and of its book), and `days[]` of `day` (1 = Saturday .. 7 = Friday), `date`, `book`, `start`/`end` (`chapter`, `verse`, `chapterHe`, `verseHe`), `words`, `verses` (the verses of that day), `hebrew` (`day`, `dayHe`, `monthHe`, `monthEn`, `year`, `yearHe`) — see `app/parasha.py`; 404 `no_portion` |
| `POST /api/analyze/prompt` | JSON: `groups[]` (1..5) of `query` and `results[]` (≤ 15) of `citation`, `text`; `history[]` (≤ 20 turns, optional), `locale` | `system`, `messages[]`; unknown fields rejected with 422 — `build_analysis_prompt` in `app/ai.py` |
| `POST /api/chat/prompt` | JSON: `history[]` of `role` (`user`/`assistant`) and `content` (1..20 turns, required), `locale` (default `he`), `page` (`citation`, `text`; optional), `selection` (≤ 4000 characters) | `system`, `messages[]` — the prompt for the browser to send; unknown fields (a key, say) are rejected with 422 — see `app/ai.py` |
| `POST /api/feedback` | `{kind: bug\|idea\|question, message (5–2000 chars), contact?, website?}` (unknown fields → 422); files a GitHub issue through `app/feedback.py` and answers 201 `{ok}`; 501 `feedback_unavailable` with no token, 500 `feedback_failed`, 429 after 3 reports in a row (one a minute after); a filled `website` (the hidden field) is answered 201 and dropped |
| `POST /api/client-error` | `{kind: error\|rejection, message (≤2000 chars), source?, line?, column?, page?}` (unknown kind → 422); sent by `static/telemetry.js` for an uncaught browser error; writes one `client error (...)` warning to the log through `app/client_errors.py` (message cut to 300 chars, no query or hash) and answers 204; 429 past 10 reports at once from one visitor (5 a minute after), or 120 from all visitors together (60 a minute after) |
| `GET /api/commentary` | `book`, `chapter` (1..999), `commentary` (an id from `/api/books`), all required; `lang` (`he` default, or `en`) | `commentary`, `license`, `verses[]` of `verse` and `text` (only verses it has text on), and `lang: "en"` when the English translation answered (a book without one is answered in Hebrew); `commentary=rashi` is only his English translation (`RashiTranslation`), with no verses where it has none; 404 with `unknown_book`, `chapter_not_found` or `unknown_commentary` |
| `GET /` + `/static/*` | — | The frontend, same origin |

### Error contract

One shape everywhere, raised as `HTTPException` and rendered by
`http_exception_handler`:

```json
{"error": "<message in Hebrew>", "code": "<stable machine code>"}
```

The `code` values (`empty`, `invalid_name`, `too_many`, `not_found`, and for
`/api/phrase` `empty_text`, `invalid_phrase`, `too_short`, `too_long`, `unknown_source`, `unknown_scope`;
`/api/chapter` `unknown_book`, `chapter_not_found`; `/api/parasha` `no_portion`) are a
contract with `static/i18n.js`, which selects translated text from them. The
phrase codes' Hebrew messages live in `PHRASE_ERRORS`.

`parse_names(raw)` splits on `,`، or `;`, drops blanks, and enforces
`MAX_NAMES`.

## `app/ai.py` — the chat prompt

`build_chat_prompt(page, selection, locale, history)` returns a `ChatPrompt(system, messages)` and is pure: no key, no network. `page` is `{"citation", "text"}` or `None`; the page text is capped at `MAX_PAGE_WORDS` words and the selection at `MAX_SELECTION_WORDS`; only the newest `MAX_HISTORY_TURNS` turns are used, and any role but `assistant` is sent as `user`. The system prompt asks for plain prose in the UI language (`he`, `en`, `fr`; anything else is Hebrew) and for at most `MAX_SUGGESTED_SEARCHES` searches, each on its own line starting `SEARCH:` — `static/app.js` turns those lines into buttons that run a text search.

The server never calls a model: the browser sends the prompt to the vendor with the visitor's own key (`frontend/src/browserAi.ts`, built to `static/vendor/model-picker/browser-ai.js`; the picker for the key is `main.js` there, mounted at `#ai-model-picker-root` in the settings). The header's chat button opens `#ai-chat-dialog`; with no key the chat says so and has a button to the keys in the settings, which open over it.

## Daily reminder — `dailyReminderIcs` and `googleReminderUrl` in `static/app.js`

A collapsed "Daily reminder" row below the calendar opens a card that is set up as in the Az Kavanu
app: up to six reminders, each with a time of day (hour and minutes typed or picked with the phone's clock, 24-hour) and its own days ("every day", or chosen weekdays) and, under "More options", a title, the first date, an end (never, a date, after a
number of times), the calendar alert (for the file) and details. It can then be used in these ways:

- **Open in Google Calendar**, the main button, is a link per reminder (`googleReminderUrl`) that opens Google
  Calendar's new-event screen with the same settings. Such a link cannot carry an alert, so Google Calendar
  uses the person's own default.
- **File for another calendar** downloads `daily-reminder.ics`: one repeating event per reminder (`RRULE`
  `FREQ=DAILY`, or `FREQ=WEEKLY;BYDAY=…` when days are chosen; `UNTIL` or `COUNT` when it ends), with
  an alarm as chosen and a link back to the app. The times have no time zone, so they follow the phone's.
- **Remind me in the app** shows only in the Android app (`window.SCHEDULES_REMINDERS`). A web page is stopped
  once it is closed or the phone sleeps, so it cannot remind.

The reminders are stored as `{items: [{time, days}]}` under `pasuk-leshem:reminder-time`. On the web that only fills
the card in on the next visit; in the Android app it is what reminds, so there only the button saves it.

In the Android app `mobile/src/native.js` hears the page's `reminder-changed` event and schedules the
saved times with Android (`notificationsFor` in `mobile/src/reminders.js`, one weekly notification per
time and weekday), so they fire with the app closed; alarms are inexact and can be a few minutes late.

## Times learned — `adjustDoneTimes` in `static/app.js`

Beside the reader's "learned" mark, a plus and a minus count how many times a page was
learned. The count is kept in `pasuk-leshem:done-times` (key → count, only for 2 or more), next
to the done mark in `pasuk-leshem:done`: a page that is marked and has no count was learned once.
The buttons show only while the page is marked; minus stops at one (the mark itself
removes it), and marking a page again starts from one. Nothing is sent to a server.

## `app/feedback.py` — feedback as a GitHub issue

`FeedbackReport` is the validated form; `FeedbackConfig.from_environ` reads
`FEEDBACK_GITHUB_TOKEN` (a token that can only create issues; unset = feedback off) and
`FEEDBACK_GITHUB_REPO` (default: this app's repository; several apps can share one private
repository, because each issue's title and body name the app, taken from the default repository's name). `file_feedback` posts the issue with
`urllib` in a thread and raises `FeedbackNotConfiguredError` or `FeedbackDeliveryError`;
`main.py` turns those into 503 and 502, and never returns the token or GitHub's answer. The
visitor's text goes inside a code fence (`issue_payload`), so links and `@mentions` in it do nothing.
The optional email is written into the issue (also fenced) only where `FEEDBACK_GITHUB_REPO` is set
explicitly, which must name a private repository; with the default (this app's public repository)
it is dropped. `feedback_limiter` in `main.py` is separate from the API-wide limit.

## Reader tools — AI icons and the passage card, in `static/app.js`

The "AI" button beside the note button (`#reader-ai-toggle`) puts a small AI icon on every verse of the open page (`addAiIcons`, class `ai-open` on the page); tapping one calls `openChat(passage)` with that verse's text (`aiPassage`, without the note and AI icons and the commentaries inside it). The chat window shows the passage it was opened about as a card at the top (`chatQuoteCard`, with "show more" and "remove from the question"); what is removed is not sent. `chatSelection` remembers the last selection for 15 seconds (`SELECTION_MEMORY_MS`), because a tap on a button clears a phone's selection before the click arrives, and uses it once. The page information opens from the line under the title (`#reader-info`), not an icon.

## `static/drive-sync.js` — saved items to Google Drive

`DriveSync.create({clientId, prefix, store, validate, recents, onPulled, onRenewing})` returns `{configured, state, onStatus, preload, resume, renewOnGesture, connect, disconnect, changed, refreshIfStale, syncNow}`. `store` is `{listKept(), put(item), remove(id)}` over the saved-items IndexedDB; `validate(item)` rebuilds a downloaded item or throws. `onRenewing()` is called when a renewal or connect starts, and Google's sign-in window opens 2.5 s later (`NOTICE_MS`, inside the few seconds a browser allows after a tap), so the app can say why first. While the phase is `needsSignIn`, a strip at the top of the page (`#sync-renew`) says that a tap anywhere syncs again, and tapping the strip itself connects. A connected page loads Google's script at `resume()` even with a live token, and `armExpiry()` sets the phase to `needsSignIn` once the token is within `RENEW_AHEAD_MS` of expiring, so a page left open past the hour renews on the next tap without a reload.

- One Drive file per saved item in `appDataFolder`, named `item-<first 40 hex of SHA-256(id)>`; appProperties `sa` (the item's `savedAt`) and `del` (`"1"` for a tombstone, an empty file kept for 90 days).
- `reconcile(local, remote, ledger, now, deleted)` is pure: per item the newer `savedAt` wins; an item present only on Drive is pulled, and a tombstone is written only for an item the visitor deleted or unsaved here. The app tells `markDeleted(id)` (stored as `<prefix>:drive-deleted`, id → time, forgotten once Drive has been told) from `savedDelete`, the unsave buttons and the note box. An item that is merely missing here (the browser dropped this site's storage, a failed write) is never taken as a deletion: Drive's copy is brought back.
- The recent list travels as one small file per device, `recent-<16 hex>` (titles and places only, never page text, at most 120 entries, plus the ids the visitor hid and when). A device writes only its own file, so two devices cannot overwrite each other, but it reads its own file back too, and what it writes is the union of its entries and what the file already held (`mergeOwnRecents`), so a device whose storage was cleared gets its list back and never writes an empty one over it; `recents.receive({entries, hidden})` gets the union of the other devices' files (newest read time per id) and the app shows it beside its own recents, within the chosen limit, opening an entry from the server. `recents.own()` returns this device's `{entries, hidden}`; the file is rewritten only when its content changed (`<prefix>:drive-recent-sig`). A file untouched for 90 days is deleted. The device id is `<prefix>:drive-device`; the entries received are in `<prefix>:recent-remote` and the hidden ids in `<prefix>:recent-hidden`.
- A page's notes travel as one item each, `notes|<page key>` (`noteItemsForSync`, `putSyncedNotes`, `removeSyncedNotes` and `validSyncedNotes` in `static/app.js`), kept in `localStorage` under the notes key as before: the store adapter lists them beside the IndexedDB items, and the notes' `at` is the item's `savedAt`. Only the fields the notes use are taken from Drive.
- Apps that share a Google Cloud project share `appDataFolder`, so new files carry appProperties `app` (the `prefix`) and files marked with another app are ignored. Files from before the mark are read by all.
- Learned marks (`marks` option: the reader's done marks, their counts, the calendar's days, the parasha's ticks as one number a day and the remembered and the chosen line of each book, `static/bookmarks.js`) travel as one file per device, `marks-<16 hex>`, holding every entry as `[when, value]`, a removed one with a `null` value; the newest of each entry wins (`noteMarks`, `syncMarks`). A store that is missing or unreadable removes nothing.
- Downloaded content is untrusted: `validate` failing leaves the item untouched and counts it in `state().skipped`.
- The access token (valid about an hour, only for the app's hidden Drive folder) lives in memory and in `localStorage` (`<prefix>:drive-token`) with its expiry, so a reload or a new visit within the hour stays connected; after that Google offers no silent renewal, so `renewOnGesture()` (called from every tap, `static/app.js`) asks for a new token from that tap once the current one has under 5 minutes left; with the account's email remembered (`<prefix>:drive-account`, sent as `login_hint`) Google skips its chooser and the window closes by itself. If the visitor closes that window the app stops asking until they tap the cloud; the status then stays `needsSignIn`. Google's script loads on `preload()` (settings opened, or the header's cloud pressed) or `resume()` (already connected).
- Errors are `SyncError` with `code` `auth`, `network` or `drive`; the status phase is `off`, `signedOut`, `syncing`, `synced`, `needsSignIn` or `error`.

## `scripts/build_dataset.py` — corpus build

Build-time only; never imported by the running service.

| Function | Contract |
| --- | --- |
| `clean_verse(text)` | Strips parasha markers, resolves ketiv/qere, drops the zero-width joiner — see README "The text is cleaned at build time" for the full case list |
| `clean_rashi_comment(text)` | Strips every HTML tag but a hand-verified `<b>`/`<small>`/`<br>` before the comment is trusted as `innerHTML` client-side |
| `align_rashi(chapters, rashi, book)` | Matches Rashi's per-chapter comments to `chapters` positionally; drops a chapter's Rashi entirely rather than risk attaching a comment to the wrong verse when the chapter boundaries disagree |
| `fetch_book` / `fetch_rashi` | Pull one book's text / Rashi from Sefaria's export, threaded via `ThreadPoolExecutor(max_workers=8)` |
| `scripts/build_midrashim.py` | Builds the midrashim's `data/<id>.zip`: streams Sefaria's links once, keeps those from a midrash to a Torah verse (ranges over `MAX_LINKED_VERSES` skipped), finds each passage in the allowed version with the most text (`passage_at`; an archive may join several texts, as Rabbah's five books), puts a midrash's own passages on a book before ones that only quote its verses, and writes one block per verse of up to `MAX_PASSAGES_PER_VERSE` passages, each cut at `MAX_PASSAGE_CHARS`; a version whose license is `unknown` is only built when the archive's spec allows it |
| `scripts/build_commentaries.py` | Builds one display-only commentary's `data/<id>.zip`: per book, the fullest version whose license is allowed (`choose_version`, `usable_text`), cleaned with `clean_rashi_comment` and lined up by position (`align`); a commentary stored in its own tree by verse (`sectioned_title`, `build_sectioned`) is read from there, and `language` picks the version's language, and `--english` builds `data/<id>.en.zip` from the English versions, dropping a book that covers under half of its Hebrew verses (`drop_thin_english`); a book with no usable version is left out and reported |
| `main()` | Orchestrates the fetch, validates `BOOK_NAMES_FR` covers every book, writes `data/tanakh.json.gz` |

## Logging

Deliberately minimal: one `print` at boot reporting corpus size. The
service has no users to correlate, no request IDs, and no aggregator to
ship to. Structured logging would be the right call the moment anything
stateful or multi-tenant arrives; today it would be ceremony.

## Test plan

Arrange–Act–Assert throughout, no mocking of the corpus.

| File | Targets |
| --- | --- |
| `tests/test_hebrew.py` | Every primitive, including the ט"ו/ט"ז gematira exception and mark boundaries |
| `tests/test_search.py` | Index correctness, all three match kinds, pair search across chapter boundaries, the cleaned-text regressions, and the HTTP surface via `TestClient` — status codes, the error contract, `limit` clamping |
| `tests/test_reader.py` | A chapter's verses and neighbours at the start, middle and end of the Tanakh and across a book boundary, every error with its code, the JSON shape, Rashi present and absent, and the book listing with its Hebrew numerals, on the real data |
| `tests/test_phrase.py` | Query validation, `matched_word_indexes` rules (ordered, anywhere, partial, niqqud) as a table, both result tiers against the real corpus, highlights, the index-alignment invariant, and the `/api/phrase` endpoint |
| `tests/test_source_search.py` | `search_source` on fake sources as a table (whole word, partial, ordered, niqqud, excerpt cutting, limit), `SourceIndexes` configuration and its refusals, the Rashi and archive sources on real data, and `sources` on `/api/phrase` and `searchSources` on `/api/books` |
| `tests/test_ai.py` | The chat and analysis prompts: the open chapter and the selection in the system prompt, the caps, the newest turns kept, the language and the search marker, and `/api/chat/prompt` with its rejected bodies |
| `tests/test_commentary.py` | The store reading real archives and its cache, `ENABLED_COMMENTARIES`, the verses a commentary has text on, and `/api/commentary` and the `commentaries` in `/api/books` with their error codes |
| `tests/test_build_midrashim.py` | Which verses a reference covers, shortening, finding a passage in sectioned, plain and placeholder-holding texts, headings, which links are a text's own, joining texts and refusing mixed licenses, own-book passages first, and the archive layout, on synthetic data |
| `tests/test_build_commentaries.py` | Which title is a commentary's own, alignment, which version is chosen, and the archive layout, on synthetic data |
| `tests/test_build_dataset.py` | `clean_verse()` and `clean_rashi_comment()` against the documented editorial-apparatus cases, without needing the real Sefaria export |

The real dataset loads once per session in `test_search.py`. The trade is a
startup cost for tests that exercise matching against genuine text rather
than a fixture that agrees with the implementation by construction.
