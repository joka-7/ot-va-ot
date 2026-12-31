/**
 * The names this app shows for the services, the free chats and the models, where the shared picker's own
 * are unclear. Names only: ids, saved keys and saved choices are untouched.
 */

import {
  EXTERNAL_CHAT_PROVIDERS,
  PROVIDERS,
  isConfigReady,
  type AgentConfig,
} from "modeldispatcher-browser-agent";
import type { Locale } from "modeldispatcher-react-ui";
import { modelNames } from "./modelName";

const DEFAULT: Record<Locale, string> = { he: "ברירת מחדל", en: "default", fr: "par défaut" };

// The picker reads its names from these two tables. The first opens Google's search in AI Mode, and was
// easy to mix up with the Gemini app beside it. static/app.js lists the same chats by the same names.
Object.assign(EXTERNAL_CHAT_PROVIDERS.gemini, { name: "Google AI Mode" });
Object.assign(PROVIDERS.openai, { name: "OpenAI GPT" }); // a company and its model, like the others
Object.assign(PROVIDERS.ollama, { name: "Ollama" }); // the list itself adds "computer only"

/** The model of the first key that can be used, the one an answer comes from: "Gemini 3.5 Flash Lite · default". */
export function modelInUse(config: AgentConfig, locale: Locale): string {
  const first = config.providers.find((one) => isConfigReady({ ...config, providers: [one] }));
  if (!first) return "";
  const isDefault = first.model === PROVIDERS[first.provider].defaultModel;
  return [...modelNames([first.model]), ...(isDefault ? [DEFAULT[locale]] : [])].join(" · ");
}

function nameModels(root: HTMLElement, locale: Locale): void {
  for (const select of root.querySelectorAll<HTMLSelectElement>('select[id^="md-model-"]')) {
    const options = [...select.options];
    const names = modelNames(options.map((option) => option.value));
    const defaultModel = Object.values(PROVIDERS).find(
      ({ id }) => select.id === `md-model-${id}`,
    )?.defaultModel;
    options.forEach((option, i) => {
      const name = names[i] ?? option.value;
      option.label = option.value === defaultModel ? `${name} (${DEFAULT[locale]})` : name;
    });
  }
}

/**
 * Keeps readable names, and which one is the default, on the picker's model lists, which open and reload by themselves. `label` is what
 * browsers show in place of an option's text, so the text and the value that React wrote stay as they are.
 */
export function watchModelNames(root: HTMLElement, locale: Locale): () => void {
  const observer = new MutationObserver(() => nameModels(root, locale));
  observer.observe(root, { childList: true, subtree: true });
  nameModels(root, locale);
  return () => observer.disconnect();
}
