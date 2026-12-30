"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const source = (name) => readFileSync(join(__dirname, "../../static", name), "utf8");

// The lessons are shared by three apps whose words are not, so a key may exist in one and not in another.
test("every label the guide asks for exists in the three languages, and none is left over", () => {
  const lessons = source("guide-lessons.js");
  const words = source("i18n.js");
  const keysIn = (code) => [...code.matchAll(/"((?:guide|reader|bookmark|offline|chat)\.[\w.]+)"/g)].map((match) => match[1]);
  const elsewhere = ["guide.js", "app.js", "index.html"].flatMap((name) => keysIn(source(name)));
  const listed = [...lessons.matchAll(/\{ id: "(\w+)"/g)].map((match) => `guide.${match[1]}`);
  const used = new Set([...keysIn(lessons), ...listed, ...elsewhere.filter((key) => key.startsWith("guide."))]);

  const missing = [...used].filter((key) => words.split(`"${key}":`).length !== 4);
  const leftOver = [...words.matchAll(/"(guide\.[\w.]+)":/g)].map((match) => match[1]).filter((key) => !used.has(key));

  assert.ok(listed.length > 5);
  assert.deepEqual(missing, []);
  assert.deepEqual([...new Set(leftOver)], []);
});

// An explanation may open what it speaks of, and closes it again: the page's own parts are opened by the app
// (static/app.js) or by these presses alone, none of which saves anything.
test("the guide presses only what opens and closes a view, and stores only that it was offered and read", () => {
  const code = source("guide.js") + source("guide-lessons.js");

  const stored = [...code.matchAll(/setItem\(([\w.]+)/g)].map((match) => match[1]);

  assert.deepEqual([...new Set(stored)].sort(), ["options.keys.seen", "options.keys.tried"]);
  const pressed = [...code.matchAll(/(\w+|byId\("[\w-]+"\))\.click\(/g)].map((match) => match[1]);
  assert.deepEqual([...new Set(pressed)].sort(), ['byId("settings-btn")', "passage", "toggle"]);
  assert.doesNotMatch(code, /dispatchEvent|removeItem/);
});

// The page shows only "⋯" of its buttons, so a lesson that shows the menu open explains "⋯" first.
test("every lesson on a button of the reader starts from the button that opens the menu", () => {
  const lessons = source("guide-lessons.js").split(/\n    function /).filter((code) => /toolStep\(byId/.test(code));

  assert.equal(lessons.length, 4);
  lessons.forEach((code) => assert.match(code.slice(0, code.indexOf("toolStep(byId")), /menuSteps\(\)/));
});
