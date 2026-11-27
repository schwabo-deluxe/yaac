/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Z = globalThis, dt = Z.ShadowRoot && (Z.ShadyCSS === void 0 || Z.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, pt = Symbol(), xt = /* @__PURE__ */ new WeakMap();
let qt = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== pt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (dt && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = xt.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && xt.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const ie = (o) => new qt(typeof o == "string" ? o : o + "", void 0, pt), et = (o, ...t) => {
  const e = o.length === 1 ? o[0] : t.reduce((s, i, r) => s + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + o[r + 1], o[0]);
  return new qt(e, o, pt);
}, oe = (o, t) => {
  if (dt) o.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), i = Z.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = e.cssText, o.appendChild(s);
  }
}, bt = dt ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return ie(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: re, defineProperty: ne, getOwnPropertyDescriptor: ae, getOwnPropertyNames: ce, getOwnPropertySymbols: le, getPrototypeOf: he } = Object, M = globalThis, wt = M.trustedTypes, de = wt ? wt.emptyScript : "", ot = M.reactiveElementPolyfillSupport, W = (o, t) => o, Q = { toAttribute(o, t) {
  switch (t) {
    case Boolean:
      o = o ? de : null;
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
} }, ut = (o, t) => !re(o, t), kt = { attribute: !0, type: String, converter: Q, reflect: !1, useDefault: !1, hasChanged: ut };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), M.litPropertyMetadata ?? (M.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let R = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = kt) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(t, s, e);
      i !== void 0 && ne(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: i, set: r } = ae(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? kt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(W("elementProperties"))) return;
    const t = he(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(W("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(W("properties"))) {
      const e = this.properties, s = [...ce(e), ...le(e)];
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
      for (const i of s) e.unshift(bt(i));
    } else t !== void 0 && e.push(bt(t));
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
    return oe(t, this.constructor.elementStyles), t;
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
      const n = (((r = s.converter) == null ? void 0 : r.toAttribute) !== void 0 ? s.converter : Q).toAttribute(e, s.type);
      this._$Em = t, n == null ? this.removeAttribute(i) : this.setAttribute(i, n), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var r, n;
    const s = this.constructor, i = s._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const c = s.getPropertyOptions(i), a = typeof c.converter == "function" ? { fromAttribute: c.converter } : ((r = c.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? c.converter : Q;
      this._$Em = i;
      const l = a.fromAttribute(e, c.type);
      this[i] = l ?? ((n = this._$Ej) == null ? void 0 : n.get(i)) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, i = !1, r) {
    var n;
    if (t !== void 0) {
      const c = this.constructor;
      if (i === !1 && (r = this[t]), s ?? (s = c.getPropertyOptions(t)), !((s.hasChanged ?? ut)(r, e) || s.useDefault && s.reflect && r === ((n = this._$Ej) == null ? void 0 : n.get(t)) && !this.hasAttribute(c._$Eu(t, s)))) return;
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
R.elementStyles = [], R.shadowRootOptions = { mode: "open" }, R[W("elementProperties")] = /* @__PURE__ */ new Map(), R[W("finalized")] = /* @__PURE__ */ new Map(), ot == null || ot({ ReactiveElement: R }), (M.reactiveElementVersions ?? (M.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const K = globalThis, _t = (o) => o, Y = K.trustedTypes, At = Y ? Y.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, Vt = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, Gt = "?" + _, pe = `<${Gt}>`, U = document, q = () => U.createComment(""), V = (o) => o === null || typeof o != "object" && typeof o != "function", ft = Array.isArray, ue = (o) => ft(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", rt = `[ 	
\f\r]`, B = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Mt = /-->/g, St = />/g, S = RegExp(`>|${rt}(?:([^\\s"'>=/]+)(${rt}*=${rt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Et = /'/g, Ct = /"/g, Ft = /^(?:script|style|textarea|title)$/i, Jt = (o) => (t, ...e) => ({ _$litType$: o, strings: t, values: e }), m = Jt(1), x = Jt(2), k = Symbol.for("lit-noChange"), y = Symbol.for("lit-nothing"), Pt = /* @__PURE__ */ new WeakMap(), C = U.createTreeWalker(U, 129);
function Zt(o, t) {
  if (!ft(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return At !== void 0 ? At.createHTML(t) : t;
}
const fe = (o, t) => {
  const e = o.length - 1, s = [];
  let i, r = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", n = B;
  for (let c = 0; c < e; c++) {
    const a = o[c];
    let l, u, h = -1, d = 0;
    for (; d < a.length && (n.lastIndex = d, u = n.exec(a), u !== null); ) d = n.lastIndex, n === B ? u[1] === "!--" ? n = Mt : u[1] !== void 0 ? n = St : u[2] !== void 0 ? (Ft.test(u[2]) && (i = RegExp("</" + u[2], "g")), n = S) : u[3] !== void 0 && (n = S) : n === S ? u[0] === ">" ? (n = i ?? B, h = -1) : u[1] === void 0 ? h = -2 : (h = n.lastIndex - u[2].length, l = u[1], n = u[3] === void 0 ? S : u[3] === '"' ? Ct : Et) : n === Ct || n === Et ? n = S : n === Mt || n === St ? n = B : (n = S, i = void 0);
    const p = n === S && o[c + 1].startsWith("/>") ? " " : "";
    r += n === B ? a + pe : h >= 0 ? (s.push(l), a.slice(0, h) + Vt + a.slice(h) + _ + p) : a + _ + (h === -2 ? c : p);
  }
  return [Zt(o, r + (o[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class G {
  constructor({ strings: t, _$litType$: e }, s) {
    let i;
    this.parts = [];
    let r = 0, n = 0;
    const c = t.length - 1, a = this.parts, [l, u] = fe(t, e);
    if (this.el = G.createElement(l, s), C.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = C.nextNode()) !== null && a.length < c; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(Vt)) {
          const d = u[n++], p = i.getAttribute(h).split(_), f = /([.?@])?(.*)/.exec(d);
          a.push({ type: 1, index: r, name: f[2], strings: p, ctor: f[1] === "." ? ge : f[1] === "?" ? me : f[1] === "@" ? $e : st }), i.removeAttribute(h);
        } else h.startsWith(_) && (a.push({ type: 6, index: r }), i.removeAttribute(h));
        if (Ft.test(i.tagName)) {
          const h = i.textContent.split(_), d = h.length - 1;
          if (d > 0) {
            i.textContent = Y ? Y.emptyScript : "";
            for (let p = 0; p < d; p++) i.append(h[p], q()), C.nextNode(), a.push({ type: 2, index: ++r });
            i.append(h[d], q());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Gt) a.push({ type: 2, index: r });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(_, h + 1)) !== -1; ) a.push({ type: 7, index: r }), h += _.length - 1;
      }
      r++;
    }
  }
  static createElement(t, e) {
    const s = U.createElement("template");
    return s.innerHTML = t, s;
  }
}
function H(o, t, e = o, s) {
  var n, c;
  if (t === k) return t;
  let i = s !== void 0 ? (n = e._$Co) == null ? void 0 : n[s] : e._$Cl;
  const r = V(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== r && ((c = i == null ? void 0 : i._$AO) == null || c.call(i, !1), r === void 0 ? i = void 0 : (i = new r(o), i._$AT(o, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = i : e._$Cl = i), i !== void 0 && (t = H(o, i._$AS(o, t.values), i, s)), t;
}
let ye = class {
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
    const { el: { content: e }, parts: s } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? U).importNode(e, !0);
    C.currentNode = i;
    let r = C.nextNode(), n = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (n === a.index) {
        let l;
        a.type === 2 ? l = new N(r, r.nextSibling, this, t) : a.type === 1 ? l = new a.ctor(r, a.name, a.strings, this, t) : a.type === 6 && (l = new ve(r, this, t)), this._$AV.push(l), a = s[++c];
      }
      n !== (a == null ? void 0 : a.index) && (r = C.nextNode(), n++);
    }
    return C.currentNode = U, i;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class N {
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
    t = H(this, t, e), V(t) ? t === y || t == null || t === "" ? (this._$AH !== y && this._$AR(), this._$AH = y) : t !== this._$AH && t !== k && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : ue(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== y && V(this._$AH) ? this._$AA.nextSibling.data = t : this.T(U.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var r;
    const { values: e, _$litType$: s } = t, i = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = G.createElement(Zt(s.h, s.h[0]), this.options)), s);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === i) this._$AH.p(e);
    else {
      const n = new ye(i, this), c = n.u(this.options);
      n.p(e), this.T(c), this._$AH = n;
    }
  }
  _$AC(t) {
    let e = Pt.get(t.strings);
    return e === void 0 && Pt.set(t.strings, e = new G(t)), e;
  }
  k(t) {
    ft(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, i = 0;
    for (const r of t) i === e.length ? e.push(s = new N(this.O(q()), this.O(q()), this, this.options)) : s = e[i], s._$AI(r), i++;
    i < e.length && (this._$AR(s && s._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = _t(t).nextSibling;
      _t(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class st {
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
    if (r === void 0) t = H(this, t, e, 0), n = !V(t) || t !== this._$AH && t !== k, n && (this._$AH = t);
    else {
      const c = t;
      let a, l;
      for (t = r[0], a = 0; a < r.length - 1; a++) l = H(this, c[s + a], e, a), l === k && (l = this._$AH[a]), n || (n = !V(l) || l !== this._$AH[a]), l === y ? t = y : t !== y && (t += (l ?? "") + r[a + 1]), this._$AH[a] = l;
    }
    n && !i && this.j(t);
  }
  j(t) {
    t === y ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class ge extends st {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === y ? void 0 : t;
  }
}
class me extends st {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== y);
  }
}
class $e extends st {
  constructor(t, e, s, i, r) {
    super(t, e, s, i, r), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = H(this, t, e, 0) ?? y) === k) return;
    const s = this._$AH, i = t === y && s !== y || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, r = t !== y && (s === y || i);
    i && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class ve {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    H(this, t);
  }
}
const xe = { I: N }, nt = K.litHtmlPolyfillSupport;
nt == null || nt(G, N), (K.litHtmlVersions ?? (K.litHtmlVersions = [])).push("3.3.3");
const be = (o, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = s._$litPart$;
  if (i === void 0) {
    const r = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = i = new N(t.insertBefore(q(), r), r, void 0, e ?? {});
  }
  return i._$AI(o), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis;
let O = class extends R {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = be(e, this.renderRoot, this.renderOptions);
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
    return k;
  }
};
var Kt;
O._$litElement$ = !0, O.finalized = !0, (Kt = P.litElementHydrateSupport) == null || Kt.call(P, { LitElement: O });
const at = P.litElementPolyfillSupport;
at == null || at({ LitElement: O });
(P.litElementVersions ?? (P.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const we = { attribute: !0, type: String, converter: Q, reflect: !1, hasChanged: ut }, ke = (o = we, t, e) => {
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
function z(o) {
  return (t, e) => typeof e == "object" ? ke(o, t, e) : ((s, i, r) => {
    const n = i.hasOwnProperty(r);
    return i.constructor.createProperty(r, s), n ? Object.getOwnPropertyDescriptor(i, r) : void 0;
  })(o, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function L(o) {
  return z({ ...o, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _e = (o, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(o, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ae(o, t) {
  return (e, s, i) => {
    const r = (n) => {
      var c;
      return ((c = n.renderRoot) == null ? void 0 : c.querySelector(o)) ?? null;
    };
    return _e(e, s, { get() {
      return r(this);
    } });
  };
}
class Xt extends Error {
  constructor(t, e, s = []) {
    super(e), this.code = t, this.errors = s;
  }
}
class Me {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new Xt(s.code ?? "unknown", s.message ?? String(e), s.errors ?? []);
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
const Se = { CHILD: 2 }, Qt = (o) => (...t) => ({ _$litDirective$: o, values: t });
let Yt = class {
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
const Ee = {}, Ot = Qt(class extends Yt {
  constructor() {
    super(...arguments), this.ot = Ee;
  }
  render(o, t) {
    return t();
  }
  update(o, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return k;
    } else if (this.ot === t) return k;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Ce } = xe, Ut = (o) => o, Tt = () => document.createComment(""), j = (o, t, e) => {
  var r;
  const s = o._$AA.parentNode, i = t === void 0 ? o._$AB : t._$AA;
  if (e === void 0) {
    const n = s.insertBefore(Tt(), i), c = s.insertBefore(Tt(), i);
    e = new Ce(n, c, o, o.options);
  } else {
    const n = e._$AB.nextSibling, c = e._$AM, a = c !== o;
    if (a) {
      let l;
      (r = e._$AQ) == null || r.call(e, o), e._$AM = o, e._$AP !== void 0 && (l = o._$AU) !== c._$AU && e._$AP(l);
    }
    if (n !== i || a) {
      let l = e._$AA;
      for (; l !== n; ) {
        const u = Ut(l).nextSibling;
        Ut(s).insertBefore(l, i), l = u;
      }
    }
  }
  return e;
}, E = (o, t, e = o) => (o._$AI(t, e), o), Pe = {}, Oe = (o, t = Pe) => o._$AH = t, Ue = (o) => o._$AH, ct = (o) => {
  o._$AR(), o._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const zt = (o, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(o[i], i);
  return s;
}, Te = Qt(class extends Yt {
  constructor(o) {
    if (super(o), o.type !== Se.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = Ue(o), { values: r, keys: n } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = n, r;
    const c = this.ut ?? (this.ut = []), a = [];
    let l, u, h = 0, d = i.length - 1, p = 0, f = r.length - 1;
    for (; h <= d && p <= f; ) if (i[h] === null) h++;
    else if (i[d] === null) d--;
    else if (c[h] === n[p]) a[p] = E(i[h], r[p]), h++, p++;
    else if (c[d] === n[f]) a[f] = E(i[d], r[f]), d--, f--;
    else if (c[h] === n[f]) a[f] = E(i[h], r[f]), j(o, a[f + 1], i[h]), h++, f--;
    else if (c[d] === n[p]) a[p] = E(i[d], r[p]), j(o, i[h], i[d]), d--, p++;
    else if (l === void 0 && (l = zt(n, p, f), u = zt(c, h, d)), l.has(c[h])) if (l.has(c[d])) {
      const v = u.get(n[p]), it = v !== void 0 ? i[v] : null;
      if (it === null) {
        const vt = j(o, i[h]);
        E(vt, r[p]), a[p] = vt;
      } else a[p] = E(it, r[p]), j(o, i[h], it), i[v] = null;
      p++;
    } else ct(i[d]), d--;
    else ct(i[h]), h++;
    for (; p <= f; ) {
      const v = j(o, a[f + 1]);
      E(v, r[p]), a[p++] = v;
    }
    for (; h <= d; ) {
      const v = i[h++];
      v !== null && ct(v);
    }
    return this.ut = n, Oe(o, a), k;
  }
}), I = 10, T = 20, A = 20, Rt = 80;
function D(o, t = I) {
  return Math.round(o / t) * t;
}
function yt(o) {
  if (!o) return { w: Rt, h: T + A };
  const t = Math.max(Object.keys(o.inputs).length, Object.keys(o.outputs).length, 1), e = Math.max(0, ...Object.keys(o.inputs).map((i) => i.length)) + Math.max(0, ...Object.keys(o.outputs).map((i) => i.length));
  return { w: Math.max(Rt, D(e * 7 + 30, I * 2)), h: T + t * A };
}
function Dt(o, t) {
  const { w: e, h: s } = yt(t);
  return { x: o.x, y: o.y, w: e, h: s };
}
function ze(o, t) {
  if (!t) return [];
  const { w: e } = yt(t), s = [];
  return Object.keys(t.inputs).forEach(
    (i, r) => s.push({ name: i, x: o.x, y: o.y + T + r * A + A / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, r) => s.push({ name: i, x: o.x + e, y: o.y + T + r * A + A / 2, dir: "out" })
  ), s;
}
function Re(o, t, e = 15) {
  if (t.x >= o.x + 2 * e) {
    const i = D((o.x + t.x) / 2);
    return [o, { x: i, y: o.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((o.y + t.y) / 2);
  return [o, { x: o.x + e, y: o.y }, { x: o.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function De(o, t = 6) {
  const e = o.filter((r, n) => n === 0 || r.x !== o[n - 1].x || r.y !== o[n - 1].y);
  if (e.length < 2) return "";
  let s = `M${e[0].x} ${e[0].y}`;
  for (let r = 1; r < e.length - 1; r++) {
    const [n, c, a] = [e[r - 1], e[r], e[r + 1]], l = Math.hypot(c.x - n.x, c.y - n.y), u = Math.hypot(a.x - c.x, a.y - c.y), h = Math.min(t, l / 2, u / 2);
    if (h <= 0 || n.x === c.x && c.x === a.x || n.y === c.y && c.y === a.y) {
      s += `L${c.x} ${c.y}`;
      continue;
    }
    const d = c.x - Math.sign(c.x - n.x) * h, p = c.y - Math.sign(c.y - n.y) * h, f = c.x + Math.sign(a.x - c.x) * h, v = c.y + Math.sign(a.y - c.y) * h;
    s += `L${d} ${p}Q${c.x} ${c.y} ${f} ${v}`;
  }
  const i = e[e.length - 1];
  return `${s}L${i.x} ${i.y}`;
}
function Ht(o, t, e, s) {
  return { x: Math.min(o, e), y: Math.min(t, s), w: Math.abs(e - o), h: Math.abs(s - t) };
}
function He(o, t) {
  return o.x < t.x + t.w && t.x < o.x + o.w && o.y < t.y + t.h && t.y < o.y + o.h;
}
const g = 8, J = 3.5;
function Ie(o) {
  const t = o.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = o.params.value;
  return e == null ? "" : String(e);
}
function Ne(o) {
  return `M0 ${T}V${g}a${g} ${g} 0 0 1 ${g} -${g}H${o - g}a${g} ${g} 0 0 1 ${g} ${g}V${T}Z`;
}
function It(o, t, e) {
  const { w: s, h: i } = yt(t), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", n = Object.entries((t == null ? void 0 : t.inputs) ?? {}), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), a = new Set(o.neg ?? []), l = Ie(o), u = t ? `${t.title} (${o.type})
${t.desc}` : `Unbekannter Typ ${o.type}`, h = (d) => T + d * A + A / 2;
  return x`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"}" data-id=${o.id}
       transform="translate(${o.x} ${o.y})">
      <title>${u}</title>
      ${e ? x`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${i + 8} rx=${g + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${i} rx=${g}></rect>
      <rect class="body" width=${s} height=${i} rx=${g}></rect>
      <path class="header" d=${Ne(s)} fill=${r}></path>
      <text class="symbol" x=${s / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? o.type}</text>
      <text class="id" x="2" y="-5">${o.id}</text>
      ${l ? x`<text class="sub" x=${s / 2} y=${i + 13}>${l}</text>` : ""}
      ${n.map(
    ([d, p], f) => x`
          <g class="port in ${p}" data-port=${d}>
            <title>${d} (${p}): ${(t == null ? void 0 : t.port_desc[d]) ?? ""}</title>
            ${a.has(d) ? x`<circle class="neg" cx=${-J - 1} cy=${h(f)} r=${J + 0.5}></circle>` : x`<circle class="dot" cx="0" cy=${h(f)} r=${J}></circle>`}
            <text x="8" y=${h(f) + 3.5}>${d}</text>
          </g>`
  )}
      ${c.map(
    ([d, p], f) => x`
          <g class="port out ${p}" data-port=${d}>
            <title>${d} (${p}): ${(t == null ? void 0 : t.port_desc[d]) ?? ""}</title>
            <circle class="dot" cx=${s} cy=${h(f)} r=${J}></circle>
            <text x=${s - 8} y=${h(f) + 3.5} text-anchor="end">${d}</text>
          </g>`
  )}
    </g>`;
}
const Le = {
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
function b(o, t = 18) {
  return x`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Le[o] ?? ""}></path></svg>`;
}
var Be = Object.defineProperty, je = (o, t, e, s) => {
  for (var i = void 0, r = o.length - 1, n; r >= 0; r--)
    (n = o[r]) && (i = n(t, e, i) || i);
  return i && Be(t, e, i), i;
};
const lt = "application/x-yaac-block", gt = class gt extends O {
  constructor() {
    super(...arguments), this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.onPointerDown = (t) => {
      if (!this.editor || this.pointerId !== null || t.button !== 0 && t.button !== 1) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = t.button === 1 || this.spaceDown;
      this.classList.toggle("panning", e), this.editor.pointerDown(this.targetOf(t), this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, pan: e });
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
      (e = t.dataTransfer) != null && e.types.includes(lt) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(lt);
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
        e.cancelGesture(), e.selection.clear(), this.requestUpdate();
      else if (s && i === "z" && !t.shiftKey) e.undo();
      else if (s && (i === "y" || i === "z" && t.shiftKey)) e.redo();
      else if (s && i === "a") e.selectAll();
      else if (s && (i === "c" || i === "x")) {
        const a = i === "c" ? e.copySelection() : e.cutSelection();
        a && ((n = navigator.clipboard) == null || n.writeText(JSON.stringify(a)).catch(() => {
        })), this.memo = a ? JSON.stringify(a) : this.memo;
      } else if (s && i === "v") {
        const a = this.memo;
        (((c = navigator.clipboard) == null ? void 0 : c.readText()) ?? Promise.reject()).then((l) => e.paste(l) || (a ? e.paste(a) : !1)).catch(() => a && e.paste(a));
      } else if (t.key.startsWith("Arrow") && !s) {
        const a = t.shiftKey ? 5 : 1, l = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
        e.nudge(l[0] * a, l[1] * a);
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
    for (const e of t.composedPath()) {
      if (e instanceof SVGGElement && e.dataset.id) return { kind: "block", id: e.dataset.id };
      if (e === this) break;
    }
    return { kind: "canvas" };
  }
  fit() {
    var e;
    const t = this.getBoundingClientRect();
    (e = this.editor) == null || e.fit(t.width, t.height);
  }
  renderWires(t, e) {
    const s = this.editor, i = (r, n) => {
      const c = t.get(r);
      if (!c) return null;
      const a = e && e.ids.has(r) ? { ...c, x: c.x + e.dx, y: c.y + e.dy } : c;
      return ze(a, s.model.catalog.get(c.type)).find((l) => l.name === n) ?? null;
    };
    return s.model.plan.wires.map((r) => {
      var l;
      const n = i(r.from[0], r.from[1]), c = i(r.to[0], r.to[1]);
      if (!n || !c) return "";
      const a = ((l = s.model.catalog.get(t.get(r.from[0]).type)) == null ? void 0 : l.outputs[r.from[1]]) ?? "";
      return x`<path class="wire ${a}" d=${De(Re(n, c))}></path>`;
    });
  }
  render() {
    const t = this.editor;
    if (!t) return m``;
    const e = t.viewport, s = t.dragOffset, i = t.marquee, r = I * 2 * e.scale, n = t.selection.list().join(","), c = new Map(t.model.plan.blocks.map((a) => [a.id, a]));
    return m`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(a) => a.preventDefault()}>
        <defs>
          <pattern id="grid" width=${r} height=${r} patternUnits="userSpaceOnUse"
                   x=${(e.x % r + r) % r} y=${(e.y % r + r) % r}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="wires">
            ${Ot([t.model.version, s == null ? void 0 : s.dx, s == null ? void 0 : s.dy, s && n], () => this.renderWires(c, s))}
          </g>
          <g class="blocks">
            ${Ot(
      [t.model.version, n],
      () => Te(
        t.model.plan.blocks,
        (a) => a.id,
        (a) => It(a, t.model.catalog.get(a.type), t.selection.has(a.id))
      )
    )}
          </g>
          ${s ? x`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.model.plan.blocks.filter((a) => s.ids.has(a.id)).map((a) => It(a, t.model.catalog.get(a.type), !0))}
              </g>` : ""}
          ${i ? x`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.model.plan.blocks.length ? "" : m`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${b("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${b("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${b("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
gt.styles = et`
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
    .wire { fill: none; stroke-width: 1.75; stroke-linecap: round; opacity: 0.8; }
    .wire.BOOL { stroke: var(--yaac-bool); }
    .wire.REAL, .wire.INT { stroke: var(--yaac-real); }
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
let tt = gt;
je([
  z({ attribute: !1 })
], tt.prototype, "editor");
customElements.define("yaac-canvas", tt);
var We = Object.defineProperty, te = (o, t, e, s) => {
  for (var i = void 0, r = o.length - 1, n; r >= 0; r--)
    (n = o[r]) && (i = n(t, e, i) || i);
  return i && We(t, e, i), i;
};
const ht = {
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
function Ke(o, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(ht)) s.set(i, []);
  for (const i of o) {
    const r = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${ht[i.category] ?? ""}`;
    e && !r.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const mt = class mt extends O {
  constructor() {
    super(...arguments), this.catalog = [], this.filter = "";
  }
  render() {
    const t = Ke(this.catalog, this.filter);
    return m`
      <label class="search">
        ${b("search", 16)}
        <input type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(e) => this.filter = e.target.value} />
      </label>
      <div class="list">
        ${t.length ? "" : m`<div class="none">Nichts gefunden</div>`}
        ${t.map(
      ([e, s]) => m`
            <h4>${ht[e] ?? e}<span>${s.length}</span></h4>
            ${s.map(
        (i) => m`
                <div class="item" draggable="true" title=${`${i.title} (${i.type})
${i.desc}`}
                     @dragstart=${(r) => {
          r.dataTransfer.setData(lt, i.type), r.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${i.color}">${i.symbol}</span>
                  <span class="text"><span class="name">${i.title || i.type}</span><span class="type">${i.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
mt.styles = et`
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
let F = mt;
te([
  z({ attribute: !1 })
], F.prototype, "catalog");
te([
  L()
], F.prototype, "filter");
customElements.define("yaac-library", F);
function Nt(o) {
  return new Map(o.map((t) => [t.type, t]));
}
class qe {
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
    return this.plan.blocks.filter((e) => He(t, Dt(e, this.catalog.get(e.type)))).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((c) => t.has(c.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, r = -1 / 0, n = -1 / 0;
    for (const c of e) {
      const a = Dt(c, this.catalog.get(c.type));
      s = Math.min(s, a.x), i = Math.min(i, a.y), r = Math.max(r, a.x + a.w), n = Math.max(n, a.y + a.h);
    }
    return { x: s, y: i, w: r - s, h: n - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
class ee {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = "Bausteine hinzufügen";
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => Ge(i, s)));
  }
}
class Ve {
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
class Lt {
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
function Ge(o, t) {
  return o.from[0] === t.from[0] && o.from[1] === t.from[1] && o.to[0] === t.to[0] && o.to[1] === t.to[1];
}
class Fe {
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
function Je(o, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(o.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(o.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function Ze(o) {
  try {
    const t = JSON.parse(o);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function Xe(o, t, e, s) {
  const i = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), n = t.blocks.filter((l) => o.catalog.has(l.type)).map((l) => {
    const u = o.newId(l.type, i);
    return i.add(u), r.set(l.id, u), { ...structuredClone(l), id: u, x: l.x + e, y: l.y + s };
  }), c = t.wires.filter((l) => r.has(l.from[0]) && r.has(l.to[0])).map((l) => ({ ...l, from: [r.get(l.from[0]), l.from[1]], to: [r.get(l.to[0]), l.to[1]] })), a = new ee(n, c);
  return a.label = "Einfügen", a;
}
class Qe {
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
const Bt = 0.2, jt = 4;
class Ye {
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
    this.scale = Math.min(jt, Math.max(Bt, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, i = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = i - t.x, this.y = i - t.y, this.scale = 1;
      return;
    }
    const r = Math.min((e - 2 * i) / t.w, (s - 2 * i) / t.h);
    this.scale = Math.min(jt, Math.max(Bt, Math.min(r, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const ts = 2 * I;
class Wt {
  constructor(t, e) {
    this.selection = new Qe(), this.viewport = new Ye(), this.gesture = { kind: "none" }, this.pasteCount = 0, this.listeners = /* @__PURE__ */ new Set(), this.model = new qe(t, e), this.history = new Fe(this.model), this.model.onChange(() => {
      this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.emit();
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
    return Ht(e.x, e.y, s.x, s.y);
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  pointerDown(t, e, s = {}) {
    if (s.pan) {
      this.gesture = { kind: "pan", last: e };
      return;
    }
    if (t.kind === "block")
      this.selection.click(t.id, !!(s.shift || s.ctrl)), this.selection.has(t.id) && (this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: this.selection.list() });
    else {
      const i = !!(s.shift || s.ctrl);
      i || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: i };
    }
    this.emit();
  }
  pointerMove(t) {
    const e = this.gesture;
    if (e.kind === "pan")
      this.viewport.pan(t.x - e.last.x, t.y - e.last.y), e.last = t;
    else if (e.kind === "move")
      e.dx = D((t.x - e.start.x) / this.viewport.scale), e.dy = D((t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "marquee")
      e.end = t;
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Lt(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = Ht(e.x, e.y, s.x, s.y);
      (i.w > 0 || i.h > 0) && this.selection.set(this.model.blocksIn(i), t.additive);
    }
    this.emit();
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
    const s = this.viewport.toWorld(e), i = this.model.createBlock(t, D(s.x), D(s.y));
    return this.history.run(new ee([i])), this.selection.set([i.id]), this.emit(), i.id;
  }
  deleteSelection() {
    this.selection.size && this.history.run(new Ve(this.selection.list()));
  }
  selectAll() {
    this.selection.set(this.model.plan.blocks.map((t) => t.id)), this.emit();
  }
  /** Move selection by grid steps (arrow keys). */
  nudge(t, e) {
    this.selection.size && this.history.run(new Lt(this.selection.list(), t * I, e * I));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Je(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  paste(t) {
    const e = typeof t == "string" ? Ze(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = ts * this.pasteCount, i = Xe(this.model, e, s, s);
    return i.blocks.length ? (this.history.run(i), this.selection.set(i.blocks.map((r) => r.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
function es(o, t = "") {
  return { id: o, name: t, version: 1, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const X = ["auto", "light", "dark"], se = "yaac-theme";
function ss(o, t, e) {
  return o !== "auto" ? o : t ?? e ? "dark" : "light";
}
function is(o) {
  return X[(X.indexOf(o) + 1) % X.length];
}
function os() {
  try {
    const o = localStorage.getItem(se);
    return X.includes(o) ? o : "auto";
  } catch {
    return "auto";
  }
}
function rs(o) {
  try {
    localStorage.setItem(se, o);
  } catch {
  }
}
const ns = et`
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
var as = Object.defineProperty, w = (o, t, e, s) => {
  for (var i = void 0, r = o.length - 1, n; r >= 0; r--)
    (n = o[r]) && (i = n(t, e, i) || i);
  return i && as(t, e, i), i;
};
const cs = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert"
}, ls = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" }, $t = class $t extends O {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.themeMode = os(), this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    !this.api && this.hass && (this.api = new Me(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", ss(this.themeMode, (s = (e = this.hass) == null ? void 0 : e.themes) == null ? void 0 : s.darkMode, !!((i = this.media) != null && i.matches)));
  }
  toggleTheme() {
    this.themeMode = is(this.themeMode), rs(this.themeMode);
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
    this.setEditor(new Wt(e, Nt(this.catalog))), this.notify("");
  }
  newPlan() {
    const t = `plan_${Date.now().toString(36)}`;
    this.setEditor(new Wt(es(t, "Neuer Plan"), Nt(this.catalog)));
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
    if (!(t instanceof Xt)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden" : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((n) => n.id === e), i = (s == null ? void 0 : s.status) ?? "new", r = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return m`
      <div class="toolbar">
        <div class="brand"><span class="logo">${b("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(n) => this.open(n.target.value)}>
            ${this.plans.map((n) => m`<option value=${n.id} ?selected=${n.id === e}>${n.name || n.id}</option>`)}
            ${t && !s ? m`<option selected value="">${t.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" @click=${() => this.newPlan()}>${b("file")}<span class="label">Neu</span></button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${!(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${b("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${!(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${b("redo")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${!(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${b("trash")}
          </button>
        </div>
        <span class="spacer"></span>
        ${t ? m`<span class="chip ${i}" title=${(s == null ? void 0 : s.error) ?? ""}><span class="led"></span>${cs[i] ?? i}</span>
              <span class="chip count">${t.model.plan.blocks.length} Bausteine</span>` : ""}
        <button title=${ls[this.themeMode]} @click=${() => this.toggleTheme()}>${b(r)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!t} @click=${() => this.save()}>
          ${b("save")}<span class="label">Speichern</span>${t != null && t.history.dirty ? m`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main" @keydown=${(n) => {
      (n.ctrlKey || n.metaKey) && n.key.toLowerCase() === "s" && (n.preventDefault(), this.save());
    }}>
        <yaac-library .catalog=${this.catalog}></yaac-library>
        <yaac-canvas .editor=${t}></yaac-canvas>
        ${this.message ? m`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
$t.styles = [
  ns,
  et`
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
let $ = $t;
w([
  z({ attribute: !1 })
], $.prototype, "hass");
w([
  z({ type: Boolean })
], $.prototype, "narrow");
w([
  z({ attribute: !1 })
], $.prototype, "api");
w([
  L()
], $.prototype, "catalog");
w([
  L()
], $.prototype, "plans");
w([
  L()
], $.prototype, "editor");
w([
  L()
], $.prototype, "message");
w([
  L()
], $.prototype, "messageKind");
w([
  z({ attribute: !1 })
], $.prototype, "themeMode");
w([
  Ae("yaac-canvas")
], $.prototype, "canvas");
customElements.define("yaac-panel", $);
export {
  $ as YaacPanel
};
