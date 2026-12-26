/*
 * "I stopped here": one remembered line per book, and the row of buttons that goes back to it.
 *
 * The marks are a flat map in localStorage, book -> "<place>@<when>", a shape static/drive-sync.js
 * carries between devices as it is (a string of at most 40 characters that is not a date). What a
 * place is, how it is named and how it is opened belong to each app and are passed in.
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
      return match && { id: id, place: match[1], at: parseInt(match[2], 36) };
    }).filter(Boolean).sort(function (a, b) { return b.at - a.at; });
  }

  // options: storage() -> localStorage (a call, since only reading it can throw), key, now, page (the
  // element the text is in), unitSelector, list (the element for the buttons), text(name, vars) -> label,
  // title(mark) -> its name, placeOf(unit) -> {id, place} of a line on the page or null, open(mark),
  // changed() after a change here, failed() when storage refused.
  function create(options) {
    var jump = null; // the mark being opened: the page may be drawn twice before it settles

    function read() {
      try {
        return JSON.parse(options.storage().getItem(options.key)) || {};
      } catch (err) {
        return {}; // storage blocked, or a value that is not JSON
      }
    }

    function store(id, value) {
      var map = read();
      if (value === null) delete map[id];
      else map[id] = value;
      try {
        options.storage().setItem(options.key, JSON.stringify(map));
      } catch (err) {
        options.failed();
        return;
      }
      refresh();
      options.changed();
    }

    function isMarked(spot) {
      return decode(read()).some(function (mark) { return mark.id === spot.id && mark.place === spot.place; });
    }

    function button(className, label, onClick) {
      var node = document.createElement("button");
      node.type = "button";
      node.className = className;
      node.textContent = label;
      node.addEventListener("click", onClick);
      return node;
    }

    function drawList(marks) {
      options.list.textContent = "";
      // The hint is for a page with lines to tap; a scanned page has none.
      if (!marks.length && !options.page.querySelector(options.unitSelector)) return;
      var lead = document.createElement("span");
      lead.className = "bookmarks-lead";
      lead.textContent = options.text(marks.length ? "bookmark.continue" : "bookmark.hint");
      options.list.appendChild(lead);
      marks.forEach(function (mark) {
        var title = options.title(mark);
        var item = document.createElement("span");
        item.className = "bookmark";
        item.appendChild(button("bookmark-open", title, function () {
          jump = mark;
          options.open(mark);
        }));
        var remove = button("bookmark-remove", "×", function () { store(mark.id, null); });
        remove.setAttribute("aria-label", options.text("bookmark.remove", { place: title }));
        item.appendChild(remove);
        options.list.appendChild(item);
      });
    }

    // Draws the buttons and marks the line on the page. Call it after the page is drawn.
    function refresh() {
      var marks = decode(read());
      drawList(marks);
      Array.prototype.forEach.call(options.page.querySelectorAll(options.unitSelector), function (unit) {
        var spot = options.placeOf(unit);
        var marked = !!spot && marks.some(function (mark) { return mark.id === spot.id && mark.place === spot.place; });
        unit.classList.toggle("reader-bookmark", marked);
        var body = unit.querySelector(".reader-verse-body") || unit;
        if (marked) body.dataset.bookmark = options.text("bookmark.set");
        else delete body.dataset.bookmark;
        if (marked && jump && jump.id === spot.id && jump.place === spot.place) {
          // After the page's own scroll to its top.
          requestAnimationFrame(function () { unit.scrollIntoView({ block: "center" }); });
        }
      });
    }

    // Once the visitor moves the page, a later redraw must not pull it back.
    ["wheel", "touchstart", "mousedown", "keydown"].forEach(function (name) {
      document.addEventListener(name, function () { jump = null; }, { capture: true, passive: true });
    });

    return {
      refresh: refresh,
      // The entry for a line's row of actions: [label key, action], or null where nothing can be marked.
      action: function (unit) {
        var spot = options.placeOf(unit);
        if (!spot) return null;
        if (isMarked(spot)) return ["bookmark.clear", function () { store(spot.id, null); }];
        return ["bookmark.set", function () { store(spot.id, encode(spot.place, options.now())); }];
      },
    };
  }

  var api = { create: create, encode: encode, decode: decode };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Bookmarks = api;
})(typeof window !== "undefined" ? window : globalThis);
