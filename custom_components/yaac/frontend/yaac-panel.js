/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Mt = globalThis, Kt = Mt.ShadowRoot && (Mt.ShadyCSS === void 0 || Mt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Wt = Symbol(), ae = /* @__PURE__ */ new WeakMap();
let Re = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== Wt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Kt && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = ae.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && ae.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const ui = (n) => new Re(typeof n == "string" ? n : n + "", void 0, Wt), it = (n, ...t) => {
  const e = n.length === 1 ? n[0] : t.reduce((i, s, o) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[o + 1], n[0]);
  return new Re(e, n, Wt);
}, pi = (n, t) => {
  if (Kt) n.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), s = Mt.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = e.cssText, n.appendChild(i);
  }
}, ce = Kt ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return ui(e);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: fi, defineProperty: yi, getOwnPropertyDescriptor: mi, getOwnPropertyNames: gi, getOwnPropertySymbols: vi, getPrototypeOf: bi } = Object, D = globalThis, le = D.trustedTypes, $i = le ? le.emptyScript : "", zt = D.reactiveElementPolyfillSupport, dt = (n, t) => n, St = { toAttribute(n, t) {
  switch (t) {
    case Boolean:
      n = n ? $i : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, t) {
  let e = n;
  switch (t) {
    case Boolean:
      e = n !== null;
      break;
    case Number:
      e = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(n);
      } catch {
        e = null;
      }
  }
  return e;
} }, qt = (n, t) => !fi(n, t), de = { attribute: !0, type: String, converter: St, reflect: !1, useDefault: !1, hasChanged: qt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), D.litPropertyMetadata ?? (D.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Q = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = de) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(t, i, e);
      s !== void 0 && yi(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: s, set: o } = mi(this.prototype, t) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: s, set(r) {
      const a = s == null ? void 0 : s.call(this);
      o == null || o.call(this, r), this.requestUpdate(t, a, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? de;
  }
  static _$Ei() {
    if (this.hasOwnProperty(dt("elementProperties"))) return;
    const t = bi(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(dt("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(dt("properties"))) {
      const e = this.properties, i = [...gi(e), ...vi(e)];
      for (const s of i) this.createProperty(s, e[s]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [i, s] of e) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, i] of this.elementProperties) {
      const s = this._$Eu(e, i);
      s !== void 0 && this._$Eh.set(s, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const s of i) e.unshift(ce(s));
    } else t !== void 0 && e.push(ce(t));
    return e;
  }
  static _$Eu(t, e) {
    const i = e.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const i of e.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return pi(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostConnected) == null ? void 0 : i.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostDisconnected) == null ? void 0 : i.call(e);
    });
  }
  attributeChangedCallback(t, e, i) {
    this._$AK(t, i);
  }
  _$ET(t, e) {
    var o;
    const i = this.constructor.elementProperties.get(t), s = this.constructor._$Eu(t, i);
    if (s !== void 0 && i.reflect === !0) {
      const r = (((o = i.converter) == null ? void 0 : o.toAttribute) !== void 0 ? i.converter : St).toAttribute(e, i.type);
      this._$Em = t, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const i = this.constructor, s = i._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = i.getPropertyOptions(s), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : St;
      this._$Em = s;
      const l = c.fromAttribute(e, a.type);
      this[s] = l ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, s = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (s === !1 && (o = this[t]), i ?? (i = a.getPropertyOptions(t)), !((i.hasChanged ?? qt)(o, e) || i.useDefault && i.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: s, wrapped: o }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, r ?? e ?? this[t]), o !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), s === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, r] of s) {
        const { wrapped: a } = r, c = this[o];
        a !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, r, c);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (i = this._$EO) == null || i.forEach((s) => {
        var o;
        return (o = s.hostUpdate) == null ? void 0 : o.call(s);
      }), this.update(e)) : this._$EM();
    } catch (s) {
      throw t = !1, this._$EM(), s;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var s;
      return (s = i.hostUpdated) == null ? void 0 : s.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
Q.elementStyles = [], Q.shadowRootOptions = { mode: "open" }, Q[dt("elementProperties")] = /* @__PURE__ */ new Map(), Q[dt("finalized")] = /* @__PURE__ */ new Map(), zt == null || zt({ ReactiveElement: Q }), (D.reactiveElementVersions ?? (D.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ht = globalThis, he = (n) => n, Ot = ht.trustedTypes, ue = Ot ? Ot.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, De = "$lit$", U = `lit$${Math.random().toFixed(9).slice(2)}$`, Ie = "?" + U, xi = `<${Ie}>`, X = document, yt = () => X.createComment(""), mt = (n) => n === null || typeof n != "object" && typeof n != "function", Gt = Array.isArray, ki = (n) => Gt(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Nt = `[ 	
\f\r]`, rt = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, pe = /-->/g, fe = />/g, W = RegExp(`>|${Nt}(?:([^\\s"'>=/]+)(${Nt}*=${Nt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ye = /'/g, me = /"/g, Ve = /^(?:script|style|textarea|title)$/i, Fe = (n) => (t, ...e) => ({ _$litType$: n, strings: t, values: e }), m = Fe(1), v = Fe(2), N = Symbol.for("lit-noChange"), $ = Symbol.for("lit-nothing"), ge = /* @__PURE__ */ new WeakMap(), G = X.createTreeWalker(X, 129);
function Ke(n, t) {
  if (!Gt(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ue !== void 0 ? ue.createHTML(t) : t;
}
const wi = (n, t) => {
  const e = n.length - 1, i = [];
  let s, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = rt;
  for (let a = 0; a < e; a++) {
    const c = n[a];
    let l, h, d = -1, p = 0;
    for (; p < c.length && (r.lastIndex = p, h = r.exec(c), h !== null); ) p = r.lastIndex, r === rt ? h[1] === "!--" ? r = pe : h[1] !== void 0 ? r = fe : h[2] !== void 0 ? (Ve.test(h[2]) && (s = RegExp("</" + h[2], "g")), r = W) : h[3] !== void 0 && (r = W) : r === W ? h[0] === ">" ? (r = s ?? rt, d = -1) : h[1] === void 0 ? d = -2 : (d = r.lastIndex - h[2].length, l = h[1], r = h[3] === void 0 ? W : h[3] === '"' ? me : ye) : r === me || r === ye ? r = W : r === pe || r === fe ? r = rt : (r = W, s = void 0);
    const u = r === W && n[a + 1].startsWith("/>") ? " " : "";
    o += r === rt ? c + xi : d >= 0 ? (i.push(l), c.slice(0, d) + De + c.slice(d) + U + u) : c + U + (d === -2 ? a : u);
  }
  return [Ke(n, o + (n[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class gt {
  constructor({ strings: t, _$litType$: e }, i) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, c = this.parts, [l, h] = wi(t, e);
    if (this.el = gt.createElement(l, i), G.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (s = G.nextNode()) !== null && c.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const d of s.getAttributeNames()) if (d.endsWith(De)) {
          const p = h[r++], u = s.getAttribute(d).split(U), f = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: f[2], strings: u, ctor: f[1] === "." ? Mi : f[1] === "?" ? Ei : f[1] === "@" ? Ai : Ht }), s.removeAttribute(d);
        } else d.startsWith(U) && (c.push({ type: 6, index: o }), s.removeAttribute(d));
        if (Ve.test(s.tagName)) {
          const d = s.textContent.split(U), p = d.length - 1;
          if (p > 0) {
            s.textContent = Ot ? Ot.emptyScript : "";
            for (let u = 0; u < p; u++) s.append(d[u], yt()), G.nextNode(), c.push({ type: 2, index: ++o });
            s.append(d[p], yt());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Ie) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = s.data.indexOf(U, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += U.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const i = X.createElement("template");
    return i.innerHTML = t, i;
  }
}
function tt(n, t, e = n, i) {
  var r, a;
  if (t === N) return t;
  let s = i !== void 0 ? (r = e._$Co) == null ? void 0 : r[i] : e._$Cl;
  const o = mt(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), o === void 0 ? s = void 0 : (s = new o(n), s._$AT(n, e, i)), i !== void 0 ? (e._$Co ?? (e._$Co = []))[i] = s : e._$Cl = s), s !== void 0 && (t = tt(n, s._$AS(n, t.values), s, i)), t;
}
let _i = class {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: i } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? X).importNode(e, !0);
    G.currentNode = s;
    let o = G.nextNode(), r = 0, a = 0, c = i[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let l;
        c.type === 2 ? l = new st(o, o.nextSibling, this, t) : c.type === 1 ? l = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (l = new Si(o, this, t)), this._$AV.push(l), c = i[++a];
      }
      r !== (c == null ? void 0 : c.index) && (o = G.nextNode(), r++);
    }
    return G.currentNode = X, s;
  }
  p(t) {
    let e = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, e), e += i.strings.length - 2) : i._$AI(t[e])), e++;
  }
};
class st {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, i, s) {
    this.type = 2, this._$AH = $, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = tt(this, t, e), mt(t) ? t === $ || t == null || t === "" ? (this._$AH !== $ && this._$AR(), this._$AH = $) : t !== this._$AH && t !== N && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : ki(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== $ && mt(this._$AH) ? this._$AA.nextSibling.data = t : this.T(X.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: i } = t, s = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = gt.createElement(Ke(i.h, i.h[0]), this.options)), i);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(e);
    else {
      const r = new _i(s, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = ge.get(t.strings);
    return e === void 0 && ge.set(t.strings, e = new gt(t)), e;
  }
  k(t) {
    Gt(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, s = 0;
    for (const o of t) s === e.length ? e.push(i = new st(this.O(yt()), this.O(yt()), this, this.options)) : i = e[s], i._$AI(o), s++;
    s < e.length && (this._$AR(i && i._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = he(t).nextSibling;
      he(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class Ht {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, i, s, o) {
    this.type = 1, this._$AH = $, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = o, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = $;
  }
  _$AI(t, e = this, i, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = tt(this, t, e, 0), r = !mt(t) || t !== this._$AH && t !== N, r && (this._$AH = t);
    else {
      const a = t;
      let c, l;
      for (t = o[0], c = 0; c < o.length - 1; c++) l = tt(this, a[i + c], e, c), l === N && (l = this._$AH[c]), r || (r = !mt(l) || l !== this._$AH[c]), l === $ ? t = $ : t !== $ && (t += (l ?? "") + o[c + 1]), this._$AH[c] = l;
    }
    r && !s && this.j(t);
  }
  j(t) {
    t === $ ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Mi extends Ht {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === $ ? void 0 : t;
  }
}
class Ei extends Ht {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== $);
  }
}
class Ai extends Ht {
  constructor(t, e, i, s, o) {
    super(t, e, i, s, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = tt(this, t, e, 0) ?? $) === N) return;
    const i = this._$AH, s = t === $ && i !== $ || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, o = t !== $ && (i === $ || s);
    s && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Si {
  constructor(t, e, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    tt(this, t);
  }
}
const Oi = { I: st }, Tt = ht.litHtmlPolyfillSupport;
Tt == null || Tt(gt, st), (ht.litHtmlVersions ?? (ht.litHtmlVersions = [])).push("3.3.3");
const Ci = (n, t, e) => {
  const i = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = i._$litPart$;
  if (s === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    i._$litPart$ = s = new st(t.insertBefore(yt(), o), o, void 0, e ?? {});
  }
  return s._$AI(n), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const J = globalThis;
let z = class extends Q {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ci(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return N;
  }
};
var Ue;
z._$litElement$ = !0, z.finalized = !0, (Ue = J.litElementHydrateSupport) == null || Ue.call(J, { LitElement: z });
const jt = J.litElementPolyfillSupport;
jt == null || jt({ LitElement: z });
(J.litElementVersions ?? (J.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Pi = { attribute: !0, type: String, converter: St, reflect: !1, hasChanged: qt }, Hi = (n = Pi, t, e) => {
  const { kind: i, metadata: s } = e;
  let o = globalThis.litPropertyMetadata.get(s);
  if (o === void 0 && globalThis.litPropertyMetadata.set(s, o = /* @__PURE__ */ new Map()), i === "setter" && ((n = Object.create(n)).wrapped = !0), o.set(e.name, n), i === "accessor") {
    const { name: r } = e;
    return { set(a) {
      const c = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(r, c, n, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(r, void 0, n, a), a;
    } };
  }
  if (i === "setter") {
    const { name: r } = e;
    return function(a) {
      const c = this[r];
      t.call(this, a), this.requestUpdate(r, c, n, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function _(n) {
  return (t, e) => typeof e == "object" ? Hi(n, t, e) : ((i, s, o) => {
    const r = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, i), r ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(n, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function k(n) {
  return _({ ...n, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Li = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function zi(n, t) {
  return (e, i, s) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(n)) ?? null;
    };
    return Li(e, i, { get() {
      return o(this);
    } });
  };
}
class Et extends Error {
  constructor(t, e, i = []) {
    super(e), this.code = t, this.errors = i;
  }
}
class Ni {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const i = e;
      throw new Et(i.code ?? "unknown", i.message ?? String(e), i.errors ?? []);
    }
  }
  catalog() {
    return this.ws({ type: "yaac/blocks/catalog" });
  }
  listPlans() {
    return this.ws({ type: "yaac/plans/list" });
  }
  async getPlan(t) {
    return (await this.ws({ type: "yaac/plans/get", plan_id: t })).plan;
  }
  savePlan(t, e) {
    return this.ws({ type: "yaac/plans/save", plan: t, rev: e || null });
  }
  async deletePlan(t) {
    await this.ws({ type: "yaac/plans/delete", plan_id: t });
  }
  enablePlan(t, e) {
    return this.ws({ type: "yaac/plans/enable", plan_id: t, enabled: e });
  }
  async subscribeLive(t, e) {
    if (!this.hass.connection) throw new Et("unsupported", "Keine Websocket-Verbindung");
    try {
      const i = await this.hass.connection.subscribeMessage(e, { type: "yaac/live/subscribe", plan_id: t });
      return () => void Promise.resolve(i()).catch(() => {
      });
    } catch (i) {
      const s = i;
      throw new Et(s.code ?? "unknown", s.message ?? String(i));
    }
  }
  force(t, e, i, s) {
    return this.ws({ type: "yaac/force", plan_id: t, block_id: e, port: i, value: s });
  }
  tune(t, e, i, s) {
    return this.ws({ type: "yaac/tune", plan_id: t, block_id: e, rev: s, ...i });
  }
  hand(t, e, i, s) {
    return this.ws({ type: "yaac/hand", plan_id: t, block_id: e, port: i, ...s });
  }
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ti = { CHILD: 2 }, We = (n) => (...t) => ({ _$litDirective$: n, values: t });
let qe = class {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, e, i) {
    this._$Ct = t, this._$AM = e, this._$Ci = i;
  }
  _$AS(t, e) {
    return this.update(t, e);
  }
  update(t, e) {
    return this.render(...e);
  }
};
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ji = {}, ve = We(class extends qe {
  constructor() {
    super(...arguments), this.ot = ji;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((i, s) => i === this.ot[s])) return N;
    } else if (this.ot === t) return N;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Bi } = Oi, be = (n) => n, $e = () => document.createComment(""), at = (n, t, e) => {
  var o;
  const i = n._$AA.parentNode, s = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const r = i.insertBefore($e(), s), a = i.insertBefore($e(), s);
    e = new Bi(r, a, n, n.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, c = a !== n;
    if (c) {
      let l;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (l = n._$AU) !== a._$AU && e._$AP(l);
    }
    if (r !== s || c) {
      let l = e._$AA;
      for (; l !== r; ) {
        const h = be(l).nextSibling;
        be(i).insertBefore(l, s), l = h;
      }
    }
  }
  return e;
}, q = (n, t, e = n) => (n._$AI(t, e), n), Ui = {}, Ri = (n, t = Ui) => n._$AH = t, Di = (n) => n._$AH, Bt = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xe = (n, t, e) => {
  const i = /* @__PURE__ */ new Map();
  for (let s = t; s <= e; s++) i.set(n[s], s);
  return i;
}, ke = We(class extends qe {
  constructor(n) {
    if (super(n), n.type !== Ti.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(n, t, e) {
    let i;
    e === void 0 ? e = t : t !== void 0 && (i = t);
    const s = [], o = [];
    let r = 0;
    for (const a of n) s[r] = i ? i(a, r) : r, o[r] = e(a, r), r++;
    return { values: o, keys: s };
  }
  render(n, t, e) {
    return this.dt(n, t, e).values;
  }
  update(n, [t, e, i]) {
    const s = Di(n), { values: o, keys: r } = this.dt(t, e, i);
    if (!Array.isArray(s)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), c = [];
    let l, h, d = 0, p = s.length - 1, u = 0, f = o.length - 1;
    for (; d <= p && u <= f; ) if (s[d] === null) d++;
    else if (s[p] === null) p--;
    else if (a[d] === r[u]) c[u] = q(s[d], o[u]), d++, u++;
    else if (a[p] === r[f]) c[f] = q(s[p], o[f]), p--, f--;
    else if (a[d] === r[f]) c[f] = q(s[d], o[f]), at(n, c[f + 1], s[d]), d++, f--;
    else if (a[p] === r[u]) c[u] = q(s[p], o[u]), at(n, s[d], s[p]), p--, u++;
    else if (l === void 0 && (l = xe(r, u, f), h = xe(a, d, p)), l.has(a[d])) if (l.has(a[p])) {
      const y = h.get(r[u]), g = y !== void 0 ? s[y] : null;
      if (g === null) {
        const b = at(n, s[d]);
        q(b, o[u]), c[u] = b;
      } else c[u] = q(g, o[u]), at(n, s[d], g), s[y] = null;
      u++;
    } else Bt(s[p]), p--;
    else Bt(s[d]), d++;
    for (; u <= f; ) {
      const y = at(n, c[f + 1]);
      q(y, o[u]), c[u++] = y;
    }
    for (; d <= p; ) {
      const y = s[d++];
      y !== null && Bt(y);
    }
    return this.ut = r, Ri(n, c), N;
  }
}), Y = 24, ut = 16, Ii = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Vi = {
  // edges: level change with arrow on the edge
  R_TRIG: { main: "M1 13H11V3H23", thin: "M9 9.5 11 7l2 2.5" },
  F_TRIG: { main: "M1 3H11V13H23", thin: "M9 6.5 11 9l2-2.5" },
  // timers: input trace on top (thin), output trace below
  TON: { thin: "M1 6H5V1H17V6H23", main: "M1 15H10V10H17V15H23" },
  TOF: { thin: "M1 6H5V1H12V6H23", main: "M1 15H5V10H19V15H23" },
  TP: { thin: "M1 6H5V1H8V6H14V1H16V6H23", main: "M1 15H5V10H11V15H14V10H20V15H23" },
  // analog
  RAMP: { axes: !0, main: "M3 13H7L16 4H23" },
  FORECAST: { axes: !0, main: "M3 11C6 6 9 6 12 9S18 12 23 6", thin: "M12 1V15M3 8.5H23" },
  PT1: { axes: !0, main: "M3 14C6 6 10 4 23 3.5" },
  PID: { axes: !0, main: "M3 14C5 2 8 1.5 10.5 5.5S15 7 23 5.5", thin: "M3 5.5H23" },
  HYST: { axes: !0, main: "M3 12H15V4H22M22 4H10V12", thin: "M13.6 9.2 15 7.4l1.4 1.8M8.6 6.8 10 8.6l1.4-1.8" },
  SCALE: { axes: !0, main: "M4 12.5 21 3.5", thin: "M4 12.5V15M21 3.5V15M2 12.5H4M2 3.5H21" },
  LIMIT: { axes: !0, main: "M3 12H8L15 4H23", thin: "M3 4H23M3 12H23" },
  // selection switch: two inputs, lever to the output
  SEL: { main: "M1 4H7l9 4H23", thin: "M1 8H7M1 12H7" }
};
function Lt(n) {
  return Vi[n];
}
const Z = "n_inputs";
function Fi(n, t = "") {
  return { id: n, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const M = 10, T = 20, R = 20, we = 80;
function C(n, t = M) {
  return Math.round(n / t) * t;
}
function Ct(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const i = t[Z];
  return typeof i == "number" && Number.isInteger(i) ? Math.min(Math.max(i, e.min), e.max) : e.min;
}
function F(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, Ct(n, t))) : n.inputs : {};
}
const Ge = 14, Je = "NOTE", Ze = 10, Ki = 14, Wi = 6.4;
function qi(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return C(Math.min(800, Math.max(80, t)), M);
}
function Xe(n, t) {
  const e = Math.max(4, Math.floor((t - 2 * Ze) / Wi)), i = [];
  for (const s of (n ?? "").split(/\r?\n/)) {
    let o = "";
    for (const r of s.split(/\s+/).filter(Boolean)) {
      let a = r;
      for (; a.length > e; )
        o && i.push(o), i.push(a.slice(0, e)), a = a.slice(e), o = "";
      o ? o.length + 1 + a.length <= e ? o += ` ${a}` : (i.push(o), o = a) : o = a;
    }
    i.push(o);
  }
  return i;
}
function Qe(n, t) {
  const e = qi(n), i = t ? Xe(t, e).length : 1;
  return { w: e, h: C(i * Ki + 2 * Ze, M) };
}
function et(n, t = {}, e) {
  if (!n) return { w: we, h: T + R };
  if (n.type === Je) return Qe(t, e);
  const i = F(n, t), s = Math.max(Object.keys(i).length, Object.keys(n.outputs).length, 1), o = Math.max(0, ...Object.keys(i).map((c) => c.length)) + Math.max(0, ...Object.keys(n.outputs).map((c) => c.length)), r = Lt(n.type) ? Y + 8 : 0;
  return { w: Math.max(we, C(o * 7 + 30 + r, M * 2)), h: T + s * R + (n.variadic ? Ge : 0) };
}
function Gi(n) {
  const { w: t, h: e } = et(n), i = (a) => a.length ? Math.max(...a.map((c) => c.length)) * 6.2 + 8 : 0, s = i(Object.keys(n.inputs)), o = t - i(Object.keys(n.outputs)), r = Math.max(1, Math.min(1.6, (o - s - 8) / Y, (e - T - 8) / ut));
  return { x: (s + o) / 2, y: (T + e) / 2, scale: r };
}
function _e(n, t) {
  const { w: e, h: i } = et(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: i };
}
function P(n, t) {
  if (!t) return [];
  const { w: e } = et(t, n.params), i = [];
  return Object.keys(F(t, n.params)).forEach(
    (s, o) => i.push({ name: s, x: n.x, y: n.y + T + o * R + R / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (s, o) => i.push({ name: s, x: n.x + e, y: n.y + T + o * R + R / 2, dir: "out" })
  ), i;
}
function Ye(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const s = C((n.x + t.x) / 2);
    return [n, { x: s, y: n.y }, { x: s, y: t.y }, t];
  }
  const i = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: i }, { x: t.x - e, y: i }, { x: t.x - e, y: t.y }, t];
}
function Me(n, t) {
  const e = Math.round(t.c);
  (n.get(e) ?? n.set(e, []).get(e)).push(t);
}
function Ee(n, t, e, i, s) {
  const o = n.get(Math.round(t));
  return !!(o != null && o.some((r) => r.net !== s && r.lo < i - 0.5 && e < r.hi - 0.5));
}
const Ae = [0, M, -M, 2 * M, -2 * M, 3 * M, -3 * M, 4 * M, -4 * M];
function Ji(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Zi(n, t = 15) {
  const e = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), s = new Array(n.length), o = /* @__PURE__ */ new Map();
  n.forEach((a, c) => {
    Ji(a.a, a.b, t) && (o.get(a.net) ?? o.set(a.net, []).get(a.net)).push(c);
  });
  const r = (a, c) => {
    for (let l = 0; l < a.length - 1; l++) {
      const [h, d] = [a[l], a[l + 1]];
      h.x === d.x ? Me(e, { c: h.x, lo: Math.min(h.y, d.y), hi: Math.max(h.y, d.y), net: c }) : Me(i, { c: h.y, lo: Math.min(h.x, d.x), hi: Math.max(h.x, d.x), net: c });
    }
  };
  for (const [a, c] of o) {
    const l = n[c[0]].a, h = Math.min(...c.map((x) => n[x].b.x)), d = c.map((x) => n[x].b.y), p = Math.min(l.y, ...d), u = Math.max(l.y, ...d), f = l.x + t / 2, y = h - t / 2, g = c.map((x) => n[x].x).find((x) => x !== void 0);
    let b;
    if (g !== void 0)
      b = Math.min(Math.max(g, f), y);
    else {
      const x = C((l.x + h) / 2);
      b = Ae.map((A) => x + A).find((A) => A > f && A < y && !Ee(e, A, p, u, a)) ?? x;
    }
    for (const x of c)
      s[x] = Pt([l, { x: b, y: l.y }, { x: b, y: n[x].b.y }, n[x].b]), r(s[x], a);
  }
  return n.forEach(({ a, b: c, net: l }, h) => {
    if (s[h]) return;
    const d = Pt(Ye(a, c, t));
    if (d.length === 6) {
      const p = Math.min(d[2].x, d[3].x), u = Math.max(d[2].x, d[3].x), f = Ae.map((y) => d[2].y + y).find((y) => !Ee(i, y, p, u, l));
      f !== void 0 && (d[2] = { x: d[2].x, y: f }, d[3] = { x: d[3].x, y: f });
    }
    s[h] = d, r(d, l);
  }), { routes: s, junctions: Xi(n.map((a) => a.net), s) };
}
function Xi(n, t) {
  const e = /* @__PURE__ */ new Map();
  n.forEach((s, o) => (e.get(s) ?? e.set(s, []).get(s)).push(t[o]));
  const i = [];
  for (const [s, o] of e) {
    if (o.length < 2) continue;
    const r = [];
    for (const c of o) for (let l = 0; l < c.length - 1; l++) r.push([c[l], c[l + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const l of c.slice(1, -1)) {
        const h = `${l.x},${l.y}`;
        if (a.has(h)) continue;
        a.add(h);
        const d = /* @__PURE__ */ new Set();
        for (const [p, u] of r)
          if (p.x === u.x && Math.abs(p.x - l.x) < 0.5) {
            const f = Math.min(p.y, u.y), y = Math.max(p.y, u.y);
            l.y >= f - 0.5 && l.y <= y + 0.5 && (f < l.y - 0.5 && d.add("u"), y > l.y + 0.5 && d.add("d"));
          } else if (p.y === u.y && Math.abs(p.y - l.y) < 0.5) {
            const f = Math.min(p.x, u.x), y = Math.max(p.x, u.x);
            l.x >= f - 0.5 && l.x <= y + 0.5 && (f < l.x - 0.5 && d.add("l"), y > l.x + 0.5 && d.add("r"));
          }
        d.size >= 3 && i.push({ x: l.x, y: l.y, net: s });
      }
  }
  return i;
}
function Se(n, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let i = 0; i < t.length - 1; i++) {
    const [s, o] = [t[i], t[i + 1]], r = {
      x: Math.min(Math.max(n.x, Math.min(s.x, o.x)), Math.max(s.x, o.x)),
      y: Math.min(Math.max(n.y, Math.min(s.y, o.y)), Math.max(s.y, o.y))
    }, a = Math.hypot(n.x - r.x, n.y - r.y);
    a < e.d && (e = { d: a, q: r });
  }
  return e;
}
function Pt(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const Jt = 5, ti = 6;
function Qi(n, t = Jt, e = ti) {
  const i = [], s = (o) => {
    let r = 0, a = i.length;
    for (; r < a; ) {
      const c = r + a >> 1;
      i[c].x <= o ? r = c + 1 : a = c;
    }
    return r;
  };
  for (const { pts: o, net: r } of n)
    for (let a = 0; a < o.length - 1; a++) {
      const [c, l] = [o[a], o[a + 1]];
      c.x === l.x && i.push({ x: c.x, y1: Math.min(c.y, l.y), y2: Math.max(c.y, l.y), net: r });
    }
  return i.sort((o, r) => o.x - r.x), n.map(
    ({ pts: o, net: r }) => o.slice(0, -1).map((a, c) => {
      const l = o[c + 1];
      if (a.y !== l.y) return [];
      const h = Math.min(a.x, l.x) + e + t, d = Math.max(a.x, l.x) - e - t, p = [];
      for (let u = s(h); u < i.length && i[u].x < d; u++) {
        const f = i[u];
        f.net !== r && a.y > f.y1 + 1 && a.y < f.y2 - 1 && p.push(f.x);
      }
      return p.sort((u, f) => l.x > a.x ? u - f : f - u), p.filter((u, f) => f === 0 || Math.abs(u - p[f - 1]) > 2 * t);
    })
  );
}
function Oe(n, t = ti, e, i = Jt) {
  const s = Pt(n);
  if (s.length < 2) return "";
  let o = `M${s[0].x} ${s[0].y}`;
  const r = (c) => {
    const l = e == null ? void 0 : e[c];
    if (!(l != null && l.length)) return;
    const [h, d] = [s[c], s[c + 1]], p = Math.sign(d.x - h.x);
    for (const u of l) o += `L${u - p * i} ${h.y}A${i} ${i} 0 0 ${p > 0 ? 1 : 0} ${u + p * i} ${h.y}`;
  };
  for (let c = 1; c < s.length - 1; c++) {
    r(c - 1);
    const [l, h, d] = [s[c - 1], s[c], s[c + 1]], p = Math.hypot(h.x - l.x, h.y - l.y), u = Math.hypot(d.x - h.x, d.y - h.y), f = Math.min(t, p / 2, u / 2);
    if (f <= 0 || l.x === h.x && h.x === d.x || l.y === h.y && h.y === d.y) {
      o += `L${h.x} ${h.y}`;
      continue;
    }
    const y = h.x - Math.sign(h.x - l.x) * f, g = h.y - Math.sign(h.y - l.y) * f, b = h.x + Math.sign(d.x - h.x) * f, x = h.y + Math.sign(d.y - h.y) * f;
    o += `L${y} ${g}Q${h.x} ${h.y} ${b} ${x}`;
  }
  r(s.length - 2);
  const a = s[s.length - 1];
  return `${o}L${a.x} ${a.y}`;
}
function Yi(n, t, e = Jt) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const i = Pt(n);
  let s = "";
  return t.forEach((o, r) => {
    const [a, c] = [i[r], i[r + 1]];
    if (!(o != null && o.length) || !a || !c) return;
    const l = Math.sign(c.x - a.x);
    for (const h of o) s += `M${h - l * e} ${a.y}A${e} ${e} 0 0 ${l > 0 ? 1 : 0} ${h + l * e} ${a.y}`;
  }), s;
}
function Ce(n, t, e, i) {
  return { x: Math.min(n, e), y: Math.min(t, i), w: Math.abs(e - n), h: Math.abs(i - t) };
}
function ts(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
function ei(n, t, e, i, s = 1) {
  const o = Lt(n);
  if (!o) return "";
  const r = t - Y * s / 2, a = e - ut * s / 2;
  return v`<g class="glyph" transform="translate(${r} ${a}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${i}">
    ${o.axes ? v`<path class="axes" d=${Ii} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? v`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${i} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function es(n, t = 26) {
  if (!Lt(n)) return "";
  const e = t * ut / Y;
  return v`<svg width=${t} height=${e} viewBox="-1 -1 ${Y + 2} ${ut + 2}" aria-hidden="true">
    ${ei(n, Y / 2, ut / 2, "currentColor")}</svg>`;
}
function Ut(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class is {
  constructor(t, e) {
    this.catalog = e, this.version = 0, this.listeners = /* @__PURE__ */ new Set(), this.plan = structuredClone(t);
  }
  onChange(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
  changed() {
    this.version++;
    for (const t of this.listeners) t();
  }
  block(t) {
    return this.plan.blocks.find((e) => e.id === t);
  }
  /** New unique id like ``ton3`` for the given block type. */
  newId(t, e = /* @__PURE__ */ new Set()) {
    const i = t.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((r) => r.id), ...e]);
    let o = 1;
    for (; s.has(`${i}${o}`); ) o++;
    return `${i}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, i, s) {
    if (!this.catalog.get(t)) throw new Error(`unknown block type ${t}`);
    return { id: this.newId(t, s), type: t, x: e, y: i, params: {} };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => ts(t, _e(e, this.catalog.get(e.type)))).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let i = 1 / 0, s = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const c = _e(a, this.catalog.get(a.type));
      i = Math.min(i, c.x), s = Math.min(s, c.y), o = Math.max(o, c.x + c.w), r = Math.max(r, c.y + c.h);
    }
    return { x: i, y: s, w: o - i, h: r - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
class ii {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = "Bausteine hinzufügen";
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((i) => i.id));
    t.plan.blocks = t.plan.blocks.filter((i) => !e.has(i.id)), t.plan.wires = t.plan.wires.filter((i) => !this.wires.some((s) => I(s, i)));
  }
}
class ss {
  constructor(t) {
    this.ids = t, this.label = "Bausteine löschen", this.removed = [], this.removedWires = [];
  }
  do(t) {
    const e = new Set(this.ids);
    this.removed = [], this.removedWires = [], t.plan.blocks.forEach((i, s) => e.has(i.id) && this.removed.push({ index: s, block: i })), t.plan.wires.forEach(
      (i, s) => (e.has(i.from[0]) || e.has(i.to[0])) && this.removedWires.push({ index: s, wire: i })
    ), t.plan.blocks = t.plan.blocks.filter((i) => !e.has(i.id)), t.plan.wires = t.plan.wires.filter((i) => !e.has(i.from[0]) && !e.has(i.to[0]));
  }
  undo(t) {
    for (const { index: e, block: i } of this.removed) t.plan.blocks.splice(e, 0, i);
    for (const { index: e, wire: i } of this.removedWires) t.plan.wires.splice(e, 0, i);
  }
}
class Pe {
  constructor(t, e, i) {
    this.ids = t, this.dx = e, this.dy = i, this.label = "Verschieben";
  }
  shift(t, e, i) {
    const s = new Set(this.ids);
    for (const o of t.plan.blocks)
      s.has(o.id) && (o.x += e, o.y += i);
  }
  do(t) {
    this.shift(t, this.dx, this.dy);
  }
  undo(t) {
    this.shift(t, -this.dx, -this.dy);
  }
}
function I(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class ns {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [];
  }
  run(t) {
    t.do(this.model), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.model.changed();
  }
  undo() {
    const t = this.done.pop();
    return t ? (t.undo(this.model), this.undone.push(t), this.model.changed(), !0) : !1;
  }
  redo() {
    const t = this.undone.pop();
    return t ? (t.do(this.model), this.done.push(t), this.model.changed(), !0) : !1;
  }
  get canUndo() {
    return this.done.length > 0;
  }
  get canRedo() {
    return this.undone.length > 0;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1);
  }
}
function os(n, t) {
  return n === t || n === "INT" && t === "REAL";
}
function pt(n, t, e, i) {
  const s = n.block(t), o = s && n.catalog.get(s.type);
  return i === "in" ? s && F(o, s.params)[e] : o == null ? void 0 : o.outputs[e];
}
function ct(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function vt(n) {
  return `${n[0]}.${n[1]}`;
}
function rs(n, t) {
  var e;
  return (e = n.plan.wires.find((i) => vt(i.from) === t && i.x !== void 0)) == null ? void 0 : e.x;
}
function si(n, t, e) {
  return n.plan.wires.find((i) => i.to[0] === t && i.to[1] === e);
}
function as(n, t, e, i) {
  const s = /* @__PURE__ */ new Map();
  for (const a of n.plan.wires)
    a.delay || i && I(a, i) || (s.get(a.from[0]) ?? s.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...s.get(a) ?? []));
  }
  return !1;
}
function Rt(n, t, e, i) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? "Zwei Eingänge" : "Zwei Ausgänge" };
  const [s, o] = t.dir === "out" ? [t, e] : [e, t], r = pt(n, s.id, s.name, "out"), a = pt(n, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: "Unbekannter Anschluss" };
  if (!os(r, a)) return { ok: !1, reason: `${r} → ${a} braucht einen Umwandlungsbaustein` };
  const c = { from: [s.id, s.name], to: [o.id, o.name] }, l = si(n, o.id, o.name), h = l && !(i && I(l, i)) ? l : void 0;
  if (h && I(h, c)) return { ok: !1, reason: "Bereits verbunden" };
  as(n, s.id, o.id, h ?? i) && (c.delay = !0);
  const d = rs(n, vt(c.from));
  return d !== void 0 && (c.x = d), { ok: !0, wire: c, replaces: h };
}
function cs(n, t, e, i) {
  let s = null, o = e;
  for (const r of n.plan.blocks)
    for (const a of P(r, n.catalog.get(r.type))) {
      if (a.dir !== i) continue;
      const c = Math.hypot(a.x - t.x, a.y - t.y);
      c <= o && (o = c, s = { ...a, id: r.id });
    }
  return s;
}
class lt {
  constructor(t, e, i = "Drähte ändern") {
    this.remove = t, this.add = e, this.label = i, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, i) => {
      this.remove.some((s) => I(s, e)) && this.removedAt.push({ index: i, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((i) => I(i, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((i) => I(i, e)));
    for (const { index: e, wire: i } of this.removedAt) t.plan.wires.splice(e, 0, i);
  }
}
class He {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = "Abzweigung verschieben", this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => vt(e.from) === this.net);
  }
  do(t) {
    const e = this.wires(t);
    this.prev = e.map((i) => i.x);
    for (const i of e)
      this.x === void 0 ? delete i.x : i.x = this.x;
  }
  undo(t) {
    this.wires(t).forEach((e, i) => {
      this.prev[i] === void 0 ? delete e.x : e.x = this.prev[i];
    });
  }
}
class ls {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = "Negieren";
  }
  flip(t) {
    const e = t.block(this.id);
    if (!e) return;
    const i = new Set(e.neg ?? []);
    i.has(this.port) ? i.delete(this.port) : i.add(this.port), i.size ? e.neg = [...i].sort() : delete e.neg;
  }
  do(t) {
    this.flip(t);
  }
  undo(t) {
    this.flip(t);
  }
}
class ni {
  constructor(t, e = "Ändern") {
    this.cmds = t, this.label = e;
  }
  do(t) {
    for (const e of this.cmds) e.do(t);
  }
  undo(t) {
    for (const e of [...this.cmds].reverse()) e.undo(t);
  }
}
function Zt(n) {
  return n === "BOOL" ? !1 : 0;
}
function ds(n, t, e) {
  var i;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (i = e.options) != null && i.length ? { kind: "choice" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function hs(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", i = Object.entries(n.params).map(([s, o]) => {
    const r = n.meta[s] ?? {}, a = ds(s, o, r);
    return {
      key: s,
      ...a,
      type: a.kind === "optional" ? e : a.type,
      default: o,
      meta: r,
      desc: n.port_desc[s] ?? r.desc ?? "",
      input: !1
    };
  });
  for (const [s, o] of Object.entries(F(n, t)))
    i.push({
      key: s,
      kind: o === "BOOL" ? "bool" : "number",
      type: o,
      default: n.input_defaults[s] ?? Zt(o),
      meta: n.meta[s] ?? {},
      desc: n.port_desc[s] ?? "",
      input: !0
    });
  return i;
}
function Xt(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function us(n, t) {
  let e;
  if (n.kind === "bool") e = !!t;
  else if (n.kind === "entity" || n.kind === "text") e = String(t).trim();
  else if (n.kind === "choice") {
    if (e = String(t), !n.meta.options.includes(e)) return { ok: !1, error: "Ungültige Auswahl" };
  } else {
    const i = String(t).trim();
    if (n.kind === "optional" && !i) return { ok: !0, value: void 0 };
    if (n.kind === "optional" && n.type === "BOOL") e = i === "true" || i === "1";
    else {
      if (!i && n.kind === "number") return { ok: !0, value: void 0 };
      const s = Xt(i);
      if (s === null) return { ok: !1, error: "Keine Zahl" };
      if (n.meta.min !== void 0 && s < n.meta.min) return { ok: !1, error: `Mindestens ${n.meta.min}` };
      if (n.meta.max !== void 0 && s > n.meta.max) return { ok: !1, error: `Höchstens ${n.meta.max}` };
      e = s;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function ft(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : n;
}
function ps(n, t, e) {
  const i = n.block(t), s = i && n.catalog.get(i.type), o = i && F(s, i.params)[e];
  if (!i || !s || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(i.params, e);
  return { value: r ? i.params[e] : s.input_defaults[e] ?? Zt(o), explicit: r, type: o };
}
class Qt {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = "Eigenschaften", this.before = {};
  }
  apply(t, e) {
    const i = t.block(this.id);
    i && (e.params && (i.params = structuredClone(e.params)), e.comment !== void 0 && (e.comment ? i.comment = e.comment : delete i.comment), e.neg && (e.neg.length ? i.neg = [...e.neg] : delete i.neg), e.expose && (Object.keys(e.expose).length ? i.expose = structuredClone(e.expose) : delete i.expose), e.hand && (Object.keys(e.hand).length ? i.hand = structuredClone(e.hand) : delete i.hand));
  }
  do(t) {
    const e = t.block(this.id);
    e && (this.before = {}, this.patch.params && (this.before.params = structuredClone(e.params)), this.patch.comment !== void 0 && (this.before.comment = e.comment ?? ""), this.patch.neg && (this.before.neg = [...e.neg ?? []]), this.patch.expose && (this.before.expose = structuredClone(e.expose ?? {})), this.patch.hand && (this.before.hand = structuredClone(e.hand ?? {})), this.apply(t, this.patch));
  }
  undo(t) {
    this.apply(t, this.before);
  }
}
function fs(n, t, e, i) {
  const s = n.block(t);
  if (!s) return null;
  const o = { ...s.params };
  i === void 0 ? delete o[e] : o[e] = i;
  const r = new Qt(t, { params: o });
  return r.label = "Konstante", r;
}
function ys(n, t, e) {
  const i = n.block(t), s = i && n.catalog.get(i.type), o = s == null ? void 0 : s.variadic;
  if (!i || !s || !o || e < o.min || e > o.max || e === Ct(s, i.params)) return null;
  const r = new Set(Object.keys(F(s, { [Z]: e }))), a = (d) => d in s.inputs && !r.has(d), c = Object.fromEntries(Object.entries(i.params).filter(([d]) => !a(d)));
  e === o.min ? delete c[Z] : c[Z] = e;
  const l = [], h = n.plan.wires.filter((d) => d.to[0] === t && a(d.to[1]));
  return h.length && l.push(new lt(h, [])), l.push(new Qt(t, { params: c, neg: (i.neg ?? []).filter((d) => !a(d)) })), new ni(l, e > Ct(s, i.params) ? "Eingang hinzufügen" : "Eingang entfernen");
}
class ms {
  constructor(t) {
    this.patch = t, this.label = "Planeinstellungen", this.before = {};
  }
  do(t) {
    const e = t.plan;
    this.before = Object.fromEntries(Object.keys(this.patch).map((i) => [i, e[i]])), Object.assign(t.plan, this.patch);
  }
  undo(t) {
    Object.assign(t.plan, this.before);
  }
}
function Le(n) {
  const t = {};
  return n.name.trim() || (t.name = "Name fehlt"), n.mode !== "event" && n.mode !== "cycle" && (t.mode = "Unbekannter Modus"), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
const S = 8, kt = 3.5;
function gs(n) {
  const t = n.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = n.params.value;
  return e == null ? "" : String(e);
}
function vs(n) {
  if (!n) return [];
  const t = n.split(/\r?\n/).map((e) => e.length > 40 ? `${e.slice(0, 39)}…` : e);
  return t.length > 3 ? [...t.slice(0, 2), `${t[2]} …`] : t;
}
function bs(n) {
  return `M0 ${T}V${S}a${S} ${S} 0 0 1 ${S} -${S}H${n - S}a${S} ${S} 0 0 1 ${S} ${S}V${T}Z`;
}
function $s(n, t, e) {
  const i = e - Ge + 2, s = (o, r, a, c) => v`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${i})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return v`${t < n.max ? s(5, t + 1, !0, `Eingang hinzufügen (max. ${n.max})`) : ""}${t > n.min ? s(t < n.max ? 19 : 5, t - 1, !1, "Letzten Eingang entfernen") : ""}`;
}
function xs(n, t) {
  const { w: e, h: i } = Qe(n.params, n.comment), s = n.comment ? Xe(n.comment, e) : ["Notiz – Doppelklick zum Bearbeiten"];
  return v`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? v`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${i + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${i} rx="4"></rect>
      <text class="note-text">${s.map((o, r) => v`<tspan x="10" y=${20 + r * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function ze(n, t, e, i = /* @__PURE__ */ new Set()) {
  if (n.type === Je) return xs(n, e);
  const { w: s, h: o } = et(t, n.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", a = Object.entries(F(t, n.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), l = new Set(n.neg ?? []), h = gs(n), d = t ? `${t.title} (${n.type})
${t.desc}` : `Unbekannter Typ ${n.type}`, p = (y) => T + y * R + R / 2, u = vs(n.comment), f = o + (h ? 26 : 13);
  return v`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"}" data-id=${n.id}
       transform="translate(${n.x} ${n.y})">
      <title>${d}</title>
      ${e ? v`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${S + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${S}></rect>
      <rect class="body" width=${s} height=${o} rx=${S}></rect>
      <path class="header" d=${bs(s)} fill=${r}></path>
      <text class="symbol" x=${s / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t ? (() => {
    const y = Gi(t);
    return ei(n.type, y.x, y.y, r, y.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${t != null && t.variadic ? $s(t.variadic, Ct(t, n.params), o) : ""}
      ${h ? v`<text class="sub" x=${s / 2} y=${o + 13}>${h}</text>` : ""}
      ${u.length ? v`<text class="comment" x=${s / 2} y=${f}>${u.map(
    (y, g) => v`<tspan x=${s / 2} dy=${g ? 12 : 0}>${y}</tspan>`
  )}</text>` : ""}
      ${a.map(([y, g], b) => {
    if (!i.has(y)) return "";
    const x = Object.prototype.hasOwnProperty.call(n.params, y), A = x ? n.params[y] : (t == null ? void 0 : t.input_defaults[y]) ?? Zt(g), L = ft(A), xt = l.has(y) ? -11 : -7;
    return v`<g class="const ${g} ${x ? "explicit" : ""}" data-const=${y}>
            <title>Konstante ${y} = ${L}${x ? "" : " (Standard)"}
${g === "BOOL" ? "Klicken: umschalten" : "Klicken: ändern"}</title>
            <rect x=${xt - L.length * 6 - 6} y=${p(b) - 7} width=${L.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${xt - 3} y=${p(b) + 3.5} text-anchor="end">${L}</text>
          </g>`;
  })}
      ${a.map(
    ([y, g], b) => v`
          <g class="port in ${g}" data-port=${y} data-dir="in">
            <title>${y} (${g}): ${(t == null ? void 0 : t.port_desc[y]) ?? ""}${g === "BOOL" ? `
Doppelklick: negieren` : ""}</title>
            <circle class="hit" cx="0" cy=${p(b)} r="8"></circle>
            ${l.has(y) ? v`<circle class="neg" cx=${-kt - 1} cy=${p(b)} r=${kt + 0.5}></circle>` : v`<circle class="dot" cx="0" cy=${p(b)} r=${kt}></circle>`}
            <text x="8" y=${p(b) + 3.5}>${y}</text>
          </g>`
  )}
      ${c.map(
    ([y, g], b) => v`
          <g class="port out ${g}" data-port=${y} data-dir="out">
            <title>${y} (${g}): ${(t == null ? void 0 : t.port_desc[y]) ?? ""}</title>
            <circle class="hit" cx=${s} cy=${p(b)} r="8"></circle>
            <circle class="dot" cx=${s} cy=${p(b)} r=${kt}></circle>
            <text x=${s - 8} y=${p(b) + 3.5} text-anchor="end">${y}</text>
          </g>`
  )}
    </g>`;
}
const Dt = (n, t) => `${n}.${t}`;
class ks {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.status = "", this.error = null, this.deleted = !1, this.version = 0;
  }
  apply(t) {
    var e, i, s, o;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null);
    for (const [r, a] of Object.entries(t.values ?? {})) this.values.set(r, a);
    for (const [r, a] of Object.entries(t.blocks ?? {})) this.blocks.set(r, a);
    for (const [r, a] of Object.entries(t.forces ?? {})) this.forces.set(r, a);
    for (const r of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(r);
    for (const r of ((i = t.removed) == null ? void 0 : i.blocks) ?? []) this.blocks.delete(r);
    for (const r of ((s = t.removed) == null ? void 0 : s.forces) ?? []) this.forces.delete(r);
    for (const [r, a] of Object.entries(t.hands ?? {})) this.hands.set(r, a);
    for (const r of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(r);
    this.version++;
  }
  value(t, e) {
    return this.values.get(Dt(t, e));
  }
  forced(t, e) {
    return this.forces.has(Dt(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Dt(t, e)) && !this.forced(t, e);
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function wt(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), i = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(i)));
  }
  return String(n);
}
function _t(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function Ne(n, t) {
  const e = n.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "an", "on", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (!e) return null;
  const i = Number(e.replace(",", "."));
  return Number.isFinite(i) ? t === "INT" ? Math.round(i) : i : null;
}
const ws = {
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  redo: "m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h3",
  trash: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5",
  save: "M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7",
  fit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14h6",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  auto: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  sliders: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  upload: "M12 16V5M7 10l5-5 5 5M5 20h14",
  play: "M7 4v16l13-8z",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14"
};
function w(n, t = 18) {
  return v`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${ws[n] ?? ""}></path></svg>`;
}
var _s = Object.defineProperty, $t = (n, t, e, i) => {
  for (var s = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (s = r(t, e, s) || s);
  return s && _s(t, e, s), s;
};
const Vt = "application/x-yaac-block", Yt = class Yt extends z {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.onPointerDown = (t) => {
      var o, r;
      if (!this.editor || this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = this.targetOf(t);
      if (this.live) {
        if (this.forceEdit = null, e.kind === "port" && e.dir === "out" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.openForce(e.id, e.port);
          return;
        }
        if (this.constEdit && this.commitConst(), e.kind === "const" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(e.id, e.port);
          return;
        }
        if (e.kind === "block" && t.button === 0) {
          const a = `b:${e.id}`, c = performance.now();
          if (((o = this.lastPortClick) == null ? void 0 : o.key) === a && c - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.requestEdit(e.id);
            return;
          }
          this.lastPortClick = { key: a, t: c };
        }
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const i = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" ? `j:${e.net}` : e.kind === "block" ? `b:${e.id}` : e.kind === "wire" ? `w:${e.key}` : null;
      if (i && t.button === 0) {
        const a = i, c = performance.now();
        if (((r = this.lastPortClick) == null ? void 0 : r.key) === a && c - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" ? this.editor.resetBus(e.net) : e.kind === "block" ? this.requestEdit(e.id) : e.kind === "wire" && this.editor.deleteWire(e.key);
          return;
        }
        this.lastPortClick = { key: a, t: c };
      }
      if (e.kind === "inputs" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t));
        return;
      }
      if (e.kind === "const" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t)), this.startConstEdit(e.id, e.port);
        return;
      }
      const s = t.button === 1 || this.spaceDown;
      this.classList.toggle("panning", s), this.editor.pointerDown(e, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: s });
    }, this.onPointerMove = (t) => {
      var e;
      t.pointerId === this.pointerId && ((e = this.editor) == null || e.pointerMove(this.local(t)));
    }, this.onPointerUp = (t) => {
      var e;
      t.pointerId === this.pointerId && (this.pointerId = null, this.classList.remove("panning"), (e = this.editor) == null || e.pointerUp());
    }, this.onWheel = (t) => {
      this.editor && (this.autoFit = !1, t.preventDefault(), (t.ctrlKey || !t.shiftKey) && this.editor.wheel(this.local(t), t.deltaMode === 1 ? t.deltaY * 30 : t.deltaY));
    }, this.onDragOver = (t) => {
      var e;
      this.live || (e = t.dataTransfer) != null && e.types.includes(Vt) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(Vt);
      !e || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(e, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var r, a;
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const i = t.ctrlKey || t.metaKey, s = t.key.toLowerCase();
      let o = !0;
      if (!(this.live && t.key !== " " && s !== "f" && t.key !== "Escape")) {
        if (this.live && t.key === "Escape" && (this.forceEdit = null), t.key === " ")
          this.spaceDown = !0, this.classList.add("space");
        else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
        else if (t.key === "Escape")
          e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
        else if (i && s === "z" && !t.shiftKey) e.undo();
        else if (i && (s === "y" || s === "z" && t.shiftKey)) e.redo();
        else if (i && s === "a") e.selectAll();
        else if (i && (s === "c" || s === "x")) {
          const c = s === "c" ? e.copySelection() : e.cutSelection();
          c && ((r = navigator.clipboard) == null || r.writeText(JSON.stringify(c)).catch(() => {
          })), this.memo = c ? JSON.stringify(c) : this.memo;
        } else if (i && s === "v") {
          const c = this.memo;
          (((a = navigator.clipboard) == null ? void 0 : a.readText()) ?? Promise.reject()).then((l) => e.paste(l) || (c ? e.paste(c) : !1)).catch(() => c && e.paste(c));
        } else if (t.key.startsWith("Arrow") && !i) {
          const c = t.shiftKey ? 5 : 1, l = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(l[0] * c, l[1] * c);
        } else s === "f" && !i ? this.fit() : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
        o && t.preventDefault();
      }
    }, this.memo = null, this.onKeyUp = (t) => {
      t.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.tabIndex = 0, this.addEventListener("keydown", this.onKeyDown), this.addEventListener("keyup", this.onKeyUp), this.resizer.observe(this);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.unsub) == null || t.call(this), this.removeEventListener("keydown", this.onKeyDown), this.removeEventListener("keyup", this.onKeyUp), this.resizer.disconnect();
  }
  willUpdate(t) {
    var e, i, s;
    t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((i = this.unsub) == null || i.call(this), this.unsub = (s = this.editor) == null ? void 0 : s.onChange(() => this.schedule()));
  }
  /** Coalesce editor changes into one render per animation frame. */
  schedule() {
    this.frame || (this.frame = requestAnimationFrame(() => {
      this.frame = 0, this.requestUpdate();
    }));
  }
  local(t) {
    const e = this.getBoundingClientRect();
    return { x: t.clientX - e.left, y: t.clientY - e.top };
  }
  targetOf(t) {
    let e = null, i = null, s = null;
    for (const o of t.composedPath()) {
      if (o instanceof SVGGElement && o.dataset.inputs && (s = Number(o.dataset.inputs)), o instanceof SVGGElement && o.dataset.const && (i = o.dataset.const), o instanceof SVGGElement && o.dataset.port && (e = { port: o.dataset.port, dir: o.dataset.dir }), o instanceof SVGGElement && o.dataset.wire) return { kind: "wire", key: o.dataset.wire };
      if (o instanceof SVGGElement && o.dataset.junction) return { kind: "junction", net: o.dataset.junction };
      if (o instanceof SVGGElement && o.dataset.id)
        return i ? { kind: "const", id: o.dataset.id, port: i } : s !== null ? { kind: "inputs", id: o.dataset.id, n: s } : e ? { kind: "port", id: o.dataset.id, ...e } : { kind: "block", id: o.dataset.id };
      if (o === this) break;
    }
    return { kind: "canvas" };
  }
  /** Online: ask the panel to send a changed block to the running plan. */
  requestTune(t) {
    this.live && this.dispatchEvent(new CustomEvent("yaac-tune", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const i = this.editor, s = ps(i.model, t, e);
    if (s) {
      if (s.type === "BOOL") {
        i.setConstant(t, e, !s.value) && this.requestTune(t);
        return;
      }
      this.constEdit = { id: t, port: e, text: ft(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), i = Xt(e);
    return e && i === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? i : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, i = t && (e == null ? void 0 : e.model.block(t.id)), s = i && P(i, e.model.catalog.get(i.type)).find((d) => d.dir === "in" && d.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.scale, r = e.viewport.toScreen({ x: s.x + ((h = i.neg) != null && h.includes(t.port) ? -11 : -7), y: s.y }), a = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), l = `left:${r.x - c}px;top:${r.y - a / 2}px;width:${c}px;height:${a}px;font-size:${Math.max(11, 10 * o)}px`;
    return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${l}
      title="Konstante ${t.port}: leer = Standardwert, Enter übernimmt, Esc bricht ab" .value=${t.text}
      @input=${(d) => this.constEdit = { ...t, text: d.target.value, error: !1 }}
      @keydown=${(d) => {
      d.stopPropagation(), d.key === "Enter" ? this.commitConst() : d.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(d) => d.stopPropagation()} />`;
  }
  /** Fit the plan into view; refits on resize until the user pans or zooms. */
  fit() {
    this.autoFit = !0, this.fitNow();
  }
  fitNow() {
    var e;
    const t = this.getBoundingClientRect();
    t.width < 50 || t.height < 50 || (e = this.editor) == null || e.fit(t.width, t.height);
  }
  openForce(t, e) {
    var a, c, l;
    const i = this.editor.model.block(t), s = i && ((a = this.editor.model.catalog.get(i.type)) == null ? void 0 : a.outputs[e]);
    if (!s) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((l = this.live) == null ? void 0 : l.value(t, e)), r = s === "BOOL" || o === null || o === void 0 ? "" : wt(o, s);
    this.forceEdit = { id: t, port: e, type: s, text: r, error: !1 }, s !== "BOOL" && this.updateComplete.then(() => {
      var h;
      return (h = this.renderRoot.querySelector(".force-pop input")) == null ? void 0 : h.select();
    });
  }
  /** Ask the panel to force (value) or release (null) an output. */
  sendForce(t) {
    const e = this.forceEdit;
    e && (this.forceEdit = null, this.dispatchEvent(new CustomEvent("yaac-force", { detail: { id: e.id, port: e.port, value: t }, bubbles: !0, composed: !0 })), this.focus());
  }
  sendHand(t) {
    const e = this.forceEdit;
    e && (this.forceEdit = null, this.dispatchEvent(new CustomEvent("yaac-hand", { detail: { id: e.id, port: e.port, change: t }, bubbles: !0, composed: !0 })), this.focus());
  }
  /** "HAND" pill above blocks with an output in manual mode (edit and online). */
  renderHandBadges() {
    const t = this.editor;
    return v`${t.model.plan.blocks.map((e) => {
      const i = Object.entries(e.hand ?? {}).filter(([, r]) => r.on).map(([r]) => r);
      if (!i.length) return "";
      const { w: s } = et(t.model.catalog.get(e.type), e.params);
      return v`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + s - 40} ${e.y - 16})">
        <title>Handbetrieb: ${i.join(", ")}</title>
        <rect width="40" height="13" rx="6.5"></rect><text x="20" y="9.5" text-anchor="middle">${"HAND"}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = Ne(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  renderForcePop() {
    var h, d, p;
    const t = this.forceEdit, e = this.editor, i = t && (e == null ? void 0 : e.model.block(t.id)), s = i && P(i, e.model.catalog.get(i.type)).find((u) => u.dir === "out" && u.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.toScreen(s), r = (h = this.live) == null ? void 0 : h.forced(t.id, t.port), a = (d = i.hand) == null ? void 0 : d[t.port], c = `${t.id}.${t.port} = ${wt((p = this.live) == null ? void 0 : p.value(t.id, t.port), t.type)}`, l = () => {
      const u = Ne(t.text, t.type);
      u === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: u });
    };
    return m`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(u) => u.stopPropagation()}
      @keydown=${(u) => {
      u.stopPropagation(), u.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${c}</span>
      ${t.type === "BOOL" ? m`<button class="f" title="Auf 1 (true) festhalten" @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title="Auf 0 (false) festhalten" @click=${() => this.sendForce(!1)}>0</button>` : m`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(u) => this.forceEdit = { ...t, text: u.target.value, error: !1 }}
              @keydown=${(u) => u.key === "Enter" && this.applyForceText()} />
            <button class="f" title="Wert festhalten" @click=${() => this.applyForceText()}>Forcen</button>`}
      ${r ? m`<button title="Force aufheben" @click=${() => this.sendForce(null)}>Freigeben</button>` : ""}
      <span class="sep"></span>
      ${t.type === "BOOL" ? m`<button class="h" title="Handbetrieb mit 1 (wird gespeichert)" @click=${() => this.sendHand({ on: !0, value: !0 })}>Hand 1</button>
            <button class="h" title="Handbetrieb mit 0 (wird gespeichert)" @click=${() => this.sendHand({ on: !0, value: !1 })}>Hand 0</button>` : m`<button class="h" title="Handbetrieb mit dem eingegebenen Wert (wird gespeichert)" @click=${l}>Hand</button>`}
      ${a != null && a.on ? m`<button title="Handbetrieb beenden (Automatik)" @click=${() => this.sendHand({ on: !1 })}>Automatik</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, i = new Map(e.model.plan.blocks.map((o) => [o.id, o])), s = new Map(e.model.plan.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return v`${e.model.plan.blocks.map((o) => {
      const r = e.model.catalog.get(o.type);
      if (!r) return "";
      const { w: a, h: c } = et(r, o.params), l = t.blockStatus(o.id), d = Object.keys(r.outputs).some((u) => t.forced(o.id, u)) ? "forced" : l === "invalid" || l === "error" ? l : "", p = d === "forced" ? "Ausgang geforct" : d === "invalid" ? "Ungültig: Eingang oder Ausgang ohne gültigen Wert" : d === "error" ? "Fehler im Baustein" : "";
      return v`<g class="live">
        ${d ? v`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${a + 6} height=${c + 6} rx="10"><title>${p}</title></rect>` : ""}
        ${P(o, r).filter((u) => u.dir === "out").map((u) => {
        const f = r.outputs[u.name], y = t.value(o.id, u.name), g = t.forced(o.id, u.name), b = t.hand(o.id, u.name), x = `${g ? "F " : b ? "H " : ""}${wt(y, f)}`, A = x.length * 5.8 + 8, L = `${f} ${f === "BOOL" ? _t(y) : ""} ${y == null ? "invalid" : ""} ${g ? "forced" : b ? "hand" : ""}`;
        return v`<g class="live-val ${L}" pointer-events="none">
            <rect x=${u.x + 6} y=${u.y - 17} width=${A} height="13" rx="4"></rect>
            <text x=${u.x + 10} y=${u.y - 7.5}>${x}</text></g>`;
      })}
        ${P(o, r).filter((u) => u.dir === "in").map((u) => {
        var oe;
        const f = s.get(`${o.id}.${u.name}`);
        if (!f) return "";
        const y = r.inputs[u.name] ?? "REAL";
        let g = t.value(f[0], f[1]);
        y === "BOOL" && ((oe = o.neg) != null && oe.includes(u.name)) && typeof g == "boolean" && (g = !g);
        const b = wt(g, y), x = b.length * 5.8 + 8, A = i.get(f[0]), L = A && P(A, e.model.catalog.get(A.type)).find((re) => re.dir === "out" && re.name === f[1]);
        if (L && Math.abs(L.y - u.y) < 1 && u.x - L.x < x + 70) return "";
        const xt = `in ${y} ${y === "BOOL" ? _t(g) : ""} ${g == null ? "invalid" : ""}`;
        return v`<g class="live-val ${xt}" pointer-events="none">
            <rect x=${u.x - 6 - x} y=${u.y - 17} width=${x} height="13" rx="4"></rect>
            <text x=${u.x - 2 - x} y=${u.y - 7.5}>${b}</text></g>`;
      })}</g>`;
    })}`;
  }
  renderWires(t) {
    const e = this.editor, i = this.live, s = Qi(t.lines), o = t.lines.map((r, a) => ({ l: r, d: Yi(r.pts, s[a]) })).filter((r) => r.d);
    return v`${ke(
      t.lines,
      (r) => r.key,
      (r, a) => {
        const c = Oe(r.pts, void 0, s[a]), l = e.wireSelection.has(r.key), h = !!r.wire.delay, d = i && r.type === "BOOL" ? _t(i.value(r.wire.from[0], r.wire.from[1])) : "";
        return v`<g class="wire-g ${r.type ?? ""} ${l ? "selected" : ""} ${h ? "delay" : ""} ${d}" data-wire=${r.key}>
          <title>${r.key.replace(">", " → ")}${h ? " (Rückkopplung, 1 Takt verzögert)" : ""}
Klicken: auswählen · Ziehen: abzweigen · Alt+Ziehen: Abzweigung verschieben</title>
          <path class="wire-hit" d=${c}></path><path class="wire" d=${c}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">${o.map(({ l: r, d: a }) => {
      const c = i && r.type === "BOOL" ? _t(i.value(r.wire.from[0], r.wire.from[1])) : "", l = e.wireSelection.has(r.key);
      return v`<g class="wire-g ${r.type ?? ""} ${l ? "selected" : ""} ${r.wire.delay ? "delay" : ""} ${c}"><path class="wire bridge" d=${a}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (r) => v`<g class="junction ${r.type ?? ""}" data-junction=${r.net}>
        <title>Abzweigung von ${r.net} – ziehen zum Verschieben, Doppelklick: automatisch</title>
        <circle class="hit" cx=${r.x} cy=${r.y} r="7"></circle><circle class="dot" cx=${r.x} cy=${r.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const i = t.b.x >= t.a.x ? Ye(t.a, t.b) : [t.a, t.b];
    return v`
      <g class="targets">
        ${t.targets.map(
      (s) => v`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${Oe(i)}></path>`;
  }
  render() {
    const t = this.editor;
    if (!t) return m``;
    const e = t.viewport, i = t.dragOffset, s = t.marquee, o = M * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), c = t.layout(), l = t.wirePreview, h = new Set(t.model.plan.wires.map((p) => `${p.to[0]}.${p.to[1]}`)), d = (p) => new Set(Object.keys(F(t.model.catalog.get(p.type), p.params)).filter((u) => !h.has(`${p.id}.${u}`)));
    return m`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(p) => p.preventDefault()}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(e.x % o + o) % o} y=${(e.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="wires">
            ${ve([c, a, this.live, this.liveVersion], () => this.renderWires(c))}
          </g>
          <g class="blocks">
            ${ve(
      [t.model, t.model.version, r],
      () => ke(
        t.model.plan.blocks,
        (p) => p.id,
        (p) => ze(p, t.model.catalog.get(p.type), t.selection.has(p.id), d(p))
      )
    )}
          </g>
          ${this.live ? this.renderLive(this.live) : ""}
          ${this.renderHandBadges()}
          ${i ? v`<g class="drag" transform="translate(${i.dx} ${i.dy})" opacity="0.6">
                ${t.model.plan.blocks.filter((p) => i.ids.has(p.id)).map((p) => ze(p, t.model.catalog.get(p.type), !0))}
              </g>` : ""}
          ${l ? this.renderPreview(l, e.scale) : ""}
          ${s ? v`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.model.plan.blocks.length ? "" : m`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      ${t.hint ? m`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : ""}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${w("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${w("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${w("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var i;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (i = this.editor) == null || i.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
Yt.styles = it`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; }
    :host(.panning) svg.canvas, :host(.space) svg.canvas { cursor: grab; }
    :host(.panning) svg.canvas { cursor: grabbing; }
    .grid-dot { fill: var(--yaac-grid); }
    .block { cursor: pointer; }
    .block .shadow { fill: var(--yaac-block-shadow); }
    .block .body { fill: var(--yaac-block-body, var(--yaac-surface)); stroke: var(--yaac-block-border, var(--yaac-border)); stroke-width: 1; }
    .block:hover .body { stroke: var(--yaac-muted); }
    .block .halo { fill: none; stroke: var(--yaac-accent); stroke-width: 2; opacity: 0.9; }
    .block.unknown .body { stroke: var(--yaac-error); stroke-dasharray: 4 3; }
    .block text { font: 10.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-muted); }
    .block .symbol { fill: #fff; font-weight: 600; text-anchor: middle; font-size: 11.5px; letter-spacing: 0.3px; }
    .block .id { font-size: 9px; opacity: 0.8; }
    .block .sub { text-anchor: middle; font-size: 9.5px; }
    .block .glyph { color: var(--yaac-text); }
    .block .vbtn { cursor: pointer; }
    .block .vbtn rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .block .vbtn path { stroke: var(--yaac-muted); stroke-width: 1.4; stroke-linecap: round; }
    .block .vbtn:hover rect { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .block .vbtn:hover path { stroke: #fff; }
    .block .glyph .main { stroke: color-mix(in srgb, var(--glyph-color), #fff var(--yaac-glyph-lift, 0%)); }
    .block.note .note-bg { fill: var(--yaac-note-bg); stroke: var(--yaac-note-border); stroke-width: 1; }
    .block.note .note-text { font-size: 12px; fill: var(--yaac-note-text); }
    .block.note.empty-note .note-text { font-style: italic; opacity: 0.6; }
    .block .comment { text-anchor: middle; font-size: 9.5px; font-style: italic; fill: var(--yaac-text); opacity: 0.75; }
    .const { cursor: text; }
    .const.BOOL { cursor: pointer; }
    .const rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .const text { font-size: 9.5px; font-variant-numeric: tabular-nums; opacity: 0.7; }
    .const.explicit text { fill: var(--yaac-text); opacity: 1; font-weight: 600; }
    .const.explicit rect { stroke: var(--yaac-muted); }
    .const:hover rect { stroke: var(--yaac-accent); }
    .const-edit { position: absolute; box-sizing: border-box; margin: 0; padding: 0 5px; border-radius: 5px;
      border: 1.5px solid var(--yaac-accent); background: var(--yaac-block-body, var(--yaac-surface)); color: var(--yaac-text);
      outline: none; font-family: var(--yaac-font, system-ui, sans-serif); font-weight: 600; line-height: 1; text-align: right;
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-accent) 30%, transparent); z-index: 2; }
    .const-edit.error { border-color: var(--yaac-error); }
    .port .dot { stroke: var(--yaac-surface); stroke-width: 1.5; }
    .port.BOOL .dot { fill: var(--yaac-bool); }
    .port.REAL .dot, .port.INT .dot { fill: var(--yaac-real); }
    .port .neg { fill: var(--yaac-surface); stroke: var(--yaac-bool); stroke-width: 1.5; }
    .port { cursor: crosshair; }
    .port .hit { fill: transparent; }
    .port:hover .dot { r: 5px; }
    .wire-g { cursor: pointer; }
    .wire-hit { fill: none; stroke: transparent; stroke-width: 10; }
    .wire { fill: none; stroke-width: 1.75; stroke-linecap: round; opacity: 0.8; pointer-events: none;
      transition: stroke-width 0.1s, opacity 0.1s; }
    .wire-g.BOOL .wire, .preview.BOOL { stroke: var(--yaac-bool); }
    .wire-g.REAL .wire, .wire-g.INT .wire, .preview.REAL, .preview.INT { stroke: var(--yaac-real); }
    .wire-g.delay .wire { stroke-dasharray: 6 4; }
    .wire.bridge { stroke-dasharray: none; filter: drop-shadow(0 1.5px 1.2px rgba(0, 0, 0, 0.55)); }
    .junction { cursor: ew-resize; }
    .junction .hit { fill: transparent; }
    .junction.BOOL .dot { fill: var(--yaac-bool); }
    .junction.REAL .dot, .junction.INT .dot { fill: var(--yaac-real); }
    .junction:hover .dot { r: 5px; }
    .wire-g:hover .wire { stroke-width: 3; opacity: 1; }
    .wire-g.selected .wire { stroke: var(--yaac-accent); stroke-width: 3; opacity: 1; }
    .preview { fill: none; stroke-width: 2; stroke-dasharray: 5 4; opacity: 0.9; pointer-events: none; }
    .preview.ok { stroke-dasharray: none; }
    .target { pointer-events: none; fill: none; stroke-width: 2; }
    .target.ok { stroke: var(--yaac-ok); }
    .target.bad { stroke: var(--yaac-muted); opacity: 0.25; }
    .hint { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); padding: 6px 12px; border-radius: 10px;
      font: 12px var(--yaac-font, system-ui, sans-serif); color: #fff; background: var(--yaac-error);
      box-shadow: 0 4px 12px var(--yaac-shadow); pointer-events: none; }
    .marquee { fill: var(--yaac-accent); fill-opacity: 0.08; stroke: var(--yaac-accent); stroke-dasharray: 5 4; }
    .zoom { position: absolute; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 2px;
      padding: 4px; border-radius: 12px; background: var(--yaac-surface); color: var(--yaac-text);
      box-shadow: 0 4px 16px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .zoom button { all: unset; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px;
      cursor: pointer; color: var(--yaac-muted); }
    .zoom button:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .zoom .pct { min-width: 46px; text-align: center; font: 12px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; }
    .zoom .sep { width: 1px; height: 18px; background: var(--yaac-border); margin: 0 2px; }
    .empty { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
      color: var(--yaac-muted); font: 14px var(--yaac-font, system-ui, sans-serif); text-align: center; }
    .wire-g.BOOL.on .wire { stroke: var(--yaac-ok); stroke-width: 2.5; opacity: 1; }
    .wire-g.BOOL.off .wire { opacity: 0.45; }
    .live-val rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .live-val text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; fill: var(--yaac-text); }
    .live-val.BOOL.on rect { fill: var(--yaac-ok); stroke: var(--yaac-ok); }
    .live-val.BOOL.on text { fill: #fff; }
    .live-val.in rect { opacity: 0.85; }
    .live-val.invalid text { fill: var(--yaac-muted); }
    .live-val.forced rect { fill: var(--yaac-force); stroke: var(--yaac-force); }
    .live-val.forced text { fill: #fff; }
    .live-val.hand rect { fill: var(--yaac-hand); stroke: var(--yaac-hand); }
    .live-val.hand text { fill: #fff; }
    .hand-badge rect { fill: var(--yaac-hand); }
    .hand-badge text { font: 700 9px var(--yaac-font, system-ui, sans-serif); fill: #fff; letter-spacing: 0.06em; }
    .bstat { fill: none; stroke-width: 2; pointer-events: none; }
    .bstat.invalid { stroke: var(--yaac-warn); stroke-dasharray: 5 3; }
    .bstat.error { stroke: var(--yaac-error); }
    .bstat.forced { stroke: var(--yaac-force); }
    :host(.online) .block, :host(.online) .wire-g, :host(.online) .const, :host(.online) .junction { cursor: default; }
    :host(.online) .port.out { cursor: pointer; }
    :host(.online) .port.in, :host(.online) .vbtn { pointer-events: none; }
    :host(.online) .const { cursor: pointer; }
    .force-pop { position: absolute; z-index: 3; display: flex; align-items: center; gap: 4px; padding: 6px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .force-pop .t { padding: 0 4px; color: var(--yaac-muted); white-space: nowrap; }
    .force-pop button { all: unset; padding: 4px 9px; border-radius: 7px; cursor: pointer; background: var(--yaac-surface-2); }
    .force-pop button:hover { background: var(--yaac-surface-hover); }
    .force-pop button.f { background: var(--yaac-force); color: #fff; }
    .force-pop input { width: 70px; padding: 3px 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .force-pop input.error { border-color: var(--yaac-error); }
    .empty b { display: block; color: var(--yaac-text); font-size: 16px; margin-bottom: 4px; }
  `;
let V = Yt;
$t([
  _({ attribute: !1 })
], V.prototype, "editor");
$t([
  _({ attribute: !1 })
], V.prototype, "live");
$t([
  _({ type: Number })
], V.prototype, "liveVersion");
$t([
  k()
], V.prototype, "forceEdit");
$t([
  k()
], V.prototype, "constEdit");
customElements.define("yaac-canvas", V);
var Ms = Object.defineProperty, oi = (n, t, e, i) => {
  for (var s = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (s = r(t, e, s) || s);
  return s && Ms(t, e, s), s;
};
const Ft = {
  io: "Ein-/Ausgänge",
  logic: "Logik",
  timer: "Zeit & Flanken",
  compare: "Vergleich",
  math: "Mathe",
  analog: "Analog",
  control: "Regler",
  note: "Notizen",
  select: "Auswahl",
  convert: "Umwandlung"
};
function Es(n, t = "") {
  const e = t.trim().toLowerCase(), i = /* @__PURE__ */ new Map();
  for (const s of Object.keys(Ft)) i.set(s, []);
  for (const s of n) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${Ft[s.category] ?? ""}`;
    e && !o.toLowerCase().includes(e) || (i.has(s.category) || i.set(s.category, []), i.get(s.category).push(s));
  }
  return [...i].filter(([, s]) => s.length);
}
const te = class te extends z {
  constructor() {
    super(...arguments), this.catalog = [], this.filter = "";
  }
  render() {
    const t = Es(this.catalog, this.filter);
    return m`
      <label class="search">
        ${w("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(e) => this.filter = e.target.value} />
      </label>
      <div class="list">
        ${t.length ? "" : m`<div class="none">Nichts gefunden</div>`}
        ${t.map(
      ([e, i]) => m`
            <h4>${Ft[e] ?? e}<span>${i.length}</span></h4>
            ${i.map(
        (s) => m`
                <div class="item" draggable="true" title=${`${s.title} (${s.type})
${s.desc}`}
                     @dragstart=${(o) => {
          o.dataTransfer.setData(Vt, s.type), o.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${s.color}">${Lt(s.type) ? es(s.type) : s.symbol}</span>
                  <span class="text"><span class="name">${s.title || s.type}</span><span class="type">${s.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
te.styles = it`
    :host { display: flex; flex-direction: column; width: 236px; flex-shrink: 0;
      background: var(--yaac-surface); color: var(--yaac-text);
      border-right: 1px solid var(--yaac-border);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    .search { position: relative; margin: 12px 12px 4px; color: var(--yaac-muted); }
    .search .icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); }
    input { width: 100%; box-sizing: border-box; padding: 8px 10px 8px 34px; border-radius: 10px;
      border: 1px solid transparent; background: var(--yaac-surface-2);
      color: var(--yaac-text); font: inherit; outline: none; transition: border-color 0.15s; }
    input:focus { border-color: var(--yaac-accent); background: var(--yaac-surface); }
    .list { overflow-y: auto; flex: 1; padding: 4px 8px 16px; scrollbar-width: thin; }
    h4 { display: flex; justify-content: space-between; margin: 14px 6px 6px; font-size: 11px; font-weight: 600;
      letter-spacing: 0.06em; text-transform: uppercase; color: var(--yaac-muted); }
    h4 span { font-weight: 400; opacity: 0.7; }
    .item { display: flex; align-items: center; gap: 10px; padding: 6px; border-radius: 10px; cursor: grab;
      transition: background 0.12s; }
    .item:hover { background: var(--yaac-surface-hover); }
    .item:active { cursor: grabbing; }
    .sym { flex: 0 0 auto; display: grid; place-items: center; min-width: 34px; height: 26px; padding: 0 4px;
      box-sizing: border-box; border-radius: 7px; color: #fff; font-size: 11px; font-weight: 600; }
    .text { min-width: 0; display: flex; flex-direction: column; line-height: 1.25; }
    .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .type { font-size: 10.5px; color: var(--yaac-muted); }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
  `;
let bt = te;
oi([
  _({ attribute: !1 })
], bt.prototype, "catalog");
oi([
  k()
], bt.prototype, "filter");
customElements.define("yaac-library", bt);
const As = ["number", "input_number"], Ss = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Os = /* @__PURE__ */ new Set([
  "on",
  "off",
  "true",
  "false",
  "home",
  "not_home",
  "open",
  "closed",
  "locked",
  "unlocked",
  "detected",
  "clear",
  "active",
  "inactive"
]), Cs = [
  "binary_sensor",
  "input_boolean",
  "switch",
  "light",
  "fan",
  "lock",
  "cover",
  "person",
  "device_tracker",
  "automation",
  "siren"
], Ps = ["sensor", "number", "input_number", "counter"];
function ri(n, t) {
  var i;
  if (n.startsWith("weather.")) return !0;
  const e = (i = t == null ? void 0 : t.attributes) == null ? void 0 : i.data;
  return Array.isArray(e) && e.length > 0 && typeof e[0] == "object" && e[0] !== null && "datetime" in e[0];
}
function Hs(n, t) {
  const e = String(t.entity_id ?? ""), i = n[e];
  if (!e) return null;
  if (i && !ri(e, i)) return `${e} hat keine Stundenvorhersage (weder weather.* noch Attribut data).`;
  const s = t.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), r = String(t.field || "temperature");
  return !e.startsWith("weather.") || !i || !(o > 0) || t.history_entity || r in (i.attributes ?? {}) ? null : `${e} liefert „${r}“ nur als Vorhersage, nicht als Zustand: für hours_back eine history_entity wählen oder hours_back = 0.`;
}
function Ls(n, t = "entity_id") {
  var o, r;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (r = n.meta[t]) == null ? void 0 : r.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const i = Object.values(n.outputs), s = Object.values(n.inputs);
  return !s.length && i.length ? { dir: "in", type: i[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function zs(n, t, e) {
  const i = n.split(".")[0];
  if (e.forecast) return ri(n, t);
  if (e.domains) return e.domains.includes(i);
  if (e.dir === "out") return (e.type === "BOOL" ? Ss : As).includes(i);
  const s = t.state, o = s === "unavailable" || s === "unknown";
  return e.type === "BOOL" ? Cs.includes(i) || Os.has(s) : Ps.includes(i) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function Ns(n, t, e = "", i = !1, s = 100) {
  var a, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const l of Object.keys(n).sort()) {
    const h = n[l];
    if (t && !i && !zs(l, h, t)) continue;
    const d = String(((a = h.attributes) == null ? void 0 : a.friendly_name) ?? ""), p = `${l} ${d}`.toLowerCase();
    if (o.every((u) => p.includes(u)) && (r.push({ id: l, name: d, state: h.state, unit: String(((c = h.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), r.length >= s))
      break;
  }
  return r;
}
function Ts(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((i) => i !== "friendly_name").sort();
}
const ai = it`
  :host { position: absolute; inset: 0; z-index: 10; display: flex; align-items: center; justify-content: center;
    background: color-mix(in srgb, #000 35%, transparent); animation: fade 0.12s ease-out;
    font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
  @keyframes fade { from { opacity: 0; } }
  .card { display: flex; flex-direction: column; width: min(520px, calc(100% - 32px)); max-height: calc(100% - 48px);
    border-radius: 16px; background: var(--yaac-surface); box-shadow: 0 24px 64px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
  header { display: flex; align-items: center; gap: 10px; padding: 16px 20px 12px; border-bottom: 1px solid var(--yaac-border); }
  header .badge { padding: 3px 8px; border-radius: 6px; color: #fff; font-size: 12px; font-weight: 600; }
  header h2 { margin: 0; font-size: 16px; font-weight: 650; }
  header .sub { color: var(--yaac-muted); font-size: 12px; }
  .body { min-height: 0; padding: 14px 20px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }
  .desc { margin: 0; color: var(--yaac-muted); font-size: 13px; line-height: 1.45; }
  h3 { margin: 6px 0 0; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
    color: var(--yaac-muted); }
  .row { display: grid; grid-template-columns: 130px 1fr; align-items: start; gap: 10px; }
  .row > label { padding-top: 8px; font-size: 13px; font-weight: 550; overflow-wrap: anywhere; }
  .row .unit { color: var(--yaac-muted); font-weight: 400; }
  .help { margin-top: 4px; font-size: 12px; color: var(--yaac-muted); line-height: 1.35; }
  .err { margin-top: 4px; font-size: 12px; color: var(--yaac-error); }
  .warn { margin: 0 0 8px; padding: 6px 10px; border-radius: 8px; font-size: 12px; line-height: 1.35;
    background: color-mix(in srgb, var(--yaac-real) 16%, transparent); color: var(--yaac-text); }
  input[type="text"], select, textarea { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px;
    border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
    font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
  textarea { height: auto; min-height: 56px; padding: 8px 10px; resize: vertical; }
  input:focus, select:focus, textarea:focus { border-color: var(--yaac-accent); }
  input.bad { border-color: var(--yaac-error); }
  input:disabled { opacity: 0.55; }
  .check { display: flex; align-items: center; gap: 8px; height: 34px; font-size: 13px; }
  .check input { width: 16px; height: 16px; accent-color: var(--yaac-accent); margin: 0; }
  footer { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px 16px; border-top: 1px solid var(--yaac-border); }
  button { all: unset; box-sizing: border-box; height: 34px; padding: 0 14px; border-radius: 9px; cursor: pointer;
    font: 500 13px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); background: var(--yaac-surface-2); }
  button:hover:not(:disabled) { background: var(--yaac-surface-hover); }
  button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
  button.primary { color: var(--yaac-accent-text); background: var(--yaac-accent); }
  button.primary:hover:not(:disabled) { background: var(--yaac-accent); filter: brightness(1.1); }
  button:disabled { opacity: 0.4; cursor: default; }
  .link { all: unset; cursor: pointer; font-size: 12px; color: var(--yaac-accent); }
`;
var js = Object.defineProperty, nt = (n, t, e, i) => {
  for (var s = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (s = r(t, e, s) || s);
  return s && js(t, e, s), s;
};
const ee = class ee extends z {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1;
  }
  get options() {
    const t = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return Ns(this.states, this.entityRole, t, this.all, 100);
  }
  choose(t) {
    this.value = t, this.open = !1, this.typed = !1, this.dispatchEvent(new CustomEvent("change", { detail: { value: t } }));
  }
  onInput(t) {
    this.value = t.target.value, this.typed = !0, this.open = !0, this.active = 0, this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value.trim() } }));
  }
  onKey(t) {
    const e = this.options;
    t.key === "ArrowDown" || t.key === "ArrowUp" ? (t.preventDefault(), this.open = !0, this.active = Math.max(0, Math.min(e.length - 1, this.active + (t.key === "ArrowDown" ? 1 : -1)))) : t.key === "Enter" && this.open && e[this.active] ? (t.preventDefault(), t.stopPropagation(), this.choose(e[this.active].id)) : t.key === "Escape" && this.open && (t.stopPropagation(), this.open = !1);
  }
  render() {
    const t = this.open ? this.options : [], e = !this.value || !!this.states[this.value] || !Object.keys(this.states).length;
    return m`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder="z. B. sensor.temperatur"
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : m`<div class="warn">Entität existiert in Home Assistant nicht</div>`}
      ${this.open ? m`<div class="list" @pointerdown=${(i) => i.preventDefault()}>
            ${t.length ? t.map(
      (i, s) => m`<div class="opt ${s === this.active ? "active" : ""}" @click=${() => this.choose(i.id)}>
                    <span class="id">${i.id}</span><span class="state">${i.state}${i.unit ? ` ${i.unit}` : ""}</span>
                    <span class="name">${i.name}</span></div>`
    ) : m`<div class="empty">Keine passende Entität</div>`}
            ${this.entityRole ? m`<div class="foot"><span>${t.length >= 100 ? "Erste 100 Treffer" : `${t.length} Treffer`}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(i) => this.all = i.target.checked} />
                    alle Entitäten</label></div>` : ""}
          </div>` : ""}`;
  }
};
ee.styles = it`
    :host { display: block; position: relative; }
    input[type="text"] { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
    input:focus { border-color: var(--yaac-accent); }
    input.missing { border-color: var(--yaac-real); }
    .list { position: absolute; left: 0; right: 0; top: 38px; z-index: 5; max-height: 260px; overflow: auto;
      border-radius: 10px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .opt { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; padding: 6px 10px; cursor: pointer; }
    .opt.active, .opt:hover { background: var(--yaac-surface-hover); }
    .id { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .name { grid-column: 1; font-size: 11.5px; color: var(--yaac-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .state { grid-row: 1 / span 2; grid-column: 2; align-self: center; font-size: 11.5px; color: var(--yaac-muted);
      font-variant-numeric: tabular-nums; }
    .foot { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; font-size: 11.5px;
      color: var(--yaac-muted); border-top: 1px solid var(--yaac-border); }
    .foot label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .foot input { width: 14px; height: 14px; margin: 0; accent-color: var(--yaac-accent); }
    .empty { padding: 10px; font-size: 12.5px; color: var(--yaac-muted); }
    .warn { margin-top: 4px; font-size: 12px; color: var(--yaac-real); }
  `;
let j = ee;
nt([
  _()
], j.prototype, "value");
nt([
  _({ attribute: !1 })
], j.prototype, "states");
nt([
  _({ attribute: !1 })
], j.prototype, "entityRole");
nt([
  k()
], j.prototype, "open");
nt([
  k()
], j.prototype, "all");
nt([
  k()
], j.prototype, "active");
customElements.define("yaac-entity-picker", j);
var Bs = Object.defineProperty, K = (n, t, e, i) => {
  for (var s = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (s = r(t, e, s) || s);
  return s && Bs(t, e, s), s;
};
const ie = class ie extends z {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.states = {}, this.raw = {}, this.comment = "", this.expose = {}, this.hand = {}, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !(t.composedPath()[0] instanceof HTMLTextAreaElement)) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = hs(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const i of this.fields) {
      const s = Object.prototype.hasOwnProperty.call(t, i.key), o = s ? t[i.key] : i.default;
      i.kind === "bool" ? e[i.key] = !!o : i.kind === "optional" ? e[i.key] = o == null ? "" : i.type === "BOOL" ? String(!!o) : ft(o) : i.kind === "number" ? e[i.key] = s ? ft(o) : "" : e[i.key] = String(o ?? "");
    }
    this.raw = e, this.comment = this.block.comment ?? "", this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  parsed() {
    return this.fields.map((t) => ({ f: t, r: us(t, this.raw[t.key]) }));
  }
  apply() {
    var r, a;
    const t = this.parsed();
    if (t.some(({ r: c }) => !c.ok)) return;
    const e = Z in this.block.params ? { [Z]: this.block.params[Z] } : {};
    for (const { f: c, r: l } of t)
      c.input && this.wired.has(c.key) ? c.key in this.block.params && (e[c.key] = this.block.params[c.key]) : l.ok && l.value !== void 0 && (e[c.key] = l.value);
    const i = {};
    for (const [c, l] of Object.entries(this.expose)) {
      const h = {};
      (r = l.name) != null && r.trim() && (h.name = l.name.trim()), (a = l.unit) != null && a.trim() && (h.unit = l.unit.trim()), i[c] = h;
    }
    const s = {};
    for (const [c, l] of Object.entries(this.hand)) (l.on || l.ha) && (s[c] = { on: l.on, value: l.value, ha: !!l.ha });
    const o = { params: e, comment: this.comment.trim(), expose: i, hand: s };
    this.dispatchEvent(new CustomEvent("apply", { detail: o }));
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e };
  }
  renderInput(t, e) {
    var a;
    const i = this.raw[t.key], s = t.input && this.wired.has(t.key), o = (c) => this.set(t.key, c.target.value);
    if (t.kind === "entity")
      return m`<yaac-entity-picker .value=${String(i)} .states=${this.states} .entityRole=${Ls(this.entry, t.key)}
        @change=${(c) => this.set(t.key, c.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return m`<label class="check"><input type="checkbox" .checked=${!!i} ?disabled=${s}
        @change=${(c) => this.set(t.key, c.target.checked)} />${i ? "1 (an)" : "0 (aus)"}</label>`;
    if (t.kind === "choice")
      return m`<select .value=${String(i)} @change=${o}>
        ${t.meta.options.map((c) => m`<option value=${c} ?selected=${c === String(i)}>${c}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return m`<select .value=${String(i)} @change=${o}>
        <option value="" ?selected=${i === ""}>leer: letzten Wert halten</option>
        <option value="false" ?selected=${i === "false"}>0 (aus)</option>
        <option value="true" ?selected=${i === "true"}>1 (an)</option></select>`;
    if (t.kind === "text" && ((a = t.meta.suggest) != null && a.length)) {
      const c = `sg-${t.key}`;
      return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list=${c} .value=${String(i)} @input=${o} />
        <datalist id=${c}>${t.meta.suggest.map((l) => m`<option value=${l}></option>`)}</datalist>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const c = String(this.raw.entity_id ?? "");
      return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="attrs" .value=${String(i)} placeholder="leer = Zustand" @input=${o} />
        <datalist id="attrs">${Ts(this.states, c).map((l) => m`<option value=${l}></option>`)}</datalist>`;
    }
    const r = t.kind === "optional" ? "leer: letzten Wert halten" : t.kind === "number" ? `Standard ${ft(t.default)}` : "";
    return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(i)} placeholder=${s ? "verdrahtet" : r} ?disabled=${s} @input=${o} />`;
  }
  renderField(t, e) {
    const i = t.meta.unit ? m` <span class="unit">[${t.meta.unit}]</span>` : $;
    return m`<div class="row">
      <label title=${t.key}>${t.key}${i}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? m`<div class="err">${e}</div>` : $}
        ${t.desc ? m`<div class="help">${t.desc}${t.input && this.wired.has(t.key) ? " · verdrahtet" : ""}</div>` : $}
      </div>
    </div>`;
  }
  setExpose(t, e) {
    const i = { ...this.expose };
    e ? i[t] = e : delete i[t], this.expose = i;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs);
    if (!t.length || this.entry.type.startsWith("OUT_")) return $;
    const e = (i, s, o) => {
      var r;
      return m`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((r = this.expose[i]) == null ? void 0 : r[s]) ?? ""} placeholder=${o}
      @input=${(a) => this.setExpose(i, { ...this.expose[i], [s]: a.target.value })} />`;
    };
    return m`<h3>Als HA-Sensor freigeben</h3>
      ${t.map(([i, s]) => {
      const o = i in this.expose;
      return m`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(r) => this.setExpose(i, r.target.checked ? {} : null)} />${i}</label>
          <div>
            ${o ? m`${e(i, "name", "Name (leer = Plan, Baustein, Ausgang)")}
                  ${s === "BOOL" ? $ : e(i, "unit", "Einheit, z. B. °C")}
                  <div class="help">${s === "BOOL" ? "binary_sensor" : "sensor"}, Entität-ID folgt dem Namen</div>` : m`<div class="help">${s}</div>`}
          </div>
        </div>`;
    })}`;
  }
  setHand(t, e) {
    const i = this.entry.outputs[t], s = this.hand[t] ?? { on: !1, value: i === "BOOL" ? !1 : 0, ha: !1 };
    this.hand = { ...this.hand, [t]: { ...s, ...e } };
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs);
    return t.length ? m`<h3>Handbetrieb</h3>
      ${t.map(([e, i]) => {
      const s = this.hand[e], o = i === "BOOL" ? m`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(r) => this.setHand(e, { value: r.target.checked })} />Handwert 1</label>` : m`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder="Handwert"
                @input=${(r) => {
        const a = parseFloat(r.target.value);
        this.setHand(e, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return m`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(r) => this.setHand(e, { on: r.target.checked })} />${e}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(r) => this.setHand(e, { ha: r.target.checked })} />In HA bedienbar</label>
            <div class="help">${s != null && s.on ? "Ausgang steht auf dem Handwert" : "Automatik"}${s != null && s.ha ? ` · switch „… Hand“ + ${i === "BOOL" ? "switch" : "number"} „… Handwert“` : ""}</div>
          </div>
        </div>`;
    })}` : $;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Hs(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), i = new Map(e.map(({ f: a, r: c }) => [a.key, c.ok ? void 0 : c.error])), s = this.fields.filter((a) => !a.input), o = this.fields.filter((a) => a.input), r = e.some(({ f: a, r: c }) => !c.ok && !(a.input && this.wired.has(a.key)));
    return m`
      <div class="card" tabindex="-1" role="dialog" aria-label="Eigenschaften ${this.block.id}" @pointerdown=${(a) => a.stopPropagation()}>
        <header>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.block.id} · ${t.type}</div></div>
        </header>
        <div class="body">
          ${t.desc ? m`<p class="desc">${t.desc}</p>` : $}
          ${this.warning() ? m`<p class="warn">${this.warning()}</p>` : $}
          ${s.length ? m`<h3>Parameter</h3>${s.map((a) => this.renderField(a, i.get(a.key)))}` : $}
          ${o.length ? m`<h3>Konstanten an Eingängen</h3>${o.map((a) => this.renderField(a, i.get(a.key)))}` : $}
          ${this.renderExpose()}
          ${this.renderHand()}
          <h3>${t.type === "NOTE" ? "Text" : "Kommentar"}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2} placeholder=${t.type === "NOTE" ? "Text der Notiz" : "Wird unter dem Baustein angezeigt"} .value=${this.comment}
            @input=${(a) => this.comment = a.target.value}></textarea>
        </div>
        <footer>
          <button @click=${() => this.close()}>Abbrechen</button>
          <button class="primary" ?disabled=${r} @click=${() => this.apply()}>Übernehmen</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
ie.styles = ai;
let H = ie;
K([
  _({ attribute: !1 })
], H.prototype, "block");
K([
  _({ attribute: !1 })
], H.prototype, "entry");
K([
  _({ attribute: !1 })
], H.prototype, "wired");
K([
  _({ attribute: !1 })
], H.prototype, "states");
K([
  k()
], H.prototype, "raw");
K([
  k()
], H.prototype, "comment");
K([
  k()
], H.prototype, "expose");
K([
  k()
], H.prototype, "hand");
customElements.define("yaac-block-dialog", H);
var Us = Object.defineProperty, ot = (n, t, e, i) => {
  for (var s = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (s = r(t, e, s) || s);
  return s && Us(t, e, s), s;
};
const se = class se extends z {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Xt(this.cycle) ?? NaN, enabled: this.enabled };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Le(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Le(this.values), e = (i) => (s) => i(s.target.value);
    return m`
      <div class="card" tabindex="-1" role="dialog" aria-label="Planeinstellungen" @pointerdown=${(i) => i.stopPropagation()}>
        <header><div><h2>Planeinstellungen</h2><div class="sub">${this.plan.id}</div></div></header>
        <div class="body">
          <div class="row"><label>Name</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((i) => this.name = i)} />
            ${t.name ? m`<div class="err">${t.name}</div>` : $}</div></div>
          <div class="row"><label>Modus</label><div>
            <select .value=${this.mode} @change=${e((i) => this.mode = i)}>
              <option value="event" ?selected=${this.mode === "event"}>Ereignis</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>Zyklus</option>
            </select>
            <div class="help">${this.mode === "event" ? "Rechnet nur, wenn sich ein Eingang ändert oder ein Zeitbaustein weckt." : "Rechnet den ganzen Plan in festem Takt."}</div></div></div>
          ${this.mode === "cycle" ? m`<div class="row"><label>Zykluszeit <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((i) => this.cycle = i)} />
                ${t.cycle_ms ? m`<div class="err">${t.cycle_ms}</div>` : $}</div></div>` : $}
          <div class="row"><label>Aktiv</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(i) => this.enabled = i.target.checked} />Plan läuft in Home Assistant</label>
            <div class="help">${this.saved ? "Wirkt beim nächsten Speichern." : "Neue Pläne starten deaktiviert. Nach dem ersten Speichern aktivierbar."}</div></div></div>
        </div>
        <footer>
          <button @click=${() => this.dispatchEvent(new CustomEvent("close"))}>Abbrechen</button>
          <button class="primary" ?disabled=${Object.keys(t).length > 0} @click=${() => this.apply()}>Übernehmen</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
se.styles = ai;
let B = se;
ot([
  _({ attribute: !1 })
], B.prototype, "plan");
ot([
  _({ type: Boolean })
], B.prototype, "saved");
ot([
  k()
], B.prototype, "name");
ot([
  k()
], B.prototype, "mode");
ot([
  k()
], B.prototype, "cycle");
ot([
  k()
], B.prototype, "enabled");
customElements.define("yaac-plan-dialog", B);
function Rs(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((i) => e.has(i.id))),
    wires: structuredClone(n.plan.wires.filter((i) => e.has(i.from[0]) && e.has(i.to[0])))
  };
}
function Ds(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function Is(n, t, e, i) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((l) => n.catalog.has(l.type)).map((l) => {
    const h = n.newId(l.type, s);
    return s.add(h), o.set(l.id, h), { ...structuredClone(l), id: h, x: l.x + e, y: l.y + i };
  }), a = t.wires.filter((l) => o.has(l.from[0]) && o.has(l.to[0])).map((l) => ({ ...l, from: [o.get(l.from[0]), l.from[1]], to: [o.get(l.to[0]), l.to[1]] })), c = new ii(r, a);
  return c.label = "Einfügen", c;
}
class Te {
  constructor() {
    this.ids = /* @__PURE__ */ new Set();
  }
  has(t) {
    return this.ids.has(t);
  }
  /** Click semantics: plain click selects only ``id`` unless it is already selected; additive toggles. */
  click(t, e) {
    e ? this.ids.has(t) ? this.ids.delete(t) : this.ids.add(t) : this.ids.has(t) || (this.ids = /* @__PURE__ */ new Set([t]));
  }
  set(t, e = !1) {
    this.ids = e ? /* @__PURE__ */ new Set([...this.ids, ...t]) : new Set(t);
  }
  clear() {
    this.ids.clear();
  }
  /** Drop ids that no longer exist (after undo/delete). */
  prune(t) {
    const e = new Set(t);
    for (const i of [...this.ids]) e.has(i) || this.ids.delete(i);
  }
  get size() {
    return this.ids.size;
  }
  list() {
    return [...this.ids];
  }
}
const je = 0.2, Be = 4;
class Vs {
  constructor(t = 0, e = 0, i = 1) {
    this.x = t, this.y = e, this.scale = i;
  }
  toWorld(t) {
    return { x: (t.x - this.x) / this.scale, y: (t.y - this.y) / this.scale };
  }
  toScreen(t) {
    return { x: t.x * this.scale + this.x, y: t.y * this.scale + this.y };
  }
  pan(t, e) {
    this.x += t, this.y += e;
  }
  /** Zoom by ``factor`` keeping the world point under ``screen`` fixed. */
  zoomAt(t, e) {
    const i = this.toWorld(t);
    this.scale = Math.min(Be, Math.max(je, this.scale * e)), this.x = t.x - i.x * this.scale, this.y = t.y - i.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, i, s = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = s - t.x, this.y = s - t.y, this.scale = 1;
      return;
    }
    const o = Math.min((e - 2 * s) / t.w, (i - 2 * s) / t.h);
    this.scale = Math.min(Be, Math.max(je, Math.min(o, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (i - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Fs = 14, Ks = 2 * M;
class It {
  constructor(t, e) {
    this.selection = new Te(), this.wireSelection = new Te(), this.hint = "", this.viewport = new Vs(), this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.model = new is(t, e), this.history = new ns(this.model), this.model.onChange(() => {
      this.selection.prune(this.model.plan.blocks.map((i) => i.id)), this.wireSelection.prune(this.model.plan.wires.map(ct)), this.emit();
    });
  }
  onChange(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
  emit() {
    for (const t of this.listeners) t();
  }
  // -- view state for rendering ------------------------------------------------
  /** Pending move offset (world units) while dragging blocks, applied only in rendering. */
  get dragOffset() {
    const t = this.gesture;
    return t.kind === "move" ? { ids: new Set(t.ids), dx: t.dx, dy: t.dy } : null;
  }
  /** Marquee rectangle in world coordinates. */
  get marquee() {
    const t = this.gesture;
    if (t.kind !== "marquee") return null;
    const e = this.viewport.toWorld(t.start), i = this.viewport.toWorld(t.end);
    return Ce(e.x, e.y, i.x, i.y);
  }
  /** Wire hidden while it is being re-routed. */
  get detachedWire() {
    const t = this.gesture;
    return t.kind === "wire" && t.moved && t.detached ? t.detached : null;
  }
  /**
   * Routed wires and junctions for rendering and hit testing, including a pending block drag,
   * a wire being re-routed (hidden) and a bus being moved. Cached until one of them changes.
   */
  layout() {
    const t = this.gesture, e = this.dragOffset, i = this.detachedWire, s = t.kind === "bus" ? t : null, o = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      i ? ct(i) : "",
      s ? `${s.net}:${s.x}` : ""
    ].join("|");
    if (o === this.layoutKey) return this.layoutCache;
    const r = (d) => {
      const p = this.model.block(d);
      return p ? e != null && e.ids.has(d) ? { ...p, x: p.x + e.dx, y: p.y + e.dy } : p : null;
    }, a = [];
    for (const d of this.model.plan.wires) {
      if (i && I(d, i)) continue;
      const p = r(d.from[0]), u = r(d.to[0]);
      if (!p || !u) continue;
      const f = P(p, this.model.catalog.get(p.type)).find((b) => b.dir === "out" && b.name === d.from[1]), y = P(u, this.model.catalog.get(u.type)).find((b) => b.dir === "in" && b.name === d.to[1]);
      if (!f || !y) continue;
      const g = vt(d.from);
      a.push({
        wire: d,
        key: ct(d),
        net: g,
        type: pt(this.model, d.from[0], d.from[1], "out"),
        from: { ...f, id: p.id },
        a: f,
        b: y,
        x: s && s.net === g ? s.x : d.x
      });
    }
    const { routes: c, junctions: l } = Zi(a), h = new Map(a.map((d) => [d.net, d.type]));
    return this.layoutKey = o, this.layoutCache = {
      lines: a.map(({ wire: d, key: p, net: u, type: f, from: y }, g) => ({ wire: d, key: p, net: u, type: f, from: y, pts: c[g] })),
      junctions: l.map((d) => ({ ...d, type: h.get(d.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), i = e ? Rt(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: pt(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(i != null && i.ok),
      reason: i && !i.ok ? i.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", i = this.viewport.toWorld(t.cursor), s = Fs / this.viewport.scale, o = cs(this.model, i, s, e);
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, a = s / 2;
    for (const c of this.layout().lines) {
      const { d: l, q: h } = Se(i, c.pts);
      l <= a && (a = l, r = { port: c.from, at: h });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", i = [];
    for (const s of this.model.plan.blocks)
      for (const o of P(s, this.model.catalog.get(s.type))) {
        if (o.dir !== e) continue;
        const r = { ...o, id: s.id };
        i.push({ ...r, ok: Rt(this.model, t.fixed, r, t.detached).ok });
      }
    return i;
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  pointerDown(t, e, i = {}) {
    if (this.hint = "", i.pan) {
      this.gesture = { kind: "pan", last: e };
      return;
    }
    const s = !!(i.shift || i.ctrl);
    if (t.kind === "port") {
      this.startWire(t.id, t.port, t.dir, e);
      return;
    }
    if (t.kind === "wire") {
      s || this.selection.clear(), this.wireSelection.click(t.key, s), this.gesture = { kind: "wirePress", key: t.key, start: e, alt: !!i.alt }, this.emit();
      return;
    }
    if (t.kind === "const" || t.kind === "inputs") {
      this.selection.set([t.id]), this.wireSelection.clear(), t.kind === "inputs" && this.setInputCount(t.id, t.n), this.emit();
      return;
    }
    if (t.kind === "junction") {
      const o = this.layout().junctions.find((r) => r.net === t.net);
      o && (this.gesture = { kind: "bus", net: t.net, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    s || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, s), this.selection.has(t.id) && (this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: this.selection.list() })) : (s || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: s }), this.emit();
  }
  pointerMove(t) {
    const e = this.gesture;
    if (e.kind === "pan")
      this.viewport.pan(t.x - e.last.x, t.y - e.last.y), e.last = t;
    else if (e.kind === "move")
      e.dx = C((t.x - e.start.x) / this.viewport.scale), e.dy = C((t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "marquee")
      e.end = t;
    else if (e.kind === "wire")
      e.cursor = t, e.moved || (e.moved = Math.hypot(t.x - e.start.x, t.y - e.start.y) > 3);
    else if (e.kind === "wirePress") {
      if (Math.hypot(t.x - e.start.x, t.y - e.start.y) <= 3) return;
      this.dragFromWire(e, t);
    } else if (e.kind === "bus")
      e.x = C(e.x0 + (t.x - e.start.x) / this.viewport.scale);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new He(t.net, t.x));
    else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Pe(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), i = this.viewport.toWorld(t.end), s = Ce(e.x, e.y, i.x, i.y);
      (s.w > 0 || s.h > 0) && this.selection.set(this.model.blocksIn(s), t.additive);
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, i, s) {
    const o = this.model.block(t), r = o && P(o, this.model.catalog.get(o.type)).find((l) => l.name === e && l.dir === i);
    if (!r) return;
    const a = i === "in" ? si(this.model, t, e) : void 0;
    let c = { ...r, id: t };
    if (a) {
      const l = this.model.block(a.from[0]), h = P(l, this.model.catalog.get(l.type)).find((d) => d.dir === "out" && d.name === a.from[1]);
      h && (c = { ...h, id: l.id });
    }
    this.gesture = { kind: "wire", fixed: c, detached: a, start: s, cursor: s, moved: !1 }, this.hint = "", this.emit();
  }
  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  dragFromWire(t, e) {
    const i = this.layout().lines.find((o) => o.key === t.key);
    if (!i) {
      this.gesture = { kind: "none" };
      return;
    }
    if (t.alt) {
      const o = i.pts.length === 4 ? i.pts[1].x : null;
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: i.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = C(o + (e.x - t.start.x) / this.viewport.scale));
      return;
    }
    this.wireSelection.clear();
    const s = Se(this.viewport.toWorld(t.start), i.pts).q;
    this.gesture = { kind: "wire", fixed: i.from, start: t.start, cursor: e, moved: !0, anchor: s };
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => vt(e.from) === t && e.x !== void 0) && this.history.run(new He(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) return;
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new lt([t.detached], [], "Draht löschen"));
      return;
    }
    const i = Rt(this.model, t.fixed, e.port, t.detached);
    if (!i.ok) {
      this.hint = i.reason;
      return;
    }
    const s = [t.detached, i.replaces].filter((o) => !!o);
    this.history.run(new lt(s, [i.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return pt(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new ls(t, e)), !0);
  }
  cancelGesture() {
    this.gesture = { kind: "none" }, this.emit();
  }
  wheel(t, e) {
    this.viewport.zoomAt(t, Math.exp(-e * 15e-4)), this.emit();
  }
  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(t, e) {
    this.viewport.zoomAt(e, t), this.emit();
  }
  // -- commands --------------------------------------------------------------------
  /** Drop a new block from the library at a screen point (snapped). */
  addBlock(t, e) {
    const i = this.viewport.toWorld(e), s = this.model.createBlock(t, C(i.x), C(i.y));
    return this.history.run(new ii([s])), this.selection.set([s.id]), this.emit(), s.id;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((s) => t.has(ct(s)));
    if (!this.selection.size && !e.length) return;
    const i = [];
    e.length && i.push(new lt(e, [], "Drähte löschen")), this.selection.size && i.push(new ss(this.selection.list())), this.history.run(i.length === 1 ? i[0] : new ni(i, "Löschen")), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((i) => ct(i) === t);
    e.length && (this.history.run(new lt(e, [], "Draht löschen")), this.wireSelection.clear());
  }
  /** Change params and/or comment of a block as one undo step (no-op if nothing changes). */
  updateBlock(t, e) {
    const i = this.model.block(t);
    return !i || (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(i.params)) && (e.comment === void 0 || e.comment === (i.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(i.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(i.hand ?? {})) ? !1 : (this.history.run(new Qt(t, e)), !0);
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, i) {
    const s = this.model.block(t);
    if (!s || (i === void 0 ? !(e in s.params) : s.params[e] === i)) return !1;
    const o = fs(this.model, t, e, i);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const i = ys(this.model, t, e);
    return i ? (this.history.run(i), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, i = Object.fromEntries(Object.entries(t).filter(([s, o]) => e[s] !== o));
    return Object.keys(i).length ? (this.history.run(new ms(i)), !0) : !1;
  }
  /** The only selected block, if exactly one is selected. */
  get singleBlock() {
    return this.selection.size === 1 ? this.selection.list()[0] : null;
  }
  selectAll() {
    this.selection.set(this.model.plan.blocks.map((t) => t.id)), this.emit();
  }
  /** Move selection by grid steps (arrow keys). */
  nudge(t, e) {
    this.selection.size && this.history.run(new Pe(this.selection.list(), t * M, e * M));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Rs(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  paste(t) {
    const e = typeof t == "string" ? Ds(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const i = Ks * this.pasteCount, s = Is(this.model, e, i, i);
    return s.blocks.length ? (this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
function ci(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function li(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let i = 2; ; i++) if (!e.has(`${n}_${i}`)) return `${n}_${i}`;
}
function Ws(n, t) {
  const e = structuredClone(n);
  return e.id = li(`${n.id}_kopie`, t), e.name = `${n.name || n.id} (Kopie)`, e.rev = 0, e.enabled = !1, e;
}
const di = "yaac-plan";
function qs(n) {
  const { rev: t, enabled: e, ...i } = structuredClone(n);
  return JSON.stringify({ kind: di, plan: i }, null, 2);
}
function Gs(n) {
  return `yaac_${ci(n.id)}.json`;
}
function Js(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error("Keine gültige JSON-Datei");
  }
  const i = e, s = i && typeof i == "object" && i.kind === di ? i.plan : i;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error("Datei enthält keinen YAAC-Plan");
  const o = ci(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    id: li(o, t),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
const At = ["auto", "light", "dark"], hi = "yaac-theme";
function Zs(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function Xs(n) {
  return At[(At.indexOf(n) + 1) % At.length];
}
function Qs() {
  try {
    const n = localStorage.getItem(hi);
    return At.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function Ys(n) {
  try {
    localStorage.setItem(hi, n);
  } catch {
  }
}
const tn = it`
  :host {
    --yaac-font: Inter, Roboto, system-ui, -apple-system, "Segoe UI", sans-serif;
    --yaac-bg: #f3f4f7;
    --yaac-surface: #ffffff;
    --yaac-surface-2: #f1f3f6;
    --yaac-surface-hover: #e8ebf0;
    --yaac-border: rgba(15, 23, 42, 0.1);
    --yaac-text: #111827;
    --yaac-muted: #6b7280;
    --yaac-glyph-lift: 0%;
    --yaac-accent: #3b82f6;
    --yaac-accent-2: #8b5cf6;
    --yaac-accent-text: #ffffff;
    --yaac-grid: rgba(15, 23, 42, 0.16);
    --yaac-shadow: rgba(15, 23, 42, 0.08);
    --yaac-block-shadow: rgba(15, 23, 42, 0.08);
    --yaac-toast: #111827;
    --yaac-bool: #3b82f6;
    --yaac-real: #f59e0b;
    --yaac-ok: #22c55e;
    --yaac-error: #ef4444;
    --yaac-warn: #f59e0b;
    --yaac-hand: #0d9488;
    --yaac-note-bg: #fef9c3;
    --yaac-note-border: #e6c34a;
    --yaac-note-text: #3f3a1d;
    --yaac-force: #ea580c;
    color-scheme: light;
  }
  :host([theme="dark"]) {
    --yaac-bg: #2b2f37;
    --yaac-surface: #171a21;
    --yaac-surface-2: #1f232c;
    --yaac-surface-hover: #2a2f3a;
    --yaac-border: rgba(255, 255, 255, 0.08);
    --yaac-text: #e6e8ee;
    --yaac-muted: #8b93a3;
    --yaac-glyph-lift: 45%;
    --yaac-accent: #6366f1;
    --yaac-accent-2: #a855f7;
    --yaac-grid: rgba(255, 255, 255, 0.14);
    --yaac-shadow: rgba(0, 0, 0, 0.45);
    --yaac-block-shadow: rgba(0, 0, 0, 0.6);
    --yaac-block-body: #1b1e25;
    --yaac-block-border: rgba(255, 255, 255, 0.17);
    --yaac-toast: #2a2f3a;
    --yaac-bool: #60a5fa;
    --yaac-real: #fbbf24;
    --yaac-ok: #4ade80;
    --yaac-error: #f87171;
    --yaac-warn: #fbbf24;
    --yaac-hand: #14b8a6;
    --yaac-note-bg: #3b3520;
    --yaac-note-border: #8a7530;
    --yaac-note-text: #f3e8b5;
    --yaac-force: #f97316;
    color-scheme: dark;
  }
`;
var en = Object.defineProperty, O = (n, t, e, i) => {
  for (var s = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (s = r(t, e, s) || s);
  return s && en(t, e, s), s;
};
const sn = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert"
}, nn = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" }, ne = class ne extends z {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = Qs(), this.liveVersion = 0, this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia);
  }
  willUpdate(t) {
    var e, i, s;
    !this.api && this.hass && (this.api = new Ni(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Zs(this.themeMode, (i = (e = this.hass) == null ? void 0 : e.themes) == null ? void 0 : i.darkMode, !!((s = this.media) != null && s.matches)));
  }
  toggleTheme() {
    this.themeMode = Xs(this.themeMode), Ys(this.themeMode);
  }
  async init() {
    try {
      this.catalog = await this.api.catalog(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
    } catch (t) {
      this.fail(t);
    }
  }
  async refresh() {
    this.plans = await this.api.listPlans();
  }
  setEditor(t) {
    var e;
    this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var i;
      return (i = this.canvas) == null ? void 0 : i.fit();
    });
  }
  async open(t) {
    var i;
    if ((i = this.editor) != null && i.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    const e = await this.api.getPlan(t);
    this.setEditor(new It(e, Ut(this.catalog))), this.notify("");
  }
  loadUnsaved(t, e) {
    var i;
    (i = this.editor) != null && i.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?") || (this.setEditor(new It(t, Ut(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(Ws(t.model.toJSON(), this.plans.map((e) => e.id)), "Kopie erstellt – zum Anlegen speichern");
  }
  exportCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.toJSON(), i = URL.createObjectURL(new Blob([qs(e)], { type: "application/json" })), s = document.createElement("a");
    s.href = i, s.download = Gs(e), s.click(), setTimeout(() => URL.revokeObjectURL(i), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var i;
      const e = (i = t.files) == null ? void 0 : i[0];
      if (e)
        try {
          const s = Js(await e.text(), this.plans.map((o) => o.id));
          this.loadUnsaved(s, `„${s.name}“ importiert – zum Anlegen speichern`);
        } catch (s) {
          this.notify(s.message, "error");
        }
    }, t.click();
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, i = this.plans.some((s) => s.id === e);
    if (confirm(i ? `Plan „${t.model.plan.name || e}“ endgültig löschen?` : "Ungespeicherten Plan verwerfen?"))
      try {
        i && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(i ? "Plan gelöscht" : "");
      } catch (s) {
        this.fail(s);
      }
  }
  newPlan() {
    const t = `plan_${Date.now().toString(36)}`;
    this.setEditor(new It(Fi(t, "Neuer Plan"), Ut(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t)
      try {
        const e = t.model.toJSON(), i = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = i.rev, t.model.plan.enabled = i.enabled, t.history.markSaved(), this.notify(`Gespeichert (Revision ${i.rev})`), await this.refresh();
      } catch (e) {
        this.fail(e);
      }
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live) return;
    const e = t.model.plan.id;
    if (!this.plans.some((s) => s.id === e)) return this.notify("Plan zuerst speichern", "error");
    const i = new ks();
    this.dialog = null;
    try {
      const s = await this.api.subscribeLive(e, (o) => {
        i.apply(o), this.live === i && (this.liveVersion = i.version, i.deleted && (this.stopLive(), this.notify("Plan wurde gelöscht", "error")));
      });
      if (this.editor !== t) return s();
      this.liveUnsub = s, this.live = i, this.liveVersion = i.version, t.history.dirty ? this.notify("Ungespeicherte Änderungen: Live-Werte zeigen den gespeicherten Stand", "error") : i.status !== "running" && this.notify("Plan läuft nicht – keine Live-Werte");
    } catch (s) {
      this.fail(s);
    }
  }
  stopLive() {
    var t;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, this.live = void 0;
  }
  async setForce(t, e, i) {
    const s = this.editor;
    if (!(!s || !this.live))
      try {
        const o = await this.api.force(s.model.plan.id, t, e, i), r = this.live;
        if (!r) return;
        r.apply({ forces: o, removed: { forces: [...r.forces.keys()].filter((a) => !(a in o)) } }), this.liveVersion = r.version;
      } catch (o) {
        this.fail(o);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, i) {
    var o, r, a;
    const s = this.editor;
    if (s) {
      if (s.history.dirty) return this.notify("Erst speichern: Handbetrieb ändert den gespeicherten Plan", "error");
      try {
        const c = await this.api.hand(s.model.plan.id, t, e, i), l = s.model.block(t);
        if (s.model.plan.rev = c.rev, l) {
          const h = { ...l.hand };
          c.hand ? h[e] = c.hand : delete h[e], Object.keys(h).length ? l.hand = h : delete l.hand;
        }
        this.requestUpdate(), (r = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || r.requestUpdate(), this.notify((a = c.hand) != null && a.on ? `${t}.${e} im Handbetrieb` : `${t}.${e} wieder Automatik`), await this.refresh();
      } catch (c) {
        this.fail(c);
      }
    }
  }
  async releaseAll() {
    const t = this.live;
    if (t)
      for (const e of [...t.forces.keys()]) {
        const i = e.lastIndexOf(".");
        await this.setForce(e.slice(0, i), e.slice(i + 1), null);
      }
  }
  async toggleEnabled() {
    const t = this.editor, e = this.plans.find((i) => i.id === (t == null ? void 0 : t.model.plan.id));
    if (!(!t || !e))
      try {
        const i = await this.api.enablePlan(e.id, !e.enabled);
        t.model.plan.enabled = i.enabled, await this.refresh();
      } catch (i) {
        this.fail(i);
      }
  }
  /** Online: send the edited block to the running plan (live when possible), undo on error. */
  async tuneBlock(t) {
    const e = this.editor, i = e == null ? void 0 : e.model.block(t);
    if (!(!e || !i || !this.live)) {
      try {
        const s = await this.api.tune(
          e.model.plan.id,
          t,
          { params: i.params, comment: i.comment ?? "", expose: i.expose ?? {}, hand: i.hand ?? {} },
          e.model.plan.rev
        );
        e.model.plan.rev = s.rev, e.history.markSaved(), this.notify(s.live ? `${t}: übernommen (live)` : `${t}: übernommen, Plan neu gestartet`), await this.refresh();
      } catch (s) {
        e.undo(), e.history.markSaved(), this.fail(s);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, i;
    if (this.live && ((e = this.editor) != null && e.history.dirty)) return this.notify("Ungespeicherte Änderungen: erst in den Bearbeiten-Modus und speichern", "error");
    t && ((i = this.editor) != null && i.model.block(t)) && (this.dialog = { kind: "block", id: t });
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var r;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "plan")
      return m`<yaac-plan-dialog .plan=${t.model.plan} ?saved=${this.plans.some((a) => a.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(a) => {
        t.setPlanSettings(a.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    const i = t.model.block(e.id), s = i && t.model.catalog.get(i.type);
    if (!i || !s) return "";
    const o = new Set(t.model.plan.wires.filter((a) => a.to[0] === i.id).map((a) => a.to[1]));
    return m`<yaac-block-dialog .block=${i} .entry=${s} .wired=${o} .states=${((r = this.hass) == null ? void 0 : r.states) ?? {}}
      @close=${() => this.closeDialog()}
      @apply=${(a) => {
      const c = t.updateBlock(i.id, a.detail);
      this.closeDialog(), c && this.live && this.tuneBlock(i.id);
    }}></yaac-block-dialog>`;
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof Et)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden" : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    var l, h;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, i = this.plans.find((d) => d.id === e), s = (i == null ? void 0 : i.status) ?? "new", o = !!this.live, r = ((l = this.live) == null ? void 0 : l.forces.size) ?? 0, a = [...(((h = this.live) == null ? void 0 : h.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([d, p]) => `${d} = ${p}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return m`
      <div class="toolbar">
        <div class="brand"><span class="logo">${w("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(d) => this.open(d.target.value)}>
            ${this.plans.map(
      (d) => m`<option value=${d.id} ?selected=${d.id === e}>${(d.id === e ? t.model.plan.name : d.name) || d.id}</option>`
    )}
            ${t && !i ? m`<option selected value="">${t.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" ?disabled=${o} @click=${() => this.newPlan()}>${w("file")}<span class="label">Neu</span></button>
          <button title="Duplizieren" ?disabled=${!t || o} @click=${() => this.duplicate()}>${w("copy")}</button>
          <button title="Als JSON exportieren" ?disabled=${!t} @click=${() => this.exportCurrent()}>${w("download")}</button>
          <button title="JSON importieren" ?disabled=${o} @click=${() => this.importFile()}>${w("upload")}</button>
          <button title="Plan löschen" ?disabled=${!t || o} @click=${() => this.deleteCurrent()}>${w("trash")}</button>
          <button title="Planeinstellungen" ?disabled=${!t || o} @click=${() => this.dialog = { kind: "plan" }}>${w("gear")}</button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${o || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${w("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${o || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${w("redo")}</button>
          <button title="Eigenschaften (Doppelklick, Enter)" ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${w("sliders")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${w("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${o ? "" : "on"} title="Bearbeiten" ?disabled=${!t} @click=${() => this.stopLive()}>
            ${w("edit")}<span class="label">Edit</span></button>
          <button class="${o ? "on online" : ""}" ?disabled=${!t || !i}
            title=${i ? "Online: Live-Werte, Ausgang anklicken zum Forcen" : "Plan zuerst speichern"}
            @click=${() => this.goOnline()}>${w("play")}<span class="label">Online</span></button>
        </div>
        ${o && i ? m`<button title=${i.enabled ? "Plan stoppen" : "Plan starten"} @click=${() => this.toggleEnabled()}>
              ${i.enabled ? "Stoppen" : "Starten"}</button>` : ""}
        <span class="spacer"></span>
        ${r ? m`<span class="chip forces" title="${a}\nKlicken: alle freigeben" @click=${() => this.releaseAll()}>
              F ${r} ${r === 1 ? "Force" : "Forces"} aktiv</span>` : ""}
        ${t ? m`<span class="chip ${s}" title=${(i == null ? void 0 : i.error) ?? ""}><span class="led"></span>${sn[s] ?? s}</span>
              <span class="chip count">${t.model.plan.blocks.length} Bausteine</span>` : ""}
        <button title=${nn[this.themeMode]} @click=${() => this.toggleTheme()}>${w(c)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!t} @click=${() => this.save()}>
          ${w("save")}<span class="label">Speichern</span>${t != null && t.history.dirty ? m`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${o ? "online" : ""}" @yaac-force=${(d) => this.setForce(d.detail.id, d.detail.port, d.detail.value)}
        @yaac-tune=${(d) => this.tuneBlock(d.detail.id)}
        @yaac-hand=${(d) => this.setHand(d.detail.id, d.detail.port, d.detail.change)} @yaac-edit-block=${(d) => this.editBlock(d.detail.id)}
        @keydown=${(d) => {
      (d.ctrlKey || d.metaKey) && d.key.toLowerCase() === "s" && !o && (d.preventDefault(), this.save());
    }}>
        ${o ? "" : m`<yaac-library .catalog=${this.catalog}></yaac-library>`}
        <yaac-canvas .editor=${t} .live=${this.live} .liveVersion=${this.liveVersion}></yaac-canvas>
        ${this.renderDialog()}
        ${this.message ? m`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
ne.styles = [
  tn,
  it`
      :host { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; overflow: hidden; color: var(--yaac-text);
        font: 14px var(--yaac-font); background: var(--yaac-bg); -webkit-font-smoothing: antialiased; }
      .toolbar { display: flex; align-items: center; gap: 8px; height: 56px; padding: 0 12px; flex-shrink: 0;
        position: relative; z-index: 1; background: var(--yaac-surface); border-bottom: 1px solid var(--yaac-border);
        box-shadow: 0 1px 3px var(--yaac-shadow); }
      .brand { display: flex; align-items: center; gap: 10px; padding-right: 6px; font-weight: 650; letter-spacing: 0.02em; }
      .logo { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; color: #fff;
        background: linear-gradient(135deg, var(--yaac-accent), var(--yaac-accent-2));
        box-shadow: 0 2px 8px color-mix(in srgb, var(--yaac-accent) 35%, transparent); }
      .group { display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .divider { width: 1px; height: 24px; background: var(--yaac-border); margin: 0 4px; }
      button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
        gap: 6px; height: 32px; min-width: 32px; padding: 0 8px; border-radius: 8px; cursor: pointer;
        color: var(--yaac-muted); font: 500 13px var(--yaac-font); transition: background 0.12s, color 0.12s; }
      button:hover:not(:disabled) { background: var(--yaac-surface-hover); color: var(--yaac-text); }
      button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
      button:disabled { opacity: 0.35; cursor: default; }
      button.primary { height: 36px; padding: 0 14px; border-radius: 10px; color: var(--yaac-accent-text);
        background: var(--yaac-accent); box-shadow: 0 1px 2px var(--yaac-shadow); }
      button.primary:hover:not(:disabled) { background: var(--yaac-accent); color: var(--yaac-accent-text); filter: brightness(1.1); }
      .dirty { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
      .select { position: relative; display: flex; align-items: center; }
      select { appearance: none; height: 36px; max-width: 260px; padding: 0 32px 0 12px; border-radius: 10px;
        border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
        font: 500 14px var(--yaac-font); cursor: pointer; outline: none; }
      select:focus { border-color: var(--yaac-accent); }
      option { background: var(--yaac-surface); color: var(--yaac-text); }
      .select::after { content: ""; position: absolute; right: 13px; top: 13px; width: 6px; height: 6px; pointer-events: none;
        border-right: 2px solid var(--yaac-muted); border-bottom: 2px solid var(--yaac-muted); transform: rotate(45deg); }
      .spacer { flex: 1; }
      .chip { display: inline-flex; align-items: center; gap: 7px; height: 28px; padding: 0 11px; border-radius: 14px;
        font-size: 12px; font-weight: 500; white-space: nowrap; color: var(--yaac-muted); background: var(--yaac-surface-2); }
      .chip .led { width: 8px; height: 8px; border-radius: 50%; background: var(--yaac-muted); }
      .chip.running .led { background: var(--yaac-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-ok) 25%, transparent); }
      .chip.error { color: var(--yaac-error); }
      .chip.error .led { background: var(--yaac-error); }
      .toast { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 2; max-width: 70%;
        padding: 10px 16px; border-radius: 12px; font-size: 13px; color: #fff; background: var(--yaac-toast);
        box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); animation: pop 0.18s ease-out; }
      .toast.error { background: #b91c1c; }
      @keyframes pop { from { opacity: 0; transform: translate(-50%, 8px); } }
      .mode { display: flex; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .mode button { height: 30px; padding: 0 12px; }
      .mode button.on { background: var(--yaac-surface); color: var(--yaac-text); box-shadow: 0 1px 2px var(--yaac-shadow); }
      .mode button.on.online { color: var(--yaac-ok); }
      .chip.forces { color: #fff; background: var(--yaac-force); cursor: pointer; }
      .chip.forces:hover { filter: brightness(1.1); }
      .main.online { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-ok) 55%, transparent); }
      .main { display: flex; flex: 1; min-height: 0; position: relative; overflow: hidden; }
      yaac-canvas { flex: 1; }
      @media (max-width: 760px) {
        yaac-library { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `
];
let E = ne;
O([
  _({ attribute: !1 })
], E.prototype, "hass");
O([
  _({ type: Boolean })
], E.prototype, "narrow");
O([
  _({ attribute: !1 })
], E.prototype, "api");
O([
  k()
], E.prototype, "catalog");
O([
  k()
], E.prototype, "plans");
O([
  k()
], E.prototype, "editor");
O([
  k()
], E.prototype, "message");
O([
  k()
], E.prototype, "messageKind");
O([
  k()
], E.prototype, "dialog");
O([
  _({ attribute: !1 })
], E.prototype, "themeMode");
O([
  k()
], E.prototype, "live");
O([
  k()
], E.prototype, "liveVersion");
O([
  zi("yaac-canvas")
], E.prototype, "canvas");
customElements.define("yaac-panel", E);
export {
  E as YaacPanel
};
