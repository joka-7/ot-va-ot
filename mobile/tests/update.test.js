import assert from "node:assert/strict";
import { test } from "node:test";
import { checkForUpdate } from "../src/update.js";

const app = { getInfo: async () => ({ build: "7" }) };
const answer = (status, body) => async () => ({ ok: status === 200, status, json: async () => body });
const release = (tag) => ({ tag_name: tag, assets: [{ name: "a.apk", browser_download_url: "https://x/a.apk" }] });

test("checkForUpdate compares the latest release's run number with the installed build", async () => {
  for (const [tag, newer] of [["android-1.0.8", true], ["android-1.0.7", false]]) {
    const result = await checkForUpdate({ app, repo: "o/r", fetchFn: answer(200, release(tag)) });
    assert.deepEqual(result, { newer, version: tag.slice(8), url: "https://x/a.apk" });
  }
  await assert.rejects(checkForUpdate({ app, repo: "o/r", fetchFn: answer(404, {}) }), /404/);
  await assert.rejects(checkForUpdate({ app, repo: "o/r", fetchFn: answer(200, release("v1")) }), /Unrecognised/);
});
