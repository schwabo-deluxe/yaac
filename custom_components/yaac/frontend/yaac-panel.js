/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Xt = globalThis, be = Xt.ShadowRoot && (Xt.ShadyCSS === void 0 || Xt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ke = Symbol(), We = /* @__PURE__ */ new WeakMap();
let Cs = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== ke) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (be && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = We.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && We.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const ni = (n) => new Cs(typeof n == "string" ? n : n + "", void 0, ke), bt = (n, ...t) => {
  const e = n.length === 1 ? n[0] : t.reduce((s, i, o) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[o + 1], n[0]);
  return new Cs(e, n, ke);
}, oi = (n, t) => {
  if (be) n.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), i = Xt.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = e.cssText, n.appendChild(s);
  }
}, qe = be ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return ni(e);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ri, defineProperty: ai, getOwnPropertyDescriptor: li, getOwnPropertyNames: ci, getOwnPropertySymbols: hi, getPrototypeOf: di } = Object, nt = globalThis, Ge = nt.trustedTypes, pi = Ge ? Ge.emptyScript : "", re = nt.reactiveElementPolyfillSupport, jt = (n, t) => n, Qt = { toAttribute(n, t) {
  switch (t) {
    case Boolean:
      n = n ? pi : null;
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
} }, we = (n, t) => !ri(n, t), Xe = { attribute: !0, type: String, converter: Qt, reflect: !1, useDefault: !1, hasChanged: we };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), nt.litPropertyMetadata ?? (nt.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let wt = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Xe) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(t, s, e);
      i !== void 0 && ai(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: i, set: o } = li(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? Xe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(jt("elementProperties"))) return;
    const t = di(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(jt("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(jt("properties"))) {
      const e = this.properties, s = [...ci(e), ...hi(e)];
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
      for (const i of s) e.unshift(qe(i));
    } else t !== void 0 && e.push(qe(t));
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
    return oi(t, this.constructor.elementStyles), t;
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
      const r = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : Qt).toAttribute(e, s.type);
      this._$Em = t, r == null ? this.removeAttribute(i) : this.setAttribute(i, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const s = this.constructor, i = s._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const a = s.getPropertyOptions(i), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : Qt;
      this._$Em = i;
      const c = l.fromAttribute(e, a.type);
      this[i] = c ?? ((r = this._$Ej) == null ? void 0 : r.get(i)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, i = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (i === !1 && (o = this[t]), s ?? (s = a.getPropertyOptions(t)), !((s.hasChanged ?? we)(o, e) || s.useDefault && s.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, s)))) return;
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
        const { wrapped: a } = r, l = this[o];
        a !== !0 || this._$AL.has(o) || l === void 0 || this.C(o, void 0, r, l);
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
wt.elementStyles = [], wt.shadowRootOptions = { mode: "open" }, wt[jt("elementProperties")] = /* @__PURE__ */ new Map(), wt[jt("finalized")] = /* @__PURE__ */ new Map(), re == null || re({ ReactiveElement: wt }), (nt.reactiveElementVersions ?? (nt.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Bt = globalThis, Je = (n) => n, te = Bt.trustedTypes, Ze = te ? te.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, Ps = "$lit$", st = `lit$${Math.random().toFixed(9).slice(2)}$`, Ls = "?" + st, ui = `<${Ls}>`, xt = document, Ut = () => xt.createComment(""), Dt = (n) => n === null || typeof n != "object" && typeof n != "function", Se = Array.isArray, fi = (n) => Se(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", ae = `[ 	
\f\r]`, Ct = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ye = /-->/g, Qe = />/g, ht = RegExp(`>|${ae}(?:([^\\s"'>=/]+)(${ae}*=${ae}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ts = /'/g, es = /"/g, zs = /^(?:script|style|textarea|title)$/i, Ns = (n) => (t, ...e) => ({ _$litType$: n, strings: t, values: e }), m = Ns(1), x = Ns(2), Z = Symbol.for("lit-noChange"), k = Symbol.for("lit-nothing"), ss = /* @__PURE__ */ new WeakMap(), ft = xt.createTreeWalker(xt, 129);
function Hs(n, t) {
  if (!Se(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ze !== void 0 ? Ze.createHTML(t) : t;
}
const yi = (n, t) => {
  const e = n.length - 1, s = [];
  let i, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = Ct;
  for (let a = 0; a < e; a++) {
    const l = n[a];
    let c, d, h = -1, u = 0;
    for (; u < l.length && (r.lastIndex = u, d = r.exec(l), d !== null); ) u = r.lastIndex, r === Ct ? d[1] === "!--" ? r = Ye : d[1] !== void 0 ? r = Qe : d[2] !== void 0 ? (zs.test(d[2]) && (i = RegExp("</" + d[2], "g")), r = ht) : d[3] !== void 0 && (r = ht) : r === ht ? d[0] === ">" ? (r = i ?? Ct, h = -1) : d[1] === void 0 ? h = -2 : (h = r.lastIndex - d[2].length, c = d[1], r = d[3] === void 0 ? ht : d[3] === '"' ? es : ts) : r === es || r === ts ? r = ht : r === Ye || r === Qe ? r = Ct : (r = ht, i = void 0);
    const p = r === ht && n[a + 1].startsWith("/>") ? " " : "";
    o += r === Ct ? l + ui : h >= 0 ? (s.push(c), l.slice(0, h) + Ps + l.slice(h) + st + p) : l + st + (h === -2 ? a : p);
  }
  return [Hs(n, o + (n[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class Ft {
  constructor({ strings: t, _$litType$: e }, s) {
    let i;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, l = this.parts, [c, d] = yi(t, e);
    if (this.el = Ft.createElement(c, s), ft.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = ft.nextNode()) !== null && l.length < a; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(Ps)) {
          const u = d[r++], p = i.getAttribute(h).split(st), f = /([.?@])?(.*)/.exec(u);
          l.push({ type: 1, index: o, name: f[2], strings: p, ctor: f[1] === "." ? gi : f[1] === "?" ? vi : f[1] === "@" ? xi : ie }), i.removeAttribute(h);
        } else h.startsWith(st) && (l.push({ type: 6, index: o }), i.removeAttribute(h));
        if (zs.test(i.tagName)) {
          const h = i.textContent.split(st), u = h.length - 1;
          if (u > 0) {
            i.textContent = te ? te.emptyScript : "";
            for (let p = 0; p < u; p++) i.append(h[p], Ut()), ft.nextNode(), l.push({ type: 2, index: ++o });
            i.append(h[u], Ut());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Ls) l.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(st, h + 1)) !== -1; ) l.push({ type: 7, index: o }), h += st.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const s = xt.createElement("template");
    return s.innerHTML = t, s;
  }
}
function Mt(n, t, e = n, s) {
  var r, a;
  if (t === Z) return t;
  let i = s !== void 0 ? (r = e._$Co) == null ? void 0 : r[s] : e._$Cl;
  const o = Dt(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((a = i == null ? void 0 : i._$AO) == null || a.call(i, !1), o === void 0 ? i = void 0 : (i = new o(n), i._$AT(n, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = i : e._$Cl = i), i !== void 0 && (t = Mt(n, i._$AS(n, t.values), i, s)), t;
}
let mi = class {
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
    const { el: { content: e }, parts: s } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? xt).importNode(e, !0);
    ft.currentNode = i;
    let o = ft.nextNode(), r = 0, a = 0, l = s[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let c;
        l.type === 2 ? c = new Et(o, o.nextSibling, this, t) : l.type === 1 ? c = new l.ctor(o, l.name, l.strings, this, t) : l.type === 6 && (c = new $i(o, this, t)), this._$AV.push(c), l = s[++a];
      }
      r !== (l == null ? void 0 : l.index) && (o = ft.nextNode(), r++);
    }
    return ft.currentNode = xt, i;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class Et {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, i) {
    this.type = 2, this._$AH = k, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    t = Mt(this, t, e), Dt(t) ? t === k || t == null || t === "" ? (this._$AH !== k && this._$AR(), this._$AH = k) : t !== this._$AH && t !== Z && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : fi(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== k && Dt(this._$AH) ? this._$AA.nextSibling.data = t : this.T(xt.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: s } = t, i = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = Ft.createElement(Hs(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(e);
    else {
      const r = new mi(i, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = ss.get(t.strings);
    return e === void 0 && ss.set(t.strings, e = new Ft(t)), e;
  }
  k(t) {
    Se(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, i = 0;
    for (const o of t) i === e.length ? e.push(s = new Et(this.O(Ut()), this.O(Ut()), this, this.options)) : s = e[i], s._$AI(o), i++;
    i < e.length && (this._$AR(s && s._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = Je(t).nextSibling;
      Je(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let ie = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, i, o) {
    this.type = 1, this._$AH = k, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = k;
  }
  _$AI(t, e = this, s, i) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = Mt(this, t, e, 0), r = !Dt(t) || t !== this._$AH && t !== Z, r && (this._$AH = t);
    else {
      const a = t;
      let l, c;
      for (t = o[0], l = 0; l < o.length - 1; l++) c = Mt(this, a[s + l], e, l), c === Z && (c = this._$AH[l]), r || (r = !Dt(c) || c !== this._$AH[l]), c === k ? t = k : t !== k && (t += (c ?? "") + o[l + 1]), this._$AH[l] = c;
    }
    r && !i && this.j(t);
  }
  j(t) {
    t === k ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class gi extends ie {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === k ? void 0 : t;
  }
}
let vi = class extends ie {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== k);
  }
};
class xi extends ie {
  constructor(t, e, s, i, o) {
    super(t, e, s, i, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Mt(this, t, e, 0) ?? k) === Z) return;
    const s = this._$AH, i = t === k && s !== k || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, o = t !== k && (s === k || i);
    i && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class $i {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Mt(this, t);
  }
}
const bi = { I: Et }, le = Bt.litHtmlPolyfillSupport;
le == null || le(Ft, Et), (Bt.litHtmlVersions ?? (Bt.litHtmlVersions = [])).push("3.3.3");
const ki = (n, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = s._$litPart$;
  if (i === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = i = new Et(t.insertBefore(Ut(), o), o, void 0, e ?? {});
  }
  return i._$AI(n), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const yt = globalThis;
let G = class extends wt {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = ki(e, this.renderRoot, this.renderOptions);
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
    return Z;
  }
};
var Os;
G._$litElement$ = !0, G.finalized = !0, (Os = yt.litElementHydrateSupport) == null || Os.call(yt, { LitElement: G });
const ce = yt.litElementPolyfillSupport;
ce == null || ce({ LitElement: G });
(yt.litElementVersions ?? (yt.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const wi = { attribute: !0, type: String, converter: Qt, reflect: !1, hasChanged: we }, Si = (n = wi, t, e) => {
  const { kind: s, metadata: i } = e;
  let o = globalThis.litPropertyMetadata.get(i);
  if (o === void 0 && globalThis.litPropertyMetadata.set(i, o = /* @__PURE__ */ new Map()), s === "setter" && ((n = Object.create(n)).wrapped = !0), o.set(e.name, n), s === "accessor") {
    const { name: r } = e;
    return { set(a) {
      const l = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(r, l, n, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(r, void 0, n, a), a;
    } };
  }
  if (s === "setter") {
    const { name: r } = e;
    return function(a) {
      const l = this[r];
      t.call(this, a), this.requestUpdate(r, l, n, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function M(n) {
  return (t, e) => typeof e == "object" ? Si(n, t, e) : ((s, i, o) => {
    const r = i.hasOwnProperty(o);
    return i.constructor.createProperty(o, s), r ? Object.getOwnPropertyDescriptor(i, o) : void 0;
  })(n, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function w(n) {
  return M({ ...n, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Mi = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function _i(n, t) {
  return (e, s, i) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(n)) ?? null;
    };
    return Mi(e, s, { get() {
      return o(this);
    } });
  };
}
class Jt extends Error {
  constructor(t, e, s = []) {
    super(e), this.code = t, this.errors = s;
  }
}
class Ei {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new Jt(s.code ?? "unknown", s.message ?? String(e), s.errors ?? []);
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
  snippets() {
    return this.ws({ type: "yaac/snippets/list" });
  }
  saveSnippet(t) {
    return this.ws({ type: "yaac/snippets/save", snippet: t });
  }
  async deleteSnippet(t) {
    await this.ws({ type: "yaac/snippets/delete", snippet_id: t });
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
    if (!this.hass.connection) throw new Jt("unsupported", "Keine Websocket-Verbindung");
    try {
      const s = await this.hass.connection.subscribeMessage(e, { type: "yaac/live/subscribe", plan_id: t });
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const i = s;
      throw new Jt(i.code ?? "unknown", i.message ?? String(s));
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
const Ai = { id: "1", name: "Blatt 1" }, he = "Allgemein", Oi = ["REF_IN_REAL", "REF_IN_BOOL", "REF_OUT_REAL", "REF_OUT_BOOL"], Ci = (n) => Oi.includes(n), Pi = (n) => n.startsWith("REF_OUT_");
function it(n) {
  var t;
  return (t = n.sheets) != null && t.length ? n.sheets : [Ai];
}
function mt(n, t) {
  const e = it(n);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
function Li(n) {
  const t = new Set(it(n).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function zi(n, t, e) {
  const s = new Map(n.blocks.map((i) => [i.id, t.has(i.id) ? e : mt(n, i)]));
  return n.wires.filter((i) => s.get(i.from[0]) !== s.get(i.to[0]));
}
function Ni(n) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = ((s = i.group) == null ? void 0 : s.trim()) || he;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === he ? -1 : o === he ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((r, a) => e(r).localeCompare(e(a))) }));
}
class Pt {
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
class is {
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
function Hi(n) {
  const t = it(n);
  return n.blocks.filter((e) => Ci(e.type)).map((e) => {
    var i;
    const s = mt(n, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Pi(e.type) ? "out" : "in",
      type: e.type.endsWith("_BOOL") ? "BOOL" : "REAL",
      plan_id: n.id,
      plan_name: n.name || n.id,
      group: n.group ?? "",
      sheet: s,
      sheet_name: ((i = t.find((o) => o.id === s)) == null ? void 0 : i.name) ?? "",
      block_id: e.id
    };
  });
}
function Ti(n, t) {
  return [...n.filter((e) => e.plan_id !== t.id), ...Hi(t)];
}
function Ts(n, t) {
  const e = /* @__PURE__ */ new Map(), s = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of n) {
    if (i.plan_id !== t.id) continue;
    const o = n.filter((l) => l.name === i.name && l.dir !== i.dir && i.name), r = i.dir === "out" ? "→" : "←";
    let a;
    i.name ? o.length ? o.length === 1 ? a = `${r} ${s(o[0])}` : a = `${r} ${o.length} Ziele` : a = i.dir === "out" ? "→ (unbenutzt)" : "← keine Quelle!" : a = "kein Name", e.set(i.block_id, { label: a, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function ji(n) {
  const t = n.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...n.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Bi = { CHILD: 2 }, js = (n) => (...t) => ({ _$litDirective$: n, values: t });
let Bs = class {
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
const Ri = {}, qt = js(class extends Bs {
  constructor() {
    super(...arguments), this.ot = Ri;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return Z;
    } else if (this.ot === t) return Z;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Ii } = bi, ns = (n) => n, os = () => document.createComment(""), Lt = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const r = s.insertBefore(os(), i), a = s.insertBefore(os(), i);
    e = new Ii(r, a, n, n.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, l = a !== n;
    if (l) {
      let c;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (c = n._$AU) !== a._$AU && e._$AP(c);
    }
    if (r !== i || l) {
      let c = e._$AA;
      for (; c !== r; ) {
        const d = ns(c).nextSibling;
        ns(s).insertBefore(c, i), c = d;
      }
    }
  }
  return e;
}, dt = (n, t, e = n) => (n._$AI(t, e), n), Ui = {}, Di = (n, t = Ui) => n._$AH = t, Fi = (n) => n._$AH, de = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const rs = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, as = js(class extends Bs {
  constructor(n) {
    if (super(n), n.type !== Bi.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = Fi(n), { values: o, keys: r } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), l = [];
    let c, d, h = 0, u = i.length - 1, p = 0, f = o.length - 1;
    for (; h <= u && p <= f; ) if (i[h] === null) h++;
    else if (i[u] === null) u--;
    else if (a[h] === r[p]) l[p] = dt(i[h], o[p]), h++, p++;
    else if (a[u] === r[f]) l[f] = dt(i[u], o[f]), u--, f--;
    else if (a[h] === r[f]) l[f] = dt(i[h], o[f]), Lt(n, l[f + 1], i[h]), h++, f--;
    else if (a[u] === r[p]) l[p] = dt(i[u], o[p]), Lt(n, i[h], i[u]), u--, p++;
    else if (c === void 0 && (c = rs(r, p, f), d = rs(a, h, u)), c.has(a[h])) if (c.has(a[u])) {
      const g = d.get(r[p]), v = g !== void 0 ? i[g] : null;
      if (v === null) {
        const $ = Lt(n, i[h]);
        dt($, o[p]), l[p] = $;
      } else l[p] = dt(v, o[p]), Lt(n, i[h], v), i[g] = null;
      p++;
    } else de(i[u]), u--;
    else de(i[h]), h++;
    for (; p <= f; ) {
      const g = Lt(n, l[f + 1]);
      dt(g, o[p]), l[p++] = g;
    }
    for (; h <= u; ) {
      const g = i[h++];
      g !== null && de(g);
    }
    return this.ut = r, Di(n, l), Z;
  }
}), gt = 24, St = 16, Vi = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Ki = {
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
function ne(n) {
  return Ki[n];
}
const vt = "n_inputs";
function Wi(n, t = "") {
  return { id: n, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const E = 10, Y = 20, q = 20, ls = 80;
function N(n, t = E) {
  return Math.round(n / t) * t;
}
function ee(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[vt];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function lt(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, ee(n, t))) : n.inputs : {};
}
const Rs = 14, Me = "NOTE", Is = 10, qi = 14, Gi = 6.4;
function Xi(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return N(Math.min(800, Math.max(80, t)), E);
}
function Us(n, t) {
  const e = Math.max(4, Math.floor((t - 2 * Is) / Gi)), s = [];
  for (const i of (n ?? "").split(/\r?\n/)) {
    let o = "";
    for (const r of i.split(/\s+/).filter(Boolean)) {
      let a = r;
      for (; a.length > e; )
        o && s.push(o), s.push(a.slice(0, e)), a = a.slice(e), o = "";
      o ? o.length + 1 + a.length <= e ? o += ` ${a}` : (s.push(o), o = a) : o = a;
    }
    s.push(o);
  }
  return s;
}
function Ds(n, t) {
  const e = Xi(n), s = t ? Us(t, e).length : 1;
  return { w: e, h: N(s * qi + 2 * Is, E) };
}
function rt(n, t = {}, e) {
  if (!n) return { w: ls, h: Y + q };
  if (n.type === Me) return Ds(t, e);
  if (n.category === "ref") return { w: 6 * E, h: 2 * q };
  const s = lt(n, t), i = Math.max(Object.keys(s).length, Object.keys(n.outputs).length, 1), o = Math.max(0, ...Object.keys(s).map((l) => l.length)) + Math.max(0, ...Object.keys(n.outputs).map((l) => l.length)), r = ne(n.type) ? gt + 8 : 0;
  return { w: Math.max(ls, N(o * 7 + 30 + r, E * 2)), h: Y + i * q + (n.variadic ? Rs : 0) };
}
function Fs(n) {
  const { w: t, h: e } = rt(n), s = (a) => a.length ? Math.max(...a.map((l) => l.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs)), o = t - s(Object.keys(n.outputs)), r = Math.max(1, Math.min(1.6, (o - i - 8) / gt, (e - Y - 8) / St));
  return { x: (i + o) / 2, y: (Y + e) / 2, scale: r };
}
function cs(n, t) {
  const { w: e, h: s } = rt(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: s };
}
function T(n, t) {
  if (!t) return [];
  const { w: e } = rt(t, n.params), s = [];
  if (t.category === "ref") {
    const i = n.y + q;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: n.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: n.x + e, y: i, dir: "out" });
    return s;
  }
  return Object.keys(lt(t, n.params)).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + Y + o * q + q / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + Y + o * q + q / 2, dir: "out" })
  ), s;
}
function Vs(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = N((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function hs(n, t) {
  const e = Math.round(t.c);
  (n.get(e) ?? n.set(e, []).get(e)).push(t);
}
function ds(n, t, e, s, i) {
  const o = n.get(Math.round(t));
  return !!(o != null && o.some((r) => r.net !== i && r.lo < s - 0.5 && e < r.hi - 0.5));
}
const ps = [0, E, -E, 2 * E, -2 * E, 3 * E, -3 * E, 4 * E, -4 * E];
function Ji(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Zi(n, t = 15) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = new Array(n.length), o = /* @__PURE__ */ new Map();
  n.forEach((a, l) => {
    Ji(a.a, a.b, t) && (o.get(a.net) ?? o.set(a.net, []).get(a.net)).push(l);
  });
  const r = (a, l) => {
    for (let c = 0; c < a.length - 1; c++) {
      const [d, h] = [a[c], a[c + 1]];
      d.x === h.x ? hs(e, { c: d.x, lo: Math.min(d.y, h.y), hi: Math.max(d.y, h.y), net: l }) : hs(s, { c: d.y, lo: Math.min(d.x, h.x), hi: Math.max(d.x, h.x), net: l });
    }
  };
  for (const [a, l] of o) {
    const c = n[l[0]].a, d = Math.min(...l.map((b) => n[b].b.x)), h = l.map((b) => n[b].b.y), u = Math.min(c.y, ...h), p = Math.max(c.y, ...h), f = c.x + t / 2, g = d - t / 2, v = l.map((b) => n[b].x).find((b) => b !== void 0);
    let $;
    if (v !== void 0)
      $ = Math.min(Math.max(v, f), g);
    else {
      const b = N((c.x + d) / 2);
      $ = ps.map((L) => b + L).find((L) => L > f && L < g && !ds(e, L, u, p, a)) ?? b;
    }
    for (const b of l)
      i[b] = se([c, { x: $, y: c.y }, { x: $, y: n[b].b.y }, n[b].b]), r(i[b], a);
  }
  return n.forEach(({ a, b: l, net: c }, d) => {
    if (i[d]) return;
    const h = se(Vs(a, l, t));
    if (h.length === 6) {
      const u = Math.min(h[2].x, h[3].x), p = Math.max(h[2].x, h[3].x), f = ps.map((g) => h[2].y + g).find((g) => !ds(s, g, u, p, c));
      f !== void 0 && (h[2] = { x: h[2].x, y: f }, h[3] = { x: h[3].x, y: f });
    }
    i[d] = h, r(h, c);
  }), { routes: i, junctions: Yi(n.map((a) => a.net), i) };
}
function Yi(n, t) {
  const e = /* @__PURE__ */ new Map();
  n.forEach((i, o) => (e.get(i) ?? e.set(i, []).get(i)).push(t[o]));
  const s = [];
  for (const [i, o] of e) {
    if (o.length < 2) continue;
    const r = [];
    for (const l of o) for (let c = 0; c < l.length - 1; c++) r.push([l[c], l[c + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const l of o)
      for (const c of l.slice(1, -1)) {
        const d = `${c.x},${c.y}`;
        if (a.has(d)) continue;
        a.add(d);
        const h = /* @__PURE__ */ new Set();
        for (const [u, p] of r)
          if (u.x === p.x && Math.abs(u.x - c.x) < 0.5) {
            const f = Math.min(u.y, p.y), g = Math.max(u.y, p.y);
            c.y >= f - 0.5 && c.y <= g + 0.5 && (f < c.y - 0.5 && h.add("u"), g > c.y + 0.5 && h.add("d"));
          } else if (u.y === p.y && Math.abs(u.y - c.y) < 0.5) {
            const f = Math.min(u.x, p.x), g = Math.max(u.x, p.x);
            c.x >= f - 0.5 && c.x <= g + 0.5 && (f < c.x - 0.5 && h.add("l"), g > c.x + 0.5 && h.add("r"));
          }
        h.size >= 3 && s.push({ x: c.x, y: c.y, net: i });
      }
  }
  return s;
}
function us(n, t) {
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
function se(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const _e = 5, Ks = 6;
function Qi(n, t = _e, e = Ks) {
  const s = [], i = (o) => {
    let r = 0, a = s.length;
    for (; r < a; ) {
      const l = r + a >> 1;
      s[l].x <= o ? r = l + 1 : a = l;
    }
    return r;
  };
  for (const { pts: o, net: r } of n)
    for (let a = 0; a < o.length - 1; a++) {
      const [l, c] = [o[a], o[a + 1]];
      l.x === c.x && s.push({ x: l.x, y1: Math.min(l.y, c.y), y2: Math.max(l.y, c.y), net: r });
    }
  return s.sort((o, r) => o.x - r.x), n.map(
    ({ pts: o, net: r }) => o.slice(0, -1).map((a, l) => {
      const c = o[l + 1];
      if (a.y !== c.y) return [];
      const d = Math.min(a.x, c.x) + e + t, h = Math.max(a.x, c.x) - e - t, u = [];
      for (let p = i(d); p < s.length && s[p].x < h; p++) {
        const f = s[p];
        f.net !== r && a.y > f.y1 + 1 && a.y < f.y2 - 1 && u.push(f.x);
      }
      return u.sort((p, f) => c.x > a.x ? p - f : f - p), u.filter((p, f) => f === 0 || Math.abs(p - u[f - 1]) > 2 * t);
    })
  );
}
function fs(n, t = Ks, e, s = _e) {
  const i = se(n);
  if (i.length < 2) return "";
  let o = `M${i[0].x} ${i[0].y}`;
  const r = (l) => {
    const c = e == null ? void 0 : e[l];
    if (!(c != null && c.length)) return;
    const [d, h] = [i[l], i[l + 1]], u = Math.sign(h.x - d.x);
    for (const p of c) o += `L${p - u * s} ${d.y}A${s} ${s} 0 0 ${u > 0 ? 1 : 0} ${p + u * s} ${d.y}`;
  };
  for (let l = 1; l < i.length - 1; l++) {
    r(l - 1);
    const [c, d, h] = [i[l - 1], i[l], i[l + 1]], u = Math.hypot(d.x - c.x, d.y - c.y), p = Math.hypot(h.x - d.x, h.y - d.y), f = Math.min(t, u / 2, p / 2);
    if (f <= 0 || c.x === d.x && d.x === h.x || c.y === d.y && d.y === h.y) {
      o += `L${d.x} ${d.y}`;
      continue;
    }
    const g = d.x - Math.sign(d.x - c.x) * f, v = d.y - Math.sign(d.y - c.y) * f, $ = d.x + Math.sign(h.x - d.x) * f, b = d.y + Math.sign(h.y - d.y) * f;
    o += `L${g} ${v}Q${d.x} ${d.y} ${$} ${b}`;
  }
  r(i.length - 2);
  const a = i[i.length - 1];
  return `${o}L${a.x} ${a.y}`;
}
function tn(n, t, e = _e) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const s = se(n);
  let i = "";
  return t.forEach((o, r) => {
    const [a, l] = [s[r], s[r + 1]];
    if (!(o != null && o.length) || !a || !l) return;
    const c = Math.sign(l.x - a.x);
    for (const d of o) i += `M${d - c * e} ${a.y}A${e} ${e} 0 0 ${c > 0 ? 1 : 0} ${d + c * e} ${a.y}`;
  }), i;
}
function ys(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function en(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
function Ws(n, t, e, s, i = 1) {
  const o = ne(n);
  if (!o) return "";
  const r = t - gt * i / 2, a = e - St * i / 2;
  return x`<g class="glyph" transform="translate(${r} ${a}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? x`<path class="axes" d=${Vi} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? x`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function sn(n, t = 26) {
  if (!ne(n)) return "";
  const e = t * St / gt;
  return x`<svg width=${t} height=${e} viewBox="-1 -1 ${gt + 2} ${St + 2}" aria-hidden="true">
    ${Ws(n, gt / 2, St / 2, "currentColor")}</svg>`;
}
function pe(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class nn {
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
    return this.plan.blocks.filter((e) => en(t, cs(e, this.catalog.get(e.type)))).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const l = cs(a, this.catalog.get(a.type));
      s = Math.min(s, l.x), i = Math.min(i, l.y), o = Math.max(o, l.x + l.w), r = Math.max(r, l.y + l.h);
    }
    return { x: s, y: i, w: o - s, h: r - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
class qs {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = "Bausteine hinzufügen";
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => ot(i, s)));
  }
}
class on {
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
class ms {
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
function ot(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class rn {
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
function an(n, t) {
  return n === t || n === "INT" && t === "REAL";
}
function Rt(n, t, e, s) {
  const i = n.block(t), o = i && n.catalog.get(i.type);
  return s === "in" ? i && lt(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function zt(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function Vt(n) {
  return `${n[0]}.${n[1]}`;
}
function ln(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => Vt(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function Gs(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function cn(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const a of n.plan.wires)
    a.delay || s && ot(a, s) || (i.get(a.from[0]) ?? i.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...i.get(a) ?? []));
  }
  return !1;
}
function ue(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? "Zwei Eingänge" : "Zwei Ausgänge" };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], r = Rt(n, i.id, i.name, "out"), a = Rt(n, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: "Unbekannter Anschluss" };
  if (!an(r, a)) return { ok: !1, reason: `${r} → ${a} braucht einen Umwandlungsbaustein` };
  const l = { from: [i.id, i.name], to: [o.id, o.name] }, c = Gs(n, o.id, o.name), d = c && !(s && ot(c, s)) ? c : void 0;
  if (d && ot(d, l)) return { ok: !1, reason: "Bereits verbunden" };
  cn(n, i.id, o.id, d ?? s) && (l.delay = !0);
  const h = ln(n, Vt(l.from));
  return h !== void 0 && (l.x = h), { ok: !0, wire: l, replaces: d };
}
function hn(n, t, e, s) {
  let i = null, o = e;
  for (const r of n.plan.blocks)
    for (const a of T(r, n.catalog.get(r.type))) {
      if (a.dir !== s) continue;
      const l = Math.hypot(a.x - t.x, a.y - t.y);
      l <= o && (o = l, i = { ...a, id: r.id });
    }
  return i;
}
class Nt {
  constructor(t, e, s = "Drähte ändern") {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => ot(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => ot(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => ot(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class fe {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = "Abzweigung verschieben", this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Vt(e.from) === this.net);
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
class dn {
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
class Xs {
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
function Ee(n) {
  return n === "BOOL" ? !1 : 0;
}
function pn(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function un(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).map(([i, o]) => {
    const r = n.meta[i] ?? {}, a = pn(i, o, r);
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
  for (const [i, o] of Object.entries(lt(n, t)))
    s.push({
      key: i,
      kind: o === "BOOL" ? "bool" : "number",
      type: o,
      default: n.input_defaults[i] ?? Ee(o),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function Ae(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function gs(n, t) {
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
      const i = Ae(s);
      if (i === null) return { ok: !1, error: "Keine Zahl" };
      if (n.meta.min !== void 0 && i < n.meta.min) return { ok: !1, error: `Mindestens ${n.meta.min}` };
      if (n.meta.max !== void 0 && i > n.meta.max) return { ok: !1, error: `Höchstens ${n.meta.max}` };
      e = i;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function It(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : n;
}
function fn(n, t, e) {
  const s = n.block(t), i = s && n.catalog.get(s.type), o = s && lt(i, s.params)[e];
  if (!s || !i || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: r ? s.params[e] : i.input_defaults[e] ?? Ee(o), explicit: r, type: o };
}
class Oe {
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
function yn(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const o = { ...i.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const r = new Oe(t, { params: o });
  return r.label = "Konstante", r;
}
function mn(n, t, e) {
  const s = n.block(t), i = s && n.catalog.get(s.type), o = i == null ? void 0 : i.variadic;
  if (!s || !i || !o || e < o.min || e > o.max || e === ee(i, s.params)) return null;
  const r = new Set(Object.keys(lt(i, { [vt]: e }))), a = (h) => h in i.inputs && !r.has(h), l = Object.fromEntries(Object.entries(s.params).filter(([h]) => !a(h)));
  e === o.min ? delete l[vt] : l[vt] = e;
  const c = [], d = n.plan.wires.filter((h) => h.to[0] === t && a(h.to[1]));
  return d.length && c.push(new Nt(d, [])), c.push(new Oe(t, { params: l, neg: (s.neg ?? []).filter((h) => !a(h)) })), new Xs(c, e > ee(i, s.params) ? "Eingang hinzufügen" : "Eingang entfernen");
}
class gn {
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
function vs(n) {
  const t = {};
  return n.name.trim() || (t.name = "Name fehlt"), n.mode !== "event" && n.mode !== "cycle" && (t.mode = "Unbekannter Modus"), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
const j = 8, Ht = 3.5;
function vn(n) {
  const t = n.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = n.params.value;
  return e == null ? "" : String(e);
}
function xn(n) {
  if (!n) return [];
  const t = n.split(/\r?\n/).map((e) => e.length > 40 ? `${e.slice(0, 39)}…` : e);
  return t.length > 3 ? [...t.slice(0, 2), `${t[2]} …`] : t;
}
function $n(n) {
  return `M0 ${Y}V${j}a${j} ${j} 0 0 1 ${j} -${j}H${n - j}a${j} ${j} 0 0 1 ${j} ${j}V${Y}Z`;
}
function bn(n, t, e) {
  const s = e - Rs + 2, i = (o, r, a, l) => x`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${s})">
      <title>${l}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return x`${t < n.max ? i(5, t + 1, !0, `Eingang hinzufügen (max. ${n.max})`) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, "Letzten Eingang entfernen") : ""}`;
}
function kn(n, t) {
  const { w: e, h: s } = Ds(n.params, n.comment), i = n.comment ? Us(n.comment, e) : ["Notiz – Doppelklick zum Bearbeiten"];
  return x`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? x`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text">${i.map((o, r) => x`<tspan x="10" y=${20 + r * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function wn(n, t, e, s) {
  const { w: i, h: o } = rt(t, n.params), r = Object.keys(t.inputs).length > 0, a = o / 2, l = 16, c = r ? i - l - 4 : 4, d = `M${c} ${a - 9} L${c + l} ${a} L${c} ${a + 9} Z`, h = r ? `M0 ${a} H${c}` : `M${c + l} ${a} H${i}`, u = `M${c} ${a - 11} V${a + 11}`, [p, f] = Object.entries(r ? t.inputs : t.outputs)[0], g = r ? 0 : i, v = String(n.params.name ?? "") || "?";
  return x`
    <g class="block ref ${e ? "selected" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}
${t.desc}
Doppelklick: Name ändern · Klick auf Ziel: springen</title>
      ${e ? x`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${h} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${d} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${r ? 0 : i} y=${a - 12} style="text-anchor:${r ? "start" : "end"}">${v}</text>
      ${s ? x`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${r ? 0 : i} y=${a + 22} style="text-anchor:${r ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${r ? "in" : "out"} ${f}" data-port=${p} data-dir=${r ? "in" : "out"}>
        <title>${p} (${f})</title>
        <circle class="hit" cx=${g} cy=${a} r="8"></circle>
        <circle class="dot" cx=${g} cy=${a} r=${Ht}></circle>
      </g>
    </g>`;
}
function xs(n, t, e, s = /* @__PURE__ */ new Set(), i) {
  if (n.type === Me) return kn(n, e);
  if ((t == null ? void 0 : t.category) === "ref") return wn(n, t, e, i);
  const { w: o, h: r } = rt(t, n.params), a = (t == null ? void 0 : t.color) ?? "#9e9e9e", l = Object.entries(lt(t, n.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), d = new Set(n.neg ?? []), h = vn(n), u = t ? `${t.title} (${n.type})
${t.desc}` : `Unbekannter Typ ${n.type}`, p = (v) => Y + v * q + q / 2, f = xn(n.comment), g = r + (h ? 26 : 13);
  return x`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"}" data-id=${n.id} data-type=${n.type}
       transform="translate(${n.x} ${n.y})">
      <title>${u}</title>
      ${e ? x`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${r + 8} rx=${j + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${r} rx=${j}></rect>
      <rect class="body" width=${o} height=${r} rx=${j}></rect>
      <path class="header" d=${$n(o)} fill=${a}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t ? (() => {
    const v = Fs(t);
    return Ws(n.type, v.x, v.y, a, v.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${t != null && t.variadic ? bn(t.variadic, ee(t, n.params), r) : ""}
      ${h ? x`<text class="sub" x=${o / 2} y=${r + 13}>${h}</text>` : ""}
      ${f.length ? x`<text class="comment" x=${o / 2} y=${g}>${f.map(
    (v, $) => x`<tspan x=${o / 2} dy=${$ ? 12 : 0}>${v}</tspan>`
  )}</text>` : ""}
      ${l.map(([v, $], b) => {
    if (!s.has(v)) return "";
    const L = Object.prototype.hasOwnProperty.call(n.params, v), R = L ? n.params[v] : (t == null ? void 0 : t.input_defaults[v]) ?? Ee($), D = It(R), tt = d.has(v) ? -11 : -7;
    return x`<g class="const ${$} ${L ? "explicit" : ""}" data-const=${v}>
            <title>Konstante ${v} = ${D}${L ? "" : " (Standard)"}
${$ === "BOOL" ? "Klicken: umschalten" : "Klicken: ändern"}</title>
            <rect x=${tt - D.length * 6 - 6} y=${p(b) - 7} width=${D.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${tt - 3} y=${p(b) + 3.5} text-anchor="end">${D}</text>
          </g>`;
  })}
      ${l.map(
    ([v, $], b) => x`
          <g class="port in ${$}" data-port=${v} data-dir="in">
            <title>${v} (${$}): ${(t == null ? void 0 : t.port_desc[v]) ?? ""}${$ === "BOOL" ? `
Doppelklick: negieren` : ""}</title>
            <circle class="hit" cx="0" cy=${p(b)} r="8"></circle>
            ${d.has(v) ? x`<circle class="neg" cx=${-Ht - 1} cy=${p(b)} r=${Ht + 0.5}></circle>` : x`<circle class="dot" cx="0" cy=${p(b)} r=${Ht}></circle>`}
            <text x="8" y=${p(b) + 3.5}>${v}</text>
          </g>`
  )}
      ${c.map(
    ([v, $], b) => x`
          <g class="port out ${$}" data-port=${v} data-dir="out">
            <title>${v} (${$}): ${(t == null ? void 0 : t.port_desc[v]) ?? ""}</title>
            <circle class="hit" cx=${o} cy=${p(b)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${p(b)} r=${Ht}></circle>
            <text x=${o - 8} y=${p(b) + 3.5} text-anchor="end">${v}</text>
          </g>`
  )}
    </g>`;
}
const ye = (n, t) => `${n}.${t}`;
class Sn {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.status = "", this.error = null, this.deleted = !1, this.version = 0;
  }
  apply(t) {
    var e, s, i, o;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null);
    for (const [r, a] of Object.entries(t.values ?? {})) this.values.set(r, a);
    for (const [r, a] of Object.entries(t.blocks ?? {})) this.blocks.set(r, a);
    for (const [r, a] of Object.entries(t.forces ?? {})) this.forces.set(r, a);
    for (const r of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(r);
    for (const r of ((s = t.removed) == null ? void 0 : s.blocks) ?? []) this.blocks.delete(r);
    for (const r of ((i = t.removed) == null ? void 0 : i.forces) ?? []) this.forces.delete(r);
    for (const [r, a] of Object.entries(t.hands ?? {})) this.hands.set(r, a);
    for (const r of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(r);
    this.version++;
  }
  value(t, e) {
    return this.values.get(ye(t, e));
  }
  forced(t, e) {
    return this.forces.has(ye(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(ye(t, e)) && !this.forced(t, e);
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function Tt(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(s)));
  }
  return String(n);
}
function Gt(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function $s(n, t) {
  const e = n.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "an", "on", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (!e) return null;
  const s = Number(e.replace(",", "."));
  return Number.isFinite(s) ? t === "INT" ? Math.round(s) : s : null;
}
function Mn(n, t) {
  const e = typeof n == "boolean" ? Number(n) : typeof n == "number" ? n : Number(n);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
const _n = {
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
  snippet: "M4 4h7v7H4zM13 13h7v7h-7zM11 7.5h3.5v5.5M17 4v3M15.5 5.5h3",
  layout: "M3 4h6v5H3zM15 4h6v5h-6zM15 15h6v5h-6zM9 6.5h6M12 6.5v11h3",
  sliders: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  upload: "M12 16V5M7 10l5-5 5 5M5 20h14",
  play: "M7 4v16l13-8z",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14"
};
function O(n, t = 18) {
  return x`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${_n[n] ?? ""}></path></svg>`;
}
var En = Object.defineProperty, Kt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && En(t, e, i), i;
};
const ve = "application/x-yaac-block", xe = "application/x-yaac-snippet", Le = class Le extends G {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.onPointerDown = (t) => {
      var o, r;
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
          if (((o = this.lastPortClick) == null ? void 0 : o.key) === a && l - this.lastPortClick.t < 400) {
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
        if (((r = this.lastPortClick) == null ? void 0 : r.key) === a && l - this.lastPortClick.t < 400) {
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
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(ve) || (s = t.dataTransfer) != null && s.types.includes(xe)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(xe);
      if (e && this.editor && !this.live) {
        t.preventDefault();
        try {
          this.editor.insertSnippet(JSON.parse(e), this.local(t));
        } catch {
        }
        this.focus();
        return;
      }
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(ve);
      !s || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(s, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var r, a;
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const s = t.ctrlKey || t.metaKey, i = t.key.toLowerCase();
      let o = !0;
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
          l && ((r = navigator.clipboard) == null || r.writeText(JSON.stringify(l)).catch(() => {
          })), this.memo = l ? JSON.stringify(l) : this.memo;
        } else if (s && i === "v") {
          const l = this.memo;
          (((a = navigator.clipboard) == null ? void 0 : a.readText()) ?? Promise.reject()).then((c) => e.paste(c) || (l ? e.paste(l) : !1)).catch(() => l && e.paste(l));
        } else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !s && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * E * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !s) {
          const l = t.shiftKey ? 5 : 1, c = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(c[0] * l, c[1] * l);
        } else i === "f" && !s ? this.fit() : i === "a" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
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
    let e = null, s = null, i = null, o = !1;
    for (const r of t.composedPath()) {
      if (r instanceof SVGGElement && r.dataset.inputs && (i = Number(r.dataset.inputs)), r instanceof SVGGElement && r.dataset.const && (s = r.dataset.const), r instanceof SVGGElement && r.dataset.refjump && (o = !0), r instanceof SVGGElement && r.dataset.port && (e = { port: r.dataset.port, dir: r.dataset.dir }), r instanceof SVGGElement && r.dataset.wire) return { kind: "wire", key: r.dataset.wire };
      if (r instanceof SVGGElement && r.dataset.junction) return { kind: "junction", net: r.dataset.junction };
      if (r instanceof SVGGElement && r.dataset.id)
        return s ? { kind: "const", id: r.dataset.id, port: s } : o ? { kind: "refjump", id: r.dataset.id } : i !== null ? { kind: "inputs", id: r.dataset.id, n: i } : e ? { kind: "port", id: r.dataset.id, ...e } : { kind: "block", id: r.dataset.id };
      if (r === this) break;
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
    const s = (i) => x`<g class="bus-arrow" transform="translate(${e.x + i * 16} ${e.y})"
      @pointerdown=${(o) => {
      o.stopPropagation(), o.preventDefault(), t.shiftBus(i * E * (o.shiftKey ? 5 : 1)), this.focus();
    }}>
      <title>Senkrechte Strecke nach ${i < 0 ? "links" : "rechts"} (Pfeiltaste ${i < 0 ? "←" : "→"}, Umschalt = 5 Raster)</title>
      <circle r="9"></circle><path d=${i < 0 ? "M2.5,-4 L-2.5,0 L2.5,4" : "M-2.5,-4 L2.5,0 L-2.5,4"}></path></g>`;
    return x`<g class="bus-arrows">${s(-1)}${s(1)}</g>`;
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const s = this.editor, i = fn(s.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        s.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      this.constEdit = { id: t, port: e, text: It(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = Ae(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var d;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && T(s, e.model.catalog.get(s.type)).find((h) => h.dir === "in" && h.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, r = e.viewport.toScreen({ x: i.x + ((d = s.neg) != null && d.includes(t.port) ? -11 : -7), y: i.y }), a = Math.max(18, Math.round(16 * o)), l = Math.max(56, Math.round(64 * o)), c = `left:${r.x - l}px;top:${r.y - a / 2}px;width:${l}px;height:${a}px;font-size:${Math.max(11, 10 * o)}px`;
    return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${c}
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
    const o = ((l = this.live) == null ? void 0 : l.forces.get(`${t}.${e}`)) ?? ((c = this.live) == null ? void 0 : c.value(t, e)), r = i === "BOOL" || o === null || o === void 0 ? "" : Tt(o, i);
    this.forceEdit = { id: t, port: e, type: i, text: r, error: !1 }, i !== "BOOL" && this.updateComplete.then(() => {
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
    return x`${t.blocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, r]) => r.on).map(([r]) => r);
      if (!s.length) return "";
      const { w: i } = rt(t.model.catalog.get(e.type), e.params);
      return x`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 40} ${e.y - 16})">
        <title>Handbetrieb: ${s.join(", ")}</title>
        <rect width="40" height="13" rx="6.5"></rect><text x="20" y="9.5" text-anchor="middle">${"HAND"}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = $s(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  renderForcePop() {
    var d, h, u;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && T(s, e.model.catalog.get(s.type)).find((p) => p.dir === "out" && p.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), r = (d = this.live) == null ? void 0 : d.forced(t.id, t.port), a = (h = s.hand) == null ? void 0 : h[t.port], l = `${t.id}.${t.port} = ${Tt((u = this.live) == null ? void 0 : u.value(t.id, t.port), t.type)}`, c = () => {
      const p = $s(t.text, t.type);
      p === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: p });
    };
    return m`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(p) => p.stopPropagation()}
      @keydown=${(p) => {
      p.stopPropagation(), p.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${l}</span>
      ${t.type === "BOOL" ? m`<button class="f" title="Auf 1 (true) festhalten" @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title="Auf 0 (false) festhalten" @click=${() => this.sendForce(!1)}>0</button>` : m`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(p) => this.forceEdit = { ...t, text: p.target.value, error: !1 }}
              @keydown=${(p) => p.key === "Enter" && this.applyForceText()} />
            <button class="f" title="Wert festhalten" @click=${() => this.applyForceText()}>Forcen</button>`}
      ${r ? m`<button title="Force aufheben" @click=${() => this.sendForce(null)}>Freigeben</button>` : ""}
      <span class="sep"></span>
      ${t.type === "BOOL" ? m`<button class="h" title="Handbetrieb mit 1 (wird gespeichert)" @click=${() => this.sendHand({ on: !0, value: !0 })}>Hand 1</button>
            <button class="h" title="Handbetrieb mit 0 (wird gespeichert)" @click=${() => this.sendHand({ on: !0, value: !1 })}>Hand 0</button>` : m`<button class="h" title="Handbetrieb mit dem eingegebenen Wert (wird gespeichert)" @click=${c}>Hand</button>`}
      ${a != null && a.on ? m`<button title="Handbetrieb beenden (Automatik)" @click=${() => this.sendHand({ on: !1 })}>Automatik</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((o) => [o.id, o])), i = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return x`${e.blocks.map((o) => {
      const r = e.model.catalog.get(o.type);
      if (!r) return "";
      const { w: a, h: l } = rt(r, o.params), c = t.blockStatus(o.id), h = Object.keys(r.outputs).some((p) => t.forced(o.id, p)) ? "forced" : c === "invalid" || c === "error" ? c : "", u = h === "forced" ? "Ausgang geforct" : h === "invalid" ? "Ungültig: Eingang oder Ausgang ohne gültigen Wert" : h === "error" ? "Fehler im Baustein" : "";
      return x`<g class="live">
        ${h ? x`<rect class="bstat ${h}" x=${o.x - 3} y=${o.y - 3} width=${a + 6} height=${l + 6} rx="10"><title>${u}</title></rect>` : ""}
        ${T(o, r).filter((p) => p.dir === "out").map((p) => {
        const f = r.outputs[p.name], g = t.value(o.id, p.name), v = t.forced(o.id, p.name), $ = t.hand(o.id, p.name), b = `${v ? "F " : $ ? "H " : ""}${Tt(g, f)}`, L = b.length * 5.8 + 8, R = `${f} ${f === "BOOL" ? Gt(g) : ""} ${g == null ? "invalid" : ""} ${v ? "forced" : $ ? "hand" : ""}`;
        return x`<g class="live-val ${R}" pointer-events="none">
            <rect x=${p.x + 6} y=${p.y - 17} width=${L} height="13" rx="4"></rect>
            <text x=${p.x + 10} y=${p.y - 7.5}>${b}</text></g>`;
      })}
        ${o.type === "SEL" ? this.renderSelLive(o, r, t, i) : ""}
        ${T(o, r).filter((p) => p.dir === "in").map((p) => {
        var tt;
        const f = i.get(`${o.id}.${p.name}`);
        if (!f) return "";
        const g = r.inputs[p.name] ?? "REAL";
        let v = t.value(f[0], f[1]);
        g === "BOOL" && ((tt = o.neg) != null && tt.includes(p.name)) && typeof v == "boolean" && (v = !v);
        const $ = Tt(v, g), b = $.length * 5.8 + 8, L = s.get(f[0]), R = L && T(L, e.model.catalog.get(L.type)).find((F) => F.dir === "out" && F.name === f[1]);
        if (R && Math.abs(R.y - p.y) < 1 && p.x - R.x < b + 70) return "";
        const D = `in ${g} ${g === "BOOL" ? Gt(v) : ""} ${v == null ? "invalid" : ""}`;
        return x`<g class="live-val ${D}" pointer-events="none">
            <rect x=${p.x - 6 - b} y=${p.y - 17} width=${b} height="13" rx="4"></rect>
            <text x=${p.x - 2 - b} y=${p.y - 7.5}>${$}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, i) {
    const o = T(t, e).filter((f) => f.dir === "in" && /^IN\d+$/.test(f.name));
    if (!o.length) return "";
    const r = i.get(`${t.id}.K`), a = r ? s.value(r[0], r[1]) : t.params.K ?? e.input_defaults.K ?? 0, l = Mn(a, o.length), c = o[l], d = Fs(e), h = t.x + d.x - gt * d.scale / 2, u = t.y + d.y - St * d.scale / 2, p = o.length > 1 ? 4 + 8 * l / (o.length - 1) : 4;
    return x`<g class="sel-live" pointer-events="none">
      <text x=${c.x + 8} y=${c.y + 3.5}>${c.name}</text>
      <circle cx=${c.x} cy=${c.y} r="4"></circle>
      <g transform="translate(${h} ${u}) scale(${d.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / d.scale}></path>
        <path class="lever" style="d: path('M1 ${p}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(d.scale)}></path>
      </g></g>`;
  }
  renderWires(t) {
    const e = this.editor, s = this.live, i = Qi(t.lines), o = t.lines.map((r, a) => ({ l: r, d: tn(r.pts, i[a]) })).filter((r) => r.d);
    return x`${as(
      t.lines,
      (r) => r.key,
      (r, a) => {
        const l = fs(r.pts, void 0, i[a]), c = e.wireSelection.has(r.key), d = !!r.wire.delay, h = s && r.type === "BOOL" ? Gt(s.value(r.wire.from[0], r.wire.from[1])) : "";
        return x`<g class="wire-g ${r.type ?? ""} ${c ? "selected" : ""} ${d ? "delay" : ""} ${h}" data-wire=${r.key}>
          <title>${r.key.replace(">", " → ")}${d ? " (Rückkopplung, 1 Takt verzögert)" : ""}
Klicken: auswählen · Ziehen: abzweigen · Alt+Ziehen: Abzweigung verschieben</title>
          <path class="wire-hit" d=${l}></path><path class="wire" d=${l}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-shadow" transform="translate(0 1.6)" d=${o.map((r) => r.d).join("")}></path>${o.map(({ l: r, d: a }) => {
      const l = s && r.type === "BOOL" ? Gt(s.value(r.wire.from[0], r.wire.from[1])) : "", c = e.wireSelection.has(r.key);
      return x`<g class="wire-g ${r.type ?? ""} ${c ? "selected" : ""} ${r.wire.delay ? "delay" : ""} ${l}"><path class="wire bridge" d=${a}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (r) => x`<g class="junction ${r.type ?? ""}" data-junction=${r.net}>
        <title>Abzweigung von ${r.net} – ziehen zum Verschieben, Doppelklick: automatisch</title>
        <circle class="hit" cx=${r.x} cy=${r.y} r="7"></circle><circle class="dot" cx=${r.x} cy=${r.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? Vs(t.a, t.b) : [t.a, t.b];
    return x`
      <g class="targets">
        ${t.targets.map(
      (i) => x`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${fs(s)}></path>`;
  }
  render() {
    const t = this.editor;
    if (!t) return m``;
    const e = t.viewport, s = t.dragOffset, i = t.marquee, o = E * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), l = t.layout(), c = t.wirePreview, d = new Set(t.wires.map((p) => `${p.to[0]}.${p.to[1]}`)), h = Ts(t.refs, t.model.plan), u = (p) => new Set(Object.keys(lt(t.model.catalog.get(p.type), p.params)).filter((f) => !d.has(`${p.id}.${f}`)));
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
            ${qt([l, a, this.live, this.liveVersion], () => this.renderWires(l))}
          </g>
          ${this.live ? "" : this.renderBusArrows()}
          <g class="blocks">
            ${qt(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => as(
        t.blocks,
        (p) => p.id,
        (p) => xs(p, t.model.catalog.get(p.type), t.selection.has(p.id), u(p), h.get(p.id))
      )
    )}
          </g>
          ${qt([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${qt([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? x`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.blocks.filter((p) => s.ids.has(p.id)).map((p) => xs(p, t.model.catalog.get(p.type), !0))}
              </g>` : ""}
          ${c ? this.renderPreview(c, e.scale) : ""}
          ${i ? x`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : m`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      ${t.hint ? m`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : ""}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${O("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${O("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${O("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
Le.styles = bt`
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
    .sel-live text { font-size: 10px; font-weight: 700; fill: var(--yaac-ok); stroke: var(--yaac-surface); stroke-width: 3px; paint-order: stroke; }
    .sel-live circle { fill: var(--yaac-ok); }
    .sel-live .lever { fill: none; stroke: var(--yaac-ok); stroke-linecap: round; stroke-linejoin: round; transition: d 0.35s ease; }
    :host(.online) .block[data-type="SEL"] .glyph .main { opacity: 0; }
    .block.ref .ref-body { stroke-width: 1.5; stroke-linejoin: round; }
    .block.ref .ref-line { fill: none; stroke-width: 2; }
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
    .wire.bridge { stroke-dasharray: none; }
    /* one offset stroke for all bridges instead of a per-path drop-shadow filter (filters force slow repaints) */
    .bridge-shadow { fill: none; stroke: rgba(0, 0, 0, 0.4); stroke-width: 2.6; stroke-linecap: round; }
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
let at = Le;
Kt([
  M({ attribute: !1 })
], at.prototype, "editor");
Kt([
  M({ attribute: !1 })
], at.prototype, "live");
Kt([
  M({ type: Number })
], at.prototype, "liveVersion");
Kt([
  w()
], at.prototype, "forceEdit");
Kt([
  w()
], at.prototype, "constEdit");
customElements.define("yaac-canvas", at);
var An = Object.defineProperty, oe = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && An(t, e, i), i;
};
const $e = {
  io: "Ein-/Ausgänge",
  logic: "Logik",
  timer: "Zeit & Flanken",
  compare: "Vergleich",
  math: "Mathe",
  math_adv: "Mathe erweitert",
  analog: "Analog",
  control: "Regler",
  note: "Notizen",
  select: "Auswahl",
  convert: "Umwandlung"
};
function On(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys($e)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${$e[i.category] ?? ""}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const Cn = ["math_adv"];
function bs(n, t, e) {
  return !e.trim() && t.has(n);
}
const ze = class ze extends G {
  constructor() {
    super(...arguments), this.collapsed = new Set(Cn), this.catalog = [], this.snippets = [], this.filter = "";
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent(t, { detail: e, bubbles: !0, composed: !0 }));
  }
  toggle(t) {
    const e = new Set(this.collapsed);
    e.delete(t) || e.add(t), this.collapsed = e;
  }
  render() {
    const t = On(this.catalog, this.filter), e = this.filter.trim().toLowerCase(), s = this.snippets.filter((i) => !e || `${i.name} ${i.desc ?? ""}`.toLowerCase().includes(e));
    return m`
      <label class="search">
        ${O("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(i) => this.filter = i.target.value} />
      </label>
      <div class="list">
        ${s.length ? m`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map(
      (i) => m`<div class="item snip" draggable="true"
                  title=${`${i.name}
${i.blocks.length} Bausteine – ziehen oder klicken zum Einfügen`}
                  @click=${() => this.emit("yaac-snippet-insert", { id: i.id })}
                  @dragstart=${(o) => {
        o.dataTransfer.setData(xe, JSON.stringify(i)), o.dataTransfer.effectAllowed = "copy";
      }}>
                  <span class="sym snipsym">${i.blocks.length}</span>
                  <span class="text"><span class="name">${i.name}</span><span class="type">${i.desc || "Snippet"}</span></span>
                  <span class="del" title="Snippet löschen" @click=${(o) => {
        o.stopPropagation(), this.emit("yaac-snippet-delete", { id: i.id });
      }}>×</span>
                </div>`
    )}` : ""}
        ${t.length || s.length ? "" : m`<div class="none">Nichts gefunden</div>`}
        ${t.map(
      ([i, o]) => m`
            <h4 class="fold" @click=${() => this.toggle(i)}>
              <span class="caret ${bs(i, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${$e[i] ?? i}<span>${o.length}</span>
            </h4>
            ${(bs(i, this.collapsed, this.filter) ? [] : o).map(
        (r) => m`
                <div class="item" draggable="true" title=${`${r.title} (${r.type})
${r.desc}`}
                     @dragstart=${(a) => {
          a.dataTransfer.setData(ve, r.type), a.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${ne(r.type) ? sn(r.type) : r.symbol}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
ze.styles = bt`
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
    h4.fold { justify-content: flex-start; cursor: pointer; user-select: none; }
    h4.fold > span:last-child { margin-left: auto; }
    .caret { display: inline-block; width: 12px; transition: transform 0.15s; }
    .caret.shut { transform: rotate(-90deg); }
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
    .snipsym { background: var(--yaac-surface-2); color: var(--yaac-text); border: 1px dashed var(--yaac-muted); }
    .item .del { margin-left: auto; padding: 0 6px; border-radius: 6px; opacity: 0; color: var(--yaac-muted); cursor: pointer; }
    .item:hover .del { opacity: 1; }
    .item .del:hover { color: var(--yaac-error); background: var(--yaac-surface-2); }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
  `;
let $t = ze;
oe([
  w()
], $t.prototype, "collapsed");
oe([
  M({ attribute: !1 })
], $t.prototype, "catalog");
oe([
  M({ attribute: !1 })
], $t.prototype, "snippets");
oe([
  w()
], $t.prototype, "filter");
customElements.define("yaac-library", $t);
const Pn = ["number", "input_number"], Ln = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], zn = /* @__PURE__ */ new Set([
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
]), Nn = [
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
], Hn = ["sensor", "number", "input_number", "counter"];
function Js(n, t) {
  var s;
  if (n.startsWith("weather.")) return !0;
  const e = (s = t == null ? void 0 : t.attributes) == null ? void 0 : s.data;
  return Array.isArray(e) && e.length > 0 && typeof e[0] == "object" && e[0] !== null && "datetime" in e[0];
}
function Tn(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !Js(e, s)) return `${e} hat keine Stundenvorhersage (weder weather.* noch Attribut data).`;
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), r = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || r in (s.attributes ?? {}) ? null : `${e} liefert „${r}“ nur als Vorhersage, nicht als Zustand: für hours_back eine history_entity wählen oder hours_back = 0.`;
}
function jn(n, t = "entity_id") {
  var o, r;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (r = n.meta[t]) == null ? void 0 : r.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function Bn(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return Js(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out") return (e.type === "BOOL" ? Ln : Pn).includes(s);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? Nn.includes(s) || zn.has(i) : Hn.includes(s) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function Rn(n, t, e = "", s = !1, i = 100) {
  var a, l;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const c of Object.keys(n).sort()) {
    const d = n[c];
    if (t && !s && !Bn(c, d, t)) continue;
    const h = String(((a = d.attributes) == null ? void 0 : a.friendly_name) ?? ""), u = `${c} ${h}`.toLowerCase();
    if (o.every((p) => u.includes(p)) && (r.push({ id: c, name: h, state: d.state, unit: String(((l = d.attributes) == null ? void 0 : l.unit_of_measurement) ?? "") }), r.length >= i))
      break;
  }
  return r;
}
function In(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Zs = bt`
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
  .program .prow { display: flex; gap: 4px; align-items: center; margin-bottom: 4px; }
  .program .prow input { min-width: 0; }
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
`, ks = "yaac-dialog-ghost";
var Un = Object.defineProperty, Ce = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && Un(t, e, i), i;
};
class Wt extends G {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(ks) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      if (t.target.closest("button") || t.button !== 0) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const s = (o) => {
        this.drag && (this.dx = this.drag.dx + o.clientX - this.drag.x, this.dy = this.drag.dy + o.clientY - this.drag.y);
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
    return m`<button class="ghost-btn ${this.ghost ? "on" : ""}" title="Transparenz 50 % (Plan dahinter sichtbar)"
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(ks, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Ce([
  w()
], Wt.prototype, "dx");
Ce([
  w()
], Wt.prototype, "dy");
Ce([
  w()
], Wt.prototype, "ghost");
var Dn = Object.defineProperty, At = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && Dn(t, e, i), i;
};
const Ne = class Ne extends G {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input[type=text]");
      if (!t || !e) return;
      const s = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const i = t.getBoundingClientRect();
      t.style.left = `${s.left - i.left}px`, t.style.top = `${s.bottom + 4 - i.top}px`, t.style.minWidth = `${s.width}px`, t.style.maxWidth = `${Math.max(s.width, window.innerWidth - s.left - 12)}px`;
    };
  }
  get options() {
    const t = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return Rn(this.states, this.entityRole, t, this.all, 100);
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
  updated() {
    this.open && this.place();
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("scroll", this.place, !0);
  }
  disconnectedCallback() {
    window.removeEventListener("scroll", this.place, !0), super.disconnectedCallback();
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
Ne.styles = bt`
    :host { display: block; position: relative; }
    input[type="text"] { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
    input:focus { border-color: var(--yaac-accent); }
    input.missing { border-color: var(--yaac-real); }
    .list { position: fixed; left: 0; top: 0; z-index: 20; width: max-content; max-height: 260px; overflow: auto;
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
let Q = Ne;
At([
  M()
], Q.prototype, "value");
At([
  M({ attribute: !1 })
], Q.prototype, "states");
At([
  M({ attribute: !1 })
], Q.prototype, "entityRole");
At([
  w()
], Q.prototype, "open");
At([
  w()
], Q.prototype, "all");
At([
  w()
], Q.prototype, "active");
customElements.define("yaac-entity-picker", Q);
function Zt(n, t) {
  if (n.x0 === n.x1) return null;
  let e = n.y0 + (t - n.x0) * (n.y1 - n.y0) / (n.x1 - n.x0);
  return n.clamp && (e = Math.min(Math.max(e, Math.min(n.y0, n.y1)), Math.max(n.y0, n.y1))), e;
}
function Fn(n, t) {
  let e = Math.min(n.x0, n.x1), s = Math.max(n.x0, n.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const i = s - e || Math.abs(e) || 1, o = e - i * 0.25, r = s + i * 0.25, a = [o, r, n.x0, n.x1].map((h) => Zt(n, h)).filter((h) => h !== null);
  let l = Math.min(...a, n.y0, n.y1), c = Math.max(...a, n.y0, n.y1);
  const d = c - l || Math.abs(l) || 1;
  return l -= d * 0.1, c += d * 0.1, { xmin: o, xmax: r, ymin: l, ymax: c };
}
function ws(n, t, e = 5) {
  const s = (t - n) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [n];
  const i = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((a) => a * i).find((a) => a >= s), r = [];
  for (let a = Math.ceil(n / o) * o; a <= t + o * 1e-9; a += o) r.push(Math.round(a / o) * o);
  return r;
}
var Vn = Object.defineProperty, Pe = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && Vn(t, e, i), i;
};
const W = 460, J = 230, I = 44, et = 12, pt = 10, ut = 26, He = class He extends G {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return m`<div class="none">IN_MIN und IN_MAX müssen verschieden sein.</div>`;
    const e = Fn(t, this.live), s = (u) => I + (u - e.xmin) / (e.xmax - e.xmin) * (W - I - et), i = (u) => pt + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (J - pt - ut), r = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${s(u)},${i(Zt(t, u))}`).join(" "), a = (u) => Tt(u, "REAL"), l = (u, p, f) => {
      const g = f.length * 6.2 + 10, v = Math.min(Math.max(u + 8, I), W - et - g), $ = Math.max(p - 22, pt);
      return x`<g class="lbl"><rect x=${v} y=${$} width=${g} height="17" rx="5"></rect><text x=${v + 5} y=${$ + 12.5}>${f}</text></g>`;
    }, c = this.hoverX, d = c === null ? null : Zt(t, c), h = this.live === void 0 ? null : Zt(t, this.live);
    return m`<svg viewBox="0 0 ${W} ${J}"
      @pointermove=${(u) => {
      const p = u.currentTarget.getBoundingClientRect(), f = (u.clientX - p.left) / p.width * W;
      this.hoverX = f < I || f > W - et ? null : e.xmin + (f - I) / (W - I - et) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${ws(e.xmin, e.xmax, 6).map((u) => x`<line class="grid" x1=${s(u)} x2=${s(u)} y1=${pt} y2=${J - ut}></line>
        <text class="tick" x=${s(u)} y=${J - ut + 14} text-anchor="middle">${a(u)}</text>`)}
      ${ws(e.ymin, e.ymax, 5).map((u) => x`<line class="grid" x1=${I} x2=${W - et} y1=${i(u)} y2=${i(u)}></line>
        <text class="tick" x=${I - 5} y=${i(u) + 3.5} text-anchor="end">${a(u)}</text>`)}
      <line class="axis" x1=${I} x2=${W - et} y1=${J - ut} y2=${J - ut}></line>
      <line class="axis" x1=${I} x2=${I} y1=${pt} y2=${J - ut}></line>
      <text class="tick" x=${W - et} y=${J - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${pt + 8}>OUT</text>
      <polyline class="curve" points=${r}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${h !== null && this.live !== void 0 ? x`<circle class="live" cx=${s(this.live)} cy=${i(h)} r="5.5"><title>aktuell</title></circle>
            ${c === null ? l(s(this.live), i(h), `IN ${a(this.live)} → ${a(h)}`) : ""}` : ""}
      ${c !== null && d !== null ? x`<line class="cross" x1=${s(c)} x2=${s(c)} y1=${pt} y2=${J - ut}></line>
            <line class="cross" x1=${I} x2=${W - et} y1=${i(d)} y2=${i(d)}></line>
            <circle class="hit" cx=${s(c)} cy=${i(d)} r="3.5"></circle>
            ${l(s(c), i(d), `${a(c)} → ${a(d)}`)}` : ""}
    </svg>`;
  }
};
He.styles = bt`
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
let _t = He;
Pe([
  M({ attribute: !1 })
], _t.prototype, "cfg");
Pe([
  M({ attribute: !1 })
], _t.prototype, "live");
Pe([
  w()
], _t.prototype, "hoverX");
customElements.define("yaac-scale-chart", _t);
function Kn(n) {
  return n.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: s.trim() };
  });
}
function me(n) {
  return n.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Wn(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Wn(n) {
  const [t, e = "0"] = n.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
var qn = Object.defineProperty, X = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && qn(t, e, i), i;
};
const Te = class Te extends Wt {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.raw = {}, this.comment = "", this.expose = {}, this.hand = {}, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !(t.composedPath()[0] instanceof HTMLTextAreaElement)) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = un(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const s of this.fields) {
      const i = Object.prototype.hasOwnProperty.call(t, s.key), o = i ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : It(o) : s.kind === "number" ? e[s.key] = i ? It(o) : "" : e[s.key] = String(o ?? "");
    }
    this.raw = e, this.comment = this.block.comment ?? "", this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  parsed() {
    return this.fields.map((t) => ({ f: t, r: gs(t, this.raw[t.key]) }));
  }
  apply() {
    var r, a;
    const t = this.parsed();
    if (t.some(({ r: l }) => !l.ok)) return;
    const e = vt in this.block.params ? { [vt]: this.block.params[vt] } : {};
    for (const { f: l, r: c } of t)
      l.input && this.wired.has(l.key) ? l.key in this.block.params && (e[l.key] = this.block.params[l.key]) : c.ok && c.value !== void 0 && (e[l.key] = c.value);
    const s = {};
    for (const [l, c] of Object.entries(this.expose)) {
      const d = {};
      (r = c.name) != null && r.trim() && (d.name = c.name.trim()), (a = c.unit) != null && a.trim() && (d.unit = c.unit.trim()), s[l] = d;
    }
    const i = {};
    for (const [l, c] of Object.entries(this.hand)) (c.on || c.ha) && (i[l] = { on: c.on, value: c.value, ha: !!c.ha });
    const o = { params: e, comment: this.comment.trim(), expose: s, hand: i };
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
    const s = this.raw[t.key], i = t.input && this.wired.has(t.key), o = (l) => this.set(t.key, l.target.value);
    if (t.kind === "entity")
      return m`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${jn(this.entry, t.key)}
        @change=${(l) => this.set(t.key, l.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return m`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${i}
        @change=${(l) => this.set(t.key, l.target.checked)} />${s ? "1 (an)" : "0 (aus)"}</label>`;
    if (t.kind === "choice")
      return m`<select .value=${String(s)} @change=${o}>
        ${t.meta.options.map((l) => m`<option value=${l} ?selected=${l === String(s)}>${l}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return m`<select .value=${String(s)} @change=${o}>
        <option value="" ?selected=${s === ""}>leer: letzten Wert halten</option>
        <option value="false" ?selected=${s === "false"}>0 (aus)</option>
        <option value="true" ?selected=${s === "true"}>1 (an)</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="refnames"
          placeholder="z.B. sollwert_wohnen" .value=${String(s)} @input=${o} />
        <datalist id="refnames">${this.refNames.map((l) => m`<option value=${l}></option>`)}</datalist>`;
    if (t.kind === "text" && ((a = t.meta.suggest) != null && a.length)) {
      const l = `sg-${t.key}`;
      return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list=${l} .value=${String(s)} @input=${o} />
        <datalist id=${l}>${t.meta.suggest.map((c) => m`<option value=${c}></option>`)}</datalist>`;
    }
    if (t.kind === "text" && t.key === "PROGRAM") {
      const l = Kn(String(s)), c = (h, u, p) => this.set(t.key, me(l.map((f, g) => g === h ? { ...f, [u]: p } : f))), d = (h, u, p, f) => m`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${p} .value=${l[h][u]} @change=${(g) => c(h, u, g.target.value)} />`;
      return m`<div class="program">
        ${l.map(
        (h, u) => m`<div class="prow">
            ${d(u, "days", "täglich", "7em")} ${d(u, "time", "06:00", "4.5em")} = ${d(u, "value", "0", "4em")}
            <button type="button" title="Zeile löschen" @click=${() => this.set(t.key, me(l.filter((p, f) => f !== u)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, me([...l, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ Schaltpunkt</button>
        ${e ? m`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : k}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const l = String(this.raw.entity_id ?? "");
      return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="attrs" .value=${String(s)} placeholder="leer = Zustand" @input=${o} />
        <datalist id="attrs">${In(this.states, l).map((c) => m`<option value=${c}></option>`)}</datalist>`;
    }
    const r = t.kind === "optional" ? "leer: letzten Wert halten" : t.kind === "number" ? `Standard ${It(t.default)}` : "";
    return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${i ? "verdrahtet" : r} ?disabled=${i} @input=${o} />`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? m` <span class="unit">[${t.meta.unit}]</span>` : k;
    return m`<div class="row">
      <label title=${t.key}>${t.key}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? m`<div class="err">${e}</div>` : k}
        ${t.desc ? m`<div class="help">${t.desc}${t.input && this.wired.has(t.key) ? " · verdrahtet" : ""}</div>` : k}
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
    if (!t.length || this.entry.type.startsWith("OUT_")) return k;
    const e = (s, i, o) => {
      var r;
      return m`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((r = this.expose[s]) == null ? void 0 : r[i]) ?? ""} placeholder=${o}
      @input=${(a) => this.setExpose(s, { ...this.expose[s], [i]: a.target.value })} />`;
    };
    return m`<h3>Als HA-Sensor freigeben</h3>
      ${t.map(([s, i]) => {
      const o = s in this.expose;
      return m`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(r) => this.setExpose(s, r.target.checked ? {} : null)} />${s}</label>
          <div>
            ${o ? m`${e(s, "name", "Name (leer = Plan, Baustein, Ausgang)")}
                  ${i === "BOOL" ? k : e(s, "unit", "Einheit, z. B. °C")}
                  <div class="help">${i === "BOOL" ? "binary_sensor" : "sensor"}, Entität-ID folgt dem Namen</div>` : m`<div class="help">${i}</div>`}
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
    return t.length ? m`<h3>Handbetrieb</h3>
      ${t.map(([e, s]) => {
      const i = this.hand[e], o = s === "BOOL" ? m`<label class="check"><input type="checkbox" .checked=${!!(i != null && i.value)}
                @change=${(r) => this.setHand(e, { value: r.target.checked })} />Handwert 1</label>` : m`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(i == null ? void 0 : i.value) === null || (i == null ? void 0 : i.value) === void 0 ? "" : String(i.value)} placeholder="Handwert"
                @input=${(r) => {
        const a = parseFloat(r.target.value);
        this.setHand(e, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return m`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(i != null && i.on)}
            @change=${(r) => this.setHand(e, { on: r.target.checked })} />${e}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(r) => this.setHand(e, { ha: r.target.checked })} />In HA bedienbar</label>
            <div class="help">${i != null && i.on ? "Ausgang steht auf dem Handwert" : "Automatik"}${i != null && i.ha ? ` · switch „… Hand“ + ${s === "BOOL" ? "switch" : "number"} „… Handwert“` : ""}</div>
          </div>
        </div>`;
    })}` : k;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const i = this.fields.find((a) => a.key === e), o = i ? gs(i, this.raw[e]) : null, r = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
      return Number.isFinite(r) ? r : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return m`<h3>Kennlinie</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">Maus über das Diagramm: IN → OUT. ${typeof t == "number" ? "Grüner Punkt: aktueller Wert." : ""}</div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Tn(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: a, r: l }) => [a.key, l.ok ? void 0 : l.error])), i = this.fields.filter((a) => !a.input), o = this.fields.filter((a) => a.input), r = e.some(({ f: a, r: l }) => !l.ok && !(a.input && this.wired.has(a.key)));
    return m`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label="Eigenschaften ${this.block.id}" @pointerdown=${(a) => a.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.block.id} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? m`<p class="desc">${t.desc}</p>` : k}
          ${this.warning() ? m`<p class="warn">${this.warning()}</p>` : k}
          ${i.length ? m`<h3>Parameter</h3>${i.map((a) => this.renderField(a, s.get(a.key)))}` : k}
          ${o.length ? m`<h3>Konstanten an Eingängen</h3>${o.map((a) => this.renderField(a, s.get(a.key)))}` : k}
          ${t.type === "SCALE" ? this.renderScale() : k}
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
Te.styles = Zs;
let B = Te;
X([
  M({ attribute: !1 })
], B.prototype, "block");
X([
  M({ attribute: !1 })
], B.prototype, "entry");
X([
  M({ attribute: !1 })
], B.prototype, "wired");
X([
  M({ attribute: !1 })
], B.prototype, "refNames");
X([
  M({ attribute: !1 })
], B.prototype, "states");
X([
  M({ attribute: !1 })
], B.prototype, "liveInputs");
X([
  w()
], B.prototype, "raw");
X([
  w()
], B.prototype, "comment");
X([
  w()
], B.prototype, "expose");
X([
  w()
], B.prototype, "hand");
customElements.define("yaac-block-dialog", B);
var Gn = Object.defineProperty, ct = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && Gn(t, e, i), i;
};
const je = class je extends Wt {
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
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Ae(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(vs(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = vs(this.values), e = (s) => (i) => s(i.target.value);
    return m`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label="Planeinstellungen" @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>Planeinstellungen</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>Name</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? m`<div class="err">${t.name}</div>` : k}</div></div>
          <div class="row"><label>Gruppe</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="yaac-groups"
              placeholder="Allgemein" .value=${this.group} @input=${e((s) => this.group = s)} />
            <datalist id="yaac-groups">${this.groups.map((s) => m`<option value=${s}></option>`)}</datalist></div></div>
          <div class="row"><label>Modus</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>Ereignis</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>Zyklus</option>
            </select>
            <div class="help">${this.mode === "event" ? "Rechnet nur, wenn sich ein Eingang ändert oder ein Zeitbaustein weckt." : "Rechnet den ganzen Plan in festem Takt."}</div></div></div>
          ${this.mode === "cycle" ? m`<div class="row"><label>Zykluszeit <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? m`<div class="err">${t.cycle_ms}</div>` : k}</div></div>` : k}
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
je.styles = Zs;
let U = je;
ct([
  M({ attribute: !1 })
], U.prototype, "plan");
ct([
  M({ type: Boolean })
], U.prototype, "saved");
ct([
  w()
], U.prototype, "name");
ct([
  w()
], U.prototype, "mode");
ct([
  w()
], U.prototype, "cycle");
ct([
  w()
], U.prototype, "enabled");
ct([
  w()
], U.prototype, "group");
ct([
  M({ attribute: !1 })
], U.prototype, "groups");
customElements.define("yaac-plan-dialog", U);
function Ys(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function Xn(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function Ss(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((c) => n.catalog.has(c.type)).map((c) => {
    const d = n.newId(c.type, i);
    return i.add(d), o.set(c.id, d), { ...structuredClone(c), id: d, x: c.x + e, y: c.y + s };
  }), a = t.wires.filter((c) => o.has(c.from[0]) && o.has(c.to[0])).map((c) => ({ ...c, from: [o.get(c.from[0]), c.from[1]], to: [o.get(c.to[0]), c.to[1]] })), l = new qs(r, a);
  return l.label = "Einfügen", l;
}
function Jn(n, t, e, s) {
  const i = Ys(n, t), o = Math.min(...i.blocks.map((a) => a.x)), r = Math.min(...i.blocks.map((a) => a.y));
  for (const a of i.blocks)
    a.x -= o, a.y -= r, delete a.sheet, delete a.hand;
  return { id: s, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function Zn(n, t) {
  const e = `snip_${n.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let i = e;
  for (let o = 2; s.has(i); o++) i = `${e}_${o}`;
  return i;
}
const Yn = [
  { name: "Signalfluss", gap: 60, vgap: 30, skipControl: !0 },
  { name: "Signalfluss, weit", gap: 100, vgap: 50, skipControl: !0 },
  { name: "Signalfluss, eng", gap: 40, vgap: 20, skipControl: !0 },
  { name: "erster Eingang durchgehend", gap: 60, vgap: 30, skipControl: !1 }
], Qn = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Ms = /^(OUT_|REF_OUT_)/;
function to(n, t, e, s) {
  var Ve, Ke;
  const i = new Map(n.map((y) => [y.id, y])), o = (y) => {
    const S = i.get(y);
    return rt(e.catalog.get(S.type), S.params, S.comment);
  }, r = (y) => {
    var S;
    return Object.keys(((S = e.catalog.get(i.get(y).type)) == null ? void 0 : S.inputs) ?? {});
  }, a = new Map(n.map((y) => [y.id, []])), l = new Map(n.map((y) => [y.id, []]));
  for (const y of t)
    y.from[0] !== y.to[0] && ((Ve = a.get(y.to[0])) == null || Ve.push(y), (Ke = l.get(y.from[0])) == null || Ke.push(y));
  for (const [y, S] of a) {
    const A = r(y);
    S.sort((V, K) => A.indexOf(V.to[1]) - A.indexOf(K.to[1]));
  }
  const c = (y) => !a.get(y).length, d = new Map(n.map((y) => [y.id, []])), h = /* @__PURE__ */ new Map(), u = (y) => {
    h.set(y, 1);
    for (const S of l.get(y)) {
      const A = S.to[0];
      h.get(A) !== 1 && (d.get(y).includes(A) || d.get(y).push(A), h.has(A) || u(A));
    }
    h.set(y, 2);
  }, p = [...n].sort((y, S) => y.y - S.y || y.x - S.x);
  p.forEach((y) => c(y.id) && !h.has(y.id) && u(y.id)), p.forEach((y) => !h.has(y.id) && u(y.id));
  const f = new Map(n.map((y) => [y.id, /* @__PURE__ */ new Set()]));
  for (const [y, S] of d) for (const A of S) f.get(A).add(y);
  const g = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map();
  let $ = 0;
  const b = (y, S) => {
    g.set(y, S);
    const A = a.get(y).filter((C) => f.get(y).has(C.from[0])), V = A.filter((C) => !g.has(C.from[0])), K = (C) => !(s.skipControl && Qn.has(C.to[1])), Ot = V.find((C) => K(C) && !c(C.from[0])) ?? V.find(K) ?? V.find((C) => !c(C.from[0]));
    Ot && (v.set(y, Ot), b(Ot.from[0], S));
    for (const C of A) g.has(C.from[0]) || b(C.from[0], $++);
  }, L = p.filter((y) => Ms.test(y.type) || !l.get(y.id).length && !c(y.id));
  for (const y of L) g.has(y.id) || b(y.id, $++);
  for (const y of p) g.has(y.id) || b(y.id, $++);
  const R = [], D = /* @__PURE__ */ new Set(), tt = (y) => {
    D.add(y), d.get(y).forEach((S) => !D.has(S) && tt(S)), R.push(y);
  };
  p.forEach((y) => !D.has(y.id) && tt(y.id)), R.reverse();
  const F = new Map(n.map((y) => [y.id, 0]));
  for (const y of R) for (const S of d.get(y)) F.set(S, Math.max(F.get(S), F.get(y) + o(y).w + s.gap));
  const Re = (y) => Ms.test(i.get(y).type) && !c(y), ii = Math.max(0, ...n.filter((y) => !Re(y.id)).map((y) => F.get(y.id) + o(y.id).w + s.gap));
  for (const y of n) Re(y.id) && F.set(y.id, Math.max(F.get(y.id), ii));
  const Ie = (y, S, A) => {
    var V;
    return ((V = T({ ...i.get(y), x: 0, y: 0 }, e.catalog.get(i.get(y).type)).find((K) => K.dir === S && K.name === A)) == null ? void 0 : V.y) ?? 0;
  }, Ue = /* @__PURE__ */ new Map(), De = [];
  let Fe = 0;
  for (let y = 0; y < $; y++) {
    const S = R.filter((_) => g.get(_) === y);
    if (!S.length) continue;
    const A = /* @__PURE__ */ new Map();
    for (const _ of S) {
      const z = v.get(_);
      A.set(_, z && A.has(z.from[0]) ? A.get(z.from[0]) + Ie(z.from[0], "out", z.from[1]) - Ie(_, "in", z.to[1]) : 0);
    }
    const V = Math.min(...A.values()), K = S.map((_) => {
      const z = o(_);
      return { id: _, x: F.get(_), dy: A.get(_) - V, w: z.w, h: z.h + (i.get(_).comment ? 30 : 14) };
    }), Ot = (_) => K.some(
      (z) => De.some((kt) => z.x < kt.x + kt.w + 20 && kt.x < z.x + z.w + 20 && _ + z.dy < kt.y + kt.h && kt.y < _ + z.dy + z.h)
    );
    let C = Fe;
    for (; Ot(C); ) C += E;
    for (const _ of K)
      Ue.set(_.id, { x: _.x, y: C + _.dy }), De.push({ x: _.x, y: C + _.dy - 16, w: _.w, h: _.h + 16 + s.vgap });
    Fe = C;
  }
  return Ue;
}
function eo(n, t, e, s) {
  const i = new Map(n.map((d) => [d.id, { ...d, ...s.get(d.id) ?? {} }])), o = [];
  let r = 0, a = 0, l = 0;
  for (const d of t) {
    const h = i.get(d.from[0]), u = i.get(d.to[0]);
    if (!h || !u) continue;
    const p = T(h, e.catalog.get(h.type)).find((g) => g.dir === "out" && g.name === d.from[1]), f = T(u, e.catalog.get(u.type)).find((g) => g.dir === "in" && g.name === d.to[1]);
    !p || !f || (o.push({ x1: p.x, y1: p.y, x2: f.x, y2: f.y }), r += Math.abs(f.x - p.x) + Math.abs(f.y - p.y), Math.abs(f.y - p.y) > 1 && a++, f.x < p.x && l++);
  }
  let c = 0;
  for (let d = 0; d < o.length; d++)
    for (let h = d + 1; h < o.length; h++) {
      const u = o[d], p = o[h];
      Math.min(u.x2, p.x2) - Math.max(u.x1, p.x1) > 0 && (u.y1 - p.y1) * (u.y2 - p.y2) < 0 && c++;
    }
  return c * 1e3 + l * 500 + a * 40 + r / 10;
}
function so(n, t, e) {
  const s = n.filter((d) => d.type !== Me);
  if (s.length < 2) return [];
  const i = new Set(s.map((d) => d.id)), o = t.filter((d) => i.has(d.from[0]) && i.has(d.to[0])), r = Math.min(...s.map((d) => d.x)), a = Math.min(...s.map((d) => d.y)), l = /* @__PURE__ */ new Set(), c = [];
  for (const d of Yn) {
    const h = to(s, o, e, d), u = new Map([...h].map(([f, g]) => [f, { x: N(g.x + r, E), y: N(g.y + a, E) }])), p = [...u].map(([f, g]) => `${f}:${g.x},${g.y}`).join(";");
    l.has(p) || (l.add(p), c.push({ name: d.name, pos: u, score: eo(s, o, e, u) }));
  }
  return c;
}
class io {
  constructor(t, e = "Anordnen") {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, s] of this.pos) {
      const i = t.block(e);
      i && (this.prev.set(e, { x: i.x, y: i.y }), i.x = s.x, i.y = s.y);
    }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, s);
    }
  }
}
class _s {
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
const Es = 0.2, As = 4;
class no {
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
    this.scale = Math.min(As, Math.max(Es, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, i = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = i - t.x, this.y = i - t.y, this.scale = 1;
      return;
    }
    const o = Math.min((e - 2 * i) / t.w, (s - 2 * i) / t.h);
    this.scale = Math.min(As, Math.max(Es, Math.min(o, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const oo = 14, ro = 2 * E;
class ge {
  constructor(t, e) {
    this.selection = new _s(), this.wireSelection = new _s(), this.hint = "", this.viewport = new no(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.arrangeState = null, this.model = new nn(t, e), this.history = new rn(this.model), this.sheet = it(this.model.plan)[0].id, this.model.onChange(() => {
      it(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = it(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(zt)), this.emit();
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
    return ys(e.x, e.y, s.x, s.y);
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
    return t.blocks.filter((e) => mt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Ti(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return it(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}`;
    }).join(";");
  }
  /**
   * Arrange the selection (2+ blocks) or the whole sheet. Clicking again right after tries the next
   * variant (best first); returns its name and position, or null when nothing to arrange.
   */
  arrange() {
    const e = this.selection.list().length >= 2 ? this.blocks.filter((r) => this.selection.has(r.id)) : this.blocks, s = e.map((r) => r.id);
    let i = this.arrangeState;
    if (!i || i.key !== this.posKey(s)) {
      const r = so(e, this.wires, this.model);
      if (!r.length) return null;
      i = { key: "", variants: r, i: -1 };
    }
    i.i = (i.i + 1) % i.variants.length;
    const o = i.variants[i.i];
    return this.history.run(new io(o.pos, `Anordnen (${o.name})`)), i.key = this.posKey(s), this.arrangeState = i, { name: o.name, i: i.i, n: i.variants.length };
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== mt(t, i));
    (s = t.sheets) != null && s.length || this.history.run(new Pt(this.sheets)), e.length && this.history.run(new is(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Li(this.model.plan), s = [...this.sheets, { id: e, name: t || `Blatt ${this.sheets.length + 1}` }];
    return this.history.run(new Pt(s, "Blatt hinzufügen")), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const s = e.trim();
    return !s || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === s ? !1 : (this.history.run(new Pt(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), "Blatt umbenennen")), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return "Das letzte Blatt kann nicht gelöscht werden";
    if (e.blocks.some((o) => mt(e, o) === t)) return "Blatt ist nicht leer";
    const s = this.sheets[0].id;
    return this.history.run(new Pt(this.sheets.filter((o) => o.id !== t), "Blatt löschen")), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? s), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], i = s.findIndex((r) => r.id === t), o = i + e;
    i < 0 || o < 0 || o >= s.length || ([s[i], s[o]] = [s[o], s[i]], this.pinSheets(), this.history.run(new Pt(s, "Blatt verschieben")));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const s = zi(this.model.plan, e, t);
    return s.length ? `${s.length} Draht/Drähte würden Blätter verbinden: erst durch Seitenverweise ersetzen oder mitverschieben` : (this.pinSheets(), this.history.run(new is([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, o = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      s ? zt(s) : "",
      i ? `${i.net}:${i.x}` : "",
      this.sheet
    ].join("|");
    if (o === this.layoutKey) return this.layoutCache;
    const r = (h) => {
      const u = this.model.block(h);
      return u ? e != null && e.ids.has(h) ? { ...u, x: u.x + e.dx, y: u.y + e.dy } : u : null;
    }, a = [];
    for (const h of this.wires) {
      if (s && ot(h, s)) continue;
      const u = r(h.from[0]), p = r(h.to[0]);
      if (!u || !p) continue;
      const f = T(u, this.model.catalog.get(u.type)).find(($) => $.dir === "out" && $.name === h.from[1]), g = T(p, this.model.catalog.get(p.type)).find(($) => $.dir === "in" && $.name === h.to[1]);
      if (!f || !g) continue;
      const v = Vt(h.from);
      a.push({
        wire: h,
        key: zt(h),
        net: v,
        type: Rt(this.model, h.from[0], h.from[1], "out"),
        from: { ...f, id: u.id },
        a: f,
        b: g,
        x: i && i.net === v ? i.x : h.x
      });
    }
    const { routes: l, junctions: c } = Zi(a), d = new Map(a.map((h) => [h.net, h.type]));
    return this.layoutKey = o, this.layoutCache = {
      lines: a.map(({ wire: h, key: u, net: p, type: f, from: g }, v) => ({ wire: h, key: u, net: p, type: f, from: g, pts: l[v] })),
      junctions: c.map((h) => ({ ...h, type: d.get(h.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? ue(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: Rt(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), i = oo / this.viewport.scale, o = hn(this.model, s, i, e);
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, a = i / 2;
    for (const l of this.layout().lines) {
      const { d: c, q: d } = us(s, l.pts);
      c <= a && (a = c, r = { port: l.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.blocks)
      for (const o of T(i, this.model.catalog.get(i.type))) {
        if (o.dir !== e) continue;
        const r = { ...o, id: i.id };
        s.push({ ...r, ok: ue(this.model, t.fixed, r, t.detached).ok });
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
      e.dx = N((t.x - e.start.x) / this.viewport.scale), e.dy = N((t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "marquee")
      e.end = t;
    else if (e.kind === "wire")
      e.cursor = t, e.moved || (e.moved = Math.hypot(t.x - e.start.x, t.y - e.start.y) > 3);
    else if (e.kind === "wirePress") {
      if (Math.hypot(t.x - e.start.x, t.y - e.start.y) <= 3) return;
      this.dragFromWire(e, t);
    } else if (e.kind === "bus")
      e.x = N(e.x0 + (t.x - e.start.x) / this.viewport.scale);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new fe(t.net, t.x));
    else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new ms(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = ys(e.x, e.y, s.x, s.y);
      if (i.w > 0 || i.h > 0) {
        const o = new Set(this.blocks.map((r) => r.id));
        this.selection.set(this.model.blocksIn(i).filter((r) => o.has(r)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, i) {
    const o = this.model.block(t), r = o && T(o, this.model.catalog.get(o.type)).find((c) => c.name === e && c.dir === s);
    if (!r) return;
    const a = s === "in" ? Gs(this.model, t, e) : void 0;
    let l = { ...r, id: t };
    if (a) {
      const c = this.model.block(a.from[0]), d = T(c, this.model.catalog.get(c.type)).find((h) => h.dir === "out" && h.name === a.from[1]);
      d && (l = { ...d, id: c.id });
    }
    this.gesture = { kind: "wire", fixed: l, detached: a, start: i, cursor: i, moved: !1 }, this.hint = "", this.emit();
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = N(o + (e.x - t.start.x) / this.viewport.scale));
      return;
    }
    this.wireSelection.clear();
    const i = us(this.viewport.toWorld(t.start), s.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new fe(e.net, N(e.x + t))), !0);
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Vt(e.from) === t && e.x !== void 0) && this.history.run(new fe(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) return;
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Nt([t.detached], [], "Draht löschen"));
      return;
    }
    const s = ue(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new Nt(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return Rt(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new dn(t, e)), !0);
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
    const s = this.viewport.toWorld(e), i = this.model.createBlock(t, N(s.x), N(s.y));
    return this.placeOnSheet([i]), this.history.run(new qs([i])), this.selection.set([i.id]), this.emit(), i.id;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(zt(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new Nt(e, [], "Drähte löschen")), this.selection.size && s.push(new on(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new Xs(s, "Löschen")), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => zt(s) === t);
    e.length && (this.history.run(new Nt(e, [], "Draht löschen")), this.wireSelection.clear());
  }
  /** Change params and/or comment of a block as one undo step (no-op if nothing changes). */
  updateBlock(t, e) {
    const s = this.model.block(t);
    return !s || (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(s.params)) && (e.comment === void 0 || e.comment === (s.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(s.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(s.hand ?? {})) ? !1 : (this.history.run(new Oe(t, e)), !0);
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const o = yn(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = mn(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(s).length ? (this.history.run(new gn(s)), !0) : !1;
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
    this.selection.size && this.history.run(new ms(this.selection.list(), t * E, e * E));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Ys(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = Ss(this.model, { blocks: t.blocks, wires: t.wires }, N(s.x), N(s.y));
    if (!i.blocks.length) return [];
    i.label = `Snippet „${t.name}“`, this.placeOnSheet(i.blocks), this.history.run(i);
    const o = i.blocks.map((r) => r.id);
    return this.selection.set(o), this.emit(), o;
  }
  paste(t) {
    const e = typeof t == "string" ? Xn(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = ro * this.pasteCount, i = Ss(this.model, e, s, s);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
function Qs(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function ti(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}_${s}`)) return `${n}_${s}`;
}
function ao(n, t) {
  const e = structuredClone(n);
  return e.id = ti(`${n.id}_kopie`, t), e.name = `${n.name || n.id} (Kopie)`, e.rev = 0, e.enabled = !1, e;
}
const ei = "yaac-plan";
function lo(n) {
  const { rev: t, enabled: e, ...s } = structuredClone(n);
  return JSON.stringify({ kind: ei, plan: s }, null, 2);
}
function co(n) {
  return `yaac_${Qs(n.id)}.json`;
}
function ho(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error("Keine gültige JSON-Datei");
  }
  const s = e, i = s && typeof s == "object" && s.kind === ei ? s.plan : s;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error("Datei enthält keinen YAAC-Plan");
  const o = Qs(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...i,
    id: ti(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
const Yt = ["auto", "light", "dark"], si = "yaac-theme";
function po(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function uo(n) {
  return Yt[(Yt.indexOf(n) + 1) % Yt.length];
}
function fo() {
  try {
    const n = localStorage.getItem(si);
    return Yt.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function yo(n) {
  try {
    localStorage.setItem(si, n);
  } catch {
  }
}
const mo = bt`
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
var go = Object.defineProperty, H = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && go(t, e, i), i;
};
const vo = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert"
}, xo = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" }, Be = class Be extends G {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = fo(), this.liveVersion = 0, this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.refs = [], this.snippets = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    !this.api && this.hass && (this.api = new Ei(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", po(this.themeMode, (s = (e = this.hass) == null ? void 0 : e.themes) == null ? void 0 : s.darkMode, !!((i = this.media) != null && i.matches)));
  }
  toggleTheme() {
    this.themeMode = uo(this.themeMode), yo(this.themeMode);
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
    try {
      this.snippets = await this.api.snippets();
    } catch {
      this.snippets = [];
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var r;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify("Erst Bausteine auswählen", "error");
    const s = (r = prompt(`Snippet aus ${e.length} Bausteinen – Name:`, "")) == null ? void 0 : r.trim();
    if (!s) return;
    const i = this.snippets.find((a) => a.name.toLowerCase() === s.toLowerCase());
    if (i && !confirm(`Snippet „${i.name}“ überschreiben?`)) return;
    const o = Jn(t.model, e, s, (i == null ? void 0 : i.id) ?? Zn(s, this.snippets.map((a) => a.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = await this.api.snippets(), this.notify(`Snippet „${s}“ gespeichert`);
    } catch (a) {
      this.fail(a);
    }
  }
  insertSnippet(t) {
    var o;
    const e = this.editor, s = this.snippets.find((r) => r.id === t);
    if (!e || !s || this.live) return;
    const i = (o = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : o.getBoundingClientRect();
    e.insertSnippet(s, i ? { x: i.width / 3, y: i.height / 3 } : void 0), this.notify(`Snippet „${s.name}“ eingefügt – Eingänge/Ausgänge noch verdrahten`);
  }
  async deleteSnippet(t) {
    const e = this.snippets.find((s) => s.id === t);
    if (!(!e || !confirm(`Snippet „${e.name}“ endgültig löschen?`)))
      try {
        await this.api.deleteSnippet(t), this.snippets = await this.api.snippets();
      } catch (s) {
        this.fail(s);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(t) {
    const e = this.editor, s = e && Ts(e.refs, e.model.plan).get(t), i = s == null ? void 0 : s.targets[0];
    if (!e || !i) return this.notify("Kein Gegenstück zu diesem Verweis", "error");
    if (i.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify("Ungespeicherte Änderungen: erst speichern", "error");
    const o = !!this.live;
    await this.gotoSheet(i.plan_id, i.sheet, i.block_id), o && !this.live && await this.goOnline();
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
    this.setEditor(new ge(e, pe(this.catalog))), this.notify("");
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?") || (this.setEditor(new ge(t, pe(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(ao(t.model.toJSON(), this.plans.map((e) => e.id)), "Kopie erstellt – zum Anlegen speichern");
  }
  exportCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.toJSON(), s = URL.createObjectURL(new Blob([lo(e)], { type: "application/json" })), i = document.createElement("a");
    i.href = s, i.download = co(e), i.click(), setTimeout(() => URL.revokeObjectURL(s), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const i = ho(await e.text(), this.plans.map((o) => o.id));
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
    this.setEditor(new ge(Wi(t, "Neuer Plan"), pe(this.catalog)));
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
    const s = new Sn();
    this.dialog = null;
    try {
      const i = await this.api.subscribeLive(e, (o) => {
        s.apply(o), this.live === s && (this.liveVersion = s.version, s.deleted && (this.stopLive(), this.notify("Plan wurde gelöscht", "error")));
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
        const o = await this.api.force(i.model.plan.id, t, e, s), r = this.live;
        if (!r) return;
        r.apply({ forces: o, removed: { forces: [...r.forces.keys()].filter((a) => !(a in o)) } }), this.liveVersion = r.version;
      } catch (o) {
        this.fail(o);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, s) {
    var o, r, a;
    const i = this.editor;
    if (i) {
      if (i.history.dirty) return this.notify("Erst speichern: Handbetrieb ändert den gespeicherten Plan", "error");
      try {
        const l = await this.api.hand(i.model.plan.id, t, e, s), c = i.model.block(t);
        if (i.model.plan.rev = l.rev, c) {
          const d = { ...c.hand };
          l.hand ? d[e] = l.hand : delete d[e], Object.keys(d).length ? c.hand = d : delete c.hand;
        }
        this.requestUpdate(), (r = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || r.requestUpdate(), this.notify((a = l.hand) != null && a.on ? `${t}.${e} im Handbetrieb` : `${t}.${e} wieder Automatik`), await this.refresh();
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
      return m`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((l) => l.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((l) => l.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(l) => {
        t.setPlanSettings(l.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    const s = t.model.block(e.id), i = s && t.model.catalog.get(s.type);
    if (!s || !i) return "";
    const o = new Set(t.model.plan.wires.filter((l) => l.to[0] === s.id).map((l) => l.to[1])), r = {};
    if (this.live)
      for (const l of t.model.plan.wires.filter((c) => c.to[0] === s.id)) {
        const c = this.live.value(l.from[0], l.from[1]);
        typeof c == "number" && (r[l.to[1]] = c);
      }
    return m`<yaac-block-dialog .block=${s} .refNames=${ji(t.refs)} .entry=${i} .wired=${o} .states=${((a = this.hass) == null ? void 0 : a.states) ?? {}} .liveInputs=${r}
      @close=${() => this.closeDialog()}
      @apply=${(l) => {
      const c = t.updateBlock(s.id, l.detail);
      this.closeDialog(), c && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = [...this.plans];
    return t && !s.some((i) => i.id === e) && s.push({ id: e, name: `${t.model.plan.name} (neu)`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), this.navOpen ? m`<nav class="nav">
      <div class="navhead"><span>Pläne</span><button class="navbtn" title="Navigator einklappen" @click=${() => this.toggleNav()}>«</button></div>
      ${Ni(s).map(
      (i) => m`<details open><summary>${i.group}</summary>
          ${i.plans.map((o) => {
        const r = o.id === e, a = r ? t.sheets : it(o);
        return m`<div class="plan ${r ? "on" : ""}" title=${o.error ?? o.status} @click=${() => !r && this.open(o.id)}>
                <span class="led ${o.status}"></span>${(r ? t.model.plan.name : o.name) || o.id}</div>
              ${a.length > 1 || r ? a.map(
          (l) => m`<div class="sheet ${r && t.sheet === l.id ? "on" : ""}"
                      @click=${() => this.gotoSheet(o.id, l.id)}>${l.name}</div>`
        ) : ""}`;
      })}</details>`
    )}
    </nav>` : m`<nav class="nav closed"><button class="navbtn" title="Navigator einblenden" @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">Pläne</span></nav>`;
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  async gotoSheet(t, e, s) {
    var o;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== t && await this.open(t);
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
    for (const i of t.model.plan.blocks) s.set(mt(t.model.plan, i), (s.get(mt(t.model.plan, i)) ?? 0) + 1);
    return m`<div class="tabs">
      ${t.sheets.map(
      (i, o) => m`<div class="tab ${t.sheet === i.id ? "on" : ""} ${this.dropSheet === i.id ? "drop" : ""}"
          title=${e ? i.name : "Klick: anzeigen · Doppelklick: umbenennen"}
          @click=${() => {
        t.setSheet(i.id), this.fitSoon();
      }}
          @dblclick=${() => !e && this.renameSheet(t, i.id)}>
          ${i.name}<span class="n">${s.get(i.id) ?? 0}</span>
          ${!e && t.sheet === i.id && t.sheets.length > 1 ? m`<span class="tb" title="Nach links" @click=${(r) => this.sheetOp(r, () => o > 0 && t.moveSheet(i.id, -1))}>‹</span>
                <span class="tb" title="Nach rechts" @click=${(r) => this.sheetOp(r, () => t.moveSheet(i.id, 1))}>›</span>
                <span class="tb" title="Leeres Blatt löschen" @click=${(r) => this.sheetOp(r, () => {
        const a = t.removeSheet(i.id);
        a && this.notify(a, "error");
      })}>×</span>` : ""}</div>`
    )}
      ${e ? "" : m`<button title="Blatt hinzufügen" @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>`}
      ${!e && t.selection.size && t.sheets.length > 1 ? m`<select title="Auswahl auf anderes Blatt verschieben" @change=${(i) => {
      const o = i.target.value;
      i.target.value = "";
      const r = o && t.moveSelectionToSheet(o);
      r && this.notify(r, "error"), this.requestUpdate();
    }}>
            <option value="">Auswahl verschieben nach …</option>
            ${t.sheets.filter((i) => i.id !== t.sheet).map((i) => m`<option value=${i.id}>${i.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const s = t.sheets.find((o) => o.id === e), i = prompt("Blattname", (s == null ? void 0 : s.name) ?? "");
    i !== null && t.renameSheet(e, i), this.requestUpdate();
  }
  arrange() {
    var e;
    const t = (e = this.editor) == null ? void 0 : e.arrange();
    if (!t) return this.notify("Nichts anzuordnen", "error");
    this.notify(`Anordnung ${t.i + 1}/${t.n}: ${t.name}`), this.fitSoon();
  }
  sheetOp(t, e) {
    t.stopPropagation(), e(), this.requestUpdate();
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof Jt)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden" : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    var c, d;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((h) => h.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = !!this.live, r = ((c = this.live) == null ? void 0 : c.forces.size) ?? 0, a = [...(((d = this.live) == null ? void 0 : d.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([h, u]) => `${h} = ${u}`).join(`
`), l = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return m`
      <div class="toolbar">
        <div class="brand"><span class="logo">${O("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(h) => this.open(h.target.value)}>
            ${this.plans.map(
      (h) => m`<option value=${h.id} ?selected=${h.id === e}>${(h.id === e ? t.model.plan.name : h.name) || h.id}</option>`
    )}
            ${t && !s ? m`<option selected value="">${t.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" ?disabled=${o} @click=${() => this.newPlan()}>${O("file")}<span class="label">Neu</span></button>
          <button title="Duplizieren" ?disabled=${!t || o} @click=${() => this.duplicate()}>${O("copy")}</button>
          <button title="Als JSON exportieren" ?disabled=${!t} @click=${() => this.exportCurrent()}>${O("download")}</button>
          <button title="JSON importieren" ?disabled=${o} @click=${() => this.importFile()}>${O("upload")}</button>
          <button title="Plan löschen" ?disabled=${!t || o} @click=${() => this.deleteCurrent()}>${O("trash")}</button>
          <button title="Planeinstellungen" ?disabled=${!t || o} @click=${() => this.dialog = { kind: "plan" }}>${O("gear")}</button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${o || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${O("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${o || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${O("redo")}</button>
          <button title="Eigenschaften (Doppelklick, Enter)" ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${O("sliders")}</button>
          <button title="Anordnen (A): Auswahl oder ganzes Blatt; erneut klicken = nächste Variante" ?disabled=${o || !t}
            @click=${() => this.arrange()}>${O("layout")}<span class="label">Anordnen</span></button>
          <button title="Auswahl als Snippet speichern" ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${O("snippet")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${O("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${o ? "" : "on"} title="Bearbeiten" ?disabled=${!t} @click=${() => this.stopLive()}>
            ${O("edit")}<span class="label">Edit</span></button>
          <button class="${o ? "on online" : ""}" ?disabled=${!t || !s}
            title=${s ? "Online: Live-Werte, Ausgang anklicken zum Forcen" : "Plan zuerst speichern"}
            @click=${() => this.goOnline()}>${O("play")}<span class="label">Online</span></button>
        </div>
        ${o && s ? m`<button title=${s.enabled ? "Plan stoppen" : "Plan starten"} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? "Stoppen" : "Starten"}</button>` : ""}
        <span class="spacer"></span>
        ${r ? m`<span class="chip forces" title="${a}\nKlicken: alle freigeben" @click=${() => this.releaseAll()}>
              F ${r} ${r === 1 ? "Force" : "Forces"} aktiv</span>` : ""}
        ${t ? m`<span class="chip ${i}" title=${(s == null ? void 0 : s.error) ?? ""}><span class="led"></span>${vo[i] ?? i}</span>
              <span class="chip count">${t.model.plan.blocks.length} Bausteine</span>` : ""}
        <button title=${xo[this.themeMode]} @click=${() => this.toggleTheme()}>${O(l)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!t} @click=${() => this.save()}>
          ${O("save")}<span class="label">Speichern</span>${t != null && t.history.dirty ? m`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${o ? "online" : ""}" @yaac-force=${(h) => this.setForce(h.detail.id, h.detail.port, h.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(h) => this.jumpRef(h.detail.id)}
        @yaac-tune=${(h) => this.tuneBlock(h.detail.id)}
        @yaac-hand=${(h) => this.setHand(h.detail.id, h.detail.port, h.detail.change)} @yaac-edit-block=${(h) => this.editBlock(h.detail.id)}
        @keydown=${(h) => {
      (h.ctrlKey || h.metaKey) && h.key.toLowerCase() === "s" && !o && (h.preventDefault(), this.save());
    }}>
        ${this.renderNav()}
        ${o ? "" : m`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(h) => this.insertSnippet(h.detail.id)}
          @yaac-snippet-delete=${(h) => this.deleteSnippet(h.detail.id)}></yaac-library>`}
        <div class="work">
          <yaac-canvas .editor=${t} .live=${this.live} .liveVersion=${this.liveVersion}></yaac-canvas>
          ${t ? this.renderTabs(t, o) : ""}
        </div>
        ${this.renderDialog()}
        ${this.message ? m`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Be.styles = [
  mo,
  bt`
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
      .nav.closed { width: 28px; padding: 6px 0; display: flex; flex-direction: column; align-items: center; gap: 10px; overflow: hidden; }
      .navlabel { writing-mode: vertical-rl; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
        color: var(--yaac-muted); cursor: default; }
      .navhead { display: flex; align-items: center; justify-content: space-between; padding: 0 2px 6px 6px; font-weight: 700; }
      .navbtn { height: 24px; min-width: 24px; padding: 0 4px; font-size: 14px; }
      .nav details { margin-bottom: 4px; }
      .nav summary { cursor: pointer; padding: 4px 6px; font-weight: 600; color: var(--yaac-muted); font-size: 12px;
        text-transform: uppercase; letter-spacing: 0.04em; list-style: none; }
      .nav { interpolate-size: allow-keywords; }
      .nav summary { list-style: none; }
      .nav summary::-webkit-details-marker { display: none; }
      .nav summary::before { content: "▸"; display: inline-block; width: 1em; transition: transform 0.2s ease; }
      .nav details[open] > summary::before { transform: rotate(90deg); }
      .nav details::details-content { block-size: 0; opacity: 0; overflow: hidden;
        transition: block-size 0.25s ease, opacity 0.25s ease, content-visibility 0.25s allow-discrete; }
      .nav details[open]::details-content { block-size: auto; opacity: 1; }
      .nav .sheet { animation: yaac-slide 0.2s ease; }
      @keyframes yaac-slide { from { opacity: 0; transform: translateY(-4px); } }
      @media (prefers-reduced-motion: reduce) {
        .nav details::details-content, .nav summary::before, .nav .sheet { transition: none; animation: none; }
      }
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
let P = Be;
H([
  M({ attribute: !1 })
], P.prototype, "hass");
H([
  M({ type: Boolean })
], P.prototype, "narrow");
H([
  M({ attribute: !1 })
], P.prototype, "api");
H([
  w()
], P.prototype, "catalog");
H([
  w()
], P.prototype, "plans");
H([
  w()
], P.prototype, "editor");
H([
  w()
], P.prototype, "message");
H([
  w()
], P.prototype, "messageKind");
H([
  w()
], P.prototype, "dialog");
H([
  M({ attribute: !1 })
], P.prototype, "themeMode");
H([
  w()
], P.prototype, "live");
H([
  w()
], P.prototype, "liveVersion");
H([
  w()
], P.prototype, "navOpen");
H([
  w()
], P.prototype, "dropSheet");
H([
  w()
], P.prototype, "snippets");
H([
  _i("yaac-canvas")
], P.prototype, "canvas");
customElements.define("yaac-panel", P);
export {
  P as YaacPanel
};
