/*
 * Answering the page from what is saved on the device before waiting on the server.
 *
 * Shared byte for byte by shas-radar, helech-va-ruach and ot-va-ot (shared-files.sha256). A phone can
 * say it is connected while nothing gets through, and the page used to retry the server for half a
 * minute before it opened a copy it already had. Here:
 *
 *  - An answer the visitor saved (static/offline-store.js) is given at once. The server is asked for the
 *    same path behind it, once a visit, and a newer answer replaces the saved copy for the next time:
 *    what is on screen is never changed under the reader. Nothing that was not saved is stored.
 *  - What the device can only work out by itself (a search in a saved book) is given when the server
 *    fails, or has not answered within a short wait. While the server answers, its answer is the one used.
 *  - Anything else waits for the server as before.
 *
 *   var answer = SavedFirst.create({ store: store, network: networkFetch, device: searchSaved, apiBase: base });
 *   answer("/api/daf?...", { signal: signal })  // a promise of a Response
 */
(function (root) {
  "use strict";

  var SERVER_WAIT_MS = 4000; // as long as the service worker waits for a page (static/sw.js)
  var SERVER_SLOW_MS = 30000; // once a wait ran out, for this long the device is asked at once

  function abortError() {
    return new DOMException("The request was superseded", "AbortError");
  }

  /**
   * @param {{store: ?Object, network: Function, device: Function, apiBase: string, gatewayStatuses: number[]}} options
   *     `store` keeps the saved answers (OfflineStore.create), or null. `network(path, options, onTrouble)`
   *     asks the server, retrying while it wakes, and calls onTrouble when a try fails. `device(path, options)`
   *     resolves to the device's own answer, or to null where it has none.
   * @return {function(string, Object=): Promise<Response>}
   */
  function create(options) {
    var store = options.store;
    var refreshed = {}; // the saved paths already asked for again in this visit
    var slowUntil = 0;

    // Bring the saved copy of a path up to date. A failure is left for the next time the path is asked for.
    function refresh(path) {
      if (refreshed[path] || navigator.onLine === false) return;
      refreshed[path] = true;
      fetch(options.apiBase + path).then(function (response) {
        if (!response.ok) throw new Error(path + " " + response.status);
        return response.text();
      }).then(function (text) {
        JSON.parse(text); // a sign-in page of the Wi-Fi's own is not an answer
        return store.answer(path).then(function (kept) {
          return kept && kept.text(); // removed by the visitor in the meantime: stays removed
        }).then(function (before) {
          if (before === null || before === text) return null;
          return store.open().then(function (cache) {
            return cache.put(store.keyOf(path), new Response(text, { headers: { "Content-Type": "application/json" } }));
          });
        });
      }).catch(function () { delete refreshed[path]; });
    }

    function fromServerOrDevice(path, request) {
      return new Promise(function (resolve, reject) {
        var asked = null;
        function askDevice() {
          if (!asked) {
            asked = Promise.resolve(options.device(path, request)).catch(function () { return null; });
            asked.then(function (local) { if (local) resolve(local); });
          }
          return asked;
        }
        function onTrouble() {
          slowUntil = Date.now() + SERVER_SLOW_MS;
          askDevice();
        }
        var timer = setTimeout(onTrouble, Date.now() < slowUntil ? 0 : SERVER_WAIT_MS);
        if (request.signal) {
          request.signal.addEventListener("abort", function () {
            clearTimeout(timer);
            reject(abortError());
          });
        }
        options.network(path, request, onTrouble).then(function (response) {
          clearTimeout(timer);
          if (options.gatewayStatuses.indexOf(response.status) === -1) {
            slowUntil = 0;
            resolve(response);
            return;
          }
          askDevice().then(function (local) { resolve(local || response); });
        }, function (error) {
          clearTimeout(timer);
          askDevice().then(function (local) { if (!local) reject(error); });
        });
      });
    }

    return function answer(path, request) {
      request = request || {};
      if ((request.method || "GET").toUpperCase() !== "GET") return options.network(path, request);
      return (store ? store.answer(path) : Promise.resolve(null)).then(function (saved) {
        if (request.signal && request.signal.aborted) throw abortError();
        if (!saved) return fromServerOrDevice(path, request);
        refresh(path);
        return saved;
      });
    };
  }

  var api = { create: create, SERVER_WAIT_MS: SERVER_WAIT_MS, SERVER_SLOW_MS: SERVER_SLOW_MS };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SavedFirst = api;
})(typeof self !== "undefined" ? self : this);
