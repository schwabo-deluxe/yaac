/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const jt = globalThis, oe = jt.ShadowRoot && (jt.ShadyCSS === void 0 || jt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ae = Symbol(), _e = /* @__PURE__ */ new WeakMap();
let os = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== ae) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (oe && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = _e.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && _e.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ns = (n) => new os(typeof n == "string" ? n : n + "", void 0, ae), ct = (n, ...t) => {
  const e = n.length === 1 ? n[0] : t.reduce((s, i, r) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[r + 1], n[0]);
  return new os(e, n, ae);
}, zs = (n, t) => {
  if (oe) n.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), i = jt.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = e.cssText, n.appendChild(s);
  }
}, Me = oe ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return Ns(e);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Bs, defineProperty: js, getOwnPropertyDescriptor: Ts, getOwnPropertyNames: Rs, getOwnPropertySymbols: Is, getPrototypeOf: Us } = Object, W = globalThis, Se = W.trustedTypes, Ds = Se ? Se.emptyScript : "", qt = W.reactiveElementPolyfillSupport, Mt = (n, t) => n, Ut = { toAttribute(n, t) {
  switch (t) {
    case Boolean:
      n = n ? Ds : null;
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
} }, le = (n, t) => !Bs(n, t), Ee = { attribute: !0, type: String, converter: Ut, reflect: !1, useDefault: !1, hasChanged: le };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), W.litPropertyMetadata ?? (W.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let dt = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Ee) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(t, s, e);
      i !== void 0 && js(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: i, set: r } = Ts(this.prototype, t) ?? { get() {
      return this[e];
    }, set(o) {
      this[e] = o;
    } };
    return { get: i, set(o) {
      const a = i == null ? void 0 : i.call(this);
      r == null || r.call(this, o), this.requestUpdate(t, a, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Ee;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Mt("elementProperties"))) return;
    const t = Us(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Mt("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Mt("properties"))) {
      const e = this.properties, s = [...Rs(e), ...Is(e)];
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
      for (const i of s) e.unshift(Me(i));
    } else t !== void 0 && e.push(Me(t));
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
    return zs(t, this.constructor.elementStyles), t;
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
    var r;
    const s = this.constructor.elementProperties.get(t), i = this.constructor._$Eu(t, s);
    if (i !== void 0 && s.reflect === !0) {
      const o = (((r = s.converter) == null ? void 0 : r.toAttribute) !== void 0 ? s.converter : Ut).toAttribute(e, s.type);
      this._$Em = t, o == null ? this.removeAttribute(i) : this.setAttribute(i, o), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var r, o;
    const s = this.constructor, i = s._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const a = s.getPropertyOptions(i), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((r = a.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? a.converter : Ut;
      this._$Em = i;
      const c = l.fromAttribute(e, a.type);
      this[i] = c ?? ((o = this._$Ej) == null ? void 0 : o.get(i)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, i = !1, r) {
    var o;
    if (t !== void 0) {
      const a = this.constructor;
      if (i === !1 && (r = this[t]), s ?? (s = a.getPropertyOptions(t)), !((s.hasChanged ?? le)(r, e) || s.useDefault && s.reflect && r === ((o = this._$Ej) == null ? void 0 : o.get(t)) && !this.hasAttribute(a._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: i, wrapped: r }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, o ?? e ?? this[t]), r !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), i === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
        for (const [r, o] of this._$Ep) this[r] = o;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, o] of i) {
        const { wrapped: a } = o, l = this[r];
        a !== !0 || this._$AL.has(r) || l === void 0 || this.C(r, void 0, o, l);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (s = this._$EO) == null || s.forEach((i) => {
        var r;
        return (r = i.hostUpdate) == null ? void 0 : r.call(i);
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
dt.elementStyles = [], dt.shadowRootOptions = { mode: "open" }, dt[Mt("elementProperties")] = /* @__PURE__ */ new Map(), dt[Mt("finalized")] = /* @__PURE__ */ new Map(), qt == null || qt({ ReactiveElement: dt }), (W.reactiveElementVersions ?? (W.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const St = globalThis, Ae = (n) => n, Dt = St.trustedTypes, Oe = Dt ? Dt.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, as = "$lit$", V = `lit$${Math.random().toFixed(9).slice(2)}$`, ls = "?" + V, Fs = `<${ls}>`, at = document, Ot = () => at.createComment(""), Ct = (n) => n === null || typeof n != "object" && typeof n != "function", ce = Array.isArray, Vs = (n) => ce(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Gt = `[ 	
\f\r]`, vt = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ce = /-->/g, Pe = />/g, Y = RegExp(`>|${Gt}(?:([^\\s"'>=/]+)(${Gt}*=${Gt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Le = /'/g, He = /"/g, cs = /^(?:script|style|textarea|title)$/i, hs = (n) => (t, ...e) => ({ _$litType$: n, strings: t, values: e }), f = hs(1), g = hs(2), I = Symbol.for("lit-noChange"), b = Symbol.for("lit-nothing"), Ne = /* @__PURE__ */ new WeakMap(), st = at.createTreeWalker(at, 129);
function ds(n, t) {
  if (!ce(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Oe !== void 0 ? Oe.createHTML(t) : t;
}
const Ks = (n, t) => {
  const e = n.length - 1, s = [];
  let i, r = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = vt;
  for (let a = 0; a < e; a++) {
    const l = n[a];
    let c, d, h = -1, p = 0;
    for (; p < l.length && (o.lastIndex = p, d = o.exec(l), d !== null); ) p = o.lastIndex, o === vt ? d[1] === "!--" ? o = Ce : d[1] !== void 0 ? o = Pe : d[2] !== void 0 ? (cs.test(d[2]) && (i = RegExp("</" + d[2], "g")), o = Y) : d[3] !== void 0 && (o = Y) : o === Y ? d[0] === ">" ? (o = i ?? vt, h = -1) : d[1] === void 0 ? h = -2 : (h = o.lastIndex - d[2].length, c = d[1], o = d[3] === void 0 ? Y : d[3] === '"' ? He : Le) : o === He || o === Le ? o = Y : o === Ce || o === Pe ? o = vt : (o = Y, i = void 0);
    const u = o === Y && n[a + 1].startsWith("/>") ? " " : "";
    r += o === vt ? l + Fs : h >= 0 ? (s.push(c), l.slice(0, h) + as + l.slice(h) + V + u) : l + V + (h === -2 ? a : u);
  }
  return [ds(n, r + (n[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class Pt {
  constructor({ strings: t, _$litType$: e }, s) {
    let i;
    this.parts = [];
    let r = 0, o = 0;
    const a = t.length - 1, l = this.parts, [c, d] = Ks(t, e);
    if (this.el = Pt.createElement(c, s), st.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = st.nextNode()) !== null && l.length < a; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(as)) {
          const p = d[o++], u = i.getAttribute(h).split(V), y = /([.?@])?(.*)/.exec(p);
          l.push({ type: 1, index: r, name: y[2], strings: u, ctor: y[1] === "." ? qs : y[1] === "?" ? Gs : y[1] === "@" ? Xs : Kt }), i.removeAttribute(h);
        } else h.startsWith(V) && (l.push({ type: 6, index: r }), i.removeAttribute(h));
        if (cs.test(i.tagName)) {
          const h = i.textContent.split(V), p = h.length - 1;
          if (p > 0) {
            i.textContent = Dt ? Dt.emptyScript : "";
            for (let u = 0; u < p; u++) i.append(h[u], Ot()), st.nextNode(), l.push({ type: 2, index: ++r });
            i.append(h[p], Ot());
          }
        }
      } else if (i.nodeType === 8) if (i.data === ls) l.push({ type: 2, index: r });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(V, h + 1)) !== -1; ) l.push({ type: 7, index: r }), h += V.length - 1;
      }
      r++;
    }
  }
  static createElement(t, e) {
    const s = at.createElement("template");
    return s.innerHTML = t, s;
  }
}
function pt(n, t, e = n, s) {
  var o, a;
  if (t === I) return t;
  let i = s !== void 0 ? (o = e._$Co) == null ? void 0 : o[s] : e._$Cl;
  const r = Ct(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== r && ((a = i == null ? void 0 : i._$AO) == null || a.call(i, !1), r === void 0 ? i = void 0 : (i = new r(n), i._$AT(n, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = i : e._$Cl = i), i !== void 0 && (t = pt(n, i._$AS(n, t.values), i, s)), t;
}
let Ws = class {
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
    const { el: { content: e }, parts: s } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? at).importNode(e, !0);
    st.currentNode = i;
    let r = st.nextNode(), o = 0, a = 0, l = s[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let c;
        l.type === 2 ? c = new yt(r, r.nextSibling, this, t) : l.type === 1 ? c = new l.ctor(r, l.name, l.strings, this, t) : l.type === 6 && (c = new Js(r, this, t)), this._$AV.push(c), l = s[++a];
      }
      o !== (l == null ? void 0 : l.index) && (r = st.nextNode(), o++);
    }
    return st.currentNode = at, i;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class yt {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, i) {
    this.type = 2, this._$AH = b, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    t = pt(this, t, e), Ct(t) ? t === b || t == null || t === "" ? (this._$AH !== b && this._$AR(), this._$AH = b) : t !== this._$AH && t !== I && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Vs(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== b && Ct(this._$AH) ? this._$AA.nextSibling.data = t : this.T(at.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var r;
    const { values: e, _$litType$: s } = t, i = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = Pt.createElement(ds(s.h, s.h[0]), this.options)), s);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === i) this._$AH.p(e);
    else {
      const o = new Ws(i, this), a = o.u(this.options);
      o.p(e), this.T(a), this._$AH = o;
    }
  }
  _$AC(t) {
    let e = Ne.get(t.strings);
    return e === void 0 && Ne.set(t.strings, e = new Pt(t)), e;
  }
  k(t) {
    ce(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, i = 0;
    for (const r of t) i === e.length ? e.push(s = new yt(this.O(Ot()), this.O(Ot()), this, this.options)) : s = e[i], s._$AI(r), i++;
    i < e.length && (this._$AR(s && s._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = Ae(t).nextSibling;
      Ae(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let Kt = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, i, r) {
    this.type = 1, this._$AH = b, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = r, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = b;
  }
  _$AI(t, e = this, s, i) {
    const r = this.strings;
    let o = !1;
    if (r === void 0) t = pt(this, t, e, 0), o = !Ct(t) || t !== this._$AH && t !== I, o && (this._$AH = t);
    else {
      const a = t;
      let l, c;
      for (t = r[0], l = 0; l < r.length - 1; l++) c = pt(this, a[s + l], e, l), c === I && (c = this._$AH[l]), o || (o = !Ct(c) || c !== this._$AH[l]), c === b ? t = b : t !== b && (t += (c ?? "") + r[l + 1]), this._$AH[l] = c;
    }
    o && !i && this.j(t);
  }
  j(t) {
    t === b ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class qs extends Kt {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === b ? void 0 : t;
  }
}
let Gs = class extends Kt {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== b);
  }
};
class Xs extends Kt {
  constructor(t, e, s, i, r) {
    super(t, e, s, i, r), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = pt(this, t, e, 0) ?? b) === I) return;
    const s = this._$AH, i = t === b && s !== b || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, r = t !== b && (s === b || i);
    i && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Js {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    pt(this, t);
  }
}
const Zs = { I: yt }, Xt = St.litHtmlPolyfillSupport;
Xt == null || Xt(Pt, yt), (St.litHtmlVersions ?? (St.litHtmlVersions = [])).push("3.3.3");
const Ys = (n, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = s._$litPart$;
  if (i === void 0) {
    const r = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = i = new yt(t.insertBefore(Ot(), r), r, void 0, e ?? {});
  }
  return i._$AI(n), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const it = globalThis;
let j = class extends dt {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ys(e, this.renderRoot, this.renderOptions);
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
    return I;
  }
};
var rs;
j._$litElement$ = !0, j.finalized = !0, (rs = it.litElementHydrateSupport) == null || rs.call(it, { LitElement: j });
const Jt = it.litElementPolyfillSupport;
Jt == null || Jt({ LitElement: j });
(it.litElementVersions ?? (it.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Qs = { attribute: !0, type: String, converter: Ut, reflect: !1, hasChanged: le }, ti = (n = Qs, t, e) => {
  const { kind: s, metadata: i } = e;
  let r = globalThis.litPropertyMetadata.get(i);
  if (r === void 0 && globalThis.litPropertyMetadata.set(i, r = /* @__PURE__ */ new Map()), s === "setter" && ((n = Object.create(n)).wrapped = !0), r.set(e.name, n), s === "accessor") {
    const { name: o } = e;
    return { set(a) {
      const l = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(o, l, n, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(o, void 0, n, a), a;
    } };
  }
  if (s === "setter") {
    const { name: o } = e;
    return function(a) {
      const l = this[o];
      t.call(this, a), this.requestUpdate(o, l, n, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function w(n) {
  return (t, e) => typeof e == "object" ? ti(n, t, e) : ((s, i, r) => {
    const o = i.hasOwnProperty(r);
    return i.constructor.createProperty(r, s), o ? Object.getOwnPropertyDescriptor(i, r) : void 0;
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
const ei = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function si(n, t) {
  return (e, s, i) => {
    const r = (o) => {
      var a;
      return ((a = o.renderRoot) == null ? void 0 : a.querySelector(n)) ?? null;
    };
    return ei(e, s, { get() {
      return r(this);
    } });
  };
}
class Tt extends Error {
  constructor(t, e, s = []) {
    super(e), this.code = t, this.errors = s;
  }
}
class ii {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new Tt(s.code ?? "unknown", s.message ?? String(e), s.errors ?? []);
    }
  }
  catalog() {
    return this.ws({ type: "yaac/blocks/catalog" });
  }
  listPlans() {
    return this.ws({ type: "yaac/plans/list" });
  }
  refs() {
    return this.ws({ type: "yaac/refs" });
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
    if (!this.hass.connection) throw new Tt("unsupported", "Keine Websocket-Verbindung");
    try {
      const s = await this.hass.connection.subscribeMessage(e, { type: "yaac/live/subscribe", plan_id: t });
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const i = s;
      throw new Tt(i.code ?? "unknown", i.message ?? String(s));
    }
  }
  force(t, e, s, i) {
    return this.ws({ type: "yaac/force", plan_id: t, block_id: e, port: s, value: i });
  }
  tune(t, e, s, i) {
    return this.ws({ type: "yaac/tune", plan_id: t, block_id: e, rev: i, ...s });
  }
  hand(t, e, s, i) {
    return this.ws({ type: "yaac/hand", plan_id: t, block_id: e, port: s, ...i });
  }
}
const ni = { id: "1", name: "Blatt 1" }, Zt = "Allgemein", ri = ["REF_IN_REAL", "REF_IN_BOOL", "REF_OUT_REAL", "REF_OUT_BOOL"], oi = (n) => ri.includes(n), ai = (n) => n.startsWith("REF_OUT_");
function K(n) {
  var t;
  return (t = n.sheets) != null && t.length ? n.sheets : [ni];
}
function nt(n, t) {
  const e = K(n);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
function li(n) {
  const t = new Set(K(n).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function ci(n, t, e) {
  const s = new Map(n.blocks.map((i) => [i.id, t.has(i.id) ? e : nt(n, i)]));
  return n.wires.filter((i) => s.get(i.from[0]) !== s.get(i.to[0]));
}
function hi(n) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const i of n) {
    const r = ((s = i.group) == null ? void 0 : s.trim()) || Zt;
    (t.get(r) ?? t.set(r, []).get(r)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [r]) => i === Zt ? -1 : r === Zt ? 1 : i.localeCompare(r)).map(([i, r]) => ({ group: i, plans: r.sort((o, a) => e(o).localeCompare(e(a))) }));
}
class $t {
  constructor(t, e = "Blätter ändern") {
    this.sheets = t, this.label = e;
  }
  do(t) {
    this.prev = t.plan.sheets && structuredClone(t.plan.sheets), t.plan.sheets = structuredClone(this.sheets);
  }
  undo(t) {
    this.prev ? t.plan.sheets = this.prev : delete t.plan.sheets;
  }
}
class ze {
  constructor(t, e) {
    this.ids = t, this.sheet = e, this.label = "Auf anderes Blatt", this.prev = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const e of this.ids) {
      const s = t.block(e);
      s && (this.prev.set(e, s.sheet), s.sheet = this.sheet);
    }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const i = t.block(e);
      i && (s === void 0 ? delete i.sheet : i.sheet = s);
    }
  }
}
function di(n) {
  const t = K(n);
  return n.blocks.filter((e) => oi(e.type)).map((e) => {
    var i;
    const s = nt(n, e);
    return {
      name: String(e.params.name ?? ""),
      dir: ai(e.type) ? "out" : "in",
      type: e.type.endsWith("_BOOL") ? "BOOL" : "REAL",
      plan_id: n.id,
      plan_name: n.name || n.id,
      group: n.group ?? "",
      sheet: s,
      sheet_name: ((i = t.find((r) => r.id === s)) == null ? void 0 : i.name) ?? "",
      block_id: e.id
    };
  });
}
function ui(n, t) {
  return [...n.filter((e) => e.plan_id !== t.id), ...di(t)];
}
function us(n, t) {
  const e = /* @__PURE__ */ new Map(), s = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of n) {
    if (i.plan_id !== t.id) continue;
    const r = n.filter((l) => l.name === i.name && l.dir !== i.dir && i.name), o = i.dir === "out" ? "→" : "←";
    let a;
    i.name ? r.length ? r.length === 1 ? a = `${o} ${s(r[0])}` : a = `${o} ${r.length} Ziele` : a = i.dir === "out" ? "→ (unbenutzt)" : "← keine Quelle!" : a = "kein Name", e.set(i.block_id, { label: a, targets: r, ok: !!r.length || i.dir === "out" });
  }
  return e;
}
function pi(n) {
  const t = n.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...n.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const fi = { CHILD: 2 }, ps = (n) => (...t) => ({ _$litDirective$: n, values: t });
let fs = class {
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
const yi = {}, Be = ps(class extends fs {
  constructor() {
    super(...arguments), this.ot = yi;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return I;
    } else if (this.ot === t) return I;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: mi } = Zs, je = (n) => n, Te = () => document.createComment(""), xt = (n, t, e) => {
  var r;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const o = s.insertBefore(Te(), i), a = s.insertBefore(Te(), i);
    e = new mi(o, a, n, n.options);
  } else {
    const o = e._$AB.nextSibling, a = e._$AM, l = a !== n;
    if (l) {
      let c;
      (r = e._$AQ) == null || r.call(e, n), e._$AM = n, e._$AP !== void 0 && (c = n._$AU) !== a._$AU && e._$AP(c);
    }
    if (o !== i || l) {
      let c = e._$AA;
      for (; c !== o; ) {
        const d = je(c).nextSibling;
        je(s).insertBefore(c, i), c = d;
      }
    }
  }
  return e;
}, Q = (n, t, e = n) => (n._$AI(t, e), n), gi = {}, vi = (n, t = gi) => n._$AH = t, $i = (n) => n._$AH, Yt = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Re = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, Ie = ps(class extends fs {
  constructor(n) {
    if (super(n), n.type !== fi.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(n, t, e) {
    let s;
    e === void 0 ? e = t : t !== void 0 && (s = t);
    const i = [], r = [];
    let o = 0;
    for (const a of n) i[o] = s ? s(a, o) : o, r[o] = e(a, o), o++;
    return { values: r, keys: i };
  }
  render(n, t, e) {
    return this.dt(n, t, e).values;
  }
  update(n, [t, e, s]) {
    const i = $i(n), { values: r, keys: o } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = o, r;
    const a = this.ut ?? (this.ut = []), l = [];
    let c, d, h = 0, p = i.length - 1, u = 0, y = r.length - 1;
    for (; h <= p && u <= y; ) if (i[h] === null) h++;
    else if (i[p] === null) p--;
    else if (a[h] === o[u]) l[u] = Q(i[h], r[u]), h++, u++;
    else if (a[p] === o[y]) l[y] = Q(i[p], r[y]), p--, y--;
    else if (a[h] === o[y]) l[y] = Q(i[h], r[y]), xt(n, l[y + 1], i[h]), h++, y--;
    else if (a[p] === o[u]) l[u] = Q(i[p], r[u]), xt(n, i[h], i[p]), p--, u++;
    else if (c === void 0 && (c = Re(o, u, y), d = Re(a, h, p)), c.has(a[h])) if (c.has(a[p])) {
      const v = d.get(o[u]), m = v !== void 0 ? i[v] : null;
      if (m === null) {
        const $ = xt(n, i[h]);
        Q($, r[u]), l[u] = $;
      } else l[u] = Q(m, r[u]), xt(n, i[h], m), i[v] = null;
      u++;
    } else Yt(i[p]), p--;
    else Yt(i[h]), h++;
    for (; u <= y; ) {
      const v = xt(n, l[y + 1]);
      Q(v, r[u]), l[u++] = v;
    }
    for (; h <= p; ) {
      const v = i[h++];
      v !== null && Yt(v);
    }
    return this.ut = o, vi(n, l), I;
  }
}), rt = 24, ut = 16, xi = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", bi = {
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
function Wt(n) {
  return bi[n];
}
const ot = "n_inputs";
function ki(n, t = "") {
  return { id: n, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const M = 10, U = 20, B = 20, Ue = 80;
function C(n, t = M) {
  return Math.round(n / t) * t;
}
function Ft(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[ot];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function X(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, Ft(n, t))) : n.inputs : {};
}
const ys = 14, ms = "NOTE", gs = 10, wi = 14, _i = 6.4;
function Mi(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return C(Math.min(800, Math.max(80, t)), M);
}
function vs(n, t) {
  const e = Math.max(4, Math.floor((t - 2 * gs) / _i)), s = [];
  for (const i of (n ?? "").split(/\r?\n/)) {
    let r = "";
    for (const o of i.split(/\s+/).filter(Boolean)) {
      let a = o;
      for (; a.length > e; )
        r && s.push(r), s.push(a.slice(0, e)), a = a.slice(e), r = "";
      r ? r.length + 1 + a.length <= e ? r += ` ${a}` : (s.push(r), r = a) : r = a;
    }
    s.push(r);
  }
  return s;
}
function $s(n, t) {
  const e = Mi(n), s = t ? vs(t, e).length : 1;
  return { w: e, h: C(s * wi + 2 * gs, M) };
}
function lt(n, t = {}, e) {
  if (!n) return { w: Ue, h: U + B };
  if (n.type === ms) return $s(t, e);
  if (n.category === "ref") return { w: Math.max(100, C(String(t.name ?? "").length * 7 + 44, M * 2)), h: 2 * B };
  const s = X(n, t), i = Math.max(Object.keys(s).length, Object.keys(n.outputs).length, 1), r = Math.max(0, ...Object.keys(s).map((l) => l.length)) + Math.max(0, ...Object.keys(n.outputs).map((l) => l.length)), o = Wt(n.type) ? rt + 8 : 0;
  return { w: Math.max(Ue, C(r * 7 + 30 + o, M * 2)), h: U + i * B + (n.variadic ? ys : 0) };
}
function xs(n) {
  const { w: t, h: e } = lt(n), s = (a) => a.length ? Math.max(...a.map((l) => l.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs)), r = t - s(Object.keys(n.outputs)), o = Math.max(1, Math.min(1.6, (r - i - 8) / rt, (e - U - 8) / ut));
  return { x: (i + r) / 2, y: (U + e) / 2, scale: o };
}
function De(n, t) {
  const { w: e, h: s } = lt(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: s };
}
function H(n, t) {
  if (!t) return [];
  const { w: e } = lt(t, n.params), s = [];
  if (t.category === "ref") {
    const i = n.y + B;
    for (const r of Object.keys(t.inputs)) s.push({ name: r, x: n.x, y: i, dir: "in" });
    for (const r of Object.keys(t.outputs)) s.push({ name: r, x: n.x + e, y: i, dir: "out" });
    return s;
  }
  return Object.keys(X(t, n.params)).forEach(
    (i, r) => s.push({ name: i, x: n.x, y: n.y + U + r * B + B / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, r) => s.push({ name: i, x: n.x + e, y: n.y + U + r * B + B / 2, dir: "out" })
  ), s;
}
function bs(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = C((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function Fe(n, t) {
  const e = Math.round(t.c);
  (n.get(e) ?? n.set(e, []).get(e)).push(t);
}
function Ve(n, t, e, s, i) {
  const r = n.get(Math.round(t));
  return !!(r != null && r.some((o) => o.net !== i && o.lo < s - 0.5 && e < o.hi - 0.5));
}
const Ke = [0, M, -M, 2 * M, -2 * M, 3 * M, -3 * M, 4 * M, -4 * M];
function Si(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Ei(n, t = 15) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = new Array(n.length), r = /* @__PURE__ */ new Map();
  n.forEach((a, l) => {
    Si(a.a, a.b, t) && (r.get(a.net) ?? r.set(a.net, []).get(a.net)).push(l);
  });
  const o = (a, l) => {
    for (let c = 0; c < a.length - 1; c++) {
      const [d, h] = [a[c], a[c + 1]];
      d.x === h.x ? Fe(e, { c: d.x, lo: Math.min(d.y, h.y), hi: Math.max(d.y, h.y), net: l }) : Fe(s, { c: d.y, lo: Math.min(d.x, h.x), hi: Math.max(d.x, h.x), net: l });
    }
  };
  for (const [a, l] of r) {
    const c = n[l[0]].a, d = Math.min(...l.map((x) => n[x].b.x)), h = l.map((x) => n[x].b.y), p = Math.min(c.y, ...h), u = Math.max(c.y, ...h), y = c.x + t / 2, v = d - t / 2, m = l.map((x) => n[x].x).find((x) => x !== void 0);
    let $;
    if (m !== void 0)
      $ = Math.min(Math.max(m, y), v);
    else {
      const x = C((c.x + d) / 2);
      $ = Ke.map((E) => x + E).find((E) => E > y && E < v && !Ve(e, E, p, u, a)) ?? x;
    }
    for (const x of l)
      i[x] = Vt([c, { x: $, y: c.y }, { x: $, y: n[x].b.y }, n[x].b]), o(i[x], a);
  }
  return n.forEach(({ a, b: l, net: c }, d) => {
    if (i[d]) return;
    const h = Vt(bs(a, l, t));
    if (h.length === 6) {
      const p = Math.min(h[2].x, h[3].x), u = Math.max(h[2].x, h[3].x), y = Ke.map((v) => h[2].y + v).find((v) => !Ve(s, v, p, u, c));
      y !== void 0 && (h[2] = { x: h[2].x, y }, h[3] = { x: h[3].x, y });
    }
    i[d] = h, o(h, c);
  }), { routes: i, junctions: Ai(n.map((a) => a.net), i) };
}
function Ai(n, t) {
  const e = /* @__PURE__ */ new Map();
  n.forEach((i, r) => (e.get(i) ?? e.set(i, []).get(i)).push(t[r]));
  const s = [];
  for (const [i, r] of e) {
    if (r.length < 2) continue;
    const o = [];
    for (const l of r) for (let c = 0; c < l.length - 1; c++) o.push([l[c], l[c + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const l of r)
      for (const c of l.slice(1, -1)) {
        const d = `${c.x},${c.y}`;
        if (a.has(d)) continue;
        a.add(d);
        const h = /* @__PURE__ */ new Set();
        for (const [p, u] of o)
          if (p.x === u.x && Math.abs(p.x - c.x) < 0.5) {
            const y = Math.min(p.y, u.y), v = Math.max(p.y, u.y);
            c.y >= y - 0.5 && c.y <= v + 0.5 && (y < c.y - 0.5 && h.add("u"), v > c.y + 0.5 && h.add("d"));
          } else if (p.y === u.y && Math.abs(p.y - c.y) < 0.5) {
            const y = Math.min(p.x, u.x), v = Math.max(p.x, u.x);
            c.x >= y - 0.5 && c.x <= v + 0.5 && (y < c.x - 0.5 && h.add("l"), v > c.x + 0.5 && h.add("r"));
          }
        h.size >= 3 && s.push({ x: c.x, y: c.y, net: i });
      }
  }
  return s;
}
function We(n, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let s = 0; s < t.length - 1; s++) {
    const [i, r] = [t[s], t[s + 1]], o = {
      x: Math.min(Math.max(n.x, Math.min(i.x, r.x)), Math.max(i.x, r.x)),
      y: Math.min(Math.max(n.y, Math.min(i.y, r.y)), Math.max(i.y, r.y))
    }, a = Math.hypot(n.x - o.x, n.y - o.y);
    a < e.d && (e = { d: a, q: o });
  }
  return e;
}
function Vt(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const he = 5, ks = 6;
function Oi(n, t = he, e = ks) {
  const s = [], i = (r) => {
    let o = 0, a = s.length;
    for (; o < a; ) {
      const l = o + a >> 1;
      s[l].x <= r ? o = l + 1 : a = l;
    }
    return o;
  };
  for (const { pts: r, net: o } of n)
    for (let a = 0; a < r.length - 1; a++) {
      const [l, c] = [r[a], r[a + 1]];
      l.x === c.x && s.push({ x: l.x, y1: Math.min(l.y, c.y), y2: Math.max(l.y, c.y), net: o });
    }
  return s.sort((r, o) => r.x - o.x), n.map(
    ({ pts: r, net: o }) => r.slice(0, -1).map((a, l) => {
      const c = r[l + 1];
      if (a.y !== c.y) return [];
      const d = Math.min(a.x, c.x) + e + t, h = Math.max(a.x, c.x) - e - t, p = [];
      for (let u = i(d); u < s.length && s[u].x < h; u++) {
        const y = s[u];
        y.net !== o && a.y > y.y1 + 1 && a.y < y.y2 - 1 && p.push(y.x);
      }
      return p.sort((u, y) => c.x > a.x ? u - y : y - u), p.filter((u, y) => y === 0 || Math.abs(u - p[y - 1]) > 2 * t);
    })
  );
}
function qe(n, t = ks, e, s = he) {
  const i = Vt(n);
  if (i.length < 2) return "";
  let r = `M${i[0].x} ${i[0].y}`;
  const o = (l) => {
    const c = e == null ? void 0 : e[l];
    if (!(c != null && c.length)) return;
    const [d, h] = [i[l], i[l + 1]], p = Math.sign(h.x - d.x);
    for (const u of c) r += `L${u - p * s} ${d.y}A${s} ${s} 0 0 ${p > 0 ? 1 : 0} ${u + p * s} ${d.y}`;
  };
  for (let l = 1; l < i.length - 1; l++) {
    o(l - 1);
    const [c, d, h] = [i[l - 1], i[l], i[l + 1]], p = Math.hypot(d.x - c.x, d.y - c.y), u = Math.hypot(h.x - d.x, h.y - d.y), y = Math.min(t, p / 2, u / 2);
    if (y <= 0 || c.x === d.x && d.x === h.x || c.y === d.y && d.y === h.y) {
      r += `L${d.x} ${d.y}`;
      continue;
    }
    const v = d.x - Math.sign(d.x - c.x) * y, m = d.y - Math.sign(d.y - c.y) * y, $ = d.x + Math.sign(h.x - d.x) * y, x = d.y + Math.sign(h.y - d.y) * y;
    r += `L${v} ${m}Q${d.x} ${d.y} ${$} ${x}`;
  }
  o(i.length - 2);
  const a = i[i.length - 1];
  return `${r}L${a.x} ${a.y}`;
}
function Ci(n, t, e = he) {
  if (!(t != null && t.some((r) => r == null ? void 0 : r.length))) return "";
  const s = Vt(n);
  let i = "";
  return t.forEach((r, o) => {
    const [a, l] = [s[o], s[o + 1]];
    if (!(r != null && r.length) || !a || !l) return;
    const c = Math.sign(l.x - a.x);
    for (const d of r) i += `M${d - c * e} ${a.y}A${e} ${e} 0 0 ${c > 0 ? 1 : 0} ${d + c * e} ${a.y}`;
  }), i;
}
function Ge(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function Pi(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
function ws(n, t, e, s, i = 1) {
  const r = Wt(n);
  if (!r) return "";
  const o = t - rt * i / 2, a = e - ut * i / 2;
  return g`<g class="glyph" transform="translate(${o} ${a}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${r.axes ? g`<path class="axes" d=${xi} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${r.thin ? g`<path class="thin" d=${r.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${r.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function Li(n, t = 26) {
  if (!Wt(n)) return "";
  const e = t * ut / rt;
  return g`<svg width=${t} height=${e} viewBox="-1 -1 ${rt + 2} ${ut + 2}" aria-hidden="true">
    ${ws(n, rt / 2, ut / 2, "currentColor")}</svg>`;
}
function Qt(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class Hi {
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
    const s = t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((o) => o.id), ...e]);
    let r = 1;
    for (; i.has(`${s}${r}`); ) r++;
    return `${s}${r}`;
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
    return this.plan.blocks.filter((e) => Pi(t, De(e, this.catalog.get(e.type)))).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, r = -1 / 0, o = -1 / 0;
    for (const a of e) {
      const l = De(a, this.catalog.get(a.type));
      s = Math.min(s, l.x), i = Math.min(i, l.y), r = Math.max(r, l.x + l.w), o = Math.max(o, l.y + l.h);
    }
    return { x: s, y: i, w: r - s, h: o - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
class _s {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = "Bausteine hinzufügen";
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => q(i, s)));
  }
}
class Ni {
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
class Xe {
  constructor(t, e, s) {
    this.ids = t, this.dx = e, this.dy = s, this.label = "Verschieben";
  }
  shift(t, e, s) {
    const i = new Set(this.ids);
    for (const r of t.plan.blocks)
      i.has(r.id) && (r.x += e, r.y += s);
  }
  do(t) {
    this.shift(t, this.dx, this.dy);
  }
  undo(t) {
    this.shift(t, -this.dx, -this.dy);
  }
}
function q(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class zi {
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
function Bi(n, t) {
  return n === t || n === "INT" && t === "REAL";
}
function Et(n, t, e, s) {
  const i = n.block(t), r = i && n.catalog.get(i.type);
  return s === "in" ? i && X(r, i.params)[e] : r == null ? void 0 : r.outputs[e];
}
function bt(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function Lt(n) {
  return `${n[0]}.${n[1]}`;
}
function ji(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => Lt(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function Ms(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function Ti(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const a of n.plan.wires)
    a.delay || s && q(a, s) || (i.get(a.from[0]) ?? i.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const r = /* @__PURE__ */ new Set(), o = [e];
  for (; o.length; ) {
    const a = o.pop();
    if (a === t) return !0;
    r.has(a) || (r.add(a), o.push(...i.get(a) ?? []));
  }
  return !1;
}
function te(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? "Zwei Eingänge" : "Zwei Ausgänge" };
  const [i, r] = t.dir === "out" ? [t, e] : [e, t], o = Et(n, i.id, i.name, "out"), a = Et(n, r.id, r.name, "in");
  if (!o || !a) return { ok: !1, reason: "Unbekannter Anschluss" };
  if (!Bi(o, a)) return { ok: !1, reason: `${o} → ${a} braucht einen Umwandlungsbaustein` };
  const l = { from: [i.id, i.name], to: [r.id, r.name] }, c = Ms(n, r.id, r.name), d = c && !(s && q(c, s)) ? c : void 0;
  if (d && q(d, l)) return { ok: !1, reason: "Bereits verbunden" };
  Ti(n, i.id, r.id, d ?? s) && (l.delay = !0);
  const h = ji(n, Lt(l.from));
  return h !== void 0 && (l.x = h), { ok: !0, wire: l, replaces: d };
}
function Ri(n, t, e, s) {
  let i = null, r = e;
  for (const o of n.plan.blocks)
    for (const a of H(o, n.catalog.get(o.type))) {
      if (a.dir !== s) continue;
      const l = Math.hypot(a.x - t.x, a.y - t.y);
      l <= r && (r = l, i = { ...a, id: o.id });
    }
  return i;
}
class kt {
  constructor(t, e, s = "Drähte ändern") {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => q(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => q(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => q(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class ee {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = "Abzweigung verschieben", this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Lt(e.from) === this.net);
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
class Ii {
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
class Ss {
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
function de(n) {
  return n === "BOOL" ? !1 : 0;
}
function Ui(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Di(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).map(([i, r]) => {
    const o = n.meta[i] ?? {}, a = Ui(i, r, o);
    return {
      key: i,
      ...a,
      type: a.kind === "optional" ? e : a.type,
      default: r,
      meta: o,
      desc: n.port_desc[i] ?? o.desc ?? "",
      input: !1
    };
  });
  for (const [i, r] of Object.entries(X(n, t)))
    s.push({
      key: i,
      kind: r === "BOOL" ? "bool" : "number",
      type: r,
      default: n.input_defaults[i] ?? de(r),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function ue(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Je(n, t) {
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
      const i = ue(s);
      if (i === null) return { ok: !1, error: "Keine Zahl" };
      if (n.meta.min !== void 0 && i < n.meta.min) return { ok: !1, error: `Mindestens ${n.meta.min}` };
      if (n.meta.max !== void 0 && i > n.meta.max) return { ok: !1, error: `Höchstens ${n.meta.max}` };
      e = i;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function At(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : n;
}
function Fi(n, t, e) {
  const s = n.block(t), i = s && n.catalog.get(s.type), r = s && X(i, s.params)[e];
  if (!s || !i || !r) return null;
  const o = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: o ? s.params[e] : i.input_defaults[e] ?? de(r), explicit: o, type: r };
}
class pe {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = "Eigenschaften", this.before = {};
  }
  apply(t, e) {
    const s = t.block(this.id);
    s && (e.params && (s.params = structuredClone(e.params)), e.comment !== void 0 && (e.comment ? s.comment = e.comment : delete s.comment), e.neg && (e.neg.length ? s.neg = [...e.neg] : delete s.neg), e.expose && (Object.keys(e.expose).length ? s.expose = structuredClone(e.expose) : delete s.expose), e.hand && (Object.keys(e.hand).length ? s.hand = structuredClone(e.hand) : delete s.hand));
  }
  do(t) {
    const e = t.block(this.id);
    e && (this.before = {}, this.patch.params && (this.before.params = structuredClone(e.params)), this.patch.comment !== void 0 && (this.before.comment = e.comment ?? ""), this.patch.neg && (this.before.neg = [...e.neg ?? []]), this.patch.expose && (this.before.expose = structuredClone(e.expose ?? {})), this.patch.hand && (this.before.hand = structuredClone(e.hand ?? {})), this.apply(t, this.patch));
  }
  undo(t) {
    this.apply(t, this.before);
  }
}
function Vi(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const r = { ...i.params };
  s === void 0 ? delete r[e] : r[e] = s;
  const o = new pe(t, { params: r });
  return o.label = "Konstante", o;
}
function Ki(n, t, e) {
  const s = n.block(t), i = s && n.catalog.get(s.type), r = i == null ? void 0 : i.variadic;
  if (!s || !i || !r || e < r.min || e > r.max || e === Ft(i, s.params)) return null;
  const o = new Set(Object.keys(X(i, { [ot]: e }))), a = (h) => h in i.inputs && !o.has(h), l = Object.fromEntries(Object.entries(s.params).filter(([h]) => !a(h)));
  e === r.min ? delete l[ot] : l[ot] = e;
  const c = [], d = n.plan.wires.filter((h) => h.to[0] === t && a(h.to[1]));
  return d.length && c.push(new kt(d, [])), c.push(new pe(t, { params: l, neg: (s.neg ?? []).filter((h) => !a(h)) })), new Ss(c, e > Ft(i, s.params) ? "Eingang hinzufügen" : "Eingang entfernen");
}
class Wi {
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
function Ze(n) {
  const t = {};
  return n.name.trim() || (t.name = "Name fehlt"), n.mode !== "event" && n.mode !== "cycle" && (t.mode = "Unbekannter Modus"), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
const O = 8, wt = 3.5;
function qi(n) {
  const t = n.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = n.params.value;
  return e == null ? "" : String(e);
}
function Gi(n) {
  if (!n) return [];
  const t = n.split(/\r?\n/).map((e) => e.length > 40 ? `${e.slice(0, 39)}…` : e);
  return t.length > 3 ? [...t.slice(0, 2), `${t[2]} …`] : t;
}
function Xi(n) {
  return `M0 ${U}V${O}a${O} ${O} 0 0 1 ${O} -${O}H${n - O}a${O} ${O} 0 0 1 ${O} ${O}V${U}Z`;
}
function Ji(n, t, e) {
  const s = e - ys + 2, i = (r, o, a, l) => g`
    <g class="vbtn" data-inputs=${o} transform="translate(${r} ${s})">
      <title>${l}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return g`${t < n.max ? i(5, t + 1, !0, `Eingang hinzufügen (max. ${n.max})`) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, "Letzten Eingang entfernen") : ""}`;
}
function Zi(n, t) {
  const { w: e, h: s } = $s(n.params, n.comment), i = n.comment ? vs(n.comment, e) : ["Notiz – Doppelklick zum Bearbeiten"];
  return g`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? g`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text">${i.map((r, o) => g`<tspan x="10" y=${20 + o * 14}>${r}</tspan>`)}</text>
    </g>`;
}
function Yi(n, t, e, s) {
  const { w: i, h: r } = lt(t, n.params), o = Object.keys(t.inputs).length > 0, a = 14, l = o ? `M0 0 H${i - a} L${i} ${r / 2} L${i - a} ${r} H0 Z` : `M0 0 H${i - a} L${i} ${r / 2} L${i - a} ${r} H0 L${a} ${r / 2} Z`, [c, d] = Object.entries(o ? t.inputs : t.outputs)[0], h = o ? 0 : i, p = String(n.params.name ?? "") || "?";
  return g`
    <g class="block ref ${e ? "selected" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type})\n${t.desc}\nDoppelklick: Name ändern · Klick auf Ziel: springen</title>
      ${e ? g`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${r + 8} rx="8"></rect>` : ""}
      <path class="shadow" transform="translate(0 2)" d=${l}></path>
      <path class="body ref-body" d=${l} style="stroke:${t.color}"></path>
      <text class="ref-name" x=${o ? (i - a) / 2 + 4 : (i + a) / 2 - 2} y=${r / 2 + 4}>${p}</text>
      <text class="id" x="2" y="-5">${n.id}</text>
      ${s ? g`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${i / 2} y=${r + 13}>${s.label}</text></g>` : ""}
      <g class="port ${o ? "in" : "out"} ${d}" data-port=${c} data-dir=${o ? "in" : "out"}>
        <title>${c} (${d})</title>
        <circle class="hit" cx=${h} cy=${r / 2} r="8"></circle>
        <circle class="dot" cx=${h} cy=${r / 2} r=${wt}></circle>
      </g>
    </g>`;
}
function Ye(n, t, e, s = /* @__PURE__ */ new Set(), i) {
  if (n.type === ms) return Zi(n, e);
  if ((t == null ? void 0 : t.category) === "ref") return Yi(n, t, e, i);
  const { w: r, h: o } = lt(t, n.params), a = (t == null ? void 0 : t.color) ?? "#9e9e9e", l = Object.entries(X(t, n.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), d = new Set(n.neg ?? []), h = qi(n), p = t ? `${t.title} (${n.type})
${t.desc}` : `Unbekannter Typ ${n.type}`, u = (m) => U + m * B + B / 2, y = Gi(n.comment), v = o + (h ? 26 : 13);
  return g`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"}" data-id=${n.id} data-type=${n.type}
       transform="translate(${n.x} ${n.y})">
      <title>${p}</title>
      ${e ? g`<rect class="halo" x="-4" y="-4" width=${r + 8} height=${o + 8} rx=${O + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${r} height=${o} rx=${O}></rect>
      <rect class="body" width=${r} height=${o} rx=${O}></rect>
      <path class="header" d=${Xi(r)} fill=${a}></path>
      <text class="symbol" x=${r / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t ? (() => {
    const m = xs(t);
    return ws(n.type, m.x, m.y, a, m.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${t != null && t.variadic ? Ji(t.variadic, Ft(t, n.params), o) : ""}
      ${h ? g`<text class="sub" x=${r / 2} y=${o + 13}>${h}</text>` : ""}
      ${y.length ? g`<text class="comment" x=${r / 2} y=${v}>${y.map(
    (m, $) => g`<tspan x=${r / 2} dy=${$ ? 12 : 0}>${m}</tspan>`
  )}</text>` : ""}
      ${l.map(([m, $], x) => {
    if (!s.has(m)) return "";
    const E = Object.prototype.hasOwnProperty.call(n.params, m), Z = E ? n.params[m] : (t == null ? void 0 : t.input_defaults[m]) ?? de($), ht = At(Z), gt = d.has(m) ? -11 : -7;
    return g`<g class="const ${$} ${E ? "explicit" : ""}" data-const=${m}>
            <title>Konstante ${m} = ${ht}${E ? "" : " (Standard)"}
${$ === "BOOL" ? "Klicken: umschalten" : "Klicken: ändern"}</title>
            <rect x=${gt - ht.length * 6 - 6} y=${u(x) - 7} width=${ht.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${gt - 3} y=${u(x) + 3.5} text-anchor="end">${ht}</text>
          </g>`;
  })}
      ${l.map(
    ([m, $], x) => g`
          <g class="port in ${$}" data-port=${m} data-dir="in">
            <title>${m} (${$}): ${(t == null ? void 0 : t.port_desc[m]) ?? ""}${$ === "BOOL" ? `
Doppelklick: negieren` : ""}</title>
            <circle class="hit" cx="0" cy=${u(x)} r="8"></circle>
            ${d.has(m) ? g`<circle class="neg" cx=${-wt - 1} cy=${u(x)} r=${wt + 0.5}></circle>` : g`<circle class="dot" cx="0" cy=${u(x)} r=${wt}></circle>`}
            <text x="8" y=${u(x) + 3.5}>${m}</text>
          </g>`
  )}
      ${c.map(
    ([m, $], x) => g`
          <g class="port out ${$}" data-port=${m} data-dir="out">
            <title>${m} (${$}): ${(t == null ? void 0 : t.port_desc[m]) ?? ""}</title>
            <circle class="hit" cx=${r} cy=${u(x)} r="8"></circle>
            <circle class="dot" cx=${r} cy=${u(x)} r=${wt}></circle>
            <text x=${r - 8} y=${u(x) + 3.5} text-anchor="end">${m}</text>
          </g>`
  )}
    </g>`;
}
const se = (n, t) => `${n}.${t}`;
class Qi {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.status = "", this.error = null, this.deleted = !1, this.version = 0;
  }
  apply(t) {
    var e, s, i, r;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null);
    for (const [o, a] of Object.entries(t.values ?? {})) this.values.set(o, a);
    for (const [o, a] of Object.entries(t.blocks ?? {})) this.blocks.set(o, a);
    for (const [o, a] of Object.entries(t.forces ?? {})) this.forces.set(o, a);
    for (const o of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(o);
    for (const o of ((s = t.removed) == null ? void 0 : s.blocks) ?? []) this.blocks.delete(o);
    for (const o of ((i = t.removed) == null ? void 0 : i.forces) ?? []) this.forces.delete(o);
    for (const [o, a] of Object.entries(t.hands ?? {})) this.hands.set(o, a);
    for (const o of ((r = t.removed) == null ? void 0 : r.hands) ?? []) this.hands.delete(o);
    this.version++;
  }
  value(t, e) {
    return this.values.get(se(t, e));
  }
  forced(t, e) {
    return this.forces.has(se(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(se(t, e)) && !this.forced(t, e);
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function _t(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(s)));
  }
  return String(n);
}
function Bt(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function Qe(n, t) {
  const e = n.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "an", "on", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (!e) return null;
  const s = Number(e.replace(",", "."));
  return Number.isFinite(s) ? t === "INT" ? Math.round(s) : s : null;
}
function tn(n, t) {
  const e = typeof n == "boolean" ? Number(n) : typeof n == "number" ? n : Number(n);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
const en = {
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
function _(n, t = 18) {
  return g`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${en[n] ?? ""}></path></svg>`;
}
var sn = Object.defineProperty, Nt = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && sn(t, e, i), i;
};
const ne = "application/x-yaac-block", me = class me extends j {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.onPointerDown = (t) => {
      var r, o;
      if (!this.editor || this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = this.targetOf(t);
      if (e.kind === "refjump" && t.button === 0) {
        this.pointerId = null, this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: { id: e.id }, bubbles: !0, composed: !0 }));
        return;
      }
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
          const a = `b:${e.id}`, l = performance.now();
          if (((r = this.lastPortClick) == null ? void 0 : r.key) === a && l - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.requestEdit(e.id);
            return;
          }
          this.lastPortClick = { key: a, t: l };
        }
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const s = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" ? `j:${e.net}` : e.kind === "block" ? `b:${e.id}` : e.kind === "wire" ? `w:${e.key}` : null;
      if (s && t.button === 0) {
        const a = s, l = performance.now();
        if (((o = this.lastPortClick) == null ? void 0 : o.key) === a && l - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" ? this.editor.resetBus(e.net) : e.kind === "block" ? this.requestEdit(e.id) : e.kind === "wire" && this.editor.deleteWire(e.key);
          return;
        }
        this.lastPortClick = { key: a, t: l };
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
      this.live || (e = t.dataTransfer) != null && e.types.includes(ne) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(ne);
      !e || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(e, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var o, a;
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const s = t.ctrlKey || t.metaKey, i = t.key.toLowerCase();
      let r = !0;
      if (!(this.live && t.key !== " " && i !== "f" && t.key !== "Escape")) {
        if (this.live && t.key === "Escape" && (this.forceEdit = null), t.key === " ")
          this.spaceDown = !0, this.classList.add("space");
        else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
        else if (t.key === "Escape")
          e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
        else if (s && i === "z" && !t.shiftKey) e.undo();
        else if (s && (i === "y" || i === "z" && t.shiftKey)) e.redo();
        else if (s && i === "a") e.selectAll();
        else if (s && (i === "c" || i === "x")) {
          const l = i === "c" ? e.copySelection() : e.cutSelection();
          l && ((o = navigator.clipboard) == null || o.writeText(JSON.stringify(l)).catch(() => {
          })), this.memo = l ? JSON.stringify(l) : this.memo;
        } else if (s && i === "v") {
          const l = this.memo;
          (((a = navigator.clipboard) == null ? void 0 : a.readText()) ?? Promise.reject()).then((c) => e.paste(c) || (l ? e.paste(l) : !1)).catch(() => l && e.paste(l));
        } else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !s && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * M * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !s) {
          const l = t.shiftKey ? 5 : 1, c = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(c[0] * l, c[1] * l);
        } else i === "f" && !s ? this.fit() : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : r = !1;
        r && t.preventDefault();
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
    var e, s, i;
    t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((s = this.unsub) == null || s.call(this), this.unsub = (i = this.editor) == null ? void 0 : i.onChange(() => this.schedule()));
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
    let e = null, s = null, i = null, r = !1;
    for (const o of t.composedPath()) {
      if (o instanceof SVGGElement && o.dataset.inputs && (i = Number(o.dataset.inputs)), o instanceof SVGGElement && o.dataset.const && (s = o.dataset.const), o instanceof SVGGElement && o.dataset.refjump && (r = !0), o instanceof SVGGElement && o.dataset.port && (e = { port: o.dataset.port, dir: o.dataset.dir }), o instanceof SVGGElement && o.dataset.wire) return { kind: "wire", key: o.dataset.wire };
      if (o instanceof SVGGElement && o.dataset.junction) return { kind: "junction", net: o.dataset.junction };
      if (o instanceof SVGGElement && o.dataset.id)
        return s ? { kind: "const", id: o.dataset.id, port: s } : r ? { kind: "refjump", id: o.dataset.id } : i !== null ? { kind: "inputs", id: o.dataset.id, n: i } : e ? { kind: "port", id: o.dataset.id, ...e } : { kind: "block", id: o.dataset.id };
      if (o === this) break;
    }
    return { kind: "canvas" };
  }
  /** Online: ask the panel to send a changed block to the running plan. */
  requestTune(t) {
    this.live && this.dispatchEvent(new CustomEvent("yaac-tune", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** Left/right arrows on the vertical segment of the selected wire. */
  renderBusArrows() {
    const t = this.editor, e = t.busHandle();
    if (!e) return "";
    const s = (i) => g`<g class="bus-arrow" transform="translate(${e.x + i * 16} ${e.y})"
      @pointerdown=${(r) => {
      r.stopPropagation(), r.preventDefault(), t.shiftBus(i * M * (r.shiftKey ? 5 : 1)), this.focus();
    }}>
      <title>Senkrechte Strecke nach ${i < 0 ? "links" : "rechts"} (Pfeiltaste ${i < 0 ? "←" : "→"}, Umschalt = 5 Raster)</title>
      <circle r="9"></circle><path d=${i < 0 ? "M2.5,-4 L-2.5,0 L2.5,4" : "M-2.5,-4 L2.5,0 L-2.5,4"}></path></g>`;
    return g`<g class="bus-arrows">${s(-1)}${s(1)}</g>`;
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const s = this.editor, i = Fi(s.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        s.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      this.constEdit = { id: t, port: e, text: At(i.value), error: !1 }, this.updateComplete.then(() => {
        const r = this.renderRoot.querySelector(".const-edit");
        r == null || r.focus(), r == null || r.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = ue(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var d;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && H(s, e.model.catalog.get(s.type)).find((h) => h.dir === "in" && h.name === t.port);
    if (!t || !i) return "";
    const r = e.viewport.scale, o = e.viewport.toScreen({ x: i.x + ((d = s.neg) != null && d.includes(t.port) ? -11 : -7), y: i.y }), a = Math.max(18, Math.round(16 * r)), l = Math.max(56, Math.round(64 * r)), c = `left:${o.x - l}px;top:${o.y - a / 2}px;width:${l}px;height:${a}px;font-size:${Math.max(11, 10 * r)}px`;
    return f`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${c}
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
  openForce(t, e) {
    var a, l, c;
    const s = this.editor.model.block(t), i = s && ((a = this.editor.model.catalog.get(s.type)) == null ? void 0 : a.outputs[e]);
    if (!i) return;
    const r = ((l = this.live) == null ? void 0 : l.forces.get(`${t}.${e}`)) ?? ((c = this.live) == null ? void 0 : c.value(t, e)), o = i === "BOOL" || r === null || r === void 0 ? "" : _t(r, i);
    this.forceEdit = { id: t, port: e, type: i, text: o, error: !1 }, i !== "BOOL" && this.updateComplete.then(() => {
      var d;
      return (d = this.renderRoot.querySelector(".force-pop input")) == null ? void 0 : d.select();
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
    return g`${t.blocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, o]) => o.on).map(([o]) => o);
      if (!s.length) return "";
      const { w: i } = lt(t.model.catalog.get(e.type), e.params);
      return g`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 40} ${e.y - 16})">
        <title>Handbetrieb: ${s.join(", ")}</title>
        <rect width="40" height="13" rx="6.5"></rect><text x="20" y="9.5" text-anchor="middle">${"HAND"}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = Qe(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  renderForcePop() {
    var d, h, p;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && H(s, e.model.catalog.get(s.type)).find((u) => u.dir === "out" && u.name === t.port);
    if (!t || !i) return "";
    const r = e.viewport.toScreen(i), o = (d = this.live) == null ? void 0 : d.forced(t.id, t.port), a = (h = s.hand) == null ? void 0 : h[t.port], l = `${t.id}.${t.port} = ${_t((p = this.live) == null ? void 0 : p.value(t.id, t.port), t.type)}`, c = () => {
      const u = Qe(t.text, t.type);
      u === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: u });
    };
    return f`<div class="force-pop" style="left:${r.x + 12}px;top:${r.y + 10}px" @pointerdown=${(u) => u.stopPropagation()}
      @keydown=${(u) => {
      u.stopPropagation(), u.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${l}</span>
      ${t.type === "BOOL" ? f`<button class="f" title="Auf 1 (true) festhalten" @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title="Auf 0 (false) festhalten" @click=${() => this.sendForce(!1)}>0</button>` : f`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(u) => this.forceEdit = { ...t, text: u.target.value, error: !1 }}
              @keydown=${(u) => u.key === "Enter" && this.applyForceText()} />
            <button class="f" title="Wert festhalten" @click=${() => this.applyForceText()}>Forcen</button>`}
      ${o ? f`<button title="Force aufheben" @click=${() => this.sendForce(null)}>Freigeben</button>` : ""}
      <span class="sep"></span>
      ${t.type === "BOOL" ? f`<button class="h" title="Handbetrieb mit 1 (wird gespeichert)" @click=${() => this.sendHand({ on: !0, value: !0 })}>Hand 1</button>
            <button class="h" title="Handbetrieb mit 0 (wird gespeichert)" @click=${() => this.sendHand({ on: !0, value: !1 })}>Hand 0</button>` : f`<button class="h" title="Handbetrieb mit dem eingegebenen Wert (wird gespeichert)" @click=${c}>Hand</button>`}
      ${a != null && a.on ? f`<button title="Handbetrieb beenden (Automatik)" @click=${() => this.sendHand({ on: !1 })}>Automatik</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((r) => [r.id, r])), i = new Map(e.wires.map((r) => [`${r.to[0]}.${r.to[1]}`, r.from]));
    return g`${e.blocks.map((r) => {
      const o = e.model.catalog.get(r.type);
      if (!o) return "";
      const { w: a, h: l } = lt(o, r.params), c = t.blockStatus(r.id), h = Object.keys(o.outputs).some((u) => t.forced(r.id, u)) ? "forced" : c === "invalid" || c === "error" ? c : "", p = h === "forced" ? "Ausgang geforct" : h === "invalid" ? "Ungültig: Eingang oder Ausgang ohne gültigen Wert" : h === "error" ? "Fehler im Baustein" : "";
      return g`<g class="live">
        ${h ? g`<rect class="bstat ${h}" x=${r.x - 3} y=${r.y - 3} width=${a + 6} height=${l + 6} rx="10"><title>${p}</title></rect>` : ""}
        ${H(r, o).filter((u) => u.dir === "out").map((u) => {
        const y = o.outputs[u.name], v = t.value(r.id, u.name), m = t.forced(r.id, u.name), $ = t.hand(r.id, u.name), x = `${m ? "F " : $ ? "H " : ""}${_t(v, y)}`, E = x.length * 5.8 + 8, Z = `${y} ${y === "BOOL" ? Bt(v) : ""} ${v == null ? "invalid" : ""} ${m ? "forced" : $ ? "hand" : ""}`;
        return g`<g class="live-val ${Z}" pointer-events="none">
            <rect x=${u.x + 6} y=${u.y - 17} width=${E} height="13" rx="4"></rect>
            <text x=${u.x + 10} y=${u.y - 7.5}>${x}</text></g>`;
      })}
        ${r.type === "SEL" ? this.renderSelLive(r, o, t, i) : ""}
        ${H(r, o).filter((u) => u.dir === "in").map((u) => {
        var gt;
        const y = i.get(`${r.id}.${u.name}`);
        if (!y) return "";
        const v = o.inputs[u.name] ?? "REAL";
        let m = t.value(y[0], y[1]);
        v === "BOOL" && ((gt = r.neg) != null && gt.includes(u.name)) && typeof m == "boolean" && (m = !m);
        const $ = _t(m, v), x = $.length * 5.8 + 8, E = s.get(y[0]), Z = E && H(E, e.model.catalog.get(E.type)).find((we) => we.dir === "out" && we.name === y[1]);
        if (Z && Math.abs(Z.y - u.y) < 1 && u.x - Z.x < x + 70) return "";
        const ht = `in ${v} ${v === "BOOL" ? Bt(m) : ""} ${m == null ? "invalid" : ""}`;
        return g`<g class="live-val ${ht}" pointer-events="none">
            <rect x=${u.x - 6 - x} y=${u.y - 17} width=${x} height="13" rx="4"></rect>
            <text x=${u.x - 2 - x} y=${u.y - 7.5}>${$}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, i) {
    const r = H(t, e).filter((y) => y.dir === "in" && /^IN\d+$/.test(y.name));
    if (!r.length) return "";
    const o = i.get(`${t.id}.K`), a = o ? s.value(o[0], o[1]) : t.params.K ?? e.input_defaults.K ?? 0, l = tn(a, r.length), c = r[l], d = xs(e), h = t.x + d.x - rt * d.scale / 2, p = t.y + d.y - ut * d.scale / 2, u = r.length > 1 ? 4 + 8 * l / (r.length - 1) : 4;
    return g`<g class="sel-live" pointer-events="none">
      <rect x=${c.x + 4} y=${c.y - 7} width=${c.name.length * 6.5 + 8} height="14" rx="4"></rect>
      <text x=${c.x + 8} y=${c.y + 3.5}>${c.name}</text>
      <circle cx=${c.x} cy=${c.y} r="4"></circle>
      <g transform="translate(${h} ${p}) scale(${d.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / d.scale}></path>
        <path class="lever" style="d: path('M1 ${u}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(d.scale)}></path>
      </g></g>`;
  }
  renderWires(t) {
    const e = this.editor, s = this.live, i = Oi(t.lines), r = t.lines.map((o, a) => ({ l: o, d: Ci(o.pts, i[a]) })).filter((o) => o.d);
    return g`${Ie(
      t.lines,
      (o) => o.key,
      (o, a) => {
        const l = qe(o.pts, void 0, i[a]), c = e.wireSelection.has(o.key), d = !!o.wire.delay, h = s && o.type === "BOOL" ? Bt(s.value(o.wire.from[0], o.wire.from[1])) : "";
        return g`<g class="wire-g ${o.type ?? ""} ${c ? "selected" : ""} ${d ? "delay" : ""} ${h}" data-wire=${o.key}>
          <title>${o.key.replace(">", " → ")}${d ? " (Rückkopplung, 1 Takt verzögert)" : ""}
Klicken: auswählen · Ziehen: abzweigen · Alt+Ziehen: Abzweigung verschieben</title>
          <path class="wire-hit" d=${l}></path><path class="wire" d=${l}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">${r.map(({ l: o, d: a }) => {
      const l = s && o.type === "BOOL" ? Bt(s.value(o.wire.from[0], o.wire.from[1])) : "", c = e.wireSelection.has(o.key);
      return g`<g class="wire-g ${o.type ?? ""} ${c ? "selected" : ""} ${o.wire.delay ? "delay" : ""} ${l}"><path class="wire bridge" d=${a}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (o) => g`<g class="junction ${o.type ?? ""}" data-junction=${o.net}>
        <title>Abzweigung von ${o.net} – ziehen zum Verschieben, Doppelklick: automatisch</title>
        <circle class="hit" cx=${o.x} cy=${o.y} r="7"></circle><circle class="dot" cx=${o.x} cy=${o.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? bs(t.a, t.b) : [t.a, t.b];
    return g`
      <g class="targets">
        ${t.targets.map(
      (i) => g`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${qe(s)}></path>`;
  }
  render() {
    const t = this.editor;
    if (!t) return f``;
    const e = t.viewport, s = t.dragOffset, i = t.marquee, r = M * 2 * e.scale, o = t.selection.list().join(","), a = t.wireSelection.list().join(","), l = t.layout(), c = t.wirePreview, d = new Set(t.wires.map((u) => `${u.to[0]}.${u.to[1]}`)), h = us(t.refs, t.model.plan), p = (u) => new Set(Object.keys(X(t.model.catalog.get(u.type), u.params)).filter((y) => !d.has(`${u.id}.${y}`)));
    return f`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(u) => u.preventDefault()}>
        <defs>
          <pattern id="grid" width=${r} height=${r} patternUnits="userSpaceOnUse"
                   x=${(e.x % r + r) % r} y=${(e.y % r + r) % r}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="wires">
            ${Be([l, a, this.live, this.liveVersion], () => this.renderWires(l))}
          </g>
          ${this.live ? "" : this.renderBusArrows()}
          <g class="blocks">
            ${Be(
      [t.model, t.model.version, o, t.sheet, t.serverRefs],
      () => Ie(
        t.blocks,
        (u) => u.id,
        (u) => Ye(u, t.model.catalog.get(u.type), t.selection.has(u.id), p(u), h.get(u.id))
      )
    )}
          </g>
          ${this.live ? this.renderLive(this.live) : ""}
          ${this.renderHandBadges()}
          ${s ? g`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.blocks.filter((u) => s.ids.has(u.id)).map((u) => Ye(u, t.model.catalog.get(u.type), !0))}
              </g>` : ""}
          ${c ? this.renderPreview(c, e.scale) : ""}
          ${i ? g`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : f`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      ${t.hint ? f`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : ""}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${_("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${_("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${_("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
me.styles = ct`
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
    .sel-live rect { fill: color-mix(in srgb, var(--yaac-ok) 22%, var(--yaac-surface)); stroke: var(--yaac-ok); }
    .sel-live text { font: 700 10px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-ok); }
    .sel-live circle { fill: var(--yaac-ok); }
    .sel-live .lever { fill: none; stroke: var(--yaac-ok); stroke-linecap: round; stroke-linejoin: round; transition: d 0.35s ease; }
    :host(.online) .block[data-type="SEL"] .glyph .main { opacity: 0; }
    .block.ref .ref-body { fill: var(--yaac-surface); stroke-width: 2; }
    .block.ref .ref-name { font: 600 12px var(--yaac-font, system-ui, sans-serif); text-anchor: middle; fill: var(--yaac-text); }
    .sel-live .stub { stroke: currentColor; opacity: 0.6; }
    .ref-jump text { font-size: 10.5px; text-anchor: middle; fill: var(--yaac-accent); cursor: pointer; }
    .ref-jump:hover text { text-decoration: underline; }
    .ref-jump.bad text { fill: var(--yaac-error); }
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
    .bus-arrow { cursor: pointer; }
    .bus-arrow circle { fill: var(--yaac-accent); stroke: var(--yaac-surface); stroke-width: 1.5; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5)); }
    .bus-arrow:hover circle { fill: color-mix(in srgb, var(--yaac-accent) 80%, #fff); }
    .bus-arrow path { fill: none; stroke: #fff; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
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
let G = me;
Nt([
  w({ attribute: !1 })
], G.prototype, "editor");
Nt([
  w({ attribute: !1 })
], G.prototype, "live");
Nt([
  w({ type: Number })
], G.prototype, "liveVersion");
Nt([
  k()
], G.prototype, "forceEdit");
Nt([
  k()
], G.prototype, "constEdit");
customElements.define("yaac-canvas", G);
var nn = Object.defineProperty, Es = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && nn(t, e, i), i;
};
const re = {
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
function rn(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(re)) s.set(i, []);
  for (const i of n) {
    const r = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${re[i.category] ?? ""}`;
    e && !r.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const ge = class ge extends j {
  constructor() {
    super(...arguments), this.catalog = [], this.filter = "";
  }
  render() {
    const t = rn(this.catalog, this.filter);
    return f`
      <label class="search">
        ${_("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(e) => this.filter = e.target.value} />
      </label>
      <div class="list">
        ${t.length ? "" : f`<div class="none">Nichts gefunden</div>`}
        ${t.map(
      ([e, s]) => f`
            <h4>${re[e] ?? e}<span>${s.length}</span></h4>
            ${s.map(
        (i) => f`
                <div class="item" draggable="true" title=${`${i.title} (${i.type})
${i.desc}`}
                     @dragstart=${(r) => {
          r.dataTransfer.setData(ne, i.type), r.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${i.color}">${Wt(i.type) ? Li(i.type) : i.symbol}</span>
                  <span class="text"><span class="name">${i.title || i.type}</span><span class="type">${i.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
ge.styles = ct`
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
let Ht = ge;
Es([
  w({ attribute: !1 })
], Ht.prototype, "catalog");
Es([
  k()
], Ht.prototype, "filter");
customElements.define("yaac-library", Ht);
const on = ["number", "input_number"], an = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], ln = /* @__PURE__ */ new Set([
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
]), cn = [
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
], hn = ["sensor", "number", "input_number", "counter"];
function As(n, t) {
  var s;
  if (n.startsWith("weather.")) return !0;
  const e = (s = t == null ? void 0 : t.attributes) == null ? void 0 : s.data;
  return Array.isArray(e) && e.length > 0 && typeof e[0] == "object" && e[0] !== null && "datetime" in e[0];
}
function dn(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !As(e, s)) return `${e} hat keine Stundenvorhersage (weder weather.* noch Attribut data).`;
  const i = t.hours_back, r = i === void 0 || i === "" ? 24 : Number(i), o = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(r > 0) || t.history_entity || o in (s.attributes ?? {}) ? null : `${e} liefert „${o}“ nur als Vorhersage, nicht als Zustand: für hours_back eine history_entity wählen oder hours_back = 0.`;
}
function un(n, t = "entity_id") {
  var r, o;
  if (!(t in n.params)) return null;
  if (((r = n.meta[t]) == null ? void 0 : r.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (o = n.meta[t]) == null ? void 0 : o.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function pn(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return As(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out") return (e.type === "BOOL" ? an : on).includes(s);
  const i = t.state, r = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? cn.includes(s) || ln.has(i) : hn.includes(s) && r || i.trim() !== "" && Number.isFinite(Number(i));
}
function fn(n, t, e = "", s = !1, i = 100) {
  var a, l;
  const r = e.toLowerCase().split(/\s+/).filter(Boolean), o = [];
  for (const c of Object.keys(n).sort()) {
    const d = n[c];
    if (t && !s && !pn(c, d, t)) continue;
    const h = String(((a = d.attributes) == null ? void 0 : a.friendly_name) ?? ""), p = `${c} ${h}`.toLowerCase();
    if (r.every((u) => p.includes(u)) && (o.push({ id: c, name: h, state: d.state, unit: String(((l = d.attributes) == null ? void 0 : l.unit_of_measurement) ?? "") }), o.length >= i))
      break;
  }
  return o;
}
function yn(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Os = ct`
  :host { position: absolute; inset: 0; z-index: 10; display: flex; align-items: center; justify-content: center;
    background: color-mix(in srgb, #000 35%, transparent); animation: fade 0.12s ease-out;
    font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
  :host(.ghost) { background: transparent; }
  :host(.ghost) .card { opacity: 0.5; }
  header { cursor: move; user-select: none; }
  header .grow { flex: 1; }
  header .ghost-btn { height: 28px; padding: 0 9px; font-size: 15px; }
  header .ghost-btn.on { background: var(--yaac-accent); color: #fff; }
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
`, ts = "yaac-dialog-ghost";
var mn = Object.defineProperty, fe = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && mn(t, e, i), i;
};
class zt extends j {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(ts) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      if (t.target.closest("button") || t.button !== 0) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const s = (r) => {
        this.drag && (this.dx = this.drag.dx + r.clientX - this.drag.x, this.dy = this.drag.dy + r.clientY - this.drag.y);
      }, i = () => {
        this.drag = null, e.removeEventListener("pointermove", s), e.removeEventListener("pointerup", i);
      };
      e.addEventListener("pointermove", s), e.addEventListener("pointerup", i);
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.addEventListener("pointerdown", this.onHostDown);
  }
  disconnectedCallback() {
    this.removeEventListener("pointerdown", this.onHostDown), super.disconnectedCallback();
  }
  requestClose() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  cardStyle() {
    return `transform:translate(${this.dx}px,${this.dy}px)`;
  }
  updated() {
    this.classList.toggle("ghost", this.ghost);
  }
  ghostButton() {
    return f`<button class="ghost-btn ${this.ghost ? "on" : ""}" title="Transparenz 50 % (Plan dahinter sichtbar)"
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(ts, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
fe([
  k()
], zt.prototype, "dx");
fe([
  k()
], zt.prototype, "dy");
fe([
  k()
], zt.prototype, "ghost");
var gn = Object.defineProperty, mt = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && gn(t, e, i), i;
};
const ve = class ve extends j {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1;
  }
  get options() {
    const t = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return fn(this.states, this.entityRole, t, this.all, 100);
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
    return f`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder="z. B. sensor.temperatur"
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : f`<div class="warn">Entität existiert in Home Assistant nicht</div>`}
      ${this.open ? f`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, i) => f`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : f`<div class="empty">Keine passende Entität</div>`}
            ${this.entityRole ? f`<div class="foot"><span>${t.length >= 100 ? "Erste 100 Treffer" : `${t.length} Treffer`}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    alle Entitäten</label></div>` : ""}
          </div>` : ""}`;
  }
};
ve.styles = ct`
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
let D = ve;
mt([
  w()
], D.prototype, "value");
mt([
  w({ attribute: !1 })
], D.prototype, "states");
mt([
  w({ attribute: !1 })
], D.prototype, "entityRole");
mt([
  k()
], D.prototype, "open");
mt([
  k()
], D.prototype, "all");
mt([
  k()
], D.prototype, "active");
customElements.define("yaac-entity-picker", D);
function Rt(n, t) {
  if (n.x0 === n.x1) return null;
  let e = n.y0 + (t - n.x0) * (n.y1 - n.y0) / (n.x1 - n.x0);
  return n.clamp && (e = Math.min(Math.max(e, Math.min(n.y0, n.y1)), Math.max(n.y0, n.y1))), e;
}
function vn(n, t) {
  let e = Math.min(n.x0, n.x1), s = Math.max(n.x0, n.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const i = s - e || Math.abs(e) || 1, r = e - i * 0.25, o = s + i * 0.25, a = [r, o, n.x0, n.x1].map((h) => Rt(n, h)).filter((h) => h !== null);
  let l = Math.min(...a, n.y0, n.y1), c = Math.max(...a, n.y0, n.y1);
  const d = c - l || Math.abs(l) || 1;
  return l -= d * 0.1, c += d * 0.1, { xmin: r, xmax: o, ymin: l, ymax: c };
}
function es(n, t, e = 5) {
  const s = (t - n) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [n];
  const i = 10 ** Math.floor(Math.log10(s)), r = [1, 2, 2.5, 5, 10].map((a) => a * i).find((a) => a >= s), o = [];
  for (let a = Math.ceil(n / r) * r; a <= t + r * 1e-9; a += r) o.push(Math.round(a / r) * r);
  return o;
}
var $n = Object.defineProperty, ye = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && $n(t, e, i), i;
};
const z = 460, R = 230, L = 44, F = 12, tt = 10, et = 26, $e = class $e extends j {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return f`<div class="none">IN_MIN und IN_MAX müssen verschieden sein.</div>`;
    const e = vn(t, this.live), s = (p) => L + (p - e.xmin) / (e.xmax - e.xmin) * (z - L - F), i = (p) => tt + (1 - (p - e.ymin) / (e.ymax - e.ymin)) * (R - tt - et), o = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((p) => `${s(p)},${i(Rt(t, p))}`).join(" "), a = (p) => _t(p, "REAL"), l = (p, u, y) => {
      const v = y.length * 6.2 + 10, m = Math.min(Math.max(p + 8, L), z - F - v), $ = Math.max(u - 22, tt);
      return g`<g class="lbl"><rect x=${m} y=${$} width=${v} height="17" rx="5"></rect><text x=${m + 5} y=${$ + 12.5}>${y}</text></g>`;
    }, c = this.hoverX, d = c === null ? null : Rt(t, c), h = this.live === void 0 ? null : Rt(t, this.live);
    return f`<svg viewBox="0 0 ${z} ${R}"
      @pointermove=${(p) => {
      const u = p.currentTarget.getBoundingClientRect(), y = (p.clientX - u.left) / u.width * z;
      this.hoverX = y < L || y > z - F ? null : e.xmin + (y - L) / (z - L - F) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${es(e.xmin, e.xmax, 6).map((p) => g`<line class="grid" x1=${s(p)} x2=${s(p)} y1=${tt} y2=${R - et}></line>
        <text class="tick" x=${s(p)} y=${R - et + 14} text-anchor="middle">${a(p)}</text>`)}
      ${es(e.ymin, e.ymax, 5).map((p) => g`<line class="grid" x1=${L} x2=${z - F} y1=${i(p)} y2=${i(p)}></line>
        <text class="tick" x=${L - 5} y=${i(p) + 3.5} text-anchor="end">${a(p)}</text>`)}
      <line class="axis" x1=${L} x2=${z - F} y1=${R - et} y2=${R - et}></line>
      <line class="axis" x1=${L} x2=${L} y1=${tt} y2=${R - et}></line>
      <text class="tick" x=${z - F} y=${R - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${tt + 8}>OUT</text>
      <polyline class="curve" points=${o}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${h !== null && this.live !== void 0 ? g`<circle class="live" cx=${s(this.live)} cy=${i(h)} r="5.5"><title>aktuell</title></circle>
            ${c === null ? l(s(this.live), i(h), `IN ${a(this.live)} → ${a(h)}`) : ""}` : ""}
      ${c !== null && d !== null ? g`<line class="cross" x1=${s(c)} x2=${s(c)} y1=${tt} y2=${R - et}></line>
            <line class="cross" x1=${L} x2=${z - F} y1=${i(d)} y2=${i(d)}></line>
            <circle class="hit" cx=${s(c)} cy=${i(d)} r="3.5"></circle>
            ${l(s(c), i(d), `${a(c)} → ${a(d)}`)}` : ""}
    </svg>`;
  }
};
$e.styles = ct`
    :host { display: block; }
    svg { width: 100%; height: auto; display: block; border-radius: 10px; background: var(--yaac-surface-2); cursor: crosshair; touch-action: none; }
    .grid { stroke: var(--yaac-border); stroke-width: 1; }
    .axis { stroke: var(--yaac-muted); stroke-width: 1.2; }
    .tick { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .curve { fill: none; stroke: var(--yaac-real); stroke-width: 2.4; stroke-linejoin: round; }
    .pt { fill: var(--yaac-surface); stroke: var(--yaac-real); stroke-width: 2; }
    .cross { stroke: var(--yaac-accent); stroke-width: 1; stroke-dasharray: 4 3; }
    .hit { fill: var(--yaac-accent); }
    .live { fill: var(--yaac-ok); stroke: #fff; stroke-width: 1.5; }
    .lbl rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .lbl text { fill: var(--yaac-text); font: 600 11px var(--yaac-font, system-ui, sans-serif); }
    .none { padding: 12px; color: var(--yaac-error); font-size: 12px; }
  `;
let ft = $e;
ye([
  w({ attribute: !1 })
], ft.prototype, "cfg");
ye([
  w({ attribute: !1 })
], ft.prototype, "live");
ye([
  k()
], ft.prototype, "hoverX");
customElements.define("yaac-scale-chart", ft);
var xn = Object.defineProperty, T = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && xn(t, e, i), i;
};
const xe = class xe extends zt {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.raw = {}, this.comment = "", this.expose = {}, this.hand = {}, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !(t.composedPath()[0] instanceof HTMLTextAreaElement)) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Di(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const s of this.fields) {
      const i = Object.prototype.hasOwnProperty.call(t, s.key), r = i ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!r : s.kind === "optional" ? e[s.key] = r == null ? "" : s.type === "BOOL" ? String(!!r) : At(r) : s.kind === "number" ? e[s.key] = i ? At(r) : "" : e[s.key] = String(r ?? "");
    }
    this.raw = e, this.comment = this.block.comment ?? "", this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  parsed() {
    return this.fields.map((t) => ({ f: t, r: Je(t, this.raw[t.key]) }));
  }
  apply() {
    var o, a;
    const t = this.parsed();
    if (t.some(({ r: l }) => !l.ok)) return;
    const e = ot in this.block.params ? { [ot]: this.block.params[ot] } : {};
    for (const { f: l, r: c } of t)
      l.input && this.wired.has(l.key) ? l.key in this.block.params && (e[l.key] = this.block.params[l.key]) : c.ok && c.value !== void 0 && (e[l.key] = c.value);
    const s = {};
    for (const [l, c] of Object.entries(this.expose)) {
      const d = {};
      (o = c.name) != null && o.trim() && (d.name = c.name.trim()), (a = c.unit) != null && a.trim() && (d.unit = c.unit.trim()), s[l] = d;
    }
    const i = {};
    for (const [l, c] of Object.entries(this.hand)) (c.on || c.ha) && (i[l] = { on: c.on, value: c.value, ha: !!c.ha });
    const r = { params: e, comment: this.comment.trim(), expose: s, hand: i };
    this.dispatchEvent(new CustomEvent("apply", { detail: r }));
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e };
  }
  renderInput(t, e) {
    var a;
    const s = this.raw[t.key], i = t.input && this.wired.has(t.key), r = (l) => this.set(t.key, l.target.value);
    if (t.kind === "entity")
      return f`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${un(this.entry, t.key)}
        @change=${(l) => this.set(t.key, l.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return f`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${i}
        @change=${(l) => this.set(t.key, l.target.checked)} />${s ? "1 (an)" : "0 (aus)"}</label>`;
    if (t.kind === "choice")
      return f`<select .value=${String(s)} @change=${r}>
        ${t.meta.options.map((l) => f`<option value=${l} ?selected=${l === String(s)}>${l}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return f`<select .value=${String(s)} @change=${r}>
        <option value="" ?selected=${s === ""}>leer: letzten Wert halten</option>
        <option value="false" ?selected=${s === "false"}>0 (aus)</option>
        <option value="true" ?selected=${s === "true"}>1 (an)</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return f`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="refnames"
          placeholder="z.B. sollwert_wohnen" .value=${String(s)} @input=${r} />
        <datalist id="refnames">${this.refNames.map((l) => f`<option value=${l}></option>`)}</datalist>`;
    if (t.kind === "text" && ((a = t.meta.suggest) != null && a.length)) {
      const l = `sg-${t.key}`;
      return f`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list=${l} .value=${String(s)} @input=${r} />
        <datalist id=${l}>${t.meta.suggest.map((c) => f`<option value=${c}></option>`)}</datalist>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const l = String(this.raw.entity_id ?? "");
      return f`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="attrs" .value=${String(s)} placeholder="leer = Zustand" @input=${r} />
        <datalist id="attrs">${yn(this.states, l).map((c) => f`<option value=${c}></option>`)}</datalist>`;
    }
    const o = t.kind === "optional" ? "leer: letzten Wert halten" : t.kind === "number" ? `Standard ${At(t.default)}` : "";
    return f`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${i ? "verdrahtet" : o} ?disabled=${i} @input=${r} />`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? f` <span class="unit">[${t.meta.unit}]</span>` : b;
    return f`<div class="row">
      <label title=${t.key}>${t.key}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? f`<div class="err">${e}</div>` : b}
        ${t.desc ? f`<div class="help">${t.desc}${t.input && this.wired.has(t.key) ? " · verdrahtet" : ""}</div>` : b}
      </div>
    </div>`;
  }
  setExpose(t, e) {
    const s = { ...this.expose };
    e ? s[t] = e : delete s[t], this.expose = s;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs);
    if (!t.length || this.entry.type.startsWith("OUT_")) return b;
    const e = (s, i, r) => {
      var o;
      return f`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((o = this.expose[s]) == null ? void 0 : o[i]) ?? ""} placeholder=${r}
      @input=${(a) => this.setExpose(s, { ...this.expose[s], [i]: a.target.value })} />`;
    };
    return f`<h3>Als HA-Sensor freigeben</h3>
      ${t.map(([s, i]) => {
      const r = s in this.expose;
      return f`<div class="row">
          <label class="check"><input type="checkbox" .checked=${r}
            @change=${(o) => this.setExpose(s, o.target.checked ? {} : null)} />${s}</label>
          <div>
            ${r ? f`${e(s, "name", "Name (leer = Plan, Baustein, Ausgang)")}
                  ${i === "BOOL" ? b : e(s, "unit", "Einheit, z. B. °C")}
                  <div class="help">${i === "BOOL" ? "binary_sensor" : "sensor"}, Entität-ID folgt dem Namen</div>` : f`<div class="help">${i}</div>`}
          </div>
        </div>`;
    })}`;
  }
  setHand(t, e) {
    const s = this.entry.outputs[t], i = this.hand[t] ?? { on: !1, value: s === "BOOL" ? !1 : 0, ha: !1 };
    this.hand = { ...this.hand, [t]: { ...i, ...e } };
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs);
    return t.length ? f`<h3>Handbetrieb</h3>
      ${t.map(([e, s]) => {
      const i = this.hand[e], r = s === "BOOL" ? f`<label class="check"><input type="checkbox" .checked=${!!(i != null && i.value)}
                @change=${(o) => this.setHand(e, { value: o.target.checked })} />Handwert 1</label>` : f`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(i == null ? void 0 : i.value) === null || (i == null ? void 0 : i.value) === void 0 ? "" : String(i.value)} placeholder="Handwert"
                @input=${(o) => {
        const a = parseFloat(o.target.value);
        this.setHand(e, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return f`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(i != null && i.on)}
            @change=${(o) => this.setHand(e, { on: o.target.checked })} />${e}</label>
          <div>
            ${r}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(o) => this.setHand(e, { ha: o.target.checked })} />In HA bedienbar</label>
            <div class="help">${i != null && i.on ? "Ausgang steht auf dem Handwert" : "Automatik"}${i != null && i.ha ? ` · switch „… Hand“ + ${s === "BOOL" ? "switch" : "number"} „… Handwert“` : ""}</div>
          </div>
        </div>`;
    })}` : b;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const i = this.fields.find((a) => a.key === e), r = i ? Je(i, this.raw[e]) : null, o = r != null && r.ok && typeof r.value == "number" ? r.value : Number((i == null ? void 0 : i.default) ?? 0);
      return Number.isFinite(o) ? o : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return f`<h3>Kennlinie</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">Maus über das Diagramm: IN → OUT. ${typeof t == "number" ? "Grüner Punkt: aktueller Wert." : ""}</div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? dn(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: a, r: l }) => [a.key, l.ok ? void 0 : l.error])), i = this.fields.filter((a) => !a.input), r = this.fields.filter((a) => a.input), o = e.some(({ f: a, r: l }) => !l.ok && !(a.input && this.wired.has(a.key)));
    return f`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label="Eigenschaften ${this.block.id}" @pointerdown=${(a) => a.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.block.id} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? f`<p class="desc">${t.desc}</p>` : b}
          ${this.warning() ? f`<p class="warn">${this.warning()}</p>` : b}
          ${i.length ? f`<h3>Parameter</h3>${i.map((a) => this.renderField(a, s.get(a.key)))}` : b}
          ${r.length ? f`<h3>Konstanten an Eingängen</h3>${r.map((a) => this.renderField(a, s.get(a.key)))}` : b}
          ${t.type === "SCALE" ? this.renderScale() : b}
          ${this.renderExpose()}
          ${this.renderHand()}
          <h3>${t.type === "NOTE" ? "Text" : "Kommentar"}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2} placeholder=${t.type === "NOTE" ? "Text der Notiz" : "Wird unter dem Baustein angezeigt"} .value=${this.comment}
            @input=${(a) => this.comment = a.target.value}></textarea>
        </div>
        <footer>
          <button @click=${() => this.close()}>Abbrechen</button>
          <button class="primary" ?disabled=${o} @click=${() => this.apply()}>Übernehmen</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
xe.styles = Os;
let P = xe;
T([
  w({ attribute: !1 })
], P.prototype, "block");
T([
  w({ attribute: !1 })
], P.prototype, "entry");
T([
  w({ attribute: !1 })
], P.prototype, "wired");
T([
  w({ attribute: !1 })
], P.prototype, "refNames");
T([
  w({ attribute: !1 })
], P.prototype, "states");
T([
  w({ attribute: !1 })
], P.prototype, "liveInputs");
T([
  k()
], P.prototype, "raw");
T([
  k()
], P.prototype, "comment");
T([
  k()
], P.prototype, "expose");
T([
  k()
], P.prototype, "hand");
customElements.define("yaac-block-dialog", P);
var bn = Object.defineProperty, J = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && bn(t, e, i), i;
};
const be = class be extends zt {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: ue(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Ze(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Ze(this.values), e = (s) => (i) => s(i.target.value);
    return f`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label="Planeinstellungen" @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>Planeinstellungen</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>Name</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? f`<div class="err">${t.name}</div>` : b}</div></div>
          <div class="row"><label>Gruppe</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="yaac-groups"
              placeholder="Allgemein" .value=${this.group} @input=${e((s) => this.group = s)} />
            <datalist id="yaac-groups">${this.groups.map((s) => f`<option value=${s}></option>`)}</datalist></div></div>
          <div class="row"><label>Modus</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>Ereignis</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>Zyklus</option>
            </select>
            <div class="help">${this.mode === "event" ? "Rechnet nur, wenn sich ein Eingang ändert oder ein Zeitbaustein weckt." : "Rechnet den ganzen Plan in festem Takt."}</div></div></div>
          ${this.mode === "cycle" ? f`<div class="row"><label>Zykluszeit <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? f`<div class="err">${t.cycle_ms}</div>` : b}</div></div>` : b}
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
be.styles = Os;
let N = be;
J([
  w({ attribute: !1 })
], N.prototype, "plan");
J([
  w({ type: Boolean })
], N.prototype, "saved");
J([
  k()
], N.prototype, "name");
J([
  k()
], N.prototype, "mode");
J([
  k()
], N.prototype, "cycle");
J([
  k()
], N.prototype, "enabled");
J([
  k()
], N.prototype, "group");
J([
  w({ attribute: !1 })
], N.prototype, "groups");
customElements.define("yaac-plan-dialog", N);
function kn(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function wn(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function _n(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), o = t.blocks.filter((c) => n.catalog.has(c.type)).map((c) => {
    const d = n.newId(c.type, i);
    return i.add(d), r.set(c.id, d), { ...structuredClone(c), id: d, x: c.x + e, y: c.y + s };
  }), a = t.wires.filter((c) => r.has(c.from[0]) && r.has(c.to[0])).map((c) => ({ ...c, from: [r.get(c.from[0]), c.from[1]], to: [r.get(c.to[0]), c.to[1]] })), l = new _s(o, a);
  return l.label = "Einfügen", l;
}
class ss {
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
const is = 0.2, ns = 4;
class Mn {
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
    this.scale = Math.min(ns, Math.max(is, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, i = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = i - t.x, this.y = i - t.y, this.scale = 1;
      return;
    }
    const r = Math.min((e - 2 * i) / t.w, (s - 2 * i) / t.h);
    this.scale = Math.min(ns, Math.max(is, Math.min(r, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Sn = 14, En = 2 * M;
class ie {
  constructor(t, e) {
    this.selection = new ss(), this.wireSelection = new ss(), this.hint = "", this.viewport = new Mn(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.model = new Hi(t, e), this.history = new zi(this.model), this.sheet = K(this.model.plan)[0].id, this.model.onChange(() => {
      K(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = K(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(bt)), this.emit();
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
    return Ge(e.x, e.y, s.x, s.y);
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
  /** Blocks on the current sheet. */
  get blocks() {
    const t = this.model.plan;
    return t.blocks.filter((e) => nt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return ui(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return K(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== nt(t, i));
    (s = t.sheets) != null && s.length || this.history.run(new $t(this.sheets)), e.length && this.history.run(new ze(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = li(this.model.plan), s = [...this.sheets, { id: e, name: t || `Blatt ${this.sheets.length + 1}` }];
    return this.history.run(new $t(s, "Blatt hinzufügen")), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const s = e.trim();
    return !s || ((i = this.sheets.find((r) => r.id === t)) == null ? void 0 : i.name) === s ? !1 : (this.history.run(new $t(this.sheets.map((r) => r.id === t ? { ...r, name: s } : r), "Blatt umbenennen")), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return "Das letzte Blatt kann nicht gelöscht werden";
    if (e.blocks.some((r) => nt(e, r) === t)) return "Blatt ist nicht leer";
    const s = this.sheets[0].id;
    return this.history.run(new $t(this.sheets.filter((r) => r.id !== t), "Blatt löschen")), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? s), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], i = s.findIndex((o) => o.id === t), r = i + e;
    i < 0 || r < 0 || r >= s.length || ([s[i], s[r]] = [s[r], s[i]], this.pinSheets(), this.history.run(new $t(s, "Blatt verschieben")));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const s = ci(this.model.plan, e, t);
    return s.length ? `${s.length} Draht/Drähte würden Blätter verbinden: erst durch Seitenverweise ersetzen oder mitverschieben` : (this.pinSheets(), this.history.run(new ze([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, r = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      s ? bt(s) : "",
      i ? `${i.net}:${i.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const o = (h) => {
      const p = this.model.block(h);
      return p ? e != null && e.ids.has(h) ? { ...p, x: p.x + e.dx, y: p.y + e.dy } : p : null;
    }, a = [];
    for (const h of this.wires) {
      if (s && q(h, s)) continue;
      const p = o(h.from[0]), u = o(h.to[0]);
      if (!p || !u) continue;
      const y = H(p, this.model.catalog.get(p.type)).find(($) => $.dir === "out" && $.name === h.from[1]), v = H(u, this.model.catalog.get(u.type)).find(($) => $.dir === "in" && $.name === h.to[1]);
      if (!y || !v) continue;
      const m = Lt(h.from);
      a.push({
        wire: h,
        key: bt(h),
        net: m,
        type: Et(this.model, h.from[0], h.from[1], "out"),
        from: { ...y, id: p.id },
        a: y,
        b: v,
        x: i && i.net === m ? i.x : h.x
      });
    }
    const { routes: l, junctions: c } = Ei(a), d = new Map(a.map((h) => [h.net, h.type]));
    return this.layoutKey = r, this.layoutCache = {
      lines: a.map(({ wire: h, key: p, net: u, type: y, from: v }, m) => ({ wire: h, key: p, net: u, type: y, from: v, pts: l[m] })),
      junctions: c.map((h) => ({ ...h, type: d.get(h.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? te(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: Et(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), i = Sn / this.viewport.scale, r = Ri(this.model, s, i, e);
    if (r) return { port: r, at: r };
    if (e !== "out") return null;
    let o = null, a = i / 2;
    for (const l of this.layout().lines) {
      const { d: c, q: d } = We(s, l.pts);
      c <= a && (a = c, o = { port: l.from, at: d });
    }
    return o;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.blocks)
      for (const r of H(i, this.model.catalog.get(i.type))) {
        if (r.dir !== e) continue;
        const o = { ...r, id: i.id };
        s.push({ ...o, ok: te(this.model, t.fixed, o, t.detached).ok });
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
      const r = this.layout().junctions.find((o) => o.net === t.net);
      r && (this.gesture = { kind: "bus", net: t.net, start: e, x0: r.x, x: r.x }), this.emit();
      return;
    }
    i || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, i), this.selection.has(t.id) && (this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: this.selection.list() })) : (i || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: i }), this.emit();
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
      t.x !== t.x0 && this.history.run(new ee(t.net, t.x));
    else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Xe(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = Ge(e.x, e.y, s.x, s.y);
      if (i.w > 0 || i.h > 0) {
        const r = new Set(this.blocks.map((o) => o.id));
        this.selection.set(this.model.blocksIn(i).filter((o) => r.has(o)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, i) {
    const r = this.model.block(t), o = r && H(r, this.model.catalog.get(r.type)).find((c) => c.name === e && c.dir === s);
    if (!o) return;
    const a = s === "in" ? Ms(this.model, t, e) : void 0;
    let l = { ...o, id: t };
    if (a) {
      const c = this.model.block(a.from[0]), d = H(c, this.model.catalog.get(c.type)).find((h) => h.dir === "out" && h.name === a.from[1]);
      d && (l = { ...d, id: c.id });
    }
    this.gesture = { kind: "wire", fixed: l, detached: a, start: i, cursor: i, moved: !1 }, this.hint = "", this.emit();
  }
  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  dragFromWire(t, e) {
    const s = this.layout().lines.find((r) => r.key === t.key);
    if (!s) {
      this.gesture = { kind: "none" };
      return;
    }
    if (t.alt) {
      const r = s.pts.length === 4 ? s.pts[1].x : null;
      this.gesture = r === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: r, x: r }, this.gesture.kind === "bus" && (this.gesture.x = C(r + (e.x - t.start.x) / this.viewport.scale));
      return;
    }
    this.wireSelection.clear();
    const i = We(this.viewport.toWorld(t.start), s.pts).q;
    this.gesture = { kind: "wire", fixed: s.from, start: t.start, cursor: e, moved: !0, anchor: i };
  }
  /** Handle position for the left/right arrows: vertical segment of the single selected wire. */
  busHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((s) => s.key === t[0]);
    return !e || e.pts.length !== 4 || e.pts[1].x !== e.pts[2].x ? null : { net: e.net, x: e.pts[1].x, y: (e.pts[1].y + e.pts[2].y) / 2 };
  }
  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(t) {
    const e = this.busHandle();
    return !e || !t ? !1 : (this.history.run(new ee(e.net, C(e.x + t))), !0);
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Lt(e.from) === t && e.x !== void 0) && this.history.run(new ee(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) return;
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new kt([t.detached], [], "Draht löschen"));
      return;
    }
    const s = te(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((r) => !!r);
    this.history.run(new kt(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return Et(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Ii(t, e)), !0);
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
    const s = this.viewport.toWorld(e), i = this.model.createBlock(t, C(s.x), C(s.y));
    return this.placeOnSheet([i]), this.history.run(new _s([i])), this.selection.set([i.id]), this.emit(), i.id;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(bt(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new kt(e, [], "Drähte löschen")), this.selection.size && s.push(new Ni(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new Ss(s, "Löschen")), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => bt(s) === t);
    e.length && (this.history.run(new kt(e, [], "Draht löschen")), this.wireSelection.clear());
  }
  /** Change params and/or comment of a block as one undo step (no-op if nothing changes). */
  updateBlock(t, e) {
    const s = this.model.block(t);
    return !s || (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(s.params)) && (e.comment === void 0 || e.comment === (s.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(s.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(s.hand ?? {})) ? !1 : (this.history.run(new pe(t, e)), !0);
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const r = Vi(this.model, t, e, s);
    return r ? (this.history.run(r), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = Ki(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, r]) => i === "group" ? (e[i] ?? "") !== r : e[i] !== r));
    return Object.keys(s).length ? (this.history.run(new Wi(s)), !0) : !1;
  }
  /** The only selected block, if exactly one is selected. */
  get singleBlock() {
    return this.selection.size === 1 ? this.selection.list()[0] : null;
  }
  selectAll() {
    this.selection.set(this.blocks.map((t) => t.id)), this.emit();
  }
  /** Move selection by grid steps (arrow keys). */
  nudge(t, e) {
    this.selection.size && this.history.run(new Xe(this.selection.list(), t * M, e * M));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, kn(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  paste(t) {
    const e = typeof t == "string" ? wn(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = En * this.pasteCount, i = _n(this.model, e, s, s);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((r) => r.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
function Cs(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function Ps(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}_${s}`)) return `${n}_${s}`;
}
function An(n, t) {
  const e = structuredClone(n);
  return e.id = Ps(`${n.id}_kopie`, t), e.name = `${n.name || n.id} (Kopie)`, e.rev = 0, e.enabled = !1, e;
}
const Ls = "yaac-plan";
function On(n) {
  const { rev: t, enabled: e, ...s } = structuredClone(n);
  return JSON.stringify({ kind: Ls, plan: s }, null, 2);
}
function Cn(n) {
  return `yaac_${Cs(n.id)}.json`;
}
function Pn(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error("Keine gültige JSON-Datei");
  }
  const s = e, i = s && typeof s == "object" && s.kind === Ls ? s.plan : s;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error("Datei enthält keinen YAAC-Plan");
  const r = Cs(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...i,
    id: Ps(r, t),
    name: typeof i.name == "string" ? i.name : r,
    rev: 0,
    enabled: !1
  };
}
const It = ["auto", "light", "dark"], Hs = "yaac-theme";
function Ln(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function Hn(n) {
  return It[(It.indexOf(n) + 1) % It.length];
}
function Nn() {
  try {
    const n = localStorage.getItem(Hs);
    return It.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function zn(n) {
  try {
    localStorage.setItem(Hs, n);
  } catch {
  }
}
const Bn = ct`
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
var jn = Object.defineProperty, A = (n, t, e, s) => {
  for (var i = void 0, r = n.length - 1, o; r >= 0; r--)
    (o = n[r]) && (i = o(t, e, i) || i);
  return i && jn(t, e, i), i;
};
const Tn = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert"
}, Rn = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" }, ke = class ke extends j {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = Nn(), this.liveVersion = 0, this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.refs = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    var e, s, i;
    !this.api && this.hass && (this.api = new ii(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Ln(this.themeMode, (s = (e = this.hass) == null ? void 0 : e.themes) == null ? void 0 : s.darkMode, !!((i = this.media) != null && i.matches)));
  }
  toggleTheme() {
    this.themeMode = Hn(this.themeMode), zn(this.themeMode);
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
    try {
      this.refs = await this.api.refs();
    } catch {
      this.refs = [];
    }
    this.editor && (this.editor.serverRefs = this.refs);
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(t) {
    const e = this.editor, s = e && us(e.refs, e.model.plan).get(t), i = s == null ? void 0 : s.targets[0];
    if (!e || !i) return this.notify("Kein Gegenstück zu diesem Verweis", "error");
    if (i.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify("Ungespeicherte Änderungen: erst speichern", "error");
    const r = !!this.live;
    await this.gotoSheet(i.plan_id, i.sheet, i.block_id), r && !this.live && await this.goOnline();
  }
  setEditor(t) {
    var e;
    this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs, this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var s;
      return (s = this.canvas) == null ? void 0 : s.fit();
    });
  }
  async open(t) {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    const e = await this.api.getPlan(t);
    this.setEditor(new ie(e, Qt(this.catalog))), this.notify("");
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?") || (this.setEditor(new ie(t, Qt(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(An(t.model.toJSON(), this.plans.map((e) => e.id)), "Kopie erstellt – zum Anlegen speichern");
  }
  exportCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.toJSON(), s = URL.createObjectURL(new Blob([On(e)], { type: "application/json" })), i = document.createElement("a");
    i.href = s, i.download = Cn(e), i.click(), setTimeout(() => URL.revokeObjectURL(s), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const i = Pn(await e.text(), this.plans.map((r) => r.id));
          this.loadUnsaved(i, `„${i.name}“ importiert – zum Anlegen speichern`);
        } catch (i) {
          this.notify(i.message, "error");
        }
    }, t.click();
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, s = this.plans.some((i) => i.id === e);
    if (confirm(s ? `Plan „${t.model.plan.name || e}“ endgültig löschen?` : "Ungespeicherten Plan verwerfen?"))
      try {
        s && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(s ? "Plan gelöscht" : "");
      } catch (i) {
        this.fail(i);
      }
  }
  newPlan() {
    const t = `plan_${Date.now().toString(36)}`;
    this.setEditor(new ie(ki(t, "Neuer Plan"), Qt(this.catalog)));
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
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live) return;
    const e = t.model.plan.id;
    if (!this.plans.some((i) => i.id === e)) return this.notify("Plan zuerst speichern", "error");
    const s = new Qi();
    this.dialog = null;
    try {
      const i = await this.api.subscribeLive(e, (r) => {
        s.apply(r), this.live === s && (this.liveVersion = s.version, s.deleted && (this.stopLive(), this.notify("Plan wurde gelöscht", "error")));
      });
      if (this.editor !== t) return i();
      this.liveUnsub = i, this.live = s, this.liveVersion = s.version, t.history.dirty ? this.notify("Ungespeicherte Änderungen: Live-Werte zeigen den gespeicherten Stand", "error") : s.status !== "running" && this.notify("Plan läuft nicht – keine Live-Werte");
    } catch (i) {
      this.fail(i);
    }
  }
  stopLive() {
    var t;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, this.live = void 0;
  }
  async setForce(t, e, s) {
    const i = this.editor;
    if (!(!i || !this.live))
      try {
        const r = await this.api.force(i.model.plan.id, t, e, s), o = this.live;
        if (!o) return;
        o.apply({ forces: r, removed: { forces: [...o.forces.keys()].filter((a) => !(a in r)) } }), this.liveVersion = o.version;
      } catch (r) {
        this.fail(r);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, s) {
    var r, o, a;
    const i = this.editor;
    if (i) {
      if (i.history.dirty) return this.notify("Erst speichern: Handbetrieb ändert den gespeicherten Plan", "error");
      try {
        const l = await this.api.hand(i.model.plan.id, t, e, s), c = i.model.block(t);
        if (i.model.plan.rev = l.rev, c) {
          const d = { ...c.hand };
          l.hand ? d[e] = l.hand : delete d[e], Object.keys(d).length ? c.hand = d : delete c.hand;
        }
        this.requestUpdate(), (o = (r = this.shadowRoot) == null ? void 0 : r.querySelector("yaac-canvas")) == null || o.requestUpdate(), this.notify((a = l.hand) != null && a.on ? `${t}.${e} im Handbetrieb` : `${t}.${e} wieder Automatik`), await this.refresh();
      } catch (l) {
        this.fail(l);
      }
    }
  }
  async releaseAll() {
    const t = this.live;
    if (t)
      for (const e of [...t.forces.keys()]) {
        const s = e.lastIndexOf(".");
        await this.setForce(e.slice(0, s), e.slice(s + 1), null);
      }
  }
  async toggleEnabled() {
    const t = this.editor, e = this.plans.find((s) => s.id === (t == null ? void 0 : t.model.plan.id));
    if (!(!t || !e))
      try {
        const s = await this.api.enablePlan(e.id, !e.enabled);
        t.model.plan.enabled = s.enabled, await this.refresh();
      } catch (s) {
        this.fail(s);
      }
  }
  /** Online: send the edited block to the running plan (live when possible), undo on error. */
  async tuneBlock(t) {
    const e = this.editor, s = e == null ? void 0 : e.model.block(t);
    if (!(!e || !s || !this.live)) {
      try {
        const i = await this.api.tune(
          e.model.plan.id,
          t,
          { params: s.params, comment: s.comment ?? "", expose: s.expose ?? {}, hand: s.hand ?? {} },
          e.model.plan.rev
        );
        e.model.plan.rev = i.rev, e.history.markSaved(), this.notify(i.live ? `${t}: übernommen (live)` : `${t}: übernommen, Plan neu gestartet`), await this.refresh();
      } catch (i) {
        e.undo(), e.history.markSaved(), this.fail(i);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, s;
    if (this.live && ((e = this.editor) != null && e.history.dirty)) return this.notify("Ungespeicherte Änderungen: erst in den Bearbeiten-Modus und speichern", "error");
    t && ((s = this.editor) != null && s.model.block(t)) && (this.dialog = { kind: "block", id: t });
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var a;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "plan")
      return f`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((l) => l.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((l) => l.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(l) => {
        t.setPlanSettings(l.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    const s = t.model.block(e.id), i = s && t.model.catalog.get(s.type);
    if (!s || !i) return "";
    const r = new Set(t.model.plan.wires.filter((l) => l.to[0] === s.id).map((l) => l.to[1])), o = {};
    if (this.live)
      for (const l of t.model.plan.wires.filter((c) => c.to[0] === s.id)) {
        const c = this.live.value(l.from[0], l.from[1]);
        typeof c == "number" && (o[l.to[1]] = c);
      }
    return f`<yaac-block-dialog .block=${s} .refNames=${pi(t.refs)} .entry=${i} .wired=${r} .states=${((a = this.hass) == null ? void 0 : a.states) ?? {}} .liveInputs=${o}
      @close=${() => this.closeDialog()}
      @apply=${(l) => {
      const c = t.updateBlock(s.id, l.detail);
      this.closeDialog(), c && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = [...this.plans];
    return t && !s.some((i) => i.id === e) && s.push({ id: e, name: `${t.model.plan.name} (neu)`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), f`<nav class="nav ${this.navOpen ? "" : "closed"}">
      ${hi(s).map(
      (i) => f`<details open><summary>${i.group}</summary>
          ${i.plans.map((r) => {
        const o = r.id === e, a = o ? t.sheets : K(r);
        return f`<div class="plan ${o ? "on" : ""}" title=${r.error ?? r.status} @click=${() => !o && this.open(r.id)}>
                <span class="led ${r.status}"></span>${(o ? t.model.plan.name : r.name) || r.id}</div>
              ${a.length > 1 || o ? a.map(
          (l) => f`<div class="sheet ${o && t.sheet === l.id ? "on" : ""}"
                      @click=${() => this.gotoSheet(r.id, l.id)}>${l.name}</div>`
        ) : ""}`;
      })}</details>`
    )}
    </nav>`;
  }
  async gotoSheet(t, e, s) {
    var r;
    ((r = this.editor) == null ? void 0 : r.model.plan.id) !== t && await this.open(t);
    const i = this.editor;
    !i || i.model.plan.id !== t || (i.setSheet(e), s && i.selection.set([s]), this.fitSoon());
  }
  fitSoon() {
    requestAnimationFrame(() => {
      var t;
      return (t = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : t.fit();
    });
  }
  /** Sheet tabs under the canvas; drop selected blocks on a tab to move them. */
  renderTabs(t, e) {
    const s = /* @__PURE__ */ new Map();
    for (const i of t.model.plan.blocks) s.set(nt(t.model.plan, i), (s.get(nt(t.model.plan, i)) ?? 0) + 1);
    return f`<div class="tabs">
      <button title=${this.navOpen ? "Navigator ausblenden" : "Navigator einblenden"} @click=${() => {
      this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
    }}>☰</button>
      ${t.sheets.map(
      (i, r) => f`<div class="tab ${t.sheet === i.id ? "on" : ""} ${this.dropSheet === i.id ? "drop" : ""}"
          title=${e ? i.name : "Klick: anzeigen · Doppelklick: umbenennen"}
          @click=${() => {
        t.setSheet(i.id), this.fitSoon();
      }}
          @dblclick=${() => !e && this.renameSheet(t, i.id)}>
          ${i.name}<span class="n">${s.get(i.id) ?? 0}</span>
          ${!e && t.sheet === i.id && t.sheets.length > 1 ? f`<span class="tb" title="Nach links" @click=${(o) => this.sheetOp(o, () => r > 0 && t.moveSheet(i.id, -1))}>‹</span>
                <span class="tb" title="Nach rechts" @click=${(o) => this.sheetOp(o, () => t.moveSheet(i.id, 1))}>›</span>
                <span class="tb" title="Leeres Blatt löschen" @click=${(o) => this.sheetOp(o, () => {
        const a = t.removeSheet(i.id);
        a && this.notify(a, "error");
      })}>×</span>` : ""}</div>`
    )}
      ${e ? "" : f`<button title="Blatt hinzufügen" @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>`}
      ${!e && t.selection.size && t.sheets.length > 1 ? f`<select title="Auswahl auf anderes Blatt verschieben" @change=${(i) => {
      const r = i.target.value;
      i.target.value = "";
      const o = r && t.moveSelectionToSheet(r);
      o && this.notify(o, "error"), this.requestUpdate();
    }}>
            <option value="">Auswahl verschieben nach …</option>
            ${t.sheets.filter((i) => i.id !== t.sheet).map((i) => f`<option value=${i.id}>${i.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const s = t.sheets.find((r) => r.id === e), i = prompt("Blattname", (s == null ? void 0 : s.name) ?? "");
    i !== null && t.renameSheet(e, i), this.requestUpdate();
  }
  sheetOp(t, e) {
    t.stopPropagation(), e(), this.requestUpdate();
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof Tt)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden" : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    var c, d;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((h) => h.id === e), i = (s == null ? void 0 : s.status) ?? "new", r = !!this.live, o = ((c = this.live) == null ? void 0 : c.forces.size) ?? 0, a = [...(((d = this.live) == null ? void 0 : d.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([h, p]) => `${h} = ${p}`).join(`
`), l = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return f`
      <div class="toolbar">
        <div class="brand"><span class="logo">${_("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(h) => this.open(h.target.value)}>
            ${this.plans.map(
      (h) => f`<option value=${h.id} ?selected=${h.id === e}>${(h.id === e ? t.model.plan.name : h.name) || h.id}</option>`
    )}
            ${t && !s ? f`<option selected value="">${t.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" ?disabled=${r} @click=${() => this.newPlan()}>${_("file")}<span class="label">Neu</span></button>
          <button title="Duplizieren" ?disabled=${!t || r} @click=${() => this.duplicate()}>${_("copy")}</button>
          <button title="Als JSON exportieren" ?disabled=${!t} @click=${() => this.exportCurrent()}>${_("download")}</button>
          <button title="JSON importieren" ?disabled=${r} @click=${() => this.importFile()}>${_("upload")}</button>
          <button title="Plan löschen" ?disabled=${!t || r} @click=${() => this.deleteCurrent()}>${_("trash")}</button>
          <button title="Planeinstellungen" ?disabled=${!t || r} @click=${() => this.dialog = { kind: "plan" }}>${_("gear")}</button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${r || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${_("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${r || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${_("redo")}</button>
          <button title="Eigenschaften (Doppelklick, Enter)" ?disabled=${r || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${_("sliders")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${r || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${_("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${r ? "" : "on"} title="Bearbeiten" ?disabled=${!t} @click=${() => this.stopLive()}>
            ${_("edit")}<span class="label">Edit</span></button>
          <button class="${r ? "on online" : ""}" ?disabled=${!t || !s}
            title=${s ? "Online: Live-Werte, Ausgang anklicken zum Forcen" : "Plan zuerst speichern"}
            @click=${() => this.goOnline()}>${_("play")}<span class="label">Online</span></button>
        </div>
        ${r && s ? f`<button title=${s.enabled ? "Plan stoppen" : "Plan starten"} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? "Stoppen" : "Starten"}</button>` : ""}
        <span class="spacer"></span>
        ${o ? f`<span class="chip forces" title="${a}\nKlicken: alle freigeben" @click=${() => this.releaseAll()}>
              F ${o} ${o === 1 ? "Force" : "Forces"} aktiv</span>` : ""}
        ${t ? f`<span class="chip ${i}" title=${(s == null ? void 0 : s.error) ?? ""}><span class="led"></span>${Tn[i] ?? i}</span>
              <span class="chip count">${t.model.plan.blocks.length} Bausteine</span>` : ""}
        <button title=${Rn[this.themeMode]} @click=${() => this.toggleTheme()}>${_(l)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!t} @click=${() => this.save()}>
          ${_("save")}<span class="label">Speichern</span>${t != null && t.history.dirty ? f`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${r ? "online" : ""}" @yaac-force=${(h) => this.setForce(h.detail.id, h.detail.port, h.detail.value)}
        @yaac-ref-jump=${(h) => this.jumpRef(h.detail.id)}
        @yaac-tune=${(h) => this.tuneBlock(h.detail.id)}
        @yaac-hand=${(h) => this.setHand(h.detail.id, h.detail.port, h.detail.change)} @yaac-edit-block=${(h) => this.editBlock(h.detail.id)}
        @keydown=${(h) => {
      (h.ctrlKey || h.metaKey) && h.key.toLowerCase() === "s" && !r && (h.preventDefault(), this.save());
    }}>
        ${this.renderNav()}
        ${r ? "" : f`<yaac-library .catalog=${this.catalog}></yaac-library>`}
        <div class="work">
          <yaac-canvas .editor=${t} .live=${this.live} .liveVersion=${this.liveVersion}></yaac-canvas>
          ${t ? this.renderTabs(t, r) : ""}
        </div>
        ${this.renderDialog()}
        ${this.message ? f`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
ke.styles = [
  Bn,
  ct`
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
      .work { display: flex; flex-direction: column; flex: 1; min-width: 0; }
      .work yaac-canvas { flex: 1; min-height: 0; }
      .nav { width: 210px; flex-shrink: 0; overflow: auto; padding: 8px 6px; font-size: 13px;
        border-right: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .nav.closed { width: 0; padding: 0; border: 0; }
      .nav details { margin-bottom: 4px; }
      .nav summary { cursor: pointer; padding: 4px 6px; font-weight: 600; color: var(--yaac-muted); font-size: 12px;
        text-transform: uppercase; letter-spacing: 0.04em; list-style: none; }
      .nav summary::before { content: "▸ "; }
      .nav details[open] > summary::before { content: "▾ "; }
      .nav .plan { display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 8px; cursor: pointer; }
      .nav .plan:hover { background: var(--yaac-surface-2); }
      .nav .plan.on { background: color-mix(in srgb, var(--yaac-accent) 15%, transparent); font-weight: 600; }
      .nav .led { width: 7px; height: 7px; border-radius: 50%; background: var(--yaac-muted); flex-shrink: 0; }
      .nav .led.running { background: var(--yaac-ok); }
      .nav .led.error { background: var(--yaac-error); }
      .nav .sheet { padding: 3px 8px 3px 26px; border-radius: 6px; cursor: pointer; color: var(--yaac-muted); }
      .nav .sheet:hover { background: var(--yaac-surface-2); }
      .nav .sheet.on { color: var(--yaac-accent); font-weight: 600; }
      .tabs { display: flex; align-items: center; gap: 2px; height: 34px; padding: 0 8px; flex-shrink: 0; overflow-x: auto;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); font-size: 13px; }
      .tab { display: flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border-radius: 7px; cursor: pointer;
        white-space: nowrap; color: var(--yaac-muted); user-select: none; }
      .tab:hover { background: var(--yaac-surface-2); }
      .tab.on { background: var(--yaac-surface-2); color: var(--yaac-text); font-weight: 600; }
      .tab.drop { outline: 2px dashed var(--yaac-accent); }
      .tab .n { font-size: 11px; opacity: 0.6; }
      .tab .tb { padding: 0 3px; border-radius: 4px; opacity: 0.6; }
      .tab .tb:hover { opacity: 1; background: var(--yaac-surface); }
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      @media (max-width: 760px) {
        yaac-library, .nav { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `
];
let S = ke;
A([
  w({ attribute: !1 })
], S.prototype, "hass");
A([
  w({ type: Boolean })
], S.prototype, "narrow");
A([
  w({ attribute: !1 })
], S.prototype, "api");
A([
  k()
], S.prototype, "catalog");
A([
  k()
], S.prototype, "plans");
A([
  k()
], S.prototype, "editor");
A([
  k()
], S.prototype, "message");
A([
  k()
], S.prototype, "messageKind");
A([
  k()
], S.prototype, "dialog");
A([
  w({ attribute: !1 })
], S.prototype, "themeMode");
A([
  k()
], S.prototype, "live");
A([
  k()
], S.prototype, "liveVersion");
A([
  k()
], S.prototype, "navOpen");
A([
  k()
], S.prototype, "dropSheet");
A([
  si("yaac-canvas")
], S.prototype, "canvas");
customElements.define("yaac-panel", S);
export {
  S as YaacPanel
};
