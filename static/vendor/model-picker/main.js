import { c as Ga, P as ft, d as Ta, l as Gf, m as Xf, b as Zf, s as qf } from "./chunk-currentConfig.js";
const Iu = {
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    homeUrl: "https://chatgpt.com/",
    buildUrl: (p) => `https://chatgpt.com/?${new URLSearchParams({ q: p, hints: "search" })}`
  },
  claude: {
    id: "claude",
    name: "Claude",
    homeUrl: "https://claude.ai/new",
    buildUrl: (p) => `https://claude.ai/new?${new URLSearchParams({ q: p })}`
  },
  gemini: {
    id: "gemini",
    name: "Gemini (Google AI Mode)",
    homeUrl: "https://www.google.com/",
    // gemini.google.com itself has no known prefill parameter. Google
    // Search's AI Mode does (`udm=50`), and is the more reliable target for
    // "ask Google's AI this" — that's what this actually opens.
    buildUrl: (p) => `https://www.google.com/search?${new URLSearchParams({ q: p, udm: "50" })}`
  },
  geminiApp: {
    id: "geminiApp",
    name: "Gemini",
    homeUrl: "https://gemini.google.com/app",
    // The real Gemini app, distinct from the AI-Mode entry above. It has no
    // known query-prefill parameter — opens the plain app; the question
    // still goes to the clipboard.
    buildUrl: null
  },
  groq: {
    id: "groq",
    name: "Groq",
    homeUrl: "https://groq.com/",
    // No known query-prefill parameter for Groq's consumer chat product —
    // opens the plain homepage; the question still goes to the clipboard.
    buildUrl: null
  }
}, Xa = "aiExternalChatFavorite";
function Jf(p) {
  return Object.hasOwn(Iu, p);
}
function bf(p, x = Xa) {
  const f = Ga().getItem(x);
  return f !== null && Jf(f) ? f : null;
}
function ed(p, x, f = Xa) {
  const R = Ga();
  p === null ? R.removeItem(f) : R.setItem(f, p);
}
var Nu = { exports: {} }, kr = {}, Pu = { exports: {} }, K = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ra;
function td() {
  if (Ra) return K;
  Ra = 1;
  var p = Symbol.for("react.element"), x = Symbol.for("react.portal"), f = Symbol.for("react.fragment"), R = Symbol.for("react.strict_mode"), $ = Symbol.for("react.profiler"), A = Symbol.for("react.provider"), N = Symbol.for("react.context"), D = Symbol.for("react.forward_ref"), I = Symbol.for("react.suspense"), W = Symbol.for("react.memo"), M = Symbol.for("react.lazy"), H = Symbol.iterator;
  function V(c) {
    return c === null || typeof c != "object" ? null : (c = H && c[H] || c["@@iterator"], typeof c == "function" ? c : null);
  }
  var we = { isMounted: function() {
    return !1;
  }, enqueueForceUpdate: function() {
  }, enqueueReplaceState: function() {
  }, enqueueSetState: function() {
  } }, Se = Object.assign, te = {};
  function J(c, y, B) {
    this.props = c, this.context = y, this.refs = te, this.updater = B || we;
  }
  J.prototype.isReactComponent = {}, J.prototype.setState = function(c, y) {
    if (typeof c != "object" && typeof c != "function" && c != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
    this.updater.enqueueSetState(this, c, y, "setState");
  }, J.prototype.forceUpdate = function(c) {
    this.updater.enqueueForceUpdate(this, c, "forceUpdate");
  };
  function Y() {
  }
  Y.prototype = J.prototype;
  function Ce(c, y, B) {
    this.props = c, this.context = y, this.refs = te, this.updater = B || we;
  }
  var Ve = Ce.prototype = new Y();
  Ve.constructor = Ce, Se(Ve, J.prototype), Ve.isPureReactComponent = !0;
  var _e = Array.isArray, nt = Object.prototype.hasOwnProperty, Re = { current: null }, Oe = { key: !0, ref: !0, __self: !0, __source: !0 };
  function Xe(c, y, B) {
    var Q, X = {}, Z = null, ne = null;
    if (y != null) for (Q in y.ref !== void 0 && (ne = y.ref), y.key !== void 0 && (Z = "" + y.key), y) nt.call(y, Q) && !Oe.hasOwnProperty(Q) && (X[Q] = y[Q]);
    var b = arguments.length - 2;
    if (b === 1) X.children = B;
    else if (1 < b) {
      for (var ue = Array(b), Ke = 0; Ke < b; Ke++) ue[Ke] = arguments[Ke + 2];
      X.children = ue;
    }
    if (c && c.defaultProps) for (Q in b = c.defaultProps, b) X[Q] === void 0 && (X[Q] = b[Q]);
    return { $$typeof: p, type: c, key: Z, ref: ne, props: X, _owner: Re.current };
  }
  function zt(c, y) {
    return { $$typeof: p, type: c.type, key: y, ref: c.ref, props: c.props, _owner: c._owner };
  }
  function kt(c) {
    return typeof c == "object" && c !== null && c.$$typeof === p;
  }
  function Gt(c) {
    var y = { "=": "=0", ":": "=2" };
    return "$" + c.replace(/[=:]/g, function(B) {
      return y[B];
    });
  }
  var dt = /\/+/g;
  function Be(c, y) {
    return typeof c == "object" && c !== null && c.key != null ? Gt("" + c.key) : y.toString(36);
  }
  function rt(c, y, B, Q, X) {
    var Z = typeof c;
    (Z === "undefined" || Z === "boolean") && (c = null);
    var ne = !1;
    if (c === null) ne = !0;
    else switch (Z) {
      case "string":
      case "number":
        ne = !0;
        break;
      case "object":
        switch (c.$$typeof) {
          case p:
          case x:
            ne = !0;
        }
    }
    if (ne) return ne = c, X = X(ne), c = Q === "" ? "." + Be(ne, 0) : Q, _e(X) ? (B = "", c != null && (B = c.replace(dt, "$&/") + "/"), rt(X, y, B, "", function(Ke) {
      return Ke;
    })) : X != null && (kt(X) && (X = zt(X, B + (!X.key || ne && ne.key === X.key ? "" : ("" + X.key).replace(dt, "$&/") + "/") + c)), y.push(X)), 1;
    if (ne = 0, Q = Q === "" ? "." : Q + ":", _e(c)) for (var b = 0; b < c.length; b++) {
      Z = c[b];
      var ue = Q + Be(Z, b);
      ne += rt(Z, y, B, ue, X);
    }
    else if (ue = V(c), typeof ue == "function") for (c = ue.call(c), b = 0; !(Z = c.next()).done; ) Z = Z.value, ue = Q + Be(Z, b++), ne += rt(Z, y, B, ue, X);
    else if (Z === "object") throw y = String(c), Error("Objects are not valid as a React child (found: " + (y === "[object Object]" ? "object with keys {" + Object.keys(c).join(", ") + "}" : y) + "). If you meant to render a collection of children, use an array instead.");
    return ne;
  }
  function pt(c, y, B) {
    if (c == null) return c;
    var Q = [], X = 0;
    return rt(c, Q, "", "", function(Z) {
      return y.call(B, Z, X++);
    }), Q;
  }
  function Me(c) {
    if (c._status === -1) {
      var y = c._result;
      y = y(), y.then(function(B) {
        (c._status === 0 || c._status === -1) && (c._status = 1, c._result = B);
      }, function(B) {
        (c._status === 0 || c._status === -1) && (c._status = 2, c._result = B);
      }), c._status === -1 && (c._status = 0, c._result = y);
    }
    if (c._status === 1) return c._result.default;
    throw c._result;
  }
  var ce = { current: null }, S = { transition: null }, F = { ReactCurrentDispatcher: ce, ReactCurrentBatchConfig: S, ReactCurrentOwner: Re };
  function _() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  return K.Children = { map: pt, forEach: function(c, y, B) {
    pt(c, function() {
      y.apply(this, arguments);
    }, B);
  }, count: function(c) {
    var y = 0;
    return pt(c, function() {
      y++;
    }), y;
  }, toArray: function(c) {
    return pt(c, function(y) {
      return y;
    }) || [];
  }, only: function(c) {
    if (!kt(c)) throw Error("React.Children.only expected to receive a single React element child.");
    return c;
  } }, K.Component = J, K.Fragment = f, K.Profiler = $, K.PureComponent = Ce, K.StrictMode = R, K.Suspense = I, K.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = F, K.act = _, K.cloneElement = function(c, y, B) {
    if (c == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + c + ".");
    var Q = Se({}, c.props), X = c.key, Z = c.ref, ne = c._owner;
    if (y != null) {
      if (y.ref !== void 0 && (Z = y.ref, ne = Re.current), y.key !== void 0 && (X = "" + y.key), c.type && c.type.defaultProps) var b = c.type.defaultProps;
      for (ue in y) nt.call(y, ue) && !Oe.hasOwnProperty(ue) && (Q[ue] = y[ue] === void 0 && b !== void 0 ? b[ue] : y[ue]);
    }
    var ue = arguments.length - 2;
    if (ue === 1) Q.children = B;
    else if (1 < ue) {
      b = Array(ue);
      for (var Ke = 0; Ke < ue; Ke++) b[Ke] = arguments[Ke + 2];
      Q.children = b;
    }
    return { $$typeof: p, type: c.type, key: X, ref: Z, props: Q, _owner: ne };
  }, K.createContext = function(c) {
    return c = { $$typeof: N, _currentValue: c, _currentValue2: c, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, c.Provider = { $$typeof: A, _context: c }, c.Consumer = c;
  }, K.createElement = Xe, K.createFactory = function(c) {
    var y = Xe.bind(null, c);
    return y.type = c, y;
  }, K.createRef = function() {
    return { current: null };
  }, K.forwardRef = function(c) {
    return { $$typeof: D, render: c };
  }, K.isValidElement = kt, K.lazy = function(c) {
    return { $$typeof: M, _payload: { _status: -1, _result: c }, _init: Me };
  }, K.memo = function(c, y) {
    return { $$typeof: W, type: c, compare: y === void 0 ? null : y };
  }, K.startTransition = function(c) {
    var y = S.transition;
    S.transition = {};
    try {
      c();
    } finally {
      S.transition = y;
    }
  }, K.unstable_act = _, K.useCallback = function(c, y) {
    return ce.current.useCallback(c, y);
  }, K.useContext = function(c) {
    return ce.current.useContext(c);
  }, K.useDebugValue = function() {
  }, K.useDeferredValue = function(c) {
    return ce.current.useDeferredValue(c);
  }, K.useEffect = function(c, y) {
    return ce.current.useEffect(c, y);
  }, K.useId = function() {
    return ce.current.useId();
  }, K.useImperativeHandle = function(c, y, B) {
    return ce.current.useImperativeHandle(c, y, B);
  }, K.useInsertionEffect = function(c, y) {
    return ce.current.useInsertionEffect(c, y);
  }, K.useLayoutEffect = function(c, y) {
    return ce.current.useLayoutEffect(c, y);
  }, K.useMemo = function(c, y) {
    return ce.current.useMemo(c, y);
  }, K.useReducer = function(c, y, B) {
    return ce.current.useReducer(c, y, B);
  }, K.useRef = function(c) {
    return ce.current.useRef(c);
  }, K.useState = function(c) {
    return ce.current.useState(c);
  }, K.useSyncExternalStore = function(c, y, B) {
    return ce.current.useSyncExternalStore(c, y, B);
  }, K.useTransition = function() {
    return ce.current.useTransition();
  }, K.version = "18.3.1", K;
}
var Ia;
function ju() {
  return Ia || (Ia = 1, Pu.exports = td()), Pu.exports;
}
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var ja;
function nd() {
  if (ja) return kr;
  ja = 1;
  var p = ju(), x = Symbol.for("react.element"), f = Symbol.for("react.fragment"), R = Object.prototype.hasOwnProperty, $ = p.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, A = { key: !0, ref: !0, __self: !0, __source: !0 };
  function N(D, I, W) {
    var M, H = {}, V = null, we = null;
    W !== void 0 && (V = "" + W), I.key !== void 0 && (V = "" + I.key), I.ref !== void 0 && (we = I.ref);
    for (M in I) R.call(I, M) && !A.hasOwnProperty(M) && (H[M] = I[M]);
    if (D && D.defaultProps) for (M in I = D.defaultProps, I) H[M] === void 0 && (H[M] = I[M]);
    return { $$typeof: x, type: D, key: V, ref: we, props: H, _owner: $.current };
  }
  return kr.Fragment = f, kr.jsx = N, kr.jsxs = N, kr;
}
var Oa;
function rd() {
  return Oa || (Oa = 1, Nu.exports = nd()), Nu.exports;
}
var T = rd(), Te = ju(), Rl = {}, zu = { exports: {} }, He = {}, Lu = { exports: {} }, Tu = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ma;
function ld() {
  return Ma || (Ma = 1, (function(p) {
    function x(S, F) {
      var _ = S.length;
      S.push(F);
      e: for (; 0 < _; ) {
        var c = _ - 1 >>> 1, y = S[c];
        if (0 < $(y, F)) S[c] = F, S[_] = y, _ = c;
        else break e;
      }
    }
    function f(S) {
      return S.length === 0 ? null : S[0];
    }
    function R(S) {
      if (S.length === 0) return null;
      var F = S[0], _ = S.pop();
      if (_ !== F) {
        S[0] = _;
        e: for (var c = 0, y = S.length, B = y >>> 1; c < B; ) {
          var Q = 2 * (c + 1) - 1, X = S[Q], Z = Q + 1, ne = S[Z];
          if (0 > $(X, _)) Z < y && 0 > $(ne, X) ? (S[c] = ne, S[Z] = _, c = Z) : (S[c] = X, S[Q] = _, c = Q);
          else if (Z < y && 0 > $(ne, _)) S[c] = ne, S[Z] = _, c = Z;
          else break e;
        }
      }
      return F;
    }
    function $(S, F) {
      var _ = S.sortIndex - F.sortIndex;
      return _ !== 0 ? _ : S.id - F.id;
    }
    if (typeof performance == "object" && typeof performance.now == "function") {
      var A = performance;
      p.unstable_now = function() {
        return A.now();
      };
    } else {
      var N = Date, D = N.now();
      p.unstable_now = function() {
        return N.now() - D;
      };
    }
    var I = [], W = [], M = 1, H = null, V = 3, we = !1, Se = !1, te = !1, J = typeof setTimeout == "function" ? setTimeout : null, Y = typeof clearTimeout == "function" ? clearTimeout : null, Ce = typeof setImmediate < "u" ? setImmediate : null;
    typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
    function Ve(S) {
      for (var F = f(W); F !== null; ) {
        if (F.callback === null) R(W);
        else if (F.startTime <= S) R(W), F.sortIndex = F.expirationTime, x(I, F);
        else break;
        F = f(W);
      }
    }
    function _e(S) {
      if (te = !1, Ve(S), !Se) if (f(I) !== null) Se = !0, Me(nt);
      else {
        var F = f(W);
        F !== null && ce(_e, F.startTime - S);
      }
    }
    function nt(S, F) {
      Se = !1, te && (te = !1, Y(Xe), Xe = -1), we = !0;
      var _ = V;
      try {
        for (Ve(F), H = f(I); H !== null && (!(H.expirationTime > F) || S && !Gt()); ) {
          var c = H.callback;
          if (typeof c == "function") {
            H.callback = null, V = H.priorityLevel;
            var y = c(H.expirationTime <= F);
            F = p.unstable_now(), typeof y == "function" ? H.callback = y : H === f(I) && R(I), Ve(F);
          } else R(I);
          H = f(I);
        }
        if (H !== null) var B = !0;
        else {
          var Q = f(W);
          Q !== null && ce(_e, Q.startTime - F), B = !1;
        }
        return B;
      } finally {
        H = null, V = _, we = !1;
      }
    }
    var Re = !1, Oe = null, Xe = -1, zt = 5, kt = -1;
    function Gt() {
      return !(p.unstable_now() - kt < zt);
    }
    function dt() {
      if (Oe !== null) {
        var S = p.unstable_now();
        kt = S;
        var F = !0;
        try {
          F = Oe(!0, S);
        } finally {
          F ? Be() : (Re = !1, Oe = null);
        }
      } else Re = !1;
    }
    var Be;
    if (typeof Ce == "function") Be = function() {
      Ce(dt);
    };
    else if (typeof MessageChannel < "u") {
      var rt = new MessageChannel(), pt = rt.port2;
      rt.port1.onmessage = dt, Be = function() {
        pt.postMessage(null);
      };
    } else Be = function() {
      J(dt, 0);
    };
    function Me(S) {
      Oe = S, Re || (Re = !0, Be());
    }
    function ce(S, F) {
      Xe = J(function() {
        S(p.unstable_now());
      }, F);
    }
    p.unstable_IdlePriority = 5, p.unstable_ImmediatePriority = 1, p.unstable_LowPriority = 4, p.unstable_NormalPriority = 3, p.unstable_Profiling = null, p.unstable_UserBlockingPriority = 2, p.unstable_cancelCallback = function(S) {
      S.callback = null;
    }, p.unstable_continueExecution = function() {
      Se || we || (Se = !0, Me(nt));
    }, p.unstable_forceFrameRate = function(S) {
      0 > S || 125 < S ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : zt = 0 < S ? Math.floor(1e3 / S) : 5;
    }, p.unstable_getCurrentPriorityLevel = function() {
      return V;
    }, p.unstable_getFirstCallbackNode = function() {
      return f(I);
    }, p.unstable_next = function(S) {
      switch (V) {
        case 1:
        case 2:
        case 3:
          var F = 3;
          break;
        default:
          F = V;
      }
      var _ = V;
      V = F;
      try {
        return S();
      } finally {
        V = _;
      }
    }, p.unstable_pauseExecution = function() {
    }, p.unstable_requestPaint = function() {
    }, p.unstable_runWithPriority = function(S, F) {
      switch (S) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          S = 3;
      }
      var _ = V;
      V = S;
      try {
        return F();
      } finally {
        V = _;
      }
    }, p.unstable_scheduleCallback = function(S, F, _) {
      var c = p.unstable_now();
      switch (typeof _ == "object" && _ !== null ? (_ = _.delay, _ = typeof _ == "number" && 0 < _ ? c + _ : c) : _ = c, S) {
        case 1:
          var y = -1;
          break;
        case 2:
          y = 250;
          break;
        case 5:
          y = 1073741823;
          break;
        case 4:
          y = 1e4;
          break;
        default:
          y = 5e3;
      }
      return y = _ + y, S = { id: M++, callback: F, priorityLevel: S, startTime: _, expirationTime: y, sortIndex: -1 }, _ > c ? (S.sortIndex = _, x(W, S), f(I) === null && S === f(W) && (te ? (Y(Xe), Xe = -1) : te = !0, ce(_e, _ - c))) : (S.sortIndex = y, x(I, S), Se || we || (Se = !0, Me(nt))), S;
    }, p.unstable_shouldYield = Gt, p.unstable_wrapCallback = function(S) {
      var F = V;
      return function() {
        var _ = V;
        V = F;
        try {
          return S.apply(this, arguments);
        } finally {
          V = _;
        }
      };
    };
  })(Tu)), Tu;
}
var Da;
function id() {
  return Da || (Da = 1, Lu.exports = ld()), Lu.exports;
}
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Fa;
function ud() {
  if (Fa) return He;
  Fa = 1;
  var p = ju(), x = id();
  function f(e) {
    for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  var R = /* @__PURE__ */ new Set(), $ = {};
  function A(e, t) {
    N(e, t), N(e + "Capture", t);
  }
  function N(e, t) {
    for ($[e] = t, e = 0; e < t.length; e++) R.add(t[e]);
  }
  var D = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), I = Object.prototype.hasOwnProperty, W = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, M = {}, H = {};
  function V(e) {
    return I.call(H, e) ? !0 : I.call(M, e) ? !1 : W.test(e) ? H[e] = !0 : (M[e] = !0, !1);
  }
  function we(e, t, n, r) {
    if (n !== null && n.type === 0) return !1;
    switch (typeof t) {
      case "function":
      case "symbol":
        return !0;
      case "boolean":
        return r ? !1 : n !== null ? !n.acceptsBooleans : (e = e.toLowerCase().slice(0, 5), e !== "data-" && e !== "aria-");
      default:
        return !1;
    }
  }
  function Se(e, t, n, r) {
    if (t === null || typeof t > "u" || we(e, t, n, r)) return !0;
    if (r) return !1;
    if (n !== null) switch (n.type) {
      case 3:
        return !t;
      case 4:
        return t === !1;
      case 5:
        return isNaN(t);
      case 6:
        return isNaN(t) || 1 > t;
    }
    return !1;
  }
  function te(e, t, n, r, l, i, u) {
    this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = l, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = i, this.removeEmptyString = u;
  }
  var J = {};
  "children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
    J[e] = new te(e, 0, !1, e, null, !1, !1);
  }), [["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
    var t = e[0];
    J[t] = new te(t, 1, !1, e[1], null, !1, !1);
  }), ["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
    J[e] = new te(e, 2, !1, e.toLowerCase(), null, !1, !1);
  }), ["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
    J[e] = new te(e, 2, !1, e, null, !1, !1);
  }), "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
    J[e] = new te(e, 3, !1, e.toLowerCase(), null, !1, !1);
  }), ["checked", "multiple", "muted", "selected"].forEach(function(e) {
    J[e] = new te(e, 3, !0, e, null, !1, !1);
  }), ["capture", "download"].forEach(function(e) {
    J[e] = new te(e, 4, !1, e, null, !1, !1);
  }), ["cols", "rows", "size", "span"].forEach(function(e) {
    J[e] = new te(e, 6, !1, e, null, !1, !1);
  }), ["rowSpan", "start"].forEach(function(e) {
    J[e] = new te(e, 5, !1, e.toLowerCase(), null, !1, !1);
  });
  var Y = /[\-:]([a-z])/g;
  function Ce(e) {
    return e[1].toUpperCase();
  }
  "accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
    var t = e.replace(
      Y,
      Ce
    );
    J[t] = new te(t, 1, !1, e, null, !1, !1);
  }), "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
    var t = e.replace(Y, Ce);
    J[t] = new te(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
  }), ["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
    var t = e.replace(Y, Ce);
    J[t] = new te(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
  }), ["tabIndex", "crossOrigin"].forEach(function(e) {
    J[e] = new te(e, 1, !1, e.toLowerCase(), null, !1, !1);
  }), J.xlinkHref = new te("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1), ["src", "href", "action", "formAction"].forEach(function(e) {
    J[e] = new te(e, 1, !1, e.toLowerCase(), null, !0, !0);
  });
  function Ve(e, t, n, r) {
    var l = J.hasOwnProperty(t) ? J[t] : null;
    (l !== null ? l.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (Se(t, n, l, r) && (n = null), r || l === null ? V(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : l.mustUseProperty ? e[l.propertyName] = n === null ? l.type === 3 ? !1 : "" : n : (t = l.attributeName, r = l.attributeNamespace, n === null ? e.removeAttribute(t) : (l = l.type, n = l === 3 || l === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
  }
  var _e = p.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, nt = Symbol.for("react.element"), Re = Symbol.for("react.portal"), Oe = Symbol.for("react.fragment"), Xe = Symbol.for("react.strict_mode"), zt = Symbol.for("react.profiler"), kt = Symbol.for("react.provider"), Gt = Symbol.for("react.context"), dt = Symbol.for("react.forward_ref"), Be = Symbol.for("react.suspense"), rt = Symbol.for("react.suspense_list"), pt = Symbol.for("react.memo"), Me = Symbol.for("react.lazy"), ce = Symbol.for("react.offscreen"), S = Symbol.iterator;
  function F(e) {
    return e === null || typeof e != "object" ? null : (e = S && e[S] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var _ = Object.assign, c;
  function y(e) {
    if (c === void 0) try {
      throw Error();
    } catch (n) {
      var t = n.stack.trim().match(/\n( *(at )?)/);
      c = t && t[1] || "";
    }
    return `
` + c + e;
  }
  var B = !1;
  function Q(e, t) {
    if (!e || B) return "";
    B = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      if (t) if (t = function() {
        throw Error();
      }, Object.defineProperty(t.prototype, "props", { set: function() {
        throw Error();
      } }), typeof Reflect == "object" && Reflect.construct) {
        try {
          Reflect.construct(t, []);
        } catch (v) {
          var r = v;
        }
        Reflect.construct(e, [], t);
      } else {
        try {
          t.call();
        } catch (v) {
          r = v;
        }
        e.call(t.prototype);
      }
      else {
        try {
          throw Error();
        } catch (v) {
          r = v;
        }
        e();
      }
    } catch (v) {
      if (v && r && typeof v.stack == "string") {
        for (var l = v.stack.split(`
`), i = r.stack.split(`
`), u = l.length - 1, o = i.length - 1; 1 <= u && 0 <= o && l[u] !== i[o]; ) o--;
        for (; 1 <= u && 0 <= o; u--, o--) if (l[u] !== i[o]) {
          if (u !== 1 || o !== 1)
            do
              if (u--, o--, 0 > o || l[u] !== i[o]) {
                var s = `
` + l[u].replace(" at new ", " at ");
                return e.displayName && s.includes("<anonymous>") && (s = s.replace("<anonymous>", e.displayName)), s;
              }
            while (1 <= u && 0 <= o);
          break;
        }
      }
    } finally {
      B = !1, Error.prepareStackTrace = n;
    }
    return (e = e ? e.displayName || e.name : "") ? y(e) : "";
  }
  function X(e) {
    switch (e.tag) {
      case 5:
        return y(e.type);
      case 16:
        return y("Lazy");
      case 13:
        return y("Suspense");
      case 19:
        return y("SuspenseList");
      case 0:
      case 2:
      case 15:
        return e = Q(e.type, !1), e;
      case 11:
        return e = Q(e.type.render, !1), e;
      case 1:
        return e = Q(e.type, !0), e;
      default:
        return "";
    }
  }
  function Z(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case Oe:
        return "Fragment";
      case Re:
        return "Portal";
      case zt:
        return "Profiler";
      case Xe:
        return "StrictMode";
      case Be:
        return "Suspense";
      case rt:
        return "SuspenseList";
    }
    if (typeof e == "object") switch (e.$$typeof) {
      case Gt:
        return (e.displayName || "Context") + ".Consumer";
      case kt:
        return (e._context.displayName || "Context") + ".Provider";
      case dt:
        var t = e.render;
        return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
      case pt:
        return t = e.displayName || null, t !== null ? t : Z(e.type) || "Memo";
      case Me:
        t = e._payload, e = e._init;
        try {
          return Z(e(t));
        } catch {
        }
    }
    return null;
  }
  function ne(e) {
    var t = e.type;
    switch (e.tag) {
      case 24:
        return "Cache";
      case 9:
        return (t.displayName || "Context") + ".Consumer";
      case 10:
        return (t._context.displayName || "Context") + ".Provider";
      case 18:
        return "DehydratedFragment";
      case 11:
        return e = t.render, e = e.displayName || e.name || "", t.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef");
      case 7:
        return "Fragment";
      case 5:
        return t;
      case 4:
        return "Portal";
      case 3:
        return "Root";
      case 6:
        return "Text";
      case 16:
        return Z(t);
      case 8:
        return t === Xe ? "StrictMode" : "Mode";
      case 22:
        return "Offscreen";
      case 12:
        return "Profiler";
      case 21:
        return "Scope";
      case 13:
        return "Suspense";
      case 19:
        return "SuspenseList";
      case 25:
        return "TracingMarker";
      case 1:
      case 0:
      case 17:
      case 2:
      case 14:
      case 15:
        if (typeof t == "function") return t.displayName || t.name || null;
        if (typeof t == "string") return t;
    }
    return null;
  }
  function b(e) {
    switch (typeof e) {
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function ue(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function Ke(e) {
    var t = ue(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
    if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
      var l = n.get, i = n.set;
      return Object.defineProperty(e, t, { configurable: !0, get: function() {
        return l.call(this);
      }, set: function(u) {
        r = "" + u, i.call(this, u);
      } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
        return r;
      }, setValue: function(u) {
        r = "" + u;
      }, stopTracking: function() {
        e._valueTracker = null, delete e[t];
      } };
    }
  }
  function Sr(e) {
    e._valueTracker || (e._valueTracker = Ke(e));
  }
  function Mu(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), r = "";
    return e && (r = ue(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
  }
  function Er(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function jl(e, t) {
    var n = t.checked;
    return _({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
  }
  function Du(e, t) {
    var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
    n = b(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
  }
  function Fu(e, t) {
    t = t.checked, t != null && Ve(e, "checked", t, !1);
  }
  function Ol(e, t) {
    Fu(e, t);
    var n = b(t.value), r = t.type;
    if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
    else if (r === "submit" || r === "reset") {
      e.removeAttribute("value");
      return;
    }
    t.hasOwnProperty("value") ? Ml(e, t.type, n) : t.hasOwnProperty("defaultValue") && Ml(e, t.type, b(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
  }
  function Au(e, t, n) {
    if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
      var r = t.type;
      if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
      t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
    }
    n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
  }
  function Ml(e, t, n) {
    (t !== "number" || Er(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
  }
  var On = Array.isArray;
  function an(e, t, n, r) {
    if (e = e.options, t) {
      t = {};
      for (var l = 0; l < n.length; l++) t["$" + n[l]] = !0;
      for (n = 0; n < e.length; n++) l = t.hasOwnProperty("$" + e[n].value), e[n].selected !== l && (e[n].selected = l), l && r && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + b(n), t = null, l = 0; l < e.length; l++) {
        if (e[l].value === n) {
          e[l].selected = !0, r && (e[l].defaultSelected = !0);
          return;
        }
        t !== null || e[l].disabled || (t = e[l]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Dl(e, t) {
    if (t.dangerouslySetInnerHTML != null) throw Error(f(91));
    return _({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
  }
  function Uu(e, t) {
    var n = t.value;
    if (n == null) {
      if (n = t.children, t = t.defaultValue, n != null) {
        if (t != null) throw Error(f(92));
        if (On(n)) {
          if (1 < n.length) throw Error(f(93));
          n = n[0];
        }
        t = n;
      }
      t == null && (t = ""), n = t;
    }
    e._wrapperState = { initialValue: b(n) };
  }
  function $u(e, t) {
    var n = b(t.value), r = b(t.defaultValue);
    n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
  }
  function Hu(e) {
    var t = e.textContent;
    t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
  }
  function Vu(e) {
    switch (e) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function Fl(e, t) {
    return e == null || e === "http://www.w3.org/1999/xhtml" ? Vu(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
  }
  var xr, Bu = (function(e) {
    return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, l) {
      MSApp.execUnsafeLocalFunction(function() {
        return e(t, n, r, l);
      });
    } : e;
  })(function(e, t) {
    if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
    else {
      for (xr = xr || document.createElement("div"), xr.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = xr.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
      for (; t.firstChild; ) e.appendChild(t.firstChild);
    }
  });
  function Mn(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var Dn = {
    animationIterationCount: !0,
    aspectRatio: !0,
    borderImageOutset: !0,
    borderImageSlice: !0,
    borderImageWidth: !0,
    boxFlex: !0,
    boxFlexGroup: !0,
    boxOrdinalGroup: !0,
    columnCount: !0,
    columns: !0,
    flex: !0,
    flexGrow: !0,
    flexPositive: !0,
    flexShrink: !0,
    flexNegative: !0,
    flexOrder: !0,
    gridArea: !0,
    gridRow: !0,
    gridRowEnd: !0,
    gridRowSpan: !0,
    gridRowStart: !0,
    gridColumn: !0,
    gridColumnEnd: !0,
    gridColumnSpan: !0,
    gridColumnStart: !0,
    fontWeight: !0,
    lineClamp: !0,
    lineHeight: !0,
    opacity: !0,
    order: !0,
    orphans: !0,
    tabSize: !0,
    widows: !0,
    zIndex: !0,
    zoom: !0,
    fillOpacity: !0,
    floodOpacity: !0,
    stopOpacity: !0,
    strokeDasharray: !0,
    strokeDashoffset: !0,
    strokeMiterlimit: !0,
    strokeOpacity: !0,
    strokeWidth: !0
  }, qa = ["Webkit", "ms", "Moz", "O"];
  Object.keys(Dn).forEach(function(e) {
    qa.forEach(function(t) {
      t = t + e.charAt(0).toUpperCase() + e.substring(1), Dn[t] = Dn[e];
    });
  });
  function Ku(e, t, n) {
    return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || Dn.hasOwnProperty(e) && Dn[e] ? ("" + t).trim() : t + "px";
  }
  function Wu(e, t) {
    e = e.style;
    for (var n in t) if (t.hasOwnProperty(n)) {
      var r = n.indexOf("--") === 0, l = Ku(n, t[n], r);
      n === "float" && (n = "cssFloat"), r ? e.setProperty(n, l) : e[n] = l;
    }
  }
  var Ja = _({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
  function Al(e, t) {
    if (t) {
      if (Ja[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(f(137, e));
      if (t.dangerouslySetInnerHTML != null) {
        if (t.children != null) throw Error(f(60));
        if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(f(61));
      }
      if (t.style != null && typeof t.style != "object") throw Error(f(62));
    }
  }
  function Ul(e, t) {
    if (e.indexOf("-") === -1) return typeof t.is == "string";
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var $l = null;
  function Hl(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var Vl = null, cn = null, fn = null;
  function Qu(e) {
    if (e = lr(e)) {
      if (typeof Vl != "function") throw Error(f(280));
      var t = e.stateNode;
      t && (t = Qr(t), Vl(e.stateNode, e.type, t));
    }
  }
  function Yu(e) {
    cn ? fn ? fn.push(e) : fn = [e] : cn = e;
  }
  function Gu() {
    if (cn) {
      var e = cn, t = fn;
      if (fn = cn = null, Qu(e), t) for (e = 0; e < t.length; e++) Qu(t[e]);
    }
  }
  function Xu(e, t) {
    return e(t);
  }
  function Zu() {
  }
  var Bl = !1;
  function qu(e, t, n) {
    if (Bl) return e(t, n);
    Bl = !0;
    try {
      return Xu(e, t, n);
    } finally {
      Bl = !1, (cn !== null || fn !== null) && (Zu(), Gu());
    }
  }
  function Fn(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var r = Qr(n);
    if (r === null) return null;
    n = r[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (r = !r.disabled) || (e = e.type, r = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !r;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function") throw Error(f(231, t, typeof n));
    return n;
  }
  var Kl = !1;
  if (D) try {
    var An = {};
    Object.defineProperty(An, "passive", { get: function() {
      Kl = !0;
    } }), window.addEventListener("test", An, An), window.removeEventListener("test", An, An);
  } catch {
    Kl = !1;
  }
  function ba(e, t, n, r, l, i, u, o, s) {
    var v = Array.prototype.slice.call(arguments, 3);
    try {
      t.apply(n, v);
    } catch (g) {
      this.onError(g);
    }
  }
  var Un = !1, Cr = null, _r = !1, Wl = null, ec = { onError: function(e) {
    Un = !0, Cr = e;
  } };
  function tc(e, t, n, r, l, i, u, o, s) {
    Un = !1, Cr = null, ba.apply(ec, arguments);
  }
  function nc(e, t, n, r, l, i, u, o, s) {
    if (tc.apply(this, arguments), Un) {
      if (Un) {
        var v = Cr;
        Un = !1, Cr = null;
      } else throw Error(f(198));
      _r || (_r = !0, Wl = v);
    }
  }
  function Xt(e) {
    var t = e, n = e;
    if (e.alternate) for (; t.return; ) t = t.return;
    else {
      e = t;
      do
        t = e, (t.flags & 4098) !== 0 && (n = t.return), e = t.return;
      while (e);
    }
    return t.tag === 3 ? n : null;
  }
  function Ju(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function bu(e) {
    if (Xt(e) !== e) throw Error(f(188));
  }
  function rc(e) {
    var t = e.alternate;
    if (!t) {
      if (t = Xt(e), t === null) throw Error(f(188));
      return t !== e ? null : e;
    }
    for (var n = e, r = t; ; ) {
      var l = n.return;
      if (l === null) break;
      var i = l.alternate;
      if (i === null) {
        if (r = l.return, r !== null) {
          n = r;
          continue;
        }
        break;
      }
      if (l.child === i.child) {
        for (i = l.child; i; ) {
          if (i === n) return bu(l), e;
          if (i === r) return bu(l), t;
          i = i.sibling;
        }
        throw Error(f(188));
      }
      if (n.return !== r.return) n = l, r = i;
      else {
        for (var u = !1, o = l.child; o; ) {
          if (o === n) {
            u = !0, n = l, r = i;
            break;
          }
          if (o === r) {
            u = !0, r = l, n = i;
            break;
          }
          o = o.sibling;
        }
        if (!u) {
          for (o = i.child; o; ) {
            if (o === n) {
              u = !0, n = i, r = l;
              break;
            }
            if (o === r) {
              u = !0, r = i, n = l;
              break;
            }
            o = o.sibling;
          }
          if (!u) throw Error(f(189));
        }
      }
      if (n.alternate !== r) throw Error(f(190));
    }
    if (n.tag !== 3) throw Error(f(188));
    return n.stateNode.current === n ? e : t;
  }
  function eo(e) {
    return e = rc(e), e !== null ? to(e) : null;
  }
  function to(e) {
    if (e.tag === 5 || e.tag === 6) return e;
    for (e = e.child; e !== null; ) {
      var t = to(e);
      if (t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var no = x.unstable_scheduleCallback, ro = x.unstable_cancelCallback, lc = x.unstable_shouldYield, ic = x.unstable_requestPaint, de = x.unstable_now, uc = x.unstable_getCurrentPriorityLevel, Ql = x.unstable_ImmediatePriority, lo = x.unstable_UserBlockingPriority, Nr = x.unstable_NormalPriority, oc = x.unstable_LowPriority, io = x.unstable_IdlePriority, Pr = null, mt = null;
  function sc(e) {
    if (mt && typeof mt.onCommitFiberRoot == "function") try {
      mt.onCommitFiberRoot(Pr, e, void 0, (e.current.flags & 128) === 128);
    } catch {
    }
  }
  var lt = Math.clz32 ? Math.clz32 : fc, ac = Math.log, cc = Math.LN2;
  function fc(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (ac(e) / cc | 0) | 0;
  }
  var zr = 64, Lr = 4194304;
  function $n(e) {
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 4194240;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return e & 130023424;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 1073741824;
      default:
        return e;
    }
  }
  function Tr(e, t) {
    var n = e.pendingLanes;
    if (n === 0) return 0;
    var r = 0, l = e.suspendedLanes, i = e.pingedLanes, u = n & 268435455;
    if (u !== 0) {
      var o = u & ~l;
      o !== 0 ? r = $n(o) : (i &= u, i !== 0 && (r = $n(i)));
    } else u = n & ~l, u !== 0 ? r = $n(u) : i !== 0 && (r = $n(i));
    if (r === 0) return 0;
    if (t !== 0 && t !== r && (t & l) === 0 && (l = r & -r, i = t & -t, l >= i || l === 16 && (i & 4194240) !== 0)) return t;
    if ((r & 4) !== 0 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - lt(t), l = 1 << n, r |= e[n], t &= ~l;
    return r;
  }
  function dc(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
        return t + 250;
      case 8:
      case 16:
      case 32:
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return -1;
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function pc(e, t) {
    for (var n = e.suspendedLanes, r = e.pingedLanes, l = e.expirationTimes, i = e.pendingLanes; 0 < i; ) {
      var u = 31 - lt(i), o = 1 << u, s = l[u];
      s === -1 ? ((o & n) === 0 || (o & r) !== 0) && (l[u] = dc(o, t)) : s <= t && (e.expiredLanes |= o), i &= ~o;
    }
  }
  function Yl(e) {
    return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
  }
  function uo() {
    var e = zr;
    return zr <<= 1, (zr & 4194240) === 0 && (zr = 64), e;
  }
  function Gl(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Hn(e, t, n) {
    e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - lt(t), e[t] = n;
  }
  function mc(e, t) {
    var n = e.pendingLanes & ~t;
    e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
    var r = e.eventTimes;
    for (e = e.expirationTimes; 0 < n; ) {
      var l = 31 - lt(n), i = 1 << l;
      t[l] = 0, r[l] = -1, e[l] = -1, n &= ~i;
    }
  }
  function Xl(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var r = 31 - lt(n), l = 1 << r;
      l & t | e[r] & t && (e[r] |= t), n &= ~l;
    }
  }
  var ee = 0;
  function oo(e) {
    return e &= -e, 1 < e ? 4 < e ? (e & 268435455) !== 0 ? 16 : 536870912 : 4 : 1;
  }
  var so, Zl, ao, co, fo, ql = !1, Rr = [], Lt = null, Tt = null, Rt = null, Vn = /* @__PURE__ */ new Map(), Bn = /* @__PURE__ */ new Map(), It = [], vc = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
  function po(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Lt = null;
        break;
      case "dragenter":
      case "dragleave":
        Tt = null;
        break;
      case "mouseover":
      case "mouseout":
        Rt = null;
        break;
      case "pointerover":
      case "pointerout":
        Vn.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Bn.delete(t.pointerId);
    }
  }
  function Kn(e, t, n, r, l, i) {
    return e === null || e.nativeEvent !== i ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: i, targetContainers: [l] }, t !== null && (t = lr(t), t !== null && Zl(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, l !== null && t.indexOf(l) === -1 && t.push(l), e);
  }
  function hc(e, t, n, r, l) {
    switch (t) {
      case "focusin":
        return Lt = Kn(Lt, e, t, n, r, l), !0;
      case "dragenter":
        return Tt = Kn(Tt, e, t, n, r, l), !0;
      case "mouseover":
        return Rt = Kn(Rt, e, t, n, r, l), !0;
      case "pointerover":
        var i = l.pointerId;
        return Vn.set(i, Kn(Vn.get(i) || null, e, t, n, r, l)), !0;
      case "gotpointercapture":
        return i = l.pointerId, Bn.set(i, Kn(Bn.get(i) || null, e, t, n, r, l)), !0;
    }
    return !1;
  }
  function mo(e) {
    var t = Zt(e.target);
    if (t !== null) {
      var n = Xt(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = Ju(n), t !== null) {
            e.blockedOn = t, fo(e.priority, function() {
              ao(n);
            });
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function Ir(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = bl(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var r = new n.constructor(n.type, n);
        $l = r, n.target.dispatchEvent(r), $l = null;
      } else return t = lr(n), t !== null && Zl(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function vo(e, t, n) {
    Ir(e) && n.delete(t);
  }
  function yc() {
    ql = !1, Lt !== null && Ir(Lt) && (Lt = null), Tt !== null && Ir(Tt) && (Tt = null), Rt !== null && Ir(Rt) && (Rt = null), Vn.forEach(vo), Bn.forEach(vo);
  }
  function Wn(e, t) {
    e.blockedOn === t && (e.blockedOn = null, ql || (ql = !0, x.unstable_scheduleCallback(x.unstable_NormalPriority, yc)));
  }
  function Qn(e) {
    function t(l) {
      return Wn(l, e);
    }
    if (0 < Rr.length) {
      Wn(Rr[0], e);
      for (var n = 1; n < Rr.length; n++) {
        var r = Rr[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
    }
    for (Lt !== null && Wn(Lt, e), Tt !== null && Wn(Tt, e), Rt !== null && Wn(Rt, e), Vn.forEach(t), Bn.forEach(t), n = 0; n < It.length; n++) r = It[n], r.blockedOn === e && (r.blockedOn = null);
    for (; 0 < It.length && (n = It[0], n.blockedOn === null); ) mo(n), n.blockedOn === null && It.shift();
  }
  var dn = _e.ReactCurrentBatchConfig, jr = !0;
  function gc(e, t, n, r) {
    var l = ee, i = dn.transition;
    dn.transition = null;
    try {
      ee = 1, Jl(e, t, n, r);
    } finally {
      ee = l, dn.transition = i;
    }
  }
  function kc(e, t, n, r) {
    var l = ee, i = dn.transition;
    dn.transition = null;
    try {
      ee = 4, Jl(e, t, n, r);
    } finally {
      ee = l, dn.transition = i;
    }
  }
  function Jl(e, t, n, r) {
    if (jr) {
      var l = bl(e, t, n, r);
      if (l === null) hi(e, t, r, Or, n), po(e, r);
      else if (hc(l, e, t, n, r)) r.stopPropagation();
      else if (po(e, r), t & 4 && -1 < vc.indexOf(e)) {
        for (; l !== null; ) {
          var i = lr(l);
          if (i !== null && so(i), i = bl(e, t, n, r), i === null && hi(e, t, r, Or, n), i === l) break;
          l = i;
        }
        l !== null && r.stopPropagation();
      } else hi(e, t, r, null, n);
    }
  }
  var Or = null;
  function bl(e, t, n, r) {
    if (Or = null, e = Hl(r), e = Zt(e), e !== null) if (t = Xt(e), t === null) e = null;
    else if (n = t.tag, n === 13) {
      if (e = Ju(t), e !== null) return e;
      e = null;
    } else if (n === 3) {
      if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
      e = null;
    } else t !== e && (e = null);
    return Or = e, null;
  }
  function ho(e) {
    switch (e) {
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 1;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "toggle":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 4;
      case "message":
        switch (uc()) {
          case Ql:
            return 1;
          case lo:
            return 4;
          case Nr:
          case oc:
            return 16;
          case io:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var jt = null, ei = null, Mr = null;
  function yo() {
    if (Mr) return Mr;
    var e, t = ei, n = t.length, r, l = "value" in jt ? jt.value : jt.textContent, i = l.length;
    for (e = 0; e < n && t[e] === l[e]; e++) ;
    var u = n - e;
    for (r = 1; r <= u && t[n - r] === l[i - r]; r++) ;
    return Mr = l.slice(e, 1 < r ? 1 - r : void 0);
  }
  function Dr(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Fr() {
    return !0;
  }
  function go() {
    return !1;
  }
  function We(e) {
    function t(n, r, l, i, u) {
      this._reactName = n, this._targetInst = l, this.type = r, this.nativeEvent = i, this.target = u, this.currentTarget = null;
      for (var o in e) e.hasOwnProperty(o) && (n = e[o], this[o] = n ? n(i) : i[o]);
      return this.isDefaultPrevented = (i.defaultPrevented != null ? i.defaultPrevented : i.returnValue === !1) ? Fr : go, this.isPropagationStopped = go, this;
    }
    return _(t.prototype, { preventDefault: function() {
      this.defaultPrevented = !0;
      var n = this.nativeEvent;
      n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = Fr);
    }, stopPropagation: function() {
      var n = this.nativeEvent;
      n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = Fr);
    }, persist: function() {
    }, isPersistent: Fr }), t;
  }
  var pn = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
    return e.timeStamp || Date.now();
  }, defaultPrevented: 0, isTrusted: 0 }, ti = We(pn), Yn = _({}, pn, { view: 0, detail: 0 }), wc = We(Yn), ni, ri, Gn, Ar = _({}, Yn, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: ii, button: 0, buttons: 0, relatedTarget: function(e) {
    return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
  }, movementX: function(e) {
    return "movementX" in e ? e.movementX : (e !== Gn && (Gn && e.type === "mousemove" ? (ni = e.screenX - Gn.screenX, ri = e.screenY - Gn.screenY) : ri = ni = 0, Gn = e), ni);
  }, movementY: function(e) {
    return "movementY" in e ? e.movementY : ri;
  } }), ko = We(Ar), Sc = _({}, Ar, { dataTransfer: 0 }), Ec = We(Sc), xc = _({}, Yn, { relatedTarget: 0 }), li = We(xc), Cc = _({}, pn, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), _c = We(Cc), Nc = _({}, pn, { clipboardData: function(e) {
    return "clipboardData" in e ? e.clipboardData : window.clipboardData;
  } }), Pc = We(Nc), zc = _({}, pn, { data: 0 }), wo = We(zc), Lc = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, Tc = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, Rc = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
  function Ic(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Rc[e]) ? !!t[e] : !1;
  }
  function ii() {
    return Ic;
  }
  var jc = _({}, Yn, { key: function(e) {
    if (e.key) {
      var t = Lc[e.key] || e.key;
      if (t !== "Unidentified") return t;
    }
    return e.type === "keypress" ? (e = Dr(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Tc[e.keyCode] || "Unidentified" : "";
  }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: ii, charCode: function(e) {
    return e.type === "keypress" ? Dr(e) : 0;
  }, keyCode: function(e) {
    return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  }, which: function(e) {
    return e.type === "keypress" ? Dr(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  } }), Oc = We(jc), Mc = _({}, Ar, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), So = We(Mc), Dc = _({}, Yn, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: ii }), Fc = We(Dc), Ac = _({}, pn, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Uc = We(Ac), $c = _({}, Ar, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), Hc = We($c), Vc = [9, 13, 27, 32], ui = D && "CompositionEvent" in window, Xn = null;
  D && "documentMode" in document && (Xn = document.documentMode);
  var Bc = D && "TextEvent" in window && !Xn, Eo = D && (!ui || Xn && 8 < Xn && 11 >= Xn), xo = " ", Co = !1;
  function _o(e, t) {
    switch (e) {
      case "keyup":
        return Vc.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function No(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var mn = !1;
  function Kc(e, t) {
    switch (e) {
      case "compositionend":
        return No(t);
      case "keypress":
        return t.which !== 32 ? null : (Co = !0, xo);
      case "textInput":
        return e = t.data, e === xo && Co ? null : e;
      default:
        return null;
    }
  }
  function Wc(e, t) {
    if (mn) return e === "compositionend" || !ui && _o(e, t) ? (e = yo(), Mr = ei = jt = null, mn = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length) return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return Eo && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Qc = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
  function Po(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Qc[e.type] : t === "textarea";
  }
  function zo(e, t, n, r) {
    Yu(r), t = Br(t, "onChange"), 0 < t.length && (n = new ti("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
  }
  var Zn = null, qn = null;
  function Yc(e) {
    Qo(e, 0);
  }
  function Ur(e) {
    var t = kn(e);
    if (Mu(t)) return e;
  }
  function Gc(e, t) {
    if (e === "change") return t;
  }
  var Lo = !1;
  if (D) {
    var oi;
    if (D) {
      var si = "oninput" in document;
      if (!si) {
        var To = document.createElement("div");
        To.setAttribute("oninput", "return;"), si = typeof To.oninput == "function";
      }
      oi = si;
    } else oi = !1;
    Lo = oi && (!document.documentMode || 9 < document.documentMode);
  }
  function Ro() {
    Zn && (Zn.detachEvent("onpropertychange", Io), qn = Zn = null);
  }
  function Io(e) {
    if (e.propertyName === "value" && Ur(qn)) {
      var t = [];
      zo(t, qn, e, Hl(e)), qu(Yc, t);
    }
  }
  function Xc(e, t, n) {
    e === "focusin" ? (Ro(), Zn = t, qn = n, Zn.attachEvent("onpropertychange", Io)) : e === "focusout" && Ro();
  }
  function Zc(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown") return Ur(qn);
  }
  function qc(e, t) {
    if (e === "click") return Ur(t);
  }
  function Jc(e, t) {
    if (e === "input" || e === "change") return Ur(t);
  }
  function bc(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var it = typeof Object.is == "function" ? Object.is : bc;
  function Jn(e, t) {
    if (it(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
    var n = Object.keys(e), r = Object.keys(t);
    if (n.length !== r.length) return !1;
    for (r = 0; r < n.length; r++) {
      var l = n[r];
      if (!I.call(t, l) || !it(e[l], t[l])) return !1;
    }
    return !0;
  }
  function jo(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Oo(e, t) {
    var n = jo(e);
    e = 0;
    for (var r; n; ) {
      if (n.nodeType === 3) {
        if (r = e + n.textContent.length, e <= t && r >= t) return { node: n, offset: t - e };
        e = r;
      }
      e: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = jo(n);
    }
  }
  function Mo(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Mo(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Do() {
    for (var e = window, t = Er(); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = Er(e.document);
    }
    return t;
  }
  function ai(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  function ef(e) {
    var t = Do(), n = e.focusedElem, r = e.selectionRange;
    if (t !== n && n && n.ownerDocument && Mo(n.ownerDocument.documentElement, n)) {
      if (r !== null && ai(n)) {
        if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
        else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
          e = e.getSelection();
          var l = n.textContent.length, i = Math.min(r.start, l);
          r = r.end === void 0 ? i : Math.min(r.end, l), !e.extend && i > r && (l = r, r = i, i = l), l = Oo(n, i);
          var u = Oo(
            n,
            r
          );
          l && u && (e.rangeCount !== 1 || e.anchorNode !== l.node || e.anchorOffset !== l.offset || e.focusNode !== u.node || e.focusOffset !== u.offset) && (t = t.createRange(), t.setStart(l.node, l.offset), e.removeAllRanges(), i > r ? (e.addRange(t), e.extend(u.node, u.offset)) : (t.setEnd(u.node, u.offset), e.addRange(t)));
        }
      }
      for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
      for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
    }
  }
  var tf = D && "documentMode" in document && 11 >= document.documentMode, vn = null, ci = null, bn = null, fi = !1;
  function Fo(e, t, n) {
    var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    fi || vn == null || vn !== Er(r) || (r = vn, "selectionStart" in r && ai(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), bn && Jn(bn, r) || (bn = r, r = Br(ci, "onSelect"), 0 < r.length && (t = new ti("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = vn)));
  }
  function $r(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var hn = { animationend: $r("Animation", "AnimationEnd"), animationiteration: $r("Animation", "AnimationIteration"), animationstart: $r("Animation", "AnimationStart"), transitionend: $r("Transition", "TransitionEnd") }, di = {}, Ao = {};
  D && (Ao = document.createElement("div").style, "AnimationEvent" in window || (delete hn.animationend.animation, delete hn.animationiteration.animation, delete hn.animationstart.animation), "TransitionEvent" in window || delete hn.transitionend.transition);
  function Hr(e) {
    if (di[e]) return di[e];
    if (!hn[e]) return e;
    var t = hn[e], n;
    for (n in t) if (t.hasOwnProperty(n) && n in Ao) return di[e] = t[n];
    return e;
  }
  var Uo = Hr("animationend"), $o = Hr("animationiteration"), Ho = Hr("animationstart"), Vo = Hr("transitionend"), Bo = /* @__PURE__ */ new Map(), Ko = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
  function Ot(e, t) {
    Bo.set(e, t), A(t, [e]);
  }
  for (var pi = 0; pi < Ko.length; pi++) {
    var mi = Ko[pi], nf = mi.toLowerCase(), rf = mi[0].toUpperCase() + mi.slice(1);
    Ot(nf, "on" + rf);
  }
  Ot(Uo, "onAnimationEnd"), Ot($o, "onAnimationIteration"), Ot(Ho, "onAnimationStart"), Ot("dblclick", "onDoubleClick"), Ot("focusin", "onFocus"), Ot("focusout", "onBlur"), Ot(Vo, "onTransitionEnd"), N("onMouseEnter", ["mouseout", "mouseover"]), N("onMouseLeave", ["mouseout", "mouseover"]), N("onPointerEnter", ["pointerout", "pointerover"]), N("onPointerLeave", ["pointerout", "pointerover"]), A("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), A("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), A("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]), A("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), A("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), A("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
  var er = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), lf = new Set("cancel close invalid load scroll toggle".split(" ").concat(er));
  function Wo(e, t, n) {
    var r = e.type || "unknown-event";
    e.currentTarget = n, nc(r, t, void 0, e), e.currentTarget = null;
  }
  function Qo(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var r = e[n], l = r.event;
      r = r.listeners;
      e: {
        var i = void 0;
        if (t) for (var u = r.length - 1; 0 <= u; u--) {
          var o = r[u], s = o.instance, v = o.currentTarget;
          if (o = o.listener, s !== i && l.isPropagationStopped()) break e;
          Wo(l, o, v), i = s;
        }
        else for (u = 0; u < r.length; u++) {
          if (o = r[u], s = o.instance, v = o.currentTarget, o = o.listener, s !== i && l.isPropagationStopped()) break e;
          Wo(l, o, v), i = s;
        }
      }
    }
    if (_r) throw e = Wl, _r = !1, Wl = null, e;
  }
  function le(e, t) {
    var n = t[Ei];
    n === void 0 && (n = t[Ei] = /* @__PURE__ */ new Set());
    var r = e + "__bubble";
    n.has(r) || (Yo(t, e, 2, !1), n.add(r));
  }
  function vi(e, t, n) {
    var r = 0;
    t && (r |= 4), Yo(n, e, r, t);
  }
  var Vr = "_reactListening" + Math.random().toString(36).slice(2);
  function tr(e) {
    if (!e[Vr]) {
      e[Vr] = !0, R.forEach(function(n) {
        n !== "selectionchange" && (lf.has(n) || vi(n, !1, e), vi(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Vr] || (t[Vr] = !0, vi("selectionchange", !1, t));
    }
  }
  function Yo(e, t, n, r) {
    switch (ho(t)) {
      case 1:
        var l = gc;
        break;
      case 4:
        l = kc;
        break;
      default:
        l = Jl;
    }
    n = l.bind(null, t, n, e), l = void 0, !Kl || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (l = !0), r ? l !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: l }) : e.addEventListener(t, n, !0) : l !== void 0 ? e.addEventListener(t, n, { passive: l }) : e.addEventListener(t, n, !1);
  }
  function hi(e, t, n, r, l) {
    var i = r;
    if ((t & 1) === 0 && (t & 2) === 0 && r !== null) e: for (; ; ) {
      if (r === null) return;
      var u = r.tag;
      if (u === 3 || u === 4) {
        var o = r.stateNode.containerInfo;
        if (o === l || o.nodeType === 8 && o.parentNode === l) break;
        if (u === 4) for (u = r.return; u !== null; ) {
          var s = u.tag;
          if ((s === 3 || s === 4) && (s = u.stateNode.containerInfo, s === l || s.nodeType === 8 && s.parentNode === l)) return;
          u = u.return;
        }
        for (; o !== null; ) {
          if (u = Zt(o), u === null) return;
          if (s = u.tag, s === 5 || s === 6) {
            r = i = u;
            continue e;
          }
          o = o.parentNode;
        }
      }
      r = r.return;
    }
    qu(function() {
      var v = i, g = Hl(n), k = [];
      e: {
        var h = Bo.get(e);
        if (h !== void 0) {
          var E = ti, P = e;
          switch (e) {
            case "keypress":
              if (Dr(n) === 0) break e;
            case "keydown":
            case "keyup":
              E = Oc;
              break;
            case "focusin":
              P = "focus", E = li;
              break;
            case "focusout":
              P = "blur", E = li;
              break;
            case "beforeblur":
            case "afterblur":
              E = li;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              E = ko;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              E = Ec;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              E = Fc;
              break;
            case Uo:
            case $o:
            case Ho:
              E = _c;
              break;
            case Vo:
              E = Uc;
              break;
            case "scroll":
              E = wc;
              break;
            case "wheel":
              E = Hc;
              break;
            case "copy":
            case "cut":
            case "paste":
              E = Pc;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              E = So;
          }
          var z = (t & 4) !== 0, pe = !z && e === "scroll", d = z ? h !== null ? h + "Capture" : null : h;
          z = [];
          for (var a = v, m; a !== null; ) {
            m = a;
            var w = m.stateNode;
            if (m.tag === 5 && w !== null && (m = w, d !== null && (w = Fn(a, d), w != null && z.push(nr(a, w, m)))), pe) break;
            a = a.return;
          }
          0 < z.length && (h = new E(h, P, null, n, g), k.push({ event: h, listeners: z }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (h = e === "mouseover" || e === "pointerover", E = e === "mouseout" || e === "pointerout", h && n !== $l && (P = n.relatedTarget || n.fromElement) && (Zt(P) || P[wt])) break e;
          if ((E || h) && (h = g.window === g ? g : (h = g.ownerDocument) ? h.defaultView || h.parentWindow : window, E ? (P = n.relatedTarget || n.toElement, E = v, P = P ? Zt(P) : null, P !== null && (pe = Xt(P), P !== pe || P.tag !== 5 && P.tag !== 6) && (P = null)) : (E = null, P = v), E !== P)) {
            if (z = ko, w = "onMouseLeave", d = "onMouseEnter", a = "mouse", (e === "pointerout" || e === "pointerover") && (z = So, w = "onPointerLeave", d = "onPointerEnter", a = "pointer"), pe = E == null ? h : kn(E), m = P == null ? h : kn(P), h = new z(w, a + "leave", E, n, g), h.target = pe, h.relatedTarget = m, w = null, Zt(g) === v && (z = new z(d, a + "enter", P, n, g), z.target = m, z.relatedTarget = pe, w = z), pe = w, E && P) t: {
              for (z = E, d = P, a = 0, m = z; m; m = yn(m)) a++;
              for (m = 0, w = d; w; w = yn(w)) m++;
              for (; 0 < a - m; ) z = yn(z), a--;
              for (; 0 < m - a; ) d = yn(d), m--;
              for (; a--; ) {
                if (z === d || d !== null && z === d.alternate) break t;
                z = yn(z), d = yn(d);
              }
              z = null;
            }
            else z = null;
            E !== null && Go(k, h, E, z, !1), P !== null && pe !== null && Go(k, pe, P, z, !0);
          }
        }
        e: {
          if (h = v ? kn(v) : window, E = h.nodeName && h.nodeName.toLowerCase(), E === "select" || E === "input" && h.type === "file") var L = Gc;
          else if (Po(h)) if (Lo) L = Jc;
          else {
            L = Zc;
            var j = Xc;
          }
          else (E = h.nodeName) && E.toLowerCase() === "input" && (h.type === "checkbox" || h.type === "radio") && (L = qc);
          if (L && (L = L(e, v))) {
            zo(k, L, n, g);
            break e;
          }
          j && j(e, h, v), e === "focusout" && (j = h._wrapperState) && j.controlled && h.type === "number" && Ml(h, "number", h.value);
        }
        switch (j = v ? kn(v) : window, e) {
          case "focusin":
            (Po(j) || j.contentEditable === "true") && (vn = j, ci = v, bn = null);
            break;
          case "focusout":
            bn = ci = vn = null;
            break;
          case "mousedown":
            fi = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            fi = !1, Fo(k, n, g);
            break;
          case "selectionchange":
            if (tf) break;
          case "keydown":
          case "keyup":
            Fo(k, n, g);
        }
        var O;
        if (ui) e: {
          switch (e) {
            case "compositionstart":
              var U = "onCompositionStart";
              break e;
            case "compositionend":
              U = "onCompositionEnd";
              break e;
            case "compositionupdate":
              U = "onCompositionUpdate";
              break e;
          }
          U = void 0;
        }
        else mn ? _o(e, n) && (U = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (U = "onCompositionStart");
        U && (Eo && n.locale !== "ko" && (mn || U !== "onCompositionStart" ? U === "onCompositionEnd" && mn && (O = yo()) : (jt = g, ei = "value" in jt ? jt.value : jt.textContent, mn = !0)), j = Br(v, U), 0 < j.length && (U = new wo(U, e, null, n, g), k.push({ event: U, listeners: j }), O ? U.data = O : (O = No(n), O !== null && (U.data = O)))), (O = Bc ? Kc(e, n) : Wc(e, n)) && (v = Br(v, "onBeforeInput"), 0 < v.length && (g = new wo("onBeforeInput", "beforeinput", null, n, g), k.push({ event: g, listeners: v }), g.data = O));
      }
      Qo(k, t);
    });
  }
  function nr(e, t, n) {
    return { instance: e, listener: t, currentTarget: n };
  }
  function Br(e, t) {
    for (var n = t + "Capture", r = []; e !== null; ) {
      var l = e, i = l.stateNode;
      l.tag === 5 && i !== null && (l = i, i = Fn(e, n), i != null && r.unshift(nr(e, i, l)), i = Fn(e, t), i != null && r.push(nr(e, i, l))), e = e.return;
    }
    return r;
  }
  function yn(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5);
    return e || null;
  }
  function Go(e, t, n, r, l) {
    for (var i = t._reactName, u = []; n !== null && n !== r; ) {
      var o = n, s = o.alternate, v = o.stateNode;
      if (s !== null && s === r) break;
      o.tag === 5 && v !== null && (o = v, l ? (s = Fn(n, i), s != null && u.unshift(nr(n, s, o))) : l || (s = Fn(n, i), s != null && u.push(nr(n, s, o)))), n = n.return;
    }
    u.length !== 0 && e.push({ event: t, listeners: u });
  }
  var uf = /\r\n?/g, of = /\u0000|\uFFFD/g;
  function Xo(e) {
    return (typeof e == "string" ? e : "" + e).replace(uf, `
`).replace(of, "");
  }
  function Kr(e, t, n) {
    if (t = Xo(t), Xo(e) !== t && n) throw Error(f(425));
  }
  function Wr() {
  }
  var yi = null, gi = null;
  function ki(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var wi = typeof setTimeout == "function" ? setTimeout : void 0, sf = typeof clearTimeout == "function" ? clearTimeout : void 0, Zo = typeof Promise == "function" ? Promise : void 0, af = typeof queueMicrotask == "function" ? queueMicrotask : typeof Zo < "u" ? function(e) {
    return Zo.resolve(null).then(e).catch(cf);
  } : wi;
  function cf(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Si(e, t) {
    var n = t, r = 0;
    do {
      var l = n.nextSibling;
      if (e.removeChild(n), l && l.nodeType === 8) if (n = l.data, n === "/$") {
        if (r === 0) {
          e.removeChild(l), Qn(t);
          return;
        }
        r--;
      } else n !== "$" && n !== "$?" && n !== "$!" || r++;
      n = l;
    } while (n);
    Qn(t);
  }
  function Mt(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?") break;
        if (t === "/$") return null;
      }
    }
    return e;
  }
  function qo(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?") {
          if (t === 0) return e;
          t--;
        } else n === "/$" && t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  var gn = Math.random().toString(36).slice(2), vt = "__reactFiber$" + gn, rr = "__reactProps$" + gn, wt = "__reactContainer$" + gn, Ei = "__reactEvents$" + gn, ff = "__reactListeners$" + gn, df = "__reactHandles$" + gn;
  function Zt(e) {
    var t = e[vt];
    if (t) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[wt] || n[vt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = qo(e); e !== null; ) {
          if (n = e[vt]) return n;
          e = qo(e);
        }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function lr(e) {
    return e = e[vt] || e[wt], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
  }
  function kn(e) {
    if (e.tag === 5 || e.tag === 6) return e.stateNode;
    throw Error(f(33));
  }
  function Qr(e) {
    return e[rr] || null;
  }
  var xi = [], wn = -1;
  function Dt(e) {
    return { current: e };
  }
  function ie(e) {
    0 > wn || (e.current = xi[wn], xi[wn] = null, wn--);
  }
  function re(e, t) {
    wn++, xi[wn] = e.current, e.current = t;
  }
  var Ft = {}, Ne = Dt(Ft), De = Dt(!1), qt = Ft;
  function Sn(e, t) {
    var n = e.type.contextTypes;
    if (!n) return Ft;
    var r = e.stateNode;
    if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
    var l = {}, i;
    for (i in n) l[i] = t[i];
    return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = l), l;
  }
  function Fe(e) {
    return e = e.childContextTypes, e != null;
  }
  function Yr() {
    ie(De), ie(Ne);
  }
  function Jo(e, t, n) {
    if (Ne.current !== Ft) throw Error(f(168));
    re(Ne, t), re(De, n);
  }
  function bo(e, t, n) {
    var r = e.stateNode;
    if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
    r = r.getChildContext();
    for (var l in r) if (!(l in t)) throw Error(f(108, ne(e) || "Unknown", l));
    return _({}, n, r);
  }
  function Gr(e) {
    return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || Ft, qt = Ne.current, re(Ne, e), re(De, De.current), !0;
  }
  function es(e, t, n) {
    var r = e.stateNode;
    if (!r) throw Error(f(169));
    n ? (e = bo(e, t, qt), r.__reactInternalMemoizedMergedChildContext = e, ie(De), ie(Ne), re(Ne, e)) : ie(De), re(De, n);
  }
  var St = null, Xr = !1, Ci = !1;
  function ts(e) {
    St === null ? St = [e] : St.push(e);
  }
  function pf(e) {
    Xr = !0, ts(e);
  }
  function At() {
    if (!Ci && St !== null) {
      Ci = !0;
      var e = 0, t = ee;
      try {
        var n = St;
        for (ee = 1; e < n.length; e++) {
          var r = n[e];
          do
            r = r(!0);
          while (r !== null);
        }
        St = null, Xr = !1;
      } catch (l) {
        throw St !== null && (St = St.slice(e + 1)), no(Ql, At), l;
      } finally {
        ee = t, Ci = !1;
      }
    }
    return null;
  }
  var En = [], xn = 0, Zr = null, qr = 0, Ze = [], qe = 0, Jt = null, Et = 1, xt = "";
  function bt(e, t) {
    En[xn++] = qr, En[xn++] = Zr, Zr = e, qr = t;
  }
  function ns(e, t, n) {
    Ze[qe++] = Et, Ze[qe++] = xt, Ze[qe++] = Jt, Jt = e;
    var r = Et;
    e = xt;
    var l = 32 - lt(r) - 1;
    r &= ~(1 << l), n += 1;
    var i = 32 - lt(t) + l;
    if (30 < i) {
      var u = l - l % 5;
      i = (r & (1 << u) - 1).toString(32), r >>= u, l -= u, Et = 1 << 32 - lt(t) + l | n << l | r, xt = i + e;
    } else Et = 1 << i | n << l | r, xt = e;
  }
  function _i(e) {
    e.return !== null && (bt(e, 1), ns(e, 1, 0));
  }
  function Ni(e) {
    for (; e === Zr; ) Zr = En[--xn], En[xn] = null, qr = En[--xn], En[xn] = null;
    for (; e === Jt; ) Jt = Ze[--qe], Ze[qe] = null, xt = Ze[--qe], Ze[qe] = null, Et = Ze[--qe], Ze[qe] = null;
  }
  var Qe = null, Ye = null, oe = !1, ut = null;
  function rs(e, t) {
    var n = tt(5, null, null, 0);
    n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
  }
  function ls(e, t) {
    switch (e.tag) {
      case 5:
        var n = e.type;
        return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, Qe = e, Ye = Mt(t.firstChild), !0) : !1;
      case 6:
        return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, Qe = e, Ye = null, !0) : !1;
      case 13:
        return t = t.nodeType !== 8 ? null : t, t !== null ? (n = Jt !== null ? { id: Et, overflow: xt } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = tt(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, Qe = e, Ye = null, !0) : !1;
      default:
        return !1;
    }
  }
  function Pi(e) {
    return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
  }
  function zi(e) {
    if (oe) {
      var t = Ye;
      if (t) {
        var n = t;
        if (!ls(e, t)) {
          if (Pi(e)) throw Error(f(418));
          t = Mt(n.nextSibling);
          var r = Qe;
          t && ls(e, t) ? rs(r, n) : (e.flags = e.flags & -4097 | 2, oe = !1, Qe = e);
        }
      } else {
        if (Pi(e)) throw Error(f(418));
        e.flags = e.flags & -4097 | 2, oe = !1, Qe = e;
      }
    }
  }
  function is(e) {
    for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
    Qe = e;
  }
  function Jr(e) {
    if (e !== Qe) return !1;
    if (!oe) return is(e), oe = !0, !1;
    var t;
    if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !ki(e.type, e.memoizedProps)), t && (t = Ye)) {
      if (Pi(e)) throw us(), Error(f(418));
      for (; t; ) rs(e, t), t = Mt(t.nextSibling);
    }
    if (is(e), e.tag === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(f(317));
      e: {
        for (e = e.nextSibling, t = 0; e; ) {
          if (e.nodeType === 8) {
            var n = e.data;
            if (n === "/$") {
              if (t === 0) {
                Ye = Mt(e.nextSibling);
                break e;
              }
              t--;
            } else n !== "$" && n !== "$!" && n !== "$?" || t++;
          }
          e = e.nextSibling;
        }
        Ye = null;
      }
    } else Ye = Qe ? Mt(e.stateNode.nextSibling) : null;
    return !0;
  }
  function us() {
    for (var e = Ye; e; ) e = Mt(e.nextSibling);
  }
  function Cn() {
    Ye = Qe = null, oe = !1;
  }
  function Li(e) {
    ut === null ? ut = [e] : ut.push(e);
  }
  var mf = _e.ReactCurrentBatchConfig;
  function ir(e, t, n) {
    if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
      if (n._owner) {
        if (n = n._owner, n) {
          if (n.tag !== 1) throw Error(f(309));
          var r = n.stateNode;
        }
        if (!r) throw Error(f(147, e));
        var l = r, i = "" + e;
        return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === i ? t.ref : (t = function(u) {
          var o = l.refs;
          u === null ? delete o[i] : o[i] = u;
        }, t._stringRef = i, t);
      }
      if (typeof e != "string") throw Error(f(284));
      if (!n._owner) throw Error(f(290, e));
    }
    return e;
  }
  function br(e, t) {
    throw e = Object.prototype.toString.call(t), Error(f(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
  }
  function os(e) {
    var t = e._init;
    return t(e._payload);
  }
  function ss(e) {
    function t(d, a) {
      if (e) {
        var m = d.deletions;
        m === null ? (d.deletions = [a], d.flags |= 16) : m.push(a);
      }
    }
    function n(d, a) {
      if (!e) return null;
      for (; a !== null; ) t(d, a), a = a.sibling;
      return null;
    }
    function r(d, a) {
      for (d = /* @__PURE__ */ new Map(); a !== null; ) a.key !== null ? d.set(a.key, a) : d.set(a.index, a), a = a.sibling;
      return d;
    }
    function l(d, a) {
      return d = Qt(d, a), d.index = 0, d.sibling = null, d;
    }
    function i(d, a, m) {
      return d.index = m, e ? (m = d.alternate, m !== null ? (m = m.index, m < a ? (d.flags |= 2, a) : m) : (d.flags |= 2, a)) : (d.flags |= 1048576, a);
    }
    function u(d) {
      return e && d.alternate === null && (d.flags |= 2), d;
    }
    function o(d, a, m, w) {
      return a === null || a.tag !== 6 ? (a = wu(m, d.mode, w), a.return = d, a) : (a = l(a, m), a.return = d, a);
    }
    function s(d, a, m, w) {
      var L = m.type;
      return L === Oe ? g(d, a, m.props.children, w, m.key) : a !== null && (a.elementType === L || typeof L == "object" && L !== null && L.$$typeof === Me && os(L) === a.type) ? (w = l(a, m.props), w.ref = ir(d, a, m), w.return = d, w) : (w = xl(m.type, m.key, m.props, null, d.mode, w), w.ref = ir(d, a, m), w.return = d, w);
    }
    function v(d, a, m, w) {
      return a === null || a.tag !== 4 || a.stateNode.containerInfo !== m.containerInfo || a.stateNode.implementation !== m.implementation ? (a = Su(m, d.mode, w), a.return = d, a) : (a = l(a, m.children || []), a.return = d, a);
    }
    function g(d, a, m, w, L) {
      return a === null || a.tag !== 7 ? (a = sn(m, d.mode, w, L), a.return = d, a) : (a = l(a, m), a.return = d, a);
    }
    function k(d, a, m) {
      if (typeof a == "string" && a !== "" || typeof a == "number") return a = wu("" + a, d.mode, m), a.return = d, a;
      if (typeof a == "object" && a !== null) {
        switch (a.$$typeof) {
          case nt:
            return m = xl(a.type, a.key, a.props, null, d.mode, m), m.ref = ir(d, null, a), m.return = d, m;
          case Re:
            return a = Su(a, d.mode, m), a.return = d, a;
          case Me:
            var w = a._init;
            return k(d, w(a._payload), m);
        }
        if (On(a) || F(a)) return a = sn(a, d.mode, m, null), a.return = d, a;
        br(d, a);
      }
      return null;
    }
    function h(d, a, m, w) {
      var L = a !== null ? a.key : null;
      if (typeof m == "string" && m !== "" || typeof m == "number") return L !== null ? null : o(d, a, "" + m, w);
      if (typeof m == "object" && m !== null) {
        switch (m.$$typeof) {
          case nt:
            return m.key === L ? s(d, a, m, w) : null;
          case Re:
            return m.key === L ? v(d, a, m, w) : null;
          case Me:
            return L = m._init, h(
              d,
              a,
              L(m._payload),
              w
            );
        }
        if (On(m) || F(m)) return L !== null ? null : g(d, a, m, w, null);
        br(d, m);
      }
      return null;
    }
    function E(d, a, m, w, L) {
      if (typeof w == "string" && w !== "" || typeof w == "number") return d = d.get(m) || null, o(a, d, "" + w, L);
      if (typeof w == "object" && w !== null) {
        switch (w.$$typeof) {
          case nt:
            return d = d.get(w.key === null ? m : w.key) || null, s(a, d, w, L);
          case Re:
            return d = d.get(w.key === null ? m : w.key) || null, v(a, d, w, L);
          case Me:
            var j = w._init;
            return E(d, a, m, j(w._payload), L);
        }
        if (On(w) || F(w)) return d = d.get(m) || null, g(a, d, w, L, null);
        br(a, w);
      }
      return null;
    }
    function P(d, a, m, w) {
      for (var L = null, j = null, O = a, U = a = 0, ke = null; O !== null && U < m.length; U++) {
        O.index > U ? (ke = O, O = null) : ke = O.sibling;
        var q = h(d, O, m[U], w);
        if (q === null) {
          O === null && (O = ke);
          break;
        }
        e && O && q.alternate === null && t(d, O), a = i(q, a, U), j === null ? L = q : j.sibling = q, j = q, O = ke;
      }
      if (U === m.length) return n(d, O), oe && bt(d, U), L;
      if (O === null) {
        for (; U < m.length; U++) O = k(d, m[U], w), O !== null && (a = i(O, a, U), j === null ? L = O : j.sibling = O, j = O);
        return oe && bt(d, U), L;
      }
      for (O = r(d, O); U < m.length; U++) ke = E(O, d, U, m[U], w), ke !== null && (e && ke.alternate !== null && O.delete(ke.key === null ? U : ke.key), a = i(ke, a, U), j === null ? L = ke : j.sibling = ke, j = ke);
      return e && O.forEach(function(Yt) {
        return t(d, Yt);
      }), oe && bt(d, U), L;
    }
    function z(d, a, m, w) {
      var L = F(m);
      if (typeof L != "function") throw Error(f(150));
      if (m = L.call(m), m == null) throw Error(f(151));
      for (var j = L = null, O = a, U = a = 0, ke = null, q = m.next(); O !== null && !q.done; U++, q = m.next()) {
        O.index > U ? (ke = O, O = null) : ke = O.sibling;
        var Yt = h(d, O, q.value, w);
        if (Yt === null) {
          O === null && (O = ke);
          break;
        }
        e && O && Yt.alternate === null && t(d, O), a = i(Yt, a, U), j === null ? L = Yt : j.sibling = Yt, j = Yt, O = ke;
      }
      if (q.done) return n(
        d,
        O
      ), oe && bt(d, U), L;
      if (O === null) {
        for (; !q.done; U++, q = m.next()) q = k(d, q.value, w), q !== null && (a = i(q, a, U), j === null ? L = q : j.sibling = q, j = q);
        return oe && bt(d, U), L;
      }
      for (O = r(d, O); !q.done; U++, q = m.next()) q = E(O, d, U, q.value, w), q !== null && (e && q.alternate !== null && O.delete(q.key === null ? U : q.key), a = i(q, a, U), j === null ? L = q : j.sibling = q, j = q);
      return e && O.forEach(function(Yf) {
        return t(d, Yf);
      }), oe && bt(d, U), L;
    }
    function pe(d, a, m, w) {
      if (typeof m == "object" && m !== null && m.type === Oe && m.key === null && (m = m.props.children), typeof m == "object" && m !== null) {
        switch (m.$$typeof) {
          case nt:
            e: {
              for (var L = m.key, j = a; j !== null; ) {
                if (j.key === L) {
                  if (L = m.type, L === Oe) {
                    if (j.tag === 7) {
                      n(d, j.sibling), a = l(j, m.props.children), a.return = d, d = a;
                      break e;
                    }
                  } else if (j.elementType === L || typeof L == "object" && L !== null && L.$$typeof === Me && os(L) === j.type) {
                    n(d, j.sibling), a = l(j, m.props), a.ref = ir(d, j, m), a.return = d, d = a;
                    break e;
                  }
                  n(d, j);
                  break;
                } else t(d, j);
                j = j.sibling;
              }
              m.type === Oe ? (a = sn(m.props.children, d.mode, w, m.key), a.return = d, d = a) : (w = xl(m.type, m.key, m.props, null, d.mode, w), w.ref = ir(d, a, m), w.return = d, d = w);
            }
            return u(d);
          case Re:
            e: {
              for (j = m.key; a !== null; ) {
                if (a.key === j) if (a.tag === 4 && a.stateNode.containerInfo === m.containerInfo && a.stateNode.implementation === m.implementation) {
                  n(d, a.sibling), a = l(a, m.children || []), a.return = d, d = a;
                  break e;
                } else {
                  n(d, a);
                  break;
                }
                else t(d, a);
                a = a.sibling;
              }
              a = Su(m, d.mode, w), a.return = d, d = a;
            }
            return u(d);
          case Me:
            return j = m._init, pe(d, a, j(m._payload), w);
        }
        if (On(m)) return P(d, a, m, w);
        if (F(m)) return z(d, a, m, w);
        br(d, m);
      }
      return typeof m == "string" && m !== "" || typeof m == "number" ? (m = "" + m, a !== null && a.tag === 6 ? (n(d, a.sibling), a = l(a, m), a.return = d, d = a) : (n(d, a), a = wu(m, d.mode, w), a.return = d, d = a), u(d)) : n(d, a);
    }
    return pe;
  }
  var _n = ss(!0), as = ss(!1), el = Dt(null), tl = null, Nn = null, Ti = null;
  function Ri() {
    Ti = Nn = tl = null;
  }
  function Ii(e) {
    var t = el.current;
    ie(el), e._currentValue = t;
  }
  function ji(e, t, n) {
    for (; e !== null; ) {
      var r = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function Pn(e, t) {
    tl = e, Ti = Nn = null, e = e.dependencies, e !== null && e.firstContext !== null && ((e.lanes & t) !== 0 && (Ae = !0), e.firstContext = null);
  }
  function Je(e) {
    var t = e._currentValue;
    if (Ti !== e) if (e = { context: e, memoizedValue: t, next: null }, Nn === null) {
      if (tl === null) throw Error(f(308));
      Nn = e, tl.dependencies = { lanes: 0, firstContext: e };
    } else Nn = Nn.next = e;
    return t;
  }
  var en = null;
  function Oi(e) {
    en === null ? en = [e] : en.push(e);
  }
  function cs(e, t, n, r) {
    var l = t.interleaved;
    return l === null ? (n.next = n, Oi(t)) : (n.next = l.next, l.next = n), t.interleaved = n, Ct(e, r);
  }
  function Ct(e, t) {
    e.lanes |= t;
    var n = e.alternate;
    for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
    return n.tag === 3 ? n.stateNode : null;
  }
  var Ut = !1;
  function Mi(e) {
    e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
  }
  function fs(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
  }
  function _t(e, t) {
    return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function $t(e, t, n) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (r = r.shared, (G & 2) !== 0) {
      var l = r.pending;
      return l === null ? t.next = t : (t.next = l.next, l.next = t), r.pending = t, Ct(e, n);
    }
    return l = r.interleaved, l === null ? (t.next = t, Oi(r)) : (t.next = l.next, l.next = t), r.interleaved = t, Ct(e, n);
  }
  function nl(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, Xl(e, n);
    }
  }
  function ds(e, t) {
    var n = e.updateQueue, r = e.alternate;
    if (r !== null && (r = r.updateQueue, n === r)) {
      var l = null, i = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var u = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
          i === null ? l = i = u : i = i.next = u, n = n.next;
        } while (n !== null);
        i === null ? l = i = t : i = i.next = t;
      } else l = i = t;
      n = { baseState: r.baseState, firstBaseUpdate: l, lastBaseUpdate: i, shared: r.shared, effects: r.effects }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  function rl(e, t, n, r) {
    var l = e.updateQueue;
    Ut = !1;
    var i = l.firstBaseUpdate, u = l.lastBaseUpdate, o = l.shared.pending;
    if (o !== null) {
      l.shared.pending = null;
      var s = o, v = s.next;
      s.next = null, u === null ? i = v : u.next = v, u = s;
      var g = e.alternate;
      g !== null && (g = g.updateQueue, o = g.lastBaseUpdate, o !== u && (o === null ? g.firstBaseUpdate = v : o.next = v, g.lastBaseUpdate = s));
    }
    if (i !== null) {
      var k = l.baseState;
      u = 0, g = v = s = null, o = i;
      do {
        var h = o.lane, E = o.eventTime;
        if ((r & h) === h) {
          g !== null && (g = g.next = {
            eventTime: E,
            lane: 0,
            tag: o.tag,
            payload: o.payload,
            callback: o.callback,
            next: null
          });
          e: {
            var P = e, z = o;
            switch (h = t, E = n, z.tag) {
              case 1:
                if (P = z.payload, typeof P == "function") {
                  k = P.call(E, k, h);
                  break e;
                }
                k = P;
                break e;
              case 3:
                P.flags = P.flags & -65537 | 128;
              case 0:
                if (P = z.payload, h = typeof P == "function" ? P.call(E, k, h) : P, h == null) break e;
                k = _({}, k, h);
                break e;
              case 2:
                Ut = !0;
            }
          }
          o.callback !== null && o.lane !== 0 && (e.flags |= 64, h = l.effects, h === null ? l.effects = [o] : h.push(o));
        } else E = { eventTime: E, lane: h, tag: o.tag, payload: o.payload, callback: o.callback, next: null }, g === null ? (v = g = E, s = k) : g = g.next = E, u |= h;
        if (o = o.next, o === null) {
          if (o = l.shared.pending, o === null) break;
          h = o, o = h.next, h.next = null, l.lastBaseUpdate = h, l.shared.pending = null;
        }
      } while (!0);
      if (g === null && (s = k), l.baseState = s, l.firstBaseUpdate = v, l.lastBaseUpdate = g, t = l.shared.interleaved, t !== null) {
        l = t;
        do
          u |= l.lane, l = l.next;
        while (l !== t);
      } else i === null && (l.shared.lanes = 0);
      rn |= u, e.lanes = u, e.memoizedState = k;
    }
  }
  function ps(e, t, n) {
    if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
      var r = e[t], l = r.callback;
      if (l !== null) {
        if (r.callback = null, r = n, typeof l != "function") throw Error(f(191, l));
        l.call(r);
      }
    }
  }
  var ur = {}, ht = Dt(ur), or = Dt(ur), sr = Dt(ur);
  function tn(e) {
    if (e === ur) throw Error(f(174));
    return e;
  }
  function Di(e, t) {
    switch (re(sr, t), re(or, e), re(ht, ur), e = t.nodeType, e) {
      case 9:
      case 11:
        t = (t = t.documentElement) ? t.namespaceURI : Fl(null, "");
        break;
      default:
        e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = Fl(t, e);
    }
    ie(ht), re(ht, t);
  }
  function zn() {
    ie(ht), ie(or), ie(sr);
  }
  function ms(e) {
    tn(sr.current);
    var t = tn(ht.current), n = Fl(t, e.type);
    t !== n && (re(or, e), re(ht, n));
  }
  function Fi(e) {
    or.current === e && (ie(ht), ie(or));
  }
  var se = Dt(0);
  function ll(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || n.data === "$?" || n.data === "$!")) return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== void 0) {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var Ai = [];
  function Ui() {
    for (var e = 0; e < Ai.length; e++) Ai[e]._workInProgressVersionPrimary = null;
    Ai.length = 0;
  }
  var il = _e.ReactCurrentDispatcher, $i = _e.ReactCurrentBatchConfig, nn = 0, ae = null, ve = null, ye = null, ul = !1, ar = !1, cr = 0, vf = 0;
  function Pe() {
    throw Error(f(321));
  }
  function Hi(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++) if (!it(e[n], t[n])) return !1;
    return !0;
  }
  function Vi(e, t, n, r, l, i) {
    if (nn = i, ae = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, il.current = e === null || e.memoizedState === null ? kf : wf, e = n(r, l), ar) {
      i = 0;
      do {
        if (ar = !1, cr = 0, 25 <= i) throw Error(f(301));
        i += 1, ye = ve = null, t.updateQueue = null, il.current = Sf, e = n(r, l);
      } while (ar);
    }
    if (il.current = al, t = ve !== null && ve.next !== null, nn = 0, ye = ve = ae = null, ul = !1, t) throw Error(f(300));
    return e;
  }
  function Bi() {
    var e = cr !== 0;
    return cr = 0, e;
  }
  function yt() {
    var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return ye === null ? ae.memoizedState = ye = e : ye = ye.next = e, ye;
  }
  function be() {
    if (ve === null) {
      var e = ae.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = ve.next;
    var t = ye === null ? ae.memoizedState : ye.next;
    if (t !== null) ye = t, ve = e;
    else {
      if (e === null) throw Error(f(310));
      ve = e, e = { memoizedState: ve.memoizedState, baseState: ve.baseState, baseQueue: ve.baseQueue, queue: ve.queue, next: null }, ye === null ? ae.memoizedState = ye = e : ye = ye.next = e;
    }
    return ye;
  }
  function fr(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Ki(e) {
    var t = be(), n = t.queue;
    if (n === null) throw Error(f(311));
    n.lastRenderedReducer = e;
    var r = ve, l = r.baseQueue, i = n.pending;
    if (i !== null) {
      if (l !== null) {
        var u = l.next;
        l.next = i.next, i.next = u;
      }
      r.baseQueue = l = i, n.pending = null;
    }
    if (l !== null) {
      i = l.next, r = r.baseState;
      var o = u = null, s = null, v = i;
      do {
        var g = v.lane;
        if ((nn & g) === g) s !== null && (s = s.next = { lane: 0, action: v.action, hasEagerState: v.hasEagerState, eagerState: v.eagerState, next: null }), r = v.hasEagerState ? v.eagerState : e(r, v.action);
        else {
          var k = {
            lane: g,
            action: v.action,
            hasEagerState: v.hasEagerState,
            eagerState: v.eagerState,
            next: null
          };
          s === null ? (o = s = k, u = r) : s = s.next = k, ae.lanes |= g, rn |= g;
        }
        v = v.next;
      } while (v !== null && v !== i);
      s === null ? u = r : s.next = o, it(r, t.memoizedState) || (Ae = !0), t.memoizedState = r, t.baseState = u, t.baseQueue = s, n.lastRenderedState = r;
    }
    if (e = n.interleaved, e !== null) {
      l = e;
      do
        i = l.lane, ae.lanes |= i, rn |= i, l = l.next;
      while (l !== e);
    } else l === null && (n.lanes = 0);
    return [t.memoizedState, n.dispatch];
  }
  function Wi(e) {
    var t = be(), n = t.queue;
    if (n === null) throw Error(f(311));
    n.lastRenderedReducer = e;
    var r = n.dispatch, l = n.pending, i = t.memoizedState;
    if (l !== null) {
      n.pending = null;
      var u = l = l.next;
      do
        i = e(i, u.action), u = u.next;
      while (u !== l);
      it(i, t.memoizedState) || (Ae = !0), t.memoizedState = i, t.baseQueue === null && (t.baseState = i), n.lastRenderedState = i;
    }
    return [i, r];
  }
  function vs() {
  }
  function hs(e, t) {
    var n = ae, r = be(), l = t(), i = !it(r.memoizedState, l);
    if (i && (r.memoizedState = l, Ae = !0), r = r.queue, Qi(ks.bind(null, n, r, e), [e]), r.getSnapshot !== t || i || ye !== null && ye.memoizedState.tag & 1) {
      if (n.flags |= 2048, dr(9, gs.bind(null, n, r, l, t), void 0, null), ge === null) throw Error(f(349));
      (nn & 30) !== 0 || ys(n, t, l);
    }
    return l;
  }
  function ys(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = ae.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, ae.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function gs(e, t, n, r) {
    t.value = n, t.getSnapshot = r, ws(t) && Ss(e);
  }
  function ks(e, t, n) {
    return n(function() {
      ws(t) && Ss(e);
    });
  }
  function ws(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !it(e, n);
    } catch {
      return !0;
    }
  }
  function Ss(e) {
    var t = Ct(e, 1);
    t !== null && ct(t, e, 1, -1);
  }
  function Es(e) {
    var t = yt();
    return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: fr, lastRenderedState: e }, t.queue = e, e = e.dispatch = gf.bind(null, ae, e), [t.memoizedState, e];
  }
  function dr(e, t, n, r) {
    return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = ae.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, ae.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
  }
  function xs() {
    return be().memoizedState;
  }
  function ol(e, t, n, r) {
    var l = yt();
    ae.flags |= e, l.memoizedState = dr(1 | t, n, void 0, r === void 0 ? null : r);
  }
  function sl(e, t, n, r) {
    var l = be();
    r = r === void 0 ? null : r;
    var i = void 0;
    if (ve !== null) {
      var u = ve.memoizedState;
      if (i = u.destroy, r !== null && Hi(r, u.deps)) {
        l.memoizedState = dr(t, n, i, r);
        return;
      }
    }
    ae.flags |= e, l.memoizedState = dr(1 | t, n, i, r);
  }
  function Cs(e, t) {
    return ol(8390656, 8, e, t);
  }
  function Qi(e, t) {
    return sl(2048, 8, e, t);
  }
  function _s(e, t) {
    return sl(4, 2, e, t);
  }
  function Ns(e, t) {
    return sl(4, 4, e, t);
  }
  function Ps(e, t) {
    if (typeof t == "function") return e = e(), t(e), function() {
      t(null);
    };
    if (t != null) return e = e(), t.current = e, function() {
      t.current = null;
    };
  }
  function zs(e, t, n) {
    return n = n != null ? n.concat([e]) : null, sl(4, 4, Ps.bind(null, t, e), n);
  }
  function Yi() {
  }
  function Ls(e, t) {
    var n = be();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Hi(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
  }
  function Ts(e, t) {
    var n = be();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Hi(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
  }
  function Rs(e, t, n) {
    return (nn & 21) === 0 ? (e.baseState && (e.baseState = !1, Ae = !0), e.memoizedState = n) : (it(n, t) || (n = uo(), ae.lanes |= n, rn |= n, e.baseState = !0), t);
  }
  function hf(e, t) {
    var n = ee;
    ee = n !== 0 && 4 > n ? n : 4, e(!0);
    var r = $i.transition;
    $i.transition = {};
    try {
      e(!1), t();
    } finally {
      ee = n, $i.transition = r;
    }
  }
  function Is() {
    return be().memoizedState;
  }
  function yf(e, t, n) {
    var r = Kt(e);
    if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, js(e)) Os(t, n);
    else if (n = cs(e, t, n, r), n !== null) {
      var l = je();
      ct(n, e, r, l), Ms(n, t, r);
    }
  }
  function gf(e, t, n) {
    var r = Kt(e), l = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
    if (js(e)) Os(t, l);
    else {
      var i = e.alternate;
      if (e.lanes === 0 && (i === null || i.lanes === 0) && (i = t.lastRenderedReducer, i !== null)) try {
        var u = t.lastRenderedState, o = i(u, n);
        if (l.hasEagerState = !0, l.eagerState = o, it(o, u)) {
          var s = t.interleaved;
          s === null ? (l.next = l, Oi(t)) : (l.next = s.next, s.next = l), t.interleaved = l;
          return;
        }
      } catch {
      } finally {
      }
      n = cs(e, t, l, r), n !== null && (l = je(), ct(n, e, r, l), Ms(n, t, r));
    }
  }
  function js(e) {
    var t = e.alternate;
    return e === ae || t !== null && t === ae;
  }
  function Os(e, t) {
    ar = ul = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function Ms(e, t, n) {
    if ((n & 4194240) !== 0) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, Xl(e, n);
    }
  }
  var al = { readContext: Je, useCallback: Pe, useContext: Pe, useEffect: Pe, useImperativeHandle: Pe, useInsertionEffect: Pe, useLayoutEffect: Pe, useMemo: Pe, useReducer: Pe, useRef: Pe, useState: Pe, useDebugValue: Pe, useDeferredValue: Pe, useTransition: Pe, useMutableSource: Pe, useSyncExternalStore: Pe, useId: Pe, unstable_isNewReconciler: !1 }, kf = { readContext: Je, useCallback: function(e, t) {
    return yt().memoizedState = [e, t === void 0 ? null : t], e;
  }, useContext: Je, useEffect: Cs, useImperativeHandle: function(e, t, n) {
    return n = n != null ? n.concat([e]) : null, ol(
      4194308,
      4,
      Ps.bind(null, t, e),
      n
    );
  }, useLayoutEffect: function(e, t) {
    return ol(4194308, 4, e, t);
  }, useInsertionEffect: function(e, t) {
    return ol(4, 2, e, t);
  }, useMemo: function(e, t) {
    var n = yt();
    return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
  }, useReducer: function(e, t, n) {
    var r = yt();
    return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = yf.bind(null, ae, e), [r.memoizedState, e];
  }, useRef: function(e) {
    var t = yt();
    return e = { current: e }, t.memoizedState = e;
  }, useState: Es, useDebugValue: Yi, useDeferredValue: function(e) {
    return yt().memoizedState = e;
  }, useTransition: function() {
    var e = Es(!1), t = e[0];
    return e = hf.bind(null, e[1]), yt().memoizedState = e, [t, e];
  }, useMutableSource: function() {
  }, useSyncExternalStore: function(e, t, n) {
    var r = ae, l = yt();
    if (oe) {
      if (n === void 0) throw Error(f(407));
      n = n();
    } else {
      if (n = t(), ge === null) throw Error(f(349));
      (nn & 30) !== 0 || ys(r, t, n);
    }
    l.memoizedState = n;
    var i = { value: n, getSnapshot: t };
    return l.queue = i, Cs(ks.bind(
      null,
      r,
      i,
      e
    ), [e]), r.flags |= 2048, dr(9, gs.bind(null, r, i, n, t), void 0, null), n;
  }, useId: function() {
    var e = yt(), t = ge.identifierPrefix;
    if (oe) {
      var n = xt, r = Et;
      n = (r & ~(1 << 32 - lt(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = cr++, 0 < n && (t += "H" + n.toString(32)), t += ":";
    } else n = vf++, t = ":" + t + "r" + n.toString(32) + ":";
    return e.memoizedState = t;
  }, unstable_isNewReconciler: !1 }, wf = {
    readContext: Je,
    useCallback: Ls,
    useContext: Je,
    useEffect: Qi,
    useImperativeHandle: zs,
    useInsertionEffect: _s,
    useLayoutEffect: Ns,
    useMemo: Ts,
    useReducer: Ki,
    useRef: xs,
    useState: function() {
      return Ki(fr);
    },
    useDebugValue: Yi,
    useDeferredValue: function(e) {
      var t = be();
      return Rs(t, ve.memoizedState, e);
    },
    useTransition: function() {
      var e = Ki(fr)[0], t = be().memoizedState;
      return [e, t];
    },
    useMutableSource: vs,
    useSyncExternalStore: hs,
    useId: Is,
    unstable_isNewReconciler: !1
  }, Sf = { readContext: Je, useCallback: Ls, useContext: Je, useEffect: Qi, useImperativeHandle: zs, useInsertionEffect: _s, useLayoutEffect: Ns, useMemo: Ts, useReducer: Wi, useRef: xs, useState: function() {
    return Wi(fr);
  }, useDebugValue: Yi, useDeferredValue: function(e) {
    var t = be();
    return ve === null ? t.memoizedState = e : Rs(t, ve.memoizedState, e);
  }, useTransition: function() {
    var e = Wi(fr)[0], t = be().memoizedState;
    return [e, t];
  }, useMutableSource: vs, useSyncExternalStore: hs, useId: Is, unstable_isNewReconciler: !1 };
  function ot(e, t) {
    if (e && e.defaultProps) {
      t = _({}, t), e = e.defaultProps;
      for (var n in e) t[n] === void 0 && (t[n] = e[n]);
      return t;
    }
    return t;
  }
  function Gi(e, t, n, r) {
    t = e.memoizedState, n = n(r, t), n = n == null ? t : _({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var cl = { isMounted: function(e) {
    return (e = e._reactInternals) ? Xt(e) === e : !1;
  }, enqueueSetState: function(e, t, n) {
    e = e._reactInternals;
    var r = je(), l = Kt(e), i = _t(r, l);
    i.payload = t, n != null && (i.callback = n), t = $t(e, i, l), t !== null && (ct(t, e, l, r), nl(t, e, l));
  }, enqueueReplaceState: function(e, t, n) {
    e = e._reactInternals;
    var r = je(), l = Kt(e), i = _t(r, l);
    i.tag = 1, i.payload = t, n != null && (i.callback = n), t = $t(e, i, l), t !== null && (ct(t, e, l, r), nl(t, e, l));
  }, enqueueForceUpdate: function(e, t) {
    e = e._reactInternals;
    var n = je(), r = Kt(e), l = _t(n, r);
    l.tag = 2, t != null && (l.callback = t), t = $t(e, l, r), t !== null && (ct(t, e, r, n), nl(t, e, r));
  } };
  function Ds(e, t, n, r, l, i, u) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, i, u) : t.prototype && t.prototype.isPureReactComponent ? !Jn(n, r) || !Jn(l, i) : !0;
  }
  function Fs(e, t, n) {
    var r = !1, l = Ft, i = t.contextType;
    return typeof i == "object" && i !== null ? i = Je(i) : (l = Fe(t) ? qt : Ne.current, r = t.contextTypes, i = (r = r != null) ? Sn(e, l) : Ft), t = new t(n, i), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = cl, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = l, e.__reactInternalMemoizedMaskedChildContext = i), t;
  }
  function As(e, t, n, r) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && cl.enqueueReplaceState(t, t.state, null);
  }
  function Xi(e, t, n, r) {
    var l = e.stateNode;
    l.props = n, l.state = e.memoizedState, l.refs = {}, Mi(e);
    var i = t.contextType;
    typeof i == "object" && i !== null ? l.context = Je(i) : (i = Fe(t) ? qt : Ne.current, l.context = Sn(e, i)), l.state = e.memoizedState, i = t.getDerivedStateFromProps, typeof i == "function" && (Gi(e, t, i, n), l.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof l.getSnapshotBeforeUpdate == "function" || typeof l.UNSAFE_componentWillMount != "function" && typeof l.componentWillMount != "function" || (t = l.state, typeof l.componentWillMount == "function" && l.componentWillMount(), typeof l.UNSAFE_componentWillMount == "function" && l.UNSAFE_componentWillMount(), t !== l.state && cl.enqueueReplaceState(l, l.state, null), rl(e, n, l, r), l.state = e.memoizedState), typeof l.componentDidMount == "function" && (e.flags |= 4194308);
  }
  function Ln(e, t) {
    try {
      var n = "", r = t;
      do
        n += X(r), r = r.return;
      while (r);
      var l = n;
    } catch (i) {
      l = `
Error generating stack: ` + i.message + `
` + i.stack;
    }
    return { value: e, source: t, stack: l, digest: null };
  }
  function Zi(e, t, n) {
    return { value: e, source: null, stack: n ?? null, digest: t ?? null };
  }
  function qi(e, t) {
    try {
      console.error(t.value);
    } catch (n) {
      setTimeout(function() {
        throw n;
      });
    }
  }
  var Ef = typeof WeakMap == "function" ? WeakMap : Map;
  function Us(e, t, n) {
    n = _t(-1, n), n.tag = 3, n.payload = { element: null };
    var r = t.value;
    return n.callback = function() {
      yl || (yl = !0, du = r), qi(e, t);
    }, n;
  }
  function $s(e, t, n) {
    n = _t(-1, n), n.tag = 3;
    var r = e.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var l = t.value;
      n.payload = function() {
        return r(l);
      }, n.callback = function() {
        qi(e, t);
      };
    }
    var i = e.stateNode;
    return i !== null && typeof i.componentDidCatch == "function" && (n.callback = function() {
      qi(e, t), typeof r != "function" && (Vt === null ? Vt = /* @__PURE__ */ new Set([this]) : Vt.add(this));
      var u = t.stack;
      this.componentDidCatch(t.value, { componentStack: u !== null ? u : "" });
    }), n;
  }
  function Hs(e, t, n) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new Ef();
      var l = /* @__PURE__ */ new Set();
      r.set(t, l);
    } else l = r.get(t), l === void 0 && (l = /* @__PURE__ */ new Set(), r.set(t, l));
    l.has(n) || (l.add(n), e = Df.bind(null, e, t, n), t.then(e, e));
  }
  function Vs(e) {
    do {
      var t;
      if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
      e = e.return;
    } while (e !== null);
    return null;
  }
  function Bs(e, t, n, r, l) {
    return (e.mode & 1) === 0 ? (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = _t(-1, 1), t.tag = 2, $t(n, t, 1))), n.lanes |= 1), e) : (e.flags |= 65536, e.lanes = l, e);
  }
  var xf = _e.ReactCurrentOwner, Ae = !1;
  function Ie(e, t, n, r) {
    t.child = e === null ? as(t, null, n, r) : _n(t, e.child, n, r);
  }
  function Ks(e, t, n, r, l) {
    n = n.render;
    var i = t.ref;
    return Pn(t, l), r = Vi(e, t, n, r, i, l), n = Bi(), e !== null && !Ae ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, Nt(e, t, l)) : (oe && n && _i(t), t.flags |= 1, Ie(e, t, r, l), t.child);
  }
  function Ws(e, t, n, r, l) {
    if (e === null) {
      var i = n.type;
      return typeof i == "function" && !ku(i) && i.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = i, Qs(e, t, i, r, l)) : (e = xl(n.type, null, r, t, t.mode, l), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (i = e.child, (e.lanes & l) === 0) {
      var u = i.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Jn, n(u, r) && e.ref === t.ref) return Nt(e, t, l);
    }
    return t.flags |= 1, e = Qt(i, r), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Qs(e, t, n, r, l) {
    if (e !== null) {
      var i = e.memoizedProps;
      if (Jn(i, r) && e.ref === t.ref) if (Ae = !1, t.pendingProps = r = i, (e.lanes & l) !== 0) (e.flags & 131072) !== 0 && (Ae = !0);
      else return t.lanes = e.lanes, Nt(e, t, l);
    }
    return Ji(e, t, n, r, l);
  }
  function Ys(e, t, n) {
    var r = t.pendingProps, l = r.children, i = e !== null ? e.memoizedState : null;
    if (r.mode === "hidden") if ((t.mode & 1) === 0) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, re(Rn, Ge), Ge |= n;
    else {
      if ((n & 1073741824) === 0) return e = i !== null ? i.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, re(Rn, Ge), Ge |= e, null;
      t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = i !== null ? i.baseLanes : n, re(Rn, Ge), Ge |= r;
    }
    else i !== null ? (r = i.baseLanes | n, t.memoizedState = null) : r = n, re(Rn, Ge), Ge |= r;
    return Ie(e, t, l, n), t.child;
  }
  function Gs(e, t) {
    var n = t.ref;
    (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
  }
  function Ji(e, t, n, r, l) {
    var i = Fe(n) ? qt : Ne.current;
    return i = Sn(t, i), Pn(t, l), n = Vi(e, t, n, r, i, l), r = Bi(), e !== null && !Ae ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, Nt(e, t, l)) : (oe && r && _i(t), t.flags |= 1, Ie(e, t, n, l), t.child);
  }
  function Xs(e, t, n, r, l) {
    if (Fe(n)) {
      var i = !0;
      Gr(t);
    } else i = !1;
    if (Pn(t, l), t.stateNode === null) dl(e, t), Fs(t, n, r), Xi(t, n, r, l), r = !0;
    else if (e === null) {
      var u = t.stateNode, o = t.memoizedProps;
      u.props = o;
      var s = u.context, v = n.contextType;
      typeof v == "object" && v !== null ? v = Je(v) : (v = Fe(n) ? qt : Ne.current, v = Sn(t, v));
      var g = n.getDerivedStateFromProps, k = typeof g == "function" || typeof u.getSnapshotBeforeUpdate == "function";
      k || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (o !== r || s !== v) && As(t, u, r, v), Ut = !1;
      var h = t.memoizedState;
      u.state = h, rl(t, r, u, l), s = t.memoizedState, o !== r || h !== s || De.current || Ut ? (typeof g == "function" && (Gi(t, n, g, r), s = t.memoizedState), (o = Ut || Ds(t, n, o, r, h, s, v)) ? (k || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = s), u.props = r, u.state = s, u.context = v, r = o) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
    } else {
      u = t.stateNode, fs(e, t), o = t.memoizedProps, v = t.type === t.elementType ? o : ot(t.type, o), u.props = v, k = t.pendingProps, h = u.context, s = n.contextType, typeof s == "object" && s !== null ? s = Je(s) : (s = Fe(n) ? qt : Ne.current, s = Sn(t, s));
      var E = n.getDerivedStateFromProps;
      (g = typeof E == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (o !== k || h !== s) && As(t, u, r, s), Ut = !1, h = t.memoizedState, u.state = h, rl(t, r, u, l);
      var P = t.memoizedState;
      o !== k || h !== P || De.current || Ut ? (typeof E == "function" && (Gi(t, n, E, r), P = t.memoizedState), (v = Ut || Ds(t, n, v, r, h, P, s) || !1) ? (g || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(r, P, s), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(r, P, s)), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || o === e.memoizedProps && h === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && h === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = P), u.props = r, u.state = P, u.context = s, r = v) : (typeof u.componentDidUpdate != "function" || o === e.memoizedProps && h === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && h === e.memoizedState || (t.flags |= 1024), r = !1);
    }
    return bi(e, t, n, r, i, l);
  }
  function bi(e, t, n, r, l, i) {
    Gs(e, t);
    var u = (t.flags & 128) !== 0;
    if (!r && !u) return l && es(t, n, !1), Nt(e, t, i);
    r = t.stateNode, xf.current = t;
    var o = u && typeof n.getDerivedStateFromError != "function" ? null : r.render();
    return t.flags |= 1, e !== null && u ? (t.child = _n(t, e.child, null, i), t.child = _n(t, null, o, i)) : Ie(e, t, o, i), t.memoizedState = r.state, l && es(t, n, !0), t.child;
  }
  function Zs(e) {
    var t = e.stateNode;
    t.pendingContext ? Jo(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Jo(e, t.context, !1), Di(e, t.containerInfo);
  }
  function qs(e, t, n, r, l) {
    return Cn(), Li(l), t.flags |= 256, Ie(e, t, n, r), t.child;
  }
  var eu = { dehydrated: null, treeContext: null, retryLane: 0 };
  function tu(e) {
    return { baseLanes: e, cachePool: null, transitions: null };
  }
  function Js(e, t, n) {
    var r = t.pendingProps, l = se.current, i = !1, u = (t.flags & 128) !== 0, o;
    if ((o = u) || (o = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0), o ? (i = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (l |= 1), re(se, l & 1), e === null)
      return zi(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? ((t.mode & 1) === 0 ? t.lanes = 1 : e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824, null) : (u = r.children, e = r.fallback, i ? (r = t.mode, i = t.child, u = { mode: "hidden", children: u }, (r & 1) === 0 && i !== null ? (i.childLanes = 0, i.pendingProps = u) : i = Cl(u, r, 0, null), e = sn(e, r, n, null), i.return = t, e.return = t, i.sibling = e, t.child = i, t.child.memoizedState = tu(n), t.memoizedState = eu, e) : nu(t, u));
    if (l = e.memoizedState, l !== null && (o = l.dehydrated, o !== null)) return Cf(e, t, u, r, o, l, n);
    if (i) {
      i = r.fallback, u = t.mode, l = e.child, o = l.sibling;
      var s = { mode: "hidden", children: r.children };
      return (u & 1) === 0 && t.child !== l ? (r = t.child, r.childLanes = 0, r.pendingProps = s, t.deletions = null) : (r = Qt(l, s), r.subtreeFlags = l.subtreeFlags & 14680064), o !== null ? i = Qt(o, i) : (i = sn(i, u, n, null), i.flags |= 2), i.return = t, r.return = t, r.sibling = i, t.child = r, r = i, i = t.child, u = e.child.memoizedState, u = u === null ? tu(n) : { baseLanes: u.baseLanes | n, cachePool: null, transitions: u.transitions }, i.memoizedState = u, i.childLanes = e.childLanes & ~n, t.memoizedState = eu, r;
    }
    return i = e.child, e = i.sibling, r = Qt(i, { mode: "visible", children: r.children }), (t.mode & 1) === 0 && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
  }
  function nu(e, t) {
    return t = Cl({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
  }
  function fl(e, t, n, r) {
    return r !== null && Li(r), _n(t, e.child, null, n), e = nu(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
  }
  function Cf(e, t, n, r, l, i, u) {
    if (n)
      return t.flags & 256 ? (t.flags &= -257, r = Zi(Error(f(422))), fl(e, t, u, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (i = r.fallback, l = t.mode, r = Cl({ mode: "visible", children: r.children }, l, 0, null), i = sn(i, l, u, null), i.flags |= 2, r.return = t, i.return = t, r.sibling = i, t.child = r, (t.mode & 1) !== 0 && _n(t, e.child, null, u), t.child.memoizedState = tu(u), t.memoizedState = eu, i);
    if ((t.mode & 1) === 0) return fl(e, t, u, null);
    if (l.data === "$!") {
      if (r = l.nextSibling && l.nextSibling.dataset, r) var o = r.dgst;
      return r = o, i = Error(f(419)), r = Zi(i, r, void 0), fl(e, t, u, r);
    }
    if (o = (u & e.childLanes) !== 0, Ae || o) {
      if (r = ge, r !== null) {
        switch (u & -u) {
          case 4:
            l = 2;
            break;
          case 16:
            l = 8;
            break;
          case 64:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
          case 67108864:
            l = 32;
            break;
          case 536870912:
            l = 268435456;
            break;
          default:
            l = 0;
        }
        l = (l & (r.suspendedLanes | u)) !== 0 ? 0 : l, l !== 0 && l !== i.retryLane && (i.retryLane = l, Ct(e, l), ct(r, e, l, -1));
      }
      return gu(), r = Zi(Error(f(421))), fl(e, t, u, r);
    }
    return l.data === "$?" ? (t.flags |= 128, t.child = e.child, t = Ff.bind(null, e), l._reactRetry = t, null) : (e = i.treeContext, Ye = Mt(l.nextSibling), Qe = t, oe = !0, ut = null, e !== null && (Ze[qe++] = Et, Ze[qe++] = xt, Ze[qe++] = Jt, Et = e.id, xt = e.overflow, Jt = t), t = nu(t, r.children), t.flags |= 4096, t);
  }
  function bs(e, t, n) {
    e.lanes |= t;
    var r = e.alternate;
    r !== null && (r.lanes |= t), ji(e.return, t, n);
  }
  function ru(e, t, n, r, l) {
    var i = e.memoizedState;
    i === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: l } : (i.isBackwards = t, i.rendering = null, i.renderingStartTime = 0, i.last = r, i.tail = n, i.tailMode = l);
  }
  function ea(e, t, n) {
    var r = t.pendingProps, l = r.revealOrder, i = r.tail;
    if (Ie(e, t, r.children, n), r = se.current, (r & 2) !== 0) r = r & 1 | 2, t.flags |= 128;
    else {
      if (e !== null && (e.flags & 128) !== 0) e: for (e = t.child; e !== null; ) {
        if (e.tag === 13) e.memoizedState !== null && bs(e, n, t);
        else if (e.tag === 19) bs(e, n, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t) break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
      r &= 1;
    }
    if (re(se, r), (t.mode & 1) === 0) t.memoizedState = null;
    else switch (l) {
      case "forwards":
        for (n = t.child, l = null; n !== null; ) e = n.alternate, e !== null && ll(e) === null && (l = n), n = n.sibling;
        n = l, n === null ? (l = t.child, t.child = null) : (l = n.sibling, n.sibling = null), ru(t, !1, l, n, i);
        break;
      case "backwards":
        for (n = null, l = t.child, t.child = null; l !== null; ) {
          if (e = l.alternate, e !== null && ll(e) === null) {
            t.child = l;
            break;
          }
          e = l.sibling, l.sibling = n, n = l, l = e;
        }
        ru(t, !0, n, null, i);
        break;
      case "together":
        ru(t, !1, null, null, void 0);
        break;
      default:
        t.memoizedState = null;
    }
    return t.child;
  }
  function dl(e, t) {
    (t.mode & 1) === 0 && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
  }
  function Nt(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), rn |= t.lanes, (n & t.childLanes) === 0) return null;
    if (e !== null && t.child !== e.child) throw Error(f(153));
    if (t.child !== null) {
      for (e = t.child, n = Qt(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = Qt(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function _f(e, t, n) {
    switch (t.tag) {
      case 3:
        Zs(t), Cn();
        break;
      case 5:
        ms(t);
        break;
      case 1:
        Fe(t.type) && Gr(t);
        break;
      case 4:
        Di(t, t.stateNode.containerInfo);
        break;
      case 10:
        var r = t.type._context, l = t.memoizedProps.value;
        re(el, r._currentValue), r._currentValue = l;
        break;
      case 13:
        if (r = t.memoizedState, r !== null)
          return r.dehydrated !== null ? (re(se, se.current & 1), t.flags |= 128, null) : (n & t.child.childLanes) !== 0 ? Js(e, t, n) : (re(se, se.current & 1), e = Nt(e, t, n), e !== null ? e.sibling : null);
        re(se, se.current & 1);
        break;
      case 19:
        if (r = (n & t.childLanes) !== 0, (e.flags & 128) !== 0) {
          if (r) return ea(e, t, n);
          t.flags |= 128;
        }
        if (l = t.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), re(se, se.current), r) break;
        return null;
      case 22:
      case 23:
        return t.lanes = 0, Ys(e, t, n);
    }
    return Nt(e, t, n);
  }
  var ta, lu, na, ra;
  ta = function(e, t) {
    for (var n = t.child; n !== null; ) {
      if (n.tag === 5 || n.tag === 6) e.appendChild(n.stateNode);
      else if (n.tag !== 4 && n.child !== null) {
        n.child.return = n, n = n.child;
        continue;
      }
      if (n === t) break;
      for (; n.sibling === null; ) {
        if (n.return === null || n.return === t) return;
        n = n.return;
      }
      n.sibling.return = n.return, n = n.sibling;
    }
  }, lu = function() {
  }, na = function(e, t, n, r) {
    var l = e.memoizedProps;
    if (l !== r) {
      e = t.stateNode, tn(ht.current);
      var i = null;
      switch (n) {
        case "input":
          l = jl(e, l), r = jl(e, r), i = [];
          break;
        case "select":
          l = _({}, l, { value: void 0 }), r = _({}, r, { value: void 0 }), i = [];
          break;
        case "textarea":
          l = Dl(e, l), r = Dl(e, r), i = [];
          break;
        default:
          typeof l.onClick != "function" && typeof r.onClick == "function" && (e.onclick = Wr);
      }
      Al(n, r);
      var u;
      n = null;
      for (v in l) if (!r.hasOwnProperty(v) && l.hasOwnProperty(v) && l[v] != null) if (v === "style") {
        var o = l[v];
        for (u in o) o.hasOwnProperty(u) && (n || (n = {}), n[u] = "");
      } else v !== "dangerouslySetInnerHTML" && v !== "children" && v !== "suppressContentEditableWarning" && v !== "suppressHydrationWarning" && v !== "autoFocus" && ($.hasOwnProperty(v) ? i || (i = []) : (i = i || []).push(v, null));
      for (v in r) {
        var s = r[v];
        if (o = l != null ? l[v] : void 0, r.hasOwnProperty(v) && s !== o && (s != null || o != null)) if (v === "style") if (o) {
          for (u in o) !o.hasOwnProperty(u) || s && s.hasOwnProperty(u) || (n || (n = {}), n[u] = "");
          for (u in s) s.hasOwnProperty(u) && o[u] !== s[u] && (n || (n = {}), n[u] = s[u]);
        } else n || (i || (i = []), i.push(
          v,
          n
        )), n = s;
        else v === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, o = o ? o.__html : void 0, s != null && o !== s && (i = i || []).push(v, s)) : v === "children" ? typeof s != "string" && typeof s != "number" || (i = i || []).push(v, "" + s) : v !== "suppressContentEditableWarning" && v !== "suppressHydrationWarning" && ($.hasOwnProperty(v) ? (s != null && v === "onScroll" && le("scroll", e), i || o === s || (i = [])) : (i = i || []).push(v, s));
      }
      n && (i = i || []).push("style", n);
      var v = i;
      (t.updateQueue = v) && (t.flags |= 4);
    }
  }, ra = function(e, t, n, r) {
    n !== r && (t.flags |= 4);
  };
  function pr(e, t) {
    if (!oe) switch (e.tailMode) {
      case "hidden":
        t = e.tail;
        for (var n = null; t !== null; ) t.alternate !== null && (n = t), t = t.sibling;
        n === null ? e.tail = null : n.sibling = null;
        break;
      case "collapsed":
        n = e.tail;
        for (var r = null; n !== null; ) n.alternate !== null && (r = n), n = n.sibling;
        r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
    }
  }
  function ze(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
    if (t) for (var l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags & 14680064, r |= l.flags & 14680064, l.return = e, l = l.sibling;
    else for (l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags, r |= l.flags, l.return = e, l = l.sibling;
    return e.subtreeFlags |= r, e.childLanes = n, t;
  }
  function Nf(e, t, n) {
    var r = t.pendingProps;
    switch (Ni(t), t.tag) {
      case 2:
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return ze(t), null;
      case 1:
        return Fe(t.type) && Yr(), ze(t), null;
      case 3:
        return r = t.stateNode, zn(), ie(De), ie(Ne), Ui(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (Jr(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, ut !== null && (vu(ut), ut = null))), lu(e, t), ze(t), null;
      case 5:
        Fi(t);
        var l = tn(sr.current);
        if (n = t.type, e !== null && t.stateNode != null) na(e, t, n, r, l), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
        else {
          if (!r) {
            if (t.stateNode === null) throw Error(f(166));
            return ze(t), null;
          }
          if (e = tn(ht.current), Jr(t)) {
            r = t.stateNode, n = t.type;
            var i = t.memoizedProps;
            switch (r[vt] = t, r[rr] = i, e = (t.mode & 1) !== 0, n) {
              case "dialog":
                le("cancel", r), le("close", r);
                break;
              case "iframe":
              case "object":
              case "embed":
                le("load", r);
                break;
              case "video":
              case "audio":
                for (l = 0; l < er.length; l++) le(er[l], r);
                break;
              case "source":
                le("error", r);
                break;
              case "img":
              case "image":
              case "link":
                le(
                  "error",
                  r
                ), le("load", r);
                break;
              case "details":
                le("toggle", r);
                break;
              case "input":
                Du(r, i), le("invalid", r);
                break;
              case "select":
                r._wrapperState = { wasMultiple: !!i.multiple }, le("invalid", r);
                break;
              case "textarea":
                Uu(r, i), le("invalid", r);
            }
            Al(n, i), l = null;
            for (var u in i) if (i.hasOwnProperty(u)) {
              var o = i[u];
              u === "children" ? typeof o == "string" ? r.textContent !== o && (i.suppressHydrationWarning !== !0 && Kr(r.textContent, o, e), l = ["children", o]) : typeof o == "number" && r.textContent !== "" + o && (i.suppressHydrationWarning !== !0 && Kr(
                r.textContent,
                o,
                e
              ), l = ["children", "" + o]) : $.hasOwnProperty(u) && o != null && u === "onScroll" && le("scroll", r);
            }
            switch (n) {
              case "input":
                Sr(r), Au(r, i, !0);
                break;
              case "textarea":
                Sr(r), Hu(r);
                break;
              case "select":
              case "option":
                break;
              default:
                typeof i.onClick == "function" && (r.onclick = Wr);
            }
            r = l, t.updateQueue = r, r !== null && (t.flags |= 4);
          } else {
            u = l.nodeType === 9 ? l : l.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = Vu(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = u.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = u.createElement(n, { is: r.is }) : (e = u.createElement(n), n === "select" && (u = e, r.multiple ? u.multiple = !0 : r.size && (u.size = r.size))) : e = u.createElementNS(e, n), e[vt] = t, e[rr] = r, ta(e, t, !1, !1), t.stateNode = e;
            e: {
              switch (u = Ul(n, r), n) {
                case "dialog":
                  le("cancel", e), le("close", e), l = r;
                  break;
                case "iframe":
                case "object":
                case "embed":
                  le("load", e), l = r;
                  break;
                case "video":
                case "audio":
                  for (l = 0; l < er.length; l++) le(er[l], e);
                  l = r;
                  break;
                case "source":
                  le("error", e), l = r;
                  break;
                case "img":
                case "image":
                case "link":
                  le(
                    "error",
                    e
                  ), le("load", e), l = r;
                  break;
                case "details":
                  le("toggle", e), l = r;
                  break;
                case "input":
                  Du(e, r), l = jl(e, r), le("invalid", e);
                  break;
                case "option":
                  l = r;
                  break;
                case "select":
                  e._wrapperState = { wasMultiple: !!r.multiple }, l = _({}, r, { value: void 0 }), le("invalid", e);
                  break;
                case "textarea":
                  Uu(e, r), l = Dl(e, r), le("invalid", e);
                  break;
                default:
                  l = r;
              }
              Al(n, l), o = l;
              for (i in o) if (o.hasOwnProperty(i)) {
                var s = o[i];
                i === "style" ? Wu(e, s) : i === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, s != null && Bu(e, s)) : i === "children" ? typeof s == "string" ? (n !== "textarea" || s !== "") && Mn(e, s) : typeof s == "number" && Mn(e, "" + s) : i !== "suppressContentEditableWarning" && i !== "suppressHydrationWarning" && i !== "autoFocus" && ($.hasOwnProperty(i) ? s != null && i === "onScroll" && le("scroll", e) : s != null && Ve(e, i, s, u));
              }
              switch (n) {
                case "input":
                  Sr(e), Au(e, r, !1);
                  break;
                case "textarea":
                  Sr(e), Hu(e);
                  break;
                case "option":
                  r.value != null && e.setAttribute("value", "" + b(r.value));
                  break;
                case "select":
                  e.multiple = !!r.multiple, i = r.value, i != null ? an(e, !!r.multiple, i, !1) : r.defaultValue != null && an(
                    e,
                    !!r.multiple,
                    r.defaultValue,
                    !0
                  );
                  break;
                default:
                  typeof l.onClick == "function" && (e.onclick = Wr);
              }
              switch (n) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  r = !!r.autoFocus;
                  break e;
                case "img":
                  r = !0;
                  break e;
                default:
                  r = !1;
              }
            }
            r && (t.flags |= 4);
          }
          t.ref !== null && (t.flags |= 512, t.flags |= 2097152);
        }
        return ze(t), null;
      case 6:
        if (e && t.stateNode != null) ra(e, t, e.memoizedProps, r);
        else {
          if (typeof r != "string" && t.stateNode === null) throw Error(f(166));
          if (n = tn(sr.current), tn(ht.current), Jr(t)) {
            if (r = t.stateNode, n = t.memoizedProps, r[vt] = t, (i = r.nodeValue !== n) && (e = Qe, e !== null)) switch (e.tag) {
              case 3:
                Kr(r.nodeValue, n, (e.mode & 1) !== 0);
                break;
              case 5:
                e.memoizedProps.suppressHydrationWarning !== !0 && Kr(r.nodeValue, n, (e.mode & 1) !== 0);
            }
            i && (t.flags |= 4);
          } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[vt] = t, t.stateNode = r;
        }
        return ze(t), null;
      case 13:
        if (ie(se), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (oe && Ye !== null && (t.mode & 1) !== 0 && (t.flags & 128) === 0) us(), Cn(), t.flags |= 98560, i = !1;
          else if (i = Jr(t), r !== null && r.dehydrated !== null) {
            if (e === null) {
              if (!i) throw Error(f(318));
              if (i = t.memoizedState, i = i !== null ? i.dehydrated : null, !i) throw Error(f(317));
              i[vt] = t;
            } else Cn(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            ze(t), i = !1;
          } else ut !== null && (vu(ut), ut = null), i = !0;
          if (!i) return t.flags & 65536 ? t : null;
        }
        return (t.flags & 128) !== 0 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, (t.mode & 1) !== 0 && (e === null || (se.current & 1) !== 0 ? he === 0 && (he = 3) : gu())), t.updateQueue !== null && (t.flags |= 4), ze(t), null);
      case 4:
        return zn(), lu(e, t), e === null && tr(t.stateNode.containerInfo), ze(t), null;
      case 10:
        return Ii(t.type._context), ze(t), null;
      case 17:
        return Fe(t.type) && Yr(), ze(t), null;
      case 19:
        if (ie(se), i = t.memoizedState, i === null) return ze(t), null;
        if (r = (t.flags & 128) !== 0, u = i.rendering, u === null) if (r) pr(i, !1);
        else {
          if (he !== 0 || e !== null && (e.flags & 128) !== 0) for (e = t.child; e !== null; ) {
            if (u = ll(e), u !== null) {
              for (t.flags |= 128, pr(i, !1), r = u.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) i = n, e = r, i.flags &= 14680066, u = i.alternate, u === null ? (i.childLanes = 0, i.lanes = e, i.child = null, i.subtreeFlags = 0, i.memoizedProps = null, i.memoizedState = null, i.updateQueue = null, i.dependencies = null, i.stateNode = null) : (i.childLanes = u.childLanes, i.lanes = u.lanes, i.child = u.child, i.subtreeFlags = 0, i.deletions = null, i.memoizedProps = u.memoizedProps, i.memoizedState = u.memoizedState, i.updateQueue = u.updateQueue, i.type = u.type, e = u.dependencies, i.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
              return re(se, se.current & 1 | 2), t.child;
            }
            e = e.sibling;
          }
          i.tail !== null && de() > In && (t.flags |= 128, r = !0, pr(i, !1), t.lanes = 4194304);
        }
        else {
          if (!r) if (e = ll(u), e !== null) {
            if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), pr(i, !0), i.tail === null && i.tailMode === "hidden" && !u.alternate && !oe) return ze(t), null;
          } else 2 * de() - i.renderingStartTime > In && n !== 1073741824 && (t.flags |= 128, r = !0, pr(i, !1), t.lanes = 4194304);
          i.isBackwards ? (u.sibling = t.child, t.child = u) : (n = i.last, n !== null ? n.sibling = u : t.child = u, i.last = u);
        }
        return i.tail !== null ? (t = i.tail, i.rendering = t, i.tail = t.sibling, i.renderingStartTime = de(), t.sibling = null, n = se.current, re(se, r ? n & 1 | 2 : n & 1), t) : (ze(t), null);
      case 22:
      case 23:
        return yu(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && (t.mode & 1) !== 0 ? (Ge & 1073741824) !== 0 && (ze(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : ze(t), null;
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(f(156, t.tag));
  }
  function Pf(e, t) {
    switch (Ni(t), t.tag) {
      case 1:
        return Fe(t.type) && Yr(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return zn(), ie(De), ie(Ne), Ui(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 5:
        return Fi(t), null;
      case 13:
        if (ie(se), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null) throw Error(f(340));
          Cn();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return ie(se), null;
      case 4:
        return zn(), null;
      case 10:
        return Ii(t.type._context), null;
      case 22:
      case 23:
        return yu(), null;
      case 24:
        return null;
      default:
        return null;
    }
  }
  var pl = !1, Le = !1, zf = typeof WeakSet == "function" ? WeakSet : Set, C = null;
  function Tn(e, t) {
    var n = e.ref;
    if (n !== null) if (typeof n == "function") try {
      n(null);
    } catch (r) {
      fe(e, t, r);
    }
    else n.current = null;
  }
  function iu(e, t, n) {
    try {
      n();
    } catch (r) {
      fe(e, t, r);
    }
  }
  var la = !1;
  function Lf(e, t) {
    if (yi = jr, e = Do(), ai(e)) {
      if ("selectionStart" in e) var n = { start: e.selectionStart, end: e.selectionEnd };
      else e: {
        n = (n = e.ownerDocument) && n.defaultView || window;
        var r = n.getSelection && n.getSelection();
        if (r && r.rangeCount !== 0) {
          n = r.anchorNode;
          var l = r.anchorOffset, i = r.focusNode;
          r = r.focusOffset;
          try {
            n.nodeType, i.nodeType;
          } catch {
            n = null;
            break e;
          }
          var u = 0, o = -1, s = -1, v = 0, g = 0, k = e, h = null;
          t: for (; ; ) {
            for (var E; k !== n || l !== 0 && k.nodeType !== 3 || (o = u + l), k !== i || r !== 0 && k.nodeType !== 3 || (s = u + r), k.nodeType === 3 && (u += k.nodeValue.length), (E = k.firstChild) !== null; )
              h = k, k = E;
            for (; ; ) {
              if (k === e) break t;
              if (h === n && ++v === l && (o = u), h === i && ++g === r && (s = u), (E = k.nextSibling) !== null) break;
              k = h, h = k.parentNode;
            }
            k = E;
          }
          n = o === -1 || s === -1 ? null : { start: o, end: s };
        } else n = null;
      }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (gi = { focusedElem: e, selectionRange: n }, jr = !1, C = t; C !== null; ) if (t = C, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, C = e;
    else for (; C !== null; ) {
      t = C;
      try {
        var P = t.alternate;
        if ((t.flags & 1024) !== 0) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            break;
          case 1:
            if (P !== null) {
              var z = P.memoizedProps, pe = P.memoizedState, d = t.stateNode, a = d.getSnapshotBeforeUpdate(t.elementType === t.type ? z : ot(t.type, z), pe);
              d.__reactInternalSnapshotBeforeUpdate = a;
            }
            break;
          case 3:
            var m = t.stateNode.containerInfo;
            m.nodeType === 1 ? m.textContent = "" : m.nodeType === 9 && m.documentElement && m.removeChild(m.documentElement);
            break;
          case 5:
          case 6:
          case 4:
          case 17:
            break;
          default:
            throw Error(f(163));
        }
      } catch (w) {
        fe(t, t.return, w);
      }
      if (e = t.sibling, e !== null) {
        e.return = t.return, C = e;
        break;
      }
      C = t.return;
    }
    return P = la, la = !1, P;
  }
  function mr(e, t, n) {
    var r = t.updateQueue;
    if (r = r !== null ? r.lastEffect : null, r !== null) {
      var l = r = r.next;
      do {
        if ((l.tag & e) === e) {
          var i = l.destroy;
          l.destroy = void 0, i !== void 0 && iu(t, n, i);
        }
        l = l.next;
      } while (l !== r);
    }
  }
  function ml(e, t) {
    if (t = t.updateQueue, t = t !== null ? t.lastEffect : null, t !== null) {
      var n = t = t.next;
      do {
        if ((n.tag & e) === e) {
          var r = n.create;
          n.destroy = r();
        }
        n = n.next;
      } while (n !== t);
    }
  }
  function uu(e) {
    var t = e.ref;
    if (t !== null) {
      var n = e.stateNode;
      switch (e.tag) {
        case 5:
          e = n;
          break;
        default:
          e = n;
      }
      typeof t == "function" ? t(e) : t.current = e;
    }
  }
  function ia(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, ia(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[vt], delete t[rr], delete t[Ei], delete t[ff], delete t[df])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  function ua(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 4;
  }
  function oa(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || ua(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function ou(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Wr));
    else if (r !== 4 && (e = e.child, e !== null)) for (ou(e, t, n), e = e.sibling; e !== null; ) ou(e, t, n), e = e.sibling;
  }
  function su(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
    else if (r !== 4 && (e = e.child, e !== null)) for (su(e, t, n), e = e.sibling; e !== null; ) su(e, t, n), e = e.sibling;
  }
  var Ee = null, st = !1;
  function Ht(e, t, n) {
    for (n = n.child; n !== null; ) sa(e, t, n), n = n.sibling;
  }
  function sa(e, t, n) {
    if (mt && typeof mt.onCommitFiberUnmount == "function") try {
      mt.onCommitFiberUnmount(Pr, n);
    } catch {
    }
    switch (n.tag) {
      case 5:
        Le || Tn(n, t);
      case 6:
        var r = Ee, l = st;
        Ee = null, Ht(e, t, n), Ee = r, st = l, Ee !== null && (st ? (e = Ee, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : Ee.removeChild(n.stateNode));
        break;
      case 18:
        Ee !== null && (st ? (e = Ee, n = n.stateNode, e.nodeType === 8 ? Si(e.parentNode, n) : e.nodeType === 1 && Si(e, n), Qn(e)) : Si(Ee, n.stateNode));
        break;
      case 4:
        r = Ee, l = st, Ee = n.stateNode.containerInfo, st = !0, Ht(e, t, n), Ee = r, st = l;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (!Le && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
          l = r = r.next;
          do {
            var i = l, u = i.destroy;
            i = i.tag, u !== void 0 && ((i & 2) !== 0 || (i & 4) !== 0) && iu(n, t, u), l = l.next;
          } while (l !== r);
        }
        Ht(e, t, n);
        break;
      case 1:
        if (!Le && (Tn(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
          r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
        } catch (o) {
          fe(n, t, o);
        }
        Ht(e, t, n);
        break;
      case 21:
        Ht(e, t, n);
        break;
      case 22:
        n.mode & 1 ? (Le = (r = Le) || n.memoizedState !== null, Ht(e, t, n), Le = r) : Ht(e, t, n);
        break;
      default:
        Ht(e, t, n);
    }
  }
  function aa(e) {
    var t = e.updateQueue;
    if (t !== null) {
      e.updateQueue = null;
      var n = e.stateNode;
      n === null && (n = e.stateNode = new zf()), t.forEach(function(r) {
        var l = Af.bind(null, e, r);
        n.has(r) || (n.add(r), r.then(l, l));
      });
    }
  }
  function at(e, t) {
    var n = t.deletions;
    if (n !== null) for (var r = 0; r < n.length; r++) {
      var l = n[r];
      try {
        var i = e, u = t, o = u;
        e: for (; o !== null; ) {
          switch (o.tag) {
            case 5:
              Ee = o.stateNode, st = !1;
              break e;
            case 3:
              Ee = o.stateNode.containerInfo, st = !0;
              break e;
            case 4:
              Ee = o.stateNode.containerInfo, st = !0;
              break e;
          }
          o = o.return;
        }
        if (Ee === null) throw Error(f(160));
        sa(i, u, l), Ee = null, st = !1;
        var s = l.alternate;
        s !== null && (s.return = null), l.return = null;
      } catch (v) {
        fe(l, t, v);
      }
    }
    if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) ca(t, e), t = t.sibling;
  }
  function ca(e, t) {
    var n = e.alternate, r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (at(t, e), gt(e), r & 4) {
          try {
            mr(3, e, e.return), ml(3, e);
          } catch (z) {
            fe(e, e.return, z);
          }
          try {
            mr(5, e, e.return);
          } catch (z) {
            fe(e, e.return, z);
          }
        }
        break;
      case 1:
        at(t, e), gt(e), r & 512 && n !== null && Tn(n, n.return);
        break;
      case 5:
        if (at(t, e), gt(e), r & 512 && n !== null && Tn(n, n.return), e.flags & 32) {
          var l = e.stateNode;
          try {
            Mn(l, "");
          } catch (z) {
            fe(e, e.return, z);
          }
        }
        if (r & 4 && (l = e.stateNode, l != null)) {
          var i = e.memoizedProps, u = n !== null ? n.memoizedProps : i, o = e.type, s = e.updateQueue;
          if (e.updateQueue = null, s !== null) try {
            o === "input" && i.type === "radio" && i.name != null && Fu(l, i), Ul(o, u);
            var v = Ul(o, i);
            for (u = 0; u < s.length; u += 2) {
              var g = s[u], k = s[u + 1];
              g === "style" ? Wu(l, k) : g === "dangerouslySetInnerHTML" ? Bu(l, k) : g === "children" ? Mn(l, k) : Ve(l, g, k, v);
            }
            switch (o) {
              case "input":
                Ol(l, i);
                break;
              case "textarea":
                $u(l, i);
                break;
              case "select":
                var h = l._wrapperState.wasMultiple;
                l._wrapperState.wasMultiple = !!i.multiple;
                var E = i.value;
                E != null ? an(l, !!i.multiple, E, !1) : h !== !!i.multiple && (i.defaultValue != null ? an(
                  l,
                  !!i.multiple,
                  i.defaultValue,
                  !0
                ) : an(l, !!i.multiple, i.multiple ? [] : "", !1));
            }
            l[rr] = i;
          } catch (z) {
            fe(e, e.return, z);
          }
        }
        break;
      case 6:
        if (at(t, e), gt(e), r & 4) {
          if (e.stateNode === null) throw Error(f(162));
          l = e.stateNode, i = e.memoizedProps;
          try {
            l.nodeValue = i;
          } catch (z) {
            fe(e, e.return, z);
          }
        }
        break;
      case 3:
        if (at(t, e), gt(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
          Qn(t.containerInfo);
        } catch (z) {
          fe(e, e.return, z);
        }
        break;
      case 4:
        at(t, e), gt(e);
        break;
      case 13:
        at(t, e), gt(e), l = e.child, l.flags & 8192 && (i = l.memoizedState !== null, l.stateNode.isHidden = i, !i || l.alternate !== null && l.alternate.memoizedState !== null || (fu = de())), r & 4 && aa(e);
        break;
      case 22:
        if (g = n !== null && n.memoizedState !== null, e.mode & 1 ? (Le = (v = Le) || g, at(t, e), Le = v) : at(t, e), gt(e), r & 8192) {
          if (v = e.memoizedState !== null, (e.stateNode.isHidden = v) && !g && (e.mode & 1) !== 0) for (C = e, g = e.child; g !== null; ) {
            for (k = C = g; C !== null; ) {
              switch (h = C, E = h.child, h.tag) {
                case 0:
                case 11:
                case 14:
                case 15:
                  mr(4, h, h.return);
                  break;
                case 1:
                  Tn(h, h.return);
                  var P = h.stateNode;
                  if (typeof P.componentWillUnmount == "function") {
                    r = h, n = h.return;
                    try {
                      t = r, P.props = t.memoizedProps, P.state = t.memoizedState, P.componentWillUnmount();
                    } catch (z) {
                      fe(r, n, z);
                    }
                  }
                  break;
                case 5:
                  Tn(h, h.return);
                  break;
                case 22:
                  if (h.memoizedState !== null) {
                    pa(k);
                    continue;
                  }
              }
              E !== null ? (E.return = h, C = E) : pa(k);
            }
            g = g.sibling;
          }
          e: for (g = null, k = e; ; ) {
            if (k.tag === 5) {
              if (g === null) {
                g = k;
                try {
                  l = k.stateNode, v ? (i = l.style, typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none") : (o = k.stateNode, s = k.memoizedProps.style, u = s != null && s.hasOwnProperty("display") ? s.display : null, o.style.display = Ku("display", u));
                } catch (z) {
                  fe(e, e.return, z);
                }
              }
            } else if (k.tag === 6) {
              if (g === null) try {
                k.stateNode.nodeValue = v ? "" : k.memoizedProps;
              } catch (z) {
                fe(e, e.return, z);
              }
            } else if ((k.tag !== 22 && k.tag !== 23 || k.memoizedState === null || k === e) && k.child !== null) {
              k.child.return = k, k = k.child;
              continue;
            }
            if (k === e) break e;
            for (; k.sibling === null; ) {
              if (k.return === null || k.return === e) break e;
              g === k && (g = null), k = k.return;
            }
            g === k && (g = null), k.sibling.return = k.return, k = k.sibling;
          }
        }
        break;
      case 19:
        at(t, e), gt(e), r & 4 && aa(e);
        break;
      case 21:
        break;
      default:
        at(
          t,
          e
        ), gt(e);
    }
  }
  function gt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        e: {
          for (var n = e.return; n !== null; ) {
            if (ua(n)) {
              var r = n;
              break e;
            }
            n = n.return;
          }
          throw Error(f(160));
        }
        switch (r.tag) {
          case 5:
            var l = r.stateNode;
            r.flags & 32 && (Mn(l, ""), r.flags &= -33);
            var i = oa(e);
            su(e, i, l);
            break;
          case 3:
          case 4:
            var u = r.stateNode.containerInfo, o = oa(e);
            ou(e, o, u);
            break;
          default:
            throw Error(f(161));
        }
      } catch (s) {
        fe(e, e.return, s);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Tf(e, t, n) {
    C = e, fa(e);
  }
  function fa(e, t, n) {
    for (var r = (e.mode & 1) !== 0; C !== null; ) {
      var l = C, i = l.child;
      if (l.tag === 22 && r) {
        var u = l.memoizedState !== null || pl;
        if (!u) {
          var o = l.alternate, s = o !== null && o.memoizedState !== null || Le;
          o = pl;
          var v = Le;
          if (pl = u, (Le = s) && !v) for (C = l; C !== null; ) u = C, s = u.child, u.tag === 22 && u.memoizedState !== null ? ma(l) : s !== null ? (s.return = u, C = s) : ma(l);
          for (; i !== null; ) C = i, fa(i), i = i.sibling;
          C = l, pl = o, Le = v;
        }
        da(e);
      } else (l.subtreeFlags & 8772) !== 0 && i !== null ? (i.return = l, C = i) : da(e);
    }
  }
  function da(e) {
    for (; C !== null; ) {
      var t = C;
      if ((t.flags & 8772) !== 0) {
        var n = t.alternate;
        try {
          if ((t.flags & 8772) !== 0) switch (t.tag) {
            case 0:
            case 11:
            case 15:
              Le || ml(5, t);
              break;
            case 1:
              var r = t.stateNode;
              if (t.flags & 4 && !Le) if (n === null) r.componentDidMount();
              else {
                var l = t.elementType === t.type ? n.memoizedProps : ot(t.type, n.memoizedProps);
                r.componentDidUpdate(l, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
              }
              var i = t.updateQueue;
              i !== null && ps(t, i, r);
              break;
            case 3:
              var u = t.updateQueue;
              if (u !== null) {
                if (n = null, t.child !== null) switch (t.child.tag) {
                  case 5:
                    n = t.child.stateNode;
                    break;
                  case 1:
                    n = t.child.stateNode;
                }
                ps(t, u, n);
              }
              break;
            case 5:
              var o = t.stateNode;
              if (n === null && t.flags & 4) {
                n = o;
                var s = t.memoizedProps;
                switch (t.type) {
                  case "button":
                  case "input":
                  case "select":
                  case "textarea":
                    s.autoFocus && n.focus();
                    break;
                  case "img":
                    s.src && (n.src = s.src);
                }
              }
              break;
            case 6:
              break;
            case 4:
              break;
            case 12:
              break;
            case 13:
              if (t.memoizedState === null) {
                var v = t.alternate;
                if (v !== null) {
                  var g = v.memoizedState;
                  if (g !== null) {
                    var k = g.dehydrated;
                    k !== null && Qn(k);
                  }
                }
              }
              break;
            case 19:
            case 17:
            case 21:
            case 22:
            case 23:
            case 25:
              break;
            default:
              throw Error(f(163));
          }
          Le || t.flags & 512 && uu(t);
        } catch (h) {
          fe(t, t.return, h);
        }
      }
      if (t === e) {
        C = null;
        break;
      }
      if (n = t.sibling, n !== null) {
        n.return = t.return, C = n;
        break;
      }
      C = t.return;
    }
  }
  function pa(e) {
    for (; C !== null; ) {
      var t = C;
      if (t === e) {
        C = null;
        break;
      }
      var n = t.sibling;
      if (n !== null) {
        n.return = t.return, C = n;
        break;
      }
      C = t.return;
    }
  }
  function ma(e) {
    for (; C !== null; ) {
      var t = C;
      try {
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            var n = t.return;
            try {
              ml(4, t);
            } catch (s) {
              fe(t, n, s);
            }
            break;
          case 1:
            var r = t.stateNode;
            if (typeof r.componentDidMount == "function") {
              var l = t.return;
              try {
                r.componentDidMount();
              } catch (s) {
                fe(t, l, s);
              }
            }
            var i = t.return;
            try {
              uu(t);
            } catch (s) {
              fe(t, i, s);
            }
            break;
          case 5:
            var u = t.return;
            try {
              uu(t);
            } catch (s) {
              fe(t, u, s);
            }
        }
      } catch (s) {
        fe(t, t.return, s);
      }
      if (t === e) {
        C = null;
        break;
      }
      var o = t.sibling;
      if (o !== null) {
        o.return = t.return, C = o;
        break;
      }
      C = t.return;
    }
  }
  var Rf = Math.ceil, vl = _e.ReactCurrentDispatcher, au = _e.ReactCurrentOwner, et = _e.ReactCurrentBatchConfig, G = 0, ge = null, me = null, xe = 0, Ge = 0, Rn = Dt(0), he = 0, vr = null, rn = 0, hl = 0, cu = 0, hr = null, Ue = null, fu = 0, In = 1 / 0, Pt = null, yl = !1, du = null, Vt = null, gl = !1, Bt = null, kl = 0, yr = 0, pu = null, wl = -1, Sl = 0;
  function je() {
    return (G & 6) !== 0 ? de() : wl !== -1 ? wl : wl = de();
  }
  function Kt(e) {
    return (e.mode & 1) === 0 ? 1 : (G & 2) !== 0 && xe !== 0 ? xe & -xe : mf.transition !== null ? (Sl === 0 && (Sl = uo()), Sl) : (e = ee, e !== 0 || (e = window.event, e = e === void 0 ? 16 : ho(e.type)), e);
  }
  function ct(e, t, n, r) {
    if (50 < yr) throw yr = 0, pu = null, Error(f(185));
    Hn(e, n, r), ((G & 2) === 0 || e !== ge) && (e === ge && ((G & 2) === 0 && (hl |= n), he === 4 && Wt(e, xe)), $e(e, r), n === 1 && G === 0 && (t.mode & 1) === 0 && (In = de() + 500, Xr && At()));
  }
  function $e(e, t) {
    var n = e.callbackNode;
    pc(e, t);
    var r = Tr(e, e === ge ? xe : 0);
    if (r === 0) n !== null && ro(n), e.callbackNode = null, e.callbackPriority = 0;
    else if (t = r & -r, e.callbackPriority !== t) {
      if (n != null && ro(n), t === 1) e.tag === 0 ? pf(ha.bind(null, e)) : ts(ha.bind(null, e)), af(function() {
        (G & 6) === 0 && At();
      }), n = null;
      else {
        switch (oo(r)) {
          case 1:
            n = Ql;
            break;
          case 4:
            n = lo;
            break;
          case 16:
            n = Nr;
            break;
          case 536870912:
            n = io;
            break;
          default:
            n = Nr;
        }
        n = Ca(n, va.bind(null, e));
      }
      e.callbackPriority = t, e.callbackNode = n;
    }
  }
  function va(e, t) {
    if (wl = -1, Sl = 0, (G & 6) !== 0) throw Error(f(327));
    var n = e.callbackNode;
    if (jn() && e.callbackNode !== n) return null;
    var r = Tr(e, e === ge ? xe : 0);
    if (r === 0) return null;
    if ((r & 30) !== 0 || (r & e.expiredLanes) !== 0 || t) t = El(e, r);
    else {
      t = r;
      var l = G;
      G |= 2;
      var i = ga();
      (ge !== e || xe !== t) && (Pt = null, In = de() + 500, un(e, t));
      do
        try {
          Of();
          break;
        } catch (o) {
          ya(e, o);
        }
      while (!0);
      Ri(), vl.current = i, G = l, me !== null ? t = 0 : (ge = null, xe = 0, t = he);
    }
    if (t !== 0) {
      if (t === 2 && (l = Yl(e), l !== 0 && (r = l, t = mu(e, l))), t === 1) throw n = vr, un(e, 0), Wt(e, r), $e(e, de()), n;
      if (t === 6) Wt(e, r);
      else {
        if (l = e.current.alternate, (r & 30) === 0 && !If(l) && (t = El(e, r), t === 2 && (i = Yl(e), i !== 0 && (r = i, t = mu(e, i))), t === 1)) throw n = vr, un(e, 0), Wt(e, r), $e(e, de()), n;
        switch (e.finishedWork = l, e.finishedLanes = r, t) {
          case 0:
          case 1:
            throw Error(f(345));
          case 2:
            on(e, Ue, Pt);
            break;
          case 3:
            if (Wt(e, r), (r & 130023424) === r && (t = fu + 500 - de(), 10 < t)) {
              if (Tr(e, 0) !== 0) break;
              if (l = e.suspendedLanes, (l & r) !== r) {
                je(), e.pingedLanes |= e.suspendedLanes & l;
                break;
              }
              e.timeoutHandle = wi(on.bind(null, e, Ue, Pt), t);
              break;
            }
            on(e, Ue, Pt);
            break;
          case 4:
            if (Wt(e, r), (r & 4194240) === r) break;
            for (t = e.eventTimes, l = -1; 0 < r; ) {
              var u = 31 - lt(r);
              i = 1 << u, u = t[u], u > l && (l = u), r &= ~i;
            }
            if (r = l, r = de() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * Rf(r / 1960)) - r, 10 < r) {
              e.timeoutHandle = wi(on.bind(null, e, Ue, Pt), r);
              break;
            }
            on(e, Ue, Pt);
            break;
          case 5:
            on(e, Ue, Pt);
            break;
          default:
            throw Error(f(329));
        }
      }
    }
    return $e(e, de()), e.callbackNode === n ? va.bind(null, e) : null;
  }
  function mu(e, t) {
    var n = hr;
    return e.current.memoizedState.isDehydrated && (un(e, t).flags |= 256), e = El(e, t), e !== 2 && (t = Ue, Ue = n, t !== null && vu(t)), e;
  }
  function vu(e) {
    Ue === null ? Ue = e : Ue.push.apply(Ue, e);
  }
  function If(e) {
    for (var t = e; ; ) {
      if (t.flags & 16384) {
        var n = t.updateQueue;
        if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
          var l = n[r], i = l.getSnapshot;
          l = l.value;
          try {
            if (!it(i(), l)) return !1;
          } catch {
            return !1;
          }
        }
      }
      if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function Wt(e, t) {
    for (t &= ~cu, t &= ~hl, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
      var n = 31 - lt(t), r = 1 << n;
      e[n] = -1, t &= ~r;
    }
  }
  function ha(e) {
    if ((G & 6) !== 0) throw Error(f(327));
    jn();
    var t = Tr(e, 0);
    if ((t & 1) === 0) return $e(e, de()), null;
    var n = El(e, t);
    if (e.tag !== 0 && n === 2) {
      var r = Yl(e);
      r !== 0 && (t = r, n = mu(e, r));
    }
    if (n === 1) throw n = vr, un(e, 0), Wt(e, t), $e(e, de()), n;
    if (n === 6) throw Error(f(345));
    return e.finishedWork = e.current.alternate, e.finishedLanes = t, on(e, Ue, Pt), $e(e, de()), null;
  }
  function hu(e, t) {
    var n = G;
    G |= 1;
    try {
      return e(t);
    } finally {
      G = n, G === 0 && (In = de() + 500, Xr && At());
    }
  }
  function ln(e) {
    Bt !== null && Bt.tag === 0 && (G & 6) === 0 && jn();
    var t = G;
    G |= 1;
    var n = et.transition, r = ee;
    try {
      if (et.transition = null, ee = 1, e) return e();
    } finally {
      ee = r, et.transition = n, G = t, (G & 6) === 0 && At();
    }
  }
  function yu() {
    Ge = Rn.current, ie(Rn);
  }
  function un(e, t) {
    e.finishedWork = null, e.finishedLanes = 0;
    var n = e.timeoutHandle;
    if (n !== -1 && (e.timeoutHandle = -1, sf(n)), me !== null) for (n = me.return; n !== null; ) {
      var r = n;
      switch (Ni(r), r.tag) {
        case 1:
          r = r.type.childContextTypes, r != null && Yr();
          break;
        case 3:
          zn(), ie(De), ie(Ne), Ui();
          break;
        case 5:
          Fi(r);
          break;
        case 4:
          zn();
          break;
        case 13:
          ie(se);
          break;
        case 19:
          ie(se);
          break;
        case 10:
          Ii(r.type._context);
          break;
        case 22:
        case 23:
          yu();
      }
      n = n.return;
    }
    if (ge = e, me = e = Qt(e.current, null), xe = Ge = t, he = 0, vr = null, cu = hl = rn = 0, Ue = hr = null, en !== null) {
      for (t = 0; t < en.length; t++) if (n = en[t], r = n.interleaved, r !== null) {
        n.interleaved = null;
        var l = r.next, i = n.pending;
        if (i !== null) {
          var u = i.next;
          i.next = l, r.next = u;
        }
        n.pending = r;
      }
      en = null;
    }
    return e;
  }
  function ya(e, t) {
    do {
      var n = me;
      try {
        if (Ri(), il.current = al, ul) {
          for (var r = ae.memoizedState; r !== null; ) {
            var l = r.queue;
            l !== null && (l.pending = null), r = r.next;
          }
          ul = !1;
        }
        if (nn = 0, ye = ve = ae = null, ar = !1, cr = 0, au.current = null, n === null || n.return === null) {
          he = 1, vr = t, me = null;
          break;
        }
        e: {
          var i = e, u = n.return, o = n, s = t;
          if (t = xe, o.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
            var v = s, g = o, k = g.tag;
            if ((g.mode & 1) === 0 && (k === 0 || k === 11 || k === 15)) {
              var h = g.alternate;
              h ? (g.updateQueue = h.updateQueue, g.memoizedState = h.memoizedState, g.lanes = h.lanes) : (g.updateQueue = null, g.memoizedState = null);
            }
            var E = Vs(u);
            if (E !== null) {
              E.flags &= -257, Bs(E, u, o, i, t), E.mode & 1 && Hs(i, v, t), t = E, s = v;
              var P = t.updateQueue;
              if (P === null) {
                var z = /* @__PURE__ */ new Set();
                z.add(s), t.updateQueue = z;
              } else P.add(s);
              break e;
            } else {
              if ((t & 1) === 0) {
                Hs(i, v, t), gu();
                break e;
              }
              s = Error(f(426));
            }
          } else if (oe && o.mode & 1) {
            var pe = Vs(u);
            if (pe !== null) {
              (pe.flags & 65536) === 0 && (pe.flags |= 256), Bs(pe, u, o, i, t), Li(Ln(s, o));
              break e;
            }
          }
          i = s = Ln(s, o), he !== 4 && (he = 2), hr === null ? hr = [i] : hr.push(i), i = u;
          do {
            switch (i.tag) {
              case 3:
                i.flags |= 65536, t &= -t, i.lanes |= t;
                var d = Us(i, s, t);
                ds(i, d);
                break e;
              case 1:
                o = s;
                var a = i.type, m = i.stateNode;
                if ((i.flags & 128) === 0 && (typeof a.getDerivedStateFromError == "function" || m !== null && typeof m.componentDidCatch == "function" && (Vt === null || !Vt.has(m)))) {
                  i.flags |= 65536, t &= -t, i.lanes |= t;
                  var w = $s(i, o, t);
                  ds(i, w);
                  break e;
                }
            }
            i = i.return;
          } while (i !== null);
        }
        wa(n);
      } catch (L) {
        t = L, me === n && n !== null && (me = n = n.return);
        continue;
      }
      break;
    } while (!0);
  }
  function ga() {
    var e = vl.current;
    return vl.current = al, e === null ? al : e;
  }
  function gu() {
    (he === 0 || he === 3 || he === 2) && (he = 4), ge === null || (rn & 268435455) === 0 && (hl & 268435455) === 0 || Wt(ge, xe);
  }
  function El(e, t) {
    var n = G;
    G |= 2;
    var r = ga();
    (ge !== e || xe !== t) && (Pt = null, un(e, t));
    do
      try {
        jf();
        break;
      } catch (l) {
        ya(e, l);
      }
    while (!0);
    if (Ri(), G = n, vl.current = r, me !== null) throw Error(f(261));
    return ge = null, xe = 0, he;
  }
  function jf() {
    for (; me !== null; ) ka(me);
  }
  function Of() {
    for (; me !== null && !lc(); ) ka(me);
  }
  function ka(e) {
    var t = xa(e.alternate, e, Ge);
    e.memoizedProps = e.pendingProps, t === null ? wa(e) : me = t, au.current = null;
  }
  function wa(e) {
    var t = e;
    do {
      var n = t.alternate;
      if (e = t.return, (t.flags & 32768) === 0) {
        if (n = Nf(n, t, Ge), n !== null) {
          me = n;
          return;
        }
      } else {
        if (n = Pf(n, t), n !== null) {
          n.flags &= 32767, me = n;
          return;
        }
        if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
        else {
          he = 6, me = null;
          return;
        }
      }
      if (t = t.sibling, t !== null) {
        me = t;
        return;
      }
      me = t = e;
    } while (t !== null);
    he === 0 && (he = 5);
  }
  function on(e, t, n) {
    var r = ee, l = et.transition;
    try {
      et.transition = null, ee = 1, Mf(e, t, n, r);
    } finally {
      et.transition = l, ee = r;
    }
    return null;
  }
  function Mf(e, t, n, r) {
    do
      jn();
    while (Bt !== null);
    if ((G & 6) !== 0) throw Error(f(327));
    n = e.finishedWork;
    var l = e.finishedLanes;
    if (n === null) return null;
    if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(f(177));
    e.callbackNode = null, e.callbackPriority = 0;
    var i = n.lanes | n.childLanes;
    if (mc(e, i), e === ge && (me = ge = null, xe = 0), (n.subtreeFlags & 2064) === 0 && (n.flags & 2064) === 0 || gl || (gl = !0, Ca(Nr, function() {
      return jn(), null;
    })), i = (n.flags & 15990) !== 0, (n.subtreeFlags & 15990) !== 0 || i) {
      i = et.transition, et.transition = null;
      var u = ee;
      ee = 1;
      var o = G;
      G |= 4, au.current = null, Lf(e, n), ca(n, e), ef(gi), jr = !!yi, gi = yi = null, e.current = n, Tf(n), ic(), G = o, ee = u, et.transition = i;
    } else e.current = n;
    if (gl && (gl = !1, Bt = e, kl = l), i = e.pendingLanes, i === 0 && (Vt = null), sc(n.stateNode), $e(e, de()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) l = t[n], r(l.value, { componentStack: l.stack, digest: l.digest });
    if (yl) throw yl = !1, e = du, du = null, e;
    return (kl & 1) !== 0 && e.tag !== 0 && jn(), i = e.pendingLanes, (i & 1) !== 0 ? e === pu ? yr++ : (yr = 0, pu = e) : yr = 0, At(), null;
  }
  function jn() {
    if (Bt !== null) {
      var e = oo(kl), t = et.transition, n = ee;
      try {
        if (et.transition = null, ee = 16 > e ? 16 : e, Bt === null) var r = !1;
        else {
          if (e = Bt, Bt = null, kl = 0, (G & 6) !== 0) throw Error(f(331));
          var l = G;
          for (G |= 4, C = e.current; C !== null; ) {
            var i = C, u = i.child;
            if ((C.flags & 16) !== 0) {
              var o = i.deletions;
              if (o !== null) {
                for (var s = 0; s < o.length; s++) {
                  var v = o[s];
                  for (C = v; C !== null; ) {
                    var g = C;
                    switch (g.tag) {
                      case 0:
                      case 11:
                      case 15:
                        mr(8, g, i);
                    }
                    var k = g.child;
                    if (k !== null) k.return = g, C = k;
                    else for (; C !== null; ) {
                      g = C;
                      var h = g.sibling, E = g.return;
                      if (ia(g), g === v) {
                        C = null;
                        break;
                      }
                      if (h !== null) {
                        h.return = E, C = h;
                        break;
                      }
                      C = E;
                    }
                  }
                }
                var P = i.alternate;
                if (P !== null) {
                  var z = P.child;
                  if (z !== null) {
                    P.child = null;
                    do {
                      var pe = z.sibling;
                      z.sibling = null, z = pe;
                    } while (z !== null);
                  }
                }
                C = i;
              }
            }
            if ((i.subtreeFlags & 2064) !== 0 && u !== null) u.return = i, C = u;
            else e: for (; C !== null; ) {
              if (i = C, (i.flags & 2048) !== 0) switch (i.tag) {
                case 0:
                case 11:
                case 15:
                  mr(9, i, i.return);
              }
              var d = i.sibling;
              if (d !== null) {
                d.return = i.return, C = d;
                break e;
              }
              C = i.return;
            }
          }
          var a = e.current;
          for (C = a; C !== null; ) {
            u = C;
            var m = u.child;
            if ((u.subtreeFlags & 2064) !== 0 && m !== null) m.return = u, C = m;
            else e: for (u = a; C !== null; ) {
              if (o = C, (o.flags & 2048) !== 0) try {
                switch (o.tag) {
                  case 0:
                  case 11:
                  case 15:
                    ml(9, o);
                }
              } catch (L) {
                fe(o, o.return, L);
              }
              if (o === u) {
                C = null;
                break e;
              }
              var w = o.sibling;
              if (w !== null) {
                w.return = o.return, C = w;
                break e;
              }
              C = o.return;
            }
          }
          if (G = l, At(), mt && typeof mt.onPostCommitFiberRoot == "function") try {
            mt.onPostCommitFiberRoot(Pr, e);
          } catch {
          }
          r = !0;
        }
        return r;
      } finally {
        ee = n, et.transition = t;
      }
    }
    return !1;
  }
  function Sa(e, t, n) {
    t = Ln(n, t), t = Us(e, t, 1), e = $t(e, t, 1), t = je(), e !== null && (Hn(e, 1, t), $e(e, t));
  }
  function fe(e, t, n) {
    if (e.tag === 3) Sa(e, e, n);
    else for (; t !== null; ) {
      if (t.tag === 3) {
        Sa(t, e, n);
        break;
      } else if (t.tag === 1) {
        var r = t.stateNode;
        if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (Vt === null || !Vt.has(r))) {
          e = Ln(n, e), e = $s(t, e, 1), t = $t(t, e, 1), e = je(), t !== null && (Hn(t, 1, e), $e(t, e));
          break;
        }
      }
      t = t.return;
    }
  }
  function Df(e, t, n) {
    var r = e.pingCache;
    r !== null && r.delete(t), t = je(), e.pingedLanes |= e.suspendedLanes & n, ge === e && (xe & n) === n && (he === 4 || he === 3 && (xe & 130023424) === xe && 500 > de() - fu ? un(e, 0) : cu |= n), $e(e, t);
  }
  function Ea(e, t) {
    t === 0 && ((e.mode & 1) === 0 ? t = 1 : (t = Lr, Lr <<= 1, (Lr & 130023424) === 0 && (Lr = 4194304)));
    var n = je();
    e = Ct(e, t), e !== null && (Hn(e, t, n), $e(e, n));
  }
  function Ff(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), Ea(e, n);
  }
  function Af(e, t) {
    var n = 0;
    switch (e.tag) {
      case 13:
        var r = e.stateNode, l = e.memoizedState;
        l !== null && (n = l.retryLane);
        break;
      case 19:
        r = e.stateNode;
        break;
      default:
        throw Error(f(314));
    }
    r !== null && r.delete(t), Ea(e, n);
  }
  var xa;
  xa = function(e, t, n) {
    if (e !== null) if (e.memoizedProps !== t.pendingProps || De.current) Ae = !0;
    else {
      if ((e.lanes & n) === 0 && (t.flags & 128) === 0) return Ae = !1, _f(e, t, n);
      Ae = (e.flags & 131072) !== 0;
    }
    else Ae = !1, oe && (t.flags & 1048576) !== 0 && ns(t, qr, t.index);
    switch (t.lanes = 0, t.tag) {
      case 2:
        var r = t.type;
        dl(e, t), e = t.pendingProps;
        var l = Sn(t, Ne.current);
        Pn(t, n), l = Vi(null, t, r, e, l, n);
        var i = Bi();
        return t.flags |= 1, typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, Fe(r) ? (i = !0, Gr(t)) : i = !1, t.memoizedState = l.state !== null && l.state !== void 0 ? l.state : null, Mi(t), l.updater = cl, t.stateNode = l, l._reactInternals = t, Xi(t, r, e, n), t = bi(null, t, r, !0, i, n)) : (t.tag = 0, oe && i && _i(t), Ie(null, t, l, n), t = t.child), t;
      case 16:
        r = t.elementType;
        e: {
          switch (dl(e, t), e = t.pendingProps, l = r._init, r = l(r._payload), t.type = r, l = t.tag = $f(r), e = ot(r, e), l) {
            case 0:
              t = Ji(null, t, r, e, n);
              break e;
            case 1:
              t = Xs(null, t, r, e, n);
              break e;
            case 11:
              t = Ks(null, t, r, e, n);
              break e;
            case 14:
              t = Ws(null, t, r, ot(r.type, e), n);
              break e;
          }
          throw Error(f(
            306,
            r,
            ""
          ));
        }
        return t;
      case 0:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : ot(r, l), Ji(e, t, r, l, n);
      case 1:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : ot(r, l), Xs(e, t, r, l, n);
      case 3:
        e: {
          if (Zs(t), e === null) throw Error(f(387));
          r = t.pendingProps, i = t.memoizedState, l = i.element, fs(e, t), rl(t, r, null, n);
          var u = t.memoizedState;
          if (r = u.element, i.isDehydrated) if (i = { element: r, isDehydrated: !1, cache: u.cache, pendingSuspenseBoundaries: u.pendingSuspenseBoundaries, transitions: u.transitions }, t.updateQueue.baseState = i, t.memoizedState = i, t.flags & 256) {
            l = Ln(Error(f(423)), t), t = qs(e, t, r, n, l);
            break e;
          } else if (r !== l) {
            l = Ln(Error(f(424)), t), t = qs(e, t, r, n, l);
            break e;
          } else for (Ye = Mt(t.stateNode.containerInfo.firstChild), Qe = t, oe = !0, ut = null, n = as(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
          else {
            if (Cn(), r === l) {
              t = Nt(e, t, n);
              break e;
            }
            Ie(e, t, r, n);
          }
          t = t.child;
        }
        return t;
      case 5:
        return ms(t), e === null && zi(t), r = t.type, l = t.pendingProps, i = e !== null ? e.memoizedProps : null, u = l.children, ki(r, l) ? u = null : i !== null && ki(r, i) && (t.flags |= 32), Gs(e, t), Ie(e, t, u, n), t.child;
      case 6:
        return e === null && zi(t), null;
      case 13:
        return Js(e, t, n);
      case 4:
        return Di(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = _n(t, null, r, n) : Ie(e, t, r, n), t.child;
      case 11:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : ot(r, l), Ks(e, t, r, l, n);
      case 7:
        return Ie(e, t, t.pendingProps, n), t.child;
      case 8:
        return Ie(e, t, t.pendingProps.children, n), t.child;
      case 12:
        return Ie(e, t, t.pendingProps.children, n), t.child;
      case 10:
        e: {
          if (r = t.type._context, l = t.pendingProps, i = t.memoizedProps, u = l.value, re(el, r._currentValue), r._currentValue = u, i !== null) if (it(i.value, u)) {
            if (i.children === l.children && !De.current) {
              t = Nt(e, t, n);
              break e;
            }
          } else for (i = t.child, i !== null && (i.return = t); i !== null; ) {
            var o = i.dependencies;
            if (o !== null) {
              u = i.child;
              for (var s = o.firstContext; s !== null; ) {
                if (s.context === r) {
                  if (i.tag === 1) {
                    s = _t(-1, n & -n), s.tag = 2;
                    var v = i.updateQueue;
                    if (v !== null) {
                      v = v.shared;
                      var g = v.pending;
                      g === null ? s.next = s : (s.next = g.next, g.next = s), v.pending = s;
                    }
                  }
                  i.lanes |= n, s = i.alternate, s !== null && (s.lanes |= n), ji(
                    i.return,
                    n,
                    t
                  ), o.lanes |= n;
                  break;
                }
                s = s.next;
              }
            } else if (i.tag === 10) u = i.type === t.type ? null : i.child;
            else if (i.tag === 18) {
              if (u = i.return, u === null) throw Error(f(341));
              u.lanes |= n, o = u.alternate, o !== null && (o.lanes |= n), ji(u, n, t), u = i.sibling;
            } else u = i.child;
            if (u !== null) u.return = i;
            else for (u = i; u !== null; ) {
              if (u === t) {
                u = null;
                break;
              }
              if (i = u.sibling, i !== null) {
                i.return = u.return, u = i;
                break;
              }
              u = u.return;
            }
            i = u;
          }
          Ie(e, t, l.children, n), t = t.child;
        }
        return t;
      case 9:
        return l = t.type, r = t.pendingProps.children, Pn(t, n), l = Je(l), r = r(l), t.flags |= 1, Ie(e, t, r, n), t.child;
      case 14:
        return r = t.type, l = ot(r, t.pendingProps), l = ot(r.type, l), Ws(e, t, r, l, n);
      case 15:
        return Qs(e, t, t.type, t.pendingProps, n);
      case 17:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : ot(r, l), dl(e, t), t.tag = 1, Fe(r) ? (e = !0, Gr(t)) : e = !1, Pn(t, n), Fs(t, r, l), Xi(t, r, l, n), bi(null, t, r, !0, e, n);
      case 19:
        return ea(e, t, n);
      case 22:
        return Ys(e, t, n);
    }
    throw Error(f(156, t.tag));
  };
  function Ca(e, t) {
    return no(e, t);
  }
  function Uf(e, t, n, r) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function tt(e, t, n, r) {
    return new Uf(e, t, n, r);
  }
  function ku(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function $f(e) {
    if (typeof e == "function") return ku(e) ? 1 : 0;
    if (e != null) {
      if (e = e.$$typeof, e === dt) return 11;
      if (e === pt) return 14;
    }
    return 2;
  }
  function Qt(e, t) {
    var n = e.alternate;
    return n === null ? (n = tt(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
  }
  function xl(e, t, n, r, l, i) {
    var u = 2;
    if (r = e, typeof e == "function") ku(e) && (u = 1);
    else if (typeof e == "string") u = 5;
    else e: switch (e) {
      case Oe:
        return sn(n.children, l, i, t);
      case Xe:
        u = 8, l |= 8;
        break;
      case zt:
        return e = tt(12, n, t, l | 2), e.elementType = zt, e.lanes = i, e;
      case Be:
        return e = tt(13, n, t, l), e.elementType = Be, e.lanes = i, e;
      case rt:
        return e = tt(19, n, t, l), e.elementType = rt, e.lanes = i, e;
      case ce:
        return Cl(n, l, i, t);
      default:
        if (typeof e == "object" && e !== null) switch (e.$$typeof) {
          case kt:
            u = 10;
            break e;
          case Gt:
            u = 9;
            break e;
          case dt:
            u = 11;
            break e;
          case pt:
            u = 14;
            break e;
          case Me:
            u = 16, r = null;
            break e;
        }
        throw Error(f(130, e == null ? e : typeof e, ""));
    }
    return t = tt(u, n, t, l), t.elementType = e, t.type = r, t.lanes = i, t;
  }
  function sn(e, t, n, r) {
    return e = tt(7, e, r, t), e.lanes = n, e;
  }
  function Cl(e, t, n, r) {
    return e = tt(22, e, r, t), e.elementType = ce, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
  }
  function wu(e, t, n) {
    return e = tt(6, e, null, t), e.lanes = n, e;
  }
  function Su(e, t, n) {
    return t = tt(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
  }
  function Hf(e, t, n, r, l) {
    this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = Gl(0), this.expirationTimes = Gl(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Gl(0), this.identifierPrefix = r, this.onRecoverableError = l, this.mutableSourceEagerHydrationData = null;
  }
  function Eu(e, t, n, r, l, i, u, o, s) {
    return e = new Hf(e, t, n, o, s), t === 1 ? (t = 1, i === !0 && (t |= 8)) : t = 0, i = tt(3, null, null, t), e.current = i, i.stateNode = e, i.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Mi(i), e;
  }
  function Vf(e, t, n) {
    var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return { $$typeof: Re, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
  }
  function _a(e) {
    if (!e) return Ft;
    e = e._reactInternals;
    e: {
      if (Xt(e) !== e || e.tag !== 1) throw Error(f(170));
      var t = e;
      do {
        switch (t.tag) {
          case 3:
            t = t.stateNode.context;
            break e;
          case 1:
            if (Fe(t.type)) {
              t = t.stateNode.__reactInternalMemoizedMergedChildContext;
              break e;
            }
        }
        t = t.return;
      } while (t !== null);
      throw Error(f(171));
    }
    if (e.tag === 1) {
      var n = e.type;
      if (Fe(n)) return bo(e, n, t);
    }
    return t;
  }
  function Na(e, t, n, r, l, i, u, o, s) {
    return e = Eu(n, r, !0, e, l, i, u, o, s), e.context = _a(null), n = e.current, r = je(), l = Kt(n), i = _t(r, l), i.callback = t ?? null, $t(n, i, l), e.current.lanes = l, Hn(e, l, r), $e(e, r), e;
  }
  function _l(e, t, n, r) {
    var l = t.current, i = je(), u = Kt(l);
    return n = _a(n), t.context === null ? t.context = n : t.pendingContext = n, t = _t(i, u), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = $t(l, t, u), e !== null && (ct(e, l, u, i), nl(e, l, u)), u;
  }
  function Nl(e) {
    if (e = e.current, !e.child) return null;
    switch (e.child.tag) {
      case 5:
        return e.child.stateNode;
      default:
        return e.child.stateNode;
    }
  }
  function Pa(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function xu(e, t) {
    Pa(e, t), (e = e.alternate) && Pa(e, t);
  }
  function Bf() {
    return null;
  }
  var za = typeof reportError == "function" ? reportError : function(e) {
    console.error(e);
  };
  function Cu(e) {
    this._internalRoot = e;
  }
  Pl.prototype.render = Cu.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(f(409));
    _l(e, t, null, null);
  }, Pl.prototype.unmount = Cu.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      ln(function() {
        _l(null, e, null, null);
      }), t[wt] = null;
    }
  };
  function Pl(e) {
    this._internalRoot = e;
  }
  Pl.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = co();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < It.length && t !== 0 && t < It[n].priority; n++) ;
      It.splice(n, 0, e), n === 0 && mo(e);
    }
  };
  function _u(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function zl(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
  }
  function La() {
  }
  function Kf(e, t, n, r, l) {
    if (l) {
      if (typeof r == "function") {
        var i = r;
        r = function() {
          var v = Nl(u);
          i.call(v);
        };
      }
      var u = Na(t, r, e, 0, null, !1, !1, "", La);
      return e._reactRootContainer = u, e[wt] = u.current, tr(e.nodeType === 8 ? e.parentNode : e), ln(), u;
    }
    for (; l = e.lastChild; ) e.removeChild(l);
    if (typeof r == "function") {
      var o = r;
      r = function() {
        var v = Nl(s);
        o.call(v);
      };
    }
    var s = Eu(e, 0, !1, null, null, !1, !1, "", La);
    return e._reactRootContainer = s, e[wt] = s.current, tr(e.nodeType === 8 ? e.parentNode : e), ln(function() {
      _l(t, s, n, r);
    }), s;
  }
  function Ll(e, t, n, r, l) {
    var i = n._reactRootContainer;
    if (i) {
      var u = i;
      if (typeof l == "function") {
        var o = l;
        l = function() {
          var s = Nl(u);
          o.call(s);
        };
      }
      _l(t, u, e, l);
    } else u = Kf(n, t, e, l, r);
    return Nl(u);
  }
  so = function(e) {
    switch (e.tag) {
      case 3:
        var t = e.stateNode;
        if (t.current.memoizedState.isDehydrated) {
          var n = $n(t.pendingLanes);
          n !== 0 && (Xl(t, n | 1), $e(t, de()), (G & 6) === 0 && (In = de() + 500, At()));
        }
        break;
      case 13:
        ln(function() {
          var r = Ct(e, 1);
          if (r !== null) {
            var l = je();
            ct(r, e, 1, l);
          }
        }), xu(e, 1);
    }
  }, Zl = function(e) {
    if (e.tag === 13) {
      var t = Ct(e, 134217728);
      if (t !== null) {
        var n = je();
        ct(t, e, 134217728, n);
      }
      xu(e, 134217728);
    }
  }, ao = function(e) {
    if (e.tag === 13) {
      var t = Kt(e), n = Ct(e, t);
      if (n !== null) {
        var r = je();
        ct(n, e, t, r);
      }
      xu(e, t);
    }
  }, co = function() {
    return ee;
  }, fo = function(e, t) {
    var n = ee;
    try {
      return ee = e, t();
    } finally {
      ee = n;
    }
  }, Vl = function(e, t, n) {
    switch (t) {
      case "input":
        if (Ol(e, n), t = n.name, n.type === "radio" && t != null) {
          for (n = e; n.parentNode; ) n = n.parentNode;
          for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
            var r = n[t];
            if (r !== e && r.form === e.form) {
              var l = Qr(r);
              if (!l) throw Error(f(90));
              Mu(r), Ol(r, l);
            }
          }
        }
        break;
      case "textarea":
        $u(e, n);
        break;
      case "select":
        t = n.value, t != null && an(e, !!n.multiple, t, !1);
    }
  }, Xu = hu, Zu = ln;
  var Wf = { usingClientEntryPoint: !1, Events: [lr, kn, Qr, Yu, Gu, hu] }, gr = { findFiberByHostInstance: Zt, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, Qf = { bundleType: gr.bundleType, version: gr.version, rendererPackageName: gr.rendererPackageName, rendererConfig: gr.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: _e.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
    return e = eo(e), e === null ? null : e.stateNode;
  }, findFiberByHostInstance: gr.findFiberByHostInstance || Bf, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Tl = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Tl.isDisabled && Tl.supportsFiber) try {
      Pr = Tl.inject(Qf), mt = Tl;
    } catch {
    }
  }
  return He.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Wf, He.createPortal = function(e, t) {
    var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!_u(t)) throw Error(f(200));
    return Vf(e, t, null, n);
  }, He.createRoot = function(e, t) {
    if (!_u(e)) throw Error(f(299));
    var n = !1, r = "", l = za;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (l = t.onRecoverableError)), t = Eu(e, 1, !1, null, null, n, !1, r, l), e[wt] = t.current, tr(e.nodeType === 8 ? e.parentNode : e), new Cu(t);
  }, He.findDOMNode = function(e) {
    if (e == null) return null;
    if (e.nodeType === 1) return e;
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(f(188)) : (e = Object.keys(e).join(","), Error(f(268, e)));
    return e = eo(t), e = e === null ? null : e.stateNode, e;
  }, He.flushSync = function(e) {
    return ln(e);
  }, He.hydrate = function(e, t, n) {
    if (!zl(t)) throw Error(f(200));
    return Ll(null, e, t, !0, n);
  }, He.hydrateRoot = function(e, t, n) {
    if (!_u(e)) throw Error(f(405));
    var r = n != null && n.hydratedSources || null, l = !1, i = "", u = za;
    if (n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (i = n.identifierPrefix), n.onRecoverableError !== void 0 && (u = n.onRecoverableError)), t = Na(t, null, e, 1, n ?? null, l, !1, i, u), e[wt] = t.current, tr(e), r) for (e = 0; e < r.length; e++) n = r[e], l = n._getVersion, l = l(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, l] : t.mutableSourceEagerHydrationData.push(
      n,
      l
    );
    return new Pl(t);
  }, He.render = function(e, t, n) {
    if (!zl(t)) throw Error(f(200));
    return Ll(null, e, t, !1, n);
  }, He.unmountComponentAtNode = function(e) {
    if (!zl(e)) throw Error(f(40));
    return e._reactRootContainer ? (ln(function() {
      Ll(null, null, e, !1, function() {
        e._reactRootContainer = null, e[wt] = null;
      });
    }), !0) : !1;
  }, He.unstable_batchedUpdates = hu, He.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
    if (!zl(n)) throw Error(f(200));
    if (e == null || e._reactInternals === void 0) throw Error(f(38));
    return Ll(e, t, n, !1, r);
  }, He.version = "18.3.1-next-f1338f8080-20240426", He;
}
var Aa;
function od() {
  if (Aa) return zu.exports;
  Aa = 1;
  function p() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(p);
      } catch (x) {
        console.error(x);
      }
  }
  return p(), zu.exports = ud(), zu.exports;
}
var Ua;
function sd() {
  if (Ua) return Rl;
  Ua = 1;
  var p = od();
  return Rl.createRoot = p.createRoot, Rl.hydrateRoot = p.hydrateRoot, Rl;
}
var ad = sd();
function $a(p) {
  return /^[\x21-\x7e]{20,}$/.test(p.trim());
}
function wr({ apiKeys: p }) {
  return [...new Set(p.map((x) => x.trim()).filter((x) => x.length > 0))];
}
function Ou(p) {
  return p.providers.flatMap((x) => {
    const { provider: f } = x;
    if (ft[f].noKey)
      return [{ provider: f, key: null, isUsable: !0 }];
    const R = wr(x);
    return R.length === 0 ? [{ provider: f, key: null, isUsable: !1 }] : R.map(($) => ({ provider: f, key: $, isUsable: !0 }));
  });
}
function Il(p, x, f) {
  return { ...p, providers: p.providers.map((R) => R.provider === x ? { ...R, ...f } : R) };
}
function Ha(p, x, f) {
  const { defaultModel: R, noKey: $ } = ft[x], A = p.providers.find((I) => I.provider === x), N = $ ? [] : [.../* @__PURE__ */ new Set([...A ? wr(A) : [], f.trim()])], D = A ? Il(p, x, { apiKeys: N }) : { ...p, providers: [...p.providers, { provider: x, model: R, apiKeys: N }] };
  return $ ? { ...D, ollamaUrl: f.trim() } : D;
}
function cd(p, { provider: x, key: f }) {
  const R = p.providers.find((A) => A.provider === x), $ = R ? wr(R).filter((A) => A !== f) : [];
  return f !== null && $.length > 0 ? Il(p, x, { apiKeys: $ }) : { ...p, providers: p.providers.filter((A) => A.provider !== x) };
}
function fd(p, { provider: x, key: f }) {
  const R = p.providers.findIndex((W) => W.provider === x), $ = p.providers[R];
  if (!$)
    return p;
  const A = wr($), N = f === null ? 0 : A.indexOf(f);
  if (N > 0) {
    const W = A.filter((M) => M !== f);
    return Il(p, x, {
      apiKeys: [...W.slice(0, N - 1), ...A.slice(N, N + 1), ...W.slice(N - 1)]
    });
  }
  const D = p.providers.slice(0, R), I = D.map((W) => ft[W.provider].noKey === !0 || wr(W).length > 0).lastIndexOf(!0);
  return I < 0 ? p : {
    ...p,
    providers: [...D.slice(0, I), $, ...D.slice(I), ...p.providers.slice(R + 1)]
  };
}
function Va({ label: p, isOpenAtFirst: x = !1, children: f }) {
  const [R, $] = Te.useState(x);
  return T.jsxs("div", { className: "md-disclosure", children: [T.jsxs("button", { type: "button", className: "md-disclosure-btn", "aria-expanded": R, onClick: () => $(!R), children: [T.jsx("span", { children: p }), T.jsx("span", { className: "md-chevron", "aria-hidden": "true" })] }), R && T.jsx("div", { className: "md-disclosure-body", children: f })] });
}
const dd = ["he"], pd = {
  en: {
    picker: {
      intro: "To turn the AI on you need a key: a personal code that an AI provider gives you.",
      addHeading: "Add a key",
      chooseStep: "Choose a provider",
      openSiteStep: "Open the site and create a key",
      pasteStep: "Paste it here",
      installStep: "Install Ollama on this computer",
      addressStep: "Its address",
      freeKey: "free key",
      noKey: "no key, computer only",
      add: "Add",
      added: (p) => `${p} was added.`,
      incompleteKey: "This doesn't look like a whole key. Copy all of it from the provider's site.",
      missingAddress: "Type the address Ollama runs at.",
      knownKey: "This key is already in the list.",
      severalHint: "You can add several keys, also from the same provider.",
      savedHeading: "Your keys",
      firstBadge: "first",
      backupBadge: "backup",
      missingKeyBadge: "key missing",
      moveUpLabel: (p) => `Move ${p} up`,
      removeLabel: (p) => `Remove ${p}`,
      fallbackHint: "If a key is busy or fails, the next one takes over by itself.",
      models: "Choose a model",
      favoriteWithoutKey: "No key? Use a free AI chat",
      favoriteSummary: (p) => `Favorite free chat: ${p}`,
      favoriteGroupAriaLabel: "Favorite free AI app",
      favoriteNone: "None",
      favoriteHint: "Just a saved preference. Picking one here never opens anything.",
      glossaryLinkText: "New to AI agents? What's a prompt, model, or API key?"
    },
    askExternally: {
      askButton: (p) => `Ask ${p}`,
      openedPrefix: (p) => `Opened ${p}`,
      openedWithQuestion: " with your question filled in",
      copiedToClipboard: " — also copied to your clipboard."
    },
    noProvider: {
      lead: "You haven't set up an AI provider yet.",
      openSettings: "Open AI settings",
      noFavoriteHint: "Or save a favorite free AI app in Settings to skip API keys entirely.",
      orDivider: "or"
    },
    conversationIntro: {
      text: "You're chatting with AI — replies can be wrong, so double-check anything important."
    }
  },
  fr: {
    picker: {
      intro: "Pour activer l'IA, il faut une clé : un code personnel fourni par un service d'IA.",
      addHeading: "Ajouter une clé",
      chooseStep: "Choisissez un fournisseur",
      openSiteStep: "Ouvrez le site et créez une clé",
      pasteStep: "Collez-la ici",
      installStep: "Installez Ollama sur cet ordinateur",
      addressStep: "Son adresse",
      freeKey: "clé gratuite",
      noKey: "sans clé, sur ordinateur",
      add: "Ajouter",
      added: (p) => `${p} : ajouté.`,
      incompleteKey: "Cela ne ressemble pas à une clé entière. Copiez-la en entier depuis le site du fournisseur.",
      missingAddress: "Indiquez l'adresse d'Ollama.",
      knownKey: "Cette clé est déjà dans la liste.",
      severalHint: "Vous pouvez ajouter plusieurs clés, même du même fournisseur.",
      savedHeading: "Vos clés",
      firstBadge: "première",
      backupBadge: "secours",
      missingKeyBadge: "clé manquante",
      moveUpLabel: (p) => `Monter ${p}`,
      removeLabel: (p) => `Supprimer ${p}`,
      fallbackHint: "Si une clé est saturée ou échoue, la suivante prend le relais automatiquement.",
      models: "Choisir un modèle",
      favoriteWithoutKey: "Pas de clé ? Utilisez un chat IA gratuit",
      favoriteSummary: (p) => `Chat gratuit favori : ${p}`,
      favoriteGroupAriaLabel: "Application IA gratuite favorite",
      favoriteNone: "Aucune",
      favoriteHint: "Juste une préférence enregistrée. En choisir une ici n'ouvre jamais rien.",
      glossaryLinkText: "Nouveau dans les agents IA ? Qu'est-ce qu'un prompt, un modèle ou une clé API ?"
    },
    askExternally: {
      askButton: (p) => `Demander à ${p}`,
      openedPrefix: (p) => `${p} ouvert`,
      openedWithQuestion: " avec votre question déjà remplie",
      copiedToClipboard: " — également copiée dans le presse-papiers."
    },
    noProvider: {
      lead: "Vous n'avez pas encore configuré de fournisseur IA.",
      openSettings: "Ouvrir les réglages IA",
      noFavoriteHint: "Ou enregistrez une application IA gratuite favorite dans les réglages pour éviter les clés API.",
      orDivider: "ou"
    },
    conversationIntro: {
      text: "Vous discutez avec une IA — les réponses peuvent être fausses, vérifiez tout ce qui compte."
    }
  },
  he: {
    picker: {
      intro: "כדי להפעיל את ה-AI צריך מפתח: קוד אישי ששירות AI נותן לך.",
      addHeading: "הוספת מפתח",
      chooseStep: "בוחרים שירות",
      openSiteStep: "פותחים את האתר ויוצרים מפתח",
      pasteStep: "מדביקים אותו כאן",
      installStep: "מתקינים את Ollama במחשב הזה",
      addressStep: "הכתובת שלו",
      freeKey: "יש חינם",
      noKey: "בלי מפתח, רק במחשב",
      add: "הוספה",
      added: (p) => `${p} נוסף לרשימה.`,
      incompleteKey: "זה לא נראה כמו מפתח שלם. מעתיקים את כולו מהאתר של השירות.",
      missingAddress: "כותבים את הכתובת של Ollama.",
      knownKey: "המפתח הזה כבר ברשימה.",
      severalHint: "אפשר להוסיף כמה מפתחות, גם כמה מאותו שירות.",
      savedHeading: "המפתחות שלך",
      firstBadge: "ראשון",
      backupBadge: "גיבוי",
      missingKeyBadge: "חסר מפתח",
      moveUpLabel: (p) => `להעלות את ${p}`,
      removeLabel: (p) => `למחוק את ${p}`,
      fallbackHint: "אם מפתח עמוס או נכשל, עוברים לבד לבא אחריו.",
      models: "בחירת מודל",
      favoriteWithoutKey: "אין לי מפתח, להמשיך עם צ'אט חינמי",
      favoriteSummary: (p) => `צ'אט חינמי מועדף: ${p}`,
      favoriteGroupAriaLabel: "אפליקציית AI חינמית מועדפת",
      favoriteNone: "ללא",
      favoriteHint: "רק העדפה שמורה. בחירה כאן לא פותחת שום דבר.",
      glossaryLinkText: "חדשים בעולם סוכני ה-AI? מה זה פרומפט, מודל או מפתח API?"
    },
    askExternally: {
      askButton: (p) => `שאלו את ${p}`,
      openedPrefix: (p) => `${p} נפתח`,
      openedWithQuestion: " עם השאלה שלכם כבר ממולאת",
      copiedToClipboard: " — היא גם הועתקה ללוח."
    },
    noProvider: {
      lead: "עדיין לא הגדרתם ספק AI.",
      openSettings: "פתיחת הגדרות AI",
      noFavoriteHint: "או שמרו אפליקציית AI חינמית מועדפת בהגדרות כדי לדלג לגמרי על מפתחות API.",
      orDivider: "או"
    },
    conversationIntro: {
      text: "אתם משוחחים עם AI — התשובות עלולות להיות שגויות, בדקו כל דבר חשוב בעצמכם."
    }
  }
};
function md(p) {
  return pd[p];
}
function vd(p) {
  return dd.includes(p) ? "rtl" : "ltr";
}
const Ru = ["gemini", "groq", "anthropic", "openai", "ollama"], hd = ["gemini", "groq"];
function yd({ config: p, onConfigChange: x, strings: f }) {
  const [R, $] = Te.useState(Ru[0]), [A, N] = Te.useState(""), [D, I] = Te.useState(null), W = Te.useRef(null), M = Te.useId(), H = ft[R], V = (D == null ? void 0 : D.isError) ?? !1, we = Te.useRef({ config: p, provider: R, value: A, onConfigChange: x });
  Te.useEffect(() => {
    we.current = { config: p, provider: R, value: A, onConfigChange: x };
  }), Te.useEffect(() => () => {
    const Y = we.current;
    ft[Y.provider].noKey || !$a(Y.value) || Y.onConfigChange(Ha(Y.config, Y.provider, Y.value));
  }, []);
  function Se(Y) {
    ft[Y].noKey ? N(p.ollamaUrl) : H.noKey && N(""), $(Y), I(null);
  }
  function te(Y) {
    var Ce;
    I({ text: Y, isError: !0 }), (Ce = W.current) == null || Ce.focus();
  }
  function J() {
    if (H.noKey ? !A.trim() : !$a(A)) {
      te(H.noKey ? f.missingAddress : f.incompleteKey);
      return;
    }
    if (Ou(p).some((Y) => Y.provider === R && Y.key === A.trim())) {
      te(f.knownKey);
      return;
    }
    x(Ha(p, R, A)), H.noKey || N(""), I({ text: f.added(H.name), isError: !1 });
  }
  return T.jsxs("div", { className: "md-key-form", children: [T.jsxs("label", { className: "md-step", htmlFor: `${M}-provider`, children: ["1. ", f.chooseStep] }), T.jsx("select", { id: `${M}-provider`, className: "md-select", value: R, onChange: (Y) => {
    const Ce = Ru.find((Ve) => Ve === Y.target.value);
    Ce && Se(Ce);
  }, children: Ru.map((Y) => T.jsxs("option", { value: Y, children: [ft[Y].name, hd.includes(Y) ? ` (${f.freeKey})` : "", ft[Y].noKey ? ` (${f.noKey})` : ""] }, Y)) }), T.jsxs("p", { className: "md-step", children: ["2.", " ", T.jsx("a", { className: "md-help-link", href: H.infoUrl, target: "_blank", rel: "noreferrer", children: H.noKey ? f.installStep : f.openSiteStep })] }), T.jsxs("label", { className: "md-step", htmlFor: `${M}-value`, children: ["3. ", H.noKey ? f.addressStep : f.pasteStep] }), T.jsx("input", { ref: W, id: `${M}-value`, className: "md-input", dir: "ltr", type: H.noKey ? "url" : "password", autoComplete: "off", spellCheck: !1, placeholder: H.placeholder, "aria-invalid": V, "aria-describedby": `${M}-message`, value: A, onChange: (Y) => {
    N(Y.target.value), I(null);
  }, onKeyDown: (Y) => {
    Y.key === "Enter" && J();
  } }), T.jsx("p", { id: `${M}-message`, role: "status", className: V ? "md-message md-message-error" : "md-message", children: D == null ? void 0 : D.text }), T.jsx("button", { type: "button", className: "md-add-btn", onClick: J, children: f.add })] });
}
const Ba = 4;
function gd(p) {
  return p.length >= Ba * 3 ? `•••• ${p.slice(-Ba)}` : "••••";
}
function kd({ config: p, onConfigChange: x, strings: f }) {
  const R = Ou(p), $ = R.filter((N) => N.isUsable);
  function A({ provider: N, key: D }) {
    return D !== null ? gd(D) : ft[N].noKey ? p.ollamaUrl : "";
  }
  return T.jsx("ol", { className: "md-key-list", children: R.map((N) => {
    const { name: D } = ft[N.provider], I = A(N), W = I ? `${D} ${I}` : D, M = $.indexOf(N) + 1;
    return T.jsxs("li", { className: "md-key-row", children: [T.jsx("span", { className: M === 1 ? "md-key-place md-key-place-first" : "md-key-place", children: M || "–" }), T.jsxs("span", { className: "md-key-name", children: [T.jsx("span", { className: "md-provider-name", children: D }), I && T.jsx("bdi", { className: "md-key-detail", children: I })] }), !N.isUsable && T.jsx("span", { className: "md-badge md-badge-missing", children: f.missingKeyBadge }), $.length > 1 && M === 1 && T.jsx("span", { className: "md-badge md-badge-first", children: f.firstBadge }), M > 1 && T.jsx("span", { className: "md-badge", children: f.backupBadge }), T.jsxs("span", { className: "md-key-actions", children: [M > 1 && T.jsx("button", { type: "button", className: "md-icon-btn md-icon-btn-accent", "aria-label": f.moveUpLabel(W), onClick: () => x(fd(p, N)), children: T.jsx("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: T.jsx("path", { d: "M12 19V5M6 11l6-6 6 6" }) }) }), T.jsx("button", { type: "button", className: "md-icon-btn md-remove-btn", "aria-label": f.removeLabel(W), onClick: () => x(cd(p, N)), children: T.jsx("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: T.jsx("path", { d: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" }) }) })] })] }, `${N.provider}/${N.key ?? ""}`);
  }) });
}
const wd = 600;
function Sd({ credential: p, ollamaUrl: x, onChange: f }) {
  var H;
  const { provider: R, model: $ } = p, A = ((H = p.apiKeys.find((V) => Ta(R, V))) == null ? void 0 : H.trim()) ?? "", N = Ta(R, A) ? `${R}|${A}|${x}` : null, [D, I] = Te.useState(null);
  Te.useEffect(() => {
    if (!N)
      return;
    const V = new AbortController(), we = setTimeout(() => {
      Gf({ provider: R, apiKey: A, ollamaUrl: x }, V.signal).then(
        (Se) => {
          !V.signal.aborted && Se.length > 0 && I({ source: N, models: Se });
        },
        // Offline, or a key the provider refuses: the bundled shortlist stays usable.
        () => {
        }
      );
    }, wd);
    return () => {
      clearTimeout(we), V.abort();
    };
  }, [N, R, A, x]);
  const W = D && D.source === N ? D.models : Xf(R), M = W.includes($) ? W : [$, ...W];
  return T.jsx("select", { id: `md-model-${R}`, className: "md-select", value: $, onChange: (V) => f(V.target.value), children: M.map((V) => T.jsx("option", { value: V, children: V }, V)) });
}
const Ed = "https://joka-7.github.io/ModelDispatcher/ai-glossary.html", xd = Object.values(Iu);
function Cd({ config: p, onConfigChange: x, externalChatFavorite: f, onExternalChatFavoriteChange: R, glossaryUrl: $ = Ed, locale: A = "en" }) {
  const N = md(A).picker, D = p.providers.length > 0, I = Ou(p).filter(({ isUsable: M }) => M).length > 1, W = D || f ? N.favoriteSummary(f ? Iu[f].name : N.favoriteNone) : N.favoriteWithoutKey;
  return T.jsxs("div", { className: "md-picker", dir: vd(A), children: [D ? T.jsx("p", { className: "md-heading", children: N.addHeading }) : T.jsx("p", { className: "md-lead", children: N.intro }), T.jsx(yd, { config: p, onConfigChange: x, strings: N }), D ? T.jsxs(T.Fragment, { children: [T.jsx("p", { className: "md-heading", children: N.savedHeading }), T.jsx(kd, { config: p, onConfigChange: x, strings: N }), I && T.jsx("p", { className: "md-lead", children: N.fallbackHint }), T.jsx(Va, { label: N.models, children: p.providers.map((M) => T.jsxs("div", { className: "md-field", children: [T.jsx("label", { htmlFor: `md-model-${M.provider}`, children: ft[M.provider].name }), T.jsx(Sd, { credential: M, ollamaUrl: p.ollamaUrl, onChange: (H) => x(Il(p, M.provider, { model: H })) })] }, M.provider)) })] }) : T.jsx("p", { className: "md-lead", children: N.severalHint }), T.jsx(Va, { label: W, children: T.jsxs("div", { className: "md-favorite", role: "radiogroup", "aria-label": N.favoriteGroupAriaLabel, children: [T.jsxs("div", { className: "md-favorite-options", children: [T.jsxs("label", { className: "md-favorite-option", children: [T.jsx("input", { type: "radio", name: "md-external-chat-favorite", checked: f === null, onChange: () => R(null) }), N.favoriteNone] }), xd.map((M) => T.jsxs("label", { className: "md-favorite-option", children: [T.jsx("input", { type: "radio", name: "md-external-chat-favorite", checked: f === M.id, onChange: () => R(M.id) }), M.name] }, M.id))] }), T.jsx("p", { className: "md-favorite-hint", children: N.favoriteHint })] }) }), T.jsx("a", { className: "md-glossary-link", href: $, target: "_blank", rel: "noreferrer", children: N.glossaryLinkText })] });
}
const Ka = { config: "pasuk-leshem:ai-config" }, Wa = "pasuk-leshem:ai-external-chat-favorite", Qa = "pasuk-leshem:locale-changed";
function Za(p) {
  return p === "en" || p === "fr" || p === "he";
}
function _d() {
  const p = document.documentElement.lang;
  return Za(p) ? p : "he";
}
function Nd() {
  const [p, x] = Te.useState(_d), [f, R] = Te.useState(() => Zf(Ka)), [$, A] = Te.useState(
    () => bf(void 0, Wa)
  );
  Te.useEffect(() => {
    function I(W) {
      const M = W.detail;
      typeof M == "string" && Za(M) && x(M);
    }
    return window.addEventListener(Qa, I), () => window.removeEventListener(Qa, I);
  }, []);
  function N(I) {
    R(I), qf(I, void 0, Ka);
  }
  function D(I) {
    A(I), ed(I, void 0, Wa);
  }
  return /* @__PURE__ */ T.jsx(
    Cd,
    {
      config: f,
      onConfigChange: N,
      externalChatFavorite: $,
      onExternalChatFavoriteChange: D,
      locale: p
    }
  );
}
const Ya = document.getElementById("ai-model-picker-root");
Ya && ad.createRoot(Ya).render(
  /* @__PURE__ */ T.jsx(Te.StrictMode, { children: /* @__PURE__ */ T.jsx(Nd, {}) })
);
