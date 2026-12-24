import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { saveBundledText } from "../src/offline-text.js";

const where = { cache: "c", file: "/offline/x.json" };
const fakeCaches = (saved) => ({ open: async (name) => ({ put: async (file) => saved.push([name, file]) }) });

test("saveBundledText puts the app's file in the page's cache", async () => {
  const saved = [];
  await saveBundledText({ caches: fakeCaches(saved), fetchFn: async () => ({ ok: true }) }, where);
  assert.deepEqual(saved, [["c", "/offline/x.json"]]);
});

test("saveBundledText saves nothing when the file is not there", async () => {
  const saved = [];
  await assert.rejects(saveBundledText({ caches: fakeCaches(saved), fetchFn: async () => ({ ok: false, status: 404 }) }, where), /404/);
  assert.deepEqual(saved, []);
});

test("the cache and file are the ones the page reads", async () => {
  const [app, native] = await Promise.all(["../../static/app.js", "../src/native.js"].map((path) => readFile(new URL(path, import.meta.url), "utf8")));
  for (const name of ['"ot-va-ot-offline-v1"', '"/offline/tanakh.json"']) {
    assert.ok(app.includes(name) && native.includes(name), name);
  }
});
