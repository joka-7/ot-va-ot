/*
 * An installed app can stay open in the background for days, and goes on running the code it was opened
 * with. When the visitor comes back to it, this looks whether the scripts and styles changed on the server,
 * and if they did the page is loaded again: at once if nothing was touched yet, or else the next time the
 * app is left. Never while something is open or being written (`busy`).
 *
 * What this page runs is known from the service worker's saved copies (static/sw.js), read when the page
 * opened. A page with no copies yet, on a first visit, is left alone.
 */
(function (root) {
  "use strict";

  var CHECK_EVERY_MS = 10 * 60 * 1000;
  // The service worker answers from the saved copy after 4 seconds: a slower check may compare the old with the old.
  var SLOW_MS = 3500;

  // options: files, the addresses of the scripts and styles; saved(address) -> the text of the saved copy, or
  // null; served(address) -> the text the server has now, rejected when it did not answer; busy() -> whether
  // the page must stay; reload(); now().
  function create(options) {
    var running = {}; // address -> the text this page runs
    var checkedAt = options.now();
    var changed = false;
    var touched = false;

    var ready = Promise.all(options.files.map(function (address) {
      return options.saved(address).then(function (text) {
        if (text) running[address] = text;
      });
    }));

    function reloadIfFree() {
      if (changed && !options.busy()) options.reload();
    }

    function check() {
      var started = options.now();
      if (changed || started - checkedAt < CHECK_EVERY_MS) return Promise.resolve();
      checkedAt = started;
      return ready.then(function () {
        return Promise.all(Object.keys(running).map(function (address) {
          return options.served(address).then(function (text) { return text !== running[address]; });
        }));
      }).then(function (differences) {
        changed = options.now() - started < SLOW_MS && differences.indexOf(true) !== -1;
      }).catch(function () { /* no connection: the next return tries again */ });
    }

    return {
      touched: function () { touched = true; },
      left: reloadIfFree,
      returned: function () {
        touched = false;
        return check().then(function () {
          if (!touched) reloadIfFree();
        });
      },
    };
  }

  var api = { create: create };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.FreshCopy = api;
})(typeof window !== "undefined" ? window : globalThis);
