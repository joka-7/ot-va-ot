const s = {
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    free: !1,
    defaultModel: "gemini-2.5-flash",
    placeholder: "AIza...",
    infoUrl: "https://aistudio.google.com/app/apikey",
    infoText: "Get a free key from Google AI Studio"
  },
  groq: {
    id: "groq",
    name: "Groq",
    free: !0,
    defaultModel: "llama-3.1-8b-instant",
    placeholder: "gsk_...",
    infoUrl: "https://console.groq.com/keys",
    infoText: "Get a free key from Groq Console"
  },
  ollama: {
    id: "ollama",
    name: "Ollama (local)",
    free: !0,
    noKey: !0,
    defaultModel: "llama3.2",
    placeholder: "http://localhost:11434",
    infoUrl: "https://ollama.ai",
    infoText: "Install Ollama on your machine"
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic Claude",
    free: !1,
    defaultModel: "claude-haiku-4-5-20251001",
    placeholder: "sk-ant-...",
    infoUrl: "https://console.anthropic.com/settings/keys",
    infoText: "Get a key from the Anthropic Console"
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    free: !1,
    defaultModel: "gpt-4o-mini",
    placeholder: "sk-...",
    infoUrl: "https://platform.openai.com/api-keys",
    infoText: "Get a key from the OpenAI Platform"
  }
};
function u(e) {
  return Object.hasOwn(s, e);
}
const g = {
  gemini: ["gemini-2.5-flash", "gemini-2.5-flash-lite"],
  groq: ["llama-3.1-8b-instant", "llama-3.3-70b-versatile", "openai/gpt-oss-120b"],
  ollama: ["llama3.2", "llama3.1", "mistral", "qwen2.5"],
  anthropic: ["claude-haiku-4-5-20251001", "claude-sonnet-4-5", "claude-opus-4-8"],
  openai: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"]
};
function h(e) {
  const o = g[e], t = s[e].defaultModel;
  return o.includes(t) ? o : [t, ...o];
}
const p = {
  config: "aiConfig"
}, n = "http://localhost:11434";
function m(e) {
  if (typeof localStorage < "u")
    return localStorage;
  throw new Error("No storage available: pass a ConfigStorage explicitly outside a browser.");
}
function y(e) {
  if (typeof e != "object" || e === null)
    return null;
  const { provider: o, model: t, apiKeys: i } = e;
  if (typeof o != "string" || !u(o))
    return null;
  const r = Array.isArray(i) ? i.filter((l) => typeof l == "string" && l.trim().length > 0).map((l) => l.trim()) : [], a = typeof t == "string" && t.trim() ? t.trim() : s[o].defaultModel;
  return { provider: o, model: a, apiKeys: r };
}
function v(e, o = p) {
  const i = m().getItem(o.config);
  if (!i)
    return { providers: [], ollamaUrl: n };
  let r;
  try {
    r = JSON.parse(i);
  } catch {
    return { providers: [], ollamaUrl: n };
  }
  if (typeof r != "object" || r === null)
    return { providers: [], ollamaUrl: n };
  const { providers: a, ollamaUrl: l } = r, f = Array.isArray(a) ? a.map(y).filter((c) => c !== null) : [], d = typeof l == "string" && l.trim() ? l.trim() : n;
  return { providers: f, ollamaUrl: d };
}
function O(e, o, t = p) {
  const i = m(), r = {
    providers: e.providers.map((a) => ({
      provider: a.provider,
      model: a.model.trim(),
      apiKeys: a.apiKeys.map((l) => l.trim()).filter((l) => l.length > 0)
    })),
    ollamaUrl: e.ollamaUrl.trim() || n
  };
  i.setItem(t.config, JSON.stringify(r));
}
function U(e) {
  return e.providers.some((o) => o.provider === "ollama" || o.apiKeys.length > 0);
}
function A(e) {
  const o = v(void 0, e);
  return {
    ...o,
    providers: o.providers.map(
      (t) => t.provider === "ollama" || h(t.provider).includes(t.model) ? t : { ...t, model: s[t.provider].defaultModel }
    )
  };
}
export {
  s as P,
  U as i,
  A as l,
  h as m,
  m as r,
  O as s
};
