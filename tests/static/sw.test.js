const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Loads static/sw.js with a fake worker scope, a fake cache that holds one saved copy of each
// path, and a network that never answers unless `network` does; returns the fetch handler and the fake clock.
function loadWorker(saved, network = () => new Promise(() => {})) {
  const listeners = {};
  const timers = [];
  let now = 0;
  const context = {
    self: { location: { origin: "https://app.test" }, addEventListener: (name, fn) => { listeners[name] = fn; } },
    URL,
    Promise,
    Response: { error: () => ({ type: "error" }) },
    Date: { now: () => now },
    setTimeout: (fn, ms) => timers.push({ at: now + ms, fn }),
    fetch: network,
    caches: {
      match: async (key) => saved[typeof key === "string" ? key : new URL(key.url).pathname],
      open: async () => ({ put: async () => {}, addAll: async () => {} }),
      keys: async () => [],
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../static/sw.js"), "utf8"), context);
  const advance = async (ms) => {
    now += ms;
    for (const timer of timers.filter((t) => t.at <= now)) { timers.splice(timers.indexOf(timer), 1); timer.fn(); }
    await new Promise((resolve) => setImmediate(resolve));
  };
  const request = (pathname, mode = "no-cors") => {
    let answer;
    const event = {
      request: { method: "GET", url: `https://app.test${pathname}`, mode },
      respondWith: (promise) => { answer = promise; },
      waitUntil: () => {},
    };
    listeners.fetch(event);
    return { answer, handled: answer !== undefined };
  };
  return { request, advance };
}

test("a hung network shows the saved copy after the wait, then serves later files at once", async () => {
  const worker = loadWorker({ "/index.html": { body: "page" }, "/app.js": { body: "script" } });
  const page = worker.request("/", "navigate");
  await worker.advance(4000);
  assert.deepEqual(await page.answer, { body: "page" });

  // The next file does not wait its own 4 seconds: the first wait already showed the network is slow.
  const script = worker.request("/app.js");
  assert.deepEqual(await Promise.race([script.answer, new Promise((resolve) => setImmediate(() => resolve("waited")))]), { body: "script" });
});

test("a network that answered is not taken as slow when the wait runs out later", async () => {
  const fresh = { ok: false, status: 404 };
  const worker = loadWorker({ "/app.js": { body: "old script" } }, async () => fresh);
  assert.equal(await worker.request("/app.js").answer, fresh);
  await worker.advance(4000);

  assert.equal(await worker.request("/app.js").answer, fresh);
});

test("the API is never taken over by the worker", () => {
  const worker = loadWorker({});
  assert.equal(worker.request("/api/search").handled, false);
});

test("with nothing saved the visitor still waits for the network", async () => {
  const worker = loadWorker({});
  const page = worker.request("/", "navigate");
  await worker.advance(4000);
  const outcome = await Promise.race([page.answer, new Promise((resolve) => setImmediate(() => resolve("still waiting")))]);
  assert.equal(outcome, "still waiting");
});

test("a refused file comes from the saved copy, and a refused page or a file with no copy as it is", async () => {
  const refusal = { ok: false, status: 403 };
  const worker = loadWorker({ "/index.html": { body: "page" }, "/app.js": { body: "script" } }, async () => refusal);

  assert.deepEqual(await worker.request("/app.js").answer, { body: "script" });
  assert.equal(await worker.request("/", "navigate").answer, refusal);
  assert.equal(await worker.request("/new.js").answer, refusal);
});
