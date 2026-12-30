/**
 * A readable name for a model id, for display only: "claude-haiku-4-5-20251001" is "Claude Haiku 4.5".
 *
 * Only families whose naming is known are written out. An id with any part that isn't, or of another
 * family, is returned as it is: a wrong name would be worse than an ugly one.
 */

const TIER =
  "astra|fable|flash|flash-lite|haiku|instant|luna|max|mini|nano|opus|pro|sol|sonnet|terra|turbo|ultra|versatile";
const NUMBER = String.raw`\d+(?:[.-]\d{1,2})?`; // "3.5", "4-5", "5", never a date or a build number
const DATE = String.raw`(?:-(\d{4})-?(\d{2})-?(\d{2}))?`;

const GEMINI = new RegExp(`^gemini-(${NUMBER})-(${TIER})$`);
const CLAUDE = new RegExp(`^claude-(${TIER})-(${NUMBER})${DATE}$`);
const GPT = new RegExp(String.raw`^gpt-(\d+(?:\.\d+)?o?)(?:-(${TIER}))?${DATE}$`);
const GPT_OSS = /^openai\/gpt-oss-(\d+b)$/;
const LLAMA = new RegExp(
  String.raw`^llama-?(\d+(?:\.\d+)?)(?:[-:](\d+b))?(?:-(${TIER}))?(?::latest)?$`,
);
const OTHERS: Readonly<Record<string, string>> = { mistral: "Mistral", "qwen2.5": "Qwen 2.5" };

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
const tier = (id: string | undefined): string =>
  id ? ` ${id.split("-").map(capital).join(" ")}` : "";
const version = (id = ""): string => id.replace("-", ".");

function parse(id: string): { readonly name: string; readonly date?: string } {
  let m = GEMINI.exec(id);
  if (m) return { name: `Gemini ${version(m[1])}${tier(m[2])}` };
  m = CLAUDE.exec(id);
  if (m) return { name: `Claude${tier(m[1])} ${version(m[2])}`, ...dated(m.slice(3)) };
  m = GPT.exec(id);
  if (m) return { name: `GPT-${m[1]}${tier(m[2])}`, ...dated(m.slice(3)) };
  m = GPT_OSS.exec(id);
  if (m) return { name: `GPT-OSS ${m[1]?.toUpperCase()}` };
  m = LLAMA.exec(id);
  if (m) return { name: `Llama ${m[1]}${m[2] ? ` ${m[2].toUpperCase()}` : ""}${tier(m[3])}` };
  return { name: OTHERS[id.replace(/:latest$/, "")] ?? id };
}

function dated(parts: readonly (string | undefined)[]): { readonly date?: string } {
  return parts[0] ? { date: parts.join("-") } : {};
}

/** The names of a whole list, in its order. Two versions of one model are told apart by date, or by id. */
export function modelNames(ids: readonly string[]): string[] {
  const parsed = ids.map(parse);
  const names = parsed.map(({ name }) => name);
  const isShared = (name: string): boolean => names.indexOf(name) !== names.lastIndexOf(name);
  const told = parsed.map(({ name, date }) =>
    isShared(name) && date ? `${name} (${date})` : name,
  );
  return told.map((name, i) =>
    told.indexOf(name) !== told.lastIndexOf(name) ? (ids[i] ?? name) : name,
  );
}
