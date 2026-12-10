import {
  PROVIDERS,
  saveConfig,
  type AgentConfig,
  type ConfigKeys,
  type ProviderId,
} from "modeldispatcher-browser-agent";

/** Vendor wording for "this model is gone": the signal to look up what is served today. */
const MODEL_GONE =
  /no longer available|not found|does not exist|decommission|deprecat|retired|unknown model|invalid model|not supported/i;

type Fetcher = typeof fetch;

/** True when a failed call's message says the model itself is the problem, not the key or the network. */
export function isModelGone(message: string): boolean {
  return MODEL_GONE.test(message);
}

/** "gemini-2.5-flash" -> [2, 5]; a larger tuple is a newer generation. */
function generation(id: string): number[] {
  return (/(\d+(?:\.\d+)*)/.exec(id)?.[1] ?? "0").split(".").map(Number);
}

function newestFirst(ids: readonly string[]): string[] {
  return [...ids].sort((a, b) => {
    const [x, y] = [generation(a), generation(b)];
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const diff = (y[i] ?? 0) - (x[i] ?? 0);
      if (diff !== 0) return diff;
    }
    return 0;
  });
}

/**
 * The model to use among the ids a vendor serves today: its newest fast, low-cost one (the kind an
 * answer of a few paragraphs needs), or null when none of the ids looks like it. Preview, dated and
 * special-purpose ids are skipped so a retired snapshot is not picked again.
 */
export function pickModel(provider: ProviderId, ids: readonly string[]): string | null {
  const stable = (pattern: RegExp) => newestFirst(ids.filter((id) => pattern.test(id)))[0] ?? null;
  switch (provider) {
    case "gemini":
      return stable(/^gemini-\d+(\.\d+)?-flash$/) ?? stable(/^gemini-\d+(\.\d+)?-flash-lite$/);
    case "openai":
      return stable(/^gpt-\d+(\.\d+)?-mini$/);
    case "anthropic":
      return ids.find((id) => /^claude-haiku-/.test(id)) ?? null;
    case "groq":
      return (
        stable(/^openai\/gpt-oss-120b$/) ??
        stable(/^openai\/gpt-oss-20b$/) ??
        stable(/^llama-[\d.]+-.*-(versatile|instant)$/)
      );
    default:
      return null;
  }
}

/** The model ids a vendor serves, from its own list endpoint, with the visitor's key. */
export async function listModels(
  provider: ProviderId,
  apiKey: string,
  fetcher: Fetcher = fetch,
): Promise<string[]> {
  switch (provider) {
    case "gemini": {
      const response = await fetcher(
        `https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(apiKey)}`,
      );
      const body = (await okJson(response)) as {
        models?: { name: string; supportedGenerationMethods?: string[] }[];
      };
      return (body.models ?? [])
        .filter((model) => model.supportedGenerationMethods?.includes("generateContent"))
        .map((model) => model.name.replace(/^models\//, ""));
    }
    case "anthropic": {
      const response = await fetcher("https://api.anthropic.com/v1/models?limit=100", {
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
      });
      return openAiShapedIds(await okJson(response));
    }
    case "openai":
    case "groq": {
      const base =
        provider === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1";
      const response = await fetcher(`${base}/models`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      return openAiShapedIds(await okJson(response));
    }
    default:
      return [];
  }
}

async function okJson(response: Response): Promise<unknown> {
  if (!response.ok) throw new Error(`model list ${response.status}`);
  return response.json();
}

function openAiShapedIds(body: unknown): string[] {
  const data = (body as { data?: { id?: unknown }[] }).data ?? [];
  return data.flatMap((entry) => (typeof entry.id === "string" ? [entry.id] : []));
}

/**
 * Replaces each configured model the vendor no longer serves with the one it serves today, and saves
 * the result. Returns the new config, or null when nothing changed (no key, the list could not be read,
 * or the vendor still serves the model), so the caller does not retry the same call.
 */
export async function refreshModels(
  config: AgentConfig,
  keys: ConfigKeys,
  fetcher: Fetcher = fetch,
): Promise<AgentConfig | null> {
  let changed = false;
  const providers = await Promise.all(
    config.providers.map(async (credential) => {
      const key = credential.apiKeys[0];
      if (credential.provider === "ollama" || !key) return credential;
      try {
        const ids = await listModels(credential.provider, key, fetcher);
        if (ids.includes(credential.model)) return credential;
        const model =
          pickModel(credential.provider, ids) ?? PROVIDERS[credential.provider].defaultModel;
        if (model === credential.model) return credential;
        changed = true;
        return { ...credential, model };
      } catch {
        return credential; // a vendor list that cannot be read leaves that provider as it was
      }
    }),
  );
  if (!changed) return null;
  const next = { ...config, providers };
  saveConfig(next, undefined, keys);
  return next;
}
