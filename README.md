<img src="static/icons/icon-192.png" alt="" width="88">

# אות ואות — Tanakh verses for a name

A mobile-first Hebrew web app for the custom of saying a verse that matches your
name: a verse whose **first letter** matches the name's first letter and whose
**last letter** matches its last letter, traditionally recited at the end of the
Amidah. It also finds verses that contain the name outright, and — for two or
three names, comma-separated — pairs of **consecutive verses** matching two of
them in order. A second mode, **text**, finds any word or phrase in the Tanakh,
with or without niqqud.

Everything runs from one small FastAPI service, with the full Tanakh bundled
locally: no external API to depend on and no network access needed at runtime.
The same `static/` directory is served two ways — by the app itself, and from a
CDN as the public frontend (see **Deploying**) — so the API carries a small CORS
allowlist for the second case.

```
┌── static/ ────────────┐        ┌── app/ ──────────────────┐
│  index.html           │  same  │  main.py    HTTP API      │
│  styles.css           │◄──────►│  search.py  matching      │
│  app.js               │ origin │  corpus.py  index         │
└───────────────────────┘        │  hebrew.py  normalization │
                                 └──────────┬────────────────┘
                                            │ loaded once at boot
                                 ┌──────────▼────────────────┐
                                 │ data/tanakh.json.gz 3.2MB │
                                 │ 23,206 verses + Rashi     │
                                 └───────────────────────────┘
```

## Quick start

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open <http://127.0.0.1:8000>. That is the whole setup — the corpus is already in
the repository, and the page itself has no build step. The one exception is the AI key
picker (see **AI chat**): its built output is committed, so running the app needs no Node.

### On your phone, over the local network

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Find your machine's LAN address and open `http://<that-address>:8000` on the
phone, with both devices on the same Wi-Fi:

```bash
hostname -I | awk '{print $1}'          # Linux
ipconfig getifaddr en0                  # macOS
```

### Installing it as an app

The page is a PWA (`static/manifest.json`, `static/sw.js`), so a phone browser
offers to add it to the home screen, where it opens full-screen with its own
icon rather than in a browser tab. The settings (⚙) and the apps menu have a row for it: "installed" once it is, and otherwise a button, which shows how to do it by hand where the browser cannot install in one tap; a bar shown once, on the third day of use, offers it too. The service worker keeps a copy of the app
shell, so the icon paints the UI straight away — even before the API has
answered, which on a sleeping free-tier host is the difference between a usable
screen and a blank one.

### With no connection

The settings offer to save `static/offline/tanakh.json` on the device: every verse with its
niqqud and cantillation (5.2 MB, about 1.3 MB gzipped; no Rashi or commentaries), built by
`python -m scripts.build_offline`. Nothing is saved without that tap. The page keeps it in its own
cache (`ot-va-ot-offline-v1`), which a deploy leaves alone, asks the browser to keep it
(`navigator.storage.persist()`), and offers to delete it. The same settings list each kind of
content for the whole Tanakh on a row of its own, with its size: the text, Rashi (each chapter as
the reader asks for it), Onkelos, Yonatan, the English, and under "more" every other commentary.
The ones ticked are saved by one button, and nothing downloads without it; switches that only
change behaviour sit apart under "download settings". The reader's "save on this device" opens
the same rows for the book it shows. Every choice shows its size before it is tapped, from `static/offline/sizes.json`
(`python -m scripts.build_offline_sizes`; `tests/test_offline_engine.py` checks it is current). A saved book is the
API's own answers, one a chapter, kept under the request in the same cache by
`static/offline-store.js` (shared with shas-radar and helech-va-ruach: six requests a second, a 404
skipped, a 429 or gateway error retried). It opens from there at once, and the server is asked for it again behind it to refresh the copy for the
next time; what is on screen stays (`static/saved-first.js`, shared by the three apps). On a later day than the first visit the page offers once, in a bar above the
search, to save the text. Once the text is saved and the API fails or
takes over four seconds, `static/offline.js` answers `/api/search`, `/api/phrase` (Hebrew),
`/api/chapter` and `/api/books` from it in the server's own shapes, so name search, text search
and reading keep working with no network. A Torah chapter still comes from `static/chapters/`, with
Rashi. A search answered on the device says so above its results. Commentaries, the English
translation and the AI stay on the server.
`tests/test_offline_engine.py` sends the same requests to the app and to `offline.js` under Node
and fails if the answers differ.

## How the Tanakh is packaged and loaded

| | |
| --- | --- |
| **Text** | "תנ״ך עם טעמי המקרא" — the Miqra with full niqqud and cantillation |
| **Commentary** | Rashi, on the 14,733 verses (63%) he wrote on |
| **Source** | [Sefaria's public export](https://github.com/Sefaria/Sefaria-Export), originally from [tanach.us](http://www.tanach.us/Tanach.xml) (Rashi: Sefaria's merged edition) |
| **License** | Public Domain |
| **Size** | 23,206 verses across the 24 books (39 files), 3.2 MB gzipped (text + Rashi) |
| **Packaging** | One gzipped JSON at `data/tanakh.json.gz`, committed to the repo |
| **Loading** | Read and indexed once at process start (~1.5 s), then held in memory |

`scripts/build_dataset.py` is what produced that file. It is a **build-time**
tool, not part of the running app — run it only to refresh the corpus:

```bash
python scripts/build_dataset.py
```

Because the data is committed, the running application never makes a network
call, a fresh clone works offline, and the phone downloads roughly 30 KB of
matched verses per search rather than the whole Tanakh.

### The text is cleaned at build time

The raw export carries editorial apparatus that has to come out, or it corrupts
the very thing this app matches on. `clean_verse()` in the build script handles
each case, and `tests/test_search.py::TestCleanedText` guards them:

- **`(פ)` and `(ס)` parasha markers** sit after the sof pasuq in 3,124 verses.
  Since פ and ס *are* Hebrew letters, leaving them in gave **3,048 verses the
  wrong final letter** — 13% of the corpus, silently breaking the primary search.
- **Ketiv/qere** — the unpointed ketiv followed by the pointed qere in brackets
  (`מנ הסערה [מִן ׀] [הַסְּעָרָה]`). The qere is the text as it is *read*, so the qere
  is kept. The two runs can differ in length, so the rule is "a run of unpointed
  tokens followed by a run of bracketed groups", not a one-for-one swap.
- **Ketiv velo qere** — written but not read, with no qere given (Ruth 3:12 `אם`).
  Dropped.
- **Qere velo ketiv** — read but not written, bracketed with no ketiv before it
  (Ruth 3:5 `[אֵלַי]`). Kept, brackets removed.
- **`<br><small>…`** — Lamentations 5:22 and Ecclesiastes 12:14 append the
  penultimate verse, per the custom of not ending on a harsh note. Removed.
- **U+200D zero-width joiner** — would otherwise split the word around it in two.

Rashi's commentary goes through its own cleaning, `clean_rashi_comment()`: it is
the one piece of the dataset rendered as `innerHTML` rather than plain text
(client-side, to keep the phrase Rashi is glossing in `<b>`), so every tag but a
hand-verified `<b>`/`<small>`/`<br>` is stripped rather than trusted. It's also
matched up to a verse *positionally* (chapter, then verse-within-chapter), which
breaks if Rashi's own chapter boundaries don't agree with this edition's — true
for a handful of chapters (Exodus 38, notably, in the Mishkan-construction
chapters). `align_rashi()` detects that case and drops the chapter's Rashi
entirely rather than risk attaching a comment to the wrong verse.

