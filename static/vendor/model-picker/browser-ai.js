var _ = Object.defineProperty;
var $ = (e, t, n) => t in e ? _(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var p = (e, t, n) => $(e, typeof t != "symbol" ? t + "" : t, n);
import { M as h, l as M, r as S, a as k, f as d, p as y, v as j, P as N, s as I, i as C, b as P } from "./chunk-currentConfig.js";
const U = 3;
async function K(e, t, n) {
  var r, o;
  try {
    return { value: await n(e), candidate: e };
  } catch (a) {
    if (!(a instanceof h) || (r = t.signal) != null && r.aborted)
      throw a;
    const s = await M(e, t.signal).catch(() => {
      throw a;
    }), i = S(e.model, s, k[e.provider]);
    for (const c of i.slice(0, U)) {
      const l = { ...e, model: c };
      try {
        const u = await n(l);
        return (o = t.onModelReplaced) == null || o.call(t, { provider: e.provider, from: e.model, to: c }), { value: u, candidate: l };
      } catch (u) {
        if (!(u instanceof h))
          throw u;
      }
    }
    throw a;
  }
}
const R = 4096, B = "https://api.anthropic.com/v1/messages";
function D({ content: e, images: t = [] }) {
  return t.length ? [
    ...t.map(({ mimeType: n, data: r }) => ({ type: "image", source: { type: "base64", media_type: n, data: r } })),
    ...e ? [{ type: "text", text: e }] : []
  ] : e;
}
function L(e) {
  return e.filter((t) => t.role !== "system").map((t) => ({ role: t.role, content: D(t) }));
}
function q(e, t) {
  var n;
  return t ?? ((n = e.find((r) => r.role === "system")) == null ? void 0 : n.content);
}
function F(e, t, n, r) {
  const o = q(t, n.systemInstruction);
  return {
    model: e.model,
    max_tokens: n.maxTokens ?? R,
    ...o ? { system: o } : {},
    messages: L(t)
  };
}
function J(e) {
  return {
    "Content-Type": "application/json",
    "x-api-key": e.apiKey,
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true"
  };
}
const X = (e) => e.filter((t) => t.type === "text").map((t) => t.text ?? "").join("");
async function G(e, t, n = {}) {
  const r = await d(B, { method: "POST", headers: J(e), body: JSON.stringify(F(e, t, n)) }, n.signal, n.timeoutMs);
  if (!r.ok)
    throw await y(r);
  const o = await r.json();
  return X(o.content ?? []);
}
const z = 1024;
function W({ content: e, images: t = [] }) {
  return [
    ...t.map(({ mimeType: n, data: r }) => ({ inlineData: { mimeType: n, data: r } })),
    ...e || !t.length ? [{ text: e }] : []
  ];
}
function H(e) {
  return e.filter((t) => t.role !== "system").map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: W(t) }));
}
function V(e, t) {
  var n;
  return t ?? ((n = e.find((r) => r.role === "system")) == null ? void 0 : n.content);
}
function Y(e, t) {
  const n = V(e, t.systemInstruction);
  return {
    contents: H(e),
    generationConfig: {
      maxOutputTokens: t.maxTokens ?? z,
      ...t.jsonMode ? { responseMimeType: "application/json" } : {}
    },
    ...n ? { systemInstruction: { parts: [{ text: n }] } } : {}
  };
}
async function Q(e, t, n = {}) {
  var s, i, c, l, u;
  const r = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(e.model)}:generateContent`, o = await d(r, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": e.apiKey },
    body: JSON.stringify(Y(t, n))
  }, n.signal, n.timeoutMs);
  if (!o.ok)
    throw await y(o);
  return ((u = (l = (c = (i = (s = (await o.json()).candidates) == null ? void 0 : s[0]) == null ? void 0 : i.content) == null ? void 0 : c.parts) == null ? void 0 : l[0]) == null ? void 0 : u.text) ?? "";
}
const Z = 1024;
function ee({ role: e, content: t, images: n = [] }) {
  return { role: e, content: t, ...n.length ? { images: n.map((r) => r.data) } : {} };
}
function te(e, t) {
  return [...!e.some((o) => o.role === "system") && t ? [{ role: "system", content: t }] : [], ...e.map(ee)];
}
function ne(e, t, n, r) {
  return {
    model: e.model,
    messages: te(t, n.systemInstruction),
    stream: r,
    options: { num_predict: n.maxTokens ?? Z }
  };
}
function b(e, t) {
  return e.status === 404 ? new h(`Ollama has no model named ${t} installed`) : new Error(`Ollama error: HTTP ${e.status}. Is Ollama running?`);
}
async function re(e, t, n, r) {
  if (!n.some((s) => {
    var i;
    return "images" in s && ((i = s.images) == null ? void 0 : i.length);
  }))
    return;
  const o = await d(`${e}/api/show`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: t.model })
  }, r.signal, r.timeoutMs);
  if (!o.ok)
    throw b(o, t.model);
  const { capabilities: a } = await o.json();
  if (Array.isArray(a) && !a.includes("vision"))
    throw new Error(`Ollama model ${t.model} can't read images`);
}
async function oe(e, t, n = {}) {
  var s;
  const r = j(e.ollamaUrl);
  await re(r, e, t, n);
  const o = await d(`${r}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ne(e, t, n, !1))
  }, n.signal, n.timeoutMs);
  if (!o.ok)
    throw b(o, e.model);
  return ((s = (await o.json()).message) == null ? void 0 : s.content) ?? "";
}
const se = 1024, ae = {
  openai: "https://api.openai.com/v1/chat/completions",
  groq: "https://api.groq.com/openai/v1/chat/completions"
};
function ie({ content: e, images: t = [] }) {
  return t.length ? [
    ...t.map(({ mimeType: n, data: r }) => ({ type: "image_url", image_url: { url: `data:${n};base64,${r}` } })),
    ...e ? [{ type: "text", text: e }] : []
  ] : e;
}
function ce(e, t) {
  return [...!e.some((o) => o.role === "system") && t ? [{ role: "system", content: t }] : [], ...e.map((o) => ({ role: o.role, content: ie(o) }))];
}
const le = (e, t) => ({
  [e === "openai" ? "max_completion_tokens" : "max_tokens"]: t.maxTokens ?? se
}), ue = ({ provider: e, model: t }) => e === "openai" && t.endsWith("-luna") ? { reasoning_effort: "none" } : {};
function me(e, t, n, r) {
  return {
    model: e.model,
    ...le(e.provider, n),
    ...ue(e),
    messages: ce(t, n.systemInstruction),
    ...n.jsonMode ? { response_format: { type: "json_object" } } : {}
  };
}
async function de(e, t, n, r, o) {
  const a = await d(ae[e], {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${t.apiKey}` },
    body: JSON.stringify(me(t, n, r))
  }, r.signal, r.timeoutMs);
  if (!a.ok)
    throw await y(a);
  return a;
}
async function pe(e, t, n, r = {}) {
  var s, i, c;
  return ((c = (i = (s = (await (await de(e, t, n, r)).json()).choices) == null ? void 0 : s[0]) == null ? void 0 : i.message) == null ? void 0 : c.content) ?? "";
}
class x extends Error {
  constructor() {
    super("No AI provider is configured — add a provider and key (or Ollama) in AI settings."), this.name = "NoProviderConfiguredError";
  }
}
class w extends Error {
  constructor(n) {
    super(`All configured AI providers failed: ${n.map((r) => `${r.provider} (${r.error})`).join("; ")}`);
    p(this, "attempts");
    this.name = "AllProvidersExhaustedError", this.attempts = n;
  }
}
function fe(e) {
  const t = [];
  for (const n of e.providers) {
    if (n.provider === "ollama") {
      t.push({ provider: "ollama", model: n.model, apiKey: "", ollamaUrl: e.ollamaUrl });
      continue;
    }
    for (const r of n.apiKeys)
      r && t.push({ provider: n.provider, model: n.model, apiKey: r, ollamaUrl: e.ollamaUrl });
  }
  return t;
}
function he(e) {
  return typeof e == "string" ? [{ role: "user", content: e }] : e;
}
function ye(e, t, n) {
  switch (e.provider) {
    case "gemini":
      return Q(e, t, n);
    case "anthropic":
      return G(e, t, n);
    case "ollama":
      return oe(e, t, n);
    case "openai":
    case "groq":
      return pe(e.provider, e, t, n);
  }
}
async function g(e, t, n = {}) {
  const r = fe(e);
  if (r.length === 0)
    throw new x();
  const o = he(t), a = [];
  for (const s of r)
    try {
      const { value: i } = await K(s, n, (c) => ye(c, o, n));
      return i;
    } catch (i) {
      a.push({ provider: s.provider, error: i.message });
    }
  throw new w(a);
}
const we = /no longer available|not found|does not exist|decommission|deprecat|retired|unknown model|invalid model|not supported/i;
function ge(e) {
  return we.test(e);
}
function v(e) {
  var t;
  return (((t = /(\d+(?:\.\d+)*)/.exec(e)) == null ? void 0 : t[1]) ?? "0").split(".").map(Number);
}
function ve(e) {
  return [...e].sort((t, n) => {
    const [r, o] = [v(t), v(n)];
    for (let a = 0; a < Math.max(r.length, o.length); a++) {
      const s = (o[a] ?? 0) - (r[a] ?? 0);
      if (s !== 0) return s;
    }
    return 0;
  });
}
function Oe(e, t) {
  const n = (r) => ve(t.filter((o) => r.test(o)))[0] ?? null;
  switch (e) {
    case "gemini":
      return n(/^gemini-\d+(\.\d+)?-flash$/) ?? n(/^gemini-\d+(\.\d+)?-flash-lite$/);
    case "openai":
      return n(/^gpt-\d+(\.\d+)?-mini$/);
    case "anthropic":
      return t.find((r) => /^claude-haiku-/.test(r)) ?? null;
    case "groq":
      return n(/^openai\/gpt-oss-120b$/) ?? n(/^openai\/gpt-oss-20b$/) ?? n(/^llama-[\d.]+-.*-(versatile|instant)$/);
    default:
      return null;
  }
}
async function Ae(e, t, n = fetch) {
  switch (e) {
    case "gemini": {
      const r = await n(
        `https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(t)}`
      );
      return ((await f(r)).models ?? []).filter((a) => {
        var s;
        return (s = a.supportedGenerationMethods) == null ? void 0 : s.includes("generateContent");
      }).map((a) => a.name.replace(/^models\//, ""));
    }
    case "anthropic": {
      const r = await n("https://api.anthropic.com/v1/models?limit=100", {
        headers: {
          "x-api-key": t,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        }
      });
      return O(await f(r));
    }
    case "openai":
    case "groq": {
      const o = await n(`${e === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1"}/models`, {
        headers: { Authorization: `Bearer ${t}` }
      });
      return O(await f(o));
    }
    default:
      return [];
  }
}
async function f(e) {
  if (!e.ok) throw new Error(`model list ${e.status}`);
  return e.json();
}
function O(e) {
  return (e.data ?? []).flatMap((n) => typeof n.id == "string" ? [n.id] : []);
}
async function Te(e, t, n = fetch) {
  let r = !1;
  const o = await Promise.all(
    e.providers.map(async (s) => {
      const i = s.apiKeys[0];
      if (s.provider === "ollama" || !i) return s;
      try {
        const c = await Ae(s.provider, i, n);
        if (c.includes(s.model)) return s;
        const l = Oe(s.provider, c) ?? N[s.provider].defaultModel;
        return l === s.model ? s : (r = !0, { ...s, model: l });
      } catch {
        return s;
      }
    })
  );
  if (!r) return null;
  const a = { ...e, providers: o };
  return I(a, void 0, t), a;
}
const A = { config: "pasuk-leshem:ai-config" }, be = 4e3;
class m extends Error {
  constructor(n, r) {
    super(r);
    p(this, "code");
    this.name = "BrowserAiError", this.code = n;
  }
}
function xe(e) {
  if (typeof e != "object" || e === null) return !1;
  const { role: t, content: n } = e;
  return (t === "user" || t === "assistant") && typeof n == "string";
}
function Ee(e) {
  if (typeof e == "object" && e !== null) {
    const { system: t, messages: n } = e;
    if (typeof t == "string" && Array.isArray(n) && n.every(xe))
      return { system: t, messages: n };
  }
  throw new m("invalid_prompt", "The server returned an unexpected chat prompt.");
}
function T(e) {
  return e instanceof m ? e : e instanceof x ? new m("no_credential", e.message) : e instanceof w ? new m("all_providers_exhausted", e.message) : new m("provider_error", e instanceof Error ? e.message : String(e));
}
function _e(e, t) {
  return {
    hasOwnKey: () => C(e()),
    async complete(n) {
      const { system: r, messages: o } = Ee(n), a = { systemInstruction: r, maxTokens: be };
      try {
        return await g(e(), o, a);
      } catch (s) {
        if (t && s instanceof w && ge(s.message)) {
          const i = await t(e());
          if (i)
            try {
              return await g(i, o, a);
            } catch (c) {
              throw T(c);
            }
        }
        throw T(s);
      }
    }
  };
}
const E = _e(
  () => P(A),
  (e) => Te(e, A)
);
function Se() {
  return E.hasOwnKey();
}
function ke(e) {
  return E.complete(e);
}
export {
  m as BrowserAiError,
  ke as completeAnalysis,
  _e as createBrowserAi,
  Se as hasOwnKey
};
