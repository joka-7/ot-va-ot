function A(e, t = 6e4) {
  const o = AbortSignal.timeout(t);
  return e ? AbortSignal.any([e, o]) : o;
}
function U(e) {
  return e === 429 || e >= 500 && e < 600;
}
async function _(e, t, o, a = 6e4) {
  for (let n = 0; ; n++)
    try {
      const s = await fetch(e, { ...t, signal: A(o, a) });
      if (n === 0 && U(s.status)) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      return s;
    } catch (s) {
      if (o != null && o.aborted || n > 0)
        throw s;
      await new Promise((r) => setTimeout(r, 600));
    }
}
function O(e) {
  let t;
  try {
    t = new URL(e);
  } catch (a) {
    throw new Error(`Invalid Ollama URL: ${a.message}`, { cause: a });
  }
  if (!["localhost", "127.0.0.1", "::1"].includes(t.hostname) && t.protocol !== "https:")
    throw new Error("Remote Ollama must use HTTPS. For local testing, use http://localhost:11434");
  return t.origin;
}
class S extends Error {
  constructor(t) {
    super(t), this.name = "ModelUnavailableError";
  }
}
const b = /* @__PURE__ */ new Set(["model_not_found", "model_decommissioned"]), I = async (e) => await e.json().catch(() => ({})) ?? {};
async function L(e) {
  const { error: t } = await I(e), o = (t == null ? void 0 : t.message) ?? `HTTP ${e.status}`;
  return e.status === 404 || typeof (t == null ? void 0 : t.code) == "string" && b.has(t.code) ? new S(o) : new Error(o);
}
const k = 1e4, R = /audio|babbage|codex|computer-use|customtools|dall-e|davinci|deep-research|embed|exp\b|guard|image|live|moderation|orpheus|preview|realtime|robotics|search|sora|transcribe|tts|turbo-instruct|whisper/, h = 8192, g = /^(astra|fable|opus|pro|ultra|max)$/, u = /^(lite|nano|mini|instant|flash|haiku|luna|small)$/, C = /^(sol|sonnet|terra|turbo|versatile)$/;
async function d(e, t, o) {
  const a = await _(e, { method: "GET", headers: t }, o, k);
  if (!a.ok)
    throw await L(a);
  return a.json();
}
const p = (e, t) => {
  const o = e == null ? void 0 : e[t];
  return Array.isArray(o) ? o : [];
};
async function N(e, t) {
  switch (e.provider) {
    case "gemini": {
      const o = await d("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000", { "x-goog-api-key": e.apiKey }, t);
      return p(o, "models").filter((a) => {
        var n;
        return (n = a.supportedGenerationMethods) == null ? void 0 : n.includes("generateContent");
      }).map((a) => a.name.replace(/^models\//, "")).filter((a) => a.startsWith("gemini-") && /\d/.test(a));
    }
    case "anthropic": {
      const o = await d("https://api.anthropic.com/v1/models?limit=1000", {
        "x-api-key": e.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      }, t);
      return p(o, "data").map((a) => a.id);
    }
    case "openai":
    case "groq": {
      const o = e.provider === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1", a = await d(`${o}/models`, { Authorization: `Bearer ${e.apiKey}` }, t), n = p(a, "data").filter((s) => s.active !== !1 && (s.context_window ?? h) >= h).map((s) => s.id);
      return e.provider === "openai" ? n.filter((s) => s.startsWith("gpt-")) : n;
    }
    case "ollama": {
      const o = await d(`${O(e.ollamaUrl)}/api/tags`, {}, t);
      return p(o, "models").map((a) => a.name);
    }
  }
}
function m(e) {
  const t = [], o = /* @__PURE__ */ new Set(), a = e.toLowerCase().replace(/:latest$|-\d{4}-\d{2}-\d{2}$/, "").replace(/(^|[-/])([a-z]{2,})(?=\d)/g, "$1$2-");
  for (const n of a.split(/[-/:_]/))
    /^\d+(\.\d+)*o?$/.test(n) ? /^\d{3,}$/.test(n) || t.push(...n.replace("o", "").split(".").map(Number)) : n && o.add(n);
  return { version: t, words: o };
}
function v(e, t) {
  for (let o = 0; o < Math.max(e.length, t.length); o++) {
    const a = (e[o] ?? 0) - (t[o] ?? 0);
    if (a !== 0)
      return a;
  }
  return 0;
}
const l = (e, t) => [...e.words].some((o) => t.test(o)), $ = (e, t) => e === t ? 0 : e - t, y = (e) => l(e, u) ? 2 : l(e, C) ? 1 : 0;
function D(e, t) {
  const o = [...e.words].filter((a) => t.words.has(a)).length;
  return o === 0 ? 1 / 0 : e.words.size + t.words.size - 2 * o;
}
function P(e, t, o = []) {
  const a = m(e), n = (r) => Number(l(a, u) && !l(r, u)), s = (r) => o.includes(r) ? o.indexOf(r) : o.length;
  return t.filter((r) => r !== e).map((r) => ({ id: r, model: m(r) })).map((r) => ({ ...r, distance: D(a, r.model) })).filter(({ model: r }) => l(a, g) || !l(r, g)).sort((r, i) => +(r.distance === 1 / 0) - +(i.distance === 1 / 0) || n(r.model) - n(i.model) || $(r.distance, i.distance) || (r.distance === 1 / 0 ? s(r.id) - s(i.id) : 0) || y(i.model) - y(r.model) || v(i.model.version, r.model.version) || r.id.length - i.id.length).map(({ id: r }) => r);
}
async function q(e, t) {
  const a = (await N(e, t)).filter((n) => !(e.provider === "ollama" ? /embed/ : R).test(n));
  return [...new Set(a)].sort((n, s) => v(m(s).version, m(n).version) || n.localeCompare(s));
}
function z(e, { provider: t, from: o, to: a }) {
  return {
    ...e,
    providers: e.providers.map((n) => n.provider === t && n.model === o ? { ...n, model: a } : n)
  };
}
function F(e, t) {
  return e === "ollama" || t.trim().length >= 20;
}
const f = {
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
  return Object.hasOwn(f, e);
}
const K = {
  gemini: ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
  groq: ["openai/gpt-oss-20b", "openai/gpt-oss-120b"],
  ollama: ["llama3.2", "llama3.1", "mistral", "qwen2.5"],
  anthropic: ["claude-haiku-4-5-20251001", "claude-haiku-5-5", "claude-sonnet-5-6", "claude-opus-4-8"],
  openai: ["gpt-6-luna"]
};
function Y(e) {
  const t = K[e], o = f[e].defaultModel;
  return t.includes(o) ? t : [o, ...t];
}
const w = {
  config: "aiConfig"
}, c = "http://localhost:11434";
function T(e) {
  if (typeof localStorage < "u")
    return localStorage;
  throw new Error("No storage available: pass a ConfigStorage explicitly outside a browser.");
}
function x(e) {
  if (typeof e != "object" || e === null)
    return null;
  const { provider: t, model: o, apiKeys: a } = e;
  if (typeof t != "string" || !G(t))
    return null;
  const n = Array.isArray(a) ? a.filter((r) => typeof r == "string" && r.trim().length > 0).map((r) => r.trim()) : [], s = typeof o == "string" && o.trim() ? o.trim() : f[t].defaultModel;
  return { provider: t, model: s, apiKeys: n };
}
function j(e, t = w) {
  const a = T().getItem(t.config);
  if (!a)
    return { providers: [], ollamaUrl: c };
  let n;
  try {
    n = JSON.parse(a);
  } catch {
    return { providers: [], ollamaUrl: c };
  }
  if (typeof n != "object" || n === null)
    return { providers: [], ollamaUrl: c };
  const { providers: s, ollamaUrl: r } = n, i = Array.isArray(s) ? s.map(x).filter((M) => M !== null) : [], E = typeof r == "string" && r.trim() ? r.trim() : c;
  return { providers: i, ollamaUrl: E };
}
function H(e, t, o = w) {
  const a = T(), n = {
    providers: e.providers.map((s) => ({
      provider: s.provider,
      model: s.model.trim(),
      apiKeys: s.apiKeys.map((r) => r.trim()).filter((r) => r.length > 0)
    })),
    ollamaUrl: e.ollamaUrl.trim() || c
  };
  a.setItem(o.config, JSON.stringify(n));
}
function W(e) {
  return e.providers.some((t) => t.provider === "ollama" || t.apiKeys.length > 0);
}
export {
  S as M,
  f as P,
  K as a,
  z as b,
  j as c,
  T as d,
  F as e,
  _ as f,
  W as i,
  q as l,
  Y as m,
  L as p,
  P as r,
  H as s,
  O as v
};
