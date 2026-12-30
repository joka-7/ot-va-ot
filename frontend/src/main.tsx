/**
 * The AI settings dialog's provider picker, as a self-mounting island.
 *
 * static/index.html loads this as a plain `<script type="module">` next to
 * static/app.js -- the two never import each other. They agree only on two
 * things, both already documented at the boundary they cross:
 *   - the `localStorage` key this writes `AgentConfig` JSON to (browserAi.ts,
 *     the small module app.js imports to run a chat turn, reads it back);
 *   - the `pasuk-leshem:locale-changed` CustomEvent app.js dispatches on
 *     `setLocale()`, so a language switch while the dialog is open updates
 *     this picker's labels without a remount.
 * That keeps app.js free of any build step of its own -- only this widget's
 * source needs Node, and only when someone edits it (see frontend/README).
 */

import { StrictMode, useEffect, useRef, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import {
  loadConfig,
  saveConfig,
  loadExternalChatFavorite,
  saveExternalChatFavorite,
  type AgentConfig,
  type ExternalChatProviderId,
} from "modeldispatcher-browser-agent";
import { ModelPicker, type Locale } from "modeldispatcher-react-ui";
import { modelInUse, watchModelNames } from "./names";
import { AddKeyRow, FreeChat, KeyExplained, KeyNote, WhyKey } from "./FreeChat";
import "modeldispatcher-react-ui/styles.css";

const CONFIG_KEYS = { config: "pasuk-leshem:ai-config" };
const FAVORITE_KEY = "pasuk-leshem:ai-external-chat-favorite";
const LOCALE_CHANGED_EVENT = "pasuk-leshem:locale-changed";

function isLocale(value: string): value is Locale {
  return value === "en" || value === "fr" || value === "he";
}

function readInitialLocale(): Locale {
  const lang = document.documentElement.lang;
  return isLocale(lang) ? lang : "he";
}

function Picker(): JSX.Element {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);
  const [config, setConfig] = useState<AgentConfig>(() => loadConfig(undefined, CONFIG_KEYS));
  const [favorite, setFavorite] = useState<ExternalChatProviderId | null>(() =>
    loadExternalChatFavorite(undefined, FAVORITE_KEY),
  );

  useEffect(() => {
    function handleLocaleChanged(event: Event): void {
      const detail = (event as CustomEvent<unknown>).detail;
      if (typeof detail === "string" && isLocale(detail)) setLocale(detail);
    }
    window.addEventListener(LOCALE_CHANGED_EVENT, handleLocaleChanged);
    return () => window.removeEventListener(LOCALE_CHANGED_EVENT, handleLocaleChanged);
  }, []);

  const hasKey = config.providers.length > 0; // as the picker itself tells the two states apart
  // Open for the first key, so that what the picker says once it is added is seen.
  const [isAdding, setIsAdding] = useState(!hasKey);

  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? watchModelNames(root.current, locale) : undefined), [locale]);

  function handleConfigChange(next: AgentConfig): void {
    setConfig(next);
    saveConfig(next, undefined, CONFIG_KEYS);
  }

  function handleFavoriteChange(next: ExternalChatProviderId | null): void {
    setFavorite(next);
    saveExternalChatFavorite(next, undefined, FAVORITE_KEY);
  }

  // Shown by static/styles.css under the picker's own words on its folded row of models.
  const modelStyle = {
    "--model-in-use": JSON.stringify(modelInUse(config, locale)),
  } as CSSProperties;

  const freeChat = (
    <FreeChat
      locale={locale}
      hasKey={hasKey}
      favorite={favorite}
      onFavoriteChange={handleFavoriteChange}
    />
  );

  return (
    <div
      ref={root}
      style={modelStyle}
      className={hasKey ? `ai-keys has-key${isAdding ? " is-adding" : ""}` : "ai-keys"}
    >
      {hasKey ? (
        <AddKeyRow locale={locale} isOpen={isAdding} onToggle={() => setIsAdding(!isAdding)} />
      ) : (
        <>
          {freeChat}
          <WhyKey locale={locale} />
        </>
      )}
      {(!hasKey || isAdding) && (
        <>
          <KeyExplained locale={locale} />
          <KeyNote locale={locale} />
        </>
      )}
      <ModelPicker
        config={config}
        onConfigChange={handleConfigChange}
        externalChatFavorite={favorite}
        onExternalChatFavoriteChange={handleFavoriteChange}
        locale={locale}
      />
      {hasKey && freeChat}
    </div>
  );
}

const container = document.getElementById("ai-model-picker-root");
if (container) {
  createRoot(container).render(
    <StrictMode>
      <Picker />
    </StrictMode>,
  );
}
