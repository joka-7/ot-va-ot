import assert from "node:assert/strict";
import { test } from "node:test";
import { googleShim } from "../src/google-shim.js";

function requestWith(requestToken) {
  return new Promise((resolve) => {
    googleShim({ requestToken })
      .accounts.oauth2.initTokenClient({ callback: (r) => resolve(["callback", r]), error_callback: (f) => resolve(["error", f]) })
      .requestAccessToken();
  });
}

test("requestAccessToken answers the way Google's browser client does", async () => {
  const token = { access_token: "a", expires_in: 10 };
  assert.deepEqual(await requestWith(async () => token), ["callback", token]);
  assert.deepEqual(await requestWith(async () => null), ["callback", { error: "access_denied" }]);
  assert.deepEqual(await requestWith(async () => Promise.reject(new Error("closed"))), ["error", { type: "closed" }]);
});
