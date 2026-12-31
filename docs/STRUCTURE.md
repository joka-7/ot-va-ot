# Repository structure

Every file in this repo and what is inside it. The tree below is **generated** —
run `python .ai/skills/repo-tree/gen_tree.py --project . --output docs/STRUCTURE.md`
to refresh it, and never edit between the markers by hand.

<!-- BEGIN GENERATED TREE (depth=all entries=all) -->
```text
ot-va-ot/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug.yml
│   │   └── feature.yml
│   ├── workflows/
│   │   ├── android.yml
│   │   ├── ci.yml
│   │   ├── security.yml
│   │   └── shared-files.yml
│   ├── copilot-instructions.md       # AGENTS.md
│   └── dependabot.yml
├── app/
│   ├── access_log.py                 # Keeps what identifies a visitor out of the server's access log.
│   ├── ai.py                         # AI: the prompts for a free chat and for finding connections across search…
│   ├── body_limit.py                 # A cap on the size of a request's body, checked before anything parses it.
│   ├── client_errors.py              # Errors that visitors' browsers report, written to the server log.
│   ├── commentary.py                 # Commentaries shown beside a chapter, such as Onkelos and Ibn Ezra.
│   ├── corpus.py                     # Loading and indexing the Tanakh corpus.
│   ├── english_search.py             # Search in the English translation of the Tanakh, through an index kept in a…
│   ├── feedback.py                   # User feedback: validate a report and file it as an issue in the app's GitHub…
│   ├── hebrew.py                     # Hebrew text normalization primitives.
│   ├── main.py                       # FastAPI application.
│   ├── parasha.py                    # The weekly portion split into seven days, for reading it twice with Targum.
│   ├── phrase.py                     # Free-text search: a word or phrase anywhere in the Tanakh.
│   ├── rate_limit.py                 # Per-client request limits for the API: a token bucket per client address.
│   ├── reader.py                     # Reading one chapter of the Tanakh: its verses, and the chapters on either…
│   ├── search.py                     # Verse matching.
│   ├── source_search.py              # Word and phrase search inside Rashi and the commentaries.
│   └── tanakh_translation.py         # The English translation of the Tanakh, read a book at a time.
├── data/
│   ├── aggadat-bereshit.zip
│   ├── daat-zekenim.en.zip
│   ├── daat-zekenim.zip
│   ├── haamek-davar.zip
│   ├── hirsch.zip
│   ├── ibn-ezra.en.zip
│   ├── ibn-ezra.zip
│   ├── kli-yakar.zip
│   ├── lekach-tov.zip
│   ├── malbim.en.zip
│   ├── malbim.zip
│   ├── mekhilta.zip
│   ├── metzudat-david.zip
│   ├── midrash-aggadah.zip
│   ├── midrash-rabbah.zip
│   ├── midrash-tannaim.zip
│   ├── nach_yomi.json
│   ├── onkelos.en.zip
│   ├── onkelos.zip
│   ├── or-hachaim.en.zip
│   ├── or-hachaim.zip
│   ├── parashot.json
│   ├── ralbag.zip
│   ├── rashbam.en.zip
│   ├── rashbam.zip
│   ├── rashi.en.zip
│   ├── sekhel-tov.zip
│   ├── sforno.en.zip
│   ├── sforno.zip
│   ├── sifrei-bamidbar.zip
│   ├── sifrei-devarim.zip
│   ├── siftei-chakhamim.en.zip
│   ├── siftei-chakhamim.zip
│   ├── tanakh.en.zip
│   ├── tanakh.json.gz
│   ├── tanchuma-buber.zip
│   ├── tanchuma.zip
│   ├── targum-jonathan.en.zip
│   ├── targum-jonathan.zip
│   ├── torah-temimah.zip
│   └── yalkut-shimoni.zip
├── docs/
│   ├── HLD.md                        # High-level design — אות ואות
│   ├── LLD.md                        # Low-level design — אות ואות
│   └── STRUCTURE.md                  # Repository structure
├── frontend/                         # Frontend/
│   ├── src/
│   │   ├── FreeChat.tsx
│   │   ├── browserAi.ts
│   │   ├── failureCause.ts
│   │   ├── main.tsx
│   │   ├── modelDiscovery.ts
│   │   ├── modelName.ts
│   │   └── names.ts
│   ├── .gitignore
│   ├── .prettierrc
│   ├── README.md                     # Frontend/
│   ├── eslint.config.js
│   ├── package-lock.json
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── mobile/
│   ├── android/
│   │   ├── app/
│   │   │   ├── src/
│   │   │   │   └── main/
│   │   │   │       ├── java/
│   │   │   │       │   └── io/
│   │   │   │       │       └── github/
│   │   │   │       │           └── joka7/
│   │   │   │       │               └── otvaot/
│   │   │   │       │                   └── MainActivity.java
│   │   │   │       ├── res/
│   │   │   │       │   ├── drawable/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-land-hdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-land-mdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-land-xhdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-land-xxhdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-land-xxxhdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-port-hdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-port-mdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-port-xhdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-port-xxhdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── drawable-port-xxxhdpi/
│   │   │   │       │   │   └── splash.png
│   │   │   │       │   ├── layout/
│   │   │   │       │   │   └── activity_main.xml
│   │   │   │       │   ├── mipmap-anydpi-v26/
│   │   │   │       │   │   ├── ic_launcher.xml
│   │   │   │       │   │   └── ic_launcher_round.xml
│   │   │   │       │   ├── mipmap-hdpi/
│   │   │   │       │   │   ├── ic_launcher.png
│   │   │   │       │   │   ├── ic_launcher_foreground.png
│   │   │   │       │   │   └── ic_launcher_round.png
│   │   │   │       │   ├── mipmap-mdpi/
│   │   │   │       │   │   ├── ic_launcher.png
│   │   │   │       │   │   ├── ic_launcher_foreground.png
│   │   │   │       │   │   └── ic_launcher_round.png
│   │   │   │       │   ├── mipmap-xhdpi/
│   │   │   │       │   │   ├── ic_launcher.png
│   │   │   │       │   │   ├── ic_launcher_foreground.png
│   │   │   │       │   │   └── ic_launcher_round.png
│   │   │   │       │   ├── mipmap-xxhdpi/
│   │   │   │       │   │   ├── ic_launcher.png
│   │   │   │       │   │   ├── ic_launcher_foreground.png
│   │   │   │       │   │   └── ic_launcher_round.png
│   │   │   │       │   ├── mipmap-xxxhdpi/
│   │   │   │       │   │   ├── ic_launcher.png
│   │   │   │       │   │   ├── ic_launcher_foreground.png
│   │   │   │       │   │   └── ic_launcher_round.png
│   │   │   │       │   ├── values/
│   │   │   │       │   │   ├── ic_launcher_background.xml
│   │   │   │       │   │   ├── strings.xml
│   │   │   │       │   │   └── styles.xml
│   │   │   │       │   └── xml/
│   │   │   │       │       └── file_paths.xml
│   │   │   │       └── AndroidManifest.xml
│   │   │   ├── .gitignore
│   │   │   ├── build.gradle
│   │   │   ├── capacitor.build.gradle
│   │   │   └── proguard-rules.pro
│   │   ├── gradle/
│   │   │   └── wrapper/
│   │   │       ├── gradle-wrapper.jar
│   │   │       └── gradle-wrapper.properties
│   │   ├── .gitignore
│   │   ├── build.gradle
│   │   ├── capacitor.settings.gradle
│   │   ├── gradle.properties
│   │   ├── gradlew
│   │   ├── gradlew.bat
│   │   ├── settings.gradle
│   │   └── variables.gradle
│   ├── scripts/
│   │   ├── build-icons.py            # Writes the Android launcher icons and splash screens from…
│   │   └── build-web.mjs
│   ├── src/
│   │   ├── app-link.js
│   │   ├── google-shim.js
│   │   ├── native.js
│   │   ├── offline-text.js
│   │   ├── reminders.js
│   │   ├── share-file.js
│   │   ├── update-section.js
│   │   └── update.js
│   ├── tests/
│   │   ├── app-link.test.js
│   │   ├── google-shim.test.js
│   │   ├── offline-text.test.js
│   │   ├── reminders.test.js
│   │   ├── share-file.test.js
│   │   └── update.test.js
│   ├── .gitignore
│   ├── capacitor.config.json
│   ├── package-lock.json
│   └── package.json
├── scripts/
│   ├── build_chapters.py             # Write `static/chapters/<Book>.json` and `static/books.json`: what the API…
│   ├── build_commentaries.py         # Build the commentaries the reader shows beside a chapter but never searches.
│   ├── build_daily.py                # Write `static/daily.json`: what each daily Tanakh cycle reads on each date.
│   ├── build_dataset.py              # Build the local Tanakh dataset used by the app.
│   ├── build_midrashim.py            # Build the midrashim the reader shows under a verse of the Torah but never…
│   ├── build_offline.py              # Write `static/offline/tanakh.json`: the whole Tanakh, for reading and…
│   ├── build_offline_sizes.py        # Write `static/offline/sizes.json`: how much each thing the settings offer to…
│   ├── build_parashot.py             # Build `data/parashot.json`: where each of the 54 weekly portions starts and…
│   ├── build_tanakh_english.py       # Build the English translation of the Tanakh, `data/tanakh.en.zip`.
│   ├── build_weeks.py                # Write `static/weeks.json`: the weekly portion's plan for every week the page…
│   └── check_shared_files.py         # Check the files these sibling apps copy from one another for drift.
├── static/
│   ├── .well-known/
│   │   └── assetlinks.json
│   ├── chapters/
│   │   ├── Deuteronomy.json
│   │   ├── Exodus.json
│   │   ├── Genesis.json
│   │   ├── Leviticus.json
│   │   └── Numbers.json
│   ├── fonts/
│   │   ├── 145bb454ae2ecea6.woff2
│   │   ├── 47fd31b9f82c47e7.woff2
│   │   ├── 49521b7424b7bf05.woff2
│   │   ├── 5de3cdf83e9e77e4.woff2
│   │   ├── OFL-frankruhllibre.txt
│   │   ├── OFL-heebo.txt
│   │   ├── c865f41c1449a848.woff2
│   │   ├── dfc65b566deaa578.woff2
│   │   ├── e48ed53ba920bb79.woff2
│   │   ├── ee611cb35f14bb2f.woff2
│   │   └── fonts.css
│   ├── icons/
│   │   ├── app-icon.png
│   │   ├── apple-touch-icon.png
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   ├── web-192.png
│   │   ├── web-512.png
│   │   ├── web-maskable-192.png
│   │   └── web-maskable-512.png
│   ├── offline/
│   │   ├── sizes.json
│   │   └── tanakh.json
│   ├── vendor/
│   │   └── model-picker/
│   │       ├── browser-ai.js
│   │       ├── chunk-config.js
│   │       ├── main.css
│   │       └── main.js
│   ├── 404.html
│   ├── app.js
│   ├── bookmarks.js
│   ├── books.json
│   ├── config.js
│   ├── daily.json
│   ├── drive-sync.js
│   ├── fresh-copy.js
│   ├── guide-lessons.js
│   ├── guide.js
│   ├── i18n.js
│   ├── index.html
│   ├── install-offer.js
│   ├── manifest.json
│   ├── offline-store.js
│   ├── offline.js
│   ├── privacy.html
│   ├── reader-menu.js
│   ├── reader-steps.js
│   ├── robots.txt
│   ├── saved-first.js
│   ├── section-titles.en.json
│   ├── section-titles.fr.json
│   ├── section-titles.he.json
│   ├── sitemap.xml
│   ├── styles.css
│   ├── sw.js
│   ├── telemetry.js
│   ├── theme.js
│   └── weeks.json
├── tests/
│   ├── static/
│   │   ├── bookmarks.test.js
│   │   ├── failure-cause.test.js
│   │   ├── fresh-copy.test.js
│   │   ├── guide-lessons.test.js
│   │   ├── guide.test.js
│   │   ├── install-offer.test.js
│   │   ├── model-name.test.js
│   │   ├── reader-menu.test.js
│   │   ├── reader-steps.test.js
│   │   ├── saved-first.test.js
│   │   ├── sw.test.js
│   │   └── telemetry.test.js
│   ├── conftest.py                   # Test configuration, set before app.main is imported (it reads the environment…
│   ├── offline_harness.js
│   ├── test_access_log.py            # Tests for app/access_log.py: visitors' details stay out of the access log.
│   ├── test_ai.py                    # Tests for app/ai.py and POST /api/chat/prompt: the server only builds the…
│   ├── test_body_limit.py            # Tests for app/body_limit.py: the cap on a request's body.
│   ├── test_build_chapters.py        # Tests for scripts/build_chapters.py: the Torah chapters shipped with the page.
│   ├── test_build_commentaries.py    # Tests for scripts/build_commentaries.py, on synthetic data (no network).
│   ├── test_build_daily.py           # Tests for scripts/build_daily.py: the daily Tanakh cycles shipped with the…
│   ├── test_build_dataset.py         # Tests for the Rashi-alignment logic in scripts/build_dataset.py.
│   ├── test_build_midrashim.py       # Tests for scripts/build_midrashim.py, on synthetic data (no network).
│   ├── test_build_tanakh_english.py  # Tests for scripts/build_tanakh_english.py: cleaning and lining up the…
│   ├── test_build_weeks.py           # Tests for scripts/build_weeks.py: the weeks of the parasha plan shipped with…
│   ├── test_check_shared_files.py    # Tests for scripts/check_shared_files.py: drift between the files the sibling…
│   ├── test_client_errors.py         # Tests for app/client_errors.py: the log line written for a browser's error…
│   ├── test_commentary.py            # Tests for app/commentary.py and /api/commentary, on the real archives.
│   ├── test_cors.py                  # Which origins other than the API's own may call it from a browser.
│   ├── test_english_search.py        # Tests for app/english_search.py and /api/phrase?lang=en, on a small archive…
│   ├── test_feedback.py              # Tests for app/feedback.py and POST /api/feedback.
│   ├── test_hebrew.py                # Tests for the Hebrew normalization primitives.
│   ├── test_manifest.py              # Tests for static/manifest.json: what the installed app is allowed to do.
│   ├── test_offline_engine.py        # Static/offline.js answers four API calls on the device
│   ├── test_parasha.py               # Tests for app/parasha.py and /api/parasha: the weekly portion cut into seven…
│   ├── test_phrase.py                # Tests for free-text word and phrase search.
│   ├── test_privacy_page.py          # Tests for static/privacy.html: it names every kind of data the app keeps in…
│   ├── test_rate_limit.py            # Tests for app/rate_limit.py: per-client token buckets for the API.
│   ├── test_reader.py                # Tests for app/reader.py: reading one chapter of the Tanakh, on the real data.
│   ├── test_search.py                # Tests for the corpus, the matching logic, and the HTTP API.
│   ├── test_section_titles.py        # Tests for static/section-titles.*.json: the titles above the sections of a…
│   ├── test_source_search.py         # Tests for app/source_search.py and /api/phrase?sources=, on the real data.
│   ├── test_static_page.py           # Tests for the page's stylesheet and strings: a readable header, a message for…
│   └── test_tanakh_translation.py    # Tests for app/tanakh_translation.py and GET /api/chapter/translation.
├── .ai
├── .ai-sync-state.json
├── .gitignore
├── .gitmodules
├── AGENTS.md                         # AGENTS.md
├── CLAUDE.md                         # AGENTS.md
├── Dockerfile
├── GEMINI.md                         # AGENTS.md
├── LICENSE
├── README.md                         # אות ואות — Tanakh verses for a name
├── SECURITY.md                       # Security Policy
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
