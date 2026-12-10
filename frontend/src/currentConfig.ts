import {
  loadConfig,
  modelOptionsFor,
  PROVIDERS,
  type AgentConfig,
  type ConfigKeys,
} from "modeldispatcher-browser-agent";

/**
 * The saved AI config, with a model the picker no longer offers swapped for the provider's current
 * default. A vendor retires models (Gemini 2.0 Flash, for one), and a config saved before that keeps
 * naming the old one, so every call would fail until the visitor happened to reopen the picker.
 * Ollama is left alone: its models are whatever the visitor pulled locally.
 */
export function loadCurrentConfig(keys: ConfigKeys): AgentConfig {
  const config = loadConfig(undefined, keys);
  return {
    ...config,
    providers: config.providers.map((credential) =>
      credential.provider === "ollama" ||
      modelOptionsFor(credential.provider).includes(credential.model)
        ? credential
        : { ...credential, model: PROVIDERS[credential.provider].defaultModel },
    ),
  };
}
