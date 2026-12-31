var M = Object.defineProperty;
var S = (e, t, n) => t in e ? M(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var p = (e, t, n) => S(e, typeof t != "symbol" ? t + "" : t, n);
import { M as y, l as $, r as j, a as C, f as m, p as w, v as N, P as I, s as A, i as P, b as U, c as K } from "./chunk-config.js";
const R = 3;
async function q(e, t, n) {
  var o, r;
  try {
    return { value: await n(e), candidate: e };
  } catch (a) {
    if (!(a instanceof y) || (o = t.signal) != null && o.aborted)
      throw a;
    const s = await $(e, t.signal).catch(() => {
      throw a;
    }), i = j(e.model, s, C[e.provider]);
    for (const c of i.slice(0, R)) {
      const l = { ...e, model: c };
      try {
        const u = await n(l);
        return (r = t.onModelReplaced) == null || r.call(t, { provider: e.provider, from: e.model, to: c }), { value: u, candidate: l };
      } catch (u) {
        if (!(u instanceof y))
          throw u;
      }
    }
    throw a;
  }
}
const B = 4096, D = "https://api.anthropic.com/v1/messages";
function L({ content: e, images: t = [] }) {
  return t.length ? [
    ...t.map(({ mimeType: n, data: o }) => ({ type: "image", source: { type: "base64", media_type: n, data: o } })),
    ...e ? [{ type: "text", text: e }] : []
  ] : e;
}
function F(e) {
  return e.filter((t) => t.role !== "system").map((t) => ({ role: t.role, content: L(t) }));
}
function J(e, t) {
  var n;
  return t ?? ((n = e.find((o) => o.role === "system")) == null ? void 0 : n.content);
}
function X(e, t, n, o) {
  const r = J(t, n.systemInstruction);
  return {
    model: e.model,
    max_tokens: n.maxTokens ?? B,
    ...r ? { system: r } : {},
    messages: F(t)
  };
}
function G(e) {
  return {
    "Content-Type": "application/json",
    "x-api-key": e.apiKey,
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true"
  };
}
const H = (e) => e.filter((t) => t.type === "text").map((t) => t.text ?? "").join("");
async function z(e, t, n = {}) {
  const o = await m(D, { method: "POST", headers: G(e), body: JSON.stringify(X(e, t, n)) }, n.signal, n.timeoutMs);
  if (!o.ok)
    throw await w(o);
  const r = await o.json();
  return H(r.content ?? []);
}
const W = 1024;
function V({ content: e, images: t = [] }) {
  return [
    ...t.map(({ mimeType: n, data: o }) => ({ inlineData: { mimeType: n, data: o } })),
    ...e || !t.length ? [{ text: e }] : []
  ];
}
function Y(e) {
  return e.filter((t) => t.role !== "system").map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: V(t) }));
}
function Q(e, t) {
  var n;
  return t ?? ((n = e.find((o) => o.role === "system")) == null ? void 0 : n.content);
}
function Z(e, t) {
  const n = Q(e, t.systemInstruction);
  return {
    contents: Y(e),
    generationConfig: {
      maxOutputTokens: t.maxTokens ?? W,
      ...t.jsonMode ? { responseMimeType: "application/json" } : {}
    },
    ...n ? { systemInstruction: { parts: [{ text: n }] } } : {}
  };
}
async function ee(e, t, n = {}) {
  var s, i, c, l, u;
  const o = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(e.model)}:generateContent`, r = await m(o, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": e.apiKey },
    body: JSON.stringify(Z(t, n))
  }, n.signal, n.timeoutMs);
  if (!r.ok)
    throw await w(r);
  return ((u = (l = (c = (i = (s = (await r.json()).candidates) == null ? void 0 : s[0]) == null ? void 0 : i.content) == null ? void 0 : c.parts) == null ? void 0 : l[0]) == null ? void 0 : u.text) ?? "";
}
const te = 1024;
function ne({ role: e, content: t, images: n = [] }) {
  return { role: e, content: t, ...n.length ? { images: n.map((o) => o.data) } : {} };
}
function oe(e, t) {
  return [...!e.some((r) => r.role === "system") && t ? [{ role: "system", content: t }] : [], ...e.map(ne)];
}
function re(e, t, n, o) {
  return {
    model: e.model,
    messages: oe(t, n.systemInstruction),
    stream: o,
    options: { num_predict: n.maxTokens ?? te }
  };
}
function E(e, t) {
  return e.status === 404 ? new y(`Ollama has no model named ${t} installed`) : new Error(`Ollama error: HTTP ${e.status}. Is Ollama running?`);
}
async function se(e, t, n, o) {
  if (!n.some((s) => {
    var i;
    return "images" in s && ((i = s.images) == null ? void 0 : i.length);
  }))
    return;
  const r = await m(`${e}/api/show`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: t.model })
  }, o.signal, o.timeoutMs);
  if (!r.ok)
    throw E(r, t.model);
  const { capabilities: a } = await r.json();
  if (Array.isArray(a) && !a.includes("vision"))
    throw new Error(`Ollama model ${t.model} can't read images`);
}
async function ae(e, t, n = {}) {
  var s;
  const o = N(e.ollamaUrl);
  await se(o, e, t, n);
  const r = await m(`${o}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(re(e, t, n, !1))
  }, n.signal, n.timeoutMs);
  if (!r.ok)
    throw E(r, e.model);
  return ((s = (await r.json()).message) == null ? void 0 : s.content) ?? "";
}
const ie = 1024, ce = {
  openai: "https://api.openai.com/v1/chat/completions",
  groq: "https://api.groq.com/openai/v1/chat/completions"
};
function le({ content: e, images: t = [] }) {
  return t.length ? [
    ...t.map(({ mimeType: n, data: o }) => ({ type: "image_url", image_url: { url: `data:${n};base64,${o}` } })),
    ...e ? [{ type: "text", text: e }] : []
  ] : e;
}
function ue(e, t) {
  return [...!e.some((r) => r.role === "system") && t ? [{ role: "system", content: t }] : [], ...e.map((r) => ({ role: r.role, content: le(r) }))];
}
const de = (e, t) => ({
  [e === "openai" ? "max_completion_tokens" : "max_tokens"]: t.maxTokens ?? ie
}), me = ({ provider: e, model: t }) => e === "openai" && t.endsWith("-luna") ? { reasoning_effort: "none" } : {};
function pe(e, t, n, o) {
  return {
    model: e.model,
    ...de(e.provider, n),
    ...me(e),
    messages: ue(t, n.systemInstruction),
    ...n.jsonMode ? { response_format: { type: "json_object" } } : {}
  };
}
async function fe(e, t, n, o, r) {
  const a = await m(ce[e], {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${t.apiKey}` },
    body: JSON.stringify(pe(t, n, o))
  }, o.signal, o.timeoutMs);
  if (!a.ok)
    throw await w(a);
  return a;
}
async function ye(e, t, n, o = {}) {
  var s, i, c;
  return ((c = (i = (s = (await (await fe(e, t, n, o)).json()).choices) == null ? void 0 : s[0]) == null ? void 0 : i.message) == null ? void 0 : c.content) ?? "";
}
class x extends Error {
  constructor() {
    super("No AI provider is configured — add a provider and key (or Ollama) in AI settings."), this.name = "NoProviderConfiguredError";
  }
}
class g extends Error {
  constructor(n) {
    super(`All configured AI providers failed: ${n.map((o) => `${o.provider} (${o.error})`).join("; ")}`);
    p(this, "attempts");
    this.name = "AllProvidersExhaustedError", this.attempts = n;
  }
}
function he(e) {
  const t = [];
  for (const n of e.providers) {
    if (n.provider === "ollama") {
      t.push({ provider: "ollama", model: n.model, apiKey: "", ollamaUrl: e.ollamaUrl });
      continue;
    }
    for (const o of n.apiKeys)
      o && t.push({ provider: n.provider, model: n.model, apiKey: o, ollamaUrl: e.ollamaUrl });
  }
  return t;
}
function we(e) {
  return typeof e == "string" ? [{ role: "user", content: e }] : e;
}
function ge(e, t, n) {
  switch (e.provider) {
    case "gemini":
      return ee(e, t, n);
    case "anthropic":
      return z(e, t, n);
    case "ollama":
      return ae(e, t, n);
    case "openai":
    case "groq":
      return ye(e.provider, e, t, n);
  }
}
async function v(e, t, n = {}) {
  const o = he(e);
  if (o.length === 0)
    throw new x();
  const r = we(t), a = [];
  for (const s of o)
    try {
      const { value: i } = await q(s, n, (c) => ge(c, r, n));
      return i;
    } catch (i) {
      a.push({ provider: s.provider, error: i.message });
    }
  throw new g(a);
}
const ve = [
  ["quota_used", /quota|rate.?limit|too many requests|credit balance|billing|HTTP 429/i],
  ["key_refused", /api.?key|unauthori[sz]ed|authentication|permission|HTTP 40[13]/i],
  ["service_busy", /overloaded|high demand|temporarily|unavailable|HTTP 5\d\d/i],
  ["provider_unreachable", /failed to fetch|networkerror|load failed|timed out|timeout/i]
];
function Te(e) {
  const [t = "own_key_failed", ...n] = e.map(
    (o) => {
      var r;
      return ((r = ve.find(([, a]) => a.test(o))) == null ? void 0 : r[0]) ?? "own_key_failed";
    }
  );
  return n.every((o) => o === t) ? t : "own_key_failed";
}
const Oe = /no longer available|not found|does not exist|decommission|deprecat|retired|unknown model|invalid model|not supported/i;
function be(e) {
  return Oe.test(e);
}
function T(e) {
  var t;
  return (((t = /(\d+(?:\.\d+)*)/.exec(e)) == null ? void 0 : t[1]) ?? "0").split(".").map(Number);
}
function _e(e) {
  return [...e].sort((t, n) => {
    const [o, r] = [T(t), T(n)];
    for (let a = 0; a < Math.max(o.length, r.length); a++) {
      const s = (r[a] ?? 0) - (o[a] ?? 0);
      if (s !== 0) return s;
    }
    return 0;
  });
}
function Ae(e, t) {
  const n = (o) => _e(t.filter((r) => o.test(r)))[0] ?? null;
  switch (e) {
    case "gemini":
      return n(/^gemini-\d+(\.\d+)?-flash$/) ?? n(/^gemini-\d+(\.\d+)?-flash-lite$/);
    case "openai":
      return n(/^gpt-\d+(\.\d+)?-mini$/);
    case "anthropic":
      return t.find((o) => /^claude-haiku-/.test(o)) ?? null;
    case "groq":
      return n(/^openai\/gpt-oss-120b$/) ?? n(/^openai\/gpt-oss-20b$/) ?? n(/^llama-[\d.]+-.*-(versatile|instant)$/);
    default:
      return null;
  }
}
async function Ee(e, t, n = fetch) {
  switch (e) {
    case "gemini": {
      const o = await n(
        `https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(t)}`
      );
      return ((await f(o)).models ?? []).filter((a) => {
        var s;
        return (s = a.supportedGenerationMethods) == null ? void 0 : s.includes("generateContent");
      }).map((a) => a.name.replace(/^models\//, ""));
    }
    case "anthropic": {
      const o = await n("https://api.anthropic.com/v1/models?limit=100", {
        headers: {
          "x-api-key": t,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        }
      });
      return O(await f(o));
    }
    case "openai":
    case "groq": {
      const r = await n(`${e === "openai" ? "https://api.openai.com/v1" : "https://api.groq.com/openai/v1"}/models`, {
        headers: { Authorization: `Bearer ${t}` }
      });
      return O(await f(r));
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
async function xe(e, t, n = fetch) {
  let o = !1;
  const r = await Promise.all(
    e.providers.map(async (s) => {
      const i = s.apiKeys[0];
      if (s.provider === "ollama" || !i) return s;
      try {
        const c = await Ee(s.provider, i, n);
        if (c.includes(s.model)) return s;
        const l = Ae(s.provider, c) ?? I[s.provider].defaultModel;
        return l === s.model ? s : (o = !0, { ...s, model: l });
      } catch {
        return s;
      }
    })
  );
  if (!o) return null;
  const a = { ...e, providers: r };
  return A(a, void 0, t), a;
}
const h = { config: "pasuk-leshem:ai-config" }, ke = 4e3;
class d extends Error {
  constructor(n, o) {
    super(o);
    p(this, "code");
    this.name = "BrowserAiError", this.code = n;
  }
}
function Me(e) {
  if (typeof e != "object" || e === null) return !1;
  const { role: t, content: n } = e;
  return (t === "user" || t === "assistant") && typeof n == "string";
}
function Se(e) {
  if (typeof e == "object" && e !== null) {
    const { system: t, messages: n } = e;
    if (typeof t == "string" && Array.isArray(n) && n.every(Me))
      return { system: t, messages: n };
  }
  throw new d("invalid_prompt", "The server returned an unexpected chat prompt.");
}
function b(e) {
  return e instanceof d ? e : e instanceof x ? new d("no_credential", e.message) : e instanceof g ? new d(
    Te(e.attempts.map((t) => t.error)),
    e.message
  ) : new d("provider_error", e instanceof Error ? e.message : String(e));
}
function $e(e, t, n) {
  return {
    hasOwnKey: () => P(e()),
    async complete(o) {
      const { system: r, messages: a } = Se(o), s = {
        systemInstruction: r,
        maxTokens: ke,
        ...n && { onModelReplaced: n }
      };
      try {
        return await v(e(), a, s);
      } catch (i) {
        if (t && i instanceof g && be(i.message)) {
          const c = await t(e());
          if (c)
            try {
              return await v(c, a, s);
            } catch (l) {
              throw b(l);
            }
        }
        throw b(i);
      }
    }
  };
}
const _ = () => K(void 0, h), k = $e(
  _,
  (e) => xe(e, h),
  (e) => A(U(_(), e), void 0, h)
);
function Ne() {
  return k.hasOwnKey();
}
function Ie(e) {
  return k.complete(e);
}
export {
  d as BrowserAiError,
  Ie as completeAnalysis,
  $e as createBrowserAi,
  Ne as hasOwnKey
};
