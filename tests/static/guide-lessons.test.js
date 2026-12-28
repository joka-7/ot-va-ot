"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const source = (name) => readFileSync(join(__dirname, "../../static", name), "utf8");

// The lessons are shared by three apps whose words are not, so a key may exist in one and not in another.
test("every label the lessons ask for exists in the three languages", () => {
  const lessons = source("guide-lessons.js");
  const words = source("i18n.js");
  const asked = [...lessons.matchAll(/"((?:guide|reader|bookmark|offline)\.[\w.]+)"/g)].map((match) => match[1]);
  const listed = [...lessons.matchAll(/\{ id: "(\w+)"/g)].map((match) => `guide.${match[1]}`);

  const missing = [...new Set([...asked, ...listed])].filter((key) => words.split(`"${key}":`).length !== 4);

  assert.ok(listed.length > 5);
  assert.deepEqual(missing, []);
});
