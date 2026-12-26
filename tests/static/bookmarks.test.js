const test = require("node:test");
const assert = require("node:assert/strict");
const { encode, decode } = require("../../static/bookmarks.js");

const AT = Date.UTC(2026, 11, 26, 17, 6);
const PLACES = ["3.12", "2a.5", "c1.3", "290:290.12.3", "119.176:51.30.52.15:202612203"];

test("encode writes a value the Drive sync carries: at most 40 characters and not a date", () => {
  for (const place of PLACES) {
    const value = encode(place, AT);
    assert.ok(value.length <= 40, value);
    assert.ok(Number.isNaN(Date.parse(value)), value);
  }
});

test("encode refuses a place decode could not read", () => {
  for (const place of ["", "3 12", "a@b", "1".repeat(31)]) assert.throws(() => encode(place, AT), /not a place/);
});

test("decode returns each book's place, the newest first", () => {
  const marks = decode({ old: encode("1.1", AT), recent: encode("2a.5", AT + 1) });
  assert.deepEqual(marks, [{ id: "recent", place: "2a.5", at: AT + 1 }, { id: "old", place: "1.1", at: AT }]);
});

test("decode skips what is not a mark", () => {
  for (const map of [null, [], "x", { a: null, b: 3, c: "3.12", d: "<b>@1", e: {} }]) assert.deepEqual(decode(map), []);
});
