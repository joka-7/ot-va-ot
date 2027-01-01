# High-level design — אות ואות

What the system is, why it is shaped this way, and how a request flows through
it. Per-function detail is in [`LLD.md`](LLD.md); the file-by-file map is in
[`STRUCTURE.md`](STRUCTURE.md).

## Requirements

**Functional.** Given a Hebrew name, find Tanakh verses that match it three
ways: by *letters* (the verse opens with the name's first letter and closes
with its last — the custom recited at the end of the Amidah), by
*containment* (the name appears as a word in the verse, exact or with an
attached prefix), and, for two or three names, by *pairs* of consecutive
verses each matching one name. A separate *text* search finds a word or
phrase anywhere in the Tanakh — consecutive words in order, or all the words
in any order, optionally matching niqqud. Every result carries highlight spans, a
citation in Hebrew gematira, and — where Rashi commented on that verse — his
commentary, pre-cleaned to safe HTML. Any chapter can also be *read* straight
through, verse by verse with Rashi on demand, and a search result links to its
chapter.

**Non-functional.**

- *No runtime network access.* The corpus (text + Rashi) ships in the
  repository, so the service has no upstream to be slow, rate-limit, or go
  down.
- *Cold start pays once.* Loading and indexing ~23k verses takes roughly
  1.5s; that runs at boot rather than landing on the first user to search.
- *A guide that is only read.* On the first visit (not to someone who arrives by a link) the page offers a few short explanations, each in a card at the bottom of the screen, with a ring around the thing it is about: a passage, "⋯", the tabs, the settings. The page is scrolled so that the thing stands above the card; of a long passage only the first three lines are ringed. The settings open a list of more. The guide stands in a modal dialog, so nothing under it can be tapped. Each explanation shows the view or the window it speaks of (`stage()`), with an example where the visitor has nothing of their own yet, and closes it before the next one; it marks, saves and sets nothing, and at the end the page is where it was. An AI chat that stood open under the settings makes room for it, and comes back with its conversation when the guide ends. What is said about an entry of "⋯" shows a picture of the open menu with that entry marked. The card is purple, a colour none of the three apps uses, so it is not taken for a part of the page. `static/guide.js` shows the steps and `static/guide-lessons.js` holds them, both shared by the three apps; `static/app.js` gives them what differs here. (An earlier guide had the visitor use the real buttons, and got stuck on any tap out of order.)
- *A new version without a second opening.* An installed app left open in the background goes on running its old code. When the visitor comes back, `static/fresh-copy.js` compares the scripts and styles it runs with the server's (at most every ten minutes) and loads the page again, in the same place: at once if nothing was touched yet, or else when the app is next left, and never while a window is open or something is being written (`pageInUse` in `static/app.js`).
- *One shape for every setting.* The settings are groups of rows (`.settings-card`, `.settings-row`): a setting that is on or off is a switch, a choice between a few things is one bar, and what is long (the books to save, the AI keys) is folded. Longer explanations wait behind one switch. The guide is the first row.
- *Installing always says how it stands.* `static/install-offer.js` (shared by the three apps) fills a row near the top of the settings and in the menu of the apps: "installed" where there is a sign of it, and otherwise a button, which installs where the browser offers to and where it does not, shows how to do it by hand once pressed. The signs are the page open as the installed app, the browser's `appinstalled` event (both remembered on the device, and forgotten when the browser offers to install again) and Chrome's `getInstalledRelatedApps()`. The last also answers for shas-radar and helech-va-ruach, on Android only and once their `assetlinks.json` lets this site ask; the manifest names them in `related_applications`, of which Chrome reads three. A bar, shown once on the third day of use, offers it too.
- *Sync without a server.* `static/drive-sync.js` copies what the visitor saved to the app's hidden Google Drive folder (scope `drive.appdata`) straight from the browser, when they connect it in the settings; `static/config.js`'s `GOOGLE_CLIENT_ID` turns it on. Nothing else is synced and no server of ours is involved.
- *AI without a key of ours.* The header's chat button talks to a language model from the visitor's own browser with a key they add; the server only builds the prompt (`app/ai.py`) and never holds a key. The key picker is the one built part of the page (`frontend/` -> `static/vendor/model-picker/`, committed and drift-checked in CI).
- *Installable, and the Tanakh works offline.* The PWA shell (`static/manifest.json`,
  `static/sw.js`) lets a phone add it to the home screen and paints
  instantly from the cached shell. A visitor can save the verse text
  (`static/offline/tanakh.json`) from the settings, never without asking, and when the API can't be reached
  `static/offline.js` answers search, text search and chapters from it in the
  API's shapes. Commentaries, translation and the AI need the server.
- *An Android app from the same page.* `mobile/` packages `static/` with Capacitor and adds
  `mobile/src/native.js` (API address, Google sign-in, scheduled reminders); it calls the Render
  service from the origin `https://localhost`.
