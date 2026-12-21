/*
 * Saving the API's answers on the device, for use with no network.
 *
 * Shared byte for byte by shas-radar, helech-va-ruach and ot-va-ot (shared-files.sha256). Nothing
 * here runs on its own: each app's page decides what a "unit" is (a tractate, a book), lists the API
 * paths it needs, and calls save() only when the visitor taps to save it. The answers go into one
 * Cache Storage cache of the app's own, which the service worker never clears, under the request's
 * path with its query in a fixed order, so the same request finds them however the page built it.
 * answer() gives the saved answer to a path, for the page to use when the API can't be reached.
 *
 *   var store = OfflineStore.create("shas-radar-offline-v1", fetchFromApi);
 *   store.save("bavli|ברכות", paths, { onProgress: fn }).then(...);
 *   store.answer("/api/daf?...")  // a Response, or null
 */
(function (root) {
  "use strict";

  var INDEX = "/offline/index.json"; // which units are saved, with their keys and size
  var PER_SECOND = 6; // well inside the API's rate limit (600 a minute, bursts of 200)
  var WORKERS = 3;
  var RETRY_MS = [3000, 8000, 20000]; // after a 429 or a gateway error

  function sortedQuery(url) {
    var entries = [];
    url.searchParams.forEach(function (value, name) { entries.push([name, value]); });
    entries.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0; });
    var query = new URLSearchParams();
    entries.forEach(function (entry) { query.append(entry[0], entry[1]); });
    return query.toString();
  }

  // Where the answer to an API path is kept: "/offline" + its path, query in a fixed order.
  function keyOf(path) {
    var url = new URL(path, "https://offline.invalid");
    return "/offline" + url.pathname + "?" + sortedQuery(url);
  }

  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

  function jsonResponse(text) {
    return new Response(text, { headers: { "Content-Type": "application/json" } });
  }

  /**
   * @param {string} cacheName The app's own cache for saved answers.
   * @param {function(string): Promise<Response>} fetchFromApi Asks the API for a path, with no
   *     offline fallback of its own.
   */
  function create(cacheName, fetchFromApi) {
    var supported = typeof caches !== "undefined";

    function open() {
      return supported ? caches.open(cacheName) : Promise.reject(new Error("no Cache Storage"));
    }

    function readIndex() {
      return open().then(function (cache) { return cache.match(INDEX); })
        .then(function (hit) { return hit ? hit.json() : { units: {} }; })
        .then(function (index) { index.units = index.units || {}; return index; })
        .catch(function () { return { units: {} }; });
    }

    function writeIndex(index) {
      return open().then(function (cache) { return cache.put(INDEX, jsonResponse(JSON.stringify(index))); });
    }

    // The saved answer to a path, as a Response, or null.
    function answer(path) {
      if (!supported) return Promise.resolve(null);
      return open().then(function (cache) { return cache.match(keyOf(path)); })
        .then(function (hit) { return hit || null; }, function () { return null; });
    }

    // One path, from the API into the cache; resolves to its size, or 0 for a page the API says is
    // not there (a 404), which is skipped rather than failing the whole unit.
    function saveOne(cache, path, attempt) {
      return fetchFromApi(path).then(function (response) {
        if (response.status === 404) return 0;
        if ((response.status === 429 || response.status >= 500) && attempt < RETRY_MS.length) {
          return wait(RETRY_MS[attempt]).then(function () { return saveOne(cache, path, attempt + 1); });
        }
        if (!response.ok) throw new Error(path + " " + response.status);
        return response.text().then(function (text) {
          return cache.put(keyOf(path), jsonResponse(text)).then(function () { return text.length * 2; });
        });
      });
    }

    /**
     * Save every path of a unit, a few at a time and paced, then record it in the index.
     *
     * @param {string} unit The unit's id, such as "bavli|ברכות".
     * @param {string[]} paths The API paths it needs.
     * With `options.reuse`, an answer already in the cache is kept and not asked for again.
     *
     * @param {{onProgress: function(number, number), signal: AbortSignal, reuse: boolean}=} options
     * @return {Promise<{bytes: number, at: number}>}
     */
    function save(unit, paths, options) {
      options = options || {};
      var next = 0;
      var asked = 0;
      var done = 0;
      var bytes = 0;
      var started = Date.now();
      return open().then(function (cache) {
        function fetchPaced(path) {
          // Paced: the n-th request asked waits until n / PER_SECOND seconds have passed.
          asked += 1;
          var due = started + (asked / PER_SECOND) * 1000;
          return wait(Math.max(0, due - Date.now())).then(function () { return saveOne(cache, path, 0); });
        }
        function worker() {
          if (next >= paths.length) return Promise.resolve();
          if (options.signal && options.signal.aborted) return Promise.reject(new Error("aborted"));
          var path = paths[next++];
          var kept = options.reuse
            ? cache.match(keyOf(path)).then(function (hit) {
              return hit ? hit.text().then(function (text) { return text.length * 2; }) : fetchPaced(path);
            })
            : fetchPaced(path);
          return kept.then(function (size) {
            bytes += size;
            done += 1;
            if (options.onProgress) options.onProgress(done, paths.length);
            return worker();
          });
        }
        var workers = [];
        for (var i = 0; i < WORKERS; i++) workers.push(worker());
        return Promise.all(workers);
      }).then(function () {
        return readIndex().then(function (index) {
          var entry = { keys: paths.map(keyOf), bytes: bytes, at: Date.now() };
          index.units[unit] = entry;
          return writeIndex(index).then(function () { return entry; });
        });
      }).then(function (entry) {
        // Ask once that the browser keep what was saved when space runs short; it may refuse.
        if (typeof navigator !== "undefined" && navigator.storage && navigator.storage.persist) {
          return navigator.storage.persist().catch(function () {}).then(function () { return entry; });
        }
        return entry;
      });
    }

    // Delete a unit's answers, except those another saved unit also holds.
    function remove(unit) {
      return Promise.all([readIndex(), open()]).then(function (loaded) {
        var index = loaded[0];
        var cache = loaded[1];
        var entry = index.units[unit];
        if (!entry) return null;
        delete index.units[unit];
        var kept = {};
        Object.keys(index.units).forEach(function (other) {
          index.units[other].keys.forEach(function (key) { kept[key] = true; });
        });
        return Promise.all(entry.keys.filter(function (key) { return !kept[key]; }).map(function (key) {
          return cache.delete(key);
        })).then(function () { return writeIndex(index); });
      });
    }

    function removeAll() {
      return supported ? caches.delete(cacheName) : Promise.resolve(false);
    }

    // What the whole site keeps on this device, in bytes, where the browser says.
    function used() {
      if (typeof navigator === "undefined" || !navigator.storage || !navigator.storage.estimate) {
        return Promise.resolve(null);
      }
      return navigator.storage.estimate().then(function (estimate) { return estimate.usage || 0; }, function () { return null; });
    }

    return {
      supported: supported,
      open: open,
      keyOf: keyOf,
      answer: answer,
      units: function () { return readIndex().then(function (index) { return index.units; }); },
      save: save,
      remove: remove,
      removeAll: removeAll,
      used: used,
    };
  }

  function formatMb(bytes) {
    return (bytes / 1048576).toFixed(bytes < 1048576 ? 2 : 1) + " MB";
  }

  // The connection's kind, where the browser tells it ("wifi", "cellular", "ethernet"...). Only
  // Chrome on Android does; Safari (every iPhone) and Firefox say nothing, and then this is "".
  function connectionType() {
    var connection = typeof navigator !== "undefined" && navigator.connection;
    return (connection && connection.type) || "";
  }

  function onWifi() {
    var type = connectionType();
    return type === "wifi" || type === "ethernet";
  }

  /**
   * The settings' "keep the coming days ready" checkbox and its "only on Wi-Fi" one. Both are
   * kept in localStorage under `options.key` and `options.key + "-wifi"`: the first is off until
   * the visitor ticks it, the second on. `options.run()` downloads; it is called when the page
   * opens, never on the tick itself, and only while both allow it:
   * with "only on Wi-Fi" on and a browser that does not tell, nothing downloads by itself.
   * `options.note` shows `options.text(key)` for "offline.wifiKnown" or "offline.wifiUnknown".
   *
   * @return {{sync: function(): void, allowed: function(): boolean}}
   */
  function keepAheadSetting(options) {
    var wifiKey = options.key + "-wifi";
    function read(key, fallback) {
      try {
        var value = localStorage.getItem(key);
        return value === null ? fallback : value === "on";
      } catch (err) { return fallback; }
    }
    function write(key, on) {
      try { localStorage.setItem(key, on ? "on" : "off"); } catch (err) { /* not kept */ }
    }
    function allowed() {
      return read(options.key, false) && (!read(wifiKey, true) || onWifi());
    }
    function sync() {
      if (options.toggle) options.toggle.checked = read(options.key, false);
      if (options.wifi) {
        options.wifi.checked = read(wifiKey, true);
        options.wifi.disabled = !read(options.key, false);
      }
      if (options.note) options.note.textContent = options.text(connectionType() ? "offline.wifiKnown" : "offline.wifiUnknown");
    }
    if (options.toggle) {
      options.toggle.addEventListener("change", function () {
        write(options.key, options.toggle.checked);
        sync();
      });
    }
    if (options.wifi) {
      options.wifi.addEventListener("change", function () {
        write(wifiKey, options.wifi.checked);
      });
    }
    sync();
    if (allowed()) setTimeout(options.run, 3000);
    return { sync: sync, allowed: allowed };
  }

  /**
   * Save several things one after another. Each item is `{id, label, save: function(onProgress)}`,
   * where `save` returns a promise; a failure is counted and the next one goes on, so a dropped
   * connection loses one item, not the rest. `onStep(i, count, item, done, total)` reports progress.
   *
   * @return {Promise<{saved: number, failed: number}>}
   */
  function saveEach(items, onStep) {
    var saved = 0;
    var failed = 0;
    return items.reduce(function (previous, item, i) {
      return previous.then(function () {
        if (onStep) onStep(i, items.length, item, 0, 0);
        return item.save(function (done, total) {
          if (onStep) onStep(i, items.length, item, done, total);
        }).then(function () { saved += 1; }, function () { failed += 1; });
      });
    }, Promise.resolve()).then(function () { return { saved: saved, failed: failed }; });
  }

  /**
   * The choice of several things to save together: a checkbox per row, and a summary line and a
   * button that show how many are chosen and how much they take. The rows can be drawn again (a
   * list redrawn, a size changed) without losing what was chosen. `options.text(key, vars)` gives
   * "offline.selected" ({count}, {size}) and "offline.saveSelected" ({size}); `options.format(bytes)`
   * writes a size.
   */
  function selection(options) {
    var chosen = {}; // id -> {id, label, bytes}
    function ids() { return Object.keys(chosen); }
    function bytes() {
      return ids().reduce(function (sum, id) { return sum + (chosen[id].bytes || 0); }, 0);
    }
    function render() {
      var count = ids().length;
      var size = options.format(bytes());
      if (options.summary) {
        options.summary.hidden = !count;
        options.summary.textContent = count ? options.text("offline.selected", { count: count, size: size }) : "";
      }
      if (options.button) {
        options.button.hidden = !count;
        options.button.textContent = options.text("offline.saveSelected", { size: size });
      }
      if (options.onChange) options.onChange(count);
    }
    function set(id, on, label, size) {
      if (on) chosen[id] = { id: id, label: label, bytes: size };
      else delete chosen[id];
    }
    return {
      // A checkbox for one row; checked if the row was chosen before it was drawn again.
      checkbox: function (id, label, size) {
        var box = document.createElement("input");
        box.type = "checkbox";
        box.className = "offline-pick";
        box.setAttribute("aria-label", label);
        if (chosen[id]) {
          chosen[id] = { id: id, label: label, bytes: size };
          box.checked = true;
        }
        box.addEventListener("change", function () {
          set(id, box.checked, label, size);
          render();
        });
        return box;
      },
      set: function (id, on, label, size) { set(id, on, label, size); },
      has: function (id) { return Boolean(chosen[id]); },
      items: function () { return ids().map(function (id) { return chosen[id]; }); },
      clear: function () { chosen = {}; render(); },
      render: render,
    };
  }

  /**
   * The settings' list of things to save: one row per thing (or a row with several parts, such
   * as a tractate's text and each commentary on it). An unsaved part is a checkbox with its size;
   * a saved one says so, with its size and a delete button. Under the rows, `options.summary` and
   * `options.button` show how many parts are ticked and what they take; the button calls
   * `options.onSave(items)` with `[{id, label, bytes}]`, and a delete calls `options.onDelete(id)`.
   * `options.text(key, vars)` gives "offline.selected", "offline.saveSelected", "offline.isSaved"
   * "offline.remove" and "offline.selectAll"; `options.format(bytes)` writes a size to come and `options.formatSaved`
   * (if given) a saved one. Nothing downloads but the button.
   *
   * Rows: `{name, parts: [{id, label, bytes, saved}]}`, where `saved` is the saved size, or null.
   */
  function chooser(options) {
    var picks = selection(options);
    var busy = false;
    function el(tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }
    function partNode(part, alone) {
      var node = el("span", "offline-part-choice" + (alone ? " offline-part-alone" : ""));
      if (part.saved !== null && part.saved !== undefined) {
        picks.set(part.id, false);
        node.appendChild(el("span", "offline-choice-name", part.label));
        node.appendChild(el("span", "offline-book-state", options.text("offline.isSaved") + (part.saved ? ", " + (options.formatSaved || options.format)(part.saved) : "")));
        var remove = el("button", "copy offline-remove", options.text("offline.remove"));
        remove.type = "button";
        remove.disabled = busy;
        remove.setAttribute("aria-label", options.text("offline.remove") + " " + part.label);
        remove.addEventListener("click", function () {
          remove.disabled = true;
          Promise.resolve(options.onDelete(part.id)).then(null, function () { remove.disabled = false; });
        });
        node.appendChild(remove);
      } else {
        var label = el("label", "offline-choice-name");
        var box = picks.checkbox(part.id, part.label, part.bytes);
        box.disabled = busy;
        label.appendChild(box);
        label.appendChild(document.createTextNode(" " + part.label));
        node.appendChild(label);
        node.appendChild(el("span", "offline-book-state", part.bytes ? options.format(part.bytes) : ""));
      }
      return node;
    }
    function render(container, rows) {
      container.textContent = "";
      rows.forEach(function (row) {
        var item = el("li", "offline-book");
        var alone = row.parts.length === 1 && (!row.name || row.name === row.parts[0].label);
        if (!alone) item.appendChild(el("span", "offline-book-name", row.name));
        var parts = el("span", "offline-book-parts");
        row.parts.forEach(function (part) { parts.appendChild(partNode(part, alone)); });
        item.appendChild(parts);
        container.appendChild(item);
      });
      addSelectAll(container);
      picks.render();
    }
    // A "select all" row at the top of a list with two or more parts to choose. It only ticks the
    // boxes (each box's own change handler keeps the totals); nothing downloads but the button.
    function addSelectAll(container) {
      var boxes = Array.prototype.slice.call(container.querySelectorAll("input.offline-pick"));
      if (boxes.length < 2) return;
      var all = document.createElement("input");
      all.type = "checkbox";
      all.className = "offline-pick offline-pick-all";
      all.disabled = busy;
      var label = el("label", "offline-choice-name");
      label.appendChild(all);
      label.appendChild(document.createTextNode(" " + options.text("offline.selectAll")));
      var item = el("li", "offline-book offline-select-all");
      item.appendChild(label);
      container.insertBefore(item, container.firstChild);
      function sync() { all.checked = boxes.every(function (box) { return box.checked; }); }
      all.addEventListener("change", function () {
        var on = all.checked; // each box's change handler runs sync(), which may flip this box meanwhile
        boxes.forEach(function (box) {
          if (box.checked === on || box.disabled) return;
          box.checked = on;
          box.dispatchEvent(new Event("change"));
        });
        sync();
      });
      boxes.forEach(function (box) { box.addEventListener("change", sync); });
      sync();
    }
    if (options.button) {
      options.button.addEventListener("click", function () {
        var items = picks.items();
        if (busy || !items.length) return;
        Promise.resolve(options.onSave(items)).then(function () { picks.clear(); }, function () { picks.render(); });
      });
    }
    return {
      render: render,
      set: function (id, on, label, bytes) { picks.set(id, on, label, bytes); picks.render(); },
      has: picks.has,
      items: picks.items,
      clear: picks.clear,
      busy: function (on) { busy = on; if (options.button) options.button.disabled = on; },
    };
  }

  var api = {
    create: create,
    chooser: chooser,
    saveEach: saveEach,
    selection: selection,
    keyOf: keyOf,
    formatMb: formatMb,
    connectionType: connectionType,
    onWifi: onWifi,
    keepAheadSetting: keepAheadSetting,
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.OfflineStore = api;
})(typeof self !== "undefined" ? self : this);