## Hebrew normalization

`app/hebrew.py` holds the primitives, all pure functions:

- **Niqqud and ta'amei hamikra** (`U+0591–U+05BD`, `U+05BF–U+05C5`, `U+05C7`) are
  stripped before any comparison.
- **Maqaf** (`־`) is deliberately *not* stripped as a mark — it joins two words,
  so it is treated as a separator. `עַל־פְּנֵי` is two words, `על` and `פני`, not one.
- **Sof pasuq** (`׃`) never counts as a verse's last letter.
- **Final letters** (מנצפ״ך סופיות) fold to their regular forms, so a name ending
  in `ם` matches a verse ending in `מ`.
- **Everything else** — geresh, gershayim, apostrophes, digits, Latin letters,
  whitespace — is dropped when identifying letter boundaries.

Highlight offsets are computed **server-side**, because mapping a position in the
normalized form back onto text that carries niqqud is fiddly enough to be worth
doing once. Each range is extended to cover the marks belonging to its letter, so
a highlighted letter never gets separated from its vowel.

## Matching

**Letter match** (the primary custom) — first and last letters, finals folded.
An O(1) lookup against an index built at startup. A query with no comma but
more than one word (e.g. `אסתר מלכה`) is one compound name: whitespace is
stripped before the comparison, so its first letter is the first letter of its
first word and its last letter is the last letter of its last word — the
traditional reading of a multi-word name, not two separate names.

**Name in verse**, in two tiers, because raw substring matching is very noisy —
`שרה` appears as a bare substring in 918 verses (matching `אשרה`, `ישרה`, and the
verb `שרה`):

| Tier | Rule | `שרה` |
| --- | --- | --- |
| `exactWord` | the name as a standalone word | 28 verses |
| `partialWord` | inside a longer word — covers ו/ה/ב/כ/ל/מ/ש prefixes and suffixes | 244 verses |

The tiers never overlap, and the clean matches lead.

A name of several words, such as `בת שבע` (a space or a maqaf between them), is found as
those words one after another: `exactWord` when each is a whole word (10 verses for
`בת שבע`), `partialWord` when one carries a prefix or suffix (3, among them `ובת שבע`).

**Pairs**, for two or three comma-separated names. Consecutive verses are
genuinely rare — `אברהם, שרה` yields exactly **one** pair in the whole Tanakh,
and many name pairs yield none — so the search is widened into three labelled
groups per pair of names:

- `consecutive` — verse N matches name 1, verse N+1 matches name 2. Both verses
  must be in the same book, but they may cross a chapter boundary, since the last
  verse of a chapter and the first of the next really are consecutive.
- `reversed` — the same, with the names swapped.
- `nearMiss` — one verse in between (N and N+2).

With **three names**, every combination of two of them is checked (three
combinations), each labeled with which two names it covers, rather than
requiring all three in a row — a three-way consecutive run would be rarer
still on top of an already-rare pair. `אברהם, יצחק, יעקב` (Abraham, Isaac,
Jacob) turns up nothing for Abraham+Isaac, a near-miss for Abraham+Jacob
(Proverbs 24:19, 21), and a genuine consecutive pair for Isaac+Jacob
(Job 39:21–22).

