"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const FreshCopy = require("../../static/fresh-copy.js");

const LONG = 11 * 60 * 1000;

// A page that opened with `saved`, on a server that now has `served`.
function page({ saved = { "/app.js": "old" }, served = { "/app.js": "new" }, busy = () => false, takes = 0 } = {}) {
  const seen = { reloads: 0, asked: 0 };
  let now = 0;
  const copy = FreshCopy.create({
    files: Object.keys(served),
    saved: async (address) => saved[address] || null,
    served: async (address) => {
      seen.asked += 1;
      now += takes;
      if (served[address] === null) throw new Error("no connection");
      return served[address];
    },
    busy,
    reload: () => { seen.reloads += 1; },
    now: () => now,
  });
  return { copy, seen, wait: (ms) => { now += ms; } };
}

test("coming back to a page whose code changed loads it again", async () => {
  const { copy, seen, wait } = page();
  wait(LONG);
  await copy.returned();
  assert.equal(seen.reloads, 1);
});

test("the same code is left as it is, and is not asked for again on every return", async () => {
  const { copy, seen, wait } = page({ served: { "/app.js": "old" } });
  await copy.returned();
  assert.equal(seen.asked, 0);
  wait(LONG);
  await copy.returned();
  await copy.returned();
  assert.deepEqual(seen, { reloads: 0, asked: 1 });
});

test("a page already in use waits until the visitor leaves it", async () => {
  const { copy, seen, wait } = page();
  wait(LONG);
  const checked = copy.returned();
  copy.touched();
  await checked;
  assert.equal(seen.reloads, 0);
  copy.left();
  assert.equal(seen.reloads, 1);
});

test("a page with something open or being written is never loaded again", async () => {
  let writing = true;
  const { copy, seen, wait } = page({ busy: () => writing });
  wait(LONG);
  await copy.returned();
  copy.left();
  assert.equal(seen.reloads, 0);
  writing = false;
  await copy.returned();
  assert.equal(seen.reloads, 1);
});

test("no connection, a slow one, or a first visit with no saved copy changes nothing", async () => {
  for (const options of [{ served: { "/app.js": null } }, { takes: 4000 }, { saved: {} }]) {
    const { copy, seen, wait } = page(options);
    wait(LONG);
    await copy.returned();
    copy.left();
    assert.equal(seen.reloads, 0);
  }
});
