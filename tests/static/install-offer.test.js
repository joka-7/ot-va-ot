"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { nextState } = require("../../static/install-offer.js");

test("nextState offers once, on the third day of use", () => {
  const cases = [
    ["first day", null, "Mon", { keep: "1|Mon", show: false }],
    ["same day again", "1|Mon", "Mon", { keep: "1|Mon", show: false }],
    ["second day", "1|Mon", "Tue", { keep: "2|Tue", show: false }],
    ["third day", "2|Tue", "Fri", { keep: "done", show: true }],
    ["after it was shown", "done", "Sat", { keep: "done", show: false }],
    ["a value that is not ours", "junk", "Mon", { keep: "1|Mon", show: false }],
  ];
  for (const [name, stored, today, expected] of cases) {
    assert.deepEqual(nextState(stored, today), expected, name);
  }
});