**Text search** (`/api/phrase`, the UI's "text" mode) is separate from all of the
above: the input is ordinary text, so a comma is just punctuation, not a name
separator. Every word of the query is matched inside one verse, never across a
verse boundary, in one of two ways — **ordered** (the default: the words next to
each other, in that order) or **anywhere** (all of them, in any order). Maqaf
splits words, so `על פני` finds `עַל־פְּנֵי`. Results use the same two tiers as a
name in a verse — `exact` (whole words) and `partial` (inside longer words) —
and never overlap.

Niqqud is optional, per word. A word typed without vowels matches however the
verse points it; a word typed with vowels must match the verse's vowels too
(`כֹּל` is not `כָּל`). Cantillation marks are never compared. A query needs at
least two letters and at most 12 words.

## API

The UI is a client of this API; nothing is private to it.

```http
GET /api/search?names=אברהם,שרה&limit=100
GET /api/phrase?q=בראשית ברא&ordered=true&limit=100
GET /api/phrase?q=רבותינו&sources=rashi,ibn-ezra   -- also search Rashi and commentaries (see below)
GET /api/phrase?q=love thy neighbour&lang=en        -- search the English translation instead (see below)
GET /api/phrase?q=על פני&scope=תורה           -- only a section (תורה, נביאים, כתובים) or one book by Hebrew name
GET /api/phrase?q=רבותינו&sources=rashi&before=5&after=5   -- words of each commentary shown before/after a match (0-50, default 12)
GET /api/random?name=דוד
POST /api/chat/prompt        # JSON {history, page?, selection?, locale?} -> {system, messages}
POST /api/analyze/prompt     # JSON {groups: [{query, results: [{citation, text}]}], history?, locale?} -> {system, messages}
GET /api/books                            -- the books, their chapter counts and Hebrew chapter numerals
GET /api/chapter?book=בראשית&chapter=1    -- one chapter's verses, with Rashi, for reading
GET /api/chapter/translation?book=בראשית&chapter=1 -- that chapter's English, a string for each verse (the Koren Jerusalem Bible, `data/tanakh.en.zip`)
GET /api/commentary?book=בראשית&chapter=1&commentary=onkelos   -- another commentary's text on each verse (add &lang=en for its English translation, where it has one)
GET /api/health
```

Names are separated by `,`, `،` or `;` — one name, or up to three. Errors come
back as `{"error": "…", "code": "…"}` — `error` is a Hebrew message ready to
display as-is; `code` (`empty` | `too_many` | `invalid_name` | `not_found`) is
a stable string the frontend uses to show the same error in whichever of
Hebrew/English/French the UI is currently in. `/api/phrase` adds its own codes:
`empty_text` | `invalid_phrase` | `too_short` | `too_long` | `unknown_source` | `unknown_scope`. `/api/chapter` adds
`unknown_book` | `chapter_not_found`.

A text search answers with `exact` and `partial` groups (the words with attached ו/ה/ב/כ/ל/מ/ש/ד
prefixes and a real inflection ending (ים, ות, ו, ותיהם …); a different word that merely begins the same does not
count) of the same
`{"total", "verses"}` shape, and a `query` echo:

```jsonc
{
  "query": { "text": "בראשית ברא", "words": 2, "ordered": true, "niqqud": false },
  "exact":   { "total": 1, "verses": [ … ] },
  "partial": { "total": 0, "verses": [ … ] }
}
```

A name search answers with:

```jsonc
{
  "query": { "names": ["אברהם", "יצחק", "יעקב"], "mode": "multi" },  // "single" for one name
  "pairs": [
    // one entry per combination of two of the names (three names -> three entries)
    { "names": ["אברהם", "יצחק"],
      "consecutive": [ { "first": {…}, "second": {…},
                         "firstName": "אברהם", "secondName": "יצחק",
                         "crossesChapter": false } ],
      "reversed": [ … ],
      "nearMiss": [ … ] },
    { "names": ["אברהם", "יעקב"], "consecutive": [ … ], "reversed": [ … ], "nearMiss": [ … ] },
    { "names": ["יצחק", "יעקב"], "consecutive": [ … ], "reversed": [ … ], "nearMiss": [ … ] }
  ],
  "names": [
    { "name": "אברהם", "first": "א", "last": "מ",
      "letterMatch": { "total": 297, "verses": [ … ] },   // capped by `limit`,
      "exactWord":   { "total": 128, "verses": [ … ] },   // `total` is the true count
      "partialWord": { "total":  31, "verses": [ … ] } },
    { "name": "יצחק", … },
    { "name": "יעקב", … }
  ]
}
```

A verse:

```jsonc
{
  "book": { "he": "בראשית", "en": "Genesis", "fr": "Genèse" },
  "section": "תורה",
  "chapter": 2, "verse": 4,                 // plain integers, for an en/fr locale
  "chapterHe": "ב׳", "verseHe": "ד׳",        // gematria, for the he locale
  "ref": "בראשית ב׳:ד׳",          // the citation form -- always Hebrew gematria,
                                   // regardless of UI language (ט״ו and ט״ז included)
  "text": "אֵ֣לֶּה תוֹלְד֧וֹת …",
  "highlights": [ { "start": 0, "end": 3, "kind": "first" },   // kind: first | last | name | match
                  { "start": 112, "end": 113, "kind": "last" } ],
  "rashi": "<b>אלה.</b> האמורים למעלה: …"   // "" when Rashi wrote nothing on this verse
}
```

## Reading a chapter

The **Read** tab (next to Search, in the header) opens a chapter to read straight
through: pick a book and a chapter, or step with the previous/next chapter
buttons, the left and right arrow keys (toward the button: with Hebrew, left is next), or a swipe (as a
book turns: with Hebrew, swiping right is next; not while typing, choosing, with a dialog open, or selecting text), which run on across books (the last chapter of Genesis leads to Exodus 1)
and stop only at the start and end of the Tanakh. The text is the same niqqud and
cantillation as in search results. Each verse Rashi wrote on has a "פירוש רש״י"
button that opens his comment, and the "רש״י" checkbox shows or hides those
buttons. The chapter is in the URL hash (`#/read/<book>/<chapter>`, plus
`/<verse>` to land on a verse, then `-<chapter>:<verse>` to highlight every verse up
to that one, as the parasha tab's "Read" link does), so it can be linked to and the back button steps
between chapters; the last chapter read is kept in `localStorage`, and the Read
tab reopens it. Opening the site with no link or search lands there too: on the last
chapter read, or Genesis 1 for a first visit. The copy of the chapter kept on the device is
drawn at once, also when the address already names it, so a sleeping server does not leave
a blank page; the live chapter replaces it when the server answers. Every search result has an "Open in reader" link that opens its
chapter at that verse. The text comes from `GET /api/chapter` (`app/reader.py`);
the book and chapter pickers are filled from `GET /api/books`, which also carries
each chapter's Hebrew numeral so the browser does not carry its own gematria.

## Appearance

The settings dialog has a light / dark / device choice (`#theme-switch`; the device's own is the default). The choice is kept in `localStorage` (key `pasuk-leshem:theme`, set in `static/theme.js`, loaded in the `<head>` right after the stylesheet so the page is drawn once). The stylesheet's dark colours are `@media (prefers-color-scheme: dark)` rules: `theme.js` makes them always apply or never apply, and sets `color-scheme` for the browser's own controls and the `theme-color` meta tags; with no choice it touches nothing.

## Language

The UI is available in Hebrew, English and French (`static/i18n.js`, a plain
string table with `{token}` interpolation and one/two/other pluralization —
Hebrew has a dedicated dual form, e.g. "שני פסוקים" rather than "2 פסוקים").
Switching language re-renders the current results from the last response
already in hand, with no new request to the server.

Two things never translate, on purpose: **the verse text**, and **its
citation** (`ref`, e.g. `בראשית ב׳:ד׳`) — always Hebrew, gematria included,
the same as the custom this app is for. Everything else is UI chrome and
follows the selected language: labels, buttons, group headings, error
messages, and even the book name badge (`verse.book.he/en/fr`, sourced from
Sefaria's English title and — since Sefaria doesn't provide one — a French
name supplied in `scripts/build_dataset.py`). The chapter/verse badges switch
between Hebrew gematria and plain digits with the language (`chapterHe`/`verseHe`
vs. `chapter`/`verse`).

Server error codes exist specifically so validation messages ("enter a name
using Hebrew letters") can be localized too, rather than always coming back in
Hebrew regardless of the UI language.

The chosen language persists in `localStorage` and defaults to Hebrew. The
example chips (אברהם, שרה, …) are never translated in any locale — they're
input examples for a field that only ever accepts Hebrew names, not UI text.

## Results summary

When a search returns two or more result groups, a strip of chips sits at
the top of the results (wrapping onto extra lines so none is hidden off-screen;
sticky on wide screens only) (`addSummary` in `static/app.js`): one chip per group with
its total, e.g. "השם מופיע בפסוק · 128", and a tap scrolls to that group. In a
multi-name search each chip is prefixed with the name it belongs to. A single
group gets no strip, since its own header already shows the count.

## In-app help

A collapsed **"How does this work?"** disclosure sits under the search hint
(native `<details>`, so it needs no JS to open). Everything inside follows the
selected tab (`data-i18n` for name mode, `data-i18n-text` for text mode): for
names, a one-line intro, then no comma is one compound name (first letter of the
first word, last letter of the last word) and a comma means separate names,
triggering the consecutive-verse search; for text, a one-line intro, then words
must be next to each other unless "any order" is ticked, and niqqud is optional.

Each result group can also carry a collapsed **"Example"** disclosure of its
own (`I18N.example(locale, key)` in `static/i18n.js`) — closed by default, and
simply absent when no text has been supplied for that group yet. The lookup
table (`EXAMPLES` in `i18n.js`) currently has no entries; add a `{he, en, fr}`
object under the relevant key (`group.letterMatch`, `group.exactWord`,
`group.partialWord`, `pair.consecutive`, `pair.reversed`, `pair.nearMiss`) to
have that group's toggle appear.

Tapping a word in any verse searches that word as text, with its niqqud (`WORD_CHAR`
and `caretAt` in `static/app.js` map the tapped point back to a word without
wrapping each word in its own element). Cantillation is dropped from what lands in
the search box. This is the way to search a pointed form without typing vowels.

In text mode a **"Niqqud keys"** toggle opens a row of vowel keys that insert a mark
at the caret (`NIQQUD_KEYS` in `static/app.js`), for keyboards that cannot type
niqqud. It is closed by default and hidden in name mode.

Every verse card that has one also carries a collapsed **"פירוש רש״י"**
disclosure (`.rashi` in `static/app.js`/`styles.css`, same native `<details>`
pattern as the two above) — closed by default, so the card stays short until
the reader taps it open. Absent entirely on a verse Rashi didn't comment on.

### More commentaries in the reader

The Read tab's **"פירושים"** dropdown ticks which commentaries to show under each
verse: Rashi (on by default) and thirteen more, all served by `app/commentary.py`:
Targum Onkelos, Targum Jonathan, Rashbam, Ibn Ezra, Ralbag, Sforno, Da'at Zekenim,
Metzudat David, Or HaChaim, Kli Yakar and Malbim, four on the Torah only (Ha'amek Davar, Siftei Chakhamim,
Torah Temimah and Rav Hirsch, below), then the midrashim. Unlike Rashi they are not part of
`data/tanakh.json.gz`. Each is a zip, `data/<id>.zip` (0.15 to 2.6 MB), with a member
per book; the server reads a book when a chapter of it is first asked for and keeps
the last four of each, and the page fetches the ticked ones from `GET /api/commentary`.
`ENABLED_COMMENTARIES` chooses which are served: unset means all of them, a list
(`onkelos,ibn-ezra`) serves only those, and an empty value serves none. With every
book of every one read, the process peaked at about 162 MB (131 MB at start).

**Searching them.** `GET /api/phrase?q=…&sources=rashi,ibn-ezra` adds a `sources` list to the
answer, one entry per source: `source`, `total`, `exact` (how many match whole words; those come
first) and up to 25 `matches`, each with its verse (`ref`, `book`, `chapter`, `verse`), an
the excerpt of the comment in `text` with `highlights` inside it, and `cutBefore`/`cutAfter`. Without
`sources` the answer is unchanged. Niqqud in the query is ignored for these: they are compared on
letters alone. `ENABLED_SEARCH_SOURCES` lists what may be asked for (`rashi` and the Hebrew
commentaries on the verses: Onkelos, Targum Jonathan, Rashbam, Ibn Ezra, Ralbag, Sforno, Da'at
Zekenim, Metzudat David, Or HaChaim, Kli Yakar, Malbim, Ha'amek Davar, Siftei Chakhamim, Torah
Temimah); unset means none, and `/api/books` lists them as `searchSources`. In text mode, once `/api/books` has answered, the page shows two selects under the box: "Search in" (the whole Tanakh, תורה, נביאים, כתובים, or one book) and "Sources" (verses, or verses and commentaries; shown only when the server offers sources), and with the second a collapsed list of which commentaries, all ticked at first. A change re-runs the search. The choices are kept in the browser (`pasuk-leshem:search-scope`, `pasuk-leshem:search-sources`), not in a search's link, and each source's matches appear after the verse results with a link to the verse in the reader. `scope` (a section or one book by Hebrew name; empty means all) limits the verses and every source alike, and an unknown value is a 400 `unknown_scope`. It applies to text search only, not to the name search. Midrashim are not
searchable and Rav Hirsch is in English. `app/source_search.py` indexes a source the first time it
is searched, as one string of normalized words per comment, and reads the text back from the
archive only for the matches shown. With all fourteen plus Rashi searched, measured on a
development machine, the process held 225 MB (peak 236 MB; 127 MB before any was indexed), a
two-word query over all of them took about 0.7 s, and indexing all of them took about 6 s the
first time they were searched.

Coverage is what Sefaria has under an allowed license (Public Domain or CC0; Onkelos'
only version is CC-BY-NC and is credited on the page), taken as it is, so it varies:
Targum Onkelos 5 books (the Torah), Targum Jonathan 26 (the Prophets and Torah),
Metzudat David 31, Malbim 29, Ibn Ezra 22, Ralbag 11, Rashbam 5 (Torah), Da'at Zekenim
5 (Torah), Sforno 4, Or HaChaim 4, Kli Yakar 4, and the five books of the Torah for each of
Ha'amek Davar, Siftei Chakhamim, Torah Temimah and Rav Hirsch. A book a commentary does not cover shows
"not available for this chapter". These lines and each commentary's credit sit together under one
collapsed title at the foot of the chapter, "מקורות ורישיונות" (`reader.sources`). Left out because Sefaria's Hebrew text of them is
licensed "unknown", restricted, or not per book: Radak, Ramban, Abarbanel,
Ba'al HaTurim, Chizkuni, Rabbeinu Bahya and the Steinsaltz Tanakh (no Hebrew
text in the export at all).

Each is lined up with the verses by position, as Rashi is (`align()` in
`scripts/build_commentaries.py`), and a chapter with more comments than verses is
skipped rather than risk the wrong verse (Malbim on Judges loses nine chapters this
way). As a check made when this was built, not kept as a test: of each commentary's
comments, the opening two words are found in the comment's own verse for 40 to 89% of
them (the Targumim, being translations, 2 to 4%), and in only a neighbouring verse for
at most 0.3%, which a one-verse shift would raise sharply. Rebuild one with
`python -m scripts.build_commentaries --commentary onkelos` (or any other id). With `--english` it builds the English translation as `data/<id>.en.zip`: the fullest version under `ENGLISH_LICENSES` (CC-BY and CC-BY-NC besides the public-domain ones), and a book is left out when it covers under half of its Hebrew commentary's verses, so a few translated verses never stand in for many untranslated ones. When the page is not in Hebrew it asks for `lang=en`; a commentary or book without a translation is answered in Hebrew (the answer says `lang` when it is English), and `GET /api/books` marks the commentaries that have one with `english`. Rashi's Hebrew comes with the verses, so `--commentary rashi --english` builds only his translation (`data/rashi.en.zip`, all 39 books), which `GET /api/commentary?commentary=rashi` serves and the reader lays over his Hebrew under each verse that has it (`showEnglishRashi` in `static/app.js`).

**Four on the Torah.** Ha'amek Davar, Siftei Chakhamim and Torah Temimah are Public Domain
on Sefaria. Siftei Chakhamim and Torah Temimah are indexed by verse and comment in their own
trees, so they are read by `sectioned_title` (`build_sectioned`); Torah Temimah's footnotes are set
inside the note as small `(א)` text, and Leviticus 12 is skipped because its comments do not line up
with the verses (9 against 8). **Rav Hirsch is in English** (Isaac Levy's translation, Judaica Press
1989; CC-BY-NC, credited on the page), because the Hebrew on Sefaria is a seven-comment trial; it is
the one commentary the page sets left to right (`lang: "en"` in `GET /api/books`). All four are
shown shortened with a "show more" button.

**Midrashim.** Twelve midrashim (`kind: "midrash"` in `GET /api/books`) are not in the dropdown or under the
verses as notes of their own. They are one line, "מדרשים", at the end of the commentaries list; when it is ticked,
each Torah verse gets a closed "מדרשים" note (`midrashNote` in `static/app.js`) that opens to a row of them,
one picked at a time (the last pick is kept in `localStorage`), and shows that midrash's passages on that verse,
or says it has none. The twelve are: Mekhilta d'Rabbi Yishmael,
Midrash Tanchuma (Buber and the usual one), Sifrei Devarim and Bamidbar, Midrash Rabbah (all five
books), Yalkut Shimoni, Lekach Tov, Sekhel Tov, Midrash Aggadah, Midrash Tannaim and Aggadat
Bereshit. A midrash is not indexed by verse, so each is lined up through Sefaria's table of links,
which join a passage to the Torah verse it explains or quotes (`scripts/build_midrashim.py`, which
reads the table's 18 files, about 700 MB, once). A midrash's own passages on a verse's book come
first and ones on another book that only quote the verse after them; a link over more than 5
verses is skipped; a verse shows at most 6 passages, each cut at 1,500 characters, headed by the
passage's place in Hebrew. In the page a long note is cut off with a "show more" button (`clamp` in
`GET /api/books`).

Sefaria's own rule is that each text is licensed separately, in the `license` field of its version
(`LICENSE.md` of its export). Here: Public Domain for Tanchuma, Sifrei Devarim, Lekach Tov, Sekhel
Tov, Midrash Aggadah, Midrash Tannaim and Aggadat Bereshit; CC-BY-NC for Mekhilta and Yalkut
Shimoni (credited on the page); CC-BY-SA for Sifrei Bamidbar (Wikisource's text, credited on the
page, and its archive stays under that license). **Midrash Rabbah's only Hebrew version on
Sefaria is labelled "unknown"** (the Torat Emet text): it is included on the owner's decision and
the page says so in its credit line instead of naming a license. Sifra is left out for the same
reason (its only version, Venice 1545, is "unknown") and so is Bereshit Rabbati. Rebuild with
`python -m scripts.build_midrashim` (all) or `--midrash mekhilta`.

### Coming from Az Kavanu

Az Kavanu's link to a day's chapter carries `?kavanu=<track>&day=<date>`. The page keeps that for
the tab only (`sessionStorage`) and drops it from the address; while it is kept the reader shows a
"Done · back to Az Kavanu" button. It marks the chapter read, then opens `window.KAVANU_BASE`
(`static/config.js`, a fixed address, never one taken from a link) with `#done=<track>&day=<date>`.
A link whose track or day is not well formed is ignored. The way back is offered only on the chapter Az Kavanu sent the visitor to. Learned marks are synced by Google Drive when it is connected. Under every chapter, a folded "עוד ללימוד באפליקציות ובאתרים" lists external links that open in a new tab (fixed in `static/app.js`, `STUDY_LINKS`): this chapter on Sefaria, the Steinsaltz commentary on this chapter at Sefaria, Sefaria's site and app, AlHaTorah, Mechon Mamre, the Steinsaltz Mishnah and Tanakh app, the Steinsaltz Tanakh app and 929. The settings dialog also lists the author's other apps (Shas Radar, Az Kavanu and KachMispar (קח מספר), the names site) as links that open in a new tab; their addresses are in `static/index.html`. A grid button in the header opens a menu of the author's other apps, copied from the settings dialog's list (`#settings-apps`) each time it opens. Above a search's results, "Search the Talmud too" and "Search halakhah and thought too" open Shas Radar and Helech va-Ruach (`#q=<term>`) in a new tab, which run the search on arrival (`SHAS_RADAR_BASE`, `HELECH_BASE` in `static/config.js`); only the first of several comma-separated terms is carried over.

### The weekly parasha (שניים מקרא ואחד תרגום)

The **פרשה** tab cuts the week's portion into seven days, Saturday (ראשון) to Friday (שביעי), as
equal in words as whole verses allow (`app/parasha.py`, `GET /api/parasha`; the Israeli
schedule, with `pyluach` for the dates and `data/parashot.json` for where each portion starts
and ends). Each day has a Hebrew and a Gregorian date, three ticks (the text twice, Targum
once, kept per week in `localStorage`) and a "Read" link that opens the reader on that day's
verses only, with one line above them to show the whole chapter and back. In a day opened this way the reader's "learned" button and its count set that day's two text ticks, not the chapter's mark (`openWeekDay`, `setWeekTextTimes` in `static/app.js`); the Targum tick is set in the tab only. The ticks travel with the Google Drive sync. A day that runs into the next chapter ends with a "continue in the next chapter" button under its last verse, which opens the next chapter with the rest of the day marked. Arrow buttons step a week back or on, and a "this week" button appears once you have moved away. Every week from 2025 to 2031 is a file served
with the page, `static/weeks.json` (about 80 KB gzipped), equal to what the API answers for it, so the tab opens at once
on a first visit even while the server sleeps; only a week outside it asks `/api/parasha` (kept on the device, with
the eight after it). When the visitor turns on "הורדה אוטומטית של השבוע הזה והבא" in the settings (`pasuk-leshem:keep-ahead`, off by default; with "רק כשיש Wi-Fi", `pasuk-leshem:keep-ahead-wifi`, on by default, it runs only where the browser reports Wi-Fi or ethernet, which only Chrome on Android does, so on an iPhone it does not run until that box is cleared), three seconds after the page loads the chapters this week's and next week's days read (up to 40) are fetched in the background, one at a time, and kept in IndexedDB as `ahead` items (apart from the recent ones and from saved ones; ones no longer in those two weeks are dropped, and Data Saver skips it) If the server is still waking and the requests fail, the run is tried again after 15 s, 30 s, 1 min, 1 min, 2 min and 2 min while the page stays open., so a day's "Read" opens at once, with its verses marked, even while the server sleeps. The first time it stores anything, the page also asks the browser once to keep this site's storage (`navigator.storage.persist()`) so it is not cleared when space runs short; the browser may refuse. The Torah's chapters are also files served with the page, one a book, `static/chapters/<Book>.json` (187 chapters, about 4 MB, 1.2 MB gzipped), each chapter the same as `/api/chapter` answers; the keep-ready run reads them first and asks the API only for what they lack, so after one visit the week is on the device even if the server never wakes. The English text is `data/tanakh.en.zip` (`python -m scripts.build_tanakh_english`; Sefaria's Koren Jerusalem Bible, CC-BY-NC, a book left out when it covers under half of the Hebrew), served by `app/tanakh_translation.py`; when the page is not in Hebrew the reader shows a Hebrew | English switch and search results show the verse's English under it. The list of books, `static/books.json`, is written the same way, so the calendar and the pickers work with no connection. A chapter that cannot be fetched opens from the copy kept on the device (a saved one, or one read lately). Rebuild them with `python -m scripts.build_chapters` (`tests/test_build_chapters.py` checks they equal the API). Rebuild it with `python -m scripts.build_weeks` (`tests/test_build_weeks.py` checks it equals the API).

The **לוח שנה** tab is a month calendar of a daily cycle (`openDaily`, `renderDaily` in `static/app.js`): it is laid out as in the halakha app's: pick a cycle (Tanakh Yomi, Nach Yomi, 929 or the Monthly Psalms), switch the month between Gregorian and Hebrew (`#daily-kind`; each day shows the other calendar's date too), each day shows its book and chapters, and tapping one lists its reading under a heading with both dates and the range the cycle covers; a line under the month counts the days learned and the streaks with a "Read" link that opens the reader on those verses, and a "I finished learning" mark kept per cycle and day in `localStorage` (`pasuk-leshem:daily-done`). A day opened this way also shows a button "Review yesterday's study" in the reader (`#reader-day-switch`, `startReaderDay` in `static/app.js`): it opens the nearest earlier day of the cycle (within a week) that has chapters to open, and then reads "Back to today's study"; the button goes away once the reader leaves the two days' chapters. A day with a single reading has its "Open in reader" button beside "learned"; a day with several has one in each row. A day opened with "Open in reader" is marked learned when all of its chapters are marked learned in the reader (and unmarked when one is unmarked). On a screen 1000 px or wider the day's card sits beside the month (`static/styles.css`). Three cycles are shipped in `static/daily.json`, written by `python -m scripts.build_daily` and committed, so the tab needs no server: **תנ״ך יומי** (Prophets and Writings by sedarim, as in Daf HaBayit's Tanakh Yomi; weekdays, from Hebcal's daily-learning feed), **נ״ך יומי** (the schedule of the Nach Yomi app, nachyomi.app: two chapters a day of the Prophets and Writings from 6 Sivan for a Hebrew year, kept in `data/nach_yomi.json`; one list for a year of 354/355 days and one for 383–385) and **929** (a chapter a day, Sunday to Thursday, through the Tanakh and then one empty weekday, from a fixed anchor, 2025-01-01 = Job 11; it was checked against Sefaria's calendar, which has nothing after mid-2029, so the file stops at the end of 2028 for it). The file covers 1 January 2025 to 31 December 2030; a day outside it, or one a cycle skips (Shabbat, a holiday), is greyed out. The cycle and day are in the address (`#/daily/<cycle>/<YYYY-MM-DD>`). "Shnayim Leyom" of Yeshivat Har Etzion is not included: its schedule is published as a PDF for one year at a time, with no rule for the holidays.

**What was learned on a day.** Each page marked learned in the reader keeps the moment it was marked, so the
day's card (`#daily-learned-log`) lists the pages marked on that date and a dot sits on the day's cell
and the days marked in the daily calendar, listed by the cycle's name (`learnedOn` in `static/app.js`).
Nothing extra is stored, so unmarking removes it from the calendar too, and keys of an unexpected shape are
ignored. The mark and its counter are repeated below the text (`#reader-done-bottom`) and follow each other.
Coming back from Az Kavanu marks the page (for a day of the weekly portion, that day's first reading instead) and never adds to the count: learning a page again is counted only with the plus.

While the network is slow the service worker (`static/sw.js`) shows the saved copy after `NETWORK_WAIT_MS`,
and for the next `SLOW_MODE_MS` it answers from the saved copies at once.

### Saving, recent chapters, saved searches and download

The Read tab's card has three icon buttons in its header, beside the chapter's title
(`reader-head` in `static/index.html`, the "Saved chapters" part of `static/app.js`): a
**bookmark** to save it (it fills when saved), a **download** arrow, and a **list** of saved
items with a count of the ones saved. The buttons have no text, so each carries an
`aria-label` and a tooltip in the page's language; a failed save or download turns its
button red for a few seconds. The icons are drawn as soon as the page loads, not when the server
answers, so a saved chapter can be opened while a sleeping server is still waking (up to a
minute); a chapter opened that way is not replaced when the server answers.

- **Save** keeps the chapter on screen in this browser's IndexedDB (database
  `pasuk-leshem`, store `saved`), with the commentaries loaded for it. Nothing is sent
  anywhere. A saved chapter opens from the list with no connection, with a note that it is a
  copy kept on the device; saving again un-saves it.
- **Notes**: under the actions of every chapter a "הערה" chip opens its notes, as many as the visitor adds with "+ הוספת הערה" (up to 2,000 characters each). A chapter with notes shows a filled chip with their number and its notes open, as tinted cards; a first, empty field appears when the chip is opened on a chapter with none (it is not focused, so a phone's keyboard stays down). Notes are kept in this browser's `localStorage` (`pasuk-leshem:notes`), apart from the saved and recent chapters, so they outlive the recent list's limit and need no save. The saved list ends with a "הערות" group of the chapters that have notes, each with the start of the first and "· ועוד N"; its ✕ deletes them all (after asking, if there are several). A note can be about one verse: while the note box is open, each verse has a small pencil, and tapping it adds a note to the box that names the verse by its number and opening words (the note keeps the verse's place, `part`, and those words, `label`, in the same record; notes without `part` are the whole chapter's, as before). Notes are not synced between devices.
- **Recent**: each chapter read is also remembered, the last 10 by default (5, 10, 20, 50 or, under "אחר", any number from 1 to 500, in the settings), listed under "נקראו
  לאחרונה", unless it was saved.
- **Long lists**: each list (saved, recent, notes) shows its newest 10; the rest wait behind a "הצג עוד N" button that opens them, and "הצג פחות" folds them again.
- **Download** writes the chapter as it is shown, every note open, into one self-contained
  `.html` file (`Isaiah_2.html`), styled with the app's stylesheet.
- With no connection `apiFetch` fails at once instead of retrying as if for a sleeping
  server, so the reader shows its error and the saved list stays usable. If IndexedDB is
  not available the three controls are hidden.

Checked by driving a browser (save, list, download, then the connection cut and a saved
chapter opened); the front end has no unit tests.

The **Search** tab has the same three icons above the results, beside the query
(`search-head`). A search
(a name or a text search, with its any-order setting) is kept as the response it got, so it
shows again with no connection, and the mode switches to the one it was made in; recent
searches are kept as well (the same number of searches and of chapters are counted apart),
and the file is `search_<date><time>.html`. The two tabs have separate lists.


## The "⋯" menu above the text

Beside the page's name there is one button, "⋯", and under it "mark as learned". Saving, sharing, a
note, the AI, downloads and the saved list open from the menu, each with its name. What is in use stays
on the page: the ribbon of a saved page, a note that was written, the AI while it is on. The small arrow
beside the page's name shows all the buttons on the page in place of "⋯", and hides them again; so does the
switch in the settings. The hidden buttons keep their room in the line, so nothing in it moves. A name that
would take more than two lines beside them is written smaller. The choice is remembered on the device. The menu is
`static/reader-menu.js` (shared by the three apps).

"Previous" and "next" stand above the text and at its end, in the same size, and each says where it goes.
A long name is written smaller, so the buttons do not grow (`static/reader-steps.js`, shared by the three apps).

## Coming back to where you stopped

The reader remembers the line at the top of the screen as it is scrolled, one for each book. Opening
the reader, or choosing that book in the picker, goes back to the line and tints it for a moment. A
tap on the number of a line, or "I stopped here" in the row that opens with a tap on its text,
chooses the line as well: one on a page, any number in a book. The chosen lines are listed in one
row above the page until they are removed. Both travel with the Google Drive sync (at most once a
minute while reading, and when the app is left), so the page read last on one device opens on the
other. The storage and the scrolling are `static/bookmarks.js` (shared by the three apps); what a
place is belongs to `static/app.js` (`bookmarkPlace`, `openBookmark`). A day of the parasha comes
back as that day, so the "learned" button still ticks it.

## Position line

Under the title of an open chapter the reader shows a quiet line (`positionNote` in `static/app.js`, `.reader-position`): "Chapter n of N · V verses · W words · n of N learned" (once a chapter of the book is marked learned; the "מקום בספר, גודל וזמן קריאה" switch in the settings, `pasuk-leshem:show-numbers`, off by default, shows the line) (the book's chapter count comes from `/api/read/books`). Outside Hebrew the header title, and on a narrow screen the logo, are set smaller (`html:not([lang="he"])` rules in `static/styles.css`) so they keep clear of the buttons on both sides. The line also shows a learning streak ("n-day streak", from the dates of the learned marks, once it is two days or more); a thin bar at the top of the screen (`.reader-progress`) shows how far down the page the visitor has come. It follows the same checkbox.

In the reader a search box (`#reader-search-form`) has two reaches, chosen on the button beside it (`#reader-scope-button`, a small menu): "chapter" looks in the text on screen, ignoring niqqud and cantillation, marks every match and steps through them with the arrows that appear inside the box, with the book and chapter line fixed at the top once the title has scrolled away (`updateCiteBar` in `static/app.js`; a tap goes back up; it clears the phone's status bar with `env(safe-area-inset-top)`) and the search row sticking just below it during a find, so the arrows stay where they were pressed, and the match stays marked when the chapter turns (a match inside one text node only); "book" runs the text search with its scope set to the open book.

An ⓘ button in the reader (`#reader-info`, `renderReaderInfo` in `static/app.js`) opens a dialog with the numbers of what is on screen (the open book: section, chapters, verses in the chapter) and of the whole Tanakh by section (39 books, 929 chapters), from `/api/books`. It is hidden while the "מקום בספר, גודל וזמן קריאה" switch is off, and its explanation is `settings.showNumbersHelp`.

## Section titles

With "כותרות בתוך הפרק" on in the settings (`pasuk-leshem:section-titles`, off by default) the reader puts a short title above the first verse of each section (`drawSectionTitles` in `static/app.js`, `.reader-section-title`), in the interface language: Hebrew, English or French, whichever language the verses are shown in. The titles were written once and are kept in one file per language, `static/section-titles.<locale>.json`: a book's English name, then a chapter, then a section's first verse and its title. A section runs until the next title, also into the next chapter, so every verse of the book belongs to exactly one. All the books of the Tanakh have titles, and the sections are the same in the three files; a change to one goes into all of them (`tests/test_section_titles.py`). The page fetches only the file of the language in use, and only while the setting is on; all three are part of the app shell, so the titles show with no connection too. They are not part of a copy, a share or a search in the chapter.

## AI chat

A chat button in the header (beside the apps menu) opens a conversation with a language model, from any tab: about the chapter open in the reader, about a passage you selected, or about what to search for. An answer can end with search suggestions, each a button that runs that text search.

- **Connections between results.** Under a search's header, a panel finds what links the verses you tick: each verse card has a "Send to AI" pill (up to 15 verses in all), and with two or more ticked "Find connections between results with AI" asks the model (the prompt is `POST /api/analyze/prompt`, `build_analysis_prompt` in `app/ai.py`); "Continue chatting" opens the chat on that answer. With no key the panel offers the external AI apps, with the question copied for pasting. Answers are not saved with the search.
- **Your own key.** The model is called from your browser with a key you add in the settings; with no key the chat says so before the first question, with a button to them, and a question that failed says why (`frontend/src/failureCause.ts`) and keeps that button. The key is kept in this browser's `localStorage` and goes only to the AI vendor you chose. The server builds the prompt (`POST /api/chat/prompt`, `app/ai.py`) and never sees the key or the answer. If every provider fails because its model has been retired, the browser asks the vendor's own model list (with the visitor's key; `frontend/src/modelDiscovery.ts`), picks its newest fast model, saves it and retries once, so the saved model does not go stale. A conversation can be kept with "שמירת השיחה" in the chat dialog: it is stored in the browser's IndexedDB `saved` store as a `chat` item, listed under "שיחות שמורות" in the dialog, and synced to Drive like saved chapters and searches (`validSyncedChat` rebuilds it); nothing is stored server-side. A tap on a message in the chat offers copy, share and "select more", and "בחירה" picks several messages or all of them; "AI חיצוני ↗" sends the picked messages, or the whole chat, to an outside AI app with no key (the saved favourite opens with the text copied, otherwise the list of apps shows). Reading copy and share: a tap on a passage (verse) shows copy and share for it, the share button also offers the text of the whole page, and selected text gets a bar at the bottom (static/app.js, "Copy and share the text being read"); every copy ends with its source and keeps the vocalization as shown. A tap on a message offers copy, share (the OS share sheet, or a copy where there is none) and "select more"; "בחירה" picks several messages or all of them (a single message is copied as it is, several carry who said what). A tap on a message offers copy, share (the OS share sheet, or a copy where there is none) and "select more"; "בחירה" picks several messages or all of them (a single message is copied as it is, several carry who said what).
- **The one build step.** The key picker is a React component, so `frontend/` is built with Node (`cd frontend && npm ci && npm run build`) into `static/vendor/model-picker/`, which is committed; CI fails if the committed output differs from a fresh build. Nothing else in `static/` is built.
- **Settings.** The explanations in the settings wait behind one switch ("הצגת הסברים על כל ההגדרות"). "הדרכה קצרה", the first row, opens a guide that is only read: each explanation shows the real view or window it speaks of (`static/guide.js`, `static/guide-lessons.js`). An app left open loads a new version by itself when the visitor comes back (`static/fresh-copy.js`). A cloud in the header shows whether saved items are synced; until then it is crossed out, and pressing it opens the sync settings, which say what connecting does before Google's window opens.

## Tests

```bash
pip install -r requirements-dev.txt
pytest
```

145 tests, run against the real committed corpus rather than a fixture — the point
of most of them is that the actual Tanakh gives the expected answer: `אברהם`
matches 297 verses, `שרה` 76, `דוד` 4, and `אברהם, שרה` has exactly one
consecutive pair.

## Shared files

shas-radar, helech-va-ruach and ot-va-ot copy some files from one another byte for
byte: the Drive sync (`static/drive-sync.js`), the model picker's logic
(`frontend/src/modelDiscovery.ts`), the rate limiter
(`app/rate_limit.py`) and others. `shared-files.sha256` lists them with their SHA-256.
To change one, make the same change in every app that lists it, then run
`python scripts/check_shared_files.py --write` in each and commit the list with the
change. CI fails a pull request whose shared file no longer matches the list, and
`.github/workflows/shared-files.yml` compares the three apps' lists after every merge
and weekly, failing while a shared change has reached some apps and not others. Files
Dependabot edits (`requirements*.txt`, the workflows) stay off the list, since it bumps
each repository on its own.

## Deploying

`static/*.js`, `*.css` and `/` are served with `Cache-Control: no-cache`
(`app/main.py`), so every deploy takes effect immediately — a browser always
revalidates before using a cached copy, rather than a stale `i18n.js` (say)
outliving a deploy because its URL never changes. Revalidation is still cheap
(a 304 when the file hasn't changed); this only forces the check, not a full
re-download. `/api/*` responses are untouched by this.

Every response, page and API alike, also carries a Content-Security-Policy and
`X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` headers
(`SECURITY_HEADERS` in `app/main.py`). Scripts may come only from this origin and
Google's sign-in, and no other site may frame the page: the browser holds the
visitor's AI keys and Drive token, so an injected script is the one thing that must
not run. `vercel.json` sends the same headers for the copy on Vercel, and
`tests/test_search.py` fails if the two differ. A new third-party script, font or
frame source has to be added to both.

**Render (the API)** — `render.yaml` is a blueprint; point Render at the repo and
it builds and starts with a `/api/health` health check. The blueprint uses the paid
Starter plan, which stays awake; on the free plan the
service sleeps after 15 idle minutes, so the first request after a while pays a
cold start (up to ~a minute). The UI accounts for this itself: if a request is
still pending after 2.5s, it shows a "waking the server" notice rather than
looking frozen, and clears it the moment the response arrives
(`armWaking`/`disarmWaking` in `static/app.js`).

**Vercel (the frontend)** — `vercel.json` publishes `static/` as-is (no build
step), and rewrites `/api/*` to the Render service.

That rewrite is the whole trick. The obvious arrangement — page on Vercel,
calling Render directly — is a *cross-origin* request, and so subject to CORS.
That is exactly where it broke in practice: the browser refused the request and
the app only saw `TypeError: Failed to fetch`, with the reason left in the
console. Worse, the reason could be any of several things (an allowlist entry
that does not match the deployment's hostname, a stale one after the frontend
moves, or the spin-up response, which carries no CORS headers at all because the
app that would add them is not running yet).

Proxying does not configure CORS correctly — it removes CORS from the path. The
browser only ever talks to the origin it loaded the page from; Vercel's edge
makes the hop to Render server-side, where no such check exists. Nothing to
allowlist, no preflight, and nothing to re-point when the frontend's hostname
changes.

Both deployments therefore serve the same `static/` directory *and* are
same-origin with the API, so `static/config.js` simply resolves the API base to
`""`. To exercise a genuinely split setup locally, set `localStorage.apiBase` to
the API's URL.

This split exists because of the cold start. Served from Render, the *page*
waits on the wake too, so a visitor gets a blank "starting" screen for a minute
and the app looks broken rather than slow. Served from Vercel there is nothing
to wake: the page paints immediately, and its own `/api/health` call starts
Render waking right then — so the wake runs while the visitor is reading the
page and typing a name. Installed as a PWA it is better still, because the
service worker's cached shell opens straight from the icon.

The edge will not hold a request open for the full wake, so `apiFetch` in
`static/app.js` retries on a gateway error or a dropped connection, backing off
for up to ~90s. That is what turns the wake into the wait it appears to be: the
"waking the server" notice stays up and the search completes on its own.

`app/main.py` still carries a CORS allowlist (`ALLOWED_ORIGINS`). It is no
longer on the path the frontend uses and is not needed for these deployments;
it only keeps the API usable directly from another origin.

**Docker** — the corpus is baked into the image, so the container needs no
network access, and it runs as an unprivileged user (`app`, uid 10001) that writes only
its search index, under `/tmp`:

```bash
docker build -t ot-va-ot .
docker run -p 8000:8000 ot-va-ot
```

**The old name.** The Render service and the browser storage keys keep the app's first name,
`pasuk-leshem`. The service's name is its address (`pasuk-leshem.onrender.com`, which
`vercel.json` points at), and renaming the keys would lose the notes and progress visitors have
stored.

**Anywhere else** — it is one ASGI app with two dependencies:
`uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Fly.io, Railway and
Deta all take it as-is. Vercel is a poor fit for *this* half: its Python runtime
is serverless, so the 1.5 s corpus load would run on cold starts — which is
exactly why only the static frontend goes there.

**Usage and errors** — Vercel Web Analytics is on for the Vercel project:
`static/index.html` loads `/_vercel/insights/script.js`, which counts page views
with no cookies; the numbers are in the project's Analytics tab on Vercel. The
copy of the page served by Render has no such address, so nothing is counted there.
Uncaught errors in the browser are sent by `static/telemetry.js` to
`POST /api/client-error`, which writes each one to the server log as a
`client error (...)` line (`app/client_errors.py`): search Render's logs for
`client error`. The message is scrubbed first (`scrub`): e-mail addresses, page addresses,
IP addresses, long numbers, long tokens and quoted text that is not a plain name are replaced.

The same file reloads a page that broke as it opened, once. After a deploy a browser can hold the
page of one version and a script of the other, and then the app does not start (`shouldReload`).

## Android app

`mobile/` packages `static/` as an Android app with Capacitor. The page's files are in the app;
the API is still the Render service (`https://pasuk-leshem.onrender.com`), which allows the app's
origin `https://localhost` -- if `ALLOWED_ORIGINS` is set in Render, add it there too.
`mobile/src/native.js` replaces what a WebView lacks: Google sign-in for Drive sync, and the daily
reminder, scheduled with Android so it fires with the app closed (it may be a few minutes late).

The "Android" workflow runs only by hand, from the Actions tab, and builds a debug APK (download the
`ot-va-ot-debug-apk` artifact). Drive sync needs the signed APK
(`ot-va-ot-signed-apk`, made on `dev` once the `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_B64_2` and
`ANDROID_KEY_PASSWORD` secrets are set) and an Android OAuth client for `io.github.joka7.otvaot` with
the key's SHA-1. The `.ics` reminder file opens Android's share sheet. Downloading results does not work inside the
app yet.

Nothing is published: visitors add the site to the home screen and are not asked to download an APK. The releases
made before that are still on GitHub, and an app installed from them no longer finds a newer one. Android's cloud backup of the app is off.

The app saves the Tanakh for offline use on each start (`mobile/src/offline-text.js`), so name search, text search and
reading the verses work with no network. Commentaries, the English translation and the AI still need one.

A link to <https://ot-va-ot.vercel.app> opens the signed app when it is installed (Android App Links):
`static/.well-known/assetlinks.json` holds the signing key's fingerprint, so a new key means a new file.

The same run signs an app bundle for Google Play with the same key, kept as the run's `ot-va-ot-play-aab` artifact.

```bash
cd mobile && npm ci && npm test && npm run sync   # then ./gradlew assembleDebug in mobile/android
python mobile/scripts/build-icons.py             # after changing static/icons/icon-512.png
```

## Repository layout

The full annotated tree is [`docs/STRUCTURE.md`](docs/STRUCTURE.md) — generated
and drift-checked in CI, so it never goes stale. Architecture and per-module
detail live in [`docs/HLD.md`](docs/HLD.md) and [`docs/LLD.md`](docs/LLD.md).

<!-- BEGIN GENERATED TREE (depth=1 entries=all) -->
```text
ot-va-ot/
├── .github/
├── app/
├── data/
├── docs/
├── frontend/    # Frontend/
├── mobile/
├── scripts/
├── static/
├── tests/
├── .ai
├── .ai-sync-state.json
├── .gitignore
├── .gitmodules
├── AGENTS.md    # AGENTS.md
├── CLAUDE.md    # AGENTS.md
├── Dockerfile
├── GEMINI.md    # AGENTS.md
├── LICENSE
├── README.md    # אות ואות — Tanakh verses for a name
├── SECURITY.md  # Security Policy
├── ai-config.toml
├── pyproject.toml
├── pytest.ini
├── render.yaml
├── requirements-dev.txt
├── requirements.txt
├── shared-files.sha256
└── vercel.json
```
<!-- END GENERATED TREE -->

## Notes

- The frontend keeps the query in the URL hash (`#q=אברהם,שרה`), so a result is
  shareable and the back button moves between searches.
- Results are capped per group (`limit`, default 100) with the true total
  reported alongside; the UI shows the first 10 and reveals the rest on request.
- Text is public domain. The code is available under the MIT license.

**Searching the English.** Outside the Hebrew interface, text mode has a "Search language" switch (Hebrew | English) that sends `lang=en` to `/api/phrase`. `app/english_search.py` builds, on first use, one SQLite FTS5 file from `data/tanakh.en.zip` (about 2 MB, in the system's temporary directory, rebuilt when the archive changes) and each query reads it from disk, so it holds no memory (porter stemming, so "love" also finds "loves"; consecutive words are a phrase, or all of them anywhere in the verse with `ordered=false`; `scope` works as in Hebrew; commentaries are not searched in English). A verse comes back with its Hebrew, its Rashi, and `english` with `highlights` as offsets into that English, and carries `"lang": "en"`. The translation spells names as the Koren Bible does ("Avraham", not "Abraham").
