/*
 * Usage counts and error reports.
 *
 * Two things, both without cookies or anything kept in the browser:
 *
 *  1. Vercel Web Analytics. index.html loads /_vercel/insights/script.js, which counts page views
 *     on the copy of the app served by Vercel (it does not exist on the copy the API serves, where
 *     the request simply fails). `window.va` is its queue, set up here so calls made before the
 *     script arrives are kept.
 *  2. Uncaught errors. Each one is sent to POST /api/client-error (app/client_errors.py), which
 *     writes it to the server log. At most MAX_REPORTS a page load, each distinct message once,
 *     and only the page's path: never its query or hash, which carry what the visitor searched.
 *
 * Loaded first, before the other scripts, so it sees their errors too. The pure part runs under
 * Node (`node --test tests/static/*.test.js`).
 */
(function (root) {
  "use strict";

  var MAX_REPORTS = 5;
  var MAX_MESSAGE = 300;

  function pathOnly(address) {
    return String(address || "").split(/[?#]/)[0];
  }

  function toNumber(value) {
    return typeof value === "number" && isFinite(value) && value >= 0 ? Math.floor(value) : 0;
  }

  // The report for an ErrorEvent ("error") or a PromiseRejectionEvent ("rejection").
  function buildReport(kind, event, pagePath) {
    var reason = kind === "rejection" ? event.reason : event.error;
    var message = (reason && reason.message) || event.message || String(reason || "");
    return {
      kind: kind,
      message: String(message).slice(0, MAX_MESSAGE),
      source: pathOnly(event.filename),
      line: toNumber(event.lineno),
      column: toNumber(event.colno),
      page: pathOnly(pagePath),
    };
  }

  // A sender that lets through MAX_REPORTS reports, each distinct message once.
  function makeReporter(send) {
    var seen = {};
    var sent = 0;
    return function report(body) {
      var key = body.kind + ":" + body.message;
      if (sent >= MAX_REPORTS || seen[key]) return false;
      seen[key] = true;
      sent += 1;
      send(body);
      return true;
    };
  }

  var api = { buildReport: buildReport, makeReporter: makeReporter, pathOnly: pathOnly, MAX_REPORTS: MAX_REPORTS };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    return;
  }

  root.va = root.va || function () { (root.vaq = root.vaq || []).push(arguments); };

  var report = makeReporter(function (body) {
    try {
      fetch((root.API_BASE || "") + "/api/client-error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        keepalive: true,
      }).catch(function () {});
    } catch (e) {
      /* no fetch, or it threw: an error report must never cause another error */
    }
  });

  root.addEventListener("error", function (event) {
    report(buildReport("error", event, root.location.pathname));
  });
  root.addEventListener("unhandledrejection", function (event) {
    report(buildReport("rejection", event, root.location.pathname));
  });
})(typeof window !== "undefined" ? window : globalThis);
