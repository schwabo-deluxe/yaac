/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const x = globalThis, K = x.ShadowRoot && (x.ShadyCSS === void 0 || x.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, W = Symbol(), j = /* @__PURE__ */ new WeakMap();
let ae = class {
  constructor(e, n, t) {
    if (this._$cssResult$ = !0, t !== W) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = n;
  }
  get styleSheet() {
    let e = this.o;
    const n = this.t;
    if (K && e === void 0) {
      const t = n !== void 0 && n.length === 1;
      t && (e = j.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && j.set(n, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const ue = (i) => new ae(typeof i == "string" ? i : i + "", void 0, W), Le = (i, ...e) => {
  const n = i.length === 1 ? i[0] : e.reduce((t, s, a) => t + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[a + 1], i[0]);
  return new ae(n, i, W);
}, ce = (i, e) => {
  if (K) i.adoptedStyleSheets = e.map((n) => n instanceof CSSStyleSheet ? n : n.styleSheet);
  else for (const n of e) {
    const t = document.createElement("style"), s = x.litNonce;
    s !== void 0 && t.setAttribute("nonce", s), t.textContent = n.cssText, i.appendChild(t);
  }
}, G = K ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let n = "";
  for (const t of e.cssRules) n += t.cssText;
  return ue(n);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: me, defineProperty: pe, getOwnPropertyDescriptor: ge, getOwnPropertyNames: fe, getOwnPropertySymbols: be, getPrototypeOf: we } = Object, b = globalThis, J = b.trustedTypes, ke = J ? J.emptyScript : "", F = b.reactiveElementPolyfillSupport, $ = (i, e) => i, R = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? ke : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, e) {
  let n = i;
  switch (e) {
    case Boolean:
      n = i !== null;
      break;
    case Number:
      n = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        n = JSON.parse(i);
      } catch {
        n = null;
      }
  }
  return n;
} }, V = (i, e) => !me(i, e), Y = { attribute: !0, type: String, converter: R, reflect: !1, useDefault: !1, hasChanged: V };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), b.litPropertyMetadata ?? (b.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let A = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, n = Y) {
    if (n.state && (n.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((n = Object.create(n)).wrapped = !0), this.elementProperties.set(e, n), !n.noAccessor) {
      const t = Symbol(), s = this.getPropertyDescriptor(e, t, n);
      s !== void 0 && pe(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, n, t) {
    const { get: s, set: a } = ge(this.prototype, e) ?? { get() {
      return this[n];
    }, set(r) {
      this[n] = r;
    } };
    return { get: s, set(r) {
      const h = s == null ? void 0 : s.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, h, t);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Y;
  }
  static _$Ei() {
    if (this.hasOwnProperty($("elementProperties"))) return;
    const e = we(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty($("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty($("properties"))) {
      const n = this.properties, t = [...fe(n), ...be(n)];
      for (const s of t) this.createProperty(s, n[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const n = litPropertyMetadata.get(e);
      if (n !== void 0) for (const [t, s] of n) this.elementProperties.set(t, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [n, t] of this.elementProperties) {
      const s = this._$Eu(n, t);
      s !== void 0 && this._$Eh.set(s, n);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const n = [];
    if (Array.isArray(e)) {
      const t = new Set(e.flat(1 / 0).reverse());
      for (const s of t) n.unshift(G(s));
    } else e !== void 0 && n.push(G(e));
    return n;
  }
  static _$Eu(e, n) {
    const t = n.attribute;
    return t === !1 ? void 0 : typeof t == "string" ? t : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((n) => this.enableUpdating = n), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((n) => n(this));
  }
  addController(e) {
    var n;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((n = e.hostConnected) == null || n.call(e));
  }
  removeController(e) {
    var n;
    (n = this._$EO) == null || n.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), n = this.constructor.elementProperties;
    for (const t of n.keys()) this.hasOwnProperty(t) && (e.set(t, this[t]), delete this[t]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return ce(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((n) => {
      var t;
      return (t = n.hostConnected) == null ? void 0 : t.call(n);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((n) => {
      var t;
      return (t = n.hostDisconnected) == null ? void 0 : t.call(n);
    });
  }
  attributeChangedCallback(e, n, t) {
    this._$AK(e, t);
  }
  _$ET(e, n) {
    var a;
    const t = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, t);
    if (s !== void 0 && t.reflect === !0) {
      const r = (((a = t.converter) == null ? void 0 : a.toAttribute) !== void 0 ? t.converter : R).toAttribute(n, t.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, n) {
    var a, r;
    const t = this.constructor, s = t._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const h = t.getPropertyOptions(s), o = typeof h.converter == "function" ? { fromAttribute: h.converter } : ((a = h.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? h.converter : R;
      this._$Em = s;
      const l = o.fromAttribute(n, h.type);
      this[s] = l ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? l, this._$Em = null;
    }
  }
  requestUpdate(e, n, t, s = !1, a) {
    var r;
    if (e !== void 0) {
      const h = this.constructor;
      if (s === !1 && (a = this[e]), t ?? (t = h.getPropertyOptions(e)), !((t.hasChanged ?? V)(a, n) || t.useDefault && t.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(h._$Eu(e, t)))) return;
      this.C(e, n, t);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, n, { useDefault: t, reflect: s, wrapped: a }, r) {
    t && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? n ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || t || (n = void 0), this._$AL.set(e, n)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (n) {
      Promise.reject(n);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var t;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: h } = r, o = this[a];
        h !== !0 || this._$AL.has(a) || o === void 0 || this.C(a, void 0, r, o);
      }
    }
    let e = !1;
    const n = this._$AL;
    try {
      e = this.shouldUpdate(n), e ? (this.willUpdate(n), (t = this._$EO) == null || t.forEach((s) => {
        var a;
        return (a = s.hostUpdate) == null ? void 0 : a.call(s);
      }), this.update(n)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
    }
    e && this._$AE(n);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var n;
    (n = this._$EO) == null || n.forEach((t) => {
      var s;
      return (s = t.hostUpdated) == null ? void 0 : s.call(t);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((n) => this._$ET(n, this[n]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
A.elementStyles = [], A.shadowRootOptions = { mode: "open" }, A[$("elementProperties")] = /* @__PURE__ */ new Map(), A[$("finalized")] = /* @__PURE__ */ new Map(), F == null || F({ ReactiveElement: A }), (b.reactiveElementVersions ?? (b.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _ = globalThis, q = (i) => i, L = _.trustedTypes, Q = L ? L.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, re = "$lit$", f = `lit$${Math.random().toFixed(9).slice(2)}$`, oe = "?" + f, ve = `<${oe}>`, y = document, D = () => y.createComment(""), N = (i) => i === null || typeof i != "object" && typeof i != "function", I = Array.isArray, Se = (i) => I(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", O = `[ 	
\f\r]`, P = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, X = /-->/g, ee = />/g, k = RegExp(`>|${O}(?:([^\\s"'>=/]+)(${O}*=${O}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ne = /'/g, te = /"/g, le = /^(?:script|style|textarea|title)$/i, he = (i) => (e, ...n) => ({ _$litType$: i, strings: e, values: n }), Fe = he(1), Oe = he(2), z = Symbol.for("lit-noChange"), m = Symbol.for("lit-nothing"), ie = /* @__PURE__ */ new WeakMap(), v = y.createTreeWalker(y, 129);
function de(i, e) {
  if (!I(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Q !== void 0 ? Q.createHTML(e) : e;
}
const ye = (i, e) => {
  const n = i.length - 1, t = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = P;
  for (let h = 0; h < n; h++) {
    const o = i[h];
    let l, c, u = -1, p = 0;
    for (; p < o.length && (r.lastIndex = p, c = r.exec(o), c !== null); ) p = r.lastIndex, r === P ? c[1] === "!--" ? r = X : c[1] !== void 0 ? r = ee : c[2] !== void 0 ? (le.test(c[2]) && (s = RegExp("</" + c[2], "g")), r = k) : c[3] !== void 0 && (r = k) : r === k ? c[0] === ">" ? (r = s ?? P, u = -1) : c[1] === void 0 ? u = -2 : (u = r.lastIndex - c[2].length, l = c[1], r = c[3] === void 0 ? k : c[3] === '"' ? te : ne) : r === te || r === ne ? r = k : r === X || r === ee ? r = P : (r = k, s = void 0);
    const g = r === k && i[h + 1].startsWith("/>") ? " " : "";
    a += r === P ? o + ve : u >= 0 ? (t.push(l), o.slice(0, u) + re + o.slice(u) + f + g) : o + f + (u === -2 ? h : g);
  }
  return [de(i, a + (i[n] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), t];
};
class T {
  constructor({ strings: e, _$litType$: n }, t) {
    let s;
    this.parts = [];
    let a = 0, r = 0;
    const h = e.length - 1, o = this.parts, [l, c] = ye(e, n);
    if (this.el = T.createElement(l, t), v.currentNode = this.el.content, n === 2 || n === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (s = v.nextNode()) !== null && o.length < h; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const u of s.getAttributeNames()) if (u.endsWith(re)) {
          const p = c[r++], g = s.getAttribute(u).split(f), C = /([.?@])?(.*)/.exec(p);
          o.push({ type: 1, index: a, name: C[2], strings: g, ctor: C[1] === "." ? ze : C[1] === "?" ? Ee : C[1] === "@" ? Be : M }), s.removeAttribute(u);
        } else u.startsWith(f) && (o.push({ type: 6, index: a }), s.removeAttribute(u));
        if (le.test(s.tagName)) {
          const u = s.textContent.split(f), p = u.length - 1;
          if (p > 0) {
            s.textContent = L ? L.emptyScript : "";
            for (let g = 0; g < p; g++) s.append(u[g], D()), v.nextNode(), o.push({ type: 2, index: ++a });
            s.append(u[p], D());
          }
        }
      } else if (s.nodeType === 8) if (s.data === oe) o.push({ type: 2, index: a });
      else {
        let u = -1;
        for (; (u = s.data.indexOf(f, u + 1)) !== -1; ) o.push({ type: 7, index: a }), u += f.length - 1;
      }
      a++;
    }
  }
  static createElement(e, n) {
    const t = y.createElement("template");
    return t.innerHTML = e, t;
  }
}
function E(i, e, n = i, t) {
  var r, h;
  if (e === z) return e;
  let s = t !== void 0 ? (r = n._$Co) == null ? void 0 : r[t] : n._$Cl;
  const a = N(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((h = s == null ? void 0 : s._$AO) == null || h.call(s, !1), a === void 0 ? s = void 0 : (s = new a(i), s._$AT(i, n, t)), t !== void 0 ? (n._$Co ?? (n._$Co = []))[t] = s : n._$Cl = s), s !== void 0 && (e = E(i, s._$AS(i, e.values), s, t)), e;
}
class Ae {
  constructor(e, n) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = n;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: n }, parts: t } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? y).importNode(n, !0);
    v.currentNode = s;
    let a = v.nextNode(), r = 0, h = 0, o = t[0];
    for (; o !== void 0; ) {
      if (r === o.index) {
        let l;
        o.type === 2 ? l = new B(a, a.nextSibling, this, e) : o.type === 1 ? l = new o.ctor(a, o.name, o.strings, this, e) : o.type === 6 && (l = new Pe(a, this, e)), this._$AV.push(l), o = t[++h];
      }
      r !== (o == null ? void 0 : o.index) && (a = v.nextNode(), r++);
    }
    return v.currentNode = y, s;
  }
  p(e) {
    let n = 0;
    for (const t of this._$AV) t !== void 0 && (t.strings !== void 0 ? (t._$AI(e, t, n), n += t.strings.length - 2) : t._$AI(e[n])), n++;
  }
}
class B {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, n, t, s) {
    this.type = 2, this._$AH = m, this._$AN = void 0, this._$AA = e, this._$AB = n, this._$AM = t, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const n = this._$AM;
    return n !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = n.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, n = this) {
    e = E(this, e, n), N(e) ? e === m || e == null || e === "" ? (this._$AH !== m && this._$AR(), this._$AH = m) : e !== this._$AH && e !== z && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Se(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== m && N(this._$AH) ? this._$AA.nextSibling.data = e : this.T(y.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: n, _$litType$: t } = e, s = typeof t == "number" ? this._$AC(e) : (t.el === void 0 && (t.el = T.createElement(de(t.h, t.h[0]), this.options)), t);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(n);
    else {
      const r = new Ae(s, this), h = r.u(this.options);
      r.p(n), this.T(h), this._$AH = r;
    }
  }
  _$AC(e) {
    let n = ie.get(e.strings);
    return n === void 0 && ie.set(e.strings, n = new T(e)), n;
  }
  k(e) {
    I(this._$AH) || (this._$AH = [], this._$AR());
    const n = this._$AH;
    let t, s = 0;
    for (const a of e) s === n.length ? n.push(t = new B(this.O(D()), this.O(D()), this, this.options)) : t = n[s], t._$AI(a), s++;
    s < n.length && (this._$AR(t && t._$AB.nextSibling, s), n.length = s);
  }
  _$AR(e = this._$AA.nextSibling, n) {
    var t;
    for ((t = this._$AP) == null ? void 0 : t.call(this, !1, !0, n); e !== this._$AB; ) {
      const s = q(e).nextSibling;
      q(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var n;
    this._$AM === void 0 && (this._$Cv = e, (n = this._$AP) == null || n.call(this, e));
  }
}
class M {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, n, t, s, a) {
    this.type = 1, this._$AH = m, this._$AN = void 0, this.element = e, this.name = n, this._$AM = s, this.options = a, t.length > 2 || t[0] !== "" || t[1] !== "" ? (this._$AH = Array(t.length - 1).fill(new String()), this.strings = t) : this._$AH = m;
  }
  _$AI(e, n = this, t, s) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = E(this, e, n, 0), r = !N(e) || e !== this._$AH && e !== z, r && (this._$AH = e);
    else {
      const h = e;
      let o, l;
      for (e = a[0], o = 0; o < a.length - 1; o++) l = E(this, h[t + o], n, o), l === z && (l = this._$AH[o]), r || (r = !N(l) || l !== this._$AH[o]), l === m ? e = m : e !== m && (e += (l ?? "") + a[o + 1]), this._$AH[o] = l;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === m ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class ze extends M {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === m ? void 0 : e;
  }
}
class Ee extends M {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== m);
  }
}
class Be extends M {
  constructor(e, n, t, s, a) {
    super(e, n, t, s, a), this.type = 5;
  }
  _$AI(e, n = this) {
    if ((e = E(this, e, n, 0) ?? m) === z) return;
    const t = this._$AH, s = e === m && t !== m || e.capture !== t.capture || e.once !== t.once || e.passive !== t.passive, a = e !== m && (t === m || s);
    s && this.element.removeEventListener(this.name, this, t), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var n;
    typeof this._$AH == "function" ? this._$AH.call(((n = this.options) == null ? void 0 : n.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Pe {
  constructor(e, n, t) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = n, this.options = t;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    E(this, e);
  }
}
const Ue = { I: B }, U = _.litHtmlPolyfillSupport;
U == null || U(T, B), (_.litHtmlVersions ?? (_.litHtmlVersions = [])).push("3.3.3");
const $e = (i, e, n) => {
  const t = (n == null ? void 0 : n.renderBefore) ?? e;
  let s = t._$litPart$;
  if (s === void 0) {
    const a = (n == null ? void 0 : n.renderBefore) ?? null;
    t._$litPart$ = s = new B(e.insertBefore(D(), a), a, void 0, n ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const S = globalThis;
class H extends A {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var n;
    const e = super.createRenderRoot();
    return (n = this.renderOptions).renderBefore ?? (n.renderBefore = e.firstChild), e;
  }
  update(e) {
    const n = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = $e(n, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return z;
  }
}
var se;
H._$litElement$ = !0, H.finalized = !0, (se = S.litElementHydrateSupport) == null || se.call(S, { LitElement: H });
const Z = S.litElementPolyfillSupport;
Z == null || Z({ LitElement: H });
(S.litElementVersions ?? (S.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _e = { attribute: !0, type: String, converter: R, reflect: !1, hasChanged: V }, De = (i = _e, e, n) => {
  const { kind: t, metadata: s } = n;
  let a = globalThis.litPropertyMetadata.get(s);
  if (a === void 0 && globalThis.litPropertyMetadata.set(s, a = /* @__PURE__ */ new Map()), t === "setter" && ((i = Object.create(i)).wrapped = !0), a.set(n.name, i), t === "accessor") {
    const { name: r } = n;
    return { set(h) {
      const o = e.get.call(this);
      e.set.call(this, h), this.requestUpdate(r, o, i, !0, h);
    }, init(h) {
      return h !== void 0 && this.C(r, void 0, i, h), h;
    } };
  }
  if (t === "setter") {
    const { name: r } = n;
    return function(h) {
      const o = this[r];
      e.call(this, h), this.requestUpdate(r, o, i, !0, h);
    };
  }
  throw Error("Unsupported decorator location: " + t);
};
function Ne(i) {
  return (e, n) => typeof n == "object" ? De(i, e, n) : ((t, s, a) => {
    const r = s.hasOwnProperty(a);
    return s.constructor.createProperty(a, t), r ? Object.getOwnPropertyDescriptor(s, a) : void 0;
  })(i, e, n);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ze(i) {
  return Ne({ ...i, state: !0, attribute: !1 });
}
function Ke(i, e, n = customElements) {
  return n.get(i) ? !1 : (n.define(i, e), !0);
}
const Te = {
  "Compute load, last minute": "Rechenlast, letzte Minute",
  "This plan": "Dieser Plan",
  "Not running": "Läuft nicht",
  Total: "Gesamt",
  "{runs} runs/min, {ms} ms/min, {pct} % of one CPU core": "{runs} Auswertungen/min, {ms} ms/min, {pct} % eines CPU-Kerns",
  "Avg {avg} ms, max {max} ms per run": "Ø {avg} ms, max {max} ms je Auswertung",
  "0 (off)": "0 (aus)",
  "1 (on)": "1 (an)",
  "1 force active": "1 Force aktiv",
  Active: "Aktiv",
  "Add blocks": "Bausteine hinzufügen",
  "Add input": "Eingang hinzufügen",
  "Add input (max. {n})": "Eingang hinzufügen (max. {n})",
  "Add sheet": "Blatt hinzufügen",
  "Advanced math": "Mathe erweitert",
  "all entities": "alle Entitäten",
  "Already connected": "Bereits verbunden",
  Analog: "Analog",
  Apply: "Übernehmen",
  Arrange: "Anordnen",
  "Arrange (A): selection or whole sheet; click again = next variant": "Anordnen (A): Auswahl oder ganzes Blatt; erneut klicken = nächste Variante",
  "Arrange ({name})": "Anordnen ({name})",
  "Arrangement {i}/{n}: {name}": "Anordnung {i}/{n}: {name}",
  "Untangle inputs": "Eingänge entwirren",
  "No crossing wires on interchangeable inputs": "Keine gekreuzten Leitungen an vertauschbaren Eingängen",
  "Untangled: inputs swapped on {n} blocks": "Entwirrt: Eingänge an {n} Bausteinen getauscht",
  "inputs swapped on {n} blocks": "Eingänge an {n} Bausteinen getauscht",
  "At least {n}": "Mindestens {n}",
  "At most {n}": "Höchstens {n}",
  Automatic: "Automatik",
  Cancel: "Abbrechen",
  Change: "Ändern",
  "Change sheets": "Blätter ändern",
  "Change wires": "Drähte ändern",
  Characteristic: "Kennlinie",
  // curve editor (INTERP)
  "At least {n} points": "Mindestens {n} Stützpunkte",
  "At most {n} points": "Höchstens {n} Stützpunkte",
  "Each x value only once": "Jeden x-Wert nur einmal",
  "Point {n}": "Stützpunkt {n}",
  "Remove point": "Stützpunkt entfernen",
  Point: "Stützpunkt",
  Snap: "Einrasten",
  "Fix the points to see the curve.": "Stützpunkte korrigieren, um die Kennlinie zu sehen.",
  "Drag points or use the arrow keys; double-click the plot to add one. Rows are sorted by x.": "Punkte ziehen oder mit den Pfeiltasten verschieben; Doppelklick in die Grafik fügt einen hinzu. Zeilen werden nach x sortiert.",
  // offset curves (SETPOINT_LEARN)
  "Heating offset curve": "Kennlinie Verschiebung Heizen",
  "Cooling offset curve": "Kennlinie Verschiebung Kühlen",
  "Shows the learned curves (x: outdoor temperature °C, y: offset K). An edit replaces the learned curve when applied.": "Zeigt die gelernten Kennlinien (x: Außentemperatur °C, y: Verschiebung K). Eine Änderung ersetzt beim Übernehmen die gelernte Kennlinie.",
  "Shows the curve params; the learned curves are shown in online mode. An edit replaces the learned curve when applied.": "Zeigt die Kennlinien-Parameter; die gelernten Kennlinien zeigt der Online-Modus. Eine Änderung ersetzt beim Übernehmen die gelernte Kennlinie.",
  "Choose plan": "Plan wählen",
  "Click: change": "Klicken: ändern",
  "Click: release all": "Klicken: alle freigeben",
  "Click: select · drag: branch · Alt+drag: move junction": "Klicken: auswählen · Ziehen: abzweigen · Alt+Ziehen: Abzweigung verschieben",
  "Click: show · double-click: rename · right-click: menu": "Klick: anzeigen · Doppelklick: umbenennen · Rechtsklick: Menü",
  "Click: toggle": "Klicken: umschalten",
  "Collapse blocks": "Bausteine einklappen",
  "Collapse navigator": "Navigator einklappen",
  Comment: "Kommentar",
  Compare: "Vergleich",
  "Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.": "Nicht gespeichert: Der Plan hat keine Blöcke, der gespeicherte Plan schon. Nichts wurde überschrieben.",
  "Conflict: the plan was changed elsewhere – please reload": "Konflikt: Plan wurde anderswo geändert – bitte neu laden",
  Constant: "Konstante",
  "Constant {name} = {value}": "Konstante {name} = {value}",
  "Constant {port}: empty = default, Enter applies, Esc cancels": "Konstante {port}: leer = Standardwert, Enter übernimmt, Esc bricht ab",
  "Constants at inputs": "Konstanten an Eingängen",
  Control: "Regler",
  Energy: "Energie",
  "Controllable in HA": "In HA bedienbar",
  Conversion: "Umwandlung",
  "Copy created – save to create it": "Kopie erstellt – zum Anlegen speichern",
  current: "aktuell",
  Cycle: "Zyklus",
  "Cycle time": "Zykluszeit",
  daily: "täglich",
  default: "Standard",
  "Default {value}": "Standard {value}",
  Delete: "Löschen",
  "Delete blocks": "Bausteine löschen",
  "Delete empty sheet": "Leeres Blatt löschen",
  "Delete plan": "Plan löschen",
  "Delete plan “{name}”? It can be restored from “Deleted plans”.": "Plan „{name}“ löschen? Er lässt sich unter „Gelöschte Pläne“ wiederherstellen.",
  "Delete row": "Zeile löschen",
  "Delete selection (Del)": "Auswahl löschen (Entf)",
  "Delete sheet": "Blatt löschen",
  "Delete snippet": "Snippet löschen",
  "Delete snippet “{name}” permanently?": "Snippet „{name}“ endgültig löschen?",
  "Delete wire": "Draht löschen",
  "Delete wires": "Drähte löschen",
  "Demo ({n} blocks)": "Demo ({n} Bausteine)",
  "Random ({n} blocks, seed {seed})": "Zufall ({n} Bausteine, Seed {seed})",
  "Discard unsaved changes?": "Ungespeicherte Änderungen verwerfen?",
  "Discard unsaved plan?": "Ungespeicherten Plan verwerfen?",
  "Double-click: negate": "Doppelklick: negieren",
  "Double-click: rename · click target: jump": "Doppelklick: Name ändern · Klick auf Ziel: springen",
  "Drag blocks here from the library": "Bausteine aus der Bibliothek hierher ziehen",
  Duplicate: "Duplizieren",
  "e.g. sensor.temperature": "z. B. sensor.temperatur",
  "e.g. setpoint_living": "z. B. sollwert_wohnen",
  Edit: "Bearbeiten",
  "Back to edit mode": "Zurück zum Bearbeiten",
  "Simulation and backtest": "Simulation und Backtest",
  "empty = state": "leer = Zustand",
  "Empty plan": "Leerer Plan",
  "empty: hold last value": "leer: letzten Wert halten",
  "End manual mode (automatic)": "Handbetrieb beenden (Automatik)",
  "Entity does not exist in Home Assistant": "Entität existiert in Home Assistant nicht",
  "entity ID follows the name": "Entität-ID folgt dem Namen",
  Error: "Fehler",
  "Error in block": "Fehler im Baustein",
  "Evaluates only when an input changes or a timer block wakes up.": "Rechnet nur, wenn sich ein Eingang ändert oder ein Zeitbaustein weckt.",
  "Evaluates the whole plan at a fixed interval.": "Rechnet den ganzen Plan in festem Takt.",
  Event: "Ereignis",
  "Export as JSON": "Als JSON exportieren",
  "Expose as HA sensor": "Als HA-Sensor freigeben",
  "feedback, delayed by 1 step": "Rückkopplung, 1 Takt verzögert",
  "File contains no YAAC plan": "Datei enthält keinen YAAC-Plan",
  "First 100 matches": "Erste 100 Treffer",
  "first input straight": "erster Eingang durchgehend",
  "Fit (F)": "Einpassen (F)",
  Force: "Forcen",
  "Force this value": "Wert festhalten",
  "Force to 0 (false)": "Auf 0 (false) festhalten",
  "Force to 1 (true)": "Auf 1 (true) festhalten",
  General: "Allgemein",
  "Green dot: current value.": "Grüner Punkt: aktueller Wert.",
  "Green: the points that make the current output; accent: the picked point": "Grün: die Stützpunkte, aus denen der aktuelle Ausgang entsteht; Akzent: der gewählte Stützpunkt",
  Group: "Gruppe",
  "Help: what the inputs, outputs and parameters do": "Hilfe: was die Ein-, Ausgänge und Parameter tun",
  "Documentation of this block (opens a new tab)": "Dokumentation dieses Bausteins (öffnet einen neuen Tab)",
  "Full documentation of this block": "Vollständige Dokumentation dieses Bausteins",
  "Highlighted values differ from the default. Inputs without a wire use their constant.": "Hervorgehobene Werte weichen vom Standard ab. Eingänge ohne Draht verwenden ihre Konstante.",
  "Hover over the chart: IN → OUT.": "Maus über das Diagramm: IN → OUT.",
  "Import JSON": "JSON importieren",
  "IN_MIN and IN_MAX must differ.": "IN_MIN und IN_MAX müssen verschieden sein.",
  "Inputs/outputs": "Ein-/Ausgänge",
  "My blocks": "Eigene Bausteine",
  "Invalid choice": "Ungültige Auswahl",
  "Invalid: input or output without a valid value": "Ungültig: Eingang oder Ausgang ohne gültigen Wert",
  "Junction of {net} – drag to move, double-click: automatic": "Abzweigung von {net} – ziehen zum Verschieben, Doppelklick: automatisch",
  Logic: "Logik",
  MANUAL: "HAND",
  Manual: "Hand",
  "Manual 0": "Hand 0",
  "Manual 1": "Hand 1",
  "Manual mode": "Handbetrieb",
  "Manual mode with 0 (saved)": "Handbetrieb mit 0 (wird gespeichert)",
  "Manual mode with 1 (saved)": "Handbetrieb mit 1 (wird gespeichert)",
  "Manual mode with the entered value (saved)": "Handbetrieb mit dem eingegebenen Wert (wird gespeichert)",
  "Manual mode: {ports}": "Handbetrieb: {ports}",
  "Manual value": "Handwert",
  "Manual value 1": "Handwert 1",
  Math: "Mathe",
  Mode: "Modus",
  Move: "Verschieben",
  "Move junction": "Abzweigung verschieben",
  "Move left": "Nach links",
  "Move right": "Nach rechts",
  "Move selection to another sheet": "Auswahl auf anderes Blatt verschieben",
  "Move selection to …": "Auswahl verschieben nach …",
  "Move sheet": "Blatt verschieben",
  "Move to other sheet": "Auf anderes Blatt",
  "Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)": "Nach oben/unten ziehen verschiebt die waagrechte Strecke (Pfeiltasten ↑/↓, Umschalt = 5 Raster; Doppelklick = automatisch)",
  "Move wire": "Draht verschieben",
  "Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)": "Seitlich ziehen verschiebt die senkrechte Strecke (Pfeiltasten ←/→, Umschalt = 5 Raster; Doppelklick = automatisch)",
  Name: "Name",
  "Name (empty = plan, block, output)": "Name (leer = Plan, Baustein, Ausgang)",
  "Name missing": "Name fehlt",
  Negate: "Negieren",
  new: "neu",
  New: "Neu",
  "New plan": "Neuer Plan",
  "New plans start disabled. Can be enabled after the first save.": "Neue Pläne starten deaktiviert. Nach dem ersten Speichern aktivierbar.",
  "No counterpart for this reference": "Kein Gegenstück zu diesem Verweis",
  "No description": "Keine Beschreibung",
  "No matching entity": "Keine passende Entität",
  "no name": "kein Name",
  "Not a number": "Keine Zahl",
  "Not a valid JSON file": "Keine gültige JSON-Datei",
  "Not saved": "Nicht gespeichert",
  "Note – double-click to edit": "Notiz – Doppelklick zum Bearbeiten",
  Notes: "Notizen",
  "Nothing found": "Nichts gefunden",
  "Nothing to arrange": "Nichts anzuordnen",
  "Layout was missing; arranged automatically – save to keep": "Layout fehlte; automatisch angeordnet – zum Behalten speichern",
  "Online: live values, click an output to force it, drag blocks to move them": "Online: Live-Werte, Ausgang anklicken zum Forcen, Blöcke ziehen zum Verschieben",
  "Output forced": "Ausgang geforct",
  "Output is at the manual value": "Ausgang steht auf dem Handwert",
  "Overwrite snippet “{name}”?": "Snippet „{name}“ überschreiben?",
  Parameters: "Parameter",
  Paste: "Einfügen",
  "Plan deleted": "Plan gelöscht",
  "Plan is not running – no live values": "Plan läuft nicht – keine Live-Werte",
  "Plan runs in Home Assistant": "Plan läuft in Home Assistant",
  "Plan settings": "Planeinstellungen",
  "Plan was deleted": "Plan wurde gelöscht",
  Plans: "Pläne",
  Properties: "Eigenschaften",
  "Properties (double-click, Enter)": "Eigenschaften (Doppelklick, Enter)",
  "Properties {id}": "Eigenschaften {id}",
  "Redo (Ctrl+Y)": "Wiederholen (Strg+Y)",
  Release: "Freigeben",
  "Remove force": "Force aufheben",
  "Remove input": "Eingang entfernen",
  "Remove last input": "Letzten Eingang entfernen",
  "Rename sheet": "Blatt umbenennen",
  Running: "Läuft",
  "Last working version": "Letzte lauffähige Version",
  "This version does not run – live values of the last working version": "Diese Version läuft nicht – Live-Werte der letzten lauffähigen Version",
  "This version fails, version {rev} (the last working one) runs until an edit runs.": "Diese Version wirft einen Fehler, Version {rev} (die letzte lauffähige) läuft, bis eine Änderung läuft.",
  Save: "Speichern",
  "Save (Ctrl+S)": "Speichern (Strg+S)",
  "Save first: manual mode changes the saved plan": "Erst speichern: Handbetrieb ändert den gespeicherten Plan",
  "Save selection as snippet": "Auswahl als Snippet speichern",
  "Save the plan first": "Plan zuerst speichern",
  "Saved (revision {rev})": "Gespeichert (Revision {rev})",
  "Saved (revision {rev}), {n} linked references renamed in other plans": "Gespeichert (Revision {rev}), {n} verknüpfte Verweise in anderen Plänen umbenannt",
  "Rename reference": "Verweis umbenennen",
  "Rename block": "Baustein umbenennen",
  "Timer running: {left} of {pt} left": "Timer läuft: noch {left} von {pt}",
  "Drag sideways to move this vertical segment (double-click = automatic)": "Seitlich ziehen verschiebt diese senkrechte Strecke (Doppelklick = automatisch)",
  "Only letters, digits and _": "Nur Buchstaben, Ziffern und _",
  Blocks: "Bausteine",
  "Block id already used": "Baustein-ID schon vergeben",
  "Block id (click to rename)": "Baustein-ID (klicken zum Umbenennen)",
  "Exposed outputs of this block become new HA entities after renaming.": "Veröffentlichte Ausgänge dieses Bausteins werden nach dem Umbenennen zu neuen HA-Entitäten.",
  "These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):": "Diese Verweis-Eingänge verwenden den alten Namen. Die ausgewählten mit umbenennen (andere Pläne werden beim Speichern geändert):",
  "Only this block": "Nur diesen Baustein",
  "Rename selected": "Ausgewählte umbenennen",
  "Search blocks": "Baustein suchen",
  "Search plans": "Plan suchen",
  "No plans found": "Keine Pläne gefunden",
  "Next block…": "Nächster Baustein…",
  "No block takes {type}": "Kein Baustein nimmt {type}",
  "No block for {type} matches “{text}”": "Kein Baustein für {type} passt zu „{text}“",
  "Add block": "Baustein einfügen",
  "Select blocks first": "Erst Bausteine auswählen",
  Selection: "Auswahl",
  "Sheet 1": "Blatt 1",
  "Sheet is not empty": "Blatt ist nicht leer",
  "Sheet name": "Blattname",
  "Sheet {n}": "Blatt {n}",
  "Show blocks": "Bausteine einblenden",
  "Show navigator": "Navigator einblenden",
  "Shown below the block": "Wird unter dem Baustein angezeigt",
  "Signal flow": "Signalfluss",
  "Signal flow, compact": "Signalfluss, eng",
  "Signal flow, rows": "Signalfluss, in Reihen",
  "Signal flow, wide": "Signalfluss, weit",
  "Snippet from {n} blocks – name:": "Snippet aus {n} Bausteinen – Name:",
  "Snippet “{name}”": "Snippet „{name}“",
  "Snippet “{name}” inserted – wire its inputs/outputs": "Snippet „{name}“ eingefügt – Eingänge/Ausgänge noch verdrahten",
  "Snippet “{name}” saved": "Snippet „{name}“ gespeichert",
  Start: "Starten",
  "Start plan": "Plan starten",
  Stop: "Stoppen",
  "Stop plan": "Plan stoppen",
  Stopped: "Gestoppt",
  "Switch point": "Schaltpunkt",
  "switch “… Manual” + {kind} “… Manual value”": "switch „… Hand“ + {kind} „… Handwert“",
  "Takes effect on the next save.": "Wirkt beim nächsten Speichern.",
  Text: "Text",
  "Text of the note": "Text der Notiz",
  Title: "Überschrift",
  "e.g. Outdoor temperature": "z. B. Außentemperatur",
  Area: "Bereich",
  "Area – double-click to name": "Bereich – Doppelklick zum Benennen",
  "Expand area": "Bereich ausklappen",
  "Collapse area": "Bereich einklappen",
  "collapsed area, double-click: edit": "eingeklappter Bereich, Doppelklick: bearbeiten",
  "drag at the title or border, double-click: edit": "an Überschrift oder Rand ziehen, Doppelklick: bearbeiten",
  "Drag: resize": "Ziehen: Größe ändern",
  "The last sheet cannot be deleted": "Das letzte Blatt kann nicht gelöscht werden",
  "Theme: automatic": "Design: automatisch",
  "Theme: dark": "Design: dunkel",
  "Theme: light": "Design: hell",
  "Time & edges": "Zeit & Flanken",
  "Transparency 50 % (plan visible behind)": "Transparenz 50 % (Plan dahinter sichtbar)",
  "Two inputs": "Zwei Eingänge",
  "Two outputs": "Zwei Ausgänge",
  "Undo (Ctrl+Z)": "Rückgängig (Strg+Z)",
  "Unit, e.g. °C": "Einheit, z. B. °C",
  "Unknown mode": "Unbekannter Modus",
  "Unknown port": "Unbekannter Anschluss",
  "Unknown type {type}": "Unbekannter Typ {type}",
  "no entity": "keine Entität",
  "no action": "keine Aktion",
  "No action set yet – double-click to set one": "Noch keine Aktion gesetzt – Doppelklick zum Setzen",
  "No entity chosen yet – double-click to pick one": "Noch keine Entität gewählt – Doppelklick zum Auswählen",
  Templates: "Vorlagen",
  "Snippet “{name}” inserted – pick entities for {n} marked blocks": "Snippet „{name}“ eingefügt – Entitäten für {n} markierte Bausteine wählen",
  "Unsaved changes: live values show the saved version": "Ungespeicherte Änderungen: Live-Werte zeigen den gespeicherten Stand",
  "Unsaved changes: save first": "Ungespeicherte Änderungen: erst speichern",
  "Unsaved changes: switch to edit mode and save first": "Ungespeicherte Änderungen: erst in den Bearbeiten-Modus und speichern",
  wired: "verdrahtet",
  "Zoom in": "Vergrößern",
  "Zoom out": "Verkleinern",
  "{arrow} {n} targets": "{arrow} {n} Ziele",
  "← {n} senders": "← {n} Sender",
  "Jump to": "Springen zu",
  "{a} → {b} needs a conversion block": "{a} → {b} braucht einen Umwandlungsbaustein",
  "{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).": "{id} hat keine Stundenvorhersage (weder weather.* noch ein Vorhersage-Attribut wie data, detailedHourly oder wh_period).",
  "{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.": "{id} liefert „{field}“ nur als Vorhersage, nicht als Zustand: für hours_back eine history_entity wählen oder hours_back = 0.",
  "{id}: applied (live)": "{id}: übernommen (live)",
  "{id}: applied, plan restarted": "{id}: übernommen, Plan neu gestartet",
  "{n} blocks": "{n} Bausteine",
  "{n} blocks – drag or click to insert": "{n} Bausteine – ziehen oder klicken zum Einfügen",
  "{n} forces active": "{n} Forces aktiv",
  "{n} matches": "{n} Treffer",
  "{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too": "{n} Draht/Drähte würden Blätter verbinden: erst durch Seitenverweise ersetzen oder mitverschieben",
  "{port} back to automatic": "{port} wieder Automatik",
  "{port} in manual mode": "{port} im Handbetrieb",
  "“{name}” imported – save to create it": "„{name}“ importiert – zum Anlegen speichern",
  "← no source!": "← keine Quelle!",
  "→ (unused)": "→ (unbenutzt)",
  "Show suggestions": "Vorschläge anzeigen",
  "No match – the text is used as typed": "Kein Treffer – der Text wird so übernommen",
  "No suggestions": "Keine Vorschläge",
  "Drop here for a new group": "Hier ablegen für neue Gruppe",
  "Name of the new group": "Name der neuen Gruppe",
  "“{name}” moved to {group}": "„{name}“ nach {group} verschoben",
  "Plan enabled": "Plan aktiviert",
  "Plan disabled": "Plan deaktiviert",
  Open: "Öffnen",
  Rename: "Umbenennen",
  "Plan settings…": "Plan-Einstellungen…",
  "Create copy": "Kopie erstellen",
  Disable: "Deaktivieren",
  Enable: "Aktivieren",
  Discard: "Verwerfen",
  "New plan in this group": "Neuer Plan in dieser Gruppe",
  "Rename group": "Gruppe umbenennen",
  "Import JSON…": "JSON importieren…",
  "{name} (copy)": "{name} (Kopie)",
  "Load the log again": "Log neu laden",
  Refresh: "Aktualisieren",
  "Mark as read": "Als gelesen markieren",
  "Show the full value": "Ganzen Wert anzeigen",
  "Edit and force": "Bearbeiten und forcen",
  Frozen: "Eingefroren",
  Resume: "Weiter",
  "Freeze the view so you can read it": "Ansicht einfrieren, um sie in Ruhe zu lesen",
  "Copy the value to the clipboard": "Wert in die Zwischenablage kopieren",
  "Value cut: too large to show in full": "Wert gekürzt: zu groß für die vollständige Anzeige",
  Close: "Schließen",
  "Click to select the block": "Klicken wählt den Baustein aus",
  "{n}×": "{n}×",
  "Warnings and errors since the last Home Assistant start that name an entity of this plan.": "Warnungen und Fehler seit dem letzten Home-Assistant-Start, die eine Entität dieses Plans nennen.",
  Restart: "Neustart",
  "Keep state across HA restarts (retain)": "Zustand über HA-Neustarts behalten (remanent)",
  "Continues where it stopped (time while HA is off does not count)": "Macht dort weiter, wo er stand (Zeit, in der HA aus ist, zählt nicht)",
  "Starts from scratch after a restart": "Startet nach einem Neustart von vorn",
  "Double-click: edit block type": "Doppelklick: Bausteintyp bearbeiten",
  "Save as block type…": "Als Bausteintyp speichern…",
  "Edit block type": "Bausteintyp bearbeiten",
  "A block type with this id exists": "Ein Bausteintyp mit dieser ID existiert schon",
  "Save area as block type": "Bereich als Bausteintyp speichern",
  "Block type settings": "Bausteintyp-Einstellungen",
  "Block type settings…": "Bausteintyp-Einstellungen…",
  "Shown in the library under “My blocks” and on every instance.": "Erscheint in der Bibliothek unter „Eigene Bausteine“ und auf jeder Instanz.",
  Id: "ID",
  "Cannot be changed later.": "Kann später nicht geändert werden.",
  Description: "Beschreibung",
  "Description (tooltip)": "Beschreibung (Tooltip)",
  "Replace the area with the new block": "Bereich durch den neuen Baustein ersetzen",
  "The area's input and output connections become the block's ports.": "Die Ein- und Ausgangs-Anschlüsse des Bereichs werden zu den Anschlüssen des Bausteins.",
  "Used by": "Verwendet von",
  "{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections": "{id}: Bausteine mit Entitäten, Verweisen oder Netzwerkzugriff dürfen nicht in einem Bausteintyp liegen – verdrahte sie mit seinen Anschlüssen",
  "{id}: outputs inside a block type cannot be sensors": "{id}: Ausgänge in einem Bausteintyp können keine Sensoren sein",
  "{id}: no hand values inside a block type": "{id}: keine Handwerte in einem Bausteintyp",
  "A block type needs at least one area input or output": "Ein Bausteintyp braucht mindestens einen Bereichs-Eingang oder -Ausgang",
  "Every area connection needs a name": "Jeder Bereichs-Anschluss braucht einen Namen",
  "Connection names used twice: {names}": "Doppelte Anschlussnamen: {names}",
  "Not an area": "Kein Bereich",
  "Wire {from} → {to} enters the area outside its connections": "Draht {from} → {to} führt nicht über einen Anschluss in den Bereich",
  "Wire {from} → {to} leaves the area outside its connections": "Draht {from} → {to} führt nicht über einen Anschluss aus dem Bereich",
  "Id: only letters, digits and _": "ID: nur Buchstaben, Ziffern und _",
  "Replace area with block": "Bereich durch Baustein ersetzen",
  "A block type cannot contain itself": "Ein Bausteintyp kann sich nicht selbst enthalten",
  Plan: "Plan",
  "Block type": "Bausteintyp",
  "Unknown block type {id}": "Unbekannter Bausteintyp {id}",
  "Editing block type “{name}” – saving changes {n} plans that use it": "Bausteintyp „{name}“ wird bearbeitet – Speichern ändert {n} Pläne, die ihn verwenden",
  "This change breaks:": "Diese Änderung macht ungültig:",
  "Save anyway? Plans that no longer run keep running their last working version.": "Trotzdem speichern? Pläne, die nicht mehr laufen, laufen mit ihrem letzten funktionierenden Stand weiter.",
  "Block type saved (revision {rev}), {n} plans use it": "Bausteintyp gespeichert (Revision {rev}), {n} Pläne verwenden ihn",
  "Block type saved (revision {rev})": "Bausteintyp gespeichert (Revision {rev})",
  "Block type “{name}” saved – the area is now one block, save the plan to keep it": "Bausteintyp „{name}“ gespeichert – der Bereich ist jetzt ein Baustein, Plan speichern, um das zu behalten",
  "Block type “{name}” saved – it is in the library under “My blocks”": "Bausteintyp „{name}“ gespeichert – er steht in der Bibliothek unter „Eigene Bausteine“",
  "Block type “{name}” saved": "Bausteintyp „{name}“ gespeichert",
  "“{name}” is used by {list} – remove its blocks there first": "„{name}“ wird von {list} verwendet – entferne dort zuerst seine Bausteine",
  "Delete block type “{name}” permanently?": "Bausteintyp „{name}“ endgültig löschen?",
  "Block type deleted": "Bausteintyp gelöscht",
  "Used by {n} plans": "Verwendet von {n} Plänen",
  "Delete block type": "Bausteintyp löschen",
  "A block type runs inside the plans that use it": "Ein Bausteintyp läuft in den Plänen, die ihn verwenden",
  "used by {n} plans": "in {n} Plänen verwendet",
  "used by 1 plan": "in 1 Plan verwendet",
  "Block type {id} not found": "Bausteintyp {id} nicht gefunden",
  "read-only": "nur lesen",
  "Back (Esc)": "Zurück (Esc)",
  "“{name}” imported with {n} new block types – save to create the plan": "„{name}“ importiert, mit {n} neuen Bausteintypen – speichern, um den Plan anzulegen",
  "Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.": "Bausteintyp „{name}“ ({id}) gibt es schon mit anderem Inhalt. OK: als neuen Bausteintyp „{copy}“ importieren. Abbrechen: den vorhandenen verwenden.",
  "no longer in the block type – remove the wire": "gibt es im Bausteintyp nicht mehr – Draht entfernen",
  "Used by 1 plan": "Verwendet von 1 Plan",
  "Block type saved (revision {rev}), 1 plan uses it": "Bausteintyp gespeichert (Revision {rev}), 1 Plan verwendet ihn",
  "Editing block type “{name}” – saving changes the plan that uses it": "Bausteintyp „{name}“ wird bearbeitet – Speichern ändert den Plan, der ihn verwendet",
  // console / event log
  "Event log and Home Assistant log": "Ereignisprotokoll und Home-Assistant-Log",
  Events: "Ereignisse",
  "Home Assistant log": "Home-Assistant-Log",
  "Show the new entries and follow again": "Neue Einträge zeigen und wieder mitlaufen",
  "Stop adding new entries to the list": "Keine neuen Einträge mehr zur Liste hinzufügen",
  "Resume ({n} new)": "Fortsetzen ({n} neu)",
  Pause: "Pause",
  "Delete all entries of the event log": "Alle Einträge des Ereignisprotokolls löschen",
  Clear: "Leeren",
  "All plans": "Alle Pläne",
  Entity: "Entität",
  "All entities": "Alle Entitäten",
  Kind: "Art",
  "All kinds": "Alle Arten",
  "{n} older entries – narrow the filter to see them.": "{n} ältere Einträge – Filter eingrenzen, um sie zu sehen.",
  "What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.": "Was YAAC geschrieben und geändert hat und warum (neueste zuerst). Klick auf einen Eintrag öffnet den Plan beim Baustein.",
  "No entries yet. YAAC records its writes, manual mode, force and plan changes here.": "Noch keine Einträge. YAAC protokolliert hier seine Schreibvorgänge, Handbetrieb, Forcen und Planänderungen.",
  "Click to open the plan and select the block": "Klicken, um den Plan zu öffnen und den Baustein auszuwählen",
  "Delete all entries of the event log? This cannot be undone.": "Alle Einträge des Ereignisprotokolls löschen? Das lässt sich nicht rückgängig machen.",
  on: "an",
  off: "aus",
  "{id} changed": "{id} geändert",
  "timer of {id}": "Timer von {id}",
  cycle: "Zyklus",
  "plan start": "Planstart",
  "manual mode": "Handbetrieb",
  force: "Forcen",
  "online change": "Online-Änderung",
  "page reference {id}": "Seitenverweis {id}",
  "forecast of {id}": "Prognose von {id}",
  "answer to {id}": "Antwort an {id}",
  "message to {id}": "Nachricht an {id}",
  "poll of {id}": "Abfrage von {id}",
  "answer to question {id}": "Antwort auf Frage {id}",
  "The id is made when the plan is saved.": "Die Id wird beim Speichern des Plans erzeugt.",
  "Copy URL": "URL kopieren",
  Copied: "Kopiert",
  "Anyone who knows this URL can send to the block: share it like a password.": "Wer diese URL kennt, kann an den Baustein senden: wie ein Passwort weitergeben.",
  Write: "Schreiben",
  "Blocked write": "Gesperrtes Schreiben",
  "Failed write": "Fehlgeschlagenes Schreiben",
  "Online change": "Online-Änderung",
  Saved: "Gespeichert",
  "Block error": "Bausteinfehler",
  Shelly: "Shelly",
  started: "gestartet",
  stopped: "gestoppt",
  deleted: "gelöscht",
  "now the last working version": "jetzt die letzte funktionierende Version",
  "stopped with an error": "mit Fehler gestoppt",
  "runs its last working version": "läuft mit der letzten funktionierenden Version",
  "{entity}: {change}": "{entity}: {change}",
  "{entity}: {value} not written (write protection)": "{entity}: {value} nicht geschrieben (Schreibschutz)",
  "{entity}: {value} refused: {error}": "{entity}: {value} abgelehnt: {error}",
  "{target}: manual mode off": "{target}: Handbetrieb aus",
  "{target}: manual {value}": "{target}: Hand {value}",
  "{target}: released": "{target}: freigegeben",
  "{target}: forced to {value}": "{target}: auf {value} geforct",
  "{target}: {what} changed (rev {rev})": "{target}: {what} geändert (Rev. {rev})",
  "block type {id} saved (rev {rev})": "Bausteintyp {id} gespeichert (Rev. {rev})",
  "saved (rev {rev})": "gespeichert (Rev. {rev})",
  "{target}: {error}": "{target}: {error}",
  // Python code blocks
  "A Python name, not starting with _ and not reserved": "Ein Python-Name, der nicht mit _ beginnt und nicht reserviert ist",
  "Apply with these limits": "Mit diesen Grenzen übernehmen",
  Back: "Zurück",
  "Change the limits?": "Grenzen ändern?",
  Check: "Prüfen",
  "Checking…": "Prüfe …",
  Code: "Code",
  "Code length [characters]": "Codelänge [Zeichen]",
  "Contains Python code blocks ({ids}) – read their code before you enable the plan.": "Enthält Python-Code-Bausteine ({ids}) – lies ihren Code, bevor du den Plan aktivierst.",
  "Default does not fit the type": "Standardwert passt nicht zum Typ",
  "Default value": "Standardwert",
  "Higher limits let a faulty or slow block hold up Home Assistant for longer; lower ones switch it off sooner. The checks are no sandbox.": "Höhere Grenzen lassen einen fehlerhaften oder langsamen Baustein Home Assistant länger aufhalten; niedrigere schalten ihn früher ab. Die Prüfungen sind keine Sandbox.",
  "Imports are allowed: the code runs with the full rights of Home Assistant.": "Importe sind erlaubt: der Code läuft mit allen Rechten von Home Assistant.",
  Input: "Eingang",
  Inputs: "Eingänge",
  "Inputs and outputs (each)": "Ein- und Ausgänge (je)",
  "Inputs and outputs are variables of the same name. Also available: state, dt, now, wake(seconds), log(...), math.": "Ein- und Ausgänge sind gleichnamige Variablen. Außerdem verfügbar: state, dt, now, wake(sekunden), log(...), math.",
  "Invalid value": "Ungültiger Wert",
  "JSON or YAML value, e.g. brightness_pct: 40": "JSON- oder YAML-Wert, z. B. brightness_pct: 40",
  Limits: "Grenzen",
  "Loading editor…": "Editor wird geladen …",
  "Loop iterations and calls per run": "Schleifendurchläufe und Aufrufe pro Lauf",
  "Move down": "Nach unten",
  "Move up": "Nach oben",
  "Must not be below the time per run": "Darf nicht unter der Zeit pro Lauf liegen",
  "Name used twice": "Name doppelt vergeben",
  "No problems found": "Keine Probleme gefunden",
  "Not valid JSON or YAML": "Kein gültiges JSON oder YAML",
  Output: "Ausgang",
  Outputs: "Ausgänge",
  "Python code blocks are off in the integration options: plans with this block can be saved but not started.": "Python-Code-Bausteine sind in den Integrationsoptionen aus: Pläne mit diesem Baustein lassen sich speichern, aber nicht starten.",
  "Python off": "Python aus",
  Remove: "Entfernen",
  "Reset to defaults": "Auf Standard zurücksetzen",
  "Slow runs in a row before switching off": "Langsame Läufe in Folge bis zum Abschalten",
  "Switch off at once above [ms]": "Sofort abschalten über [ms]",
  "Time per run [ms]": "Zeit pro Lauf [ms]",
  Type: "Typ",
  "Type parameter": "Typparameter",
  "Label on the block (empty = {name})": "Beschriftung am Block (leer = {name})",
  "What an invalid input value does": "Was ein ungültiger Eingangswert bewirkt",
  "default value": "Standardwert",
  "last valid value": "letzter gültiger Wert",
  "line {n}": "Zeile {n}",
  "max. {n}": "max. {n}",
  "no maximum": "kein Maximum",
  "A whole number of at least {min}": "Eine ganze Zahl ab {min}",
  "At most {n}: raise the limit under Limits for more.": "Höchstens {n}: für mehr die Grenze unter Grenzen erhöhen.",
  "run with None": "mit None ausführen",
  "skip the run (outputs invalid)": "Lauf auslassen (Ausgänge ungültig)",
  "{min} to {max}": "{min} bis {max}",
  "{n} changed": "{n} geändert",
  "{n} of {max} characters": "{n} von {max} Zeichen",
  'Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan': "Python-Code-Bausteine sind deaktiviert: schalte „Python-Code-Bausteine erlauben“ in den YAAC-Integrationsoptionen ein, um diesen Plan auszuführen",
  "Python code blocks are disabled": "Python-Code-Bausteine sind deaktiviert",
  "line {n}: import is not allowed (needs the import option)": "Zeile {n}: import ist nicht erlaubt (braucht die Import-Option)",
  "line {n}: loop limit: more than {loops} loop iterations and calls": "Zeile {n}: Schleifengrenze: mehr als {loops} Schleifendurchläufe und Aufrufe",
  "switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)": "abgeschaltet: {count} Läufe in Folge dauerten länger als {ms} ms (Plan neu starten, um ihn wieder auszuführen)",
  "switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)": "abgeschaltet: ein Lauf dauerte {took} ms, mehr als {ms} ms (Plan neu starten, um ihn wieder auszuführen)",
  "switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)": "abgeschaltet: Zeile {n}: Zeitgrenze: lief länger als {ms} ms (Plan neu starten, um ihn wieder auszuführen)",
  // random blocks
  Random: "Zufall",
  // network blocks (phase 13)
  Network: "Netzwerk",
  "import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})": "Import von '{module}' ist nicht erlaubt: Netzwerk und Prozesse nur über die Netzwerk-Bausteine ({blocks})",
  // backtest (phase 9a)
  Backtest: "Backtest",
  "Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them": "Backtest: den Plan auf dem Verlauf seiner Eingänge laufen lassen (es wird nichts geschrieben); Anschlüsse anklicken, um sie im Trend zu zeigen",
  "Backtest stopped with an error": "Backtest mit Fehler abgebrochen",
  "Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range": "Backtest bei {time} beendet: Rechenzeit von {s} s erreicht, bitte mehr Zeit oder einen kürzeren Zeitraum wählen",
  "Longest computing time of a backtest; it stops there and shows how far it got": "Längste Rechenzeit eines Backtests; er hört dort auf und zeigt, wie weit er gekommen ist",
  "max. {s} s": "max. {s} s",
  "No values recorded for {key}": "Keine Werte für {key} aufgezeichnet",
  "{key} is text or data: shown on the canvas at the cursor, not in the chart": "{key} ist Text oder Daten: wird am Cursor im Plan angezeigt, nicht im Diagramm",
  "No history: {ids}": "Kein Verlauf: {ids}",
  "Run again (current plan state)": "Erneut rechnen (aktueller Planstand)",
  "Running…": "Rechnet…",
  "Values the outputs would have written (nothing is written)": "Werte, die die Ausgänge geschrieben hätten (es wird nichts geschrieben)",
  Writes: "Schreibvorgänge",
  "The chart could not be loaded.": "Das Diagramm konnte nicht geladen werden.",
  "Click outputs or inputs on the canvas to chart them.": "Ausgänge oder Eingänge im Plan anklicken, um sie im Trend zu zeigen.",
  Time: "Zeit",
  // simulation (phase 9c)
  Simulation: "Simulation",
  BETA: "BETA",
  "Beta: still being tested, may change": "Beta: wird noch getestet, kann sich ändern",
  "Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)": "Simulation: den Plan in einer Sandbox ab den aktuellen Zuständen oder ab einem Zeitpunkt im Verlauf (in der Simulationsleiste gewählt) laufen lassen, Eingänge von Hand setzen, im Zeitraffer abspielen (es wird nichts geschrieben)",
  "Starting…": "Startet…",
  "Simulation ended": "Simulation beendet",
  "Simulation ended after 10 minutes without use": "Simulation nach 10 Minuten ohne Bedienung beendet",
  "Simulation stopped with an error": "Simulation mit Fehler angehalten",
  "No start value for {ids}: click the input to set one": "Kein Startwert für {ids}: Eingang anklicken, um einen zu setzen",
  Play: "Abspielen",
  "Step: to the next timer or input change": "Schritt: bis zum nächsten Timer oder zur nächsten Eingangsänderung",
  "Speed: {n} simulated seconds per second": "Tempo: {n} simulierte Sekunden pro Sekunde",
  "Jump ahead (clicks while a jump runs add up)": "Vorspringen (Klicks während eines Sprungs addieren sich)",
  "Simulated time still to run": "Simulierte Zeit, die noch zu rechnen ist",
  "Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)": "Eingänge folgen diesen Schreibvorgängen auf die Entität, die sie lesen; ein von Hand gesetzter Wert gilt bis zum nächsten Schreibvorgang ({n} Aktualisierungen)",
  "Until the end of the recorded history the inputs play the history": "Bis zum Ende der aufgezeichneten Historie spielen die Eingänge die Historie ab",
  "Block {block} failed at {time}: {text}": "Baustein {block} fehlgeschlagen um {time}: {text}",
  "Block errors: {n}": "Bausteinfehler: {n}",
  "Block errors in the backtest: {n}": "Bausteinfehler im Backtest: {n}",
  "+10 min": "+10 min",
  "+1 h": "+1 Std.",
  "+1 d": "+1 Tag",
  "Simulated time": "Simulierte Zeit",
  "The plan cannot keep up with this speed: the simulated time runs slower": "Der Plan kommt bei diesem Tempo nicht mit: die simulierte Zeit läuft langsamer",
  slow: "langsam",
  "End of the simulated span": "Ende des simulierten Zeitraums",
  "End the simulation": "Simulation beenden",
  "{id}: applied in the simulation (save to keep it)": "{id}: in der Simulation übernommen (speichern, um es zu behalten)",
  Set: "Setzen",
  "Set the input to 1 (true)": "Eingang auf 1 (wahr) setzen",
  "Set the input to 0 (false)": "Eingang auf 0 (falsch) setzen",
  "Set the input to this value": "Eingang auf diesen Wert setzen",
  // test signals and simulation start (phase 9d)
  "Preview over {span}": "Vorschau über {span}",
  "Signal of {id}": "Signal von {id}",
  "No signal (start value)": "Kein Signal (Startwert)",
  "No signal (history)": "Kein Signal (Verlauf)",
  "Test signals": "Testsignale",
  "Inputs follow a synthetic signal instead of their history": "Eingänge folgen einem synthetischen Signal statt ihrem Verlauf",
  "In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.": "In der Simulation folgt ein Eingang mit Signal diesem über die simulierte Zeit, gezählt ab dem Start der Simulation. Wird mit dem Plan gespeichert; der laufende Plan ignoriert es.",
  "In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.": "Im Backtest nutzt ein Eingang mit Signal dieses statt seines Verlaufs, gezählt ab dem Beginn des Zeitraums. Wird mit dem Plan gespeichert; der laufende Plan ignoriert es.",
  "The plan has no number or on/off inputs.": "Der Plan hat keine Zahlen- oder Ein/Aus-Eingänge.",
  Step: "Sprung",
  Ramp: "Rampe",
  Sine: "Sinus",
  Pulse: "Puls",
  Value: "Wert",
  From: "Von",
  To: "Auf",
  At: "Zeitpunkt",
  "Starts at": "Beginn",
  Duration: "Dauer",
  Offset: "Mittelwert",
  Amplitude: "Amplitude",
  Period: "Periode",
  Phase: "Phase",
  Low: "Tief",
  High: "Hoch",
  Width: "Breite",
  "A number is needed": "Zahl erforderlich",
  "Not available for this input": "Für diesen Eingang nicht verfügbar",
  "Between 2 s and 31 days": "Zwischen 2 s und 31 Tagen",
  "Between 0 and the period": "Zwischen 0 und der Periode",
  "Between 0 and 31 days": "Zwischen 0 und 31 Tagen",
  "At most 31 days": "Höchstens 31 Tage",
  "Step {from} → {to} at {at} s": "Sprung {from} → {to} bei {at} s",
  "Ramp {from} → {to} in {duration} s": "Rampe {from} → {to} in {duration} s",
  "Sine {offset} ± {amplitude}, period {period} s": "Sinus {offset} ± {amplitude}, Periode {period} s",
  "Pulse {low}/{high}, period {period} s": "Puls {low}/{high}, Periode {period} s",
  "Constant {value}": "Konstante {value}",
  "test signal ({kind})": "Testsignal ({kind})",
  "replayed from plan {id}": "nachgespielt aus Plan {id}",
  "forecast = the measured values (perfect forecast)": "Prognose = die gemessenen Werte (perfekte Prognose)",
  "forecast fetched at the start, not refreshed during the simulation": "Prognose beim Start abgerufen, während der Simulation nicht aktualisiert",
  "Choose a date and time": "Datum und Uhrzeit wählen",
  "The start must be in the past": "Der Start muss in der Vergangenheit liegen",
  "The start can be at most 31 days back": "Der Start darf höchstens 31 Tage zurückliegen",
  "the simulation has ended": "die Simulation ist beendet",
  "at most {n} simulations at a time": "höchstens {n} Simulationen gleichzeitig",
  "unknown simulation session": "unbekannte Simulationssitzung",
  "speed must be one of {list}": "Tempo muss eines von {list} sein",
  "jump must be between 0 and {s} s": "Sprung muss zwischen 0 und {s} s liegen",
  "{id} is not an input block": "{id} ist kein Eingangsbaustein",
  "not input blocks: {ids}": "keine Eingangsbausteine: {ids}",
  "unknown block {id}": "unbekannter Baustein {id}",
  "{key} is not an output": "{key} ist kein Ausgang",
  "{id}: ports change, restart needed": "{id}: Anschlüsse ändern sich, Neustart nötig",
  "a signal must be an object or null": "ein Signal muss ein Objekt oder null sein",
  "bad value {value} for {type}: {why}": "ungültiger Wert {value} für {type}: {why}",
  "the span is limited to 31 days": "der Zeitraum ist auf 31 Tage begrenzt",
  "the end must be after the start": "das Ende muss nach dem Start liegen",
  "the states of the running plan need a start from now": "die Zustände des laufenden Plans brauchen einen Start ab jetzt",
  "plan {id} is not running": "Plan {id} läuft nicht",
  "unknown scenario {name}": "unbekanntes Szenario {name}",
  "scenario {name}: name used twice": "Szenario {name}: Name doppelt vergeben",
  "{id}: step_s must be at least {min} s (empty = automatic)": "{id}: step_s muss mindestens {min} s sein (leer = automatisch)",
  "write-back loop on {entity}: the plan's writes feed its own inputs again and again at one instant": "Rückschreib-Schleife auf {entity}: die Schreibvorgänge des Plans speisen seine eigenen Eingänge immer wieder im selben Moment",
  "States: fresh": "Zustände: neu",
  "States: from the running plan": "Zustände: vom laufenden Plan",
  "Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now": "Bausteinzustände (Timer, Zähler, Speicher, ...) beim Start: neu oder wie im laufenden Plan gerade",
  "Only for a start from now while the plan is running": "Nur bei Start ab jetzt und laufendem Plan",
  "No start value: {ids}": "Kein Startwert: {ids}",
  "Click an input to set its value": "Eingang anklicken, um seinen Wert zu setzen",
  "Assumed inputs: {n}": "Angenommene Eingänge: {n}",
  "Inputs not fed from Home Assistant:": "Eingänge, die nicht aus Home Assistant kommen:",
  "History over": "Verlauf zu Ende",
  "The recorded history ends at {time}: the inputs hold their last value since": "Der aufgezeichnete Verlauf endet um {time}: Die Eingänge halten seitdem ihren letzten Wert",
  "Test signals applied in the simulation (save to keep them)": "Testsignale in der Simulation übernommen (speichern, um sie zu behalten)",
  "Test signals: inputs follow a step, ramp, sine or pulse instead of their history": "Testsignale: Eingänge folgen einem Sprung, einer Rampe, einem Sinus oder Puls statt ihrem Verlauf",
  Signals: "Signale",
  "Start of the simulation": "Start der Simulation",
  "Start: now": "Start: jetzt",
  "Start: history point": "Start: Zeitpunkt im Verlauf",
  "The inputs play their recorded history forward from this time": "Die Eingänge spielen ihren aufgezeichneten Verlauf ab diesem Zeitpunkt ab",
  "Start the simulation again from the chosen start": "Simulation ab dem gewählten Start neu beginnen",
  "Color {hex}": "Farbe {hex}",
  "Color from wired inputs (shown online)": "Farbe aus verdrahteten Eingängen (online sichtbar)",
  "Color mixer": "Farbmischer",
  "Pick a color": "Farbe wählen",
  "Hex code": "Hex-Code",
  live: "live",
  "All channels are wired: the color comes from the inputs.": "Alle Kanäle sind verdrahtet: Die Farbe kommt von den Eingängen.",
  "Only the unwired channels are set here; wired channels follow their wire.": "Hier werden nur die unverdrahteten Kanäle eingestellt; verdrahtete folgen ihrem Draht.",
  "Sets the constants R, G and B (0–255).": "Setzt die Konstanten R, G und B (0–255).",
  "Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).": "Setzt die Konstanten R, G, B, Kaltweiß CW, Warmweiß WW (0–255) und die Helligkeit BRI (0–100 %).",
  "Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %": "Licht: RGB {hex}, Kaltweiß {cw}, Warmweiß {ww}, Helligkeit {bri} %",
  "Approximation of the light (RGB, white channels and brightness)": "Annäherung des Lichts (RGB, Weißkanäle und Helligkeit)",
  // plan versions
  "No differences": "Keine Unterschiede",
  "Only the layout differs": "Nur das Layout ist anders",
  Wires: "Drähte",
  layout: "Layout",
  "Changed online": "Online geändert",
  "Renamed or moved": "Umbenannt oder verschoben",
  Restored: "Wiederhergestellt",
  Deleted: "Gelöscht",
  "from revision {rev}": "aus Revision {rev}",
  "{b} blocks, {w} wires, {s} sheets": "{b} Bausteine, {w} Drähte, {s} Blätter",
  Show: "Anzeigen",
  Restore: "Wiederherstellen",
  Versions: "Versionen",
  "Versions…": "Versionen…",
  "Loading…": "Wird geladen…",
  "Rev.": "Rev.",
  User: "Benutzer",
  "Type of change": "Art der Änderung",
  "Blocks / wires": "Bausteine / Drähte",
  Size: "Größe",
  "No earlier versions yet. Every save keeps the version it replaces.": "Noch keine früheren Versionen. Jedes Speichern bewahrt die Version, die es ersetzt.",
  "Restoring saves the old version as a new revision, so it can be undone.": "Wiederherstellen speichert die alte Version als neue Revision – das lässt sich rückgängig machen.",
  "Restore revision {rev} of “{name}”? It is saved as a new revision; the current version stays in the history.": "Revision {rev} von „{name}“ wiederherstellen? Sie wird als neue Revision gespeichert; die aktuelle Version bleibt im Verlauf.",
  "Revision {rev} restored as revision {next}": "Revision {rev} als Revision {next} wiederhergestellt",
  "Restore deleted plan “{name}” (revision {rev})? It comes back disabled.": "Gelöschten Plan „{name}“ (Revision {rev}) wiederherstellen? Er kommt deaktiviert zurück.",
  "Plan “{name}” restored (revision {rev})": "Plan „{name}“ wiederhergestellt (Revision {rev})",
  "Revision {rev} — read only": "Revision {rev} — schreibgeschützt",
  "Changes from this revision to the current plan": "Änderungen von dieser Revision bis zum aktuellen Plan",
  "Since then": "Seitdem",
  "Close (Esc)": "Schließen (Esc)",
  "Deleted plans": "Gelöschte Pläne",
  "Revision {rev}, deleted {time}": "Revision {rev}, gelöscht {time}",
  "Click to restore": "Klicken zum Wiederherstellen",
  Scenarios: "Szenarien",
  "Hand changes a simulation or backtest applies at their time after the start": "Handeingriffe, die eine Simulation oder ein Backtest zu ihrer Zeit nach dem Start anwendet",
  "Save the simulation as a scenario": "Simulation als Szenario speichern",
  Replace: "Ersetzen",
  "Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.": "Übernimmt die Handeingriffe der laufenden Simulation (Eingänge, Forces, Parameter, Signale) mit ihrer Zeit seit dem Start. Den Plan speichern, um das Szenario zu behalten.",
  "Start a simulation and change inputs, forces or parameters by hand to record a scenario.": "Eine Simulation starten und Eingänge, Forces oder Parameter von Hand ändern, um ein Szenario aufzuzeichnen.",
  "Scenarios of the plan": "Szenarien des Plans",
  "Delete scenario": "Szenario löschen",
  "No scenarios yet.": "Noch keine Szenarien.",
  "Scenario {n}": "Szenario {n}",
  "Enter a name": "Namen eingeben",
  "At most {n} scenarios per plan": "Höchstens {n} Szenarien pro Plan",
  "No changes": "Keine Eingriffe",
  "{n} changes within +{time}": "{n} Eingriffe innerhalb von +{time}",
  input: "Eingang",
  release: "Freigeben",
  parameters: "Parameter",
  signal: "Signal",
  answer: "Antwort",
  "Scenario: hand changes applied at their time after the start": "Szenario: Handeingriffe, die zu ihrer Zeit nach dem Start angewendet werden",
  "Scenario: none": "Szenario: keins",
  "Scenario: {name}": "Szenario: {name}",
  "Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)": "Szenario „{name}“ nur mit den ersten {n} Handeingriffen gespeichert (Plan speichern, um es zu behalten)",
  "Scenario “{name}” saved with {n} changes (save the plan to keep it)": "Szenario „{name}“ mit {n} Eingriffen gespeichert (Plan speichern, um es zu behalten)",
  "A scenario saved from this simulation misses the later hand changes": "Einem aus dieser Simulation gespeicherten Szenario fehlen die späteren Handeingriffe",
  "Only the first 1000 hand changes recorded": "Nur die ersten 1000 Handeingriffe aufgezeichnet",
  "Save the hand changes of this simulation as a scenario, delete scenarios": "Handeingriffe dieser Simulation als Szenario speichern, Szenarien löschen",
  // phones and touch
  "Properties…": "Eigenschaften…",
  "Remove from selection": "Aus Auswahl entfernen",
  "Add to selection": "Zur Auswahl hinzufügen",
  "Copy selection": "Auswahl kopieren",
  Copy: "Kopieren",
  "Duplicate selection": "Auswahl duplizieren",
  "Delete selection": "Auswahl löschen",
  "Add next block…": "Nächsten Baustein anfügen…",
  "Negate input": "Eingang negieren",
  "Select all": "Alles auswählen",
  "Select area": "Bereich auswählen",
  Fit: "Einpassen",
  Undo: "Rückgängig",
  Redo: "Wiederholen",
  "Tap an input to connect · tap the output again: next block": "Eingang antippen zum Verbinden · Ausgang nochmal antippen: nächster Baustein",
  "Tap an output to connect": "Ausgang antippen zum Verbinden",
  "Drag over the blocks to select them": "Über die Bausteine ziehen, um sie auszuwählen",
  "Fit (F) – again: whole plan or readable": "Einpassen (F) – nochmal: ganzer Plan oder lesbar",
  "View only: tap shows, drag pans": "Nur ansehen: Tippen zeigt an, Ziehen verschiebt die Ansicht",
  "Editing unlocked": "Bearbeiten entsperrt",
  Menu: "Menü",
  More: "Mehr",
  "Unlock editing": "Bearbeiten entsperren",
  "Lock editing (view only)": "Bearbeiten sperren (nur ansehen)",
  // sheets switched off
  "Switch sheet on": "Blatt einschalten",
  "Switch sheet off": "Blatt ausschalten",
  "Switch sheets on/off": "Blätter ein-/ausschalten",
  Sheets: "Blätter",
  "A switched-off sheet is stopped like a stopped plan: its blocks do not run and send nothing.": "Ein ausgeschaltetes Blatt ist gestoppt wie ein gestoppter Plan: seine Bausteine laufen nicht und senden nichts.",
  "switched off, stopped": "ausgeschaltet, gestoppt",
  "Switched off: the blocks do not run": "Ausgeschaltet: die Bausteine laufen nicht",
  "This sheet is switched off: its blocks do not run, as if the plan were stopped.": "Dieses Blatt ist ausgeschaltet: seine Bausteine laufen nicht, als wäre der Plan gestoppt.",
  "Not during a simulation or backtest: stop it first": "Nicht während einer Simulation oder eines Backtests: erst beenden",
  "Sheet switched on – save to apply it": "Blatt eingeschaltet – speichern, um es zu übernehmen",
  "Sheet switched off – save to apply it": "Blatt ausgeschaltet – speichern, um es zu übernehmen",
  "Sheet switched on (live)": "Blatt eingeschaltet (live)",
  "Sheet switched off (live)": "Blatt ausgeschaltet (live)",
  "sheet {id} switched on": "Blatt {id} eingeschaltet",
  "sheet {id} switched off": "Blatt {id} ausgeschaltet",
  "sheet switched off": "Blatt ausgeschaltet",
  "sheet switched on": "Blatt eingeschaltet",
  "Sheet switched on/off": "Blatt ein-/ausgeschaltet",
  // balcony / facade (FACADE)
  "Add windows to see the sunlit share of the glass.": "Fenster hinzufügen, um den besonnten Anteil der Scheiben zu sehen.",
  "All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.": "Alle Längen in Metern. Bezugspunkt (roter Punkt): die Innenseite der linken Wand an der Scheibe, auf dem Boden, von innen nach draußen gesehen; x läuft nach rechts. Tiefe 0 = keine Wand bzw. Decke, Wandhöhe 0 = höher als die Fenster.",
  "Balcony / facade": "Balkon / Fassade",
  "below the horizon": "unter dem Horizont",
  ceiling: "Decke",
  Date: "Datum",
  "Delete window": "Fenster löschen",
  "facade azimuth empty: preview with {az}°": "Fassaden-Azimut leer: Vorschau mit {az}°",
  facade: "Fassade",
  "from the left": "von links",
  "from the right": "von rechts",
  inside: "innen",
  left: "links",
  "Lengths must be numbers ≥ 0": "Längen müssen Zahlen ≥ 0 sein",
  "location unknown: preview for Munich": "Standort unbekannt: Vorschau für München",
  "not on the facade": "nicht auf der Fassade",
  "profile angle {p}°": "Profilwinkel {p}°",
  right: "rechts",
  "Side cut (outside right)": "Schnitt (außen rechts)",
  "Sun elevation {elev}°, azimuth {az}°": "Sonnenhöhe {elev}°, Azimut {az}°",
  sunlit: "besonnt",
  "Name of window {n}": "Name von Fenster {n}",
  "Top view (outside up)": "Draufsicht (außen oben)",
  "View from inside": "Ansicht von innen",
  "win_top must be above win_bottom": "win_top muss über win_bottom liegen",
  "Window number: the window input of the blind template": "Fensternummer: der Eingang window der Jalousie-Vorlage",
  Window: "Fenster",
  Windows: "Fenster",
  empty: "leer",
  "Balcony: ceiling and side walls": "Balkon: Decke und Seitenwände",
  none: "keine",
  "# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.": "# = der Eingang window einer Jalousie (1 = erstes, 0 = keins: die Sonne gilt als auf der Scheibe). Entfernen nummeriert die folgenden Fenster neu.",
  Settings: "Einstellungen",
  Preset: "Vorlage",
  "Unknown kind {kind}": "Unbekannte Art {kind}",
  "Settings (override)": "Einstellungen (Übersteuerung)",
  "Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.": "Leere Felder nehmen den Wert des Einstellungs-Bausteins an CFG, sonst den Standard. Ein hier gesetzter Wert gewinnt.",
  "from CFG": "aus CFG",
  "from CFG / default: {value}": "aus CFG / Standard: {value}",
  "Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.": "Leere Felder nehmen den grau angezeigten Wert: den der Vorlage, sonst den Standard. Gespeichert werden nur Abweichungen; ein am lesenden Baustein gesetzter Wert (der Eingang override einer Jalousie, eine eigene Einstellung eines Energie-Bausteins) gewinnt gegen diese Einstellungen.",
  auto: "auto",
  "Changed here": "Hier geändert",
  "Changed by the preset": "Durch die Vorlage geändert",
  Default: "Standard",
  "Show the whole description": "Ganze Beschreibung zeigen",
  Inside: "Innen",
  Top: "Draufsicht",
  Side: "Schnitt",
  Drawing: "Zeichnung",
  "DATA bundle": "DATA-Bündel",
  "e.g. sun_shading": "z. B. sonnenschutz",
  "Replace with jump mark": "Durch Sprungmarke ersetzen",
  "{src}.{port} → sheet {sheet}": "{src}.{port} → Blatt {sheet}",
  "{src}.{port} from sheet {sheet}": "{src}.{port} von Blatt {sheet}",
  "Replace cross-sheet wires by jump marks": "Blattübergreifende Leitungen durch Sprungmarken ersetzen",
  "Wire jump mark again": "Sprungmarke wieder verdrahten",
  "Not a jump mark": "Keine Sprungmarke",
  "The jump mark has no wired source": "Die Sprungmarke hat keine verdrahtete Quelle",
  "The targets are on other sheets: move them to the sheet of the source first": "Die Ziele liegen auf anderen Blättern: zuerst auf das Blatt der Quelle verschieben",
  "Wire jump mark": "Sprungmarke verdrahten",
  "Page references": "Seitenverweise",
  "Jump marks": "Sprungmarken",
  "{n} wire(s) would connect sheets. Replace them with jump marks?": "{n} Draht/Drähte würden Blätter verbinden. Durch Sprungmarken ersetzen?",
  "{id}: jump mark without a name": "{id}: Sprungmarke ohne Namen",
  "jump mark {name} has more than one source: {ids}": "Sprungmarke {name} hat mehr als eine Quelle: {ids}",
  "{id}: jump mark {name} has no source in this plan": "{id}: Sprungmarke {name} hat keine Quelle in diesem Plan",
  "{id}: jump mark {name} is {a}, its source is {b}": "{id}: Sprungmarke {name} ist {a}, ihre Quelle ist {b}",
  "DATA with named values (e.g. from a Bundle block), drawn in its own colour": "DATA mit benannten Werten (z. B. von einem Bündeln-Block), in eigener Farbe gezeichnet",
  "At least one blind is needed.": "Mindestens eine Jalousie ist nötig.",
  "At most {n} blinds.": "Höchstens {n} Jalousien.",
  "Blind {n}: name with letters and digits, starting with a letter (up to 20).": "Jalousie {n}: Name aus Buchstaben und Ziffern, beginnend mit einem Buchstaben (bis 20 Zeichen).",
  "Blind {n}: the name {name} is used twice.": "Jalousie {n}: der Name {name} kommt doppelt vor.",
  "Blind {n}: window must be a whole number from 0.": "Jalousie {n}: Fenster muss eine ganze Zahl ab 0 sein.",
  "Unknown text key {key}.": "Unbekannter Text-Schlüssel {key}.",
  "The text key {key} is used twice.": "Der Text-Schlüssel {key} kommt doppelt vor.",
  Door: "Tür",
  "Own settings (JSON)": "Eigene Einstellungen (JSON)",
  "Window number in the facade block, 0 = no glass geometry": "Fensternummer im Fassaden-Baustein, 0 = keine Glasgeometrie",
  "The door input blocks this blind": "Der Türeingang sperrt diese Jalousie",
  "Own settings: a JSON object, e.g. pos_shade: 20": "Eigene Einstellungen: ein JSON-Objekt, z. B. pos_shade: 20",
  Blind: "Jalousie",
  Blinds: "Jalousien",
  "Own texts": "Eigene Texte",
  Profiles: "Profile",
  Profile: "Profil",
  Setting: "Einstellung",
  "Max. hours": "Max. Stunden",
  "Profile index (input profile)": "Profilindex (Eingang profile)",
  "Hours until a manual profile falls back to the automatic one, 0 = unlimited": "Stunden, bis ein manuelles Profil auf das automatische zurückfällt, 0 = unbegrenzt",
  "No profiles: only the base settings apply.": "Keine Profile: es gelten nur die Grundeinstellungen.",
  "The profiles are not a valid list; fix them in the field below.": "Die Profile sind keine gültige Liste; bitte im Feld darunter korrigieren.",
  "At most {n} profiles.": "Höchstens {n} Profile.",
  "Profile {n}: a name of 1 to 30 characters.": "Profil {n}: ein Name mit 1 bis 30 Zeichen.",
  "Profile {n}: the name {name} is used twice.": "Profil {n}: der Name {name} kommt doppelt vor.",
  "Profile {n}: max_h from 0 to {max} hours (0 = unlimited).": "Profil {n}: max_h von 0 bis {max} Stunden (0 = unbegrenzt).",
  "Profile {n}: {problem}": "Profil {n}: {problem}",
  "{key} is not a setting of the blinds.": "{key} ist keine Einstellung der Jalousien.",
  "{key}: true or false": "{key}: wahr oder falsch",
  "{key}: one of {list}": "{key}: einer von {list}",
  "{key}: a text": "{key}: ein Text",
  "{key}: a number from {lo} to {hi}": "{key}: eine Zahl von {lo} bis {hi}",
  "The texts are not valid; fix them in the field below.": "Die Texte sind ungültig; bitte im Feld darunter korrigieren.",
  "No own texts: the built-in texts of the language are used.": "Keine eigenen Texte: es gelten die eingebauten Texte der Sprache.",
  "Text (placeholders in curly braces are filled in)": "Text (Platzhalter in geschweiften Klammern werden gefüllt)",
  "The blinds are not a valid list; fix them in the field below.": "Die Jalousien sind keine gültige Liste; bitte im Feld darunter korrigieren.",
  "One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.": "Eine Zeile je Jalousie. Der Name steckt im Status (pos_<name>, why_<name>); die Reihenfolge ist die im Baustein.",
  "Blinds demo…": "Jalousie-Demo…",
  "Blinds demo": "Jalousie-Demo",
  "Blinds demo: a simulated day of the blind automation": "Jalousie-Demo: ein simulierter Tag der Jalousie-Automatik",
  "This plan has no BLINDS block": "Dieser Plan hat keinen BLINDS-Baustein",
  "Runs this block on a simulated day (the plan as saved in the editor; apply changes first).": "Lässt diesen Baustein einen simulierten Tag laufen (der Plan, wie er im Editor steht; Änderungen vorher übernehmen).",
  "Save the plan first: real devices are driven through its outputs": "Plan zuerst speichern: echte Geräte werden über seine Ausgänge angesteuert",
  "The height or slats of this blind reach more than one cover: the demo cannot tell which one to drive": "Höhe oder Lamellen dieser Jalousie erreichen mehr als ein Cover: die Demo kann nicht entscheiden, welches sie fahren soll",
  "No cover entity found behind the status of this blind": "Hinter dem Status dieser Jalousie wurde keine Cover-Entität gefunden",
  "No slats output (OUT_REAL, cover: tilt) found": "Kein Lamellen-Ausgang (OUT_REAL, cover: tilt) gefunden",
  "No position output (OUT_REAL on a cover) found": "Kein Positions-Ausgang (OUT_REAL auf einem Cover) gefunden",
  "Only up to 60×: the motor cannot follow faster": "Nur bis 60×: schneller kann der Motor nicht folgen",
  "{n}° from the left": "{n}° von links",
  "{n}° from the right": "{n}° von rechts",
  "Sun on the sky arc": "Sonne auf dem Himmelsbogen",
  "facade {az}°": "Fassade {az}°",
  "Compass with facade and sun": "Kompass mit Fassade und Sonne",
  "Side section with blind and sun ray": "Seitenschnitt mit Jalousie und Sonnenstrahl",
  outside: "außen",
  "the safety time of 30 minutes ended": "die Sicherheitszeit von 30 Minuten ist abgelaufen",
  "the connection was closed": "die Verbindung wurde geschlossen",
  "Home Assistant stopped": "Home Assistant wurde beendet",
  "YAAC was unloaded": "YAAC wurde entladen",
  "the wind guard wants the blind up": "der Windwächter will die Jalousie oben",
  "Real devices": "Echte Geräte",
  "Drive real slats": "Echte Lamellen ansteuern",
  "Drive real height too": "Auch echte Höhe ansteuern",
  "The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.": "Der laufende Plan schreibt nicht auf dieses Cover, solange die Demo es ansteuert. Position und Lamellen werden zurückgesetzt, wenn du stoppst, das Fenster schließt oder nach 30 Minuten.",
  "Time left: {time}": "Restzeit: {time}",
  "Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.": "Aus: nur die Simulation bewegt sich. Lamellenänderungen gehen höchstens alle 5 Sekunden an das Cover.",
  "The demo of the real devices ended: {reason}. The covers were set back.": "Die Demo der echten Geräte ist beendet: {reason}. Die Covers wurden zurückgesetzt.",
  "No blinds block": "Kein BLINDS-Baustein",
  "The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).": "Die Jalousie-Automatik des Plans läuft über einen simulierten Tag (es wird nichts geschrieben, außer du schaltest echte Geräte ein).",
  "The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.": "Der Eingang env des BLINDS-Bausteins muss aus einem PACK-Baustein kommen (wie in der Jalousie-Vorlage), damit die Demo Sonne und Wetter einspeisen kann.",
  "These values come from blocks the demo cannot change over the day: {keys}": "Diese Werte kommen aus Bausteinen, die die Demo über den Tag nicht ändern kann: {keys}",
  "Location unknown: the sun is calculated for Munich.": "Standort unbekannt: die Sonne wird für München berechnet.",
  Sun: "Sonne",
  Elevation: "Höhe",
  Azimuth: "Azimut",
  "on the facade: {side}": "auf der Fassade: {side}",
  "From above": "Von oben",
  "Side section": "Seitenschnitt",
  "No direct sun on the facade": "Keine direkte Sonne auf der Fassade",
  "Profile angle": "Profilwinkel",
  Slats: "Lamellen",
  "cut-off": "Abschaltwinkel",
  "sun blocked": "Sonne gesperrt",
  "sun passes": "Sonne kommt durch",
  "sunlit glass": "besonnte Scheibe",
  Day: "Tag",
  Weather: "Wetter",
  "Sunny, hot": "Sonnig, heiß",
  Cloudy: "Bewölkt",
  "Someone at home": "Jemand zu Hause",
  "30 °C maximum, clear sky": "30 °C Höchsttemperatur, klarer Himmel",
  "17 °C maximum, a fifth of the sunshine": "17 °C Höchsttemperatur, ein Fünftel der Sonne",
  "Time of day": "Uhrzeit",
  "Go to": "Springen",
  Timeline: "Zeitleiste",
  Speed: "Geschwindigkeit",
  "a day in {time}": "ein Tag in {time}",
  "runs at {speed}×": "läuft mit {speed}×",
  Shading: "Beschattung",
  Privacy: "Sichtschutz",
  "Wind guard": "Windwächter",
  Height: "Höhe",
  moving: "fährt",
  "Travel time": "Fahrzeit",
  "Travel time (s)": "Fahrzeit (s)",
  "blinds demo": "Jalousie-Demo",
  "blinds demo started": "Jalousie-Demo gestartet",
  "blinds demo ended": "Jalousie-Demo beendet",
  "{entity}: {value} not written (a blinds demo drives the cover)": "{entity}: {value} nicht geschrieben (eine Jalousie-Demo steuert das Cover)",
  "{entity}: {change} (set back after the blinds demo)": "{entity}: {change} (nach der Jalousie-Demo zurückgesetzt)",
  "All up / down": "Alle hoch / runter",
  Position: "Position",
  "Shade now": "Jetzt beschatten",
  "Sun protection off": "Sonnenschutz aus",
  Lock: "Sperre",
  "Wind protection": "Windschutz",
  "Frost protection": "Frostschutz",
  "Rain protection": "Regenschutz",
  "Central offset": "Zentraloffset",
  "Central mode": "Zentralmodus",
  "End manual pauses": "Handpausen beenden",
  "Window type": "Fenstertyp",
  "Fills the own settings with the values of a window type": "Füllt die eigenen Einstellungen mit den Werten eines Fenstertyps",
  "Choose…": "Wählen…",
  "Advanced ({n})": "Erweitert ({n})",
  "Basic only": "Nur Einfaches",
  "Advanced parameters are rarely needed; one with a value always shows.": "Erweiterte Parameter braucht man selten; einer mit einem Wert wird immer gezeigt.",
  "Simple mode: only the essential settings show.": "Einfach-Modus: nur die wesentlichen Einstellungen werden gezeigt.",
  "empty = vertical wall (90)": "leer = senkrechte Wand (90)",
  running: "läuft",
  error: "Fehler",
  missing: "fehlt",
  "not running": "läuft nicht",
  "no state active": "kein Zustand aktiv",
  "Sort by this column": "Nach dieser Spalte sortieren",
  "The targets are not a valid list; fix them in the field below.": "Die Ziele sind keine gültige Liste; korrigiere sie im Feld darunter.",
  "Filter: name, room, plan, sheet, type": "Filter: Name, Raum, Plan, Blatt, Typ",
  "Plan group": "Plangruppe",
  "All groups": "Alle Gruppen",
  Function: "Funktion",
  "All functions": "Alle Funktionen",
  "Not linked yet": "Noch nicht verknüpft",
  "Running plans only": "Nur laufende Pläne",
  "Jump to block": "Zum Baustein springen",
  "Pull neighbours along": "Nachbarpunkte mitziehen",
  "Raising a point lifts the points left of it, lowering drops the points right of it": "Anheben zieht die Punkte links mit hoch, Absenken die Punkte rechts mit runter",
  "Raising a point lifts the points right of it, lowering drops the points left of it": "Anheben zieht die Punkte rechts mit hoch, Absenken die Punkte links mit runter",
  "The target changes are not saved and will be lost. Jump anyway?": "Die Änderungen an den Zielen sind nicht gespeichert und gehen verloren. Trotzdem springen?",
  All: "Alle",
  None: "Keine",
  Invert: "Umkehren",
  "Remove missing links": "Fehlende Verknüpfungen entfernen",
  Reload: "Neu laden",
  "{n} of {total} selected": "{n} von {total} ausgewählt",
  "How many of the selected blocks support each function": "Wie viele der gewählten Bausteine jede Funktion unterstützen",
  Room: "Raum",
  Sheet: "Blatt",
  Functions: "Funktionen",
  Status: "Status",
  "Also in": "Auch in",
  "No compatible blocks found.": "Keine passenden Bausteine gefunden.",
  "Not saved yet: {added} added, {removed} removed.": "Noch nicht gespeichert: {added} hinzugefügt, {removed} entfernt.",
  Targets: "Ziele",
  "The plans of the targets are not changed; only this plan is saved. Commands run once in every running target, states reach a target again whenever its plan starts.": "Die Pläne der Ziele werden nicht geändert; nur dieser Plan wird gespeichert. Befehle laufen einmal in jedem laufenden Ziel, Zustände erreichen ein Ziel bei jedem Start seines Plans erneut.",
  "Central control": "Zentralsteuerung",
  "Click: open the central block": "Klick: Zentralbaustein öffnen",
  "Chosen manually": "Manuell gewählt",
  Calendar: "Kalender",
  "Time period": "Zeitraum",
  Presence: "Anwesenheit",
  "Distance of the residents": "Entfernung der Bewohner",
  "Sleep time": "Schlafenszeit",
  tomorrow: "morgen",
  "{source}, until {when}": "{source}, bis {when}",
  "{source}, until you go back to automatic": "{source}, bis Sie zur Automatik zurückkehren",
  "since {when}": "seit {when}",
  "Until automatic": "Bis Automatik",
  "2 hours": "2 Stunden",
  "Until tonight": "Bis heute Abend",
  "Until tomorrow morning": "Bis morgen früh",
  "Until I switch back": "Bis ich zurückschalte",
  "Until this time": "Bis zu diesem Zeitpunkt",
  "Choose a date and time in the future": "Datum und Uhrzeit in der Zukunft wählen",
  "No house mode found. Add a HOUSE_MODE block with the Home Assistant select.": "Kein Hausmodus gefunden. Fügen Sie einen HOUSE_MODE-Baustein mit der Home-Assistant-Auswahl hinzu.",
  "Back to automatic": "Zurück zur Automatik",
  "{mode} for how long?": "{mode} für wie lange?",
  "The title is empty.": "Der Titel ist leer.",
  "Start or end is not a valid date.": "Beginn oder Ende ist kein gültiges Datum.",
  "The end must be after the start.": "Das Ende muss nach dem Beginn liegen.",
  "Recurring events are changed in Home Assistant.": "Serientermine werden in Home Assistant geändert.",
  "This event has no id and cannot be changed.": "Dieser Termin hat keine Kennung und kann nicht geändert werden.",
  "This calendar is read-only.": "Dieser Kalender ist schreibgeschützt.",
  "all day until {day}": "ganztägig bis {day}",
  "all day": "ganztägig",
  "Choose a calendar first.": "Zuerst einen Kalender wählen.",
  "Next {n} days": "Nächste {n} Tage",
  "Add event": "Termin hinzufügen",
  "This calendar cannot create events.": "Dieser Kalender kann keine Termine anlegen.",
  "No events in this period.": "Keine Termine in diesem Zeitraum.",
  "Delete?": "Löschen?",
  "All day": "Ganztägig",
  "Last day": "Letzter Tag",
  End: "Ende",
  "Save event": "Termin speichern",
  "Create event": "Termin anlegen",
  "A base scene sends no claims; its lamp entries are ignored.": "Eine Basisszene sendet keine Ansprüche; ihre Lampeneinträge werden ignoriert.",
  "A lamp that is not in a scene is left as it is; Off switches it off. A change at a lamp is learned into the active scene (badge “learned”).": "Eine Lampe, die nicht in einer Szene steht, bleibt unverändert; „Aus“ schaltet sie aus. Eine Änderung an einer Lampe wird in die aktive Szene gelernt (Marke „gelernt“).",
  "Apply current lamp state": "Aktuellen Lampenzustand übernehmen",
  "Automatic scene per house mode": "Automatikszene je Hausmodus",
  Away: "Abwesend",
  "Back to the editor": "Zurück zum Editor",
  "Base (no claim)": "Basis (kein Anspruch)",
  Brightness: "Helligkeit",
  "Click a cell to edit the level of the lamp in that scene.": "Zelle anklicken, um den Pegel der Lampe in dieser Szene zu bearbeiten.",
  Colour: "Farbe",
  "Colour temperature of all points": "Farbtemperatur aller Punkte",
  Curve: "Kurve",
  "Curve, {n} points": "Kurve, {n} Punkte",
  "Edit as text": "Als Text bearbeiten",
  "Edit the scenes as JSON or YAML text": "Die Szenen als JSON- oder YAML-Text bearbeiten",
  "Edit the scenes in the fields below.": "Die Szenen in den Feldern unten bearbeiten.",
  "Fade down": "Abblenden",
  "Fade up": "Aufblenden",
  Guests: "Gäste",
  "House mode {mode}: 0 or an automatic scene": "Hausmodus {mode}: 0 oder eine Automatikszene",
  Hue: "Farbton",
  "Hue / saturation": "Farbton / Sättigung",
  "Learned from a change at the lamp": "Aus einer Änderung an der Lampe gelernt",
  Level: "Pegel",
  "No LAMP blocks among the targets yet; link them above.": "Noch keine LAMP-Bausteine unter den Zielen; oben verknüpfen.",
  "None (lamp colour)": "Keine (Lampenfarbe)",
  "Not in scene": "Nicht in Szene",
  Off: "Aus",
  Present: "Anwesend",
  Priority: "Priorität",
  "Priority (empty: default of the kind)": "Priorität (leer: Standard der Art)",
  "Remove scene": "Szene entfernen",
  Saturation: "Sättigung",
  Scene: "Szene",
  "Scene name": "Szenenname",
  "Scene {n}": "Szene {n}",
  Scenes: "Szenen",
  Sleeping: "Schlafen",
  "Take the lamp's current state into this cell": "Aktuellen Zustand der Lampe in diese Zelle übernehmen",
  "The lamp is not touched by this scene.": "Die Lampe wird von dieser Szene nicht angefasst.",
  "The lamp's state is not available (no entity or unavailable)": "Der Zustand der Lampe ist nicht verfügbar (keine Entität oder nicht erreichbar)",
  "The scene switches the lamp off.": "Die Szene schaltet die Lampe aus.",
  "The scenes are not a valid list; fix them in the field below.": "Die Szenen sind keine gültige Liste; im Feld unten korrigieren.",
  "This lamp is not among the targets": "Diese Lampe gehört nicht zu den Zielen",
  Vacation: "Urlaub",
  "White (colour temperature)": "Weiß (Farbtemperatur)",
  "lamp default": "Lampenstandard",
  learned: "gelernt",
  "x: minutes after the start, y: brightness in %. Linear between the points.": "x: Minuten nach dem Start, y: Helligkeit in %. Linear zwischen den Punkten.",
  "{n} scenes, {m} lamps": "{n} Szenen, {m} Lampen",
  "{where}: a curve needs 2..20 points": "{where}: eine Kurve braucht 2..20 Punkte",
  "{where}: brightness must be 0..100": "{where}: Helligkeit muss 0..100 sein",
  "{where}: colour temperature must be 1000..12000 K": "{where}: Farbtemperatur muss 1000..12000 K sein",
  "{where}: curve minutes must rise from 0": "{where}: Kurvenminuten müssen ab 0 ansteigen",
  "{where}: fade times must be >= 0": "{where}: Überblendzeiten müssen >= 0 sein",
  "{where}: hue 0..360 and saturation 0..100 expected": "{where}: Farbton 0..360 und Sättigung 0..100 erwartet",
  "{where}: id {id} is used twice": "{where}: Id {id} ist doppelt vergeben",
  "{where}: one colour only": "{where}: nur eine Farbe",
  "{where}: red, green, blue 0..255 expected": "{where}: Rot, Grün, Blau 0..255 erwartet",
  "{where}: the id must be a whole number >= 1": "{where}: die Id muss eine ganze Zahl >= 1 sein",
  "{where}: the priority must be a number": "{where}: die Priorität muss eine Zahl sein",
  "{where}: unknown kind": "{where}: unbekannte Art",
  "Changes are written to the calendar at once. A local calendar (Home Assistant integration Local Calendar) can be edited here; calendars that do not support writing are read-only.": "Änderungen werden sofort in den Kalender geschrieben. Ein lokaler Kalender (Home-Assistant-Integration Local Calendar) lässt sich hier bearbeiten; Kalender ohne Schreibunterstützung sind schreibgeschützt.",
  "Reset all learned": "Alle gelernten zurücksetzen",
  "Reset learned": "Gelerntes zurücksetzen",
  "Drop all learned levels of this block": "Alle gelernten Werte dieses Bausteins verwerfen",
  "Drop the learned level; the scene's own level is used again": "Den gelernten Wert verwerfen; der eigene Wert der Szene gilt wieder",
  "Points: minutes, brightness and colour of each curve point": "Punkte: Minuten, Helligkeit und Farbe jedes Kurvenpunkts",
  Minutes: "Minuten"
};
let w = "en";
function We(i) {
  const e = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", n = e !== w;
  return w = e, n;
}
function Ve() {
  return w;
}
function d(i, e) {
  const n = w === "de" ? Te[i] ?? i : i;
  return e ? n.replace(/\{(\w+)\}/g, (t, s) => s in e ? String(e[s]) : t) : n;
}
function Ie() {
  return w === "de" ? "de-DE" : "en-US";
}
function Ce(i) {
  const e = {};
  for (const n of Object.values(i.i18n ?? {}))
    for (const [t, s] of Object.entries(n.params ?? {})) {
      const a = i.blocks.find((r) => r.id === t);
      if (a)
        for (const r of Object.keys(s)) (e[t] ?? (e[t] = {}))[r] = a.params[r];
    }
  return e;
}
function je(i, e = w) {
  return i.map((n) => {
    if (!n.i18n) return n;
    const t = n.i18n.en ?? {
      name: n.name,
      desc: n.desc,
      comments: Object.fromEntries(n.blocks.filter((l) => l.comment).map((l) => [l.id, l.comment])),
      expose: Object.fromEntries(
        n.blocks.filter((l) => l.expose && Object.keys(l.expose).length).map((l) => [l.id, Object.values(l.expose)[0].name ?? ""])
      ),
      params: Ce(n)
    }, s = e === "en" ? void 0 : n.i18n[e], a = { ...t.comments, ...(s == null ? void 0 : s.comments) ?? {} }, r = { ...t.expose, ...(s == null ? void 0 : s.expose) ?? {} }, h = (l) => {
      var u, p;
      const c = { ...(u = t.params) == null ? void 0 : u[l.id], ...(p = s == null ? void 0 : s.params) == null ? void 0 : p[l.id] };
      return Object.keys(c).length ? { ...l, params: { ...l.params, ...c } } : l;
    }, o = (l) => {
      if (!l.expose || !r[l.id]) return l;
      const c = Object.fromEntries(Object.entries(l.expose).map(([u, p]) => [u, { ...p, name: r[l.id] }]));
      return { ...l, expose: c };
    };
    return {
      ...n,
      name: (s == null ? void 0 : s.name) || t.name || n.name,
      desc: (s == null ? void 0 : s.desc) || t.desc,
      blocks: n.blocks.map((l) => h(o(a[l.id] ? { ...l, comment: a[l.id] } : l))),
      i18n: { ...n.i18n, en: t }
    };
  });
}
function Ge(i, e = w) {
  return i.map((n) => {
    var a, r;
    const t = ((a = n.i18n) == null ? void 0 : a.en) ?? { title: n.title, desc: n.desc, port_desc: n.port_desc }, s = e === "en" || (r = n.i18n) == null ? void 0 : r[e];
    return {
      ...n,
      title: (s == null ? void 0 : s.title) || t.title,
      desc: (s == null ? void 0 : s.desc) || t.desc,
      port_desc: { ...t.port_desc, ...(s == null ? void 0 : s.port_desc) ?? {} },
      i18n: { ...n.i18n, en: t },
      ...n.schemas ? { schemas: xe(n.schemas, e) } : {}
    };
  });
}
function xe(i, e) {
  return Object.fromEntries(
    Object.entries(i).map(([n, t]) => {
      var h, o;
      const s = ((h = t.i18n) == null ? void 0 : h.en) ?? t.texts, a = e === "en" || (o = t.i18n) == null ? void 0 : o[e], r = a ? {
        ...s,
        ...a,
        groups: { ...s.groups, ...a.groups },
        presets: { ...s.presets, ...a.presets },
        fields: { ...s.fields, ...a.fields }
      } : s;
      return [n, { ...t, texts: r, i18n: { ...t.i18n, en: s } }];
    })
  );
}
const He = [
  // simulation and backtest (yaac/sim/*, yaac/replay)
  [/^the simulation has ended$/, () => d("the simulation has ended")],
  [/^at most (?<n>\d+) simulations at a time$/, (i) => d("at most {n} simulations at a time", i)],
  [/^the start must be in the past$/, () => d("The start must be in the past")],
  [/^the start can be at most 31 days back$/, () => d("The start can be at most 31 days back")],
  [/^unknown simulation session$/, () => d("unknown simulation session")],
  [/^simulation is closed$/, () => d("the simulation has ended")],
  [/^speed must be one of (?<list>[\d, ]+)$/, (i) => d("speed must be one of {list}", i)],
  [/^jump must be between 0 and (?<s>\d+) s$/, (i) => d("jump must be between 0 and {s} s", i)],
  [/^(?<id>\S+) is not an input block$/, (i) => d("{id} is not an input block", i)],
  [/^not input blocks: (?<ids>.+)$/, (i) => d("not input blocks: {ids}", i)],
  [/^unknown block (?<id>\S+)$/, (i) => d("unknown block {id}", i)],
  [/^(?<key>\S+) is not an output$/, (i) => d("{key} is not an output", i)],
  [/^(?<id>\S+): ports change, restart needed$/, (i) => d("{id}: ports change, restart needed", i)],
  [/^a signal must be an object or null$/, () => d("a signal must be an object or null")],
  [/^bad value (?<value>.+) for (?<type>\w+): (?<why>.*)$/, (i) => d("bad value {value} for {type}: {why}", i)],
  [/^replay span is limited to 31 days$/, () => d("the span is limited to 31 days")],
  [/^t1 must be after t0$/, () => d("the end must be after the start")],
  [/^the states of the running plan need a start from now$/, () => d("the states of the running plan need a start from now")],
  [/^plan (?<id>\S+) is not running$/, (i) => d("plan {id} is not running", i)],
  [/^unknown scenario (?<name>.+)$/, (i) => d("unknown scenario {name}", i)],
  [/^scenario (?<name>.+): name used twice$/, (i) => d("scenario {name}: name used twice", i)],
  [/^block '(?<id>[^']+)': step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (i) => d("{id}: step_s must be at least {min} s (empty = automatic)", i)],
  [/^(?<id>\S+): step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (i) => d("{id}: step_s must be at least {min} s (empty = automatic)", i)],
  [
    /^write-back loop on (?<entity>\S+)$/,
    (i) => d("write-back loop on {entity}: the plan's writes feed its own inputs again and again at one instant", i)
  ],
  [
    /^Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan$/,
    () => d('Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan')
  ],
  [/^Python code blocks are disabled$/, () => d("Python code blocks are disabled")],
  // jump marks (engine/jumps.py)
  [/^block '(?<id>[^']+)': jump mark without a name$/, (i) => d("{id}: jump mark without a name", i)],
  [/^jump mark '(?<name>[^']+)' has more than one source: (?<ids>.+)$/, (i) => d("jump mark {name} has more than one source: {ids}", i)],
  [/^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' has no source in this plan$/, (i) => d("{id}: jump mark {name} has no source in this plan", i)],
  [
    /^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' is (?<a>\w+), its source is (?<b>\w+)$/,
    (i) => d("{id}: jump mark {name} is {a}, its source is {b}", i)
  ],
  [/^line (?<n>\d+): import is not allowed \(needs the import option\)$/, (i) => d("line {n}: import is not allowed (needs the import option)", i)],
  [
    /^line (?<n>\d+): import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (i) => `${d("line {n}", i)}: ${d("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", i)}`
  ],
  [
    /^import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (i) => d("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", i)
  ],
  [/^line (?<n>\d+): loop limit: more than (?<loops>\d+) loop iterations and calls$/, (i) => d("line {n}: loop limit: more than {loops} loop iterations and calls", i)],
  [
    /^switched off: (?<count>\d+) executions in a row took more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => d("switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)", i)
  ],
  [
    /^switched off: one execution took (?<took>\d+) ms, more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => d("switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)", i)
  ],
  [
    /^switched off: line (?<n>\d+): time limit: ran longer than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => d("switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)", i)
  ]
];
function Je(i) {
  if (w === "en") return i;
  for (const [e, n] of He) {
    const t = e.exec(i);
    if (t) return n(t.groups ?? {});
  }
  return i;
}
export {
  m as A,
  z as E,
  Le as a,
  Fe as b,
  Je as c,
  Ke as d,
  Ve as e,
  Ge as f,
  je as g,
  H as i,
  Ue as j,
  Ie as l,
  Ne as n,
  Ze as r,
  We as s,
  d as t,
  Oe as w
};
