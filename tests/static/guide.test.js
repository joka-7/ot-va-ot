"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { changedEntries, putBack, stack } = require("../../static/guide.js");

test("changedEntries and putBack undo a lesson and keep what came meanwhile", () => {
  const cases = [
    ["a new mark goes", {}, { a: 1 }, { a: 1 }, {}],
    ["a replaced mark returns", { a: 1 }, { b: 2 }, { b: 2 }, { a: 1 }],
    ["a changed value returns", { a: [1] }, { a: [2] }, { a: [2] }, { a: [1] }],
    ["a mark from another device stays", {}, { a: 1 }, { a: 1, far: 3 }, { far: 3 }],
    ["nothing changed", { a: 1 }, { a: 1 }, { a: 1 }, { a: 1 }],
  ];
  for (const [name, before, after, atTheEnd, expected] of cases) {
    assert.deepEqual(putBack(atTheEnd, changedEntries(before, after)), expected, name);
  }
});

test("stack moves a label down only when it would cover an earlier one", () => {
  const box = (x, y) => ({ x, y, width: 50, height: 20 });
  const cases = [
    ["apart", [box(0, 0), box(100, 0)], [0, 0]],
    ["on top of each other", [box(0, 0), box(10, 0), box(20, 0)], [0, 26, 52]],
    ["none", [], []],
  ];
  for (const [name, boxes, expected] of cases) {
    assert.deepEqual(stack(boxes).map((placed) => placed.y), expected, name);
  }
});
