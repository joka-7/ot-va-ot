import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { pageFor } from "../src/app-link.js";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("pageFor takes only the website's own links", () => {
  assert.equal(pageFor("https://ot-va-ot.vercel.app/a?b=1#c", "ot-va-ot.vercel.app"), "/a?b=1#c");
  assert.equal(pageFor("https://example.com/a", "ot-va-ot.vercel.app"), null);
  assert.equal(pageFor("http://ot-va-ot.vercel.app/a", "ot-va-ot.vercel.app"), null);
});

test("the website's proof names this app, and the app asks for that website", async () => {
  const [{ target }] = JSON.parse(await read("../static/.well-known/assetlinks.json"));
  assert.match(await read("android/app/build.gradle"), new RegExp(`applicationId "${target.package_name}"`));
  assert.match(await read("android/app/src/main/AndroidManifest.xml"), /android:host="ot-va-ot[.]vercel[.]app"/);
});
