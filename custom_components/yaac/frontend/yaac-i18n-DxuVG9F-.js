/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const x = globalThis, I = x.ShadowRoot && (x.ShadyCSS === void 0 || x.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, G = Symbol(), Y = /* @__PURE__ */ new WeakMap();
let he = class {
  constructor(e, n, i) {
    if (this._$cssResult$ = !0, i !== G) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = n;
  }
  get styleSheet() {
    let e = this.o;
    const n = this.t;
    if (I && e === void 0) {
      const i = n !== void 0 && n.length === 1;
      i && (e = Y.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Y.set(n, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const we = (t) => new he(typeof t == "string" ? t : t + "", void 0, G), qe = (t, ...e) => {
  const n = t.length === 1 ? t[0] : e.reduce((i, s, a) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + t[a + 1], t[0]);
  return new he(n, t, G);
}, ke = (t, e) => {
  if (I) t.adoptedStyleSheets = e.map((n) => n instanceof CSSStyleSheet ? n : n.styleSheet);
  else for (const n of e) {
    const i = document.createElement("style"), s = x.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = n.cssText, t.appendChild(i);
  }
}, q = I ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let n = "";
  for (const i of e.cssRules) n += i.cssText;
  return we(n);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ve, defineProperty: Se, getOwnPropertyDescriptor: ye, getOwnPropertyNames: Ae, getOwnPropertySymbols: ze, getPrototypeOf: Ee } = Object, b = globalThis, Q = b.trustedTypes, Be = Q ? Q.emptyScript : "", W = b.reactiveElementPolyfillSupport, D = (t, e) => t, F = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Be : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let n = t;
  switch (e) {
    case Boolean:
      n = t !== null;
      break;
    case Number:
      n = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        n = JSON.parse(t);
      } catch {
        n = null;
      }
  }
  return n;
} }, V = (t, e) => !ve(t, e), X = { attribute: !0, type: String, converter: F, reflect: !1, useDefault: !1, hasChanged: V };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), b.litPropertyMetadata ?? (b.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let A = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, n = X) {
    if (n.state && (n.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((n = Object.create(n)).wrapped = !0), this.elementProperties.set(e, n), !n.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, n);
      s !== void 0 && Se(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, n, i) {
    const { get: s, set: a } = ye(this.prototype, e) ?? { get() {
      return this[n];
    }, set(r) {
      this[n] = r;
    } };
    return { get: s, set(r) {
      const d = s == null ? void 0 : s.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, d, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? X;
  }
  static _$Ei() {
    if (this.hasOwnProperty(D("elementProperties"))) return;
    const e = Ee(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(D("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(D("properties"))) {
      const n = this.properties, i = [...Ae(n), ...ze(n)];
      for (const s of i) this.createProperty(s, n[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const n = litPropertyMetadata.get(e);
      if (n !== void 0) for (const [i, s] of n) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [n, i] of this.elementProperties) {
      const s = this._$Eu(n, i);
      s !== void 0 && this._$Eh.set(s, n);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const n = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const s of i) n.unshift(q(s));
    } else e !== void 0 && n.push(q(e));
    return n;
  }
  static _$Eu(e, n) {
    const i = n.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const i of n.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return ke(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((n) => {
      var i;
      return (i = n.hostConnected) == null ? void 0 : i.call(n);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((n) => {
      var i;
      return (i = n.hostDisconnected) == null ? void 0 : i.call(n);
    });
  }
  attributeChangedCallback(e, n, i) {
    this._$AK(e, i);
  }
  _$ET(e, n) {
    var a;
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const r = (((a = i.converter) == null ? void 0 : a.toAttribute) !== void 0 ? i.converter : F).toAttribute(n, i.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, n) {
    var a, r;
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const d = i.getPropertyOptions(s), l = typeof d.converter == "function" ? { fromAttribute: d.converter } : ((a = d.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? d.converter : F;
      this._$Em = s;
      const h = l.fromAttribute(n, d.type);
      this[s] = h ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, n, i, s = !1, a) {
    var r;
    if (e !== void 0) {
      const d = this.constructor;
      if (s === !1 && (a = this[e]), i ?? (i = d.getPropertyOptions(e)), !((i.hasChanged ?? V)(a, n) || i.useDefault && i.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(d._$Eu(e, i)))) return;
      this.C(e, n, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, n, { useDefault: i, reflect: s, wrapped: a }, r) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? n ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (n = void 0), this._$AL.set(e, n)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [a, r] of s) {
        const { wrapped: d } = r, l = this[a];
        d !== !0 || this._$AL.has(a) || l === void 0 || this.C(a, void 0, r, l);
      }
    }
    let e = !1;
    const n = this._$AL;
    try {
      e = this.shouldUpdate(n), e ? (this.willUpdate(n), (i = this._$EO) == null || i.forEach((s) => {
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
    (n = this._$EO) == null || n.forEach((i) => {
      var s;
      return (s = i.hostUpdated) == null ? void 0 : s.call(i);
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
A.elementStyles = [], A.shadowRootOptions = { mode: "open" }, A[D("elementProperties")] = /* @__PURE__ */ new Map(), A[D("finalized")] = /* @__PURE__ */ new Map(), W == null || W({ ReactiveElement: A }), (b.reactiveElementVersions ?? (b.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const N = globalThis, ee = (t) => t, O = N.trustedTypes, ne = O ? O.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, de = "$lit$", f = `lit$${Math.random().toFixed(9).slice(2)}$`, ue = "?" + f, Pe = `<${ue}>`, y = document, $ = () => y.createComment(""), H = (t) => t === null || typeof t != "object" && typeof t != "function", j = Array.isArray, Te = (t) => j(t) || typeof (t == null ? void 0 : t[Symbol.iterator]) == "function", U = `[ 	
\f\r]`, T = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, te = /-->/g, ie = />/g, k = RegExp(`>|${U}(?:([^\\s"'>=/]+)(${U}*=${U}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), se = /'/g, ae = /"/g, ce = /^(?:script|style|textarea|title)$/i, me = (t) => (e, ...n) => ({ _$litType$: t, strings: e, values: n }), Xe = me(1), en = me(2), E = Symbol.for("lit-noChange"), m = Symbol.for("lit-nothing"), re = /* @__PURE__ */ new WeakMap(), v = y.createTreeWalker(y, 129);
function ge(t, e) {
  if (!j(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ne !== void 0 ? ne.createHTML(e) : e;
}
const De = (t, e) => {
  const n = t.length - 1, i = [];
  let s, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = T;
  for (let d = 0; d < n; d++) {
    const l = t[d];
    let h, c, u = -1, g = 0;
    for (; g < l.length && (r.lastIndex = g, c = r.exec(l), c !== null); ) g = r.lastIndex, r === T ? c[1] === "!--" ? r = te : c[1] !== void 0 ? r = ie : c[2] !== void 0 ? (ce.test(c[2]) && (s = RegExp("</" + c[2], "g")), r = k) : c[3] !== void 0 && (r = k) : r === k ? c[0] === ">" ? (r = s ?? T, u = -1) : c[1] === void 0 ? u = -2 : (u = r.lastIndex - c[2].length, h = c[1], r = c[3] === void 0 ? k : c[3] === '"' ? ae : se) : r === ae || r === se ? r = k : r === te || r === ie ? r = T : (r = k, s = void 0);
    const p = r === k && t[d + 1].startsWith("/>") ? " " : "";
    a += r === T ? l + Pe : u >= 0 ? (i.push(h), l.slice(0, u) + de + l.slice(u) + f + p) : l + f + (u === -2 ? d : p);
  }
  return [ge(t, a + (t[n] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class C {
  constructor({ strings: e, _$litType$: n }, i) {
    let s;
    this.parts = [];
    let a = 0, r = 0;
    const d = e.length - 1, l = this.parts, [h, c] = De(e, n);
    if (this.el = C.createElement(h, i), v.currentNode = this.el.content, n === 2 || n === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (s = v.nextNode()) !== null && l.length < d; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const u of s.getAttributeNames()) if (u.endsWith(de)) {
          const g = c[r++], p = s.getAttribute(u).split(f), R = /([.?@])?(.*)/.exec(g);
          l.push({ type: 1, index: a, name: R[2], strings: p, ctor: R[1] === "." ? _e : R[1] === "?" ? $e : R[1] === "@" ? He : Z }), s.removeAttribute(u);
        } else u.startsWith(f) && (l.push({ type: 6, index: a }), s.removeAttribute(u));
        if (ce.test(s.tagName)) {
          const u = s.textContent.split(f), g = u.length - 1;
          if (g > 0) {
            s.textContent = O ? O.emptyScript : "";
            for (let p = 0; p < g; p++) s.append(u[p], $()), v.nextNode(), l.push({ type: 2, index: ++a });
            s.append(u[g], $());
          }
        }
      } else if (s.nodeType === 8) if (s.data === ue) l.push({ type: 2, index: a });
      else {
        let u = -1;
        for (; (u = s.data.indexOf(f, u + 1)) !== -1; ) l.push({ type: 7, index: a }), u += f.length - 1;
      }
      a++;
    }
  }
  static createElement(e, n) {
    const i = y.createElement("template");
    return i.innerHTML = e, i;
  }
}
function B(t, e, n = t, i) {
  var r, d;
  if (e === E) return e;
  let s = i !== void 0 ? (r = n._$Co) == null ? void 0 : r[i] : n._$Cl;
  const a = H(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== a && ((d = s == null ? void 0 : s._$AO) == null || d.call(s, !1), a === void 0 ? s = void 0 : (s = new a(t), s._$AT(t, n, i)), i !== void 0 ? (n._$Co ?? (n._$Co = []))[i] = s : n._$Cl = s), s !== void 0 && (e = B(t, s._$AS(t, e.values), s, i)), e;
}
class Ne {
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
    const { el: { content: n }, parts: i } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? y).importNode(n, !0);
    v.currentNode = s;
    let a = v.nextNode(), r = 0, d = 0, l = i[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let h;
        l.type === 2 ? h = new P(a, a.nextSibling, this, e) : l.type === 1 ? h = new l.ctor(a, l.name, l.strings, this, e) : l.type === 6 && (h = new Ce(a, this, e)), this._$AV.push(h), l = i[++d];
      }
      r !== (l == null ? void 0 : l.index) && (a = v.nextNode(), r++);
    }
    return v.currentNode = y, s;
  }
  p(e) {
    let n = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, n), n += i.strings.length - 2) : i._$AI(e[n])), n++;
  }
}
class P {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, n, i, s) {
    this.type = 2, this._$AH = m, this._$AN = void 0, this._$AA = e, this._$AB = n, this._$AM = i, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = B(this, e, n), H(e) ? e === m || e == null || e === "" ? (this._$AH !== m && this._$AR(), this._$AH = m) : e !== this._$AH && e !== E && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Te(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== m && H(this._$AH) ? this._$AA.nextSibling.data = e : this.T(y.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: n, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = C.createElement(ge(i.h, i.h[0]), this.options)), i);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === s) this._$AH.p(n);
    else {
      const r = new Ne(s, this), d = r.u(this.options);
      r.p(n), this.T(d), this._$AH = r;
    }
  }
  _$AC(e) {
    let n = re.get(e.strings);
    return n === void 0 && re.set(e.strings, n = new C(e)), n;
  }
  k(e) {
    j(this._$AH) || (this._$AH = [], this._$AR());
    const n = this._$AH;
    let i, s = 0;
    for (const a of e) s === n.length ? n.push(i = new P(this.O($()), this.O($()), this, this.options)) : i = n[s], i._$AI(a), s++;
    s < n.length && (this._$AR(i && i._$AB.nextSibling, s), n.length = s);
  }
  _$AR(e = this._$AA.nextSibling, n) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, n); e !== this._$AB; ) {
      const s = ee(e).nextSibling;
      ee(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var n;
    this._$AM === void 0 && (this._$Cv = e, (n = this._$AP) == null || n.call(this, e));
  }
}
class Z {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, n, i, s, a) {
    this.type = 1, this._$AH = m, this._$AN = void 0, this.element = e, this.name = n, this._$AM = s, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = m;
  }
  _$AI(e, n = this, i, s) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = B(this, e, n, 0), r = !H(e) || e !== this._$AH && e !== E, r && (this._$AH = e);
    else {
      const d = e;
      let l, h;
      for (e = a[0], l = 0; l < a.length - 1; l++) h = B(this, d[i + l], n, l), h === E && (h = this._$AH[l]), r || (r = !H(h) || h !== this._$AH[l]), h === m ? e = m : e !== m && (e += (h ?? "") + a[l + 1]), this._$AH[l] = h;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === m ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class _e extends Z {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === m ? void 0 : e;
  }
}
class $e extends Z {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== m);
  }
}
class He extends Z {
  constructor(e, n, i, s, a) {
    super(e, n, i, s, a), this.type = 5;
  }
  _$AI(e, n = this) {
    if ((e = B(this, e, n, 0) ?? m) === E) return;
    const i = this._$AH, s = e === m && i !== m || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== m && (i === m || s);
    s && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var n;
    typeof this._$AH == "function" ? this._$AH.call(((n = this.options) == null ? void 0 : n.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ce {
  constructor(e, n, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = n, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    B(this, e);
  }
}
const nn = { I: P }, M = N.litHtmlPolyfillSupport;
M == null || M(C, P), (N.litHtmlVersions ?? (N.litHtmlVersions = [])).push("3.3.3");
const Re = (t, e, n) => {
  const i = (n == null ? void 0 : n.renderBefore) ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const a = (n == null ? void 0 : n.renderBefore) ?? null;
    i._$litPart$ = s = new P(e.insertBefore($(), a), a, void 0, n ?? {});
  }
  return s._$AI(t), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const S = globalThis;
class L extends A {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Re(n, this.renderRoot, this.renderOptions);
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
    return E;
  }
}
var le;
L._$litElement$ = !0, L.finalized = !0, (le = S.litElementHydrateSupport) == null || le.call(S, { LitElement: L });
const K = S.litElementPolyfillSupport;
K == null || K({ LitElement: L });
(S.litElementVersions ?? (S.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xe = { attribute: !0, type: String, converter: F, reflect: !1, hasChanged: V }, Le = (t = xe, e, n) => {
  const { kind: i, metadata: s } = n;
  let a = globalThis.litPropertyMetadata.get(s);
  if (a === void 0 && globalThis.litPropertyMetadata.set(s, a = /* @__PURE__ */ new Map()), i === "setter" && ((t = Object.create(t)).wrapped = !0), a.set(n.name, t), i === "accessor") {
    const { name: r } = n;
    return { set(d) {
      const l = e.get.call(this);
      e.set.call(this, d), this.requestUpdate(r, l, t, !0, d);
    }, init(d) {
      return d !== void 0 && this.C(r, void 0, t, d), d;
    } };
  }
  if (i === "setter") {
    const { name: r } = n;
    return function(d) {
      const l = this[r];
      e.call(this, d), this.requestUpdate(r, l, t, !0, d);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function Fe(t) {
  return (e, n) => typeof n == "object" ? Le(t, e, n) : ((i, s, a) => {
    const r = s.hasOwnProperty(a);
    return s.constructor.createProperty(a, i), r ? Object.getOwnPropertyDescriptor(s, a) : void 0;
  })(t, e, n);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function tn(t) {
  return Fe({ ...t, state: !0, attribute: !1 });
}
function sn(t, e, n = customElements) {
  return n.get(t) ? !1 : (n.define(t, e), !0);
}
const Oe = {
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
  "Remove point": "Punkt entfernen",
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
  "Move colour too": "Farbe mitziehen",
  "Move brightness too": "Helligkeit mitziehen",
  "The point of the other track at the same time moves with this one.": "Der Punkt der anderen Spur zur gleichen Zeit wird mitbewegt.",
  Quick: "Schnell",
  "Quick colours": "Schnellfarben",
  PROGRAM: "Programm",
  POINTS: "Punkte",
  OUTSIDE: "Außerhalb",
  hold: "halten",
  blinds: "Jalousien",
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
  "No block fits this output": "Kein Baustein passt an diesen Ausgang",
  "No block matches “{text}” here": "Hier passt kein Baustein zu „{text}“",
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
  "{id}: no entity": "{id}: keine Entität",
  "{id}: no action": "{id}: keine Aktion",
  "{id}: action without entity blocked (dev mode)": "{id}: Aktion ohne Entität gesperrt (Entwicklungsmodus)",
  "{id}: action of another domain blocked (dev mode)": "{id}: Aktion einer anderen Domäne gesperrt (Entwicklungsmodus)",
  "{id}: blocked (dev mode: no network, MQTT only to yaac_test/ topics)": "{id}: gesperrt (Entwicklungsmodus: kein Netzwerk, MQTT nur zu yaac_test/-Topics)",
  "{id}: blocked (dev mode: pollers only GET)": "{id}: gesperrt (Entwicklungsmodus: Abfragen nur per GET)",
  "{id}: {entity} blocked (dev mode: only *.yaac_test_*)": "{id}: {entity} gesperrt (Entwicklungsmodus: nur *.yaac_test_*)",
  "{id}: {entity} is input and output (loop via HA)": "{id}: {entity} ist Ein- und Ausgang (Schleife über HA)",
  "{id}: {entity} is a switch without fallback and on_stop: it keeps its state when the plan stops or its source fails": "{id}: {entity} ist ein Schalter ohne fallback und on_stop: er behält seinen Zustand, wenn der Plan stoppt oder seine Quelle ausfällt",
  "{id}: {entity} is also written by {others}": "{id}: {entity} wird auch von {others} geschrieben",
  "{id}: no REF_OUT named {name}": "{id}: kein REF_OUT namens {name}",
  "{id}: REF_OUT {name} is in plan {plan}, which is not running": "{id}: REF_OUT {name} liegt in Plan {plan}, der nicht läuft",
  "{id}: nobody receives message channel {name} (no running plan has a message channel input with that name): the messages are lost": "{id}: niemand empfängt den Nachrichtenkanal {name} (kein laufender Plan hat einen Kanaleingang mit diesem Namen): die Nachrichten gehen verloren",
  "{id}: manual value on": "{id}: Handwert aktiv",
  "ends after {h} h": "endet nach {h} h",
  "never ends (hand_max_h 0)": "endet nie (hand_max_h 0)",
  "{dst}: wire from {src} crosses sheets ({a} -> {b}) and is not drawn; use a jump mark pair (JUMP_OUT / JUMP_IN)": "{dst}: Verbindung von {src} quert Blätter ({a} -> {b}) und wird nicht gezeichnet; nimm ein Sprungmarken-Paar (JUMP_OUT / JUMP_IN)",
  "{id}: the rounding or deadband behind OUT can move the value by up to {worst}, which is above tol {tol}: the echo can start a manual pause by itself. Raise tol above it or use a finer step": "{id}: die Rundung oder Totzone hinter OUT kann den Wert um bis zu {worst} verschieben, das ist mehr als tol {tol}: das Echo kann von selbst eine Handpause starten. tol darüber setzen oder feinere Schritte nehmen",
  "{id}: {type} {bid} changes the value behind OUT and FREEZE is not wired: the change can look like a manual one": "{id}: {type} {bid} ändert den Wert hinter OUT und FREEZE ist nicht verdrahtet: die Änderung kann wie eine Handänderung aussehen",
  "{id}: ACT reads {act} but the output behind OUT writes {written}: the manual change is compared with another value": "{id}: ACT liest {act}, aber der Ausgang hinter OUT schreibt {written}: die Handänderung wird mit einem anderen Wert verglichen",
  "{id}: SP should be the value at the input of {out} (the value written to {act}), not another source: own writes would count as manual changes": "{id}: SP sollte der Wert am Eingang von {out} sein (der Wert, der nach {act} geschrieben wird), keine andere Quelle: eigene Schreibvorgänge würden als Handänderung zählen",
  "{id}: only jump marks read this input: use an IN block with the same entity on each sheet instead of relaying it": "{id}: nur Sprungmarken lesen diesen Eingang: statt ihn weiterzureichen auf jedem Blatt einen IN-Baustein mit derselben Entität nehmen",
  "{n} warnings": "{n} Warnungen",
  "1 warning": "1 Warnung",
  "Plan warnings: click to show the block": "Planwarnungen: anklicken, um den Baustein zu zeigen",
  "Warnings of this plan": "Warnungen dieses Plans",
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
  "Restore revision {rev}?": "Revision {rev} wiederherstellen?",
  "“{name}” goes back to the state of revision {rev}.": "„{name}“ geht zurück auf den Stand von Revision {rev}.",
  "The plan is running and switches to the restored version right away.": "Der Plan läuft und wechselt sofort auf die wiederhergestellte Version.",
  "The plan is not running.": "Der Plan läuft nicht.",
  "The current version stays in the history as a revision, so this can be undone.": "Die aktuelle Version bleibt als Revision im Verlauf, das lässt sich also rückgängig machen.",
  "Delete plan “{name}”?": "Plan „{name}“ löschen?",
  "The plan is running: it stops and no longer writes to any device.": "Der Plan läuft: er wird gestoppt und schreibt nicht mehr auf Geräte.",
  "It moves to “Deleted plans” in the plan list and can be restored from there.": "Er landet in der Planliste unter „Gelöschte Pläne“ und lässt sich dort wiederherstellen.",
  "Editing locked – tap to unlock": "Bearbeiten gesperrt – antippen zum Entsperren",
  "Editing unlocked – tap to lock": "Bearbeiten entsperrt – antippen zum Sperren",
  "Green dot: plan is running · grey dot: plan is off": "Grüner Punkt: Plan läuft · grauer Punkt: Plan ist aus",
  "Name of the new plan": "Name des neuen Plans",
  Create: "Erstellen",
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
  "Room: {value}": "Raum: {value}",
  "Window no.": "Fenster-Nr.",
  "Search settings": "Einstellungen suchen",
  "No setting found": "Keine Einstellung gefunden",
  "Apply stays disabled until this is fixed.": "Übernehmen bleibt gesperrt, bis das behoben ist.",
  'Own settings must be a JSON object, e.g. {"pos_shade": 20}': 'Eigene Einstellungen müssen ein JSON-Objekt sein, z. B. {"pos_shade": 20}',
  "Invalid JSON": "Ungültiges JSON",
  'Invalid JSON: line {line}, column {col}, unexpected "{ch}"': 'Ungültiges JSON: Zeile {line}, Spalte {col}, unerwartetes Zeichen "{ch}"',
  "Invalid JSON: line {line}, column {col}": "Ungültiges JSON: Zeile {line}, Spalte {col}",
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
  "A base scene sends no claims; its lamp entries are ignored.": "Eine Basisszene sendet keine Anforderungen; ihre Lampeneinträge werden ignoriert.",
  "A lamp that is not in a scene is left as it is; Off switches it off. A change at a lamp is learned into the active scene (badge “learned”).": "Eine Lampe, die nicht in einer Szene steht, bleibt unverändert; „Aus“ schaltet sie aus. Eine Änderung an einer Lampe wird in die aktive Szene gelernt (Marke „gelernt“).",
  "Apply current lamp state": "Aktuellen Lampenzustand übernehmen",
  "Automatic scene per house mode": "Automatikszene je Hausmodus",
  Away: "Abwesend",
  "Back to the editor": "Zurück zum Editor",
  "Base (no claim)": "Basis (keine Anforderung)",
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
  "Automation may override": "Automatik darf übersteuern",
  "An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.": "Eine Automatikszene (zum Beispiel Bewegung) eines beliebigen Managers gewinnt über diese Lampe, solange sie aktiv ist; danach kehrt dieser Wert zurück.",
  "{where}: automation may override has no effect, the scene priority is below {prio}": "{where}: „Automatik darf übersteuern“ wirkt nicht, die Priorität der Szene liegt unter {prio}",
  "{where}: automation may override must be true or false": "{where}: „Automatik darf übersteuern“ muss true oder false sein",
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
  "{where}: only the first point can start from the current level": "{where}: nur der erste Punkt kann vom aktuellen Wert starten",
  "{where}: a point that starts from the current level has no colour": "{where}: ein Punkt, der vom aktuellen Wert startet, hat keine Farbe",
  "Start from the current level": "Vom aktuellen Wert starten",
  "{where}: colour temperature must be 1000..20000 K": "{where}: Farbtemperatur muss 1000..20000 K sein",
  "{where}: curve minutes must be {lo}..{hi}": "{where}: Kurvenminuten müssen {lo}..{hi} sein",
  "{where}: curve minutes must rise": "{where}: Kurvenminuten müssen ansteigen",
  "{where}: fade times must be >= 0": "{where}: Überblendzeiten müssen >= 0 sein",
  "{where}: hue 0..360 and saturation 0..100 expected": "{where}: Farbton 0..360 und Sättigung 0..100 erwartet",
  "{where}: id {id} is used twice": "{where}: Id {id} ist doppelt vergeben",
  "{where}: one colour only": "{where}: nur eine Farbe",
  "{where}: a colour cycle needs at least 2 colours": "{where}: ein Farbwechsel braucht mindestens 2 Farben",
  "{where}: every cycle colour needs exactly one of ct, hs, rgb (brightness 0..100)": "{where}: jede Wechselfarbe braucht genau eines von ct, hs, rgb (Helligkeit 0..100)",
  "{where}: cycle period must be >= 5 s": "{where}: die Wechselzeit muss >= 5 s sein",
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
  Minutes: "Minuten",
  // --- Debug mode ---
  Debug: "Debug",
  "Timeline of every block, also across restarts (24 h)": "Zeitverlauf jedes Bausteins, auch über Neustarts (24 h)",
  "Receiving live updates": "Empfängt Live-Aktualisierungen",
  "Not live: pick a block or entity to start receiving updates": "Nicht live: Baustein oder Entität wählen, dann kommen Aktualisierungen",
  "Nothing selected: search for a block or entity above. If the list stays empty, no plan has been running and recording yet.": "Nichts ausgewählt: oben nach einem Baustein oder einer Entität suchen. Bleibt die Liste leer, läuft noch kein Plan und es wurde nichts aufgezeichnet.",
  "Waiting for the recording: it appears once a plan is running.": "Warte auf die Aufzeichnung: sie erscheint, sobald ein Plan läuft.",
  "Search block or entity": "Baustein oder Entität suchen",
  "Blocks using this entity": "Bausteine mit dieser Entität",
  "No data recorded yet": "Noch keine Daten aufgezeichnet",
  "Last {n} h": "Letzte {n} h",
  Now: "Jetzt",
  "At {time}": "Um {time}",
  Live: "Live",
  "Export JSON": "JSON exportieren",
  "Clear recording": "Aufzeichnung löschen",
  "Drag to zoom · Shift+wheel zoom · Alt+drag pan · Double-click: whole range": "Ziehen: Zoom · Shift+Mausrad: Zoom · Alt+Ziehen: Verschieben · Doppelklick: ganzer Bereich",
  "States (lanes)": "Zustände (Spuren)",
  "Brightness: set vs. read back (%)": "Helligkeit: gesetzt vs. Rückmeldung (%)",
  "Status numbers (priority, claims)": "Status-Zahlen (Priorität, Anforderungen)",
  "Brightness %": "Helligkeit %",
  "Colour channels (RGB / HS)": "Farbkanäle (RGB / HS)",
  "Internal state": "Interner Zustand",
  Values: "Werte",
  "State at cursor · {time}": "Zustand am Cursor · {time}",
  "Current state · now": "Aktueller Zustand · jetzt",
  "State at end of range": "Zustand am Ende des Bereichs",
  "(deleted)": "(gelöscht)",
  "(no sheet)": "(ohne Blatt)",
  "Deleted blocks": "Gelöschte Bausteine",
  Entities: "Entitäten",
  "… {n} more, narrow the search": "… {n} weitere, Suche eingrenzen",
  "No match": "Keine Treffer",
  "Debug this block": "Diesen Baustein debuggen",
  "Whole range": "Ganzer Bereich",
  "Debug: timeline of every block, also across restarts (24 h)": "Debug: Zeitverlauf jedes Bausteins, auch über Neustarts (24 h)",
  Ports: "Anschlüsse",
  OK: "OK",
  Invalid: "Ungültig",
  Neighbours: "Nachbarn",
  References: "Referenzen",
  "Not wired": "Nicht verdrahtet",
  "Aggregated (min/max per minute)": "Verdichtet (Min/Max je Minute)",
  "{n} values dropped (too fast)": "{n} Werte verworfen (zu schnell)",
  "Plan started": "Plan gestartet",
  "Plan stopped": "Plan gestoppt",
  "Plan saved": "Plan gespeichert",
  Forced: "Erzwungen",
  "Written by YAAC": "Von YAAC geschrieben",
  "Write blocked": "Schreiben blockiert",
  "Write failed": "Schreiben fehlgeschlagen",
  "Block tuned": "Baustein angepasst",
  "Fired again": "Erneut ausgelöst",
  "Day / night": "Tag / Nacht",
  Sunset: "Sonnenuntergang",
  "Read back": "Rückmeldung",
  "Colour (set)": "Farbe (gesetzt)",
  Red: "Rot",
  Green: "Grün",
  Blue: "Blau",
  White: "Weiß",
  "Cold white": "Kaltweiß",
  "Warm white": "Warmweiß",
  "Colour temperature": "Farbtemperatur",
  Effect: "Effekt",
  On: "An",
  Owned: "Belegt",
  x: "x",
  y: "y",
  "Base · {name}": "Grundzustand · {name}",
  "{name} (number of values)": "{name} (Anzahl Werte)",
  "(number of values)": "(Anzahl Werte)",
  "BRI (brightness output)": "BRI (Helligkeitsausgang)",
  "Colour (read back)": "Farbe (Rückmeldung)",
  Owner: "Besitzer",
  "Hand pause": "Handpause",
  Locked: "Gesperrt",
  Fading: "Überblendung",
  "Not driven": "Nicht gesteuert",
  Unavailable: "Nicht verfügbar",
  "Base (state before the first claim)": "Basis (Zustand vor der ersten Anforderung)",
  "Learned: {scene}": "Gelernt: {scene}",
  "Hand change": "Handänderung",
  "Hand pause ended": "Handpause beendet",
  "Origin: {origin}": "Herkunft: {origin}",
  YAAC: "YAAC",
  Automation: "Automatisierung",
  Other: "Andere",
  "Negated: shows the value after the inversion": "Negiert: zeigt den Wert nach der Invertierung",
  "Add to view": "Zur Ansicht hinzufügen",
  "Remove from view": "Aus der Ansicht entfernen",
  Claims: "Anforderungen",
  Source: "Quelle",
  State: "Zustand",
  Why: "Grund",
  Central: "Zentrale",
  "Release only": "Nur Freigabe",
  Overridden: "Übersteuert",
  "Active at the hand change: waits for a new level": "Bei der Handänderung aktiv: wartet auf einen neuen Wert",
  "Passes the pause (the hand change overrode a yielding scene)": "Geht durch die Pause (die Handänderung hat eine nachgebende Szene übersteuert)",
  "Time curve follows the hand change": "Zeitkurve folgt der Handänderung",
  "Yielding manual scene (priority below 20)": "Nachgebende manuelle Szene (Priorität unter 20)",
  "Room empty: ends the hand pause, writes nothing": "Raum leer: beendet die Handpause, schreibt nichts",
  "Central lock": "Zentrale Sperre",
  "Switched off (EN)": "Ausgeschaltet (EN)",
  "Central off": "Zentrale aus",
  "Central on": "Zentrale an",
  "Lower priority": "Niedrigere Priorität",
  "Same priority, older": "Gleiche Priorität, älter",
  "Scene manager": "Szenenmanager",
  "Active scene": "Aktive Szene",
  "Manual scene": "Manuelle Szene",
  "Automatic scene": "Automatische Szene",
  Motion: "Bewegung",
  "House mode": "Hausmodus",
  Lux: "Lux",
  "Automation on": "Automatik an",
  "Learned levels": "Gelernte Werte",
  "Time curve adaptation": "Anpassung der Zeitkurve",
  "Scale {pct} %": "Skalierung {pct} %",
  "Colour taken from the hand change": "Farbe aus der Handänderung übernommen",
  "permanent (learned)": "dauerhaft (gelernt)",
  "this time window only": "nur dieses Zeitfenster",
  Tilt: "Lamelle",
  Layer: "Ebene",
  Protection: "Schutz",
  "Privacy (by hand)": "Sichtschutz (von Hand)",
  Reason: "Grund",
  Dark: "Dunkel",
  Lowered: "Heruntergefahren",
  "Is open": "Ist offen",
  "Slats tilted": "Lamellen gekippt",
  "Sunlit share": "Sonnenanteil",
  "Ask to resume auto": "Rückfrage Automatik",
  "Profile ended": "Profil beendet",
  Moving: "Fährt",
  "Privacy by hand": "Sichtschutz von Hand",
  "(further values)": "(weitere Werte)",
  "Block states": "Zustände des Blocks",
  "Status details": "Status-Details",
  "{n} without change (last {h} h)": "{n} ohne Änderung (letzte {h} h)",
  "Pin this row": "Zeile anheften",
  "Remove this row": "Zeile entfernen",
  "Applies to {units}": "gilt für {units}",
  "Pinch with two fingers to zoom · Drag sideways to pan · Double-tap: whole range": "Zwei Finger spreizen: Zoom · Seitwärts ziehen: Verschieben · Doppeltippen: ganzer Bereich",
  Collapse: "Einklappen",
  Expand: "Ausklappen",
  Cinema: "Kino",
  Shade: "Beschattung",
  Wind: "Wind",
  Rain: "Regen",
  Frost: "Frost",
  Ice: "Eis",
  "Light on (lit)": "Licht an",
  Hand: "Hand",
  "Automatic value": "Automatikwert",
  "Actual value": "Istwert",
  Deviation: "Abweichung",
  "Deviating since {time}": "Abweichung seit {time}",
  "Paused until {time}": "Pausiert bis {time}",
  Remaining: "Verbleibend",
  "Scenes…": "Szenen …",
  "Large editor with colour wheel, time curves and live preview at the lamp.": "Großer Editor mit Farbrad, Zeitkurven und Live-Vorschau an der Lampe.",
  "{n} lamps": "{n} Lampen",
  priority: "Priorität",
  "{n} may be overridden": "{n} übersteuerbar",
  "Duplicate scene": "Szene duplizieren",
  "Time axis": "Zeitachse",
  "Clock time": "Uhrzeit",
  "Relative to sunset": "Relativ zum Sonnenuntergang",
  "After a start trigger": "Nach einem Start-Auslöser",
  to: "bis",
  "x: minutes from sunset (negative = before), y: brightness in %. Linear between the points.": "x: Minuten ab Sonnenuntergang (negativ = davor), y: Helligkeit in %. Linear zwischen den Punkten.",
  "x: minutes after midnight (clock time), y: brightness in %. Linear between the points.": "x: Minuten nach Mitternacht (Uhrzeit), y: Helligkeit in %. Linear zwischen den Punkten.",
  "{where}: the duration must be > 0 minutes": "{where}: die Dauer muss > 0 Minuten sein",
  "{where}: the start must be a number": "{where}: der Start muss eine Zahl sein",
  "Minutes after the start": "Minuten nach dem Start",
  "The point is at this clock time every day, whatever the sunset is.": "Der Punkt liegt jeden Tag zu dieser Uhrzeit, egal wann die Sonne untergeht.",
  "Keep brightness": "Helligkeit behalten",
  "Only the colour changes; the lamp keeps its brightness and is not switched on.": "Nur die Farbe ändert sich; die Lampe behält ihre Helligkeit und wird nicht eingeschaltet.",
  "{where}: the start window only applies to a scene started by a trigger": "{where}: das Startfenster gilt nur für eine Szene mit Start-Auslöser",
  "{where}: the start window must be from / to times": "{where}: das Startfenster braucht Von-/Bis-Zeiten",
  "{where}: clock times are not possible when the scene is started by a trigger": "{where}: Uhrzeiten sind bei einer Szene mit Start-Auslöser nicht möglich",
  "{where}: a clock time must be HH:MM": "{where}: eine Uhrzeit muss HH:MM sein",
  "{where}: clock times must rise": "{where}: Uhrzeiten müssen aufsteigen",
  "{where}: a colour-only point needs exactly one colour": "{where}: ein Nur-Farbe-Punkt braucht genau eine Farbe",
  "{where}: a colour-only point cannot follow a start-from-current point": '{where}: ein Nur-Farbe-Punkt darf nicht auf einen Punkt "vom aktuellen Wert starten" folgen',
  Days: "Tage",
  "Take the lamp's current brightness and colour": "Aktuelle Helligkeit und Farbe der Lampe übernehmen",
  "Remove colour": "Farbe entfernen",
  "Seconds per colour": "Sekunden je Farbe",
  "Colour wheel": "Farbrad",
  "Recent colours of this lamp": "Zuletzt benutzte Farben dieser Lampe",
  Recent: "Zuletzt",
  "Use this colour": "Diese Farbe verwenden",
  "Curve of the lamp over the time axis": "Kurve der Lampe über der Zeitachse",
  "Drag a point; double-click the plot to add one.": "Punkt ziehen; Doppelklick ins Diagramm fügt einen Punkt hinzu.",
  "Select a point to edit its time, brightness and colour.": "Punkt wählen, um Zeit, Helligkeit und Farbe zu ändern.",
  "Minutes from sunset": "Minuten ab Sonnenuntergang",
  "Scene editor": "Szeneneditor",
  "The lamp shows the level you are editing, until you close this window": "Die Lampe zeigt den Wert, den du bearbeitest, bis du das Fenster schließt",
  "Live preview": "Live-Vorschau",
  "Preview failed: the lamp is not running": "Vorschau fehlgeschlagen: die Lampe läuft nicht",
  "Add a scene to start.": "Füge eine Szene hinzu, um zu beginnen.",
  "{where}: the lanes must be brightness and / or colour": "{where}: die Spuren müssen Helligkeit und / oder Farbe sein",
  "{where}: a lane needs 1..20 points": "{where}: eine Spur braucht 1..20 Punkte",
  "{where}: unknown curve shape": "{where}: unbekannte Kurvenform",
  "{where}: a brightness point has no colour": "{where}: ein Helligkeitspunkt hat keine Farbe",
  "{where}: a colour point needs exactly one colour": "{where}: ein Farbpunkt braucht genau eine Farbe",
  "{where}: one lane needs at least 2 points": "{where}: eine Spur braucht mindestens 2 Punkte",
  "{where}: without a brightness the lamp needs a colour lane": "{where}: ohne Helligkeit braucht die Lampe eine Farbspur",
  "This lamp has separate brightness and colour curves; edit them in the scene window (Scenes…).": "Diese Lampe hat getrennte Kurven für Helligkeit und Farbe; bearbeite sie im Szenenfenster (Szenen …).",
  "By hand": "Von Hand",
  "You switch it on yourself: with the scene selector, a button or a scene in Home Assistant. It stays until you end it.": "Du schaltest sie selbst ein: über die Szenenauswahl, einen Taster oder eine Szene in Home Assistant. Sie bleibt, bis du sie beendest.",
  Automatically: "Automatisch",
  "Comes on by itself when someone is in the room and it is dark enough. Which scene that is depends on the house mode.": "Geht von selbst an, wenn jemand im Raum ist und es dunkel genug ist. Welche Szene das ist, hängt vom Hausmodus ab.",
  "On a schedule": "Nach Zeitplan",
  "Not used": "Nicht verwendet",
  "Does nothing with the lamps. Use it to park a scene without deleting it.": "Macht nichts mit den Lampen. So lässt sich eine Szene parken, ohne sie zu löschen.",
  "By the clock": "Nach der Uhr",
  "Around sunset": "Um den Sonnenuntergang",
  "The curves run at fixed clock times, the same every day.": "Die Kurven laufen zu festen Uhrzeiten, jeden Tag gleich.",
  "The curves move with the sunset: 0 is the sunset, negative minutes are before it. A point can be pinned to a clock time.": "Die Kurven wandern mit dem Sonnenuntergang: 0 ist der Sonnenuntergang, negative Minuten liegen davor. Ein Punkt kann an eine Uhrzeit geheftet werden.",
  Smooth: "Weich",
  "no house mode yet": "noch kein Hausmodus",
  "Hide list": "Liste ausblenden",
  "All scenes ({n})": "Alle Szenen ({n})",
  "switched off": "ausgeschaltet",
  "New scene": "Neue Szene",
  "When does this scene run?": "Wann läuft diese Szene?",
  "In which house modes?": "In welchen Hausmodi?",
  "Now: {name}. Ticking it moves this house mode here.": "Jetzt: {name}. Ein Haken holt diesen Hausmodus hierher.",
  "Each house mode has one automatic scene. A mode shown with another scene's name belongs to that scene now.": "Jeder Hausmodus hat eine automatische Szene. Ein Modus mit dem Namen einer anderen Szene gehört im Moment zu dieser.",
  "Tick at least one house mode, else this scene never comes on.": "Hake mindestens einen Hausmodus an, sonst geht diese Szene nie an.",
  "Weekdays the scene runs on, for example Mo-Fr or Sa,So; empty = every day.": "Wochentage, an denen die Szene läuft, zum Beispiel Mo-Fr oder Sa,So; leer = jeden Tag.",
  "every day": "jeden Tag",
  "Schedule switched on": "Zeitplan eingeschaltet",
  "If several scenes want the same lamp": "Wenn mehrere Szenen dieselbe Lampe wollen",
  "Move this scene below the next weaker one": "Diese Szene unter die nächstschwächere setzen",
  Weaker: "Schwächer",
  "Move this scene above the next stronger one": "Diese Szene über die nächststärkere setzen",
  Stronger: "Stärker",
  "Back to the usual strength: by hand beats automatic, automatic beats a schedule": "Zurück zur üblichen Stärke: von Hand schlägt Automatik, Automatik schlägt Zeitplan",
  Standard: "Standard",
  "Usual order: by hand beats automatic, automatic beats a schedule.": "Übliche Reihenfolge: von Hand schlägt Automatik, Automatik schlägt Zeitplan.",
  "No other scene uses the lamps of this scene.": "Keine andere Szene nutzt die Lampen dieser Szene.",
  "Wins over:": "Gewinnt gegen:",
  "Loses to:": "Verliert gegen:",
  "This scene wins over {name} on this lamp.": "Diese Szene gewinnt an dieser Lampe gegen {name}.",
  "{name} wins on this lamp while it is active.": "{name} gewinnt an dieser Lampe, solange sie aktiv ist.",
  "Show the whole scene": "Ganze Szene zeigen",
  "Time axis; drag to move, Ctrl + wheel to zoom": "Zeitachse; ziehen zum Verschieben, Strg + Mausrad zum Zoomen",
  "No lamp follows this schedule yet. Add one below.": "Noch folgt keine Lampe diesem Zeitplan. Füge unten eine hinzu.",
  "Add a lamp:": "Lampe hinzufügen:",
  "Show the lanes": "Spuren zeigen",
  "Hide the lanes": "Spuren ausblenden",
  "Remove from scene": "Aus Szene entfernen",
  "keeps its brightness": "behält ihre Helligkeit",
  "keeps its colour": "behält ihre Farbe",
  "{n} points": "{n} Punkte",
  "from the current level": "vom aktuellen Wert",
  "Open the lane": "Spur aufklappen",
  "Fold the lane": "Spur einklappen",
  "Off: this scene changes only the colour; the lamp keeps its brightness and is never switched on.": "Aus: diese Szene ändert nur die Farbe; die Lampe behält ihre Helligkeit und wird nie eingeschaltet.",
  "Off: this scene changes only the brightness; the lamp keeps its colour.": "Aus: diese Szene ändert nur die Helligkeit; die Lampe behält ihre Farbe.",
  "{lane} is set by this scene": "{lane} wird von dieser Szene gesetzt",
  "Point {n} of {lane}, {lamp}": "Punkt {n} von {lane}, {lamp}",
  "wins here": "gewinnt hier",
  "loses here": "verliert hier",
  "{lane} of {lamp} over the time axis": "{lane} von {lamp} über der Zeitachse",
  "The lamp keeps its brightness: this scene changes only the colour.": "Die Lampe behält ihre Helligkeit: diese Szene ändert nur die Farbe.",
  "Click to add a point": "Klick fügt einen Punkt hinzu",
  "The lamp keeps its colour: this scene changes only the brightness.": "Die Lampe behält ihre Farbe: diese Szene ändert nur die Helligkeit.",
  "Brightness point": "Helligkeitspunkt",
  "Colour point": "Farbpunkt",
  "Fixed clock time": "Feste Uhrzeit",
  "The first segment fades from whatever the lamp shows when the scene starts.": "Das erste Stück blendet von dem aus, was die Lampe beim Start der Szene zeigt.",
  "This scene has no time axis: each lamp gets one level. A lamp that is not in the scene is left as it is.": "Diese Szene hat keine Zeitachse: jede Lampe bekommt einen Wert. Eine Lampe, die nicht in der Szene ist, bleibt wie sie ist.",
  "Colour, fades and more": "Farbe, Überblenden und mehr",
  "1 point": "1 Punkt",
  "After a trigger (e.g. motion)": "Nach einem Auslöser (z. B. Bewegung)",
  "The curves start once a day when the trigger comes, for example the first motion in the morning. The trigger is whatever is connected to the START input of the block.": "Die Kurven starten einmal am Tag, wenn der Auslöser kommt, zum Beispiel bei der ersten Bewegung am Morgen. Der Auslöser ist das, was am Baustein an den Eingang START angeschlossen ist.",
  "Follows curves over time: by the clock, around sunset or after a trigger. Brightness and colour change slowly.": "Folgt Kurven über die Zeit: nach der Uhr, um den Sonnenuntergang oder nach einem Auslöser. Helligkeit und Farbe ändern sich langsam.",
  Trigger: "Auslöser",
  "The curve starts at the first trigger (START input of the block) inside this time window, once per day.": "Die Kurve startet beim ersten Auslöser (Eingang START am Baustein) in diesem Zeitfenster, einmal pro Tag.",
  "Trigger counts from": "Auslöser zählt von",
  "Connect the sunrise to the RISE input of the block.": "Den Sonnenaufgang an den Eingang RISE des Bausteins anschließen.",
  "until sunrise (needs the RISE input of the block)": "bis Sonnenaufgang (braucht den Eingang RISE am Baustein)",
  "Same strength as:": "Gleich stark wie:",
  "the one that came on last wins": "es gilt die zuletzt eingeschaltete",
  "Same strength as {name}: the one that came on last wins.": "Gleich stark wie {name}: Es gilt die Szene, die zuletzt eingeschaltet wurde.",
  "same strength": "gleich stark",
  "Cycle through colours": "Farben wechseln im Kreis",
  "Use the lamp's current state": "Aktuellen Lampenzustand übernehmen",
  "1 lamp": "1 Lampe",
  "Add a point after the last one": "Punkt nach dem letzten hinzufügen",
  "The lamp is switched off at this point.": "Die Lampe wird an diesem Punkt ausgeschaltet.",
  Decrease: "Verringern",
  Increase: "Erhöhen",
  Turquoise: "Türkis",
  Yellow: "Gelb",
  Orange: "Orange",
  Purple: "Violett",
  Pink: "Rosa",
  "Tap a line to add a point, drag a point to move it. To delete a point, tap it and press Remove point. Each lane has its own points, so brightness and colour can change at different times. Dashed grey: other schedules on the same lamp; a hatched area is where a stronger one wins.": "Tippe auf eine Linie, um einen Punkt hinzuzufügen, ziehe einen Punkt, um ihn zu verschieben. Zum Löschen den Punkt antippen und „Punkt entfernen“ drücken. Jede Spur hat eigene Punkte, Helligkeit und Farbe können sich also zu verschiedenen Zeiten ändern. Grau gestrichelt: andere Zeitpläne an derselben Lampe; in einer schraffierten Fläche gewinnt ein stärkerer.",
  "Orange red": "Orangerot",
  "Yellow green": "Gelbgrün",
  "Light blue": "Hellblau",
  Magenta: "Magenta",
  Evenly: "Gleichmäßig",
  "Jump right away": "Sofort springen",
  "Start slowly": "Langsam anfangen",
  "End slowly": "Langsam enden",
  "Point added": "Punkt hinzugefügt",
  "There is already a point at {time}. Pick another time.": "Zu {time} gibt es schon einen Punkt. Wähle eine andere Zeit.",
  "{time} is outside the time axis ({from} .. {to}).": "{time} liegt außerhalb der Zeitachse ({from} .. {to}).",
  "Moved to {time}; the points are in order again.": "Auf {time} verschoben; die Punkte sind wieder in Reihenfolge.",
  "Glides from {a} % to {b} % over {d}.": "Gleitet in {d} von {a} % auf {b} %.",
  "Stays at {a} % for {d}, then jumps to {b} %.": "Bleibt {d} lang bei {a} % und springt dann auf {b} %.",
  "The colour glides over {d}.": "Die Farbe gleitet über {d}.",
  "The colour stays for {d}, then jumps to the next one.": "Die Farbe bleibt {d} lang und springt dann zur nächsten.",
  "Transition to the next point": "Übergang zum nächsten Punkt",
  "The value changes slowly from this point to the next one.": "Der Wert ändert sich langsam von diesem Punkt zum nächsten.",
  "The value stays as it is and jumps to the next one when that point is reached.": "Der Wert bleibt, wie er ist, und springt am nächsten Punkt auf dessen Wert.",
  Glide: "Gleitend",
  "How the glide is shaped": "Wie der Verlauf geformt ist",
  Shape: "Verlauf",
  "That is not a time. Type it like 22:00 or 2200.": "Das ist keine Uhrzeit. Schreibe sie z. B. 22:00 oder 2200.",
  "That is not a number of minutes. Type it like -30 or 90.": "Das ist keine Minutenzahl. Schreibe sie z. B. -30 oder 90.",
  "Don't change colour": "Farbe nicht ändern",
  "This scene leaves the colour of the lamp as it is.": "Diese Szene lässt die Farbe der Lampe, wie sie ist.",
  "This scene no longer sets a colour.": "Diese Szene setzt keine Farbe mehr.",
  "Colour unchanged": "Farbe unverändert",
  "There is no weaker scene to go below.": "Es gibt keine schwächere Szene, unter die sie rutschen könnte.",
  "There is no stronger scene to go above.": "Es gibt keine stärkere Szene, über die sie steigen könnte.",
  "Strength {n} (the higher number wins)": "Stärke {n} (die höhere Zahl gewinnt)",
  "usual: {n}": "üblich: {n}",
  "never at the same time": "nie zur selben Zeit",
  "Click a line to add a point (or click beside the last point to add one there), drag a point to move it, double-click it or press Remove point to delete it. Each lane has its own points, so brightness and colour can change at different times. Dashed grey: other schedules on the same lamp; a hatched area is where a stronger one wins.": "Klick auf eine Linie fügt einen Punkt hinzu (ein Klick neben den letzten Punkt hängt dort einen an), Ziehen verschiebt ihn, Doppelklick oder „Punkt entfernen“ löscht ihn. Jede Spur hat eigene Punkte, Helligkeit und Farbe können sich also zu verschiedenen Zeiten ändern. Grau gestrichelt: andere Zeitpläne an derselben Lampe; in einer schraffierten Fläche gewinnt ein stärkerer.",
  "{where}: overriding manual changes must be true or false": "{where}: „Übersteuert Hand“ muss wahr oder falsch sein",
  "{where}: unknown reaction to a change by hand": "{where}: unbekannte Reaktion auf eine Handänderung",
  "{where}: carrying on from the hand value is only for scheduled scenes": "{where}: Ab Handwert weiterlaufen gibt es nur bei Szenen mit Zeitplan",
  "When a lamp is changed by hand": "Wenn eine Lampe von Hand verstellt wird",
  "On a change by hand:": "Bei Handänderung:",
  "Pause and ask": "Pausieren und fragen",
  "Carry on from the hand value": "Ab Handwert weiterlaufen",
  "The schedule pauses for this lamp until the room is empty or you resume it, and the lamp can ask whether to keep your change.": "Der Zeitplan pausiert für diese Lampe, bis der Raum leer ist oder du ihn fortsetzt; die Lampe kann fragen, ob deine Änderung bleiben soll.",
  "The schedule goes on: from the value you set it glides to the next point of its curve, then it follows the curve again. Switching the lamp off by hand still pauses it.": "Der Zeitplan läuft weiter: vom eingestellten Wert gleitet die Lampe zum nächsten Punkt der Kurve und folgt danach wieder der Kurve. Ein Ausschalten von Hand pausiert ihn weiterhin.",
  "Overrides manual changes": "Übersteuert Hand",
  "When this scene starts it takes the lamps back, even if somebody changed them by hand.": "Wenn diese Szene startet, holt sie sich die Lampen zurück, auch wenn jemand sie von Hand verstellt hat.",
  "When this scene starts": "Beim Start der Szene",
  "At start: take lamps back from hand changes": "Beim Start: von Hand verstellte Lampen zurückholen",
  "Off: a lamp somebody changed by hand stays as it is. On: the scene takes it back at its start and wins over the scenes started before it.": "Aus: eine von Hand verstellte Lampe bleibt, wie sie ist. An: die Szene holt sie beim Start zurück und gewinnt gegen vorher gestartete Szenen.",
  "This point cannot be removed: a lamp curve needs at least 2 points.": "Dieser Punkt lässt sich nicht entfernen: eine Lampenkurve braucht mindestens 2 Punkte.",
  "Point removed": "Punkt entfernt",
  "{where}: automation may override has no effect, the scene overrides manual changes": "{where}: „Automatik darf übersteuern“ wirkt nicht, die Szene übersteuert Handänderungen",
  "A change by hand pauses this scene for that lamp.": "Eine Handänderung pausiert diese Szene für die betroffene Lampe.",
  "Unsaved changes": "Ungespeichert",
  "Other scenes": "Andere Szenen",
  "▲ this scene wins on this lamp": "▲ diese Szene gewinnt bei dieser Lampe",
  "▼ another scene wins on this lamp": "▼ eine andere Szene gewinnt bei dieser Lampe",
  "= same strength: the one that came on last wins": "= gleich stark: die zuletzt eingeschaltete gewinnt",
  "This differs from the scene ranking because “Automation may override” is on for this lamp.": "Das weicht von der Szenen-Rangfolge ab, weil bei dieser Lampe „Automatik darf übersteuern“ aktiv ist.",
  "Delete scene “{name}”?": "Szene „{name}“ löschen?",
  Keep: "Behalten",
  "Keep editing": "Weiter bearbeiten",
  "Scene deleted": "Szene gelöscht",
  Less: "Weniger",
  "The points now have clock times (sunset today: {time}).": "Die Punkte haben jetzt Uhrzeiten (Sonnenuntergang heute: {time}).",
  "The points now count from the sunset (sunset today: {time}).": "Die Punkte zählen jetzt ab Sonnenuntergang (Sonnenuntergang heute: {time}).",
  "The sunset of today is not known here. Convert the points with an assumed sunset at {time}?": "Der Sonnenuntergang von heute ist hier nicht bekannt. Die Punkte mit einem angenommenen Sonnenuntergang um {time} umrechnen?",
  Convert: "Umrechnen",
  "Stays on: the lamp needs a brightness track with 2 points, else nothing would be left to set.": "Bleibt an: die Lampe braucht eine Helligkeitsspur mit 2 Punkten, sonst bliebe nichts zu setzen.",
  "Dragging this point also moves the colour point at the same time.": "Beim Ziehen wandert auch der Farbpunkt zur gleichen Zeit mit.",
  "Dragging this point also moves the brightness point at the same time.": "Beim Ziehen wandert auch der Helligkeitspunkt zur gleichen Zeit mit.",
  "About this lamp": "Zur Lampe",
  "Copy from lamp": "Von Lampe übernehmen",
  "Not in online mode: switch to Edit first": "Nicht im Online-Modus: erst auf Bearbeiten umschalten",
  "Open a plan first": "Zuerst einen Plan öffnen",
  "Select a block first": "Zuerst einen Baustein auswählen",
  "Nothing to undo": "Nichts rückgängig zu machen",
  "Nothing to redo": "Nichts wiederherzustellen",
  "Select exactly one block first": "Zuerst genau einen Baustein auswählen",
  "Select a block or wire first": "Zuerst einen Baustein oder Draht auswählen",
  "Click or drag onto the canvas to add": "Klicken oder auf die Zeichenfläche ziehen zum Hinzufügen",
  "Plan is locked (view only). Tap the lock button to edit.": "Plan ist gesperrt (nur Ansicht). Zum Bearbeiten das Schloss antippen.",
  "value out of range": "Wert außerhalb des Bereichs",
  Online: "Online",
  "Move to …": "Verschieben nach …",
  "{key} of {name} reset to default": "{key} von {name} auf Standard zurückgesetzt",
  "All own settings of {name} reset": "Alle eigenen Einstellungen von {name} zurückgesetzt",
  "Blind {name} removed": "Jalousie {name} entfernt",
  "{key}: a number": "{key}: eine Zahl",
  "Unknown setting": "Unbekannte Einstellung",
  "Unknown setting: kept as it is, edit it in the JSON": "Unbekannte Einstellung: bleibt unverändert, im JSON bearbeiten",
  "Back to the default ({value})": "Zurück zum Standard ({value})",
  "Reset {key} to default": "{key} auf Standard zurücksetzen",
  "Window type…": "Fenstertyp…",
  "Own settings": "Eigene Einstellungen",
  "Reset all": "Alle zurücksetzen",
  "Advanced: JSON": "Erweitert: JSON",
  "Inherits the room settings. Add a setting to deviate for this blind.": "Übernimmt die Raumeinstellungen. Eine Einstellung hinzufügen, um bei dieser Jalousie abzuweichen.",
  "Add setting": "Einstellung hinzufügen",
  "First version": "Erste Version",
  "1 block": "1 Baustein",
  "1 wire": "1 Draht",
  "{n} wires": "{n} Drähte",
  "{a} and {b}": "{a} und {b}",
  added: "hinzugefügt",
  removed: "entfernt",
  changed: "geändert",
  "first version": "erste Version",
  "Jump anyway?": "Trotzdem springen?",
  Jump: "Springen",
  "This cannot be undone.": "Das lässt sich nicht rückgängig machen.",
  "Locked – tap the lock to edit": "Gesperrt – Schloss antippen zum Bearbeiten",
  Unlock: "Entsperren",
  "Save as snippet": "Als Snippet speichern",
  "The existing snippet is replaced.": "Das vorhandene Snippet wird ersetzt.",
  Overwrite: "Überschreiben",
  "Block type “{name}” already exists": "Bausteintyp „{name}“ gibt es schon",
  "“{name}” ({id}) exists with other content. Import it as new block type “{copy}”, or cancel to use the existing one.": "„{name}“ ({id}) gibt es schon mit anderem Inhalt. Als neuen Bausteintyp „{copy}“ importieren, oder abbrechen und den vorhandenen verwenden.",
  "Import as new": "Als neu importieren",
  "The plan was never saved and is lost.": "Der Plan wurde nie gespeichert und geht verloren.",
  "Restore deleted plan “{name}”?": "Gelöschten Plan „{name}“ wiederherstellen?",
  "Revision {rev} comes back, switched off.": "Revision {rev} kommt zurück, ausgeschaltet.",
  "Save anyway": "Trotzdem speichern",
  "not saved yet": "noch nicht gespeichert",
  "New group": "Neue Gruppe",
  "Sheet menu": "Blattmenü",
  "Sheet menu: rename, delete, switch off": "Blattmenü: umbenennen, löschen, ausschalten",
  "Your changes to the open plan are not saved.": "Deine Änderungen am offenen Plan sind nicht gespeichert.",
  "Rename sheet…": "Blatt umbenennen…",
  "Delete sheet…": "Blatt löschen…",
  "Only an empty sheet can be deleted": "Nur ein leeres Blatt lässt sich löschen",
  "Global control": "Globale Steuerung",
  "Room control": "Raumsteuerung",
  "(no title)": "(ohne Titel)",
  "Active: {title}": "Aktiv: {title}",
  Add: "Hinzufügen",
  "At most {n} events.": "Höchstens {n} Termine.",
  "Delete: {title}": "Löschen: {title}",
  "Deleted: {title}": "Gelöscht: {title}",
  "Does not repeat": "Keine Wiederholung",
  "Duplicate: {title}": "Duplizieren: {title}",
  "Edit: {title}": "Bearbeiten: {title}",
  "Ends the next day.": "Endet am nächsten Tag.",
  "Enter a real date.": "Bitte ein Datum eingeben, das es gibt.",
  "Enter a start time.": "Bitte eine Startzeit eingeben.",
  "Enter a title.": "Bitte einen Titel eingeben.",
  "Enter an end time.": "Bitte eine Endzeit eingeben.",
  "Event {n}{title}: {problem}": "Termin {n}{title}: {problem}",
  "Every day": "Jeden Tag",
  "Every month": "Jeden Monat",
  "Every week": "Jede Woche",
  "Every year": "Jedes Jahr",
  Finished: "Beendet",
  "First date": "Erstes Datum",
  "Months without a day {day} are skipped.": "Monate ohne den {day}. werden übersprungen.",
  "Next occurrences": "Nächste Termine",
  "Next: {when}": "Nächster: {when}",
  "No end": "Kein Ende",
  "No events yet. Add one to get started.": "Noch keine Termine. Mit „Termin hinzufügen“ geht es los.",
  "No upcoming event.": "Kein bevorstehender Termin.",
  "None: this event is over.": "Keine: dieser Termin ist vorbei.",
  "Only in leap years.": "Nur in Schaltjahren.",
  "Past events": "Vergangene Termine",
  Repeat: "Wiederholung",
  "Repeat until (optional)": "Wiederholen bis (optional)",
  "Running: {when}": "Läuft: {when}",
  "The events are saved with the plan when you apply the dialog. Times are local time of the Home Assistant time zone.": "Die Termine werden mit dem Plan gespeichert, wenn der Dialog übernommen wird. Die Zeiten sind Ortszeit der Home-Assistant-Zeitzone.",
  "The last day is before the date.": "Der letzte Tag liegt vor dem Datum.",
  "{n} of {max} events": "{n} von {max} Terminen",
  "{title} (copy)": "{title} (Kopie)",
  "Event title": "Titel des Termins",
  "Start time": "Beginn (Uhrzeit)",
  "End time": "Ende (Uhrzeit)",
  "Calendar events": "Kalendertermine",
  "Cancel event": "Termin verwerfen",
  "New event": "Neuer Termin",
  "Edit event": "Termin bearbeiten",
  "Every {weekday}": "Jeden {weekday}",
  "Every month on day {day}": "Jeden Monat am {day}.",
  "Every year on {date}": "Jedes Jahr am {date}",
  "until {date}": "bis {date}",
  "Title filter": "Titelfilter",
  "Only events whose title contains this word count. Empty = all events.": "Nur Termine, deren Titel dieses Wort enthält, zählen. Leer = alle Termine.",
  "Calendar changed. The plan still has to be saved.": "Kalender geändert. Der Plan muss noch gespeichert werden.",
  Requests: "Anforderungen",
  "No requests": "Keine Anforderungen",
  "1 request": "1 Anforderung",
  "{n} requests": "{n} Anforderungen",
  "Base (state before the first request)": "Basis (Zustand vor der ersten Anforderung)",
  "Hand pause: automatic requests wait until the room is empty": "Handpause: automatische Anforderungen warten, bis der Raum leer ist",
  "Overrides manual changes: ends the hand pause and ranks above older requests": "Übersteuert Hand: beendet die Handpause und hat Vorrang vor älteren Anforderungen",
  "In control": "Steuert",
  Outranked: "Überstimmt",
  Waiting: "Wartet",
  "Decided by": "Entscheidung durch",
  "Sun on the glass": "Sonne auf der Scheibe",
  "Controlled by": "Gesteuert von",
  Result: "Ergebnis",
  "Brightness set": "Helligkeit gesetzt",
  "Brightness read back": "Helligkeit Rückmeldung",
  "Colour set": "Farbe gesetzt",
  "Colour read back": "Farbe Rückmeldung",
  "Comes from": "Kommt von",
  "Goes to": "Geht an",
  "Belongs to": "Gehört dazu",
  "States over time": "Zustände im Zeitverlauf",
  "Without change ({n})": "Ohne Änderung ({n})",
  "Internal inputs": "Interne Eingänge",
  "Show all inputs and outputs": "Alle Ein- und Ausgänge zeigen",
  "not set": "nicht gesetzt",
  "Event (point to it for details)": "Ereignis (zum Anzeigen der Details darauf zeigen)",
  Night: "Nacht",
  "Invalid: a value is missing": "Ungültig: ein Wert fehlt",
  "No value: {names}": "Ohne Wert: {names}",
  "{a}, {b} and {n} more": "{a}, {b} und {n} weitere",
  "Presence input not wired": "Anwesenheit nicht verdrahtet",
  Light: "Licht",
  Heating: "Heizung",
  sends: "sendet",
  receives: "empfängt",
  "Requests in effect": "Wirksame Anforderungen",
  "time of day": "Uhrzeit",
  "Recorded coarsely (small changes are not kept)": "Grob aufgezeichnet (kleine Änderungen werden übersprungen)",
  "Also active": "Zusätzlich aktiv",
  "Data bundle": "Datenbündel",
  Number: "Zahl",
  "On-off": "An-Aus",
  Details: "Details",
  "The plan is locked: values are shown, nothing can be changed.": "Der Plan ist gesperrt: die Werte werden angezeigt, es kann nichts geändert werden.",
  "Plan is locked: tap the lock to edit": "Plan ist gesperrt: zum Bearbeiten das Schloss antippen",
  "Selection deleted": "Auswahl gelöscht",
  "Wire deleted": "Verbindung gelöscht",
  "{n} wires deleted": "{n} Verbindungen gelöscht",
  "Block deleted": "Baustein gelöscht",
  "{n} blocks deleted": "{n} Bausteine gelöscht",
  // debug tab on phones: fixes after the blind test
  "Show all {n}": "Alle {n} zeigen",
  "Not a fault: only the optional output {names} has no value": "Kein Fehler: nur der optionale Ausgang {names} hat keinen Wert",
  "since {from}, until {to}, {dur}": "seit {from}, bis {to}, {dur}",
  "since {from}, still going, {dur}": "seit {from}, läuft noch, {dur}",
  "interrupted briefly": "kurz unterbrochen",
  "the start of the range": "dem Beginn des Bereichs",
  "Clear the cursor: show the current state": "Cursor entfernen: aktuellen Zustand zeigen",
  "Step test: the valve is opened for a set time to measure how fast the room and the floor warm up.": "Sprungtest: das Ventil wird für eine feste Zeit geöffnet, um zu messen, wie schnell sich Raum und Boden erwärmen.",
  "Manual move: the blind was moved by hand (switch, app or its own button), not by the automation.": "Handfahrt: die Jalousie wurde von Hand bewegt (Taster, App oder eigene Taste), nicht von der Automatik.",
  "Evening question: in the evening YAAC asks by push message whether the blinds should close for privacy.": "Abendfrage: abends fragt YAAC per Push-Nachricht, ob die Jalousien zum Sichtschutz schließen sollen.",
  "Coming home in the dark: someone arrived after dark, so the blinds close for privacy.": "Heimkehr im Dunkeln: jemand kam nach Einbruch der Dunkelheit heim, deshalb schließen die Jalousien zum Sichtschutz.",
  "Change counter: goes up by one every time the house mode changes.": "Änderungszähler: steigt um eins, sobald sich der Hausmodus ändert.",
  "Room model error: how far the fitted room model is off from the measured temperatures (smaller is better).": "Fehler des Raummodells: wie weit das angepasste Raummodell von den gemessenen Temperaturen abweicht (kleiner ist besser).",
  "Requests in effect: the requests that decide what the lamp does now; the one with the highest priority wins.": "Wirksame Anforderungen: die Anforderungen, die gerade bestimmen, was die Lampe tut; die mit der höchsten Priorität gewinnt.",
  "Base: the state of the lamp before any request, what it returns to when no request is left.": "Basis: der Zustand der Lampe vor jeder Anforderung, auf den sie zurückfällt, wenn keine mehr übrig ist."
}, J = "CFG", z = "kind", _ = "preset", Ze = "BLIND_CFG";
function pe(t, e) {
  const n = e == null ? void 0 : e[z];
  return typeof n == "string" && n ? n : String(t.params[z] ?? "blind");
}
function fe(t, e) {
  var n;
  return (n = t.schemas) == null ? void 0 : n[pe(t, e ?? t.params)];
}
function an(t, e) {
  var r;
  const n = pe(t, e), i = (r = t.schemas) == null ? void 0 : r[n];
  if (!i) return t;
  const s = {}, a = { [z]: t.meta[z] ?? {} };
  a[_] = { options: ["", ...Object.keys(i.presets)], presets: i.presets };
  for (const [d, l] of Object.entries(i.fields)) {
    const { default: h, ...c } = l;
    s[d] = h, a[d] = c;
  }
  return {
    ...t,
    cfgKind: n,
    params: { [z]: n, [_]: "", ...s },
    meta: a,
    port_desc: { ...t.port_desc, ...i.texts.preset ? { [_]: i.texts.preset } : {}, ...i.texts.fields },
    ...i.texts.names && Object.keys(i.texts.names).length ? { labels: { ...t.labels, ...i.texts.names } } : {}
  };
}
function rn(t) {
  const e = fe(t);
  return e ? e.groups.map((n) => ({
    group: n,
    title: e.texts.groups[n] ?? n,
    keys: Object.keys(t.params).filter((i) => {
      var s;
      return ((s = t.meta[i]) == null ? void 0 : s.group) === n;
    })
  })).filter((n) => n.keys.length) : [];
}
function on(t, e) {
  var n;
  return ((n = fe(t)) == null ? void 0 : n.texts.presets[e]) ?? e;
}
function ln(t, e) {
  var n, i;
  return ((i = (n = t.schemas) == null ? void 0 : n[e]) == null ? void 0 : i.texts.title) ?? e;
}
function be(t, e) {
  var n, i;
  return ((i = (n = t.meta[_]) == null ? void 0 : n.presets) == null ? void 0 : i[e]) ?? {};
}
function hn(t, e, n) {
  const i = be(t, e);
  return n in i ? i[n] : t.params[n];
}
function We(t, e, n) {
  const i = t.params[n], s = be(t, String(e[_] ?? ""));
  return Object.prototype.hasOwnProperty.call(e, n) ? e[n] !== i || n in s ? "set" : null : n in s && s[n] !== i ? "preset" : null;
}
function Ue(t) {
  return t.cfg ? Object.keys(t.params).filter((e) => {
    var n;
    return (n = t.meta[e]) == null ? void 0 : n.group;
  }) : [];
}
function dn(t, e) {
  const n = Ue(t);
  if (!n.length) return [];
  if (!e) return [{ group: "", title: "", keys: n }];
  const i = [...new Set(n.map((s) => String(t.meta[s].group)))].filter((s) => !e.groups.includes(s));
  return [...e.groups, ...i].map((s) => ({ group: s, title: e.texts.groups[s] ?? s, keys: n.filter((a) => t.meta[a].group === s) })).filter((s) => s.keys.length);
}
function un(t, e) {
  var n;
  return (n = t == null ? void 0 : t.fields[e]) == null ? void 0 : n.default;
}
function cn(t, e, n) {
  return n.filter((i) => We(t, e, i) !== null);
}
function mn(t) {
  return t.type !== Ze ? t : { ...t, type: J, params: { [z]: "blind", ...t.params ?? {} } };
}
const Me = "blind";
function gn(t, e) {
  var i, s;
  const n = t.cfg ?? (t.type === "BLINDS" ? Me : void 0);
  return n ? (s = (i = e.get(J)) == null ? void 0 : i.schemas) == null ? void 0 : s[n] : void 0;
}
function Ke(t) {
  const e = t.find((n) => n.type === J);
  return e != null && e.schemas ? t.map((n) => {
    var a, r;
    const i = n.cfg ? (r = (a = e.schemas) == null ? void 0 : a[n.cfg]) == null ? void 0 : r.texts.names : void 0;
    if (!i) return n;
    const s = Object.fromEntries(Object.entries(i).filter(([d]) => {
      var l;
      return (l = n.meta[d]) == null ? void 0 : l.group;
    }));
    return Object.keys(s).length ? { ...n, labels: { ...s, ...n.labels } } : n;
  }) : t;
}
let w = "en";
function pn(t) {
  const e = t != null && t.toLowerCase().startsWith("de") ? "de" : "en", n = e !== w;
  return w = e, n;
}
function fn() {
  return w;
}
function Ie(t) {
  return t.replace(/\s*[·,]?\s*Alt\+(?:drag|Ziehen)[^·;)]*/g, "").replace(/Doppelklick/g, "Doppeltippen").replace(/Rechtsklick/g, "Lang drücken").replace(/Klick auf/g, "Tippen auf").replace(/Klick(en)?:/g, "Tippen:").replace(/double-click/g, "double-tap").replace(/Double-click/g, "Double-tap").replace(/right-click/g, "long-press").replace(/click target/g, "tap target").replace(/Click:/g, "Tap:");
}
let oe = null;
function Ge() {
  return oe ?? (oe = typeof matchMedia == "function" && matchMedia("(pointer: coarse)").matches), oe;
}
function o(t, e) {
  let n = w === "de" ? Oe[t] ?? t : t;
  return Ge() && /click|Klick|Alt\+|Doppel/i.test(n) && (n = Ie(n)), e ? n.replace(/\{(\w+)\}/g, (i, s) => s in e ? String(e[s]) : i) : n;
}
function bn() {
  return w === "de" ? "de-DE" : "en-US";
}
function Ve(t) {
  const e = {};
  for (const n of Object.values(t.i18n ?? {}))
    for (const [i, s] of Object.entries(n.params ?? {})) {
      const a = t.blocks.find((r) => r.id === i);
      if (a)
        for (const r of Object.keys(s)) (e[i] ?? (e[i] = {}))[r] = a.params[r];
    }
  return e;
}
function wn(t, e = w) {
  return t.map((n) => {
    if (!n.i18n) return n;
    const i = n.i18n.en ?? {
      name: n.name,
      desc: n.desc,
      comments: Object.fromEntries(n.blocks.filter((h) => h.comment).map((h) => [h.id, h.comment])),
      expose: Object.fromEntries(
        n.blocks.filter((h) => h.expose && Object.keys(h.expose).length).map((h) => [h.id, Object.values(h.expose)[0].name ?? ""])
      ),
      params: Ve(n)
    }, s = e === "en" ? void 0 : n.i18n[e], a = { ...i.comments, ...(s == null ? void 0 : s.comments) ?? {} }, r = { ...i.expose, ...(s == null ? void 0 : s.expose) ?? {} }, d = (h) => {
      var u, g;
      const c = { ...(u = i.params) == null ? void 0 : u[h.id], ...(g = s == null ? void 0 : s.params) == null ? void 0 : g[h.id] };
      return Object.keys(c).length ? { ...h, params: { ...h.params, ...c } } : h;
    }, l = (h) => {
      if (!h.expose || !r[h.id]) return h;
      const c = Object.fromEntries(Object.entries(h.expose).map(([u, g]) => [u, { ...g, name: r[h.id] }]));
      return { ...h, expose: c };
    };
    return {
      ...n,
      name: (s == null ? void 0 : s.name) || i.name || n.name,
      desc: (s == null ? void 0 : s.desc) || i.desc,
      blocks: n.blocks.map((h) => d(l(a[h.id] ? { ...h, comment: a[h.id] } : h))),
      i18n: { ...n.i18n, en: i }
    };
  });
}
function kn(t, e = w) {
  return Ke(t.map((n) => {
    var a, r;
    const i = ((a = n.i18n) == null ? void 0 : a.en) ?? { title: n.title, desc: n.desc, port_desc: n.port_desc, ...n.labels ? { labels: n.labels } : {} }, s = e === "en" || (r = n.i18n) == null ? void 0 : r[e];
    return {
      ...n,
      title: (s == null ? void 0 : s.title) || i.title,
      desc: (s == null ? void 0 : s.desc) || i.desc,
      port_desc: { ...i.port_desc, ...(s == null ? void 0 : s.port_desc) ?? {} },
      // (labels set by a former call for a block that reads settings are not its own: back to the original)
      ...n.cfg || n.param_names ? { labels: n.param_names ? { ...n.param_names.en ?? {}, ...n.param_names[e] ?? {}, ...i.labels ?? {} } : i.labels } : {},
      i18n: { ...n.i18n, en: i },
      ...n.schemas ? { schemas: je(n.schemas, e) } : {}
    };
  }));
}
function je(t, e) {
  return Object.fromEntries(
    Object.entries(t).map(([n, i]) => {
      var d, l;
      const s = ((d = i.i18n) == null ? void 0 : d.en) ?? i.texts, a = e === "en" || (l = i.i18n) == null ? void 0 : l[e], r = a ? {
        ...s,
        ...a,
        groups: { ...s.groups, ...a.groups },
        presets: { ...s.presets, ...a.presets },
        fields: { ...s.fields, ...a.fields },
        names: { ...s.names, ...a.names }
      } : s;
      return [n, { ...i, texts: r, i18n: { ...i.i18n, en: s } }];
    })
  );
}
const Je = [
  // simulation and backtest (yaac/sim/*, yaac/replay)
  [/^the simulation has ended$/, () => o("the simulation has ended")],
  [/^at most (?<n>\d+) simulations at a time$/, (t) => o("at most {n} simulations at a time", t)],
  [/^the start must be in the past$/, () => o("The start must be in the past")],
  [/^the start can be at most 31 days back$/, () => o("The start can be at most 31 days back")],
  [/^unknown simulation session$/, () => o("unknown simulation session")],
  [/^simulation is closed$/, () => o("the simulation has ended")],
  [/^speed must be one of (?<list>[\d, ]+)$/, (t) => o("speed must be one of {list}", t)],
  [/^jump must be between 0 and (?<s>\d+) s$/, (t) => o("jump must be between 0 and {s} s", t)],
  [/^(?<id>\S+) is not an input block$/, (t) => o("{id} is not an input block", t)],
  [/^not input blocks: (?<ids>.+)$/, (t) => o("not input blocks: {ids}", t)],
  [/^unknown block (?<id>\S+)$/, (t) => o("unknown block {id}", t)],
  [/^(?<key>\S+) is not an output$/, (t) => o("{key} is not an output", t)],
  [/^(?<id>\S+): ports change, restart needed$/, (t) => o("{id}: ports change, restart needed", t)],
  [/^a signal must be an object or null$/, () => o("a signal must be an object or null")],
  [/^bad value (?<value>.+) for (?<type>\w+): (?<why>.*)$/, (t) => o("bad value {value} for {type}: {why}", t)],
  [/^replay span is limited to 31 days$/, () => o("the span is limited to 31 days")],
  [/^t1 must be after t0$/, () => o("the end must be after the start")],
  [/^the states of the running plan need a start from now$/, () => o("the states of the running plan need a start from now")],
  [/^plan (?<id>\S+) is not running$/, (t) => o("plan {id} is not running", t)],
  [/^unknown scenario (?<name>.+)$/, (t) => o("unknown scenario {name}", t)],
  [/^scenario (?<name>.+): name used twice$/, (t) => o("scenario {name}: name used twice", t)],
  [/^block '(?<id>[^']+)': step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (t) => o("{id}: step_s must be at least {min} s (empty = automatic)", t)],
  [/^(?<id>\S+): step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (t) => o("{id}: step_s must be at least {min} s (empty = automatic)", t)],
  [
    /^write-back loop on (?<entity>\S+)$/,
    (t) => o("write-back loop on {entity}: the plan's writes feed its own inputs again and again at one instant", t)
  ],
  [
    /^Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan$/,
    () => o('Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan')
  ],
  [/^Python code blocks are disabled$/, () => o("Python code blocks are disabled")],
  // plan warnings (engine/manager.py _warnings, engine/plan_checks.py)
  [/^(?<id>\S+): no entity$/, (t) => o("{id}: no entity", t)],
  [/^(?<id>\S+): no action$/, (t) => o("{id}: no action", t)],
  [/^(?<id>\S+): action without entity blocked \(dev mode\)$/, (t) => o("{id}: action without entity blocked (dev mode)", t)],
  [/^(?<id>\S+): action of another domain blocked \(dev mode\)$/, (t) => o("{id}: action of another domain blocked (dev mode)", t)],
  [/^(?<id>\S+): blocked \(dev mode: no network, MQTT only to yaac_test\/ topics\)$/, (t) => o("{id}: blocked (dev mode: no network, MQTT only to yaac_test/ topics)", t)],
  [/^(?<id>\S+): blocked \(dev mode: pollers only GET\)$/, (t) => o("{id}: blocked (dev mode: pollers only GET)", t)],
  [/^(?<id>\S+): (?<entity>\S+) blocked \(dev mode: only \*\.yaac_test_\*\)$/, (t) => o("{id}: {entity} blocked (dev mode: only *.yaac_test_*)", t)],
  [/^(?<id>\S+): (?<entity>\S+) is input and output \(loop via HA\)$/, (t) => o("{id}: {entity} is input and output (loop via HA)", t)],
  [
    /^(?<id>\S+): (?<entity>\S+) is a switch without fallback and on_stop: it keeps its state when the plan stops or its source fails$/,
    (t) => o("{id}: {entity} is a switch without fallback and on_stop: it keeps its state when the plan stops or its source fails", t)
  ],
  [/^(?<id>\S+): (?<entity>\S+) is also written by (?<others>.+)$/, (t) => o("{id}: {entity} is also written by {others}", t)],
  [/^(?<id>\S+): no REF_OUT named '(?<name>[^']*)'$/, (t) => o("{id}: no REF_OUT named {name}", t)],
  [
    /^(?<id>\S+): REF_OUT '(?<name>[^']*)' is in plan '(?<plan>[^']*)', which is not running$/,
    (t) => o("{id}: REF_OUT {name} is in plan {plan}, which is not running", t)
  ],
  [
    /^(?<id>\S+): nobody receives message channel '(?<name>[^']*)' \(no running plan has a message channel input with that name\): the messages are lost$/,
    (t) => o("{id}: nobody receives message channel {name} (no running plan has a message channel input with that name): the messages are lost", t)
  ],
  [
    /^(?<id>\S+): manual value on(?: since (?<when>.+? UTC))?, (?:ends after (?<h>[\d.]+) h|never ends \(hand_max_h 0\))$/,
    (t) => `${o("{id}: manual value on", t)}${t.when ? ` ${o("since {when}", t)}` : ""}, ${t.h ? o("ends after {h} h", t) : o("never ends (hand_max_h 0)")}`
  ],
  [
    /^(?<dst>\S+): wire from (?<src>\S+) crosses sheets \('(?<a>[^']*)' -> '(?<b>[^']*)'\) and is not drawn; use a jump mark pair \(JUMP_OUT \/ JUMP_IN\)$/,
    (t) => o("{dst}: wire from {src} crosses sheets ({a} -> {b}) and is not drawn; use a jump mark pair (JUMP_OUT / JUMP_IN)", t)
  ],
  [
    /^(?<id>\S+): the rounding or deadband behind OUT can move the value by up to (?<worst>\S+), which is above tol (?<tol>\S+): the echo can start a manual pause by itself\. Raise tol above it or use a finer step$/,
    (t) => o("{id}: the rounding or deadband behind OUT can move the value by up to {worst}, which is above tol {tol}: the echo can start a manual pause by itself. Raise tol above it or use a finer step", t)
  ],
  [
    /^(?<id>\S+): (?<type>\w+) (?<bid>\S+) changes the value behind OUT and FREEZE is not wired: the change can look like a manual one$/,
    (t) => o("{id}: {type} {bid} changes the value behind OUT and FREEZE is not wired: the change can look like a manual one", t)
  ],
  [
    /^(?<id>\S+): ACT reads (?<act>\S+) but the output behind OUT writes (?<written>.+): the manual change is compared with another value$/,
    (t) => o("{id}: ACT reads {act} but the output behind OUT writes {written}: the manual change is compared with another value", t)
  ],
  [
    /^(?<id>\S+): SP should be the value at the input of (?<out>\S+) \(the value written to (?<act>\S+)\), not another source: own writes would count as manual changes$/,
    (t) => o("{id}: SP should be the value at the input of {out} (the value written to {act}), not another source: own writes would count as manual changes", t)
  ],
  [
    /^(?<id>\S+): only jump marks read this input: use an IN block with the same entity on each sheet instead of relaying it$/,
    (t) => o("{id}: only jump marks read this input: use an IN block with the same entity on each sheet instead of relaying it", t)
  ],
  // jump marks (engine/jumps.py)
  [/^block '(?<id>[^']+)': jump mark without a name$/, (t) => o("{id}: jump mark without a name", t)],
  [/^jump mark '(?<name>[^']+)' has more than one source: (?<ids>.+)$/, (t) => o("jump mark {name} has more than one source: {ids}", t)],
  [/^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' has no source in this plan$/, (t) => o("{id}: jump mark {name} has no source in this plan", t)],
  [
    /^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' is (?<a>\w+), its source is (?<b>\w+)$/,
    (t) => o("{id}: jump mark {name} is {a}, its source is {b}", t)
  ],
  [/^line (?<n>\d+): import is not allowed \(needs the import option\)$/, (t) => o("line {n}: import is not allowed (needs the import option)", t)],
  [
    /^line (?<n>\d+): import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (t) => `${o("line {n}", t)}: ${o("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", t)}`
  ],
  [
    /^import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (t) => o("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", t)
  ],
  [/^line (?<n>\d+): loop limit: more than (?<loops>\d+) loop iterations and calls$/, (t) => o("line {n}: loop limit: more than {loops} loop iterations and calls", t)],
  [
    /^switched off: (?<count>\d+) executions in a row took more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (t) => o("switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)", t)
  ],
  [
    /^switched off: one execution took (?<took>\d+) ms, more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (t) => o("switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)", t)
  ],
  [
    /^switched off: line (?<n>\d+): time limit: ran longer than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (t) => o("switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)", t)
  ]
];
function vn(t) {
  if (w === "en") return t;
  for (const [e, n] of Je) {
    const i = e.exec(t);
    if (i) return n(i.groups ?? {});
  }
  return t;
}
export {
  m as A,
  pe as B,
  J as C,
  wn as D,
  E,
  gn as F,
  z as K,
  _ as P,
  qe as a,
  Xe as b,
  fn as c,
  sn as d,
  an as e,
  vn as f,
  hn as g,
  un as h,
  L as i,
  nn as j,
  Ue as k,
  bn as l,
  dn as m,
  Fe as n,
  fe as o,
  ln as p,
  on as q,
  tn as r,
  pn as s,
  o as t,
  rn as u,
  cn as v,
  en as w,
  We as x,
  mn as y,
  kn as z
};
