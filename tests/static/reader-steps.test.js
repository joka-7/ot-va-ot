"use strict";

const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../static/reader-steps.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const { placeSize } = sandbox.window.ReaderSteps;

// A name of `letters` letters in a line that holds `room` letters of 1rem.
function name(letters, room, longestWord = 1) {
  return (size) => ({ lines: Math.ceil((letters * size) / room), cut: longestWord * size > room });
}

test("a short name keeps the largest letters", () => {
  assert.strictEqual(placeSize(name(8, 10)), 0.95);
});

test("a name a little too long for one line shrinks to stay in it", () => {
  assert.strictEqual(placeSize(name(11.5, 10)), 0.85);
});

test("a longer name takes two lines of small letters", () => {
  assert.strictEqual(placeSize(name(20, 10)), 0.8);
  assert.strictEqual(placeSize(name(28, 10)), 0.7);
});

test("a word wider than its room shrinks the name", () => {
  assert.strictEqual(placeSize(name(14, 10, 13)), 0.75);
});

test("a name too long for two lines of the smallest letters does not fit", () => {
  assert.strictEqual(placeSize(name(40, 10)), 0);
});
