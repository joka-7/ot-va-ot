const assert = require("node:assert/strict");
const { beforeEach, mock, test } = require("node:test");
const { create, SERVER_SLOW_MS, SERVER_WAIT_MS } = require("../../static/saved-first.js");

const PATH = "/api/daf?daf=2";
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
const never = () => new Promise(() => {});
const settle = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise(setImmediate); };

function fakeStore(files) {
  const kept = new Map(Object.entries(files));
  return {
    kept,
    keyOf: (path) => path,
    answer: async (path) => (kept.has(path) ? new Response(kept.get(path)) : null),
    open: async () => ({ put: async (key, response) => { kept.set(key, await response.text()); } }),
  };
}

function setup({ saved = {}, network = never, device = async () => null } = {}) {
  const store = fakeStore(saved);
  const networkCalls = [];
  const answer = create({
    store,
    apiBase: "",
    gatewayStatuses: [502, 503, 504],
    network: (path, options, onTrouble) => { networkCalls.push(path); return network(path, options, onTrouble); },
    device,
  });
  return { answer, store, networkCalls };
}

beforeEach(() => {
  mock.restoreAll();
  mock.timers.reset();
  global.fetch = mock.fn(never);
});

test("a saved answer is given at once, though the server never answers", async () => {
  const { answer, networkCalls } = setup({ saved: { [PATH]: '{"v":1}' } });
  assert.deepEqual(await (await answer(PATH)).json(), { v: 1 });
  assert.deepEqual(networkCalls, []);
});

test("a newer answer replaces the saved copy for the next time, asked for once a visit", async () => {
  const { answer, store } = setup({ saved: { [PATH]: '{"v":1}' } });
  global.fetch = mock.fn(async () => json({ v: 2 }));
  assert.deepEqual(await (await answer(PATH)).json(), { v: 1 });
  await settle();
  assert.equal(store.kept.get(PATH), '{"v":2}');
  assert.deepEqual(await (await answer(PATH)).json(), { v: 2 });
  assert.equal(global.fetch.mock.callCount(), 1);
});

test("a failed or foreign answer leaves the saved copy, and is asked for again", async () => {
  for (const bad of [async () => { throw new TypeError("no network"); }, async () => json({}, 500), async () => new Response("<html>sign in</html>")]) {
    const { answer, store } = setup({ saved: { [PATH]: '{"v":1}' } });
    global.fetch = mock.fn(bad);
    await answer(PATH);
    await settle();
    assert.equal(store.kept.get(PATH), '{"v":1}');
    await answer(PATH);
    assert.equal(global.fetch.mock.callCount(), 2);
  }
});

test("a copy removed while it was being refreshed stays removed", async () => {
  const { answer, store } = setup({ saved: { [PATH]: '{"v":1}' } });
  global.fetch = mock.fn(async () => { store.kept.delete(PATH); return json({ v: 2 }); });
  await answer(PATH);
  await settle();
  assert.equal(store.kept.size, 0);
});

test("a path that is not saved comes from the server and is not stored", async () => {
  const device = mock.fn(async () => json({ from: "device" }));
  const { answer, store } = setup({ network: async () => json({ from: "server" }), device });
  assert.deepEqual(await (await answer(PATH)).json(), { from: "server" });
  assert.equal(store.kept.size, 0);
  assert.equal(device.mock.callCount(), 0);
});

test("the device answers when a try at the server fails, without waiting for the retries", async () => {
  const { answer } = setup({ network: (path, options, onTrouble) => { onTrouble(); return never(); }, device: async () => json({ from: "device" }) });
  assert.deepEqual(await (await answer(PATH)).json(), { from: "device" });
});

test("the device answers once the wait for a silent server ran out, and then at once for a while", async () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const device = mock.fn(async () => json({ from: "device" }));
  const { answer } = setup({ device });
  const first = answer(PATH);
  await settle();
  mock.timers.tick(SERVER_WAIT_MS - 1);
  assert.equal(device.mock.callCount(), 0);
  mock.timers.tick(1);
  assert.deepEqual(await (await first).json(), { from: "device" });

  const second = answer(PATH);
  await settle();
  mock.timers.tick(0);
  await second;
  assert.equal(device.mock.callCount(), 2);

  mock.timers.tick(SERVER_SLOW_MS);
  answer(PATH);
  await settle();
  mock.timers.tick(SERVER_WAIT_MS - 1);
  assert.equal(device.mock.callCount(), 2);
});

test("with nothing on the device, the server's late answer or its failure is what the page gets", async () => {
  const late = setup({ network: async (path, options, onTrouble) => { onTrouble(); await settle(); return json({ from: "server" }); } });
  assert.deepEqual(await (await late.answer(PATH)).json(), { from: "server" });
  const down = setup({ network: async () => { throw new Error("unreachable"); } });
  await assert.rejects(down.answer(PATH), /unreachable/);
  const gateway = setup({ network: async () => json({}, 502) });
  assert.equal((await gateway.answer(PATH)).status, 502);
});

test("a superseded request is rejected as aborted and never answered by the device", async () => {
  const controller = new AbortController();
  let trouble;
  const { answer } = setup({ network: (path, options, onTrouble) => { trouble = onTrouble; return never(); }, device: async () => json({}) });
  const pending = answer(PATH, { signal: controller.signal });
  await settle();
  controller.abort();
  trouble();
  await assert.rejects(pending, { name: "AbortError" });
});

test("a POST goes to the server alone", async () => {
  const { answer, networkCalls } = setup({ saved: { [PATH]: "{}" }, network: async () => json({ posted: true }) });
  assert.deepEqual(await (await answer(PATH, { method: "POST" })).json(), { posted: true });
  assert.deepEqual(networkCalls, [PATH]);
});
