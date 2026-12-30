"use strict";

/* Why an AI service did not answer (frontend/src/failureCause.ts, which Node reads as it is). */

const test = require("node:test");
const assert = require("node:assert/strict");

const load = () => import("../../frontend/src/failureCause.ts");

test("the services' own words are told apart", async () => {
  const { failureCause } = await load();
  const causes = {
    "API key not valid. Please pass a valid API key.": "key_refused",
    "Incorrect API key provided: sk-x***y.": "key_refused",
    "Invalid API Key": "key_refused",
    "invalid x-api-key": "key_refused",
    "HTTP 401": "key_refused",
    "You exceeded your current quota, please check your plan and billing details.": "quota_used",
    "Rate limit reached for model x in organization y on tokens per day": "quota_used",
    "Your credit balance is too low to access the API.": "quota_used",
    "The model is overloaded. Please try again later.": "service_busy",
    "Failed to fetch": "provider_unreachable",
    "NetworkError when attempting to fetch resource.": "provider_unreachable",
    "Something else": "own_key_failed",
  };
  for (const [message, cause] of Object.entries(causes)) assert.equal(failureCause([message]), cause, message);
});

test("several services have a cause only when it is the same one", async () => {
  const { failureCause } = await load();
  assert.equal(failureCause(["Invalid API Key", "HTTP 401"]), "key_refused");
  assert.equal(failureCause(["Invalid API Key", "Failed to fetch"]), "own_key_failed");
});

// A cause with no words of its own would be shown as a general failure.
test("every cause has words in the three languages", async () => {
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  const read = (name) => readFileSync(join(__dirname, "../..", name), "utf8");
  const causes = [...read("frontend/src/failureCause.ts").matchAll(/\["(\w+)", \//g)].map((match) => match[1]);
  assert.ok(causes.length >= 4);
  for (const cause of [...causes, "own_key_failed", "no_credential"]) {
    assert.equal(read("static/i18n.js").split(`"connections.error.code.${cause}":`).length, 4, cause);
    assert.match(read("static/app.js"), new RegExp(`NEEDS_KEY_CODES = \\[.*"${cause}"`), cause);
  }
});
