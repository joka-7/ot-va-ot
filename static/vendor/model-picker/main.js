import { r as Aa, P as zo, m as Uf, l as $f, s as Vf } from "./chunk-config.js";
const Ua = {
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    homeUrl: "https://chatgpt.com/",
    buildUrl: (v) => `https://chatgpt.com/?${new URLSearchParams({ q: v, hints: "search" })}`
  },
  claude: {
    id: "claude",
    name: "Claude",
    homeUrl: "https://claude.ai/new",
    buildUrl: (v) => `https://claude.ai/new?${new URLSearchParams({ q: v })}`
  },
  gemini: {
    id: "gemini",
    name: "Gemini (Google AI Mode)",
    homeUrl: "https://www.google.com/",
    // gemini.google.com itself has no known prefill parameter. Google
    // Search's AI Mode does (`udm=50`), and is the more reliable target for
    // "ask Google's AI this" — that's what this actually opens.
    buildUrl: (v) => `https://www.google.com/search?${new URLSearchParams({ q: v, udm: "50" })}`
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
}, $a = "aiExternalChatFavorite";
function Hf(v) {
  return Object.hasOwn(Ua, v);
}
function Bf(v, L = $a) {
  const m = Aa().getItem(L);
  return m !== null && Hf(m) ? m : null;
}
function Wf(v, L, m = $a) {
  const $ = Aa();
  v === null ? $.removeItem(m) : $.setItem(m, v);
}
var _o = { exports: {} }, gr = {}, Co = { exports: {} }, F = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ca;
function Qf() {
  if (Ca) return F;
  Ca = 1;
  var v = Symbol.for("react.element"), L = Symbol.for("react.portal"), m = Symbol.for("react.fragment"), $ = Symbol.for("react.strict_mode"), Z = Symbol.for("react.profiler"), de = Symbol.for("react.provider"), b = Symbol.for("react.context"), ee = Symbol.for("react.forward_ref"), D = Symbol.for("react.suspense"), U = Symbol.for("react.memo"), se = Symbol.for("react.lazy"), I = Symbol.iterator;
  function H(c) {
    return c === null || typeof c != "object" ? null : (c = I && c[I] || c["@@iterator"], typeof c == "function" ? c : null);
  }
  var te = { isMounted: function() {
    return !1;
  }, enqueueForceUpdate: function() {
  }, enqueueReplaceState: function() {
  }, enqueueSetState: function() {
  } }, ae = Object.assign, X = {};
  function K(c, y, M) {
    this.props = c, this.context = y, this.refs = X, this.updater = M || te;
  }
  K.prototype.isReactComponent = {}, K.prototype.setState = function(c, y) {
    if (typeof c != "object" && typeof c != "function" && c != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
    this.updater.enqueueSetState(this, c, y, "setState");
  }, K.prototype.forceUpdate = function(c) {
    this.updater.enqueueForceUpdate(this, c, "forceUpdate");
  };
  function ht() {
  }
  ht.prototype = K.prototype;
  function st(c, y, M) {
    this.props = c, this.context = y, this.refs = X, this.updater = M || te;
  }
  var qe = st.prototype = new ht();
  qe.constructor = st, ae(qe, K.prototype), qe.isPureReactComponent = !0;
  var xe = Array.isArray, be = Object.prototype.hasOwnProperty, Le = { current: null }, Re = { key: !0, ref: !0, __self: !0, __source: !0 };
  function Qe(c, y, M) {
    var A, B = {}, W = null, J = null;
    if (y != null) for (A in y.ref !== void 0 && (J = y.ref), y.key !== void 0 && (W = "" + y.key), y) be.call(y, A) && !Re.hasOwnProperty(A) && (B[A] = y[A]);
    var Y = arguments.length - 2;
    if (Y === 1) B.children = M;
    else if (1 < Y) {
      for (var le = Array(Y), $e = 0; $e < Y; $e++) le[$e] = arguments[$e + 2];
      B.children = le;
    }
    if (c && c.defaultProps) for (A in Y = c.defaultProps, Y) B[A] === void 0 && (B[A] = Y[A]);
    return { $$typeof: v, type: c, key: W, ref: J, props: B, _owner: Le.current };
  }
  function Pt(c, y) {
    return { $$typeof: v, type: c.type, key: y, ref: c.ref, props: c.props, _owner: c._owner };
  }
  function yt(c) {
    return typeof c == "object" && c !== null && c.$$typeof === v;
  }
  function Kt(c) {
    var y = { "=": "=0", ":": "=2" };
    return "$" + c.replace(/[=:]/g, function(M) {
      return y[M];
    });
  }
  var at = /\/+/g;
  function Ue(c, y) {
    return typeof c == "object" && c !== null && c.key != null ? Kt("" + c.key) : y.toString(36);
  }
  function et(c, y, M, A, B) {
    var W = typeof c;
    (W === "undefined" || W === "boolean") && (c = null);
    var J = !1;
    if (c === null) J = !0;
    else switch (W) {
      case "string":
      case "number":
        J = !0;
        break;
      case "object":
        switch (c.$$typeof) {
          case v:
          case L:
            J = !0;
        }
    }
    if (J) return J = c, B = B(J), c = A === "" ? "." + Ue(J, 0) : A, xe(B) ? (M = "", c != null && (M = c.replace(at, "$&/") + "/"), et(B, y, M, "", function($e) {
      return $e;
    })) : B != null && (yt(B) && (B = Pt(B, M + (!B.key || J && J.key === B.key ? "" : ("" + B.key).replace(at, "$&/") + "/") + c)), y.push(B)), 1;
    if (J = 0, A = A === "" ? "." : A + ":", xe(c)) for (var Y = 0; Y < c.length; Y++) {
      W = c[Y];
      var le = A + Ue(W, Y);
      J += et(W, y, M, le, B);
    }
    else if (le = H(c), typeof le == "function") for (c = le.call(c), Y = 0; !(W = c.next()).done; ) W = W.value, le = A + Ue(W, Y++), J += et(W, y, M, le, B);
    else if (W === "object") throw y = String(c), Error("Objects are not valid as a React child (found: " + (y === "[object Object]" ? "object with keys {" + Object.keys(c).join(", ") + "}" : y) + "). If you meant to render a collection of children, use an array instead.");
    return J;
  }
  function ct(c, y, M) {
    if (c == null) return c;
    var A = [], B = 0;
    return et(c, A, "", "", function(W) {
      return y.call(M, W, B++);
    }), A;
  }
  function Ie(c) {
    if (c._status === -1) {
      var y = c._result;
      y = y(), y.then(function(M) {
        (c._status === 0 || c._status === -1) && (c._status = 1, c._result = M);
      }, function(M) {
        (c._status === 0 || c._status === -1) && (c._status = 2, c._result = M);
      }), c._status === -1 && (c._status = 0, c._result = y);
    }
    if (c._status === 1) return c._result.default;
    throw c._result;
  }
  var ce = { current: null }, S = { transition: null }, R = { ReactCurrentDispatcher: ce, ReactCurrentBatchConfig: S, ReactCurrentOwner: Le };
  function _() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  return F.Children = { map: ct, forEach: function(c, y, M) {
    ct(c, function() {
      y.apply(this, arguments);
    }, M);
  }, count: function(c) {
    var y = 0;
    return ct(c, function() {
      y++;
    }), y;
  }, toArray: function(c) {
    return ct(c, function(y) {
      return y;
    }) || [];
  }, only: function(c) {
    if (!yt(c)) throw Error("React.Children.only expected to receive a single React element child.");
    return c;
  } }, F.Component = K, F.Fragment = m, F.Profiler = Z, F.PureComponent = st, F.StrictMode = $, F.Suspense = D, F.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = R, F.act = _, F.cloneElement = function(c, y, M) {
    if (c == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + c + ".");
    var A = ae({}, c.props), B = c.key, W = c.ref, J = c._owner;
    if (y != null) {
      if (y.ref !== void 0 && (W = y.ref, J = Le.current), y.key !== void 0 && (B = "" + y.key), c.type && c.type.defaultProps) var Y = c.type.defaultProps;
      for (le in y) be.call(y, le) && !Re.hasOwnProperty(le) && (A[le] = y[le] === void 0 && Y !== void 0 ? Y[le] : y[le]);
    }
    var le = arguments.length - 2;
    if (le === 1) A.children = M;
    else if (1 < le) {
      Y = Array(le);
      for (var $e = 0; $e < le; $e++) Y[$e] = arguments[$e + 2];
      A.children = Y;
    }
    return { $$typeof: v, type: c.type, key: B, ref: W, props: A, _owner: J };
  }, F.createContext = function(c) {
    return c = { $$typeof: b, _currentValue: c, _currentValue2: c, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, c.Provider = { $$typeof: de, _context: c }, c.Consumer = c;
  }, F.createElement = Qe, F.createFactory = function(c) {
    var y = Qe.bind(null, c);
    return y.type = c, y;
  }, F.createRef = function() {
    return { current: null };
  }, F.forwardRef = function(c) {
    return { $$typeof: ee, render: c };
  }, F.isValidElement = yt, F.lazy = function(c) {
    return { $$typeof: se, _payload: { _status: -1, _result: c }, _init: Ie };
  }, F.memo = function(c, y) {
    return { $$typeof: U, type: c, compare: y === void 0 ? null : y };
  }, F.startTransition = function(c) {
    var y = S.transition;
    S.transition = {};
    try {
      c();
    } finally {
      S.transition = y;
    }
  }, F.unstable_act = _, F.useCallback = function(c, y) {
    return ce.current.useCallback(c, y);
  }, F.useContext = function(c) {
    return ce.current.useContext(c);
  }, F.useDebugValue = function() {
  }, F.useDeferredValue = function(c) {
    return ce.current.useDeferredValue(c);
  }, F.useEffect = function(c, y) {
    return ce.current.useEffect(c, y);
  }, F.useId = function() {
    return ce.current.useId();
  }, F.useImperativeHandle = function(c, y, M) {
    return ce.current.useImperativeHandle(c, y, M);
  }, F.useInsertionEffect = function(c, y) {
    return ce.current.useInsertionEffect(c, y);
  }, F.useLayoutEffect = function(c, y) {
    return ce.current.useLayoutEffect(c, y);
  }, F.useMemo = function(c, y) {
    return ce.current.useMemo(c, y);
  }, F.useReducer = function(c, y, M) {
    return ce.current.useReducer(c, y, M);
  }, F.useRef = function(c) {
    return ce.current.useRef(c);
  }, F.useState = function(c) {
    return ce.current.useState(c);
  }, F.useSyncExternalStore = function(c, y, M) {
    return ce.current.useSyncExternalStore(c, y, M);
  }, F.useTransition = function() {
    return ce.current.useTransition();
  }, F.version = "18.3.1", F;
}
var Pa;
function To() {
  return Pa || (Pa = 1, Co.exports = Qf()), Co.exports;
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
var Na;
function Kf() {
  if (Na) return gr;
  Na = 1;
  var v = To(), L = Symbol.for("react.element"), m = Symbol.for("react.fragment"), $ = Object.prototype.hasOwnProperty, Z = v.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, de = { key: !0, ref: !0, __self: !0, __source: !0 };
  function b(ee, D, U) {
    var se, I = {}, H = null, te = null;
    U !== void 0 && (H = "" + U), D.key !== void 0 && (H = "" + D.key), D.ref !== void 0 && (te = D.ref);
    for (se in D) $.call(D, se) && !de.hasOwnProperty(se) && (I[se] = D[se]);
    if (ee && ee.defaultProps) for (se in D = ee.defaultProps, D) I[se] === void 0 && (I[se] = D[se]);
    return { $$typeof: L, type: ee, key: H, ref: te, props: I, _owner: Z.current };
  }
  return gr.Fragment = m, gr.jsx = b, gr.jsxs = b, gr;
}
var La;
function Yf() {
  return La || (La = 1, _o.exports = Kf()), _o.exports;
}
var O = Yf(), In = To(), zl = {}, Po = { exports: {} }, Ae = {}, No = { exports: {} }, Lo = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var za;
function Gf() {
  return za || (za = 1, (function(v) {
    function L(S, R) {
      var _ = S.length;
      S.push(R);
      e: for (; 0 < _; ) {
        var c = _ - 1 >>> 1, y = S[c];
        if (0 < Z(y, R)) S[c] = R, S[_] = y, _ = c;
        else break e;
      }
    }
    function m(S) {
      return S.length === 0 ? null : S[0];
    }
    function $(S) {
      if (S.length === 0) return null;
      var R = S[0], _ = S.pop();
      if (_ !== R) {
        S[0] = _;
        e: for (var c = 0, y = S.length, M = y >>> 1; c < M; ) {
          var A = 2 * (c + 1) - 1, B = S[A], W = A + 1, J = S[W];
          if (0 > Z(B, _)) W < y && 0 > Z(J, B) ? (S[c] = J, S[W] = _, c = W) : (S[c] = B, S[A] = _, c = A);
          else if (W < y && 0 > Z(J, _)) S[c] = J, S[W] = _, c = W;
          else break e;
        }
      }
      return R;
    }
    function Z(S, R) {
      var _ = S.sortIndex - R.sortIndex;
      return _ !== 0 ? _ : S.id - R.id;
    }
    if (typeof performance == "object" && typeof performance.now == "function") {
      var de = performance;
      v.unstable_now = function() {
        return de.now();
      };
    } else {
      var b = Date, ee = b.now();
      v.unstable_now = function() {
        return b.now() - ee;
      };
    }
    var D = [], U = [], se = 1, I = null, H = 3, te = !1, ae = !1, X = !1, K = typeof setTimeout == "function" ? setTimeout : null, ht = typeof clearTimeout == "function" ? clearTimeout : null, st = typeof setImmediate < "u" ? setImmediate : null;
    typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
    function qe(S) {
      for (var R = m(U); R !== null; ) {
        if (R.callback === null) $(U);
        else if (R.startTime <= S) $(U), R.sortIndex = R.expirationTime, L(D, R);
        else break;
        R = m(U);
      }
    }
    function xe(S) {
      if (X = !1, qe(S), !ae) if (m(D) !== null) ae = !0, Ie(be);
      else {
        var R = m(U);
        R !== null && ce(xe, R.startTime - S);
      }
    }
    function be(S, R) {
      ae = !1, X && (X = !1, ht(Qe), Qe = -1), te = !0;
      var _ = H;
      try {
        for (qe(R), I = m(D); I !== null && (!(I.expirationTime > R) || S && !Kt()); ) {
          var c = I.callback;
          if (typeof c == "function") {
            I.callback = null, H = I.priorityLevel;
            var y = c(I.expirationTime <= R);
            R = v.unstable_now(), typeof y == "function" ? I.callback = y : I === m(D) && $(D), qe(R);
          } else $(D);
          I = m(D);
        }
        if (I !== null) var M = !0;
        else {
          var A = m(U);
          A !== null && ce(xe, A.startTime - R), M = !1;
        }
        return M;
      } finally {
        I = null, H = _, te = !1;
      }
    }
    var Le = !1, Re = null, Qe = -1, Pt = 5, yt = -1;
    function Kt() {
      return !(v.unstable_now() - yt < Pt);
    }
    function at() {
      if (Re !== null) {
        var S = v.unstable_now();
        yt = S;
        var R = !0;
        try {
          R = Re(!0, S);
        } finally {
          R ? Ue() : (Le = !1, Re = null);
        }
      } else Le = !1;
    }
    var Ue;
    if (typeof st == "function") Ue = function() {
      st(at);
    };
    else if (typeof MessageChannel < "u") {
      var et = new MessageChannel(), ct = et.port2;
      et.port1.onmessage = at, Ue = function() {
        ct.postMessage(null);
      };
    } else Ue = function() {
      K(at, 0);
    };
    function Ie(S) {
      Re = S, Le || (Le = !0, Ue());
    }
    function ce(S, R) {
      Qe = K(function() {
        S(v.unstable_now());
      }, R);
    }
    v.unstable_IdlePriority = 5, v.unstable_ImmediatePriority = 1, v.unstable_LowPriority = 4, v.unstable_NormalPriority = 3, v.unstable_Profiling = null, v.unstable_UserBlockingPriority = 2, v.unstable_cancelCallback = function(S) {
      S.callback = null;
    }, v.unstable_continueExecution = function() {
      ae || te || (ae = !0, Ie(be));
    }, v.unstable_forceFrameRate = function(S) {
      0 > S || 125 < S ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : Pt = 0 < S ? Math.floor(1e3 / S) : 5;
    }, v.unstable_getCurrentPriorityLevel = function() {
      return H;
    }, v.unstable_getFirstCallbackNode = function() {
      return m(D);
    }, v.unstable_next = function(S) {
      switch (H) {
        case 1:
        case 2:
        case 3:
          var R = 3;
          break;
        default:
          R = H;
      }
      var _ = H;
      H = R;
      try {
        return S();
      } finally {
        H = _;
      }
    }, v.unstable_pauseExecution = function() {
    }, v.unstable_requestPaint = function() {
    }, v.unstable_runWithPriority = function(S, R) {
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
      var _ = H;
      H = S;
      try {
        return R();
      } finally {
        H = _;
      }
    }, v.unstable_scheduleCallback = function(S, R, _) {
      var c = v.unstable_now();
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
      return y = _ + y, S = { id: se++, callback: R, priorityLevel: S, startTime: _, expirationTime: y, sortIndex: -1 }, _ > c ? (S.sortIndex = _, L(U, S), m(D) === null && S === m(U) && (X ? (ht(Qe), Qe = -1) : X = !0, ce(xe, _ - c))) : (S.sortIndex = y, L(D, S), ae || te || (ae = !0, Ie(be))), S;
    }, v.unstable_shouldYield = Kt, v.unstable_wrapCallback = function(S) {
      var R = H;
      return function() {
        var _ = H;
        H = R;
        try {
          return S.apply(this, arguments);
        } finally {
          H = _;
        }
      };
    };
  })(Lo)), Lo;
}
var Ta;
function Xf() {
  return Ta || (Ta = 1, No.exports = Gf()), No.exports;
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
var Ra;
function Zf() {
  if (Ra) return Ae;
  Ra = 1;
  var v = To(), L = Xf();
  function m(e) {
    for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  var $ = /* @__PURE__ */ new Set(), Z = {};
  function de(e, t) {
    b(e, t), b(e + "Capture", t);
  }
  function b(e, t) {
    for (Z[e] = t, e = 0; e < t.length; e++) $.add(t[e]);
  }
  var ee = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), D = Object.prototype.hasOwnProperty, U = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, se = {}, I = {};
  function H(e) {
    return D.call(I, e) ? !0 : D.call(se, e) ? !1 : U.test(e) ? I[e] = !0 : (se[e] = !0, !1);
  }
  function te(e, t, n, r) {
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
  function ae(e, t, n, r) {
    if (t === null || typeof t > "u" || te(e, t, n, r)) return !0;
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
  function X(e, t, n, r, l, u, o) {
    this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = l, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = u, this.removeEmptyString = o;
  }
  var K = {};
  "children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
    K[e] = new X(e, 0, !1, e, null, !1, !1);
  }), [["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
    var t = e[0];
    K[t] = new X(t, 1, !1, e[1], null, !1, !1);
  }), ["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
    K[e] = new X(e, 2, !1, e.toLowerCase(), null, !1, !1);
  }), ["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
    K[e] = new X(e, 2, !1, e, null, !1, !1);
  }), "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
    K[e] = new X(e, 3, !1, e.toLowerCase(), null, !1, !1);
  }), ["checked", "multiple", "muted", "selected"].forEach(function(e) {
    K[e] = new X(e, 3, !0, e, null, !1, !1);
  }), ["capture", "download"].forEach(function(e) {
    K[e] = new X(e, 4, !1, e, null, !1, !1);
  }), ["cols", "rows", "size", "span"].forEach(function(e) {
    K[e] = new X(e, 6, !1, e, null, !1, !1);
  }), ["rowSpan", "start"].forEach(function(e) {
    K[e] = new X(e, 5, !1, e.toLowerCase(), null, !1, !1);
  });
  var ht = /[\-:]([a-z])/g;
  function st(e) {
    return e[1].toUpperCase();
  }
  "accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
    var t = e.replace(
      ht,
      st
    );
    K[t] = new X(t, 1, !1, e, null, !1, !1);
  }), "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
    var t = e.replace(ht, st);
    K[t] = new X(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
  }), ["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
    var t = e.replace(ht, st);
    K[t] = new X(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
  }), ["tabIndex", "crossOrigin"].forEach(function(e) {
    K[e] = new X(e, 1, !1, e.toLowerCase(), null, !1, !1);
  }), K.xlinkHref = new X("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1), ["src", "href", "action", "formAction"].forEach(function(e) {
    K[e] = new X(e, 1, !1, e.toLowerCase(), null, !0, !0);
  });
  function qe(e, t, n, r) {
    var l = K.hasOwnProperty(t) ? K[t] : null;
    (l !== null ? l.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (ae(t, n, l, r) && (n = null), r || l === null ? H(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : l.mustUseProperty ? e[l.propertyName] = n === null ? l.type === 3 ? !1 : "" : n : (t = l.attributeName, r = l.attributeNamespace, n === null ? e.removeAttribute(t) : (l = l.type, n = l === 3 || l === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
  }
  var xe = v.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, be = Symbol.for("react.element"), Le = Symbol.for("react.portal"), Re = Symbol.for("react.fragment"), Qe = Symbol.for("react.strict_mode"), Pt = Symbol.for("react.profiler"), yt = Symbol.for("react.provider"), Kt = Symbol.for("react.context"), at = Symbol.for("react.forward_ref"), Ue = Symbol.for("react.suspense"), et = Symbol.for("react.suspense_list"), ct = Symbol.for("react.memo"), Ie = Symbol.for("react.lazy"), ce = Symbol.for("react.offscreen"), S = Symbol.iterator;
  function R(e) {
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
  var M = !1;
  function A(e, t) {
    if (!e || M) return "";
    M = !0;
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
        } catch (p) {
          var r = p;
        }
        Reflect.construct(e, [], t);
      } else {
        try {
          t.call();
        } catch (p) {
          r = p;
        }
        e.call(t.prototype);
      }
      else {
        try {
          throw Error();
        } catch (p) {
          r = p;
        }
        e();
      }
    } catch (p) {
      if (p && r && typeof p.stack == "string") {
        for (var l = p.stack.split(`
`), u = r.stack.split(`
`), o = l.length - 1, i = u.length - 1; 1 <= o && 0 <= i && l[o] !== u[i]; ) i--;
        for (; 1 <= o && 0 <= i; o--, i--) if (l[o] !== u[i]) {
          if (o !== 1 || i !== 1)
            do
              if (o--, i--, 0 > i || l[o] !== u[i]) {
                var s = `
` + l[o].replace(" at new ", " at ");
                return e.displayName && s.includes("<anonymous>") && (s = s.replace("<anonymous>", e.displayName)), s;
              }
            while (1 <= o && 0 <= i);
          break;
        }
      }
    } finally {
      M = !1, Error.prepareStackTrace = n;
    }
    return (e = e ? e.displayName || e.name : "") ? y(e) : "";
  }
  function B(e) {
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
        return e = A(e.type, !1), e;
      case 11:
        return e = A(e.type.render, !1), e;
      case 1:
        return e = A(e.type, !0), e;
      default:
        return "";
    }
  }
  function W(e) {
    if (e == null) return null;
    if (typeof e == "function") return e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case Re:
        return "Fragment";
      case Le:
        return "Portal";
      case Pt:
        return "Profiler";
      case Qe:
        return "StrictMode";
      case Ue:
        return "Suspense";
      case et:
        return "SuspenseList";
    }
    if (typeof e == "object") switch (e.$$typeof) {
      case Kt:
        return (e.displayName || "Context") + ".Consumer";
      case yt:
        return (e._context.displayName || "Context") + ".Provider";
      case at:
        var t = e.render;
        return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
      case ct:
        return t = e.displayName || null, t !== null ? t : W(e.type) || "Memo";
      case Ie:
        t = e._payload, e = e._init;
        try {
          return W(e(t));
        } catch {
        }
    }
    return null;
  }
  function J(e) {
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
        return W(t);
      case 8:
        return t === Qe ? "StrictMode" : "Mode";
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
  function Y(e) {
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
  function le(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function $e(e) {
    var t = le(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
    if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
      var l = n.get, u = n.set;
      return Object.defineProperty(e, t, { configurable: !0, get: function() {
        return l.call(this);
      }, set: function(o) {
        r = "" + o, u.call(this, o);
      } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
        return r;
      }, setValue: function(o) {
        r = "" + o;
      }, stopTracking: function() {
        e._valueTracker = null, delete e[t];
      } };
    }
  }
  function wr(e) {
    e._valueTracker || (e._valueTracker = $e(e));
  }
  function Ro(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), r = "";
    return e && (r = le(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
  }
  function kr(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Tl(e, t) {
    var n = t.checked;
    return _({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
  }
  function Io(e, t) {
    var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
    n = Y(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
  }
  function jo(e, t) {
    t = t.checked, t != null && qe(e, "checked", t, !1);
  }
  function Rl(e, t) {
    jo(e, t);
    var n = Y(t.value), r = t.type;
    if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
    else if (r === "submit" || r === "reset") {
      e.removeAttribute("value");
      return;
    }
    t.hasOwnProperty("value") ? Il(e, t.type, n) : t.hasOwnProperty("defaultValue") && Il(e, t.type, Y(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
  }
  function Oo(e, t, n) {
    if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
      var r = t.type;
      if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
      t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
    }
    n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
  }
  function Il(e, t, n) {
    (t !== "number" || kr(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
  }
  var jn = Array.isArray;
  function on(e, t, n, r) {
    if (e = e.options, t) {
      t = {};
      for (var l = 0; l < n.length; l++) t["$" + n[l]] = !0;
      for (n = 0; n < e.length; n++) l = t.hasOwnProperty("$" + e[n].value), e[n].selected !== l && (e[n].selected = l), l && r && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + Y(n), t = null, l = 0; l < e.length; l++) {
        if (e[l].value === n) {
          e[l].selected = !0, r && (e[l].defaultSelected = !0);
          return;
        }
        t !== null || e[l].disabled || (t = e[l]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function jl(e, t) {
    if (t.dangerouslySetInnerHTML != null) throw Error(m(91));
    return _({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
  }
  function Do(e, t) {
    var n = t.value;
    if (n == null) {
      if (n = t.children, t = t.defaultValue, n != null) {
        if (t != null) throw Error(m(92));
        if (jn(n)) {
          if (1 < n.length) throw Error(m(93));
          n = n[0];
        }
        t = n;
      }
      t == null && (t = ""), n = t;
    }
    e._wrapperState = { initialValue: Y(n) };
  }
  function Mo(e, t) {
    var n = Y(t.value), r = Y(t.defaultValue);
    n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
  }
  function Fo(e) {
    var t = e.textContent;
    t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
  }
  function Ao(e) {
    switch (e) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function Ol(e, t) {
    return e == null || e === "http://www.w3.org/1999/xhtml" ? Ao(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
  }
  var Sr, Uo = (function(e) {
    return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, l) {
      MSApp.execUnsafeLocalFunction(function() {
        return e(t, n, r, l);
      });
    } : e;
  })(function(e, t) {
    if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
    else {
      for (Sr = Sr || document.createElement("div"), Sr.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = Sr.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
      for (; t.firstChild; ) e.appendChild(t.firstChild);
    }
  });
  function On(e, t) {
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
  }, Ha = ["Webkit", "ms", "Moz", "O"];
  Object.keys(Dn).forEach(function(e) {
    Ha.forEach(function(t) {
      t = t + e.charAt(0).toUpperCase() + e.substring(1), Dn[t] = Dn[e];
    });
  });
  function $o(e, t, n) {
    return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || Dn.hasOwnProperty(e) && Dn[e] ? ("" + t).trim() : t + "px";
  }
  function Vo(e, t) {
    e = e.style;
    for (var n in t) if (t.hasOwnProperty(n)) {
      var r = n.indexOf("--") === 0, l = $o(n, t[n], r);
      n === "float" && (n = "cssFloat"), r ? e.setProperty(n, l) : e[n] = l;
    }
  }
  var Ba = _({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
  function Dl(e, t) {
    if (t) {
      if (Ba[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(m(137, e));
      if (t.dangerouslySetInnerHTML != null) {
        if (t.children != null) throw Error(m(60));
        if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(m(61));
      }
      if (t.style != null && typeof t.style != "object") throw Error(m(62));
    }
  }
  function Ml(e, t) {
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
  var Fl = null;
  function Al(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var Ul = null, sn = null, an = null;
  function Ho(e) {
    if (e = rr(e)) {
      if (typeof Ul != "function") throw Error(m(280));
      var t = e.stateNode;
      t && (t = Wr(t), Ul(e.stateNode, e.type, t));
    }
  }
  function Bo(e) {
    sn ? an ? an.push(e) : an = [e] : sn = e;
  }
  function Wo() {
    if (sn) {
      var e = sn, t = an;
      if (an = sn = null, Ho(e), t) for (e = 0; e < t.length; e++) Ho(t[e]);
    }
  }
  function Qo(e, t) {
    return e(t);
  }
  function Ko() {
  }
  var $l = !1;
  function Yo(e, t, n) {
    if ($l) return e(t, n);
    $l = !0;
    try {
      return Qo(e, t, n);
    } finally {
      $l = !1, (sn !== null || an !== null) && (Ko(), Wo());
    }
  }
  function Mn(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var r = Wr(n);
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
    if (n && typeof n != "function") throw Error(m(231, t, typeof n));
    return n;
  }
  var Vl = !1;
  if (ee) try {
    var Fn = {};
    Object.defineProperty(Fn, "passive", { get: function() {
      Vl = !0;
    } }), window.addEventListener("test", Fn, Fn), window.removeEventListener("test", Fn, Fn);
  } catch {
    Vl = !1;
  }
  function Wa(e, t, n, r, l, u, o, i, s) {
    var p = Array.prototype.slice.call(arguments, 3);
    try {
      t.apply(n, p);
    } catch (g) {
      this.onError(g);
    }
  }
  var An = !1, Er = null, xr = !1, Hl = null, Qa = { onError: function(e) {
    An = !0, Er = e;
  } };
  function Ka(e, t, n, r, l, u, o, i, s) {
    An = !1, Er = null, Wa.apply(Qa, arguments);
  }
  function Ya(e, t, n, r, l, u, o, i, s) {
    if (Ka.apply(this, arguments), An) {
      if (An) {
        var p = Er;
        An = !1, Er = null;
      } else throw Error(m(198));
      xr || (xr = !0, Hl = p);
    }
  }
  function Yt(e) {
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
  function Go(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function Xo(e) {
    if (Yt(e) !== e) throw Error(m(188));
  }
  function Ga(e) {
    var t = e.alternate;
    if (!t) {
      if (t = Yt(e), t === null) throw Error(m(188));
      return t !== e ? null : e;
    }
    for (var n = e, r = t; ; ) {
      var l = n.return;
      if (l === null) break;
      var u = l.alternate;
      if (u === null) {
        if (r = l.return, r !== null) {
          n = r;
          continue;
        }
        break;
      }
      if (l.child === u.child) {
        for (u = l.child; u; ) {
          if (u === n) return Xo(l), e;
          if (u === r) return Xo(l), t;
          u = u.sibling;
        }
        throw Error(m(188));
      }
      if (n.return !== r.return) n = l, r = u;
      else {
        for (var o = !1, i = l.child; i; ) {
          if (i === n) {
            o = !0, n = l, r = u;
            break;
          }
          if (i === r) {
            o = !0, r = l, n = u;
            break;
          }
          i = i.sibling;
        }
        if (!o) {
          for (i = u.child; i; ) {
            if (i === n) {
              o = !0, n = u, r = l;
              break;
            }
            if (i === r) {
              o = !0, r = u, n = l;
              break;
            }
            i = i.sibling;
          }
          if (!o) throw Error(m(189));
        }
      }
      if (n.alternate !== r) throw Error(m(190));
    }
    if (n.tag !== 3) throw Error(m(188));
    return n.stateNode.current === n ? e : t;
  }
  function Zo(e) {
    return e = Ga(e), e !== null ? Jo(e) : null;
  }
  function Jo(e) {
    if (e.tag === 5 || e.tag === 6) return e;
    for (e = e.child; e !== null; ) {
      var t = Jo(e);
      if (t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var qo = L.unstable_scheduleCallback, bo = L.unstable_cancelCallback, Xa = L.unstable_shouldYield, Za = L.unstable_requestPaint, pe = L.unstable_now, Ja = L.unstable_getCurrentPriorityLevel, Bl = L.unstable_ImmediatePriority, ei = L.unstable_UserBlockingPriority, _r = L.unstable_NormalPriority, qa = L.unstable_LowPriority, ti = L.unstable_IdlePriority, Cr = null, ft = null;
  function ba(e) {
    if (ft && typeof ft.onCommitFiberRoot == "function") try {
      ft.onCommitFiberRoot(Cr, e, void 0, (e.current.flags & 128) === 128);
    } catch {
    }
  }
  var tt = Math.clz32 ? Math.clz32 : nc, ec = Math.log, tc = Math.LN2;
  function nc(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (ec(e) / tc | 0) | 0;
  }
  var Pr = 64, Nr = 4194304;
  function Un(e) {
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
  function Lr(e, t) {
    var n = e.pendingLanes;
    if (n === 0) return 0;
    var r = 0, l = e.suspendedLanes, u = e.pingedLanes, o = n & 268435455;
    if (o !== 0) {
      var i = o & ~l;
      i !== 0 ? r = Un(i) : (u &= o, u !== 0 && (r = Un(u)));
    } else o = n & ~l, o !== 0 ? r = Un(o) : u !== 0 && (r = Un(u));
    if (r === 0) return 0;
    if (t !== 0 && t !== r && (t & l) === 0 && (l = r & -r, u = t & -t, l >= u || l === 16 && (u & 4194240) !== 0)) return t;
    if ((r & 4) !== 0 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - tt(t), l = 1 << n, r |= e[n], t &= ~l;
    return r;
  }
  function rc(e, t) {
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
  function lc(e, t) {
    for (var n = e.suspendedLanes, r = e.pingedLanes, l = e.expirationTimes, u = e.pendingLanes; 0 < u; ) {
      var o = 31 - tt(u), i = 1 << o, s = l[o];
      s === -1 ? ((i & n) === 0 || (i & r) !== 0) && (l[o] = rc(i, t)) : s <= t && (e.expiredLanes |= i), u &= ~i;
    }
  }
  function Wl(e) {
    return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
  }
  function ni() {
    var e = Pr;
    return Pr <<= 1, (Pr & 4194240) === 0 && (Pr = 64), e;
  }
  function Ql(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function $n(e, t, n) {
    e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - tt(t), e[t] = n;
  }
  function uc(e, t) {
    var n = e.pendingLanes & ~t;
    e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
    var r = e.eventTimes;
    for (e = e.expirationTimes; 0 < n; ) {
      var l = 31 - tt(n), u = 1 << l;
      t[l] = 0, r[l] = -1, e[l] = -1, n &= ~u;
    }
  }
  function Kl(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var r = 31 - tt(n), l = 1 << r;
      l & t | e[r] & t && (e[r] |= t), n &= ~l;
    }
  }
  var G = 0;
  function ri(e) {
    return e &= -e, 1 < e ? 4 < e ? (e & 268435455) !== 0 ? 16 : 536870912 : 4 : 1;
  }
  var li, Yl, ui, oi, ii, Gl = !1, zr = [], Nt = null, Lt = null, zt = null, Vn = /* @__PURE__ */ new Map(), Hn = /* @__PURE__ */ new Map(), Tt = [], oc = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
  function si(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Nt = null;
        break;
      case "dragenter":
      case "dragleave":
        Lt = null;
        break;
      case "mouseover":
      case "mouseout":
        zt = null;
        break;
      case "pointerover":
      case "pointerout":
        Vn.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Hn.delete(t.pointerId);
    }
  }
  function Bn(e, t, n, r, l, u) {
    return e === null || e.nativeEvent !== u ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: u, targetContainers: [l] }, t !== null && (t = rr(t), t !== null && Yl(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, l !== null && t.indexOf(l) === -1 && t.push(l), e);
  }
  function ic(e, t, n, r, l) {
    switch (t) {
      case "focusin":
        return Nt = Bn(Nt, e, t, n, r, l), !0;
      case "dragenter":
        return Lt = Bn(Lt, e, t, n, r, l), !0;
      case "mouseover":
        return zt = Bn(zt, e, t, n, r, l), !0;
      case "pointerover":
        var u = l.pointerId;
        return Vn.set(u, Bn(Vn.get(u) || null, e, t, n, r, l)), !0;
      case "gotpointercapture":
        return u = l.pointerId, Hn.set(u, Bn(Hn.get(u) || null, e, t, n, r, l)), !0;
    }
    return !1;
  }
  function ai(e) {
    var t = Gt(e.target);
    if (t !== null) {
      var n = Yt(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = Go(n), t !== null) {
            e.blockedOn = t, ii(e.priority, function() {
              ui(n);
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
  function Tr(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = Zl(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var r = new n.constructor(n.type, n);
        Fl = r, n.target.dispatchEvent(r), Fl = null;
      } else return t = rr(n), t !== null && Yl(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function ci(e, t, n) {
    Tr(e) && n.delete(t);
  }
  function sc() {
    Gl = !1, Nt !== null && Tr(Nt) && (Nt = null), Lt !== null && Tr(Lt) && (Lt = null), zt !== null && Tr(zt) && (zt = null), Vn.forEach(ci), Hn.forEach(ci);
  }
  function Wn(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Gl || (Gl = !0, L.unstable_scheduleCallback(L.unstable_NormalPriority, sc)));
  }
  function Qn(e) {
    function t(l) {
      return Wn(l, e);
    }
    if (0 < zr.length) {
      Wn(zr[0], e);
      for (var n = 1; n < zr.length; n++) {
        var r = zr[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
    }
    for (Nt !== null && Wn(Nt, e), Lt !== null && Wn(Lt, e), zt !== null && Wn(zt, e), Vn.forEach(t), Hn.forEach(t), n = 0; n < Tt.length; n++) r = Tt[n], r.blockedOn === e && (r.blockedOn = null);
    for (; 0 < Tt.length && (n = Tt[0], n.blockedOn === null); ) ai(n), n.blockedOn === null && Tt.shift();
  }
  var cn = xe.ReactCurrentBatchConfig, Rr = !0;
  function ac(e, t, n, r) {
    var l = G, u = cn.transition;
    cn.transition = null;
    try {
      G = 1, Xl(e, t, n, r);
    } finally {
      G = l, cn.transition = u;
    }
  }
  function cc(e, t, n, r) {
    var l = G, u = cn.transition;
    cn.transition = null;
    try {
      G = 4, Xl(e, t, n, r);
    } finally {
      G = l, cn.transition = u;
    }
  }
  function Xl(e, t, n, r) {
    if (Rr) {
      var l = Zl(e, t, n, r);
      if (l === null) pu(e, t, r, Ir, n), si(e, r);
      else if (ic(l, e, t, n, r)) r.stopPropagation();
      else if (si(e, r), t & 4 && -1 < oc.indexOf(e)) {
        for (; l !== null; ) {
          var u = rr(l);
          if (u !== null && li(u), u = Zl(e, t, n, r), u === null && pu(e, t, r, Ir, n), u === l) break;
          l = u;
        }
        l !== null && r.stopPropagation();
      } else pu(e, t, r, null, n);
    }
  }
  var Ir = null;
  function Zl(e, t, n, r) {
    if (Ir = null, e = Al(r), e = Gt(e), e !== null) if (t = Yt(e), t === null) e = null;
    else if (n = t.tag, n === 13) {
      if (e = Go(t), e !== null) return e;
      e = null;
    } else if (n === 3) {
      if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
      e = null;
    } else t !== e && (e = null);
    return Ir = e, null;
  }
  function fi(e) {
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
        switch (Ja()) {
          case Bl:
            return 1;
          case ei:
            return 4;
          case _r:
          case qa:
            return 16;
          case ti:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var Rt = null, Jl = null, jr = null;
  function di() {
    if (jr) return jr;
    var e, t = Jl, n = t.length, r, l = "value" in Rt ? Rt.value : Rt.textContent, u = l.length;
    for (e = 0; e < n && t[e] === l[e]; e++) ;
    var o = n - e;
    for (r = 1; r <= o && t[n - r] === l[u - r]; r++) ;
    return jr = l.slice(e, 1 < r ? 1 - r : void 0);
  }
  function Or(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Dr() {
    return !0;
  }
  function pi() {
    return !1;
  }
  function Ve(e) {
    function t(n, r, l, u, o) {
      this._reactName = n, this._targetInst = l, this.type = r, this.nativeEvent = u, this.target = o, this.currentTarget = null;
      for (var i in e) e.hasOwnProperty(i) && (n = e[i], this[i] = n ? n(u) : u[i]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? Dr : pi, this.isPropagationStopped = pi, this;
    }
    return _(t.prototype, { preventDefault: function() {
      this.defaultPrevented = !0;
      var n = this.nativeEvent;
      n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = Dr);
    }, stopPropagation: function() {
      var n = this.nativeEvent;
      n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = Dr);
    }, persist: function() {
    }, isPersistent: Dr }), t;
  }
  var fn = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
    return e.timeStamp || Date.now();
  }, defaultPrevented: 0, isTrusted: 0 }, ql = Ve(fn), Kn = _({}, fn, { view: 0, detail: 0 }), fc = Ve(Kn), bl, eu, Yn, Mr = _({}, Kn, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: nu, button: 0, buttons: 0, relatedTarget: function(e) {
    return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
  }, movementX: function(e) {
    return "movementX" in e ? e.movementX : (e !== Yn && (Yn && e.type === "mousemove" ? (bl = e.screenX - Yn.screenX, eu = e.screenY - Yn.screenY) : eu = bl = 0, Yn = e), bl);
  }, movementY: function(e) {
    return "movementY" in e ? e.movementY : eu;
  } }), mi = Ve(Mr), dc = _({}, Mr, { dataTransfer: 0 }), pc = Ve(dc), mc = _({}, Kn, { relatedTarget: 0 }), tu = Ve(mc), vc = _({}, fn, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), hc = Ve(vc), yc = _({}, fn, { clipboardData: function(e) {
    return "clipboardData" in e ? e.clipboardData : window.clipboardData;
  } }), gc = Ve(yc), wc = _({}, fn, { data: 0 }), vi = Ve(wc), kc = {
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
  }, Sc = {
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
  }, Ec = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
  function xc(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Ec[e]) ? !!t[e] : !1;
  }
  function nu() {
    return xc;
  }
  var _c = _({}, Kn, { key: function(e) {
    if (e.key) {
      var t = kc[e.key] || e.key;
      if (t !== "Unidentified") return t;
    }
    return e.type === "keypress" ? (e = Or(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Sc[e.keyCode] || "Unidentified" : "";
  }, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: nu, charCode: function(e) {
    return e.type === "keypress" ? Or(e) : 0;
  }, keyCode: function(e) {
    return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  }, which: function(e) {
    return e.type === "keypress" ? Or(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
  } }), Cc = Ve(_c), Pc = _({}, Mr, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), hi = Ve(Pc), Nc = _({}, Kn, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: nu }), Lc = Ve(Nc), zc = _({}, fn, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Tc = Ve(zc), Rc = _({}, Mr, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), Ic = Ve(Rc), jc = [9, 13, 27, 32], ru = ee && "CompositionEvent" in window, Gn = null;
  ee && "documentMode" in document && (Gn = document.documentMode);
  var Oc = ee && "TextEvent" in window && !Gn, yi = ee && (!ru || Gn && 8 < Gn && 11 >= Gn), gi = " ", wi = !1;
  function ki(e, t) {
    switch (e) {
      case "keyup":
        return jc.indexOf(t.keyCode) !== -1;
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
  function Si(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var dn = !1;
  function Dc(e, t) {
    switch (e) {
      case "compositionend":
        return Si(t);
      case "keypress":
        return t.which !== 32 ? null : (wi = !0, gi);
      case "textInput":
        return e = t.data, e === gi && wi ? null : e;
      default:
        return null;
    }
  }
  function Mc(e, t) {
    if (dn) return e === "compositionend" || !ru && ki(e, t) ? (e = di(), jr = Jl = Rt = null, dn = !1, e) : null;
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
        return yi && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Fc = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
  function Ei(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Fc[e.type] : t === "textarea";
  }
  function xi(e, t, n, r) {
    Bo(r), t = Vr(t, "onChange"), 0 < t.length && (n = new ql("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
  }
  var Xn = null, Zn = null;
  function Ac(e) {
    Vi(e, 0);
  }
  function Fr(e) {
    var t = yn(e);
    if (Ro(t)) return e;
  }
  function Uc(e, t) {
    if (e === "change") return t;
  }
  var _i = !1;
  if (ee) {
    var lu;
    if (ee) {
      var uu = "oninput" in document;
      if (!uu) {
        var Ci = document.createElement("div");
        Ci.setAttribute("oninput", "return;"), uu = typeof Ci.oninput == "function";
      }
      lu = uu;
    } else lu = !1;
    _i = lu && (!document.documentMode || 9 < document.documentMode);
  }
  function Pi() {
    Xn && (Xn.detachEvent("onpropertychange", Ni), Zn = Xn = null);
  }
  function Ni(e) {
    if (e.propertyName === "value" && Fr(Zn)) {
      var t = [];
      xi(t, Zn, e, Al(e)), Yo(Ac, t);
    }
  }
  function $c(e, t, n) {
    e === "focusin" ? (Pi(), Xn = t, Zn = n, Xn.attachEvent("onpropertychange", Ni)) : e === "focusout" && Pi();
  }
  function Vc(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown") return Fr(Zn);
  }
  function Hc(e, t) {
    if (e === "click") return Fr(t);
  }
  function Bc(e, t) {
    if (e === "input" || e === "change") return Fr(t);
  }
  function Wc(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var nt = typeof Object.is == "function" ? Object.is : Wc;
  function Jn(e, t) {
    if (nt(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
    var n = Object.keys(e), r = Object.keys(t);
    if (n.length !== r.length) return !1;
    for (r = 0; r < n.length; r++) {
      var l = n[r];
      if (!D.call(t, l) || !nt(e[l], t[l])) return !1;
    }
    return !0;
  }
  function Li(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function zi(e, t) {
    var n = Li(e);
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
      n = Li(n);
    }
  }
  function Ti(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Ti(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Ri() {
    for (var e = window, t = kr(); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = kr(e.document);
    }
    return t;
  }
  function ou(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  function Qc(e) {
    var t = Ri(), n = e.focusedElem, r = e.selectionRange;
    if (t !== n && n && n.ownerDocument && Ti(n.ownerDocument.documentElement, n)) {
      if (r !== null && ou(n)) {
        if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
        else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
          e = e.getSelection();
          var l = n.textContent.length, u = Math.min(r.start, l);
          r = r.end === void 0 ? u : Math.min(r.end, l), !e.extend && u > r && (l = r, r = u, u = l), l = zi(n, u);
          var o = zi(
            n,
            r
          );
          l && o && (e.rangeCount !== 1 || e.anchorNode !== l.node || e.anchorOffset !== l.offset || e.focusNode !== o.node || e.focusOffset !== o.offset) && (t = t.createRange(), t.setStart(l.node, l.offset), e.removeAllRanges(), u > r ? (e.addRange(t), e.extend(o.node, o.offset)) : (t.setEnd(o.node, o.offset), e.addRange(t)));
        }
      }
      for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
      for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
    }
  }
  var Kc = ee && "documentMode" in document && 11 >= document.documentMode, pn = null, iu = null, qn = null, su = !1;
  function Ii(e, t, n) {
    var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    su || pn == null || pn !== kr(r) || (r = pn, "selectionStart" in r && ou(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), qn && Jn(qn, r) || (qn = r, r = Vr(iu, "onSelect"), 0 < r.length && (t = new ql("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = pn)));
  }
  function Ar(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var mn = { animationend: Ar("Animation", "AnimationEnd"), animationiteration: Ar("Animation", "AnimationIteration"), animationstart: Ar("Animation", "AnimationStart"), transitionend: Ar("Transition", "TransitionEnd") }, au = {}, ji = {};
  ee && (ji = document.createElement("div").style, "AnimationEvent" in window || (delete mn.animationend.animation, delete mn.animationiteration.animation, delete mn.animationstart.animation), "TransitionEvent" in window || delete mn.transitionend.transition);
  function Ur(e) {
    if (au[e]) return au[e];
    if (!mn[e]) return e;
    var t = mn[e], n;
    for (n in t) if (t.hasOwnProperty(n) && n in ji) return au[e] = t[n];
    return e;
  }
  var Oi = Ur("animationend"), Di = Ur("animationiteration"), Mi = Ur("animationstart"), Fi = Ur("transitionend"), Ai = /* @__PURE__ */ new Map(), Ui = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
  function It(e, t) {
    Ai.set(e, t), de(t, [e]);
  }
  for (var cu = 0; cu < Ui.length; cu++) {
    var fu = Ui[cu], Yc = fu.toLowerCase(), Gc = fu[0].toUpperCase() + fu.slice(1);
    It(Yc, "on" + Gc);
  }
  It(Oi, "onAnimationEnd"), It(Di, "onAnimationIteration"), It(Mi, "onAnimationStart"), It("dblclick", "onDoubleClick"), It("focusin", "onFocus"), It("focusout", "onBlur"), It(Fi, "onTransitionEnd"), b("onMouseEnter", ["mouseout", "mouseover"]), b("onMouseLeave", ["mouseout", "mouseover"]), b("onPointerEnter", ["pointerout", "pointerover"]), b("onPointerLeave", ["pointerout", "pointerover"]), de("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), de("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), de("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]), de("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), de("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), de("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
  var bn = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Xc = new Set("cancel close invalid load scroll toggle".split(" ").concat(bn));
  function $i(e, t, n) {
    var r = e.type || "unknown-event";
    e.currentTarget = n, Ya(r, t, void 0, e), e.currentTarget = null;
  }
  function Vi(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var r = e[n], l = r.event;
      r = r.listeners;
      e: {
        var u = void 0;
        if (t) for (var o = r.length - 1; 0 <= o; o--) {
          var i = r[o], s = i.instance, p = i.currentTarget;
          if (i = i.listener, s !== u && l.isPropagationStopped()) break e;
          $i(l, i, p), u = s;
        }
        else for (o = 0; o < r.length; o++) {
          if (i = r[o], s = i.instance, p = i.currentTarget, i = i.listener, s !== u && l.isPropagationStopped()) break e;
          $i(l, i, p), u = s;
        }
      }
    }
    if (xr) throw e = Hl, xr = !1, Hl = null, e;
  }
  function ne(e, t) {
    var n = t[wu];
    n === void 0 && (n = t[wu] = /* @__PURE__ */ new Set());
    var r = e + "__bubble";
    n.has(r) || (Hi(t, e, 2, !1), n.add(r));
  }
  function du(e, t, n) {
    var r = 0;
    t && (r |= 4), Hi(n, e, r, t);
  }
  var $r = "_reactListening" + Math.random().toString(36).slice(2);
  function er(e) {
    if (!e[$r]) {
      e[$r] = !0, $.forEach(function(n) {
        n !== "selectionchange" && (Xc.has(n) || du(n, !1, e), du(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[$r] || (t[$r] = !0, du("selectionchange", !1, t));
    }
  }
  function Hi(e, t, n, r) {
    switch (fi(t)) {
      case 1:
        var l = ac;
        break;
      case 4:
        l = cc;
        break;
      default:
        l = Xl;
    }
    n = l.bind(null, t, n, e), l = void 0, !Vl || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (l = !0), r ? l !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: l }) : e.addEventListener(t, n, !0) : l !== void 0 ? e.addEventListener(t, n, { passive: l }) : e.addEventListener(t, n, !1);
  }
  function pu(e, t, n, r, l) {
    var u = r;
    if ((t & 1) === 0 && (t & 2) === 0 && r !== null) e: for (; ; ) {
      if (r === null) return;
      var o = r.tag;
      if (o === 3 || o === 4) {
        var i = r.stateNode.containerInfo;
        if (i === l || i.nodeType === 8 && i.parentNode === l) break;
        if (o === 4) for (o = r.return; o !== null; ) {
          var s = o.tag;
          if ((s === 3 || s === 4) && (s = o.stateNode.containerInfo, s === l || s.nodeType === 8 && s.parentNode === l)) return;
          o = o.return;
        }
        for (; i !== null; ) {
          if (o = Gt(i), o === null) return;
          if (s = o.tag, s === 5 || s === 6) {
            r = u = o;
            continue e;
          }
          i = i.parentNode;
        }
      }
      r = r.return;
    }
    Yo(function() {
      var p = u, g = Al(n), w = [];
      e: {
        var h = Ai.get(e);
        if (h !== void 0) {
          var E = ql, C = e;
          switch (e) {
            case "keypress":
              if (Or(n) === 0) break e;
            case "keydown":
            case "keyup":
              E = Cc;
              break;
            case "focusin":
              C = "focus", E = tu;
              break;
            case "focusout":
              C = "blur", E = tu;
              break;
            case "beforeblur":
            case "afterblur":
              E = tu;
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
              E = mi;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              E = pc;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              E = Lc;
              break;
            case Oi:
            case Di:
            case Mi:
              E = hc;
              break;
            case Fi:
              E = Tc;
              break;
            case "scroll":
              E = fc;
              break;
            case "wheel":
              E = Ic;
              break;
            case "copy":
            case "cut":
            case "paste":
              E = gc;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              E = hi;
          }
          var P = (t & 4) !== 0, me = !P && e === "scroll", f = P ? h !== null ? h + "Capture" : null : h;
          P = [];
          for (var a = p, d; a !== null; ) {
            d = a;
            var k = d.stateNode;
            if (d.tag === 5 && k !== null && (d = k, f !== null && (k = Mn(a, f), k != null && P.push(tr(a, k, d)))), me) break;
            a = a.return;
          }
          0 < P.length && (h = new E(h, C, null, n, g), w.push({ event: h, listeners: P }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (h = e === "mouseover" || e === "pointerover", E = e === "mouseout" || e === "pointerout", h && n !== Fl && (C = n.relatedTarget || n.fromElement) && (Gt(C) || C[gt])) break e;
          if ((E || h) && (h = g.window === g ? g : (h = g.ownerDocument) ? h.defaultView || h.parentWindow : window, E ? (C = n.relatedTarget || n.toElement, E = p, C = C ? Gt(C) : null, C !== null && (me = Yt(C), C !== me || C.tag !== 5 && C.tag !== 6) && (C = null)) : (E = null, C = p), E !== C)) {
            if (P = mi, k = "onMouseLeave", f = "onMouseEnter", a = "mouse", (e === "pointerout" || e === "pointerover") && (P = hi, k = "onPointerLeave", f = "onPointerEnter", a = "pointer"), me = E == null ? h : yn(E), d = C == null ? h : yn(C), h = new P(k, a + "leave", E, n, g), h.target = me, h.relatedTarget = d, k = null, Gt(g) === p && (P = new P(f, a + "enter", C, n, g), P.target = d, P.relatedTarget = me, k = P), me = k, E && C) t: {
              for (P = E, f = C, a = 0, d = P; d; d = vn(d)) a++;
              for (d = 0, k = f; k; k = vn(k)) d++;
              for (; 0 < a - d; ) P = vn(P), a--;
              for (; 0 < d - a; ) f = vn(f), d--;
              for (; a--; ) {
                if (P === f || f !== null && P === f.alternate) break t;
                P = vn(P), f = vn(f);
              }
              P = null;
            }
            else P = null;
            E !== null && Bi(w, h, E, P, !1), C !== null && me !== null && Bi(w, me, C, P, !0);
          }
        }
        e: {
          if (h = p ? yn(p) : window, E = h.nodeName && h.nodeName.toLowerCase(), E === "select" || E === "input" && h.type === "file") var N = Uc;
          else if (Ei(h)) if (_i) N = Bc;
          else {
            N = Vc;
            var z = $c;
          }
          else (E = h.nodeName) && E.toLowerCase() === "input" && (h.type === "checkbox" || h.type === "radio") && (N = Hc);
          if (N && (N = N(e, p))) {
            xi(w, N, n, g);
            break e;
          }
          z && z(e, h, p), e === "focusout" && (z = h._wrapperState) && z.controlled && h.type === "number" && Il(h, "number", h.value);
        }
        switch (z = p ? yn(p) : window, e) {
          case "focusin":
            (Ei(z) || z.contentEditable === "true") && (pn = z, iu = p, qn = null);
            break;
          case "focusout":
            qn = iu = pn = null;
            break;
          case "mousedown":
            su = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            su = !1, Ii(w, n, g);
            break;
          case "selectionchange":
            if (Kc) break;
          case "keydown":
          case "keyup":
            Ii(w, n, g);
        }
        var T;
        if (ru) e: {
          switch (e) {
            case "compositionstart":
              var j = "onCompositionStart";
              break e;
            case "compositionend":
              j = "onCompositionEnd";
              break e;
            case "compositionupdate":
              j = "onCompositionUpdate";
              break e;
          }
          j = void 0;
        }
        else dn ? ki(e, n) && (j = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (j = "onCompositionStart");
        j && (yi && n.locale !== "ko" && (dn || j !== "onCompositionStart" ? j === "onCompositionEnd" && dn && (T = di()) : (Rt = g, Jl = "value" in Rt ? Rt.value : Rt.textContent, dn = !0)), z = Vr(p, j), 0 < z.length && (j = new vi(j, e, null, n, g), w.push({ event: j, listeners: z }), T ? j.data = T : (T = Si(n), T !== null && (j.data = T)))), (T = Oc ? Dc(e, n) : Mc(e, n)) && (p = Vr(p, "onBeforeInput"), 0 < p.length && (g = new vi("onBeforeInput", "beforeinput", null, n, g), w.push({ event: g, listeners: p }), g.data = T));
      }
      Vi(w, t);
    });
  }
  function tr(e, t, n) {
    return { instance: e, listener: t, currentTarget: n };
  }
  function Vr(e, t) {
    for (var n = t + "Capture", r = []; e !== null; ) {
      var l = e, u = l.stateNode;
      l.tag === 5 && u !== null && (l = u, u = Mn(e, n), u != null && r.unshift(tr(e, u, l)), u = Mn(e, t), u != null && r.push(tr(e, u, l))), e = e.return;
    }
    return r;
  }
  function vn(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5);
    return e || null;
  }
  function Bi(e, t, n, r, l) {
    for (var u = t._reactName, o = []; n !== null && n !== r; ) {
      var i = n, s = i.alternate, p = i.stateNode;
      if (s !== null && s === r) break;
      i.tag === 5 && p !== null && (i = p, l ? (s = Mn(n, u), s != null && o.unshift(tr(n, s, i))) : l || (s = Mn(n, u), s != null && o.push(tr(n, s, i)))), n = n.return;
    }
    o.length !== 0 && e.push({ event: t, listeners: o });
  }
  var Zc = /\r\n?/g, Jc = /\u0000|\uFFFD/g;
  function Wi(e) {
    return (typeof e == "string" ? e : "" + e).replace(Zc, `
`).replace(Jc, "");
  }
  function Hr(e, t, n) {
    if (t = Wi(t), Wi(e) !== t && n) throw Error(m(425));
  }
  function Br() {
  }
  var mu = null, vu = null;
  function hu(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var yu = typeof setTimeout == "function" ? setTimeout : void 0, qc = typeof clearTimeout == "function" ? clearTimeout : void 0, Qi = typeof Promise == "function" ? Promise : void 0, bc = typeof queueMicrotask == "function" ? queueMicrotask : typeof Qi < "u" ? function(e) {
    return Qi.resolve(null).then(e).catch(ef);
  } : yu;
  function ef(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function gu(e, t) {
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
  function jt(e) {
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
  function Ki(e) {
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
  var hn = Math.random().toString(36).slice(2), dt = "__reactFiber$" + hn, nr = "__reactProps$" + hn, gt = "__reactContainer$" + hn, wu = "__reactEvents$" + hn, tf = "__reactListeners$" + hn, nf = "__reactHandles$" + hn;
  function Gt(e) {
    var t = e[dt];
    if (t) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[gt] || n[dt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = Ki(e); e !== null; ) {
          if (n = e[dt]) return n;
          e = Ki(e);
        }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function rr(e) {
    return e = e[dt] || e[gt], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
  }
  function yn(e) {
    if (e.tag === 5 || e.tag === 6) return e.stateNode;
    throw Error(m(33));
  }
  function Wr(e) {
    return e[nr] || null;
  }
  var ku = [], gn = -1;
  function Ot(e) {
    return { current: e };
  }
  function re(e) {
    0 > gn || (e.current = ku[gn], ku[gn] = null, gn--);
  }
  function q(e, t) {
    gn++, ku[gn] = e.current, e.current = t;
  }
  var Dt = {}, _e = Ot(Dt), je = Ot(!1), Xt = Dt;
  function wn(e, t) {
    var n = e.type.contextTypes;
    if (!n) return Dt;
    var r = e.stateNode;
    if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
    var l = {}, u;
    for (u in n) l[u] = t[u];
    return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = l), l;
  }
  function Oe(e) {
    return e = e.childContextTypes, e != null;
  }
  function Qr() {
    re(je), re(_e);
  }
  function Yi(e, t, n) {
    if (_e.current !== Dt) throw Error(m(168));
    q(_e, t), q(je, n);
  }
  function Gi(e, t, n) {
    var r = e.stateNode;
    if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
    r = r.getChildContext();
    for (var l in r) if (!(l in t)) throw Error(m(108, J(e) || "Unknown", l));
    return _({}, n, r);
  }
  function Kr(e) {
    return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || Dt, Xt = _e.current, q(_e, e), q(je, je.current), !0;
  }
  function Xi(e, t, n) {
    var r = e.stateNode;
    if (!r) throw Error(m(169));
    n ? (e = Gi(e, t, Xt), r.__reactInternalMemoizedMergedChildContext = e, re(je), re(_e), q(_e, e)) : re(je), q(je, n);
  }
  var wt = null, Yr = !1, Su = !1;
  function Zi(e) {
    wt === null ? wt = [e] : wt.push(e);
  }
  function rf(e) {
    Yr = !0, Zi(e);
  }
  function Mt() {
    if (!Su && wt !== null) {
      Su = !0;
      var e = 0, t = G;
      try {
        var n = wt;
        for (G = 1; e < n.length; e++) {
          var r = n[e];
          do
            r = r(!0);
          while (r !== null);
        }
        wt = null, Yr = !1;
      } catch (l) {
        throw wt !== null && (wt = wt.slice(e + 1)), qo(Bl, Mt), l;
      } finally {
        G = t, Su = !1;
      }
    }
    return null;
  }
  var kn = [], Sn = 0, Gr = null, Xr = 0, Ke = [], Ye = 0, Zt = null, kt = 1, St = "";
  function Jt(e, t) {
    kn[Sn++] = Xr, kn[Sn++] = Gr, Gr = e, Xr = t;
  }
  function Ji(e, t, n) {
    Ke[Ye++] = kt, Ke[Ye++] = St, Ke[Ye++] = Zt, Zt = e;
    var r = kt;
    e = St;
    var l = 32 - tt(r) - 1;
    r &= ~(1 << l), n += 1;
    var u = 32 - tt(t) + l;
    if (30 < u) {
      var o = l - l % 5;
      u = (r & (1 << o) - 1).toString(32), r >>= o, l -= o, kt = 1 << 32 - tt(t) + l | n << l | r, St = u + e;
    } else kt = 1 << u | n << l | r, St = e;
  }
  function Eu(e) {
    e.return !== null && (Jt(e, 1), Ji(e, 1, 0));
  }
  function xu(e) {
    for (; e === Gr; ) Gr = kn[--Sn], kn[Sn] = null, Xr = kn[--Sn], kn[Sn] = null;
    for (; e === Zt; ) Zt = Ke[--Ye], Ke[Ye] = null, St = Ke[--Ye], Ke[Ye] = null, kt = Ke[--Ye], Ke[Ye] = null;
  }
  var He = null, Be = null, ue = !1, rt = null;
  function qi(e, t) {
    var n = Je(5, null, null, 0);
    n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
  }
  function bi(e, t) {
    switch (e.tag) {
      case 5:
        var n = e.type;
        return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, He = e, Be = jt(t.firstChild), !0) : !1;
      case 6:
        return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, He = e, Be = null, !0) : !1;
      case 13:
        return t = t.nodeType !== 8 ? null : t, t !== null ? (n = Zt !== null ? { id: kt, overflow: St } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = Je(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, He = e, Be = null, !0) : !1;
      default:
        return !1;
    }
  }
  function _u(e) {
    return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
  }
  function Cu(e) {
    if (ue) {
      var t = Be;
      if (t) {
        var n = t;
        if (!bi(e, t)) {
          if (_u(e)) throw Error(m(418));
          t = jt(n.nextSibling);
          var r = He;
          t && bi(e, t) ? qi(r, n) : (e.flags = e.flags & -4097 | 2, ue = !1, He = e);
        }
      } else {
        if (_u(e)) throw Error(m(418));
        e.flags = e.flags & -4097 | 2, ue = !1, He = e;
      }
    }
  }
  function es(e) {
    for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
    He = e;
  }
  function Zr(e) {
    if (e !== He) return !1;
    if (!ue) return es(e), ue = !0, !1;
    var t;
    if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !hu(e.type, e.memoizedProps)), t && (t = Be)) {
      if (_u(e)) throw ts(), Error(m(418));
      for (; t; ) qi(e, t), t = jt(t.nextSibling);
    }
    if (es(e), e.tag === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(m(317));
      e: {
        for (e = e.nextSibling, t = 0; e; ) {
          if (e.nodeType === 8) {
            var n = e.data;
            if (n === "/$") {
              if (t === 0) {
                Be = jt(e.nextSibling);
                break e;
              }
              t--;
            } else n !== "$" && n !== "$!" && n !== "$?" || t++;
          }
          e = e.nextSibling;
        }
        Be = null;
      }
    } else Be = He ? jt(e.stateNode.nextSibling) : null;
    return !0;
  }
  function ts() {
    for (var e = Be; e; ) e = jt(e.nextSibling);
  }
  function En() {
    Be = He = null, ue = !1;
  }
  function Pu(e) {
    rt === null ? rt = [e] : rt.push(e);
  }
  var lf = xe.ReactCurrentBatchConfig;
  function lr(e, t, n) {
    if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
      if (n._owner) {
        if (n = n._owner, n) {
          if (n.tag !== 1) throw Error(m(309));
          var r = n.stateNode;
        }
        if (!r) throw Error(m(147, e));
        var l = r, u = "" + e;
        return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === u ? t.ref : (t = function(o) {
          var i = l.refs;
          o === null ? delete i[u] : i[u] = o;
        }, t._stringRef = u, t);
      }
      if (typeof e != "string") throw Error(m(284));
      if (!n._owner) throw Error(m(290, e));
    }
    return e;
  }
  function Jr(e, t) {
    throw e = Object.prototype.toString.call(t), Error(m(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
  }
  function ns(e) {
    var t = e._init;
    return t(e._payload);
  }
  function rs(e) {
    function t(f, a) {
      if (e) {
        var d = f.deletions;
        d === null ? (f.deletions = [a], f.flags |= 16) : d.push(a);
      }
    }
    function n(f, a) {
      if (!e) return null;
      for (; a !== null; ) t(f, a), a = a.sibling;
      return null;
    }
    function r(f, a) {
      for (f = /* @__PURE__ */ new Map(); a !== null; ) a.key !== null ? f.set(a.key, a) : f.set(a.index, a), a = a.sibling;
      return f;
    }
    function l(f, a) {
      return f = Wt(f, a), f.index = 0, f.sibling = null, f;
    }
    function u(f, a, d) {
      return f.index = d, e ? (d = f.alternate, d !== null ? (d = d.index, d < a ? (f.flags |= 2, a) : d) : (f.flags |= 2, a)) : (f.flags |= 1048576, a);
    }
    function o(f) {
      return e && f.alternate === null && (f.flags |= 2), f;
    }
    function i(f, a, d, k) {
      return a === null || a.tag !== 6 ? (a = go(d, f.mode, k), a.return = f, a) : (a = l(a, d), a.return = f, a);
    }
    function s(f, a, d, k) {
      var N = d.type;
      return N === Re ? g(f, a, d.props.children, k, d.key) : a !== null && (a.elementType === N || typeof N == "object" && N !== null && N.$$typeof === Ie && ns(N) === a.type) ? (k = l(a, d.props), k.ref = lr(f, a, d), k.return = f, k) : (k = Sl(d.type, d.key, d.props, null, f.mode, k), k.ref = lr(f, a, d), k.return = f, k);
    }
    function p(f, a, d, k) {
      return a === null || a.tag !== 4 || a.stateNode.containerInfo !== d.containerInfo || a.stateNode.implementation !== d.implementation ? (a = wo(d, f.mode, k), a.return = f, a) : (a = l(a, d.children || []), a.return = f, a);
    }
    function g(f, a, d, k, N) {
      return a === null || a.tag !== 7 ? (a = un(d, f.mode, k, N), a.return = f, a) : (a = l(a, d), a.return = f, a);
    }
    function w(f, a, d) {
      if (typeof a == "string" && a !== "" || typeof a == "number") return a = go("" + a, f.mode, d), a.return = f, a;
      if (typeof a == "object" && a !== null) {
        switch (a.$$typeof) {
          case be:
            return d = Sl(a.type, a.key, a.props, null, f.mode, d), d.ref = lr(f, null, a), d.return = f, d;
          case Le:
            return a = wo(a, f.mode, d), a.return = f, a;
          case Ie:
            var k = a._init;
            return w(f, k(a._payload), d);
        }
        if (jn(a) || R(a)) return a = un(a, f.mode, d, null), a.return = f, a;
        Jr(f, a);
      }
      return null;
    }
    function h(f, a, d, k) {
      var N = a !== null ? a.key : null;
      if (typeof d == "string" && d !== "" || typeof d == "number") return N !== null ? null : i(f, a, "" + d, k);
      if (typeof d == "object" && d !== null) {
        switch (d.$$typeof) {
          case be:
            return d.key === N ? s(f, a, d, k) : null;
          case Le:
            return d.key === N ? p(f, a, d, k) : null;
          case Ie:
            return N = d._init, h(
              f,
              a,
              N(d._payload),
              k
            );
        }
        if (jn(d) || R(d)) return N !== null ? null : g(f, a, d, k, null);
        Jr(f, d);
      }
      return null;
    }
    function E(f, a, d, k, N) {
      if (typeof k == "string" && k !== "" || typeof k == "number") return f = f.get(d) || null, i(a, f, "" + k, N);
      if (typeof k == "object" && k !== null) {
        switch (k.$$typeof) {
          case be:
            return f = f.get(k.key === null ? d : k.key) || null, s(a, f, k, N);
          case Le:
            return f = f.get(k.key === null ? d : k.key) || null, p(a, f, k, N);
          case Ie:
            var z = k._init;
            return E(f, a, d, z(k._payload), N);
        }
        if (jn(k) || R(k)) return f = f.get(d) || null, g(a, f, k, N, null);
        Jr(a, k);
      }
      return null;
    }
    function C(f, a, d, k) {
      for (var N = null, z = null, T = a, j = a = 0, ke = null; T !== null && j < d.length; j++) {
        T.index > j ? (ke = T, T = null) : ke = T.sibling;
        var Q = h(f, T, d[j], k);
        if (Q === null) {
          T === null && (T = ke);
          break;
        }
        e && T && Q.alternate === null && t(f, T), a = u(Q, a, j), z === null ? N = Q : z.sibling = Q, z = Q, T = ke;
      }
      if (j === d.length) return n(f, T), ue && Jt(f, j), N;
      if (T === null) {
        for (; j < d.length; j++) T = w(f, d[j], k), T !== null && (a = u(T, a, j), z === null ? N = T : z.sibling = T, z = T);
        return ue && Jt(f, j), N;
      }
      for (T = r(f, T); j < d.length; j++) ke = E(T, f, j, d[j], k), ke !== null && (e && ke.alternate !== null && T.delete(ke.key === null ? j : ke.key), a = u(ke, a, j), z === null ? N = ke : z.sibling = ke, z = ke);
      return e && T.forEach(function(Qt) {
        return t(f, Qt);
      }), ue && Jt(f, j), N;
    }
    function P(f, a, d, k) {
      var N = R(d);
      if (typeof N != "function") throw Error(m(150));
      if (d = N.call(d), d == null) throw Error(m(151));
      for (var z = N = null, T = a, j = a = 0, ke = null, Q = d.next(); T !== null && !Q.done; j++, Q = d.next()) {
        T.index > j ? (ke = T, T = null) : ke = T.sibling;
        var Qt = h(f, T, Q.value, k);
        if (Qt === null) {
          T === null && (T = ke);
          break;
        }
        e && T && Qt.alternate === null && t(f, T), a = u(Qt, a, j), z === null ? N = Qt : z.sibling = Qt, z = Qt, T = ke;
      }
      if (Q.done) return n(
        f,
        T
      ), ue && Jt(f, j), N;
      if (T === null) {
        for (; !Q.done; j++, Q = d.next()) Q = w(f, Q.value, k), Q !== null && (a = u(Q, a, j), z === null ? N = Q : z.sibling = Q, z = Q);
        return ue && Jt(f, j), N;
      }
      for (T = r(f, T); !Q.done; j++, Q = d.next()) Q = E(T, f, j, Q.value, k), Q !== null && (e && Q.alternate !== null && T.delete(Q.key === null ? j : Q.key), a = u(Q, a, j), z === null ? N = Q : z.sibling = Q, z = Q);
      return e && T.forEach(function(Af) {
        return t(f, Af);
      }), ue && Jt(f, j), N;
    }
    function me(f, a, d, k) {
      if (typeof d == "object" && d !== null && d.type === Re && d.key === null && (d = d.props.children), typeof d == "object" && d !== null) {
        switch (d.$$typeof) {
          case be:
            e: {
              for (var N = d.key, z = a; z !== null; ) {
                if (z.key === N) {
                  if (N = d.type, N === Re) {
                    if (z.tag === 7) {
                      n(f, z.sibling), a = l(z, d.props.children), a.return = f, f = a;
                      break e;
                    }
                  } else if (z.elementType === N || typeof N == "object" && N !== null && N.$$typeof === Ie && ns(N) === z.type) {
                    n(f, z.sibling), a = l(z, d.props), a.ref = lr(f, z, d), a.return = f, f = a;
                    break e;
                  }
                  n(f, z);
                  break;
                } else t(f, z);
                z = z.sibling;
              }
              d.type === Re ? (a = un(d.props.children, f.mode, k, d.key), a.return = f, f = a) : (k = Sl(d.type, d.key, d.props, null, f.mode, k), k.ref = lr(f, a, d), k.return = f, f = k);
            }
            return o(f);
          case Le:
            e: {
              for (z = d.key; a !== null; ) {
                if (a.key === z) if (a.tag === 4 && a.stateNode.containerInfo === d.containerInfo && a.stateNode.implementation === d.implementation) {
                  n(f, a.sibling), a = l(a, d.children || []), a.return = f, f = a;
                  break e;
                } else {
                  n(f, a);
                  break;
                }
                else t(f, a);
                a = a.sibling;
              }
              a = wo(d, f.mode, k), a.return = f, f = a;
            }
            return o(f);
          case Ie:
            return z = d._init, me(f, a, z(d._payload), k);
        }
        if (jn(d)) return C(f, a, d, k);
        if (R(d)) return P(f, a, d, k);
        Jr(f, d);
      }
      return typeof d == "string" && d !== "" || typeof d == "number" ? (d = "" + d, a !== null && a.tag === 6 ? (n(f, a.sibling), a = l(a, d), a.return = f, f = a) : (n(f, a), a = go(d, f.mode, k), a.return = f, f = a), o(f)) : n(f, a);
    }
    return me;
  }
  var xn = rs(!0), ls = rs(!1), qr = Ot(null), br = null, _n = null, Nu = null;
  function Lu() {
    Nu = _n = br = null;
  }
  function zu(e) {
    var t = qr.current;
    re(qr), e._currentValue = t;
  }
  function Tu(e, t, n) {
    for (; e !== null; ) {
      var r = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function Cn(e, t) {
    br = e, Nu = _n = null, e = e.dependencies, e !== null && e.firstContext !== null && ((e.lanes & t) !== 0 && (De = !0), e.firstContext = null);
  }
  function Ge(e) {
    var t = e._currentValue;
    if (Nu !== e) if (e = { context: e, memoizedValue: t, next: null }, _n === null) {
      if (br === null) throw Error(m(308));
      _n = e, br.dependencies = { lanes: 0, firstContext: e };
    } else _n = _n.next = e;
    return t;
  }
  var qt = null;
  function Ru(e) {
    qt === null ? qt = [e] : qt.push(e);
  }
  function us(e, t, n, r) {
    var l = t.interleaved;
    return l === null ? (n.next = n, Ru(t)) : (n.next = l.next, l.next = n), t.interleaved = n, Et(e, r);
  }
  function Et(e, t) {
    e.lanes |= t;
    var n = e.alternate;
    for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
    return n.tag === 3 ? n.stateNode : null;
  }
  var Ft = !1;
  function Iu(e) {
    e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
  }
  function os(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
  }
  function xt(e, t) {
    return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function At(e, t, n) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (r = r.shared, (V & 2) !== 0) {
      var l = r.pending;
      return l === null ? t.next = t : (t.next = l.next, l.next = t), r.pending = t, Et(e, n);
    }
    return l = r.interleaved, l === null ? (t.next = t, Ru(r)) : (t.next = l.next, l.next = t), r.interleaved = t, Et(e, n);
  }
  function el(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, Kl(e, n);
    }
  }
  function is(e, t) {
    var n = e.updateQueue, r = e.alternate;
    if (r !== null && (r = r.updateQueue, n === r)) {
      var l = null, u = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var o = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
          u === null ? l = u = o : u = u.next = o, n = n.next;
        } while (n !== null);
        u === null ? l = u = t : u = u.next = t;
      } else l = u = t;
      n = { baseState: r.baseState, firstBaseUpdate: l, lastBaseUpdate: u, shared: r.shared, effects: r.effects }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  function tl(e, t, n, r) {
    var l = e.updateQueue;
    Ft = !1;
    var u = l.firstBaseUpdate, o = l.lastBaseUpdate, i = l.shared.pending;
    if (i !== null) {
      l.shared.pending = null;
      var s = i, p = s.next;
      s.next = null, o === null ? u = p : o.next = p, o = s;
      var g = e.alternate;
      g !== null && (g = g.updateQueue, i = g.lastBaseUpdate, i !== o && (i === null ? g.firstBaseUpdate = p : i.next = p, g.lastBaseUpdate = s));
    }
    if (u !== null) {
      var w = l.baseState;
      o = 0, g = p = s = null, i = u;
      do {
        var h = i.lane, E = i.eventTime;
        if ((r & h) === h) {
          g !== null && (g = g.next = {
            eventTime: E,
            lane: 0,
            tag: i.tag,
            payload: i.payload,
            callback: i.callback,
            next: null
          });
          e: {
            var C = e, P = i;
            switch (h = t, E = n, P.tag) {
              case 1:
                if (C = P.payload, typeof C == "function") {
                  w = C.call(E, w, h);
                  break e;
                }
                w = C;
                break e;
              case 3:
                C.flags = C.flags & -65537 | 128;
              case 0:
                if (C = P.payload, h = typeof C == "function" ? C.call(E, w, h) : C, h == null) break e;
                w = _({}, w, h);
                break e;
              case 2:
                Ft = !0;
            }
          }
          i.callback !== null && i.lane !== 0 && (e.flags |= 64, h = l.effects, h === null ? l.effects = [i] : h.push(i));
        } else E = { eventTime: E, lane: h, tag: i.tag, payload: i.payload, callback: i.callback, next: null }, g === null ? (p = g = E, s = w) : g = g.next = E, o |= h;
        if (i = i.next, i === null) {
          if (i = l.shared.pending, i === null) break;
          h = i, i = h.next, h.next = null, l.lastBaseUpdate = h, l.shared.pending = null;
        }
      } while (!0);
      if (g === null && (s = w), l.baseState = s, l.firstBaseUpdate = p, l.lastBaseUpdate = g, t = l.shared.interleaved, t !== null) {
        l = t;
        do
          o |= l.lane, l = l.next;
        while (l !== t);
      } else u === null && (l.shared.lanes = 0);
      tn |= o, e.lanes = o, e.memoizedState = w;
    }
  }
  function ss(e, t, n) {
    if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
      var r = e[t], l = r.callback;
      if (l !== null) {
        if (r.callback = null, r = n, typeof l != "function") throw Error(m(191, l));
        l.call(r);
      }
    }
  }
  var ur = {}, pt = Ot(ur), or = Ot(ur), ir = Ot(ur);
  function bt(e) {
    if (e === ur) throw Error(m(174));
    return e;
  }
  function ju(e, t) {
    switch (q(ir, t), q(or, e), q(pt, ur), e = t.nodeType, e) {
      case 9:
      case 11:
        t = (t = t.documentElement) ? t.namespaceURI : Ol(null, "");
        break;
      default:
        e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = Ol(t, e);
    }
    re(pt), q(pt, t);
  }
  function Pn() {
    re(pt), re(or), re(ir);
  }
  function as(e) {
    bt(ir.current);
    var t = bt(pt.current), n = Ol(t, e.type);
    t !== n && (q(or, e), q(pt, n));
  }
  function Ou(e) {
    or.current === e && (re(pt), re(or));
  }
  var oe = Ot(0);
  function nl(e) {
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
  var Du = [];
  function Mu() {
    for (var e = 0; e < Du.length; e++) Du[e]._workInProgressVersionPrimary = null;
    Du.length = 0;
  }
  var rl = xe.ReactCurrentDispatcher, Fu = xe.ReactCurrentBatchConfig, en = 0, ie = null, he = null, ge = null, ll = !1, sr = !1, ar = 0, uf = 0;
  function Ce() {
    throw Error(m(321));
  }
  function Au(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++) if (!nt(e[n], t[n])) return !1;
    return !0;
  }
  function Uu(e, t, n, r, l, u) {
    if (en = u, ie = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, rl.current = e === null || e.memoizedState === null ? cf : ff, e = n(r, l), sr) {
      u = 0;
      do {
        if (sr = !1, ar = 0, 25 <= u) throw Error(m(301));
        u += 1, ge = he = null, t.updateQueue = null, rl.current = df, e = n(r, l);
      } while (sr);
    }
    if (rl.current = il, t = he !== null && he.next !== null, en = 0, ge = he = ie = null, ll = !1, t) throw Error(m(300));
    return e;
  }
  function $u() {
    var e = ar !== 0;
    return ar = 0, e;
  }
  function mt() {
    var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return ge === null ? ie.memoizedState = ge = e : ge = ge.next = e, ge;
  }
  function Xe() {
    if (he === null) {
      var e = ie.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = he.next;
    var t = ge === null ? ie.memoizedState : ge.next;
    if (t !== null) ge = t, he = e;
    else {
      if (e === null) throw Error(m(310));
      he = e, e = { memoizedState: he.memoizedState, baseState: he.baseState, baseQueue: he.baseQueue, queue: he.queue, next: null }, ge === null ? ie.memoizedState = ge = e : ge = ge.next = e;
    }
    return ge;
  }
  function cr(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Vu(e) {
    var t = Xe(), n = t.queue;
    if (n === null) throw Error(m(311));
    n.lastRenderedReducer = e;
    var r = he, l = r.baseQueue, u = n.pending;
    if (u !== null) {
      if (l !== null) {
        var o = l.next;
        l.next = u.next, u.next = o;
      }
      r.baseQueue = l = u, n.pending = null;
    }
    if (l !== null) {
      u = l.next, r = r.baseState;
      var i = o = null, s = null, p = u;
      do {
        var g = p.lane;
        if ((en & g) === g) s !== null && (s = s.next = { lane: 0, action: p.action, hasEagerState: p.hasEagerState, eagerState: p.eagerState, next: null }), r = p.hasEagerState ? p.eagerState : e(r, p.action);
        else {
          var w = {
            lane: g,
            action: p.action,
            hasEagerState: p.hasEagerState,
            eagerState: p.eagerState,
            next: null
          };
          s === null ? (i = s = w, o = r) : s = s.next = w, ie.lanes |= g, tn |= g;
        }
        p = p.next;
      } while (p !== null && p !== u);
      s === null ? o = r : s.next = i, nt(r, t.memoizedState) || (De = !0), t.memoizedState = r, t.baseState = o, t.baseQueue = s, n.lastRenderedState = r;
    }
    if (e = n.interleaved, e !== null) {
      l = e;
      do
        u = l.lane, ie.lanes |= u, tn |= u, l = l.next;
      while (l !== e);
    } else l === null && (n.lanes = 0);
    return [t.memoizedState, n.dispatch];
  }
  function Hu(e) {
    var t = Xe(), n = t.queue;
    if (n === null) throw Error(m(311));
    n.lastRenderedReducer = e;
    var r = n.dispatch, l = n.pending, u = t.memoizedState;
    if (l !== null) {
      n.pending = null;
      var o = l = l.next;
      do
        u = e(u, o.action), o = o.next;
      while (o !== l);
      nt(u, t.memoizedState) || (De = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), n.lastRenderedState = u;
    }
    return [u, r];
  }
  function cs() {
  }
  function fs(e, t) {
    var n = ie, r = Xe(), l = t(), u = !nt(r.memoizedState, l);
    if (u && (r.memoizedState = l, De = !0), r = r.queue, Bu(ms.bind(null, n, r, e), [e]), r.getSnapshot !== t || u || ge !== null && ge.memoizedState.tag & 1) {
      if (n.flags |= 2048, fr(9, ps.bind(null, n, r, l, t), void 0, null), we === null) throw Error(m(349));
      (en & 30) !== 0 || ds(n, t, l);
    }
    return l;
  }
  function ds(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = ie.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, ie.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function ps(e, t, n, r) {
    t.value = n, t.getSnapshot = r, vs(t) && hs(e);
  }
  function ms(e, t, n) {
    return n(function() {
      vs(t) && hs(e);
    });
  }
  function vs(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !nt(e, n);
    } catch {
      return !0;
    }
  }
  function hs(e) {
    var t = Et(e, 1);
    t !== null && it(t, e, 1, -1);
  }
  function ys(e) {
    var t = mt();
    return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: cr, lastRenderedState: e }, t.queue = e, e = e.dispatch = af.bind(null, ie, e), [t.memoizedState, e];
  }
  function fr(e, t, n, r) {
    return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = ie.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, ie.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
  }
  function gs() {
    return Xe().memoizedState;
  }
  function ul(e, t, n, r) {
    var l = mt();
    ie.flags |= e, l.memoizedState = fr(1 | t, n, void 0, r === void 0 ? null : r);
  }
  function ol(e, t, n, r) {
    var l = Xe();
    r = r === void 0 ? null : r;
    var u = void 0;
    if (he !== null) {
      var o = he.memoizedState;
      if (u = o.destroy, r !== null && Au(r, o.deps)) {
        l.memoizedState = fr(t, n, u, r);
        return;
      }
    }
    ie.flags |= e, l.memoizedState = fr(1 | t, n, u, r);
  }
  function ws(e, t) {
    return ul(8390656, 8, e, t);
  }
  function Bu(e, t) {
    return ol(2048, 8, e, t);
  }
  function ks(e, t) {
    return ol(4, 2, e, t);
  }
  function Ss(e, t) {
    return ol(4, 4, e, t);
  }
  function Es(e, t) {
    if (typeof t == "function") return e = e(), t(e), function() {
      t(null);
    };
    if (t != null) return e = e(), t.current = e, function() {
      t.current = null;
    };
  }
  function xs(e, t, n) {
    return n = n != null ? n.concat([e]) : null, ol(4, 4, Es.bind(null, t, e), n);
  }
  function Wu() {
  }
  function _s(e, t) {
    var n = Xe();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Au(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
  }
  function Cs(e, t) {
    var n = Xe();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return r !== null && t !== null && Au(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
  }
  function Ps(e, t, n) {
    return (en & 21) === 0 ? (e.baseState && (e.baseState = !1, De = !0), e.memoizedState = n) : (nt(n, t) || (n = ni(), ie.lanes |= n, tn |= n, e.baseState = !0), t);
  }
  function of(e, t) {
    var n = G;
    G = n !== 0 && 4 > n ? n : 4, e(!0);
    var r = Fu.transition;
    Fu.transition = {};
    try {
      e(!1), t();
    } finally {
      G = n, Fu.transition = r;
    }
  }
  function Ns() {
    return Xe().memoizedState;
  }
  function sf(e, t, n) {
    var r = Ht(e);
    if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, Ls(e)) zs(t, n);
    else if (n = us(e, t, n, r), n !== null) {
      var l = Te();
      it(n, e, r, l), Ts(n, t, r);
    }
  }
  function af(e, t, n) {
    var r = Ht(e), l = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
    if (Ls(e)) zs(t, l);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null)) try {
        var o = t.lastRenderedState, i = u(o, n);
        if (l.hasEagerState = !0, l.eagerState = i, nt(i, o)) {
          var s = t.interleaved;
          s === null ? (l.next = l, Ru(t)) : (l.next = s.next, s.next = l), t.interleaved = l;
          return;
        }
      } catch {
      } finally {
      }
      n = us(e, t, l, r), n !== null && (l = Te(), it(n, e, r, l), Ts(n, t, r));
    }
  }
  function Ls(e) {
    var t = e.alternate;
    return e === ie || t !== null && t === ie;
  }
  function zs(e, t) {
    sr = ll = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function Ts(e, t, n) {
    if ((n & 4194240) !== 0) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, Kl(e, n);
    }
  }
  var il = { readContext: Ge, useCallback: Ce, useContext: Ce, useEffect: Ce, useImperativeHandle: Ce, useInsertionEffect: Ce, useLayoutEffect: Ce, useMemo: Ce, useReducer: Ce, useRef: Ce, useState: Ce, useDebugValue: Ce, useDeferredValue: Ce, useTransition: Ce, useMutableSource: Ce, useSyncExternalStore: Ce, useId: Ce, unstable_isNewReconciler: !1 }, cf = { readContext: Ge, useCallback: function(e, t) {
    return mt().memoizedState = [e, t === void 0 ? null : t], e;
  }, useContext: Ge, useEffect: ws, useImperativeHandle: function(e, t, n) {
    return n = n != null ? n.concat([e]) : null, ul(
      4194308,
      4,
      Es.bind(null, t, e),
      n
    );
  }, useLayoutEffect: function(e, t) {
    return ul(4194308, 4, e, t);
  }, useInsertionEffect: function(e, t) {
    return ul(4, 2, e, t);
  }, useMemo: function(e, t) {
    var n = mt();
    return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
  }, useReducer: function(e, t, n) {
    var r = mt();
    return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = sf.bind(null, ie, e), [r.memoizedState, e];
  }, useRef: function(e) {
    var t = mt();
    return e = { current: e }, t.memoizedState = e;
  }, useState: ys, useDebugValue: Wu, useDeferredValue: function(e) {
    return mt().memoizedState = e;
  }, useTransition: function() {
    var e = ys(!1), t = e[0];
    return e = of.bind(null, e[1]), mt().memoizedState = e, [t, e];
  }, useMutableSource: function() {
  }, useSyncExternalStore: function(e, t, n) {
    var r = ie, l = mt();
    if (ue) {
      if (n === void 0) throw Error(m(407));
      n = n();
    } else {
      if (n = t(), we === null) throw Error(m(349));
      (en & 30) !== 0 || ds(r, t, n);
    }
    l.memoizedState = n;
    var u = { value: n, getSnapshot: t };
    return l.queue = u, ws(ms.bind(
      null,
      r,
      u,
      e
    ), [e]), r.flags |= 2048, fr(9, ps.bind(null, r, u, n, t), void 0, null), n;
  }, useId: function() {
    var e = mt(), t = we.identifierPrefix;
    if (ue) {
      var n = St, r = kt;
      n = (r & ~(1 << 32 - tt(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = ar++, 0 < n && (t += "H" + n.toString(32)), t += ":";
    } else n = uf++, t = ":" + t + "r" + n.toString(32) + ":";
    return e.memoizedState = t;
  }, unstable_isNewReconciler: !1 }, ff = {
    readContext: Ge,
    useCallback: _s,
    useContext: Ge,
    useEffect: Bu,
    useImperativeHandle: xs,
    useInsertionEffect: ks,
    useLayoutEffect: Ss,
    useMemo: Cs,
    useReducer: Vu,
    useRef: gs,
    useState: function() {
      return Vu(cr);
    },
    useDebugValue: Wu,
    useDeferredValue: function(e) {
      var t = Xe();
      return Ps(t, he.memoizedState, e);
    },
    useTransition: function() {
      var e = Vu(cr)[0], t = Xe().memoizedState;
      return [e, t];
    },
    useMutableSource: cs,
    useSyncExternalStore: fs,
    useId: Ns,
    unstable_isNewReconciler: !1
  }, df = { readContext: Ge, useCallback: _s, useContext: Ge, useEffect: Bu, useImperativeHandle: xs, useInsertionEffect: ks, useLayoutEffect: Ss, useMemo: Cs, useReducer: Hu, useRef: gs, useState: function() {
    return Hu(cr);
  }, useDebugValue: Wu, useDeferredValue: function(e) {
    var t = Xe();
    return he === null ? t.memoizedState = e : Ps(t, he.memoizedState, e);
  }, useTransition: function() {
    var e = Hu(cr)[0], t = Xe().memoizedState;
    return [e, t];
  }, useMutableSource: cs, useSyncExternalStore: fs, useId: Ns, unstable_isNewReconciler: !1 };
  function lt(e, t) {
    if (e && e.defaultProps) {
      t = _({}, t), e = e.defaultProps;
      for (var n in e) t[n] === void 0 && (t[n] = e[n]);
      return t;
    }
    return t;
  }
  function Qu(e, t, n, r) {
    t = e.memoizedState, n = n(r, t), n = n == null ? t : _({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var sl = { isMounted: function(e) {
    return (e = e._reactInternals) ? Yt(e) === e : !1;
  }, enqueueSetState: function(e, t, n) {
    e = e._reactInternals;
    var r = Te(), l = Ht(e), u = xt(r, l);
    u.payload = t, n != null && (u.callback = n), t = At(e, u, l), t !== null && (it(t, e, l, r), el(t, e, l));
  }, enqueueReplaceState: function(e, t, n) {
    e = e._reactInternals;
    var r = Te(), l = Ht(e), u = xt(r, l);
    u.tag = 1, u.payload = t, n != null && (u.callback = n), t = At(e, u, l), t !== null && (it(t, e, l, r), el(t, e, l));
  }, enqueueForceUpdate: function(e, t) {
    e = e._reactInternals;
    var n = Te(), r = Ht(e), l = xt(n, r);
    l.tag = 2, t != null && (l.callback = t), t = At(e, l, r), t !== null && (it(t, e, r, n), el(t, e, r));
  } };
  function Rs(e, t, n, r, l, u, o) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, u, o) : t.prototype && t.prototype.isPureReactComponent ? !Jn(n, r) || !Jn(l, u) : !0;
  }
  function Is(e, t, n) {
    var r = !1, l = Dt, u = t.contextType;
    return typeof u == "object" && u !== null ? u = Ge(u) : (l = Oe(t) ? Xt : _e.current, r = t.contextTypes, u = (r = r != null) ? wn(e, l) : Dt), t = new t(n, u), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = sl, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = l, e.__reactInternalMemoizedMaskedChildContext = u), t;
  }
  function js(e, t, n, r) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && sl.enqueueReplaceState(t, t.state, null);
  }
  function Ku(e, t, n, r) {
    var l = e.stateNode;
    l.props = n, l.state = e.memoizedState, l.refs = {}, Iu(e);
    var u = t.contextType;
    typeof u == "object" && u !== null ? l.context = Ge(u) : (u = Oe(t) ? Xt : _e.current, l.context = wn(e, u)), l.state = e.memoizedState, u = t.getDerivedStateFromProps, typeof u == "function" && (Qu(e, t, u, n), l.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof l.getSnapshotBeforeUpdate == "function" || typeof l.UNSAFE_componentWillMount != "function" && typeof l.componentWillMount != "function" || (t = l.state, typeof l.componentWillMount == "function" && l.componentWillMount(), typeof l.UNSAFE_componentWillMount == "function" && l.UNSAFE_componentWillMount(), t !== l.state && sl.enqueueReplaceState(l, l.state, null), tl(e, n, l, r), l.state = e.memoizedState), typeof l.componentDidMount == "function" && (e.flags |= 4194308);
  }
  function Nn(e, t) {
    try {
      var n = "", r = t;
      do
        n += B(r), r = r.return;
      while (r);
      var l = n;
    } catch (u) {
      l = `
Error generating stack: ` + u.message + `
` + u.stack;
    }
    return { value: e, source: t, stack: l, digest: null };
  }
  function Yu(e, t, n) {
    return { value: e, source: null, stack: n ?? null, digest: t ?? null };
  }
  function Gu(e, t) {
    try {
      console.error(t.value);
    } catch (n) {
      setTimeout(function() {
        throw n;
      });
    }
  }
  var pf = typeof WeakMap == "function" ? WeakMap : Map;
  function Os(e, t, n) {
    n = xt(-1, n), n.tag = 3, n.payload = { element: null };
    var r = t.value;
    return n.callback = function() {
      vl || (vl = !0, ao = r), Gu(e, t);
    }, n;
  }
  function Ds(e, t, n) {
    n = xt(-1, n), n.tag = 3;
    var r = e.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var l = t.value;
      n.payload = function() {
        return r(l);
      }, n.callback = function() {
        Gu(e, t);
      };
    }
    var u = e.stateNode;
    return u !== null && typeof u.componentDidCatch == "function" && (n.callback = function() {
      Gu(e, t), typeof r != "function" && ($t === null ? $t = /* @__PURE__ */ new Set([this]) : $t.add(this));
      var o = t.stack;
      this.componentDidCatch(t.value, { componentStack: o !== null ? o : "" });
    }), n;
  }
  function Ms(e, t, n) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new pf();
      var l = /* @__PURE__ */ new Set();
      r.set(t, l);
    } else l = r.get(t), l === void 0 && (l = /* @__PURE__ */ new Set(), r.set(t, l));
    l.has(n) || (l.add(n), e = Nf.bind(null, e, t, n), t.then(e, e));
  }
  function Fs(e) {
    do {
      var t;
      if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
      e = e.return;
    } while (e !== null);
    return null;
  }
  function As(e, t, n, r, l) {
    return (e.mode & 1) === 0 ? (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = xt(-1, 1), t.tag = 2, At(n, t, 1))), n.lanes |= 1), e) : (e.flags |= 65536, e.lanes = l, e);
  }
  var mf = xe.ReactCurrentOwner, De = !1;
  function ze(e, t, n, r) {
    t.child = e === null ? ls(t, null, n, r) : xn(t, e.child, n, r);
  }
  function Us(e, t, n, r, l) {
    n = n.render;
    var u = t.ref;
    return Cn(t, l), r = Uu(e, t, n, r, u, l), n = $u(), e !== null && !De ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, _t(e, t, l)) : (ue && n && Eu(t), t.flags |= 1, ze(e, t, r, l), t.child);
  }
  function $s(e, t, n, r, l) {
    if (e === null) {
      var u = n.type;
      return typeof u == "function" && !yo(u) && u.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = u, Vs(e, t, u, r, l)) : (e = Sl(n.type, null, r, t, t.mode, l), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, (e.lanes & l) === 0) {
      var o = u.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Jn, n(o, r) && e.ref === t.ref) return _t(e, t, l);
    }
    return t.flags |= 1, e = Wt(u, r), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Vs(e, t, n, r, l) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Jn(u, r) && e.ref === t.ref) if (De = !1, t.pendingProps = r = u, (e.lanes & l) !== 0) (e.flags & 131072) !== 0 && (De = !0);
      else return t.lanes = e.lanes, _t(e, t, l);
    }
    return Xu(e, t, n, r, l);
  }
  function Hs(e, t, n) {
    var r = t.pendingProps, l = r.children, u = e !== null ? e.memoizedState : null;
    if (r.mode === "hidden") if ((t.mode & 1) === 0) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, q(zn, We), We |= n;
    else {
      if ((n & 1073741824) === 0) return e = u !== null ? u.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, q(zn, We), We |= e, null;
      t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = u !== null ? u.baseLanes : n, q(zn, We), We |= r;
    }
    else u !== null ? (r = u.baseLanes | n, t.memoizedState = null) : r = n, q(zn, We), We |= r;
    return ze(e, t, l, n), t.child;
  }
  function Bs(e, t) {
    var n = t.ref;
    (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
  }
  function Xu(e, t, n, r, l) {
    var u = Oe(n) ? Xt : _e.current;
    return u = wn(t, u), Cn(t, l), n = Uu(e, t, n, r, u, l), r = $u(), e !== null && !De ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, _t(e, t, l)) : (ue && r && Eu(t), t.flags |= 1, ze(e, t, n, l), t.child);
  }
  function Ws(e, t, n, r, l) {
    if (Oe(n)) {
      var u = !0;
      Kr(t);
    } else u = !1;
    if (Cn(t, l), t.stateNode === null) cl(e, t), Is(t, n, r), Ku(t, n, r, l), r = !0;
    else if (e === null) {
      var o = t.stateNode, i = t.memoizedProps;
      o.props = i;
      var s = o.context, p = n.contextType;
      typeof p == "object" && p !== null ? p = Ge(p) : (p = Oe(n) ? Xt : _e.current, p = wn(t, p));
      var g = n.getDerivedStateFromProps, w = typeof g == "function" || typeof o.getSnapshotBeforeUpdate == "function";
      w || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (i !== r || s !== p) && js(t, o, r, p), Ft = !1;
      var h = t.memoizedState;
      o.state = h, tl(t, r, o, l), s = t.memoizedState, i !== r || h !== s || je.current || Ft ? (typeof g == "function" && (Qu(t, n, g, r), s = t.memoizedState), (i = Ft || Rs(t, n, i, r, h, s, p)) ? (w || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = s), o.props = r, o.state = s, o.context = p, r = i) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
    } else {
      o = t.stateNode, os(e, t), i = t.memoizedProps, p = t.type === t.elementType ? i : lt(t.type, i), o.props = p, w = t.pendingProps, h = o.context, s = n.contextType, typeof s == "object" && s !== null ? s = Ge(s) : (s = Oe(n) ? Xt : _e.current, s = wn(t, s));
      var E = n.getDerivedStateFromProps;
      (g = typeof E == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (i !== w || h !== s) && js(t, o, r, s), Ft = !1, h = t.memoizedState, o.state = h, tl(t, r, o, l);
      var C = t.memoizedState;
      i !== w || h !== C || je.current || Ft ? (typeof E == "function" && (Qu(t, n, E, r), C = t.memoizedState), (p = Ft || Rs(t, n, p, r, h, C, s) || !1) ? (g || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, C, s), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(r, C, s)), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || i === e.memoizedProps && h === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || i === e.memoizedProps && h === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = C), o.props = r, o.state = C, o.context = s, r = p) : (typeof o.componentDidUpdate != "function" || i === e.memoizedProps && h === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || i === e.memoizedProps && h === e.memoizedState || (t.flags |= 1024), r = !1);
    }
    return Zu(e, t, n, r, u, l);
  }
  function Zu(e, t, n, r, l, u) {
    Bs(e, t);
    var o = (t.flags & 128) !== 0;
    if (!r && !o) return l && Xi(t, n, !1), _t(e, t, u);
    r = t.stateNode, mf.current = t;
    var i = o && typeof n.getDerivedStateFromError != "function" ? null : r.render();
    return t.flags |= 1, e !== null && o ? (t.child = xn(t, e.child, null, u), t.child = xn(t, null, i, u)) : ze(e, t, i, u), t.memoizedState = r.state, l && Xi(t, n, !0), t.child;
  }
  function Qs(e) {
    var t = e.stateNode;
    t.pendingContext ? Yi(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Yi(e, t.context, !1), ju(e, t.containerInfo);
  }
  function Ks(e, t, n, r, l) {
    return En(), Pu(l), t.flags |= 256, ze(e, t, n, r), t.child;
  }
  var Ju = { dehydrated: null, treeContext: null, retryLane: 0 };
  function qu(e) {
    return { baseLanes: e, cachePool: null, transitions: null };
  }
  function Ys(e, t, n) {
    var r = t.pendingProps, l = oe.current, u = !1, o = (t.flags & 128) !== 0, i;
    if ((i = o) || (i = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0), i ? (u = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (l |= 1), q(oe, l & 1), e === null)
      return Cu(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? ((t.mode & 1) === 0 ? t.lanes = 1 : e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824, null) : (o = r.children, e = r.fallback, u ? (r = t.mode, u = t.child, o = { mode: "hidden", children: o }, (r & 1) === 0 && u !== null ? (u.childLanes = 0, u.pendingProps = o) : u = El(o, r, 0, null), e = un(e, r, n, null), u.return = t, e.return = t, u.sibling = e, t.child = u, t.child.memoizedState = qu(n), t.memoizedState = Ju, e) : bu(t, o));
    if (l = e.memoizedState, l !== null && (i = l.dehydrated, i !== null)) return vf(e, t, o, r, i, l, n);
    if (u) {
      u = r.fallback, o = t.mode, l = e.child, i = l.sibling;
      var s = { mode: "hidden", children: r.children };
      return (o & 1) === 0 && t.child !== l ? (r = t.child, r.childLanes = 0, r.pendingProps = s, t.deletions = null) : (r = Wt(l, s), r.subtreeFlags = l.subtreeFlags & 14680064), i !== null ? u = Wt(i, u) : (u = un(u, o, n, null), u.flags |= 2), u.return = t, r.return = t, r.sibling = u, t.child = r, r = u, u = t.child, o = e.child.memoizedState, o = o === null ? qu(n) : { baseLanes: o.baseLanes | n, cachePool: null, transitions: o.transitions }, u.memoizedState = o, u.childLanes = e.childLanes & ~n, t.memoizedState = Ju, r;
    }
    return u = e.child, e = u.sibling, r = Wt(u, { mode: "visible", children: r.children }), (t.mode & 1) === 0 && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
  }
  function bu(e, t) {
    return t = El({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
  }
  function al(e, t, n, r) {
    return r !== null && Pu(r), xn(t, e.child, null, n), e = bu(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
  }
  function vf(e, t, n, r, l, u, o) {
    if (n)
      return t.flags & 256 ? (t.flags &= -257, r = Yu(Error(m(422))), al(e, t, o, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (u = r.fallback, l = t.mode, r = El({ mode: "visible", children: r.children }, l, 0, null), u = un(u, l, o, null), u.flags |= 2, r.return = t, u.return = t, r.sibling = u, t.child = r, (t.mode & 1) !== 0 && xn(t, e.child, null, o), t.child.memoizedState = qu(o), t.memoizedState = Ju, u);
    if ((t.mode & 1) === 0) return al(e, t, o, null);
    if (l.data === "$!") {
      if (r = l.nextSibling && l.nextSibling.dataset, r) var i = r.dgst;
      return r = i, u = Error(m(419)), r = Yu(u, r, void 0), al(e, t, o, r);
    }
    if (i = (o & e.childLanes) !== 0, De || i) {
      if (r = we, r !== null) {
        switch (o & -o) {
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
        l = (l & (r.suspendedLanes | o)) !== 0 ? 0 : l, l !== 0 && l !== u.retryLane && (u.retryLane = l, Et(e, l), it(r, e, l, -1));
      }
      return ho(), r = Yu(Error(m(421))), al(e, t, o, r);
    }
    return l.data === "$?" ? (t.flags |= 128, t.child = e.child, t = Lf.bind(null, e), l._reactRetry = t, null) : (e = u.treeContext, Be = jt(l.nextSibling), He = t, ue = !0, rt = null, e !== null && (Ke[Ye++] = kt, Ke[Ye++] = St, Ke[Ye++] = Zt, kt = e.id, St = e.overflow, Zt = t), t = bu(t, r.children), t.flags |= 4096, t);
  }
  function Gs(e, t, n) {
    e.lanes |= t;
    var r = e.alternate;
    r !== null && (r.lanes |= t), Tu(e.return, t, n);
  }
  function eo(e, t, n, r, l) {
    var u = e.memoizedState;
    u === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: l } : (u.isBackwards = t, u.rendering = null, u.renderingStartTime = 0, u.last = r, u.tail = n, u.tailMode = l);
  }
  function Xs(e, t, n) {
    var r = t.pendingProps, l = r.revealOrder, u = r.tail;
    if (ze(e, t, r.children, n), r = oe.current, (r & 2) !== 0) r = r & 1 | 2, t.flags |= 128;
    else {
      if (e !== null && (e.flags & 128) !== 0) e: for (e = t.child; e !== null; ) {
        if (e.tag === 13) e.memoizedState !== null && Gs(e, n, t);
        else if (e.tag === 19) Gs(e, n, t);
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
    if (q(oe, r), (t.mode & 1) === 0) t.memoizedState = null;
    else switch (l) {
      case "forwards":
        for (n = t.child, l = null; n !== null; ) e = n.alternate, e !== null && nl(e) === null && (l = n), n = n.sibling;
        n = l, n === null ? (l = t.child, t.child = null) : (l = n.sibling, n.sibling = null), eo(t, !1, l, n, u);
        break;
      case "backwards":
        for (n = null, l = t.child, t.child = null; l !== null; ) {
          if (e = l.alternate, e !== null && nl(e) === null) {
            t.child = l;
            break;
          }
          e = l.sibling, l.sibling = n, n = l, l = e;
        }
        eo(t, !0, n, null, u);
        break;
      case "together":
        eo(t, !1, null, null, void 0);
        break;
      default:
        t.memoizedState = null;
    }
    return t.child;
  }
  function cl(e, t) {
    (t.mode & 1) === 0 && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
  }
  function _t(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), tn |= t.lanes, (n & t.childLanes) === 0) return null;
    if (e !== null && t.child !== e.child) throw Error(m(153));
    if (t.child !== null) {
      for (e = t.child, n = Wt(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = Wt(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function hf(e, t, n) {
    switch (t.tag) {
      case 3:
        Qs(t), En();
        break;
      case 5:
        as(t);
        break;
      case 1:
        Oe(t.type) && Kr(t);
        break;
      case 4:
        ju(t, t.stateNode.containerInfo);
        break;
      case 10:
        var r = t.type._context, l = t.memoizedProps.value;
        q(qr, r._currentValue), r._currentValue = l;
        break;
      case 13:
        if (r = t.memoizedState, r !== null)
          return r.dehydrated !== null ? (q(oe, oe.current & 1), t.flags |= 128, null) : (n & t.child.childLanes) !== 0 ? Ys(e, t, n) : (q(oe, oe.current & 1), e = _t(e, t, n), e !== null ? e.sibling : null);
        q(oe, oe.current & 1);
        break;
      case 19:
        if (r = (n & t.childLanes) !== 0, (e.flags & 128) !== 0) {
          if (r) return Xs(e, t, n);
          t.flags |= 128;
        }
        if (l = t.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), q(oe, oe.current), r) break;
        return null;
      case 22:
      case 23:
        return t.lanes = 0, Hs(e, t, n);
    }
    return _t(e, t, n);
  }
  var Zs, to, Js, qs;
  Zs = function(e, t) {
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
  }, to = function() {
  }, Js = function(e, t, n, r) {
    var l = e.memoizedProps;
    if (l !== r) {
      e = t.stateNode, bt(pt.current);
      var u = null;
      switch (n) {
        case "input":
          l = Tl(e, l), r = Tl(e, r), u = [];
          break;
        case "select":
          l = _({}, l, { value: void 0 }), r = _({}, r, { value: void 0 }), u = [];
          break;
        case "textarea":
          l = jl(e, l), r = jl(e, r), u = [];
          break;
        default:
          typeof l.onClick != "function" && typeof r.onClick == "function" && (e.onclick = Br);
      }
      Dl(n, r);
      var o;
      n = null;
      for (p in l) if (!r.hasOwnProperty(p) && l.hasOwnProperty(p) && l[p] != null) if (p === "style") {
        var i = l[p];
        for (o in i) i.hasOwnProperty(o) && (n || (n = {}), n[o] = "");
      } else p !== "dangerouslySetInnerHTML" && p !== "children" && p !== "suppressContentEditableWarning" && p !== "suppressHydrationWarning" && p !== "autoFocus" && (Z.hasOwnProperty(p) ? u || (u = []) : (u = u || []).push(p, null));
      for (p in r) {
        var s = r[p];
        if (i = l != null ? l[p] : void 0, r.hasOwnProperty(p) && s !== i && (s != null || i != null)) if (p === "style") if (i) {
          for (o in i) !i.hasOwnProperty(o) || s && s.hasOwnProperty(o) || (n || (n = {}), n[o] = "");
          for (o in s) s.hasOwnProperty(o) && i[o] !== s[o] && (n || (n = {}), n[o] = s[o]);
        } else n || (u || (u = []), u.push(
          p,
          n
        )), n = s;
        else p === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, i = i ? i.__html : void 0, s != null && i !== s && (u = u || []).push(p, s)) : p === "children" ? typeof s != "string" && typeof s != "number" || (u = u || []).push(p, "" + s) : p !== "suppressContentEditableWarning" && p !== "suppressHydrationWarning" && (Z.hasOwnProperty(p) ? (s != null && p === "onScroll" && ne("scroll", e), u || i === s || (u = [])) : (u = u || []).push(p, s));
      }
      n && (u = u || []).push("style", n);
      var p = u;
      (t.updateQueue = p) && (t.flags |= 4);
    }
  }, qs = function(e, t, n, r) {
    n !== r && (t.flags |= 4);
  };
  function dr(e, t) {
    if (!ue) switch (e.tailMode) {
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
  function Pe(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
    if (t) for (var l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags & 14680064, r |= l.flags & 14680064, l.return = e, l = l.sibling;
    else for (l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags, r |= l.flags, l.return = e, l = l.sibling;
    return e.subtreeFlags |= r, e.childLanes = n, t;
  }
  function yf(e, t, n) {
    var r = t.pendingProps;
    switch (xu(t), t.tag) {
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
        return Pe(t), null;
      case 1:
        return Oe(t.type) && Qr(), Pe(t), null;
      case 3:
        return r = t.stateNode, Pn(), re(je), re(_e), Mu(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (Zr(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, rt !== null && (po(rt), rt = null))), to(e, t), Pe(t), null;
      case 5:
        Ou(t);
        var l = bt(ir.current);
        if (n = t.type, e !== null && t.stateNode != null) Js(e, t, n, r, l), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
        else {
          if (!r) {
            if (t.stateNode === null) throw Error(m(166));
            return Pe(t), null;
          }
          if (e = bt(pt.current), Zr(t)) {
            r = t.stateNode, n = t.type;
            var u = t.memoizedProps;
            switch (r[dt] = t, r[nr] = u, e = (t.mode & 1) !== 0, n) {
              case "dialog":
                ne("cancel", r), ne("close", r);
                break;
              case "iframe":
              case "object":
              case "embed":
                ne("load", r);
                break;
              case "video":
              case "audio":
                for (l = 0; l < bn.length; l++) ne(bn[l], r);
                break;
              case "source":
                ne("error", r);
                break;
              case "img":
              case "image":
              case "link":
                ne(
                  "error",
                  r
                ), ne("load", r);
                break;
              case "details":
                ne("toggle", r);
                break;
              case "input":
                Io(r, u), ne("invalid", r);
                break;
              case "select":
                r._wrapperState = { wasMultiple: !!u.multiple }, ne("invalid", r);
                break;
              case "textarea":
                Do(r, u), ne("invalid", r);
            }
            Dl(n, u), l = null;
            for (var o in u) if (u.hasOwnProperty(o)) {
              var i = u[o];
              o === "children" ? typeof i == "string" ? r.textContent !== i && (u.suppressHydrationWarning !== !0 && Hr(r.textContent, i, e), l = ["children", i]) : typeof i == "number" && r.textContent !== "" + i && (u.suppressHydrationWarning !== !0 && Hr(
                r.textContent,
                i,
                e
              ), l = ["children", "" + i]) : Z.hasOwnProperty(o) && i != null && o === "onScroll" && ne("scroll", r);
            }
            switch (n) {
              case "input":
                wr(r), Oo(r, u, !0);
                break;
              case "textarea":
                wr(r), Fo(r);
                break;
              case "select":
              case "option":
                break;
              default:
                typeof u.onClick == "function" && (r.onclick = Br);
            }
            r = l, t.updateQueue = r, r !== null && (t.flags |= 4);
          } else {
            o = l.nodeType === 9 ? l : l.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = Ao(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = o.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = o.createElement(n, { is: r.is }) : (e = o.createElement(n), n === "select" && (o = e, r.multiple ? o.multiple = !0 : r.size && (o.size = r.size))) : e = o.createElementNS(e, n), e[dt] = t, e[nr] = r, Zs(e, t, !1, !1), t.stateNode = e;
            e: {
              switch (o = Ml(n, r), n) {
                case "dialog":
                  ne("cancel", e), ne("close", e), l = r;
                  break;
                case "iframe":
                case "object":
                case "embed":
                  ne("load", e), l = r;
                  break;
                case "video":
                case "audio":
                  for (l = 0; l < bn.length; l++) ne(bn[l], e);
                  l = r;
                  break;
                case "source":
                  ne("error", e), l = r;
                  break;
                case "img":
                case "image":
                case "link":
                  ne(
                    "error",
                    e
                  ), ne("load", e), l = r;
                  break;
                case "details":
                  ne("toggle", e), l = r;
                  break;
                case "input":
                  Io(e, r), l = Tl(e, r), ne("invalid", e);
                  break;
                case "option":
                  l = r;
                  break;
                case "select":
                  e._wrapperState = { wasMultiple: !!r.multiple }, l = _({}, r, { value: void 0 }), ne("invalid", e);
                  break;
                case "textarea":
                  Do(e, r), l = jl(e, r), ne("invalid", e);
                  break;
                default:
                  l = r;
              }
              Dl(n, l), i = l;
              for (u in i) if (i.hasOwnProperty(u)) {
                var s = i[u];
                u === "style" ? Vo(e, s) : u === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, s != null && Uo(e, s)) : u === "children" ? typeof s == "string" ? (n !== "textarea" || s !== "") && On(e, s) : typeof s == "number" && On(e, "" + s) : u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && u !== "autoFocus" && (Z.hasOwnProperty(u) ? s != null && u === "onScroll" && ne("scroll", e) : s != null && qe(e, u, s, o));
              }
              switch (n) {
                case "input":
                  wr(e), Oo(e, r, !1);
                  break;
                case "textarea":
                  wr(e), Fo(e);
                  break;
                case "option":
                  r.value != null && e.setAttribute("value", "" + Y(r.value));
                  break;
                case "select":
                  e.multiple = !!r.multiple, u = r.value, u != null ? on(e, !!r.multiple, u, !1) : r.defaultValue != null && on(
                    e,
                    !!r.multiple,
                    r.defaultValue,
                    !0
                  );
                  break;
                default:
                  typeof l.onClick == "function" && (e.onclick = Br);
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
        return Pe(t), null;
      case 6:
        if (e && t.stateNode != null) qs(e, t, e.memoizedProps, r);
        else {
          if (typeof r != "string" && t.stateNode === null) throw Error(m(166));
          if (n = bt(ir.current), bt(pt.current), Zr(t)) {
            if (r = t.stateNode, n = t.memoizedProps, r[dt] = t, (u = r.nodeValue !== n) && (e = He, e !== null)) switch (e.tag) {
              case 3:
                Hr(r.nodeValue, n, (e.mode & 1) !== 0);
                break;
              case 5:
                e.memoizedProps.suppressHydrationWarning !== !0 && Hr(r.nodeValue, n, (e.mode & 1) !== 0);
            }
            u && (t.flags |= 4);
          } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[dt] = t, t.stateNode = r;
        }
        return Pe(t), null;
      case 13:
        if (re(oe), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (ue && Be !== null && (t.mode & 1) !== 0 && (t.flags & 128) === 0) ts(), En(), t.flags |= 98560, u = !1;
          else if (u = Zr(t), r !== null && r.dehydrated !== null) {
            if (e === null) {
              if (!u) throw Error(m(318));
              if (u = t.memoizedState, u = u !== null ? u.dehydrated : null, !u) throw Error(m(317));
              u[dt] = t;
            } else En(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Pe(t), u = !1;
          } else rt !== null && (po(rt), rt = null), u = !0;
          if (!u) return t.flags & 65536 ? t : null;
        }
        return (t.flags & 128) !== 0 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, (t.mode & 1) !== 0 && (e === null || (oe.current & 1) !== 0 ? ye === 0 && (ye = 3) : ho())), t.updateQueue !== null && (t.flags |= 4), Pe(t), null);
      case 4:
        return Pn(), to(e, t), e === null && er(t.stateNode.containerInfo), Pe(t), null;
      case 10:
        return zu(t.type._context), Pe(t), null;
      case 17:
        return Oe(t.type) && Qr(), Pe(t), null;
      case 19:
        if (re(oe), u = t.memoizedState, u === null) return Pe(t), null;
        if (r = (t.flags & 128) !== 0, o = u.rendering, o === null) if (r) dr(u, !1);
        else {
          if (ye !== 0 || e !== null && (e.flags & 128) !== 0) for (e = t.child; e !== null; ) {
            if (o = nl(e), o !== null) {
              for (t.flags |= 128, dr(u, !1), r = o.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) u = n, e = r, u.flags &= 14680066, o = u.alternate, o === null ? (u.childLanes = 0, u.lanes = e, u.child = null, u.subtreeFlags = 0, u.memoizedProps = null, u.memoizedState = null, u.updateQueue = null, u.dependencies = null, u.stateNode = null) : (u.childLanes = o.childLanes, u.lanes = o.lanes, u.child = o.child, u.subtreeFlags = 0, u.deletions = null, u.memoizedProps = o.memoizedProps, u.memoizedState = o.memoizedState, u.updateQueue = o.updateQueue, u.type = o.type, e = o.dependencies, u.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
              return q(oe, oe.current & 1 | 2), t.child;
            }
            e = e.sibling;
          }
          u.tail !== null && pe() > Tn && (t.flags |= 128, r = !0, dr(u, !1), t.lanes = 4194304);
        }
        else {
          if (!r) if (e = nl(o), e !== null) {
            if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), dr(u, !0), u.tail === null && u.tailMode === "hidden" && !o.alternate && !ue) return Pe(t), null;
          } else 2 * pe() - u.renderingStartTime > Tn && n !== 1073741824 && (t.flags |= 128, r = !0, dr(u, !1), t.lanes = 4194304);
          u.isBackwards ? (o.sibling = t.child, t.child = o) : (n = u.last, n !== null ? n.sibling = o : t.child = o, u.last = o);
        }
        return u.tail !== null ? (t = u.tail, u.rendering = t, u.tail = t.sibling, u.renderingStartTime = pe(), t.sibling = null, n = oe.current, q(oe, r ? n & 1 | 2 : n & 1), t) : (Pe(t), null);
      case 22:
      case 23:
        return vo(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && (t.mode & 1) !== 0 ? (We & 1073741824) !== 0 && (Pe(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Pe(t), null;
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(m(156, t.tag));
  }
  function gf(e, t) {
    switch (xu(t), t.tag) {
      case 1:
        return Oe(t.type) && Qr(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Pn(), re(je), re(_e), Mu(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 5:
        return Ou(t), null;
      case 13:
        if (re(oe), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null) throw Error(m(340));
          En();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return re(oe), null;
      case 4:
        return Pn(), null;
      case 10:
        return zu(t.type._context), null;
      case 22:
      case 23:
        return vo(), null;
      case 24:
        return null;
      default:
        return null;
    }
  }
  var fl = !1, Ne = !1, wf = typeof WeakSet == "function" ? WeakSet : Set, x = null;
  function Ln(e, t) {
    var n = e.ref;
    if (n !== null) if (typeof n == "function") try {
      n(null);
    } catch (r) {
      fe(e, t, r);
    }
    else n.current = null;
  }
  function no(e, t, n) {
    try {
      n();
    } catch (r) {
      fe(e, t, r);
    }
  }
  var bs = !1;
  function kf(e, t) {
    if (mu = Rr, e = Ri(), ou(e)) {
      if ("selectionStart" in e) var n = { start: e.selectionStart, end: e.selectionEnd };
      else e: {
        n = (n = e.ownerDocument) && n.defaultView || window;
        var r = n.getSelection && n.getSelection();
        if (r && r.rangeCount !== 0) {
          n = r.anchorNode;
          var l = r.anchorOffset, u = r.focusNode;
          r = r.focusOffset;
          try {
            n.nodeType, u.nodeType;
          } catch {
            n = null;
            break e;
          }
          var o = 0, i = -1, s = -1, p = 0, g = 0, w = e, h = null;
          t: for (; ; ) {
            for (var E; w !== n || l !== 0 && w.nodeType !== 3 || (i = o + l), w !== u || r !== 0 && w.nodeType !== 3 || (s = o + r), w.nodeType === 3 && (o += w.nodeValue.length), (E = w.firstChild) !== null; )
              h = w, w = E;
            for (; ; ) {
              if (w === e) break t;
              if (h === n && ++p === l && (i = o), h === u && ++g === r && (s = o), (E = w.nextSibling) !== null) break;
              w = h, h = w.parentNode;
            }
            w = E;
          }
          n = i === -1 || s === -1 ? null : { start: i, end: s };
        } else n = null;
      }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (vu = { focusedElem: e, selectionRange: n }, Rr = !1, x = t; x !== null; ) if (t = x, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, x = e;
    else for (; x !== null; ) {
      t = x;
      try {
        var C = t.alternate;
        if ((t.flags & 1024) !== 0) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            break;
          case 1:
            if (C !== null) {
              var P = C.memoizedProps, me = C.memoizedState, f = t.stateNode, a = f.getSnapshotBeforeUpdate(t.elementType === t.type ? P : lt(t.type, P), me);
              f.__reactInternalSnapshotBeforeUpdate = a;
            }
            break;
          case 3:
            var d = t.stateNode.containerInfo;
            d.nodeType === 1 ? d.textContent = "" : d.nodeType === 9 && d.documentElement && d.removeChild(d.documentElement);
            break;
          case 5:
          case 6:
          case 4:
          case 17:
            break;
          default:
            throw Error(m(163));
        }
      } catch (k) {
        fe(t, t.return, k);
      }
      if (e = t.sibling, e !== null) {
        e.return = t.return, x = e;
        break;
      }
      x = t.return;
    }
    return C = bs, bs = !1, C;
  }
  function pr(e, t, n) {
    var r = t.updateQueue;
    if (r = r !== null ? r.lastEffect : null, r !== null) {
      var l = r = r.next;
      do {
        if ((l.tag & e) === e) {
          var u = l.destroy;
          l.destroy = void 0, u !== void 0 && no(t, n, u);
        }
        l = l.next;
      } while (l !== r);
    }
  }
  function dl(e, t) {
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
  function ro(e) {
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
  function ea(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, ea(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[dt], delete t[nr], delete t[wu], delete t[tf], delete t[nf])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  function ta(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 4;
  }
  function na(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || ta(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function lo(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Br));
    else if (r !== 4 && (e = e.child, e !== null)) for (lo(e, t, n), e = e.sibling; e !== null; ) lo(e, t, n), e = e.sibling;
  }
  function uo(e, t, n) {
    var r = e.tag;
    if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
    else if (r !== 4 && (e = e.child, e !== null)) for (uo(e, t, n), e = e.sibling; e !== null; ) uo(e, t, n), e = e.sibling;
  }
  var Se = null, ut = !1;
  function Ut(e, t, n) {
    for (n = n.child; n !== null; ) ra(e, t, n), n = n.sibling;
  }
  function ra(e, t, n) {
    if (ft && typeof ft.onCommitFiberUnmount == "function") try {
      ft.onCommitFiberUnmount(Cr, n);
    } catch {
    }
    switch (n.tag) {
      case 5:
        Ne || Ln(n, t);
      case 6:
        var r = Se, l = ut;
        Se = null, Ut(e, t, n), Se = r, ut = l, Se !== null && (ut ? (e = Se, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : Se.removeChild(n.stateNode));
        break;
      case 18:
        Se !== null && (ut ? (e = Se, n = n.stateNode, e.nodeType === 8 ? gu(e.parentNode, n) : e.nodeType === 1 && gu(e, n), Qn(e)) : gu(Se, n.stateNode));
        break;
      case 4:
        r = Se, l = ut, Se = n.stateNode.containerInfo, ut = !0, Ut(e, t, n), Se = r, ut = l;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (!Ne && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
          l = r = r.next;
          do {
            var u = l, o = u.destroy;
            u = u.tag, o !== void 0 && ((u & 2) !== 0 || (u & 4) !== 0) && no(n, t, o), l = l.next;
          } while (l !== r);
        }
        Ut(e, t, n);
        break;
      case 1:
        if (!Ne && (Ln(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
          r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
        } catch (i) {
          fe(n, t, i);
        }
        Ut(e, t, n);
        break;
      case 21:
        Ut(e, t, n);
        break;
      case 22:
        n.mode & 1 ? (Ne = (r = Ne) || n.memoizedState !== null, Ut(e, t, n), Ne = r) : Ut(e, t, n);
        break;
      default:
        Ut(e, t, n);
    }
  }
  function la(e) {
    var t = e.updateQueue;
    if (t !== null) {
      e.updateQueue = null;
      var n = e.stateNode;
      n === null && (n = e.stateNode = new wf()), t.forEach(function(r) {
        var l = zf.bind(null, e, r);
        n.has(r) || (n.add(r), r.then(l, l));
      });
    }
  }
  function ot(e, t) {
    var n = t.deletions;
    if (n !== null) for (var r = 0; r < n.length; r++) {
      var l = n[r];
      try {
        var u = e, o = t, i = o;
        e: for (; i !== null; ) {
          switch (i.tag) {
            case 5:
              Se = i.stateNode, ut = !1;
              break e;
            case 3:
              Se = i.stateNode.containerInfo, ut = !0;
              break e;
            case 4:
              Se = i.stateNode.containerInfo, ut = !0;
              break e;
          }
          i = i.return;
        }
        if (Se === null) throw Error(m(160));
        ra(u, o, l), Se = null, ut = !1;
        var s = l.alternate;
        s !== null && (s.return = null), l.return = null;
      } catch (p) {
        fe(l, t, p);
      }
    }
    if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) ua(t, e), t = t.sibling;
  }
  function ua(e, t) {
    var n = e.alternate, r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (ot(t, e), vt(e), r & 4) {
          try {
            pr(3, e, e.return), dl(3, e);
          } catch (P) {
            fe(e, e.return, P);
          }
          try {
            pr(5, e, e.return);
          } catch (P) {
            fe(e, e.return, P);
          }
        }
        break;
      case 1:
        ot(t, e), vt(e), r & 512 && n !== null && Ln(n, n.return);
        break;
      case 5:
        if (ot(t, e), vt(e), r & 512 && n !== null && Ln(n, n.return), e.flags & 32) {
          var l = e.stateNode;
          try {
            On(l, "");
          } catch (P) {
            fe(e, e.return, P);
          }
        }
        if (r & 4 && (l = e.stateNode, l != null)) {
          var u = e.memoizedProps, o = n !== null ? n.memoizedProps : u, i = e.type, s = e.updateQueue;
          if (e.updateQueue = null, s !== null) try {
            i === "input" && u.type === "radio" && u.name != null && jo(l, u), Ml(i, o);
            var p = Ml(i, u);
            for (o = 0; o < s.length; o += 2) {
              var g = s[o], w = s[o + 1];
              g === "style" ? Vo(l, w) : g === "dangerouslySetInnerHTML" ? Uo(l, w) : g === "children" ? On(l, w) : qe(l, g, w, p);
            }
            switch (i) {
              case "input":
                Rl(l, u);
                break;
              case "textarea":
                Mo(l, u);
                break;
              case "select":
                var h = l._wrapperState.wasMultiple;
                l._wrapperState.wasMultiple = !!u.multiple;
                var E = u.value;
                E != null ? on(l, !!u.multiple, E, !1) : h !== !!u.multiple && (u.defaultValue != null ? on(
                  l,
                  !!u.multiple,
                  u.defaultValue,
                  !0
                ) : on(l, !!u.multiple, u.multiple ? [] : "", !1));
            }
            l[nr] = u;
          } catch (P) {
            fe(e, e.return, P);
          }
        }
        break;
      case 6:
        if (ot(t, e), vt(e), r & 4) {
          if (e.stateNode === null) throw Error(m(162));
          l = e.stateNode, u = e.memoizedProps;
          try {
            l.nodeValue = u;
          } catch (P) {
            fe(e, e.return, P);
          }
        }
        break;
      case 3:
        if (ot(t, e), vt(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
          Qn(t.containerInfo);
        } catch (P) {
          fe(e, e.return, P);
        }
        break;
      case 4:
        ot(t, e), vt(e);
        break;
      case 13:
        ot(t, e), vt(e), l = e.child, l.flags & 8192 && (u = l.memoizedState !== null, l.stateNode.isHidden = u, !u || l.alternate !== null && l.alternate.memoizedState !== null || (so = pe())), r & 4 && la(e);
        break;
      case 22:
        if (g = n !== null && n.memoizedState !== null, e.mode & 1 ? (Ne = (p = Ne) || g, ot(t, e), Ne = p) : ot(t, e), vt(e), r & 8192) {
          if (p = e.memoizedState !== null, (e.stateNode.isHidden = p) && !g && (e.mode & 1) !== 0) for (x = e, g = e.child; g !== null; ) {
            for (w = x = g; x !== null; ) {
              switch (h = x, E = h.child, h.tag) {
                case 0:
                case 11:
                case 14:
                case 15:
                  pr(4, h, h.return);
                  break;
                case 1:
                  Ln(h, h.return);
                  var C = h.stateNode;
                  if (typeof C.componentWillUnmount == "function") {
                    r = h, n = h.return;
                    try {
                      t = r, C.props = t.memoizedProps, C.state = t.memoizedState, C.componentWillUnmount();
                    } catch (P) {
                      fe(r, n, P);
                    }
                  }
                  break;
                case 5:
                  Ln(h, h.return);
                  break;
                case 22:
                  if (h.memoizedState !== null) {
                    sa(w);
                    continue;
                  }
              }
              E !== null ? (E.return = h, x = E) : sa(w);
            }
            g = g.sibling;
          }
          e: for (g = null, w = e; ; ) {
            if (w.tag === 5) {
              if (g === null) {
                g = w;
                try {
                  l = w.stateNode, p ? (u = l.style, typeof u.setProperty == "function" ? u.setProperty("display", "none", "important") : u.display = "none") : (i = w.stateNode, s = w.memoizedProps.style, o = s != null && s.hasOwnProperty("display") ? s.display : null, i.style.display = $o("display", o));
                } catch (P) {
                  fe(e, e.return, P);
                }
              }
            } else if (w.tag === 6) {
              if (g === null) try {
                w.stateNode.nodeValue = p ? "" : w.memoizedProps;
              } catch (P) {
                fe(e, e.return, P);
              }
            } else if ((w.tag !== 22 && w.tag !== 23 || w.memoizedState === null || w === e) && w.child !== null) {
              w.child.return = w, w = w.child;
              continue;
            }
            if (w === e) break e;
            for (; w.sibling === null; ) {
              if (w.return === null || w.return === e) break e;
              g === w && (g = null), w = w.return;
            }
            g === w && (g = null), w.sibling.return = w.return, w = w.sibling;
          }
        }
        break;
      case 19:
        ot(t, e), vt(e), r & 4 && la(e);
        break;
      case 21:
        break;
      default:
        ot(
          t,
          e
        ), vt(e);
    }
  }
  function vt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        e: {
          for (var n = e.return; n !== null; ) {
            if (ta(n)) {
              var r = n;
              break e;
            }
            n = n.return;
          }
          throw Error(m(160));
        }
        switch (r.tag) {
          case 5:
            var l = r.stateNode;
            r.flags & 32 && (On(l, ""), r.flags &= -33);
            var u = na(e);
            uo(e, u, l);
            break;
          case 3:
          case 4:
            var o = r.stateNode.containerInfo, i = na(e);
            lo(e, i, o);
            break;
          default:
            throw Error(m(161));
        }
      } catch (s) {
        fe(e, e.return, s);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Sf(e, t, n) {
    x = e, oa(e);
  }
  function oa(e, t, n) {
    for (var r = (e.mode & 1) !== 0; x !== null; ) {
      var l = x, u = l.child;
      if (l.tag === 22 && r) {
        var o = l.memoizedState !== null || fl;
        if (!o) {
          var i = l.alternate, s = i !== null && i.memoizedState !== null || Ne;
          i = fl;
          var p = Ne;
          if (fl = o, (Ne = s) && !p) for (x = l; x !== null; ) o = x, s = o.child, o.tag === 22 && o.memoizedState !== null ? aa(l) : s !== null ? (s.return = o, x = s) : aa(l);
          for (; u !== null; ) x = u, oa(u), u = u.sibling;
          x = l, fl = i, Ne = p;
        }
        ia(e);
      } else (l.subtreeFlags & 8772) !== 0 && u !== null ? (u.return = l, x = u) : ia(e);
    }
  }
  function ia(e) {
    for (; x !== null; ) {
      var t = x;
      if ((t.flags & 8772) !== 0) {
        var n = t.alternate;
        try {
          if ((t.flags & 8772) !== 0) switch (t.tag) {
            case 0:
            case 11:
            case 15:
              Ne || dl(5, t);
              break;
            case 1:
              var r = t.stateNode;
              if (t.flags & 4 && !Ne) if (n === null) r.componentDidMount();
              else {
                var l = t.elementType === t.type ? n.memoizedProps : lt(t.type, n.memoizedProps);
                r.componentDidUpdate(l, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
              }
              var u = t.updateQueue;
              u !== null && ss(t, u, r);
              break;
            case 3:
              var o = t.updateQueue;
              if (o !== null) {
                if (n = null, t.child !== null) switch (t.child.tag) {
                  case 5:
                    n = t.child.stateNode;
                    break;
                  case 1:
                    n = t.child.stateNode;
                }
                ss(t, o, n);
              }
              break;
            case 5:
              var i = t.stateNode;
              if (n === null && t.flags & 4) {
                n = i;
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
                var p = t.alternate;
                if (p !== null) {
                  var g = p.memoizedState;
                  if (g !== null) {
                    var w = g.dehydrated;
                    w !== null && Qn(w);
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
              throw Error(m(163));
          }
          Ne || t.flags & 512 && ro(t);
        } catch (h) {
          fe(t, t.return, h);
        }
      }
      if (t === e) {
        x = null;
        break;
      }
      if (n = t.sibling, n !== null) {
        n.return = t.return, x = n;
        break;
      }
      x = t.return;
    }
  }
  function sa(e) {
    for (; x !== null; ) {
      var t = x;
      if (t === e) {
        x = null;
        break;
      }
      var n = t.sibling;
      if (n !== null) {
        n.return = t.return, x = n;
        break;
      }
      x = t.return;
    }
  }
  function aa(e) {
    for (; x !== null; ) {
      var t = x;
      try {
        switch (t.tag) {
          case 0:
          case 11:
          case 15:
            var n = t.return;
            try {
              dl(4, t);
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
            var u = t.return;
            try {
              ro(t);
            } catch (s) {
              fe(t, u, s);
            }
            break;
          case 5:
            var o = t.return;
            try {
              ro(t);
            } catch (s) {
              fe(t, o, s);
            }
        }
      } catch (s) {
        fe(t, t.return, s);
      }
      if (t === e) {
        x = null;
        break;
      }
      var i = t.sibling;
      if (i !== null) {
        i.return = t.return, x = i;
        break;
      }
      x = t.return;
    }
  }
  var Ef = Math.ceil, pl = xe.ReactCurrentDispatcher, oo = xe.ReactCurrentOwner, Ze = xe.ReactCurrentBatchConfig, V = 0, we = null, ve = null, Ee = 0, We = 0, zn = Ot(0), ye = 0, mr = null, tn = 0, ml = 0, io = 0, vr = null, Me = null, so = 0, Tn = 1 / 0, Ct = null, vl = !1, ao = null, $t = null, hl = !1, Vt = null, yl = 0, hr = 0, co = null, gl = -1, wl = 0;
  function Te() {
    return (V & 6) !== 0 ? pe() : gl !== -1 ? gl : gl = pe();
  }
  function Ht(e) {
    return (e.mode & 1) === 0 ? 1 : (V & 2) !== 0 && Ee !== 0 ? Ee & -Ee : lf.transition !== null ? (wl === 0 && (wl = ni()), wl) : (e = G, e !== 0 || (e = window.event, e = e === void 0 ? 16 : fi(e.type)), e);
  }
  function it(e, t, n, r) {
    if (50 < hr) throw hr = 0, co = null, Error(m(185));
    $n(e, n, r), ((V & 2) === 0 || e !== we) && (e === we && ((V & 2) === 0 && (ml |= n), ye === 4 && Bt(e, Ee)), Fe(e, r), n === 1 && V === 0 && (t.mode & 1) === 0 && (Tn = pe() + 500, Yr && Mt()));
  }
  function Fe(e, t) {
    var n = e.callbackNode;
    lc(e, t);
    var r = Lr(e, e === we ? Ee : 0);
    if (r === 0) n !== null && bo(n), e.callbackNode = null, e.callbackPriority = 0;
    else if (t = r & -r, e.callbackPriority !== t) {
      if (n != null && bo(n), t === 1) e.tag === 0 ? rf(fa.bind(null, e)) : Zi(fa.bind(null, e)), bc(function() {
        (V & 6) === 0 && Mt();
      }), n = null;
      else {
        switch (ri(r)) {
          case 1:
            n = Bl;
            break;
          case 4:
            n = ei;
            break;
          case 16:
            n = _r;
            break;
          case 536870912:
            n = ti;
            break;
          default:
            n = _r;
        }
        n = wa(n, ca.bind(null, e));
      }
      e.callbackPriority = t, e.callbackNode = n;
    }
  }
  function ca(e, t) {
    if (gl = -1, wl = 0, (V & 6) !== 0) throw Error(m(327));
    var n = e.callbackNode;
    if (Rn() && e.callbackNode !== n) return null;
    var r = Lr(e, e === we ? Ee : 0);
    if (r === 0) return null;
    if ((r & 30) !== 0 || (r & e.expiredLanes) !== 0 || t) t = kl(e, r);
    else {
      t = r;
      var l = V;
      V |= 2;
      var u = pa();
      (we !== e || Ee !== t) && (Ct = null, Tn = pe() + 500, rn(e, t));
      do
        try {
          Cf();
          break;
        } catch (i) {
          da(e, i);
        }
      while (!0);
      Lu(), pl.current = u, V = l, ve !== null ? t = 0 : (we = null, Ee = 0, t = ye);
    }
    if (t !== 0) {
      if (t === 2 && (l = Wl(e), l !== 0 && (r = l, t = fo(e, l))), t === 1) throw n = mr, rn(e, 0), Bt(e, r), Fe(e, pe()), n;
      if (t === 6) Bt(e, r);
      else {
        if (l = e.current.alternate, (r & 30) === 0 && !xf(l) && (t = kl(e, r), t === 2 && (u = Wl(e), u !== 0 && (r = u, t = fo(e, u))), t === 1)) throw n = mr, rn(e, 0), Bt(e, r), Fe(e, pe()), n;
        switch (e.finishedWork = l, e.finishedLanes = r, t) {
          case 0:
          case 1:
            throw Error(m(345));
          case 2:
            ln(e, Me, Ct);
            break;
          case 3:
            if (Bt(e, r), (r & 130023424) === r && (t = so + 500 - pe(), 10 < t)) {
              if (Lr(e, 0) !== 0) break;
              if (l = e.suspendedLanes, (l & r) !== r) {
                Te(), e.pingedLanes |= e.suspendedLanes & l;
                break;
              }
              e.timeoutHandle = yu(ln.bind(null, e, Me, Ct), t);
              break;
            }
            ln(e, Me, Ct);
            break;
          case 4:
            if (Bt(e, r), (r & 4194240) === r) break;
            for (t = e.eventTimes, l = -1; 0 < r; ) {
              var o = 31 - tt(r);
              u = 1 << o, o = t[o], o > l && (l = o), r &= ~u;
            }
            if (r = l, r = pe() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * Ef(r / 1960)) - r, 10 < r) {
              e.timeoutHandle = yu(ln.bind(null, e, Me, Ct), r);
              break;
            }
            ln(e, Me, Ct);
            break;
          case 5:
            ln(e, Me, Ct);
            break;
          default:
            throw Error(m(329));
        }
      }
    }
    return Fe(e, pe()), e.callbackNode === n ? ca.bind(null, e) : null;
  }
  function fo(e, t) {
    var n = vr;
    return e.current.memoizedState.isDehydrated && (rn(e, t).flags |= 256), e = kl(e, t), e !== 2 && (t = Me, Me = n, t !== null && po(t)), e;
  }
  function po(e) {
    Me === null ? Me = e : Me.push.apply(Me, e);
  }
  function xf(e) {
    for (var t = e; ; ) {
      if (t.flags & 16384) {
        var n = t.updateQueue;
        if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
          var l = n[r], u = l.getSnapshot;
          l = l.value;
          try {
            if (!nt(u(), l)) return !1;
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
  function Bt(e, t) {
    for (t &= ~io, t &= ~ml, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
      var n = 31 - tt(t), r = 1 << n;
      e[n] = -1, t &= ~r;
    }
  }
  function fa(e) {
    if ((V & 6) !== 0) throw Error(m(327));
    Rn();
    var t = Lr(e, 0);
    if ((t & 1) === 0) return Fe(e, pe()), null;
    var n = kl(e, t);
    if (e.tag !== 0 && n === 2) {
      var r = Wl(e);
      r !== 0 && (t = r, n = fo(e, r));
    }
    if (n === 1) throw n = mr, rn(e, 0), Bt(e, t), Fe(e, pe()), n;
    if (n === 6) throw Error(m(345));
    return e.finishedWork = e.current.alternate, e.finishedLanes = t, ln(e, Me, Ct), Fe(e, pe()), null;
  }
  function mo(e, t) {
    var n = V;
    V |= 1;
    try {
      return e(t);
    } finally {
      V = n, V === 0 && (Tn = pe() + 500, Yr && Mt());
    }
  }
  function nn(e) {
    Vt !== null && Vt.tag === 0 && (V & 6) === 0 && Rn();
    var t = V;
    V |= 1;
    var n = Ze.transition, r = G;
    try {
      if (Ze.transition = null, G = 1, e) return e();
    } finally {
      G = r, Ze.transition = n, V = t, (V & 6) === 0 && Mt();
    }
  }
  function vo() {
    We = zn.current, re(zn);
  }
  function rn(e, t) {
    e.finishedWork = null, e.finishedLanes = 0;
    var n = e.timeoutHandle;
    if (n !== -1 && (e.timeoutHandle = -1, qc(n)), ve !== null) for (n = ve.return; n !== null; ) {
      var r = n;
      switch (xu(r), r.tag) {
        case 1:
          r = r.type.childContextTypes, r != null && Qr();
          break;
        case 3:
          Pn(), re(je), re(_e), Mu();
          break;
        case 5:
          Ou(r);
          break;
        case 4:
          Pn();
          break;
        case 13:
          re(oe);
          break;
        case 19:
          re(oe);
          break;
        case 10:
          zu(r.type._context);
          break;
        case 22:
        case 23:
          vo();
      }
      n = n.return;
    }
    if (we = e, ve = e = Wt(e.current, null), Ee = We = t, ye = 0, mr = null, io = ml = tn = 0, Me = vr = null, qt !== null) {
      for (t = 0; t < qt.length; t++) if (n = qt[t], r = n.interleaved, r !== null) {
        n.interleaved = null;
        var l = r.next, u = n.pending;
        if (u !== null) {
          var o = u.next;
          u.next = l, r.next = o;
        }
        n.pending = r;
      }
      qt = null;
    }
    return e;
  }
  function da(e, t) {
    do {
      var n = ve;
      try {
        if (Lu(), rl.current = il, ll) {
          for (var r = ie.memoizedState; r !== null; ) {
            var l = r.queue;
            l !== null && (l.pending = null), r = r.next;
          }
          ll = !1;
        }
        if (en = 0, ge = he = ie = null, sr = !1, ar = 0, oo.current = null, n === null || n.return === null) {
          ye = 1, mr = t, ve = null;
          break;
        }
        e: {
          var u = e, o = n.return, i = n, s = t;
          if (t = Ee, i.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
            var p = s, g = i, w = g.tag;
            if ((g.mode & 1) === 0 && (w === 0 || w === 11 || w === 15)) {
              var h = g.alternate;
              h ? (g.updateQueue = h.updateQueue, g.memoizedState = h.memoizedState, g.lanes = h.lanes) : (g.updateQueue = null, g.memoizedState = null);
            }
            var E = Fs(o);
            if (E !== null) {
              E.flags &= -257, As(E, o, i, u, t), E.mode & 1 && Ms(u, p, t), t = E, s = p;
              var C = t.updateQueue;
              if (C === null) {
                var P = /* @__PURE__ */ new Set();
                P.add(s), t.updateQueue = P;
              } else C.add(s);
              break e;
            } else {
              if ((t & 1) === 0) {
                Ms(u, p, t), ho();
                break e;
              }
              s = Error(m(426));
            }
          } else if (ue && i.mode & 1) {
            var me = Fs(o);
            if (me !== null) {
              (me.flags & 65536) === 0 && (me.flags |= 256), As(me, o, i, u, t), Pu(Nn(s, i));
              break e;
            }
          }
          u = s = Nn(s, i), ye !== 4 && (ye = 2), vr === null ? vr = [u] : vr.push(u), u = o;
          do {
            switch (u.tag) {
              case 3:
                u.flags |= 65536, t &= -t, u.lanes |= t;
                var f = Os(u, s, t);
                is(u, f);
                break e;
              case 1:
                i = s;
                var a = u.type, d = u.stateNode;
                if ((u.flags & 128) === 0 && (typeof a.getDerivedStateFromError == "function" || d !== null && typeof d.componentDidCatch == "function" && ($t === null || !$t.has(d)))) {
                  u.flags |= 65536, t &= -t, u.lanes |= t;
                  var k = Ds(u, i, t);
                  is(u, k);
                  break e;
                }
            }
            u = u.return;
          } while (u !== null);
        }
        va(n);
      } catch (N) {
        t = N, ve === n && n !== null && (ve = n = n.return);
        continue;
      }
      break;
    } while (!0);
  }
  function pa() {
    var e = pl.current;
    return pl.current = il, e === null ? il : e;
  }
  function ho() {
    (ye === 0 || ye === 3 || ye === 2) && (ye = 4), we === null || (tn & 268435455) === 0 && (ml & 268435455) === 0 || Bt(we, Ee);
  }
  function kl(e, t) {
    var n = V;
    V |= 2;
    var r = pa();
    (we !== e || Ee !== t) && (Ct = null, rn(e, t));
    do
      try {
        _f();
        break;
      } catch (l) {
        da(e, l);
      }
    while (!0);
    if (Lu(), V = n, pl.current = r, ve !== null) throw Error(m(261));
    return we = null, Ee = 0, ye;
  }
  function _f() {
    for (; ve !== null; ) ma(ve);
  }
  function Cf() {
    for (; ve !== null && !Xa(); ) ma(ve);
  }
  function ma(e) {
    var t = ga(e.alternate, e, We);
    e.memoizedProps = e.pendingProps, t === null ? va(e) : ve = t, oo.current = null;
  }
  function va(e) {
    var t = e;
    do {
      var n = t.alternate;
      if (e = t.return, (t.flags & 32768) === 0) {
        if (n = yf(n, t, We), n !== null) {
          ve = n;
          return;
        }
      } else {
        if (n = gf(n, t), n !== null) {
          n.flags &= 32767, ve = n;
          return;
        }
        if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
        else {
          ye = 6, ve = null;
          return;
        }
      }
      if (t = t.sibling, t !== null) {
        ve = t;
        return;
      }
      ve = t = e;
    } while (t !== null);
    ye === 0 && (ye = 5);
  }
  function ln(e, t, n) {
    var r = G, l = Ze.transition;
    try {
      Ze.transition = null, G = 1, Pf(e, t, n, r);
    } finally {
      Ze.transition = l, G = r;
    }
    return null;
  }
  function Pf(e, t, n, r) {
    do
      Rn();
    while (Vt !== null);
    if ((V & 6) !== 0) throw Error(m(327));
    n = e.finishedWork;
    var l = e.finishedLanes;
    if (n === null) return null;
    if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(m(177));
    e.callbackNode = null, e.callbackPriority = 0;
    var u = n.lanes | n.childLanes;
    if (uc(e, u), e === we && (ve = we = null, Ee = 0), (n.subtreeFlags & 2064) === 0 && (n.flags & 2064) === 0 || hl || (hl = !0, wa(_r, function() {
      return Rn(), null;
    })), u = (n.flags & 15990) !== 0, (n.subtreeFlags & 15990) !== 0 || u) {
      u = Ze.transition, Ze.transition = null;
      var o = G;
      G = 1;
      var i = V;
      V |= 4, oo.current = null, kf(e, n), ua(n, e), Qc(vu), Rr = !!mu, vu = mu = null, e.current = n, Sf(n), Za(), V = i, G = o, Ze.transition = u;
    } else e.current = n;
    if (hl && (hl = !1, Vt = e, yl = l), u = e.pendingLanes, u === 0 && ($t = null), ba(n.stateNode), Fe(e, pe()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) l = t[n], r(l.value, { componentStack: l.stack, digest: l.digest });
    if (vl) throw vl = !1, e = ao, ao = null, e;
    return (yl & 1) !== 0 && e.tag !== 0 && Rn(), u = e.pendingLanes, (u & 1) !== 0 ? e === co ? hr++ : (hr = 0, co = e) : hr = 0, Mt(), null;
  }
  function Rn() {
    if (Vt !== null) {
      var e = ri(yl), t = Ze.transition, n = G;
      try {
        if (Ze.transition = null, G = 16 > e ? 16 : e, Vt === null) var r = !1;
        else {
          if (e = Vt, Vt = null, yl = 0, (V & 6) !== 0) throw Error(m(331));
          var l = V;
          for (V |= 4, x = e.current; x !== null; ) {
            var u = x, o = u.child;
            if ((x.flags & 16) !== 0) {
              var i = u.deletions;
              if (i !== null) {
                for (var s = 0; s < i.length; s++) {
                  var p = i[s];
                  for (x = p; x !== null; ) {
                    var g = x;
                    switch (g.tag) {
                      case 0:
                      case 11:
                      case 15:
                        pr(8, g, u);
                    }
                    var w = g.child;
                    if (w !== null) w.return = g, x = w;
                    else for (; x !== null; ) {
                      g = x;
                      var h = g.sibling, E = g.return;
                      if (ea(g), g === p) {
                        x = null;
                        break;
                      }
                      if (h !== null) {
                        h.return = E, x = h;
                        break;
                      }
                      x = E;
                    }
                  }
                }
                var C = u.alternate;
                if (C !== null) {
                  var P = C.child;
                  if (P !== null) {
                    C.child = null;
                    do {
                      var me = P.sibling;
                      P.sibling = null, P = me;
                    } while (P !== null);
                  }
                }
                x = u;
              }
            }
            if ((u.subtreeFlags & 2064) !== 0 && o !== null) o.return = u, x = o;
            else e: for (; x !== null; ) {
              if (u = x, (u.flags & 2048) !== 0) switch (u.tag) {
                case 0:
                case 11:
                case 15:
                  pr(9, u, u.return);
              }
              var f = u.sibling;
              if (f !== null) {
                f.return = u.return, x = f;
                break e;
              }
              x = u.return;
            }
          }
          var a = e.current;
          for (x = a; x !== null; ) {
            o = x;
            var d = o.child;
            if ((o.subtreeFlags & 2064) !== 0 && d !== null) d.return = o, x = d;
            else e: for (o = a; x !== null; ) {
              if (i = x, (i.flags & 2048) !== 0) try {
                switch (i.tag) {
                  case 0:
                  case 11:
                  case 15:
                    dl(9, i);
                }
              } catch (N) {
                fe(i, i.return, N);
              }
              if (i === o) {
                x = null;
                break e;
              }
              var k = i.sibling;
              if (k !== null) {
                k.return = i.return, x = k;
                break e;
              }
              x = i.return;
            }
          }
          if (V = l, Mt(), ft && typeof ft.onPostCommitFiberRoot == "function") try {
            ft.onPostCommitFiberRoot(Cr, e);
          } catch {
          }
          r = !0;
        }
        return r;
      } finally {
        G = n, Ze.transition = t;
      }
    }
    return !1;
  }
  function ha(e, t, n) {
    t = Nn(n, t), t = Os(e, t, 1), e = At(e, t, 1), t = Te(), e !== null && ($n(e, 1, t), Fe(e, t));
  }
  function fe(e, t, n) {
    if (e.tag === 3) ha(e, e, n);
    else for (; t !== null; ) {
      if (t.tag === 3) {
        ha(t, e, n);
        break;
      } else if (t.tag === 1) {
        var r = t.stateNode;
        if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && ($t === null || !$t.has(r))) {
          e = Nn(n, e), e = Ds(t, e, 1), t = At(t, e, 1), e = Te(), t !== null && ($n(t, 1, e), Fe(t, e));
          break;
        }
      }
      t = t.return;
    }
  }
  function Nf(e, t, n) {
    var r = e.pingCache;
    r !== null && r.delete(t), t = Te(), e.pingedLanes |= e.suspendedLanes & n, we === e && (Ee & n) === n && (ye === 4 || ye === 3 && (Ee & 130023424) === Ee && 500 > pe() - so ? rn(e, 0) : io |= n), Fe(e, t);
  }
  function ya(e, t) {
    t === 0 && ((e.mode & 1) === 0 ? t = 1 : (t = Nr, Nr <<= 1, (Nr & 130023424) === 0 && (Nr = 4194304)));
    var n = Te();
    e = Et(e, t), e !== null && ($n(e, t, n), Fe(e, n));
  }
  function Lf(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), ya(e, n);
  }
  function zf(e, t) {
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
        throw Error(m(314));
    }
    r !== null && r.delete(t), ya(e, n);
  }
  var ga;
  ga = function(e, t, n) {
    if (e !== null) if (e.memoizedProps !== t.pendingProps || je.current) De = !0;
    else {
      if ((e.lanes & n) === 0 && (t.flags & 128) === 0) return De = !1, hf(e, t, n);
      De = (e.flags & 131072) !== 0;
    }
    else De = !1, ue && (t.flags & 1048576) !== 0 && Ji(t, Xr, t.index);
    switch (t.lanes = 0, t.tag) {
      case 2:
        var r = t.type;
        cl(e, t), e = t.pendingProps;
        var l = wn(t, _e.current);
        Cn(t, n), l = Uu(null, t, r, e, l, n);
        var u = $u();
        return t.flags |= 1, typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, Oe(r) ? (u = !0, Kr(t)) : u = !1, t.memoizedState = l.state !== null && l.state !== void 0 ? l.state : null, Iu(t), l.updater = sl, t.stateNode = l, l._reactInternals = t, Ku(t, r, e, n), t = Zu(null, t, r, !0, u, n)) : (t.tag = 0, ue && u && Eu(t), ze(null, t, l, n), t = t.child), t;
      case 16:
        r = t.elementType;
        e: {
          switch (cl(e, t), e = t.pendingProps, l = r._init, r = l(r._payload), t.type = r, l = t.tag = Rf(r), e = lt(r, e), l) {
            case 0:
              t = Xu(null, t, r, e, n);
              break e;
            case 1:
              t = Ws(null, t, r, e, n);
              break e;
            case 11:
              t = Us(null, t, r, e, n);
              break e;
            case 14:
              t = $s(null, t, r, lt(r.type, e), n);
              break e;
          }
          throw Error(m(
            306,
            r,
            ""
          ));
        }
        return t;
      case 0:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : lt(r, l), Xu(e, t, r, l, n);
      case 1:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : lt(r, l), Ws(e, t, r, l, n);
      case 3:
        e: {
          if (Qs(t), e === null) throw Error(m(387));
          r = t.pendingProps, u = t.memoizedState, l = u.element, os(e, t), tl(t, r, null, n);
          var o = t.memoizedState;
          if (r = o.element, u.isDehydrated) if (u = { element: r, isDehydrated: !1, cache: o.cache, pendingSuspenseBoundaries: o.pendingSuspenseBoundaries, transitions: o.transitions }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
            l = Nn(Error(m(423)), t), t = Ks(e, t, r, n, l);
            break e;
          } else if (r !== l) {
            l = Nn(Error(m(424)), t), t = Ks(e, t, r, n, l);
            break e;
          } else for (Be = jt(t.stateNode.containerInfo.firstChild), He = t, ue = !0, rt = null, n = ls(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
          else {
            if (En(), r === l) {
              t = _t(e, t, n);
              break e;
            }
            ze(e, t, r, n);
          }
          t = t.child;
        }
        return t;
      case 5:
        return as(t), e === null && Cu(t), r = t.type, l = t.pendingProps, u = e !== null ? e.memoizedProps : null, o = l.children, hu(r, l) ? o = null : u !== null && hu(r, u) && (t.flags |= 32), Bs(e, t), ze(e, t, o, n), t.child;
      case 6:
        return e === null && Cu(t), null;
      case 13:
        return Ys(e, t, n);
      case 4:
        return ju(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = xn(t, null, r, n) : ze(e, t, r, n), t.child;
      case 11:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : lt(r, l), Us(e, t, r, l, n);
      case 7:
        return ze(e, t, t.pendingProps, n), t.child;
      case 8:
        return ze(e, t, t.pendingProps.children, n), t.child;
      case 12:
        return ze(e, t, t.pendingProps.children, n), t.child;
      case 10:
        e: {
          if (r = t.type._context, l = t.pendingProps, u = t.memoizedProps, o = l.value, q(qr, r._currentValue), r._currentValue = o, u !== null) if (nt(u.value, o)) {
            if (u.children === l.children && !je.current) {
              t = _t(e, t, n);
              break e;
            }
          } else for (u = t.child, u !== null && (u.return = t); u !== null; ) {
            var i = u.dependencies;
            if (i !== null) {
              o = u.child;
              for (var s = i.firstContext; s !== null; ) {
                if (s.context === r) {
                  if (u.tag === 1) {
                    s = xt(-1, n & -n), s.tag = 2;
                    var p = u.updateQueue;
                    if (p !== null) {
                      p = p.shared;
                      var g = p.pending;
                      g === null ? s.next = s : (s.next = g.next, g.next = s), p.pending = s;
                    }
                  }
                  u.lanes |= n, s = u.alternate, s !== null && (s.lanes |= n), Tu(
                    u.return,
                    n,
                    t
                  ), i.lanes |= n;
                  break;
                }
                s = s.next;
              }
            } else if (u.tag === 10) o = u.type === t.type ? null : u.child;
            else if (u.tag === 18) {
              if (o = u.return, o === null) throw Error(m(341));
              o.lanes |= n, i = o.alternate, i !== null && (i.lanes |= n), Tu(o, n, t), o = u.sibling;
            } else o = u.child;
            if (o !== null) o.return = u;
            else for (o = u; o !== null; ) {
              if (o === t) {
                o = null;
                break;
              }
              if (u = o.sibling, u !== null) {
                u.return = o.return, o = u;
                break;
              }
              o = o.return;
            }
            u = o;
          }
          ze(e, t, l.children, n), t = t.child;
        }
        return t;
      case 9:
        return l = t.type, r = t.pendingProps.children, Cn(t, n), l = Ge(l), r = r(l), t.flags |= 1, ze(e, t, r, n), t.child;
      case 14:
        return r = t.type, l = lt(r, t.pendingProps), l = lt(r.type, l), $s(e, t, r, l, n);
      case 15:
        return Vs(e, t, t.type, t.pendingProps, n);
      case 17:
        return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : lt(r, l), cl(e, t), t.tag = 1, Oe(r) ? (e = !0, Kr(t)) : e = !1, Cn(t, n), Is(t, r, l), Ku(t, r, l, n), Zu(null, t, r, !0, e, n);
      case 19:
        return Xs(e, t, n);
      case 22:
        return Hs(e, t, n);
    }
    throw Error(m(156, t.tag));
  };
  function wa(e, t) {
    return qo(e, t);
  }
  function Tf(e, t, n, r) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Je(e, t, n, r) {
    return new Tf(e, t, n, r);
  }
  function yo(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Rf(e) {
    if (typeof e == "function") return yo(e) ? 1 : 0;
    if (e != null) {
      if (e = e.$$typeof, e === at) return 11;
      if (e === ct) return 14;
    }
    return 2;
  }
  function Wt(e, t) {
    var n = e.alternate;
    return n === null ? (n = Je(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
  }
  function Sl(e, t, n, r, l, u) {
    var o = 2;
    if (r = e, typeof e == "function") yo(e) && (o = 1);
    else if (typeof e == "string") o = 5;
    else e: switch (e) {
      case Re:
        return un(n.children, l, u, t);
      case Qe:
        o = 8, l |= 8;
        break;
      case Pt:
        return e = Je(12, n, t, l | 2), e.elementType = Pt, e.lanes = u, e;
      case Ue:
        return e = Je(13, n, t, l), e.elementType = Ue, e.lanes = u, e;
      case et:
        return e = Je(19, n, t, l), e.elementType = et, e.lanes = u, e;
      case ce:
        return El(n, l, u, t);
      default:
        if (typeof e == "object" && e !== null) switch (e.$$typeof) {
          case yt:
            o = 10;
            break e;
          case Kt:
            o = 9;
            break e;
          case at:
            o = 11;
            break e;
          case ct:
            o = 14;
            break e;
          case Ie:
            o = 16, r = null;
            break e;
        }
        throw Error(m(130, e == null ? e : typeof e, ""));
    }
    return t = Je(o, n, t, l), t.elementType = e, t.type = r, t.lanes = u, t;
  }
  function un(e, t, n, r) {
    return e = Je(7, e, r, t), e.lanes = n, e;
  }
  function El(e, t, n, r) {
    return e = Je(22, e, r, t), e.elementType = ce, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
  }
  function go(e, t, n) {
    return e = Je(6, e, null, t), e.lanes = n, e;
  }
  function wo(e, t, n) {
    return t = Je(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
  }
  function If(e, t, n, r, l) {
    this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = Ql(0), this.expirationTimes = Ql(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Ql(0), this.identifierPrefix = r, this.onRecoverableError = l, this.mutableSourceEagerHydrationData = null;
  }
  function ko(e, t, n, r, l, u, o, i, s) {
    return e = new If(e, t, n, i, s), t === 1 ? (t = 1, u === !0 && (t |= 8)) : t = 0, u = Je(3, null, null, t), e.current = u, u.stateNode = e, u.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Iu(u), e;
  }
  function jf(e, t, n) {
    var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return { $$typeof: Le, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
  }
  function ka(e) {
    if (!e) return Dt;
    e = e._reactInternals;
    e: {
      if (Yt(e) !== e || e.tag !== 1) throw Error(m(170));
      var t = e;
      do {
        switch (t.tag) {
          case 3:
            t = t.stateNode.context;
            break e;
          case 1:
            if (Oe(t.type)) {
              t = t.stateNode.__reactInternalMemoizedMergedChildContext;
              break e;
            }
        }
        t = t.return;
      } while (t !== null);
      throw Error(m(171));
    }
    if (e.tag === 1) {
      var n = e.type;
      if (Oe(n)) return Gi(e, n, t);
    }
    return t;
  }
  function Sa(e, t, n, r, l, u, o, i, s) {
    return e = ko(n, r, !0, e, l, u, o, i, s), e.context = ka(null), n = e.current, r = Te(), l = Ht(n), u = xt(r, l), u.callback = t ?? null, At(n, u, l), e.current.lanes = l, $n(e, l, r), Fe(e, r), e;
  }
  function xl(e, t, n, r) {
    var l = t.current, u = Te(), o = Ht(l);
    return n = ka(n), t.context === null ? t.context = n : t.pendingContext = n, t = xt(u, o), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = At(l, t, o), e !== null && (it(e, l, o, u), el(e, l, o)), o;
  }
  function _l(e) {
    if (e = e.current, !e.child) return null;
    switch (e.child.tag) {
      case 5:
        return e.child.stateNode;
      default:
        return e.child.stateNode;
    }
  }
  function Ea(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function So(e, t) {
    Ea(e, t), (e = e.alternate) && Ea(e, t);
  }
  function Of() {
    return null;
  }
  var xa = typeof reportError == "function" ? reportError : function(e) {
    console.error(e);
  };
  function Eo(e) {
    this._internalRoot = e;
  }
  Cl.prototype.render = Eo.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(m(409));
    xl(e, t, null, null);
  }, Cl.prototype.unmount = Eo.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      nn(function() {
        xl(null, e, null, null);
      }), t[gt] = null;
    }
  };
  function Cl(e) {
    this._internalRoot = e;
  }
  Cl.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = oi();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Tt.length && t !== 0 && t < Tt[n].priority; n++) ;
      Tt.splice(n, 0, e), n === 0 && ai(e);
    }
  };
  function xo(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function Pl(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
  }
  function _a() {
  }
  function Df(e, t, n, r, l) {
    if (l) {
      if (typeof r == "function") {
        var u = r;
        r = function() {
          var p = _l(o);
          u.call(p);
        };
      }
      var o = Sa(t, r, e, 0, null, !1, !1, "", _a);
      return e._reactRootContainer = o, e[gt] = o.current, er(e.nodeType === 8 ? e.parentNode : e), nn(), o;
    }
    for (; l = e.lastChild; ) e.removeChild(l);
    if (typeof r == "function") {
      var i = r;
      r = function() {
        var p = _l(s);
        i.call(p);
      };
    }
    var s = ko(e, 0, !1, null, null, !1, !1, "", _a);
    return e._reactRootContainer = s, e[gt] = s.current, er(e.nodeType === 8 ? e.parentNode : e), nn(function() {
      xl(t, s, n, r);
    }), s;
  }
  function Nl(e, t, n, r, l) {
    var u = n._reactRootContainer;
    if (u) {
      var o = u;
      if (typeof l == "function") {
        var i = l;
        l = function() {
          var s = _l(o);
          i.call(s);
        };
      }
      xl(t, o, e, l);
    } else o = Df(n, t, e, l, r);
    return _l(o);
  }
  li = function(e) {
    switch (e.tag) {
      case 3:
        var t = e.stateNode;
        if (t.current.memoizedState.isDehydrated) {
          var n = Un(t.pendingLanes);
          n !== 0 && (Kl(t, n | 1), Fe(t, pe()), (V & 6) === 0 && (Tn = pe() + 500, Mt()));
        }
        break;
      case 13:
        nn(function() {
          var r = Et(e, 1);
          if (r !== null) {
            var l = Te();
            it(r, e, 1, l);
          }
        }), So(e, 1);
    }
  }, Yl = function(e) {
    if (e.tag === 13) {
      var t = Et(e, 134217728);
      if (t !== null) {
        var n = Te();
        it(t, e, 134217728, n);
      }
      So(e, 134217728);
    }
  }, ui = function(e) {
    if (e.tag === 13) {
      var t = Ht(e), n = Et(e, t);
      if (n !== null) {
        var r = Te();
        it(n, e, t, r);
      }
      So(e, t);
    }
  }, oi = function() {
    return G;
  }, ii = function(e, t) {
    var n = G;
    try {
      return G = e, t();
    } finally {
      G = n;
    }
  }, Ul = function(e, t, n) {
    switch (t) {
      case "input":
        if (Rl(e, n), t = n.name, n.type === "radio" && t != null) {
          for (n = e; n.parentNode; ) n = n.parentNode;
          for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
            var r = n[t];
            if (r !== e && r.form === e.form) {
              var l = Wr(r);
              if (!l) throw Error(m(90));
              Ro(r), Rl(r, l);
            }
          }
        }
        break;
      case "textarea":
        Mo(e, n);
        break;
      case "select":
        t = n.value, t != null && on(e, !!n.multiple, t, !1);
    }
  }, Qo = mo, Ko = nn;
  var Mf = { usingClientEntryPoint: !1, Events: [rr, yn, Wr, Bo, Wo, mo] }, yr = { findFiberByHostInstance: Gt, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, Ff = { bundleType: yr.bundleType, version: yr.version, rendererPackageName: yr.rendererPackageName, rendererConfig: yr.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: xe.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
    return e = Zo(e), e === null ? null : e.stateNode;
  }, findFiberByHostInstance: yr.findFiberByHostInstance || Of, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Ll = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Ll.isDisabled && Ll.supportsFiber) try {
      Cr = Ll.inject(Ff), ft = Ll;
    } catch {
    }
  }
  return Ae.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Mf, Ae.createPortal = function(e, t) {
    var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!xo(t)) throw Error(m(200));
    return jf(e, t, null, n);
  }, Ae.createRoot = function(e, t) {
    if (!xo(e)) throw Error(m(299));
    var n = !1, r = "", l = xa;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (l = t.onRecoverableError)), t = ko(e, 1, !1, null, null, n, !1, r, l), e[gt] = t.current, er(e.nodeType === 8 ? e.parentNode : e), new Eo(t);
  }, Ae.findDOMNode = function(e) {
    if (e == null) return null;
    if (e.nodeType === 1) return e;
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(m(188)) : (e = Object.keys(e).join(","), Error(m(268, e)));
    return e = Zo(t), e = e === null ? null : e.stateNode, e;
  }, Ae.flushSync = function(e) {
    return nn(e);
  }, Ae.hydrate = function(e, t, n) {
    if (!Pl(t)) throw Error(m(200));
    return Nl(null, e, t, !0, n);
  }, Ae.hydrateRoot = function(e, t, n) {
    if (!xo(e)) throw Error(m(405));
    var r = n != null && n.hydratedSources || null, l = !1, u = "", o = xa;
    if (n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (u = n.identifierPrefix), n.onRecoverableError !== void 0 && (o = n.onRecoverableError)), t = Sa(t, null, e, 1, n ?? null, l, !1, u, o), e[gt] = t.current, er(e), r) for (e = 0; e < r.length; e++) n = r[e], l = n._getVersion, l = l(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, l] : t.mutableSourceEagerHydrationData.push(
      n,
      l
    );
    return new Cl(t);
  }, Ae.render = function(e, t, n) {
    if (!Pl(t)) throw Error(m(200));
    return Nl(null, e, t, !1, n);
  }, Ae.unmountComponentAtNode = function(e) {
    if (!Pl(e)) throw Error(m(40));
    return e._reactRootContainer ? (nn(function() {
      Nl(null, null, e, !1, function() {
        e._reactRootContainer = null, e[gt] = null;
      });
    }), !0) : !1;
  }, Ae.unstable_batchedUpdates = mo, Ae.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
    if (!Pl(n)) throw Error(m(200));
    if (e == null || e._reactInternals === void 0) throw Error(m(38));
    return Nl(e, t, n, !1, r);
  }, Ae.version = "18.3.1-next-f1338f8080-20240426", Ae;
}
var Ia;
function Jf() {
  if (Ia) return Po.exports;
  Ia = 1;
  function v() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(v);
      } catch (L) {
        console.error(L);
      }
  }
  return v(), Po.exports = Zf(), Po.exports;
}
var ja;
function qf() {
  if (ja) return zl;
  ja = 1;
  var v = Jf();
  return zl.createRoot = v.createRoot, zl.hydrateRoot = v.hydrateRoot, zl;
}
var bf = qf();
const ed = ["he"], td = {
  en: {
    picker: {
      intro: "Add one or more providers below — they're tried in order, with automatic fallback if one runs out or fails.",
      emptyState: "No providers added yet — add one below to get started.",
      modelLabel: "Model",
      urlLabel: (v) => `${v} URL`,
      apiKeyLabel: (v, L) => `${v} API key${L > 1 ? "s" : ""}`,
      addKey: "+ Add a key",
      addAnotherKey: "+ Add another key",
      removeProviderLabel: (v) => `Remove ${v}`,
      removeKeyLabel: (v) => `Remove this ${v} key`,
      chooseProviderPlaceholder: "Choose a provider…",
      chooseProviderAriaLabel: "Choose a provider to add",
      freeSuffix: " (free)",
      addProviderButton: "+ Add provider",
      favoriteGroupAriaLabel: "Favorite free AI app",
      favoriteLead: "Or save a favorite free AI app for later:",
      favoriteNone: "None",
      favoriteHint: "Just a saved preference — picking one here never opens anything.",
      glossaryLinkText: "New to AI agents? What's a prompt, model, or API key?"
    },
    askExternally: {
      askButton: (v) => `Ask ${v}`,
      openedPrefix: (v) => `Opened ${v}`,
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
      intro: "Ajoutez un ou plusieurs fournisseurs ci-dessous — ils sont essayés dans l'ordre, avec un repli automatique si l'un est épuisé ou échoue.",
      emptyState: "Aucun fournisseur ajouté pour l'instant — ajoutez-en un ci-dessous pour commencer.",
      modelLabel: "Modèle",
      urlLabel: (v) => `URL ${v}`,
      apiKeyLabel: (v, L) => `Clé${L > 1 ? "s" : ""} API ${v}`,
      addKey: "+ Ajouter une clé",
      addAnotherKey: "+ Ajouter une autre clé",
      removeProviderLabel: (v) => `Supprimer ${v}`,
      removeKeyLabel: (v) => `Supprimer cette clé ${v}`,
      chooseProviderPlaceholder: "Choisissez un fournisseur…",
      chooseProviderAriaLabel: "Choisir un fournisseur à ajouter",
      freeSuffix: " (gratuit)",
      addProviderButton: "+ Ajouter un fournisseur",
      favoriteGroupAriaLabel: "Application IA gratuite favorite",
      favoriteLead: "Ou enregistrez une application IA gratuite favorite pour plus tard :",
      favoriteNone: "Aucune",
      favoriteHint: "Juste une préférence enregistrée — en choisir une ici n'ouvre jamais rien.",
      glossaryLinkText: "Nouveau dans les agents IA ? Qu'est-ce qu'un prompt, un modèle ou une clé API ?"
    },
    askExternally: {
      askButton: (v) => `Demander à ${v}`,
      openedPrefix: (v) => `${v} ouvert`,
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
      intro: "הוסיפו ספק אחד או יותר למטה — הם ינוסו לפי הסדר, עם מעבר אוטומטי לחלופה אם אחד נכשל או נגמר.",
      emptyState: "עדיין לא נוספו ספקים — הוסיפו אחד למטה כדי להתחיל.",
      modelLabel: "מודל",
      urlLabel: (v) => `כתובת URL של ${v}`,
      apiKeyLabel: (v, L) => `מפתח${L > 1 ? "ות" : ""} API של ${v}`,
      addKey: "+ הוספת מפתח",
      addAnotherKey: "+ הוספת מפתח נוסף",
      removeProviderLabel: (v) => `הסרת ${v}`,
      removeKeyLabel: (v) => `הסרת מפתח ${v} זה`,
      chooseProviderPlaceholder: "בחרו ספק…",
      chooseProviderAriaLabel: "בחירת ספק להוספה",
      freeSuffix: " (חינם)",
      addProviderButton: "+ הוספת ספק",
      favoriteGroupAriaLabel: "אפליקציית AI חינמית מועדפת",
      favoriteLead: "או שמרו אפליקציית AI חינמית מועדפת לשימוש מאוחר יותר:",
      favoriteNone: "ללא",
      favoriteHint: "רק העדפה שמורה — בחירה כאן לעולם לא פותחת שום דבר.",
      glossaryLinkText: "חדשים בעולם סוכני ה-AI? מה זה פרומפט, מודל או מפתח API?"
    },
    askExternally: {
      askButton: (v) => `שאלו את ${v}`,
      openedPrefix: (v) => `${v} נפתח`,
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
function nd(v) {
  return td[v];
}
function rd(v) {
  return ed.includes(v) ? "rtl" : "ltr";
}
const ld = "https://joka-7.github.io/ModelDispatcher/ai-glossary.html", ud = Object.values(zo), od = Object.values(Ua);
function id(v, L, m) {
  return { ...v, providers: v.providers.map(($, Z) => Z === L ? { ...$, ...m } : $) };
}
function sd(v, L, m, $) {
  return {
    ...v,
    providers: v.providers.map((Z, de) => de === L ? { ...Z, apiKeys: Z.apiKeys.map((b, ee) => ee === m ? $ : b) } : Z)
  };
}
function ad(v, L) {
  return {
    ...v,
    providers: v.providers.map((m, $) => $ === L ? { ...m, apiKeys: [...m.apiKeys, ""] } : m)
  };
}
function cd(v, L, m) {
  return {
    ...v,
    providers: v.providers.map(($, Z) => Z === L ? { ...$, apiKeys: $.apiKeys.filter((de, b) => b !== m) } : $)
  };
}
function fd(v, L) {
  return { ...v, providers: v.providers.filter((m, $) => $ !== L) };
}
function dd(v, L) {
  const m = zo[L], $ = { provider: L, model: m.defaultModel, apiKeys: m.noKey ? [] : [""] };
  return { ...v, providers: [...v.providers, $] };
}
function pd({ config: v, onConfigChange: L, externalChatFavorite: m, onExternalChatFavoriteChange: $, glossaryUrl: Z = ld, locale: de = "en" }) {
  const [b, ee] = In.useState(""), D = ud.filter((I) => !v.providers.some((H) => H.provider === I.id)), U = nd(de).picker;
  function se() {
    b && (L(dd(v, b)), ee(""));
  }
  return O.jsxs("div", { className: "md-picker", dir: rd(de), children: [O.jsx("p", { className: "md-lead", children: U.intro }), v.providers.length === 0 && O.jsx("p", { className: "md-empty-state", children: U.emptyState }), v.providers.map((I, H) => {
    const te = zo[I.provider];
    return O.jsxs("div", { className: "md-provider-card", children: [O.jsxs("div", { className: "md-provider-card-head", children: [O.jsxs("span", { className: "md-provider-name", children: [te.name, te.free && O.jsx("span", { className: "md-badge md-badge-free", children: "free" }), te.noKey && O.jsx("span", { className: "md-badge md-badge-nokey", children: "no key" })] }), O.jsx("button", { type: "button", className: "md-remove-btn", "aria-label": U.removeProviderLabel(te.name), onClick: () => L(fd(v, H)), children: "×" })] }), O.jsxs("div", { className: "md-field", children: [O.jsx("label", { htmlFor: `md-model-${I.provider}`, children: U.modelLabel }), O.jsx("select", { id: `md-model-${I.provider}`, className: "md-select", value: I.model, onChange: (ae) => L(id(v, H, { model: ae.target.value })), children: Uf(I.provider).map((ae) => O.jsx("option", { value: ae, children: ae }, ae)) })] }), te.noKey ? O.jsxs("div", { className: "md-field", children: [O.jsx("label", { htmlFor: "md-ollama-url", children: U.urlLabel(te.name) }), O.jsx("input", { id: "md-ollama-url", className: "md-input", type: "text", placeholder: te.placeholder, value: v.ollamaUrl, onChange: (ae) => L({ ...v, ollamaUrl: ae.target.value }) })] }) : O.jsxs("div", { className: "md-field", children: [O.jsx("label", { children: U.apiKeyLabel(te.name, I.apiKeys.length) }), O.jsx("div", { className: "md-key-list", children: I.apiKeys.map((ae, X) => O.jsxs("div", { className: "md-key-row", children: [O.jsx("input", { className: "md-input", type: "password", autoComplete: "off", placeholder: te.placeholder, value: ae, onChange: (K) => L(sd(v, H, X, K.target.value)) }), O.jsx("button", { type: "button", className: "md-remove-btn md-remove-btn-small", "aria-label": U.removeKeyLabel(te.name), onClick: () => L(cd(v, H, X)), children: "×" })] }, X)) }), O.jsxs("div", { className: "md-key-actions", children: [O.jsx("button", { type: "button", className: "md-link-btn", onClick: () => L(ad(v, H)), children: I.apiKeys.length === 0 ? U.addKey : U.addAnotherKey }), O.jsx("a", { className: "md-help-link", href: te.infoUrl, target: "_blank", rel: "noreferrer", children: te.infoText })] })] })] }, I.provider);
  }), D.length > 0 && O.jsxs("div", { className: "md-add-provider", children: [O.jsxs("select", { className: "md-select", "aria-label": U.chooseProviderAriaLabel, value: b, onChange: (I) => ee(I.target.value), children: [O.jsx("option", { value: "", children: U.chooseProviderPlaceholder }), D.map((I) => O.jsxs("option", { value: I.id, children: [I.name, I.free ? U.freeSuffix : ""] }, I.id))] }), O.jsx("button", { type: "button", className: "md-add-btn", disabled: !b, onClick: se, children: U.addProviderButton })] }), O.jsxs("div", { className: "md-favorite", role: "radiogroup", "aria-label": U.favoriteGroupAriaLabel, children: [O.jsx("p", { className: "md-favorite-lead", children: U.favoriteLead }), O.jsxs("div", { className: "md-favorite-options", children: [O.jsxs("label", { className: "md-favorite-option", children: [O.jsx("input", { type: "radio", name: "md-external-chat-favorite", checked: m === null, onChange: () => $(null) }), U.favoriteNone] }), od.map((I) => O.jsxs("label", { className: "md-favorite-option", children: [O.jsx("input", { type: "radio", name: "md-external-chat-favorite", checked: m === I.id, onChange: () => $(I.id) }), I.name] }, I.id))] }), O.jsx("p", { className: "md-favorite-hint", children: U.favoriteHint })] }), O.jsx("a", { className: "md-glossary-link", href: Z, target: "_blank", rel: "noreferrer", children: U.glossaryLinkText })] });
}
const Oa = { config: "pasuk-leshem:ai-config" }, Da = "pasuk-leshem:ai-external-chat-favorite", Ma = "pasuk-leshem:locale-changed";
function Va(v) {
  return v === "en" || v === "fr" || v === "he";
}
function md() {
  const v = document.documentElement.lang;
  return Va(v) ? v : "he";
}
function vd() {
  const [v, L] = In.useState(md), [m, $] = In.useState(() => $f(void 0, Oa)), [Z, de] = In.useState(
    () => Bf(void 0, Da)
  );
  In.useEffect(() => {
    function D(U) {
      const se = U.detail;
      typeof se == "string" && Va(se) && L(se);
    }
    return window.addEventListener(Ma, D), () => window.removeEventListener(Ma, D);
  }, []);
  function b(D) {
    $(D), Vf(D, void 0, Oa);
  }
  function ee(D) {
    de(D), Wf(D, void 0, Da);
  }
  return /* @__PURE__ */ O.jsx(
    pd,
    {
      config: m,
      onConfigChange: b,
      externalChatFavorite: Z,
      onExternalChatFavoriteChange: ee,
      locale: v
    }
  );
}
const Fa = document.getElementById("ai-model-picker-root");
Fa && bf.createRoot(Fa).render(
  /* @__PURE__ */ O.jsx(In.StrictMode, { children: /* @__PURE__ */ O.jsx(vd, {}) })
);
