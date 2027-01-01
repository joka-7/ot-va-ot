/*
 * אות ואות — frontend.
 *
 * Plain ES2020, no build step and no framework. The server does the matching
 * and returns highlight offsets, so this file is only concerned with asking,
 * rendering, and the small interactions around a result (copy, show more,
 * language switching).
 *
 * The UI supports Hebrew, English and French (see i18n.js, loaded before this
 * file). The Tanakh verse text and its citation are never translated -- they
 * stay in Hebrew in every locale, same as the tradition this app is for.
 */

(function () {
  "use strict";

  // Mobile browsers skip :active/tap-highlight rendering on pages with no
  // touch listeners (treated as passively scrollable) -- this one-time
  // no-op listener makes tap feedback on the footer icon links actually
  // render.
  document.addEventListener("touchstart", function () {}, { passive: true });

  var t = I18N.t;
  var plural = I18N.plural;

  var LOCALE_STORAGE_KEY = "pasuk-leshem:locale";

  var form = document.getElementById("search-form");
  var input = document.getElementById("names");
  var submit = document.getElementById("submit");
  var clearBtn = document.getElementById("clear");
  var results = document.getElementById("results");
  var searchHeadEl = document.getElementById("search-head");
  var toastEl = document.getElementById("toast");
  var wakingEl = document.getElementById("waking");
  var langSwitch = document.getElementById("lang-switch");
  var installHint = document.getElementById("install-hint");
  var settingsBtn = document.getElementById("settings-btn");

  // A menu of the other apps in the header, one tap from anywhere. It copies the list in the
  // settings dialog each time it opens, so the apps and their translated names live in one place.
  (function wireAppSwitcher() {
    var button = document.getElementById("apps-btn");
    var menu = document.getElementById("apps-menu");
    // Each app's own logo, from its own address; an app whose logo is not there is listed without one.
    var ICON_PATHS = { "kavanu-yahad.vercel.app": "/icon-192.png" };
    function addIcon(entry) {
      var link = entry.querySelector("a");
      if (!link) return;
      var origin;
      try { origin = new URL(link.href).origin; } catch (err) { return; }
      var image = document.createElement("img");
      image.className = "apps-menu-icon";
      image.alt = "";
      image.width = 40;
      image.height = 40;
      image.loading = "lazy";
      image.src = origin + (ICON_PATHS[new URL(origin).hostname] || "/icons/app-icon.png");
      image.addEventListener("error", function () { image.remove(); });
      var text = document.createElement("span");
      text.className = "apps-menu-text";
      while (link.firstChild) text.appendChild(link.firstChild);
      link.appendChild(image);
      link.appendChild(text);
    }
    function close() {
      menu.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }
    button.addEventListener("click", function () {
      if (!menu.hidden) { close(); return; }
      var list = menu.querySelector("ul");
      list.textContent = "";
      document.querySelectorAll("#settings-apps li").forEach(function (item) {
        if (menu.contains(item) || item.querySelector('a[href*="kach-mispar"]')) return; // not a study app
        var entry = item.cloneNode(true);
        addIcon(entry);
        list.appendChild(entry);
      });
      menu.hidden = false;
      button.setAttribute("aria-expanded", "true");
    });
    document.addEventListener("click", function (event) {
      if (!menu.hidden && !menu.contains(event.target) && !button.contains(event.target)) close();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.hidden) { close(); button.focus(); }
    });
  })();
  var settingsDialog = document.getElementById("ai-settings-dialog");
  var modeSwitch = document.getElementById("mode-switch");
  var anyOrderLabel = document.getElementById("any-order-label");
  var searchLangField = document.getElementById("search-lang-field");
  var searchLangSwitch = document.getElementById("search-lang-switch");
  var niqqudBox = document.getElementById("niqqud");
  var anyOrderBox = document.getElementById("any-order");
  var scopeField = document.getElementById("scope-field");
  var scopeSelect = document.getElementById("scope");
  var lookInField = document.getElementById("look-in-field");
  var lookInSelect = document.getElementById("look-in");
  var sourcesBox = document.getElementById("sources");
  var contextControls = document.getElementById("context-controls");
  var sourcesSummary = document.getElementById("sources-summary");
  var sourcesList = document.getElementById("sources-list");
  var examplesName = document.getElementById("examples");
  var examplesText = document.getElementById("examples-text");
  var niqqudToggle = document.getElementById("niqqud-toggle");
  var niqqudPad = document.getElementById("niqqud-pad");

  // Verses held back behind a "show more" button, keyed by group id.
  var pending = Object.create(null);
  var groupSeq = 0;

  // Lets a new search cancel the request still in flight behind it.
  var inFlight = null;

  // The hash of the search whose results are on screen, so the Search tab can put
  // it back after a visit to the reader.
  var searchHash = "";

  // The current UI language, and enough state to redraw without a network
  // round-trip when it changes: the last successful search response.
  var locale = loadLocale();
  var lastSearchData = null;
  var searchShowingSaved = false; // the results on screen are a copy kept on the device
  var lastSearchQuery = ""; // the query that produced lastSearchData, which the box may no longer show
  var lastSearchMode = "name"; // and the mode and word order it was made in
  var lastSearchAnyOrder = false;
  var lastSearchLang = "he";

  // What the search box means right now: "name" (letters of a name, the app's
  // original purpose) or "text" (a word or phrase anywhere in the Tanakh).
  // "anyOrder" only applies to text: all the words, in any order, rather than
  // next to each other.
  var mode = "name";
  var activeView = "search";
  var anyOrder = false;

  // Where a text search looks, kept on the device and not part of a search's link:
  // "scope" is "" for the whole Tanakh, or a section or one book by its Hebrew name;
  // "lookIn" is "verses", or "both" to also search Rashi and the commentaries; and
  // "chosenSources" is which of those the visitor kept ticked (null: all the server offers).
  // "searchSources" is GET /api/books's searchSources, empty when the server offers none.
  var SEARCH_SCOPE_KEY = "pasuk-leshem:search-scope";
  var SEARCH_SOURCES_KEY = "pasuk-leshem:search-sources";
  var SECTION_KEYS = { "תורה": "scope.torah", "נביאים": "scope.neviim", "כתובים": "scope.ketuvim" };
  var searchSources = [];
  var searchScope = "";
  var lookIn = "verses";
  var chosenSources = null;
  var contextBefore = 12;
  var contextAfter = 12;
  loadSearchChoices();

  function loadSearchChoices() {
    try {
      var saved = JSON.parse(localStorage.getItem(SEARCH_SCOPE_KEY) || "{}");
      if (typeof saved.scope === "string") searchScope = saved.scope;
      if (saved.lookIn === "both") lookIn = "both";
      if (Number.isInteger(saved.before)) contextBefore = Math.max(0, Math.min(50, saved.before));
      if (Number.isInteger(saved.after)) contextAfter = Math.max(0, Math.min(50, saved.after));
      var ids = JSON.parse(localStorage.getItem(SEARCH_SOURCES_KEY) || "null");
      if (Array.isArray(ids)) chosenSources = ids.filter(function (id) { return typeof id === "string"; });
    } catch (err) {
      /* storage disabled or a mangled value: the defaults stand */
    }
  }

  function saveSearchChoices() {
    try {
      localStorage.setItem(SEARCH_SCOPE_KEY, JSON.stringify({ scope: searchScope, lookIn: lookIn, before: contextBefore, after: contextAfter }));
      localStorage.setItem(SEARCH_SOURCES_KEY, JSON.stringify(chosenSources));
    } catch (err) {
      /* not persisted this session; the choices still work */
    }
  }

  // The sources a search asks for: none unless "verses and commentaries" is chosen, then the
  // ticked ones the server still offers, in the server's order.
  function sourcesToSearch() {
    if (lookIn !== "both") return [];
    return searchSources.filter(function (source) {
      return chosenSources === null || chosenSources.indexOf(source.id) !== -1;
    });
  }

  function loadLocale() {
    try {
      var stored = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && I18N.isSupported(stored)) return stored;
    } catch (err) {
      /* private browsing / storage disabled -- fall through to the default */
    }
    return I18N.DEFAULT_LOCALE;
  }

  function saveLocale(value) {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, value);
    } catch (err) {
      /* not persisted this session; the switcher still works */
    }
  }

  var DIR = { he: "rtl", en: "ltr", fr: "ltr" };

  // --- Small helpers ---------------------------------------------------------

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // The credit lines under a page sit behind one "credits" button instead of showing as open text.
  function creditsFold(className) {
    var fold = el("details", className);
    fold.appendChild(el("summary", null, t(locale, "footer.creditsTitle")));
    return fold;
  }

  function pageCredits(page) {
    var fold = page.querySelector(".credit-fold");
    if (!fold) {
      fold = creditsFold("credit-fold");
      page.appendChild(fold);
    }
    return fold;
  }

  /*
   * A run of Hebrew text (a book name, the verse itself) embedded inside a
   * page that may currently be laid out left-to-right. Isolating it keeps the
   * bidi algorithm from reordering it around neighbouring digits or
   * punctuation -- without this, "Chapter 5" next to a Hebrew book name can
   * render with the number on the wrong side.
   */
  function hebrewSpan(tag, className, text) {
    var node = el(tag, className, text);
    node.setAttribute("dir", "rtl");
    return node;
  }

  // Free hosts sleep the server when idle and take up to a minute to wake on
  // the next request. Rather than let that look like the app has frozen, show
  // a notice -- but only once a request has been pending a couple of seconds,
  // so it never appears on an ordinary warm response.
  //
  // Reference-counted rather than a single flag/timer: on page load with a
  // #q= hash, the health check and the search fire at the same time, and one
  // finishing quickly must not hide the banner out from under the other one
  // that is still genuinely waiting on a cold host.
  var WAKE_DELAY_MS = 2500;
  var wakeTimer = null;
  var wakingRefs = 0;

  function armWaking() {
    wakingRefs++;
    if (wakingRefs === 1) {
      wakeTimer = setTimeout(function () {
        wakingEl.hidden = false;
      }, WAKE_DELAY_MS);
    }
    var disarmed = false;
    return function disarmWaking() {
      if (disarmed) return; // guard against a stray double-call
      disarmed = true;
      wakingRefs = Math.max(0, wakingRefs - 1);
      if (wakingRefs === 0) {
        clearTimeout(wakeTimer);
        wakingEl.hidden = true;
      }
    };
  }

  function toast(message, duration) {
    toastEl.textContent = message;
    // Raised again each time, and after this tap is over, so that it stands above a window that opened meanwhile.
    if (toastEl.showPopover) setTimeout(function () {
      if (toastEl.matches(":popover-open")) toastEl.hidePopover();
      toastEl.showPopover();
    }, 0);
    toastEl.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, duration || 1900);
  }

  // --- Talking to the API ------------------------------------------------------

  /*
   * fetch, but patient about a sleeping backend.
   *
   * On the free plan the API sleeps after 15 idle minutes and takes up to a
   * minute to come back. The page is served from a CDN and so paints long
   * before that, and the request that arrives meanwhile does not simply wait:
   * whatever sits in front of the API answers first, with a gateway error or a
   * dropped connection, well before the app itself is up. Retrying is what
   * turns that into the wait it looks like it should be -- the caller's promise
   * stays pending, so the "waking the server" notice stays up and the request
   * completes on its own once the API answers.
   *
   * Only transport failures and gateway statuses are retried. A 4xx is the API
   * itself talking (a bad query) and is returned as-is.
   */
  var WAKE_RETRY_BUDGET_MS = 90000;
  var WAKE_RETRY_STEPS_MS = [1000, 2000, 3000, 5000, 5000, 8000];
  var GATEWAY_STATUSES = [502, 503, 504];

  // --- Feedback ---------------------------------------------------------------
  // The form files an issue through the server (POST /api/feedback), so a visitor needs no GitHub
  // account. Without script the footer link still goes to GitHub's own new-issue page.
  var feedbackDialog = document.getElementById("feedback-dialog");
  var feedbackForm = document.getElementById("feedback-form");
  var feedbackStatus = document.getElementById("feedback-status");
  var feedbackSend = document.getElementById("feedback-send");
  var FEEDBACK_ERRORS = { 429: "feedback.rateLimited", 501: "feedback.unavailable" };

  // Opened from the settings footer link and from the button at the bottom of the page.
  ["feedback-link", "footer-feedback"].forEach(function (id) {
    document.getElementById(id).addEventListener("click", function (event) {
      event.preventDefault();
      feedbackStatus.textContent = "";
      if (typeof feedbackDialog.showModal === "function") feedbackDialog.showModal();
      else feedbackDialog.setAttribute("open", "");
    });
  });
  document.getElementById("feedback-close").addEventListener("click", function () {
    if (typeof feedbackDialog.close === "function") feedbackDialog.close();
    else feedbackDialog.removeAttribute("open");
  });

  feedbackForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var message = document.getElementById("feedback-message").value.trim();
    if (message.length < 5) {
      feedbackStatus.textContent = t(locale, "feedback.tooShort");
      return;
    }
    var contact = document.getElementById("feedback-contact").value.trim();
    if (contact && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)) {
      feedbackStatus.textContent = t(locale, "feedback.badContact");
      return;
    }
    feedbackSend.disabled = true;
    feedbackStatus.textContent = t(locale, "feedback.sending");
    apiFetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: document.getElementById("feedback-kind").value,
        message: message,
        contact: contact,
        website: document.getElementById("feedback-website").value,
      }),
    })
      .then(function (response) {
        if (!response.ok) {
          feedbackStatus.textContent = t(locale, FEEDBACK_ERRORS[response.status] || "feedback.failed");
          return;
        }
        feedbackForm.reset();
        feedbackStatus.textContent = t(locale, "feedback.thanks");
      })
      .catch(function () { feedbackStatus.textContent = t(locale, "feedback.failed"); })
      .then(function () { feedbackSend.disabled = false; });
  });

  // --- The Tanakh on the device ------------------------------------------------
  // The visitor can save offline/tanakh.json (scripts/build_offline.py) on the device from the
  // settings; nothing is saved without that tap. Once saved, a search, a chapter or the book list
  // that the server can't answer (no network, or no server after the wake budget) is answered here
  // by offline.js, in the server's own shapes. A Torah chapter comes from its shipped file first,
  // which has Rashi; elsewhere the device has only the verses. Commentaries, the English
  // translation and the AI stay on the server.
  var OFFLINE_PATHS = /^\/api\/(search|phrase|chapter|books)(\?|$)/;
  var OFFLINE_CACHE = "ot-va-ot-offline-v1"; // kept apart from the shell's cache, so a deploy keeps it
  var OFFLINE_FILE = "/offline/tanakh.json";
  var offlineCorpus = null;

  // The shared saver (static/offline-store.js): books are saved through it, and the text file is
  // kept in the same cache.
  var offlineStore = window.OfflineStore
    ? window.OfflineStore.create(OFFLINE_CACHE, function (path) { return networkFetch(path, {}); })
    : null;

  function offlineCacheOpen() {
    if (!offlineStore || !offlineStore.supported) return Promise.reject(new Error("no Cache Storage"));
    return offlineStore.open();
  }

  // The saved copy, or a rejection when the visitor has not saved it.
  function loadOfflineCorpus() {
    if (!offlineCorpus) {
      offlineCorpus = offlineCacheOpen().then(function (cache) { return cache.match(OFFLINE_FILE); }).then(function (response) {
        if (!response || !window.OfflineTanakh) throw new Error("the Tanakh is not saved on this device");
        return response.json();
      }).then(function (data) { return new window.OfflineTanakh.Corpus(data); });
      offlineCorpus.catch(function () { offlineCorpus = null; }); // tried again next time
    }
    return offlineCorpus;
  }

  function offlineSaved() {
    return offlineCacheOpen().then(function (cache) { return cache.match(OFFLINE_FILE); })
      .then(function (response) { return Boolean(response); }, function () { return false; });
  }

  function saveOfflineTanakh() {
    return fetch(OFFLINE_FILE, { cache: "no-store" }).then(function (response) {
      if (!response.ok) throw new Error("offline file " + response.status);
      return offlineCacheOpen().then(function (cache) { return cache.put(OFFLINE_FILE, response); });
    }).then(function () {
      offlineCorpus = null;
      // Ask once that the browser keep it when space runs short; it may refuse.
      if (navigator.storage && navigator.storage.persist) return navigator.storage.persist().catch(function () {});
    });
  }

  // --- Saving for use with no network ------------------------------------------
  // Nothing is saved without the visitor's tap. The settings list each kind of content, for the
  // whole Tanakh, with its size: the text (all of search, and reading), Rashi, each targum, the
  // English, and every other commentary on a row of its own. The ones ticked are saved by one
  // button. The reader's "save on this device" opens the same rows for the book it shows. Each
  // choice is kept as the API's own answers, one a chapter; the first visit offers once to save the text.
  var OFFLINE_OFFER_KEY = "pasuk-leshem:offline-offer";
  var OFFLINE_MAIN_PARTS = ["text", "rashi", "onkelos", "targum-jonathan", "english"];
  var OFFLINE_SIZES_FILE = "/offline/sizes.json";
  var offlineSection = document.getElementById("offline-section");
  var offlineUsed = document.getElementById("offline-used");
  var offlineDeleteAll = document.getElementById("offline-delete-all");
  var offlineDeleteStatus = document.getElementById("offline-delete-status");
  var offlineOffer = document.getElementById("offline-offer");
  var offlineProgress = document.getElementById("offline-progress");
  var offlineDialog = document.getElementById("offline-dialog");
  var offlineDialogProgress = document.getElementById("offline-dialog-progress");
  var readerOfflineBtn = document.getElementById("reader-offline");
  var offlineBookList = null; // GET /api/books, once loaded
  var offlineSizes = null; // static/offline/sizes.json (scripts/build_offline_sizes.py), once loaded
  var offlineDialogBook = null; // the reader's book while its window is open

  function loadOfflineBookList() {
    if (offlineBookList) return Promise.resolve(offlineBookList);
    return networkFetch("/api/books", {}).then(function (response) {
      if (!response.ok) throw new Error("books " + response.status);
      return response.json();
    }).then(function (books) { offlineBookList = books; return books; });
  }

  function loadOfflineSizes() {
    if (offlineSizes) return Promise.resolve(offlineSizes);
    return fetch(OFFLINE_SIZES_FILE).then(function (response) {
      if (!response.ok) throw new Error("sizes " + response.status);
      return response.json();
    }).then(function (sizes) { offlineSizes = sizes; return sizes; });
  }

  function offlineBookName(book) {
    return locale === "he" ? book.he : book[locale] || book.en;
  }

  function aboutSize(bytes) {
    return bytes ? t(locale, "offline.about", { size: OfflineStore.formatMb(bytes) }) : "";
  }

  // A part's name in the page's language: the text, Rashi and the English by their own label, a
  // commentary by the name sizes.json gives it (so it shows before the server answers).
  function offlinePartName(part) {
    if (part === "text" || part === "rashi" || part === "english") return t(locale, "offline.part." + part);
    var sized = offlineSizes && offlineSizes.parts[part];
    return sized && sized.name ? sized.name[locale] || sized.name.he : part;
  }

  // What a part takes: for the whole Tanakh, or for one book.
  function offlinePartSize(part, bookHe) {
    if (!offlineSizes) return 0;
    if (part === "text") return bookHe ? 0 : offlineSizes.text;
    var sized = offlineSizes.parts[part];
    if (!sized) return 0;
    return bookHe ? sized.books[bookHe] || 0 : sized.bytes;
  }

  // A saved part is a unit: "part:<part>" for the whole Tanakh, "<part>|<book>" for one book.
  function offlineUnit(part, bookHe) { return bookHe ? part + "|" + bookHe : "part:" + part; }

  function offlinePartFromId(id) {
    var cut = id.indexOf("|");
    return cut === -1 ? { part: id.replace(/^part:/, ""), book: null } : { part: id.slice(0, cut), book: id.slice(cut + 1) };
  }

  // The API answers a part needs for one book, one a chapter.
  function offlinePartPaths(part, book) {
    var paths = [];
    for (var chapter = 1; chapter <= book.chapters; chapter++) {
      var base = { book: book.he, chapter: String(chapter) };
      if (part === "rashi") paths.push("/api/chapter?" + new URLSearchParams(base));
      else if (part === "english") paths.push("/api/chapter/translation?" + new URLSearchParams(base));
      else paths.push("/api/commentary?" + new URLSearchParams(Object.assign(base, { commentary: part })));
    }
    return paths;
  }

  // Save one choice: the text file, or a part's answers for one book or every book it covers.
  function saveOfflinePart(id, onProgress) {
    var choice = offlinePartFromId(id);
    if (choice.part === "text") return saveOfflineTanakh();
    return Promise.all([loadOfflineBookList(), loadOfflineSizes().catch(function () { return null; })]).then(function (loaded) {
      var covered = loaded[1] && loaded[1].parts[choice.part] ? loaded[1].parts[choice.part].books : null;
      var paths = ["/api/books"];
      loaded[0].books.forEach(function (book) {
        if (choice.book ? book.he !== choice.book : covered && !covered[book.he]) return;
        paths = paths.concat(offlinePartPaths(choice.part, book));
      });
      return offlineStore.save(offlineUnit(choice.part, choice.book), paths, { onProgress: onProgress });
    });
  }

  function deleteOfflinePart(id) {
    var choice = offlinePartFromId(id);
    var done = choice.part === "text"
      ? offlineCacheOpen().then(function (cache) { offlineCorpus = null; return cache.delete(OFFLINE_FILE); })
      : offlineStore.remove(id.indexOf("|") === -1 ? offlineUnit(choice.part) : id);
    return done.then(refreshOfflineSettings);
  }

  // The browser goes on counting what was removed until the page is opened again, so from a removal on
  // the size is not shown.
  var offlineUsedStale = false;

  function renderOfflineUsed() {
    if (offlineUsedStale) return;
    offlineStore.used().then(function (bytes) {
      if (bytes === null) return;
      offlineUsed.hidden = false;
      offlineUsed.textContent = t(locale, "offline.used", { size: OfflineStore.formatMb(bytes) });
    });
  }

  var offlineSaving = 0; // downloads the visitor asked for that have not ended yet

  // Save what was ticked, one after another, with the progress shown under the button.
  function runOfflineSave(items, progress) {
    offlineSaving++;
    offlineDeleteStatus.hidden = true;
    offlineSettingsChooser.busy(true);
    offlineDialogChooser.busy(true);
    progress.hidden = false;
    var queue = items.map(function (item) {
      return { id: item.id, label: item.label, save: function (onProgress) { return saveOfflinePart(item.id, onProgress); } };
    });
    return OfflineStore.saveEach(queue, function (i, count, item, done, total) {
      progress.textContent = t(locale, "offline.savingEach", { name: item.label, n: i + 1, count: count })
        + (total ? " " + Math.round((done / total) * 100) + "%" : "");
    }).then(function (result) {
      offlineSaving--;
      offlineSettingsChooser.busy(false);
      offlineDialogChooser.busy(false);
      progress.textContent = result.failed
        ? t(locale, "offline.savedSome", { saved: result.saved, count: queue.length })
        : t(locale, "offline.savedEach", { count: result.saved });
      return refreshOfflineSettings();
    });
  }

  // A download tapped on a connection the browser names and that is not Wi-Fi asks first. Where
  // the browser doesn't tell (most but Chrome on Android), it goes ahead. Rejects on "cancel".
  function confirmWithoutWifi(items) {
    var type = OfflineStore.connectionType();
    if (!type || type === "unknown" || type === "none" || OfflineStore.onWifi()) return Promise.resolve();
    var dialog = document.getElementById("offline-wifi-confirm");
    var bytes = items.reduce(function (sum, item) { return sum + (item.bytes || 0); }, 0);
    document.getElementById("offline-wifi-confirm-text").textContent = t(locale, "offline.noWifiConfirm", { size: OfflineStore.formatMb(bytes) });
    return new Promise(function (resolve, reject) {
      function answer(yes) {
        dialog.querySelector("#offline-wifi-confirm-yes").onclick = null;
        dialog.querySelector("#offline-wifi-confirm-no").onclick = null;
        if (dialog.close) dialog.close(); else dialog.removeAttribute("open");
        if (yes) resolve(); else reject(new Error("cancelled"));
      }
      dialog.querySelector("#offline-wifi-confirm-yes").onclick = function () { answer(true); };
      dialog.querySelector("#offline-wifi-confirm-no").onclick = function () { answer(false); };
      dialog.oncancel = function (event) { event.preventDefault(); answer(false); };
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
    });
  }

  function offlineChooser(prefix, progress) {
    return OfflineStore.chooser({
      summary: document.getElementById(prefix + "-selected"),
      button: document.getElementById(prefix + "-save"),
      text: function (key, vars) { return t(locale, key, vars); },
      format: function (bytes) { return aboutSize(bytes) || OfflineStore.formatMb(0); },
      formatSaved: OfflineStore.formatMb,
      onSave: function (items) {
        return confirmWithoutWifi(items).then(function () { return runOfflineSave(items, progress); });
      },
      onDelete: deleteOfflinePart,
    });
  }
  var offlineSettingsChooser = window.OfflineStore && offlineChooser("offline", offlineProgress);
  var offlineDialogChooser = window.OfflineStore && offlineChooser("offline-dialog", offlineDialogProgress);

  // The settings' rows: the main parts, then every other commentary under "more".
  function renderOfflineSettings(textSaved, units) {
    function row(part) {
      var unit = units[offlineUnit(part)];
      var saved = part === "text" ? (textSaved ? offlinePartSize("text") : null) : unit ? unit.bytes : null;
      return { name: offlinePartName(part), parts: [{ id: offlineUnit(part), label: offlinePartName(part), bytes: offlinePartSize(part), saved: saved }] };
    }
    offlineSettingsChooser.render(document.getElementById("offline-parts"), OFFLINE_MAIN_PARTS.map(row));
    var more = offlineSizes ? Object.keys(offlineSizes.parts).filter(function (part) {
      return OFFLINE_MAIN_PARTS.indexOf(part) === -1;
    }) : [];
    offlineSettingsChooser.render(document.getElementById("offline-more-parts"), more.map(row));
  }

  // The reader's window: the same parts, for the book it shows.
  function renderOfflineDialog(units) {
    if (!offlineDialogBook) return;
    var bookHe = offlineDialogBook.he;
    document.getElementById("offline-dialog-title").textContent = t(locale, "offline.dialogTitle", { book: offlineBookName(offlineDialogBook) });
    // The main parts first, in the settings' order, then the other commentaries on this book.
    var parts = offlineSizes ? Object.keys(offlineSizes.parts).filter(function (part) { return offlinePartSize(part, bookHe); }) : ["rashi", "english"];
    parts.sort(function (a, b) {
      var ia = OFFLINE_MAIN_PARTS.indexOf(a);
      var ib = OFFLINE_MAIN_PARTS.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    offlineDialogChooser.render(document.getElementById("offline-dialog-parts"), parts.map(function (part) {
      var whole = units[offlineUnit(part)];
      var own = units[offlineUnit(part, bookHe)];
      // Saved for the whole Tanakh: shown so, and its delete is for the whole Tanakh.
      if (whole && !own) {
        var label = offlinePartName(part) + " (" + t(locale, "offline.wholeTanakh") + ")";
        return { name: label, parts: [{ id: offlineUnit(part), label: label, bytes: 0, saved: whole.bytes }] };
      }
      return { name: offlinePartName(part), parts: [{ id: offlineUnit(part, bookHe), label: offlinePartName(part), bytes: offlinePartSize(part, bookHe), saved: own ? own.bytes : null }] };
    }));
  }

  function refreshOfflineSettings() {
    renderOfflineUsed();
    return Promise.all([
      offlineSaved(),
      offlineStore.units(),
      loadOfflineSizes().catch(function () { return null; }),
    ]).then(function (loaded) {
      renderOfflineSettings(loaded[0], loaded[1]);
      renderOfflineDialog(loaded[1]);
      document.getElementById("offline-keep-ahead-hint").textContent = (offlineSizes ? aboutSize(offlineSizes.ahead) + ". " : "")
        + t(locale, "offline.keepAheadHint");
    });
  }

  function openOfflineDialog() {
    if (!readerData) return;
    offlineDialogBook = readerData.book;
    offlineDialogProgress.hidden = true;
    offlineDialogChooser.clear();
    refreshOfflineSettings();
    if (offlineDialog.showModal) offlineDialog.showModal();
    else offlineDialog.setAttribute("open", "");
  }

  function closeOfflineDialog() {
    offlineDialogBook = null;
    if (offlineDialog.close) offlineDialog.close();
    else offlineDialog.removeAttribute("open");
  }

  // Once, a bar offers to save the text; answered or not, it is never shown again. Not on the day of the
  // first visit, which has the guide to offer: that day's date is kept until then.
  function maybeOfferOffline() {
    var today = new Date().toDateString();
    var kept = localStorage.getItem(OFFLINE_OFFER_KEY);
    if (!kept) localStorage.setItem(OFFLINE_OFFER_KEY, today);
    if (!navigator.onLine || !kept || kept === today || kept === "done") return;
    localStorage.setItem(OFFLINE_OFFER_KEY, "done");
    offlineSaved().then(function (saved) {
      if (!saved) offlineOffer.hidden = false;
    });
  }

  if (offlineStore && offlineStore.supported && window.OfflineTanakh) {
    offlineSection.hidden = false;
    readerOfflineBtn.hidden = false;
    refreshOfflineSettings();
    readerOfflineBtn.addEventListener("click", openOfflineDialog);
    document.getElementById("offline-dialog-close").addEventListener("click", closeOfflineDialog);
    offlineDialog.addEventListener("close", function () { offlineDialogBook = null; });
    var showOfflineDeleted = function () {
      offlineUsedStale = true;
      offlineUsed.hidden = true;
      offlineProgress.hidden = true;
      offlineDeleteStatus.hidden = false;
      offlineDeleteStatus.textContent = t(locale, "offline.deleted");
      return refreshOfflineSettings();
    };
    offlineDeleteAll.addEventListener("click", function () {
      if (!window.confirm(t(locale, "offline.deleteConfirm"))) return;
      offlineStore.removeAll().then(function () { offlineCorpus = null; return showOfflineDeleted(); });
    });
    document.getElementById("offline-offer-save").addEventListener("click", function () {
      offlineOffer.hidden = true;
      localStorage.setItem(OFFLINE_OFFER_KEY, "done");
      saveOfflineTanakh().then(function () {
        toast(t(locale, "offline.saved"), 3500);
        refreshOfflineSettings();
      }, function () { toast(t(locale, "offline.failed"), 3500); });
    });
    document.getElementById("offline-offer-later").addEventListener("click", function () {
      offlineOffer.hidden = true;
      localStorage.setItem(OFFLINE_OFFER_KEY, "done");
    });
    try { maybeOfferOffline(); } catch (err) { /* no localStorage: no offer */ }
  }

  function jsonResponse(status, body) {
    return new Response(JSON.stringify(body), { status: status, headers: { "Content-Type": "application/json" } });
  }

  function shippedChapter(path) {
    var params = new URL(path, location.href).searchParams;
    var english = STATIC_CHAPTER_BOOKS[params.get("book") || ""];
    if (!english) return Promise.reject(new Error("no chapter file"));
    return loadShippedBook(english).then(function (book) {
      var page = book[params.get("chapter") || ""];
      if (!page) throw new Error("no such chapter in the file");
      return jsonResponse(200, page);
    });
  }

  // The list of books as shipped with the page (scripts/build_chapters.py), for the calendar and the pickers.
  function shippedBookList() {
    return fetch("/books.json").then(function (response) {
      if (!response.ok) throw new Error("books file " + response.status);
      return response;
    });
  }

  // An answer saved with a book (see saveOfflineBook). A commentary asked for in English falls back
  // to the Hebrew one saved, as the server does for a book it has no English for.
  function storedAnswer(path) {
    if (!offlineStore) return Promise.resolve(null);
    return offlineStore.answer(path).then(function (hit) {
      if (hit || path.indexOf("/api/commentary?") !== 0) return hit;
      var url = new URL(path, location.href);
      if (url.searchParams.get("lang") !== "en") return null;
      url.searchParams.delete("lang");
      return offlineStore.answer(url.pathname + url.search);
    });
  }

  // The device's answer to an API path, or null where it has none.
  function offlineAnswer(path, options) {
    if ((options.method || "GET") !== "GET" || path.indexOf("/api/") !== 0) return Promise.resolve(null);
    return storedAnswer(path).then(function (stored) {
      if (stored) return stored;
      if (!OFFLINE_PATHS.test(path)) return null;
      return engineAnswer(path, options);
    });
  }

  function engineAnswer(path, options) {
    var shipped = path === "/api/books" ? shippedBookList()
      : path.indexOf("/api/chapter?") === 0 ? shippedChapter(path) : Promise.reject(new Error("not shipped"));
    // On a connection that hangs the shipped file may never come, and the saved text is there.
    var late = new Promise(function (resolve, reject) {
      setTimeout(function () { reject(new Error("the shipped file is slow")); }, 2000);
    });
    return Promise.race([shipped, late]).catch(function () {
      return loadOfflineCorpus().then(function (corpus) {
        if (options.signal && options.signal.aborted) throw new DOMException("aborted", "AbortError");
        var answer = window.OfflineTanakh.answer(corpus, path);
        // A search answered here says so, so the page can tell the reader why commentaries are missing.
        if (answer && answer.status === 200 && /^\/api\/(search|phrase)/.test(path)) answer.body.offline = true;
        return answer ? jsonResponse(answer.status, answer.body) : null;
      }, function () { return shipped.catch(function () { return null; }); });
    });
  }

  // What is saved on this device comes before the server (static/saved-first.js); what the device only
  // works out from the saved text comes when the server fails or is slow.
  var savedFirst = window.SavedFirst
    ? window.SavedFirst.create({
      store: offlineStore,
      network: networkFetch,
      device: offlineAnswer,
      apiBase: window.API_BASE,
      gatewayStatuses: GATEWAY_STATUSES,
    })
    : networkFetch;

  function apiFetch(path, options) {
    return savedFirst(path, options);
  }

  // `onTrouble`, if given, is called each time a try fails and another is coming.
  function networkFetch(path, options, onTrouble) {
    options = options || {};
    // With no connection at all there is no server to wake: fail now rather than retry.
    if (navigator.onLine === false && (window.PAGE_ORIGIN || !/^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
      return Promise.reject(codedError("offline"));
    }
    var deadline = Date.now() + WAKE_RETRY_BUDGET_MS;

    function attempt(n) {
      return fetch(window.API_BASE + path, options).then(function (response) {
        if (GATEWAY_STATUSES.indexOf(response.status) === -1) return response;
        return retryOr(n, response, null);
      }, function (error) {
        // The caller aborted (a superseded search) -- not a failure to retry.
        if (error && error.name === "AbortError") throw error;
        return retryOr(n, null, error);
      });
    }

    function retryOr(n, response, error) {
      var waitMs = WAKE_RETRY_STEPS_MS[n] || WAKE_RETRY_STEPS_MS[WAKE_RETRY_STEPS_MS.length - 1];
      if (n + 1 > WAKE_RETRY_STEPS_MS.length || Date.now() + waitMs > deadline) {
        if (response) return response;
        throw error;
      }
      if (options.signal && options.signal.aborted) throw new Error("aborted");
      if (onTrouble) onTrouble();
      return new Promise(function (resolve) { setTimeout(resolve, waitMs); })
        .then(function () { return attempt(n + 1); });
    }

    return attempt(0).catch(function (error) {
      // fetch rejects with a TypeError, in the browser's own English, when nothing answered.
      if (!(error instanceof TypeError)) throw error;
      throw codedError(navigator.onLine === false ? "offline" : "unreachable");
    });
  }

  // --- Localized formatting ---------------------------------------------------

  /* The badge/citation number: Hebrew gematria in the Hebrew locale (the
     traditional form, e.g. "פרק ה׳"), plain digits otherwise ("Chapter 5"). */
  function localizedNumber(verse, field) {
    return locale === "he" ? verse[field + "He"] : String(verse[field]);
  }

  // A saved chapter or a note is listed by its name in the UI language. What is stored is the Hebrew
  // reference; the chapter data (or, for a note, its position and the book list) names it in the others.
  function savedTitle(entry) {
    if (locale === "he") return entry.title;
    var book = entry.data && entry.data.book;
    var chapter = entry.data && entry.data.chapter;
    if (!book && entry.position && readerBooks) {
      book = readerBooks.find(function (candidate) { return candidate.he === entry.position.book; });
      chapter = entry.position.chapter;
    }
    return book ? bookName({ book: book }) + " " + chapter : entry.title;
  }

  function savedTitleButton(entry) {
    var text = savedTitle(entry);
    return locale === "he" ? hebrewSpan("button", "reader-saved-open", text) : el("button", "reader-saved-open", text);
  }

  // Which language the text is read in, where there is a translation: the one the page is in, until
  // the visitor picks the other, which holds until the page language changes.
  var SHOW_NUMBERS_KEY = "pasuk-leshem:show-numbers";

  // The numbers under a chapter's title (place, size) can be switched off in the settings.
  function showNumbers() {
    try {
      return localStorage.getItem(SHOW_NUMBERS_KEY) === "1";
    } catch (err) {
      return false; // storage blocked: the default stands
    }
  }

  function syncShowNumbers() {
    document.body.classList.toggle("hide-numbers", !showNumbers());
    document.getElementById("show-numbers").checked = showNumbers();
  }

  document.getElementById("show-numbers").addEventListener("change", function (event) {
    try {
      localStorage.setItem(SHOW_NUMBERS_KEY, event.target.checked ? "1" : "0");
    } catch (err) { /* not remembered */ }
    syncShowNumbers();
  });
  syncShowNumbers();

  // Short titles above the sections of a chapter, off until the visitor asks for them in the settings.
  // They follow the interface language, one file each: static/section-titles.<locale>.json maps a book's
  // English name to its chapters, and each chapter to the title of every section that starts in it, by
  // the section's first verse. The sections are the same in every language.
  var SECTION_TITLES_KEY = "pasuk-leshem:section-titles";
  var sectionTitles = {}; // the file of each language, once it is needed and has loaded
  var sectionTitlesBox = document.getElementById("show-section-titles");

  function showSectionTitles() {
    try {
      return localStorage.getItem(SECTION_TITLES_KEY) === "1";
    } catch (err) {
      return false; // storage blocked: the default stands
    }
  }

  function loadSectionTitles(lang) {
    fetch("section-titles." + lang + ".json").then(function (response) {
      if (!response.ok) throw new Error("section titles " + response.status);
      return response.json();
    }).then(function (books) {
      sectionTitles[lang] = books;
      drawSectionTitles();
    }).catch(function () { /* the chapter is read without titles; tried again on the next chapter */ });
  }

  // Put the titles over the open chapter, or take them away.
  function drawSectionTitles() {
    readerPageEl.querySelectorAll(".reader-section-title").forEach(function (title) { title.remove(); });
    if (!readerData || !showSectionTitles()) return;
    if (!sectionTitles[locale]) {
      loadSectionTitles(locale);
      return;
    }
    var titles = (sectionTitles[locale][readerData.book.en] || {})[readerData.chapter] || {};
    Object.keys(titles).forEach(function (verse) {
      var row = readerPageEl.querySelector('.reader-verse[data-verse="' + verse + '"]');
      if (!row) return;
      var title = el("h3", "reader-section-title");
      title.appendChild(el("span", null, titles[verse]));
      title.lang = locale;
      title.dir = DIR[locale]; // not the verses' own direction, which can differ
      // Hidden with its verse where only a day's part of the chapter is shown (markReaderRange).
      title.classList.toggle("reader-verse-outside", row.classList.contains("reader-verse-outside"));
      row.before(title);
    });
  }

  sectionTitlesBox.checked = showSectionTitles();
  sectionTitlesBox.addEventListener("change", function () {
    try {
      localStorage.setItem(SECTION_TITLES_KEY, sectionTitlesBox.checked ? "1" : "0");
    } catch (err) { /* not remembered */ }
    drawSectionTitles();
  });

  var TEXT_LANG_KEY = "pasuk-leshem:text-lang";

  function textLang() {
    if (locale === "he") return "he";
    try {
      var stored = localStorage.getItem(TEXT_LANG_KEY);
      if (stored === "he" || stored === "en") return stored;
    } catch (err) { /* storage blocked: the default stands */ }
    return "en";
  }

  function setTextLang(lang) {
    try {
      localStorage.setItem(TEXT_LANG_KEY, lang);
    } catch (err) { /* not remembered */ }
  }

  function forgetTextLang() {
    try {
      localStorage.removeItem(TEXT_LANG_KEY);
    } catch (err) { /* nothing to forget */ }
  }

  // Hebrew | English, shown over a page that has both.
  function textLangSwitch(onChange) {
    var group = el("div", "text-lang-switch");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", t(locale, "reader.textLanguage"));
    [["he", "עברית"], ["en", "English"]].forEach(function (option) {
      var button = el("button", "text-lang-btn", option[1]);
      button.type = "button";
      var active = textLang() === option[0];
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.addEventListener("click", function () {
        if (textLang() === option[0]) return;
        setTextLang(option[0]);
        onChange();
      });
      group.appendChild(button);
    });
    return group;
  }

  // One chapter's English, fetched once: the reader and the result cards ask for the same chapters.
  var chapterTranslationCache = {};

  function chapterTranslation(bookHe, chapter) {
    var key = bookHe + "|" + chapter;
    if (!chapterTranslationCache[key]) {
      var params = new URLSearchParams({ book: bookHe, chapter: String(chapter) });
      chapterTranslationCache[key] = apiFetch("/api/chapter/translation?" + params.toString()).then(function (response) {
        if (!response.ok) throw new Error("translation " + response.status);
        return response.json();
      }).catch(function (err) {
        delete chapterTranslationCache[key];
        throw err;
      });
    }
    return chapterTranslationCache[key];
  }

  // The English of a verse a search found, under it; a verse without one leaves the card as it was.
  function verseTranslation(verse) {
    if (textLang() !== "en") return null;
    var node = el("p", "card-translation");
    node.lang = "en";
    node.setAttribute("dir", "ltr");
    node.hidden = true;
    chapterTranslation(verse.book.he, verse.chapter).then(function (loaded) {
      var english = loaded.verses[verse.verse - 1];
      if (!english) return;
      node.textContent = english;
      node.appendChild(el("span", "card-translation-credit", t(locale, "result.translationBy", { license: loaded.license || "" })));
      node.hidden = false;
    }).catch(function () { /* the Hebrew stands alone */ });
    return node;
  }

  function bookName(verse) {
    return verse.book[locale] || verse.book.he;
  }

  // --- Rendering -------------------------------------------------------------

  /*
   * Build a verse's text with its matched letters wrapped in <mark>.
   *
   * `highlights` are character offsets into the raw verse text, computed by the
   * server (which knows how to keep a letter together with its niqqud). They
   * arrive sorted and non-overlapping, so a single pass is enough. Text is
   * added via textContent, so nothing here can inject markup.
   */
  function renderVerse(text, highlights) {
    var p = hebrewSpan("p", "verse");
    var at = 0;

    (highlights || []).forEach(function (h) {
      if (h.start < at) return; // defensive: ignore any overlap
      if (h.start > at) p.appendChild(document.createTextNode(text.slice(at, h.start)));
      p.appendChild(el("mark", h.kind, text.slice(h.start, h.end)));
      at = h.end;
    });

    if (at < text.length) p.appendChild(document.createTextNode(text.slice(at)));
    return p;
  }

  function copyButton(verse) {
    var button = el("button", "copy", t(locale, "copy.button"));
    button.type = "button";

    button.addEventListener("click", function () {
      var payload = verse.text + "\n(" + verse.ref + ")";

      function done() {
        button.textContent = t(locale, "copy.done");
        button.classList.add("done");
        toast(t(locale, "copy.toastCopied"));
        setTimeout(function () {
          button.textContent = t(locale, "copy.button");
          button.classList.remove("done");
        }, 1900);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).then(done, legacyCopy);
      } else {
        legacyCopy();
      }

      // Older mobile Safari has no async clipboard outside a secure context.
      function legacyCopy() {
        var area = document.createElement("textarea");
        area.value = payload;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          done();
        } catch (err) {
          toast(t(locale, "copy.toastFailed"));
        }
        document.body.removeChild(area);
      }
    });

    return button;
  }

  // Hands the address of what is on screen to the OS share sheet, or copies it. The
  // address already holds the page or the search (#/daf/..., #q=...), so opening it
  // shows the same thing.
  function shareLink(url, title) {
    function copied() {
      toast(t(locale, "share.linkCopied"));
    }
    function copy() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(copied, function () {
          toast(t(locale, "copy.toastFailed"));
        });
        return;
      }
      var area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        copied();
      } catch (err) {
        toast(t(locale, "copy.toastFailed"));
      }
      document.body.removeChild(area);
    }
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function (err) {
        if (err && err.name === "AbortError") return; // the visitor cancelled the share sheet
        copy();
      });
    } else {
      copy();
    }
  }

  function pageUrl(hash) {
    // The Android app's own address is not one anybody else can open (mobile/src/native.js).
    return (window.PAGE_ORIGIN || location.origin) + location.pathname + hash;
  }

  /*
   * Hands the verse off to whatever the OS offers to share text with
   * (Messages, WhatsApp, Mail, …) via the Web Share API. Browsers without it
   * (most desktop browsers) fall back to the same clipboard copy the Copy
   * button does, so the action is never a dead end -- just a slower one.
   */
  function shareButton(verse) {
    var button = el("button", "copy", t(locale, "share.button"));
    button.type = "button";

    button.addEventListener("click", function () {
      var payload = verse.text + "\n(" + verse.ref + ")";

      function legacyCopy() {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(payload).then(function () {
            toast(t(locale, "copy.toastCopied"));
          }, function () {
            toast(t(locale, "copy.toastFailed"));
          });
          return;
        }
        var area = document.createElement("textarea");
        area.value = payload;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          toast(t(locale, "copy.toastCopied"));
        } catch (err) {
          toast(t(locale, "copy.toastFailed"));
        }
        document.body.removeChild(area);
      }

      if (navigator.share) {
        navigator.share({ text: payload }).catch(function (err) {
          if (err && err.name === "AbortError") return; // the visitor cancelled the share sheet
          legacyCopy();
        });
      } else {
        legacyCopy();
      }
    });

    return button;
  }

  /*
   * Puts a note's text into `target`. Notes carry only <b>, <small> and <br> (a build-time whitelist),
   * but a saved copy can also come from Drive, which is untrusted: it is parsed inertly and rebuilt
   * from those three tags and text, so nothing else in it can run or load.
   */
  var NOTE_TAGS = { B: true, SMALL: true, BR: true };
  function appendNoteHtml(target, html) {
    // Some source texts repeat a vowel point on one letter (לֹֹא), which draws it several times over.
    var parsed = new DOMParser().parseFromString(String(html).replace(/([\u05B0-\u05BC\u05C1\u05C2\u05C7])\1+/g, "$1"), "text/html");
    (function copy(from, to) {
      from.childNodes.forEach(function (node) {
        if (node.nodeType === 3) {
          to.appendChild(document.createTextNode(node.nodeValue));
        } else if (node.nodeType === 1 && NOTE_TAGS[node.tagName]) {
          var kept = document.createElement(node.tagName.toLowerCase());
          copy(node, kept);
          to.appendChild(kept);
        } else if (node.nodeType === 1) {
          copy(node, to);
        }
      });
    })(parsed.body, target);
  }

  /*
   * Rashi's commentary, hidden behind a native <details> disclosure -- same
   * pattern as `exampleDisclosure` below, closed by default so a card stays
   * short until the reader chooses to open it. Only rendered when the verse
   * has one: Rashi didn't comment on every verse in the Tanakh.
   *
   * `verse.rashi` goes through appendNoteHtml rather than .textContent because it
   * carries a few marks (the phrase Rashi is glossing, in <b>) as HTML. That
   * HTML is produced at dataset build time from Sefaria's text, not from user
   * input, and is limited there to a hand-verified tag whitelist
   * (<b>/<small>/<br> -- see scripts/build_dataset.py's clean_rashi_comment).
   */
  function rashiDisclosure(verse) {
    if (!verse.rashi) return null;

    var details = document.createElement("details");
    details.className = "rashi";
    details.dataset.order = "0";
    var summary = document.createElement("summary");
    summary.textContent = t(locale, "rashi.toggle");
    details.appendChild(summary);

    var body = hebrewSpan("div", "rashi-text", null);
    appendNoteHtml(body, verse.rashi);
    details.appendChild(body);

    return details;
  }

  // Verses the visitor ticks to send to an AI, kept per search query; at most SELECTION_CAP in all,
  // matching the server's own caps (app/ai.py).
  var SELECTION_CAP = 15;
  var selection = null; // the current results' selection; null where verses are not selectable
  var selectionQuery = "";

  function createSelection() {
    var byQuery = {}; // query -> array of result refs, insertion order
    var order = []; // query insertion order, so groups() has a stable shape
    var listeners = [];

    function count() {
      var total = 0;
      for (var q in byQuery) total += byQuery[q].length;
      return total;
    }

    var api = {
      toggle: function (query, result, checked) {
        var arr = byQuery[query];
        if (!arr) {
          arr = byQuery[query] = [];
          order.push(query);
        }
        var idx = arr.indexOf(result);
        if (checked && idx === -1) {
          if (count() >= SELECTION_CAP) return false; // cap reached, not applied
          arr.push(result);
        } else if (!checked && idx !== -1) {
          arr.splice(idx, 1);
        }
        listeners.forEach(function (fn) { fn(); });
        return true;
      },
      isSelected: function (query, result) {
        var arr = byQuery[query];
        return !!arr && arr.indexOf(result) !== -1;
      },
      count: count,
      groups: function () {
        return order
          .map(function (q) {
            return {
              query: q,
              results: byQuery[q].map(function (verse) { return { citation: verse.ref, text: verse.text }; }),
            };
          })
          .filter(function (g) { return g.results.length > 0; });
      },
      onChange: function (fn) { listeners.push(fn); },
    };
    return api;
  }

  // A pill like the card's other buttons: tick the verse to send it to an AI with the others ticked.
  // Each render of results starts a fresh selection, with the "find connections" panel above them.
  function startSelection(data) {
    selection = createSelection();
    selectionQuery = ((data.query && data.query.text) || lastSearchQuery || input.value || "").trim();
    results.appendChild(connectionsSection(selection));
  }

  function selectForAiToggle(verse) {
    var current = selection;
    var query = selectionQuery;
    var label = el("label", "copy select-ai");
    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "select-ai-checkbox";
    checkbox.checked = current.isSelected(query, verse);
    label.classList.toggle("checked", checkbox.checked);
    checkbox.addEventListener("change", function () {
      if (!current.toggle(query, verse, checkbox.checked)) {
        checkbox.checked = false; // the cap was already reached
        toast(t(locale, "connections.selectionCapToast", { n: SELECTION_CAP }));
      }
      label.classList.toggle("checked", checkbox.checked);
    });
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(t(locale, "connections.selectForAi")));
    return label;
  }

  function verseCard(verse, note) {
    var card = el("article", "card");

    var head = el("div", "card-head");
    head.appendChild(hebrewSpan("span", "badge badge-book", bookName(verse)));
    head.appendChild(el("span", "badge", t(locale, "badge.chapter", { n: localizedNumber(verse, "chapter") })));
    head.appendChild(el("span", "badge", t(locale, "badge.verse", { n: localizedNumber(verse, "verse") })));
    if (note) head.appendChild(el("span", "badge badge-note", note));
    card.appendChild(head);

    if (verse.lang === "en") {
      // Found in the English: it is shown, matched, above the Hebrew verse.
      var english = renderVerse(verse.english, verse.highlights);
      english.lang = "en";
      english.setAttribute("dir", "ltr");
      card.appendChild(english);
      card.appendChild(renderVerse(verse.text, []));
    } else {
      card.appendChild(renderVerse(verse.text, verse.highlights));
      var translation = verseTranslation(verse);
      if (translation) card.appendChild(translation);
    }

    var foot = el("div", "card-foot");
    foot.appendChild(copyButton(verse));
    foot.appendChild(shareButton(verse));
    foot.appendChild(readerLink(verse));
    if (selection) foot.appendChild(selectForAiToggle(verse));
    card.appendChild(foot);

    var rashi = rashiDisclosure(verse);
    if (rashi) card.appendChild(rashi);

    return card;
  }

  /*
   * One result group: a heading, an optional description, the verses, and a
   * "show more" button when the group was capped.
   */
  /*
   * A collapsed "show example" disclosure, added under a group's description
   * when one exists for it (see I18N.example -- empty until worked examples
   * are supplied). Uses the native <details> element: closed by default, no
   * JS needed to reveal it, and it stays keyboard- and screen-reader-friendly
   * for free.
   */
  function exampleDisclosure(text) {
    var details = document.createElement("details");
    details.className = "example";
    var summary = document.createElement("summary");
    summary.textContent = t(locale, "group.exampleToggle");
    details.appendChild(summary);
    details.appendChild(hebrewSpan("p", "example-text", text));
    return details;
  }

  function renderGroup(titleKey, descKey, descVars, group, exampleKey, note) {
    if (!group || !group.total) return null;

    var section = el("section", "group");
    section.dataset.total = group.total;
    var head = el("div", "group-head");
    head.appendChild(el("h3", "group-title", t(locale, titleKey)));

    var shown = group.verses.length;
    var label = shown < group.total
      ? t(locale, "count.showingOf", { shown: I18N.formatNumber(locale, shown), totalPhrase: plural(locale, "footer.verses", group.total) })
      : plural(locale, "footer.verses", group.total);
    head.appendChild(el("span", "group-count", label));
    section.appendChild(head);

    if (descKey) section.appendChild(el("p", "group-desc", t(locale, descKey, descVars)));

    var exampleText = exampleKey && I18N.example(locale, exampleKey);
    if (exampleText) section.appendChild(exampleDisclosure(exampleText));

    var visible = group.verses.slice(0, 10);
    var rest = group.verses.slice(10);
    visible.forEach(function (verse) {
      section.appendChild(verseCard(verse, note));
    });

    if (rest.length) {
      var id = "g" + groupSeq++;
      pending[id] = { verses: rest, note: note };
      var more = el("button", "more", t(locale, "more.button", { n: rest.length }));
      more.type = "button";
      more.dataset.group = id;
      more.addEventListener("click", function () {
        var held = pending[id];
        held.verses.forEach(function (verse) {
          section.insertBefore(verseCard(verse, held.note), more);
        });
        delete pending[id];
        more.remove();
      });
      section.appendChild(more);
    }

    return section;
  }

  function renderPair(pair) {
    var wrapper = el("div", "pair");

    var top = el("div", "pair-link");
    top.appendChild(hebrewSpan("span", "pair-name", pair.firstName));
    wrapper.appendChild(top);
    wrapper.appendChild(verseCard(pair.first));

    var link = el("div", "pair-link");
    link.appendChild(hebrewSpan("span", "pair-name", pair.secondName));
    wrapper.appendChild(link);
    wrapper.appendChild(verseCard(pair.second, pair.crossesChapter ? t(locale, "badge.crossesChapter") : null));

    return wrapper;
  }

  function renderPairGroup(titleKey, descKey, descVars, exampleKey, pairs) {
    if (!pairs || !pairs.length) return null;

    var section = el("section", "group");
    section.dataset.total = pairs.length;
    var head = el("div", "group-head");
    head.appendChild(el("h3", "group-title", t(locale, titleKey, descVars)));
    head.appendChild(el("span", "group-count", plural(locale, "pair.matches", pairs.length)));
    section.appendChild(head);

    if (descKey) section.appendChild(el("p", "group-desc", t(locale, descKey, descVars)));
    var exampleText = exampleKey && I18N.example(locale, exampleKey);
    if (exampleText) section.appendChild(exampleDisclosure(exampleText));

    pairs.forEach(function (pair) {
      section.appendChild(renderPair(pair));
    });
    return section;
  }

  /*
   * All pair-based results (consecutive / reversed / near-miss) for one duo
   * out of the search's names. With two names there is exactly one of these;
   * with three, one per possible pair, each independently labeled with which
   * two names it covers so they're never ambiguous next to one another.
   */
  function renderPairGroupSet(pairGroup) {
    var names = pairGroup.names;
    var vars = { name1: names[0], name2: names[1] };
    var sections = [
      renderPairGroup("pair.consecutive.title", "pair.consecutive.desc", vars, "pair.consecutive", pairGroup.consecutive),
      renderPairGroup("pair.reversed.title", "pair.reversed.desc", vars, "pair.reversed", pairGroup.reversed),
      renderPairGroup("pair.nearMiss.title", "pair.nearMiss.desc", vars, "pair.nearMiss", pairGroup.nearMiss),
    ].filter(Boolean);

    if (!sections.length) {
      return [notice(t(locale, "pair.empty.title", vars), t(locale, "pair.empty.desc", vars))];
    }
    return sections;
  }

  // One match in a commentary: where it is, and the part of the comment around the words found.
  // The ellipses are drawn by CSS so the highlight offsets stay the server's.
  function sourceMatchCard(match) {
    var card = el("article", "card");

    var head = el("div", "card-head");
    head.appendChild(hebrewSpan("span", "badge badge-book", bookName(match)));
    head.appendChild(el("span", "badge", t(locale, "badge.chapter", { n: localizedNumber(match, "chapter") })));
    head.appendChild(el("span", "badge", t(locale, "badge.verse", { n: localizedNumber(match, "verse") })));
    card.appendChild(head);

    var text = renderVerse(match.text, match.highlights);
    text.classList.toggle("cut-before", Boolean(match.cutBefore));
    text.classList.toggle("cut-after", Boolean(match.cutAfter));
    card.appendChild(text);

    var foot = el("div", "card-foot");
    foot.appendChild(readerLink(match));
    card.appendChild(foot);
    return card;
  }

  function renderSourceGroup(entry) {
    if (!entry.total) return null;

    var section = el("section", "group");
    section.dataset.total = entry.total;
    var head = el("div", "group-head");
    head.appendChild(hebrewSpan("h3", "group-title", entry.source[locale] || entry.source.he));
    var shown = entry.matches.length;
    var label = shown < entry.total
      ? t(locale, "count.showingOf", { shown: I18N.formatNumber(locale, shown), totalPhrase: plural(locale, "sources.passages", entry.total) })
      : plural(locale, "sources.passages", entry.total);
    head.appendChild(el("span", "group-count", label));
    section.appendChild(head);
    section.appendChild(el("p", "group-desc", t(locale, "sources.desc")));

    var partialShown = false;
    entry.matches.forEach(function (match) {
      if (match.partial && !partialShown) {
        partialShown = true;
        section.appendChild(el("h4", "group-subhead", t(locale, "phrase.partial.title")));
      }
      section.appendChild(sourceMatchCard(match));
    });
    return section;
  }

  /*
   * Results of a text search: one header with the query, then the whole-word
   * tier and the inside-a-longer-word tier -- the same two tiers (and the same
   * group markup) the name search uses for "the name appears in the verse".
   */
  function renderPhrase(data) {
    results.innerHTML = "";
    pending = Object.create(null);
    results.appendChild(el("p", "tap-hint", t(locale, "results.tapWordHint")));
    startSelection(data);

    var header = el("div", "name-head");
    header.appendChild(hebrewSpan("h2", null, data.query.text));
    if (data.query.words > 1) {
      header.appendChild(el("span", "name-letters", t(locale, data.query.ordered ? "phrase.ordered" : "phrase.anywhere")));
    }
    results.appendChild(header);
    results.appendChild(searchLinks(data.query.text));

    var exactDesc = data.query.ordered ? "phrase.exact.desc.ordered" : "phrase.exact.desc.anywhere";
    var groups = [
      renderGroup("phrase.exact.title", exactDesc, null, data.exact, null),
      renderGroup("phrase.partial.title", "group.partialWord.desc", null, data.partial, null),
    ].concat((data.sources || []).map(renderSourceGroup)).filter(Boolean);

    if (!groups.length) {
      results.appendChild(
        notice(t(locale, "phrase.empty.title", { text: data.query.text }), t(locale, "phrase.empty.desc"))
      );
      return;
    }
    groups.forEach(function (group) {
      results.appendChild(group);
    });
    addSummary();
  }

  // The search's first term, carried to another study app in a new tab so this page and its
  // results stay where they are. Each target's own address (config.js) takes a #q= or #t= link
  // that runs the search on arrival.
  function crossAppLinks(query, targets) {
    var term = (query || "").split(/[,،;]/)[0].trim();
    var row = el("p", "cross-app-row");
    if (!term) return row;
    row.appendChild(el("span", "cross-app-label", t(locale, "cross.label")));
    targets.forEach(function (target) {
      var link = el("a", "copy cross-app", t(locale, target.label));
      link.href = target.base + target.hash + encodeURIComponent(term);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      row.appendChild(link);
    });
    return row;
  }

  function searchLinks(query) {
    return crossAppLinks(query, [
      { base: window.SHAS_RADAR_BASE, hash: "/#q=", label: "cross.gemara" },
      { base: window.HELECH_BASE, hash: "/#q=", label: "cross.halakha" },
    ]);
  }

  function render(data) {
    renderResults(data);
    // Nothing to relate to each other: no panel.
    var panel = results.querySelector(".connections");
    if (panel && results.querySelectorAll(".select-ai").length < 2) panel.hidden = true;
    if (searchShowingSaved) results.insertBefore(el("p", "attribution", t(locale, "reader.savedCopy")), results.firstChild);
  }

  function renderResults(data) {
    if (data.exact) {
      renderPhrase(data);
      return;
    }

    results.innerHTML = "";
    pending = Object.create(null);
    results.appendChild(el("p", "tap-hint", t(locale, "results.tapWordHint")));
    startSelection(data);

    var any = false;

    if (data.query.mode === "multi") {
      data.pairs.forEach(function (pairGroup) {
        renderPairGroupSet(pairGroup).forEach(function (node) {
          results.appendChild(node);
          any = true;
        });
      });
    }

    data.names.forEach(function (entry) {
      var header = el("div", "name-head");
      header.appendChild(hebrewSpan("h2", null, entry.name));
      header.appendChild(el("span", "name-letters", entry.first + " … " + entry.last));
      results.appendChild(header);
      results.appendChild(searchLinks(entry.name));

      var letterVars = { first: entry.first, last: entry.last };
      var groups = [
        renderGroup("group.letterMatch.title", "group.letterMatch.desc", letterVars, entry.letterMatch, "group.letterMatch"),
        renderGroup("group.exactWord.title", "group.exactWord.desc", null, entry.exactWord, "group.exactWord"),
        renderGroup("group.partialWord.title", "group.partialWord.desc", null, entry.partialWord, "group.partialWord"),
      ];

      var found = false;
      groups.forEach(function (group) {
        if (group) {
          results.appendChild(group);
          found = true;
          any = true;
        }
      });

      if (!found) {
        results.appendChild(
          notice(
            t(locale, "group.empty.title", { name: entry.name }),
            t(locale, "group.empty.desc", letterVars)
          )
        );
      }
    });
    addSummary();
  }

  /*
   * A strip of jump links at the top of the results, one per result group with
   * its total, so the whole shape of the answer is visible without scrolling
   * and any group is one tap away. Only worth showing when there is more than
   * one group to choose between. In a multi-name search the group titles repeat
   * per name, so each chip is prefixed with the name it belongs to.
   */
  function addSummary() {
    var groups = Array.prototype.slice.call(results.querySelectorAll("section.group"));
    if (groups.length < 2) return;

    var nav = el("nav", "results-summary");
    nav.setAttribute("aria-label", t(locale, "results.summaryAria"));
    groups.forEach(function (group) {
      var owner = group.previousElementSibling;
      while (owner && !owner.classList.contains("name-head")) {
        owner = owner.previousElementSibling;
      }
      var prefix = owner && owner.classList.contains("name-head") && results.querySelectorAll(".name-head").length > 1
        ? owner.querySelector("h2").textContent + " · "
        : "";
      var title = group.querySelector(".group-title").textContent;
      var chip = el("button", "summary-chip", prefix + title + " · " + I18N.formatNumber(locale, Number(group.dataset.total)));
      chip.type = "button";
      chip.addEventListener("click", function () {
        var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        group.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      });
      nav.appendChild(chip);
    });
    // One search term: the totals sit under its heading and the links to the other apps, as in the
    // gemara and halakha apps. Several terms keep them at the top, above all the headings.
    var firstGroup = groups[0];
    var singleTerm = results.querySelectorAll(".name-head").length <= 1;
    results.insertBefore(nav, singleTerm ? firstGroup : results.children[1] || null);
  }

  function notice(title, body, className) {
    var box = el("div", className || "empty");
    box.appendChild(el("strong", null, title));
    box.appendChild(document.createTextNode(body));
    return box;
  }

  function errorMessage(error) {
    if (error.code === "offline") return t(locale, "error.offlineHint");
    return error.code === "unreachable" ? t(locale, "error.unreachable") : error.message;
  }

  // What went wrong with a request; with no connection, also a way to what can be kept on the device.
  function errorNotice(error) {
    var offline = error.code === "offline";
    var box = notice(t(locale, offline ? "error.offline" : "error.title"), errorMessage(error), "error");
    if (offline && !offlineSection.hidden) {
      var open = el("button", "copy error-offline", t(locale, "offline.whatHeading"));
      open.type = "button";
      open.addEventListener("click", function () {
        openSettings();
        offlineSection.scrollIntoView({ block: "start" });
      });
      box.appendChild(open);
    }
    return box;
  }

  // What the reader shows in place of a page that did not load: the server's own reason, no connection,
  // or a plain "could not load".
  function readerErrorNotice(error) {
    if (!error.userMessage && error.code) return errorNotice(error);
    return notice(t(locale, "error.title"), error.userMessage || t(locale, "reader.error"), "error");
  }

  function renderSkeleton() {
    results.innerHTML = "";
    for (var i = 0; i < 3; i++) {
      var card = el("article", "card skeleton");
      for (var j = 0; j < 4; j++) card.appendChild(el("div", "line"));
      results.appendChild(card);
    }
  }

  // --- Language switching ------------------------------------------------------

  function applyStaticTranslations() {
    document.documentElement.lang = locale;
    document.documentElement.dir = DIR[locale];
    document.title = t(locale, "doc.title");
    document.getElementById("meta-description").setAttribute("content", t(locale, "meta.description"));

    // An element may carry a second key, "data-i18n-text", used instead of
    // "data-i18n" while the search is in text mode.
    var textAttr = mode === "text" ? "data-i18n-text" : "data-i18n";
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute(nodes[i].hasAttribute(textAttr) ? textAttr : "data-i18n");
      nodes[i].textContent = t(locale, key);
    }
    var ariaNodes = document.querySelectorAll("[data-i18n-aria-label]");
    for (var j = 0; j < ariaNodes.length; j++) {
      ariaNodes[j].setAttribute("aria-label", t(locale, ariaNodes[j].getAttribute("data-i18n-aria-label")));
      // An icon with no text of its own says what it is when the pointer rests on it.
      if (!ariaNodes[j].textContent.trim() && (!ariaNodes[j].title || ariaNodes[j].dataset.autoTitle)) {
        ariaNodes[j].title = ariaNodes[j].getAttribute("aria-label");
        ariaNodes[j].dataset.autoTitle = "1";
      }
    }
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (node) {
      node.placeholder = t(locale, node.getAttribute("data-i18n-placeholder"));
    });

    labelNiqqudKeys();

    input.placeholder = mode === "text"
      ? t(locale, "search.placeholder.text")
      : t(locale, "search.placeholder", { example: I18N.PLACEHOLDER_EXAMPLE });

    var modeButtons = modeSwitch.querySelectorAll(".mode-btn");
    for (var m = 0; m < modeButtons.length; m++) {
      var isMode = modeButtons[m].dataset.mode === mode;
      modeButtons[m].classList.toggle("active", isMode);
      modeButtons[m].setAttribute("aria-pressed", isMode ? "true" : "false");
    }
    examplesName.hidden = mode !== "name";
    syncFooterAbout();
    examplesText.hidden = mode !== "text";
    anyOrderLabel.hidden = mode !== "text";
    syncSearchLang();
    syncSearchOptions();
    if (mode === "text" && !Array.isArray(readerBooks)) loadSearchOptions();

    if (readerBooks) populateReaderBooks();
    syncReaderCommentaries();
    if (readerBooks) syncReaderTools();
    if (searchToolsReady) syncSearchTools();
    if (searchToolsReady) setStaticToolLabels();
    if (typeof renderWeek === "function") renderWeek();
    if (readerData) renderReaderChapter(readerData);
    else if (bookmarks) bookmarks.refresh();

    document.getElementById("footer-attribution").innerHTML = t(locale, "footer.attributionHtml");

    var buttons = langSwitch.querySelectorAll(".lang-btn");
    for (var k = 0; k < buttons.length; k++) {
      var isActive = buttons[k].dataset.lang === locale;
      buttons[k].classList.toggle("active", isActive);
      buttons[k].setAttribute("aria-pressed", isActive ? "true" : "false");
    }
    if (drive) renderDrive(drive.state());
    if (installOffer) installOffer.refresh();
  }

  function setLocale(next) {
    if (!I18N.isSupported(next) || next === locale) return;
    locale = next;
    saveLocale(locale);
    forgetTextLang();
    forgetSearchLang();
    applyStaticTranslations();
    // Redraw the current results in the new language without a network
    // round-trip -- the data itself doesn't change, only its labels.
    if (lastSearchData) render(lastSearchData);
    renderSavedList();
    window.dispatchEvent(new CustomEvent(LOCALE_CHANGED_EVENT, { detail: locale }));
  }

  langSwitch.addEventListener("click", function (event) {
    var button = event.target.closest(".lang-btn");
    if (button) setLocale(button.dataset.lang);
  });

  // The colour theme (static/theme.js): the device's own by default, or light, or dark.
  var themeSwitch = document.getElementById("theme-switch");

  function syncThemeButtons() {
    var chosen = window.ThemeChoice.get();
    Array.prototype.forEach.call(themeSwitch.querySelectorAll(".lang-btn"), function (button) {
      var isActive = button.dataset.theme === chosen;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  themeSwitch.addEventListener("click", function (event) {
    var button = event.target.closest(".lang-btn");
    if (!button) return;
    window.ThemeChoice.set(button.dataset.theme);
    syncThemeButtons();
  });
  syncThemeButtons();

  // The reading text's size: small, normal (none stored) or large. Only the verses and the
  // commentaries follow it (styles.css, --read-scale).
  var TEXT_SIZE_KEY = "pasuk-leshem:text-size";
  var textSizeSwitch = document.getElementById("text-size-switch");

  function storedTextSize() {
    try {
      var value = localStorage.getItem(TEXT_SIZE_KEY);
      return value === "small" || value === "large" ? value : "";
    } catch (err) {
      return "";
    }
  }

  function applyTextSize(size) {
    if (size) document.documentElement.setAttribute("data-text-size", size);
    else document.documentElement.removeAttribute("data-text-size");
    Array.prototype.forEach.call(textSizeSwitch.querySelectorAll(".lang-btn"), function (button) {
      var isActive = button.dataset.size === size;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  textSizeSwitch.addEventListener("click", function (event) {
    var button = event.target.closest(".lang-btn");
    if (!button) return;
    try {
      if (button.dataset.size) localStorage.setItem(TEXT_SIZE_KEY, button.dataset.size);
      else localStorage.removeItem(TEXT_SIZE_KEY);
    } catch (err) { /* not kept, still shown */ }
    applyTextSize(button.dataset.size);
  });
  applyTextSize(storedTextSize());

  // --- Settings dialog ---------------------------------------------------------
  //
  // Holds the language switcher (moved out of the header banner). Native
  // <dialog>: focus trapping, Escape-to-close, and the ::backdrop all come
  // for free.

  // From the top each time: a window opens where it was last scrolled to. Who wants a part of it scrolls there next.
  function openSettings() {
    if (drive) drive.preload();
    ensureModelPickerLoaded();
    showKeyCount();
    if (typeof settingsDialog.showModal === "function") {
      settingsDialog.showModal();
    } else {
      settingsDialog.setAttribute("open", ""); // very old browser: falls back to non-modal
    }
    settingsDialog.scrollTop = 0;
  }

  settingsBtn.addEventListener("click", openSettings);

  document.getElementById("settings-explain-toggle").addEventListener("change", function (event) {
    settingsDialog.classList.toggle("show-explain", event.target.checked);
  });

  var aiSection = document.getElementById("ai-section");

  // From a place that lacks a key: straight to where one is added.
  function openAiKeys() {
    openSettings();
    aiSection.open = true;
    aiSection.scrollIntoView({ block: "start" });
  }

  function aiKeysButton() {
    var button = el("button", "connections-settings-link", t(locale, "aiSettings.openButton"));
    button.type = "button";
    button.addEventListener("click", openAiKeys);
    return button;
  }

  // How many keys are saved, or the free chat chosen instead, beside the folded screen. That screen is the island's and saves by itself,
  // so they are counted when the dialog opens and when the screen is folded or opened.
  function savedKeyCount() {
    var count = 0;
    try {
      JSON.parse(localStorage.getItem("pasuk-leshem:ai-config")).providers.forEach(function (provider) {
        count += provider.provider === "ollama" ? 1 : provider.apiKeys.length;
      });
    } catch (err) {
      /* nothing saved, or storage blocked */
    }
    return count;
  }

  function showKeyCount() {
    var count = savedKeyCount();
    var free = loadExternalChatFavorite();
    var key = count > 1 ? "aiSettings.keysMany" : count ? "aiSettings.keysOne" : free ? "aiSettings.keysFree" : "aiSettings.keysNone";
    document.getElementById("ai-keys-count").textContent = t(locale, key, { n: count, name: free && free.name });
  }
  aiSection.addEventListener("toggle", showKeyCount);

  // --- AI chat: bring your own key ---------------------------------------------
  //
  // The provider/model/key picker is a React island mounted in the settings dialog (see
  // frontend/src/main.tsx -> static/vendor/model-picker/). This side only bridges it: the
  // server builds the chat prompt (POST /api/chat/prompt, app/ai.py) and this browser sends it
  // to the vendor with the visitor's own key (browser-ai.js). A key lives only in this
  // browser's localStorage and goes only to the vendor, never to this app's server.

  var LOCALE_CHANGED_EVENT = "pasuk-leshem:locale-changed";
  window.addEventListener(LOCALE_CHANGED_EVENT, showKeyCount);
  // Every way this browser's own AI path can fail: no key configured, or the
  // service of the key did not answer (frontend/src/browserAi.ts tells why). Each
  // gets the way to the keys in the settings and to the external AIs, which always answer.
  var NEEDS_KEY_CODES = ["no_credential", "key_refused", "quota_used", "service_busy", "provider_unreachable", "own_key_failed", "provider_error"];
  var SEARCH_LINE = /^\s*SEARCH:\s*(.+?)\s*$/;

  function codedError(code, message) {
    var err = new Error(message || code);
    err.code = code;
    return err;
  }

  function postChatRequest(payload) {
    return postPromptRequest("/api/chat/prompt", payload);
  }

  function postPromptRequest(path, payload) {
    return apiFetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(function (response) {
      return response.json().then(function (result) {
        if (!response.ok) throw codedError(result.code || "request_failed", result.error || "");
        return result;
      });
    });
  }

  // Small (no React) and only needed once a message is sent, so it is imported then.
  var browserAiModule = null;
  function loadBrowserAi() {
    browserAiModule = browserAiModule || import("/vendor/model-picker/browser-ai.js").catch(function (err) {
      browserAiModule = null; // a failed load (offline) is retried next time
      if (!(err instanceof TypeError)) throw err;
      throw codedError(navigator.onLine === false ? "offline" : "unreachable"); // not the browser's own English
    });
    return browserAiModule;
  }

  // One chat turn, run in this browser on the visitor's own key; resolves to the answer text.
  function requestChat(page, selection, history) {
    var payload = { locale: locale, history: history };
    if (page) payload.page = page;
    if (selection) payload.selection = selection;
    return loadBrowserAi().then(function (browserAi) {
      if (!browserAi.hasOwnKey()) throw codedError("no_credential");
      return postChatRequest(payload)
        .then(function (prompt) { return browserAi.completeAnalysis(prompt); });
    });
  }

  // One analysis turn on the visitor's own key, like requestChat; resolves to the answer text.
  function requestAnalysis(groups, history) {
    var payload = { locale: locale, groups: groups };
    if (history) payload.history = history;
    return loadBrowserAi().then(function (browserAi) {
      if (!browserAi.hasOwnKey()) throw codedError("no_credential");
      return postPromptRequest("/api/analyze/prompt", payload)
        .then(function (prompt) { return browserAi.completeAnalysis(prompt); });
    });
  }

  // `t` answers its own key for a missing string, so an unknown code falls back to the generic message.
  function analysisErrorMessage(err, fallbackKey) {
    if (err && err.code === "offline") return t(locale, "error.offline");
    if (err && err.code === "unreachable") return t(locale, "error.unreachable");
    var key = "connections.error.code." + (err && err.code);
    var message = err && err.code ? t(locale, key) : key;
    return message === key ? t(locale, fallbackKey) : message;
  }

  // The picker (~180KB gzipped: React and its DOM) loads on first need, not with every page:
  // most visitors never open the AI settings.
  var modelPickerLoadStarted = false;
  function ensureModelPickerLoaded() {
    if (modelPickerLoadStarted) return;
    modelPickerLoadStarted = true;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/vendor/model-picker/main.css";
    document.head.appendChild(link);
    var script = document.createElement("script");
    script.type = "module";
    script.src = "/vendor/model-picker/main.js";
    document.body.appendChild(script);
  }

  // --- External AI fallback ------------------------------------------------
  //
  // No key configured at all (server or BYOK), or the request came back
  // blocked/exhausted -- rather than a dead end, hand the same question to a
  // free, public AI chat product in a new tab. No key, no backend call: the
  // question is copied to the clipboard (since a target site's prefill
  // parameter is an unofficial, unstable convention that might not land the
  // text) and the site opens ready to paste it in.

  // ids match modeldispatcher-browser-agent's own ExternalChatProviderId
  // exactly ("gemini" = AI Mode, "geminiApp" = the real app -- not the more
  // obvious naming) since the AI settings dialog's favorite picker (the
  // mounted <ModelPicker> island) stores a favorite under those same ids;
  // loadExternalChatFavorite() below reads that value straight out of this
  // list, so a mismatch here would silently point "ask my favorite" at the
  // wrong product.
  var EXTERNAL_CHAT_PROVIDERS = [
    {
      id: "chatgpt", name: "ChatGPT", homeUrl: "https://chatgpt.com/",
      buildUrl: function (q) { return "https://chatgpt.com/?" + new URLSearchParams({ q: q, hints: "search" }); },
    },
    {
      id: "claude", name: "Claude", homeUrl: "https://claude.ai/new",
      buildUrl: function (q) { return "https://claude.ai/new?" + new URLSearchParams({ q: q }); },
    },
    {
      id: "gemini", name: "Google AI Mode", homeUrl: "https://www.google.com/",
      buildUrl: function (q) { return "https://www.google.com/search?" + new URLSearchParams({ q: q, udm: "50" }); },
    },
    {
      // The actual Gemini app -- gemini.google.com has no known prefill
      // parameter (unlike ChatGPT/Claude above), so this one has no
      // buildUrl; externalChatLinks still copies the question to the
      // clipboard first so it's ready to paste once the app opens. Not to
      // be confused with Google Search's "AI Mode" above, which *is*
      // pre-fillable but is a different product from Gemini itself.
      id: "geminiApp", name: "Gemini", homeUrl: "https://gemini.google.com/app", buildUrl: null,
    },
    {
      // No known prefill parameter (like Gemini above) -- externalChatLinks
      // still copies the question to the clipboard first, ready to paste
      // once GroqChat opens.
      id: "groq", name: "Groq", homeUrl: "https://chat.groq.com/", buildUrl: null,
    },
  ];

  /* The favorite saved from the AI settings dialog's <ModelPicker> island
   * (see frontend/src/main.tsx) -- `null` if none is set or the stored
   * value isn't one of the ids above. */
  function loadExternalChatFavorite() {
    try {
      var raw = localStorage.getItem("pasuk-leshem:ai-external-chat-favorite");
      return EXTERNAL_CHAT_PROVIDERS.filter(function (p) { return p.id === raw; })[0] || null;
    } catch (err) {
      return null;
    }
  }

  function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () { /* nothing actionable here */ });
      }
    } catch (err) { /* best effort only */ }
  }

  /* Plain-text version of the same question app/ai.py asks the model --
   * doesn't need to match its engineered prompt verbatim, just give an
   * external chat enough context to work with. Localized to the current UI
   * language (the intro line only -- the Talmud text and citations inside
   * it stay Hebrew/Aramaic regardless, same as everywhere else in this app). */
  function externalQuestionText(groups) {
    var lines = [t(locale, "external.questionIntro"), ""];
    groups.slice(0, 5).forEach(function (group) {
      lines.push("Query: " + group.query);
      group.results.slice(0, 6).forEach(function (result) {
        lines.push("- (" + result.citation + ") " + result.before + " " + result.match + " " + result.after);
      });
      lines.push("");
    });
    return lines.join("\n").trim();
  }

  /* A row of provider links. With `question`, a link that supports a
   * prefill parameter opens pre-filled; every link (prefillable or not)
   * copies the question to the clipboard first, so a provider like Gemini
   * with no known prefill parameter still opens ready to paste into. With
   * `question` omitted (the settings dialog's generic "no key at all"
   * list, not tied to any particular search), every link just opens the
   * plain homepage and nothing is copied. */
  function externalChatLinks(question) {
    var wrap = el("div", "external-links");
    EXTERNAL_CHAT_PROVIDERS.forEach(function (provider) {
      var link = document.createElement("a");
      link.className = "external-link";
      link.textContent = provider.name;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.href = (question && provider.buildUrl) ? provider.buildUrl(question) : provider.homeUrl;
      if (question) {
        link.addEventListener("click", function () {
          copyToClipboard(question);
          toast(t(locale, "external.copiedToast"), 7000);
        });
      }
      wrap.appendChild(link);
    });
    return wrap;
  }

  /* The "find connections" failure state for every code in NEEDS_KEY_CODES
   * (see below) -- one cohesive block rather than a red error box followed
   * by a separately-styled paragraph underneath it, which visitors read as
   * "that's the end of the message" and never got to. `reason` is already
   * the localized per-code message (e.g. "No AI key is available"); if a
   * favorite external app is saved, its own button leads -- pressing it
   * opens that app with the question ready to paste, no key needed -- with
   * the rest of the providers a click away instead of a wall of five links. */
  function noProviderNotice(reason, groups) {
    var box = el("div", "connections-noprovider");
    var favorite = loadExternalChatFavorite();
    var question = externalQuestionText(groups);

    box.appendChild(el("p", "connections-noprovider-reason", reason));
    box.appendChild(el("p", "connections-noprovider-cta", t(locale, "connections.error.tryOwnKey")));

    var actions = el("div", "connections-noprovider-actions");
    actions.appendChild(aiKeysButton());

    if (favorite) {
      var askBtn = el("button", "connections-ask-favorite-btn", t(locale, "connections.noProvider.askFavorite", { favorite: favorite.name }));
      askBtn.type = "button";
      askBtn.addEventListener("click", function () {
        copyToClipboard(question);
        toast(t(locale, "external.copiedToast"), 7000);
        window.open(favorite.buildUrl ? favorite.buildUrl(question) : favorite.homeUrl, "_blank", "noopener,noreferrer");
      });
      actions.appendChild(askBtn);
    }
    box.appendChild(actions);

    if (favorite) {
      var otherToggle = el("button", "connections-settings-link", t(locale, "connections.noProvider.otherProvider"));
      otherToggle.type = "button";
      var otherWrap = el("div", "connections-external-wrap");
      otherWrap.hidden = true;
      otherToggle.addEventListener("click", function () {
        if (otherWrap.hidden) {
          otherWrap.innerHTML = "";
          otherWrap.appendChild(externalChatLinks(question));
          otherWrap.hidden = false;
        } else {
          otherWrap.hidden = true;
        }
      });
      box.appendChild(otherToggle);
      box.appendChild(otherWrap);
    } else {
      box.appendChild(externalChatLinks(question));
    }

    return box;
  }

  // --- AI connections (optional) ------------------------------------------
  //
  // Section itself renders whenever there are at least 2 individual result
  // rows on screen to relate to each other -- true both for a single search
  // term with several occurrences (look for a pattern across them) and for
  // several comma-separated terms (look for what links them), so the gate is
  // on total result count, not on how many groups the query happened to have
  // (see hasEnoughToConnect below). What actually gets sent is opt-in, not
  // automatic: each visible result card has its own checkbox (none checked
  // by default -- see resultCard/createSelection), only cards currently
  // rendered on screen can be checked at all, and the button itself stays
  // disabled until at least 2 are (a single row has nothing to connect to).
  // Posts exactly the checked rows -- selection.groups() -- rather than
  // re-searching or auto-including everything on screen, so what gets
  // analyzed is always what the visitor actually chose. The browser runs it
  // on the visitor's own key (requestAnalysis above). A request that fails
  // surfaces a plain inline error, with a nudge toward AI settings and the
  // external-AI fallback for the failure codes that mean "no usable key
  // here" (see NEEDS_KEY_CODES below).

  // Every way this browser's own AI path can fail: no key configured, every
  // configured provider failed, or some other provider error. Each gets the
  // settings nudge and the external-AI links, which always answer.

  function connectionsSection(selection) {
    var section = el("section", "connections");

    var hint = el("p", "connections-hint");
    section.appendChild(hint);

    var button = el("button", "connections-btn", t(locale, "connections.button"));
    button.type = "button";
    button.disabled = true;

    var linksRow = el("div", "connections-links");
    var settingsLink = el("button", "connections-settings-link", t(locale, "connections.settingsLink"));
    settingsLink.type = "button";
    settingsLink.addEventListener("click", openAiKeys);
    linksRow.appendChild(settingsLink);

    var externalToggle = el("button", "connections-settings-link", t(locale, "connections.orExternal"));
    externalToggle.type = "button";
    var externalWrap = el("div", "connections-external-wrap");
    externalWrap.hidden = true;
    externalToggle.addEventListener("click", function () {
      if (externalWrap.hidden) {
        externalWrap.innerHTML = "";
        externalWrap.appendChild(externalChatLinks(externalQuestionText(selection.groups())));
        externalWrap.hidden = false;
      } else {
        externalWrap.hidden = true;
      }
    });
    linksRow.appendChild(externalToggle);

    var body = el("div", "connections-body");
    body.hidden = true;

    section.appendChild(button);
    section.appendChild(linksRow);
    section.appendChild(externalWrap);
    section.appendChild(body);

    // Live hint + button enablement, driven by every checkbox toggle across
    // every group's cards (including ones loaded later via "show more") --
    // selection is a single object shared by reference with every
    // resultCard, so this fires regardless of where the toggle happened.
    function updateState() {
      var n = selection.count();
      button.disabled = n < 2;
      if (n === 0) {
        hint.textContent = t(locale, "connections.selectHint");
      } else if (n === 1) {
        hint.textContent = t(locale, "connections.selectHintOneMore");
      } else {
        hint.textContent = plural(locale, "connections.selectedCount", n);
      }
    }
    selection.onChange(updateState);
    updateState();

    // The answer in the body, from a fresh request or a saved one.
    function showAnswer(connection, groups) {
      body.appendChild(el("p", "connections-answer-label", t(locale, "connections.answerLabel")));
      body.appendChild(el("p", "connections-text", connection));
      var chatBtn = el("button", "connections-btn connections-chat-btn", t(locale, "chat.continueButton"));
      chatBtn.type = "button";
      chatBtn.addEventListener("click", function () {
        openAnalysisChat(groups, connection);
      });
      body.appendChild(chatBtn);
      body.hidden = false;
      section.classList.add("answered");
      // Deliberately left visible and re-enabled, not hidden away: the
      // checkboxes on the result cards are still live, so a visitor can
      // change what's selected and press this again for a fresh answer
      // without having to redo the whole search from scratch (this used
      // to hide button/links/hint outright -- once the "still shows
      // מחפש קשר" CSS-specificity bug got fixed and `hidden` actually
      // started working, that read as "the AI panel just disappeared").
      button.disabled = selection.count() < 2;
      button.textContent = t(locale, "connections.button");
    }

    button.addEventListener("click", function () {
      var groups = selection.groups();
      if (groups.length === 0) return; // button is disabled below 2, but be defensive

      button.disabled = true;
      button.textContent = t(locale, "connections.loading");
      body.hidden = true;
      body.innerHTML = "";

      requestAnalysis(groups)
        .then(function (connection) {
          showAnswer(connection, groups);
        })
        .catch(function (err) {
          var message = analysisErrorMessage(err, "connections.error.generic");
          if (err.code && NEEDS_KEY_CODES.indexOf(err.code) !== -1) {
            body.appendChild(noProviderNotice(message, groups));
          } else {
            body.appendChild(notice(t(locale, "error.title"), message, "error"));
          }
          body.hidden = false;
          button.disabled = selection.count() < 2;
          button.textContent = t(locale, "connections.button");
        });
    });

    return section;
  }

  var chatDialog = document.getElementById("ai-chat-dialog");
  var chatMessagesEl = document.getElementById("ai-chat-messages");
  var chatInput = document.getElementById("ai-chat-input");
  var chatSendBtn = document.getElementById("ai-chat-send");
  var chatSaveBtn = document.getElementById("ai-chat-save");
  var chatSavedToggle = document.getElementById("ai-chat-saved-toggle");
  var chatSelectBtn = document.getElementById("ai-chat-select");
  var chatActionsEl = document.getElementById("ai-chat-actions");
  var chatPickedEl = document.getElementById("ai-chat-picked");
  var chatSavedEl = document.getElementById("ai-chat-saved");
  var chatTurns = []; // the exchange so far: [{role, content}, ...]
  var chatOpen = false;
  var chatPage = null; // the chapter the chat is about, or null
  var chatGroups = null; // set: a chat about ticked search results; null: a free chat
  var chatSelectionText = ""; // the passage selected when the chat was opened
  var chatSavedId = null; // set once the conversation is kept; every later reply updates the kept copy

  function chatBubble(role, text) {
    return el("p", "ai-chat-bubble ai-chat-bubble-" + role, text);
  }

  // --- Copy and share parts of the chat -----------------------------------
  // A tap on a message offers copy / share / select more; "בחירה" picks several messages (or all).
  var CHAT_BUBBLES = ".ai-chat-bubble-user, .ai-chat-bubble-assistant";
  var CHAT_SKIPPED = ".ai-chat-intro, .ai-chat-bubble-pending";

  function chatBubbles() {
    return Array.prototype.filter.call(chatMessagesEl.querySelectorAll(CHAT_BUBBLES), function (bubble) {
      return !bubble.matches(CHAT_SKIPPED);
    });
  }

  function bubbleText(bubble) {
    var copy = bubble.cloneNode(true);
    Array.prototype.forEach.call(copy.querySelectorAll(".ai-chat-search"), function (button) { button.remove(); });
    return copy.textContent.trim();
  }

  // One message is copied as it is; several carry who said what.
  function chatPayload(bubbles) {
    if (bubbles.length === 1) return bubbleText(bubbles[0]);
    return bubbles.map(function (bubble) {
      var who = bubble.classList.contains("ai-chat-bubble-user") ? "chat.roleUser" : "chat.roleAi";
      return t(locale, who) + ": " + bubbleText(bubble);
    }).join("\n\n");
  }

  function copyText(text) {
    function legacy() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(area);
      toast(t(locale, ok ? "copy.toastCopied" : "copy.toastFailed"));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(t(locale, "copy.toastCopied")); }, legacy);
    } else {
      legacy();
    }
  }

  // The OS share sheet where there is one; otherwise the same copy, so it is never a dead end.
  function shareText(text) {
    if (!navigator.share) {
      copyText(text);
      return;
    }
    navigator.share({ text: text }).catch(function (err) {
      if (err && err.name === "AbortError") return; // the visitor cancelled the share sheet
      copyText(text);
    });
  }

  function closeChatMenu() {
    var menu = chatMessagesEl.querySelector(".chat-menu");
    if (menu) menu.remove();
  }

  function syncChatPicked() {
    // The links were made from the messages picked then; picking differently makes them stale.
    chatExternalWrap.hidden = true;
    var picked = chatMessagesEl.querySelectorAll(".chat-picked").length;
    chatPickedEl.textContent = t(locale, "chat.picked", { n: picked });
    document.getElementById("ai-chat-copy").disabled = !picked;
    document.getElementById("ai-chat-share").disabled = !picked;
  }

  function enterChatSelect(first) {
    closeChatMenu();
    chatMessagesEl.classList.add("chat-selecting");
    chatDialog.classList.add("chat-selecting");
    chatActionsEl.hidden = false;
    if (first) first.classList.add("chat-picked");
    syncChatPicked();
  }

  function exitChatSelect() {
    chatMessagesEl.classList.remove("chat-selecting");
    chatDialog.classList.remove("chat-selecting");
    chatActionsEl.hidden = true;
    Array.prototype.forEach.call(chatMessagesEl.querySelectorAll(".chat-picked"), function (bubble) {
      bubble.classList.remove("chat-picked");
    });
  }

  function openChatMenu(bubble) {
    closeChatMenu();
    var role = bubble.classList.contains("ai-chat-bubble-user") ? "user" : "assistant";
    var menu = el("div", "chat-menu chat-menu-" + role);
    [["chat.copy", function () { copyText(bubbleText(bubble)); closeChatMenu(); }],
      ["chat.share", function () { shareText(bubbleText(bubble)); closeChatMenu(); }],
      ["chat.pickMore", function () { enterChatSelect(bubble); }]].forEach(function (entry) {
      var button = el("button", "copy", t(locale, entry[0]));
      button.type = "button";
      button.addEventListener("click", entry[1]);
      menu.appendChild(button);
    });
    bubble.after(menu);
  }

  chatMessagesEl.addEventListener("click", function (event) {
    var bubble = event.target.closest(CHAT_BUBBLES);
    if (!bubble || bubble.matches(CHAT_SKIPPED) || event.target.closest("button, a")) return;
    if (String(window.getSelection())) return; // the visitor is selecting text, not tapping
    if (chatMessagesEl.classList.contains("chat-selecting")) {
      bubble.classList.toggle("chat-picked");
      syncChatPicked();
    } else if (bubble.nextElementSibling && bubble.nextElementSibling.classList.contains("chat-menu")) {
      closeChatMenu();
    } else {
      openChatMenu(bubble);
    }
  });

  // What goes to an outside AI: the messages picked, or else the whole conversation. No key is used:
  // the favourite app opens with the text copied, or the list of apps shows.
  var chatExternalBtn = document.getElementById("ai-chat-external");
  var chatExternalWrap = document.getElementById("ai-chat-external-wrap");

  chatExternalBtn.addEventListener("click", function () {
    if (chatMessagesEl.hidden || !chatBubbles().length) {
      toast(t(locale, "chat.externalEmpty"));
      return;
    }
    var picked = chatBubbles().filter(function (bubble) { return bubble.classList.contains("chat-picked"); });
    var text = chatPayload(picked.length ? picked : chatBubbles());
    var favorite = loadExternalChatFavorite();
    if (favorite) {
      copyToClipboard(text);
      toast(t(locale, "external.copiedToast"), 7000);
      window.open(favorite.buildUrl ? favorite.buildUrl(text) : favorite.homeUrl, "_blank", "noopener,noreferrer");
      return;
    }
    chatExternalWrap.innerHTML = "";
    chatExternalWrap.appendChild(externalChatLinks(text));
    chatExternalWrap.hidden = !chatExternalWrap.hidden;
  });

  chatSelectBtn.addEventListener("click", function () {
    if (chatMessagesEl.hidden || !chatBubbles().length) return;
    enterChatSelect(null);
  });
  document.getElementById("ai-chat-select-done").addEventListener("click", exitChatSelect);
  document.getElementById("ai-chat-pick-all").addEventListener("click", function () {
    var bubbles = chatBubbles();
    var every = bubbles.every(function (bubble) { return bubble.classList.contains("chat-picked"); });
    bubbles.forEach(function (bubble) { bubble.classList.toggle("chat-picked", !every); });
    syncChatPicked();
  });
  document.getElementById("ai-chat-copy").addEventListener("click", function () {
    copyText(chatPayload(chatBubbles().filter(function (bubble) { return bubble.classList.contains("chat-picked"); })));
  });
  document.getElementById("ai-chat-share").addEventListener("click", function () {
    shareText(chatPayload(chatBubbles().filter(function (bubble) { return bubble.classList.contains("chat-picked"); })));
  });

  // An answer's "SEARCH: term" lines become buttons that run that search; the rest stays text.
  function assistantBubble(text) {
    var terms = [];
    var prose = text.split("\n").filter(function (line) {
      var found = SEARCH_LINE.exec(line);
      if (found) terms.push(found[1]);
      return !found;
    }).join("\n").trim();
    if (!terms.length) return chatBubble("assistant", text);
    var bubble = el("div", "ai-chat-bubble ai-chat-bubble-assistant");
    if (prose) bubble.appendChild(el("p", "ai-chat-prose", prose));
    terms.forEach(function (term) {
      var button = el("button", "ai-chat-search", t(locale, "chat.searchFor", { term: term }));
      button.type = "button";
      button.addEventListener("click", function () {
        chatDialog.close();
        setMode("text");
        runSearch(term, true);
      });
      bubble.appendChild(button);
    });
    return bubble;
  }

  // Grows the question box with what is typed, so a longer question stays in view.
  function autosizeTextarea(node) {
    node.style.height = "auto";
    node.style.height = node.scrollHeight + "px";
  }

  function scrollChatToEnd() {
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  }

  // The chapter open in the reader (its text, capped to what the server accepts), or null elsewhere.
  function chatPageContext() {
    if (readerEl.hidden || !readerData) return null;
    var text = readerData.verses.map(function (verse) { return verse.text; }).join("\n");
    return { citation: readerData.ref, text: text.slice(0, 19000) };
  }

  // A tap on the AI button clears a selection on a phone before the click arrives, so the last selection
  // is remembered for a few seconds, and used once.
  var SELECTION_MEMORY_MS = 15000;
  var lastSelection = { text: "", at: 0 };

  document.addEventListener("selectionchange", function () {
    var text = window.getSelection ? window.getSelection().toString().trim() : "";
    if (text) lastSelection = { text: text, at: Date.now() };
  });

  function chatSelection() {
    var current = window.getSelection ? window.getSelection().toString().trim() : "";
    var recent = Date.now() - lastSelection.at < SELECTION_MEMORY_MS ? lastSelection.text : "";
    lastSelection = { text: "", at: 0 };
    return (current || recent).slice(0, 3900);
  }

  // The passage the question is about, at the top of the window, with a way to drop it from the question.
  function chatQuoteCard() {
    if (!chatSelectionText) return null;
    var card = el("div", "ai-chat-quote");
    card.appendChild(el("p", "ai-chat-quote-head", t(locale, "chat.quoteHeading")));
    var body = el("p", "ai-chat-quote-text", chatSelectionText);
    body.dir = "auto";
    card.appendChild(body);
    var actions = el("div", "ai-chat-quote-actions");
    if (chatSelectionText.length > 140) {
      var more = el("button", "copy", t(locale, "chat.quoteMore"));
      more.type = "button";
      more.addEventListener("click", function () {
        var open = card.classList.toggle("ai-chat-quote-open");
        more.textContent = t(locale, open ? "chat.quoteLess" : "chat.quoteMore");
      });
      actions.appendChild(more);
    }
    var drop = el("button", "copy", t(locale, "chat.quoteRemove"));
    drop.type = "button";
    drop.addEventListener("click", function () {
      chatSelectionText = "";
      card.remove();
    });
    actions.appendChild(drop);
    card.appendChild(actions);
    return card;
  }

  function showChatQuote() {
    var card = chatQuoteCard();
    if (card) chatMessagesEl.insertBefore(card, chatMessagesEl.firstChild);
  }

  // Asked at any time, about the open chapter and the selected passage if there are any.
  // `passage` is given when the question is about one verse; otherwise it is the selection, if any.
  function openChat(passage) {
    chatGroups = null;
    chatSavedId = null;
    chatTurns = [];
    chatPage = chatPageContext();
    chatSelectionText = typeof passage === "string" ? passage.slice(0, 3900) : chatSelection();
    chatMessagesEl.innerHTML = "";
    showChatQuote();
    var intro = chatPage
      ? t(locale, "chat.introPage", { citation: chatPage.citation })
      : t(locale, "chat.intro");
    // The passage card already says what the question is about, so the greeting is left out.
    if (!chatSelectionText) {
      var greeting = chatBubble("assistant", intro);
      greeting.classList.add("ai-chat-intro");
      chatMessagesEl.appendChild(greeting);
    }
    if (!savedKeyCount()) chatMessagesEl.appendChild(chatNoKeyNote());
    chatInput.value = "";
    autosizeTextarea(chatInput);
    showChatDialog();
  }

  // Continues the conversation about an answer on the verses the visitor ticked.
  function openAnalysisChat(groups, firstAnswer) {
    chatGroups = groups;
    chatSavedId = null;
    chatTurns = [{ role: "assistant", content: firstAnswer }];
    chatMessagesEl.innerHTML = "";
    chatMessagesEl.appendChild(assistantBubble(firstAnswer));
    chatInput.value = "";
    autosizeTextarea(chatInput);
    showChatDialog();
  }

  function showChatDialog(untouched) {
    exitChatSelect();
    chatExternalWrap.hidden = true;
    chatOpen = true;
    chatInput.placeholder = t(locale, chatSelectionText ? "chat.placeholderPassage" : "chat.placeholder");
    chatSavedEl.hidden = true;
    chatMessagesEl.hidden = false;
    syncChatSaveButton();
    syncChatSavedCount();
    if (typeof chatDialog.showModal === "function") {
      chatDialog.showModal();
    } else {
      chatDialog.setAttribute("open", "");
    }
    scrollChatToEnd();
    if (!untouched) chatInput.focus(); // a phone opens its keyboard for it
  }

  // The event comes late, when the window may be open again.
  chatDialog.addEventListener("close", function () { chatOpen = chatDialog.open; });

  // Said before the first question, and not only once it failed.
  function chatNoKeyNote() {
    var note = el("div", "ai-chat-nokey");
    note.appendChild(el("p", null, t(locale, "chat.noKey")));
    note.appendChild(aiKeysButton());
    note.appendChild(el("p", null, t(locale, "chat.withoutKey")));
    return note;
  }

  // The settings open over the chat; back in it with a key, the note about having none is gone.
  settingsDialog.addEventListener("close", function () {
    var note = chatMessagesEl.querySelector(".ai-chat-nokey");
    if (note && savedKeyCount()) note.remove();
  });

  function showChatError(err, question, userBubble) {
    var errorBubble = el("div", "ai-chat-bubble ai-chat-bubble-error");
    errorBubble.appendChild(document.createTextNode(analysisErrorMessage(err, "chat.error.generic")));
    // Where the cause is not one we know, the service's own reason is what tells the visitor what to fix;
    // it never contains the key.
    if ((err.code === "own_key_failed" || err.code === "provider_error") && err.message !== err.code) {
      var detail = el("p", "ai-chat-detail", err.message);
      detail.dir = "ltr";
      errorBubble.appendChild(detail);
    }
    var actions = el("div", "ai-chat-error-actions");
    if (NEEDS_KEY_CODES.indexOf(err.code) !== -1) actions.appendChild(aiKeysButton());
    var retry = el("button", "copy ai-chat-retry", t(locale, "chat.retry"));
    retry.type = "button";
    retry.addEventListener("click", function () {
      errorBubble.remove();
      userBubble.remove();
      chatInput.value = question;
      sendChatMessage();
    });
    actions.appendChild(retry);
    errorBubble.appendChild(actions);
    if (err.code === "no_credential") {
      var note = chatMessagesEl.querySelector(".ai-chat-nokey"); // the same, said again here
      if (note) note.remove();
    }
    if (NEEDS_KEY_CODES.indexOf(err.code) !== -1 && err.code !== "provider_unreachable") {
      errorBubble.appendChild(el("p", "ai-chat-withoutkey", t(locale, "chat.withoutKeySent")));
    }
    chatMessagesEl.appendChild(errorBubble);
  }

  // --- Keeping a conversation ----------------------------------------------

  function chatTitle() {
    var first = chatTurns.filter(function (turn) { return turn.role === "user"; })[0];
    var text = first ? first.content : chatPage ? chatPage.citation : chatTurns.length ? chatTurns[0].content : "";
    text = text.replace(/\s+/g, " ").trim();
    return text.length > 70 ? text.slice(0, 70) + "…" : text || t(locale, "chat.heading");
  }

  function keepChat() {
    if (!chatSavedId) chatSavedId = "chat|" + Date.now();
    return savedPut({
      id: chatSavedId, kind: "chat", kept: true, savedAt: Date.now(), title: chatTitle(),
      data: { turns: chatTurns, groups: chatGroups, page: chatPage, selection: chatSelectionText },
    });
  }

  // Once kept, the button only says so (a second tap must not delete the chat); a kept chat is removed
  // from the saved list.
  function syncChatSaveButton() {
    var kept = Boolean(chatSavedId);
    chatSaveBtn.setAttribute("aria-pressed", kept ? "true" : "false");
    chatSaveBtn.textContent = t(locale, kept ? "chat.saved" : "chat.save");
    chatSaveBtn.disabled = kept || !chatTurns.length;
  }

  // "Saved chats (3)": how many are kept, so a saved chat is seen to have been added.
  function syncChatSavedCount() {
    savedAll().then(function (items) {
      var count = items.filter(function (item) { return item.kind === "chat" && item.kept; }).length;
      chatSavedToggle.textContent = t(locale, "chat.savedList") + (count ? " (" + count + ")" : "");
    }).catch(function () {});
  }

  chatSaveBtn.addEventListener("click", function () {
    if (chatSavedId) return;
    keepChat().then(function () {
      syncChatSaveButton();
      syncChatSavedCount();
      toast(t(locale, "chat.savedToast"), 3500);
    }).catch(function () {
      chatSaveBtn.textContent = "!"; // not kept: the browser refused the write
    });
  });

  function restoreChat(item) {
    exitChatSelect();
    chatExternalWrap.hidden = true;
    var data = item.data;
    chatSavedId = item.id;
    chatTurns = data.turns;
    chatGroups = data.groups;
    chatPage = data.page;
    chatSelectionText = data.selection;
    chatMessagesEl.innerHTML = "";
    showChatQuote();
    chatTurns.forEach(function (turn) {
      chatMessagesEl.appendChild(turn.role === "user" ? chatBubble("user", turn.content) : assistantBubble(turn.content));
    });
    chatSavedEl.hidden = true;
    chatMessagesEl.hidden = false;
    syncChatSaveButton();
    scrollChatToEnd();
  }

  // One saved chat as a row of its own: the first question, then its date and length. The chat open
  // now is marked, and a delete needs a second tap.
  function savedChatRow(item) {
    var row = el("div", "reader-saved-row chat-saved-row");
    row.classList.toggle("chat-saved-current", item.id === chatSavedId);
    var opener = el("button", "reader-saved-open chat-saved-open");
    opener.type = "button";
    opener.appendChild(el("span", "chat-saved-title", item.title));
    var meta = [];
    if (item.id === chatSavedId) meta.push(t(locale, "chat.current"));
    if (item.savedAt) meta.push(new Date(item.savedAt).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }));
    meta.push(t(locale, "chat.messageCount", { n: item.data.turns.length }));
    opener.appendChild(el("span", "chat-saved-meta", meta.join(" · ")));
    opener.addEventListener("click", function () { restoreChat(item); });
    var remove = el("button", "reader-saved-remove chat-saved-remove", "✕");
    remove.type = "button";
    remove.setAttribute("aria-label", t(locale, "reader.delete"));
    remove.addEventListener("click", function () {
      if (!remove.classList.contains("chat-saved-sure")) {
        remove.classList.add("chat-saved-sure");
        remove.textContent = t(locale, "chat.deleteSure");
        setTimeout(function () {
          remove.classList.remove("chat-saved-sure");
          remove.textContent = "✕";
        }, 4000);
        return;
      }
      savedDelete(item.id).then(function () {
        if (chatSavedId === item.id) { chatSavedId = null; syncChatSaveButton(); }
        renderSavedChats();
        syncChatSavedCount();
      }).catch(function () { remove.textContent = "!"; });
    });
    row.appendChild(opener);
    row.appendChild(remove);
    return row;
  }

  // The newest rows show, as many as the "rows to show" setting says; the rest wait behind a button.
  function renderSavedChats() {
    savedAll().then(function (items) {
      var chats = items.filter(function (item) { return item.kind === "chat" && item.kept; });
      chats.sort(function (a, b) { return b.savedAt - a.savedAt; });
      chatSavedEl.textContent = "";
      chatSavedEl.appendChild(el("p", "reader-saved-heading", t(locale, chats.length ? "chat.savedCount" : "chat.savedEmpty", { n: chats.length })));
      appendLimited(chatSavedEl, chats.map(savedChatRow), "chats", renderSavedChats);
    }).catch(function () {});
  }

  chatSavedToggle.addEventListener("click", function () {
    chatSavedEl.hidden = !chatSavedEl.hidden;
    chatMessagesEl.hidden = !chatSavedEl.hidden;
    if (!chatSavedEl.hidden) renderSavedChats();
  });

  function sendChatMessage() {
    var question = chatInput.value.trim();
    if (!question || !chatOpen || chatSendBtn.disabled) return;

    var userBubble = chatBubble("user", question);
    chatMessagesEl.appendChild(userBubble);
    chatInput.value = "";
    autosizeTextarea(chatInput);
    chatSendBtn.disabled = true;

    var pending = chatBubble("assistant", t(locale, "chat.thinking"));
    pending.classList.add("ai-chat-bubble-pending");
    chatMessagesEl.appendChild(pending);
    scrollChatToEnd();

    // Sent, not yet committed to chatTurns: only a successful reply is, so a failed question
    // can be retried without being duplicated in the history.
    var turnsForRequest = chatTurns.concat([{ role: "user", content: question }]);

    var answered = chatGroups
      ? requestAnalysis(chatGroups, turnsForRequest)
      : requestChat(chatPage, chatSelectionText, turnsForRequest);
    answered
      .then(function (answer) {
        pending.remove();
        chatMessagesEl.appendChild(assistantBubble(answer));
        chatTurns = turnsForRequest.concat([{ role: "assistant", content: answer }]);
        if (chatSavedId) keepChat().catch(function () {});
        syncChatSaveButton();
      })
      .catch(function (err) {
        pending.remove();
        showChatError(err, question, userBubble);
      })
      .then(function () {
        chatSendBtn.disabled = false;
        scrollChatToEnd();
      });
  }

  chatInput.addEventListener("input", function () {
    autosizeTextarea(chatInput);
  });
  // Enter sends (a textarea does not submit its form on Enter); Shift+Enter inserts a newline.
  chatInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendChatMessage();
    }
  });
  chatSendBtn.addEventListener("click", sendChatMessage);
  document.getElementById("chat-btn").addEventListener("click", function () { openChat(); });

  // --- Install (Add to Home Screen) ---------------------------------------
  // The rows and the bar are static/install-offer.js; here are the words by hand, and what differs in this app.

  var installOffer = null;

  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  }

  function openInstallHelp() {
    installHint.textContent = t(locale, isIOS() ? "install.iosHint" : "install.genericHint");
    document.getElementById("install-help-dialog").showModal();
  }

  installOffer = window.InstallOffer.create({
    storage: function () { return localStorage; },
    key: "pasuk-leshem:install-offer",
    // The installed app and the browser share this storage on Android. The packaged app sets it too.
    installedKey: "pasuk-leshem:installed",
    inside: isStandalone() || !!window.DEVICE_ANSWER,
    howKey: isIOS() ? "install.howIos" : "install.how",
    help: openInstallHelp,
    apps: document.getElementById("settings-apps"),
    text: function (key) { return t(locale, key); },
  });

  // --- Searching -------------------------------------------------------------

  /*
   * Back to a blank page, and to the bare URL.
   *
   * A search puts its query in the hash so results can be shared and the back
   * button steps between them -- which also means the URL stays "dirty" after
   * one, and reloading or bookmarking re-runs the old search. Clearing drops
   * the hash with replaceState rather than pushState, so it tidies the address
   * bar without adding a history entry of its own (pressing Back still returns
   * to the previous search rather than to an empty page you just left).
   */
  // `refocus === false` is for callers (a tab switch) that must not raise the
  // phone keyboard; the clear button itself still returns focus to the box.
  function clearSearch(refocus) {
    if (inFlight) {
      inFlight.abort();
      inFlight = null;
    }
    input.value = "";
    lastSearchData = null;
    lastSearchQuery = "";
    searchShowingSaved = false;
    syncSearchSaveButton();
    results.innerHTML = "";
    results.setAttribute("aria-busy", "false");
    submit.disabled = false;
    // The held-back verses were keyed by groups that no longer exist.
    pending = Object.create(null);
    searchHash = "";
    history.replaceState(null, "", location.pathname + location.search);
    syncClearButton();
    if (refocus !== false) focusWhereTypingIsLikely(input);
  }

  // Only offered when there is something to clear, so it never sits there as
  // dead weight on a first visit.
  function syncClearButton() {
    clearBtn.hidden = !input.value && !results.firstChild;
  }

  // The query lives in the URL hash, so results are shareable and the back
  // button moves between searches. "#q=" is a name search (and always was, so
  // old links keep working); "#t=" is a text search, with "&any=1" when the
  // words may appear in any order.
  function toHash(query) {
    if (mode === "name") return "#q=" + encodeURIComponent(query);
    return "#t=" + encodeURIComponent(query) + (anyOrder ? "&any=1" : "");
  }

  function fromHash() {
    var match = /^#q=(.*)$/.exec(location.hash);
    var state = null;
    if (match) state = { mode: "name", query: match[1], anyOrder: false };
    match = /^#t=([^&]*)(&any=1)?$/.exec(location.hash);
    if (match) state = { mode: "text", query: match[1], anyOrder: Boolean(match[2]) };
    if (!state) return null;
    try {
      state.query = decodeURIComponent(state.query);
    } catch (err) {
      return null; // a mangled link is treated as no link
    }
    return state;
  }

  function searchPath(query) {
    if (mode === "name") return "/api/search?names=" + encodeURIComponent(query);
    var path = "/api/phrase?q=" + encodeURIComponent(query) + "&ordered=" + (anyOrder ? "false" : "true");
    if (searchLang() === "en") return path + "&lang=en" + (searchScope ? "&scope=" + encodeURIComponent(searchScope) : "");
    var wanted = sourcesToSearch();
    if (wanted.length) path += "&sources=" + wanted.map(function (source) { return source.id; }).join(",");
    if (wanted.length) path += "&before=" + contextBefore + "&after=" + contextAfter;
    if (searchScope) path += "&scope=" + encodeURIComponent(searchScope);
    return path;
  }

  // A phone's keyboard comes up whenever a field is focused, so a field is focused for the visitor only
  // where they have a pointer to type with.
  function focusWhereTypingIsLikely(field) {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    field.focus();
  }

  function runSearch(query, pushHash) {
    query = (query || "").trim();
    if (!query) {
      toast(t(locale, "search.emptyQuery"));
      input.focus();
      return;
    }

    input.value = query;
    showView("search");
    searchHash = toHash(query);
    if (pushHash !== false) {
      if (location.hash !== searchHash) history.pushState(null, "", searchHash);
    }

    if (inFlight) inFlight.abort();
    var controller = new AbortController();
    inFlight = controller;
    searchShowingSaved = false;

    submit.disabled = true;
    results.setAttribute("aria-busy", "true");
    renderSkeleton();
    var disarmWaking = armWaking();

    apiFetch(searchPath(query), { signal: controller.signal })
      .then(function (response) {
        // A server that predates /api/phrase answers 404 with a body that is not
        // this API's error shape (or not JSON at all), so a failed parse is
        // treated as an empty body rather than thrown.
        return response.json().catch(function () { return {}; }).then(function (body) {
          if (!response.ok) {
            var unavailable = response.status === 404 && mode === "text" ? t(locale, "error.textUnavailable") : null;
            var message = (body.code && t(locale, "error.code." + body.code)) || body.error || unavailable || t(locale, "error.generic");
            throw new Error(message);
          }
          return body;
        });
      })
      .then(function (data) {
        lastSearchData = data;
        lastSearchQuery = query;
        lastSearchMode = mode;
        lastSearchAnyOrder = anyOrder;
        lastSearchLang = data.query && data.query.lang === "en" ? "en" : "he";
        render(data);
        if (data.offline) results.insertBefore(notice(t(locale, "offline.title"), t(locale, "offline.search"), "empty"), results.firstChild);
        rememberRecentSearch();
        syncSearchSaveButton();
        results.scrollIntoView({ behavior: "smooth", block: "start" });
      })
      .catch(function (error) {
        if (error.name === "AbortError") return; // superseded by a newer search
        lastSearchData = null;
        syncSearchSaveButton();
        results.innerHTML = "";
        results.appendChild(errorNotice(error));
      })
      .then(function () {
        if (inFlight === controller) {
          inFlight = null;
          submit.disabled = false;
          results.setAttribute("aria-busy", "false");
        }
        disarmWaking();
        syncClearButton();
      });
  }

  // --- Tap a word to search it ---------------------------------------------------
  //
  // A verse in the results can be tapped: the word under the finger is searched
  // as text, with its niqqud, so there is no need to type vowels. The verse's DOM
  // is left as the server's highlights built it (text nodes split around
  // <mark>), so the tapped point is mapped back to an offset in the verse's
  // plain text instead of wrapping every word in its own element.

  // Letters and niqqud. Maqaf, paseq and sof pasuq are left out, so they end a word.
  var WORD_CHAR = /[\u05D0-\u05EA\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/;
  // Cantillation: shown in the verse, not typed into the search box.
  var CANTILLATION = /[\u0591-\u05AF\u05BD\u05C0\u05C3-\u05C6]/g;

  function caretAt(x, y) {
    if (document.caretPositionFromPoint) {
      var pos = document.caretPositionFromPoint(x, y);
      return pos ? { node: pos.offsetNode, offset: pos.offset } : null;
    }
    if (document.caretRangeFromPoint) {
      var range = document.caretRangeFromPoint(x, y);
      return range ? { node: range.startContainer, offset: range.startOffset } : null;
    }
    return null;
  }

  function textOffsetIn(container, node, offset) {
    if (node.nodeType !== Node.TEXT_NODE || !container.contains(node)) return -1;
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    var before = 0;
    while (walker.nextNode()) {
      if (walker.currentNode === node) return before + offset;
      before += walker.currentNode.nodeValue.length;
    }
    return -1;
  }

  function wordAt(text, offset) {
    var start = offset;
    var end = offset;
    while (start > 0 && WORD_CHAR.test(text.charAt(start - 1))) start--;
    while (end < text.length && WORD_CHAR.test(text.charAt(end))) end++;
    return text.slice(start, end);
  }

  function searchTappedWord(word) {
    if (mode !== "text") {
      mode = "text";
      applyStaticTranslations();
    }
    anyOrder = false;
    anyOrderBox.checked = false;
    runSearch(word);
  }

  results.addEventListener("click", function (event) {
    var verse = event.target.closest(".verse");
    if (!verse) return;
    var selection = window.getSelection();
    if (selection && !selection.isCollapsed) return; // selecting text to copy, not tapping
    var caret = caretAt(event.clientX, event.clientY);
    if (!caret) return;
    var at = textOffsetIn(verse, caret.node, caret.offset);
    if (at < 0) return;
    var word = wordAt(verse.textContent, at).replace(CANTILLATION, "");
    if (word) searchTappedWord(word);
  });

  // --- Niqqud keys -----------------------------------------------------------
  //
  // Most keyboards have no easy way to type vowels, so the text mode offers a
  // row of keys that insert one at the caret, after the letter just typed. The
  // names are the Hebrew terms and are not translated, like the verse text. The
  // server normalizes the order of marks on a letter, so a dagesh typed before
  // or after a vowel finds the same verses.

  // [text to insert, key suffix of its `niqqud.name.*` label in i18n.js, true if it is a letter with its mark]
  var NIQQUD_KEYS = [
    ["\u05B0", "B0"], ["\u05B1", "B1"], ["\u05B2", "B2"], ["\u05B3", "B3"],
    ["\u05B4", "B4"], ["\u05B5", "B5"], ["\u05B6", "B6"], ["\u05B7", "B7"],
    ["\u05B8", "B8"], ["\u05B9", "B9"], ["\u05BB", "BB"], ["\u05BC", "BC"],
    ["\u05C1", "C1"], ["\u05C2", "C2"],
    // A vav with its mark: the shuruk and the full holam are no mark of their own.
    ["\u05D5\u05BC", "SH", true], ["\u05D5\u05B9", "HM", true],
  ];
  var DOTTED_CIRCLE = "\u25CC";
  var niqqudNames = [];

  NIQQUD_KEYS.forEach(function (key) {
    var button = el("button", "niqqud-key");
    button.type = "button";
    button.dataset.mark = key[0];
    button.appendChild(el("span", "niqqud-glyph", key[2] ? key[0] : DOTTED_CIRCLE + key[0]));
    var name = el("span", "niqqud-name");
    button.appendChild(name);
    niqqudNames.push([button, name, key[1]]);
    niqqudPad.appendChild(button);
  });

  // The mark's name is shown under it, so a key is never only a shape to guess.
  function labelNiqqudKeys() {
    niqqudNames.forEach(function (entry) {
      var label = t(locale, "niqqud.name." + entry[2]);
      entry[1].textContent = label;
      entry[0].title = label;
      entry[0].setAttribute("aria-label", label);
    });
  }

  function setNiqqudPadOpen(open) {
    niqqudPad.hidden = !open;
    niqqudToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function insertAtCaret(text) {
    var start = input.selectionStart == null ? input.value.length : input.selectionStart;
    var end = input.selectionEnd == null ? start : input.selectionEnd;
    input.value = input.value.slice(0, start) + text + input.value.slice(end);
    input.setSelectionRange(start + text.length, start + text.length);
    input.focus();
    syncClearButton();
  }

  niqqudToggle.addEventListener("click", function () {
    setNiqqudPadOpen(niqqudPad.hidden);
  });

  // Pressing a key must not take focus from the box, or the caret (and on a
  // phone the keyboard) would be lost with every vowel.
  niqqudPad.addEventListener("mousedown", function (event) {
    event.preventDefault();
  });

  niqqudPad.addEventListener("click", function (event) {
    var key = event.target.closest(".niqqud-key");
    if (key) insertAtCaret(key.dataset.mark);
  });

  // --- Wiring ----------------------------------------------------------------

  clearBtn.addEventListener("click", clearSearch);

  // Keeps the button in step while typing, not just after a search.
  input.addEventListener("input", syncClearButton);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    input.blur(); // dismisses the on-screen keyboard so results are visible
    runSearch(input.value);
  });

  function onChipClick(event) {
    var chip = event.target.closest(".chip");
    if (chip) runSearch(chip.dataset.q);
  }
  examplesName.addEventListener("click", onChipClick);
  examplesText.addEventListener("click", onChipClick);

  /*
   * Switching what the box means. Whatever is on screen belongs to the other
   * mode (a name in the box is not a phrase, and its results are not a
   * phrase's), so the search is cleared rather than reinterpreted.
   */
  function setMode(next) {
    if (next === mode) return;
    mode = next;
    clearSearch(false);
    applyStaticTranslations();
  }

  modeSwitch.addEventListener("click", function (event) {
    var button = event.target.closest(".mode-btn");
    if (button) setMode(button.dataset.mode);
  });

  // Re-run in place only when there is a text result to change.
  function searchChoicesChanged() {
    saveSearchChoices();
    syncSearchOptions();
    if (lastSearchData && lastSearchMode === "text") runSearch(input.value);
  }

  function scopeOption(value, label) {
    var option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  }

  function sectionName(section) {
    return SECTION_KEYS[section] ? t(locale, SECTION_KEYS[section]) : section;
  }

  // "The whole Tanakh", the three sections, then every book under its section.
  function populateScope() {
    scopeSelect.textContent = "";
    scopeSelect.appendChild(scopeOption("", t(locale, "scope.all")));
    var sections = [];
    readerBooks.forEach(function (book) {
      if (sections.indexOf(book.section) === -1) sections.push(book.section);
    });
    sections.forEach(function (section) {
      scopeSelect.appendChild(scopeOption(section, sectionName(section)));
    });
    sections.forEach(function (section) {
      var group = document.createElement("optgroup");
      group.label = sectionName(section);
      readerBooks.forEach(function (book) {
        if (book.section === section) group.appendChild(scopeOption(book.he, book[locale] || book.he));
      });
      scopeSelect.appendChild(group);
    });
    var known = Array.prototype.some.call(scopeSelect.options, function (option) {
      return option.value === searchScope;
    });
    if (!known) searchScope = ""; // a saved book this server no longer has
    scopeSelect.value = searchScope;
  }

  function populateSources() {
    sourcesList.innerHTML = "";
    var shown = sourcesToSearch();
    searchSources.forEach(function (source) {
      var label = el("label", "source-option");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.checked = chosenSources === null || chosenSources.indexOf(source.id) !== -1;
      box.addEventListener("change", function () {
        var ticked = chosenSources === null ? searchSources.map(function (each) { return each.id; }) : chosenSources;
        chosenSources = ticked.filter(function (id) { return id !== source.id; });
        if (box.checked) chosenSources.push(source.id);
        searchChoicesChanged();
      });
      label.appendChild(box);
      label.appendChild(hebrewSpan("span", null, source[locale] || source.he));
      sourcesList.appendChild(label);
    });
    sourcesSummary.textContent = t(locale, "sources.which", {
      n: I18N.formatNumber(locale, lookIn === "both" ? shown.length : 0),
      total: I18N.formatNumber(locale, searchSources.length),
    });
  }

  // The scope, "verses or also commentaries", and which commentaries: text mode only, and only
  // once /api/books has said which books there are and which sources the server offers.
  // Outside Hebrew, a text search can look in the English translation instead of the Hebrew
  // (`lang=en` on /api/phrase); commentaries are not searched then. Hebrew | English is chosen
  // above the scope.
  var SEARCH_LANG_KEY = "pasuk-leshem:search-lang";

  function searchLangAvailable() {
    return locale !== "he" && mode === "text";
  }

  function searchLang() {
    if (!searchLangAvailable()) return "he";
    try {
      var stored = localStorage.getItem(SEARCH_LANG_KEY);
      if (stored === "he" || stored === "en") return stored;
    } catch (err) { /* storage blocked: the default stands */ }
    return "en";
  }

  function forgetSearchLang() {
    try {
      localStorage.removeItem(SEARCH_LANG_KEY);
    } catch (err) { /* nothing to forget */ }
  }

  function syncSearchLang() {
    searchLangField.hidden = !searchLangAvailable();
    var lang = searchLang();
    searchLangSwitch.textContent = "";
    if (searchLangAvailable()) {
      var group = el("div", "text-lang-switch");
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", t(locale, "searchLang.label"));
      [["he", "עברית"], ["en", "English"]].forEach(function (option) {
        var button = el("button", "text-lang-btn", option[1]);
        button.type = "button";
        button.classList.toggle("active", lang === option[0]);
        button.setAttribute("aria-pressed", lang === option[0] ? "true" : "false");
        button.addEventListener("click", function () {
          if (searchLang() === option[0]) return;
          try { localStorage.setItem(SEARCH_LANG_KEY, option[0]); } catch (err) { /* not remembered */ }
          syncSearchLang();
          syncSearchOptions();
          if (lastSearchData && lastSearchMode === "text") runSearch(input.value);
        });
        group.appendChild(button);
      });
      searchLangSwitch.appendChild(group);
    }
    var english = lang === "en";
    input.setAttribute("dir", english ? "ltr" : "rtl");
    if (mode === "text") {
      input.placeholder = english ? t(locale, "search.placeholderEn") : t(locale, "search.placeholder.text");
    }
    niqqudBox.hidden = english;
    examplesText.hidden = mode !== "text" || english;
  }

  function syncSearchOptions() {
    var ready = mode === "text" && Array.isArray(readerBooks);
    scopeField.hidden = !ready;
    var verses = searchLang() === "en"; // commentaries are searched in Hebrew only
    lookInField.hidden = !ready || !searchSources.length || verses;
    sourcesBox.hidden = !ready || !searchSources.length || lookIn !== "both" || verses;
    contextControls.hidden = sourcesBox.hidden;
    if (!ready) return;
    populateScope();
    lookInSelect.value = lookIn;
    populateSources();
  }

  // /api/books is otherwise fetched when the reader first opens, so text mode asks for it. A
  // server that cannot answer (asleep, offline) just shows no controls: the search still works.
  function loadSearchOptions() {
    ensureReaderBooks().then(syncSearchOptions, function () { /* no controls without the list */ });
  }

  scopeSelect.addEventListener("change", function () {
    searchScope = scopeSelect.value;
    searchChoicesChanged();
  });

  // The words of a commentary shown either side of a match; the stepper shows the saved value.
  function wireStepper(containerId, get, set) {
    var container = document.getElementById(containerId);
    var output = container.querySelector(".stepper-value");
    output.textContent = String(get());
    container.querySelectorAll(".stepper-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        set(Math.max(0, Math.min(50, get() + parseInt(button.dataset.step, 10))));
        output.textContent = String(get());
        searchChoicesChanged();
      });
    });
  }

  wireStepper("stepper-before", function () { return contextBefore; }, function (v) { contextBefore = v; });
  wireStepper("stepper-after", function () { return contextAfter; }, function (v) { contextAfter = v; });

  lookInSelect.addEventListener("change", function () {
    lookIn = lookInSelect.value;
    searchChoicesChanged();
  });

  anyOrderBox.addEventListener("change", function () {
    anyOrder = anyOrderBox.checked;
    // Re-run in place only when there is a result to change.
    if (lastSearchData) runSearch(input.value);
  });

  // --- Reader ------------------------------------------------------------
  //
  // One chapter of the Tanakh read straight through (GET /api/chapter), with Rashi
  // on the verses he wrote on. The chapter being read is in the hash
  // (#/read/<book>/<chapter>[/<verse>]), so it can be linked to and the back button
  // steps between chapters; the last chapter read is remembered, and the Read tab
  // reopens it.

  var READER_POSITION_KEY = "pasuk-leshem:reader-position";
  var READER_COMMENTARIES_KEY = "pasuk-leshem:reader-commentaries";
  // Before there were several commentaries this was one on/off switch for Rashi.
  var READER_RASHI_KEY = "pasuk-leshem:reader-rashi";

  var viewTabs = document.getElementById("view-tabs");
  var readerEl = document.getElementById("reader");
  var readerBookSelect = document.getElementById("reader-book");
  var readerChapterSelect = document.getElementById("reader-chapter");
  var readerCommentariesEl = document.getElementById("reader-commentaries");
  var readerCommentariesPanel = document.getElementById("reader-commentaries-panel");
  var readerPageEl = document.getElementById("reader-page");
  var readerCitationEl = document.getElementById("reader-citation");
  var readerToolsEl = document.getElementById("reader-tools");
  var readerSaveBtn = document.getElementById("reader-save");
  var readerDownloadBtn = document.getElementById("reader-download");
  var readerShareBtn = document.getElementById("reader-share");
  var readerSavedEl = document.getElementById("reader-saved");
  var readerSavedPanel = document.getElementById("reader-saved-panel");

  // GET /api/books, loaded the first time the reader opens.
  var readerBooks = null;
  var readerPosition = null; // {book, chapter, verse?, to?} being shown
  var readerRange = null; // {book, from, to} verses to highlight, across the chapters it spans
  var readerGood = null; // the last position that loaded, to fall back to when one does not
  var readerData = null; // the last /api/chapter response, kept to redraw on a language switch
  var readerRequest = 0; // a slower, older response never replaces a newer one
  var readerRender = 0; // likewise for a commentary that answers after the page was redrawn
  var readerCommentaries = []; // GET /api/books's commentaries, besides Rashi
  var readerCommentaryCache = {};
  var readerShowingSaved = false; // the page on screen is a copy kept on the device

  function loadReaderPosition() {
    try {
      var stored = JSON.parse(localStorage.getItem(READER_POSITION_KEY));
      if (stored && typeof stored.book === "string" && Number.isInteger(stored.chapter) && stored.chapter >= 1) {
        return { book: stored.book, chapter: stored.chapter };
      }
    } catch (err) {
      /* private browsing, or a value that is not JSON -- start at the beginning */
    }
    return null;
  }

  function saveReaderPosition(position) {
    try {
      localStorage.setItem(READER_POSITION_KEY, JSON.stringify({ book: position.book, chapter: position.chapter }));
    } catch (err) {
      /* the Read tab just opens at the beginning next visit */
    }
  }

  // Which commentaries the visitor ticked, by id. The old single Rashi switch is read
  // once if the new choice has not been saved yet.
  function loadReaderCommentaryChoice() {
    try {
      var stored = JSON.parse(localStorage.getItem(READER_COMMENTARIES_KEY));
      if (Array.isArray(stored)) {
        return stored.filter(function (id) { return typeof id === "string"; });
      }
      return localStorage.getItem(READER_RASHI_KEY) === "0" ? [] : ["rashi"];
    } catch (err) {
      return ["rashi"];
    }
  }

  function saveReaderCommentaryChoice(ids) {
    try {
      localStorage.setItem(READER_COMMENTARIES_KEY, JSON.stringify(ids));
    } catch (err) {
      /* the choice holds until the page is reloaded */
    }
  }

  var readerCommentaryChoice = loadReaderCommentaryChoice();

  // --- Saved chapters ----------------------------------------------------
  //
  // A chapter the visitor saves, and the last few they read, are kept in this
  // browser's IndexedDB (never sent anywhere) with the commentaries that were loaded
  // for them, so they open again with no connection. Where IndexedDB is not available
  // (some private windows) the save controls are hidden and the Read tab works as before.

  var SAVED_DB_NAME = "pasuk-leshem";
  var SAVED_STORE = "saved";
  var RECENT_LIMIT_KEY = "pasuk-leshem:recent-limit";
  var RECENT_LIMIT_DEFAULT = 10;

  var COUNT_MIN = 1;
  var COUNT_MAX = 500;

  // A saved count setting: a whole number from COUNT_MIN to COUNT_MAX, else the default.
  function readCount(key) {
    try {
      var chosen = Number(localStorage.getItem(key));
      return Number.isInteger(chosen) && chosen >= COUNT_MIN && chosen <= COUNT_MAX ? chosen : RECENT_LIMIT_DEFAULT;
    } catch (err) {
      return RECENT_LIMIT_DEFAULT; // private browsing: the default holds
    }
  }

  function saveCount(key, count) {
    try {
      localStorage.setItem(key, String(count));
    } catch (err) {
      /* the choice holds until the page is reloaded */
    }
  }

  var COUNT_PRESETS = [5, 10, 20, 50];

  // A count to set: tap one of the usual counts, or "other" and type a whole number into the box.
  // `choose(count)` runs only with a valid whole number; anything else is flagged and not saved.
  function mountCountSetting(field, current, choose) {
    var row = el("div", "lang-switch");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", field.getAttribute("aria-label"));
    row.dataset.i18nAriaLabel = field.dataset.i18nAriaLabel;
    field.before(row);

    function choice(label, onClick) {
      var button = el("button", "lang-btn", label);
      button.type = "button";
      button.addEventListener("click", onClick);
      row.appendChild(button);
      return button;
    }

    var presets = COUNT_PRESETS.map(function (count) {
      return choice(String(count), function () {
        field.value = String(count);
        field.setCustomValidity("");
        showChosen(false);
        choose(count);
      });
    });
    var other = choice(t(locale, "settings.countOther"), function () {
      showChosen(true);
      field.focus();
    });
    other.dataset.i18n = "settings.countOther";

    function showChosen(typed) {
      typed = typed || presets.every(function (button) { return button.textContent !== field.value; });
      presets.concat(other).forEach(function (button) {
        var chosen = button === other ? typed : !typed && button.textContent === field.value;
        button.classList.toggle("active", chosen);
        button.setAttribute("aria-pressed", chosen ? "true" : "false");
      });
      field.hidden = !typed;
    }

    field.value = String(current);
    showChosen(false);
    field.addEventListener("change", function () {
      var count = Number(field.value);
      var valid = field.value !== "" && Number.isInteger(count) && count >= COUNT_MIN && count <= COUNT_MAX;
      field.setCustomValidity(valid ? "" : t(locale, "settings.countCustomLabel"));
      if (valid) choose(count);
      else field.reportValidity();
    });
  }

  // How many of the merely recent items (pages and searches, each) are kept; set in the settings.
  function recentLimit() {
    return readCount(RECENT_LIMIT_KEY);
  }
  var AHEAD_LIMIT = 40; // chapters of the weeks ahead kept ready on the device
  var savedDbPromise = null;
  var savingNow = false; // a save or un-save is in progress

  function savedDb() {
    if (savedDbPromise) return savedDbPromise;
    savedDbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error("no indexedDB"));
        return;
      }
      var open = indexedDB.open(SAVED_DB_NAME, 1);
      open.onupgradeneeded = function () {
        open.result.createObjectStore(SAVED_STORE, { keyPath: "id" });
      };
      open.onsuccess = function () { resolve(open.result); };
      open.onerror = function () { reject(open.error); };
    });
    return savedDbPromise;
  }

  function savedRequest(mode, run) {
    return savedDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var transaction = db.transaction(SAVED_STORE, mode);
        var request = run(transaction.objectStore(SAVED_STORE));
        transaction.oncomplete = function () { resolve(request && request.result); };
        transaction.onerror = function () { reject(transaction.error); };
        transaction.onabort = function () { reject(transaction.error); };
      });
    });
  }

  function savedAll() {
    return savedRequest("readonly", function (store) { return store.getAll(); });
  }

  // The page kept on this device under an id, or null: a saved one, or one read lately.
  function keptCopy(id) {
    return savedRequest("readonly", function (store) { return store.get(id); })
      .then(function (item) { return item || null; }, function () { return null; });
  }

  function savedPut(item) {
    return savedRequest("readwrite", function (store) { return store.put(item); }).then(function (result) {
      if (drive) drive.changed();
      return result;
    });
  }

  // A kept item the visitor removes is told to Drive as a deletion. Nothing else is: an item that is
  // only missing here (the browser dropped this site's storage) comes back from Drive.
  function driveDeleted(id) {
    if (drive) drive.markDeleted(id);
  }

  function savedDelete(id) {
    var wasKept = false;
    return savedRequest("readwrite", function (store) {
      var read = store.get(id);
      read.onsuccess = function () {
        wasKept = Boolean(read.result && read.result.kept);
        store["delete"](id);
      };
      return read;
    }).then(function (result) {
      if (wasKept) driveDeleted(id);
      if (drive) drive.changed();
      return result;
    });
  }

  function savedKey(data) {
    return data.book.he + "|" + data.chapter;
  }

  // One commentary on one chapter, in the language the page is read in.
  function commentaryCacheKey(id, data) {
    return id + "|" + data.book.he + "|" + data.chapter + (locale === "he" ? "" : "|en");
  }

  // The commentaries loaded so far for this chapter, to keep beside it.
  function loadedCommentariesFor(data) {
    var found = {};
    readerCommentaryList().forEach(function (commentary) {
      var cached = readerCommentaryCache[commentaryCacheKey(commentary.id, data)];
      if (cached) found[commentary.id] = cached;
    });
    return found;
  }

  // One chapter as it is kept: `kept` is true for one the visitor saved, false for one
  // only remembered as recently read.
  function savedItem(data, kept) {
    var loaded = loadedCommentariesFor(data);
    return {
      id: savedKey(data),
      kind: "chapter",
      kept: kept,
      title: data.ref,
      savedAt: Date.now(),
      data: data,
      commentaries: loaded,
      commentaryList: readerCommentaryList().filter(function (commentary) { return loaded[commentary.id]; }),
    };
  }

  // The newer commentaries over the ones already kept, so reading a saved page again can
  // only add to its saved copy.
  function mergedCommentaries(kept, loaded) {
    var merged = {};
    Object.keys(kept || {}).forEach(function (id) { merged[id] = kept[id]; });
    Object.keys(loaded || {}).forEach(function (id) { merged[id] = loaded[id]; });
    return merged;
  }

  // Forget the oldest of the merely recent chapters, and of the merely recent searches, past
  // the chosen limit of each.
  function pruneRecent() {
    return savedRequest("readwrite", function (store) {
      var all = store.getAll();
      all.onsuccess = function () {
        ["chapter", "search"].forEach(function (kind) {
          var recent = all.result.filter(function (item) { return !item.kept && !item.ahead && (item.kind || "chapter") === kind; });
          recent.sort(function (a, b) { return b.savedAt - a.savedAt; });
          recent.slice(recentLimit()).forEach(function (old) { store.delete(old.id); });
        });
      };
      return all;
    });
  }

  // Ask the browser once not to clear this site's stored pages when it is short of space. It may
  // refuse, or ask the visitor; asked once so a prompt is not repeated on every visit.
  var PERSIST_ASKED_KEY = "pasuk-leshem:storage-persist-asked";

  function askPersistentStorage() {
    if (!(navigator.storage && navigator.storage.persist)) return;
    try {
      if (localStorage.getItem(PERSIST_ASKED_KEY)) return;
      localStorage.setItem(PERSIST_ASKED_KEY, "1");
    } catch (err) {
      return; // no localStorage: nothing to remember the ask by, so none is made
    }
    navigator.storage.persist().catch(function () { /* the browser decides; reading is unaffected */ });
  }

  // The chapters of this week and the next, fetched in the background and kept as `ahead` items,
  // so a day's reading opens at once even when the server is asleep. A chapter the visitor has
  // read or saved is never replaced, and reading an ahead chapter makes it an ordinary recent one.
  function keepAhead(data) {
    return savedRequest("readwrite", function (store) {
      var read = store.get(savedKey(data));
      read.onsuccess = function () {
        if (!read.result) store.put(Object.assign(savedItem(data, false), { ahead: true }));
      };
      return read;
    });
  }

  function dropStaleAhead(wanted) {
    return savedRequest("readwrite", function (store) {
      var all = store.getAll();
      all.onsuccess = function () {
        all.result
          .filter(function (item) { return item.ahead && wanted.indexOf(item.id) === -1; })
          .forEach(function (item) { store.delete(item.id); });
      };
      return all;
    });
  }

  // `[{ book, chapter }, ...]` for every chapter the days of these weekly plans read.
  function weekChapters(plans) {
    var found = [];
    plans.forEach(function (plan) {
      plan.days.forEach(function (day) {
        for (var chapter = day.start.chapter; chapter <= day.end.chapter; chapter++) {
          found.push({ book: day.book, chapter: chapter });
        }
      });
    });
    return found;
  }

  // The Torah's chapters are also files served with the page (scripts/build_chapters.py), one a book,
  // named by the book's English name: the keep-ready run reads them first, so it needs no server.
  var STATIC_CHAPTER_BOOKS = {
    "בראשית": "Genesis",
    "שמות": "Exodus",
    "ויקרא": "Leviticus",
    "במדבר": "Numbers",
    "דברים": "Deuteronomy",
  };
  var shippedBooks = {};

  function loadShippedBook(english) {
    if (!shippedBooks[english]) {
      shippedBooks[english] = fetch("chapters/" + english + ".json").then(function (response) {
        if (!response.ok) throw new Error("chapter file " + response.status);
        return response.json();
      });
      shippedBooks[english].catch(function () { delete shippedBooks[english]; }); // tried again next time
    }
    return shippedBooks[english];
  }

  function fetchAheadChapter(item) {
    var english = STATIC_CHAPTER_BOOKS[item.book];
    var shipped = english
      ? loadShippedBook(english).then(function (book) {
        if (!book[item.chapter]) throw new Error("no chapter " + item.chapter + " in the file");
        return book[item.chapter];
      })
      : Promise.reject(new Error("no chapter file for " + item.book));
    return shipped.catch(function () {
      var params = new URLSearchParams({ book: item.book, chapter: String(item.chapter) });
      return apiFetch("/api/chapter?" + params.toString())
        .then(function (response) { if (!response.ok) throw new Error("chapter " + response.status); return response.json(); });
    });
  }

  function prefetchAheadChapters() {
    if (navigator.connection && navigator.connection.saveData) return Promise.resolve();
    var now = new Date();
    var nextWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
    return savedDb().then(function () { return Promise.all([loadShippedWeeks(), savedAll()]); }).then(function (loaded) {
      var plans = [now, nextWeek].map(function (date) { return loaded[0][weekStartOf(date)]; }).filter(Boolean);
      var wanted = weekChapters(plans).slice(0, AHEAD_LIMIT);
      var held = {};
      loaded[1].forEach(function (item) { held[item.id] = true; });
      var missing = wanted.filter(function (item) { return !held[item.book + "|" + item.chapter]; });
      return dropStaleAhead(wanted.map(function (item) { return item.book + "|" + item.chapter; })).then(function () {
        // One at a time: the server may be waking, and the reader's own request should not queue behind many.
        return missing.reduce(function (done, item) {
          return done.then(function () { return fetchAheadChapter(item).then(keepAhead); });
        }, Promise.resolve()).then(function () { if (missing.length) askPersistentStorage(); });
      });
    });
  }

  // A server that is still waking answers after the page's own patience has run out, so the keep-ready
  // run is tried again, a few times, while the page stays open.
  var AHEAD_RETRY_MS = [15000, 30000, 60000, 60000, 120000, 120000];

  function keepAheadReady(attempt) {
    prefetchAheadChapters().catch(function (error) {
      if (error && error.message === "no indexedDB") return; // nothing can be kept here: do not try again
      var wait = AHEAD_RETRY_MS[attempt];
      if (wait !== undefined) setTimeout(function () { keepAheadReady(attempt + 1); }, wait);
    });
  }

  mountCountSetting(document.getElementById("recent-limit"), recentLimit(), function (count) {
    saveCount(RECENT_LIMIT_KEY, count);
    // A smaller number forgets the oldest at once.
    pruneRecent().then(function () {
      renderSavedList();
      if (typeof renderSearchSavedList === "function") renderSearchSavedList();
    }).catch(function () { /* nothing to forget, or no storage */ });
  });

  // Remember the item just read. A saved one keeps its saved state, date and commentaries
  // (new ones are added); the read and the write are one transaction, so a save made at the
  // same moment is never undone.
  function rememberRecent(data) {
    savedRequest("readwrite", function (store) {
      var read = store.get(savedKey(data));
      read.onsuccess = function () {
        var existing = read.result;
        var item = savedItem(data, existing ? existing.kept : false);
        if (existing) {
          item.commentaries = mergedCommentaries(existing.commentaries, item.commentaries);
          item.commentaryList = existing.commentaryList.length > item.commentaryList.length
            ? existing.commentaryList : item.commentaryList;
          if (existing.kept) item.savedAt = existing.savedAt;
        }
        store.put(item);
      };
      return read;
    }).then(pruneRecent).then(renderSavedList).then(function () {
      if (drive) drive.changed();
    }).catch(function () { /* nothing is remembered; reading is unaffected */ });
  }

  // --- Progress: pages marked as finished ------------------------------------
  // Kept apart from the saved pages: a plain map of key -> ISO date in localStorage, so
  // marking a page done never touches what is saved or recently read.
  var DONE_STORAGE_KEY = "pasuk-leshem:done";
  var readerDoneBtn = document.getElementById("reader-done");
  var readerDoneLabel = document.getElementById("reader-done-label");

  function readDone() {
    try {
      var stored = JSON.parse(localStorage.getItem(DONE_STORAGE_KEY));
      return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch (err) {
      return {}; // private browsing, or a value that is not JSON: nothing is marked
    }
  }

  // How many times a page was learned: a map key -> count for 2 or more, kept next to the done mark; a
  // page that is done and has no count was learned once.
  var DONE_TIMES_KEY = "pasuk-leshem:done-times";
  var MAX_DONE_TIMES = 99;
  var DONE_SHADES = 5; // styles.css has a shade of the button for each
  var readerTimesEl = document.getElementById("reader-done-times");
  var readerTimesLabel = document.getElementById("reader-times-label");
  var readerTimesMinus = document.getElementById("reader-times-minus");
  var readerTimesPlus = document.getElementById("reader-times-plus");
  // The same controls again below the text, for marking the chapter at the end of the study.
  var readerDoneBottom = document.getElementById("reader-done-bottom");
  var readerDoneLabelBottom = document.getElementById("reader-done-label-bottom");
  var readerTimesBottom = {
    box: document.getElementById("reader-done-times-bottom"),
    label: document.getElementById("reader-times-label-bottom"),
    minus: document.getElementById("reader-times-minus-bottom"),
    plus: document.getElementById("reader-times-plus-bottom"),
  };

  function readDoneTimes() {
    try {
      var stored = JSON.parse(localStorage.getItem(DONE_TIMES_KEY));
      return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch (err) {
      return {};
    }
  }

  function writeDoneTimes(times) {
    try {
      localStorage.setItem(DONE_TIMES_KEY, JSON.stringify(times));
      if (drive) drive.changed();
      return true;
    } catch (err) {
      return false;
    }
  }

  // Marking a page learned again starts from once, whatever an earlier mark left behind.
  function forgetDoneTimes(key) {
    var times = readDoneTimes();
    if (times[key] === undefined) return;
    delete times[key];
    writeDoneTimes(times);
  }

  function doneTimesOf(key) {
    var count = readDoneTimes()[key];
    return Number.isInteger(count) && count > 1 ? Math.min(count, MAX_DONE_TIMES) : 1;
  }

  function adjustDoneTimes(step) {
    var weekDay = openWeekDay();
    if (weekDay) {
      setWeekTextTimes(weekDay, Math.max(1, weekTextTimes(weekDay) + step));
      return;
    }
    if (!readerData || !readDone()[savedKey(readerData)]) return;
    var key = savedKey(readerData);
    var next = Math.max(1, Math.min(MAX_DONE_TIMES, doneTimesOf(key) + step));
    var times = readDoneTimes();
    if (next === 1) delete times[key]; else times[key] = next;
    if (!writeDoneTimes(times)) toast(t(locale, "reader.saveFailed"));
    syncDoneButton();
  }

  readerTimesMinus.addEventListener("click", function () { adjustDoneTimes(-1); });
  readerTimesPlus.addEventListener("click", function () { adjustDoneTimes(1); });
  readerTimesBottom.minus.addEventListener("click", function () { adjustDoneTimes(-1); });
  readerTimesBottom.plus.addEventListener("click", function () { adjustDoneTimes(1); });

  // "Learned 3 times", with the number in the shade of the button.
  function showDoneTimes(label, count, shade) {
    if (count === 1) {
      label.textContent = t(locale, "reader.doneOnce");
      return;
    }
    var words = t(locale, "reader.doneTimes", { n: "|" }).split("|");
    var number = el("span", "done-count", String(count));
    number.dataset.times = shade;
    label.textContent = "";
    label.append(words[0], number, words[1]);
  }

  function drawDoneTimes(count) {
    var shade = String(Math.min(count, DONE_SHADES));
    [readerDoneBtn, readerDoneBottom].forEach(function (button) { button.dataset.times = shade; });
    [readerTimesLabel, readerTimesBottom.label].forEach(function (label) { showDoneTimes(label, count, shade); });
    readerTimesMinus.disabled = readerTimesBottom.minus.disabled = count <= 1;
    readerTimesPlus.disabled = readerTimesBottom.plus.disabled = count >= (openWeekDay() ? WEEK_TEXT_TIMES : MAX_DONE_TIMES);
  }

  function syncDoneTimes(learned) {
    readerTimesEl.hidden = !learned;
    readerTimesBottom.box.hidden = !learned;
    [readerDoneBtn, readerDoneBottom].forEach(function (button) { delete button.dataset.times; });
    if (!learned) return;
    var weekDay = openWeekDay();
    drawDoneTimes(weekDay ? weekTextTimes(weekDay) : doneTimesOf(savedKey(readerData)));
  }

  function syncDoneButton() {
    refreshPositionNote();
    readerDoneBtn.disabled = readerDoneBottom.disabled = !readerData;
    var weekDay = openWeekDay();
    var done = weekDay ? weekTextTimes(weekDay) > 0 : !!readerData && !!readDone()[savedKey(readerData)];
    [readerDoneBtn, readerDoneBottom].forEach(function (button) { button.setAttribute("aria-pressed", done ? "true" : "false"); });
    readerDoneLabel.textContent = readerDoneLabelBottom.textContent = t(locale, done ? "reader.doneMarked" : "reader.done");
    syncDoneTimes(done);
    readerKavanuBtn.hidden = !readerData || !onKavanuPage(readerData);
    readerKavanuBtn.title = t(locale, "reader.kavanuDone");
    syncReaderDayButton();
  }

  // What "done" means for a chapter sent back to Az Kavanu. One already marked stays as it is: the count is
  // the visitor's own, by the plus, and a chapter can be the study of two days (Psalm 119).
  function markPageDone(data) {
    var done = readDone();
    var key = savedKey(data);
    if (done[key]) return;
    done[key] = new Date().toISOString();
    forgetDoneTimes(key);
    try {
      localStorage.setItem(DONE_STORAGE_KEY, JSON.stringify(done));
      if (drive) drive.changed();
    } catch (err) {
      /* the mark is not kept here; Az Kavanu still gets it */
    }
  }

  // --- Az Kavanu: "done" sent back ------------------------------------------------
  // Az Kavanu opens a page with ?kavanu=<track>&day=<date>. That is kept for this tab only, and
  // while it is there the reader offers a button that marks the page done and returns to it.
  var KAVANU_CONTEXT_KEY = "kavanu-return";
  var readerKavanuBtn = document.getElementById("reader-kavanu");

  (function keepKavanuContext() {
    var query = new URLSearchParams(location.search);
    if (!query.has("kavanu")) return;
    var track = query.get("kavanu");
    var day = query.get("day");
    if (/^[\w:.-]{1,100}$/.test(track) && /^\d{4}-\d{2}-\d{2}$/.test(day || "")) {
      try {
        sessionStorage.setItem(KAVANU_CONTEXT_KEY, JSON.stringify({ track: track, day: day }));
      } catch (err) {
        /* no return button, nothing else is lost */
      }
    }
    history.replaceState(null, "", location.pathname + location.hash);
  })();

  function readKavanuContext() {
    try {
      var stored = JSON.parse(sessionStorage.getItem(KAVANU_CONTEXT_KEY));
      return stored && typeof stored.track === "string" && typeof stored.day === "string" ? stored : null;
    } catch (err) {
      return null;
    }
  }

  // The button belongs to the chapter Az Kavanu sent the visitor to, which is the first one shown: not
  // to whatever the tab is on later.
  function onKavanuPage(data) {
    var context = readKavanuContext();
    if (!context) return false;
    if (!context.page) {
      context.page = savedKey(data);
      try {
        sessionStorage.setItem(KAVANU_CONTEXT_KEY, JSON.stringify(context));
      } catch (err) {
        return true; // shown on this page too; nothing else is lost
      }
    }
    return context.page === savedKey(data);
  }

  function returnToKavanu() {
    var context = readKavanuContext();
    if (!context || !readerData) return;
    // A day of the weekly portion is part of a chapter: its first reading is ticked, not the chapter marked.
    var weekDay = openWeekDay();
    if (!weekDay) markPageDone(readerData);
    else if (!weekTextTimes(weekDay)) setWeekTextTimes(weekDay, 1);
    try {
      sessionStorage.removeItem(KAVANU_CONTEXT_KEY);
    } catch (err) {
      /* the button stays until the tab is closed */
    }
    location.href = window.KAVANU_BASE + "/#done=" + encodeURIComponent(context.track) + "&day=" + context.day;
  }

  readerKavanuBtn.addEventListener("click", returnToKavanu);

  function toggleDone() {
    if (!readerData) return;
    var weekDay = openWeekDay();
    if (weekDay) {
      setWeekTextTimes(weekDay, weekTextTimes(weekDay) ? 0 : 1);
      return;
    }
    var key = savedKey(readerData);
    var done = readDone();
    if (done[key]) {
      delete done[key];
    } else {
      done[key] = new Date().toISOString();
    }
    forgetDoneTimes(key);
    try {
      localStorage.setItem(DONE_STORAGE_KEY, JSON.stringify(done));
      if (drive) drive.changed();
    } catch (err) {
      flashFailed(readerDoneBtn, "reader.saveFailed", syncDoneButton);
      return;
    }
    // A chapter of the day opened from the calendar: the day is learned once all its chapters are.
    if (dailyOpened && dailyOpened.keys.indexOf(key) !== -1) {
      markDailyDay(dailyOpened.cycle, dailyOpened.day, dailyOpened.keys.every(function (chapter) { return done[chapter]; }));
    }
    syncDoneButton();
  }

  // Steinsaltz's commentary is on Sefaria's site but not in the open data we copy, so the
  // chapter links to it there (every book of the Tanakh has one).
  // --- Notes: a few words on a page, in this browser only ---------------------------------------
  //
  // Kept apart from the saved and recent pages, so a note needs no save and outlives their limits: a map
  // from the page's key to its title, where to open it and its notes, as many as the visitor adds.

  var NOTES_KEY = "pasuk-leshem:notes";
  var readerNoteBox = document.getElementById("reader-note-box");
  var readerNoteSummary = document.getElementById("reader-note-summary");
  var readerNoteCount = document.getElementById("reader-note-count");
  var readerNoteList = document.getElementById("reader-note-list");
  var readerNoteAdd = document.getElementById("reader-note-add");
  var noteSaveTimer = null;

  // The notes of every page. The first version kept one a page, as `text`; it reads as a list of one.
  function readNotes() {
    var stored;
    try {
      stored = JSON.parse(localStorage.getItem(NOTES_KEY));
    } catch (err) {
      return {}; // private browsing, or a value that is not JSON: there are no notes
    }
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return {};
    Object.keys(stored).forEach(function (key) {
      var record = stored[key];
      if (!record || typeof record !== "object") {
        delete stored[key];
        return;
      }
      if (!Array.isArray(record.items)) {
        record.items = typeof record.text === "string" ? [{ text: record.text, at: record.at || 0 }] : [];
      }
      record.items = record.items.filter(function (item) { return item && typeof item.text === "string" && item.text; });
      record.items.forEach(function (item) {
        if (!Number.isInteger(item.part) || item.part < 0) delete item.part;
        if (typeof item.label !== "string" || !("part" in item)) delete item.label;
      });
      if (!record.items.length) delete stored[key];
    });
    return stored;
  }

  function writeNotes(notes) {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      return true;
    } catch (err) {
      return false;
    }
  }

  function noteTarget(data) {
    return { key: savedKey(data), title: data.ref, position: { book: data.book.he, chapter: data.chapter } };
  }

  // The verse number and opening words of a verse, to say which one a note is about.
  var NOTE_LABEL_WORDS = 5;
  function segmentLabel(index) {
    var row = readerPageEl.querySelectorAll(".reader-verse")[index];
    var verse = row && row.querySelector(".verse");
    if (!verse) return "";
    var words = verse.textContent.trim().split(/\s+/);
    return row.querySelector(".reader-verse-num").textContent + " " + words.slice(0, NOTE_LABEL_WORDS).join(" ") + (words.length > NOTE_LABEL_WORDS ? "…" : "");
  }

  // One note's field, with a button to remove it. A note on one verse (`part` is its place among the
  // chapter's verses) says which, by its number and opening words; the label is kept with the note.
  function noteItem(text, part, label) {
    var row = el("div", "note-item");
    if (Number.isInteger(part)) {
      row.dataset.part = String(part);
      row.dataset.label = label || segmentLabel(part);
      row.appendChild(hebrewSpan("span", "note-part", row.dataset.label));
    }
    var field = document.createElement("textarea");
    field.className = "input";
    field.rows = 2;
    field.maxLength = 2000;
    field.value = text;
    field.placeholder = t(locale, "reader.noteHint");
    field.addEventListener("input", saveNotesSoon);
    var remove = el("button", "reader-saved-remove", "✕");
    remove.type = "button";
    remove.setAttribute("aria-label", t(locale, "reader.noteRemove"));
    remove.addEventListener("click", function () {
      row.remove();
      saveNotesNow();
    });
    row.appendChild(field);
    row.appendChild(remove);
    return row;
  }

  // What the box holds: the notes with text, each with its verse if it has one.
  function fieldItems() {
    return Array.prototype.map.call(readerNoteList.querySelectorAll(".note-item"), function (row) {
      var item = { text: row.querySelector("textarea").value.trim() };
      if (row.dataset.part !== undefined) {
        item.part = Number(row.dataset.part);
        item.label = row.dataset.label;
      }
      return item;
    }).filter(function (item) { return item.text; });
  }

  // The summary says there are notes: a filled chip with their number, and the notes open.
  function markNotes(count) {
    readerNoteBox.toggleAttribute("data-has-note", count > 0);
    readerNoteCount.hidden = count === 0;
    readerNoteCount.textContent = String(count);
  }

  // The box shows the notes of the page on screen.
  function syncNoteBox() {
    readerNoteBox.hidden = !(readerData);
    readerAiToggle.hidden = readerNoteBox.hidden;
    if (readerNoteBox.hidden) return;
    if (readerAiToggle.getAttribute("aria-pressed") === "true") addAiIcons();
    if (readerNoteBox.open) addVersePencils();
    if (readerNoteList.contains(document.activeElement)) return;
    var record = readNotes()[savedKey(readerData)];
    var items = record ? record.items : [];
    readerNoteList.textContent = "";
    items.forEach(function (item) { readerNoteList.appendChild(noteItem(item.text, item.part, item.label)); });
    readerNoteBox.open = items.length > 0;
    markNotes(items.length);
    markNotedVerses(items);
  }

  // The page's notes are what its fields hold; the page is taken as it is when the visitor types, not
  // when the save runs a moment later.
  function saveNotesSoon() {
    if (!(readerData)) return;
    var target = noteTarget(readerData);
    var items = fieldItems();
    clearTimeout(noteSaveTimer);
    noteSaveTimer = setTimeout(function () { storeNotes(target, items); }, 400);
  }

  function saveNotesNow() {
    if (!(readerData)) return;
    clearTimeout(noteSaveTimer);
    storeNotes(noteTarget(readerData), fieldItems());
  }

  function storeNotes(target, fields) {
    var notes = readNotes();
    var kept = notes[target.key] ? notes[target.key].items : [];
    if (fields.length) {
      notes[target.key] = Object.assign({}, target, {
        items: fields.map(function (field, index) {
          var before = kept[index];
          var unchanged = before && before.text === field.text;
          return Object.assign({}, field, { at: unchanged ? before.at : Date.now() });
        }),
        at: Date.now(),
      });
    } else {
      delete notes[target.key];
      driveDeleted(NOTES_SYNC_PREFIX + target.key);
    }
    if (!writeNotes(notes)) {
      flashFailed(readerNoteSummary, "reader.saveFailed", syncNoteBox);
      return;
    }
    markNotes(fields.length);
    markNotedVerses(fields);
    renderSavedList();
    if (drive) drive.changed();
  }

  readerNoteAdd.addEventListener("click", function () {
    var row = noteItem("");
    readerNoteList.appendChild(row);
    readerNoteBox.open = true;
    row.querySelector("textarea").focus();
  });

  // While the note box is open, each verse has a small pencil: tapping it adds a note about that verse
  // to the box (or goes to the one it has). Closed, the page is as it was.
  function addVersePencils() {
    readerPageEl.querySelectorAll(".reader-verse").forEach(function (row, index) {
      if (row.querySelector(".seg-note")) return;
      var pencil = el("button", "seg-note");
      pencil.type = "button";
      pencil.setAttribute("aria-label", t(locale, "reader.noteOnPart"));
      pencil.addEventListener("click", function () { noteOnVerse(index); });
      row.appendChild(pencil);
    });
  }

  // The AI button next to the note: while it is on, each verse has a small AI icon, and tapping it asks
  // the AI about that verse. Off, the page is as it was.
  var readerAiToggle = document.getElementById("reader-ai-toggle");

  function aiPassage(row) {
    var copy = row.cloneNode(true);
    copy.querySelectorAll(".seg-note, .seg-ai, .reader-verse-num, details").forEach(function (extra) { extra.remove(); });
    return copy.textContent.replace(/\s+/g, " ").trim();
  }

  function addAiIcons() {
    readerPageEl.querySelectorAll(".reader-verse").forEach(function (row) {
      if (row.querySelector(".seg-ai")) return;
      var icon = el("button", "seg-ai");
      icon.type = "button";
      icon.setAttribute("aria-label", t(locale, "reader.aiOnPart"));
      icon.addEventListener("click", function () { openChat(aiPassage(row)); });
      row.appendChild(icon);
    });
  }

  readerAiToggle.addEventListener("click", function () {
    var on = readerAiToggle.getAttribute("aria-pressed") !== "true";
    readerAiToggle.setAttribute("aria-pressed", String(on));
    readerPageEl.classList.toggle("ai-open", on);
    if (on) addAiIcons();
  });

  // The pencils of the verses that have a note are coloured.
  function markNotedVerses(items) {
    var noted = items.filter(function (item) { return Number.isInteger(item.part); }).map(function (item) { return item.part; });
    readerPageEl.querySelectorAll(".reader-verse").forEach(function (row, index) {
      row.classList.toggle("has-seg-note", noted.indexOf(index) !== -1);
    });
  }

  function noteOnVerse(index) {
    var field = readerNoteList.querySelector('.note-item[data-part="' + index + '"] textarea');
    if (!field) {
      // The empty field the box opens with is not wanted once the note has a verse.
      readerNoteList.querySelectorAll(".note-item:not([data-part])").forEach(function (blank) {
        if (!blank.querySelector("textarea").value) blank.remove();
      });
      var row = noteItem("", index);
      readerNoteList.appendChild(row);
      field = row.querySelector("textarea");
    }
    readerNoteBox.scrollIntoView({ block: "center" });
    field.focus({ preventScroll: true });
  }

  // Opening the box on a page with no notes gives it a first, empty field. It is not focused, so a phone's
  // keyboard does not come up until the visitor taps it.
  readerNoteBox.addEventListener("toggle", function () {
    readerPageEl.classList.toggle("notes-open", readerNoteBox.open);
    if (readerNoteBox.open) addVersePencils();
    if (readerNoteBox.open && !readerNoteList.children.length) readerNoteList.appendChild(noteItem(""));
  });

  // The pages that have notes, under the saved ones in the saved list.
  function appendNotesToSavedPanel(panel) {
    var notes = readNotes();
    var keys = Object.keys(notes).sort(function (a, b) { return notes[b].at - notes[a].at; });
    if (!keys.length) return;
    panel.appendChild(el("p", "reader-saved-heading", t(locale, "reader.notesHeading")));
    var rows = keys.map(function (key) {
      var note = notes[key];
      var first = note.items[0].text;
      var row = el("div", "reader-saved-row");
      var open = savedTitleButton(note);
      open.type = "button";
      var excerpt = first.length > 60 ? first.slice(0, 60) + "…" : first;
      if (note.items.length > 1) excerpt += " · " + t(locale, "reader.noteMore", { n: note.items.length - 1 });
      open.appendChild(el("span", "reader-note-excerpt", excerpt));
      open.addEventListener("click", function () {
        readerSavedEl.open = false;
        openLastRead(note.position, true);
      });
      var remove = el("button", "reader-saved-remove", "✕");
      remove.type = "button";
      remove.setAttribute("aria-label", t(locale, "reader.delete"));
      remove.addEventListener("click", function () {
        if (note.items.length > 1 && !window.confirm(t(locale, "reader.notesDeleteAll", { n: note.items.length }))) return;
        var all = readNotes();
        delete all[key];
        writeNotes(all);
        renderSavedList();
        syncNoteBox();
      });
      row.appendChild(open);
      row.appendChild(remove);
      return row;
    });
    appendLimited(panel, rows, "notes", renderSavedList);
  }

  // Searching from the reader, in two reaches picked on the button beside the box: this chapter (looks
  // in the text on screen and marks every match; a match stays within one text node) and the whole book
  // (the text search, limited to this book).
  var readerSearchForm = document.getElementById("reader-search-form");
  var readerSearchInput = document.getElementById("reader-search-input");
  var readerScopeButton = document.getElementById("reader-scope-button");
  var readerScopeMenu = document.getElementById("reader-scope-menu");
  var readerFindStatus = document.getElementById("reader-find-status");
  var readerFindCount = document.getElementById("reader-find-count");
  var readerFindPrev = document.getElementById("reader-find-prev");
  var readerFindNext = document.getElementById("reader-find-next");
  var findScope = "chapter";
  var findState = { query: "", hits: [], index: -1, anchor: null };

  function foldMarks(text) {
    var folded = "";
    var map = [];
    for (var i = 0; i < text.length; i += 1) {
      if (/[֑-ׇ]/.test(text[i])) continue;
      folded += text[i].toLowerCase();
      map.push(i);
    }
    return { folded: folded, map: map };
  }

  function clearFindMarks() {
    Array.prototype.forEach.call(readerPageEl.querySelectorAll("mark.find-hit"), function (mark) {
      var parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
    findState = { query: "", hits: [], index: -1, anchor: null };
    showFindControls();
  }

  function markMatches(query) {
    clearFindMarks();
    var needle = foldMarks(query).folded.trim();
    if (!needle) return [];
    var nodes = [];
    var walker = document.createTreeWalker(readerPageEl, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        return node.parentElement.closest(".reader-position, .reader-section-title, summary, button, .credit-fold, .study-links, [hidden]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var hits = [];
    nodes.forEach(function (node) {
      var seen = foldMarks(node.data);
      var starts = [];
      for (var at = seen.folded.indexOf(needle); at !== -1; at = seen.folded.indexOf(needle, at + needle.length)) starts.push(at);
      var made = [];
      starts.reverse().forEach(function (at) {
        var from = seen.map[at];
        var to = seen.map[at + needle.length - 1] + 1;
        while (to < node.data.length && /[֑-ׇ]/.test(node.data[to])) to += 1;
        var range = document.createRange();
        range.setStart(node, from);
        range.setEnd(node, to);
        var mark = document.createElement("mark");
        mark.className = "find-hit";
        range.surroundContents(mark);
        made.unshift(mark);
      });
      hits = hits.concat(made);
    });
    return hits;
  }

  // The count and the two arrows sit inside the search box, and only once a search has found something.
  function showFindControls() {
    var found = findState.hits.length > 0;
    readerFindCount.hidden = !found;
    readerFindPrev.hidden = !found;
    readerFindNext.hidden = !found;
    document.getElementById("reader-search-form").classList.toggle("is-finding", found);
    readerFindCount.textContent = found ? (findState.index + 1) + "/" + findState.hits.length : "";
  }

  function showFindStatus(text, action) {
    readerFindStatus.textContent = text;
    if (action) {
      var button = el("button", "copy", action.label);
      button.type = "button";
      button.addEventListener("click", action.run);
      readerFindStatus.appendChild(document.createTextNode(" "));
      readerFindStatus.appendChild(button);
    }
    readerFindStatus.hidden = !text;
  }

  // A match can be inside a commentary that is folded or shortened: open it, or there is nothing to see.
  function revealHit(mark) {
    for (var fold = mark.closest("details:not([open])"); fold; fold = fold.parentElement.closest("details:not([open])")) fold.open = true;
    var note = mark.closest(".clamped");
    if (note) {
      var more = note.parentElement.querySelector(".rashi-more");
      if (more) more.click();
      else note.classList.remove("clamped");
    }
  }

  function stepToHit(step) {
    var hits = findState.hits;
    if (!hits.length) return;
    if (findState.index >= 0) hits[findState.index].classList.remove("current");
    findState.index = (findState.index + step + hits.length) % hits.length;
    var mark = hits[findState.index];
    mark.classList.add("current");
    revealHit(mark);
    mark.scrollIntoView({ block: "center" });
    showFindControls();
  }

  // Finds a word or a phrase in the text on screen, ignoring niqqud and cantillation; the same query
  // again steps to the next match.
  function findOnScreen(query) {
    if (findState.query === query && findState.hits.length && findState.anchor === readerData) {
      stepToHit(1);
      return;
    }
    var hits = markMatches(query);
    findObserver.takeRecords();
    findState = { query: query, hits: hits, index: -1, anchor: readerData };
    showFindStatus(hits.length ? "" : t(locale, "reader.find.none"));
    stepToHit(1);
    showFindControls();
  }

  // Marks the words again on a text that changed, staying on the match the reader is at if it is still there.
  function refreshFind() {
    var query = findState.query;
    var current = findState.anchor === readerData ? findState.hits[findState.index] : null;
    var holder = current && current.isConnected ? current.parentElement : null;
    var place = holder ? findState.hits.filter(function (hit) { return hit.parentElement === holder; }).indexOf(current) : -1;
    var hits = markMatches(query);
    var kept = holder ? hits.filter(function (hit) { return hit.parentElement === holder; })[place] : null;
    if (kept) kept.classList.add("current");
    findState = { query: query, hits: hits, index: kept ? hits.indexOf(kept) : -1, anchor: readerData };
    showFindControls();
    // While a chapter is loading there is no text to report on yet.
    showFindStatus(hits.length || !readerData ? "" : t(locale, "reader.find.none"));
  }

  // A page turned or redrawn, or a commentary that arrived after the search: the same words are marked
  // on the new text (without scrolling: the page opens at its top, and the arrows step to the matches).
  var findObserver = new MutationObserver(function (changes) {
    if (!findState.query) return;
    var needle = foldMarks(findState.query).folded.trim();
    var stale = findState.anchor !== readerData || findState.hits.some(function (hit) { return !hit.isConnected; }) ||
      changes.some(function (change) {
        return change.type === "attributes" || Array.prototype.some.call(change.addedNodes, function (node) {
          return foldMarks(node.textContent).folded.indexOf(needle) !== -1;
        });
      });
    if (!stale) return;
    refreshFind();
    findObserver.takeRecords(); // the marks themselves
  });
  findObserver.observe(readerPageEl, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });

  readerSearchInput.addEventListener("input", function () {
    if (readerSearchInput.value.trim()) return;
    clearFindMarks();
    showFindStatus("");
  });
  readerFindPrev.addEventListener("click", function () { stepToHit(-1); });
  readerFindNext.addEventListener("click", function () { stepToHit(1); });

  // The reach of the search is chosen from a small menu on the button beside the box.
  function setFindScope(scope) {
    findScope = scope;
    clearFindMarks();
    showFindStatus("");
    syncReaderSearch();
  }

  function closeScopeMenu() {
    readerScopeMenu.hidden = true;
    readerScopeButton.setAttribute("aria-expanded", "false");
  }

  readerScopeButton.addEventListener("click", function () {
    var open = readerScopeMenu.hidden;
    readerScopeMenu.hidden = !open;
    readerScopeButton.setAttribute("aria-expanded", String(open));
  });
  Array.prototype.forEach.call(readerScopeMenu.querySelectorAll("[data-scope]"), function (item) {
    item.addEventListener("click", function () {
      closeScopeMenu();
      setFindScope(item.dataset.scope);
    });
  });
  document.addEventListener("click", function (event) {
    if (!readerScopeMenu.hidden && !event.target.closest(".reader-scope")) closeScopeMenu();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !readerScopeMenu.hidden) {
      closeScopeMenu();
      readerScopeButton.focus();
    }
  });

  function syncScopeMenu(hiddenScopes) {
    Array.prototype.forEach.call(readerScopeMenu.querySelectorAll("[data-scope]"), function (item) {
      item.hidden = hiddenScopes.indexOf(item.dataset.scope) !== -1;
      item.setAttribute("aria-selected", String(item.dataset.scope === findScope));
    });
    document.getElementById("reader-scope-label").textContent = t(locale, "reader.search.scope." + findScope);
    readerSearchInput.placeholder = t(locale, "reader.search.placeholder." + findScope);
  }

  readerSearchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var query = readerSearchInput.value.trim();
    if (!query || !readerData) return;
    if (findScope === "chapter") {
      findOnScreen(query);
      return;
    }
    setMode("text");
    searchScope = readerData.book.he;
    scopeSelect.value = searchScope;
    saveSearchChoices();
    syncSearchOptions();
    runSearch(query);
  });

  function syncReaderSearch() {
    readerSearchForm.hidden = !readerData;
    syncScopeMenu([]);
  }

  function syncSaveButton() {
    syncReaderSearch();
    syncDoneButton();
    syncNoteBox();
    readerSaveBtn.disabled = !readerData;
    readerDownloadBtn.disabled = !readerData;
    readerShareBtn.disabled = !readerData;
    if (!readerData) {
      readerSaveBtn.setAttribute("aria-pressed", "false");
      setSaveLabel(readerSaveBtn, false);
      return;
    }
    savedAll().then(function (items) {
      var saved = items.some(function (item) { return item.id === savedKey(readerData) && item.kept; });
      readerSaveBtn.setAttribute("aria-pressed", saved ? "true" : "false");
      setSaveLabel(readerSaveBtn, saved);
    }).catch(function () {});
  }

  // Save, or un-save, the chapter on screen, with the commentaries loaded for it.
  function toggleSaved() {
    if (!readerData || savingNow) return;
    savingNow = true;
    var data = readerData;
    var wasSaved = readerSaveBtn.getAttribute("aria-pressed") === "true";
    var step = wasSaved
      ? savedPut(savedItem(data, false)).then(pruneRecent)
      : Promise.all(readerCommentaryList().filter(function (commentary) {
        return commentary.id !== "rashi" && commentary.id !== MIDRASH_GROUP_ID && readerCommentaryChoice.indexOf(commentary.id) !== -1;
      }).map(function (commentary) {
        return loadReaderCommentary(commentary.id, data).catch(function () { return null; });
      })).then(function () { return savedPut(savedItem(data, true)); });
    step.then(function () {
      if (wasSaved) driveDeleted(savedKey(data));
      syncSaveButton();
      renderSavedList();
      toast(t(locale, wasSaved ? "reader.toastUnsaved" : "reader.toastSaved"));
    }).catch(function () {
      flashFailed(readerSaveBtn, "reader.saveFailed", syncSaveButton);
    }).then(function () { savingNow = false; });
  }

  // Show a kept chapter from the device, whether or not there is a connection.
  function openSaved(item, keepAddress, stayPut) {
    // The commentary list is not there when the server cannot be reached: use the saved one.
    if (!readerCommentaries.length) {
      readerCommentaries = (item.commentaryList || []).filter(function (commentary) { return commentary.id !== "rashi"; });
    }
    Object.keys(item.commentaries || {}).forEach(function (id) {
      readerCommentaryCache[commentaryCacheKey(id, item.data)] = item.commentaries[id];
    });
    readerRequest++;
    readerShowingSaved = true;
    readerPosition = { book: item.data.book.he, chapter: item.data.chapter };
    readerData = item.data;
    if (readerBooks) syncReaderPickers(); // the book list is not there when the server cannot be reached
    renderReaderChapter(item.data);
    syncSaveButton();
    readerPageEl.setAttribute("aria-busy", "false");
    if (!keepAddress) history.pushState(null, "", readerHash(readerPosition));
    readerSavedEl.open = false;
    if (!stayPut) readerEl.scrollIntoView({ block: "start" });
  }

  // An icon button has no text of its own: its label is for screen readers and a tooltip.
  function setToolLabel(button, key) {
    var label = t(locale, key);
    button.setAttribute("aria-label", label);
    button.title = label;
  }

  // Say a tool failed for a few seconds, then run `restore` to put its label back.
  // The message is also a toast: a tooltip does not show on a phone, and a colour is not enough.
  function flashFailed(button, key, restore) {
    setToolLabel(button, key);
    toast(t(locale, key));
    button.classList.add("failed");
    clearTimeout(button.failedTimer);
    button.failedTimer = setTimeout(function () {
      button.classList.remove("failed");
      if (restore) restore();
    }, 3000);
  }

  // The save button's name stays "Save" and aria-pressed says whether it is saved; the
  // tooltip says which.
  function setSaveLabel(button, saved) {
    button.setAttribute("aria-label", t(locale, "reader.save"));
    button.title = t(locale, saved ? "reader.saved" : "reader.save");
  }

  // The labels of the buttons whose text never changes, in the current language.
  function setStaticToolLabels() {
    [[readerDownloadBtn, readerSavedEl], [searchDownloadBtn, searchSavedEl]].forEach(function (pair) {
      setToolLabel(pair[0], "reader.download");
      setToolLabel(pair[1].querySelector("summary"), "reader.savedList");
    });
  }

  // The saved items of one kind, "Saved" then "Recently read", into a panel.
  // Only the newest rows of a list show; the rest wait behind a button, so a long list stays short.
  var LIST_SHOWN_KEY = RECENT_LIMIT_KEY.replace("recent-limit", "list-shown");

  // How many rows a list shows when it opens, and how many each "show more" adds; set in the settings.
  function savedShown() {
    return readCount(LIST_SHOWN_KEY);
  }
  var savedExpanded = {}; // list key -> rows showing, once the reader asked for more

  function appendLimited(panel, rows, key, rerender) {
    var step = savedShown();
    var visible = Math.max(savedExpanded[key] || 0, step);
    rows.slice(0, visible).forEach(function (row) { panel.appendChild(row); });
    if (rows.length <= step) return;
    var remaining = rows.length - visible;
    var more = el("button", "copy saved-more", t(locale, remaining > 0 ? "reader.savedMore" : "reader.savedLess", { n: Math.min(step, remaining) }));
    more.type = "button";
    more.setAttribute("aria-expanded", remaining > 0 ? "false" : "true");
    more.addEventListener("click", function () {
      savedExpanded[key] = remaining > 0 ? visible + step : 0;
      rerender();
    });
    panel.appendChild(more);
  }

  mountCountSetting(document.getElementById("list-shown"), savedShown(), function (count) {
    saveCount(LIST_SHOWN_KEY, count);
    savedExpanded = {};
    renderSavedList();
    if (typeof renderSearchSavedList === "function") renderSearchSavedList();
  });

  // Drive content is untrusted: a saved item that came from there is checked and rebuilt from the
  // fields this app reads, so nothing else in it is ever used.
  function validSyncedItem(item) {
    var bad = function () { throw new Error("not a saved item"); };
    if (!item || typeof item !== "object" || typeof item.id !== "string" || item.id.length > 600) bad();
    if (typeof item.title !== "string" || !item.data || typeof item.data !== "object") bad();
    if (item.kind === "chapter") {
      var book = item.data.book;
      if (!book || typeof book.he !== "string" || typeof book.en !== "string" || !isFinite(item.data.chapter)) bad();
      return {
        id: item.id, kind: "chapter", kept: true, savedAt: 0, title: item.title, data: item.data,
        commentaries: item.commentaries && typeof item.commentaries === "object" ? item.commentaries : {},
        commentaryList: Array.isArray(item.commentaryList) ? item.commentaryList : [],
      };
    }
    if (item.kind === "search") {
      if (typeof item.query !== "string" || typeof item.mode !== "string" || typeof item.anyOrder !== "boolean") bad();
      return { id: item.id, kind: "search", kept: true, savedAt: 0, title: item.title, query: item.query, mode: item.mode, anyOrder: item.anyOrder, data: item.data };
    }
    if (item.kind === "chat") return validSyncedChat(item, bad);
    if (item.kind === "notes") return validSyncedNotes(item, bad);
    return bad();
  }

  // A page's notes travel through Drive as one item each (`notes|<page key>`), so they outlive this
  // browser's storage. What comes from Drive is untrusted: only the fields the notes use are taken.
  var NOTES_SYNC_PREFIX = "notes|";

  function noteItemsForSync() {
    var notes = readNotes();
    return Object.keys(notes).map(function (key) {
      var record = notes[key];
      return { id: NOTES_SYNC_PREFIX + key, kind: "notes", kept: true, savedAt: record.at || 0, title: record.title || key, data: record };
    });
  }

  function putSyncedNotes(item) {
    var notes = readNotes();
    notes[item.data.key] = Object.assign({}, item.data, { at: item.savedAt });
    return writeNotes(notes) ? Promise.resolve() : Promise.reject(new Error("notes not written"));
  }

  function removeSyncedNotes(id) {
    var notes = readNotes();
    delete notes[id.slice(NOTES_SYNC_PREFIX.length)];
    writeNotes(notes);
    return Promise.resolve();
  }

  function validSyncedNotes(item, bad) {
    var data = item.data;
    if (item.id.indexOf(NOTES_SYNC_PREFIX) !== 0 || data.key !== item.id.slice(NOTES_SYNC_PREFIX.length)) bad();
    if (!Array.isArray(data.items) || !data.items.length || data.items.length > 100) bad();
    var items = data.items.map(function (note) {
      if (!note || typeof note.text !== "string" || !note.text) bad();
      var clean = { text: note.text.slice(0, 2000), at: Number.isFinite(note.at) ? note.at : 0 };
      if (Number.isInteger(note.part) && note.part >= 0 && typeof note.label === "string") {
        clean.part = note.part;
        clean.label = note.label.slice(0, 200);
      }
      return clean;
    });
    var position = {};
    if (data.position && typeof data.position === "object") {
      Object.keys(data.position).slice(0, 6).forEach(function (name) {
        var value = data.position[name];
        if ((typeof value === "string" && value.length <= 100) || Number.isFinite(value)) position[name] = value;
      });
    }
    return {
      id: item.id, kind: "notes", kept: true, savedAt: 0, title: item.title.slice(0, 200),
      data: { key: data.key, title: item.title.slice(0, 200), position: position, items: items, at: 0 },
    };
  }

  // A kept conversation from Drive: only well-formed turns are taken, and the page and the groups of results
  // are bounded, so they are safe to send back to the prompt builder.
  function validSyncedChat(item, bad) {
    var data = item.data;
    if (!Array.isArray(data.turns) || data.turns.length > 200) bad();
    var turns = data.turns.map(function (turn) {
      if (!turn || (turn.role !== "user" && turn.role !== "assistant") || typeof turn.content !== "string") bad();
      return { role: turn.role, content: turn.content.slice(0, 20000) };
    });
    var page = data.page && typeof data.page.citation === "string" && typeof data.page.text === "string"
      ? { citation: data.page.citation.slice(0, 200), text: data.page.text.slice(0, 19000) }
      : null;
    return {
      id: item.id, kind: "chat", kept: true, savedAt: 0, title: item.title.slice(0, 200),
      data: {
        turns: turns, page: page,
        groups: Array.isArray(data.groups) ? data.groups.slice(0, 5) : null,
        selection: typeof data.selection === "string" ? data.selection.slice(0, 3900) : "",
      },
    };
  }

  var drive = null;
  var googleAskedAt = 0; // when Google's sign-in window was last about to open
  var driveSectionEl = document.getElementById("drive-section");
  var driveStatusEl = document.getElementById("drive-status");
  var driveButtons = {
    connect: document.getElementById("drive-connect"),
    sync: document.getElementById("drive-sync"),
    disconnect: document.getElementById("drive-disconnect"),
  };

  function renderDrive(state) {
    if (state.phase === "off") return;
    var key = "drive.status" + state.phase.charAt(0).toUpperCase() + state.phase.slice(1);
    if (state.phase === "error") key = state.detail === "network" ? "drive.statusNetwork" : "drive.statusError";
    var text = t(locale, key, { time: new Date(state.at).toLocaleString(locale, { dateStyle: "short", timeStyle: "short" }) });
    var chip = document.getElementById("sync-chip");
    document.getElementById("sync-renew").hidden = state.phase !== "needsSignIn";
    chip.dataset.phase = state.phase;
    chip.setAttribute("aria-label", text);
    chip.title = text;
    if (!driveStatusEl) return;
    if (state.skipped) text += " " + t(locale, "drive.statusSkipped", { n: state.skipped });
    driveStatusEl.textContent = text;
    var connected = state.phase !== "signedOut" && state.phase !== "off";
    driveButtons.connect.hidden = state.phase !== "signedOut" && state.phase !== "needsSignIn";
    driveButtons.connect.textContent = t(locale, state.phase === "needsSignIn" ? "drive.reconnect" : "drive.connect");
    driveButtons.sync.hidden = !(state.phase === "synced" || state.phase === "syncing" || state.phase === "error");
    driveButtons.sync.disabled = state.phase === "syncing";
    driveButtons.disconnect.hidden = !connected;
  }

  drive = window.DriveSync.create({
    clientId: window.GOOGLE_CLIENT_ID || "",
    prefix: "pasuk-leshem",
    marks: { done: "pasuk-leshem:done", times: "pasuk-leshem:done-times", days: "pasuk-leshem:daily-done", bookmarks: "pasuk-leshem:bookmarks", places: "pasuk-leshem:places", week: "pasuk-leshem:week-progress" },
    store: {
      listKept: function () {
        return savedAll().then(function (items) {
          return items.filter(function (item) { return item.kept === true && !item.ahead && (item.kind === "chapter" || item.kind === "search" || item.kind === "chat"); }).concat(noteItemsForSync());
        });
      },
      put: function (item) {
        return item.kind === "notes" ? putSyncedNotes(item) : savedRequest("readwrite", function (store) { return store.put(item); });
      },
      remove: function (id) {
        return id.indexOf(NOTES_SYNC_PREFIX) === 0 ? removeSyncedNotes(id) : savedRequest("readwrite", function (store) { return store["delete"](id); });
      },
    },
    validate: validSyncedItem,
    recents: {
      own: function () {
        return savedAll().then(function (items) { return { entries: ownRecentEntries(items), hidden: recentHidden() }; });
      },
      receive: receiveRecents,
    },
    onRenewing: function () {
      googleAskedAt = Date.now();
      toast(t(locale, drive.state().phase === "signedOut" ? "drive.connecting" : "drive.renewing"), 3500);
    },
    onPulled: function () {
      syncDoneButton();
      syncNoteBox();
      renderSavedList();
      renderSearchSavedList();
      bookmarks.refresh();
      renderWeek();
    },
  });
  if (drive.configured) {
    driveSectionEl.hidden = false;
    var syncChip = document.getElementById("sync-chip");
    syncChip.hidden = false;
    // Google's script is fetched only when a visitor reaches for the sign-in, never on page load.
    syncChip.addEventListener("pointerdown", function () {
      var phase = drive.state().phase;
      if (phase === "signedOut" || phase === "needsSignIn") drive.preload();
    });
    // Signed in before and run out: the tap signs in again. Failed: it tries again. Otherwise it opens the
    // sync settings, which say what connecting does before Google's window opens.
    syncChip.addEventListener("click", function () {
      var phase = drive.state().phase;
      if (phase === "needsSignIn") {
        drive.preload().then(function () { return drive.connect(); });
      } else if (phase === "error") {
        drive.syncNow();
      } else {
        openSettings();
        driveSectionEl.scrollIntoView({ block: "start" });
      }
    });
    document.getElementById("sync-renew").addEventListener("click", function () {
      drive.preload().then(function () { return drive.connect(); });
    });
    drive.onStatus(renderDrive);
    renderDrive(drive.state());
    driveButtons.connect.addEventListener("click", function () { drive.connect(); });
    driveButtons.sync.addEventListener("click", function () { drive.syncNow(); });
    driveButtons.disconnect.addEventListener("click", function () { drive.disconnect(); });
    // Any tap renews a sign-in that has run out or is about to, but not in the middle of the guide; the sync
    // controls handle their own taps.
    document.addEventListener("click", function (event) {
      if (!event.target.closest("#sync-chip, #drive-section, #settings-guide, .guide-dialog, .guide-overlay")) drive.renewOnGesture();
    }, true);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") drive.refreshIfStale();
    });
    drive.resume();
  }

  // --- The recent list across devices --------------------------------------
  //
  // What was read recently also travels through Drive (see drive-sync.js), as titles and places only.
  // The entries from other devices are kept here, apart from the pages on this device, and shown beside
  // them; one opens from the server, like a page not read before. A recent entry removed here is hidden
  // by its id and time, so the other devices drop it too, unless it is read again later.
  var RECENT_REMOTE_KEY = "pasuk-leshem:recent-remote";
  var RECENT_HIDDEN_KEY = "pasuk-leshem:recent-hidden";
  var RECENT_KEPT_MAX = 100;

  function readStoredObject(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || "null");
      return value && typeof value === "object" ? value : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeStoredObject(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* the list just stays as it was */ }
  }

  function recentHidden() { return readStoredObject(RECENT_HIDDEN_KEY, {}); }

  function hideRecent(id) {
    var hidden = recentHidden();
    hidden[id] = Date.now();
    var newest = Object.keys(hidden).sort(function (a, b) { return hidden[b] - hidden[a]; }).slice(0, 200);
    var kept = {};
    newest.forEach(function (key) { kept[key] = hidden[key]; });
    writeStoredObject(RECENT_HIDDEN_KEY, kept);
    if (drive) drive.changed();
  }

  function remoteRecents() {
    var list = readStoredObject(RECENT_REMOTE_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function dropRemoteRecent(id) {
    writeStoredObject(RECENT_REMOTE_KEY, remoteRecents().filter(function (entry) { return entry.id !== id; }));
  }

  function forgetRecent(item) {
    if (item.remote) {
      dropRemoteRecent(item.id);
      hideRecent(item.id);
      return Promise.resolve();
    }
    return savedDelete(item.id).then(function () {
      if (item.kept) return;
      dropRemoteRecent(item.id);
      hideRecent(item.id);
    });
  }

  // A page or search from another device, as far as it can be trusted: nothing else is taken.
  function cleanRemoteRecent(entry) {
    var base = { id: entry.id, kind: entry.kind, title: entry.title.slice(0, 300), at: entry.at };
    if (entry.kind === "search") {
      if (typeof entry.query !== "string" || !entry.query.trim() || entry.query.length > 400) return null;
      base.query = entry.query;
      return base;
    }
    var place = entry.position;
    if (entry.kind !== "chapter" || !place || typeof place.book !== "string" || place.book.length > 100) return null;
    if (!Number.isInteger(place.chapter) || place.chapter < 1 || place.chapter > 200) return null;
    base.position = { book: place.book, chapter: place.chapter };
    return base;
  }

  function ownRecentEntries(items) {
    return items.filter(function (item) {
      var kind = item.kind || "chapter";
      return !item.kept && !item.ahead && (kind === "search" || (kind === "chapter" && item.data && item.data.book));
    }).map(function (item) {
      if (item.kind === "search") return { id: item.id, kind: "search", title: item.title, at: item.savedAt, query: item.query };
      return { id: item.id, kind: "chapter", title: item.title, at: item.savedAt, position: { book: item.data.book.he, chapter: item.data.chapter } };
    });
  }

  // From drive-sync: the other devices' entries and what they hid. Returns whether the list changed.
  function receiveRecents(received) {
    var hiddenHere = recentHidden();
    var entries = received.entries.filter(function (entry) {
      var hiddenAt = Math.max(hiddenHere[entry.id] || 0, received.hidden[entry.id] || 0);
      return entry.at > hiddenAt;
    }).map(cleanRemoteRecent).filter(Boolean);
    entries.sort(function (a, b) { return b.at - a.at; });
    entries = entries.slice(0, RECENT_KEPT_MAX);
    var before = JSON.stringify(remoteRecents());
    writeStoredObject(RECENT_REMOTE_KEY, entries);
    return JSON.stringify(entries) !== before;
  }

  // The device's pages, and the other devices' entries not read here, together at most as many as the
  // chosen limit of recent ones. An entry also kept or read on this device shows once, from here.
  function withRemoteRecents(items, kind) {
    var present = {};
    items.forEach(function (item) { present[item.id] = true; });
    var remote = remoteRecents().filter(function (entry) { return entry.kind === kind && !present[entry.id]; }).map(function (entry) {
      return { id: entry.id, kind: kind, kept: false, remote: true, title: entry.title, savedAt: entry.at, position: entry.position, query: entry.query };
    });
    var recent = items.filter(function (item) { return !item.kept && !item.ahead && (item.kind || "chapter") === kind; }).concat(remote);
    recent.sort(function (a, b) { return b.savedAt - a.savedAt; });
    var dropped = {};
    recent.slice(recentLimit()).forEach(function (item) { dropped[item.id] = true; });
    return items.concat(remote).filter(function (item) { return !dropped[item.id]; });
  }

  function openRecent(item) {
    bookmarks.arrive(true);
    if (!item.remote) return openSaved(item);
    return openLastRead(item.position, true);
  }

  function openRecentSearch(item) {
    if (!item.remote) return openSavedSearch(item);
    return runSearch(item.query, true);
  }

  function fillSavedPanel(panel, items, kind, open, refresh) {
    panel.textContent = "";
    var groups = [
      ["reader.savedHeading", true],
      [kind === "search" ? "reader.recentSearchesHeading" : "reader.recentHeading", false],
    ];
    var any = false;
    groups.forEach(function (group) {
      var chosen = items.filter(function (item) {
        // A page only kept ready for the days ahead (`ahead`) was not read, so it is not listed.
        return (item.kind || "chapter") === kind && item.kept === group[1] && !item.ahead;
      });
      chosen.sort(function (a, b) { return b.savedAt - a.savedAt; });
      if (!chosen.length) return;
      any = true;
      panel.appendChild(el("p", "reader-saved-heading", t(locale, group[0])));
      var rows = chosen.map(function (item) {
        var row = el("div", "reader-saved-row");
        var opener = savedTitleButton(item);
        opener.type = "button";
        opener.addEventListener("click", function () { open(item); });
        var remove = el("button", "reader-saved-remove", "✕");
        remove.type = "button";
        remove.setAttribute("aria-label", t(locale, "reader.delete"));
        remove.addEventListener("click", function () {
          forgetRecent(item).then(refresh).catch(function () {
            remove.textContent = "!"; // the row is still there: the delete did not happen
          });
        });
        row.appendChild(opener);
        row.appendChild(remove);
        return row;
      });
      appendLimited(panel, rows, kind + ":" + group[1], refresh);
    });
    if (!any) panel.appendChild(el("p", "reader-saved-heading", t(locale, "reader.savedEmpty")));
  }

  function renderSavedList() {
    savedAll().then(function (items) {
      fillSavedPanel(readerSavedPanel, withRemoteRecents(items, "chapter"), "chapter", openRecent, function () { renderSavedList(); syncSaveButton(); });
      appendNotesToSavedPanel(readerSavedPanel);
    }).catch(function () {});
  }

  // --- Downloading what is on screen ---------------------------------------

  var DOWNLOAD_FALLBACK_CSS =
    "body{font-family:serif;max-width:46rem;margin:1rem auto;padding:0 1rem;line-height:1.9}" +
    ".reader-verse{display:flex;gap:.6rem}.reader-verse-num{flex:0 0 1.9rem;font-weight:700}";

  function downloadFile(name, html) {
    var link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 10000);
  }

  // The chapter as the visitor sees it (the notes they opened and the ones they did not,
  // all open) in one self-contained .html file, styled with the app's own stylesheet.
  function downloadReaderPage() {
    if (!readerData) return;
    // An English name: a Hebrew file name is lost in some browsers' downloads.
    var fileName = readerData.book.en.replace(/[^A-Za-z0-9]+/g, "_") + "_" + readerData.chapter + ".html";
    downloadPage(readerPageEl, readerData.ref, fileName, readerDownloadBtn);
  }

  // `source`'s content as a file, with its title; `button` shows if that fails.
  // With `plain`, the buttons and boxes in it are dropped: they do nothing in a file.
  function downloadPage(source, title, fileName, button, plain) {
    fetch("styles.css").then(function (response) {
      if (!response.ok) throw new Error("css " + response.status);
      return response.text();
    }).catch(function () { return DOWNLOAD_FALLBACK_CSS; }).then(function (css) {
      var doc = document.implementation.createHTMLDocument(title);
      doc.documentElement.lang = locale;
      doc.documentElement.dir = "rtl";
      doc.head.appendChild(doc.createElement("meta")).setAttribute("charset", "utf-8");
      doc.head.appendChild(doc.createElement("style")).textContent = css;
      var page = source.cloneNode(true);
      page.removeAttribute("id");
      page.hidden = false;
      if (plain) page.querySelectorAll("button, input").forEach(function (control) { control.remove(); });
      page.querySelectorAll("details").forEach(function (details) { details.setAttribute("open", ""); });
      // The title lives beside the page, not in it: put it back above, in the card it sat in.
      var card = doc.createElement("div");
      card.className = "reader-card";
      var h2 = doc.createElement("h2");
      h2.className = "reader-citation";
      h2.textContent = title;
      card.appendChild(h2);
      card.appendChild(page);
      doc.body.appendChild(card);
      downloadFile(fileName, "<!doctype html>\n" + doc.documentElement.outerHTML);
    }).catch(function () {
      flashFailed(button, "reader.downloadFailed", function () { setToolLabel(button, "reader.download"); });
    });
  }

  // --- Saved searches ----------------------------------------------------
  //
  // The same for the Search tab: the results on screen can be saved, are remembered as recent,
  // and download as a file. A search is kept as the response it got, so it shows again with no
  // connection.

  var savingSearch = false; // a save or un-save of the results is in progress
  var searchToolsEl = document.getElementById("search-tools");
  var searchSaveBtn = document.getElementById("search-save");
  var searchDownloadBtn = document.getElementById("search-download");
  var searchShareBtn = document.getElementById("search-share");
  var searchSavedEl = document.getElementById("search-saved");
  var searchSavedPanel = document.getElementById("search-saved-panel");
  var searchTitleEl = document.getElementById("search-title");
  var searchToolsReady = false;

  function searchItem(kept) {
    var query = lastSearchQuery;
    return {
      id: "search|" + lastSearchMode + "|" + (lastSearchAnyOrder ? 1 : 0) + "|" + lastSearchLang + "|" + query,
      kind: "search",
      kept: kept,
      title: query,
      savedAt: Date.now(),
      query: query,
      mode: lastSearchMode,
      anyOrder: lastSearchAnyOrder,
      lang: lastSearchLang,
      data: lastSearchData,
    };
  }

  // Remember the results just shown, as a recent search; a saved one keeps its saved state and
  // date.
  function rememberRecentSearch() {
    if (!lastSearchData) return;
    var fresh = searchItem(false);
    savedRequest("readwrite", function (store) {
      var read = store.get(fresh.id);
      read.onsuccess = function () {
        if (read.result) {
          fresh.kept = read.result.kept;
          if (read.result.kept) fresh.savedAt = read.result.savedAt;
        }
        store.put(fresh);
      };
      return read;
    }).then(pruneRecent).then(renderSearchSavedList).then(function () {
      if (drive) drive.changed();
    }).catch(function () { /* nothing is remembered */ });
  }

  function renderSearchSavedList() {
    savedAll().then(function (items) {
      fillSavedPanel(searchSavedPanel, withRemoteRecents(items, "search"), "search", openRecentSearch, function () {
        renderSearchSavedList();
        syncSearchSaveButton();
      });
    }).catch(function () {});
  }

  function syncSearchSaveButton() {
    if (!searchToolsReady) return;
    searchTitleEl.textContent = lastSearchQuery;
    searchTitleEl.hidden = !lastSearchQuery;
    searchSaveBtn.disabled = !lastSearchData;
    searchDownloadBtn.disabled = !lastSearchData;
    searchShareBtn.disabled = !lastSearchData || !searchHash;
    if (!lastSearchData) {
      searchSaveBtn.setAttribute("aria-pressed", "false");
      setSaveLabel(searchSaveBtn, false);
      return;
    }
    var id = searchItem(false).id;
    savedAll().then(function (items) {
      var saved = items.some(function (item) { return item.id === id && item.kept; });
      searchSaveBtn.setAttribute("aria-pressed", saved ? "true" : "false");
      setSaveLabel(searchSaveBtn, saved);
    }).catch(function () {});
  }

  // Save, or un-save, the results on screen. Whether it is saved already is read in the same
  // transaction as the write, not taken from the button, which may not have caught up.
  function toggleSavedSearch() {
    if (!lastSearchData || inFlight || savingSearch) return;
    savingSearch = true;
    var fresh = searchItem(true);
    var nowSaved = false;
    savedRequest("readwrite", function (store) {
      var read = store.get(fresh.id);
      read.onsuccess = function () {
        var wasSaved = Boolean(read.result && read.result.kept);
        fresh.kept = !wasSaved;
        nowSaved = fresh.kept;
        store.put(fresh);
      };
      return read;
    }).then(pruneRecent).then(function () {
      if (!nowSaved) driveDeleted(fresh.id);
      syncSearchSaveButton();
      renderSearchSavedList();
      toast(t(locale, nowSaved ? "reader.toastSaved" : "reader.toastUnsaved"));
    }).catch(function () {
      flashFailed(searchSaveBtn, "reader.saveFailed", syncSearchSaveButton);
    }).then(function () { savingSearch = false; });
  }

  // Show kept results from the device, whether or not there is a connection.
  function openSavedSearch(item) {
    if (inFlight) inFlight.abort();
    showView("search");
    mode = item.mode;
    anyOrder = item.anyOrder;
    anyOrderBox.checked = anyOrder;
    applyStaticTranslations();
    input.value = item.query;
    lastSearchData = item.data;
    lastSearchQuery = item.query;
    lastSearchMode = item.mode;
    lastSearchAnyOrder = item.anyOrder;
    lastSearchLang = item.lang === "en" ? "en" : "he";
    searchShowingSaved = true;
    // No "#q=": back, forward or a reload would run that search live and replace the saved copy.
    searchHash = "";
    history.pushState(null, "", location.pathname + location.search);
    render(item.data);
    results.setAttribute("aria-busy", "false");
    searchSavedEl.open = false;
    syncSearchSaveButton();
    syncClearButton();
    results.scrollIntoView({ block: "start" });
  }

  function downloadSearch() {
    if (!lastSearchData || inFlight) return;
    var now = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var stamp = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + "_" + pad(now.getHours()) + pad(now.getMinutes());
    downloadPage(results, lastSearchQuery, "search_" + stamp + ".html", searchDownloadBtn, true);
  }

  function syncSearchTools() {
    savedDb().then(function () {
      searchToolsReady = true;
      searchToolsEl.hidden = false;
      setToolLabel(searchDownloadBtn, "reader.download");
      setToolLabel(searchSavedEl.querySelector("summary"), "reader.savedList");
      renderSearchSavedList();
      syncSearchSaveButton();
    }).catch(function () { searchToolsEl.hidden = true; });
  }

  searchSaveBtn.addEventListener("click", toggleSavedSearch);
  searchDownloadBtn.addEventListener("click", downloadSearch);
  searchShareBtn.addEventListener("click", function () {
    if (searchHash) shareLink(pageUrl(searchHash), lastSearchQuery);
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest("#search-saved")) searchSavedEl.open = false;
  });
  syncSearchTools();
  // The reader's tools too, now: they need the device, not the server, and the server may
  // take a minute to wake.
  syncReaderTools();

  function syncReaderTools() {
    savedDb().then(function () {
      readerToolsEl.hidden = false;
      setToolLabel(readerDownloadBtn, "reader.download");
      setToolLabel(readerSavedEl.querySelector("summary"), "reader.savedList");
      renderSavedList();
      syncSaveButton();
    }).catch(function () { readerToolsEl.hidden = true; });
  }

  // Rashi comes with the chapter; the others are fetched, and listed by /api/books. The midrashim
  // are one line at the end of the list, shown in a note of their own under each Torah verse.
  function readerCommentaryList() {
    var notes = readerCommentaries.filter(function (commentary) { return commentary.kind !== "midrash"; });
    var all = [{ id: "rashi", he: "רש״י", en: "Rashi", fr: "Rachi" }].concat(notes);
    if (readerMidrashList().length) all.push({ id: MIDRASH_GROUP_ID, he: "מדרשים", en: "Midrashim", fr: "Midrashim" });
    return all;
  }

  function readerMidrashList() {
    return readerCommentaries.filter(function (commentary) { return commentary.kind === "midrash"; });
  }

  function commentaryName(commentary) {
    return commentary[locale] || commentary.he;
  }

  function syncReaderCommentaries() {
    readerCommentariesPanel.textContent = "";
    readerCommentaryList().forEach(function (commentary) {
      var option = el("label", "reader-commentary-option");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.value = commentary.id;
      box.checked = readerCommentaryChoice.indexOf(commentary.id) !== -1;
      option.appendChild(box);
      option.appendChild(el("span", null, commentaryName(commentary)));
      readerCommentariesPanel.appendChild(option);
    });
  }

  // One commentary's text on the chapter being read, from the cache or the network. Outside
  // Hebrew the English translation is asked for; the server answers in Hebrew where it has none,
  // and says which it served.
  function loadReaderCommentary(id, data) {
    var key = commentaryCacheKey(id, data);
    if (readerCommentaryCache[key]) return Promise.resolve(readerCommentaryCache[key]);
    var params = new URLSearchParams({ book: data.book.he, chapter: String(data.chapter), commentary: id });
    if (locale !== "he") params.set("lang", "en");
    return apiFetch("/api/commentary?" + params.toString()).then(function (response) {
      if (!response.ok) throw new Error("commentary " + response.status);
      return response.json();
    }).then(function (loaded) {
      readerCommentaryCache[key] = loaded;
      return loaded;
    });
  }

  // A long note is shown shortened, with a button for the rest. It can only be measured once
  // its disclosure is open, so the button is added then.
  function clampNote(details, content) {
    content.classList.add("clamped");
    details.addEventListener("toggle", function () {
      if (!details.open || details.querySelector(".rashi-more")) return;
      if (content.scrollHeight <= content.clientHeight + 4) {
        content.classList.remove("clamped");
        return;
      }
      var more = el("button", "copy rashi-more", t(locale, "reader.showMore"));
      more.type = "button";
      more.addEventListener("click", function () {
        var open = content.classList.toggle("clamped");
        more.textContent = t(locale, open ? "reader.showMore" : "reader.showLess");
      });
      details.appendChild(more);
    });
  }

  // A commentary's note under a verse, among that verse's other notes in the order the
  // commentaries are listed, whichever answered first. Its text is limited at build time
  // to <b>/<small>/<br> (scripts/build_dataset.py's clean_rashi_comment), as Rashi's is.
  function insertCommentaryNote(body, commentary, text, order, lang) {
    var details = el("details", "rashi");
    details.dataset.order = String(order);
    details.appendChild(el("summary", null, commentaryName(commentary)));
    var content = hebrewSpan("div", "rashi-text", null);
    if (commentary.lang === "en" || lang === "en") {
      // An English commentary reads left to right, with its Hebrew quotations set inside it.
      content.lang = "en";
      content.setAttribute("dir", "ltr");
    }
    appendNoteHtml(content, text);
    details.appendChild(content);
    if (commentary.clamp) clampNote(details, content);
    var later = null;
    body.querySelectorAll("details").forEach(function (note) {
      if (!later && Number(note.dataset.order) > order) later = note;
    });
    body.insertBefore(details, later);
  }

  function commentaryCredit(loaded, name) {
    if (loaded.license === "unknown") return t(locale, "reader.commentaryCreditUnknown", { name: name });
    return loaded.license ? t(locale, "reader.commentaryCredit", { name: name, license: loaded.license }) : "";
  }

  var READER_MIDRASH_KEY = "pasuk-leshem:reader-midrash";
  // The midrashim are one line in the commentaries list; ticked, each Torah verse gets a closed
  // "Midrashim" note that holds a row of them, one picked at a time (the last pick is kept).
  var MIDRASH_GROUP_ID = "midrashim";

  function midrashShown(data) {
    var info = readerBookInfo(data.book.he);
    return readerCommentaryChoice.indexOf(MIDRASH_GROUP_ID) !== -1 &&
      readerMidrashList().length > 0 && !!info && info.section === "תורה";
  }

  function loadMidrashChoice() {
    try {
      return localStorage.getItem(READER_MIDRASH_KEY) || "";
    } catch (err) {
      return ""; // private browsing: the block opens with none chosen
    }
  }

  function saveMidrashChoice(id) {
    try {
      localStorage.setItem(READER_MIDRASH_KEY, id);
    } catch (err) {
      /* the choice holds until the page is reloaded */
    }
  }

  // One midrash's passages on one verse. The text was limited at build time to <b>/<small>/<br>,
  // as the commentaries' is.
  function showMidrash(midrash, data, verse, out) {
    out.textContent = "";
    var name = commentaryName(midrash);
    var status = el("p", "attribution", t(locale, "reader.commentaryLoading", { name: name }));
    out.appendChild(status);
    loadReaderCommentary(midrash.id, data).then(function (loaded) {
      if (readerData !== data) return;
      out.textContent = "";
      var passages = loaded.verses.filter(function (own) { return own.verse === verse; });
      if (!passages.length) {
        out.appendChild(el("p", "attribution", t(locale, "reader.midrashNone", { name: name })));
        return;
      }
      passages.forEach(function (passage) {
        var content = hebrewSpan("div", "rashi-text midrash-passage", null);
        appendNoteHtml(content, passage.text);
        out.appendChild(content);
      });
      out.appendChild(el("p", "attribution", commentaryCredit(loaded, name)));
    }).catch(function () {
      if (readerData === data) {
        out.textContent = "";
        out.appendChild(el("p", "attribution", t(locale, "reader.commentaryError", { name: name })));
      }
    });
  }

  // The closed note under one verse that holds the midrashim: a row to pick from when opened.
  function midrashNote(data, verse) {
    var list = readerMidrashList();
    var block = el("details", "reader-midrashim");
    block.appendChild(el("summary", null, t(locale, "reader.midrashim")));
    var chips = el("div", "midrash-chips");
    var out = el("div", "midrash-out");
    function choose(midrash) {
      saveMidrashChoice(midrash.id);
      chips.querySelectorAll("button").forEach(function (chip) {
        chip.setAttribute("aria-pressed", chip.dataset.id === midrash.id ? "true" : "false");
      });
      showMidrash(midrash, data, verse, out);
    }
    list.forEach(function (midrash) {
      var chip = el("button", "midrash-chip", commentaryName(midrash));
      chip.type = "button";
      chip.dataset.id = midrash.id;
      chip.setAttribute("aria-pressed", "false");
      chip.addEventListener("click", function () { choose(midrash); });
      chips.appendChild(chip);
    });
    block.appendChild(chips);
    block.appendChild(out);
    block.addEventListener("toggle", function () {
      if (!block.open || out.hasChildNodes()) return;
      var chosen = loadMidrashChoice();
      var last = list.filter(function (midrash) { return midrash.id === chosen; })[0];
      if (last) choose(last);
    });
    return block;
  }

  // Outside Hebrew, Rashi's English replaces his Hebrew under each verse that has it; a verse or
  // chapter without a translation keeps the Hebrew.
  function showEnglishRashi(data, bodies, render) {
    if (locale === "he" || readerCommentaryChoice.indexOf("rashi") === -1) return;
    var key = commentaryCacheKey("rashi", data);
    var params = new URLSearchParams({ book: data.book.he, chapter: String(data.chapter), commentary: "rashi", lang: "en" });
    var request = readerCommentaryCache[key]
      ? Promise.resolve(readerCommentaryCache[key])
      : apiFetch("/api/commentary?" + params.toString()).then(function (response) {
        if (!response.ok) throw new Error("rashi " + response.status);
        return response.json();
      }).then(function (loaded) {
        readerCommentaryCache[key] = loaded;
        return loaded;
      });
    request.then(function (loaded) {
      if (render !== readerRender || loaded.lang !== "en") return;
      loaded.verses.forEach(function (verse) {
        var body = bodies[verse.verse] && bodies[verse.verse].querySelector("details.rashi > .rashi-text");
        if (!body) return;
        body.textContent = "";
        body.lang = "en";
        body.setAttribute("dir", "ltr");
        appendNoteHtml(body, verse.text);
      });
    }).catch(function () { /* his Hebrew stays, as it comes with the chapter */ });
  }

  // The ticked commentaries other than Rashi, fetched one by one for the page just drawn.
  function showReaderCommentaries(data, bodies) {
    var render = ++readerRender;
    showEnglishRashi(data, bodies, render);
    // The credits and "not available" lines sit together under one title that opens on tap.
    var sources = null;
    readerCommentaryList().forEach(function (commentary, order) {
      if (commentary.id === "rashi" || commentary.id === MIDRASH_GROUP_ID || readerCommentaryChoice.indexOf(commentary.id) === -1) return;
      var name = commentaryName(commentary);
      var status = el("p", "attribution", t(locale, "reader.commentaryLoading", { name: name }));
      if (!sources) {
        sources = el("details", "reader-sources");
        sources.appendChild(el("summary", null, t(locale, "reader.sources")));
        readerPageEl.appendChild(sources);
      }
      sources.appendChild(status);
      loadReaderCommentary(commentary.id, data).then(function (loaded) {
        if (render !== readerRender) return;
        loaded.verses.forEach(function (verse) {
          if (bodies[verse.verse]) insertCommentaryNote(bodies[verse.verse], commentary, verse.text, order, loaded.lang);
        });
        if (readerData === data) rememberRecent(data);
        status.textContent = !loaded.verses.length
          ? t(locale, "reader.commentaryNone", { name: name })
          : commentaryCredit(loaded, name);
        status.hidden = !status.textContent;
      }).catch(function () {
        if (render === readerRender) status.textContent = t(locale, "reader.commentaryError", { name: name });
      });
    });
  }

  function readerHash(position) {
    return "#/read/" + encodeURIComponent(position.book) + "/" + position.chapter +
      (position.verse ? "/" + position.verse : "") +
      (position.verse && position.to ? "-" + position.to.chapter + ":" + position.to.verse : "");
  }

  function readerPositionFromHash() {
    var match = /^#\/read\/([^/]+)\/(\d+)(?:\/(\d+)(?:-(\d+):(\d+))?)?$/.exec(location.hash);
    if (!match) return null;
    try {
      var position = { book: decodeURIComponent(match[1]), chapter: Number(match[2]) };
      if (match[3]) position.verse = Number(match[3]);
      if (match[4]) position.to = { chapter: Number(match[4]), verse: Number(match[5]) };
      return position;
    } catch (err) {
      return null; // a malformed %-escape
    }
  }

  function readerBookInfo(he) {
    if (!readerBooks) return null;
    for (var i = 0; i < readerBooks.length; i++) {
      if (readerBooks[i].he === he) return readerBooks[i];
    }
    return null;
  }

  // What is on screen, in numbers: the open book and chapter, then the whole Tanakh by section.
  // Everything comes from /api/books, which the reader already holds.
  var readerInfoDialog = document.getElementById("reader-info-dialog");
  var readerInfoBody = document.getElementById("reader-info-body");

  function infoLine(label, value) {
    var line = el("p", "reader-info-line");
    line.appendChild(el("strong", null, label + ": "));
    line.appendChild(document.createTextNode(value));
    return line;
  }

  function renderReaderInfo() {
    readerInfoBody.textContent = "";
    var book = readerData ? readerBookInfo(readerData.book.he) : null;
    if (book) {
      readerInfoBody.appendChild(el("h3", null, book[locale] || book.he));
      readerInfoBody.appendChild(infoLine(t(locale, "info.section"), sectionName(book.section)));
      readerInfoBody.appendChild(infoLine(t(locale, "info.chapters"), String(book.chapters)));
      readerInfoBody.appendChild(infoLine(t(locale, "info.versesInChapter"), String(readerData.verses.length)));
    }
    if (!readerBooks) return;
    readerInfoBody.appendChild(el("h3", null, t(locale, "info.tanakh")));
    var chapters = readerBooks.reduce(function (sum, item) { return sum + item.chapters; }, 0);
    readerInfoBody.appendChild(el("p", "reader-info-line", t(locale, "info.tanakhTotal", { books: readerBooks.length, chapters: chapters })));
    var sections = [];
    readerBooks.forEach(function (item) {
      var group = sections.filter(function (entry) { return entry.name === item.section; })[0];
      if (!group) {
        group = { name: item.section, books: [] };
        sections.push(group);
      }
      group.books.push(item);
    });
    sections.forEach(function (section) {
      var fold = el("details", "reader-info-section");
      fold.appendChild(el("summary", null, sectionName(section.name) + " · " + section.books.length));
      var list = el("ul", "reader-info-list");
      section.books.forEach(function (item) {
        list.appendChild(el("li", null, (item[locale] || item.he) + " — " + t(locale, "info.chaptersCount", { n: item.chapters })));
      });
      fold.appendChild(list);
      readerInfoBody.appendChild(fold);
    });
  }

  document.getElementById("reader-info").addEventListener("click", function () {
    renderReaderInfo();
    readerInfoDialog.showModal();
  });

  // A link from a search result to its verse in the chapter.
  function readerLink(verse) {
    var position = { book: verse.book.he, chapter: verse.chapter, verse: verse.verse };
    var link = el("a", "copy", t(locale, "reader.openInReader"));
    link.href = readerHash(position);
    link.addEventListener("click", function (event) {
      event.preventDefault();
      openReader(position, true);
    });
    return link;
  }

  // "More about the custom" explains the name search, so it shows only there (not for a phrase search or the other views).
  function syncFooterAbout() {
    document.querySelector(".footer-about").hidden = !(activeView === "search" && mode === "name");
  }

  function showView(name) {
    activeView = name;
    syncFooterAbout();
    var searching = name === "search";
    form.hidden = !searching;
    results.hidden = !searching;
    searchHeadEl.hidden = !searching;
    readerEl.hidden = name !== "read";
    weekEl.hidden = name !== "week";
    dailyEl.hidden = name !== "daily";
    viewTabs.querySelectorAll(".view-tab").forEach(function (tab) {
      var active = tab.dataset.view === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function populateReaderBooks() {
    readerBookSelect.textContent = "";
    // Each book under its section (Torah, Prophets, Writings), as in the search scope.
    var groups = {};
    readerBooks.forEach(function (book) {
      if (!groups[book.section]) {
        groups[book.section] = document.createElement("optgroup");
        groups[book.section].label = sectionName(book.section);
        readerBookSelect.appendChild(groups[book.section]);
      }
      var option = document.createElement("option");
      option.value = book.he;
      option.textContent = book[locale] || book.he;
      groups[book.section].appendChild(option);
    });
    syncReaderPickers();
  }

  function syncReaderPickers() {
    if (!readerPosition) return;
    var info = readerBookInfo(readerPosition.book);
    readerBookSelect.value = readerPosition.book;
    readerChapterSelect.textContent = "";
    if (!info) return;
    for (var chapter = 1; chapter <= info.chapters; chapter++) {
      var option = document.createElement("option");
      option.value = String(chapter);
      option.textContent = locale === "he" ? info.chaptersHe[chapter - 1] : String(chapter);
      readerChapterSelect.appendChild(option);
    }
    readerChapterSelect.value = String(readerPosition.chapter);
  }

  // The chapter before or after the open one, named as its own title would be.
  function neighborNames(chapter) {
    if (!chapter) return null;
    var info = readerBookInfo(chapter.book);
    return [((info && info[locale]) || chapter.book) + " " + numeralOf(chapter.chapter)];
  }

  var readerSteps = ReaderSteps.create(readerEl); // static/reader-steps.js

  function syncReaderNav(data) {
    readerSteps.show(data && neighborNames(data.previous), data && neighborNames(data.next));
  }

  // Apps and sites that go further with the same text, shown folded under the page. External
  // addresses, fixed here: nothing in a link or a response chooses where these go.
  var STUDY_LINKS = {
    tanakh: [
      ["sefariaApp", "https://www.sefaria.org/app"],
      ["alhatorah", "https://www.alhatorah.org"],
      ["mechonMamre", "https://www.mechon-mamre.org"],
      ["steinsaltzStudy", "https://play.google.com/store/apps/details?id=app.steinsaltz.study"],
      ["steinsaltzTanakh", "https://play.google.com/store/apps/details?id=il.ac.cet.ntn"],
      ["n929", "https://www.929.org.il/p/home"],
    ],
  };

  // The chapter itself on Sefaria, by the book's English name, as the Steinsaltz link above is made.
  function sefariaChapterLink(data) {
    var book = data.book.en.replace(/ /g, "_");
    return ["sefariaPage", "https://www.sefaria.org/" + encodeURIComponent(book) + "." + data.chapter + "?lang=he"];
  }

  // Steinsaltz's commentary on the chapter, on Sefaria's Israeli site.
  function steinsaltzChapterLink(data) {
    var book = data.book.en.replace(/ /g, "_");
    return ["steinsaltzPage", "https://www.sefaria.org.il/Steinsaltz_on_" + book + "." + data.chapter + "?lang=he"];
  }

  function appendStudyLinks(kind, data) {
    var links = [sefariaChapterLink(data), steinsaltzChapterLink(data)].concat(STUDY_LINKS[kind]);
    var fold = el("details", "study-links");
    fold.appendChild(el("summary", null, t(locale, "reader.moreStudy")));
    var list = el("ul", "settings-apps");
    links.forEach(function (link) {
      var item = el("li");
      var anchor = el("a");
      anchor.href = link[1];
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.appendChild(el("span", "settings-app-name", t(locale, "studyLink." + link[0])));
      item.appendChild(anchor);
      list.appendChild(item);
    });
    fold.appendChild(list);
    readerPageEl.appendChild(fold);
  }

  // Where the chapter has an English translation, a switch between it and the Hebrew; the
  // English replaces each verse while it is chosen. A chapter without one stays in Hebrew.
  function showEnglishText(data) {
    if (locale === "he") return;
    chapterTranslation(data.book.he, data.chapter).then(function (loaded) {
      if (readerData !== data || !loaded.verses.some(Boolean)) return;
      readerPageEl.insertBefore(textLangSwitch(function () { renderReaderChapter(data); }), readerPageEl.firstChild);
      if (textLang() !== "en") return;
      loaded.verses.forEach(function (english, index) {
        var node = readerPageEl.querySelector('.reader-verse[data-verse="' + (index + 1) + '"] .verse');
        if (!english || !node) return;
        node.textContent = english;
        node.lang = "en";
        node.setAttribute("dir", "ltr");
      });
      pageCredits(readerPageEl).appendChild(el("p", "attribution", t(locale, "reader.translationCredit", { license: loaded.license || "" })));
    }).catch(function () { /* the Hebrew stays, as it came with the page */ });
  }

  // Where the open chapter sits in its book and how much there is to read, as a quiet line.
  function positionNote(data) {
    var info = readerBookInfo(data.book.he);
    var parts = [];
    if (info && info.chapters) parts.push(t(locale, "reader.position.chapter", { n: data.chapter, total: info.chapters }));
    parts.push(t(locale, "reader.position.verses", { n: data.verses.length }));
    var words = data.verses.reduce(function (sum, verse) {
      return sum + verse.text.split(/\s+/).filter(Boolean).length;
    }, 0);
    if (words) {
      parts.push(t(locale, "reader.position.words", { n: words }));
    }
    var learned = learnedIn(data.book.he);
    if (learned && info && info.chapters) parts.push(t(locale, "reader.position.learned", { n: learned, total: info.chapters }));
    var streak = learningStreak(learnedDays(), new Date());
    if (streak >= 2) parts.push(t(locale, "reader.position.streak", { n: streak }));
    if (!parts.length) return null;
    var note = el("p", "reader-position", parts.join(" · "));
    return note;
  }

  // The local dates (YYYY-MM-DD) on which a page was marked as learned.
  function learnedDays() {
    var days = new Set();
    Object.values(readDone()).forEach(function (mark) {
      var when = new Date(mark);
      if (!isNaN(when.getTime())) days.add(localDateKey(when));
    });
    return days;
  }

  function localDateKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  // Consecutive days with something learned, ending today (or yesterday, while today is still open).
  function learningStreak(days, today) {
    var cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!days.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    var streak = 0;
    while (days.has(localDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  // A thin bar at the top of the screen showing how far down the open page the visitor is. It follows
  // the "show numbers" setting.
  // The book and chapter stay in view at the top once the title has scrolled away; a tap goes back up.
  var citeBar = el("button", "reader-cite-bar");
  citeBar.type = "button";
  citeBar.hidden = true;
  document.body.appendChild(citeBar);
  var citeFrame = 0;

  function updateCiteBar() {
    citeFrame = 0;
    var title = document.getElementById("reader-citation");
    var shown = !!title && title.offsetParent !== null && title.textContent !== "" && title.getBoundingClientRect().bottom < 0;
    citeBar.hidden = !shown;
    if (shown) {
      citeBar.textContent = title.textContent;
      citeBar.lang = title.lang;
      citeBar.dir = title.dir;
    }
    if (shown) document.documentElement.style.setProperty("--cite-h", citeBar.offsetHeight + "px");
    else document.documentElement.style.removeProperty("--cite-h");
  }

  citeBar.addEventListener("click", function () {
    document.getElementById("reader-citation").scrollIntoView({ block: "start", behavior: "smooth" });
  });
  ["scroll", "resize"].forEach(function (name) {
    window.addEventListener(name, function () {
      if (!citeFrame) citeFrame = window.requestAnimationFrame(updateCiteBar);
    }, { passive: true });
  });

  var readerProgressEl = el("div", "reader-progress");
  readerProgressEl.hidden = true;
  document.body.appendChild(readerProgressEl);
  var readerProgressFrame = 0;

  function updateReaderProgress() {
    readerProgressFrame = 0;
    var rect = readerPageEl.getBoundingClientRect();
    var active = !readerEl.hidden && showNumbers() && !!readerData && rect.height > window.innerHeight;
    readerProgressEl.hidden = !active;
    if (!active) return;
    // How much of the page has come into view so far: its bottom edge on screen counts as read.
    var fraction = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / rect.height));
    readerProgressEl.style.setProperty("--p", fraction.toFixed(3));
    citeBar.style.setProperty("--p", fraction.toFixed(3));
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!readerProgressFrame) readerProgressFrame = window.requestAnimationFrame(updateReaderProgress);
    },
    { passive: true }
  );

  // How many chapters of a book are marked as learned; the keys are "book|chapter".
  function learnedIn(bookHe) {
    var done = readDone();
    return Object.keys(done).filter(function (key) { return done[key] && key.indexOf(bookHe + "|") === 0; }).length;
  }

  // The "learned" count in the position line follows the button.
  function refreshPositionNote() {
    var current = readerPageEl.querySelector(".reader-position");
    var fresh = readerData && current ? positionNote(readerData) : null;
    if (fresh) current.replaceWith(fresh);
    updateReaderProgress();
  }

  function renderReaderChapter(data) {
    readerPageEl.textContent = "";
    readerCitationEl.textContent = savedTitle({ title: data.ref, data: data });
    var position = positionNote(data);
    if (position) readerPageEl.appendChild(position);
    updateReaderProgress();
    if (readerShowingSaved) readerPageEl.appendChild(el("p", "attribution", t(locale, "reader.savedCopy")));
    var withRashi = readerCommentaryChoice.indexOf("rashi") !== -1;
    var showMidrashim = midrashShown(data);
    var bodies = {};
    data.verses.forEach(function (verse) {
      var row = el("div", "reader-verse");
      row.dataset.verse = String(verse.verse);
      row.appendChild(el("span", "reader-verse-num", locale === "he" ? verse.verseHe : String(verse.verse)));
      var body = el("div", "reader-verse-body");
      body.appendChild(hebrewSpan("p", "verse", verse.text));
      var rashi = withRashi ? rashiDisclosure(verse) : null;
      if (rashi) body.appendChild(rashi);
      if (showMidrashim) body.appendChild(midrashNote(data, verse.verse));
      bodies[verse.verse] = body;
      row.appendChild(body);
      readerPageEl.appendChild(row);
    });
    showReaderCommentaries(data, bodies);
    showEnglishText(data);
    appendStudyLinks("tanakh", data);
    // Redrawn for Rashi or a language switch: keep the mark, without scrolling again.
    if (readerRange) markReaderRange(data);
    else if (readerPosition && readerPosition.verse) markReaderTarget(readerPosition.verse);
    drawSectionTitles();
    bookmarks.refresh();
    syncReaderNav(data);
  }

  // Mark the verse a search result linked to, so it can be found.
  function markReaderTarget(verse) {
    var row = readerPageEl.querySelector('[data-verse="' + verse + '"]');
    if (row) row.classList.add("reader-verse-target");
    return row;
  }

  // Show only the verses of the range that fall in this chapter, as a day's part of the parasha,
  // with a line above them to show the whole chapter and back. A chapter the range does not
  // reach is shown whole.
  function markReaderRange(data) {
    if (readerRange.book !== data.book.he) return;
    var from = readerRange.from.chapter * 1000 + readerRange.from.verse;
    var to = readerRange.to.chapter * 1000 + readerRange.to.verse;
    var inside = 0;
    readerPageEl.querySelectorAll("[data-verse]").forEach(function (row) {
      var here = data.chapter * 1000 + Number(row.dataset.verse);
      if (here >= from && here <= to) {
        row.classList.add("reader-verse-target");
        inside += 1;
      } else {
        row.classList.add("reader-verse-outside");
      }
    });
    if (!inside) return;
    // A day that goes on into the next chapter says so under its last verse here, and goes on there.
    if (to > data.chapter * 1000 + 999 && data.next) {
      var targets = readerPageEl.querySelectorAll(".reader-verse-target");
      var more = el("button", "copy reader-range-continue", t(locale, "reader.rangeContinue"));
      more.type = "button";
      more.addEventListener("click", function () { goToReaderChapter(data.next); });
      targets[targets.length - 1].after(more);
    }
    var note = el("p", "reader-range-note");
    var toggle = el("button", "copy");
    toggle.type = "button";
    function sync() {
      readerPageEl.classList.toggle("show-whole-chapter", !!readerRange.showAll);
      note.firstChild.textContent = t(locale, readerRange.showAll ? "reader.rangeMarked" : "reader.rangeOnly") + " ";
      toggle.textContent = t(locale, readerRange.showAll ? "reader.rangeOnlyButton" : "reader.rangeWholeButton");
    }
    note.appendChild(document.createTextNode(""));
    note.appendChild(toggle);
    toggle.addEventListener("click", function () {
      readerRange.showAll = !readerRange.showAll;
      sync();
    });
    sync();
    readerPageEl.insertBefore(note, readerPageEl.firstChild);
  }

  // Bring that verse into view.
  function showReaderTarget(verse) {
    var row = markReaderTarget(verse);
    if (!row) return false;
    row.scrollIntoView({ block: "center" });
    return true;
  }

  // The chapter drawn from the device at start (openLastRead), kept on screen until its live version arrives.
  var deviceCopyKey = null;

  // `peek` is for the guide, which only shows the chapter: it is not one that was read.
  function showReaderChapter(position, pushHash, stayPut, peek) {
    var request = ++readerRequest;
    var keepCopy = deviceCopyKey === position.book + "|" + position.chapter;
    deviceCopyKey = null;
    readerShowingSaved = false;
    readerPosition = position;
    readerRange = position.range || (position.verse && position.to
      ? { book: position.book, from: { chapter: position.chapter, verse: position.verse }, to: position.to }
      : null);
    readerData = null;
    syncSaveButton();
    syncReaderPickers();
    syncReaderNav(null);
    if (pushHash && location.hash !== readerHash(position)) {
      history.pushState(null, "", readerHash(position));
    }

    if (!keepCopy) {
      readerCitationEl.textContent = "";
      readerPageEl.setAttribute("aria-busy", "true");
      readerPageEl.textContent = "";
      var skeleton = el("div", "skeleton");
      for (var i = 0; i < 4; i++) skeleton.appendChild(el("div", "line"));
      readerPageEl.appendChild(skeleton);
    }
    var disarm = armWaking();

    var params = new URLSearchParams({ book: position.book, chapter: String(position.chapter) });
    apiFetch("/api/chapter?" + params.toString())
      .then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok) {
            var failure = new Error("chapter " + response.status);
            failure.userMessage = body.code && t(locale, "error.code." + body.code);
            throw failure;
          }
          return body;
        }, function () {
          throw new Error("chapter " + response.status); // an error body that is not JSON
        });
      })
      .then(function (data) {
        if (request !== readerRequest) return;
        readerData = data;
        readerGood = { book: position.book, chapter: position.chapter };
        if (!peek) saveReaderPosition(position);
        renderReaderChapter(data);
        if (!peek) rememberRecent(data);
        syncSaveButton();
        if (!(position.verse && showReaderTarget(position.verse)) && !stayPut) readerEl.scrollIntoView({ block: "start" });
      })
      .catch(function (error) {
        if (request !== readerRequest || keepCopy) return; // the device copy stays if the server cannot answer
        return keptCopy(position.book + "|" + position.chapter).then(function (kept) {
          if (request !== readerRequest) return;
          if (kept && !error.userMessage) {
            openSaved(kept, true, stayPut);
            return;
          }
          // The Read tab goes back to a chapter that exists. The pickers show no choice, since none
          // is open, so any book picked there recovers from a bad link.
          readerPosition = readerGood || (readerBooks ? { book: readerBooks[0].he, chapter: 1 } : position);
          syncReaderPickers();
          readerBookSelect.selectedIndex = -1;
          readerChapterSelect.selectedIndex = -1;
          readerPageEl.textContent = "";
          readerPageEl.appendChild(readerErrorNotice(error));
        });
      })
      .then(function () {
        if (request === readerRequest) readerPageEl.setAttribute("aria-busy", "false");
        disarm();
      });
  }

  function ensureReaderBooks() {
    if (readerBooks) return Promise.resolve();
    var disarm = armWaking();
    return apiFetch("/api/books")
      .then(function (response) {
        if (!response.ok) throw new Error("books " + response.status);
        return response.json();
      })
      .then(function (data) {
        readerBooks = data.books;
        readerCommentaries = Array.isArray(data.commentaries) ? data.commentaries : [];
        searchSources = Array.isArray(data.searchSources) ? data.searchSources : [];
        disarm();
      }, function (error) {
        disarm();
        throw error;
      });
  }

  // `position` is where to open; without one, where the visitor left off, or the
  // first chapter of the first book.
  function openReader(position, pushHash, replaceCopy, stayPut) {
    showView("read");
    syncReaderTools();
    ensureReaderBooks()
      .then(function () {
        var start = position || readerPosition || loadReaderPosition() || { book: readerBooks[0].he, chapter: 1 };
        readerPosition = start;
        syncReaderCommentaries();
        syncReaderTools();
        populateReaderBooks();
        // A saved chapter opened while the server was waking stays: do not replace it now.
        // The device copy drawn at the start (openLastRead) is replaced by the live one.
        if (readerShowingSaved && !replaceCopy) return;
        readerShowingSaved = false;
        showReaderChapter(start, pushHash, stayPut);
      })
      .catch(function (error) {
        // Without the server the saved chapters are still there to open.
        syncReaderTools();
        if (readerShowingSaved) return; // the device copy stays if the server cannot answer
        readerPageEl.textContent = "";
        readerPageEl.appendChild(readerErrorNotice(error));
      });
  }

  // Open `wanted` (a chapter linked to), or where the visitor left off. The copy of that chapter kept
  // on the device is drawn at once, so the first screen does not wait on a server that may be waking.
  function openLastRead(wanted, pushHash) {
    var position = wanted || loadReaderPosition();
    var key = position && position.book + "|" + position.chapter;
    savedAll()
      .then(function (items) { return items.find(function (item) { return item.id === key; }); })
      .catch(function () { return null; }) // no device copy: the chapter is fetched as usual
      .then(function (kept) {
        if (kept) {
          showView("read");
          // A day's verses, or a verse linked to, are marked in the copy as they are in the live page.
          readerRange = wanted && wanted.range ? wanted.range : wanted && wanted.verse && wanted.to
            ? { book: wanted.book, from: { chapter: wanted.chapter, verse: wanted.verse }, to: wanted.to }
            : null;
          openSaved(kept, true, !pushHash); // the page loading is not a jump to the reader
          deviceCopyKey = key;
          // The address is set now, not once the server answers, so back and reload work without it.
          if (pushHash && wanted && location.hash !== readerHash(wanted)) history.pushState(null, "", readerHash(wanted));
        }
        openReader(wanted || null, !!pushHash, true, !pushHash);
      });
  }

  function goToReaderChapter(ref) {
    showReaderChapter({ book: ref.book, chapter: ref.chapter, range: readerRange }, true);
  }

  viewTabs.addEventListener("click", function (event) {
    var tab = event.target.closest(".view-tab");
    if (!tab) return;
    if (tab.dataset.view === "read") {
      bookmarks.arrive();
      if (!openBookmarkFromAfar()) openReader(null, true, false, true);
    } else if (tab.dataset.view === "week") {
      openWeek(true);
    } else if (tab.dataset.view === "daily") {
      openDaily(true);
    } else if (!readerEl.hidden || !weekEl.hidden || !dailyEl.hidden) {
      showView("search");
      history.pushState(null, "", searchHash || location.pathname + location.search);
    }
  });

  readerBookSelect.addEventListener("change", function () {
    var kept = bookmarks.latest(function (id) { return id === readerBookSelect.value; });
    if (kept) openBookmark(kept);
    else showReaderChapter({ book: readerBookSelect.value, chapter: 1 }, true);
  });

  readerChapterSelect.addEventListener("change", function () {
    showReaderChapter({ book: readerPosition.book, chapter: Number(readerChapterSelect.value) }, true);
  });

  // Left and right arrows turn the page toward the button they point at: with a right-to-left layout
  // "next" is the one on the left. A swipe goes the other way, as pages turn in a book. Not while typing, choosing, with a dialog
  // open, or when text is being selected.
  function turnReaderPage(forward) {
    if (!readerData || readerEl.hidden) return;
    var target = forward ? readerData.next : readerData.previous;
    if (target) goToReaderChapter(target);
  }

  function readerPagesLeftToRight() {
    return document.documentElement.dir !== "rtl";
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    if (document.querySelector("dialog[open]")) return;
    if (event.target.closest && event.target.closest("input, select, textarea, [contenteditable]")) return;
    // Arrow left is "next" when the layout runs right to left, "previous" when it runs left to right.
    turnReaderPage((event.key === "ArrowLeft") === !readerPagesLeftToRight());
  });

  var readerSwipe = null;
  readerEl.addEventListener("touchstart", function (event) {
    var touch = event.touches[0];
    var single = event.touches.length === 1;
    var plain = !event.target.closest("select, input, textarea, button, summary, a, details[open] .reader-saved-panel");
    readerSwipe = single && touch && plain ? { x: touch.clientX, y: touch.clientY, at: Date.now() } : null;
  }, { passive: true });
  readerEl.addEventListener("touchend", function (event) {
    var start = readerSwipe;
    readerSwipe = null;
    var touch = event.changedTouches[0];
    if (!start || !touch) return;
    var dx = touch.clientX - start.x;
    var dy = touch.clientY - start.y;
    var quick = Date.now() - start.at < 600;
    var mostlySideways = Math.abs(dx) >= 70 && Math.abs(dx) >= Math.abs(dy) * 1.8;
    if (!quick || !mostlySideways) return;
    if (window.getSelection && String(window.getSelection())) return; // selecting text, not turning
    // A swipe turns the page as a book does: with a right-to-left layout, dragging to the right goes on.
    turnReaderPage((dx < 0) === readerPagesLeftToRight());
  }, { passive: true });

  readerEl.addEventListener("click", function (event) {
    if (!readerData) return;
    if (event.target.closest(".reader-prev") && readerData.previous) goToReaderChapter(readerData.previous);
    if (event.target.closest(".reader-next") && readerData.next) goToReaderChapter(readerData.next);
  });

  readerSaveBtn.addEventListener("click", toggleSaved);
  readerDoneBtn.addEventListener("click", toggleDone);
  readerDoneBottom.addEventListener("click", toggleDone);
  readerDownloadBtn.addEventListener("click", downloadReaderPage);
  // --- Copy and share the text being read -------------------------------------------------------
  // A tap on a passage offers copy and share for it; the share button also offers the whole page;
  // text the visitor selects gets a bar at the bottom. Every copy ends with where it is from.
  var READER_UNIT = ".reader-verse";
  var READER_BAR_HIDE_MS = 600; // a tap on the bar clears the selection first; the bar outlives it for this long
  var readerSelectionText = "";
  var readerBarTimer = null;

  function verseNumber(unit) {
    var number = unit.querySelector(".reader-verse-num");
    return number ? number.textContent.trim() : unit.dataset.verse;
  }

  function verseText(unit) {
    var verse = unit.querySelector(".verse");
    return (verse ? verse.textContent : unit.textContent).trim();
  }

  function readerCitationText() {
    return readerCitationEl.textContent;
  }

  function withSource(text, source) {
    return text + "\n\n— " + source;
  }

  function readerCopyUnits() {
    return Array.prototype.slice.call(readerPageEl.querySelectorAll(READER_UNIT));
  }

  // Where the visitor stopped, a line of the page: remembered, or chosen by its number (static/bookmarks.js).
  // A verse is "chapter.verse". One marked while reading a day of the parasha also carries that day, so
  // going back opens the day again: ":" its verses, ":" its week and number.
  function bookmarkPlace(unit) {
    if (!readerData || !unit) return null;
    var place = readerData.chapter + "." + unit.dataset.verse;
    var weekDay = openWeekDay();
    if (weekDay) {
      place += ":" + [readerRange.from.chapter, readerRange.from.verse, readerRange.to.chapter, readerRange.to.verse].join(".") +
        ":" + weekDay.replace(/\D/g, "");
    }
    return { id: readerData.book.he, place: place };
  }

  function numeralOf(number) {
    return locale === "he" ? hebrewNumeral(Number(number)) : String(number);
  }

  function bookmarkTitle(mark) {
    var spot = mark.place.split(":")[0].split(".");
    var info = Array.isArray(readerBooks) ? readerBookInfo(mark.id) : null;
    return ((info && info[locale]) || mark.id) + " " + spot.map(numeralOf).join(locale === "he" ? " " : ":");
  }

  function openBookmark(mark) {
    bookmarks.arrive(true, mark.place);
    var parts = mark.place.split(":");
    var chapter = Number(parts[0].split(".")[0]);
    var position = { book: mark.id, chapter: chapter };
    var day = /^(\d{4})(\d\d)(\d\d)(\d)$/.exec(parts[2] || "");
    if (day) {
      var ends = parts[1].split(".").map(Number);
      var start = { chapter: ends[0], verse: ends[1] };
      var end = { chapter: ends[2], verse: ends[3] };
      position.range = { book: mark.id, from: start, to: end };
      rememberWeekDay(day[1] + "-" + day[2] + "-" + day[3] + "|" + day[4], { book: mark.id, start: start, end: end });
    }
    openLastRead(position, true);
  }

  // Opens the page read last on any of the visitor's devices, when it is not the one this device has.
  // A day of the parasha is always opened from its place: the kept position is of the whole chapter.
  function openBookmarkFromAfar() {
    var mark = bookmarks.latest();
    var position = loadReaderPosition();
    if (!mark || (position && mark.place.indexOf(":") === -1 && mark.id + "|" + Bookmarks.pageOf(mark.place) === position.book + "|" + position.chapter)) return false;
    openBookmark(mark);
    return true;
  }

  var BOOKMARKS_KEY = "pasuk-leshem:bookmarks";
  var bookmarks = Bookmarks.create({
    storage: function () { return localStorage; },
    placesKey: "pasuk-leshem:places",
    marksKey: BOOKMARKS_KEY,
    now: Date.now,
    page: readerPageEl,
    unitSelector: READER_UNIT,
    list: document.getElementById("bookmarks"),
    text: function (name, vars) { return t(locale, name, vars); },
    title: bookmarkTitle,
    placeOf: bookmarkPlace,
    open: openBookmark,
    sync: function () { if (drive) drive.changed(); },
    marked: function () { toast(t(locale, "bookmark.saved")); },
    failed: function () { toast(t(locale, "reader.saveFailed")); },
  });
  bookmarks.refresh();

  // The buttons above the text, gathered in one menu (static/reader-menu.js).
  var readerMenu = ReaderMenu.create({
    storage: function () { return localStorage; },
    key: "pasuk-leshem:reader-buttons",
    reader: readerEl,
    menu: document.getElementById("reader-more"),
    panel: document.getElementById("reader-more-panel"),
    arrow: document.getElementById("reader-arrow"),
    setting: document.getElementById("show-reader-buttons"),
    title: document.getElementById("reader-citation"),
    entries: [
      { button: document.getElementById("reader-save"), label: "reader.save" },
      { button: document.getElementById("reader-share"), label: "reader.share" },
      { button: document.getElementById("reader-note-summary"), label: "reader.noteTitle", sign: "✎" },
      { button: document.getElementById("reader-ai-toggle"), label: "reader.aiToggle", sign: "✦" },
      { button: document.getElementById("reader-download"), label: "reader.download" },
      { button: document.getElementById("reader-offline"), label: "offline.readerButton" },
      { button: readerSavedEl.querySelector("summary"), label: "reader.savedList" },
    ],
    text: function (key) { return t(locale, key); },
  });

  function closeReaderCopyRow() {
    Array.prototype.forEach.call(document.querySelectorAll(".copy-row"), function (row) {
      if (row.previousElementSibling) row.previousElementSibling.classList.remove("copy-row-anchor");
      row.remove();
    });
  }

  // The icons of the row of actions, by the label they stand beside: one path each, drawn in a 24x24 box.
  var COPY_ICON = "M9 9h11v11H9zM5 15H4V4h11v1";
  var SHARE_ICON = "M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M12 15V3m0 0L8 7m4-4l4 4";
  var PIN_ICON = "M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21z";
  var ACTION_ICONS = {
    "bookmark.set": PIN_ICON + "M12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
    "bookmark.clear": PIN_ICON + "M10 7.5l4 4m0-4l-4 4",
    "reader.copyVerse": COPY_ICON,
    "reader.copyPage": COPY_ICON,
    "reader.share": SHARE_ICON,
    "reader.sharePage": SHARE_ICON,
    "reader.shareLinkOption": "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1",
  };

  function actionIcon(key) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", ACTION_ICONS[key]);
    svg.appendChild(path);
    return svg;
  }

  function openReaderCopyRow(anchor, entries) {
    closeReaderCopyRow();
    var row = el("div", "copy-row");
    entries.forEach(function (entry) {
      var button = el("button", "copy", t(locale, entry[0]));
      button.type = "button";
      button.prepend(actionIcon(entry[0]));
      button.addEventListener("click", function () {
        closeReaderCopyRow();
        entry[1]();
      });
      row.appendChild(button);
    });
    if (!anchor.classList.contains("reader-head")) anchor.classList.add("copy-row-anchor");
    anchor.after(row);
    // The row can open below the screen's edge, under a long line: bring its buttons into view.
    row.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  readerPageEl.addEventListener("click", function (event) {
    var unit = event.target.closest(READER_UNIT);
    if (!unit || event.target.closest("a, button, summary, details, input, textarea")) return;
    if (String(window.getSelection())) return; // the visitor is selecting text, not tapping
    if (unit.classList.contains("copy-row-anchor")) {
      closeReaderCopyRow();
      return;
    }
    openReaderCopyRow(unit, [
      bookmarks.action(unit),
      ["reader.copyVerse", function () { copyText(withSource(verseText(unit), readerCitationEl.textContent + ":" + verseNumber(unit))); }],
      ["reader.share", function () { shareText(withSource(verseText(unit), readerCitationEl.textContent + ":" + verseNumber(unit))); }],
    ]);
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".copy-row, .copy-row-anchor, #reader-share")) closeReaderCopyRow();
  });

  var readerSelectionBar = el("div", "reader-selection-bar");
  readerSelectionBar.hidden = true;
  var readerSelectionLabels = [];
  var readerSelectionLabel = el("span", "reader-selection-label");
  readerSelectionBar.appendChild(readerSelectionLabel);
  [["reader.copy", copyText], ["reader.share", shareText]].forEach(function (entry) {
    var button = el("button", "submit");
    readerSelectionLabels.push([button, entry[0]]);
    button.type = "button";
    button.addEventListener("click", function () {
      if (!readerSelectionText) return;
      entry[1](withSource(readerSelectionText, readerCitationText()));
      readerSelectionBar.hidden = true;
    });
    readerSelectionBar.appendChild(button);
  });
  readerSelectionBar.addEventListener("mousedown", function (event) { event.preventDefault(); });
  document.body.appendChild(readerSelectionBar);

  document.addEventListener("selectionchange", function () {
    var selection = window.getSelection();
    var text = selection ? selection.toString().trim() : "";
    var inside = text && selection.anchorNode && readerPageEl.contains(selection.anchorNode);
    clearTimeout(readerBarTimer);
    if (inside) {
      readerSelectionText = text;
      readerSelectionLabel.textContent = t(locale, "reader.selected");
      readerSelectionLabels.forEach(function (entry) { entry[0].textContent = t(locale, entry[1]); });
      readerSelectionBar.hidden = false;
      return;
    }
    readerBarTimer = setTimeout(function () {
      readerSelectionBar.hidden = true;
      readerSelectionText = "";
    }, READER_BAR_HIDE_MS);
  });

  // The share button offers the address, as it always did, and the text of the whole page.
  readerShareBtn.addEventListener("click", function () {
    if (!readerPosition) return;
    var head = readerShareBtn.closest(".reader-head");
    if (head.nextElementSibling && head.nextElementSibling.classList.contains("copy-row")) {
      closeReaderCopyRow();
      return;
    }
    openReaderCopyRow(head, [
      ["reader.shareLinkOption", function () { if (readerPosition) shareLink(pageUrl(readerHash(readerPosition)), readerCitationEl.textContent); }],
      ["reader.copyPage", function () { copyText(withSource(readerPageText(), readerCitationText())); }],
      ["reader.sharePage", function () { shareText(withSource(readerPageText(), readerCitationText())); }],
    ]);
  });

  function readerPageText() {
    var units = readerCopyUnits();
    if (!units.length) return readerPageEl.textContent.trim();
    return units.map(function (unit) { return verseNumber(unit) + " " + verseText(unit); }).join("\n");
  }
  document.addEventListener("click", function (event) {
    if (!event.target.closest("#reader-saved")) readerSavedEl.open = false;
  });

  readerCommentariesPanel.addEventListener("change", function (event) {
    var id = event.target.value;
    readerCommentaryChoice = readerCommentaryChoice.filter(function (chosen) { return chosen !== id; });
    if (event.target.checked) readerCommentaryChoice.push(id);
    saveReaderCommentaryChoice(readerCommentaryChoice);
    if (readerData) renderReaderChapter(readerData);
  });

  // The dropdown closes when the visitor taps anywhere else, presses Escape, or tabs out of it.
  document.addEventListener("click", function (event) {
    if (!event.target.closest("#reader-commentaries")) readerCommentariesEl.open = false;
  });
  readerCommentariesEl.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    readerCommentariesEl.open = false;
    readerCommentariesEl.querySelector("summary").focus();
  });
  readerCommentariesEl.addEventListener("focusout", function (event) {
    if (event.relatedTarget && !readerCommentariesEl.contains(event.relatedTarget)) {
      readerCommentariesEl.open = false;
    }
  });

  // --- Weekly parasha ----------------------------------------------------------
  // --- The daily Tanakh cycles ---------------------------------------------------------------------
  //
  // A month of a cycle as a calendar, and the reading of the chosen day, which opens in the reader.
  // The cycles come from static/daily.json (scripts/build_daily.py), so the tab needs no server. What
  // was learned is kept in this browser, per cycle and day. The cycle and day are in the address
  // (#/daily/<cycle>/<YYYY-MM-DD>).
  var DAILY_LAST_KEY = "pasuk-leshem:daily";
  var DAILY_DONE_KEY = "pasuk-leshem:daily-done";
  var dailyEl = document.getElementById("daily");
  var dailyCycleSelect = document.getElementById("daily-cycle");
  var dailyGridEl = document.getElementById("daily-grid");
  var dailyTitleEl = document.getElementById("daily-title");
  var dailyRangeEl = document.getElementById("daily-range");
  var dailyStatsEl = document.getElementById("daily-stats");
  var dailyKindButtons = Array.prototype.slice.call(document.querySelectorAll("#daily-kind button"));
  var DAILY_KIND_KEY = "pasuk-leshem:calendar";
  var dailyKind = "gregorian";
  try {
    if (localStorage.getItem(DAILY_KIND_KEY) === "hebrew") dailyKind = "hebrew";
  } catch (err) {
    /* the Gregorian month */
  }
  var dailyHeadingEl = document.getElementById("daily-heading");
  var dailyListEl = document.getElementById("daily-list");
  var dailyLearnedBtn = document.getElementById("daily-learned");
  var dailyFile = null; // the promise of daily.json
  var dailyState = null; // {cycle, day: "YYYY-MM-DD", anchor: any Date in the month on screen}
  var dailyOpened = null; // {cycle, day, keys}: the day last opened in the reader, and the chapters it is made of

  // A day of a cycle as the reader can open it: its first reading and the chapters it is made of; null when
  // the cycle has no reading for the day.
  function studyDayOf(date, readings) {
    if (!readings || !readings.length) return null;
    return { date: date, position: dailyPosition(readings[0]), keys: dailyChapterKeys(readings) };
  }

  // --- Repeat the day before ---------------------------------------------------
  // A day opened from the calendar offers one button in the reader: the study of the day before, and then
  // back to the day that was opened.
  var PREVIOUS_DAY_SEARCH = 7; // days to look back for one that has a page in the reader
  var readerDay = null; // { cycle, days: [opened, before], showing: 0 | 1, seen }
  var readerDayBtn = document.getElementById("reader-day-switch");
  var readerDayLabel = document.getElementById("reader-day-switch-label");

  // The nearest earlier day of the cycle with something to open: { date, position, keys }, or null.
  function previousStudyDay(cycle, date) {
    function look(step, from) {
      if (step > PREVIOUS_DAY_SEARCH) return Promise.resolve(null);
      var iso = shiftDay(from, -1);
      return loadDaily().then(function (file) { return studyDayOf(iso, (file.days[cycle] || {})[iso]); }).then(function (found) {
        return found ? found : look(step + 1, iso);
      });
    }
    return look(1, date);
  }

  function startReaderDay(cycle, day) {
    var current = { cycle: cycle, days: [day], showing: 0, seen: false };
    readerDay = current;
    previousStudyDay(cycle, day.date).then(function (before) {
      if (readerDay !== current || !before) return;
      current.days.push(before);
      syncReaderDayButton();
    });
  }

  // Shown while the reader is on one of the two days; leaving them (another book or page) ends it.
  function syncReaderDayButton() {
    if (!readerDayBtn) return;
    var shown = readerDay && readerDay.days[readerDay.showing];
    var onDay = Boolean(shown && readerData && shown.keys.indexOf(savedKey(readerData)) !== -1);
    if (onDay) readerDay.seen = true;
    else if (readerDay && readerDay.seen && readerData) readerDay = null; // no page yet: it is still loading
    readerDayBtn.hidden = !(onDay && readerDay.days.length === 2);
    if (readerDayBtn.hidden) return;
    var opened = readerDay.days[0].date === localDateKey(new Date());
    var key = readerDay.showing === 0 ? (opened ? "reader.dayPrev" : "reader.dayPrevOther") : (opened ? "reader.dayBack" : "reader.dayBackOther");
    readerDayLabel.textContent = t(locale, key);
  }

  readerDayBtn.addEventListener("click", function () {
    if (!readerDay || readerDay.days.length < 2) return;
    readerDay.showing = 1 - readerDay.showing;
    readerDay.seen = false; // the reader is on the old page until the new one is drawn
    var shown = readerDay.days[readerDay.showing];
    dailyOpened = { cycle: readerDay.cycle, day: shown.date, keys: shown.keys };
    openLastRead(shown.position, true);
  });

  function loadDaily() {
    if (!dailyFile) {
      dailyFile = fetch("daily.json").then(function (response) {
        if (!response.ok) throw new Error("daily file " + response.status);
        return response.json();
      });
      dailyFile.catch(function () { dailyFile = null; }); // tried again the next time
    }
    return dailyFile;
  }

  function dailyHash(state) {
    return "#/daily/" + encodeURIComponent(state.cycle) + "/" + state.day;
  }

  function dailyPositionFromHash() {
    var match = /^#\/daily\/([^/]+)\/(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
    return match ? { cycle: decodeURIComponent(match[1]), day: match[2] } : null;
  }

  function dailyDone() {
    try {
      var stored = JSON.parse(localStorage.getItem(DAILY_DONE_KEY));
      return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch (err) {
      return {}; // private browsing, or a value that is not JSON: nothing is marked
    }
  }

  function dailyDate(day) {
    var parts = day.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  // A number up to 999 in Hebrew letters, as chapters are written (טו and טז, not יה and יו).
  function hebrewNumeral(number) {
    var ones = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
    var tens = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"];
    var hundreds = ["", "ק", "ר", "ש", "ת"];
    var text = "";
    var rest = number;
    while (rest >= 400) { text += "ת"; rest -= 400; }
    text += hundreds[Math.floor(rest / 100)];
    rest %= 100;
    if (rest === 15) text += "טו";
    else if (rest === 16) text += "טז";
    else text += tens[Math.floor(rest / 10)] + ones[rest % 10];
    return text.length > 1 ? text.slice(0, -1) + "״" + text.slice(-1) : text + "׳";
  }

  function dailySpot(info, spot) {
    var chapter = locale === "he" ? info.chaptersHe[spot.chapter - 1] : String(spot.chapter);
    if (!spot.verse) return chapter;
    return chapter + (locale === "he" ? " " + hebrewNumeral(spot.verse) : ":" + spot.verse);
  }

  function dailyLabel(item) {
    var info = readerBookInfo(item.book);
    if (!info) return item.book;
    var start = dailySpot(info, item.start);
    var end = dailySpot(info, item.end);
    return (info[locale] || item.book) + " " + start + (start === end ? "" : " – " + end);
  }

  // What a calendar cell says: the book and the chapters of the day, with no verses, so it fits.
  // A no-break space keeps "Samuel II" together, and the chapters have no spaces, so a narrow cell
  // wraps between the book and the chapters and nowhere else.
  function dailyCellText(readings) {
    var first = readings[0];
    var last = readings[readings.length - 1];
    var firstInfo = readerBookInfo(first.book);
    var lastInfo = readerBookInfo(last.book);
    var text = el("span", "dafyomi-daf");
    if (!firstInfo || !lastInfo) {
      text.textContent = first.book;
      return text;
    }
    var book = (firstInfo[locale] || first.book).replace(/ /g, " ");
    var lastBook = (lastInfo[locale] || last.book).replace(/ /g, " ");
    var from = dailySpot(firstInfo, { chapter: first.start.chapter });
    var to = dailySpot(lastInfo, { chapter: last.end.chapter });
    text.appendChild(document.createTextNode(book + (lastBook === book ? "" : "–" + lastBook) + " "));
    text.appendChild(el("span", "daily-chapters", from + (from === to && lastBook === book ? "" : "–" + to)));
    return text;
  }

  function dailyPosition(item) {
    var position = { book: item.book, chapter: item.start.chapter };
    if (item.start.verse) {
      position.verse = item.start.verse;
      position.to = { chapter: item.end.chapter, verse: item.end.verse };
    }
    return position;
  }

  // The pages (book and chapter) a day's readings are made of, as the reader's "learned" marks name them.
  function dailyChapterKeys(readings) {
    var keys = [];
    readings.forEach(function (item) {
      var info = readerBookInfo(item.book);
      if (!info) return;
      for (var chapter = item.start.chapter; chapter <= item.end.chapter; chapter++) keys.push(info.he + "|" + chapter);
    });
    return keys;
  }

  function markDailyDay(cycle, day, learned) {
    var done = dailyDone();
    var key = cycle + "|" + day;
    if (learned) done[key] = done[key] || new Date().toISOString();
    else delete done[key];
    try { localStorage.setItem(DAILY_DONE_KEY, JSON.stringify(done)); } catch (err) { /* the mark shows for now */ }
    if (drive) drive.changed();
  }

  function dailyDayDone(done, state) {
    return !!done[state.cycle + "|" + state.day];
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  // A date on the Hebrew calendar, from the browser's own calendar data: no server, works offline.
  function hebrewDateParts(date) {
    var parts = {};
    new Intl.DateTimeFormat(locale + "-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric" })
      .formatToParts(date).forEach(function (part) { parts[part.type] = part.value; });
    return { day: Number(parts.day), month: parts.month, year: Number(parts.relatedYear || parts.year) };
  }

  function hebrewDayLabel(day) {
    return locale === "he" ? hebrewNumeral(day) : String(day);
  }

  // The year in Hebrew letters without its thousands: "תשפ״ז".
  function hebrewYearLabel(year) {
    return locale === "he" ? hebrewNumeral(year % 1000) : String(year);
  }

  function hebrewDayNumber(date) {
    return Number(new Intl.DateTimeFormat("en-u-ca-hebrew-nu-latn", { day: "numeric" }).format(date));
  }

  // The first and last day of the month on screen: a Gregorian month, or a Hebrew one.
  function dailySpan() {
    var anchor = dailyState.anchor;
    if (dailyKind === "gregorian") {
      return {
        first: new Date(anchor.getFullYear(), anchor.getMonth(), 1),
        last: new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0)
      };
    }
    var first = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
    while (hebrewDayNumber(first) !== 1) first = addDays(first, -1);
    var last = first;
    while (hebrewDayNumber(addDays(last, 1)) !== 1) last = addDays(last, 1);
    return { first: first, last: last };
  }

  // The month in the calendar that leads, and the months of the other beside it.
  function renderDailyTitle(span) {
    var gregorianMonth = function (date, withYear) {
      return new Intl.DateTimeFormat(locale, withYear ? { month: "long", year: "numeric" } : { month: "long" }).format(date);
    };
    var first = hebrewDateParts(span.first);
    var last = hebrewDateParts(span.last);
    var hebrewMonths = (first.month === last.month ? first.month : first.month + " – " + last.month) + " " + hebrewYearLabel(last.year);
    var gregorianMonths = span.first.getMonth() === span.last.getMonth()
      ? gregorianMonth(span.first, true)
      : gregorianMonth(span.first, span.first.getFullYear() !== span.last.getFullYear()) + " – " + gregorianMonth(span.last, true);
    var leadsHebrew = dailyKind === "hebrew";
    dailyTitleEl.textContent = "";
    dailyTitleEl.appendChild(el("span", "cal-title-main", leadsHebrew ? first.month + " " + hebrewYearLabel(first.year) : gregorianMonths));
    dailyTitleEl.appendChild(el("span", "cal-title-hebrew", leadsHebrew ? gregorianMonths : hebrewMonths));
  }

  // The number of a day in the calendar that leads, with the other calendar's date beside it; the
  // first of a month in either calendar names that month.
  function dailyDayNumber(date) {
    var hebrew = hebrewDateParts(date);
    var hebrewText = hebrewDayLabel(hebrew.day) + (hebrew.day === 1 ? " " + hebrew.month : "");
    var gregorianText = String(date.getDate()) +
      (date.getDate() === 1 ? " " + new Intl.DateTimeFormat(locale, { month: "short" }).format(date) : "");
    var hebrewLeads = dailyKind === "hebrew";
    var number = el("span", "dafyomi-num", hebrewLeads ? hebrewText : String(date.getDate()));
    number.appendChild(el("span", "dafyomi-hebrew", " · " + (hebrewLeads ? gregorianText : hebrewText)));
    if (learnedOn(localDateKey(date)).length) {
      var dot = el("span", "dafyomi-logged", "•");
      dot.title = t(locale, "daily.learnedOnDay");
      number.appendChild(dot);
    }
    return number;
  }

  function renderDailyGrid(file) {
    var days = file.days[dailyState.cycle] || {};
    var done = dailyDone();
    var span = dailySpan();
    dailyGridEl.textContent = "";
    dailyGridEl.dir = locale === "he" ? "rtl" : "ltr";
    renderDailyTitle(span);
    var weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
    // 1 January 2023 was a Sunday: the weekday names, Sunday first.
    for (var w = 0; w < 7; w += 1) dailyGridEl.appendChild(el("span", "dafyomi-weekday", weekday.format(new Date(2023, 0, 1 + w))));
    for (var blank = 0; blank < span.first.getDay(); blank += 1) dailyGridEl.appendChild(el("span"));
    var today = localDateKey(new Date());
    for (var day = span.first; day <= span.last; day = addDays(day, 1)) {
      var key = localDateKey(day);
      var readings = days[key];
      var cell = el("button", "dafyomi-day");
      cell.type = "button";
      cell.disabled = !readings;
      cell.dataset.day = key;
      if (key === today) cell.classList.add("today");
      if (key === dailyState.day) cell.classList.add("selected");
      var learned = Boolean(readings) && Boolean(done[dailyState.cycle + "|" + key]);
      if (learned) cell.classList.add("done");
      var number = dailyDayNumber(day);
      if (learned) number.appendChild(el("span", "dafyomi-done", " ✓"));
      cell.appendChild(number);
      if (readings) {
        cell.appendChild(dailyCellText(readings));
        cell.title = readings.map(dailyLabel).join(" · ");
      } else {
        cell.title = t(locale, "daily.noReading");
      }
      dailyGridEl.appendChild(cell);
    }
  }

  function formatDailyHeading(day) {
    var date = dailyDate(day);
    var gregorian = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var hebrew = hebrewDateParts(date);
    return gregorian.format(date) + " · " + hebrewDayLabel(hebrew.day) + " " + hebrew.month + " " + hebrewYearLabel(hebrew.year);
  }

  function shiftDay(day, days) {
    return localDateKey(addDays(dailyDate(day), days));
  }

  // What has been learned in the cycle on screen: the days marked, the streak ending today (or
  // yesterday, while today is still open), and the longest streak.
  function renderDailyStats() {
    var prefix = dailyState.cycle + "|";
    var dates = Object.keys(dailyDone())
      .filter(function (key) { return key.indexOf(prefix) === 0; })
      .map(function (key) { return key.slice(prefix.length); })
      .sort();
    var marked = {};
    dates.forEach(function (date) { marked[date] = true; });
    var best = 0;
    var run = 0;
    var previous = null;
    dates.forEach(function (date) {
      run = previous && shiftDay(previous, 1) === date ? run + 1 : 1;
      best = Math.max(best, run);
      previous = date;
    });
    var day = localDateKey(new Date());
    if (!marked[day]) day = shiftDay(day, -1);
    var streak = 0;
    while (marked[day]) { streak += 1; day = shiftDay(day, -1); }
    dailyStatsEl.textContent = dates.length
      ? t(locale, "daily.stats", { days: plural(locale, "daily.learnedDays", dates.length), streak: streak, best: best })
      : "";
  }

  function dailyOpenButton(item, readings) {
    var open = el("button", "copy copy-open", t(locale, "daily.open"));
    open.type = "button";
    open.addEventListener("click", function () {
      dailyOpened = { cycle: dailyState.cycle, day: dailyState.day, keys: dailyChapterKeys(readings) };
      startReaderDay(dailyState.cycle, { date: dailyState.day, position: dailyPosition(item), keys: dailyOpened.keys });
      openLastRead(dailyPosition(item), true);
    });
    return open;
  }

  // What was marked learned on one calendar date, from the marks the reader and the daily calendar already
  // keep (each remembers when it was made): nothing extra is stored, so unmarking removes the entry here too.
  // An entry is {key} for a chapter of the reader, or {cycle, day} for a day marked in the calendar.
  var learnedLogCache = { raw: null, byDate: {} };
  var LEARNED_CHAPTER_SHAPE = /^[^|]{1,60}\|[1-9]\d{0,2}$/;
  var LEARNED_DAY_SHAPE = /^([\w-]+)\|(\d{4}-\d{2}-\d{2})$/;

  function learnedLogByDate() {
    var byDate = {};
    function add(when, entry) {
      if (typeof when !== "string") return;
      var time = new Date(when);
      if (isNaN(time.getTime())) return;
      var day = localDateKey(time);
      (byDate[day] = byDate[day] || []).push(entry);
    }
    var chapters = readDone();
    Object.keys(chapters).forEach(function (key) {
      if (LEARNED_CHAPTER_SHAPE.test(key)) add(chapters[key], { key: key });
    });
    var days = dailyDone();
    Object.keys(days).forEach(function (mark) {
      var parts = LEARNED_DAY_SHAPE.exec(mark);
      if (parts) add(days[mark], { cycle: parts[1], day: parts[2] });
    });
    return byDate;
  }

  function learnedOn(date) {
    var raw;
    try {
      raw = localStorage.getItem(DONE_STORAGE_KEY) + "\n" + localStorage.getItem(DAILY_DONE_KEY);
    } catch (err) {
      return []; // private browsing: nothing is logged
    }
    if (raw !== learnedLogCache.raw) learnedLogCache = { raw: raw, byDate: learnedLogByDate() };
    return learnedLogCache.byDate[date] || [];
  }

  // "book|chapter": the book as the reader names it in this language, and the chapter.
  function learnedChapterLabel(key) {
    var cut = key.lastIndexOf("|");
    var he = key.slice(0, cut);
    var chapter = Number(key.slice(cut + 1));
    var book = (readerBooks || []).filter(function (candidate) { return candidate.he === he; })[0];
    var name = locale === "he" ? he : (book && book.en) || he;
    return name + " " + (locale === "he" ? hebrewNumeral(chapter) : chapter);
  }

  function learnedEntryLabel(entry, shownDay, file) {
    if (entry.key) return learnedChapterLabel(entry.key);
    var cycle = file.cycles.filter(function (candidate) { return candidate.id === entry.cycle; })[0];
    var name = cycle ? cycle[locale] || cycle.he : entry.cycle;
    if (entry.day === shownDay) return name;
    return name + " (" + new Date(entry.day + "T00:00:00").toLocaleDateString(locale, { day: "numeric", month: "short" }) + ")";
  }

  function renderLearnedLog(day, file) {
    var entries = learnedOn(day);
    var log = document.getElementById("daily-learned-log");
    log.hidden = entries.length === 0;
    log.textContent = entries.length
      ? t(locale, "daily.learnedOnDay") + ": " + entries.map(function (entry) { return learnedEntryLabel(entry, day, file); }).join(" · ")
      : "";
  }

  function renderDailyDay(file) {
    var days = file.days[dailyState.cycle] || {};
    var readings = days[dailyState.day] || [];
    dailyHeadingEl.textContent = formatDailyHeading(dailyState.day);
    renderLearnedLog(dailyState.day, file);
    var covered = Object.keys(days).sort();
    dailyRangeEl.textContent = covered.length
      ? t(locale, "daily.range", { first: covered[0], last: covered[covered.length - 1] })
      : "";
    dailyListEl.textContent = "";
    var staleOpen = dailyLearnedBtn.parentNode.querySelector(".copy-open");
    if (staleOpen) staleOpen.remove();
    // A day with one reading has its open button beside "learned"; with several, each has its own in the list.
    var single = readings.length === 1 ? readings[0] : null;
    if (!readings.length) dailyListEl.appendChild(el("li", "daily-item", t(locale, "daily.none")));
    readings.forEach(function (item) {
      var row = el("li", "daily-item");
      row.appendChild(el("span", "daily-label", dailyLabel(item)));
      if (single !== item) row.appendChild(dailyOpenButton(item, readings));
      dailyListEl.appendChild(row);
    });
    if (single) dailyLearnedBtn.parentNode.insertBefore(dailyOpenButton(single, readings), dailyLearnedBtn);
    var marked = dailyDayDone(dailyDone(), dailyState);
    dailyLearnedBtn.hidden = !readings.length;
    dailyLearnedBtn.setAttribute("aria-pressed", String(marked));
    dailyLearnedBtn.textContent = t(locale, marked ? "daily.learnedYes" : "daily.markLearned");
    renderDailyStats();
  }

  function renderDaily() {
    if (!dailyState) return;
    loadDaily().then(function (file) {
      if (!dailyCycleSelect.options.length || dailyCycleSelect.dataset.locale !== locale) {
        dailyCycleSelect.textContent = "";
        file.cycles.forEach(function (cycle) {
          var option = document.createElement("option");
          option.value = cycle.id;
          option.textContent = cycle[locale] || cycle.he;
          dailyCycleSelect.appendChild(option);
        });
        dailyCycleSelect.dataset.locale = locale;
      }
      dailyCycleSelect.value = dailyState.cycle;
      dailyKindButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-kind") === dailyKind));
      });
      renderDailyGrid(file);
      renderDailyDay(file);
    });
  }

  // Opens the calendar at a cycle and day: those asked for, else the last cycle used, today. A day
  // the cycle has no reading for is shown as such, as in the halakha app.
  function openDaily(pushHash, wanted) {
    showView("daily");
    // The books too: a cell and a reading name their book and chapters from them.
    Promise.all([loadDaily(), ensureReaderBooks()]).then(function (loaded) {
      var file = loaded[0];
      var requested = wanted || dailyPositionFromHash();
      var known = file.cycles.map(function (cycle) { return cycle.id; });
      var cycle = requested && known.indexOf(requested.cycle) !== -1 ? requested.cycle
        : (known.indexOf(localStorage.getItem(DAILY_LAST_KEY)) !== -1 ? localStorage.getItem(DAILY_LAST_KEY) : known[0]);
      var day = (requested && requested.day) || (dailyState && dailyState.day) || localDateKey(new Date());
      dailyState = { cycle: cycle, day: day, anchor: (requested && requested.anchor) || dailyDate(day) };
      try { localStorage.setItem(DAILY_LAST_KEY, cycle); } catch (err) { /* not kept */ }
      if (pushHash !== false && location.hash !== dailyHash(dailyState)) history.pushState(null, "", dailyHash(dailyState));
      renderDaily();
    }).catch(function () {
      dailyHeadingEl.textContent = t(locale, "daily.error");
    });
  }


  function icsText(value) {
    return String(value).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }

  function dailyCycleName() {
    var picked = dailyCycleSelect.options[dailyCycleSelect.selectedIndex];
    return picked ? picked.textContent : "";
  }

  // --- The daily reminder: times, days and how to be reminded ------------------------------------
  // The reminder is set in a card below the calendar: one or more reminders, each a time of day with its own weekdays (none: every
  // day) and a few more options. It can be added to the device's calendar (a file, or a Google Calendar
  // link) or shown by this app as a notification while it is open.
  var REMINDER_STORAGE_KEY = "pasuk-leshem:reminder-time";
  var MAX_REMINDERS = 6;
  var REMINDER_EVENT_MINUTES = 15;
  var REMINDER_ALARMS = [0, 10, 15, 30, 60];
  var RRULE_DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

  var dailyReminderAppBtn = document.getElementById("daily-reminder-app");
  var dailyReminderState = document.getElementById("daily-reminder-state");
  var reminderItemsEl = document.getElementById("reminder-items");
  var reminderGoogleEl = document.getElementById("reminder-google");
  var reminderTitleInput = document.getElementById("reminder-title");
  var reminderFirstInput = document.getElementById("reminder-first");
  var reminderEndType = document.getElementById("reminder-end-type");
  var reminderUntilInput = document.getElementById("reminder-until");
  var reminderCountInput = document.getElementById("reminder-count");
  var reminderAlarmSelect = document.getElementById("reminder-alarm");
  var reminderDetailsInput = document.getElementById("reminder-details");
  var reminderTimers = [];

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function dayStamp(date) {
    return date.getFullYear() + pad2(date.getMonth() + 1) + pad2(date.getDate());
  }

  function localStamp(date) {
    return dayStamp(date) + "T" + pad2(date.getHours()) + pad2(date.getMinutes()) + "00";
  }

  function dateFromInput(value) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : null;
  }

  function timeParts(time) {
    var parts = /^(\d{2}):(\d{2})$/.exec(time);
    if (!parts) throw new Error("reminder time must look like HH:MM");
    return [Number(parts[1]), Number(parts[2])];
  }

  // The first day on or after `from` that is one of `days` (every day when none are chosen).
  // The first day on or after `from` that is one of `days` (every day when none are chosen).
  function firstReminderDay(from, days) {
    var day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    for (var step = 0; step < 7 && days.length && days.indexOf(day.getDay()) === -1; step++) day.setDate(day.getDate() + 1);
    return day;
  }

  function reminderRule(options, days) {
    var rule = days.length
      ? "FREQ=WEEKLY;BYDAY=" + days.map(function (day) { return RRULE_DAYS[day]; }).join(",")
      : "FREQ=DAILY";
    if (options.endType === "until") rule += ";UNTIL=" + dayStamp(options.until) + "T235959";
    else if (options.endType === "count") rule += ";COUNT=" + options.count;
    return rule;
  }

  function reminderDescription(options) {
    return options.details ? options.details + "\n" + options.url : options.url;
  }

  // One repeating event per time of day, at a local clock time ("floating", so it follows the phone's zone).
  // One repeating event per reminder, at a local clock time ("floating", so it follows the phone's zone).
  function dailyReminderIcs(options, now) {
    var stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//pasuk-leshem//daily//EN"];
    options.items.forEach(function (item, index) {
      var clock = timeParts(item.time);
      var start = firstReminderDay(options.first, item.days);
      lines.push(
        "BEGIN:VEVENT",
        "UID:daily-" + index + "-" + dayStamp(start) + pad2(clock[0]) + pad2(clock[1]) + "@" + location.host,
        "DTSTAMP:" + stamp,
        "DTSTART:" + dayStamp(start) + "T" + pad2(clock[0]) + pad2(clock[1]) + "00",
        "DURATION:PT" + REMINDER_EVENT_MINUTES + "M",
        "RRULE:" + reminderRule(options, item.days),
        "SUMMARY:" + icsText(options.title),
        "URL:" + options.url,
        "DESCRIPTION:" + icsText(reminderDescription(options))
      );
      if (options.alarm !== null) {
        lines.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsText(options.title), "TRIGGER:" + (options.alarm ? "-PT" + options.alarm + "M" : "PT0M"), "END:VALARM");
      }
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR", "");
    return lines.join("\r\n");
  }

  // A Google Calendar link carries one event, so each time of day gets its own.
  // A Google Calendar link carries one event, so each reminder gets its own.
  function googleReminderUrl(options, item) {
    var clock = timeParts(item.time);
    var begin = firstReminderDay(options.first, item.days);
    begin.setHours(clock[0], clock[1], 0, 0);
    var end = new Date(begin.getTime() + REMINDER_EVENT_MINUTES * 60 * 1000);
    var params = new URLSearchParams({
      action: "TEMPLATE",
      text: options.title,
      dates: localStamp(begin) + "/" + localStamp(end),
      details: reminderDescription(options),
      recur: "RRULE:" + reminderRule(options, item.days)
    });
    return "https://calendar.google.com/calendar/render?" + params.toString();
  }

  function defaultReminderTitle() {
    return t(locale, "daily.reminderTitle", { cycle: dailyCycleName() });
  }



  var CLOCK_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

  function clampDigits(text, max) {
    var kept = text.replace(/\D/g, "").slice(0, 2);
    return kept !== "" && Number(kept) > max ? String(max) : kept;
  }

  // The hour and minutes are plain number fields: a browser's own time field follows the phone's
  // locale and shows "8 PM" in a Hebrew page. The clock button opens the phone's picker to fill them.
  function buildTimeField(time) {
    var parts = time.split(":");
    var field = el("span", "time-field");
    field.dir = "ltr";
    var hour = el("input");
    var minute = el("input");
    hour.className = "time-hour";
    minute.className = "time-minute";
    [hour, minute].forEach(function (input) {
      input.type = "text";
      input.inputMode = "numeric";
      input.autocomplete = "off";
      input.maxLength = 2;
    });
    hour.value = parts[0];
    minute.value = parts[1];
    hour.setAttribute("aria-label", t(locale, "daily.reminderHour"));
    minute.setAttribute("aria-label", t(locale, "daily.reminderMinute"));
    hour.addEventListener("input", function () { hour.value = clampDigits(hour.value, 23); });
    minute.addEventListener("input", function () { minute.value = clampDigits(minute.value, 59); });
    [hour, minute].forEach(function (input) {
      input.addEventListener("blur", function () {
        input.value = pad2(Number(input.value) || 0);
        refreshReminder();
      });
    });
    var native = el("input", "time-native");
    native.type = "time";
    native.tabIndex = -1;
    native.setAttribute("aria-hidden", "true");
    native.value = time;
    native.addEventListener("change", function () {
      var picked = native.value.split(":");
      if (picked.length !== 2) return;
      hour.value = picked[0];
      minute.value = picked[1];
      refreshReminder();
    });
    var clock = el("button", "time-clock");
    clock.type = "button";
    clock.innerHTML = CLOCK_ICON;
    clock.setAttribute("aria-label", t(locale, "daily.reminderClock"));
    clock.addEventListener("click", function () {
      native.value = pad2(Number(hour.value) || 0) + ":" + pad2(Number(minute.value) || 0);
      if (typeof native.showPicker === "function") native.showPicker();
      else native.focus();
    });
    field.appendChild(hour);
    field.appendChild(el("span", "", ":"));
    field.appendChild(minute);
    field.appendChild(clock);
    field.appendChild(native);
    return field;
  }

  function buildDayChips(days) {
    var group = el("div", "reminder-days");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", t(locale, "daily.reminderDays"));
    var all = el("button", "day-toggle day-all", t(locale, "daily.reminderAllDays"));
    all.type = "button";
    all.setAttribute("aria-pressed", String(days.length === 0));
    group.appendChild(all);
    for (var day = 0; day < 7; day++) {
      var button = el("button", "day-toggle", weekdayName(day, true));
      button.type = "button";
      button.dataset.day = String(day);
      button.setAttribute("aria-pressed", String(days.indexOf(day) !== -1));
      group.appendChild(button);
    }
    return group;
  }

  function buildReminderItem(item, removable) {
    var row = el("div", "reminder-item");
    var when = el("div", "reminder-item-time");
    when.appendChild(el("span", "reminder-field-label", t(locale, "daily.reminderTime")));
    when.appendChild(buildTimeField(item.time));
    if (removable) {
      var remove = el("button", "copy reminder-remove", t(locale, "daily.reminderRemove"));
      remove.type = "button";
      when.appendChild(remove);
    }
    row.appendChild(when);
    row.appendChild(buildDayChips(item.days));
    return row;
  }

  function readReminderItem(row) {
    var hour = row.querySelector(".time-hour").value;
    var minute = row.querySelector(".time-minute").value;
    var days = Array.prototype.filter.call(row.querySelectorAll(".day-toggle[data-day]"), function (button) {
      return button.getAttribute("aria-pressed") === "true";
    }).map(function (button) { return Number(button.dataset.day); });
    return { time: pad2(Number(hour) || 0) + ":" + pad2(Number(minute) || 0), days: days };
  }

  function chosenReminderItems() {
    return Array.prototype.map.call(reminderItemsEl.children, readReminderItem);
  }

  function renderReminderItems(items) {
    reminderItemsEl.textContent = "";
    items.forEach(function (item, index) { reminderItemsEl.appendChild(buildReminderItem(item, index > 0)); });
    document.getElementById("reminder-add-time").hidden = items.length >= MAX_REMINDERS;
  }

  // A new reminder starts an hour after the last one, with the same days, wrapping past midnight.
  function nextReminderItem(items) {
    var last = items[items.length - 1];
    var clock = timeParts(last.time);
    return { time: pad2((clock[0] + 1) % 24) + ":" + pad2(clock[1]), days: last.days.slice() };
  }

  function readReminderOptions() {
    var first = dateFromInput(reminderFirstInput.value) || new Date();
    return {
      title: reminderTitleInput.value.trim() || defaultReminderTitle(),
      details: reminderDetailsInput.value.trim(),
      url: pageUrl(""),
      items: chosenReminderItems(),
      first: first,
      endType: reminderEndType.value,
      until: dateFromInput(reminderUntilInput.value) || first,
      count: Math.max(1, Math.floor(Number(reminderCountInput.value)) || 1),
      alarm: reminderAlarmSelect.value === "none" ? null : Number(reminderAlarmSelect.value)
    };
  }



  // Row 0 keeps the ids the page and its tests know the first time by; the others can be removed.

  // A new time starts an hour after the last one, wrapping past midnight.

  var HEBREW_DAY_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];

  // The chips use one letter in Hebrew so all seven days and "every day" fit on a phone line.
  function weekdayName(day, brief) {
    if (brief && locale === "he") return HEBREW_DAY_LETTERS[day];
    return new Date(2023, 0, 1 + day).toLocaleDateString(locale, { weekday: "short" });
  }

  function renderReminderTexts() {
    var chosen = reminderAlarmSelect.value || "0";
    reminderAlarmSelect.textContent = "";
    reminderAlarmSelect.appendChild(new Option(t(locale, "daily.reminderAlarmNone"), "none"));
    reminderAlarmSelect.appendChild(new Option(t(locale, "daily.reminderAlarmStart"), "0"));
    REMINDER_ALARMS.slice(1).forEach(function (minutes) {
      reminderAlarmSelect.appendChild(new Option(t(locale, "daily.reminderAlarmMinutes", { n: minutes }), String(minutes)));
    });
    reminderAlarmSelect.value = chosen;
    reminderTitleInput.placeholder = defaultReminderTitle();
    refreshReminder();
  }

  function syncReminderEnd() {
    reminderUntilInput.hidden = reminderEndType.value !== "until";
    reminderCountInput.hidden = reminderEndType.value !== "count";
  }

  function validDays(days) {
    return Array.isArray(days) ? days.filter(function (day) { return day >= 0 && day <= 6; }) : [];
  }

  // Older versions kept "HH:MM", then {times, days}; both are read as reminders with their own days.
  function readStoredReminder() {
    try {
      var raw = localStorage.getItem(REMINDER_STORAGE_KEY);
      if (!raw) return null;
      var isTime = function (time) { return typeof time === "string" && /^\d{2}:\d{2}$/.test(time); };
      if (isTime(raw)) return { items: [{ time: raw, days: [] }] };
      var stored = JSON.parse(raw);
      var items = stored && Array.isArray(stored.items)
        ? stored.items.filter(function (item) { return item && isTime(item.time); }).map(function (item) { return { time: item.time, days: validDays(item.days) }; })
        : stored && Array.isArray(stored.times)
          ? stored.times.filter(isTime).map(function (time) { return { time: time, days: validDays(stored.days) }; })
          : [];
      return items.length ? { items: items.slice(0, MAX_REMINDERS) } : null;
    } catch (err) {
      return null;
    }
  }

  function describeItem(item) {
    var days = item.days.length ? item.days.map(function (day) { return weekdayName(day); }).join(" ") : t(locale, "daily.reminderEveryDay");
    return item.time + " · " + days;
  }

  function describeReminder(reminder) {
    return reminder.items.map(describeItem).join("; ");
  }

  function renderReminderState() {
    var stored = readStoredReminder();
    dailyReminderAppBtn.setAttribute("aria-pressed", String(Boolean(stored)));
    dailyReminderAppBtn.textContent = t(locale, stored ? "daily.reminderAppOff" : "daily.reminderApp");
    dailyReminderState.textContent = stored ? t(locale, "daily.reminderAppOn", { when: describeReminder(stored) }) : "";
  }

  // The Google Calendar links follow the form, so a tap opens the event as it is set now.
  // The Google Calendar links follow the form, so a tap opens the event as it is set now.
  function refreshReminder() {
    var options = readReminderOptions();
    reminderGoogleEl.textContent = "";
    options.items.forEach(function (item) {
      var label = t(locale, "daily.reminderGoogle") + (options.items.length > 1 ? " · " + item.time : "");
      var link = el("a", "copy reminder-google-link", label);
      link.href = googleReminderUrl(options, item);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      reminderGoogleEl.appendChild(link);
    });
  }

  function msUntilReminder(time, days, now) {
    var clock = timeParts(time);
    for (var step = 0; step <= 7; step++) {
      var candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + step, clock[0], clock[1], 0, 0);
      if (candidate.getTime() > now.getTime() && (!days.length || days.indexOf(candidate.getDay()) !== -1)) return candidate.getTime() - now.getTime();
    }
    throw new Error("no day to remind on");
  }

  function showReminderNotification() {
    var title = t(locale, "daily.reminderAppTitle");
    var options = { body: document.title, tag: "daily-reminder", icon: "/icons/icon-192.png" };
    var worker = "serviceWorker" in navigator ? navigator.serviceWorker.getRegistration() : Promise.resolve(null);
    // Chrome on Android only allows notifications that the service worker shows.
    return worker.then(function (registration) {
      if (registration) return registration.showNotification(title, options);
      new Notification(title, options);
      return null;
    });
  }

  function armAppReminder() {
    reminderTimers.forEach(clearTimeout);
    reminderTimers = [];
    var stored = readStoredReminder();
    if (!stored || !("Notification" in window) || Notification.permission !== "granted") return;
    stored.items.forEach(function (item) {
      reminderTimers.push(setTimeout(function () {
        showReminderNotification().catch(function () {});
        armAppReminder();
      }, msUntilReminder(item.time, item.days, new Date())));
    });
  }

  // The Android app schedules the saved reminders with the system (mobile/src/native.js).
  function announceReminderChange() {
    document.dispatchEvent(new CustomEvent("reminder-changed"));
  }

  dailyReminderAppBtn.addEventListener("click", function () {
    if (readStoredReminder()) {
      try { localStorage.removeItem(REMINDER_STORAGE_KEY); } catch (err) { /* stays on until the next visit */ }
      armAppReminder();
      announceReminderChange();
      renderReminderState();
      return;
    }
    if (!("Notification" in window)) {
      toast(t(locale, "daily.reminderAppUnsupported"), 5000);
      return;
    }
    Notification.requestPermission().then(function (permission) {
      if (permission !== "granted") {
        toast(t(locale, "daily.reminderAppDenied"), 5000);
        return;
      }
      var reminder = { items: chosenReminderItems() };
      try { localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(reminder)); } catch (err) {
        toast(t(locale, "daily.reminderAppUnsupported"), 5000);
        return;
      }
      armAppReminder();
      announceReminderChange();
      renderReminderState();
      toast(t(locale, "daily.reminderAppSet", { when: describeReminder(reminder) }), 4000);
    });
  });

  // The file is saved the way the Az Kavanu app does; the link is attached so every browser keeps its name.
  function saveReminderFile(text) {
    // The Android app has no downloads (mobile/src/native.js).
    if (window.SHARE_FILE) {
      window.SHARE_FILE("daily-reminder.ics", text);
      return;
    }
    var link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    link.download = "daily-reminder.ics";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 5000);
  }

  document.getElementById("daily-reminder-save").addEventListener("click", function () {
    saveReminderFile(dailyReminderIcs(readReminderOptions(), new Date()));
    toast(t(locale, "daily.reminderToast"), 4000);
  });

  document.getElementById("reminder-add-time").addEventListener("click", function () {
    var items = chosenReminderItems();
    renderReminderItems(items.concat(nextReminderItem(items)));
    refreshReminder();
  });
  // Tapping "every day" clears the days; choosing all seven means the same, so it is shown that way.
  reminderItemsEl.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    var row = button.closest(".reminder-item");
    if (button.classList.contains("reminder-remove")) {
      row.remove();
      document.getElementById("reminder-add-time").hidden = false;
    } else if (button.classList.contains("day-toggle")) {
      if (!button.classList.contains("day-all")) button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      var chosen = readReminderItem(row).days;
      var days = button.classList.contains("day-all") || chosen.length === 7 ? [] : chosen;
      row.replaceChild(buildDayChips(days), row.querySelector(".reminder-days"));
    } else {
      return;
    }
    refreshReminder();
  });
  document.getElementById("daily-reminder-card").addEventListener("change", function () {
    syncReminderEnd();
    refreshReminder();
  });
  document.getElementById("daily-reminder-card").addEventListener("input", function (event) {
    if (event.target.matches("input, textarea")) refreshReminder();
  });

  (function restoreReminder() {
    var stored = readStoredReminder();
    renderReminderItems(stored ? stored.items : [{ time: "08:00", days: [] }]);
    renderReminderTexts();
    var today = new Date();
    reminderFirstInput.value = today.getFullYear() + "-" + pad2(today.getMonth() + 1) + "-" + pad2(today.getDate());
    syncReminderEnd();
    refreshReminder();
    renderReminderState();
    armAppReminder();
    window.addEventListener(LOCALE_CHANGED_EVENT, function () {
      renderReminderItems(chosenReminderItems());
      renderReminderTexts();
      renderReminderState();
    });
  })();

  dailyCycleSelect.addEventListener("change", function () {
    // Another cycle on the same month: only a day picked or "today" moves the grid.
    openDaily(true, { cycle: dailyCycleSelect.value, day: dailyState.day, anchor: dailyState.anchor });
  });
  document.getElementById("daily-today").addEventListener("click", function () {
    openDaily(true, { cycle: dailyState.cycle, day: localDateKey(new Date()) });
  });
  dailyKindButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      dailyKind = button.getAttribute("data-kind");
      try { localStorage.setItem(DAILY_KIND_KEY, dailyKind); } catch (err) { /* kept until the page is reloaded */ }
      renderDaily();
    });
  });
  document.getElementById("daily-prev").addEventListener("click", function () {
    dailyState.anchor = addDays(dailySpan().first, -1);
    renderDaily();
  });
  document.getElementById("daily-next").addEventListener("click", function () {
    dailyState.anchor = addDays(dailySpan().last, 1);
    renderDaily();
  });
  dailyGridEl.addEventListener("click", function (event) {
    var cell = event.target.closest(".dafyomi-day");
    if (!cell || cell.disabled) return;
    dailyState.day = cell.dataset.day;
    if (location.hash !== dailyHash(dailyState)) history.replaceState(null, "", dailyHash(dailyState));
    renderDaily();
  });
  dailyLearnedBtn.addEventListener("click", function () {
    markDailyDay(dailyState.cycle, dailyState.day, !dailyDayDone(dailyDone(), dailyState));
    renderDaily();
  });

  // The week's portion in seven days, Saturday (ראשון) to Friday (שביעי), each to read
  // twice and once in Targum. What was read is kept per week and day, as one number (a bit for each
  // tick) because the Drive sync carries numbers and short texts.
  var WEEK_PROGRESS_KEY = "pasuk-leshem:week-progress";
  var WEEK_CHECKS = ["week.mikra1", "week.mikra2", "week.targum"];
  var weekEl = document.getElementById("week");
  var weekTitleEl = document.getElementById("week-title");
  var weekCountsEl = document.getElementById("week-counts");
  var weekProgressEl = document.getElementById("week-progress");
  var weekDaysEl = document.getElementById("week-days");
  var weekData = null; // the last /api/parasha response, kept to redraw on a language switch
  var weekRequest = 0; // a newer week asked for makes an older answer stale
  var weekDate = new Date(); // any day in the week on screen
  var WEEK_PLANS_KEY = "pasuk-leshem:week-plans";
  var WEEK_PLANS_KEPT = 30; // how many weeks are kept on the device
  var WEEK_PREFETCH = 8; // weeks ahead fetched for the next launch

  function isoDate(date) {
    var month = String(date.getMonth() + 1).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + String(date.getDate()).padStart(2, "0");
  }

  // Weeks already fetched, kept on the device: a week's portion never changes, so a kept week
  // is never stale and the server is asked only for one that is not.
  function readWeekPlans() {
    try {
      var stored = JSON.parse(localStorage.getItem(WEEK_PLANS_KEY));
      return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch (err) {
      return {}; // private browsing, or a value that is not JSON: nothing is kept
    }
  }

  function keepWeekPlan(data) {
    var plans = readWeekPlans();
    plans[data.weekStart] = data;
    Object.keys(plans).sort().slice(0, -WEEK_PLANS_KEPT).forEach(function (old) { delete plans[old]; });
    try {
      localStorage.setItem(WEEK_PLANS_KEY, JSON.stringify(plans));
    } catch (err) {
      /* the week shows now but is fetched again next time */
    }
  }

  // The Saturday on or before a date, as the server counts a week; the key of a kept week.
  function weekStartOf(date) {
    var back = (date.getDay() + 1) % 7; // Saturday is day 6
    return isoDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() - back));
  }

  // The weeks shipped with the page (scripts/build_weeks.py), the same as the API answers: they paint
  // at once on a first visit, with the server asleep or not, and are asked for once per visit.
  var shippedWeeks = null;

  function loadShippedWeeks() {
    if (!shippedWeeks) {
      shippedWeeks = fetch("weeks.json")
        .then(function (response) {
          if (!response.ok) throw new Error("weeks file " + response.status);
          return response.json();
        })
        .catch(function () {
          return {}; // not shipped or not reachable: the API answers instead
        });
    }
    return shippedWeeks;
  }

  function fetchWeekPlan(date) {
    return loadShippedWeeks().then(function (weeks) {
      var shipped = weeks[weekStartOf(date)];
      if (shipped) return shipped;
      return apiFetch("/api/parasha?day=" + isoDate(date))
        .then(function (response) {
          if (!response.ok) throw new Error("parasha " + response.status);
          return response.json();
        })
        .then(function (data) {
          keepWeekPlan(data);
          return data;
        });
    });
  }

  // The weeks ahead of the one shown, so a later launch finds them without waiting on the server.
  function prefetchWeekPlans() {
    var kept = readWeekPlans();
    for (var ahead = 1; ahead <= WEEK_PREFETCH; ahead++) {
      var date = new Date(weekDate.getFullYear(), weekDate.getMonth(), weekDate.getDate() + 7 * ahead);
      if (!currentPlan(kept[weekStartOf(date)])) fetchWeekPlan(date).catch(function () { /* the next launch tries again */ });
    }
  }

  function weekHebrewDate(hebrew) {
    return locale === "he" ? hebrew.dayHe + " " + hebrew.monthHe : hebrew.day + " " + hebrew.monthEn;
  }

  function readWeekProgress() {
    try {
      var stored = JSON.parse(localStorage.getItem(WEEK_PROGRESS_KEY));
      return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch (err) {
      return {}; // private browsing, or a value that is not JSON: nothing is ticked
    }
  }

  function weekTicks(key) {
    var bits = readWeekProgress()[key];
    return WEEK_CHECKS.map(function (name, index) { return !!(bits & (1 << index)); });
  }

  // Ticks kept before the sync were lists of true and false.
  function convertOldWeekProgress() {
    var progress = readWeekProgress();
    var old = Object.keys(progress).filter(function (key) { return Array.isArray(progress[key]); });
    old.forEach(function (key) { writeWeekTicks(key, progress[key]); });
  }
  convertOldWeekProgress();

  function writeWeekTicks(key, ticks) {
    var progress = readWeekProgress();
    progress[key] = ticks.reduce(function (bits, ticked, index) { return ticked ? bits | (1 << index) : bits; }, 0);
    try {
      localStorage.setItem(WEEK_PROGRESS_KEY, JSON.stringify(progress));
      if (drive) drive.changed();
      return true;
    } catch (err) {
      return false;
    }
  }

  function setWeekCheck(day, index, checked) {
    var key = weekData.weekStart + "|" + day;
    var ticks = weekTicks(key);
    ticks[index] = checked;
    writeWeekTicks(key, ticks);
    renderWeek();
  }

  // A day opened from the week is only part of a chapter, so the reader's "learned" button and its count
  // set that day's two text ticks and leave the chapter's own mark alone. Kept for this tab, so a
  // reload stays on the day.
  var WEEK_DAY_OPENED_KEY = "week-day-opened";
  var WEEK_TEXT_TIMES = 2;

  function rangeAddress(book, from, to) {
    return [book, from.chapter, from.verse, to.chapter, to.verse].join("|");
  }

  function rememberWeekDay(key, part) {
    try {
      sessionStorage.setItem(WEEK_DAY_OPENED_KEY, JSON.stringify({ key: key, range: rangeAddress(part.book, part.start, part.end) }));
    } catch (err) {
      /* the button marks the chapter instead */
    }
  }

  // The key of the week's day on screen, or null when the reader shows anything else.
  function openWeekDay() {
    if (!readerData || !readerRange || readerRange.book !== readerData.book.he) return null;
    if (readerData.chapter < readerRange.from.chapter || readerData.chapter > readerRange.to.chapter) return null;
    try {
      var opened = JSON.parse(sessionStorage.getItem(WEEK_DAY_OPENED_KEY));
      return opened && opened.range === rangeAddress(readerRange.book, readerRange.from, readerRange.to) ? opened.key : null;
    } catch (err) {
      return null;
    }
  }

  function weekTextTimes(key) {
    return weekTicks(key).slice(0, WEEK_TEXT_TIMES).filter(Boolean).length;
  }

  function setWeekTextTimes(key, times) {
    var targum = weekTicks(key)[WEEK_TEXT_TIMES];
    if (!writeWeekTicks(key, [times >= 1, times >= 2, targum])) toast(t(locale, "reader.saveFailed"));
    syncDoneButton();
  }

  function weekReference(part) {
    var info = readerBookInfo(part.book);
    var book = (info && info[locale]) || part.book;
    function point(spot) {
      return locale === "he" ? spot.chapterHe + " " + spot.verseHe : spot.chapter + ":" + spot.verse;
    }
    return book + " " + point(part.start) + " – " + point(part.end);
  }

  function weekReadLink(part) {
    var position = {
      book: part.book,
      chapter: part.start.chapter,
      verse: part.start.verse,
      to: { chapter: part.end.chapter, verse: part.end.verse },
    };
    var link = el("a", "copy", t(locale, "week.read"));
    link.href = readerHash(position);
    link.addEventListener("click", function (event) {
      event.preventDefault();
      rememberWeekDay(weekData.weekStart + "|" + part.day, part);
      openLastRead(position, true);
    });
    return link;
  }

  function weekDayRow(part, ticks, today) {
    var row = el("li", "week-day");
    var complete = ticks.every(Boolean);
    if (part.date === today) row.classList.add("today");
    if (complete) row.classList.add("complete");
    var top = el("div", "week-day-top");
    top.appendChild(el("span", "week-day-name", t(locale, "week.day" + part.day)));
    var when = new Date(part.date + "T00:00:00").toLocaleDateString(locale === "he" ? "he-IL" : locale,
      { weekday: "short", day: "numeric", month: "short" });
    top.appendChild(el("span", "week-day-date", when + " · " + weekHebrewDate(part.hebrew)));
    row.appendChild(top);
    row.appendChild(hebrewSpan("div", "week-day-ref", weekReference(part)));
    // Weeks kept on the device before the counts were added have none.
    if (part.verses) row.appendChild(el("div", "week-day-count", plural(locale, "footer.verses", part.verses)));
    var checks = el("div", "week-day-checks");
    WEEK_CHECKS.forEach(function (key, index) {
      var label = el("label");
      var box = el("input");
      box.type = "checkbox";
      box.checked = ticks[index];
      box.addEventListener("change", function () { setWeekCheck(part.day, index, box.checked); });
      label.appendChild(box);
      label.appendChild(el("span", null, t(locale, key)));
      checks.appendChild(label);
    });
    checks.appendChild(weekReadLink(part));
    row.appendChild(checks);
    return row;
  }

  function renderWeek() {
    if (!weekData) return;
    var today = isoDate(new Date());
    weekTitleEl.textContent = weekData.portions.map(function (portion) {
      return locale === "he" ? portion.he : portion.en;
    }).join(" · ");
    // Weeks kept on the device before the counts were added have none, and show no line.
    weekCountsEl.textContent = weekData.verses
      ? t(locale, weekData.portions.length > 1 ? "week.countsMany" : "week.counts", {
        verses: I18N.formatNumber(locale, weekData.verses), book: I18N.formatNumber(locale, weekData.bookVerses),
      })
      : "";
    weekDaysEl.textContent = "";
    var completeDays = 0;
    weekData.days.forEach(function (part) {
      var ticks = weekTicks(weekData.weekStart + "|" + part.day);
      if (ticks.every(Boolean)) completeDays += 1;
      weekDaysEl.appendChild(weekDayRow(part, ticks, today));
    });
    weekProgressEl.textContent = t(locale, "week.progress", { done: completeDays });
    // The way back to this week shows only once the visitor has moved away from it.
    document.getElementById("week-today").hidden = weekStartOf(weekDate) === weekStartOf(new Date());
  }

  // A week kept on the device before the verse counts were added is fetched again; the old copy
  // is shown only if that fails.
  function currentPlan(plan) {
    return plan && plan.verses && plan.days.every(function (part) { return part.verses; }) ? plan : null;
  }

  function showWeek() {
    var request = ++weekRequest;
    var old = readWeekPlans()[weekStartOf(weekDate)] || null;
    var kept = currentPlan(old);
    weekData = kept;
    weekDaysEl.textContent = "";
    if (kept) {
      renderWeek();
      prefetchWeekPlans();
    }
    // Book names in another language come from the server too, but the week does not wait on them.
    if (locale !== "he") {
      ensureReaderBooks().then(function () { if (request === weekRequest) renderWeek(); }, function () {});
    }
    if (kept) return;
    fetchWeekPlan(weekDate)
      .then(function (data) {
        if (request !== weekRequest) return;
        weekData = data;
        renderWeek();
        prefetchWeekPlans();
      })
      .catch(function () {
        if (request !== weekRequest) return;
        if (old) {
          weekData = old;
          renderWeek();
          return;
        }
        weekTitleEl.textContent = "";
        weekCountsEl.textContent = "";
        weekProgressEl.textContent = "";
        weekDaysEl.appendChild(notice(t(locale, "error.title"), t(locale, "week.error"), "error"));
      });
  }

  function openWeek(pushHash) {
    showView("week");
    if (pushHash && location.hash !== "#/week") history.pushState(null, "", "#/week");
    showWeek();
  }

  function shiftWeek(days) {
    weekDate = new Date(weekDate.getFullYear(), weekDate.getMonth(), weekDate.getDate() + days);
    showWeek();
  }

  document.getElementById("week-prev").addEventListener("click", function () { shiftWeek(-7); });
  document.getElementById("week-next").addEventListener("click", function () { shiftWeek(7); });
  document.getElementById("week-today").addEventListener("click", function () {
    weekDate = new Date();
    showWeek();
  });

  // Applies a mode and query that came from the URL rather than from a click.
  function runFromHash(state) {
    mode = state.mode;
    anyOrder = state.anyOrder;
    anyOrderBox.checked = anyOrder;
    applyStaticTranslations();
    runSearch(state.query, false);
  }

  // Followed as a link, the skip link's "#main" would be read as a route below and send a
  // reader on a page back to search, so it only moves focus.
  document.querySelector(".skip-link").addEventListener("click", function (event) {
    event.preventDefault();
    document.getElementById("main").focus();
  });

  window.addEventListener("popstate", function () {
    var position = readerPositionFromHash();
    if (position) {
      openReader(position, false, true);
      return;
    }
    if (location.hash === "#/week") {
      openWeek(false);
      return;
    }
    if (dailyPositionFromHash()) {
      openDaily(false);
      return;
    }
    showView("search");
    var state = fromHash();
    if (state) runFromHash(state);
  });

  applyStaticTranslations();

  // Registers the service worker (static/sw.js), which makes the app
  // installable to a home screen and keeps a copy of the shell so the icon
  // opens straight into the UI -- even while the API host is still waking.
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () { /* installability just degrades gracefully */ });
    });
  }

  // Also the very first request the page makes, so a cold host is
  // explained immediately on load rather than only once the user searches.
  var disarmHealthWaking = armWaking();
  apiFetch("/api/health")
    .then(function (r) { return r.json(); })
    .catch(function () {})
    .then(disarmHealthWaking);

  // Once the page has settled, keep the weeks' chapters ready on the device.
  // The coming days are kept ready only when the visitor turns it on in the settings
  // ("pasuk-leshem:keep-ahead"), because it downloads without a tap each time the page opens, and
  // by default only on Wi-Fi ("pasuk-leshem:keep-ahead-wifi"), where the browser can tell.
  if (window.OfflineStore) {
    var keepAheadSetting = OfflineStore.keepAheadSetting({
      key: "pasuk-leshem:keep-ahead",
      toggle: document.getElementById("offline-keep-ahead"),
      wifi: document.getElementById("offline-keep-ahead-wifi"),
      note: document.getElementById("offline-wifi-note"),
      text: function (key) { return t(locale, key); },
      run: function () { keepAheadReady(0); },
    });
    window.addEventListener(LOCALE_CHANGED_EVENT, keepAheadSetting.sync);
  }
  // Defined above, before LOCALE_CHANGED_EVENT was: the labels with a size follow the language.
  if (!offlineSection.hidden) window.addEventListener(LOCALE_CHANGED_EVENT, refreshOfflineSettings);

  // --- A new version while the app stayed open ----------------------------------------------------------

  var RESUME_KEY = "pasuk-leshem:resume"; // sessionStorage: where the page was when it loaded itself again
  var GOOGLE_WINDOW_MS = 2 * 60 * 1000;

  // Something would be lost, or stopped in the middle, if the page were loaded again now.
  function pageInUse() {
    var focused = document.activeElement;
    return !!(document.querySelector("dialog[open]")
      || (focused && focused.matches("input, textarea, select"))
      || Date.now() - googleAskedAt < GOOGLE_WINDOW_MS
      || drive.state().phase === "syncing"
      || savingNow || savingSearch || offlineSaving || wakingRefs
      || (activeView === "read" && readerDay) // the calendar's day this page was opened for
      || results.querySelector("input:checked, .connections.answered")
      || (input.value.trim() && !lastSearchData));
  }

  function textOf(response) {
    if (!response.ok) throw new Error("not served");
    return response.text();
  }

  function watchForNewVersion() {
    if (!navigator.serviceWorker || !window.caches) return;
    var own = Array.from(document.querySelectorAll("script[src], link[rel=stylesheet]"), function (node) { return node.src || node.href; });
    var copy = window.FreshCopy.create({
      files: own.filter(function (address) { return address.indexOf(location.origin + "/") === 0 && address.indexOf("/_vercel/") === -1; }),
      saved: function (address) {
        return caches.match(address, { ignoreVary: true }).then(function (hit) { return hit ? hit.text() : null; }).catch(function () { return null; });
      },
      served: function (address) { return fetch(address, { cache: "no-cache" }).then(textOf); },
      busy: pageInUse,
      reload: function () {
        try {
          sessionStorage.setItem(RESUME_KEY, JSON.stringify({ place: location.href, view: activeView, top: window.scrollY }));
        } catch (err) {
          /* it opens at the line it remembers */
        }
        location.reload();
      },
      now: Date.now,
    });
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (name) {
      window.addEventListener(name, copy.touched, { capture: true, passive: true });
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") copy.returned();
      else copy.left();
    });
  }
  window.addEventListener("load", watchForNewVersion);

  // After such a reload the same view is open, and the text stands where it stood. Returns that view.
  function resumePlace() {
    var kept = null;
    try {
      kept = JSON.parse(sessionStorage.getItem(RESUME_KEY));
      sessionStorage.removeItem(RESUME_KEY);
    } catch (err) {
      return null;
    }
    if (!kept || kept.place !== location.href) return null;
    var left = 50;
    var timer = setInterval(function () {
      window.scrollTo({ top: kept.top, behavior: "instant" });
      if (!--left) clearInterval(timer);
    }, 100);
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (name) {
      window.addEventListener(name, function () { clearInterval(timer); }, { capture: true, once: true, passive: true });
    });
    return kept.view;
  }

  var resumed = resumePlace();
  var initialPosition = readerPositionFromHash();
  var initial = fromHash();
  if (initialPosition) {
    // A tab opened again has its page in the address: it goes back to the line too, unless one was linked to.
    if (!initialPosition.verse || initialPosition.to) bookmarks.arrive();
    openLastRead(initialPosition);
  }
  else if (location.hash === "#/week") openWeek(false);
  else if (dailyPositionFromHash()) openDaily(false);
  else if (initial) runFromHash(initial);
  // No link and no search: open where the visitor left off, or at the first chapter of the Tanakh.
  else if (resumed !== "search") {
    bookmarks.arrive();
    if (!openBookmarkFromAfar()) openLastRead();
  }
  // --- The short guide: offered once on the first visit, and again from the settings ---------------
  // What the lessons (static/guide-lessons.js, shared by the three apps) need to know about this one.

  // A result as it looks, for a visitor who has not searched yet.
  var GUIDE_RESULT = {
    query: "אברהם",
    verse: {
      book: { he: "בראשית", en: "Genesis", fr: "Genèse" }, section: "תורה", chapter: 25, verse: 19, chapterHe: "כ״ה", verseHe: "י״ט", ref: "בראשית כ״ה:י״ט",
      text: "וְאֵ֛לֶּה תּוֹלְדֹ֥ת יִצְחָ֖ק בֶּן־אַבְרָהָ֑ם אַבְרָהָ֖ם הוֹלִ֥יד אֶת־יִצְחָֽק׃",
      highlights: [{ start: 35, end: 45, kind: "name" }, { start: 46, end: 56, kind: "name" }],
    },
  };

  function guideView(name) {
    var before = activeView;
    if (before === name) return function () {};
    if (name === "daily") openDaily(false);
    else showView(name);
    if (name === "week") showWeek();
    return function () { showView(before); };
  }

  function guideResult() {
    if (results.querySelector(".card")) return null; // the visitor's own
    var kept = Array.from(results.childNodes);
    var typed = input.value;
    input.value = GUIDE_RESULT.query;
    selection = createSelection();
    results.replaceChildren(verseCard(GUIDE_RESULT.verse));
    selection = null;
    return function () {
      input.value = typed;
      results.replaceChildren.apply(results, kept);
    };
  }

  // The lessons on the reader show a page of it: where the visitor left off, loaded out of sight when they came
  // to another part of the app. It is not a page they read, and a server that sleeps is not waited for.
  var GUIDE_WAIT_MS = 5000;

  function guidePage() {
    if (readerData) return Promise.resolve();
    // In the reader itself the page is on its way.
    if (activeView !== "read") {
      ensureReaderBooks().then(function () {
        if (readerData || activeView === "read") return;
        bookmarks.arrive(false);
        syncReaderCommentaries();
        syncReaderTools();
        populateReaderBooks();
        showReaderChapter(readerPosition || loadReaderPosition() || { book: readerBooks[0].he, chapter: 1 }, false, true, true);
      }).catch(function () { /* its steps have less to show */ });
    }
    var started = Date.now();
    return new Promise(function (resolve) {
      (function look() {
        if (readerData || Date.now() - started > GUIDE_WAIT_MS) resolve();
        else setTimeout(look, 100);
      })();
    });
  }

  // The count of times as it looks once a page is marked; the marks themselves stay as they are.
  function guideTimes() {
    if (!readerTimesEl.hidden) return null; // the visitor's own
    readerDoneBtn.setAttribute("aria-pressed", "true");
    readerDoneLabel.textContent = t(locale, "reader.doneMarked");
    readerTimesEl.hidden = false;
    drawDoneTimes(2);
    return syncDoneButton;
  }

  // The visitor's own list; with nothing saved in it yet, a saved page to show for example. The next drawing of
  // the list, from what is really kept, drops it.
  function guideSaved() {
    readerSavedEl.open = true;
    var heading = t(locale, "reader.savedHeading");
    var first = readerSavedPanel.querySelector(".reader-saved-heading");
    if (!first || first.textContent !== heading) {
      if (!readerSavedPanel.querySelector(".reader-saved-row")) readerSavedPanel.textContent = "";
      var row = el("div", "reader-saved-row");
      row.appendChild(savedTitleButton({ title: bookName(GUIDE_RESULT.verse) + " " + localizedNumber(GUIDE_RESULT.verse, "chapter") + " (" + t(locale, "guide.example") + ")" }));
      row.appendChild(el("button", "reader-saved-remove", "✕"));
      readerSavedPanel.prepend(el("p", "reader-saved-heading", heading), row);
    }
    return function () {
      readerSavedEl.open = false;
      renderSavedList();
    };
  }

  // Nothing in it takes the focus, or a phone would open its keyboard under the guide.
  function guideWindow(dialog, open) {
    dialog.inert = true;
    open();
    return function () {
      dialog.close();
      dialog.inert = false;
    };
  }

  // The guide can be reached from the settings that the chat opened: the chat makes room for it, with what was
  // written in it, and comes back when the guide ends.
  var chatWaits = false;

  function putChatAway() {
    if (!chatDialog.open) return null;
    chatWaits = true;
    chatDialog.close();
    return function () {
      chatWaits = false;
      showChatDialog(true);
    };
  }

  window.GuideLessons.create({
    page: guidePage,
    putAway: putChatAway,
    view: guideView,
    showTimes: guideTimes,
    showResult: guideResult,
    showSaved: guideSaved,
    hasKey: function () { return savedKeyCount() > 0; },
    showDownloads: function () { return guideWindow(offlineDialog, openOfflineDialog); },
    showChat: function () {
      var unit = readerPageEl.querySelector(READER_UNIT);
      return guideWindow(chatDialog, function () {
        if (chatWaits) showChatDialog(true); // a new chat would take the place of the one that waits
        else openChat(unit ? aiPassage(unit) : "");
      });
    },
    storage: function () { return localStorage; },
    // "tour-seen" is from the first of these guides: who saw one is not asked again.
    keys: { seen: "ot-va-ot:tour-seen", tried: "ot-va-ot:guide-tried" },
    text: function (key, vars) { return t(locale, key, vars); },
    unitSelector: READER_UNIT,
    calendar: {
      view: "daily",
      day: function () { return dailyEl.querySelector(".reader-card"); },
      cycle: function () { return dailyCycleSelect; },
      reminder: document.getElementById("daily-reminder-card"),
    },
    install: {
      get hidden() { return ["inside", "installed"].indexOf(installOffer.state()) >= 0; },
      text: isIOS() ? "guide.install.ios" : "guide.install.generic",
    },
    week: true,
    menuPicture: readerMenu.picture,
    noteLabel: "reader.noteTitle",
    // Not a link to a page, nor a way back from Az Kavanu.
    atHome: function () { return (!location.hash || location.hash === "#") && !location.search; },
  });

})();
