function A(e, o = 6e4) {
  const t = AbortSignal.timeout(o);
  return e ? AbortSignal.any([e, t]) : t;
}
function U(e) {
  return e === 429 || e >= 500 && e < 600;
}
async function _(e, o, t, r = 6e4) {
  for (let n = 0; ; n++)
    try {
      const s = await fetch(e, { ...o, signal: A(t, r) });
      if (n === 0 && U(s.status)) {
        await new Promise((a) => setTimeout(a, 600));
        continue;
      }
      return s;
    } catch (s) {
      if (t != null && t.aborted || n > 0)
        throw s;
      await new Promise((a) => setTimeout(a, 600));
    }
}
function O(e) {
  let o;
  try {
    o = new URL(e);
  } catch (r) {
    throw new Error(`Invalid Ollama URL: ${r.message}`, { cause: r });
  }
  if (!["localhost", "127.0.0.1", "::1"].includes(o.hostname) && o.protocol !== "https:")
    throw new Error("Remote Ollama must use HTTPS. For local testing, use http://localhost:11434");
  return o.origin;
}
class S extends Error {
  constructor(o) {
    super(o), this.name = "ModelUnavailableError";
  }
}
const b = /* @__PURE__ */ new Set(["model_not_found", "model_decommissioned"]), I = async (e) => await e.json().catch(() => ({})) ?? {};
async function L(e) {
  const { error: o } = await I(e), t = (o == null ? void 0 : o.message) ?? `HTTP ${e.status}`;
  return e.status === 404 || typeof (o == null ? void 0 : o.code) == "string" && b.has(o.code) ? new S(t) : new Error(t);
}
const k = 1e4, C = /audio|babbage|codex|computer-use|customtools|dall-e|davinci|deep-research|embed|exp\b|guard|image|live|moderation|orpheus|preview|realtime|robotics|search|sora|transcribe|tts|turbo-instruct|whisper/, h = 8192, g = /^(astra|fable|opus|pro|ultra|max)$/, f = /^(lite|nano|mini|instant|flash|haiku|luna|small)$/, R = /^(sol|sonnet|terra|turbo|versatile)$/;
async function d(e, o, t) {
  const r = await _(e, { method: "GET", headers: o }, t, k);
  if (!r.ok)
    throw await L(r);
  return r.json();
}
const p = (e, o) => {
  const t = e == null ? void 0 : e[o];
  return Array.isArray(t) ? t : [];
};
async function N(e, o) {
  switch (e.provider) {
    case "gemini": {
      const t = await d("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000", { "x-goog-api-key": e.apiKey }, o);
      return p(t, "models").filter((r) => {
        var n;
        return (n = r.supportedGenerationMethods) == null ? void 0 : n.includes("generateContent");
      }).map((r) => r.name.replace(/^models\//, "")).filter((r) => r.startsWith("gemini-") && /\d/.test(r));
    }
    case "anthropic": {
      const t = await d("https://api.anthropic.com/v1/models?limit=1000", {
        "x-api-key": e.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      }, o);
      return p(t, "data").map((r) => r.id);
    }
    case "openai":
    case "groq": {
      const t = e.provider === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1", r = await d(`${t}/models`, { Authorization: `Bearer ${e.apiKey}` }, o), n = p(r, "data").filter((s) => s.active !== !1 && (s.context_window ?? h) >= h).map((s) => s.id);
      return e.provider === "openai" ? n.filter((s) => s.startsWith("gpt-")) : n;
    }
    case "ollama": {
      const t = await d(`${O(e.ollamaUrl)}/api/tags`, {}, o);
      return p(t, "models").map((r) => r.name);
    }
  }
}
function m(e) {
  const o = [], t = /* @__PURE__ */ new Set(), r = e.toLowerCase().replace(/:latest$|-\d{4}-\d{2}-\d{2}$/, "").replace(/(^|[-/])([a-z]{2,})(?=\d)/g, "$1$2-");
  for (const n of r.split(/[-/:_]/))
    /^\d+(\.\d+)*o?$/.test(n) ? /^\d{3,}$/.test(n) || o.push(...n.replace("o", "").split(".").map(Number)) : n && t.add(n);
  return { version: o, words: t };
}
function v(e, o) {
  for (let t = 0; t < Math.max(e.length, o.length); t++) {
    const r = (e[t] ?? 0) - (o[t] ?? 0);
    if (r !== 0)
      return r;
  }
  return 0;
}
const l = (e, o) => [...e.words].some((t) => o.test(t)), $ = (e, o) => e === o ? 0 : e - o, y = (e) => l(e, f) ? 2 : l(e, R) ? 1 : 0;
function D(e, o) {
  const t = [...e.words].filter((r) => o.words.has(r)).length;
  return t === 0 ? 1 / 0 : e.words.size + o.words.size - 2 * t;
}
function z(e, o, t = []) {
  const r = m(e), n = (a) => Number(l(r, f) && !l(a, f)), s = (a) => t.includes(a) ? t.indexOf(a) : t.length;
  return o.filter((a) => a !== e).map((a) => ({ id: a, model: m(a) })).map((a) => ({ ...a, distance: D(r, a.model) })).filter(({ model: a }) => l(r, g) || !l(a, g)).sort((a, i) => +(a.distance === 1 / 0) - +(i.distance === 1 / 0) || n(a.model) - n(i.model) || $(a.distance, i.distance) || (a.distance === 1 / 0 ? s(a.id) - s(i.id) : 0) || y(i.model) - y(a.model) || v(i.model.version, a.model.version) || a.id.length - i.id.length).map(({ id: a }) => a);
}
async function F(e, o) {
  const r = (await N(e, o)).filter((n) => !(e.provider === "ollama" ? /embed/ : C).test(n));
  return [...new Set(r)].sort((n, s) => v(m(s).version, m(n).version) || n.localeCompare(s));
}
function Y(e, o) {
  return e === "ollama" || o.trim().length >= 20;
}
const u = {
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    free: !1,
    defaultModel: "gemini-3.5-flash-lite",
    placeholder: "AIza...",
    infoUrl: "https://aistudio.google.com/app/apikey",
    infoText: "Get a free key from Google AI Studio"
  },
  groq: {
    id: "groq",
    name: "Groq",
    free: !0,
    defaultModel: "openai/gpt-oss-20b",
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
    defaultModel: "gpt-6-luna",
    placeholder: "sk-...",
    infoUrl: "https://platform.openai.com/api-keys",
    infoText: "Get a key from the OpenAI Platform"
  }
};
function G(e) {
  return Object.hasOwn(u, e);
}
const K = {
  gemini: ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
  groq: ["openai/gpt-oss-20b", "openai/gpt-oss-120b"],
  ollama: ["llama3.2", "llama3.1", "mistral", "qwen2.5"],
  anthropic: ["claude-haiku-4-5-20251001", "claude-haiku-5-5", "claude-sonnet-5-6", "claude-opus-4-8"],
  openai: ["gpt-6-luna"]
};
function x(e) {
  const o = K[e], t = u[e].defaultModel;
  return o.includes(t) ? o : [t, ...o];
}
const w = {
  config: "aiConfig"
}, c = "http://localhost:11434";
function T(e) {
  if (typeof localStorage < "u")
    return localStorage;
  throw new Error("No storage available: pass a ConfigStorage explicitly outside a browser.");
}
function P(e) {
  if (typeof e != "object" || e === null)
    return null;
  const { provider: o, model: t, apiKeys: r } = e;
  if (typeof o != "string" || !G(o))
    return null;
  const n = Array.isArray(r) ? r.filter((a) => typeof a == "string" && a.trim().length > 0).map((a) => a.trim()) : [], s = typeof t == "string" && t.trim() ? t.trim() : u[o].defaultModel;
  return { provider: o, model: s, apiKeys: n };
}
function q(e, o = w) {
  const r = T().getItem(o.config);
  if (!r)
    return { providers: [], ollamaUrl: c };
  let n;
  try {
    n = JSON.parse(r);
  } catch {
    return { providers: [], ollamaUrl: c };
  }
  if (typeof n != "object" || n === null)
    return { providers: [], ollamaUrl: c };
  const { providers: s, ollamaUrl: a } = n, i = Array.isArray(s) ? s.map(P).filter((M) => M !== null) : [], E = typeof a == "string" && a.trim() ? a.trim() : c;
  return { providers: i, ollamaUrl: E };
}
function j(e, o, t = w) {
  const r = T(), n = {
    providers: e.providers.map((s) => ({
      provider: s.provider,
      model: s.model.trim(),
      apiKeys: s.apiKeys.map((a) => a.trim()).filter((a) => a.length > 0)
    })),
    ollamaUrl: e.ollamaUrl.trim() || c
  };
  r.setItem(t.config, JSON.stringify(n));
}
function H(e) {
  return e.providers.some((o) => o.provider === "ollama" || o.apiKeys.length > 0);
}
function W(e) {
  const o = q(void 0, e);
  return {
    ...o,
    providers: o.providers.map(
      (t) => t.provider === "ollama" || x(t.provider).includes(t.model) ? t : { ...t, model: u[t.provider].defaultModel }
    )
  };
}
export {
  S as M,
  u as P,
  K as a,
  W as b,
  T as c,
  Y as d,
  _ as f,
  H as i,
  F as l,
  x as m,
  L as p,
  z as r,
  j as s,
  O as v
};
