var S = Object.defineProperty;
var $ = (t, e, o) => e in t ? S(t, e, { enumerable: !0, configurable: !0, writable: !0, value: o }) : t[e] = o;
var d = (t, e, o) => $(t, typeof e != "symbol" ? e + "" : e, o);
import { P as k, s as x, i as M, l as U } from "./chunk-currentConfig.js";
const O = 6e4, w = 600;
function j(t, e = O) {
  const o = AbortSignal.timeout(e);
  return t ? AbortSignal.any([t, o]) : o;
}
function I(t) {
  return t === 429 || t >= 500 && t < 600;
}
async function m(t, e, o, n = O) {
  for (let r = 0; ; r++)
    try {
      const a = await fetch(t, { ...e, signal: j(o, n) });
      if (r === 0 && I(a.status)) {
        await new Promise((s) => setTimeout(s, w));
        continue;
      }
      return a;
    } catch (a) {
      if (o != null && o.aborted || r > 0)
        throw a;
      await new Promise((s) => setTimeout(s, w));
    }
}
function P(t) {
  let e;
  try {
    e = new URL(t);
  } catch (n) {
    throw new Error(`Invalid Ollama URL: ${n.message}`, { cause: n });
  }
  if (!["localhost", "127.0.0.1", "::1"].includes(e.hostname) && e.protocol !== "https:")
    throw new Error("Remote Ollama must use HTTPS. For local testing, use http://localhost:11434");
  return e.origin;
}
async function f(t) {
  var n;
  const e = await t.json().catch(() => ({}));
  return ((n = e == null ? void 0 : e.error) == null ? void 0 : n.message) ?? `HTTP ${t.status}`;
}
const C = 1024, N = "https://api.anthropic.com/v1/messages";
function R(t) {
  return t.filter((e) => e.role !== "system").map((e) => ({ role: e.role, content: e.content }));
}
function K(t, e) {
  var o;
  return e ?? ((o = t.find((n) => n.role === "system")) == null ? void 0 : o.content);
}
function L(t, e, o, n) {
  const r = K(e, o.systemInstruction);
  return {
    model: t.model,
    max_tokens: o.maxTokens ?? C,
    ...r ? { system: r } : {},
    messages: R(e)
  };
}
function B(t) {
  return {
    "Content-Type": "application/json",
    "x-api-key": t.apiKey,
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true"
  };
}
async function q(t, e, o = {}) {
  var a, s;
  const n = await m(N, { method: "POST", headers: B(t), body: JSON.stringify(L(t, e, o)) }, o.signal);
  if (!n.ok)
    throw new Error(await f(n));
  return ((s = (a = (await n.json()).content) == null ? void 0 : a[0]) == null ? void 0 : s.text) ?? "";
}
const D = 1024;
function F(t) {
  return t.filter((e) => e.role !== "system").map((e) => ({ role: e.role === "assistant" ? "model" : "user", parts: [{ text: e.content }] }));
}
function G(t, e) {
  var o;
  return e ?? ((o = t.find((n) => n.role === "system")) == null ? void 0 : o.content);
}
function H(t, e) {
  const o = G(t, e.systemInstruction);
  return {
    contents: F(t),
    generationConfig: {
      maxOutputTokens: e.maxTokens ?? D,
      ...e.jsonMode ? { responseMimeType: "application/json" } : {}
    },
    ...o ? { systemInstruction: { parts: [{ text: o }] } } : {}
  };
}
async function J(t, e, o = {}) {
  var s, i, c, u, y;
  const n = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(t.model)}:generateContent`, r = await m(n, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": t.apiKey },
    body: JSON.stringify(H(e, o))
  }, o.signal);
  if (!r.ok)
    throw new Error(await f(r));
  return ((y = (u = (c = (i = (s = (await r.json()).candidates) == null ? void 0 : s[0]) == null ? void 0 : i.content) == null ? void 0 : c.parts) == null ? void 0 : u[0]) == null ? void 0 : y.text) ?? "";
}
const X = 1024;
function z(t, e) {
  return [...!t.some((r) => r.role === "system") && e ? [{ role: "system", content: e }] : [], ...t.map((r) => ({ role: r.role, content: r.content }))];
}
function Y(t, e, o, n) {
  return {
    model: t.model,
    messages: z(e, o.systemInstruction),
    stream: n,
    options: { num_predict: o.maxTokens ?? X }
  };
}
async function V(t, e, o = {}) {
  var s;
  const n = P(t.ollamaUrl), r = await m(`${n}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Y(t, e, o, !1))
  }, o.signal);
  if (!r.ok)
    throw new Error(`Ollama error: HTTP ${r.status}. Is Ollama running?`);
  return ((s = (await r.json()).message) == null ? void 0 : s.content) ?? "";
}
const W = 1024, Q = {
  openai: "https://api.openai.com/v1/chat/completions",
  groq: "https://api.groq.com/openai/v1/chat/completions"
};
function Z(t, e) {
  return [...!t.some((r) => r.role === "system") && e ? [{ role: "system", content: e }] : [], ...t.map((r) => ({ role: r.role, content: r.content }))];
}
function tt(t, e, o, n) {
  return {
    model: t.model,
    max_tokens: o.maxTokens ?? W,
    messages: Z(e, o.systemInstruction),
    ...o.jsonMode ? { response_format: { type: "json_object" } } : {}
  };
}
async function et(t, e, o, n, r) {
  const a = await m(Q[t], {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${e.apiKey}` },
    body: JSON.stringify(tt(e, o, n))
  }, n.signal);
  if (!a.ok)
    throw new Error(await f(a));
  return a;
}
async function ot(t, e, o, n = {}) {
  var s, i, c;
  return ((c = (i = (s = (await (await et(t, e, o, n)).json()).choices) == null ? void 0 : s[0]) == null ? void 0 : i.message) == null ? void 0 : c.content) ?? "";
}
class b extends Error {
  constructor() {
    super("No AI provider is configured — add a provider and key (or Ollama) in AI settings."), this.name = "NoProviderConfiguredError";
  }
}
class h extends Error {
  constructor(o) {
    super(`All configured AI providers failed: ${o.map((n) => `${n.provider} (${n.error})`).join("; ")}`);
    d(this, "attempts");
    this.name = "AllProvidersExhaustedError", this.attempts = o;
  }
}
function nt(t) {
  const e = [];
  for (const o of t.providers) {
    if (o.provider === "ollama") {
      e.push({ provider: "ollama", model: o.model, apiKey: "", ollamaUrl: t.ollamaUrl });
      continue;
    }
    for (const n of o.apiKeys)
      n && e.push({ provider: o.provider, model: o.model, apiKey: n, ollamaUrl: t.ollamaUrl });
  }
  return e;
}
function rt(t) {
  return typeof t == "string" ? [{ role: "user", content: t }] : t;
}
function st(t, e, o) {
  switch (t.provider) {
    case "gemini":
      return J(t, e, o);
    case "anthropic":
      return q(t, e, o);
    case "ollama":
      return V(t, e, o);
    case "openai":
    case "groq":
      return ot(t.provider, t, e, o);
  }
}
async function g(t, e, o = {}) {
  const n = nt(t);
  if (n.length === 0)
    throw new b();
  const r = rt(e), a = [];
  for (const s of n)
    try {
      return await st(s, r, o);
    } catch (i) {
      a.push({ provider: s.provider, error: i.message });
    }
  throw new h(a);
}
const at = /no longer available|not found|does not exist|decommission|deprecat|retired|unknown model|invalid model|not supported/i;
function it(t) {
  return at.test(t);
}
function v(t) {
  var e;
  return (((e = /(\d+(?:\.\d+)*)/.exec(t)) == null ? void 0 : e[1]) ?? "0").split(".").map(Number);
}
function ct(t) {
  return [...t].sort((e, o) => {
    const [n, r] = [v(e), v(o)];
    for (let a = 0; a < Math.max(n.length, r.length); a++) {
      const s = (r[a] ?? 0) - (n[a] ?? 0);
      if (s !== 0) return s;
    }
    return 0;
  });
}
function ut(t, e) {
  const o = (n) => ct(e.filter((r) => n.test(r)))[0] ?? null;
  switch (t) {
    case "gemini":
      return o(/^gemini-\d+(\.\d+)?-flash$/) ?? o(/^gemini-\d+(\.\d+)?-flash-lite$/);
    case "openai":
      return o(/^gpt-\d+(\.\d+)?-mini$/);
    case "anthropic":
      return e.find((n) => /^claude-haiku-/.test(n)) ?? null;
    case "groq":
      return o(/^openai\/gpt-oss-120b$/) ?? o(/^openai\/gpt-oss-20b$/) ?? o(/^llama-[\d.]+-.*-(versatile|instant)$/);
    default:
      return null;
  }
}
async function lt(t, e, o = fetch) {
  switch (t) {
    case "gemini": {
      const n = await o(
        `https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(e)}`
      );
      return ((await p(n)).models ?? []).filter((a) => {
        var s;
        return (s = a.supportedGenerationMethods) == null ? void 0 : s.includes("generateContent");
      }).map((a) => a.name.replace(/^models\//, ""));
    }
    case "anthropic": {
      const n = await o("https://api.anthropic.com/v1/models?limit=100", {
        headers: {
          "x-api-key": e,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        }
      });
      return T(await p(n));
    }
    case "openai":
    case "groq": {
      const r = await o(`${t === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1"}/models`, {
        headers: { Authorization: `Bearer ${e}` }
      });
      return T(await p(r));
    }
    default:
      return [];
  }
}
async function p(t) {
  if (!t.ok) throw new Error(`model list ${t.status}`);
  return t.json();
}
function T(t) {
  return (t.data ?? []).flatMap((o) => typeof o.id == "string" ? [o.id] : []);
}
async function mt(t, e, o = fetch) {
  let n = !1;
  const r = await Promise.all(
    t.providers.map(async (s) => {
      const i = s.apiKeys[0];
      if (s.provider === "ollama" || !i) return s;
      try {
        const c = await lt(s.provider, i, o);
        if (c.includes(s.model)) return s;
        const u = ut(s.provider, c) ?? k[s.provider].defaultModel;
        return u === s.model ? s : (n = !0, { ...s, model: u });
      } catch {
        return s;
      }
    })
  );
  if (!n) return null;
  const a = { ...t, providers: r };
  return x(a, void 0, e), a;
}
const E = { config: "pasuk-leshem:ai-config" }, dt = 500;
class l extends Error {
  constructor(o, n) {
    super(n);
    d(this, "code");
    this.name = "BrowserAiError", this.code = o;
  }
}
function pt(t) {
  if (typeof t != "object" || t === null) return !1;
  const { role: e, content: o } = t;
  return (e === "user" || e === "assistant") && typeof o == "string";
}
function ft(t) {
  if (typeof t == "object" && t !== null) {
    const { system: e, messages: o } = t;
    if (typeof e == "string" && Array.isArray(o) && o.every(pt))
      return { system: e, messages: o };
  }
  throw new l("invalid_prompt", "The server returned an unexpected chat prompt.");
}
function A(t) {
  return t instanceof l ? t : t instanceof b ? new l("no_credential", t.message) : t instanceof h ? new l("all_providers_exhausted", t.message) : new l("provider_error", t instanceof Error ? t.message : String(t));
}
function ht(t, e) {
  return {
    hasOwnKey: () => M(t()),
    async complete(o) {
      const { system: n, messages: r } = ft(o), a = { systemInstruction: n, maxTokens: dt };
      try {
        return await g(t(), r, a);
      } catch (s) {
        if (e && s instanceof h && it(s.message)) {
          const i = await e(t());
          if (i)
            try {
              return await g(i, r, a);
            } catch (c) {
              throw A(c);
            }
        }
        throw A(s);
      }
    }
  };
}
const _ = ht(
  () => U(E),
  (t) => mt(t, E)
);
function gt() {
  return _.hasOwnKey();
}
function vt(t) {
  return _.complete(t);
}
export {
  l as BrowserAiError,
  vt as completeAnalysis,
  ht as createBrowserAi,
  gt as hasOwnKey
};
