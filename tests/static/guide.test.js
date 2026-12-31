"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { scrollFor, stack, thirdLineEnd } = require("../../static/guide.js");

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

test("scrollFor brings the box into the room above the card, as little as possible", () => {
  const cases = [
    ["in view", { top: 100, bottom: 150 }, 0],
    ["just fits", { top: 500, bottom: 580 }, 0],
    ["behind the card", { top: 580, bottom: 700 }, 120],
    ["a part of a pixel short", { top: 500, bottom: 580.3 }, 1],
    ["above the screen", { top: -200, bottom: -150 }, -220],
    ["taller than the room", { top: 300, bottom: 2000 }, 280],
  ];
  for (const [name, box, expected] of cases) assert.equal(scrollFor(box, 600), expected, name);
});

test("thirdLineEnd finds the end of the third line of a long text", () => {
  const line = (n, height = 20, width = 100) => ({ top: n * 40, bottom: n * 40 + height, width, height });
  const lines = (count) => Array.from({ length: count }, (_, n) => line(n));
  const cases = [
    ["none", [], undefined],
    ["four lines are marked whole", lines(4), undefined],
    ["five lines", lines(5), 100],
    ["two pieces on a line, one taller", [line(0), line(1), line(2), line(2, 26), line(3), line(4)], 106],
    ["empty pieces do not count", [line(0), line(1), line(2), line(3), line(4, 20, 0)], undefined],
  ];
  for (const [name, rects, expected] of cases) assert.equal(thirdLineEnd(rects), expected, name);
});
