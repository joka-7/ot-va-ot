import assert from "node:assert/strict";
import { test } from "node:test";
import { notificationsFor, reschedule } from "../src/reminders.js";

const TEXT = { title: "t", body: "b" };

test("notificationsFor turns saved reminders into repeating notifications", () => {
  const cases = [
    { stored: null, expected: [] },
    { stored: { items: [{ time: "07:30", days: [] }] }, expected: [[17, { hour: 7, minute: 30 }]] },
    {
      stored: { items: [{ time: "00:00", days: [0, 6] }, { time: "21:05", days: [2] }] },
      expected: [
        [10, { weekday: 1, hour: 0, minute: 0 }],
        [16, { weekday: 7, hour: 0, minute: 0 }],
        [22, { weekday: 3, hour: 21, minute: 5 }],
      ],
    },
  ];
  for (const { stored, expected } of cases) {
    const result = notificationsFor(stored && JSON.stringify(stored), TEXT);
    assert.deepEqual(result.map((n) => [n.id, n.schedule.on]), expected);
  }
});

test("reschedule cancels what was pending before scheduling", async () => {
  const calls = [];
  const plugin = {
    getPending: async () => ({ notifications: [{ id: 17, title: "old" }] }),
    cancel: async (arg) => calls.push(["cancel", arg.notifications]),
    schedule: async (arg) => calls.push(["schedule", arg.notifications]),
  };
  await reschedule(plugin, [{ id: 22 }]);
  await reschedule(plugin, []);
  assert.deepEqual(calls, [
    ["cancel", [{ id: 17 }]],
    ["schedule", [{ id: 22 }]],
    ["cancel", [{ id: 17 }]],
  ]);
});
