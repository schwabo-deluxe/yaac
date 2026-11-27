/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ot = globalThis, wt = ot.ShadowRoot && (ot.ShadyCSS === void 0 || ot.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, kt = Symbol(), Pt = /* @__PURE__ */ new WeakMap();
let le = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== kt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (wt && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = Pt.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && Pt.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ae = (n) => new le(typeof n == "string" ? n : n + "", void 0, kt), ht = (n, ...t) => {
  const e = n.length === 1 ? n[0] : t.reduce((s, i, o) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + n[o + 1], n[0]);
  return new le(e, n, kt);
}, Me = (n, t) => {
  if (wt) n.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), i = ot.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = e.cssText, n.appendChild(s);
  }
}, Ot = wt ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return Ae(e);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Se, defineProperty: Ee, getOwnPropertyDescriptor: Ce, getOwnPropertyNames: Pe, getOwnPropertySymbols: Oe, getPrototypeOf: Te } = Object, O = globalThis, Tt = O.trustedTypes, ze = Tt ? Tt.emptyScript : "", ut = O.reactiveElementPolyfillSupport, X = (n, t) => n, at = { toAttribute(n, t) {
  switch (t) {
    case Boolean:
      n = n ? ze : null;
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
} }, _t = (n, t) => !Se(n, t), zt = { attribute: !0, type: String, converter: at, reflect: !1, useDefault: !1, hasChanged: _t };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), O.litPropertyMetadata ?? (O.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let I = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = zt) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(t, s, e);
      i !== void 0 && Ee(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: i, set: o } = Ce(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? zt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(X("elementProperties"))) return;
    const t = Te(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(X("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(X("properties"))) {
      const e = this.properties, s = [...Pe(e), ...Oe(e)];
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
      for (const i of s) e.unshift(Ot(i));
    } else t !== void 0 && e.push(Ot(t));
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
    return Me(t, this.constructor.elementStyles), t;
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
      const r = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : at).toAttribute(e, s.type);
      this._$Em = t, r == null ? this.removeAttribute(i) : this.setAttribute(i, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const s = this.constructor, i = s._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const a = s.getPropertyOptions(i), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : at;
      this._$Em = i;
      const l = c.fromAttribute(e, a.type);
      this[i] = l ?? ((r = this._$Ej) == null ? void 0 : r.get(i)) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, i = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (i === !1 && (o = this[t]), s ?? (s = a.getPropertyOptions(t)), !((s.hasChanged ?? _t)(o, e) || s.useDefault && s.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, s)))) return;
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
I.elementStyles = [], I.shadowRootOptions = { mode: "open" }, I[X("elementProperties")] = /* @__PURE__ */ new Map(), I[X("finalized")] = /* @__PURE__ */ new Map(), ut == null || ut({ ReactiveElement: I }), (O.reactiveElementVersions ?? (O.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Z = globalThis, Ut = (n) => n, ct = Z.trustedTypes, Dt = ct ? ct.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, he = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, de = "?" + C, Ue = `<${de}>`, j = document, Q = () => j.createComment(""), Y = (n) => n === null || typeof n != "object" && typeof n != "function", At = Array.isArray, De = (n) => At(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", pt = `[ 	
\f\r]`, G = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Rt = /-->/g, Nt = />/g, z = RegExp(`>|${pt}(?:([^\\s"'>=/]+)(${pt}*=${pt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), jt = /'/g, Lt = /"/g, ue = /^(?:script|style|textarea|title)$/i, pe = (n) => (t, ...e) => ({ _$litType$: n, strings: t, values: e }), b = pe(1), $ = pe(2), E = Symbol.for("lit-noChange"), g = Symbol.for("lit-nothing"), Ht = /* @__PURE__ */ new WeakMap(), D = j.createTreeWalker(j, 129);
function fe(n, t) {
  if (!At(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Dt !== void 0 ? Dt.createHTML(t) : t;
}
const Re = (n, t) => {
  const e = n.length - 1, s = [];
  let i, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = G;
  for (let a = 0; a < e; a++) {
    const c = n[a];
    let l, d, h = -1, u = 0;
    for (; u < c.length && (r.lastIndex = u, d = r.exec(c), d !== null); ) u = r.lastIndex, r === G ? d[1] === "!--" ? r = Rt : d[1] !== void 0 ? r = Nt : d[2] !== void 0 ? (ue.test(d[2]) && (i = RegExp("</" + d[2], "g")), r = z) : d[3] !== void 0 && (r = z) : r === z ? d[0] === ">" ? (r = i ?? G, h = -1) : d[1] === void 0 ? h = -2 : (h = r.lastIndex - d[2].length, l = d[1], r = d[3] === void 0 ? z : d[3] === '"' ? Lt : jt) : r === Lt || r === jt ? r = z : r === Rt || r === Nt ? r = G : (r = z, i = void 0);
    const p = r === z && n[a + 1].startsWith("/>") ? " " : "";
    o += r === G ? c + Ue : h >= 0 ? (s.push(l), c.slice(0, h) + he + c.slice(h) + C + p) : c + C + (h === -2 ? a : p);
  }
  return [fe(n, o + (n[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class tt {
  constructor({ strings: t, _$litType$: e }, s) {
    let i;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, c = this.parts, [l, d] = Re(t, e);
    if (this.el = tt.createElement(l, s), D.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = D.nextNode()) !== null && c.length < a; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(he)) {
          const u = d[r++], p = i.getAttribute(h).split(C), f = /([.?@])?(.*)/.exec(u);
          c.push({ type: 1, index: o, name: f[2], strings: p, ctor: f[1] === "." ? je : f[1] === "?" ? Le : f[1] === "@" ? He : dt }), i.removeAttribute(h);
        } else h.startsWith(C) && (c.push({ type: 6, index: o }), i.removeAttribute(h));
        if (ue.test(i.tagName)) {
          const h = i.textContent.split(C), u = h.length - 1;
          if (u > 0) {
            i.textContent = ct ? ct.emptyScript : "";
            for (let p = 0; p < u; p++) i.append(h[p], Q()), D.nextNode(), c.push({ type: 2, index: ++o });
            i.append(h[u], Q());
          }
        }
      } else if (i.nodeType === 8) if (i.data === de) c.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(C, h + 1)) !== -1; ) c.push({ type: 7, index: o }), h += C.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const s = j.createElement("template");
    return s.innerHTML = t, s;
  }
}
function W(n, t, e = n, s) {
  var r, a;
  if (t === E) return t;
  let i = s !== void 0 ? (r = e._$Co) == null ? void 0 : r[s] : e._$Cl;
  const o = Y(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((a = i == null ? void 0 : i._$AO) == null || a.call(i, !1), o === void 0 ? i = void 0 : (i = new o(n), i._$AT(n, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = i : e._$Cl = i), i !== void 0 && (t = W(n, i._$AS(n, t.values), i, s)), t;
}
let Ne = class {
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
    const { el: { content: e }, parts: s } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? j).importNode(e, !0);
    D.currentNode = i;
    let o = D.nextNode(), r = 0, a = 0, c = s[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let l;
        c.type === 2 ? l = new K(o, o.nextSibling, this, t) : c.type === 1 ? l = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (l = new Ie(o, this, t)), this._$AV.push(l), c = s[++a];
      }
      r !== (c == null ? void 0 : c.index) && (o = D.nextNode(), r++);
    }
    return D.currentNode = j, i;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class K {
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
    t = W(this, t, e), Y(t) ? t === g || t == null || t === "" ? (this._$AH !== g && this._$AR(), this._$AH = g) : t !== this._$AH && t !== E && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : De(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== g && Y(this._$AH) ? this._$AA.nextSibling.data = t : this.T(j.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: s } = t, i = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = tt.createElement(fe(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(e);
    else {
      const r = new Ne(i, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = Ht.get(t.strings);
    return e === void 0 && Ht.set(t.strings, e = new tt(t)), e;
  }
  k(t) {
    At(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, i = 0;
    for (const o of t) i === e.length ? e.push(s = new K(this.O(Q()), this.O(Q()), this, this.options)) : s = e[i], s._$AI(o), i++;
    i < e.length && (this._$AR(s && s._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = Ut(t).nextSibling;
      Ut(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class dt {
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
    if (o === void 0) t = W(this, t, e, 0), r = !Y(t) || t !== this._$AH && t !== E, r && (this._$AH = t);
    else {
      const a = t;
      let c, l;
      for (t = o[0], c = 0; c < o.length - 1; c++) l = W(this, a[s + c], e, c), l === E && (l = this._$AH[c]), r || (r = !Y(l) || l !== this._$AH[c]), l === g ? t = g : t !== g && (t += (l ?? "") + o[c + 1]), this._$AH[c] = l;
    }
    r && !i && this.j(t);
  }
  j(t) {
    t === g ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class je extends dt {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === g ? void 0 : t;
  }
}
class Le extends dt {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== g);
  }
}
class He extends dt {
  constructor(t, e, s, i, o) {
    super(t, e, s, i, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = W(this, t, e, 0) ?? g) === E) return;
    const s = this._$AH, i = t === g && s !== g || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, o = t !== g && (s === g || i);
    i && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ie {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    W(this, t);
  }
}
const Be = { I: K }, ft = Z.litHtmlPolyfillSupport;
ft == null || ft(tt, K), (Z.litHtmlVersions ?? (Z.litHtmlVersions = [])).push("3.3.3");
const We = (n, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = s._$litPart$;
  if (i === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = i = new K(t.insertBefore(Q(), o), o, void 0, e ?? {});
  }
  return i._$AI(n), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis;
let N = class extends I {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = We(e, this.renderRoot, this.renderOptions);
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
    return E;
  }
};
var ce;
N._$litElement$ = !0, N.finalized = !0, (ce = R.litElementHydrateSupport) == null || ce.call(R, { LitElement: N });
const yt = R.litElementPolyfillSupport;
yt == null || yt({ LitElement: N });
(R.litElementVersions ?? (R.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ke = { attribute: !0, type: String, converter: at, reflect: !1, hasChanged: _t }, qe = (n = Ke, t, e) => {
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
function H(n) {
  return (t, e) => typeof e == "object" ? qe(n, t, e) : ((s, i, o) => {
    const r = i.hasOwnProperty(o);
    return i.constructor.createProperty(o, s), r ? Object.getOwnPropertyDescriptor(i, o) : void 0;
  })(n, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function q(n) {
  return H({ ...n, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ve = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ge(n, t) {
  return (e, s, i) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(n)) ?? null;
    };
    return Ve(e, s, { get() {
      return o(this);
    } });
  };
}
class ye extends Error {
  constructor(t, e, s = []) {
    super(e), this.code = t, this.errors = s;
  }
}
class Fe {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new ye(s.code ?? "unknown", s.message ?? String(e), s.errors ?? []);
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
const Xe = { CHILD: 2 }, ge = (n) => (...t) => ({ _$litDirective$: n, values: t });
let me = class {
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
const Ze = {}, It = ge(class extends me {
  constructor() {
    super(...arguments), this.ot = Ze;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return E;
    } else if (this.ot === t) return E;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Je } = Be, Bt = (n) => n, Wt = () => document.createComment(""), F = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const r = s.insertBefore(Wt(), i), a = s.insertBefore(Wt(), i);
    e = new Je(r, a, n, n.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, c = a !== n;
    if (c) {
      let l;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (l = n._$AU) !== a._$AU && e._$AP(l);
    }
    if (r !== i || c) {
      let l = e._$AA;
      for (; l !== r; ) {
        const d = Bt(l).nextSibling;
        Bt(s).insertBefore(l, i), l = d;
      }
    }
  }
  return e;
}, U = (n, t, e = n) => (n._$AI(t, e), n), Qe = {}, Ye = (n, t = Qe) => n._$AH = t, ts = (n) => n._$AH, gt = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Kt = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, qt = ge(class extends me {
  constructor(n) {
    if (super(n), n.type !== Xe.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = ts(n), { values: o, keys: r } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), c = [];
    let l, d, h = 0, u = i.length - 1, p = 0, f = o.length - 1;
    for (; h <= u && p <= f; ) if (i[h] === null) h++;
    else if (i[u] === null) u--;
    else if (a[h] === r[p]) c[p] = U(i[h], o[p]), h++, p++;
    else if (a[u] === r[f]) c[f] = U(i[u], o[f]), u--, f--;
    else if (a[h] === r[f]) c[f] = U(i[h], o[f]), F(n, c[f + 1], i[h]), h++, f--;
    else if (a[u] === r[p]) c[p] = U(i[u], o[p]), F(n, i[h], i[u]), u--, p++;
    else if (l === void 0 && (l = Kt(r, p, f), d = Kt(a, h, u)), l.has(a[h])) if (l.has(a[u])) {
      const y = d.get(r[p]), w = y !== void 0 ? i[y] : null;
      if (w === null) {
        const x = F(n, i[h]);
        U(x, o[p]), c[p] = x;
      } else c[p] = U(w, o[p]), F(n, i[h], w), i[y] = null;
      p++;
    } else gt(i[u]), u--;
    else gt(i[h]), h++;
    for (; p <= f; ) {
      const y = F(n, c[f + 1]);
      U(y, o[p]), c[p++] = y;
    }
    for (; h <= u; ) {
      const y = i[h++];
      y !== null && gt(y);
    }
    return this.ut = r, Ye(n, c), E;
  }
}), v = 10, L = 20, P = 20, Vt = 80;
function S(n, t = v) {
  return Math.round(n / t) * t;
}
function Mt(n) {
  if (!n) return { w: Vt, h: L + P };
  const t = Math.max(Object.keys(n.inputs).length, Object.keys(n.outputs).length, 1), e = Math.max(0, ...Object.keys(n.inputs).map((i) => i.length)) + Math.max(0, ...Object.keys(n.outputs).map((i) => i.length));
  return { w: Math.max(Vt, S(e * 7 + 30, v * 2)), h: L + t * P };
}
function Gt(n, t) {
  const { w: e, h: s } = Mt(t);
  return { x: n.x, y: n.y, w: e, h: s };
}
function B(n, t) {
  if (!t) return [];
  const { w: e } = Mt(t), s = [];
  return Object.keys(t.inputs).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + L + o * P + P / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + L + o * P + P / 2, dir: "out" })
  ), s;
}
function xe(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = S((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function Ft(n, t) {
  const e = Math.round(t.c);
  (n.get(e) ?? n.set(e, []).get(e)).push(t);
}
function Xt(n, t, e, s, i) {
  const o = n.get(Math.round(t));
  return !!(o != null && o.some((r) => r.net !== i && r.lo < s - 0.5 && e < r.hi - 0.5));
}
const Zt = [0, v, -v, 2 * v, -2 * v, 3 * v, -3 * v, 4 * v, -4 * v];
function es(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function ss(n, t = 15) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = new Array(n.length), o = /* @__PURE__ */ new Map();
  n.forEach((a, c) => {
    es(a.a, a.b, t) && (o.get(a.net) ?? o.set(a.net, []).get(a.net)).push(c);
  });
  const r = (a, c) => {
    for (let l = 0; l < a.length - 1; l++) {
      const [d, h] = [a[l], a[l + 1]];
      d.x === h.x ? Ft(e, { c: d.x, lo: Math.min(d.y, h.y), hi: Math.max(d.y, h.y), net: c }) : Ft(s, { c: d.y, lo: Math.min(d.x, h.x), hi: Math.max(d.x, h.x), net: c });
    }
  };
  for (const [a, c] of o) {
    const l = n[c[0]].a, d = Math.min(...c.map((m) => n[m].b.x)), h = c.map((m) => n[m].b.y), u = Math.min(l.y, ...h), p = Math.max(l.y, ...h), f = l.x + t / 2, y = d - t / 2, w = c.map((m) => n[m].x).find((m) => m !== void 0);
    let x;
    if (w !== void 0)
      x = Math.min(Math.max(w, f), y);
    else {
      const m = S((l.x + d) / 2);
      x = Zt.map((V) => m + V).find((V) => V > f && V < y && !Xt(e, V, u, p, a)) ?? m;
    }
    for (const m of c)
      i[m] = $t([l, { x, y: l.y }, { x, y: n[m].b.y }, n[m].b]), r(i[m], a);
  }
  return n.forEach(({ a, b: c, net: l }, d) => {
    if (i[d]) return;
    const h = $t(xe(a, c, t));
    if (h.length === 6) {
      const u = Math.min(h[2].x, h[3].x), p = Math.max(h[2].x, h[3].x), f = Zt.map((y) => h[2].y + y).find((y) => !Xt(s, y, u, p, l));
      f !== void 0 && (h[2] = { x: h[2].x, y: f }, h[3] = { x: h[3].x, y: f });
    }
    i[d] = h, r(h, l);
  }), { routes: i, junctions: is(n.map((a) => a.net), i) };
}
function is(n, t) {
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
        for (const [u, p] of r)
          if (u.x === p.x && Math.abs(u.x - l.x) < 0.5) {
            const f = Math.min(u.y, p.y), y = Math.max(u.y, p.y);
            l.y >= f - 0.5 && l.y <= y + 0.5 && (f < l.y - 0.5 && h.add("u"), y > l.y + 0.5 && h.add("d"));
          } else if (u.y === p.y && Math.abs(u.y - l.y) < 0.5) {
            const f = Math.min(u.x, p.x), y = Math.max(u.x, p.x);
            l.x >= f - 0.5 && l.x <= y + 0.5 && (f < l.x - 0.5 && h.add("l"), y > l.x + 0.5 && h.add("r"));
          }
        h.size >= 3 && s.push({ x: l.x, y: l.y, net: i });
      }
  }
  return s;
}
function Jt(n, t) {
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
function $t(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const $e = 5, ve = 6;
function ns(n, t = $e, e = ve) {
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
      const d = Math.min(a.x, l.x) + e + t, h = Math.max(a.x, l.x) - e - t, u = [];
      for (let p = i(d); p < s.length && s[p].x < h; p++) {
        const f = s[p];
        f.net !== r && a.y > f.y1 + 1 && a.y < f.y2 - 1 && u.push(f.x);
      }
      return u.sort((p, f) => l.x > a.x ? p - f : f - p), u.filter((p, f) => f === 0 || Math.abs(p - u[f - 1]) > 2 * t);
    })
  );
}
function Qt(n, t = ve, e, s = $e) {
  const i = $t(n);
  if (i.length < 2) return "";
  let o = `M${i[0].x} ${i[0].y}`;
  const r = (c) => {
    const l = e == null ? void 0 : e[c];
    if (!(l != null && l.length)) return;
    const [d, h] = [i[c], i[c + 1]], u = Math.sign(h.x - d.x);
    for (const p of l) o += `L${p - u * s} ${d.y}A${s} ${s} 0 0 ${u > 0 ? 1 : 0} ${p + u * s} ${d.y}`;
  };
  for (let c = 1; c < i.length - 1; c++) {
    r(c - 1);
    const [l, d, h] = [i[c - 1], i[c], i[c + 1]], u = Math.hypot(d.x - l.x, d.y - l.y), p = Math.hypot(h.x - d.x, h.y - d.y), f = Math.min(t, u / 2, p / 2);
    if (f <= 0 || l.x === d.x && d.x === h.x || l.y === d.y && d.y === h.y) {
      o += `L${d.x} ${d.y}`;
      continue;
    }
    const y = d.x - Math.sign(d.x - l.x) * f, w = d.y - Math.sign(d.y - l.y) * f, x = d.x + Math.sign(h.x - d.x) * f, m = d.y + Math.sign(h.y - d.y) * f;
    o += `L${y} ${w}Q${d.x} ${d.y} ${x} ${m}`;
  }
  r(i.length - 2);
  const a = i[i.length - 1];
  return `${o}L${a.x} ${a.y}`;
}
function Yt(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function os(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
const k = 8, it = 3.5;
function rs(n) {
  const t = n.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = n.params.value;
  return e == null ? "" : String(e);
}
function as(n) {
  return `M0 ${L}V${k}a${k} ${k} 0 0 1 ${k} -${k}H${n - k}a${k} ${k} 0 0 1 ${k} ${k}V${L}Z`;
}
function te(n, t, e) {
  const { w: s, h: i } = Mt(t), o = (t == null ? void 0 : t.color) ?? "#9e9e9e", r = Object.entries((t == null ? void 0 : t.inputs) ?? {}), a = Object.entries((t == null ? void 0 : t.outputs) ?? {}), c = new Set(n.neg ?? []), l = rs(n), d = t ? `${t.title} (${n.type})
${t.desc}` : `Unbekannter Typ ${n.type}`, h = (u) => L + u * P + P / 2;
  return $`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"}" data-id=${n.id}
       transform="translate(${n.x} ${n.y})">
      <title>${d}</title>
      ${e ? $`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${i + 8} rx=${k + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${i} rx=${k}></rect>
      <rect class="body" width=${s} height=${i} rx=${k}></rect>
      <path class="header" d=${as(s)} fill=${o}></path>
      <text class="symbol" x=${s / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      <text class="id" x="2" y="-5">${n.id}</text>
      ${l ? $`<text class="sub" x=${s / 2} y=${i + 13}>${l}</text>` : ""}
      ${r.map(
    ([u, p], f) => $`
          <g class="port in ${p}" data-port=${u} data-dir="in">
            <title>${u} (${p}): ${(t == null ? void 0 : t.port_desc[u]) ?? ""}${p === "BOOL" ? `
Doppelklick: negieren` : ""}</title>
            <circle class="hit" cx="0" cy=${h(f)} r="8"></circle>
            ${c.has(u) ? $`<circle class="neg" cx=${-it - 1} cy=${h(f)} r=${it + 0.5}></circle>` : $`<circle class="dot" cx="0" cy=${h(f)} r=${it}></circle>`}
            <text x="8" y=${h(f) + 3.5}>${u}</text>
          </g>`
  )}
      ${a.map(
    ([u, p], f) => $`
          <g class="port out ${p}" data-port=${u} data-dir="out">
            <title>${u} (${p}): ${(t == null ? void 0 : t.port_desc[u]) ?? ""}</title>
            <circle class="hit" cx=${s} cy=${h(f)} r="8"></circle>
            <circle class="dot" cx=${s} cy=${h(f)} r=${it}></circle>
            <text x=${s - 8} y=${h(f) + 3.5} text-anchor="end">${u}</text>
          </g>`
  )}
    </g>`;
}
const cs = {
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
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14"
};
function A(n, t = 18) {
  return $`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${cs[n] ?? ""}></path></svg>`;
}
var ls = Object.defineProperty, hs = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && ls(t, e, i), i;
};
const vt = "application/x-yaac-block", St = class St extends N {
  constructor() {
    super(...arguments), this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.lastPortClick = null, this.onPointerDown = (t) => {
      var o;
      if (!this.editor || this.pointerId !== null || t.button !== 0 && t.button !== 1) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = this.targetOf(t), s = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" ? `j:${e.net}` : null;
      if (s && t.button === 0) {
        const r = s, a = performance.now();
        if (((o = this.lastPortClick) == null ? void 0 : o.key) === r && a - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" && this.editor.resetBus(e.net);
          return;
        }
        this.lastPortClick = { key: r, t: a };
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
      this.editor && (t.preventDefault(), (t.ctrlKey || !t.shiftKey) && this.editor.wheel(this.local(t), t.deltaMode === 1 ? t.deltaY * 30 : t.deltaY));
    }, this.onDragOver = (t) => {
      var e;
      (e = t.dataTransfer) != null && e.types.includes(vt) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(vt);
      !e || !this.editor || (t.preventDefault(), this.editor.addBlock(e, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var r, a;
      const e = this.editor;
      if (!e) return;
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
      } else i === "f" && !s ? this.fit() : o = !1;
      o && t.preventDefault();
    }, this.memo = null, this.onKeyUp = (t) => {
      t.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.tabIndex = 0, this.addEventListener("keydown", this.onKeyDown), this.addEventListener("keyup", this.onKeyUp);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.unsub) == null || t.call(this), this.removeEventListener("keydown", this.onKeyDown), this.removeEventListener("keyup", this.onKeyUp);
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
    let e = null;
    for (const s of t.composedPath()) {
      if (s instanceof SVGGElement && s.dataset.port && (e = { port: s.dataset.port, dir: s.dataset.dir }), s instanceof SVGGElement && s.dataset.wire) return { kind: "wire", key: s.dataset.wire };
      if (s instanceof SVGGElement && s.dataset.junction) return { kind: "junction", net: s.dataset.junction };
      if (s instanceof SVGGElement && s.dataset.id)
        return e ? { kind: "port", id: s.dataset.id, ...e } : { kind: "block", id: s.dataset.id };
      if (s === this) break;
    }
    return { kind: "canvas" };
  }
  fit() {
    var e;
    const t = this.getBoundingClientRect();
    (e = this.editor) == null || e.fit(t.width, t.height);
  }
  renderWires(t) {
    const e = this.editor, s = ns(t.lines);
    return $`${qt(
      t.lines,
      (i) => i.key,
      (i, o) => {
        const r = Qt(i.pts, void 0, s[o]), a = e.wireSelection.has(i.key), c = !!i.wire.delay;
        return $`<g class="wire-g ${i.type ?? ""} ${a ? "selected" : ""} ${c ? "delay" : ""}" data-wire=${i.key}>
          <title>${i.key.replace(">", " → ")}${c ? " (Rückkopplung, 1 Takt verzögert)" : ""}
Klicken: auswählen · Ziehen: abzweigen · Alt+Ziehen: Abzweigung verschieben</title>
          <path class="wire-hit" d=${r}></path><path class="wire" d=${r}></path></g>`;
      }
    )}
    ${t.junctions.map(
      (i) => $`<g class="junction ${i.type ?? ""}" data-junction=${i.net}>
        <title>Abzweigung von ${i.net} – ziehen zum Verschieben, Doppelklick: automatisch</title>
        <circle class="hit" cx=${i.x} cy=${i.y} r="7"></circle><circle class="dot" cx=${i.x} cy=${i.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? xe(t.a, t.b) : [t.a, t.b];
    return $`
      <g class="targets">
        ${t.targets.map(
      (i) => $`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${Qt(s)}></path>`;
  }
  render() {
    const t = this.editor;
    if (!t) return b``;
    const e = t.viewport, s = t.dragOffset, i = t.marquee, o = v * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), c = t.layout(), l = t.wirePreview;
    return new Map(t.model.plan.blocks.map((d) => [d.id, d])), b`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(d) => d.preventDefault()}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(e.x % o + o) % o} y=${(e.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="wires">
            ${It([c, a], () => this.renderWires(c))}
          </g>
          <g class="blocks">
            ${It(
      [t.model.version, r],
      () => qt(
        t.model.plan.blocks,
        (d) => d.id,
        (d) => te(d, t.model.catalog.get(d.type), t.selection.has(d.id))
      )
    )}
          </g>
          ${s ? $`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.model.plan.blocks.filter((d) => s.ids.has(d.id)).map((d) => te(d, t.model.catalog.get(d.type), !0))}
              </g>` : ""}
          ${l ? this.renderPreview(l, e.scale) : ""}
          ${i ? $`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.model.plan.blocks.length ? "" : b`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      ${t.hint ? b`<div class="hint">${t.hint}</div>` : ""}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${A("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${A("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${A("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
St.styles = ht`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; }
    :host(.panning) svg.canvas, :host(.space) svg.canvas { cursor: grab; }
    :host(.panning) svg.canvas { cursor: grabbing; }
    .grid-dot { fill: var(--yaac-grid); }
    .block { cursor: pointer; }
    .block .shadow { fill: var(--yaac-block-shadow); }
    .block .body { fill: var(--yaac-surface); stroke: var(--yaac-border); stroke-width: 1; }
    .block:hover .body { stroke: var(--yaac-muted); }
    .block .halo { fill: none; stroke: var(--yaac-accent); stroke-width: 2; opacity: 0.9; }
    .block.unknown .body { stroke: var(--yaac-error); stroke-dasharray: 4 3; }
    .block text { font: 10.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-muted); }
    .block .symbol { fill: #fff; font-weight: 600; text-anchor: middle; font-size: 11.5px; letter-spacing: 0.3px; }
    .block .id { font-size: 9px; opacity: 0.8; }
    .block .sub { text-anchor: middle; font-size: 9.5px; }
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
let lt = St;
hs([
  H({ attribute: !1 })
], lt.prototype, "editor");
customElements.define("yaac-canvas", lt);
var ds = Object.defineProperty, be = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && ds(t, e, i), i;
};
const bt = {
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
function us(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(bt)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${bt[i.category] ?? ""}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const Et = class Et extends N {
  constructor() {
    super(...arguments), this.catalog = [], this.filter = "";
  }
  render() {
    const t = us(this.catalog, this.filter);
    return b`
      <label class="search">
        ${A("search", 16)}
        <input type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(e) => this.filter = e.target.value} />
      </label>
      <div class="list">
        ${t.length ? "" : b`<div class="none">Nichts gefunden</div>`}
        ${t.map(
      ([e, s]) => b`
            <h4>${bt[e] ?? e}<span>${s.length}</span></h4>
            ${s.map(
        (i) => b`
                <div class="item" draggable="true" title=${`${i.title} (${i.type})
${i.desc}`}
                     @dragstart=${(o) => {
          o.dataTransfer.setData(vt, i.type), o.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${i.color}">${i.symbol}</span>
                  <span class="text"><span class="name">${i.title || i.type}</span><span class="type">${i.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Et.styles = ht`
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
let et = Et;
be([
  H({ attribute: !1 })
], et.prototype, "catalog");
be([
  q()
], et.prototype, "filter");
customElements.define("yaac-library", et);
function ee(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class ps {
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
    return this.plan.blocks.filter((e) => os(t, Gt(e, this.catalog.get(e.type)))).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const c = Gt(a, this.catalog.get(a.type));
      s = Math.min(s, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), r = Math.max(r, c.y + c.h);
    }
    return { x: s, y: i, w: o - s, h: r - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
class we {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = "Bausteine hinzufügen";
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => T(i, s)));
  }
}
class fs {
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
class se {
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
function T(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class ys {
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
function gs(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function ms(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function xs(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((l) => n.catalog.has(l.type)).map((l) => {
    const d = n.newId(l.type, i);
    return i.add(d), o.set(l.id, d), { ...structuredClone(l), id: d, x: l.x + e, y: l.y + s };
  }), a = t.wires.filter((l) => o.has(l.from[0]) && o.has(l.to[0])).map((l) => ({ ...l, from: [o.get(l.from[0]), l.from[1]], to: [o.get(l.to[0]), l.to[1]] })), c = new we(r, a);
  return c.label = "Einfügen", c;
}
class ie {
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
function $s(n, t) {
  return n === t || n === "INT" && t === "REAL";
}
function J(n, t, e, s) {
  const i = n.block(t), o = i && n.catalog.get(i.type);
  return s === "in" ? o == null ? void 0 : o.inputs[e] : o == null ? void 0 : o.outputs[e];
}
function nt(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function st(n) {
  return `${n[0]}.${n[1]}`;
}
function vs(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => st(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function ke(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function bs(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const a of n.plan.wires)
    a.delay || s && T(a, s) || (i.get(a.from[0]) ?? i.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...i.get(a) ?? []));
  }
  return !1;
}
function mt(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? "Zwei Eingänge" : "Zwei Ausgänge" };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], r = J(n, i.id, i.name, "out"), a = J(n, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: "Unbekannter Anschluss" };
  if (!$s(r, a)) return { ok: !1, reason: `${r} → ${a} braucht einen Umwandlungsbaustein` };
  const c = { from: [i.id, i.name], to: [o.id, o.name] }, l = ke(n, o.id, o.name), d = l && !(s && T(l, s)) ? l : void 0;
  if (d && T(d, c)) return { ok: !1, reason: "Bereits verbunden" };
  bs(n, i.id, o.id, d ?? s) && (c.delay = !0);
  const h = vs(n, st(c.from));
  return h !== void 0 && (c.x = h), { ok: !0, wire: c, replaces: d };
}
function ws(n, t, e, s) {
  let i = null, o = e;
  for (const r of n.plan.blocks)
    for (const a of B(r, n.catalog.get(r.type))) {
      if (a.dir !== s) continue;
      const c = Math.hypot(a.x - t.x, a.y - t.y);
      c <= o && (o = c, i = { ...a, id: r.id });
    }
  return i;
}
class xt {
  constructor(t, e, s = "Drähte ändern") {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => T(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => T(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => T(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class ne {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = "Abzweigung verschieben", this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => st(e.from) === this.net);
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
class ks {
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
class _s {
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
const oe = 0.2, re = 4;
class As {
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
    this.scale = Math.min(re, Math.max(oe, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, i = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = i - t.x, this.y = i - t.y, this.scale = 1;
      return;
    }
    const o = Math.min((e - 2 * i) / t.w, (s - 2 * i) / t.h);
    this.scale = Math.min(re, Math.max(oe, Math.min(o, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Ms = 14, Ss = 2 * v;
class ae {
  constructor(t, e) {
    this.selection = new ie(), this.wireSelection = new ie(), this.hint = "", this.viewport = new As(), this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.model = new ps(t, e), this.history = new ys(this.model), this.model.onChange(() => {
      this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(nt)), this.emit();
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
    return Yt(e.x, e.y, s.x, s.y);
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
      s ? nt(s) : "",
      i ? `${i.net}:${i.x}` : ""
    ].join("|");
    if (o === this.layoutKey) return this.layoutCache;
    const r = (h) => {
      const u = this.model.block(h);
      return u ? e != null && e.ids.has(h) ? { ...u, x: u.x + e.dx, y: u.y + e.dy } : u : null;
    }, a = [];
    for (const h of this.model.plan.wires) {
      if (s && T(h, s)) continue;
      const u = r(h.from[0]), p = r(h.to[0]);
      if (!u || !p) continue;
      const f = B(u, this.model.catalog.get(u.type)).find((x) => x.dir === "out" && x.name === h.from[1]), y = B(p, this.model.catalog.get(p.type)).find((x) => x.dir === "in" && x.name === h.to[1]);
      if (!f || !y) continue;
      const w = st(h.from);
      a.push({
        wire: h,
        key: nt(h),
        net: w,
        type: J(this.model, h.from[0], h.from[1], "out"),
        from: { ...f, id: u.id },
        a: f,
        b: y,
        x: i && i.net === w ? i.x : h.x
      });
    }
    const { routes: c, junctions: l } = ss(a), d = new Map(a.map((h) => [h.net, h.type]));
    return this.layoutKey = o, this.layoutCache = {
      lines: a.map(({ wire: h, key: u, net: p, type: f, from: y }, w) => ({ wire: h, key: u, net: p, type: f, from: y, pts: c[w] })),
      junctions: l.map((h) => ({ ...h, type: d.get(h.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? mt(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: J(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), i = Ms / this.viewport.scale, o = ws(this.model, s, i, e);
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, a = i / 2;
    for (const c of this.layout().lines) {
      const { d: l, q: d } = Jt(s, c.pts);
      l <= a && (a = l, r = { port: c.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.model.plan.blocks)
      for (const o of B(i, this.model.catalog.get(i.type))) {
        if (o.dir !== e) continue;
        const r = { ...o, id: i.id };
        s.push({ ...r, ok: mt(this.model, t.fixed, r, t.detached).ok });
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
      e.dx = S((t.x - e.start.x) / this.viewport.scale), e.dy = S((t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "marquee")
      e.end = t;
    else if (e.kind === "wire")
      e.cursor = t, e.moved || (e.moved = Math.hypot(t.x - e.start.x, t.y - e.start.y) > 3);
    else if (e.kind === "wirePress") {
      if (Math.hypot(t.x - e.start.x, t.y - e.start.y) <= 3) return;
      this.dragFromWire(e, t);
    } else if (e.kind === "bus")
      e.x = S(e.x0 + (t.x - e.start.x) / this.viewport.scale);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new ne(t.net, t.x));
    else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new se(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = Yt(e.x, e.y, s.x, s.y);
      (i.w > 0 || i.h > 0) && this.selection.set(this.model.blocksIn(i), t.additive);
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, i) {
    const o = this.model.block(t), r = o && B(o, this.model.catalog.get(o.type)).find((l) => l.name === e && l.dir === s);
    if (!r) return;
    const a = s === "in" ? ke(this.model, t, e) : void 0;
    let c = { ...r, id: t };
    if (a) {
      const l = this.model.block(a.from[0]), d = B(l, this.model.catalog.get(l.type)).find((h) => h.dir === "out" && h.name === a.from[1]);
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = S(o + (e.x - t.start.x) / this.viewport.scale));
      return;
    }
    this.wireSelection.clear();
    const i = Jt(this.viewport.toWorld(t.start), s.pts).q;
    this.gesture = { kind: "wire", fixed: s.from, start: t.start, cursor: e, moved: !0, anchor: i };
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => st(e.from) === t && e.x !== void 0) && this.history.run(new ne(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) return;
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new xt([t.detached], [], "Draht löschen"));
      return;
    }
    const s = mt(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new xt(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return J(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new ks(t, e)), !0);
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
    const s = this.viewport.toWorld(e), i = this.model.createBlock(t, S(s.x), S(s.y));
    return this.history.run(new we([i])), this.selection.set([i.id]), this.emit(), i.id;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(nt(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new xt(e, [], "Drähte löschen")), this.selection.size && s.push(new fs(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new _s(s, "Löschen")), this.wireSelection.clear();
  }
  selectAll() {
    this.selection.set(this.model.plan.blocks.map((t) => t.id)), this.emit();
  }
  /** Move selection by grid steps (arrow keys). */
  nudge(t, e) {
    this.selection.size && this.history.run(new se(this.selection.list(), t * v, e * v));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, gs(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  paste(t) {
    const e = typeof t == "string" ? ms(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = Ss * this.pasteCount, i = xs(this.model, e, s, s);
    return i.blocks.length ? (this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
function Es(n, t = "") {
  return { id: n, name: t, version: 1, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const rt = ["auto", "light", "dark"], _e = "yaac-theme";
function Cs(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function Ps(n) {
  return rt[(rt.indexOf(n) + 1) % rt.length];
}
function Os() {
  try {
    const n = localStorage.getItem(_e);
    return rt.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function Ts(n) {
  try {
    localStorage.setItem(_e, n);
  } catch {
  }
}
const zs = ht`
  :host {
    --yaac-font: Inter, Roboto, system-ui, -apple-system, "Segoe UI", sans-serif;
    --yaac-bg: #f3f4f7;
    --yaac-surface: #ffffff;
    --yaac-surface-2: #f1f3f6;
    --yaac-surface-hover: #e8ebf0;
    --yaac-border: rgba(15, 23, 42, 0.1);
    --yaac-text: #111827;
    --yaac-muted: #6b7280;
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
    --yaac-bg: #0d0f14;
    --yaac-surface: #171a21;
    --yaac-surface-2: #1f232c;
    --yaac-surface-hover: #2a2f3a;
    --yaac-border: rgba(255, 255, 255, 0.08);
    --yaac-text: #e6e8ee;
    --yaac-muted: #8b93a3;
    --yaac-accent: #6366f1;
    --yaac-accent-2: #a855f7;
    --yaac-grid: rgba(255, 255, 255, 0.11);
    --yaac-shadow: rgba(0, 0, 0, 0.45);
    --yaac-block-shadow: rgba(0, 0, 0, 0.5);
    --yaac-toast: #2a2f3a;
    --yaac-bool: #60a5fa;
    --yaac-real: #fbbf24;
    --yaac-ok: #4ade80;
    --yaac-error: #f87171;
    color-scheme: dark;
  }
`;
var Us = Object.defineProperty, M = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, r; o >= 0; o--)
    (r = n[o]) && (i = r(t, e, i) || i);
  return i && Us(t, e, i), i;
};
const Ds = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert"
}, Rs = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" }, Ct = class Ct extends N {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.themeMode = Os(), this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    !this.api && this.hass && (this.api = new Fe(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Cs(this.themeMode, (s = (e = this.hass) == null ? void 0 : e.themes) == null ? void 0 : s.darkMode, !!((i = this.media) != null && i.matches)));
  }
  toggleTheme() {
    this.themeMode = Ps(this.themeMode), Ts(this.themeMode);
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
    (e = this.unsub) == null || e.call(this), this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var s;
      return (s = this.canvas) == null ? void 0 : s.fit();
    });
  }
  async open(t) {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    const e = await this.api.getPlan(t);
    this.setEditor(new ae(e, ee(this.catalog))), this.notify("");
  }
  newPlan() {
    const t = `plan_${Date.now().toString(36)}`;
    this.setEditor(new ae(Es(t, "Neuer Plan"), ee(this.catalog)));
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
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof ye)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden" : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((r) => r.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return b`
      <div class="toolbar">
        <div class="brand"><span class="logo">${A("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(r) => this.open(r.target.value)}>
            ${this.plans.map((r) => b`<option value=${r.id} ?selected=${r.id === e}>${r.name || r.id}</option>`)}
            ${t && !s ? b`<option selected value="">${t.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" @click=${() => this.newPlan()}>${A("file")}<span class="label">Neu</span></button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${!(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${A("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${!(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${A("redo")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${!(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${A("trash")}
          </button>
        </div>
        <span class="spacer"></span>
        ${t ? b`<span class="chip ${i}" title=${(s == null ? void 0 : s.error) ?? ""}><span class="led"></span>${Ds[i] ?? i}</span>
              <span class="chip count">${t.model.plan.blocks.length} Bausteine</span>` : ""}
        <button title=${Rs[this.themeMode]} @click=${() => this.toggleTheme()}>${A(o)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!t} @click=${() => this.save()}>
          ${A("save")}<span class="label">Speichern</span>${t != null && t.history.dirty ? b`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main" @keydown=${(r) => {
      (r.ctrlKey || r.metaKey) && r.key.toLowerCase() === "s" && (r.preventDefault(), this.save());
    }}>
        <yaac-library .catalog=${this.catalog}></yaac-library>
        <yaac-canvas .editor=${t}></yaac-canvas>
        ${this.message ? b`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Ct.styles = [
  zs,
  ht`
      :host { display: flex; flex-direction: column; height: 100%; color: var(--yaac-text);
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
      .main { display: flex; flex: 1; min-height: 0; position: relative; }
      yaac-canvas { flex: 1; }
      @media (max-width: 760px) {
        yaac-library { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `
];
let _ = Ct;
M([
  H({ attribute: !1 })
], _.prototype, "hass");
M([
  H({ type: Boolean })
], _.prototype, "narrow");
M([
  H({ attribute: !1 })
], _.prototype, "api");
M([
  q()
], _.prototype, "catalog");
M([
  q()
], _.prototype, "plans");
M([
  q()
], _.prototype, "editor");
M([
  q()
], _.prototype, "message");
M([
  q()
], _.prototype, "messageKind");
M([
  H({ attribute: !1 })
], _.prototype, "themeMode");
M([
  Ge("yaac-canvas")
], _.prototype, "canvas");
customElements.define("yaac-panel", _);
export {
  _ as YaacPanel
};
