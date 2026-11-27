/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const bt = globalThis, Nt = bt.ShadowRoot && (bt.ShadyCSS === void 0 || bt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Rt = Symbol(), Jt = /* @__PURE__ */ new WeakMap();
let Pe = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== Rt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Nt && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = Jt.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && Jt.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ye = (n) => new Pe(typeof n == "string" ? n : n + "", void 0, Rt), Q = (n, ...t) => {
  const e = n.length === 1 ? n[0] : t.reduce((s, i, o) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[o + 1], n[0]);
  return new Pe(e, n, Rt);
}, ts = (n, t) => {
  if (Nt) n.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), i = bt.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = e.cssText, n.appendChild(s);
  }
}, Qt = Nt ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return Ye(e);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: es, defineProperty: ss, getOwnPropertyDescriptor: is, getOwnPropertyNames: ns, getOwnPropertySymbols: os, getPrototypeOf: rs } = Object, R = globalThis, Yt = R.trustedTypes, as = Yt ? Yt.emptyScript : "", St = R.reactiveElementPolyfillSupport, at = (n, t) => n, kt = { toAttribute(n, t) {
  switch (t) {
    case Boolean:
      n = n ? as : null;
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
} }, Dt = (n, t) => !es(n, t), te = { attribute: !0, type: String, converter: kt, reflect: !1, useDefault: !1, hasChanged: Dt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), R.litPropertyMetadata ?? (R.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Z = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = te) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(t, s, e);
      i !== void 0 && ss(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: i, set: o } = is(this.prototype, t) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: i, set(r) {
      const a = i == null ? void 0 : i.call(this);
      o == null || o.call(this, r), this.requestUpdate(t, a, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? te;
  }
  static _$Ei() {
    if (this.hasOwnProperty(at("elementProperties"))) return;
    const t = rs(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(at("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(at("properties"))) {
      const e = this.properties, s = [...ns(e), ...os(e)];
      for (const i of s) this.createProperty(i, e[i]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [s, i] of e) this.elementProperties.set(s, i);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, s] of this.elementProperties) {
      const i = this._$Eu(e, s);
      i !== void 0 && this._$Eh.set(i, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const s = new Set(t.flat(1 / 0).reverse());
      for (const i of s) e.unshift(Qt(i));
    } else t !== void 0 && e.push(Qt(t));
    return e;
  }
  static _$Eu(t, e) {
    const s = e.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof t == "string" ? t.toLowerCase() : void 0;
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
    for (const s of e.keys()) this.hasOwnProperty(s) && (t.set(s, this[s]), delete this[s]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return ts(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostConnected) == null ? void 0 : s.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostDisconnected) == null ? void 0 : s.call(e);
    });
  }
  attributeChangedCallback(t, e, s) {
    this._$AK(t, s);
  }
  _$ET(t, e) {
    var o;
    const s = this.constructor.elementProperties.get(t), i = this.constructor._$Eu(t, s);
    if (i !== void 0 && s.reflect === !0) {
      const r = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : kt).toAttribute(e, s.type);
      this._$Em = t, r == null ? this.removeAttribute(i) : this.setAttribute(i, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const s = this.constructor, i = s._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const a = s.getPropertyOptions(i), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : kt;
      this._$Em = i;
      const l = c.fromAttribute(e, a.type);
      this[i] = l ?? ((r = this._$Ej) == null ? void 0 : r.get(i)) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, i = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (i === !1 && (o = this[t]), s ?? (s = a.getPropertyOptions(t)), !((s.hasChanged ?? Dt)(o, e) || s.useDefault && s.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: i, wrapped: o }, r) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, r ?? e ?? this[t]), o !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), i === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [o, r] of i) {
        const { wrapped: a } = r, c = this[o];
        a !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, r, c);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (s = this._$EO) == null || s.forEach((i) => {
        var o;
        return (o = i.hostUpdate) == null ? void 0 : o.call(i);
      }), this.update(e)) : this._$EM();
    } catch (i) {
      throw t = !1, this._$EM(), i;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((s) => {
      var i;
      return (i = s.hostUpdated) == null ? void 0 : i.call(s);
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
Z.elementStyles = [], Z.shadowRootOptions = { mode: "open" }, Z[at("elementProperties")] = /* @__PURE__ */ new Map(), Z[at("finalized")] = /* @__PURE__ */ new Map(), St == null || St({ ReactiveElement: Z }), (R.reactiveElementVersions ?? (R.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ct = globalThis, ee = (n) => n, wt = ct.trustedTypes, se = wt ? wt.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, ze = "$lit$", L = `lit$${Math.random().toFixed(9).slice(2)}$`, He = "?" + L, cs = `<${He}>`, G = document, pt = () => G.createComment(""), ut = (n) => n === null || typeof n != "object" && typeof n != "function", Ut = Array.isArray, ls = (n) => Ut(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Ct = `[ 	
\f\r]`, it = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ie = /-->/g, ne = />/g, I = RegExp(`>|${Ct}(?:([^\\s"'>=/]+)(${Ct}*=${Ct}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), oe = /'/g, re = /"/g, Te = /^(?:script|style|textarea|title)$/i, je = (n) => (t, ...e) => ({ _$litType$: n, strings: t, values: e }), m = je(1), b = je(2), P = Symbol.for("lit-noChange"), g = Symbol.for("lit-nothing"), ae = /* @__PURE__ */ new WeakMap(), W = G.createTreeWalker(G, 129);
function Le(n, t) {
  if (!Ut(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return se !== void 0 ? se.createHTML(t) : t;
}
const hs = (n, t) => {
  const e = n.length - 1, s = [];
  let i, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = it;
  for (let a = 0; a < e; a++) {
    const c = n[a];
    let l, d, h = -1, p = 0;
    for (; p < c.length && (r.lastIndex = p, d = r.exec(c), d !== null); ) p = r.lastIndex, r === it ? d[1] === "!--" ? r = ie : d[1] !== void 0 ? r = ne : d[2] !== void 0 ? (Te.test(d[2]) && (i = RegExp("</" + d[2], "g")), r = I) : d[3] !== void 0 && (r = I) : r === I ? d[0] === ">" ? (r = i ?? it, h = -1) : d[1] === void 0 ? h = -2 : (h = r.lastIndex - d[2].length, l = d[1], r = d[3] === void 0 ? I : d[3] === '"' ? re : oe) : r === re || r === oe ? r = I : r === ie || r === ne ? r = it : (r = I, i = void 0);
    const u = r === I && n[a + 1].startsWith("/>") ? " " : "";
    o += r === it ? c + cs : h >= 0 ? (s.push(l), c.slice(0, h) + ze + c.slice(h) + L + u) : c + L + (h === -2 ? a : u);
  }
  return [Le(n, o + (n[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class ft {
  constructor({ strings: t, _$litType$: e }, s) {
    let i;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, c = this.parts, [l, d] = hs(t, e);
    if (this.el = ft.createElement(l, s), W.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = W.nextNode()) !== null && c.length < a; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(ze)) {
          const p = d[r++], u = i.getAttribute(h).split(L), f = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: f[2], strings: u, ctor: f[1] === "." ? ps : f[1] === "?" ? us : f[1] === "@" ? fs : Mt }), i.removeAttribute(h);
        } else h.startsWith(L) && (c.push({ type: 6, index: o }), i.removeAttribute(h));
        if (Te.test(i.tagName)) {
          const h = i.textContent.split(L), p = h.length - 1;
          if (p > 0) {
            i.textContent = wt ? wt.emptyScript : "";
            for (let u = 0; u < p; u++) i.append(h[u], pt()), W.nextNode(), c.push({ type: 2, index: ++o });
            i.append(h[p], pt());
          }
        }
      } else if (i.nodeType === 8) if (i.data === He) c.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(L, h + 1)) !== -1; ) c.push({ type: 7, index: o }), h += L.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const s = G.createElement("template");
    return s.innerHTML = t, s;
  }
}
function J(n, t, e = n, s) {
  var r, a;
  if (t === P) return t;
  let i = s !== void 0 ? (r = e._$Co) == null ? void 0 : r[s] : e._$Cl;
  const o = ut(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((a = i == null ? void 0 : i._$AO) == null || a.call(i, !1), o === void 0 ? i = void 0 : (i = new o(n), i._$AT(n, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = i : e._$Cl = i), i !== void 0 && (t = J(n, i._$AS(n, t.values), i, s)), t;
}
let ds = class {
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
    const { el: { content: e }, parts: s } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? G).importNode(e, !0);
    W.currentNode = i;
    let o = W.nextNode(), r = 0, a = 0, c = s[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let l;
        c.type === 2 ? l = new Y(o, o.nextSibling, this, t) : c.type === 1 ? l = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (l = new ys(o, this, t)), this._$AV.push(l), c = s[++a];
      }
      r !== (c == null ? void 0 : c.index) && (o = W.nextNode(), r++);
    }
    return W.currentNode = G, i;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class Y {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, i) {
    this.type = 2, this._$AH = g, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    t = J(this, t, e), ut(t) ? t === g || t == null || t === "" ? (this._$AH !== g && this._$AR(), this._$AH = g) : t !== this._$AH && t !== P && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : ls(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== g && ut(this._$AH) ? this._$AA.nextSibling.data = t : this.T(G.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: s } = t, i = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = ft.createElement(Le(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(e);
    else {
      const r = new ds(i, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = ae.get(t.strings);
    return e === void 0 && ae.set(t.strings, e = new ft(t)), e;
  }
  k(t) {
    Ut(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, i = 0;
    for (const o of t) i === e.length ? e.push(s = new Y(this.O(pt()), this.O(pt()), this, this.options)) : s = e[i], s._$AI(o), i++;
    i < e.length && (this._$AR(s && s._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = ee(t).nextSibling;
      ee(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class Mt {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, i, o) {
    this.type = 1, this._$AH = g, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = g;
  }
  _$AI(t, e = this, s, i) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = J(this, t, e, 0), r = !ut(t) || t !== this._$AH && t !== P, r && (this._$AH = t);
    else {
      const a = t;
      let c, l;
      for (t = o[0], c = 0; c < o.length - 1; c++) l = J(this, a[s + c], e, c), l === P && (l = this._$AH[c]), r || (r = !ut(l) || l !== this._$AH[c]), l === g ? t = g : t !== g && (t += (l ?? "") + o[c + 1]), this._$AH[c] = l;
    }
    r && !i && this.j(t);
  }
  j(t) {
    t === g ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class ps extends Mt {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === g ? void 0 : t;
  }
}
class us extends Mt {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== g);
  }
}
class fs extends Mt {
  constructor(t, e, s, i, o) {
    super(t, e, s, i, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = J(this, t, e, 0) ?? g) === P) return;
    const s = this._$AH, i = t === g && s !== g || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, o = t !== g && (s === g || i);
    i && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class ys {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    J(this, t);
  }
}
const ms = { I: Y }, Ot = ct.litHtmlPolyfillSupport;
Ot == null || Ot(ft, Y), (ct.litHtmlVersions ?? (ct.litHtmlVersions = [])).push("3.3.3");
const gs = (n, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = s._$litPart$;
  if (i === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = i = new Y(t.insertBefore(pt(), o), o, void 0, e ?? {});
  }
  return i._$AI(n), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const q = globalThis;
let C = class extends Z {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = gs(e, this.renderRoot, this.renderOptions);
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
    return P;
  }
};
var Oe;
C._$litElement$ = !0, C.finalized = !0, (Oe = q.litElementHydrateSupport) == null || Oe.call(q, { LitElement: C });
const Pt = q.litElementPolyfillSupport;
Pt == null || Pt({ LitElement: C });
(q.litElementVersions ?? (q.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const vs = { attribute: !0, type: String, converter: kt, reflect: !1, hasChanged: Dt }, xs = (n = vs, t, e) => {
  const { kind: s, metadata: i } = e;
  let o = globalThis.litPropertyMetadata.get(i);
  if (o === void 0 && globalThis.litPropertyMetadata.set(i, o = /* @__PURE__ */ new Map()), s === "setter" && ((n = Object.create(n)).wrapped = !0), o.set(e.name, n), s === "accessor") {
    const { name: r } = e;
    return { set(a) {
      const c = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(r, c, n, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(r, void 0, n, a), a;
    } };
  }
  if (s === "setter") {
    const { name: r } = e;
    return function(a) {
      const c = this[r];
      t.call(this, a), this.requestUpdate(r, c, n, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function w(n) {
  return (t, e) => typeof e == "object" ? xs(n, t, e) : ((s, i, o) => {
    const r = i.hasOwnProperty(o);
    return i.constructor.createProperty(o, s), r ? Object.getOwnPropertyDescriptor(i, o) : void 0;
  })(n, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function k(n) {
  return w({ ...n, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const bs = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function $s(n, t) {
  return (e, s, i) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(n)) ?? null;
    };
    return bs(e, s, { get() {
      return o(this);
    } });
  };
}
class Ne extends Error {
  constructor(t, e, s = []) {
    super(e), this.code = t, this.errors = s;
  }
}
class ks {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new Ne(s.code ?? "unknown", s.message ?? String(e), s.errors ?? []);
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
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ws = { CHILD: 2 }, Re = (n) => (...t) => ({ _$litDirective$: n, values: t });
let De = class {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, e, s) {
    this._$Ct = t, this._$AM = e, this._$Ci = s;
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
const _s = {}, ce = Re(class extends De {
  constructor() {
    super(...arguments), this.ot = _s;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return P;
    } else if (this.ot === t) return P;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Ms } = ms, le = (n) => n, he = () => document.createComment(""), nt = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const r = s.insertBefore(he(), i), a = s.insertBefore(he(), i);
    e = new Ms(r, a, n, n.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, c = a !== n;
    if (c) {
      let l;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (l = n._$AU) !== a._$AU && e._$AP(l);
    }
    if (r !== i || c) {
      let l = e._$AA;
      for (; l !== r; ) {
        const d = le(l).nextSibling;
        le(s).insertBefore(l, i), l = d;
      }
    }
  }
  return e;
}, V = (n, t, e = n) => (n._$AI(t, e), n), As = {}, Es = (n, t = As) => n._$AH = t, Ss = (n) => n._$AH, zt = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const de = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, pe = Re(class extends De {
  constructor(n) {
    if (super(n), n.type !== ws.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(n, t, e) {
    let s;
    e === void 0 ? e = t : t !== void 0 && (s = t);
    const i = [], o = [];
    let r = 0;
    for (const a of n) i[r] = s ? s(a, r) : r, o[r] = e(a, r), r++;
    return { values: o, keys: i };
  }
  render(n, t, e) {
    return this.dt(n, t, e).values;
  }
  update(n, [t, e, s]) {
    const i = Ss(n), { values: o, keys: r } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), c = [];
    let l, d, h = 0, p = i.length - 1, u = 0, f = o.length - 1;
    for (; h <= p && u <= f; ) if (i[h] === null) h++;
    else if (i[p] === null) p--;
    else if (a[h] === r[u]) c[u] = V(i[h], o[u]), h++, u++;
    else if (a[p] === r[f]) c[f] = V(i[p], o[f]), p--, f--;
    else if (a[h] === r[f]) c[f] = V(i[h], o[f]), nt(n, c[f + 1], i[h]), h++, f--;
    else if (a[p] === r[u]) c[u] = V(i[p], o[u]), nt(n, i[h], i[p]), p--, u++;
    else if (l === void 0 && (l = de(r, u, f), d = de(a, h, p)), l.has(a[h])) if (l.has(a[p])) {
      const y = d.get(r[u]), x = y !== void 0 ? i[y] : null;
      if (x === null) {
        const v = nt(n, i[h]);
        V(v, o[u]), c[u] = v;
      } else c[u] = V(x, o[u]), nt(n, i[h], x), i[y] = null;
      u++;
    } else zt(i[p]), p--;
    else zt(i[h]), h++;
    for (; u <= f; ) {
      const y = nt(n, c[f + 1]);
      V(y, o[u]), c[u++] = y;
    }
    for (; h <= p; ) {
      const y = i[h++];
      y !== null && zt(y);
    }
    return this.ut = r, Es(n, c), P;
  }
}), X = 24, lt = 16, Cs = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Os = {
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
function At(n) {
  return Os[n];
}
const F = "n_inputs";
function Ps(n, t = "") {
  return { id: n, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const _ = 10, z = 20, N = 20, ue = 80;
function O(n, t = _) {
  return Math.round(n / t) * t;
}
function _t(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[F];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function U(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, _t(n, t))) : n.inputs : {};
}
const Ue = 14;
function Et(n, t = {}) {
  if (!n) return { w: ue, h: z + N };
  const e = U(n, t), s = Math.max(Object.keys(e).length, Object.keys(n.outputs).length, 1), i = Math.max(0, ...Object.keys(e).map((a) => a.length)) + Math.max(0, ...Object.keys(n.outputs).map((a) => a.length)), o = At(n.type) ? X + 8 : 0;
  return { w: Math.max(ue, O(i * 7 + 30 + o, _ * 2)), h: z + s * N + (n.variadic ? Ue : 0) };
}
function zs(n) {
  const { w: t, h: e } = Et(n), s = (a) => a.length ? Math.max(...a.map((c) => c.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs)), o = t - s(Object.keys(n.outputs)), r = Math.max(1, Math.min(1.6, (o - i - 8) / X, (e - z - 8) / lt));
  return { x: (i + o) / 2, y: (z + e) / 2, scale: r };
}
function fe(n, t) {
  const { w: e, h: s } = Et(t, n.params);
  return { x: n.x, y: n.y, w: e, h: s };
}
function K(n, t) {
  if (!t) return [];
  const { w: e } = Et(t, n.params), s = [];
  return Object.keys(U(t, n.params)).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + z + o * N + N / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + z + o * N + N / 2, dir: "out" })
  ), s;
}
function Be(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = O((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function ye(n, t) {
  const e = Math.round(t.c);
  (n.get(e) ?? n.set(e, []).get(e)).push(t);
}
function me(n, t, e, s, i) {
  const o = n.get(Math.round(t));
  return !!(o != null && o.some((r) => r.net !== i && r.lo < s - 0.5 && e < r.hi - 0.5));
}
const ge = [0, _, -_, 2 * _, -2 * _, 3 * _, -3 * _, 4 * _, -4 * _];
function Hs(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Ts(n, t = 15) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = new Array(n.length), o = /* @__PURE__ */ new Map();
  n.forEach((a, c) => {
    Hs(a.a, a.b, t) && (o.get(a.net) ?? o.set(a.net, []).get(a.net)).push(c);
  });
  const r = (a, c) => {
    for (let l = 0; l < a.length - 1; l++) {
      const [d, h] = [a[l], a[l + 1]];
      d.x === h.x ? ye(e, { c: d.x, lo: Math.min(d.y, h.y), hi: Math.max(d.y, h.y), net: c }) : ye(s, { c: d.y, lo: Math.min(d.x, h.x), hi: Math.max(d.x, h.x), net: c });
    }
  };
  for (const [a, c] of o) {
    const l = n[c[0]].a, d = Math.min(...c.map(($) => n[$].b.x)), h = c.map(($) => n[$].b.y), p = Math.min(l.y, ...h), u = Math.max(l.y, ...h), f = l.x + t / 2, y = d - t / 2, x = c.map(($) => n[$].x).find(($) => $ !== void 0);
    let v;
    if (x !== void 0)
      v = Math.min(Math.max(x, f), y);
    else {
      const $ = O((l.x + d) / 2);
      v = ge.map((B) => $ + B).find((B) => B > f && B < y && !me(e, B, p, u, a)) ?? $;
    }
    for (const $ of c)
      i[$] = Tt([l, { x: v, y: l.y }, { x: v, y: n[$].b.y }, n[$].b]), r(i[$], a);
  }
  return n.forEach(({ a, b: c, net: l }, d) => {
    if (i[d]) return;
    const h = Tt(Be(a, c, t));
    if (h.length === 6) {
      const p = Math.min(h[2].x, h[3].x), u = Math.max(h[2].x, h[3].x), f = ge.map((y) => h[2].y + y).find((y) => !me(s, y, p, u, l));
      f !== void 0 && (h[2] = { x: h[2].x, y: f }, h[3] = { x: h[3].x, y: f });
    }
    i[d] = h, r(h, l);
  }), { routes: i, junctions: js(n.map((a) => a.net), i) };
}
function js(n, t) {
  const e = /* @__PURE__ */ new Map();
  n.forEach((i, o) => (e.get(i) ?? e.set(i, []).get(i)).push(t[o]));
  const s = [];
  for (const [i, o] of e) {
    if (o.length < 2) continue;
    const r = [];
    for (const c of o) for (let l = 0; l < c.length - 1; l++) r.push([c[l], c[l + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const l of c.slice(1, -1)) {
        const d = `${l.x},${l.y}`;
        if (a.has(d)) continue;
        a.add(d);
        const h = /* @__PURE__ */ new Set();
        for (const [p, u] of r)
          if (p.x === u.x && Math.abs(p.x - l.x) < 0.5) {
            const f = Math.min(p.y, u.y), y = Math.max(p.y, u.y);
            l.y >= f - 0.5 && l.y <= y + 0.5 && (f < l.y - 0.5 && h.add("u"), y > l.y + 0.5 && h.add("d"));
          } else if (p.y === u.y && Math.abs(p.y - l.y) < 0.5) {
            const f = Math.min(p.x, u.x), y = Math.max(p.x, u.x);
            l.x >= f - 0.5 && l.x <= y + 0.5 && (f < l.x - 0.5 && h.add("l"), y > l.x + 0.5 && h.add("r"));
          }
        h.size >= 3 && s.push({ x: l.x, y: l.y, net: i });
      }
  }
  return s;
}
function ve(n, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let s = 0; s < t.length - 1; s++) {
    const [i, o] = [t[s], t[s + 1]], r = {
      x: Math.min(Math.max(n.x, Math.min(i.x, o.x)), Math.max(i.x, o.x)),
      y: Math.min(Math.max(n.y, Math.min(i.y, o.y)), Math.max(i.y, o.y))
    }, a = Math.hypot(n.x - r.x, n.y - r.y);
    a < e.d && (e = { d: a, q: r });
  }
  return e;
}
function Tt(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const Ie = 5, Ve = 6;
function Ls(n, t = Ie, e = Ve) {
  const s = [], i = (o) => {
    let r = 0, a = s.length;
    for (; r < a; ) {
      const c = r + a >> 1;
      s[c].x <= o ? r = c + 1 : a = c;
    }
    return r;
  };
  for (const { pts: o, net: r } of n)
    for (let a = 0; a < o.length - 1; a++) {
      const [c, l] = [o[a], o[a + 1]];
      c.x === l.x && s.push({ x: c.x, y1: Math.min(c.y, l.y), y2: Math.max(c.y, l.y), net: r });
    }
  return s.sort((o, r) => o.x - r.x), n.map(
    ({ pts: o, net: r }) => o.slice(0, -1).map((a, c) => {
      const l = o[c + 1];
      if (a.y !== l.y) return [];
      const d = Math.min(a.x, l.x) + e + t, h = Math.max(a.x, l.x) - e - t, p = [];
      for (let u = i(d); u < s.length && s[u].x < h; u++) {
        const f = s[u];
        f.net !== r && a.y > f.y1 + 1 && a.y < f.y2 - 1 && p.push(f.x);
      }
      return p.sort((u, f) => l.x > a.x ? u - f : f - u), p.filter((u, f) => f === 0 || Math.abs(u - p[f - 1]) > 2 * t);
    })
  );
}
function xe(n, t = Ve, e, s = Ie) {
  const i = Tt(n);
  if (i.length < 2) return "";
  let o = `M${i[0].x} ${i[0].y}`;
  const r = (c) => {
    const l = e == null ? void 0 : e[c];
    if (!(l != null && l.length)) return;
    const [d, h] = [i[c], i[c + 1]], p = Math.sign(h.x - d.x);
    for (const u of l) o += `L${u - p * s} ${d.y}A${s} ${s} 0 0 ${p > 0 ? 1 : 0} ${u + p * s} ${d.y}`;
  };
  for (let c = 1; c < i.length - 1; c++) {
    r(c - 1);
    const [l, d, h] = [i[c - 1], i[c], i[c + 1]], p = Math.hypot(d.x - l.x, d.y - l.y), u = Math.hypot(h.x - d.x, h.y - d.y), f = Math.min(t, p / 2, u / 2);
    if (f <= 0 || l.x === d.x && d.x === h.x || l.y === d.y && d.y === h.y) {
      o += `L${d.x} ${d.y}`;
      continue;
    }
    const y = d.x - Math.sign(d.x - l.x) * f, x = d.y - Math.sign(d.y - l.y) * f, v = d.x + Math.sign(h.x - d.x) * f, $ = d.y + Math.sign(h.y - d.y) * f;
    o += `L${y} ${x}Q${d.x} ${d.y} ${v} ${$}`;
  }
  r(i.length - 2);
  const a = i[i.length - 1];
  return `${o}L${a.x} ${a.y}`;
}
function be(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function Ns(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
function Ke(n, t, e, s, i = 1) {
  const o = At(n);
  if (!o) return "";
  const r = t - X * i / 2, a = e - lt * i / 2;
  return b`<g class="glyph" transform="translate(${r} ${a}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? b`<path class="axes" d=${Cs} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? b`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function Rs(n, t = 26) {
  if (!At(n)) return "";
  const e = t * lt / X;
  return b`<svg width=${t} height=${e} viewBox="-1 -1 ${X + 2} ${lt + 2}" aria-hidden="true">
    ${Ke(n, X / 2, lt / 2, "currentColor")}</svg>`;
}
function $e(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class Ds {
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
    const s = t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((r) => r.id), ...e]);
    let o = 1;
    for (; i.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, i) {
    if (!this.catalog.get(t)) throw new Error(`unknown block type ${t}`);
    return { id: this.newId(t, i), type: t, x: e, y: s, params: {} };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => Ns(t, fe(e, this.catalog.get(e.type)))).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const c = fe(a, this.catalog.get(a.type));
      s = Math.min(s, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), r = Math.max(r, c.y + c.h);
    }
    return { x: s, y: i, w: o - s, h: r - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
class We {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = "Bausteine hinzufügen";
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => D(i, s)));
  }
}
class Us {
  constructor(t) {
    this.ids = t, this.label = "Bausteine löschen", this.removed = [], this.removedWires = [];
  }
  do(t) {
    const e = new Set(this.ids);
    this.removed = [], this.removedWires = [], t.plan.blocks.forEach((s, i) => e.has(s.id) && this.removed.push({ index: i, block: s })), t.plan.wires.forEach(
      (s, i) => (e.has(s.from[0]) || e.has(s.to[0])) && this.removedWires.push({ index: i, wire: s })
    ), t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !e.has(s.from[0]) && !e.has(s.to[0]));
  }
  undo(t) {
    for (const { index: e, block: s } of this.removed) t.plan.blocks.splice(e, 0, s);
    for (const { index: e, wire: s } of this.removedWires) t.plan.wires.splice(e, 0, s);
  }
}
class ke {
  constructor(t, e, s) {
    this.ids = t, this.dx = e, this.dy = s, this.label = "Verschieben";
  }
  shift(t, e, s) {
    const i = new Set(this.ids);
    for (const o of t.plan.blocks)
      i.has(o.id) && (o.x += e, o.y += s);
  }
  do(t) {
    this.shift(t, this.dx, this.dy);
  }
  undo(t) {
    this.shift(t, -this.dx, -this.dy);
  }
}
function D(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class Bs {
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
function Is(n, t) {
  return n === t || n === "INT" && t === "REAL";
}
function ht(n, t, e, s) {
  const i = n.block(t), o = i && n.catalog.get(i.type);
  return s === "in" ? i && U(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function ot(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function yt(n) {
  return `${n[0]}.${n[1]}`;
}
function Vs(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => yt(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function qe(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function Ks(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const a of n.plan.wires)
    a.delay || s && D(a, s) || (i.get(a.from[0]) ?? i.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...i.get(a) ?? []));
  }
  return !1;
}
function Ht(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? "Zwei Eingänge" : "Zwei Ausgänge" };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], r = ht(n, i.id, i.name, "out"), a = ht(n, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: "Unbekannter Anschluss" };
  if (!Is(r, a)) return { ok: !1, reason: `${r} → ${a} braucht einen Umwandlungsbaustein` };
  const c = { from: [i.id, i.name], to: [o.id, o.name] }, l = qe(n, o.id, o.name), d = l && !(s && D(l, s)) ? l : void 0;
  if (d && D(d, c)) return { ok: !1, reason: "Bereits verbunden" };
  Ks(n, i.id, o.id, d ?? s) && (c.delay = !0);
  const h = Vs(n, yt(c.from));
  return h !== void 0 && (c.x = h), { ok: !0, wire: c, replaces: d };
}
function Ws(n, t, e, s) {
  let i = null, o = e;
  for (const r of n.plan.blocks)
    for (const a of K(r, n.catalog.get(r.type))) {
      if (a.dir !== s) continue;
      const c = Math.hypot(a.x - t.x, a.y - t.y);
      c <= o && (o = c, i = { ...a, id: r.id });
    }
  return i;
}
class rt {
  constructor(t, e, s = "Drähte ändern") {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => D(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => D(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => D(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class we {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = "Abzweigung verschieben", this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => yt(e.from) === this.net);
  }
  do(t) {
    const e = this.wires(t);
    this.prev = e.map((s) => s.x);
    for (const s of e)
      this.x === void 0 ? delete s.x : s.x = this.x;
  }
  undo(t) {
    this.wires(t).forEach((e, s) => {
      this.prev[s] === void 0 ? delete e.x : e.x = this.prev[s];
    });
  }
}
class qs {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = "Negieren";
  }
  flip(t) {
    const e = t.block(this.id);
    if (!e) return;
    const s = new Set(e.neg ?? []);
    s.has(this.port) ? s.delete(this.port) : s.add(this.port), s.size ? e.neg = [...s].sort() : delete e.neg;
  }
  do(t) {
    this.flip(t);
  }
  undo(t) {
    this.flip(t);
  }
}
class Fe {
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
function Bt(n) {
  return n === "BOOL" ? !1 : 0;
}
function Fs(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Gs(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).map(([i, o]) => {
    const r = n.meta[i] ?? {}, a = Fs(i, o, r);
    return {
      key: i,
      ...a,
      type: a.kind === "optional" ? e : a.type,
      default: o,
      meta: r,
      desc: n.port_desc[i] ?? r.desc ?? "",
      input: !1
    };
  });
  for (const [i, o] of Object.entries(U(n, t)))
    s.push({
      key: i,
      kind: o === "BOOL" ? "bool" : "number",
      type: o,
      default: n.input_defaults[i] ?? Bt(o),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function It(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Zs(n, t) {
  let e;
  if (n.kind === "bool") e = !!t;
  else if (n.kind === "entity" || n.kind === "text") e = String(t).trim();
  else if (n.kind === "choice") {
    if (e = String(t), !n.meta.options.includes(e)) return { ok: !1, error: "Ungültige Auswahl" };
  } else {
    const s = String(t).trim();
    if (n.kind === "optional" && !s) return { ok: !0, value: void 0 };
    if (n.kind === "optional" && n.type === "BOOL") e = s === "true" || s === "1";
    else {
      if (!s && n.kind === "number") return { ok: !0, value: void 0 };
      const i = It(s);
      if (i === null) return { ok: !1, error: "Keine Zahl" };
      if (n.meta.min !== void 0 && i < n.meta.min) return { ok: !1, error: `Mindestens ${n.meta.min}` };
      if (n.meta.max !== void 0 && i > n.meta.max) return { ok: !1, error: `Höchstens ${n.meta.max}` };
      e = i;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function dt(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : n;
}
function Xs(n, t, e) {
  const s = n.block(t), i = s && n.catalog.get(s.type), o = s && U(i, s.params)[e];
  if (!s || !i || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: r ? s.params[e] : i.input_defaults[e] ?? Bt(o), explicit: r, type: o };
}
class Vt {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = "Eigenschaften", this.before = {};
  }
  apply(t, e) {
    const s = t.block(this.id);
    s && (e.params && (s.params = structuredClone(e.params)), e.comment !== void 0 && (e.comment ? s.comment = e.comment : delete s.comment), e.neg && (e.neg.length ? s.neg = [...e.neg] : delete s.neg));
  }
  do(t) {
    const e = t.block(this.id);
    e && (this.before = {}, this.patch.params && (this.before.params = structuredClone(e.params)), this.patch.comment !== void 0 && (this.before.comment = e.comment ?? ""), this.patch.neg && (this.before.neg = [...e.neg ?? []]), this.apply(t, this.patch));
  }
  undo(t) {
    this.apply(t, this.before);
  }
}
function Js(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const o = { ...i.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const r = new Vt(t, { params: o });
  return r.label = "Konstante", r;
}
function Qs(n, t, e) {
  const s = n.block(t), i = s && n.catalog.get(s.type), o = i == null ? void 0 : i.variadic;
  if (!s || !i || !o || e < o.min || e > o.max || e === _t(i, s.params)) return null;
  const r = new Set(Object.keys(U(i, { [F]: e }))), a = (h) => h in i.inputs && !r.has(h), c = Object.fromEntries(Object.entries(s.params).filter(([h]) => !a(h)));
  e === o.min ? delete c[F] : c[F] = e;
  const l = [], d = n.plan.wires.filter((h) => h.to[0] === t && a(h.to[1]));
  return d.length && l.push(new rt(d, [])), l.push(new Vt(t, { params: c, neg: (s.neg ?? []).filter((h) => !a(h)) })), new Fe(l, e > _t(i, s.params) ? "Eingang hinzufügen" : "Eingang entfernen");
}
class Ys {
  constructor(t) {
    this.patch = t, this.label = "Planeinstellungen", this.before = {};
  }
  do(t) {
    const e = t.plan;
    this.before = Object.fromEntries(Object.keys(this.patch).map((s) => [s, e[s]])), Object.assign(t.plan, this.patch);
  }
  undo(t) {
    Object.assign(t.plan, this.before);
  }
}
function _e(n) {
  const t = {};
  return n.name.trim() || (t.name = "Name fehlt"), n.mode !== "event" && n.mode !== "cycle" && (t.mode = "Unbekannter Modus"), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
const A = 8, xt = 3.5;
function ti(n) {
  const t = n.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = n.params.value;
  return e == null ? "" : String(e);
}
function ei(n) {
  if (!n) return [];
  const t = n.split(/\r?\n/).map((e) => e.length > 40 ? `${e.slice(0, 39)}…` : e);
  return t.length > 3 ? [...t.slice(0, 2), `${t[2]} …`] : t;
}
function si(n) {
  return `M0 ${z}V${A}a${A} ${A} 0 0 1 ${A} -${A}H${n - A}a${A} ${A} 0 0 1 ${A} ${A}V${z}Z`;
}
function ii(n, t, e) {
  const s = e - Ue + 2, i = (o, r, a, c) => b`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${s})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return b`${t < n.max ? i(5, t + 1, !0, `Eingang hinzufügen (max. ${n.max})`) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, "Letzten Eingang entfernen") : ""}`;
}
function Me(n, t, e, s = /* @__PURE__ */ new Set()) {
  const { w: i, h: o } = Et(t, n.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", a = Object.entries(U(t, n.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), l = new Set(n.neg ?? []), d = ti(n), h = t ? `${t.title} (${n.type})
${t.desc}` : `Unbekannter Typ ${n.type}`, p = (y) => z + y * N + N / 2, u = ei(n.comment), f = o + (d ? 26 : 13);
  return b`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"}" data-id=${n.id}
       transform="translate(${n.x} ${n.y})">
      <title>${h}</title>
      ${e ? b`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${A + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${A}></rect>
      <rect class="body" width=${i} height=${o} rx=${A}></rect>
      <path class="header" d=${si(i)} fill=${r}></path>
      <text class="symbol" x=${i / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t ? (() => {
    const y = zs(t);
    return Ke(n.type, y.x, y.y, r, y.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${t != null && t.variadic ? ii(t.variadic, _t(t, n.params), o) : ""}
      ${d ? b`<text class="sub" x=${i / 2} y=${o + 13}>${d}</text>` : ""}
      ${u.length ? b`<text class="comment" x=${i / 2} y=${f}>${u.map(
    (y, x) => b`<tspan x=${i / 2} dy=${x ? 12 : 0}>${y}</tspan>`
  )}</text>` : ""}
      ${a.map(([y, x], v) => {
    if (!s.has(y)) return "";
    const $ = Object.prototype.hasOwnProperty.call(n.params, y), B = $ ? n.params[y] : (t == null ? void 0 : t.input_defaults[y]) ?? Bt(x), vt = dt(B), Xt = l.has(y) ? -11 : -7;
    return b`<g class="const ${x} ${$ ? "explicit" : ""}" data-const=${y}>
            <title>Konstante ${y} = ${vt}${$ ? "" : " (Standard)"}
${x === "BOOL" ? "Klicken: umschalten" : "Klicken: ändern"}</title>
            <rect x=${Xt - vt.length * 6 - 6} y=${p(v) - 7} width=${vt.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${Xt - 3} y=${p(v) + 3.5} text-anchor="end">${vt}</text>
          </g>`;
  })}
      ${a.map(
    ([y, x], v) => b`
          <g class="port in ${x}" data-port=${y} data-dir="in">
            <title>${y} (${x}): ${(t == null ? void 0 : t.port_desc[y]) ?? ""}${x === "BOOL" ? `
Doppelklick: negieren` : ""}</title>
            <circle class="hit" cx="0" cy=${p(v)} r="8"></circle>
            ${l.has(y) ? b`<circle class="neg" cx=${-xt - 1} cy=${p(v)} r=${xt + 0.5}></circle>` : b`<circle class="dot" cx="0" cy=${p(v)} r=${xt}></circle>`}
            <text x="8" y=${p(v) + 3.5}>${y}</text>
          </g>`
  )}
      ${c.map(
    ([y, x], v) => b`
          <g class="port out ${x}" data-port=${y} data-dir="out">
            <title>${y} (${x}): ${(t == null ? void 0 : t.port_desc[y]) ?? ""}</title>
            <circle class="hit" cx=${i} cy=${p(v)} r="8"></circle>
            <circle class="dot" cx=${i} cy=${p(v)} r=${xt}></circle>
            <text x=${i - 8} y=${p(v) + 3.5} text-anchor="end">${y}</text>
          </g>`
  )}
    </g>`;
}
const ni = {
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
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14"
};
function E(n, t = 18) {
  return b`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${ni[n] ?? ""}></path></svg>`;
}
var oi = Object.defineProperty, Ge = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && oi(t, e, i), i;
};
const jt = "application/x-yaac-block", Kt = class Kt extends C {
  constructor() {
    super(...arguments), this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.onPointerDown = (t) => {
      var o;
      if (!this.editor || this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = this.targetOf(t);
      this.constEdit && this.commitConst();
      const s = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" ? `j:${e.net}` : e.kind === "block" ? `b:${e.id}` : e.kind === "wire" ? `w:${e.key}` : null;
      if (s && t.button === 0) {
        const r = s, a = performance.now();
        if (((o = this.lastPortClick) == null ? void 0 : o.key) === r && a - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" ? this.editor.resetBus(e.net) : e.kind === "block" ? this.requestEdit(e.id) : e.kind === "wire" && this.editor.deleteWire(e.key);
          return;
        }
        this.lastPortClick = { key: r, t: a };
      }
      if (e.kind === "inputs" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t));
        return;
      }
      if (e.kind === "const" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t)), this.startConstEdit(e.id, e.port);
        return;
      }
      const i = t.button === 1 || this.spaceDown;
      this.classList.toggle("panning", i), this.editor.pointerDown(e, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: i });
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
      (e = t.dataTransfer) != null && e.types.includes(jt) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(jt);
      !e || !this.editor || (t.preventDefault(), this.editor.addBlock(e, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var r, a;
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const s = t.ctrlKey || t.metaKey, i = t.key.toLowerCase();
      let o = !0;
      if (t.key === " ")
        this.spaceDown = !0, this.classList.add("space");
      else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
      else if (t.key === "Escape")
        e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
      else if (s && i === "z" && !t.shiftKey) e.undo();
      else if (s && (i === "y" || i === "z" && t.shiftKey)) e.redo();
      else if (s && i === "a") e.selectAll();
      else if (s && (i === "c" || i === "x")) {
        const c = i === "c" ? e.copySelection() : e.cutSelection();
        c && ((r = navigator.clipboard) == null || r.writeText(JSON.stringify(c)).catch(() => {
        })), this.memo = c ? JSON.stringify(c) : this.memo;
      } else if (s && i === "v") {
        const c = this.memo;
        (((a = navigator.clipboard) == null ? void 0 : a.readText()) ?? Promise.reject()).then((l) => e.paste(l) || (c ? e.paste(c) : !1)).catch(() => c && e.paste(c));
      } else if (t.key.startsWith("Arrow") && !s) {
        const c = t.shiftKey ? 5 : 1, l = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
        e.nudge(l[0] * c, l[1] * c);
      } else i === "f" && !s ? this.fit() : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
      o && t.preventDefault();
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
    var e, s;
    t.has("editor") && ((e = this.unsub) == null || e.call(this), this.unsub = (s = this.editor) == null ? void 0 : s.onChange(() => this.schedule()));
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
    let e = null, s = null, i = null;
    for (const o of t.composedPath()) {
      if (o instanceof SVGGElement && o.dataset.inputs && (i = Number(o.dataset.inputs)), o instanceof SVGGElement && o.dataset.const && (s = o.dataset.const), o instanceof SVGGElement && o.dataset.port && (e = { port: o.dataset.port, dir: o.dataset.dir }), o instanceof SVGGElement && o.dataset.wire) return { kind: "wire", key: o.dataset.wire };
      if (o instanceof SVGGElement && o.dataset.junction) return { kind: "junction", net: o.dataset.junction };
      if (o instanceof SVGGElement && o.dataset.id)
        return s ? { kind: "const", id: o.dataset.id, port: s } : i !== null ? { kind: "inputs", id: o.dataset.id, n: i } : e ? { kind: "port", id: o.dataset.id, ...e } : { kind: "block", id: o.dataset.id };
      if (o === this) break;
    }
    return { kind: "canvas" };
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const s = this.editor, i = Xs(s.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        s.setConstant(t, e, !i.value);
        return;
      }
      this.constEdit = { id: t, port: e, text: dt(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = It(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0), this.focus(), !0);
  }
  renderConstEdit() {
    var d;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && K(s, e.model.catalog.get(s.type)).find((h) => h.dir === "in" && h.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, r = e.viewport.toScreen({ x: i.x + ((d = s.neg) != null && d.includes(t.port) ? -11 : -7), y: i.y }), a = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), l = `left:${r.x - c}px;top:${r.y - a / 2}px;width:${c}px;height:${a}px;font-size:${Math.max(11, 10 * o)}px`;
    return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${l}
      title="Konstante ${t.port}: leer = Standardwert, Enter übernimmt, Esc bricht ab" .value=${t.text}
      @input=${(h) => this.constEdit = { ...t, text: h.target.value, error: !1 }}
      @keydown=${(h) => {
      h.stopPropagation(), h.key === "Enter" ? this.commitConst() : h.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(h) => h.stopPropagation()} />`;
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
  renderWires(t) {
    const e = this.editor, s = Ls(t.lines);
    return b`${pe(
      t.lines,
      (i) => i.key,
      (i, o) => {
        const r = xe(i.pts, void 0, s[o]), a = e.wireSelection.has(i.key), c = !!i.wire.delay;
        return b`<g class="wire-g ${i.type ?? ""} ${a ? "selected" : ""} ${c ? "delay" : ""}" data-wire=${i.key}>
          <title>${i.key.replace(">", " → ")}${c ? " (Rückkopplung, 1 Takt verzögert)" : ""}
Klicken: auswählen · Ziehen: abzweigen · Alt+Ziehen: Abzweigung verschieben</title>
          <path class="wire-hit" d=${r}></path><path class="wire" d=${r}></path></g>`;
      }
    )}
    ${t.junctions.map(
      (i) => b`<g class="junction ${i.type ?? ""}" data-junction=${i.net}>
        <title>Abzweigung von ${i.net} – ziehen zum Verschieben, Doppelklick: automatisch</title>
        <circle class="hit" cx=${i.x} cy=${i.y} r="7"></circle><circle class="dot" cx=${i.x} cy=${i.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? Be(t.a, t.b) : [t.a, t.b];
    return b`
      <g class="targets">
        ${t.targets.map(
      (i) => b`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${xe(s)}></path>`;
  }
  render() {
    const t = this.editor;
    if (!t) return m``;
    const e = t.viewport, s = t.dragOffset, i = t.marquee, o = _ * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), c = t.layout(), l = t.wirePreview, d = new Set(t.model.plan.wires.map((p) => `${p.to[0]}.${p.to[1]}`)), h = (p) => new Set(Object.keys(U(t.model.catalog.get(p.type), p.params)).filter((u) => !d.has(`${p.id}.${u}`)));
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
            ${ce([c, a], () => this.renderWires(c))}
          </g>
          <g class="blocks">
            ${ce(
      [t.model, t.model.version, r],
      () => pe(
        t.model.plan.blocks,
        (p) => p.id,
        (p) => Me(p, t.model.catalog.get(p.type), t.selection.has(p.id), h(p))
      )
    )}
          </g>
          ${s ? b`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.model.plan.blocks.filter((p) => s.ids.has(p.id)).map((p) => Me(p, t.model.catalog.get(p.type), !0))}
              </g>` : ""}
          ${l ? this.renderPreview(l, e.scale) : ""}
          ${i ? b`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.model.plan.blocks.length ? "" : m`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      ${t.hint ? m`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${E("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${E("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${E("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
Kt.styles = Q`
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
    .empty b { display: block; color: var(--yaac-text); font-size: 16px; margin-bottom: 4px; }
  `;
let mt = Kt;
Ge([
  w({ attribute: !1 })
], mt.prototype, "editor");
Ge([
  k()
], mt.prototype, "constEdit");
customElements.define("yaac-canvas", mt);
var ri = Object.defineProperty, Ze = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && ri(t, e, i), i;
};
const Lt = {
  io: "Ein-/Ausgänge",
  logic: "Logik",
  timer: "Zeit & Flanken",
  compare: "Vergleich",
  math: "Mathe",
  analog: "Analog",
  control: "Regler",
  select: "Auswahl",
  convert: "Umwandlung"
};
function ai(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(Lt)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${Lt[i.category] ?? ""}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const Wt = class Wt extends C {
  constructor() {
    super(...arguments), this.catalog = [], this.filter = "";
  }
  render() {
    const t = ai(this.catalog, this.filter);
    return m`
      <label class="search">
        ${E("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(e) => this.filter = e.target.value} />
      </label>
      <div class="list">
        ${t.length ? "" : m`<div class="none">Nichts gefunden</div>`}
        ${t.map(
      ([e, s]) => m`
            <h4>${Lt[e] ?? e}<span>${s.length}</span></h4>
            ${s.map(
        (i) => m`
                <div class="item" draggable="true" title=${`${i.title} (${i.type})
${i.desc}`}
                     @dragstart=${(o) => {
          o.dataTransfer.setData(jt, i.type), o.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${i.color}">${At(i.type) ? Rs(i.type) : i.symbol}</span>
                  <span class="text"><span class="name">${i.title || i.type}</span><span class="type">${i.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Wt.styles = Q`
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
let gt = Wt;
Ze([
  w({ attribute: !1 })
], gt.prototype, "catalog");
Ze([
  k()
], gt.prototype, "filter");
customElements.define("yaac-library", gt);
const ci = ["number", "input_number"], li = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], hi = /* @__PURE__ */ new Set([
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
]), di = [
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
], pi = ["sensor", "number", "input_number", "counter"];
function Xe(n, t) {
  var s;
  if (n.startsWith("weather.")) return !0;
  const e = (s = t == null ? void 0 : t.attributes) == null ? void 0 : s.data;
  return Array.isArray(e) && e.length > 0 && typeof e[0] == "object" && e[0] !== null && "datetime" in e[0];
}
function ui(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !Xe(e, s)) return `${e} hat keine Stundenvorhersage (weder weather.* noch Attribut data).`;
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), r = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || r in (s.attributes ?? {}) ? null : `${e} liefert „${r}“ nur als Vorhersage, nicht als Zustand: für hours_back eine history_entity wählen oder hours_back = 0.`;
}
function fi(n, t = "entity_id") {
  var o, r;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (r = n.meta[t]) == null ? void 0 : r.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function yi(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return Xe(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out") return (e.type === "BOOL" ? li : ci).includes(s);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? di.includes(s) || hi.has(i) : pi.includes(s) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function mi(n, t, e = "", s = !1, i = 100) {
  var a, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const l of Object.keys(n).sort()) {
    const d = n[l];
    if (t && !s && !yi(l, d, t)) continue;
    const h = String(((a = d.attributes) == null ? void 0 : a.friendly_name) ?? ""), p = `${l} ${h}`.toLowerCase();
    if (o.every((u) => p.includes(u)) && (r.push({ id: l, name: h, state: d.state, unit: String(((c = d.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), r.length >= i))
      break;
  }
  return r;
}
function gi(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Je = Q`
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
var vi = Object.defineProperty, tt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && vi(t, e, i), i;
};
const qt = class qt extends C {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1;
  }
  get options() {
    const t = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return mi(this.states, this.entityRole, t, this.all, 100);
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
      ${this.open ? m`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, i) => m`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : m`<div class="empty">Keine passende Entität</div>`}
            ${this.entityRole ? m`<div class="foot"><span>${t.length >= 100 ? "Erste 100 Treffer" : `${t.length} Treffer`}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    alle Entitäten</label></div>` : ""}
          </div>` : ""}`;
  }
};
qt.styles = Q`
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
let H = qt;
tt([
  w()
], H.prototype, "value");
tt([
  w({ attribute: !1 })
], H.prototype, "states");
tt([
  w({ attribute: !1 })
], H.prototype, "entityRole");
tt([
  k()
], H.prototype, "open");
tt([
  k()
], H.prototype, "all");
tt([
  k()
], H.prototype, "active");
customElements.define("yaac-entity-picker", H);
var xi = Object.defineProperty, et = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && xi(t, e, i), i;
};
const Ft = class Ft extends C {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.states = {}, this.raw = {}, this.comment = "", this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !(t.composedPath()[0] instanceof HTMLTextAreaElement)) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Gs(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const s of this.fields) {
      const i = Object.prototype.hasOwnProperty.call(t, s.key), o = i ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : dt(o) : s.kind === "number" ? e[s.key] = i ? dt(o) : "" : e[s.key] = String(o ?? "");
    }
    this.raw = e, this.comment = this.block.comment ?? "", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  parsed() {
    return this.fields.map((t) => ({ f: t, r: Zs(t, this.raw[t.key]) }));
  }
  apply() {
    const t = this.parsed();
    if (t.some(({ r: i }) => !i.ok)) return;
    const e = F in this.block.params ? { [F]: this.block.params[F] } : {};
    for (const { f: i, r: o } of t)
      i.input && this.wired.has(i.key) ? i.key in this.block.params && (e[i.key] = this.block.params[i.key]) : o.ok && o.value !== void 0 && (e[i.key] = o.value);
    const s = { params: e, comment: this.comment.trim() };
    this.dispatchEvent(new CustomEvent("apply", { detail: s }));
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e };
  }
  renderInput(t, e) {
    var a;
    const s = this.raw[t.key], i = t.input && this.wired.has(t.key), o = (c) => this.set(t.key, c.target.value);
    if (t.kind === "entity")
      return m`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${fi(this.entry, t.key)}
        @change=${(c) => this.set(t.key, c.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return m`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${i}
        @change=${(c) => this.set(t.key, c.target.checked)} />${s ? "1 (an)" : "0 (aus)"}</label>`;
    if (t.kind === "choice")
      return m`<select .value=${String(s)} @change=${o}>
        ${t.meta.options.map((c) => m`<option value=${c} ?selected=${c === String(s)}>${c}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return m`<select .value=${String(s)} @change=${o}>
        <option value="" ?selected=${s === ""}>leer: letzten Wert halten</option>
        <option value="false" ?selected=${s === "false"}>0 (aus)</option>
        <option value="true" ?selected=${s === "true"}>1 (an)</option></select>`;
    if (t.kind === "text" && ((a = t.meta.suggest) != null && a.length)) {
      const c = `sg-${t.key}`;
      return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list=${c} .value=${String(s)} @input=${o} />
        <datalist id=${c}>${t.meta.suggest.map((l) => m`<option value=${l}></option>`)}</datalist>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const c = String(this.raw.entity_id ?? "");
      return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="attrs" .value=${String(s)} placeholder="leer = Zustand" @input=${o} />
        <datalist id="attrs">${gi(this.states, c).map((l) => m`<option value=${l}></option>`)}</datalist>`;
    }
    const r = t.kind === "optional" ? "leer: letzten Wert halten" : t.kind === "number" ? `Standard ${dt(t.default)}` : "";
    return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${i ? "verdrahtet" : r} ?disabled=${i} @input=${o} />`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? m` <span class="unit">[${t.meta.unit}]</span>` : g;
    return m`<div class="row">
      <label title=${t.key}>${t.key}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? m`<div class="err">${e}</div>` : g}
        ${t.desc ? m`<div class="help">${t.desc}${t.input && this.wired.has(t.key) ? " · verdrahtet" : ""}</div>` : g}
      </div>
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? ui(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: a, r: c }) => [a.key, c.ok ? void 0 : c.error])), i = this.fields.filter((a) => !a.input), o = this.fields.filter((a) => a.input), r = e.some(({ f: a, r: c }) => !c.ok && !(a.input && this.wired.has(a.key)));
    return m`
      <div class="card" tabindex="-1" role="dialog" aria-label="Eigenschaften ${this.block.id}" @pointerdown=${(a) => a.stopPropagation()}>
        <header>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.block.id} · ${t.type}</div></div>
        </header>
        <div class="body">
          ${t.desc ? m`<p class="desc">${t.desc}</p>` : g}
          ${this.warning() ? m`<p class="warn">${this.warning()}</p>` : g}
          ${i.length ? m`<h3>Parameter</h3>${i.map((a) => this.renderField(a, s.get(a.key)))}` : g}
          ${o.length ? m`<h3>Konstanten an Eingängen</h3>${o.map((a) => this.renderField(a, s.get(a.key)))}` : g}
          <h3>Kommentar</h3>
          <textarea rows="2" placeholder="Wird unter dem Baustein angezeigt" .value=${this.comment}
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
Ft.styles = Je;
let T = Ft;
et([
  w({ attribute: !1 })
], T.prototype, "block");
et([
  w({ attribute: !1 })
], T.prototype, "entry");
et([
  w({ attribute: !1 })
], T.prototype, "wired");
et([
  w({ attribute: !1 })
], T.prototype, "states");
et([
  k()
], T.prototype, "raw");
et([
  k()
], T.prototype, "comment");
customElements.define("yaac-block-dialog", T);
var bi = Object.defineProperty, st = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && bi(t, e, i), i;
};
const Gt = class Gt extends C {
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
    return { name: this.name.trim(), mode: this.mode, cycle_ms: It(this.cycle) ?? NaN, enabled: this.enabled };
  }
  apply() {
    const t = this.values;
    if (Object.keys(_e(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = _e(this.values), e = (s) => (i) => s(i.target.value);
    return m`
      <div class="card" tabindex="-1" role="dialog" aria-label="Planeinstellungen" @pointerdown=${(s) => s.stopPropagation()}>
        <header><div><h2>Planeinstellungen</h2><div class="sub">${this.plan.id}</div></div></header>
        <div class="body">
          <div class="row"><label>Name</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? m`<div class="err">${t.name}</div>` : g}</div></div>
          <div class="row"><label>Modus</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>Ereignis</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>Zyklus</option>
            </select>
            <div class="help">${this.mode === "event" ? "Rechnet nur, wenn sich ein Eingang ändert oder ein Zeitbaustein weckt." : "Rechnet den ganzen Plan in festem Takt."}</div></div></div>
          ${this.mode === "cycle" ? m`<div class="row"><label>Zykluszeit <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? m`<div class="err">${t.cycle_ms}</div>` : g}</div></div>` : g}
          <div class="row"><label>Aktiv</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />Plan läuft in Home Assistant</label>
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
Gt.styles = Je;
let j = Gt;
st([
  w({ attribute: !1 })
], j.prototype, "plan");
st([
  w({ type: Boolean })
], j.prototype, "saved");
st([
  k()
], j.prototype, "name");
st([
  k()
], j.prototype, "mode");
st([
  k()
], j.prototype, "cycle");
st([
  k()
], j.prototype, "enabled");
customElements.define("yaac-plan-dialog", j);
function $i(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function ki(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function wi(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((l) => n.catalog.has(l.type)).map((l) => {
    const d = n.newId(l.type, i);
    return i.add(d), o.set(l.id, d), { ...structuredClone(l), id: d, x: l.x + e, y: l.y + s };
  }), a = t.wires.filter((l) => o.has(l.from[0]) && o.has(l.to[0])).map((l) => ({ ...l, from: [o.get(l.from[0]), l.from[1]], to: [o.get(l.to[0]), l.to[1]] })), c = new We(r, a);
  return c.label = "Einfügen", c;
}
class Ae {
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
    for (const s of [...this.ids]) e.has(s) || this.ids.delete(s);
  }
  get size() {
    return this.ids.size;
  }
  list() {
    return [...this.ids];
  }
}
const Ee = 0.2, Se = 4;
class _i {
  constructor(t = 0, e = 0, s = 1) {
    this.x = t, this.y = e, this.scale = s;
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
    const s = this.toWorld(t);
    this.scale = Math.min(Se, Math.max(Ee, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, i = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = i - t.x, this.y = i - t.y, this.scale = 1;
      return;
    }
    const o = Math.min((e - 2 * i) / t.w, (s - 2 * i) / t.h);
    this.scale = Math.min(Se, Math.max(Ee, Math.min(o, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Mi = 14, Ai = 2 * _;
class Ce {
  constructor(t, e) {
    this.selection = new Ae(), this.wireSelection = new Ae(), this.hint = "", this.viewport = new _i(), this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.model = new Ds(t, e), this.history = new Bs(this.model), this.model.onChange(() => {
      this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(ot)), this.emit();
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
    const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end);
    return be(e.x, e.y, s.x, s.y);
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
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, o = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      s ? ot(s) : "",
      i ? `${i.net}:${i.x}` : ""
    ].join("|");
    if (o === this.layoutKey) return this.layoutCache;
    const r = (h) => {
      const p = this.model.block(h);
      return p ? e != null && e.ids.has(h) ? { ...p, x: p.x + e.dx, y: p.y + e.dy } : p : null;
    }, a = [];
    for (const h of this.model.plan.wires) {
      if (s && D(h, s)) continue;
      const p = r(h.from[0]), u = r(h.to[0]);
      if (!p || !u) continue;
      const f = K(p, this.model.catalog.get(p.type)).find((v) => v.dir === "out" && v.name === h.from[1]), y = K(u, this.model.catalog.get(u.type)).find((v) => v.dir === "in" && v.name === h.to[1]);
      if (!f || !y) continue;
      const x = yt(h.from);
      a.push({
        wire: h,
        key: ot(h),
        net: x,
        type: ht(this.model, h.from[0], h.from[1], "out"),
        from: { ...f, id: p.id },
        a: f,
        b: y,
        x: i && i.net === x ? i.x : h.x
      });
    }
    const { routes: c, junctions: l } = Ts(a), d = new Map(a.map((h) => [h.net, h.type]));
    return this.layoutKey = o, this.layoutCache = {
      lines: a.map(({ wire: h, key: p, net: u, type: f, from: y }, x) => ({ wire: h, key: p, net: u, type: f, from: y, pts: c[x] })),
      junctions: l.map((h) => ({ ...h, type: d.get(h.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? Ht(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: ht(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), i = Mi / this.viewport.scale, o = Ws(this.model, s, i, e);
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, a = i / 2;
    for (const c of this.layout().lines) {
      const { d: l, q: d } = ve(s, c.pts);
      l <= a && (a = l, r = { port: c.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.model.plan.blocks)
      for (const o of K(i, this.model.catalog.get(i.type))) {
        if (o.dir !== e) continue;
        const r = { ...o, id: i.id };
        s.push({ ...r, ok: Ht(this.model, t.fixed, r, t.detached).ok });
      }
    return s;
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  pointerDown(t, e, s = {}) {
    if (this.hint = "", s.pan) {
      this.gesture = { kind: "pan", last: e };
      return;
    }
    const i = !!(s.shift || s.ctrl);
    if (t.kind === "port") {
      this.startWire(t.id, t.port, t.dir, e);
      return;
    }
    if (t.kind === "wire") {
      i || this.selection.clear(), this.wireSelection.click(t.key, i), this.gesture = { kind: "wirePress", key: t.key, start: e, alt: !!s.alt }, this.emit();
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
    i || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, i), this.selection.has(t.id) && (this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: this.selection.list() })) : (i || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: i }), this.emit();
  }
  pointerMove(t) {
    const e = this.gesture;
    if (e.kind === "pan")
      this.viewport.pan(t.x - e.last.x, t.y - e.last.y), e.last = t;
    else if (e.kind === "move")
      e.dx = O((t.x - e.start.x) / this.viewport.scale), e.dy = O((t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "marquee")
      e.end = t;
    else if (e.kind === "wire")
      e.cursor = t, e.moved || (e.moved = Math.hypot(t.x - e.start.x, t.y - e.start.y) > 3);
    else if (e.kind === "wirePress") {
      if (Math.hypot(t.x - e.start.x, t.y - e.start.y) <= 3) return;
      this.dragFromWire(e, t);
    } else if (e.kind === "bus")
      e.x = O(e.x0 + (t.x - e.start.x) / this.viewport.scale);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new we(t.net, t.x));
    else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new ke(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = be(e.x, e.y, s.x, s.y);
      (i.w > 0 || i.h > 0) && this.selection.set(this.model.blocksIn(i), t.additive);
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, i) {
    const o = this.model.block(t), r = o && K(o, this.model.catalog.get(o.type)).find((l) => l.name === e && l.dir === s);
    if (!r) return;
    const a = s === "in" ? qe(this.model, t, e) : void 0;
    let c = { ...r, id: t };
    if (a) {
      const l = this.model.block(a.from[0]), d = K(l, this.model.catalog.get(l.type)).find((h) => h.dir === "out" && h.name === a.from[1]);
      d && (c = { ...d, id: l.id });
    }
    this.gesture = { kind: "wire", fixed: c, detached: a, start: i, cursor: i, moved: !1 }, this.hint = "", this.emit();
  }
  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  dragFromWire(t, e) {
    const s = this.layout().lines.find((o) => o.key === t.key);
    if (!s) {
      this.gesture = { kind: "none" };
      return;
    }
    if (t.alt) {
      const o = s.pts.length === 4 ? s.pts[1].x : null;
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = O(o + (e.x - t.start.x) / this.viewport.scale));
      return;
    }
    this.wireSelection.clear();
    const i = ve(this.viewport.toWorld(t.start), s.pts).q;
    this.gesture = { kind: "wire", fixed: s.from, start: t.start, cursor: e, moved: !0, anchor: i };
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => yt(e.from) === t && e.x !== void 0) && this.history.run(new we(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) return;
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new rt([t.detached], [], "Draht löschen"));
      return;
    }
    const s = Ht(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new rt(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return ht(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new qs(t, e)), !0);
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
    const s = this.viewport.toWorld(e), i = this.model.createBlock(t, O(s.x), O(s.y));
    return this.history.run(new We([i])), this.selection.set([i.id]), this.emit(), i.id;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(ot(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new rt(e, [], "Drähte löschen")), this.selection.size && s.push(new Us(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new Fe(s, "Löschen")), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => ot(s) === t);
    e.length && (this.history.run(new rt(e, [], "Draht löschen")), this.wireSelection.clear());
  }
  /** Change params and/or comment of a block as one undo step (no-op if nothing changes). */
  updateBlock(t, e) {
    const s = this.model.block(t);
    return !s || (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(s.params)) && (e.comment === void 0 || e.comment === (s.comment ?? "")) ? !1 : (this.history.run(new Vt(t, e)), !0);
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const o = Js(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = Qs(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, o]) => e[i] !== o));
    return Object.keys(s).length ? (this.history.run(new Ys(s)), !0) : !1;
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
    this.selection.size && this.history.run(new ke(this.selection.list(), t * _, e * _));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, $i(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  paste(t) {
    const e = typeof t == "string" ? ki(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = Ai * this.pasteCount, i = wi(this.model, e, s, s);
    return i.blocks.length ? (this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
const $t = ["auto", "light", "dark"], Qe = "yaac-theme";
function Ei(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function Si(n) {
  return $t[($t.indexOf(n) + 1) % $t.length];
}
function Ci() {
  try {
    const n = localStorage.getItem(Qe);
    return $t.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function Oi(n) {
  try {
    localStorage.setItem(Qe, n);
  } catch {
  }
}
const Pi = Q`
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
    color-scheme: dark;
  }
`;
var zi = Object.defineProperty, S = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && zi(t, e, i), i;
};
const Hi = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert"
}, Ti = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" }, Zt = class Zt extends C {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = Ci(), this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.media) == null || t.removeEventListener("change", this.onMedia);
  }
  willUpdate(t) {
    var e, s, i;
    !this.api && this.hass && (this.api = new ks(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Ei(this.themeMode, (s = (e = this.hass) == null ? void 0 : e.themes) == null ? void 0 : s.darkMode, !!((i = this.media) != null && i.matches)));
  }
  toggleTheme() {
    this.themeMode = Si(this.themeMode), Oi(this.themeMode);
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
    (e = this.unsub) == null || e.call(this), this.dialog = null, this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var s;
      return (s = this.canvas) == null ? void 0 : s.fit();
    });
  }
  async open(t) {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    const e = await this.api.getPlan(t);
    this.setEditor(new Ce(e, $e(this.catalog))), this.notify("");
  }
  newPlan() {
    const t = `plan_${Date.now().toString(36)}`;
    this.setEditor(new Ce(Ps(t, "Neuer Plan"), $e(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t)
      try {
        const e = t.model.toJSON(), s = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = s.rev, t.model.plan.enabled = s.enabled, t.history.markSaved(), this.notify(`Gespeichert (Revision ${s.rev})`), await this.refresh();
      } catch (e) {
        this.fail(e);
      }
  }
  editBlock(t) {
    var e;
    t && ((e = this.editor) != null && e.model.block(t)) && (this.dialog = { kind: "block", id: t });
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
    const s = t.model.block(e.id), i = s && t.model.catalog.get(s.type);
    if (!s || !i) return "";
    const o = new Set(t.model.plan.wires.filter((a) => a.to[0] === s.id).map((a) => a.to[1]));
    return m`<yaac-block-dialog .block=${s} .entry=${i} .wired=${o} .states=${((r = this.hass) == null ? void 0 : r.states) ?? {}}
      @close=${() => this.closeDialog()}
      @apply=${(a) => {
      t.updateBlock(s.id, a.detail), this.closeDialog();
    }}></yaac-block-dialog>`;
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof Ne)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden" : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((r) => r.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return m`
      <div class="toolbar">
        <div class="brand"><span class="logo">${E("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(r) => this.open(r.target.value)}>
            ${this.plans.map(
      (r) => m`<option value=${r.id} ?selected=${r.id === e}>${(r.id === e ? t.model.plan.name : r.name) || r.id}</option>`
    )}
            ${t && !s ? m`<option selected value="">${t.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" @click=${() => this.newPlan()}>${E("file")}<span class="label">Neu</span></button>
          <button title="Planeinstellungen" ?disabled=${!t} @click=${() => this.dialog = { kind: "plan" }}>${E("gear")}</button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${!(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${E("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${!(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${E("redo")}</button>
          <button title="Eigenschaften (Doppelklick, Enter)" ?disabled=${!(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${E("sliders")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${!(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${E("trash")}
          </button>
        </div>
        <span class="spacer"></span>
        ${t ? m`<span class="chip ${i}" title=${(s == null ? void 0 : s.error) ?? ""}><span class="led"></span>${Hi[i] ?? i}</span>
              <span class="chip count">${t.model.plan.blocks.length} Bausteine</span>` : ""}
        <button title=${Ti[this.themeMode]} @click=${() => this.toggleTheme()}>${E(o)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!t} @click=${() => this.save()}>
          ${E("save")}<span class="label">Speichern</span>${t != null && t.history.dirty ? m`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main" @yaac-edit-block=${(r) => this.editBlock(r.detail.id)}
        @keydown=${(r) => {
      (r.ctrlKey || r.metaKey) && r.key.toLowerCase() === "s" && (r.preventDefault(), this.save());
    }}>
        <yaac-library .catalog=${this.catalog}></yaac-library>
        <yaac-canvas .editor=${t}></yaac-canvas>
        ${this.renderDialog()}
        ${this.message ? m`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Zt.styles = [
  Pi,
  Q`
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
      .main { display: flex; flex: 1; min-height: 0; position: relative; overflow: hidden; }
      yaac-canvas { flex: 1; }
      @media (max-width: 760px) {
        yaac-library { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `
];
let M = Zt;
S([
  w({ attribute: !1 })
], M.prototype, "hass");
S([
  w({ type: Boolean })
], M.prototype, "narrow");
S([
  w({ attribute: !1 })
], M.prototype, "api");
S([
  k()
], M.prototype, "catalog");
S([
  k()
], M.prototype, "plans");
S([
  k()
], M.prototype, "editor");
S([
  k()
], M.prototype, "message");
S([
  k()
], M.prototype, "messageKind");
S([
  k()
], M.prototype, "dialog");
S([
  w({ attribute: !1 })
], M.prototype, "themeMode");
S([
  $s("yaac-canvas")
], M.prototype, "canvas");
customElements.define("yaac-panel", M);
export {
  M as YaacPanel
};
