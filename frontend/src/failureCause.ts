/**
 * Why a service did not answer, from its own words: the package passes on the message and not the HTTP
 * status. The limit is looked for before the key, since a message about it can mention the key too.
 */
const CAUSES: readonly (readonly [string, RegExp])[] = [
  ["quota_used", /quota|rate.?limit|too many requests|credit balance|billing|HTTP 429/i],
  ["key_refused", /api.?key|unauthori[sz]ed|authentication|permission|HTTP 40[13]/i],
  ["service_busy", /overloaded|high demand|temporarily|unavailable|HTTP 5\d\d/i],
  ["provider_unreachable", /failed to fetch|networkerror|load failed|timed out|timeout/i],
];

/** The cause that every service tried has in common, as a code static/app.js has words for. */
export function failureCause(messages: readonly string[]): string {
  const [first = "own_key_failed", ...others] = messages.map(
    (message) => CAUSES.find(([, words]) => words.test(message))?.[0] ?? "own_key_failed",
  );
  return others.every((cause) => cause === first) ? first : "own_key_failed";
}
