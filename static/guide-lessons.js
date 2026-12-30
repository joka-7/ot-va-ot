/*
 * The explanations of the short guide (static/guide.js shows them), the list they are chosen from, and
 * the offer of the first ones on the first visit.
 *
 * They only point: no page is opened, nothing is marked, saved or set. What is explained is found by the
 * ids the three apps share, and a button is named by the name it has on the page, so a renamed button
 * needs no change here.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function visible(node) {
    return !!node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
  }

  function firstVisible(selector) {
    return Array.prototype.filter.call(document.querySelectorAll(selector), visible)[0];
  }

  // options: storage() -> localStorage; keys {seen, tried}: storage names; text(key, vars) -> label;
  // unitSelector, a passage; view(name) shows that view and returns what brings back the one before;
  // page() -> a promise that a page of the reader is loaded, or could not be; showResult(), showSaved(),
  // showDownloads(), showChat() show an example result, the saved list, the downloads of the book and the
  // chat, and return what closes them; showTimes(), where a page can be marked as learned several times,
  // shows that count; hasKey(): whether an AI key is saved; calendar {view, day(), cycle(), reminder}: its
  // tab and its parts; tabs, the choice between the forms of a page, where there are several; pageForm, the key of the words on how
  // the printed page is shown, where that can be set; noteLabel, the key of the notes button; week,
  // whether there is a weekly portion; install {hidden, text}: whether there is nothing to install, and
  // the key of how it is done; menuPicture(label) -> the "⋯" menu as it looks open, with that button
  // marked; putAway() closes a window that stood open under the settings and returns what opens it again, or
  // nothing; atHome() -> whether the visitor came to no particular page.
  function create(options) {
    var text = options.text;
    var guide = root.Guide.create({ text: text });
    var dialog = byId("guide-dialog");
    var list = byId("guide-list");
    var menu = byId("reader-more").querySelector("summary");
    var settings = byId("settings-guide").closest("dialog");

    // --- Steps ---
    // Each one shows what it speaks of: it opens the view or the window, and what it returns closes it again.

    function words(key, name) {
      return function () { return text(key, name && { name: text(name) }); };
    }

    function gathered() { return byId("reader").classList.contains("is-tidy"); }

    // `stage` after `view`; undone in the opposite order.
    function inView(view, step) {
      return Object.assign({ fromTop: view !== "read" }, step, {
        stage: function () {
          var leave = options.view(view);
          var close = step.stage && step.stage();
          return function () {
            if (close) close();
            leave();
          };
        },
      });
    }

    function unfold(details) {
      return function () {
        var was = details.open;
        details.open = true;
        return function () { details.open = was; };
      };
    }

    // What the page shows of its buttons is only "⋯", so that comes first, before the menu is shown open.
    function menuSteps() {
      return gathered() ? [inView("read", { text: words("guide.menuOpens"), target: function () { return menu; } })] : [];
    }

    // A button of the reader: in the "⋯" menu, shown open with the button marked, or on the page for who
    // chose to show the buttons there.
    function toolStep(button, label, key) {
      return inView("read", {
        text: function () {
          return text(gathered() ? "guide.menuTap" : "guide.tap", { name: text(label) }) + (key ? "\n" + text(key) : "");
        },
        target: function () { return gathered() ? menu : button; },
        picture: function () { return gathered() ? options.menuPicture(label) : null; },
      });
    }

    // In the settings, opened at the part that has `node`.
    function settingsStep(key, node, fold) {
      return {
        text: words(key),
        stage: function () {
          var close = fold && unfold(fold)();
          byId("settings-btn").click();
          return function () {
            settings.close();
            if (close) close();
          };
        },
        target: function () { return node; },
      };
    }

    function rowOf(id) { return byId(id).closest(".settings-row"); }
    function cardOf(id) { return byId(id).closest(".settings-card"); }

    // --- Lessons ---

    // Opens the row of the first passage, or closes it.
    function tapPassage() {
      var passage = firstVisible(".reader-page " + options.unitSelector);
      if (passage) passage.click();
    }

    function basics() {
      return [
        inView("read", {
          text: words("guide.basics.unit"),
          stage: function () {
            return function () {
              if (document.querySelector(".copy-row")) tapPassage();
            };
          },
          target: function () {
            // The page may be drawn again while it loads, and the row goes with it.
            if (!firstVisible(".copy-row")) tapPassage();
            return firstVisible(".copy-row");
          },
        }),
      ].concat(menuSteps(), [
        inView("read", {
          text: function () { return text(gathered() ? "guide.basics.menu" : "guide.basics.more"); },
          target: function () { return gathered() ? menu : byId("reader-tools"); },
          picture: function () { return gathered() ? options.menuPicture() : null; },
        }),
        { text: words("guide.basics.views"), fromTop: true, target: function () { return byId("view-tabs"); } },
        settingsStep("guide.basics.settings", cardOf("text-size-switch")),
      ]);
    }

    function search() {
      return [
        inView("search", {
          text: words("guide.search.try"),
          target: function () { return firstVisible("#search-form .field"); },
        }),
        inView("search", {
          text: words("guide.search.open", "reader.openInReader"),
          stage: options.showResult,
          target: function () { return firstVisible("#results .card"); },
        }),
      ];
    }

    function study() {
      var commentaries = byId("reader-commentaries");
      var note = byId("reader-note-box");
      var steps = [inView("read", {
        text: words("guide.study.page"),
        target: function () { return firstVisible("#reader-book-panel, .reader .reader-controls .reader-row"); },
      })];
      if (options.tabs && visible(options.tabs)) { // not every book has more than one form
        steps.push(inView("read", { text: words("guide.study.tab"), target: function () { return options.tabs; } }));
      }
      if (!commentaries.hidden) {
        steps.push(inView("read", {
          text: words("guide.study.choose"),
          stage: unfold(commentaries),
          target: function () { return [commentaries, byId("reader-commentaries-panel")]; },
        }));
      }
      return steps.concat(menuSteps(), [
        toolStep(byId("reader-note-summary"), options.noteLabel),
        inView("read", { text: words("guide.study.note"), stage: unfold(note), target: function () { return note; } }),
        inView("read", { text: words("guide.study.done", "reader.done"), target: function () { return byId("reader-done"); } }),
      ], options.showTimes ? [inView("read", {
        text: words("guide.study.times"),
        stage: options.showTimes,
        target: function () { return [byId("reader-done"), byId("reader-done-times")]; },
      })] : []);
    }

    function week() {
      return [["guide.week.day", ".week-day a"], ["guide.week.done", ".week-day-checks"]].map(function (entry) {
        return inView("week", { text: words(entry[0]), target: function () { return firstVisible(entry[1]); } });
      });
    }

    function calendar() {
      return [
        inView(options.calendar.view, { text: words("guide.calendar.day"), target: options.calendar.day }),
        inView(options.calendar.view, { text: words("guide.calendar.cycle"), target: options.calendar.cycle }),
        inView(options.calendar.view, {
          text: words("guide.calendar.reminder"),
          stage: unfold(options.calendar.reminder),
          target: function () { return options.calendar.reminder; },
        }),
      ];
    }

    function saved() {
      return menuSteps().concat([
        toolStep(byId("reader-save"), "reader.save", "guide.saved.page"),
        inView("read", {
          text: words("guide.saved.list", "reader.savedList"),
          stage: options.showSaved,
          target: function () { return byId("reader-saved-panel"); },
        }),
      ]);
    }

    function offline() {
      return menuSteps().concat([
        toolStep(byId("reader-offline"), "offline.readerButton"),
        inView("read", {
          text: words("guide.offline.choose"),
          stage: options.showDownloads,
          target: function () { return byId("offline-dialog"); },
        }),
        settingsStep("guide.offline.books", byId("offline-section")),
      ]);
    }

    function install() {
      return [settingsStep(options.install.text, document.querySelector("#ai-settings-dialog [data-install-row]"))];
    }

    function sync() {
      return [settingsStep("guide.sync.connect", byId("drive-section")), settingsStep("guide.sync.moment", byId("drive-moment"))];
    }

    // The buttons at the top of the chat: [its name, what it does].
    var CHAT_BUTTONS = [
      ["chat.save", "guide.ai.save"],
      ["chat.savedList", "guide.ai.saved"],
      ["chat.select", "guide.ai.select"],
      ["chat.external", "guide.ai.external"],
    ];

    function ai() {
      return menuSteps().concat([
        toolStep(byId("reader-ai-toggle"), "reader.aiToggle"),
        inView("read", {
          text: words("guide.ai.passage"),
          stage: function () {
            var toggle = byId("reader-ai-toggle");
            var was = toggle.getAttribute("aria-pressed") === "true";
            if (!was) toggle.click();
            return function () { if (!was) toggle.click(); };
          },
          target: function () { return firstVisible(".reader-page .seg-ai"); },
        }),
        inView("read", {
          text: words("guide.ai.chat"),
          stage: options.showChat,
          target: function () { return byId("ai-chat-dialog"); },
        }),
        inView("read", {
          text: function () {
            return CHAT_BUTTONS.map(function (entry) { return entry.map(function (key) { return text(key); }); });
          },
          stage: options.showChat,
          target: function () { return byId("ai-chat-save").parentElement; },
        }),
        settingsStep(options.hasKey() ? "guide.ai.keys" : "guide.ai.key", byId("ai-section"), byId("ai-section")),
      ]);
    }

    function settingsTour() {
      return [settingsStep("guide.settings.look", cardOf("text-size-switch"))]
        .concat(options.pageForm ? [settingsStep(options.pageForm, rowOf("printed-page-switch"))] : [],
          [settingsStep("guide.settings.rest", cardOf("recent-limit"))]);
    }

    function labelButtons(done) {
      var names = { "sync-chip": "guide.buttons.sync", "reader-search-go": "guide.buttons.find" }; // where its own label says less
      var icons = document.querySelectorAll(".header-top > button, .reader-search-go, .reader-head [aria-label], #search-tools [aria-label]");
      guide.label(Array.prototype.map.call(icons, function (node) {
        var name = Object.keys(names).filter(function (key) { return node.classList.contains(key); })[0];
        return { node: node, name: name ? text(names[name]) : node.getAttribute("aria-label") };
      }), done);
    }

    // --- The list ---

    // In the order of the list. steps() are shown by the guide, or start(done) shows something else; `page`
    // where they show a page of the reader;
    // `needs` is hidden where the browser or the server does not offer it.
    var LESSONS = [
      { id: "basics", steps: basics, page: true },
      { id: "search", steps: search },
      { id: "study", steps: study, page: true },
      { id: "week", steps: week, left: !options.week },
      { id: "calendar", steps: calendar },
      { id: "saved", steps: saved, page: true },
      { id: "offline", steps: offline, page: true, needs: byId("reader-offline") },
      { id: "install", steps: install, needs: options.install },
      { id: "sync", steps: sync, needs: byId("drive-section") },
      { id: "ai", steps: ai, page: true },
      { id: "settings", steps: settingsTour },
      { id: "buttons", start: labelButtons },
    ];

    function triedLessons() {
      try {
        var ids = JSON.parse(options.storage().getItem(options.keys.tried));
        return Array.isArray(ids) ? ids : [];
      } catch (err) {
        return []; // storage blocked, or a value that is not JSON
      }
    }

    function rememberTried(id) {
      var others = triedLessons().filter(function (tried) { return tried !== id; });
      try {
        options.storage().setItem(options.keys.tried, JSON.stringify(others.concat(id)));
      } catch (err) {
        /* the list just does not show it as read */
      }
    }

    // What stood open under the settings comes back once the visitor left the list, or a lesson in its middle.
    var bringBack = null;
    var reading = false;

    function left() {
      var back = bringBack;
      bringBack = null;
      if (back) back();
    }

    // Read to its end, it goes on to `next`; closed in the middle, the visitor is back on the page.
    function start(lesson, next) {
      reading = true;
      function done(completed) {
        reading = false;
        if (!completed) {
          left();
          return;
        }
        rememberTried(lesson.id);
        if (next) next();
      }
      if (lesson.start) lesson.start(done);
      else if (lesson.page) options.page().then(function () { guide.run(lesson.steps(), done); });
      else guide.run(lesson.steps(), done);
    }

    function openMenu() {
      var tried = triedLessons();
      list.textContent = "";
      LESSONS.forEach(function (lesson) {
        if (lesson.left || (lesson.needs && lesson.needs.hidden)) return;
        var button = document.createElement("button");
        button.type = "button";
        var name = document.createElement("span");
        name.textContent = text("guide." + lesson.id);
        button.appendChild(name);
        if (tried.indexOf(lesson.id) >= 0) {
          var mark = document.createElement("span");
          mark.className = "guide-tried";
          mark.textContent = "✓ " + text("guide.tried");
          button.appendChild(mark);
        }
        button.addEventListener("click", function (event) {
          event.stopPropagation(); // the page takes a tap outside for one that closes what is open
          dialog.close();
          start(lesson, openMenu);
        });
        var item = document.createElement("li");
        item.appendChild(button);
        list.appendChild(item);
      });
      dialog.showModal();
    }

    byId("guide-close").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      if (!reading && !dialog.open) left();
    });
    byId("settings-guide").addEventListener("click", function () {
      settings.close();
      bringBack = options.putAway ? options.putAway() : null;
      openMenu();
    });

    // Once, on the first visit, unless the visitor came to a place (a link to a page).
    function offer() {
      try {
        if (options.storage().getItem(options.keys.seen) || !options.atHome()) return;
        options.storage().setItem(options.keys.seen, "1");
      } catch (err) {
        return; // it could not be remembered, so it would come back on every visit
      }
      guide.ask(text("guide.offer"), text("guide.start"), text("guide.later"), function (yes) {
        if (yes) start(LESSONS[0]);
      });
    }

    offer();
  }

  root.GuideLessons = { create: create };
})(window);
