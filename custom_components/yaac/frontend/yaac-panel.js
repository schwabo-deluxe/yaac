/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const tt = globalThis, $t = tt.ShadowRoot && (tt.ShadyCSS === void 0 || tt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, xt = Symbol(), Mt = /* @__PURE__ */ new WeakMap();
let se = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== xt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if ($t && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = Mt.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && Mt.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const ve = (o) => new se(typeof o == "string" ? o : o + "", void 0, xt), nt = (o, ...t) => {
  const e = o.length === 1 ? o[0] : t.reduce((s, i, r) => s + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + o[r + 1], o[0]);
  return new se(e, o, xt);
}, be = (o, t) => {
  if ($t) o.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), i = tt.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = e.cssText, o.appendChild(s);
  }
}, St = $t ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return ve(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: we, defineProperty: ke, getOwnPropertyDescriptor: _e, getOwnPropertyNames: Ae, getOwnPropertySymbols: Me, getPrototypeOf: Se } = Object, E = globalThis, Et = E.trustedTypes, Ee = Et ? Et.emptyScript : "", ct = E.reactiveElementPolyfillSupport, q = (o, t) => o, st = { toAttribute(o, t) {
  switch (t) {
    case Boolean:
      o = o ? Ee : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, t) {
  let e = o;
  switch (t) {
    case Boolean:
      e = o !== null;
      break;
    case Number:
      e = o === null ? null : Number(o);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(o);
      } catch {
        e = null;
      }
  }
  return e;
} }, vt = (o, t) => !we(o, t), Ct = { attribute: !0, type: String, converter: st, reflect: !1, useDefault: !1, hasChanged: vt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), E.litPropertyMetadata ?? (E.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let H = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Ct) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(t, s, e);
      i !== void 0 && ke(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: i, set: r } = _e(this.prototype, t) ?? { get() {
      return this[e];
    }, set(n) {
      this[e] = n;
    } };
    return { get: i, set(n) {
      const c = i == null ? void 0 : i.call(this);
      r == null || r.call(this, n), this.requestUpdate(t, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Ct;
  }
  static _$Ei() {
    if (this.hasOwnProperty(q("elementProperties"))) return;
    const t = Se(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(q("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(q("properties"))) {
      const e = this.properties, s = [...Ae(e), ...Me(e)];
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
      for (const i of s) e.unshift(St(i));
    } else t !== void 0 && e.push(St(t));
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
    return be(t, this.constructor.elementStyles), t;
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
      const n = (((r = s.converter) == null ? void 0 : r.toAttribute) !== void 0 ? s.converter : st).toAttribute(e, s.type);
      this._$Em = t, n == null ? this.removeAttribute(i) : this.setAttribute(i, n), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var r, n;
    const s = this.constructor, i = s._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const c = s.getPropertyOptions(i), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((r = c.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? c.converter : st;
      this._$Em = i;
      const h = a.fromAttribute(e, c.type);
      this[i] = h ?? ((n = this._$Ej) == null ? void 0 : n.get(i)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, i = !1, r) {
    var n;
    if (t !== void 0) {
      const c = this.constructor;
      if (i === !1 && (r = this[t]), s ?? (s = c.getPropertyOptions(t)), !((s.hasChanged ?? vt)(r, e) || s.useDefault && s.reflect && r === ((n = this._$Ej) == null ? void 0 : n.get(t)) && !this.hasAttribute(c._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: i, wrapped: r }, n) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, n ?? e ?? this[t]), r !== !0 || n !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), i === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
        for (const [r, n] of this._$Ep) this[r] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, n] of i) {
        const { wrapped: c } = n, a = this[r];
        c !== !0 || this._$AL.has(r) || a === void 0 || this.C(r, void 0, n, a);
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
H.elementStyles = [], H.shadowRootOptions = { mode: "open" }, H[q("elementProperties")] = /* @__PURE__ */ new Map(), H[q("finalized")] = /* @__PURE__ */ new Map(), ct == null || ct({ ReactiveElement: H }), (E.reactiveElementVersions ?? (E.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const V = globalThis, Pt = (o) => o, it = V.trustedTypes, Ot = it ? it.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, ie = "$lit$", M = `lit$${Math.random().toFixed(9).slice(2)}$`, oe = "?" + M, Ce = `<${oe}>`, R = document, Z = () => R.createComment(""), F = (o) => o === null || typeof o != "object" && typeof o != "function", bt = Array.isArray, Pe = (o) => bt(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", lt = `[ 	
\f\r]`, W = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Tt = /-->/g, Ut = />/g, P = RegExp(`>|${lt}(?:([^\\s"'>=/]+)(${lt}*=${lt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), zt = /'/g, Rt = /"/g, re = /^(?:script|style|textarea|title)$/i, ne = (o) => (t, ...e) => ({ _$litType$: o, strings: t, values: e }), $ = ne(1), v = ne(2), _ = Symbol.for("lit-noChange"), y = Symbol.for("lit-nothing"), Dt = /* @__PURE__ */ new WeakMap(), T = R.createTreeWalker(R, 129);
function ae(o, t) {
  if (!bt(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ot !== void 0 ? Ot.createHTML(t) : t;
}
const Oe = (o, t) => {
  const e = o.length - 1, s = [];
  let i, r = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", n = W;
  for (let c = 0; c < e; c++) {
    const a = o[c];
    let h, d, l = -1, u = 0;
    for (; u < a.length && (n.lastIndex = u, d = n.exec(a), d !== null); ) u = n.lastIndex, n === W ? d[1] === "!--" ? n = Tt : d[1] !== void 0 ? n = Ut : d[2] !== void 0 ? (re.test(d[2]) && (i = RegExp("</" + d[2], "g")), n = P) : d[3] !== void 0 && (n = P) : n === P ? d[0] === ">" ? (n = i ?? W, l = -1) : d[1] === void 0 ? l = -2 : (l = n.lastIndex - d[2].length, h = d[1], n = d[3] === void 0 ? P : d[3] === '"' ? Rt : zt) : n === Rt || n === zt ? n = P : n === Tt || n === Ut ? n = W : (n = P, i = void 0);
    const p = n === P && o[c + 1].startsWith("/>") ? " " : "";
    r += n === W ? a + Ce : l >= 0 ? (s.push(h), a.slice(0, l) + ie + a.slice(l) + M + p) : a + M + (l === -2 ? c : p);
  }
  return [ae(o, r + (o[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class J {
  constructor({ strings: t, _$litType$: e }, s) {
    let i;
    this.parts = [];
    let r = 0, n = 0;
    const c = t.length - 1, a = this.parts, [h, d] = Oe(t, e);
    if (this.el = J.createElement(h, s), T.currentNode = this.el.content, e === 2 || e === 3) {
      const l = this.el.content.firstChild;
      l.replaceWith(...l.childNodes);
    }
    for (; (i = T.nextNode()) !== null && a.length < c; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const l of i.getAttributeNames()) if (l.endsWith(ie)) {
          const u = d[n++], p = i.getAttribute(l).split(M), f = /([.?@])?(.*)/.exec(u);
          a.push({ type: 1, index: r, name: f[2], strings: p, ctor: f[1] === "." ? Ue : f[1] === "?" ? ze : f[1] === "@" ? Re : at }), i.removeAttribute(l);
        } else l.startsWith(M) && (a.push({ type: 6, index: r }), i.removeAttribute(l));
        if (re.test(i.tagName)) {
          const l = i.textContent.split(M), u = l.length - 1;
          if (u > 0) {
            i.textContent = it ? it.emptyScript : "";
            for (let p = 0; p < u; p++) i.append(l[p], Z()), T.nextNode(), a.push({ type: 2, index: ++r });
            i.append(l[u], Z());
          }
        }
      } else if (i.nodeType === 8) if (i.data === oe) a.push({ type: 2, index: r });
      else {
        let l = -1;
        for (; (l = i.data.indexOf(M, l + 1)) !== -1; ) a.push({ type: 7, index: r }), l += M.length - 1;
      }
      r++;
    }
  }
  static createElement(t, e) {
    const s = R.createElement("template");
    return s.innerHTML = t, s;
  }
}
function I(o, t, e = o, s) {
  var n, c;
  if (t === _) return t;
  let i = s !== void 0 ? (n = e._$Co) == null ? void 0 : n[s] : e._$Cl;
  const r = F(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== r && ((c = i == null ? void 0 : i._$AO) == null || c.call(i, !1), r === void 0 ? i = void 0 : (i = new r(o), i._$AT(o, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = i : e._$Cl = i), i !== void 0 && (t = I(o, i._$AS(o, t.values), i, s)), t;
}
let Te = class {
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
    const { el: { content: e }, parts: s } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? R).importNode(e, !0);
    T.currentNode = i;
    let r = T.nextNode(), n = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (n === a.index) {
        let h;
        a.type === 2 ? h = new B(r, r.nextSibling, this, t) : a.type === 1 ? h = new a.ctor(r, a.name, a.strings, this, t) : a.type === 6 && (h = new De(r, this, t)), this._$AV.push(h), a = s[++c];
      }
      n !== (a == null ? void 0 : a.index) && (r = T.nextNode(), n++);
    }
    return T.currentNode = R, i;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class B {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, i) {
    this.type = 2, this._$AH = y, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    t = I(this, t, e), F(t) ? t === y || t == null || t === "" ? (this._$AH !== y && this._$AR(), this._$AH = y) : t !== this._$AH && t !== _ && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Pe(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== y && F(this._$AH) ? this._$AA.nextSibling.data = t : this.T(R.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var r;
    const { values: e, _$litType$: s } = t, i = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = J.createElement(ae(s.h, s.h[0]), this.options)), s);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === i) this._$AH.p(e);
    else {
      const n = new Te(i, this), c = n.u(this.options);
      n.p(e), this.T(c), this._$AH = n;
    }
  }
  _$AC(t) {
    let e = Dt.get(t.strings);
    return e === void 0 && Dt.set(t.strings, e = new J(t)), e;
  }
  k(t) {
    bt(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, i = 0;
    for (const r of t) i === e.length ? e.push(s = new B(this.O(Z()), this.O(Z()), this, this.options)) : s = e[i], s._$AI(r), i++;
    i < e.length && (this._$AR(s && s._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = Pt(t).nextSibling;
      Pt(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class at {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, i, r) {
    this.type = 1, this._$AH = y, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = r, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = y;
  }
  _$AI(t, e = this, s, i) {
    const r = this.strings;
    let n = !1;
    if (r === void 0) t = I(this, t, e, 0), n = !F(t) || t !== this._$AH && t !== _, n && (this._$AH = t);
    else {
      const c = t;
      let a, h;
      for (t = r[0], a = 0; a < r.length - 1; a++) h = I(this, c[s + a], e, a), h === _ && (h = this._$AH[a]), n || (n = !F(h) || h !== this._$AH[a]), h === y ? t = y : t !== y && (t += (h ?? "") + r[a + 1]), this._$AH[a] = h;
    }
    n && !i && this.j(t);
  }
  j(t) {
    t === y ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Ue extends at {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === y ? void 0 : t;
  }
}
class ze extends at {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== y);
  }
}
class Re extends at {
  constructor(t, e, s, i, r) {
    super(t, e, s, i, r), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = I(this, t, e, 0) ?? y) === _) return;
    const s = this._$AH, i = t === y && s !== y || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, r = t !== y && (s === y || i);
    i && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class De {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    I(this, t);
  }
}
const Ne = { I: B }, ht = V.litHtmlPolyfillSupport;
ht == null || ht(J, B), (V.litHtmlVersions ?? (V.litHtmlVersions = [])).push("3.3.3");
const He = (o, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = s._$litPart$;
  if (i === void 0) {
    const r = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = i = new B(t.insertBefore(Z(), r), r, void 0, e ?? {});
  }
  return i._$AI(o), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const U = globalThis;
let z = class extends H {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = He(e, this.renderRoot, this.renderOptions);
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
    return _;
  }
};
var ee;
z._$litElement$ = !0, z.finalized = !0, (ee = U.litElementHydrateSupport) == null || ee.call(U, { LitElement: z });
const dt = U.litElementPolyfillSupport;
dt == null || dt({ LitElement: z });
(U.litElementVersions ?? (U.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Le = { attribute: !0, type: String, converter: st, reflect: !1, hasChanged: vt }, Ie = (o = Le, t, e) => {
  const { kind: s, metadata: i } = e;
  let r = globalThis.litPropertyMetadata.get(i);
  if (r === void 0 && globalThis.litPropertyMetadata.set(i, r = /* @__PURE__ */ new Map()), s === "setter" && ((o = Object.create(o)).wrapped = !0), r.set(e.name, o), s === "accessor") {
    const { name: n } = e;
    return { set(c) {
      const a = t.get.call(this);
      t.set.call(this, c), this.requestUpdate(n, a, o, !0, c);
    }, init(c) {
      return c !== void 0 && this.C(n, void 0, o, c), c;
    } };
  }
  if (s === "setter") {
    const { name: n } = e;
    return function(c) {
      const a = this[n];
      t.call(this, c), this.requestUpdate(n, a, o, !0, c);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function N(o) {
  return (t, e) => typeof e == "object" ? Ie(o, t, e) : ((s, i, r) => {
    const n = i.hasOwnProperty(r);
    return i.constructor.createProperty(r, s), n ? Object.getOwnPropertyDescriptor(i, r) : void 0;
  })(o, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function j(o) {
  return N({ ...o, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Be = (o, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(o, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function je(o, t) {
  return (e, s, i) => {
    const r = (n) => {
      var c;
      return ((c = n.renderRoot) == null ? void 0 : c.querySelector(o)) ?? null;
    };
    return Be(e, s, { get() {
      return r(this);
    } });
  };
}
class ce extends Error {
  constructor(t, e, s = []) {
    super(e), this.code = t, this.errors = s;
  }
}
class We {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new ce(s.code ?? "unknown", s.message ?? String(e), s.errors ?? []);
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
const Ke = { CHILD: 2 }, le = (o) => (...t) => ({ _$litDirective$: o, values: t });
let he = class {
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
const qe = {}, Nt = le(class extends he {
  constructor() {
    super(...arguments), this.ot = qe;
  }
  render(o, t) {
    return t();
  }
  update(o, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return _;
    } else if (this.ot === t) return _;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Ve } = Ne, Ht = (o) => o, Lt = () => document.createComment(""), K = (o, t, e) => {
  var r;
  const s = o._$AA.parentNode, i = t === void 0 ? o._$AB : t._$AA;
  if (e === void 0) {
    const n = s.insertBefore(Lt(), i), c = s.insertBefore(Lt(), i);
    e = new Ve(n, c, o, o.options);
  } else {
    const n = e._$AB.nextSibling, c = e._$AM, a = c !== o;
    if (a) {
      let h;
      (r = e._$AQ) == null || r.call(e, o), e._$AM = o, e._$AP !== void 0 && (h = o._$AU) !== c._$AU && e._$AP(h);
    }
    if (n !== i || a) {
      let h = e._$AA;
      for (; h !== n; ) {
        const d = Ht(h).nextSibling;
        Ht(s).insertBefore(h, i), h = d;
      }
    }
  }
  return e;
}, O = (o, t, e = o) => (o._$AI(t, e), o), Ge = {}, Ze = (o, t = Ge) => o._$AH = t, Fe = (o) => o._$AH, pt = (o) => {
  o._$AR(), o._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const It = (o, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(o[i], i);
  return s;
}, Bt = le(class extends he {
  constructor(o) {
    if (super(o), o.type !== Ke.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(o, t, e) {
    let s;
    e === void 0 ? e = t : t !== void 0 && (s = t);
    const i = [], r = [];
    let n = 0;
    for (const c of o) i[n] = s ? s(c, n) : n, r[n] = e(c, n), n++;
    return { values: r, keys: i };
  }
  render(o, t, e) {
    return this.dt(o, t, e).values;
  }
  update(o, [t, e, s]) {
    const i = Fe(o), { values: r, keys: n } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = n, r;
    const c = this.ut ?? (this.ut = []), a = [];
    let h, d, l = 0, u = i.length - 1, p = 0, f = r.length - 1;
    for (; l <= u && p <= f; ) if (i[l] === null) l++;
    else if (i[u] === null) u--;
    else if (c[l] === n[p]) a[p] = O(i[l], r[p]), l++, p++;
    else if (c[u] === n[f]) a[f] = O(i[u], r[f]), u--, f--;
    else if (c[l] === n[f]) a[f] = O(i[l], r[f]), K(o, a[f + 1], i[l]), l++, f--;
    else if (c[u] === n[p]) a[p] = O(i[u], r[p]), K(o, i[l], i[u]), u--, p++;
    else if (h === void 0 && (h = It(n, p, f), d = It(c, l, u)), h.has(c[l])) if (h.has(c[u])) {
      const g = d.get(n[p]), A = g !== void 0 ? i[g] : null;
      if (A === null) {
        const Q = K(o, i[l]);
        O(Q, r[p]), a[p] = Q;
      } else a[p] = O(A, r[p]), K(o, i[l], A), i[g] = null;
      p++;
    } else pt(i[u]), u--;
    else pt(i[l]), l++;
    for (; p <= f; ) {
      const g = K(o, a[f + 1]);
      O(g, r[p]), a[p++] = g;
    }
    for (; l <= u; ) {
      const g = i[l++];
      g !== null && pt(g);
    }
    return this.ut = n, Ze(o, a), _;
  }
}), m = 10, D = 20, S = 20, jt = 80;
function L(o, t = m) {
  return Math.round(o / t) * t;
}
function wt(o) {
  if (!o) return { w: jt, h: D + S };
  const t = Math.max(Object.keys(o.inputs).length, Object.keys(o.outputs).length, 1), e = Math.max(0, ...Object.keys(o.inputs).map((i) => i.length)) + Math.max(0, ...Object.keys(o.outputs).map((i) => i.length));
  return { w: Math.max(jt, L(e * 7 + 30, m * 2)), h: D + t * S };
}
function Wt(o, t) {
  const { w: e, h: s } = wt(t);
  return { x: o.x, y: o.y, w: e, h: s };
}
function G(o, t) {
  if (!t) return [];
  const { w: e } = wt(t), s = [];
  return Object.keys(t.inputs).forEach(
    (i, r) => s.push({ name: i, x: o.x, y: o.y + D + r * S + S / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, r) => s.push({ name: i, x: o.x + e, y: o.y + D + r * S + S / 2, dir: "out" })
  ), s;
}
function de(o, t, e = 15) {
  if (t.x >= o.x + 2 * e) {
    const i = L((o.x + t.x) / 2);
    return [o, { x: i, y: o.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((o.y + t.y) / 2);
  return [o, { x: o.x + e, y: o.y }, { x: o.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function Kt(o, t) {
  const e = Math.round(t.c);
  (o.get(e) ?? o.set(e, []).get(e)).push(t);
}
function qt(o, t, e, s, i) {
  const r = o.get(Math.round(t));
  return !!(r != null && r.some((n) => n.net !== i && n.lo < s - 0.5 && e < n.hi - 0.5));
}
function Je(o, t = 15) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = [0, m, -m, 2 * m, -2 * m, 3 * m, -3 * m, 4 * m, -4 * m];
  return o.map(({ a: r, b: n, net: c }) => {
    const a = pe(de(r, n, t));
    if (a.length === 4 && a[1].x === a[2].x) {
      const h = Math.min(a[1].y, a[2].y), d = Math.max(a[1].y, a[2].y), l = a[1].x, u = i.map((p) => l + p).find(
        (p) => p > r.x + t / 2 && p < n.x - t / 2 && !qt(e, p, h, d, c)
      );
      u !== void 0 && (a[1] = { x: u, y: a[1].y }, a[2] = { x: u, y: a[2].y });
    } else if (a.length === 6) {
      const h = Math.min(a[2].x, a[3].x), d = Math.max(a[2].x, a[3].x), l = a[2].y, u = i.map((p) => l + p).find((p) => !qt(s, p, h, d, c));
      u !== void 0 && (a[2] = { x: a[2].x, y: u }, a[3] = { x: a[3].x, y: u });
    }
    for (let h = 0; h < a.length - 1; h++) {
      const [d, l] = [a[h], a[h + 1]];
      d.x === l.x ? Kt(e, { c: d.x, lo: Math.min(d.y, l.y), hi: Math.max(d.y, l.y), net: c }) : Kt(s, { c: d.y, lo: Math.min(d.x, l.x), hi: Math.max(d.x, l.x), net: c });
    }
    return a;
  });
}
function pe(o) {
  return o.filter((t, e) => e === 0 || t.x !== o[e - 1].x || t.y !== o[e - 1].y);
}
const ue = 5, fe = 6;
function Xe(o, t = ue, e = fe) {
  const s = [], i = (r) => {
    let n = 0, c = s.length;
    for (; n < c; ) {
      const a = n + c >> 1;
      s[a].x <= r ? n = a + 1 : c = a;
    }
    return n;
  };
  for (const { pts: r, net: n } of o)
    for (let c = 0; c < r.length - 1; c++) {
      const [a, h] = [r[c], r[c + 1]];
      a.x === h.x && s.push({ x: a.x, y1: Math.min(a.y, h.y), y2: Math.max(a.y, h.y), net: n });
    }
  return s.sort((r, n) => r.x - n.x), o.map(
    ({ pts: r, net: n }) => r.slice(0, -1).map((c, a) => {
      const h = r[a + 1];
      if (c.y !== h.y) return [];
      const d = Math.min(c.x, h.x) + e + t, l = Math.max(c.x, h.x) - e - t, u = [];
      for (let p = i(d); p < s.length && s[p].x < l; p++) {
        const f = s[p];
        f.net !== n && c.y > f.y1 + 1 && c.y < f.y2 - 1 && u.push(f.x);
      }
      return u.sort((p, f) => h.x > c.x ? p - f : f - p), u.filter((p, f) => f === 0 || Math.abs(p - u[f - 1]) > 2 * t);
    })
  );
}
function Vt(o, t = fe, e, s = ue) {
  const i = pe(o);
  if (i.length < 2) return "";
  let r = `M${i[0].x} ${i[0].y}`;
  const n = (a) => {
    const h = e == null ? void 0 : e[a];
    if (!(h != null && h.length)) return;
    const [d, l] = [i[a], i[a + 1]], u = Math.sign(l.x - d.x);
    for (const p of h) r += `L${p - u * s} ${d.y}A${s} ${s} 0 0 ${u > 0 ? 1 : 0} ${p + u * s} ${d.y}`;
  };
  for (let a = 1; a < i.length - 1; a++) {
    n(a - 1);
    const [h, d, l] = [i[a - 1], i[a], i[a + 1]], u = Math.hypot(d.x - h.x, d.y - h.y), p = Math.hypot(l.x - d.x, l.y - d.y), f = Math.min(t, u / 2, p / 2);
    if (f <= 0 || h.x === d.x && d.x === l.x || h.y === d.y && d.y === l.y) {
      r += `L${d.x} ${d.y}`;
      continue;
    }
    const g = d.x - Math.sign(d.x - h.x) * f, A = d.y - Math.sign(d.y - h.y) * f, Q = d.x + Math.sign(l.x - d.x) * f, xe = d.y + Math.sign(l.y - d.y) * f;
    r += `L${g} ${A}Q${d.x} ${d.y} ${Q} ${xe}`;
  }
  n(i.length - 2);
  const c = i[i.length - 1];
  return `${r}L${c.x} ${c.y}`;
}
function Gt(o, t, e, s) {
  return { x: Math.min(o, e), y: Math.min(t, s), w: Math.abs(e - o), h: Math.abs(s - t) };
}
function Qe(o, t) {
  return o.x < t.x + t.w && t.x < o.x + o.w && o.y < t.y + t.h && t.y < o.y + o.h;
}
const x = 8, Y = 3.5;
function Ye(o) {
  const t = o.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = o.params.value;
  return e == null ? "" : String(e);
}
function ts(o) {
  return `M0 ${D}V${x}a${x} ${x} 0 0 1 ${x} -${x}H${o - x}a${x} ${x} 0 0 1 ${x} ${x}V${D}Z`;
}
function Zt(o, t, e) {
  const { w: s, h: i } = wt(t), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", n = Object.entries((t == null ? void 0 : t.inputs) ?? {}), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), a = new Set(o.neg ?? []), h = Ye(o), d = t ? `${t.title} (${o.type})
${t.desc}` : `Unbekannter Typ ${o.type}`, l = (u) => D + u * S + S / 2;
  return v`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"}" data-id=${o.id}
       transform="translate(${o.x} ${o.y})">
      <title>${d}</title>
      ${e ? v`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${i + 8} rx=${x + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${i} rx=${x}></rect>
      <rect class="body" width=${s} height=${i} rx=${x}></rect>
      <path class="header" d=${ts(s)} fill=${r}></path>
      <text class="symbol" x=${s / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? o.type}</text>
      <text class="id" x="2" y="-5">${o.id}</text>
      ${h ? v`<text class="sub" x=${s / 2} y=${i + 13}>${h}</text>` : ""}
      ${n.map(
    ([u, p], f) => v`
          <g class="port in ${p}" data-port=${u} data-dir="in">
            <title>${u} (${p}): ${(t == null ? void 0 : t.port_desc[u]) ?? ""}${p === "BOOL" ? `
Doppelklick: negieren` : ""}</title>
            <circle class="hit" cx="0" cy=${l(f)} r="8"></circle>
            ${a.has(u) ? v`<circle class="neg" cx=${-Y - 1} cy=${l(f)} r=${Y + 0.5}></circle>` : v`<circle class="dot" cx="0" cy=${l(f)} r=${Y}></circle>`}
            <text x="8" y=${l(f) + 3.5}>${u}</text>
          </g>`
  )}
      ${c.map(
    ([u, p], f) => v`
          <g class="port out ${p}" data-port=${u} data-dir="out">
            <title>${u} (${p}): ${(t == null ? void 0 : t.port_desc[u]) ?? ""}</title>
            <circle class="hit" cx=${s} cy=${l(f)} r="8"></circle>
            <circle class="dot" cx=${s} cy=${l(f)} r=${Y}></circle>
            <text x=${s - 8} y=${l(f) + 3.5} text-anchor="end">${u}</text>
          </g>`
  )}
    </g>`;
}
function Ft(o) {
  return new Map(o.map((t) => [t.type, t]));
}
class es {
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
    const s = t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((n) => n.id), ...e]);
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
    return this.plan.blocks.filter((e) => Qe(t, Wt(e, this.catalog.get(e.type)))).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((c) => t.has(c.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, r = -1 / 0, n = -1 / 0;
    for (const c of e) {
      const a = Wt(c, this.catalog.get(c.type));
      s = Math.min(s, a.x), i = Math.min(i, a.y), r = Math.max(r, a.x + a.w), n = Math.max(n, a.y + a.h);
    }
    return { x: s, y: i, w: r - s, h: n - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
class ye {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = "Bausteine hinzufügen";
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => C(i, s)));
  }
}
class ss {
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
class Jt {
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
function C(o, t) {
  return o.from[0] === t.from[0] && o.from[1] === t.from[1] && o.to[0] === t.to[0] && o.to[1] === t.to[1];
}
class is {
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
function os(o, t) {
  return o === t || o === "INT" && t === "REAL";
}
function ot(o, t, e, s) {
  const i = o.block(t), r = i && o.catalog.get(i.type);
  return s === "in" ? r == null ? void 0 : r.inputs[e] : r == null ? void 0 : r.outputs[e];
}
function yt(o) {
  return `${o.from[0]}.${o.from[1]}>${o.to[0]}.${o.to[1]}`;
}
function ge(o, t, e) {
  return o.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function rs(o, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const c of o.plan.wires)
    c.delay || s && C(c, s) || (i.get(c.from[0]) ?? i.set(c.from[0], []).get(c.from[0])).push(c.to[0]);
  const r = /* @__PURE__ */ new Set(), n = [e];
  for (; n.length; ) {
    const c = n.pop();
    if (c === t) return !0;
    r.has(c) || (r.add(c), n.push(...i.get(c) ?? []));
  }
  return !1;
}
function ut(o, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? "Zwei Eingänge" : "Zwei Ausgänge" };
  const [i, r] = t.dir === "out" ? [t, e] : [e, t], n = ot(o, i.id, i.name, "out"), c = ot(o, r.id, r.name, "in");
  if (!n || !c) return { ok: !1, reason: "Unbekannter Anschluss" };
  if (!os(n, c)) return { ok: !1, reason: `${n} → ${c} braucht einen Umwandlungsbaustein` };
  const a = { from: [i.id, i.name], to: [r.id, r.name] }, h = ge(o, r.id, r.name), d = h && !(s && C(h, s)) ? h : void 0;
  return d && C(d, a) ? { ok: !1, reason: "Bereits verbunden" } : (rs(o, i.id, r.id, d ?? s) && (a.delay = !0), { ok: !0, wire: a, replaces: d });
}
function ns(o, t, e, s) {
  let i = null, r = e;
  for (const n of o.plan.blocks)
    for (const c of G(n, o.catalog.get(n.type))) {
      if (c.dir !== s) continue;
      const a = Math.hypot(c.x - t.x, c.y - t.y);
      a <= r && (r = a, i = { ...c, id: n.id });
    }
  return i;
}
class ft {
  constructor(t, e, s = "Drähte ändern") {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => C(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => C(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => C(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class as {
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
class cs {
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
const ls = {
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
function w(o, t = 18) {
  return v`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${ls[o] ?? ""}></path></svg>`;
}
var hs = Object.defineProperty, ds = (o, t, e, s) => {
  for (var i = void 0, r = o.length - 1, n; r >= 0; r--)
    (n = o[r]) && (i = n(t, e, i) || i);
  return i && hs(t, e, i), i;
};
const gt = "application/x-yaac-block", kt = class kt extends z {
  constructor() {
    super(...arguments), this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.lastPortClick = null, this.onPointerDown = (t) => {
      var i;
      if (!this.editor || this.pointerId !== null || t.button !== 0 && t.button !== 1) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = this.targetOf(t);
      if (e.kind === "port" && e.dir === "in" && t.button === 0) {
        const r = e.id + "." + e.port, n = performance.now();
        if (((i = this.lastPortClick) == null ? void 0 : i.key) === r && n - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.editor.toggleNegation(e.id, e.port);
          return;
        }
        this.lastPortClick = { key: r, t: n };
      }
      const s = t.button === 1 || this.spaceDown;
      this.classList.toggle("panning", s), this.editor.pointerDown(e, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, pan: s });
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
      (e = t.dataTransfer) != null && e.types.includes(gt) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(gt);
      !e || !this.editor || (t.preventDefault(), this.editor.addBlock(e, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var n, c;
      const e = this.editor;
      if (!e) return;
      const s = t.ctrlKey || t.metaKey, i = t.key.toLowerCase();
      let r = !0;
      if (t.key === " ")
        this.spaceDown = !0, this.classList.add("space");
      else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
      else if (t.key === "Escape")
        e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
      else if (s && i === "z" && !t.shiftKey) e.undo();
      else if (s && (i === "y" || i === "z" && t.shiftKey)) e.redo();
      else if (s && i === "a") e.selectAll();
      else if (s && (i === "c" || i === "x")) {
        const a = i === "c" ? e.copySelection() : e.cutSelection();
        a && ((n = navigator.clipboard) == null || n.writeText(JSON.stringify(a)).catch(() => {
        })), this.memo = a ? JSON.stringify(a) : this.memo;
      } else if (s && i === "v") {
        const a = this.memo;
        (((c = navigator.clipboard) == null ? void 0 : c.readText()) ?? Promise.reject()).then((h) => e.paste(h) || (a ? e.paste(a) : !1)).catch(() => a && e.paste(a));
      } else if (t.key.startsWith("Arrow") && !s) {
        const a = t.shiftKey ? 5 : 1, h = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
        e.nudge(h[0] * a, h[1] * a);
      } else i === "f" && !s ? this.fit() : r = !1;
      r && t.preventDefault();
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
  renderWires(t, e, s) {
    var d;
    const i = this.editor, r = (l, u, p) => {
      const f = t.get(l);
      if (!f) return null;
      const g = e && e.ids.has(l) ? { ...f, x: f.x + e.dx, y: f.y + e.dy } : f;
      return G(g, i.model.catalog.get(f.type)).find((A) => A.name === u && A.dir === p) ?? null;
    }, n = [];
    for (const l of i.model.plan.wires) {
      if (s && C(l, s)) continue;
      const u = r(l.from[0], l.from[1], "out"), p = r(l.to[0], l.to[1], "in");
      if (!u || !p) continue;
      const f = ((d = i.model.catalog.get(t.get(l.from[0]).type)) == null ? void 0 : d.outputs[l.from[1]]) ?? "", g = `${l.from[0]}.${l.from[1]}`;
      n.push({ a: u, b: p, net: g, type: f, key: yt(l), delay: !!l.delay });
    }
    const c = Je(n), a = n.map((l, u) => ({ ...l, pts: c[u] })), h = Xe(a);
    return Bt(
      a,
      (l) => l.key,
      (l, u) => {
        const p = Vt(l.pts, void 0, h[u]), f = i.wireSelection.has(l.key);
        return v`<g class="wire-g ${l.type} ${f ? "selected" : ""} ${l.delay ? "delay" : ""}" data-wire=${l.key}>
          <title>${l.key.replace(">", " → ")}${l.delay ? " (Rückkopplung, 1 Takt verzögert)" : ""}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    );
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? de(t.a, t.b) : [t.a, t.b];
    return v`
      <g class="targets">
        ${t.targets.map(
      (i) => v`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${Vt(s)}></path>`;
  }
  render() {
    const t = this.editor;
    if (!t) return $``;
    const e = t.viewport, s = t.dragOffset, i = t.marquee, r = m * 2 * e.scale, n = t.selection.list().join(","), c = t.wireSelection.list().join(","), a = t.detachedWire, h = t.wirePreview, d = new Map(t.model.plan.blocks.map((l) => [l.id, l]));
    return $`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(l) => l.preventDefault()}>
        <defs>
          <pattern id="grid" width=${r} height=${r} patternUnits="userSpaceOnUse"
                   x=${(e.x % r + r) % r} y=${(e.y % r + r) % r}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="wires">
            ${Nt(
      [t.model.version, s == null ? void 0 : s.dx, s == null ? void 0 : s.dy, s && n, c, a],
      () => this.renderWires(d, s, a)
    )}
          </g>
          <g class="blocks">
            ${Nt(
      [t.model.version, n],
      () => Bt(
        t.model.plan.blocks,
        (l) => l.id,
        (l) => Zt(l, t.model.catalog.get(l.type), t.selection.has(l.id))
      )
    )}
          </g>
          ${s ? v`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.model.plan.blocks.filter((l) => s.ids.has(l.id)).map((l) => Zt(l, t.model.catalog.get(l.type), !0))}
              </g>` : ""}
          ${h ? this.renderPreview(h, e.scale) : ""}
          ${i ? v`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.model.plan.blocks.length ? "" : $`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      ${t.hint ? $`<div class="hint">${t.hint}</div>` : ""}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${w("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${w("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${w("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
kt.styles = nt`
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
let rt = kt;
ds([
  N({ attribute: !1 })
], rt.prototype, "editor");
customElements.define("yaac-canvas", rt);
var ps = Object.defineProperty, me = (o, t, e, s) => {
  for (var i = void 0, r = o.length - 1, n; r >= 0; r--)
    (n = o[r]) && (i = n(t, e, i) || i);
  return i && ps(t, e, i), i;
};
const mt = {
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
function us(o, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(mt)) s.set(i, []);
  for (const i of o) {
    const r = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${mt[i.category] ?? ""}`;
    e && !r.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const _t = class _t extends z {
  constructor() {
    super(...arguments), this.catalog = [], this.filter = "";
  }
  render() {
    const t = us(this.catalog, this.filter);
    return $`
      <label class="search">
        ${w("search", 16)}
        <input type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(e) => this.filter = e.target.value} />
      </label>
      <div class="list">
        ${t.length ? "" : $`<div class="none">Nichts gefunden</div>`}
        ${t.map(
      ([e, s]) => $`
            <h4>${mt[e] ?? e}<span>${s.length}</span></h4>
            ${s.map(
        (i) => $`
                <div class="item" draggable="true" title=${`${i.title} (${i.type})
${i.desc}`}
                     @dragstart=${(r) => {
          r.dataTransfer.setData(gt, i.type), r.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${i.color}">${i.symbol}</span>
                  <span class="text"><span class="name">${i.title || i.type}</span><span class="type">${i.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
_t.styles = nt`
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
let X = _t;
me([
  N({ attribute: !1 })
], X.prototype, "catalog");
me([
  j()
], X.prototype, "filter");
customElements.define("yaac-library", X);
function fs(o, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(o.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(o.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function ys(o) {
  try {
    const t = JSON.parse(o);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function gs(o, t, e, s) {
  const i = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), n = t.blocks.filter((h) => o.catalog.has(h.type)).map((h) => {
    const d = o.newId(h.type, i);
    return i.add(d), r.set(h.id, d), { ...structuredClone(h), id: d, x: h.x + e, y: h.y + s };
  }), c = t.wires.filter((h) => r.has(h.from[0]) && r.has(h.to[0])).map((h) => ({ ...h, from: [r.get(h.from[0]), h.from[1]], to: [r.get(h.to[0]), h.to[1]] })), a = new ye(n, c);
  return a.label = "Einfügen", a;
}
class Xt {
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
const Qt = 0.2, Yt = 4;
class ms {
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
    this.scale = Math.min(Yt, Math.max(Qt, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, i = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = i - t.x, this.y = i - t.y, this.scale = 1;
      return;
    }
    const r = Math.min((e - 2 * i) / t.w, (s - 2 * i) / t.h);
    this.scale = Math.min(Yt, Math.max(Qt, Math.min(r, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const $s = 14, xs = 2 * m;
class te {
  constructor(t, e) {
    this.selection = new Xt(), this.wireSelection = new Xt(), this.hint = "", this.viewport = new ms(), this.gesture = { kind: "none" }, this.pasteCount = 0, this.listeners = /* @__PURE__ */ new Set(), this.model = new es(t, e), this.history = new is(this.model), this.model.onChange(() => {
      this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(yt)), this.emit();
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
    return Gt(e.x, e.y, s.x, s.y);
  }
  /** Wire hidden while it is being re-routed. */
  get detachedWire() {
    const t = this.gesture;
    return t.kind === "wire" && t.moved && t.detached ? t.detached : null;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? ut(this.model, t.fixed, e, t.detached) : null;
    return {
      a: t.fixed,
      b: e ?? this.viewport.toWorld(t.cursor),
      type: ot(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out";
    return ns(this.model, this.viewport.toWorld(t.cursor), $s / this.viewport.scale, e);
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.model.plan.blocks)
      for (const r of G(i, this.model.catalog.get(i.type))) {
        if (r.dir !== e) continue;
        const n = { ...r, id: i.id };
        s.push({ ...n, ok: ut(this.model, t.fixed, n, t.detached).ok });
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
      i || this.selection.clear(), this.wireSelection.click(t.key, i), this.emit();
      return;
    }
    i || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, i), this.selection.has(t.id) && (this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: this.selection.list() })) : (i || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: i }), this.emit();
  }
  pointerMove(t) {
    const e = this.gesture;
    if (e.kind === "pan")
      this.viewport.pan(t.x - e.last.x, t.y - e.last.y), e.last = t;
    else if (e.kind === "move")
      e.dx = L((t.x - e.start.x) / this.viewport.scale), e.dy = L((t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "marquee")
      e.end = t;
    else if (e.kind === "wire")
      e.cursor = t, e.moved || (e.moved = Math.hypot(t.x - e.start.x, t.y - e.start.y) > 3);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Jt(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = Gt(e.x, e.y, s.x, s.y);
      (i.w > 0 || i.h > 0) && this.selection.set(this.model.blocksIn(i), t.additive);
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, i) {
    const r = this.model.block(t), n = r && G(r, this.model.catalog.get(r.type)).find((h) => h.name === e && h.dir === s);
    if (!n) return;
    const c = s === "in" ? ge(this.model, t, e) : void 0;
    let a = { ...n, id: t };
    if (c) {
      const h = this.model.block(c.from[0]), d = G(h, this.model.catalog.get(h.type)).find((l) => l.dir === "out" && l.name === c.from[1]);
      d && (a = { ...d, id: h.id });
    }
    this.gesture = { kind: "wire", fixed: a, detached: c, start: i, cursor: i, moved: !1 }, this.hint = "", this.emit();
  }
  finishWire(t) {
    if (!t.moved) return;
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new ft([t.detached], [], "Draht löschen"));
      return;
    }
    const s = ut(this.model, t.fixed, e, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((r) => !!r);
    this.history.run(new ft(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return ot(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new as(t, e)), !0);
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
    const s = this.viewport.toWorld(e), i = this.model.createBlock(t, L(s.x), L(s.y));
    return this.history.run(new ye([i])), this.selection.set([i.id]), this.emit(), i.id;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(yt(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new ft(e, [], "Drähte löschen")), this.selection.size && s.push(new ss(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new cs(s, "Löschen")), this.wireSelection.clear();
  }
  selectAll() {
    this.selection.set(this.model.plan.blocks.map((t) => t.id)), this.emit();
  }
  /** Move selection by grid steps (arrow keys). */
  nudge(t, e) {
    this.selection.size && this.history.run(new Jt(this.selection.list(), t * m, e * m));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, fs(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  paste(t) {
    const e = typeof t == "string" ? ys(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = xs * this.pasteCount, i = gs(this.model, e, s, s);
    return i.blocks.length ? (this.history.run(i), this.selection.set(i.blocks.map((r) => r.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
function vs(o, t = "") {
  return { id: o, name: t, version: 1, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const et = ["auto", "light", "dark"], $e = "yaac-theme";
function bs(o, t, e) {
  return o !== "auto" ? o : t ?? e ? "dark" : "light";
}
function ws(o) {
  return et[(et.indexOf(o) + 1) % et.length];
}
function ks() {
  try {
    const o = localStorage.getItem($e);
    return et.includes(o) ? o : "auto";
  } catch {
    return "auto";
  }
}
function _s(o) {
  try {
    localStorage.setItem($e, o);
  } catch {
  }
}
const As = nt`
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
var Ms = Object.defineProperty, k = (o, t, e, s) => {
  for (var i = void 0, r = o.length - 1, n; r >= 0; r--)
    (n = o[r]) && (i = n(t, e, i) || i);
  return i && Ms(t, e, i), i;
};
const Ss = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert"
}, Es = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" }, At = class At extends z {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.themeMode = ks(), this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    !this.api && this.hass && (this.api = new We(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", bs(this.themeMode, (s = (e = this.hass) == null ? void 0 : e.themes) == null ? void 0 : s.darkMode, !!((i = this.media) != null && i.matches)));
  }
  toggleTheme() {
    this.themeMode = ws(this.themeMode), _s(this.themeMode);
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
    this.setEditor(new te(e, Ft(this.catalog))), this.notify("");
  }
  newPlan() {
    const t = `plan_${Date.now().toString(36)}`;
    this.setEditor(new te(vs(t, "Neuer Plan"), Ft(this.catalog)));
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
    if (!(t instanceof ce)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden" : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((n) => n.id === e), i = (s == null ? void 0 : s.status) ?? "new", r = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return $`
      <div class="toolbar">
        <div class="brand"><span class="logo">${w("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(n) => this.open(n.target.value)}>
            ${this.plans.map((n) => $`<option value=${n.id} ?selected=${n.id === e}>${n.name || n.id}</option>`)}
            ${t && !s ? $`<option selected value="">${t.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" @click=${() => this.newPlan()}>${w("file")}<span class="label">Neu</span></button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${!(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${w("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${!(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${w("redo")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${!(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${w("trash")}
          </button>
        </div>
        <span class="spacer"></span>
        ${t ? $`<span class="chip ${i}" title=${(s == null ? void 0 : s.error) ?? ""}><span class="led"></span>${Ss[i] ?? i}</span>
              <span class="chip count">${t.model.plan.blocks.length} Bausteine</span>` : ""}
        <button title=${Es[this.themeMode]} @click=${() => this.toggleTheme()}>${w(r)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!t} @click=${() => this.save()}>
          ${w("save")}<span class="label">Speichern</span>${t != null && t.history.dirty ? $`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main" @keydown=${(n) => {
      (n.ctrlKey || n.metaKey) && n.key.toLowerCase() === "s" && (n.preventDefault(), this.save());
    }}>
        <yaac-library .catalog=${this.catalog}></yaac-library>
        <yaac-canvas .editor=${t}></yaac-canvas>
        ${this.message ? $`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
At.styles = [
  As,
  nt`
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
let b = At;
k([
  N({ attribute: !1 })
], b.prototype, "hass");
k([
  N({ type: Boolean })
], b.prototype, "narrow");
k([
  N({ attribute: !1 })
], b.prototype, "api");
k([
  j()
], b.prototype, "catalog");
k([
  j()
], b.prototype, "plans");
k([
  j()
], b.prototype, "editor");
k([
  j()
], b.prototype, "message");
k([
  j()
], b.prototype, "messageKind");
k([
  N({ attribute: !1 })
], b.prototype, "themeMode");
k([
  je("yaac-canvas")
], b.prototype, "canvas");
customElements.define("yaac-panel", b);
export {
  b as YaacPanel
};
