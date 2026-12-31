"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { nextState, originsOf, rowState } = require("../../static/install-offer.js");

test("nextState offers once, on the third day of use", () => {
  const cases = [
    ["first day", null, "Mon", { keep: "1|Mon", show: false }],
    ["same day again", "1|Mon", "Mon", { keep: "1|Mon", show: false }],
    ["second day", "1|Mon", "Tue", { keep: "2|Tue", show: false }],
    ["third day", "2|Tue", "Fri", { keep: "done", show: true }],
    ["after it was shown", "done", "Sat", { keep: "done", show: false }],
    ["a value that is not ours", "junk", "Mon", { keep: "1|Mon", show: false }],
  ];
  for (const [name, stored, today, expected] of cases) {
    assert.deepEqual(nextState(stored, today), expected, name);
  }
});

test("rowState says installed only on a sign, and an offer of the browser outweighs an old one", () => {
  const cases = [
    ["nothing known", {}, "manual"],
    ["open as the installed app", { inside: true, known: true }, "inside"],
    ["seen installed on this device", { known: true }, "installed"],
    ["the browser offers to install", { offered: true }, "offered"],
    ["removed from the phone since", { known: true, offered: true }, "offered"],
  ];
  for (const [name, signs, expected] of cases) assert.equal(rowState(signs), expected, name);
});

test("originsOf keeps the web apps, by their address", () => {
  const cases = [
    ["none", [], []],
    ["a full and a relative address", [
      { platform: "webapp", url: "https://ot-va-ot.vercel.app/manifest.json" }, { platform: "webapp", url: "/manifest.json" },
    ], ["https://ot-va-ot.vercel.app", "https://shas-radar.vercel.app"]],
    ["another kind of app, or no address", [{ platform: "play", id: "x" }, { platform: "webapp" }], []],
  ];
  for (const [name, apps, expected] of cases) {
    assert.deepEqual(originsOf(apps, "https://shas-radar.vercel.app/daf/x"), expected, name);
  }
});
