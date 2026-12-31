"use strict";

const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../static/reader-menu.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const { nameSize } = sandbox.window.ReaderMenu;

// A name of `letters` letters in a line that holds `room` letters of 1rem.
function name(letters, room, longestWord = 1) {
  return (size) => ({ lines: Math.ceil((letters * size) / room), cut: longestWord * size > room });
}

test("a short name keeps its size", () => {
  assert.strictEqual(nameSize(name(8, 10)), 1.1);
  assert.strictEqual(nameSize(name(18, 10)), 1.1);
});

test("a longer name shrinks until it fits two lines", () => {
  assert.strictEqual(nameSize(name(21, 10)), 0.95);
});

test("a name that needs three lines is written small", () => {
  assert.strictEqual(nameSize(name(27, 10)), 0.85);
  assert.strictEqual(nameSize(name(37, 10)), 0.8);
});

test("the longest names stop at the smallest size", () => {
  assert.strictEqual(nameSize(name(150, 10)), 0.75);
});

test("a word wider than its room shrinks the name too", () => {
  assert.strictEqual(nameSize(name(12, 10, 12)), 0.8);
});
