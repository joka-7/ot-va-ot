import assert from "node:assert/strict";
import { test } from "node:test";
import { shareFile } from "../src/share-file.js";

function plugins(share) {
  const filesystem = { writeFile: async ({ path }) => ({ uri: `file:///cache/${path}` }) };
  return { filesystem, share: { share } };
}

test("shareFile shares the written file, and only a cancelled sheet is not an error", async () => {
  const shared = [];
  await shareFile(plugins(async (arg) => shared.push(arg)), "a.ics", "x");
  await shareFile(plugins(async () => Promise.reject(new Error("Share canceled"))), "a.ics", "x");

  assert.deepEqual(shared, [{ files: ["file:///cache/a.ics"] }]);
  await assert.rejects(shareFile(plugins(async () => Promise.reject(new Error("no app"))), "a.ics", "x"), /no app/);
});
