const test = require("node:test");
const assert = require("node:assert/strict");
const telemetry = require("../../static/telemetry.js");

test("buildReport keeps the page's path and drops its query and hash", () => {
  const event = { error: new Error("boom"), filename: "https://x.test/app.js?v=2", lineno: 12, colno: 7 };
  assert.deepEqual(telemetry.buildReport("error", event, "/daf/x/2/a?q=secret#q=word"), {
    kind: "error",
    message: "boom",
    source: "https://x.test/app.js",
    line: 12,
    column: 7,
    page: "/daf/x/2/a",
  });
});

test("buildReport reads a rejection's reason, whatever it is", () => {
  const cases = [
    [{ reason: new TypeError("Failed to fetch") }, "Failed to fetch"],
    [{ reason: "plain string" }, "plain string"],
    [{ reason: undefined }, ""],
  ];
  for (const [event, message] of cases) {
    const report = telemetry.buildReport("rejection", event, "/");
    assert.equal(report.message, message);
    assert.equal(report.line, 0);
    assert.equal(report.source, "");
  }
});

test("buildReport cuts a long message and ignores a position that is not a number", () => {
  const report = telemetry.buildReport("error", { message: "x".repeat(1000), lineno: "12", colno: -1 }, "/");
  assert.equal(report.message.length, 300);
  assert.equal(report.line, 0);
  assert.equal(report.column, 0);
});

test("makeReporter sends each message once and stops after MAX_REPORTS", () => {
  const sent = [];
  const report = telemetry.makeReporter((body) => sent.push(body));
  assert.equal(report({ kind: "error", message: "a" }), true);
  assert.equal(report({ kind: "error", message: "a" }), false);
  assert.equal(report({ kind: "rejection", message: "a" }), true);
  for (let i = 0; i < 10; i += 1) report({ kind: "error", message: `m${i}` });
  assert.equal(sent.length, telemetry.MAX_REPORTS);
});

test("shouldReload loads a page again only when it broke as it opened", () => {
  const broken = { source: "https://x.test/app.js", origin: "https://x.test", elapsed: 800, touched: false, navigation: "navigate", online: true };
  const cases = [
    ["a script of the app failed", {}, true],
    ["returned to with the back button", { navigation: "back_forward" }, true],
    ["already loaded again", { navigation: "reload" }, false],
    ["the browser does not say how it was opened", { navigation: "" }, false],
    ["the visitor is using it", { touched: true }, false],
    ["open for a while", { elapsed: 20000 }, false],
    ["no network", { online: false }, false],
    ["another site's script", { source: "https://x.test.evil/app.js" }, false],
    ["the visit counter", { source: "https://x.test/_vercel/insights/script.js" }, false],
    ["an unknown source", { source: "" }, false],
  ];
  for (const [name, change, expected] of cases) {
    assert.equal(telemetry.shouldReload({ ...broken, ...change }), expected, name);
  }
});