- *A CDN has nothing to wake.* The same `static/` directory is deployed
  twice (Render, alongside the API, and Vercel, standalone) specifically so
  the page paints immediately on a cold Render instance instead of showing
  a blank screen for up to a minute. See **Dynamic view**.

## Static view

```mermaid
flowchart TD
    Browser["Browser<br/>static/index.html + app.js + i18n.js"]
    Vercel["Vercel<br/>static/ mirror, proxies /api/*"]
    Main["app/main.py<br/>FastAPI: routing, CORS, validation, errors"]
    Search["app/search.py<br/>matching + response shaping"]
    Phrase["app/phrase.py<br/>free-text word / phrase search"]
    Reader["app/reader.py<br/>one chapter and its neighbours"]
    Parasha["app/parasha.py<br/>the weekly portion in seven days"]
    Corpus["app/corpus.py<br/>Verse model + indexes"]
    Hebrew["app/hebrew.py<br/>normalization primitives"]
    Data[("data/tanakh.json.gz<br/>23,206 verses + Rashi, 3.2MB")]
    Build["scripts/build_dataset.py<br/>build-time only"]
    Sefaria[("Sefaria export<br/>text + Rashi's commentary")]

    Browser -->|"same origin (Render)"| Main
    Browser -->|"or via"| Vercel
    Vercel -->|"server-side proxy, no CORS"| Main
    Main --> Search
    Main --> Phrase
    Main -->|"GET /api/chapter, /api/books"| Reader
    Main -->|"GET /api/parasha"| Parasha
    Reader -->|"Payload type"| Search
    Reader --> Corpus
    Reader --> Hebrew
    Parasha --> Corpus
    Parasha --> Hebrew
    Phrase -->|"serialize(), highlight shapes"| Search
    Phrase --> Corpus
    Phrase --> Hebrew
    Search --> Corpus
    Search --> Hebrew
    Corpus --> Hebrew
    Corpus -->|"loaded once at boot"| Data
    Build -.->|"regenerates, offline"| Data
    Sefaria -.->|"fetched by hand, not at runtime"| Build
```

The dotted edges are deliberate: `build_dataset.py` is run by a maintainer
to regenerate the corpus and is never invoked by the service. Nothing in the
request path reaches the network.

Module boundaries run one way — `main` → `reader` / `phrase` / `search` →
`corpus` → `hebrew`, with `phrase` and `reader` borrowing only the `Payload`
type (and, for `phrase`, response shaping) from `search` — and
nothing calls back upward. `hebrew.py` is pure string manipulation with
no knowledge of verses or HTTP.

## Dynamic view

```mermaid
sequenceDiagram
    participant B as Browser
    participant V as Vercel (static mirror)
    participant M as main.py (Render)
    participant S as search.py
    participant C as Corpus (in memory)

    B->>V: GET / (page paints immediately, nothing to wake)
    B->>V: GET /api/health (fires on load, starts waking Render)
    V->>M: proxied server-side -- same-origin from the browser's view
    Note over M: cold start: up to ~1 minute on Render's free tier
    B->>V: GET /api/search?names=...&limit= (typed while Render wakes)
    V->>M: retried with backoff for up to ~90s if the edge drops it
    M->>M: parse_names() -- split, validate Hebrew, cap at 3
    alt invalid
        M-->>B: 4xx {"error": "<hebrew>", "code": "<stable>"}
    else valid
        M->>S: search(corpus, names, limit)
        loop each name
            S->>C: letter_matches / exact_word_matches / partial_word_matches
            C-->>S: verse ids
            S->>S: serialize + highlight spans + attach rashi
        end
        opt two or three names
            S->>C: neighbour() scan for consecutive pairs
        end
        S-->>M: payload
        M-->>B: 200 JSON
    end
```

Matching never scans the corpus linearly for the common cases:
`Corpus.__init__` builds `by_letter_pair` (first letter, last letter) →
verse ids and `by_word` (normalized word) → verse ids, so letter and
exact-word lookups are dict hits. Pair search is the exception and does walk
the verse list.

`GET /api/phrase?scope=` limits a text search to a section or one book: `Corpus.book_indexes`
turns the Hebrew name into book indexes (or `ScopeError`), and the verse scan and every
source's scan skip verses of other books, so a scope costs no memory and makes a search
faster. Searching Rashi and the commentaries is `app/source_search.py`, asked for with
`GET /api/phrase?sources=`, with `before` and `after` setting how many words of each
comment surround a match (0 to `MAX_CONTEXT_WORDS`). A source is indexed on first use into one string of
normalized words per comment (no text kept, so an indexed source costs roughly a third of
holding it as `Verse` objects); a comment is classified by C-level substring and regex
checks, and word positions are computed only for the 25 matches per source shown. The
text of a match is read back from its archive through `CommentaryStore`. The registry
(`SourceIndexes`) never evicts, so `ENABLED_SEARCH_SOURCES` is the memory budget: measured
with Rashi and fourteen commentaries all indexed, 225 MB resident, 236 MB peak, on a
512 MB plan. Not measured: Render's slower CPU.

