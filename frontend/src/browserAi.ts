/**
 * Runs a chat turn in the visitor's browser with their own key(s), so the key
 * never reaches the pasuk-leshem server.
 *
 * Built as its own small entry, static/vendor/model-picker/browser-ai.js (no
 * React), which static/app.js loads with a dynamic `import()` the first time
 * a chat turn runs -- the picker bundle itself only loads when the settings
 * dialog opens, so this can't live there. The server still builds the
 * prompt (POST /api/chat/prompt); this only sends it to the vendor.
 */

import {
  AllProvidersExhaustedError,
  NoProviderConfiguredError,
  applyModelReplacement,
  complete,
  isConfigReady,
  loadConfig,
  saveConfig,
  type AgentConfig,
  type ChatMessage,
  type ModelReplacement,
} from "modeldispatcher-browser-agent";
import { failureCause } from "./failureCause";
import { isModelGone, refreshModels } from "./modelDiscovery";

/** The localStorage key the picker (main.tsx) writes the visitor's config to. */
const CONFIG_KEYS = { config: "pasuk-leshem:ai-config" };

/**
 * Gemini 2.5 counts its hidden "thinking" tokens against this cap, so 500 (what the server used, app/ai.py)
 * cut answers off mid-sentence. The prompt still asks for a short answer.
 */
const MAX_TOKENS = 4000;

/** A failure app.js can show: `code` matches its `connections.error.code.*` keys. */
export class BrowserAiError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "BrowserAiError";
    this.code = code;
  }
}

/** What app.js calls; see the module comment. */
export interface BrowserAi {
  /** True when the visitor configured a provider this browser can call. */
  hasOwnKey(): boolean;
  /** Sends a prompt from /api/chat/prompt with the visitor's key; resolves to the answer text. */
  complete(prompt: unknown): Promise<string>;
}

interface AnalysisPrompt {
  readonly system: string;
  readonly messages: readonly ChatMessage[];
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const { role, content } = value as Record<string, unknown>;
  return (role === "user" || role === "assistant") && typeof content === "string";
}

/** The prompt comes over the network, so its shape is checked, not assumed. */
function parsePrompt(value: unknown): AnalysisPrompt {
  if (typeof value === "object" && value !== null) {
    const { system, messages } = value as Record<string, unknown>;
    if (typeof system === "string" && Array.isArray(messages) && messages.every(isChatMessage)) {
      return { system, messages };
    }
  }
  throw new BrowserAiError("invalid_prompt", "The server returned an unexpected chat prompt.");
}

function toBrowserAiError(err: unknown): BrowserAiError {
  if (err instanceof BrowserAiError) return err;
  if (err instanceof NoProviderConfiguredError)
    return new BrowserAiError("no_credential", err.message);
  if (err instanceof AllProvidersExhaustedError) {
    return new BrowserAiError(
      failureCause(err.attempts.map((attempt) => attempt.error)),
      err.message,
    );
  }
  return new BrowserAiError("provider_error", err instanceof Error ? err.message : String(err));
}

/**
 * Builds the bridge over a config source, so it can be exercised without localStorage. `repairConfig`
 * is asked for a fixed config when every provider failed because a model is gone; the call is then
 * tried once more with it. `keepReplacement` is told when a retired model was answered by its closest
 * successor, so that it is not looked up again on every call.
 */
export function createBrowserAi(
  readConfig: () => AgentConfig,
  repairConfig?: (config: AgentConfig) => Promise<AgentConfig | null>,
  keepReplacement?: (replacement: ModelReplacement) => void,
): BrowserAi {
  return {
    hasOwnKey: () => isConfigReady(readConfig()),
    async complete(prompt) {
      const { system, messages } = parsePrompt(prompt);
      const options = {
        systemInstruction: system,
        maxTokens: MAX_TOKENS,
        ...(keepReplacement && { onModelReplaced: keepReplacement }),
      };
      try {
        return await complete(readConfig(), messages, options);
      } catch (err) {
        if (repairConfig && err instanceof AllProvidersExhaustedError && isModelGone(err.message)) {
          const repaired = await repairConfig(readConfig());
          if (repaired) {
            try {
              return await complete(repaired, messages, options);
            } catch (retryErr) {
              throw toBrowserAiError(retryErr);
            }
          }
        }
        throw toBrowserAiError(err);
      }
    },
  };
}

const readConfig = () => loadConfig(undefined, CONFIG_KEYS);
const browserAi = createBrowserAi(
  readConfig,
  (config) => refreshModels(config, CONFIG_KEYS),
  (replacement) =>
    saveConfig(applyModelReplacement(readConfig(), replacement), undefined, CONFIG_KEYS),
);

/** True when the visitor configured a provider this browser can call. */
export function hasOwnKey(): boolean {
  return browserAi.hasOwnKey();
}

/** Sends a prompt from /api/chat/prompt with the visitor's key; resolves to the answer text. */
export function completeAnalysis(prompt: unknown): Promise<string> {
  return browserAi.complete(prompt);
}
