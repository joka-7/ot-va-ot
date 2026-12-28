/*
 * The lessons of the hands-on guide (static/guide.js runs them), the list they are chosen from, and the
 * offer of the first one on the first visit.
 *
 * The controls are found by the ids the three apps share, and an instruction names a button by the name
 * it has on the page, so a renamed button needs no change here. What a lesson leaves behind is removed
 * when it ends, however it ends.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  function visible(node) {
    return !!node && node.getClientRects().length > 0;
  }

  function firstVisible(selector) {
    return Array.prototype.filter.call(document.querySelectorAll(selector), visible)[0];
  }

  // options: storage() -> localStorage; keys {seen, tried, saved}: storage names, `saved` for the page
  // saved in a lesson until it is let go; marksKey and doneKey, two of `maps`: the storage names of the
  // maps of marks a lesson puts back; text(key, vars) -> label; undone() after they were put back;
  // unitSelector, a passage; pageKey() -> the page on screen or null; markedTitle() -> how the list of
  // marks names the marked passage; leave() goes to another page and returns a function that comes
  // back; savedPage(id) -> a promise of the page the visitor saved, or undefined; letGo(id) -> a
  // promise, takes a page out of the saved ones; calendar {view, grid, title, open}: its tab, and
  // selectors of the days, of the chosen day's name and of what opens it; tabs, where the page has
  // several forms: {group, current() -> the form, text: the button of the plain text, hasText()};
  // pageForm {control, text}: the setting of how the printed page is shown, if any, and the key of its
  // words; noteLabel, the key of the notes button; week, whether there is a weekly portion; install
  // {control, text}: the install button, hidden where the site is installed, and the key of how it is
  // done; canSync() -> whether the sync is there and not connected; atHome() -> whether the visitor
  // came to no particular page.
  function create(options) {
    var text = options.text;
    var guide = root.Guide.create({ storage: options.storage, maps: options.maps, text: text, undone: options.undone });
    var dialog = byId("guide-dialog");
    var list = byId("guide-list");
    var reader = byId("reader");
    var menu = byId("reader-more");
    var settings = byId("settings-guide").closest("dialog");

    function press(name) {
      return text("guide.press", { name: name });
    }

    function pageQuery(selector) {
      return reader.querySelector(".reader-page " + selector);
    }

    // --- Steps ---

    function viewStep(view) {
      var tab = byId("view-tabs").querySelector('[data-view="' + view + '"]');
      return {
        text: function () { return press(tab.textContent.trim()); },
        optional: true,
        target: function () { return tab; },
        until: function () { return tab.classList.contains("active"); },
      };
    }

    // Something in the "⋯" menu, or on the page itself for who chose to show the buttons there.
    function buttonStep(button, label, step) {
      function entry() {
        return Array.prototype.filter.call(menu.querySelectorAll(".reader-more-entry"), function (node) {
          return node.lastElementChild.textContent === text(label); // the drawing comes before the name
        })[0];
      }
      return Object.assign({
        text: function () { return press(menu.open || visible(button) ? text(label) : "⋯"); },
        target: function () {
          if (visible(button)) return button;
          return menu.open ? entry() : menu.querySelector("summary");
        },
      }, step);
    }

    // The scanned page is a picture, with no passages to tap.
    function textSteps() {
      if (!options.tabs) return [];
      return [{
        text: function () { return press(options.tabs.text.textContent.trim()); },
        optional: true,
        target: function () { return options.tabs.text; },
        until: options.tabs.hasText,
      }];
    }

    function readerSteps() {
      return [viewStep("read")].concat(textSteps());
    }

    function settingsStep() {
      return {
        text: function () { return text("guide.openSettings"); },
        optional: true,
        target: function () { return byId("settings-btn"); },
        until: function () { return settings.open; },
      };
    }

    // --- Lessons ---

    var comeBack = null; // from the page the first lesson went to, until the visitor is back

    function basics() {
      var passage = null; // stays the same one while the page moves
      var title = null;
      var away = false;
      function onMarkedPage() { return !!pageQuery(".reader-marked"); }
      // The first passage below the top of the screen that is not marked already.
      function passageToTap() {
        return Array.prototype.filter.call(reader.querySelectorAll(".reader-page " + options.unitSelector), function (unit) {
          return visible(unit) && unit.getBoundingClientRect().top > 0 && !unit.classList.contains("reader-marked");
        })[0];
      }
      return readerSteps().concat([{
        text: function () { return text("guide.basics.unit"); },
        target: function () { return (passage = passage && passage.isConnected ? passage : passageToTap()); },
        until: function () { return !!pageQuery(".copy-row"); },
      }, {
        text: function () { return press(text("bookmark.set")); },
        needsPrevious: true,
        target: function () { return pageQuery(".copy-row button"); },
        until: function (lesson) { return lesson.changed(options.marksKey) && onMarkedPage(); },
      }, {
        text: function () { return text("guide.basics.back"); },
        // To another page, so that coming back is seen.
        enter: function () {
          title = options.markedTitle();
          comeBack = options.leave();
        },
        target: function () {
          return Array.prototype.filter.call(document.querySelectorAll("#bookmarks .bookmark-open"), function (node) {
            return node.textContent === title;
          })[0];
        },
        until: function () {
          away = away || !onMarkedPage();
          if (!away || !onMarkedPage()) return false;
          comeBack = null;
          return true;
        },
      }, {
        text: function () { return text("guide.basics.more"); },
        target: function () { return menu.querySelector("summary"); },
        until: function () { return !reader.classList.contains("is-tidy") || menu.open; },
      }]);
    }

    function returnToLeftPage() {
      var back = comeBack;
      comeBack = null;
      if (back) back();
    }

    function search() {
      function openLink() {
        return Array.prototype.filter.call(document.querySelectorAll("#results a.copy"), function (link) {
          return link.textContent === text("reader.openInReader");
        })[0];
      }
      return [viewStep("search"), {
        text: function () { return text("guide.search.try"); },
        optional: true,
        target: function () { return firstVisible("#search-form .chips"); },
        until: function () { return !!openLink(); },
      }, {
        text: function () { return text("guide.search.open", { name: text("reader.openInReader") }); },
        target: openLink,
        until: function () { return !reader.hidden; },
      }];
    }

    var noteTrial = null; // the page a note was tried on, and how many of its own it had

    function study() {
      var page = null; // the one the lesson started from
      var form = null;
      var opened = false;
      var commentaries = byId("reader-commentaries");
      var notes = byId("reader-note-box");
      function needsText() { return !!options.tabs && !options.tabs.hasText(); }
      return [viewStep("read"), {
        text: function () { return text("guide.study.page"); },
        target: function () { return firstVisible("#reader-book-panel, .reader .reader-controls .reader-row"); },
        until: function () {
          page = page || options.pageKey();
          return !!page && !!options.pageKey() && options.pageKey() !== page;
        },
      }].concat(options.tabs ? [{
        text: function () { return text("guide.study.tab"); },
        enter: function () { form = options.tabs.current(); },
        target: function () { return options.tabs.group; },
        // Not every book has more than one form.
        until: function () { return !visible(options.tabs.group.querySelector("button")) || options.tabs.current() !== form; },
      }] : [], [{
        text: function () {
          if (needsText()) return press(options.tabs.text.textContent.trim());
          return commentaries.open ? text("guide.study.choose") : press(text("reader.commentaries"));
        },
        target: function () {
          if (needsText()) return options.tabs.text;
          return commentaries.open ? byId("reader-commentaries-panel") : commentaries;
        },
        // Opened and then closed: the open list covers the button of the next step.
        until: function () {
          opened = opened || commentaries.open;
          return !needsText() && !commentaries.open && (opened || !visible(commentaries));
        },
      }, buttonStep(byId("reader-note-summary"), options.noteLabel, {
        until: function () { return notes.open; },
      }), {
        text: function () { return text("guide.study.note"); },
        read: true,
        enter: function () { noteTrial = { page: options.pageKey(), own: noteRows().filter(isWritten).length }; },
        target: function () { return notes; },
      }, {
        text: function () { return text("guide.study.done", { name: text("reader.done") }); },
        target: function () { return byId("reader-done"); },
        until: function (lesson) { return lesson.changed(options.doneKey); },
      }]);
    }

    function noteRows() {
      return Array.prototype.slice.call(document.querySelectorAll("#reader-note-list .note-item"));
    }

    function isWritten(row) {
      return row.querySelector("textarea").value.trim() !== "";
    }

    // Notes are added at the end of the list, so those after the visitor's own are from the lesson.
    function removeTrialNotes() {
      var trial = noteTrial;
      noteTrial = null;
      if (!trial || trial.page !== options.pageKey()) return;
      noteRows().slice(trial.own).filter(isWritten).forEach(function (row) { row.querySelector("button").click(); });
      if (!trial.own) byId("reader-note-box").open = false;
    }

    function calendar() {
      var day = null;
      function title() { return document.querySelector(options.calendar.title).textContent; }
      return [viewStep(options.calendar.view), {
        text: function () { return text("guide.calendar.day"); },
        enter: function () { day = null; },
        target: function () { return document.querySelector(options.calendar.grid); },
        until: function () {
          day = day || title(); // empty until the month is loaded
          return !!title() && title() !== day;
        },
      }, {
        text: function () { return text("guide.calendar.open"); },
        target: function () { return firstVisible(options.calendar.open); },
        until: function () { return !reader.hidden; },
      }];
    }

    function week() {
      return [viewStep("week"), {
        text: function () { return text("guide.week.day"); },
        target: function () { return firstVisible(".week-day a"); },
        until: function () { return !reader.hidden; },
      }];
    }

    function saved() {
      var page = null; // on screen
      var trial = null; // the same one, once it is known not to be saved by the visitor
      var button = byId("reader-save");
      var savedList = byId("reader-saved");
      function isSaved() { return button.getAttribute("aria-pressed") === "true"; }
      function lookAtPage() {
        if (page === options.pageKey()) return;
        page = options.pageKey();
        if (!page) return;
        var looked = page;
        options.savedPage(looked).then(function (item) { if (!item) trial = looked; }).catch(function () {});
      }
      return [viewStep("read"), buttonStep(button, "reader.save", {
        optional: true,
        until: function () {
          lookAtPage();
          if (!isSaved()) return false;
          if (page && trial === page) options.storage().setItem(options.keys.saved, page);
          return true;
        },
      }), buttonStep(savedList.querySelector("summary"), "reader.savedList", {
        until: function () { return savedList.open; },
      }), {
        text: function () { return text("guide.saved.list"); },
        target: function () { return byId("reader-saved-panel"); },
        until: function () { return !savedList.open; },
      }];
    }

    // Tried again on the next visit when the page was closed first, or the browser refused.
    function letGoOfTrialPage() {
      var id;
      try {
        id = options.storage().getItem(options.keys.saved);
      } catch (err) {
        return; // storage blocked: no lesson saved anything
      }
      if (!id) return;
      options.letGo(id).then(function () { options.storage().removeItem(options.keys.saved); }).catch(function () {});
    }

    function offline() {
      var box = byId("offline-dialog");
      return [viewStep("read"), buttonStep(byId("reader-offline"), "offline.readerButton", {
        until: function () { return box.open; },
      }), {
        text: function () { return text("guide.offline.choose"); },
        target: function () { return byId("offline-dialog-close"); },
        until: function () { return !box.open; },
      }];
    }

    function install() {
      return [settingsStep(), {
        text: function () { return text(options.install.text); },
        read: true,
        target: function () { return options.install.control; },
      }];
    }

    function sync() {
      return [settingsStep(), {
        text: function () { return text("guide.sync.connect"); },
        read: true,
        target: function () { return byId("drive-section"); },
      }];
    }

    // Nothing is sent: the chat opens with the passage, and a question goes out only when it is sent.
    function ai() {
      var chat = byId("ai-chat-dialog");
      return readerSteps().concat([buttonStep(byId("reader-ai-toggle"), "reader.aiToggle", {
        optional: true,
        until: function () { return !!pageQuery(".seg-ai") && !!reader.querySelector(".ai-open"); },
      }), {
        text: function () { return text("guide.ai.passage"); },
        target: function () { return pageQuery(".seg-ai"); },
        until: function () { return chat.open; },
      }, {
        text: function () { return text("guide.ai.chat"); },
        target: function () { return chat.querySelector(".dialog-close"); },
        until: function () { return !chat.open; },
      }]);
    }

    function hideAiIcons() {
      var toggle = byId("reader-ai-toggle");
      if (toggle.getAttribute("aria-pressed") === "true") toggle.click();
    }

    function settingsTour() {
      var sizes = byId("text-size-switch");
      function size() { return sizes.querySelector('[aria-pressed="true"]'); }
      var before = null;
      return [settingsStep(), {
        text: function () { return text("guide.settings.size"); },
        enter: function () { before = size(); },
        target: function () { return sizes; },
        until: function () { return size() !== before; },
      }].concat(options.pageForm ? [{
        text: function () { return text(options.pageForm.text); },
        read: true,
        target: function () { return options.pageForm.control; },
      }] : [], [{
        text: function () { return text("guide.settings.rest"); },
        read: true,
        target: function () { return byId("settings-guide"); },
      }]);
    }

    function labelButtons(done) {
      root.scrollTo(0, 0);
      var icons = document.querySelectorAll(".header-top > button, .reader-head [aria-label], #search-tools [aria-label]");
      guide.label(Array.prototype.map.call(icons, function (node) {
        // The cloud's own label tells the state of the sync, not what the button is.
        return { node: node, name: node.id === "sync-chip" ? text("guide.buttons.sync") : node.getAttribute("aria-label") };
      }), done);
    }

    // --- Ends ---

    function openSettingsAt(section) {
      byId("settings-btn").click();
      section.scrollIntoView({ block: "start" });
    }

    // The key picker is drawn after the settings open, and only then is there room to scroll to it.
    function openKeySettings() {
      var picker = byId("ai-model-picker-root");
      var section = picker.closest(".settings-section");
      openSettingsAt(section);
      if (picker.firstChild) return;
      new MutationObserver(function (changes, observer) {
        observer.disconnect();
        requestAnimationFrame(function () { section.scrollIntoView({ block: "start" }); });
      }).observe(picker, { childList: true });
    }

    function sayEnd(words, extra) {
      guide.say(words, [["guide.more", openMenu, true]].concat(extra || [], [["guide.done", function () {}]]));
    }

    function endBasics() {
      // The open menu starts at the top of the screen, so the card leaves all of it in sight.
      root.scrollBy(0, byId("reader-citation").getBoundingClientRect().top - 12);
      sayEnd(text("guide.basics.end"), options.canSync()
        ? [["guide.connect", function () { openSettingsAt(byId("drive-section")); }]]
        : []);
    }

    function endAi() {
      sayEnd(text("guide.ai.end"), [["guide.ai.key", openKeySettings]]);
    }

    function endLesson(id) {
      sayEnd(text("guide." + id + ".end"));
    }

    // The last step left the visitor in the settings, where they may go on.
    function stay() {}

    // --- The list ---

    // In the order of the list. steps() are run by the guide, or start(done) shows something else; end(id)
    // follows a lesson that was completed, clean() removes what any left; `needs` is hidden where the
    // browser or the server does not offer it.
    var LESSONS = [
      { id: "basics", steps: basics, end: endBasics, clean: returnToLeftPage },
      { id: "search", steps: search, end: endLesson },
      { id: "study", steps: study, end: endLesson, clean: removeTrialNotes },
      { id: "week", steps: week, end: endLesson, left: !options.week },
      { id: "calendar", steps: calendar, end: endLesson },
      { id: "saved", steps: saved, end: endLesson, clean: letGoOfTrialPage },
      { id: "offline", steps: offline, end: endLesson, needs: byId("reader-offline") },
      { id: "install", steps: install, end: stay, needs: options.install.control },
      { id: "sync", steps: sync, end: stay, needs: byId("drive-section") },
      { id: "ai", steps: ai, end: endAi, clean: hideAiIcons },
      { id: "settings", steps: settingsTour, end: stay },
      { id: "buttons", start: labelButtons, end: openMenu },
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
        /* the list just does not show it as tried */
      }
    }

    function start(lesson) {
      if (dialog.open) dialog.close();
      if (lesson.start) {
        lesson.start(function () {
          rememberTried(lesson.id);
          lesson.end(lesson.id);
        });
        return;
      }
      guide.run(lesson.steps(), function (completed) {
        if (lesson.clean) lesson.clean();
        if (!completed) return;
        rememberTried(lesson.id);
        lesson.end(lesson.id);
      });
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
        button.addEventListener("click", function () { start(lesson); });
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
    byId("settings-guide").addEventListener("click", function () {
      settings.close();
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
      guide.say(text("guide.offer"), [
        ["guide.start", function () { start(LESSONS[0]); }, true],
        ["guide.later", function () {}],
      ]);
    }

    offer();
    letGoOfTrialPage();
  }

  root.GuideLessons = { create: create };
})(window);