Text search (`GET /api/phrase`) follows the same path as a name search —
`parse` → search → `serialize` — but never uses those indexes. It makes one
pass over the verse list, first discarding every verse whose letters do not
contain each query word as a substring (a C-level check that removes almost
all of them), then comparing word by word. Verses with niqqud in the query
need each verse's pointed words, which are built on the first such search
(about half a second) rather than at boot, since a search without vowels
never needs them.

The Render-cold-start problem is why the frontend is deployed twice rather
than once: served only from Render, the *page itself* would wait on the
wake, showing a blank screen. Served from Vercel, the page paints while its
own first API call starts Render waking in the background — the visitor
reads the page and types a name during the wait rather than staring at
nothing.

## Data storage

There is no database, cache, or blob store. The single store is
`data/tanakh.json.gz` (~3.2 MB, text plus Rashi's commentary), decompressed
and indexed into process memory at startup by `load_corpus()`, cached to one
entry so every request shares one instance.

Three more commentaries (Onkelos, Ibn Ezra, Metzudat David) are zips, `data/<id>.zip`,
not part of that file: a member per book, read by `app/commentary.py` when a chapter
of the book is asked for, with the last four books kept. `ENABLED_COMMENTARIES`
chooses which are served. Twelve midrashim (Mekhilta, Tanchuma, Sifrei, Rabbah, Yalkut Shimoni and others) are
zips of the same shape, lined up through Sefaria's verse links by
`scripts/build_midrashim.py`. Four commentaries on the Torah only (Ha'amek Davar, Siftei
Chakhamim, Torah Temimah, Rav Hirsch in English) are built by `scripts/build_commentaries.py`.

The data is immutable and versioned by the `source`/`version`/`license`
fields inside the file itself, reported by `/api/health`. Backup and DR are
therefore the git repository: the corpus is a tracked artifact, and
recovering the service is redeploying the image.

## Configuration and secrets

The service takes no configuration beyond `$PORT` (supplied by the
platform) and `ALLOWED_ORIGINS` (the CORS allowlist for the Vercel-proxied
path — a plain list of hostnames, not a secret), plus `RATE_LIMIT_PER_MINUTE` and
`RATE_LIMIT_BURST` (defaults 600 and 200; `0` turns the limit off), how many `/api/`
requests one client may make before getting a 429 (see [`LLD.md`](LLD.md)). Its one credential
is the optional `FEEDBACK_GITHUB_TOKEN` (a token that can only create issues; with
`FEEDBACK_GITHUB_REPO`, default this repository) behind the in-app feedback form; unset, the form says so
and points to the email address. There is no database and no third-party API key. If that
ever changes, the rule to keep is the standard one: fail fast at startup on
a missing value rather than defaulting a secret.

## Validation at the edge

All request validation happens in `main.py` before any search runs, and
every rejection carries a stable machine-readable `code` alongside a Hebrew
message, because the frontend keys its translated error text off that code:

| Condition | Code |
| --- | --- |
| Empty or whitespace-only names | `empty` |
| No Hebrew letters in a name | `invalid_name` |
| More than `MAX_NAMES` (3) | `too_many` |
| No matching verse for `/api/random` | `not_found` |
| Empty or whitespace-only `/api/phrase` text | `empty_text` |
| No Hebrew letters in `/api/phrase` text | `invalid_phrase` |
| Fewer than 2 letters (`MIN_LETTERS`) | `too_short` |
| Over 12 words or 200 characters | `too_long` |

`limit` is constrained by FastAPI's `Query(ge=1, le=MAX_LIMIT)` at the
boundary and clamped again inside `search()`, so a caller reaching the
function directly cannot exceed the cap either.

## Testing strategy

145 tests cover 98% of `app/`, split by boundary rather than by layer:

- `tests/test_hebrew.py` exercises the normalization primitives directly.
- `tests/test_search.py` covers the corpus and matching logic, and drives
  the HTTP surface through FastAPI's `TestClient`, including the cleaned-text
  regressions (parasha markers, ketiv/qere, the Rashi chapter-alignment
  fallback).
- `tests/test_phrase.py` covers query validation, the word-matching rules
  (ordered, anywhere, partial, niqqud), the two result tiers, highlights, and
  the `/api/phrase` endpoint. One test asserts that pointed, plain and
  highlight word lists stay index-aligned across the whole corpus, since
  highlighting depends on it.
- `tests/test_build_dataset.py` covers `clean_verse()` and
  `clean_rashi_comment()` directly against the editorial-apparatus cases
  documented in the README, without needing the real Sefaria export.

Nothing mocks the corpus: the real ~23k-verse dataset loads once per
session, so the integration boundary that actually matters — matching
against real text — is tested rather than faked. CI enforces a 95% floor,
set just under the measured figure so it ratchets rather than fails on
arrival.
