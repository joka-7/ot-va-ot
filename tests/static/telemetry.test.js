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
