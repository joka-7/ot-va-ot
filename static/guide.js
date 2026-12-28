/*
 * The hands-on guide: one short instruction at a time beside the real control, which the visitor uses
 * for real. A step is over when what it asked for has happened, not when a "next" button is pressed.
 *
 * What a tap changes in the maps of marks (`maps`) while a lesson runs is put back when it ends, entry by
 * entry, so a mark that arrives from another device meanwhile is left alone.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  var TICK_MS = 150;
  var GAP = 6;
  var EDGE = 24; // less than this of a control in sight counts as none
  var SETTLING_MS = 1500;

  // The entries that differ between two maps: {key: value before, undefined when there was none}.
  function changedEntries(before, after) {
    var out = {};
    Object.keys(Object.assign({}, before, after)).forEach(function (key) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) out[key] = before[key];
    });
    return out;
  }

  // The map with the changed entries as they were before.
  function putBack(map, entries) {
    var out = Object.assign({}, map);
    Object.keys(entries).forEach(function (key) {
      if (entries[key] === undefined) delete out[key];
      else out[key] = entries[key];
    });
    return out;
  }

  // Where each label goes under its button: as high as it fits without covering an earlier label.
  // boxes: [{x, y, width, height}], x and y the wanted corner.
  function stack(boxes) {
    var placed = [];
    boxes.forEach(function (box) {
      var y = box.y;
      function clash() {
        return placed.filter(function (other) {
          return box.x < other.x + other.width + GAP && other.x < box.x + box.width + GAP
            && y < other.y + other.height + GAP && other.y < y + box.height + GAP;
        })[0];
      }
      for (var hit = clash(); hit; hit = clash()) y = hit.y + hit.height + GAP;
      placed.push(Object.assign({}, box, { y: y }));
    });
    return placed;
  }

  // options: storage() -> localStorage, maps (storage keys of the maps to put back), text(key, vars) ->
  // label, undone() after they were put back.
  function create(options) {
    var ring = document.createElement("div");
    ring.className = "guide-ring";
    var card = document.createElement("div");
    card.className = "guide-card";
    card.setAttribute("role", "region");
    card.setAttribute("aria-label", options.text("guide.title"));
    var running = null; // {steps, index, done, timer, changes: {storage key: entries}}

    function read(key) {
      try {
        return JSON.parse(options.storage().getItem(key)) || {};
      } catch (err) {
        return {}; // storage blocked, or a value that is not JSON
      }
    }

    function button(label, onClick, className) {
      var node = document.createElement("button");
      node.type = "button";
      node.className = className || "copy";
      node.textContent = label;
      node.addEventListener("click", onClick);
      return node;
    }

    // The words and the buttons [label key, action, whether it is the main one] of the card.
    function show(counter, text, actions) {
      card.textContent = "";
      var words = document.createElement("p");
      words.setAttribute("role", "status");
      if (counter) {
        var count = document.createElement("span");
        count.className = "guide-count";
        count.textContent = counter;
        words.appendChild(count);
      }
      words.appendChild(document.createTextNode(text));
      card.appendChild(words);
      var row = document.createElement("div");
      row.className = "guide-actions";
      actions.forEach(function (action) {
        row.appendChild(button(options.text(action[0]), action[1], action[2] ? "copy guide-main" : "copy"));
      });
      card.appendChild(row);
      host().appendChild(card);
    }

    // A modal dialog covers everything outside it, so what is shown over it stands inside it.
    function host() {
      return document.querySelector("dialog:modal") || document.body;
    }

    function close() {
      ring.remove();
      card.remove();
    }

    function visible(node) {
      return node && node.getClientRects().length ? node : null;
    }

    function isOffScreen(node) {
      var box = node.getBoundingClientRect();
      return box.bottom < EDGE || box.top > root.innerHeight - EDGE;
    }

    function place(target) {
      // Above the keyboard, which covers the bottom of the page without making it shorter.
      var view = root.visualViewport;
      card.style.marginBottom = view ? Math.max(0, root.innerHeight - view.height - view.offsetTop) + "px" : "";
      if (card.parentNode !== host()) host().appendChild(card);
      if (!target) {
        ring.remove();
        return;
      }
      var box = target.getBoundingClientRect();
      ring.style.top = box.top - 4 + "px";
      ring.style.left = box.left - 4 + "px";
      ring.style.width = box.width + 8 + "px";
      ring.style.height = box.height + 8 + "px";
      if (ring.parentNode !== host()) host().appendChild(ring);
      // At the top only where there is room: over a long passage the start of it is what should be seen.
      var room = card.offsetHeight + 24;
      card.classList.toggle("is-top", box.bottom > root.innerHeight - room && box.top > room);
    }

    // Shows the first step that has not happened yet; a step whose control went away (a menu that was
    // closed) gives its place back to the one before it.
    function tick() {
      var step = running.steps[running.index];
      if (step.enter && running.entered !== step) {
        running.entered = step;
        step.enter();
      }
      if (step.read ? running.wasRead === step : step.until(running)) {
        running.index += 1;
        running.shown = null;
        if (running.index === running.steps.length) finish(true);
        else tick();
        return;
      }
      var target = visible(step.target(running));
      if (!target && step.needsPrevious) {
        running.index -= 1;
        running.shown = null;
        return;
      }
      var text = step.text();
      if (running.shown !== text) {
        running.shown = text;
        show(options.text("guide.step", { n: running.index + 1, total: running.steps.length }), text,
          (step.read ? [["guide.gotIt", function () { running.wasRead = step; }, true]] : [])
            .concat([["guide.stop", function () { finish(false); }]]));
        running.target = null;
      }
      // Only as a control comes up (one that was drawn again is a new one), so the visitor can still scroll;
      // a page that has just opened may scroll itself a moment later.
      if (target !== running.target) running.targetSince = Date.now();
      if (target && (target !== running.target || (Date.now() - running.targetSince < SETTLING_MS && isOffScreen(target)))) {
        target.scrollIntoView({ block: "center" });
      }
      running.target = target;
      place(target);
    }

    // A tap's effect on the maps is read around the tap itself, so nothing else is taken for it.
    function onClick() {
      var now = running;
      if (!now) return;
      var before = options.maps.map(read);
      setTimeout(function () {
        if (running !== now) return; // this tap ended the lesson, and what it put back is not a change
        options.maps.forEach(function (key, index) {
          // The earliest value wins: that is the one from before the lesson.
          now.changes[key] = Object.assign(changedEntries(before[index], read(key)), now.changes[key]);
        });
      }, 0);
    }

    function undo(lesson) {
      var touched = Object.keys(lesson.changes).filter(function (key) {
        return Object.keys(lesson.changes[key]).length;
      });
      touched.forEach(function (key) {
        try {
          options.storage().setItem(key, JSON.stringify(putBack(read(key), lesson.changes[key])));
        } catch (err) {
          /* storage was blocked, so the lesson stored nothing either */
        }
      });
      lesson.changes = {};
      if (touched.length) options.undone();
    }

    function finish(completed) {
      var lesson = running;
      if (!lesson) return;
      running = null;
      clearInterval(lesson.timer);
      document.removeEventListener("click", onClick, true);
      close();
      undo(lesson);
      lesson.done(completed);
    }

    // The page may be left in the middle of a lesson, and nothing of it should stay.
    root.addEventListener("pagehide", function () { finish(false); });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") finish(false);
    });

    return {
      // steps: [{text() -> the instruction, target(lesson) -> element, until(lesson) -> whether it happened,
      // optional: left out when it is so from the start, needsPrevious: its control exists only after the
      // step before, read: true for one that only explains, over at the tap of its button, enter: run once,
      // before the step is first shown}]; done(completed) when the lesson ends, however it ends.
      run: function (steps, done) {
        finish(false);
        close();
        running = {
          index: 0, done: done, changes: {},
          // Whether the visitor's taps changed this map.
          changed: function (key) { return Object.keys(this.changes[key] || {}).length > 0; },
        };
        running.steps = steps.filter(function (step) { return !(step.optional && step.until(running)); });
        document.addEventListener("click", onClick, true);
        running.timer = setInterval(tick, TICK_MS);
        tick();
      },
      // A card with no step: [label key, action, whether it is the main one].
      say: function (text, actions) {
        show("", text, actions.map(function (action) {
          return [action[0], function () { close(); action[1](); }, action[2]];
        }));
        card.classList.remove("is-top");
      },
      // The name of every button given ({node, name}), beside it on the page, until the next tap.
      label: function (buttons, done) {
        var layer = button("", function () { layer.remove(); done(); }, "guide-labels");
        layer.setAttribute("aria-label", options.text("guide.close"));
        document.body.appendChild(layer);
        var tags = buttons.filter(function (entry) { return visible(entry.node); }).map(function (entry) {
          var tag = document.createElement("span");
          tag.className = "guide-label";
          tag.textContent = entry.name;
          layer.appendChild(tag);
          var box = entry.node.getBoundingClientRect();
          var middle = box.left + box.width / 2;
          return {
            tag: tag, button: box, middle: middle, width: tag.offsetWidth, height: tag.offsetHeight, y: box.bottom + 14,
            x: Math.max(GAP, Math.min(middle - tag.offsetWidth / 2, root.innerWidth - tag.offsetWidth - GAP)),
          };
        });
        stack(tags).forEach(function (spot) {
          spot.tag.style.left = spot.x + "px";
          spot.tag.style.top = spot.y + "px";
          var frame = document.createElement("i");
          frame.style.cssText = "left:" + spot.button.left + "px;top:" + spot.button.top + "px;width:"
            + spot.button.width + "px;height:" + spot.button.height + "px";
          var line = document.createElement("b");
          line.style.cssText = "left:" + spot.middle + "px;top:" + spot.button.bottom + "px;height:"
            + (spot.y - spot.button.bottom) + "px";
          layer.prepend(frame, line);
        });
        layer.focus();
      },
    };
  }

  var api = { create: create, changedEntries: changedEntries, putBack: putBack, stack: stack };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Guide = api;
})(typeof window !== "undefined" ? window : globalThis);
