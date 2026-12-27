/*
 * Where the visitor stopped reading, kept in two flat maps in localStorage: "places", one line per book,
 * is noticed by itself as the page is scrolled; "marks", one line per page and any number in a book, are
 * lines the visitor chose, listed above the page until they are removed. Coming back opens the newest.
 *
 * Each map is book -> "<place>@<when>" (book#page in "marks"), a shape static/drive-sync.js carries between devices as it is
 * (a string of at most 40 characters that is not a date). A place starts with its page, up to the
 * first "." or ":"; what else is in it, and how it is opened, belongs to each app.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  // The marks also arrive from Drive, so anything of another shape is skipped.
  var VALUE = /^([\w.:]{1,30})@([0-9a-z]{1,9})$/;

  function encode(place, at) {
    var value = place + "@" + at.toString(36);
    if (!VALUE.test(value)) throw new Error("not a place: " + place);
    return value;
  }

  // The marks of a stored map, the newest first.
  function decode(map) {
    if (!map || typeof map !== "object" || Array.isArray(map)) return [];
    return Object.keys(map).map(function (id) {
      var match = VALUE.exec(map[id]);
      return match && { id: id.split("#")[0], place: match[1], at: parseInt(match[2], 36) };
    }).filter(Boolean).sort(function (a, b) { return b.at - a.at; });
  }

  // The number a line of the page starts with; a passage of Gemara has none.
  var NUMBER = ".reader-verse-num, .mishnah-number, .reader-label";
  var TOP = 64; // where a line comes to rest: under the bar with the page's name
  var SETTLE_MS = 400; // the page is still for this long before its line is noted
  var SYNC_MS = 60000; // while reading, a noted line is synced at most this often

  function pageOf(place) {
    return /^[^.:]*/.exec(place)[0];
  }

  // options: storage() -> localStorage (a call, since only reading it can throw), placesKey, marksKey,
  // now, page (the element the text is in), unitSelector, list (the element for the marks), text(name,
  // vars) -> label, title(mark) -> its name, placeOf(unit) -> {id, place} of a line on the page (unit
  // is null on a page with no lines) or null, open(mark), sync() to send the maps to the other
  // devices, marked() after a line was chosen from its row of actions (a tapped number shows it by
  // itself), failed() when storage refused it.
  function create(options) {
    var arriving = null; // going to {place}, or to the newest of the page without one; kept through redraws until the visitor moves
    var unread = false; // the page opened by itself: until it is scrolled it says nothing of where they read
    var moved = false; // only a scroll by the visitor says where they are reading
    var drawn = null; // the page on screen, to tell a new page from a redraw
    var settle = null;
    var unsent = false;
    var sentAt = 0;

    function read(key) {
      try {
        return JSON.parse(options.storage().getItem(key)) || {};
      } catch (err) {
        return {}; // storage blocked, or a value that is not JSON
      }
    }

    function store(key, map) {
      try {
        options.storage().setItem(key, JSON.stringify(map));
        return true;
      } catch (err) {
        return false;
      }
    }

    function units() {
      return Array.prototype.filter.call(options.page.querySelectorAll(options.unitSelector), function (unit) {
        return unit.offsetParent !== null; // a day's page hides the lines outside the day
      });
    }

    // The place kept in a map for the page of `spot`, or null.
    function keptOn(key, spot) {
      return decode(read(key)).filter(function (mark) {
        return mark.id === spot.id && pageOf(mark.place) === pageOf(spot.place);
      })[0] || null;
    }

    function note(spot) {
      var map = read(options.placesKey);
      map[spot.id] = encode(spot.place, options.now());
      if (store(options.placesKey, map)) unsent = true;
    }

    function send() {
      if (!unsent) return;
      unsent = false;
      sentAt = options.now();
      options.sync();
    }

    function noteLineInView() {
      if (!moved) return;
      var unit = units().filter(function (line) { return line.getBoundingClientRect().bottom > TOP + 8; })[0];
      var spot = unit && options.placeOf(unit);
      if (!spot) return;
      note(spot);
      if (options.now() - sentAt > SYNC_MS) send();
    }

    function goTo(unit, chosen) {
      requestAnimationFrame(function () {
        window.scrollTo(0, window.scrollY + unit.getBoundingClientRect().top - TOP);
        if (!chosen) unit.classList.add("reader-resumed");
      });
    }

    // Chooses a line, or with no `when` only removes the mark of its page. False when storage refused.
    function setMark(spot, when) {
      var map = read(options.marksKey);
      Object.keys(map).forEach(function (key) {
        var one = {};
        one[key] = map[key];
        var mark = decode(one)[0];
        if (mark && mark.id === spot.id && pageOf(mark.place) === pageOf(spot.place)) delete map[key];
      });
      if (when) map[spot.id + "#" + pageOf(spot.place)] = encode(spot.place, when);
      if (!store(options.marksKey, map)) {
        options.failed();
        return false;
      }
      var line = units()[0];
      var top = line && line.getBoundingClientRect().top;
      refresh();
      // The list above the text may have come or gone: the text stays where it was.
      if (line) window.scrollBy(0, line.getBoundingClientRect().top - top);
      options.sync();
      return true;
    }

    // Whether the line is chosen now.
    function toggle(unit) {
      var spot = options.placeOf(unit);
      if (!spot) return false;
      var when = unit.classList.contains("reader-marked") ? null : options.now();
      moved = false; // leaving now comes back to this line, not to the top of the screen
      return setMark(spot, when) && when !== null;
    }

    function button(className, label, onClick) {
      var node = document.createElement("button");
      node.type = "button";
      node.className = className;
      node.textContent = label;
      node.addEventListener("click", onClick);
      return node;
    }

    function drawList() {
      var marks = decode(read(options.marksKey));
      options.list.textContent = "";
      if (!marks.length) return;
      var lead = document.createElement("span");
      lead.className = "bookmarks-lead";
      lead.textContent = options.text("bookmark.continue");
      options.list.appendChild(lead);
      marks.forEach(function (mark) {
        var title = options.title(mark);
        var item = document.createElement("span");
        item.className = "bookmark";
        item.appendChild(button("bookmark-open", title, function () { options.open(mark); }));
        var remove = button("bookmark-remove", "×", function () { setMark(mark, null); });
        remove.setAttribute("aria-label", options.text("bookmark.remove", { place: title }));
        item.appendChild(remove);
        options.list.appendChild(item);
      });
    }

    // Shows the marks, and goes to the remembered line on arrival. Call it after the page is drawn.
    function refresh() {
      drawList();
      var lines = units();
      var first = options.placeOf(lines[0] || null);
      if (!first) return;
      var mark = keptOn(options.marksKey, first);
      var noticed = keptOn(options.placesKey, first);
      var kept = mark && (!noticed || mark.at >= noticed.at) ? mark : noticed;
      var wanted = (arriving && arriving.place) || (kept && kept.place);
      var start = first;
      lines.forEach(function (unit, index) {
        var place = options.placeOf(unit).place;
        var chosen = !!mark && mark.place === place;
        unit.classList.toggle("reader-marked", chosen);
        var number = unit.querySelector(NUMBER);
        if (number) {
          number.setAttribute("role", "button");
          number.tabIndex = 0;
          number.setAttribute("aria-pressed", chosen ? "true" : "false");
          number.title = options.text("bookmark.set");
        }
        if (wanted !== place) return;
        start = { id: first.id, place: place };
        if (arriving && (chosen || index > 0)) goTo(unit, chosen);
      });
      var page = first.id + "|" + pageOf(first.place);
      if (page === drawn) return;
      drawn = page;
      moved = false;
      if (!unread) note(start);
      unread = false;
    }

    function onNumber(event) {
      var number = event.target.closest && event.target.closest(NUMBER);
      var unit = number && number.closest(options.unitSelector);
      if (!unit || (event.type === "keydown" && event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      event.stopImmediatePropagation(); // a tap elsewhere on the line opens copy and share
      toggle(unit);
    }
    options.page.addEventListener("click", onNumber);
    options.page.addEventListener("keydown", onNumber);

    ["wheel", "touchstart", "mousedown", "keydown"].forEach(function (name) {
      document.addEventListener(name, function () {
        arriving = null;
        moved = true;
      }, { capture: true, passive: true });
    });
    window.addEventListener("scroll", function () {
      clearTimeout(settle);
      settle = setTimeout(noteLineInView, SETTLE_MS);
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState !== "hidden") return;
      noteLineInView();
      send();
    });

    return {
      refresh: refresh,
      // The entry for a line's row of actions, [label key, action]: a passage of Gemara has no number to tap.
      action: function (unit) {
        return [unit.classList.contains("reader-marked") ? "bookmark.clear" : "bookmark.set", function () {
          if (toggle(unit)) options.marked();
        }];
      },
      // The page about to be drawn opens at its remembered line. `asked` when the visitor chose the page:
      // one that only opened by itself must not outdate where they stopped on another device.
      // `place` is the line to go to, when it is not simply the newest of the page.
      arrive: function (asked, place) {
        arriving = { place: place };
        unread = !asked;
      },
      // The newest place of the books `wanted(id)` accepts (all of them by default), or null.
      latest: function (wanted) {
        return decode(read(options.placesKey)).concat(decode(read(options.marksKey))).filter(function (mark) {
          return !wanted || wanted(mark.id);
        }).sort(function (a, b) { return b.at - a.at; })[0] || null;
      },
    };
  }

  var api = { create: create, encode: encode, decode: decode, pageOf: pageOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Bookmarks = api;
})(typeof window !== "undefined" ? window : globalThis);
