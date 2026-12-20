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
     * @param {{onProgress: function(number, number), signal: AbortSignal}=} options
     * @return {Promise<{bytes: number, at: number}>}
     */
    function save(unit, paths, options) {
      options = options || {};
      var next = 0;
      var done = 0;
      var bytes = 0;
      var started = Date.now();
      return open().then(function (cache) {
        function worker() {
          if (next >= paths.length) return Promise.resolve();
          if (options.signal && options.signal.aborted) return Promise.reject(new Error("aborted"));
          var path = paths[next++];
          // Paced: the n-th request waits until n / PER_SECOND seconds have passed.
          var due = started + (next / PER_SECOND) * 1000;
          return wait(Math.max(0, due - Date.now())).then(function () {
            return saveOne(cache, path, 0);
          }).then(function (size) {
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
   * opens, when the box is ticked and when the connection changes, and only while both allow it:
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
    function runIfAllowed() { if (allowed()) options.run(); }
    if (options.toggle) {
      options.toggle.addEventListener("change", function () {
        write(options.key, options.toggle.checked);
        sync();
        runIfAllowed();
      });
    }
    if (options.wifi) {
      options.wifi.addEventListener("change", function () {
        write(wifiKey, options.wifi.checked);
        runIfAllowed();
      });
    }
    var connection = typeof navigator !== "undefined" && navigator.connection;
    if (connection && connection.addEventListener) connection.addEventListener("change", runIfAllowed);
    sync();
    if (allowed()) setTimeout(options.run, 3000);
    return { sync: sync, allowed: allowed };
  }

  var api = {
    create: create,
    keyOf: keyOf,
    formatMb: formatMb,
    connectionType: connectionType,
    onWifi: onWifi,
    keepAheadSetting: keepAheadSetting,
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.OfflineStore = api;
})(typeof self !== "undefined" ? self : this);
