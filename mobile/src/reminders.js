// The reminders the page saved, as Android notifications that fire with the app closed.

/**
 * @param {string | null} stored The page's saved reminders: `{items: [{time: "HH:MM", days: [0-6]}]}`, Sunday is 0.
 * @param {{title: string, body: string}} text
 * @returns {object[]} One repeating notification per time and weekday (one daily when no day is chosen).
 */
export function notificationsFor(stored, text) {
  if (!stored) return [];
  return JSON.parse(stored).items.flatMap((item, index) => {
    const [hour, minute] = item.time.split(":").map(Number);
    const days = item.days.length ? item.days : [null];
    return days.map((day) => ({
      // Ids stay the same for the same row and day, so scheduling again replaces them.
      id: (index + 1) * 10 + (day === null ? 7 : day),
      ...text,
      // The plugin counts weekdays from 1 (Sunday).
      schedule: { on: day === null ? { hour, minute } : { weekday: day + 1, hour, minute }, repeats: true, allowWhileIdle: true },
    }));
  });
}

/** Replaces everything scheduled before with `notifications`. */
export async function reschedule(plugin, notifications) {
  const { notifications: pending } = await plugin.getPending();
  if (pending.length) await plugin.cancel({ notifications: pending.map(({ id }) => ({ id })) });
  if (notifications.length) await plugin.schedule({ notifications });
}
