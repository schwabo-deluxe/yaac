import { t as l, j as qp, A as E, E as Aa, w as R, i as ce, a as Vt, b as y, c as ie, n as j, r as D, d as Ft, e as di, l as Gp, s as Jp, f as cl, g as Xo } from "./yaac-i18n-ARaSw6jS.js";
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Xp = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Yp(n, t) {
  return (e, s, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(n)) ?? null;
    };
    return Xp(e, s, { get() {
      return o(this);
    } });
  };
}
const Zp = { text: "", group: "", feature: "", onlyFree: !1, onlyRunning: !1 }, Qp = {
  shading: ["move", "position", "auto", "shade_now", "shade_off", "lock", "wind", "frost", "rain"],
  heating: ["offset", "force", "reset"]
}, tu = (n) => n || "shading";
function Pi(n) {
  switch (n) {
    case "move":
      return l("All up / down");
    case "position":
      return l("Position");
    case "auto":
      return l("Automatic");
    case "shade_now":
      return l("Shade now");
    case "shade_off":
      return l("Sun protection off");
    case "lock":
      return l("Lock");
    case "wind":
      return l("Wind protection");
    case "frost":
      return l("Frost protection");
    case "rain":
      return l("Rain protection");
    case "offset":
      return l("Central offset");
    case "force":
      return l("Central mode");
    case "reset":
      return l("End manual pauses");
    default:
      return n;
  }
}
function eu(n) {
  switch (n) {
    case "ok":
      return l("running");
    case "off":
      return l("off");
    case "error":
      return l("error");
    default:
      return l("missing");
  }
}
const fe = (n) => `${n.plan}/${n.block}`;
function Li(n) {
  const t = n.trim();
  if (!t) return [];
  let e;
  try {
    e = JSON.parse(t);
  } catch {
    return null;
  }
  if (!Array.isArray(e)) return null;
  const s = [], i = /* @__PURE__ */ new Set();
  for (const o of e) {
    const a = o;
    if (!a || typeof a.plan != "string" || typeof a.block != "string" || !a.plan || !a.block) continue;
    const r = fe(a);
    i.has(r) || (i.add(r), s.push({ plan: a.plan, block: a.block }));
  }
  return s;
}
function su(n) {
  return JSON.stringify(n.map((t) => ({ plan: t.plan, block: t.block })));
}
function nu(n, t) {
  const e = n.map((i) => ({ ...i, key: fe(i), missing: !1 })), s = new Set(e.map((i) => i.key));
  for (const i of t) {
    const o = fe(i);
    s.has(o) || e.push({
      key: o,
      missing: !0,
      plan: i.plan,
      block: i.block,
      plan_name: i.plan,
      group: "",
      sheet: "",
      sheet_name: "",
      type: "",
      name: i.block,
      room: "",
      features: [],
      state: "missing",
      also_in: []
    });
  }
  return e;
}
const lr = (n) => n.room || n.plan_name;
function iu(n, t) {
  const e = t.text.toLowerCase().split(/\s+/).filter(Boolean);
  return n.filter((s) => {
    if (s.missing) return !0;
    const i = [s.name, lr(s), s.plan_name, s.sheet_name, s.type, s.block].join(" ").toLowerCase();
    return !(!e.every((o) => i.includes(o)) || t.group && s.group !== t.group || t.feature && !s.features.includes(t.feature) || t.onlyFree && s.also_in.length || t.onlyRunning && s.state !== "ok");
  });
}
const dl = (n, t) => {
  switch (t) {
    case "room":
      return lr(n);
    case "plan":
      return n.plan_name;
    case "sheet":
      return n.sheet_name;
    case "type":
      return n.type;
    case "state":
      return n.state;
    default:
      return n.name;
  }
};
function ou(n, t, e = !1) {
  const s = (i, o) => i.localeCompare(o, void 0, { numeric: !0, sensitivity: "base" });
  return [...n].sort((i, o) => i.missing !== o.missing ? i.missing ? -1 : 1 : s(dl(i, t), dl(o, t)) * (e ? -1 : 1) || s(i.name, o.name) || s(i.key, o.key));
}
function au(n, t, e) {
  const s = n.filter((i) => t.has(i.key) && !i.missing);
  return e.map((i) => ({
    feature: i,
    have: s.filter((o) => o.features.includes(i)).length,
    total: s.length
  }));
}
function hl(n, t, e) {
  const s = new Set(t.filter((o) => !o.missing).map((o) => o.key)), i = n.filter((o) => !s.has(fe(o)));
  return e ? [...i, ...t.filter((o) => !o.missing).map((o) => ({ plan: o.plan, block: o.block }))] : i;
}
function ru(n, t) {
  return n.some((s) => fe(s) === t.key) ? n.filter((s) => fe(s) !== t.key) : [...n, { plan: t.plan, block: t.block }];
}
function lu(n, t) {
  const e = new Set(n.map(fe)), s = t.filter((a) => !a.missing), i = s.filter((a) => !e.has(a.key)), o = new Set(s.filter((a) => e.has(a.key)).map((a) => a.key));
  return [...n.filter((a) => !o.has(fe(a))), ...i.map((a) => ({ plan: a.plan, block: a.block }))];
}
function cu(n, t) {
  const e = new Set(t.filter((s) => s.missing).map((s) => s.key));
  return n.filter((s) => !e.has(fe(s)));
}
function pl(n, t) {
  const e = new Set(n.map(fe)), s = new Set(t.map(fe));
  return { added: t.filter((i) => !e.has(fe(i))), removed: n.filter((i) => !s.has(fe(i))) };
}
function du(n) {
  return [...new Set(n.map((t) => t.group).filter(Boolean))].sort((t, e) => t.localeCompare(e));
}
function hu(n) {
  return n.map((t) => {
    const e = Object.entries(t.states).filter(([, i]) => i).map(([i]) => fu(i)), s = t.running ? e.length ? e.join(", ") : l("no state active") : l("not running");
    return `${t.name}: ${s}`;
  });
}
function pu(n) {
  const t = n.find((e) => e.running) ?? n[0];
  return t ? { plan: t.plan, block: t.block, sheet: t.sheet, name: t.name } : null;
}
const uu = (n) => n.some((t) => t.running && Object.values(t.states).some(Boolean));
function fu(n) {
  switch (n) {
    case "lock":
      return l("Lock");
    case "wind":
      return l("Wind protection");
    case "frost":
      return l("Frost protection");
    case "rain":
      return l("Rain protection");
    case "shade_off":
      return l("Sun protection off");
    case "ofs":
      return l("Central offset");
    case "force":
      return l("Central mode");
    default:
      return n;
  }
}
const ul = "yaac-undo:", mu = 720 * 3600 * 1e3, yu = 6e5, gu = 20, vu = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), fo = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
function hi(n) {
  return Array.isArray(n) ? `[${n.map(hi).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${hi(n[t])}`).join(",")}}` : JSON.stringify(n);
}
function bu(n) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < n.length; s++) {
    const i = n.charCodeAt(s);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function Ca(n) {
  return Object.fromEntries(Object.entries(n).filter(([t]) => !vu.has(t)));
}
function Pd(n) {
  const t = Object.fromEntries(n.blocks.map((s) => [s.id, s])), e = Object.fromEntries(n.wires.map((s) => [fo(s), s]));
  return bu(hi({ f: Ca(n), b: t, w: e }));
}
function Yo(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)])) {
    const i = n[s] === void 0 ? null : n[s], o = t[s] === void 0 ? null : t[s];
    hi(i) !== hi(o) && (e[s] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function xu(n, t) {
  const e = {}, s = Yo(Object.fromEntries(n.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = Yo(Object.fromEntries(n.wires.map((a) => [fo(a), a])), Object.fromEntries(t.wires.map((a) => [fo(a), a]))), o = Yo(Ca(n), Ca(t));
  return s && (e.b = s), i && (e.w = i), o && (e.f = o), e;
}
function fl(n, t, e) {
  const s = (o, a, r) => {
    for (const [c, d] of Object.entries(r ?? {})) {
      const h = d[e], p = o.findIndex((u) => a(u) === c);
      if (!h)
        p >= 0 && o.splice(p, 1);
      else if (p >= 0) {
        const u = o[p];
        for (const f of Object.keys(u)) delete u[f];
        Object.assign(u, structuredClone(h));
      } else o.push(structuredClone(h));
    }
  };
  s(n.blocks, (o) => o.id, t.b), s(n.wires, fo, t.w);
  const i = n;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class $u {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    fl(t.plan, this.step.d, 1);
  }
  undo(t) {
    fl(t.plan, this.step.d, 0);
  }
}
class wu {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return ul + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((i) => i.h).lastIndexOf(Pd(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let i = t.filter((r) => s - r.t < mu).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > yu; ) {
      const r = Math.ceil(i.length / 4);
      i = i.slice(r), o += r;
    }
    for (let r = 0; r < 3; r++)
      try {
        i.length ? this.storage.setItem(this.key, a()) : this.storage.removeItem(this.key), this.prune();
        return;
      } catch {
        if (r === 0) this.prune(1);
        else {
          const c = Math.ceil(i.length / 2);
          i = i.slice(c), o += c;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(t = gu) {
    var s;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(ul)) || o === this.key))
        try {
          const a = JSON.parse(this.storage.getItem(o)).steps;
          e.push({ key: o, t: ((s = a.at(-1)) == null ? void 0 : s.t) ?? 0 });
        } catch {
          e.push({ key: o, t: 0 });
        }
    }
    e.sort((i, o) => o.t - i.t);
    for (const { key: i } of e.slice(Math.max(0, t - 1))) this.storage.removeItem(i);
  }
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ku = { CHILD: 2 }, cr = (n) => (...t) => ({ _$litDirective$: n, values: t });
let dr = class {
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
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Mu } = qp, ml = (n) => n, yl = () => document.createComment(""), Gn = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(yl(), i), r = s.insertBefore(yl(), i);
    e = new Mu(a, r, n, n.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== n;
    if (c) {
      let d;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (d = n._$AU) !== r._$AU && e._$AP(d);
    }
    if (a !== i || c) {
      let d = e._$AA;
      for (; d !== a; ) {
        const h = ml(d).nextSibling;
        ml(s).insertBefore(d, i), d = h;
      }
    }
  }
  return e;
}, Us = (n, t, e = n) => (n._$AI(t, e), n), Su = {}, Ld = (n, t = Su) => n._$AH = t, _u = (n) => n._$AH, Zo = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Eu = cr(class extends dr {
  constructor() {
    super(...arguments), this.key = E;
  }
  render(n, t) {
    return this.key = n, t;
  }
  update(n, [t, e]) {
    return t !== this.key && (Ld(n), this.key = t), e;
  }
}), Ou = "LIGHT_SCENE_MGR", Id = ["base", "auto", "manual", "time"], Dd = ["present", "sleep", "guests", "away", "vacation"], gl = 15, Rd = { manual: 50, auto: 20, time: 10 }, Tu = 1e3, Au = 2e4, jd = 20, Cu = Object.fromEntries(Dd.map((n) => [n, 0])), ns = (n) => typeof n == "object" && n !== null && !Array.isArray(n), Ut = (n) => typeof n == "number" && Number.isFinite(n), Ts = (n) => structuredClone(n), Wt = (n) => !!n && Array.isArray(n.curve);
function Nu(n, t) {
  const e = typeof n == "string" ? mo(n) : n, s = typeof t == "string" ? mo(t) : t;
  return e === void 0 || e === "" || typeof n == "string" && !n.trim() ? { scenes: [], auto_scene: vl(s) } : !Array.isArray(e) || !e.every(ns) || s !== void 0 && s !== "" && !ns(s) ? null : { scenes: e.map((o) => {
    const a = Ts(o);
    return ns(a.lamps) || (a.lamps = {}), a;
  }), auto_scene: vl(s) };
}
function vl(n) {
  const t = { ...Cu };
  if (ns(n))
    for (const [e, s] of Object.entries(n)) typeof s == "number" && Number.isInteger(s) && (t[e] = s);
  return t;
}
function mo(n) {
  try {
    return n.trim() ? JSON.parse(n) : void 0;
  } catch {
    return null;
  }
}
function bl(n) {
  return JSON.stringify(n.scenes);
}
function xl(n) {
  return JSON.stringify(n.auto_scene);
}
function $l(n, t) {
  const e = n.lamps[t];
  return e ? Wt(e) ? "curve" : e.bri === 0 ? "off" : "level" : "none";
}
const Pu = { bri: 60, ct: 2700 }, Lu = [
  { t: 0, bri: 60, ct: 2700 },
  { t: 60, bri: 10, ct: 2e3 }
], ne = (n, t, e) => {
  const s = Ts(n), i = s.scenes.find((o) => o.id === t);
  return i && e(i), s;
};
function Iu(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = i.lamps[e];
    if (s === "none")
      delete i.lamps[e];
    else if (s === "off") {
      const a = o && !Wt(o) ? o.down_s : void 0, r = a === void 0 ? { bri: 0 } : { bri: 0, down_s: a };
      o && !Wt(o) && o.yield === !0 && (r.yield = !0), i.lamps[e] = r;
    } else if (i.kind === "time" || s === "curve")
      i.lamps[e] = Wt(o) ? o : { curve: Ts(Lu) };
    else if (o && !Wt(o) && o.bri > 0)
      i.lamps[e] = o;
    else {
      const a = { ...Ts(Pu) };
      o && !Wt(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s), o.yield === !0 && (a.yield = !0)), i.lamps[e] = a;
    }
  });
}
const ki = (n, t) => {
  const e = n.lamps[t];
  return e && !Wt(e) ? e : null;
}, Mi = (n, t, e) => Math.min(e, Math.max(t, n));
function wl(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = ki(i, e);
    o && Ut(s) && (o.bri = Math.round(Mi(s, 0, 100)));
  });
}
function Du(n) {
  if (!n) return "none";
  const t = Wt(n) ? n.curve[0] ?? {} : n;
  return t.ct !== void 0 ? "ct" : t.hs !== void 0 ? "hs" : t.rgb !== void 0 ? "rgb" : "none";
}
function Ru(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = ki(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, s === "ct" ? o.ct = 2700 : s === "hs" ? o.hs = [30, 60] : s === "rgb" && (o.rgb = [255, 255, 255]));
  });
}
function Jn(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = ki(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, Object.assign(o, s));
  });
}
function ju(n, t, e, s, i) {
  return ne(n, t, (o) => {
    const a = ki(o, e);
    a && (i === null || !Number.isFinite(i) ? delete a[s] : a[s] = Math.max(0, i));
  });
}
function zu(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = ki(i, e);
    o && (s ? o.yield = !0 : delete o.yield);
  });
}
function Bu(n) {
  return n.curve.map((t) => `${t.t}:${t.bri ?? "now"}`).join("; ");
}
function Fu(n, t) {
  const e = [];
  for (const s of t.split(";").map((i) => i.trim()).filter(Boolean)) {
    const i = s.indexOf(":"), o = Number(s.slice(0, i).trim().replace(",", ".")), a = s.slice(i + 1).trim(), r = Number(a.replace(",", "."));
    if (i >= 0 && Number.isFinite(o) && a.toLowerCase() === "now") {
      e.push({ t: o, bri: null });
      continue;
    }
    if (i < 0 || !Number.isFinite(o) || !Number.isFinite(r)) return n;
    e.push({ t: o, bri: Math.round(Mi(r, 0, 100)) });
  }
  return e.length < 2 || e.length > jd ? n : (e.sort((s, i) => s.t - i.t), e.forEach((s, i) => {
    s.bri === null && i > 0 && (s.bri = 50);
    const o = n.curve.find((a) => a.t === s.t) ?? n.curve[i];
    s.bri !== null && ((o == null ? void 0 : o.ct) !== void 0 ? s.ct = o.ct : (o == null ? void 0 : o.hs) !== void 0 ? s.hs = [...o.hs] : (o == null ? void 0 : o.rgb) !== void 0 && (s.rgb = [...o.rgb]));
  }), { curve: e });
}
function Hu(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = i.lamps[e];
    Wt(o) && (i.lamps[e] = Fu(o, s));
  });
}
function Uu(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = i.lamps[e];
    if (Wt(o))
      for (const a of o.curve)
        delete a.ct, delete a.hs, delete a.rgb, s !== null && Number.isFinite(s) && (a.ct = s);
  });
}
function Wu(n) {
  return n ? n.ct !== void 0 ? "ct" : n.hs !== void 0 ? "hs" : n.rgb !== void 0 ? "rgb" : "none" : "none";
}
const zo = (n, t, e) => {
  const s = n.lamps[t];
  return Wt(s) ? s.curve[e] ?? null : null;
};
function kl(n, t, e, s, i) {
  return ne(n, t, (o) => {
    const a = zo(o, e, s);
    a && (i.t !== void 0 && Ut(i.t) && (a.t = i.t), i.bri !== void 0 && Ut(i.bri) && (a.bri = Math.round(Mi(i.bri, 0, 100))));
  });
}
function Vu(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = zo(i, e, 0);
    o && (s ? (o.bri = null, delete o.ct, delete o.hs, delete o.rgb) : o.bri === null && (o.bri = 50));
  });
}
function Ku(n, t, e, s, i) {
  return ne(n, t, (o) => {
    const a = zo(o, e, s);
    !a || a.bri === null || (delete a.ct, delete a.hs, delete a.rgb, i === "ct" ? a.ct = 2700 : i === "hs" ? a.hs = [30, 60] : i === "rgb" && (a.rgb = [255, 255, 255]));
  });
}
function Ii(n, t, e, s, i) {
  return ne(n, t, (o) => {
    const a = zo(o, e, s);
    a && (delete a.ct, delete a.hs, delete a.rgb, Object.assign(a, i));
  });
}
function qu(n) {
  return n.scenes.reduce((t, e) => Ut(e.id) ? Math.max(t, e.id) : t, 0) + 1;
}
function Gu(n, t = "manual", e = "") {
  const s = Ts(n), i = qu(n);
  return s.scenes.push({ id: i, name: e || l("Scene {n}", { n: i }), kind: t, lamps: {} }), s;
}
function Ju(n, t) {
  const e = Ts(n);
  e.scenes = e.scenes.filter((s) => s.id !== t);
  for (const s of Object.keys(e.auto_scene)) e.auto_scene[s] === t && (e.auto_scene[s] = 0);
  return e;
}
function Xu(n, t, e) {
  return ne(n, t, (s) => {
    s.name = e;
  });
}
function Ml(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.scenes.length || s < 0 || s >= n.scenes.length) return n;
  const i = Ts(n);
  return [i.scenes[t], i.scenes[s]] = [i.scenes[s], i.scenes[t]], i;
}
function Yu(n, t, e) {
  const s = ne(n, t, (i) => {
    const o = i.kind;
    if (i.kind = e, e === "time" && o !== "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (Wt(r)) continue;
        const { bri: c, ct: d, hs: h } = r, p = { t: 0, bri: c };
        d !== void 0 ? p.ct = d : h !== void 0 && (p.hs = h), i.lamps[a] = { curve: [p, { ...p, t: 60 }] };
      }
    else if (e !== "time" && o === "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (!Wt(r)) continue;
        const c = r.curve[0] ?? { bri: 60 }, d = { bri: c.bri ?? 50 };
        c.ct !== void 0 ? d.ct = c.ct : c.hs !== void 0 && (d.hs = c.hs), i.lamps[a] = d;
      }
    if (e !== "manual")
      for (const a of Object.values(i.lamps)) Wt(a) || delete a.yield;
  });
  if (e !== "auto")
    for (const i of Object.keys(s.auto_scene)) s.auto_scene[i] === t && (s.auto_scene[i] = 0);
  return s;
}
function Zu(n, t, e) {
  return ne(n, t, (s) => {
    e === null || !Number.isFinite(e) || e === Rd[s.kind] ? delete s.prio : s.prio = e;
  });
}
function Qu(n, t, e) {
  const s = Ts(n);
  return s.auto_scene[t] = e, s;
}
const tf = (n) => n.scenes.filter((t) => t.kind === "auto");
function ef(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  n.scenes.forEach((s, i) => {
    const o = l("Scene {n}", { n: i + 1 });
    if (!Number.isInteger(s.id) || s.id < 1 ? t.push(l("{where}: the id must be a whole number >= 1", { where: o })) : e.has(s.id) ? t.push(l("{where}: id {id} is used twice", { where: o, id: s.id })) : e.add(s.id), Id.includes(s.kind) || t.push(l("{where}: unknown kind", { where: o })), s.prio !== void 0 && !Ut(s.prio) && t.push(l("{where}: the priority must be a number", { where: o })), s.kind !== "base")
      for (const [a, r] of Object.entries(s.lamps)) {
        const c = `${o} / ${a}`;
        Wt(r) ? t.push(...sf(c, r.curve)) : (t.push(...zd(c, r)), s.kind === "manual" && r.yield === !0 && Ut(s.prio) && s.prio < gl && t.push(l("{where}: automation may override has no effect, the scene priority is below {prio}", { where: c, prio: gl })));
      }
  });
  for (const [s, i] of Object.entries(n.auto_scene)) {
    const o = n.scenes.find((a) => a.id === i);
    (!Number.isInteger(i) || i !== 0 && (!o || o.kind !== "auto")) && t.push(l("House mode {mode}: 0 or an automatic scene", { mode: s }));
  }
  return t;
}
const Na = (n) => Ut(n) && n >= 0 && n <= 100;
function zd(n, t) {
  const e = [];
  Na(t.bri) || e.push(l("{where}: brightness must be 0..100", { where: n })), ["ct", "hs", "rgb"].filter((i) => t[i] !== void 0).length > 1 && e.push(l("{where}: one colour only", { where: n })), t.ct !== void 0 && !(Ut(t.ct) && t.ct >= Tu && t.ct <= Au) && e.push(l("{where}: colour temperature must be 1000..20000 K", { where: n })), t.hs !== void 0 && !(Array.isArray(t.hs) && t.hs.length === 2 && Ut(t.hs[0]) && Ut(t.hs[1]) && t.hs[0] >= 0 && t.hs[0] <= 360 && t.hs[1] >= 0 && t.hs[1] <= 100) && e.push(l("{where}: hue 0..360 and saturation 0..100 expected", { where: n })), t.rgb !== void 0 && !(Array.isArray(t.rgb) && t.rgb.length === 3 && t.rgb.every((i) => Ut(i) && i >= 0 && i <= 255)) && e.push(l("{where}: red, green, blue 0..255 expected", { where: n }));
  for (const i of ["up_s", "down_s"]) t[i] !== void 0 && !(Ut(t[i]) && t[i] >= 0) && e.push(l("{where}: fade times must be >= 0", { where: n }));
  return t.cycle !== void 0 && (!Array.isArray(t.cycle) || t.cycle.length < 2 ? e.push(l("{where}: a colour cycle needs at least 2 colours", { where: n })) : t.cycle.some((i) => !i || typeof i != "object" || [i.ct, i.hs, i.rgb].filter((o) => o !== void 0).length !== 1 || i.bri !== void 0 && !Na(i.bri)) && e.push(l("{where}: every cycle colour needs exactly one of ct, hs, rgb (brightness 0..100)", { where: n }))), t.period_s !== void 0 && !(Ut(t.period_s) && t.period_s >= 5) && e.push(l("{where}: cycle period must be >= 5 s", { where: n })), t.yield !== void 0 && typeof t.yield != "boolean" && e.push(l("{where}: automation may override must be true or false", { where: n })), e;
}
function sf(n, t) {
  const e = [];
  return (t.length < 2 || t.length > jd) && e.push(l("{where}: a curve needs 2..20 points", { where: n })), t.forEach((s, i) => {
    if ((!Ut(s.t) || s.t < 0 || i > 0 && Ut(t[i - 1].t) && s.t <= t[i - 1].t) && e.push(l("{where}: curve minutes must rise from 0", { where: n })), s.bri === null) {
      i > 0 ? e.push(l("{where}: only the first point can start from the current level", { where: n })) : ["ct", "hs", "rgb"].some((o) => s[o] !== void 0) && e.push(l("{where}: a point that starts from the current level has no colour", { where: n }));
      return;
    }
    Na(s.bri) || e.push(l("{where}: brightness must be 0..100", { where: n })), ["ct", "hs", "rgb"].filter((o) => s[o] !== void 0).length > 1 && e.push(l("{where}: one colour only", { where: n })), e.push(...zd(n, { bri: 50, ct: s.ct, hs: s.hs, rgb: s.rgb }).filter((o) => !o.includes("one colour")));
  }), [...new Set(e)];
}
function nf(n, t) {
  var s;
  const e = [];
  for (const i of t) {
    const o = (s = n[i.plan]) == null ? void 0 : s.blocks.find((r) => r.id === i.block);
    if (!o || o.type !== "LAMP") continue;
    const a = String(o.params.lamp ?? "").trim();
    !a || e.some((r) => r.lamp === a) || e.push({ plan: i.plan, block: i.block, lamp: a, entity: String(o.params.entity ?? ""), name: o.comment || a, known: !0 });
  }
  return e;
}
function of(n, t) {
  const e = [...n];
  for (const s of t.scenes)
    for (const i of Object.keys(s.lamps))
      e.some((o) => o.lamp === i) || e.push({ plan: "", block: "", lamp: i, entity: "", name: i, known: !1 });
  return e;
}
function Sl(n) {
  const t = typeof n == "string" ? mo(n) : n;
  if (t === void 0 || t === "") return [];
  if (!Array.isArray(t)) return null;
  const e = [];
  for (const s of t) {
    if (!ns(s) || typeof s.plan != "string" || typeof s.block != "string") return null;
    e.push({ plan: s.plan, block: s.block });
  }
  return e;
}
function af(n) {
  const t = typeof n == "string" ? mo(n) : n, e = ns(t) && ns(t.learned) ? t.learned : {}, s = {};
  for (const [i, o] of Object.entries(e))
    if (ns(o))
      for (const [a, r] of Object.entries(o)) ns(r) && Ut(r.bri) && ((s[i] ?? (s[i] = {}))[a] = r);
  return s;
}
function _l(n, t, e) {
  var s;
  return ((s = n[String(t)]) == null ? void 0 : s[e]) !== void 0;
}
function rf(n, t, e, s) {
  return { type: "yaac/scene_mgr/clear_learned", plan: n, block: t, ...e !== void 0 ? { scene: e } : {}, ...s ? { lamp: s } : {} };
}
function Qo(n) {
  if (!n) return "";
  if (Wt(n)) return l("Curve, {n} points", { n: n.curve.length });
  const t = `${Math.round(n.bri)} %`;
  return n.ct !== void 0 ? `${t} · ${Math.round(n.ct)} K` : n.hs !== void 0 ? `${t} · ${Math.round(n.hs[0])}°/${Math.round(n.hs[1])} %` : n.rgb !== void 0 ? `${t} · ${pi(n.rgb)}` : t;
}
function pi(n) {
  return "#" + n.map((t) => Math.round(Mi(t, 0, 255)).toString(16).padStart(2, "0")).join("");
}
function ta(n) {
  if (!n) return null;
  const t = Wt(n) ? { ...n.curve[0] ?? { bri: 0 } } : n;
  return t.rgb ? pi(t.rgb) : t.hs ? `hsl(${Math.round(t.hs[0])} ${Math.round(t.hs[1])}% 50%)` : t.ct !== void 0 ? Pa(t.ct) : null;
}
function Pa(n) {
  const t = Mi(n, 1e3, 2e4) / 100, e = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332), s = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755), i = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return pi([e, s, i]);
}
function lf(n) {
  if (!n || n.state === "unavailable" || n.state === "unknown") return null;
  if (n.state === "off") return { bri: 0 };
  const t = n.attributes ?? {}, e = t.brightness, s = { bri: Ut(e) ? Math.max(1, Math.round(e / 255 * 100)) : 100 }, i = t.color_mode, o = t.color_temp_kelvin, a = t.hs_color, r = t.rgb_color;
  return i === "color_temp" && Ut(o) ? s.ct = Math.round(o) : (i === "hs" || i === "xy") && Array.isArray(a) && a.length === 2 && a.every(Ut) ? s.hs = [Math.round(a[0] * 10) / 10, Math.round(a[1] * 10) / 10] : Array.isArray(r) && r.length === 3 && r.every(Ut) ? s.rgb = [Math.round(r[0]), Math.round(r[1]), Math.round(r[2])] : Ut(o) && (s.ct = Math.round(o)), s;
}
function cf(n, t, e, s) {
  return ne(n, t, (i) => {
    const o = i.lamps[e], a = {};
    if (o && !Wt(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s), o.yield === !0 && (a.yield = !0)), i.kind === "time") {
      const r = { t: 0, bri: s.bri };
      s.ct !== void 0 ? r.ct = s.ct : s.hs !== void 0 && (r.hs = s.hs), i.lamps[e] = { curve: [r, { ...r, t: 60 }] };
    } else {
      const r = { bri: s.bri };
      s.ct !== void 0 && (r.ct = s.ct), s.hs !== void 0 && (r.hs = s.hs), s.rgb !== void 0 && (r.rgb = s.rgb), i.lamps[e] = { ...r, ...a };
    }
  });
}
class On extends Error {
  constructor(t, e, s = [], i) {
    super(e), this.code = t, this.errors = s, this.impact = i;
  }
}
class df {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new On(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
    }
  }
  catalog() {
    return this.ws({ type: "yaac/blocks/catalog" });
  }
  codePolicy() {
    return this.ws({ type: "yaac/code/policy" });
  }
  codeCheck(t) {
    return this.ws({ type: "yaac/code/check", params: t });
  }
  listPlans() {
    return this.ws({ type: "yaac/plans/list" });
  }
  load() {
    return this.ws({ type: "yaac/load" });
  }
  refs() {
    return this.ws({ type: "yaac/refs" });
  }
  centralCandidates(t, e, s) {
    return this.ws({ type: "yaac/central/candidates", domain: t, ...e && s ? { plan_id: e, block_id: s } : {} });
  }
  calendarEvents(t, e, s) {
    return this.ws({ type: "yaac/calendar/events", entity_id: t, start: e, end: s });
  }
  async calendarCreate(t, e) {
    await this.ws({ type: "yaac/calendar/create", entity_id: t, event: e });
  }
  async calendarUpdate(t, e, s) {
    await this.ws({ type: "yaac/calendar/update", entity_id: t, uid: e, event: s });
  }
  async sceneClearLearned(t, e, s, i) {
    await this.ws(rf(t, e, s, i));
  }
  async calendarDelete(t, e) {
    await this.ws({ type: "yaac/calendar/delete", entity_id: t, uid: e });
  }
  async centralLinks() {
    const [t, e] = await Promise.all(
      ["shading", "heating"].map((i) => this.ws({ type: "yaac/central/links", domain: i }))
    ), s = { ...t };
    for (const [i, o] of Object.entries(e)) s[i] = [...s[i] ?? [], ...o];
    return s;
  }
  systemLog() {
    return this.ws({ type: "system_log/list" });
  }
  eventLog(t = 500) {
    return this.ws({ type: "yaac/log/get", limit: t });
  }
  subscribeEvents(t, e = 500) {
    return this.subscribe(t, { type: "yaac/log/subscribe", limit: e });
  }
  async clearEvents() {
    await this.ws({ type: "yaac/log/clear" });
  }
  snippets() {
    return this.ws({ type: "yaac/snippets/list" });
  }
  saveSnippet(t) {
    return this.ws({ type: "yaac/snippets/save", snippet: t });
  }
  types() {
    return this.ws({ type: "yaac/types/list" });
  }
  saveType(t, e, s = !1) {
    return this.ws({ type: "yaac/types/save", block_type: t, rev: e, force: s });
  }
  typeImpact(t) {
    return this.ws({ type: "yaac/types/impact", block_type: t });
  }
  async deleteType(t) {
    await this.ws({ type: "yaac/types/delete", type_id: t });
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
  planHistory(t) {
    return this.ws({ type: "yaac/plans/history", plan_id: t });
  }
  planRevision(t, e) {
    return this.ws({ type: "yaac/plans/revision", plan_id: t, rev: e });
  }
  restorePlan(t, e, s, i) {
    const o = { type: "yaac/plans/restore", plan_id: t };
    return e !== void 0 && (o.rev = e), s !== void 0 && (o.current_rev = s), i !== void 0 && (o.enabled = i), this.ws(o);
  }
  deletedPlans() {
    return this.ws({ type: "yaac/plans/deleted" });
  }
  enablePlan(t, e) {
    return this.ws({ type: "yaac/plans/enable", plan_id: t, enabled: e });
  }
  setPlanMeta(t, e) {
    return this.ws({ type: "yaac/plans/meta", plan_id: t, ...e });
  }
  setSheets(t, e, s) {
    return this.ws({ type: "yaac/plans/sheets", plan_id: t, sheets: e, rev: s });
  }
  subscribeLive(t, e) {
    return this.subscribe(e, { type: "yaac/live/subscribe", plan_id: t });
  }
  async subscribe(t, e) {
    if (!this.hass.connection) throw new On("unsupported", "no websocket connection");
    try {
      const s = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const i = s;
      throw new On(i.code ?? "unknown", i.message ?? String(s));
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
  replay(t) {
    return this.ws({ type: "yaac/replay", ...t });
  }
  subscribeSim(t, e) {
    return this.subscribe(e, { type: "yaac/sim/subscribe", ...t });
  }
  simControl(t, e) {
    return this.ws({ type: "yaac/sim/control", session: t, ...e });
  }
  simSet(t, e) {
    return this.ws({ type: "yaac/sim/set", session: t, ...e });
  }
  simScenario(t) {
    return this.ws({ type: "yaac/sim/scenario", session: t });
  }
  demoStart(t, e) {
    return this.subscribe(e, { type: "yaac/demo/start", ...t });
  }
  demoWrite(t, e, s, i) {
    return this.ws({ type: "yaac/demo/write", demo: t, entity_id: e, kind: s, value: i });
  }
  demoStop(t) {
    return this.ws({ type: "yaac/demo/stop", demo: t });
  }
}
const hf = { id: "1", name: "Sheet 1" }, as = "General", pf = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Bd = (n) => pf.includes(n), Fd = (n) => n.startsWith("REF_OUT_"), uf = (n) => Bd(n) && /_(TEXT|DATA)$/.test(n);
function ae(n) {
  var t;
  return (t = n.sheets) != null && t.length ? n.sheets : [hf];
}
function jt(n, t) {
  const e = ae(n);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
const ss = (n) => n.enabled !== !1;
function ff(n, t, e) {
  return n.map((s) => {
    if (s.id !== t) return s;
    const { enabled: i, ...o } = s;
    return e ? o : { ...o, enabled: !1 };
  });
}
function mf(n, t, e, s) {
  const i = s && e && ae(n).length > 1;
  return { move: i, remove: i && !n.blocks.some((o) => jt(n, o) === t) };
}
function yf(n) {
  const t = new Set(ae(n).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function El(n, t, e) {
  const s = new Map(n.blocks.map((i) => [i.id, t.has(i.id) ? e : jt(n, i)]));
  return n.wires.filter((i) => s.get(i.from[0]) !== s.get(i.to[0]));
}
function gf(n) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = ((s = i.group) == null ? void 0 : s.trim()) || as;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === as ? -1 : o === as ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class un {
  constructor(t, e = l("Change sheets")) {
    this.sheets = t, this.label = e;
  }
  do(t) {
    this.prev = t.plan.sheets && structuredClone(t.plan.sheets), t.plan.sheets = structuredClone(this.sheets);
  }
  undo(t) {
    this.prev ? t.plan.sheets = this.prev : delete t.plan.sheets;
  }
}
class Ol {
  constructor(t, e) {
    this.ids = t, this.sheet = e, this.label = l("Move to other sheet"), this.prev = /* @__PURE__ */ new Map();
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
function vf(n) {
  const t = ae(n);
  return n.blocks.filter((e) => Bd(e.type)).map((e) => {
    var i;
    const s = jt(n, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Fd(e.type) ? "out" : "in",
      type: e.type.slice(e.type.lastIndexOf("_") + 1),
      plan_id: n.id,
      plan_name: n.name || n.id,
      group: n.group ?? "",
      sheet: s,
      sheet_name: ((i = t.find((o) => o.id === s)) == null ? void 0 : i.name) ?? "",
      block_id: e.id
    };
  });
}
function Hd(n, t) {
  return [...n.filter((e) => e.plan_id !== t.id), ...vf(t)];
}
function Ud(n, t) {
  const e = /* @__PURE__ */ new Map(), s = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of n) {
    if (i.plan_id !== t.id) continue;
    const o = n.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${s(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function bf(n, t, e) {
  const s = Ud(n, t).get(e);
  if (!s) return [];
  const i = s.targets.map((a) => ({
    label: `${a.plan_name || a.plan_id} / ${a.sheet_name || a.sheet} / ${a.block_id}`,
    plan_id: a.plan_id,
    sheet: a.sheet,
    block_id: a.block_id,
    current: a.plan_id === t.id
  })), o = (a, r) => a.localeCompare(r, void 0, { numeric: !0, sensitivity: "base" });
  return i.sort((a, r) => Number(r.current) - Number(a.current) || o(a.label, r.label));
}
function xf(n, t, e, s) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !Fd(i.type) || uf(i.type) || !s ? [] : Hd(n, t).filter((o) => o.dir === "in" && o.name === s);
}
class $f {
  constructor(t) {
    this.renames = t, this.label = l("Rename reference"), this.before = /* @__PURE__ */ new Map();
  }
  do(t) {
    this.before.clear();
    for (const e of this.renames) {
      if (e.plan_id !== t.plan.id) {
        t.pendingRefRenames.push(e);
        continue;
      }
      const s = t.block(e.block_id);
      s && (this.before.set(s.id, s.params.name), s.params = { ...s.params, name: e.to });
    }
  }
  undo(t) {
    t.pendingRefRenames = t.pendingRefRenames.filter((e) => !this.renames.includes(e));
    for (const [e, s] of this.before) {
      const i = t.block(e);
      if (!i) continue;
      const o = { ...i.params };
      s === void 0 ? delete o.name : o.name = s, i.params = o;
    }
  }
}
function wf(n, t) {
  let e = 0;
  for (const s of t) {
    const i = n.blocks.find((o) => o.id === s.block_id && o.params.name === s.from);
    i && (i.params = { ...i.params, name: s.to }, e++);
  }
  return e;
}
function kf(n) {
  const t = n.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...n.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
const Ss = 24, Tn = 16, Mf = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Sf = {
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
  // time-proportional output: pulse train with a fixed period (7) and growing on-time
  PWM: { main: "M1 13H2V3H4V13H9V3H13V13H16V3H22V13H23" },
  HYST: { axes: !0, main: "M3 12H15V4H22M22 4H10V12", thin: "M13.6 9.2 15 7.4l1.4 1.8M8.6 6.8 10 8.6l1.4-1.8" },
  SCALE: { axes: !0, main: "M4 12.5 21 3.5", thin: "M4 12.5V15M21 3.5V15M2 12.5H4M2 3.5H21" },
  LIMIT: { axes: !0, main: "M3 12H8L15 4H23", thin: "M3 4H23M3 12H23" },
  // sample and hold: input trace (thin), output steps to the value at the edge and holds it
  MOVE: { thin: "M1 13C5 3 10 3 14 9S20 13 23 4M9 1V3", main: "M1 13H9V5.2H23" },
  // selection switch: two inputs, lever to the output
  SEL: { main: "M1 4H7l9 4H23", thin: "M1 8H7M1 12H7" },
  // colour (the block face shows a swatch instead): three overlapping circles, mixed light
  COLOR: { main: "M4 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M11 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M7.5 10.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0" },
  // RGBWW light colour (swatch on the block face too): the COLOR circles shifted left, white light rays at the right
  RGBWW: {
    main: "M2 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M9 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M5.5 10.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0",
    thin: "M20 3.5L22.5 1.5M20.5 8H23.5M20 12.5L22.5 14.5"
  }
};
function Bo(n) {
  return Sf[n];
}
const Zs = "n_inputs";
function Wd(n, t = "") {
  return { id: n, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const pt = 10, N = 2 * pt, we = 20, zt = 20, La = 80;
function St(n, t = pt) {
  return Math.round(n / t) * t;
}
function yo(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[Zs];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function ge(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, yo(n, t))) : n.inputs : {};
}
function oe(n, t) {
  var e;
  return ((e = n == null ? void 0 : n.labels) == null ? void 0 : e[t]) ?? t;
}
function Tl(n, t, e) {
  var i;
  const s = (i = n == null ? void 0 : n.port_desc) == null ? void 0 : i[t];
  return `${oe(n, t)} (${e})${s ? `: ${s}` : ""}`;
}
const Vd = 14, rs = "NOTE", Nt = "FRAME", Kd = 36;
function An(n) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: St(Math.min(4e3, Math.max(80, t(n.width, 400))), pt),
    h: St(Math.min(4e3, Math.max(60, t(n.height, 240))), pt)
  };
}
const go = 10, _f = 14, Ef = 6.4;
function Of(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return St(Math.min(800, Math.max(80, t)), pt);
}
function qd(n = {}) {
  const t = typeof n.font_size == "number" ? n.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function Gd(n = 12) {
  return Math.round(_f * n / 12);
}
function Jd(n = 12) {
  return go + Math.round(n * 0.85);
}
function Xd(n, t, e = 12) {
  return Yd(n, Math.max(4, Math.floor((t - 2 * go) / (Ef * e / 12))));
}
function Yd(n, t) {
  const e = [];
  for (const s of (n ?? "").split(/\r?\n/)) {
    let i = "";
    for (const o of s.split(/\s+/).filter(Boolean)) {
      let a = o;
      for (; a.length > t; )
        i && e.push(i), e.push(a.slice(0, t)), a = a.slice(t), i = "";
      i ? i.length + 1 + a.length <= t ? i += ` ${a}` : (e.push(i), i = a) : i = a;
    }
    e.push(i);
  }
  return e;
}
function Zd(n, t) {
  const e = Of(n), s = qd(n), i = t ? Xd(t, e, s).length : 1;
  return { w: e, h: St(i * Gd(s) + 2 * go + (Jd(s) - go - 10), pt) };
}
function te(n, t = {}, e) {
  if (!n) return { w: La, h: we + zt };
  if (n.box) return { w: n.box.w, h: n.box.h };
  if (n.type === rs) return Zd(t, e);
  if (n.type === Nt) return An(t);
  if (n.category === "ref" || n.category === "jump") return { w: 6 * pt, h: 2 * zt };
  const s = ge(n, t), i = Math.max(Object.keys(s).length, Object.keys(n.outputs).length, 1), o = (h) => oe(n, h).length, a = Math.max(0, ...Object.keys(s).map(o)) + Math.max(0, ...Object.keys(n.outputs).map(o)), r = Bo(n.type) ? Ss + 8 : 0, c = n.labels ? n.symbol.length * 7 + 24 : 0;
  return { w: Math.max(La, St(Math.max(a * 7 + 30 + r, c), pt * 2)), h: we + i * zt + (n.variadic ? Vd : 0) };
}
function hr(n) {
  const { w: t, h: e } = te(n), s = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs).map((r) => oe(n, r))), o = t - s(Object.keys(n.outputs).map((r) => oe(n, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / Ss, (e - we - 8) / Tn));
  return { x: (i + o) / 2, y: (we + e) / 2, scale: a };
}
const As = /^AREA_IN_/, Cs = /^AREA_OUT_/;
function Qd(n) {
  if (As.test(n.type) || Cs.test(n.type)) return String(n.params.name ?? "");
  if (n.type === "CFG") return String(n.params.kind || "blind");
  const t = n.params.entity_id || (n.type === "OUT_DATA" ? n.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = n.params.value;
  if (e !== null && typeof e == "object") {
    const s = JSON.stringify(e);
    return s.length > 26 ? `${s.slice(0, 25)}…` : s;
  }
  return e == null ? "" : String(e);
}
const Al = 34, ea = 6;
function th(n) {
  if (!n) return [];
  const t = Yd(n, Al);
  if (t.length <= ea) return t;
  const e = t[ea - 1].slice(0, Al - 2);
  return [...t.slice(0, ea - 1), `${e} …`];
}
function eh(n, t) {
  const e = Qd(n), s = th(n.comment), i = Math.max(e.length, ...s.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function Qt(n, t) {
  const { w: e, h: s } = te(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: s };
}
function Dt(n, t) {
  if (!t) return [];
  const { w: e } = te(t, n.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: n.x + i.x, y: n.y + i.y }));
  const s = [];
  if (t.category === "ref" || t.category === "jump") {
    const i = n.y + zt;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: n.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: n.x + e, y: i, dir: "out" });
    return s;
  }
  return Object.keys(ge(t, n.params)).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + we + o * zt + zt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + we + o * zt + zt / 2, dir: "out" })
  ), s;
}
function sh(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = St((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
const Ia = /* @__PURE__ */ new WeakMap();
function ni(n, t) {
  let [e, s] = [0, n.length];
  for (; e < s; ) {
    const i = e + s >> 1;
    n[i] <= t ? e = i + 1 : s = i;
  }
  return e;
}
function Tf(n, t) {
  let [e, s] = [0, n.length];
  for (; e < s; ) {
    const i = e + s >> 1;
    n[i] < t ? e = i + 1 : s = i;
  }
  return e;
}
function sa(n) {
  let t = Ia.get(n);
  return t || Ia.set(n, t = [...n.keys()].sort((e, s) => e - s)), t;
}
function fn(n, t) {
  const e = Math.round(t.c);
  let s = n.get(e);
  if (!s) {
    n.set(e, s = []);
    const i = Ia.get(n);
    i && i.splice(ni(i, e), 0, e);
  }
  s.push(t);
}
const vo = Math.ceil(pt / 2) - 1;
function nh(n, t, e, s, i) {
  const o = Math.round(t);
  for (let a = -vo; a <= vo; a++) {
    const r = n.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < s - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function mn(n, t, e, s, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -vo; r <= vo; r++) {
    const c = n.get(o + r);
    if (c)
      for (const d of c) {
        const h = Math.min(s, d.hi) - Math.max(e, d.lo);
        d.net !== i && h > -0.5 && (a += Ra + Math.max(h, 0));
      }
  }
  return a;
}
function na(n, t, e, s, i) {
  return nh(n, t, Math.min(e, s), Math.max(e, s), i) ? ah : 0;
}
const ih = 300, bo = 120, Af = 60;
function oh(n, t) {
  if (n.type === Nt) return [];
  const { w: e, h: s } = te(t, n.params, n.comment), [i, o] = Rs(n, t), a = [{ x: n.x, y: n.y, w: e, h: s, hit: ih }];
  return i && a.push({ ...i, hit: bo }), o && a.push({ ...o, hit: bo / 2 }), a;
}
const Cf = pt;
function Rs(n, t) {
  if (n.type === Nt || n.type === rs) return [void 0, void 0];
  const { w: e, h: s } = te(t, n.params, n.comment), i = eh(n, e), o = Cf;
  return [i.h > 8 ? { x: n.x - i.ext - o, y: n.y + s, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: n.x - o, y: n.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const yn = 100;
class Nf {
  constructor(t) {
    this.xBands = /* @__PURE__ */ new Map(), this.yBands = /* @__PURE__ */ new Map(), this.rows = /* @__PURE__ */ new Map(), this.cols = /* @__PURE__ */ new Map();
    const e = t.filter((i) => i.hit === ih).map((i) => ({ x: i.x - N, y: i.y - N, w: i.w + 2 * N, h: i.h + 2 * N, hit: Af }));
    this.halos = new Set(e), this.list = [...t, ...e];
    const s = (i, o, a) => (i.get(o) ?? i.set(o, []).get(o)).push(a);
    for (const i of this.list) {
      for (let o = Math.floor(i.x / yn); o <= Math.floor((i.x + i.w) / yn); o++) s(this.xBands, o, i);
      for (let o = Math.floor(i.y / yn); o <= Math.floor((i.y + i.h) / yn); o++) s(this.yBands, o, i);
    }
  }
  strip(t, e) {
    t.sort(e ? (i, o) => i.x - o.x : (i, o) => i.y - o.y);
    const s = { s: new Float64Array(t.length), e: new Float64Array(t.length), hit: new Float64Array(t.length), halo: new Uint8Array(t.length), len: 0 };
    return t.forEach((i, o) => {
      [s.s[o], s.e[o], s.hit[o], s.halo[o]] = e ? [i.x, i.x + i.w, i.hit, +this.halos.has(i)] : [i.y, i.y + i.h, i.hit, +this.halos.has(i)], s.len = Math.max(s.len, s.e[o] - s.s[o]);
    }), s;
  }
  row(t) {
    let e = this.rows.get(t);
    return e || this.rows.set(t, e = this.strip((this.yBands.get(Math.floor(t / yn)) ?? []).filter((s) => s.y + 0.5 < t && t < s.y + s.h - 0.5), !0)), e;
  }
  col(t) {
    let e = this.cols.get(t);
    return e || this.cols.set(t, e = this.strip((this.xBands.get(Math.floor(t / yn)) ?? []).filter((s) => s.x + 0.5 < t && t < s.x + s.w - 0.5), !1)), e;
  }
  /** Sum of the hits of the obstacles of ``st`` overlapping ``lo..hi`` (halos only over more than a raster step). */
  sum(t, e, s) {
    const { s: i, e: o } = t;
    let [a, r] = [0, i.length];
    const c = e - t.len - 1;
    for (; a < r; ) {
      const h = a + r >> 1;
      i[h] < c ? a = h + 1 : r = h;
    }
    let d = 0;
    for (; a < i.length && !(i[a] + 0.5 >= s); a++)
      e < o[a] - 0.5 && (!t.halo[a] || Math.min(s, o[a]) - Math.max(e, i[a]) > N + 0.5) && (d += t.hit[a]);
    return d;
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, s) {
    return this.list.length ? e < s ? this.sum(this.row(t), e, s) : this.sum(this.row(t), s, e) : 0;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, s) {
    return this.list.length ? e < s ? this.sum(this.col(t), e, s) : this.sum(this.col(t), s, e) : 0;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, s, i) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(s, i) - 200, Math.max(s, i) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / N) * N - N), o.add(Math.ceil((c.y + c.h) / N) * N + N));
    return [...o].sort((c, d) => Math.abs(c - (s + i) / 2) - Math.abs(d - (s + i) / 2)).slice(0, 12);
  }
}
const Da = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => n * N), ah = 1e3, Cl = [...Da, ...[1, -1, 3, -3, 5, -5, 7, -7].map((n) => n * pt)], Ra = 100, ia = 30, Pf = 50, Lf = 25, Nl = 80, Di = 40, If = 10, Df = 1, Rf = 1500, jf = 4, to = 2 * N, oa = 20, zf = 12, Bf = 40, Pl = 4, ze = (n) => Math.abs(n % N) > 0.5 ? 1 : 0;
function aa(n, t, e) {
  const s = [];
  for (let i = Math.ceil(n / pt) * pt; i <= t; i += pt) s.push(i);
  return s.sort((i, o) => ze(i) - ze(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function ja(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Ff(n, t, e, s = []) {
  const i = [];
  for (const [p, u] of t) {
    const f = u.filter((k) => n[k].y === void 0 && n[k].xa === void 0 && n[k].xb === void 0);
    if (!f.length) continue;
    const x = n[f[0]].a, m = f.map((k) => n[k].b.y), [b, g] = [Math.min(x.y, ...m), Math.max(x.y, ...m)];
    if (g - b < 0.5) continue;
    const v = f.map((k) => n[k].x).find((k) => k !== void 0), $ = Math.max(...f.map((k) => n[k].b.x)) - e / 2, A = Math.min(...f.map((k) => n[k].b.x)) - e / 2, w = x.x + e / 2, S = Math.max(w, ...s.filter((k) => k.hit >= bo && k.y < g && b < k.y + k.h && k.x + k.w > w && k.x + k.w < A).map((k) => k.x + k.w)), C = A - S >= 2 * N ? S : w;
    i.push({ net: p, lo: b, hi: g, minX: C, maxX: A, src: x.y, dst: m, manual: v !== void 0 && v <= $ ? v : void 0 });
  }
  const o = i.map((p, u) => u), a = (p) => o[p] === p ? p : o[p] = a(o[p]);
  for (let p = 0; p < i.length; p++)
    for (let u = p + 1; u < i.length; u++) {
      const [f, x] = [i[p], i[u]];
      f.minX < x.maxX && x.minX < f.maxX && f.lo < x.hi && x.lo < f.hi && (o[a(p)] = a(u));
    }
  const r = /* @__PURE__ */ new Map();
  i.forEach((p, u) => (r.get(a(u)) ?? r.set(a(u), []).get(a(u))).push(p));
  const c = (p, u) => p > u.lo + 0.5 && p < u.hi - 0.5, d = (p, u) => p.dst.filter((f) => c(f, u)).length + (c(u.src, p) ? 1 : 0), h = /* @__PURE__ */ new Map();
  for (const p of r.values()) {
    if (p.length < 2) continue;
    p.sort((C, k) => Math.min(...C.dst) - Math.min(...k.dst));
    const u = [];
    for (const C of p) {
      let k = 0, L = 1 / 0;
      for (let z = 0; z <= u.length; z++) {
        const J = u.slice(0, z).reduce((Y, et) => Y + d(et, C), 0) + u.slice(z).reduce((Y, et) => Y + d(C, et), 0);
        J < L && ([k, L] = [z, J]);
      }
      u.splice(k, 0, C);
    }
    const f = Math.min(...u.map((C) => C.maxX));
    let x = Math.min(...u.map((C) => C.minX));
    const [m, b] = [Math.min(...u.map((C) => C.lo)), Math.max(...u.map((C) => C.hi))], g = s.filter((C) => C.hit >= bo && C.y < b && m < C.y + C.h && C.x + C.w > x && C.x + C.w < f).map((C) => C.x + C.w), v = Math.max(x, ...g);
    f - v >= (u.length + 1) * N && (x = v);
    const [$, A] = [Math.ceil(x / N) * N, Math.floor(f / N) * N], w = $, S = [{ k: -1, x: $ - N }];
    u.forEach((C, k) => C.manual !== void 0 && S.push({ k, x: C.manual })), S.push({ k: u.length, x: A + N });
    for (let C = 0; C < S.length - 1; C++) {
      const [k, L] = [S[C], S[C + 1]], [z, J] = [Math.floor(k.x / N + 1 + 1e-6) * N, Math.ceil(L.x / N - 1 - 1e-6) * N], Y = z + (L.k - k.k - 2) * N <= J;
      for (let et = k.k + 1; et < L.k; et++) {
        const nt = w + et * N;
        h.set(u[et].net, Y ? Math.min(Math.max(nt, z + (et - k.k - 1) * N), J - (L.k - et - 1) * N) : nt);
      }
    }
    if (S.length === 2) {
      const C = [];
      u.forEach((k, L) => C.push(Math.max(h.get(k.net), k.minX > x ? (Math.floor(k.minX / N + 1e-6) + 1) * N : -1 / 0, L ? C[L - 1] + N : -1 / 0))), C[C.length - 1] <= A && u.forEach((k, L) => h.set(k.net, C[L]));
    }
  }
  return h;
}
function rh(n, t = 15, e = [], s, i = !1) {
  const o = new Nf(e), a = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), c = new Array(n.length), d = /* @__PURE__ */ new Map();
  n.forEach((P, T) => {
    !(s != null && s[T]) && ja(P.a, P.b, t) && (d.get(P.net) ?? d.set(P.net, []).get(P.net)).push(T);
  });
  const h = /* @__PURE__ */ new Map(), p = _i + Si - 1, u = (P, T, _) => P > T + 1 && P < _ - 1, f = (P, T) => {
    let _ = 0;
    for (let I = 1; I < T.length - 1; I++) {
      const V = T[I];
      for (const Z of [T[I - 1], T[I + 1]]) {
        if (Z.y !== V.y || Z.x === V.x) continue;
        const ut = Math.sign(Z.x - V.x);
        for (let mt = 1; mt <= p; mt++)
          for (const Et of a.get(Math.round(V.x) + ut * mt) ?? []) Et.net !== P && u(V.y, Et.lo, Et.hi) && _++;
      }
    }
    for (let I = 0; I < T.length - 1; I++) {
      const [V, Z] = [T[I], T[I + 1]];
      if (V.x !== Z.x) continue;
      const [ut, mt] = [Math.min(V.y, Z.y), Math.max(V.y, Z.y)];
      for (let Et = -p; Et <= p; Et++)
        for (const Ot of h.get(Math.round(V.x) + Et) ?? [])
          Ot.net !== P && Ot.s === Math.sign(V.x - Ot.x) && u(Ot.y, ut, mt) && _++;
    }
    return _ * Lf;
  }, x = (P, T) => {
    let _ = 0;
    for (let I = 0; I < T.length - 1; I++) {
      const [V, Z] = [T[I], T[I + 1]], ut = V.y === Z.y, [mt, Et, Ot] = ut ? [V.y, Math.min(V.x, Z.x), Math.max(V.x, Z.x)] : [V.x, Math.min(V.y, Z.y), Math.max(V.y, Z.y)], gt = ut ? a : r, $t = sa(gt);
      for (let Tt = ni($t, Et + 1); Tt < $t.length && $t[Tt] < Ot - 1; Tt++) {
        const Mt = gt.get($t[Tt]);
        let Yt, At;
        for (const bt of Mt)
          bt.net === P || bt.net === Yt || !u(mt, bt.lo, bt.hi) || At != null && At.has(bt.net) || (Yt === void 0 ? Yt = bt.net : (At ?? (At = /* @__PURE__ */ new Set())).add(bt.net), _++);
      }
    }
    return _;
  }, m = (P, T, _) => {
    for (let I = 1; I < P.length - 1; I++) {
      const V = P[I];
      for (const Z of [P[I - 1], P[I + 1]])
        if (Z.y === V.y && Z.x !== V.x) {
          const ut = Math.round(V.x);
          (h.get(ut) ?? h.set(ut, []).get(ut)).push({ x: V.x, y: V.y, s: Math.sign(Z.x - V.x), net: T, w: _ });
        }
    }
    for (let I = 0; I < P.length - 1; I++) {
      const [V, Z] = [P[I], P[I + 1]];
      V.x === Z.x ? fn(a, { c: V.x, lo: Math.min(V.y, Z.y), hi: Math.max(V.y, Z.y), net: T, w: _ }) : fn(r, { c: V.y, lo: Math.min(V.x, Z.x), hi: Math.max(V.x, Z.x), net: T, w: _ });
    }
  }, b = (P) => {
    for (const T of [a, r]) for (const [_, I] of T) I.some((V) => V.w === P) && T.set(_, I.filter((V) => V.w !== P));
    for (const [T, _] of h) _.some((I) => I.w === P) && h.set(T, _.filter((I) => I.w !== P));
  }, g = (P) => {
    for (const T of n)
      P !== void 0 && T.net !== P || (fn(r, { c: T.a.y, lo: T.a.x, hi: T.a.x + t / 2, net: T.net }), fn(r, { c: T.b.y, lo: T.b.x - t / 2, hi: T.b.x, net: T.net }));
  };
  g(), s == null || s.forEach((P, T) => {
    P && (c[T] = P, m(P, n[T].net));
  });
  const v = (P) => {
    for (const T of [a, r]) for (const [_, I] of T) T.set(_, I.filter((V) => V.net !== P));
    for (const [T, _] of h) h.set(T, _.filter((I) => I.net !== P));
    g(P);
  }, $ = [], A = [], w = (P, T) => {
    const [_, I] = [P.x, T.x];
    if (I < P.lo || I > P.hi || _ < T.lo || _ > T.hi) return !1;
    const V = P.crossings() + T.crossings();
    v(T.net);
    let Z = !1;
    return P.fits(I) && (P.place(I), T.fits(_) && (T.place(_), Z = P.crossings() + T.crossings() < V)), Z || (P.place(_), T.place(I)), Z;
  }, S = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Set();
  for (const [P, T] of d) {
    const _ = n[T[0]].a;
    fn(S, { c: _.y, lo: _.x, hi: Math.min(...T.map((I) => n[I].b.x)), net: P });
    for (const I of T) fn(S, { c: n[I].b.y, lo: _.x, hi: n[I].b.x, net: P });
  }
  const k = (P, T, _, I) => {
    const [V, Z] = _ < I ? [_, I] : [I, _];
    let ut = 0;
    for (const mt of S.get(Math.round(T)) ?? []) mt.net !== P && !C.has(mt.net) && mt.lo < Z - 0.5 && V < mt.hi - 0.5 && ut++;
    return ut * Pf;
  }, L = (P) => Math.min(...P.map((T) => n[T].b.x)) - n[P[0]].a.x, z = /* @__PURE__ */ new Map();
  for (const [P, T] of d) {
    const _ = n[T[0]].a, I = T.map((mt) => n[mt].b.y), [V, Z] = [Math.min(_.y, ...I), Math.max(_.y, ...I)];
    let ut = 0;
    if (Z - V > 0.5)
      for (let mt = Math.ceil((_.x + t / 2 + 0.5) / N) * N; mt <= L(T) + _.x - t / 2 - 0.5; mt += N)
        o.v(mt, V, Z) + o.h(_.y, _.x, mt) + T.reduce((Et, Ot) => Et + o.h(n[Ot].b.y, mt, n[Ot].b.x), 0) === 0 && ut++;
    z.set(P, Z - V > 0.5 ? ut : 1 / 0);
  }
  const J = [...d].sort(([P, T], [_, I]) => L(T) - L(I) || z.get(P) - z.get(_)), Y = Ff(n, d, t, e), et = /* @__PURE__ */ new Map();
  for (const [P, T] of n.entries()) {
    if (ja(T.a, T.b, t) || T.xb !== void 0 || s != null && s[P]) continue;
    const _ = et.get(T.b.x) ?? et.set(T.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(T.b.x);
    [_.n, _.lo, _.hi] = [_.n + 1, Math.min(_.lo, T.a.y, T.b.y), Math.max(_.hi, T.a.y, T.b.y)];
  }
  const nt = (P, T, _) => [...et].some(([I, V]) => P < I && P > (Math.floor((I - t) / N) - Math.min(V.n, jf)) * N + pt / 2 && V.lo < _ && T < V.hi), ot = (P, T, _, I) => na(a, T, _, I, P) + o.v(T, _, I), Rt = (P, T, _, I) => mn(r, T, Math.min(_, I), Math.max(_, I), P) + o.h(T, _, I) + k(P, T, _, I), Ce = (P, T, _, I, V, Z, ut, mt) => {
    const Et = I.map((Mt) => Rt(_, P.y, P.x, Mt)), Ot = V.map((Mt) => Rt(_, T.y, Mt, T.x)), gt = Math.min(...Et), $t = Math.min(...Ot), Tt = new Array(V.length);
    for (const Mt of Z) {
      if (ia + gt + $t >= ut.cost) break;
      let Yt = 1 / 0;
      for (let At = 0; At < V.length; At++) Yt = Math.min(Yt, Tt[At] = Ot[At] + ot(_, V[At], Mt, T.y));
      for (let At = 0; At < I.length; At++) {
        if (ia + Et[At] + Yt >= ut.cost) continue;
        const bt = I[At], Pe = ia + Et[At] + ot(_, bt, P.y, Mt);
        if (!(Pe + Yt >= ut.cost))
          for (let de = 0; de < V.length; de++) {
            const st = V[de];
            if (st <= bt || Pe + Tt[de] >= ut.cost) continue;
            let M = Pe + Tt[de] + (T.x - st < to ? oa : 0) + Rt(_, Mt, bt, st) + Nl * (ze(Mt) + ze(bt) + ze(st));
            if (M >= ut.cost) continue;
            const O = [P, { x: bt, y: P.y }, { x: bt, y: Mt }, { x: st, y: Mt }, { x: st, y: T.y }, T];
            M += f(_, O), mt && M < ut.cost && (M += mt(O)), M < ut.cost && (ut = { cost: M, pts: O });
          }
      }
    }
    return ut;
  }, It = (P) => {
    const T = (_) => P.slice().sort((I, V) => ze(I) - ze(V) || _ * (I - V)).slice(0, 6);
    return [T(1), T(-1)];
  }, ve = (P, T) => {
    const _ = Math.round((P.y + T.y) / 2 / N) * N;
    return i ? [...Da.map((I) => _ + I), ...o.around(P.x, T.x, P.y, T.y).slice(0, Pl)] : [...Cl.map((I) => _ + I), ...o.around(P.x, T.x, P.y, T.y)];
  };
  for (const [P, T] of J) {
    C.add(P);
    const _ = n[T[0]].a, I = _.x + t / 2, V = T.filter((st) => n[st].y !== void 0 || n[st].xa !== void 0 || n[st].xb !== void 0);
    for (const st of V) {
      const { b: M, y: O, xa: W, xb: K } = n[st], [U, B] = It(aa(I + 0.5, M.x - t / 2 - 0.5, _.x)), q = W !== void 0 ? [Math.max(W, I)] : U, it = K !== void 0 ? [Math.min(K, M.x - t / 2)] : B, G = St((_.x + M.x) / 2), H = { cost: 1 / 0, pts: [_, { x: G, y: _.y }, { x: G, y: M.y }, M] };
      c[st] = Gs(Ce(_, M, P, q, it, O !== void 0 ? [O] : ve(_, M), H).pts), m(c[st], P);
    }
    const Z = T.filter((st) => !V.includes(st));
    if (!Z.length) continue;
    const ut = Math.min(...Z.map((st) => n[st].b.x)), mt = Z.map((st) => n[st].b.y), Et = Math.min(_.y, ...mt), Ot = Math.max(_.y, ...mt), gt = ut - t / 2, $t = Z.map((st) => n[st].x).find((st) => st !== void 0), Tt = (st) => Z.map((M) => {
      const O = (K) => Math.floor((n[M].b.x - t / 2) / K) * K, W = st <= n[M].b.x - t / 2 ? st : Math.max(I, O(N) >= I ? O(N) : O(pt));
      return Gs([_, { x: W, y: _.y }, { x: W, y: n[M].b.y }, n[M].b]);
    }), Mt = (st) => {
      Tt(st).forEach((M, O) => {
        c[Z[O]] = M, m(M, P);
      });
    }, Yt = Math.max(...Z.map((st) => n[st].b.x)) - t / 2;
    if ($t !== void 0 && $t <= Yt) {
      Mt(Math.max($t, I));
      continue;
    }
    const At = St((_.x + ut) / 2), bt = (st) => (nh(a, st, Et, Ot, P) ? ah : 0) + mn(r, _.y, _.x, st, P) + o.h(_.y, _.x, st) + o.v(st, Et, Ot) + Z.reduce((M, O) => M + mn(r, n[O].b.y, st, n[O].b.x, P) + o.h(n[O].b.y, st, n[O].b.x), 0), Pe = () => {
      const st = $t !== void 0 ? gt : Y.get(P) ?? At, M = aa(I + 0.5, gt - 0.5, st).filter((B) => bt(B) === 0), O = M.filter((B) => Tt(B).every((q) => f(P, q) === 0)), W = /* @__PURE__ */ new Map(), K = (B) => {
        let q = W.get(B);
        return q === void 0 && W.set(B, q = U(B)), q;
      }, U = (B) => Tt(B).reduce((q, it) => q + 1e3 * x(P, it), 0) + Z.reduce((q, it) => q + k(P, n[it].b.y, B, n[it].b.x), 0) + k(P, _.y, _.x, B) + (nt(B, Et, Ot) ? Rf : 0) + Z.reduce((q, it) => q + (n[it].b.x - B < to ? oa : 0), 0);
      return O.length ? O.reduce((B, q) => K(q) < K(B) ? q : B) : M[0];
    }, de = Pe();
    if (de !== void 0) {
      Mt(de);
      const st = {
        net: P,
        x: de,
        lo: I,
        hi: gt,
        crossings: () => Z.reduce((M, O) => M + x(P, c[O]), 0),
        fits: (M) => bt(M) === 0 && Tt(M).every((O) => f(P, O) === 0),
        place: (M) => {
          v(P), Mt(M), st.x = M;
        },
        again: () => {
          const M = st.crossings();
          if (!M) return !1;
          const O = Pe();
          return O === void 0 || Tt(O).reduce((W, K) => W + x(P, K), 0) >= M ? !1 : (st.place(O), !0);
        }
      };
      $.push(st);
      continue;
    }
    for (const st of Z) {
      const M = n[st].b, O = St((_.x + M.x) / 2), W = aa(I + 0.5, M.x - t / 2 - 0.5, O);
      let K = { cost: 1 / 0, pts: [_, { x: O, y: _.y }, { x: O, y: M.y }, M] };
      for (const U of W) {
        let B = Rt(P, _.y, _.x, U) + ot(P, U, _.y, M.y) + Rt(P, M.y, U, M.x);
        const q = [_, { x: U, y: _.y }, { x: U, y: M.y }, M];
        if (B < K.cost && (B += f(P, q)), B < K.cost && (K = { cost: B, pts: q }), B === 0) break;
      }
      if (K.cost > 0) {
        const [U, B] = It(W);
        if (K = Ce(_, M, P, U, B, ve(_, M), K), K.cost >= Ra && !i) {
          const q = [];
          for (let G = Math.ceil(Math.min(_.y, M.y) / N) * N; G <= Math.max(_.y, M.y); G += N) q.push(G);
          const it = W.filter((G) => !ze(G));
          K = Ce(_, M, P, it, it, q, K);
        }
      }
      if (c[st] = Gs(K.pts), m(c[st], P, st), K.pts.length === 6) {
        const [U, B] = It(W);
        A.push(() => {
          const q = c[st], it = x(P, q);
          if (!it) return !1;
          b(st);
          const G = /* @__PURE__ */ new Map(), [H, tt] = [Math.min(...U), Math.max(...B)], Lt = /* @__PURE__ */ new Map(), Kt = (vt, qt, Le) => {
            let Ct = Lt.get(vt);
            if (!Ct) {
              Ct = { ks: [], pre: [0] };
              const Ie = sa(a);
              for (let Jt = ni(Ie, H); Jt < Ie.length && Ie[Jt] < tt; Jt++) {
                const Vn = /* @__PURE__ */ new Set();
                for (const pn of a.get(Ie[Jt])) pn.net !== P && u(vt, pn.lo, pn.hi) && Vn.add(pn.net);
                Vn.size && (Ct.ks.push(Ie[Jt]), Ct.pre.push(Ct.pre[Ct.pre.length - 1] + Vn.size));
              }
              Lt.set(vt, Ct);
            }
            const [Ht, Fs] = [ni(Ct.ks, qt + 1), Tf(Ct.ks, Le - 1)];
            return Fs > Ht ? Ct.pre[Fs] - Ct.pre[Ht] : 0;
          }, Pt = (vt) => {
            let qt = 0;
            for (let Le = 0; Le < vt.length - 1; Le++) {
              const [Ct, Ht] = [vt[Le], vt[Le + 1]];
              if (Ct.y === Ht.y && Ct.x !== Ht.x && Math.min(Ct.x, Ht.x) >= H && Math.max(Ct.x, Ht.x) <= tt) {
                qt += Kt(Ct.y, Math.min(Ct.x, Ht.x), Math.max(Ct.x, Ht.x));
                continue;
              }
              const Fs = `${Ct.x}|${Ct.y}|${Ht.x}|${Ht.y}`;
              let Ie = G.get(Fs);
              Ie === void 0 && G.set(Fs, Ie = x(P, [Ct, Ht])), qt += Ie;
            }
            return qt;
          }, wt = Ce(_, M, P, U, B, ve(_, M), { cost: 1 / 0, pts: q }, (vt) => Di * Pt(vt)), yt = wt.cost < 1 / 0 ? Pt(wt.pts) : it;
          return yt < it && wt.cost - Di * yt < Ra ? (c[st] = Gs(wt.pts), m(c[st], P, st), !0) : (m(q, P, st), !1);
        });
      }
    }
  }
  for (let P = Bf, T = 0, _ = !0; !i && T < 2 && _; T++) {
    _ = !1;
    for (const I of A) P > 0 && (P--, _ = I() || _);
  }
  let dn = 300;
  for (let P = 0; !i && P < 3; P++) {
    let T = !1;
    for (const _ of $) T = _.again() || T;
    for (const _ of $)
      for (const I of $)
        _ !== I && dn > 0 && _.crossings() > 0 && I.crossings() > 0 && (dn--, w(_, I) && (T = !0));
    if (!T) break;
  }
  const Ai = [0, 1, 2, 3], Se = [];
  let Bs = i ? 0 : zf;
  const gs = (P) => {
    const { a: T, b: _, net: I, y: V, xa: Z, xb: ut } = n[P], mt = sh(T, _, t), Et = Math.ceil(mt[1].x / N) * N, Ot = Math.floor(mt[3].x / N) * N, gt = Math.round(mt[2].y / N) * N, $t = /* @__PURE__ */ new Set();
    n.forEach((G, H) => {
      const tt = c[H];
      H !== P && tt && G.net === I && tt.length > 3 && tt[1].y === T.y && tt[2].x === tt[1].x && tt[1].x >= T.x + t / 2 && $t.add(tt[1].x);
    });
    const Tt = Z !== void 0 ? [Math.max(Z, T.x + t / 2)] : [.../* @__PURE__ */ new Set([...Ai.map((G) => Et + G * N), ...$t])], Mt = ut !== void 0 ? [Math.min(ut, _.x - t / 2)] : Ai.map((G) => Ot - G * N), Yt = V !== void 0 ? [V] : i ? [...Da.map((G) => gt + G), ...o.around(Math.min(T.x, _.x) - t, Math.max(T.x, _.x) + t, T.y, _.y).slice(0, Pl)] : [...Cl.map((G) => gt + G), ...o.around(Math.min(T.x, _.x) - t, Math.max(T.x, _.x) + t, T.y, _.y)], At = (G, H, tt) => [T, { x: G, y: T.y }, { x: G, y: tt }, { x: H, y: tt }, { x: H, y: _.y }, _];
    let bt = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: Tt[0], x2: Mt[0], y: Yt[0] };
    const Pe = Tt.map((G) => mn(r, T.y, T.x, G, I) + o.h(T.y, T.x, G)), de = Mt.map((G) => mn(r, _.y, G, _.x, I) + o.h(_.y, G, _.x)), st = Tt.map((G) => x(I, [T, { x: G, y: T.y }])), M = Mt.map((G) => x(I, [{ x: G, y: _.y }, _])), O = /* @__PURE__ */ new Map(), W = (G) => {
      let H = O.get(G);
      return H || O.set(G, H = {
        up: Tt.map((tt) => na(a, tt, T.y, G, I) + o.v(tt, T.y, G)),
        down: Mt.map((tt) => na(a, tt, G, _.y, I) + o.v(tt, G, _.y)),
        cu: new Float64Array(Tt.length).fill(NaN),
        cd: new Float64Array(Mt.length).fill(NaN)
      }), H;
    }, [K, U] = [Math.min(...Tt, ...Mt), Math.max(...Tt, ...Mt)], B = /* @__PURE__ */ new Map(), q = (G, H, tt) => {
      let Lt = B.get(G);
      if (!Lt) {
        B.set(G, Lt = []);
        const yt = sa(a);
        for (let vt = ni(yt, K + 1); vt < yt.length && yt[vt] < U - 1; vt++) {
          const qt = yt[vt], Le = a.get(qt), Ct = /* @__PURE__ */ new Set();
          for (const Ht of Le)
            Ht.net !== I && !Ct.has(Ht.net) && u(G, Ht.lo, Ht.hi) && (Ct.add(Ht.net), Lt.push(qt));
        }
      }
      const [Kt, Pt] = [Math.min(H, tt), Math.max(H, tt)];
      let wt = 0;
      for (const yt of Lt) u(yt, Kt, Pt) && wt++;
      return wt;
    }, it = (G) => {
      for (const H of G) {
        const tt = W(H);
        for (let Lt = 0; Lt < Tt.length; Lt++) {
          const Kt = Tt[Lt];
          for (let Pt = 0; Pt < Mt.length; Pt++) {
            const wt = Mt[Pt], yt = Pe[Lt] + tt.up[Lt] + mn(r, H, Math.min(Kt, wt), Math.max(Kt, wt), I) + o.h(H, Kt, wt) + tt.down[Pt] + de[Pt] + Nl * ze(H);
            if (yt > bt.cost) continue;
            Number.isNaN(tt.cu[Lt]) && (tt.cu[Lt] = x(I, [{ x: Kt, y: T.y }, { x: Kt, y: H }])), Number.isNaN(tt.cd[Pt]) && (tt.cd[Pt] = x(I, [{ x: wt, y: H }, { x: wt, y: _.y }]));
            const vt = st[Lt] + tt.cu[Lt] + q(H, Kt, wt) + tt.cd[Pt] + M[Pt];
            if (yt === bt.cost && Di * vt >= bt.rank) continue;
            const qt = Di * vt + f(I, At(Kt, wt, H)) + ($t.size && !$t.has(Kt) ? If : 0) + (wt === Ot ? Df : 0) + (_.x - wt < to ? oa : 0);
            if ((yt < bt.cost || qt < bt.rank) && (bt = { cost: yt, rank: qt, n: vt, x1: Kt, x2: wt, y: H }), yt === 0 && qt === 0) return !0;
          }
        }
      }
      return !1;
    };
    if (!it(Yt) && V === void 0 && bt.n > 0 && Bs-- > 0) {
      const G = [];
      for (let H = Math.ceil((Math.min(T.y, _.y) + N) / N) * N; H <= Math.max(T.y, _.y) - N; H += N) Yt.includes(H) || G.push(H);
      it(G.sort((H, tt) => Math.abs(H - gt) - Math.abs(tt - gt)));
    }
    return c[P] = Gs(At(bt.x1, bt.x2, bt.y)), m(c[P], I, P), Se[P] = bt;
  }, qe = [];
  n.forEach((P, T) => {
    c[T] || gs(T).n > 0 && P.y === void 0 && P.xa === void 0 && P.xb === void 0 && qe.push(T);
  });
  for (let P = 0, T = qe.length > 0; !i && P < 2 && T; P++) {
    T = !1;
    for (const _ of qe) {
      const I = c[_];
      b(_), gs(_), T || (T = I.length !== c[_].length || I.some((V, Z) => V.x !== c[_][Z].x || V.y !== c[_][Z].y));
    }
  }
  const Ne = (P, T) => {
    for (let _ = 0; _ < P.length - 1; _++)
      for (let I = 0; I < T.length - 1; I++) {
        const [V, Z, ut, mt] = P[_].y === P[_ + 1].y ? [P[_], P[_ + 1], T[I], T[I + 1]] : [T[I], T[I + 1], P[_], P[_ + 1]];
        if (!(V.y !== Z.y || ut.x !== mt.x) && u(ut.x, Math.min(V.x, Z.x), Math.max(V.x, Z.x)) && u(V.y, Math.min(ut.y, mt.y), Math.max(ut.y, mt.y)))
          return !0;
      }
    return !1;
  };
  let hn = i ? 0 : 6;
  for (let P = 0; P < qe.length; P++)
    for (let T = P + 1; T < qe.length && hn > 0; T++) {
      const [_, I] = [qe[P], qe[T]];
      if (n[_].net === n[I].net || !Ne(c[_], c[I])) continue;
      hn--;
      const V = () => x(n[_].net, c[_]) + x(n[I].net, c[I]), [Z, ut, mt, Et, Ot, gt] = [V(), Se[_].cost + Se[I].cost, c[_], c[I], Se[_], Se[I]];
      b(_), b(I), gs(I), gs(_), !(V() < Z && Se[_].cost + Se[I].cost <= ut) && ([Se[_], Se[I]] = [Ot, gt], b(_), b(I), c[_] = mt, c[I] = Et, m(mt, n[_].net, _), m(Et, n[I].net, I));
    }
  return { routes: c, junctions: Vf(n.map((P) => P.net), c) };
}
function za(n, t, e = pt / 2) {
  const s = n.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: t[a], p: o[c], q: r }))), i = [];
  for (let o = 0; o < s.length; o++)
    for (let a = o + 1; a < s.length; a++) {
      const [r, c] = [s[o], s[a]];
      if (r.net === c.net) continue;
      const d = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < e, h = !d && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < e;
      if (!d && !h) continue;
      const p = d ? "x" : "y", u = Math.max(Math.min(r.p[p], r.q[p]), Math.min(c.p[p], c.q[p])), f = Math.min(Math.max(r.p[p], r.q[p]), Math.max(c.p[p], c.q[p]));
      f - u > 0.5 && i.push({ dir: d ? "h" : "v", c: d ? r.p.y : r.p.x, lo: u, hi: f });
    }
  return i;
}
function Hf(n, t, e, s, i = pt) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, d) => {
    const h = `${c}|${e[d][1]}`;
    (o.get(h) ?? o.set(h, []).get(h)).push(d);
  });
  const a = (c, d, h, p, u, f) => (o.get(`${c}|${d}`) ?? []).some((x) => {
    const m = n[x];
    for (let b = 0; b < m.length - 1; b++) {
      const [g, v] = [m[b], m[b + 1]];
      if (h ? g.y !== v.y || Math.abs(g.y - p) > 0.5 : g.x !== v.x || Math.abs(g.x - p) > 0.5) continue;
      const [$, A] = h ? [Math.min(g.x, v.x), Math.max(g.x, v.x)] : [Math.min(g.y, v.y), Math.max(g.y, v.y)];
      if ($ <= u + 0.5 && f - 0.5 <= A) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < n.length; c++) {
    const d = n[c];
    for (let h = 0; h < d.length - 1; h++) {
      const [p, u] = [d[h], d[h + 1]], f = p.y === u.y;
      for (const { id: x, r: m } of s) {
        if (x === e[c][0] || x === e[c][1]) continue;
        const [b, g, v, $] = [m.x - i, m.x + m.w + i, m.y - i, m.y + m.h + i], [A, w] = f ? [Math.max(Math.min(p.x, u.x), b), Math.min(Math.max(p.x, u.x), g)] : [Math.max(Math.min(p.y, u.y), v), Math.min(Math.max(p.y, u.y), $)];
        (f ? v + 0.5 < p.y && p.y < $ - 0.5 : b + 0.5 < p.x && p.x < g - 0.5) && w - A > i + 0.5 && !a(t[c], x, f, f ? p.y : p.x, A, w) && r.push({ dir: f ? "h" : "v", c: f ? p.y : p.x, r: m, id: x, n: c });
      }
    }
  }
  return r;
}
function Uf(n, t) {
  const e = [];
  return n.forEach((s, i) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [a, r] = [s[o], s[o + 1]], c = a.y === r.y;
      for (const { id: d, r: h } of t)
        (c ? h.y + 0.5 < a.y && a.y < h.y + h.h - 0.5 && Math.max(a.x, r.x) > h.x + 0.5 && Math.min(a.x, r.x) < h.x + h.w - 0.5 : h.x + 0.5 < a.x && a.x < h.x + h.w - 0.5 && Math.max(a.y, r.y) > h.y + 0.5 && Math.min(a.y, r.y) < h.y + h.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: h, id: d, n: i });
    }
  }), e;
}
function Wf(n) {
  const t = [];
  for (const e of n)
    for (let s = 0; s < e.length - 1; s++) {
      const [i, o] = [e[s], e[s + 1]];
      i.y === o.y && i.x !== o.x && ze(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && ze(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function Vf(n, t) {
  const e = /* @__PURE__ */ new Map();
  n.forEach((i, o) => (e.get(i) ?? e.set(i, []).get(i)).push(t[o]));
  const s = [];
  for (const [i, o] of e) {
    if (o.length < 2) continue;
    const a = [];
    for (const c of o) for (let d = 0; d < c.length - 1; d++) a.push([c[d], c[d + 1]]);
    const r = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const d of c.slice(1, -1)) {
        const h = `${d.x},${d.y}`;
        if (r.has(h)) continue;
        r.add(h);
        const p = /* @__PURE__ */ new Set();
        for (const [u, f] of a)
          if (u.x === f.x && Math.abs(u.x - d.x) < 0.5) {
            const x = Math.min(u.y, f.y), m = Math.max(u.y, f.y);
            d.y >= x - 0.5 && d.y <= m + 0.5 && (x < d.y - 0.5 && p.add("u"), m > d.y + 0.5 && p.add("d"));
          } else if (u.y === f.y && Math.abs(u.y - d.y) < 0.5) {
            const x = Math.min(u.x, f.x), m = Math.max(u.x, f.x);
            d.x >= x - 0.5 && d.x <= m + 0.5 && (x < d.x - 0.5 && p.add("l"), m > d.x + 0.5 && p.add("r"));
          }
        p.size >= 3 && s.push({ x: d.x, y: d.y, net: i });
      }
  }
  return s;
}
function Ll(n, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let s = 0; s < t.length - 1; s++) {
    const [i, o] = [t[s], t[s + 1]], a = {
      x: Math.min(Math.max(n.x, Math.min(i.x, o.x)), Math.max(i.x, o.x)),
      y: Math.min(Math.max(n.y, Math.min(i.y, o.y)), Math.max(i.y, o.y))
    }, r = Math.hypot(n.x - a.x, n.y - a.y);
    r < e.d && (e = { d: r, q: a });
  }
  return e;
}
function Gs(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const Si = 5, _i = 6;
function Ba(n, t = Si, e = _i, s) {
  const i = [], o = (a) => {
    let r = 0, c = i.length;
    for (; r < c; ) {
      const d = r + c >> 1;
      i[d].x <= a ? r = d + 1 : c = d;
    }
    return r;
  };
  for (const { pts: a, net: r } of n)
    for (let c = 0; c < a.length - 1; c++) {
      const [d, h] = [a[c], a[c + 1]];
      d.x === h.x && i.push({ x: d.x, y1: Math.min(d.y, h.y), y2: Math.max(d.y, h.y), net: r });
    }
  return i.sort((a, r) => a.x - r.x), n.map(({ pts: a, net: r }, c) => {
    const d = a.slice(0, -1).map(() => []);
    if (s && !s(c)) return d;
    const h = (p) => a[p].y === a[p + 1].y ? Math.sign(a[p + 1].x - a[p].x) : 0;
    for (let p = 0; p < a.length - 1; ) {
      const u = h(p);
      let f = p;
      for (; u && f + 1 < a.length - 1 && h(f + 1) === u; ) f++;
      if (!u) {
        p++;
        continue;
      }
      const [x, m] = [a[p], a[f + 1]], b = (S) => S > 0 && S < a.length - 1 ? qf : e + t, [g, v] = u > 0 ? [p, f + 1] : [f + 1, p], $ = Math.min(x.x, m.x) + b(g), A = Math.max(x.x, m.x) - b(v), w = [];
      for (let S = o($); S < i.length && i[S].x < A; S++) {
        const C = i[S];
        C.net !== r && x.y > C.y1 + 1 && x.y < C.y2 - 1 && w.push(C.x);
      }
      w.sort((S, C) => u * (S - C));
      for (const [S, C] of w.entries()) {
        if (S > 0 && Math.abs(C - w[S - 1]) <= 2 * t) continue;
        let k = p;
        for (; k < f && u * (C - a[k + 1].x) > 0; ) k++;
        d[k].push(C);
      }
      p = f + 1;
    }
    return d;
  });
}
function Kf(n, t, e = Si, s = _i) {
  const i = n.map((r, c) => ({ pts: r, net: t[c] })), o = Ba(i, e, s), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((d, h) => {
      const [p, u] = [r[h], r[h + 1]];
      for (const f of d)
        h > 0 && r[h - 1].x === p.x && Math.abs(f - p.x) < s + e ? a.push({ corner: p.x, x: f }) : h + 1 < r.length - 1 && r[h + 2].x === u.x && Math.abs(u.x - f) < s + e && a.push({ corner: u.x, x: f });
    })
  ), a;
}
function lh(n, t = _i, e, s = Si, i) {
  const o = Gs(n);
  if (o.length < 2) return "";
  const a = ch(o, e, t, s);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (h) => {
    for (const p of a.segs[h] ?? []) r += p.lead + p.arc;
  };
  for (let h = 1; h < o.length - 1; h++) {
    c(h - 1);
    const [p, u, f] = [o[h - 1], o[h], o[h + 1]], x = Math.hypot(u.x - p.x, u.y - p.y), m = Math.hypot(f.x - u.x, f.y - u.y), b = Math.min(t, x / 2, m / 2);
    if (p.x === u.x && u.x === f.x || p.y === u.y && u.y === f.y) continue;
    if (b <= 0 || i != null && i.has(`${u.x},${u.y}`) || a.merged.has(h)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const g = u.x - Math.sign(u.x - p.x) * b, v = u.y - Math.sign(u.y - p.y) * b, $ = u.x + Math.sign(f.x - u.x) * b, A = u.y + Math.sign(f.y - u.y) * b;
    r += `L${g} ${v}Q${u.x} ${u.y} ${$} ${A}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${r}L${d.x} ${d.y}`;
}
const qf = 3;
function ch(n, t, e, s) {
  const i = /* @__PURE__ */ new Set();
  return { segs: n.slice(0, -1).map((a, r) => {
    const c = n[r + 1], d = t == null ? void 0 : t[r];
    if (!(d != null && d.length) || a.y !== c.y) return [];
    const h = Math.sign(c.x - a.x), p = (f) => h > 0 === f ? 1 : 0, u = [];
    return d.forEach((f, x) => {
      const m = x === 0 && r > 0 && n[r - 1].x === a.x && Math.abs(f - a.x) < e + s, b = !m && x === d.length - 1 && r + 1 < n.length - 1 && n[r + 2].x === c.x && Math.abs(c.x - f) < e + s;
      if (m) {
        const g = n[r - 1].y > a.y, v = f + h * s;
        i.add(r);
        const $ = Math.abs(v - a.x) / 2;
        u.push({ x: f, lead: `L${a.x} ${a.y}`, from: a, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${v} ${a.y}` });
      } else if (b) {
        const g = n[r + 2].y < c.y, v = { x: f - h * s, y: a.y };
        i.add(r + 1);
        const $ = Math.abs(c.x - v.x) / 2;
        u.push({ x: f, lead: `L${v.x} ${v.y}`, from: v, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: f - h * s, y: a.y };
        u.push({ x: f, lead: `L${g.x} ${g.y}`, from: g, rx: s, ry: s, sweep: p(!0), arc: `A${s} ${s} 0 0 ${p(!0)} ${f + h * s} ${a.y}` });
      }
    }), u;
  }), merged: i };
}
function Gf(n) {
  if (Number.isInteger(n)) return n;
  const t = n * 100, e = Math.round(t);
  return Math.abs(Math.abs(t - Math.trunc(t)) - 0.5) > 1e-6 ? e / 100 : +n.toFixed(2);
}
function Jf(n, t, e = Si, s = _i, i = 50) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return { arc: "", gap: "" };
  const o = Gs(n), a = e * Math.cos(i * Math.PI / 180), r = Gf;
  let c = "", d = "";
  for (const h of ch(o, t, s, e).segs.flat()) {
    c += `M${h.from.x} ${h.from.y}${h.arc}`;
    const p = h.sweep === 1 ? 1 : -1, u = Math.sign(h.x - h.from.x) || 1, f = h.from.x + u * h.rx, x = u > 0 == p > 0, m = (v) => {
      const $ = Math.max(-1, Math.min(1, (v - f) / h.rx));
      return { x: v, y: h.from.y + (x ? -1 : 1) * h.ry * Math.sqrt(1 - $ * $) };
    }, b = m(h.x - u * a), g = m(h.x + u * a);
    d += `M${r(b.x)} ${r(b.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(g.x)} ${r(g.y)}`;
  }
  return { arc: c, gap: d };
}
function Il(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function pr(n, t) {
  return t.x >= n.x && t.y >= n.y && t.x + t.w <= n.x + n.w && t.y + t.h <= n.y + n.h;
}
function ur(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
const Xf = "PACK", dh = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function Yf(n, t) {
  const e = typeof n == "string" ? n.split(",").map((i) => i.trim()) : [], s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(dh.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function ws(n, t, e) {
  var i, o;
  return n ? (t === "in" ? n.inputs[e] : n.outputs[e]) === "DATA" && !!((o = (i = n.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function Dl(n, t, e) {
  return ws(n, t, e) ? "bundle" : "";
}
function Zf(n, t) {
  var o;
  const e = ((o = n.variadic) == null ? void 0 : o.max) ?? Object.keys(n.inputs).length, s = Yf(t.keys, e), i = { ...n.labels ?? {} };
  return s.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...n, labels: i } : n;
}
const Qf = "UNPACK", tm = ["REAL", "BOOL", "INT", "TEXT"], em = 16;
function sm(n) {
  if (typeof n != "string") return [];
  const t = [];
  for (const e of n.split(",")) {
    const [s, i = ""] = e.trim().split(":", 2).map((a) => a.trim()), o = i.toUpperCase() || "REAL";
    dh.test(s) && tm.includes(o) && !t.some(([a]) => a === s) && t.push([s, o]);
  }
  return t.slice(0, em);
}
const Rl = /* @__PURE__ */ new WeakMap();
function nm(n, t) {
  const e = sm(t.keys), s = e.map(([a, r]) => `${a}:${r}`).join(",");
  let i = Rl.get(n);
  i || Rl.set(n, i = /* @__PURE__ */ new Map());
  let o = i.get(s);
  return o || i.set(s, o = { ...n, outputs: Object.fromEntries(e) }), o;
}
const xs = "CFG", pe = "kind", is = "preset", im = "BLIND_CFG";
function fr(n, t) {
  const e = t == null ? void 0 : t[pe];
  return typeof e == "string" && e ? e : String(n.params[pe] ?? "blind");
}
function mr(n, t) {
  var e;
  return (e = n.schemas) == null ? void 0 : e[fr(n, t ?? n.params)];
}
function hh(n, t) {
  var a;
  const e = fr(n, t), s = (a = n.schemas) == null ? void 0 : a[e];
  if (!s) return n;
  const i = {}, o = { [pe]: n.meta[pe] ?? {} };
  o[is] = { options: ["", ...Object.keys(s.presets)], presets: s.presets };
  for (const [r, c] of Object.entries(s.fields)) {
    const { default: d, ...h } = c;
    i[r] = d, o[r] = h;
  }
  return {
    ...n,
    cfgKind: e,
    params: { [pe]: e, [is]: "", ...i },
    meta: o,
    port_desc: { ...n.port_desc, ...s.texts.preset ? { [is]: s.texts.preset } : {}, ...s.texts.fields }
  };
}
function jl(n) {
  const t = mr(n);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(n.params).filter((s) => {
      var i;
      return ((i = n.meta[s]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function om(n, t) {
  var e;
  return ((e = mr(n)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function am(n, t) {
  var e, s;
  return ((s = (e = n.schemas) == null ? void 0 : e[t]) == null ? void 0 : s.texts.title) ?? t;
}
function ph(n, t) {
  var e, s;
  return ((s = (e = n.meta[is]) == null ? void 0 : e.presets) == null ? void 0 : s[t]) ?? {};
}
function rm(n, t, e) {
  const s = ph(n, t);
  return e in s ? s[e] : n.params[e];
}
function eo(n, t, e) {
  const s = n.params[e], i = ph(n, String(t[is] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== s || e in i ? "set" : null : e in i && i[e] !== s ? "preset" : null;
}
function Fa(n) {
  return n.cfg ? Object.keys(n.params).filter((t) => {
    var e;
    return (e = n.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function lm(n, t) {
  const e = Fa(n);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const s = [...new Set(e.map((i) => String(n.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...s].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => n.meta[o].group === i) })).filter((i) => i.keys.length);
}
function cm(n, t) {
  var e;
  return (e = n == null ? void 0 : n.fields[t]) == null ? void 0 : e.default;
}
function dm(n, t, e) {
  return e.filter((s) => eo(n, t, s) !== null);
}
function uh(n) {
  return n.type !== im ? n : { ...n, type: xs, params: { [pe]: "blind", ...n.params ?? {} } };
}
const hm = ["BOOL", "REAL", "INT", "TEXT", "DATA"], pm = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function fh(n, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(n) && !pm.has(n) && !t.includes(n);
}
function Ha(n, t, e = []) {
  const s = n == null ? void 0 : n.ports, i = s && typeof s == "object" && !Array.isArray(s) ? s[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, d = r.type ?? "REAL";
    typeof c != "string" || !fh(c, e) || o.has(c) || !hm.includes(d) || (o.add(c), a.push({ ...r, type: d }));
  }
  return a;
}
const zl = /* @__PURE__ */ new WeakMap();
function xo(n, t) {
  var u;
  const e = t && "ports" in t ? t : n.params, s = e == null ? void 0 : e.ports, i = s && typeof s == "object" ? zl.get(s) : void 0;
  if (i && i.base === n) return i.entry;
  const o = ((u = n.code) == null ? void 0 : u.reserved) ?? [], a = { in: Ha(e, "in", o), out: Ha(e, "out", o) }, r = (f) => Object.fromEntries(a[f].map((x) => [x.name, x.type])), c = {};
  for (const f of [...a.in, ...a.out]) typeof f.desc == "string" && f.desc.trim() && (c[f.name] = f.desc.trim());
  const d = (f) => a[f].filter((x) => x.type === "DATA" && x.bundle === !0).map((x) => x.name), h = { in: d("in"), out: d("out") }, p = { ...n, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: h };
  return s && typeof s == "object" && zl.set(s, { base: n, entry: p }), p;
}
const Bl = /* @__PURE__ */ new WeakMap();
function um(n, t = {}) {
  const e = n.optional_outputs;
  if (!e) return n;
  const s = (r) => {
    const c = t[e[r]] ?? n.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => s(r) ? "1" : "0").join("");
  let o = Bl.get(n);
  o || Bl.set(n, o = /* @__PURE__ */ new Map());
  let a = o.get(i);
  if (!a) {
    const r = Object.fromEntries(Object.entries(n.outputs).filter(([c]) => !(c in e) || s(c)));
    a = Object.keys(r).length === Object.keys(n.outputs).length ? n : { ...n, outputs: r }, o.set(i, a);
  }
  return a;
}
function Q(n, t) {
  if (!t) return;
  const e = n.get(t.type);
  return (e == null ? void 0 : e.type) === Xf ? Zf(e, t.params) : (e == null ? void 0 : e.type) === Qf ? nm(e, t.params) : (e == null ? void 0 : e.type) === xs ? hh(e, t.params) : e != null && e.optional_outputs ? um(e, t.params) : e != null && e.code ? xo(e, t.params) : e;
}
function fm(n, t) {
  const e = (s) => Ha(n, s, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function mm(n, t) {
  const e = new Set([...n.in, ...n.out].map((i) => i.name)), s = t === "in" ? "x" : "y";
  if (!e.has(s)) return s;
  for (let i = 2; ; i++) if (!e.has(`${s}${i}`)) return `${s}${i}`;
}
function ym(n, t, e) {
  return n[t].length >= e ? n : { ...n, [t]: [...n[t], { name: mm(n, t), type: "REAL" }] };
}
function gm(n, t, e) {
  return { ...n, [t]: n[t].filter((s, i) => i !== e) };
}
function Fl(n, t, e, s) {
  const i = [...n[t]], o = e + s;
  return o < 0 || o >= i.length ? n : ([i[e], i[o]] = [i[o], i[e]], { ...n, [t]: i });
}
function vm(n, t, e, s) {
  return { ...n, [t]: n[t].map((i, o) => o === e ? { ...i, ...s } : i) };
}
function ra(n, t) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const i of [...n.in, ...n.out]) s.set(i.name, (s.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    n[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      fh(o.name, t) ? (s.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !bm(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function bm(n, t) {
  return n === "BOOL" ? typeof t == "boolean" || typeof t == "number" : n === "REAL" || n === "INT" ? typeof t == "number" || typeof t == "boolean" : n === "TEXT" ? typeof t == "string" : !0;
}
function gn(n) {
  const t = (e, s) => {
    const i = { name: e.name, type: e.type };
    s && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), s && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: n.in.map((e) => t(e, !0)), out: n.out.map((e) => t(e, !1)) };
}
const $o = "BUNDLE";
function la(n) {
  return n.type === "DATA" && n.bundle === !0 ? $o : n.type;
}
function xm(n) {
  return n === $o ? { type: "DATA", bundle: !0 } : { type: n, bundle: void 0 };
}
function $m(n, t) {
  const e = (s) => {
    const i = {};
    for (const o of t[s]) i[o.name] = null;
    for (const o of n[s]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function wm(n, t) {
  const e = t.trim();
  if (n === "TEXT") return { ok: !0, value: t === "" ? null : t };
  if (!e) return { ok: !0, value: null };
  if (n === "BOOL")
    return /^(1|true|on)$/i.test(e) ? { ok: !0, value: !0 } : /^(0|false|off)$/i.test(e) ? { ok: !0, value: !1 } : { ok: !1 };
  if (n === "DATA")
    try {
      return { ok: !0, value: JSON.parse(e) };
    } catch {
      return { ok: !1 };
    }
  const s = Number(e.replace(",", "."));
  return !Number.isFinite(s) || n === "INT" && !Number.isInteger(s) ? { ok: !1 } : { ok: !0, value: s };
}
function km(n, t) {
  return t == null ? "" : n === "TEXT" && typeof t == "string" ? t : n === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function yr(n, t) {
  return n.max[t] === void 0;
}
function mh(n, t) {
  const e = { ...n.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [s, i] of Object.entries(t))
      s in e && typeof i == "number" && (e[s] = Math.round(Math.min(Math.max(i, n.min[s]), n.max[s] ?? 1 / 0)));
  return e;
}
function Mm(n, t, e) {
  const s = { ...n }, i = Math.max(t.in.length, t.out.length);
  "ports" in s && i > s.ports && (s.ports = i);
  const o = Wa(e);
  return "chars" in s && o > s.chars && (s.chars = o), s;
}
function so(n, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, s]) => e in n.limits && s !== n.limits[e]));
}
function Hl(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [s, i] of Object.entries(t)) {
    const o = n.max[s] ?? 1 / 0;
    (!Number.isInteger(i) || i < n.min[s] || i > o) && e.set(s, yr(n, s) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function Ua(n, t) {
  return Object.fromEntries(Object.entries(so(n, t)).filter(([e]) => !yr(n, e)));
}
function Sm(n, t, e) {
  const s = Ua(n, mh(n, t)), i = Ua(n, e);
  return Object.entries(i).some(([o, a]) => s[o] !== a);
}
function _m(n) {
  return n.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function Wa(n) {
  return [...n].length;
}
function Ul(n, t = []) {
  return [
    ...n.filter((e) => e.type === Wl).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((s) => s.type === Wl).map((s) => `${e.id}/${s.id}`))
  ];
}
const Wl = "PY";
function Vl(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function gr(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const Em = /^(r|u|f|b|br|rb|fr|rf)$/i;
function yh(n, t) {
  let e = "", s = 0, i = "";
  const o = (a) => a.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (r, c, d) => c + t(d));
  for (; s < n.length; ) {
    const a = n[s];
    if (a === "#") {
      const d = n.indexOf(`
`, s), h = d < 0 ? n.length : d;
      e += n.slice(s, h), s = h;
      continue;
    }
    let r = "";
    if (/[A-Za-z_]/.test(a)) {
      let d = s + 1;
      for (; d < n.length && /\w/.test(n[d]); ) d++;
      const h = n.slice(s, d);
      if ((n[d] === '"' || n[d] === "'") && Em.test(h))
        r = h, e += h, s = d;
      else {
        e += i === "." ? h : t(h), i = "a", s = d;
        continue;
      }
    }
    const c = n[s];
    if (c === '"' || c === "'") {
      const d = n.startsWith(c.repeat(3), s), h = d ? c.repeat(3) : c;
      let p = s + h.length;
      for (; p < n.length && !n.startsWith(h, p); ) {
        if (n[p] === "\\") p++;
        else if (!d && n[p] === `
`) break;
        p++;
      }
      p = Math.min(p + h.length, n.length);
      let u = n.slice(s, p);
      /f/i.test(r) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (f, x) => x === void 0 ? f : `{${o(x)}}`)), e += u, i = "a", s = p;
      continue;
    }
    e += a, /\s/.test(a) || (i = a), s++;
  }
  return e;
}
function gh(n) {
  const t = /* @__PURE__ */ new Set();
  return yh(n, (e) => (t.add(e), e)), t;
}
function Om(n, t, e) {
  return !t || t === e || gh(n).has(e) ? n : yh(n, (s) => s === t ? e : s);
}
const Va = "# inputs:", vr = "# outputs:";
function Tm(n) {
  const t = (s) => s.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${Va} ${t(n.in)}   outputs: ${t(n.out)}`;
  return e.length <= 88 ? [e] : [`${Va} ${t(n.in)}`, `${vr} ${t(n.out)}`];
}
function vh(n, t, e = !1) {
  var o, a;
  const s = n.split(`
`);
  let i = 0;
  if ((o = s[0]) != null && o.startsWith(Va)) i = (a = s[1]) != null && a.startsWith(vr) ? 2 : 1;
  else if (!e) return n;
  return [...Tm(t), ...s.slice(i)].join(`
`);
}
const Am = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Cm(n, t, e, s) {
  var c;
  const i = vh(n, t, !0);
  if (e === "in") return i;
  const o = t.out.find((d) => d.name === s);
  if (!o || gh(n).has(s)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(vr) ? 2 : 1;
  return a.splice(r, 0, `${s} = ${Am[o.type]}`), a.join(`
`);
}
const bh = { s: 1, min: 60, h: 3600, d: 86400, w: 604800 }, Nm = { s: 1, sec: 1, m: 60, min: 60, h: 3600, d: 86400, w: 604800 };
function Pm(n) {
  return !!n && n.trim() in bh;
}
function xh(n, t) {
  if (!Pm(t)) return null;
  const e = n.trim().toLowerCase().replace(/,/g, ".");
  if (!e) return null;
  const s = /(\d+\.?\d*|\.\d+)\s*(sec|min|s|m|h|d|w)(?![a-z])/y;
  let i = 0, o = 0;
  for (; o < e.length; ) {
    for (; e[o] === " "; ) o++;
    s.lastIndex = o;
    const a = s.exec(e);
    if (!a) return null;
    i += Number(a[1]) * Nm[a[2]], o = s.lastIndex;
  }
  return Number.isFinite(i) ? Number((i / bh[t.trim()]).toPrecision(10)) : null;
}
let ui = null, fi = null, Kl = null;
const Lm = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Im = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Dm(n) {
  const t = new n.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Lm.test(e),
    construct: (e) => Im.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return n.CORE_SCHEMA.extend({ implicit: [t] });
}
function Rm() {
  return Kl ?? (Kl = import("./yaac-js-yaml-D_GngZ8w.js").then((n) => jm(n.default ?? n))), Kl;
}
function jm(n) {
  ui = n, fi = n && Dm(n);
}
function Ka(n) {
  return typeof n == "number" ? Number.isFinite(n) : Array.isArray(n) ? n.every(Ka) : n && typeof n == "object" ? Object.values(n).every(Ka) : !0;
}
function Ns(n) {
  const t = n.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!ui || !fi) return { ok: !1 };
  }
  try {
    const e = ui.load(t, { schema: fi });
    return e !== null && typeof e == "object" && Ka(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Ri(n) {
  return ui && fi && n && typeof n == "object" && !Array.isArray(n) && Object.keys(n).length ? ui.dump(n, { flowLevel: 1, lineWidth: -1, schema: fi }).trimEnd() : JSON.stringify(n);
}
function br(n, t) {
  return n === t || (n === "INT" || n === "BOOL") && t === "REAL";
}
function Ye(n, t, e, s) {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "in" ? i && ge(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function ca(n, t, e, s) {
  const i = n.block(t);
  return ws(i && Q(n.catalog, i), s, e);
}
function $e(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function Cn(n) {
  return `${n[0]}.${n[1]}`;
}
function $h(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => Cn(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function wh(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function zm(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const r of n.plan.wires)
    r.delay || s && _s(r, s) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  for (const [r, c] of my(n.plan)) (i.get(r) ?? i.set(r, []).get(r)).push(c);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function ji(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = Ye(n, i.id, i.name, "out"), r = Ye(n, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (f) => {
    var x, m, b;
    return !!((b = (m = n.catalog.get(((x = n.block(f.id)) == null ? void 0 : x.type) ?? "")) == null ? void 0 : m.stale) != null && b.includes(f.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!br(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const d = { from: [i.id, i.name], to: [o.id, o.name] }, h = wh(n, o.id, o.name), p = h && !(s && _s(h, s)) ? h : void 0;
  if (p && _s(p, d)) return { ok: !1, reason: l("Already connected") };
  zm(n, i.id, o.id, p ?? s) && (d.delay = !0);
  const u = $h(n, Cn(d.from));
  return u !== void 0 && (d.x = u), { ok: !0, wire: d, replaces: p };
}
class Be {
  constructor(t, e, s = l("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => _s(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => _s(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => _s(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class da {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Cn(e.from) === this.net);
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
class Xn {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => $e(e) === this.key);
  }
  set(t, e) {
    e === void 0 ? delete t[this.field] : t[this.field] = e;
  }
  do(t) {
    const e = this.wire(t);
    e && (this.prev = e[this.field], this.set(e, this.value));
  }
  undo(t) {
    const e = this.wire(t);
    e && this.set(e, this.prev);
  }
}
class Bm {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = l("Negate");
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
  constructor(t, e = l("Change")) {
    this.cmds = t, this.label = e;
  }
  do(t) {
    for (const e of this.cmds) e.do(t);
  }
  undo(t) {
    for (const e of [...this.cmds].reverse()) e.undo(t);
  }
}
const Fm = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function Fo(n) {
  return n === "TEXT" ? "" : n === "DATA" ? {} : n === "BOOL" ? !1 : 0;
}
function Hm(n) {
  return n === "BOOL" ? "bool" : n === "TEXT" ? "text" : n === "DATA" ? "json" : "number";
}
function Um(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function kh(n, t) {
  const e = n.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function no(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).filter(([i]) => {
    var o;
    return !Fm.has(((o = n.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = n.meta[i] ?? {}, r = Um(i, o, a);
    return {
      key: i,
      ...r,
      type: r.kind === "optional" ? r.type ?? e : r.type,
      default: o,
      meta: a,
      desc: n.port_desc[i] ?? a.desc ?? "",
      input: !1
    };
  });
  for (const [i, o] of Object.entries(ge(n, t)))
    s.push({
      key: i,
      kind: Hm(o),
      type: o,
      default: n.input_defaults[i] ?? Fo(o),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function Zt(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function ql(n, t) {
  let e;
  if (n.kind === "bool") e = !!t;
  else if (n.kind === "entity" || n.kind === "text" && n.type !== "TEXT") e = String(t).trim();
  else if (n.kind === "text") e = String(t);
  else if (n.kind === "json") {
    const s = String(t).trim();
    if (!s) return { ok: !0, value: void 0 };
    const i = Ns(s);
    if (!i.ok) return { ok: !1, error: l("Not valid JSON or YAML") };
    if (e = i.value, JSON.stringify(e) === JSON.stringify(n.default)) return { ok: !0, value: void 0 };
  } else if (n.kind === "choice") {
    if (e = String(t), !n.meta.options.includes(e)) return { ok: !1, error: l("Invalid choice") };
  } else {
    const s = String(t).trim();
    if (n.kind === "optional" && !s) return { ok: !0, value: void 0 };
    if (n.kind === "optional" && n.type === "BOOL") e = s === "true" || s === "1";
    else {
      if (!s && n.kind === "number") return { ok: !0, value: void 0 };
      const i = Zt(s) ?? xh(s, n.meta.unit);
      if (i === null) return { ok: !1, error: l("Not a number") };
      if (n.meta.min !== void 0 && i < n.meta.min) return { ok: !1, error: l("At least {n}", { n: n.meta.min }) };
      if (n.meta.max !== void 0 && i > n.meta.max) return { ok: !1, error: l("At most {n}", { n: n.meta.max }) };
      e = i;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function xt(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : typeof n == "string" ? n : JSON.stringify(n);
}
function Wm(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = s && ge(i, s.params)[e];
  if (!s || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : i.input_defaults[e] ?? Fo(o), explicit: a, type: o };
}
const Gl = 16;
function xr(n, t, e) {
  if (!t || t.box || t.category === "ref" || t.category === "jump" || n.type === rs || n.type === Nt) return [];
  const s = [];
  return Object.entries(ge(t, n.params)).forEach(([i, o], a) => {
    var f;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(n.params, i), c = r ? n.params[i] : t.input_defaults[i] ?? Fo(o), d = o === "TEXT" ? JSON.stringify(c) : xt(c), h = d.length > Gl ? `${d.slice(0, Gl - 1)}…` : d, p = (f = n.neg) != null && f.includes(i) ? -11 : -7, u = h.length * 6 + 6;
    s.push({ name: i, type: o, explicit: r, full: d, text: h, x: p - u, y: we + a * zt + zt / 2 - 7, w: u, h: 14 });
  }), s;
}
function Vm(n, t, e) {
  return Math.max(0, ...xr(n, t, e).map((s) => -s.x));
}
class ai {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = l("Properties"), this.before = {};
  }
  apply(t, e) {
    const s = t.block(this.id);
    s && (e.params && (s.params = structuredClone(e.params)), e.comment !== void 0 && (e.comment ? s.comment = e.comment : delete s.comment), e.neg && (e.neg.length ? s.neg = [...e.neg] : delete s.neg), e.expose && (Object.keys(e.expose).length ? s.expose = structuredClone(e.expose) : delete s.expose), e.hand && (Object.keys(e.hand).length ? s.hand = structuredClone(e.hand) : delete s.hand), e.retain !== void 0 && (e.retain ? delete s.retain : s.retain = !1), e.tparams && (Object.keys(e.tparams).length ? s.tparams = structuredClone(e.tparams) : delete s.tparams));
  }
  do(t) {
    const e = t.block(this.id);
    e && (this.before = {}, this.patch.params && (this.before.params = structuredClone(e.params)), this.patch.comment !== void 0 && (this.before.comment = e.comment ?? ""), this.patch.neg && (this.before.neg = [...e.neg ?? []]), this.patch.expose && (this.before.expose = structuredClone(e.expose ?? {})), this.patch.hand && (this.before.hand = structuredClone(e.hand ?? {})), this.patch.retain !== void 0 && (this.before.retain = e.retain !== !1), this.patch.tparams && (this.before.tparams = structuredClone(e.tparams ?? {})), this.apply(t, this.patch));
  }
  undo(t) {
    this.apply(t, this.before);
  }
}
function Km(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const o = { ...i.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const a = new ai(t, { params: o });
  return a.label = l("Constant"), a;
}
function qm(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = i == null ? void 0 : i.variadic;
  if (!s || !i || !o || e < o.min || e > o.max || e === yo(i, s.params)) return null;
  const a = new Set(Object.keys(ge(i, { [Zs]: e }))), r = (p) => p in i.inputs && !a.has(p), c = Object.fromEntries(Object.entries(s.params).filter(([p]) => !r(p)));
  e === o.min ? delete c[Zs] : c[Zs] = e;
  const d = [], h = n.plan.wires.filter((p) => p.to[0] === t && r(p.to[1]));
  return h.length && d.push(new Be(h, [])), d.push(new ai(t, { params: c, neg: (s.neg ?? []).filter((p) => !r(p)) })), new Fe(d, e > yo(i, s.params) ? l("Add input") : l("Remove input"));
}
class Gm {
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
function Jl(n) {
  const t = {};
  return n.name.trim() || (t.name = l("Name missing")), n.mode !== "event" && n.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Mh(n, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (Sh(t)) return !String(n.params.service ?? "").includes(".");
  const e = n.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Sh(n) {
  return !!n && n.inputs.IN === "DATA" && "service" in n.params && "entity_id" in n.params;
}
function Jm(n, t) {
  return n.filter((e) => Mh(e, Q(t, e))).length;
}
const js = "USER:", Xm = "user", Ym = "#5c6bc0";
function re(n) {
  return n.startsWith(js);
}
function Ps(n) {
  return js + n;
}
function Zm(n) {
  if (n.ports) return n.ports;
  const t = new Map(n.blocks.map((s) => [s.id, s])), e = (s) => {
    const i = t.get(s), o = i == null ? void 0 : i.type.slice(i.type.lastIndexOf("_") + 1), a = o === "BOOL" || o === "TEXT" || o === "DATA" ? o : "REAL";
    return { id: s, label: String((i == null ? void 0 : i.params.name) ?? s), type: a };
  };
  return { inputs: n.inputs.map(e), outputs: n.outputs.map(e) };
}
const _h = "@";
function Qm(n) {
  return n.blocks.flatMap(
    (t) => Object.entries(t.tparams ?? {}).map(([e, s]) => ({ id: `${_h}${t.id}.${e}`, block: t.id, param: e, label: s.trim() || e }))
  );
}
function ty(n, t) {
  const e = { params: {}, meta: {}, port_desc: {}, labels: {} }, s = new Map(n.blocks.map((i) => [i.id, i]));
  for (const i of Qm(n)) {
    const o = s.get(i.block), a = o && (t == null ? void 0 : t.get(o.type)), r = o == null ? void 0 : o.params[i.param];
    e.params[i.id] = r !== void 0 ? r : (a == null ? void 0 : a.params[i.param]) ?? null, e.labels[i.id] = i.label;
    const c = a == null ? void 0 : a.meta[i.param];
    c && (e.meta[i.id] = { ...c });
    const d = a == null ? void 0 : a.port_desc[i.param];
    d && (e.port_desc[i.id] = d);
  }
  return e;
}
function Xl(n, t) {
  const { inputs: e, outputs: s } = Zm(n), i = t ? sy(n, e, s, t) : void 0, o = new Map(n.blocks.map((d) => [d.id, d])), a = (d) => {
    var p;
    const h = (p = o.get(d.id)) == null ? void 0 : p.params.IN;
    return h ?? Fo(d.type);
  }, r = ty(n, t), c = { ...Object.fromEntries([...e, ...s].map((d) => [d.id, d.label])), ...r.labels };
  return {
    type: Ps(n.id),
    category: Xm,
    symbol: n.name || n.id,
    color: Ym,
    doc: "",
    title: n.name || n.id,
    desc: n.desc ?? "",
    // the comment of the area connection inside the type describes the port
    port_desc: { ...Object.fromEntries([...e, ...s].flatMap((d) => {
      var p, u;
      const h = (u = (p = o.get(d.id)) == null ? void 0 : p.comment) == null ? void 0 : u.trim();
      return h ? [[d.id, h]] : [];
    })), ...r.port_desc },
    labels: c,
    inputs: Object.fromEntries(e.map((d) => [d.id, d.type])),
    outputs: Object.fromEntries(s.map((d) => [d.id, d.type])),
    params: r.params,
    input_defaults: Object.fromEntries(e.map((d) => [d.id, a(d)])),
    meta: r.meta,
    ...i ? { bundles: i } : {},
    ...ey(n, new Set(e.map((d) => d.id)), new Set(s.map((d) => d.id)))
  };
}
function ey(n, t, e) {
  var a;
  const s = n.blocks.find((r) => r.type === "SETPOINT_LEARN" && r.tparams && ("curve_heat" in r.tparams || "curve_cool" in r.tparams));
  if (!s) return {};
  const i = {};
  for (const r of ["CURVE_HEAT", "CURVE_COOL"]) {
    const c = n.wires.find((d) => d.from[0] === s.id && d.from[1] === r && e.has(d.to[0]));
    c && (i[r] = c.to[0]);
  }
  const o = (a = n.wires.find((r) => r.to[0] === s.id && r.to[1] === "AT" && t.has(r.from[0]))) == null ? void 0 : a.from[0];
  return { learn: { prefix: `${_h}${s.id}.`, ...o ? { at: o } : {}, outputs: i } };
}
function sy(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = (c, d, h) => {
    var u, f, x;
    const p = i.get(c);
    return !!(p && ((x = (f = (u = s.get(p.type)) == null ? void 0 : u.bundles) == null ? void 0 : f[d]) != null && x.includes(h)));
  }, a = t.filter((c) => c.type === "DATA" && n.wires.some((d) => d.from[0] === c.id && o(d.to[0], "in", d.to[1]))).map((c) => c.id), r = e.filter((c) => c.type === "DATA" && n.wires.some((d) => d.to[0] === c.id && o(d.from[0], "out", d.from[1]))).map((c) => c.id);
  if (!(!a.length && !r.length))
    return { ...a.length ? { in: a } : {}, ...r.length ? { out: r } : {} };
}
function ny(n, t) {
  const e = new Map(n.map((s) => [s.type, s]));
  for (const s of t) e.set(Ps(s.id), Xl(s, e));
  return [...n.filter((s) => !re(s.type)), ...t.map((s) => Xl(s, e))];
}
function Eh(n) {
  if (!re(n.type)) return n.symbol;
  const t = n.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? n.symbol).slice(0, 3).toUpperCase();
}
function iy(n, t, e) {
  var c, d;
  const s = new Set(t.blocks.filter((h) => h.type === n.type).map((h) => h.id));
  if (!s.size) return n;
  const i = (h, p, u) => {
    const f = Q(e, t.blocks.find((x) => x.id === h));
    return (u === "in" ? f == null ? void 0 : f.inputs[p] : f == null ? void 0 : f.outputs[p]) ?? "REAL";
  }, o = {}, a = {};
  for (const h of t.wires)
    s.has(h.to[0]) && !(h.to[1] in n.inputs) && (o[c = h.to[1]] ?? (o[c] = i(h.from[0], h.from[1], "out"))), s.has(h.from[0]) && !(h.from[1] in n.outputs) && (a[d = h.from[1]] ?? (a[d] = i(h.to[0], h.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...n, inputs: { ...n.inputs, ...o }, outputs: { ...n.outputs, ...a }, stale: r } : n;
}
const mi = "NET_WEBHOOK";
function Oh(n = (t) => crypto.getRandomValues(t)) {
  return Array.from(n(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function oy(n, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(n)}`;
}
function ay(n, t = Oh) {
  for (const e of n) e.type === mi && (e.params = { ...e.params, webhook_id: t() });
}
function ry(n, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === mi).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let s = 0;
  for (const o of n.blocks) {
    const a = e.get(o.id);
    o.type !== mi || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, s++);
  }
  return s;
}
function Ws(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class ly {
  constructor(t, e) {
    this.catalog = e, this.version = 0, this.pendingRefRenames = [], this.listeners = /* @__PURE__ */ new Set(), this.plan = structuredClone(t);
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
    const s = re(t) ? t.slice(js.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === mi && (a.webhook_id = Oh()), { id: this.newId(t, i), type: t, x: e, y: s, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const s = Qt(e, Q(this.catalog, e));
      return e.type === Nt ? pr(t, s) : ur(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = Qt(r, Q(this.catalog, r));
      s = Math.min(s, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: s, y: i, w: o - s, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const cy = /^[A-Za-z0-9_]+$/;
function Th(n, t, e) {
  return cy.test(e) ? e !== t && n.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class dy {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = l("Rename block");
  }
  swap(t, e, s) {
    var a;
    const i = t.block(e);
    if (!i) return;
    i.id = s;
    for (const r of t.plan.wires)
      r.from[0] === e && (r.from = [s, r.from[1]]), r.to[0] === e && (r.to = [s, r.to[1]]);
    const o = (a = t.plan.sim) == null ? void 0 : a.signals;
    o && e in o && (o[s] = o[e], delete o[e]);
  }
  do(t) {
    this.swap(t, this.from, this.to);
  }
  undo(t) {
    this.swap(t, this.to, this.from);
  }
}
class In {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => _s(i, s)));
  }
}
class $r {
  constructor(t) {
    this.ids = t, this.label = l("Delete blocks"), this.removed = [], this.removedWires = [];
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
class wo {
  constructor(t, e, s) {
    this.ids = t, this.dx = e, this.dy = s, this.label = l("Move");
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
function _s(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class hy {
  constructor(t, e) {
    this.cmds = t, this.label = e;
  }
  do(t) {
    for (const e of this.cmds) e.do(t);
  }
  undo(t) {
    for (const e of [...this.cmds].reverse()) e.undo(t);
  }
}
class py {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new $u(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    var i;
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model);
    const s = (i = this.fixup) == null ? void 0 : i.call(this, this.model);
    s && (s.do(this.model), t = new hy([t, s], t.label)), e && this.steps.set(t, { label: t.label, d: xu(e, this.model.plan), h: Pd(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
  }
  undo() {
    const t = this.done.pop();
    return t ? (t.undo(this.model), this.undone.push(t), this.flush(), this.model.changed(), !0) : !1;
  }
  redo() {
    const t = this.undone.pop();
    return t ? (t.do(this.model), this.done.push(t), this.flush(), this.model.changed(), !0) : !1;
  }
  /** Write the steps that lead to the current plan to the store. */
  flush() {
    if (!this.store) return;
    let t = this.done.length;
    for (; t > 0 && this.steps.has(this.done[t - 1]); ) t--;
    const e = this.done.slice(t), s = this.savedAt ? e.indexOf(this.savedAt) + 1 : 0;
    this.store.save(
      e.map((i) => this.steps.get(i)),
      this.savedRev !== void 0 && s ? { rev: this.savedRev, n: s } : void 0
    );
  }
  get canUndo() {
    return this.done.length > 0;
  }
  get canRedo() {
    return this.undone.length > 0;
  }
  /** The last step is a move of blocks (online only such steps can be undone). */
  get canUndoMove() {
    return this.done.at(-1) instanceof wo;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof wo;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
const uy = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/, Ls = (n) => uy.test(n), Ue = (n) => n.startsWith("JUMP_OUT_"), en = (n) => n.startsWith("JUMP_IN_"), _t = (n) => String(n.params.name ?? "").trim();
function Ah(n) {
  return n === "BOOL" || n === "TEXT" || n === "DATA" ? n : "REAL";
}
function fy(n) {
  const t = n.blocks.filter((s) => Ue(s.type)).map(_t), e = n.blocks.filter((s) => Ls(s.type)).map(_t);
  return [.../* @__PURE__ */ new Set([...t.sort((s, i) => s.localeCompare(i)), ...e])].filter(Boolean);
}
function wr(n, t) {
  const e = n.blocks.find((i) => i.id === t);
  if (!e || !Ls(e.type) || !_t(e)) return [];
  const s = Ue(e.type) ? en : Ue;
  return n.blocks.filter((i) => i.id !== t && s(i.type) && _t(i) === _t(e));
}
function my(n) {
  const t = /* @__PURE__ */ new Map();
  for (const e of n.blocks) Ue(e.type) && _t(e) && !t.has(_t(e)) && t.set(_t(e), e.id);
  return n.blocks.filter((e) => en(e.type) && t.has(_t(e))).map((e) => [t.get(_t(e)), e.id]);
}
function Ch(n, t, e) {
  const s = new Map(n.blocks.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set();
  let o = n.wires.find((a) => a.to[0] === t && a.to[1] === e);
  for (; o; ) {
    const a = s.get(o.from[0]);
    if (!a) return;
    if (!en(a.type)) return { block: a, port: o.from[1] };
    if (i.has(a.id) || !_t(a)) return;
    i.add(a.id);
    const c = n.blocks.filter((d) => Ue(d.type) && _t(d) === _t(a)).find((d) => n.wires.some((h) => h.to[0] === d.id && h.to[1] === "IN"));
    if (!c) return;
    o = n.wires.find((d) => d.to[0] === c.id && d.to[1] === "IN");
  }
}
function Yl(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = [], a = /* @__PURE__ */ new Set(), r = [[t, e]];
  for (; r.length; ) {
    const [c, d] = r.shift();
    if (!a.has(`${c}.${d}`)) {
      a.add(`${c}.${d}`);
      for (const h of n.wires) {
        if (h.from[0] !== c || h.from[1] !== d) continue;
        const p = i.get(h.to[0]);
        if (!p) continue;
        if (Ue(p.type)) {
          for (const f of n.blocks) en(f.type) && _t(f) === _t(p) && _t(p) && r.push([f.id, "OUT"]);
          continue;
        }
        const u = s == null ? void 0 : s(p, h.to[1]);
        u ? r.push([p.id, u]) : o.push({ block: p, port: h.to[1] });
      }
    }
  }
  return o;
}
function Nh(n, t, e = /* @__PURE__ */ new Set()) {
  const s = /* @__PURE__ */ new Set([...n.blocks.filter((a) => Ls(a.type)).map(_t), ...e]), i = t.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!s.has(i)) return i;
  let o = 2;
  for (; s.has(`${i}_${o}`); ) o++;
  return `${i}_${o}`;
}
const Zl = (n, t, e, s) => {
  const i = n.block(t);
  return i && Dt(i, Q(n.catalog, i)).find((o) => o.name === e && o.dir === s);
}, yy = (n, t, e, s) => {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "out" ? o == null ? void 0 : o.outputs[e] : o == null ? void 0 : o.inputs[e];
};
function Ql(n, t, e) {
  if (!t.length) return null;
  const s = [], i = [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
  for (const c of n.plan.wires) {
    const d = n.block(c.to[0]);
    d && Ue(d.type) && _t(d) && r.set(`${c.from[0]}.${c.from[1]}`, _t(d));
  }
  for (const c of t) {
    const d = Ah(yy(n, c.from[0], c.from[1], "out")), h = `${c.from[0]}.${c.from[1]}`;
    let p = r.get(h);
    if (!p) {
      p = Nh(n.plan, `${c.from[0]}_${c.from[1]}`, a), a.add(p), r.set(h, p);
      const b = Zl(n, c.from[0], c.from[1], "out"), g = n.createBlock(`JUMP_OUT_${d}`, 0, 0, o);
      o.add(g.id), g.params = { name: p }, g.x = ((b == null ? void 0 : b.x) ?? 0) + 2 * N, g.y = ((b == null ? void 0 : b.y) ?? zt) - zt;
      const v = e(c.from[0]);
      v && (g.sheet = v), s.push(g), i.push({ from: [c.from[0], c.from[1]], to: [g.id, "IN"] });
    }
    const u = Zl(n, c.to[0], c.to[1], "in"), f = n.createBlock(`JUMP_IN_${d}`, 0, 0, o);
    o.add(f.id), f.params = { name: p };
    const x = n.catalog.get(f.type);
    f.x = ((u == null ? void 0 : u.x) ?? 0) - (x ? te(x).w : 60) - 2 * N, f.y = ((u == null ? void 0 : u.y) ?? zt) - zt;
    const m = e(c.to[0]);
    m && (f.sheet = m), s.push(f), i.push({ from: [f.id, "OUT"], to: [c.to[0], c.to[1]], ...c.delay ? { delay: !0 } : {} });
  }
  return new Fe([new Be(t, []), new In(s, i)], l("Replace with jump mark"));
}
function gy(n, t) {
  const e = (m) => jt(n.plan, m), s = n.block(t);
  if (!s || !Ls(s.type)) return l("Not a jump mark");
  const i = _t(s), o = Ue(s.type) ? s : n.plan.blocks.find((m) => Ue(m.type) && _t(m) === i), a = o && n.plan.wires.find((m) => m.to[0] === o.id && m.to[1] === "IN");
  if (!o || !a) return l("The jump mark has no wired source");
  const r = n.block(a.from[0]), c = e(r ?? o), d = n.plan.blocks.filter((m) => en(m.type) && _t(m) === i), h = d.filter((m) => e(m) === c), p = en(s.type) ? h.filter((m) => m.id === s.id) : h;
  if (!p.length) return l("The targets are on other sheets: move them to the sheet of the source first");
  const u = new Set(p.map((m) => m.id)), f = n.plan.wires.filter((m) => u.has(m.from[0])).map((m) => ({ from: [a.from[0], a.from[1]], to: [m.to[0], m.to[1]], ...m.delay || a.delay ? { delay: !0 } : {} })), x = [...u];
  return d.length === p.length && x.push(o.id), new Fe([new $r(x), new Be([], f)], l("Wire jump mark"));
}
function vy(n) {
  const t = /* @__PURE__ */ new Map(), e = ae(n), s = (i) => {
    var a;
    const o = jt(n, i);
    return ((a = e.find((r) => r.id === o)) == null ? void 0 : a.name) || o;
  };
  for (const i of n.blocks) {
    if (!Ls(i.type)) continue;
    const o = wr(n, i.id), a = Ue(i.type), r = a ? "→" : "←", c = (h) => jt(n, h) === jt(n, i);
    let d;
    if (!_t(i)) d = l("no name");
    else if (!o.length) d = a ? l("→ (unused)") : l("← no source!");
    else if (a && o.length > 1) d = l("{arrow} {n} targets", { arrow: r, n: o.length });
    else if (!a && o.length > 1) d = l("← {n} senders", { n: o.length });
    else if (!c(o[0])) d = `${r} ${s(o[0])}`;
    else if (a) d = `${r} ${o[0].id}`;
    else {
      const h = n.wires.find((p) => p.to[0] === o[0].id && p.to[1] === "IN");
      d = `${r} ${h ? h.from[0] : o[0].id}`;
    }
    t.set(i.id, { label: d, ok: !!_t(i) && (a || o.length === 1), targets: o });
  }
  return t;
}
function by(n, t, e) {
  const s = ae(n);
  return wr(n, t).map((i) => {
    var a;
    const o = jt(n, i);
    return { label: `${((a = s.find((r) => r.id === o)) == null ? void 0 : a.name) || o} / ${i.id}`, plan_id: n.id, sheet: o, block_id: i.id, current: o === e };
  }).sort((i, o) => Number(o.current) - Number(i.current) || i.label.localeCompare(o.label, void 0, { numeric: !0 }));
}
function xy(n, t) {
  const e = /* @__PURE__ */ new Set();
  for (const s of t) for (const i of wr(n, s)) e.add(i.id);
  return e;
}
function $y(n) {
  let t = 0;
  for (const e of n) t = (t * 31 + e.charCodeAt(0)) % 360;
  return t;
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const wy = {}, vn = cr(class extends dr {
  constructor() {
    super(...arguments), this.ot = wy;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return Aa;
    } else if (this.ot === t) return Aa;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const tc = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, zi = cr(class extends dr {
  constructor(n) {
    if (super(n), n.type !== ku.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(n, t, e) {
    let s;
    e === void 0 ? e = t : t !== void 0 && (s = t);
    const i = [], o = [];
    let a = 0;
    for (const r of n) i[a] = s ? s(r, a) : a, o[a] = e(r, a), a++;
    return { values: o, keys: i };
  }
  render(n, t, e) {
    return this.dt(n, t, e).values;
  }
  update(n, [t, e, s]) {
    const i = _u(n), { values: o, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let d, h, p = 0, u = i.length - 1, f = 0, x = o.length - 1;
    for (; p <= u && f <= x; ) if (i[p] === null) p++;
    else if (i[u] === null) u--;
    else if (r[p] === a[f]) c[f] = Us(i[p], o[f]), p++, f++;
    else if (r[u] === a[x]) c[x] = Us(i[u], o[x]), u--, x--;
    else if (r[p] === a[x]) c[x] = Us(i[p], o[x]), Gn(n, c[x + 1], i[p]), p++, x--;
    else if (r[u] === a[f]) c[f] = Us(i[u], o[f]), Gn(n, i[p], i[u]), u--, f++;
    else if (d === void 0 && (d = tc(a, f, x), h = tc(r, p, u)), d.has(r[p])) if (d.has(r[u])) {
      const m = h.get(a[f]), b = m !== void 0 ? i[m] : null;
      if (b === null) {
        const g = Gn(n, i[p]);
        Us(g, o[f]), c[f] = g;
      } else c[f] = Us(b, o[f]), Gn(n, i[p], b), i[m] = null;
      f++;
    } else Zo(i[u]), u--;
    else Zo(i[p]), p++;
    for (; f <= x; ) {
      const m = Gn(n, c[x + 1]);
      Us(m, o[f]), c[f++] = m;
    }
    for (; p <= u; ) {
      const m = i[p++];
      m !== null && Zo(m);
    }
    return this.ut = a, Ld(n, c), Aa;
  }
});
function Ph(n, t, e, s, i = 1, o = Bo(n)) {
  if (!o) return "";
  const a = t - Ss * i / 2, r = e - Tn * i / 2;
  return R`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? R`<path class="axes" d=${Mf} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? R`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function ky(n, t = 26) {
  if (!Bo(n)) return "";
  const e = t * Tn / Ss;
  return R`<svg width=${t} height=${e} viewBox="-1 -1 ${Ss + 2} ${Tn + 2}" aria-hidden="true">
    ${Ph(n, Ss / 2, Tn / 2, "currentColor")}</svg>`;
}
function io(n, t) {
  if (n.x0 === n.x1) return null;
  let e = n.y0 + (t - n.x0) * (n.y1 - n.y0) / (n.x1 - n.x0);
  return n.clamp && (e = Math.min(Math.max(e, Math.min(n.y0, n.y1)), Math.max(n.y0, n.y1))), e;
}
function My(n, t) {
  let e = Math.min(n.x0, n.x1), s = Math.max(n.x0, n.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const i = s - e || Math.abs(e) || 1, o = e - i * 0.25, a = s + i * 0.25, r = [o, a, n.x0, n.x1].map((p) => io(n, p)).filter((p) => p !== null);
  let c = Math.min(...r, n.y0, n.y1), d = Math.max(...r, n.y0, n.y1);
  const h = d - c || Math.abs(c) || 1;
  return c -= h * 0.1, d += h * 0.1, { xmin: o, xmax: a, ymin: c, ymax: d };
}
function yi(n, t, e = 5) {
  const s = (t - n) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [n];
  const i = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= s), a = [];
  for (let r = Math.ceil(n / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const ko = 2, gi = 20;
function kr(n) {
  return n.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function Lh(n) {
  return n.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function $s(n) {
  return Zt(n);
}
function Ee(n) {
  const t = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    $s(r.x) === null ? t.set(c, "x") : $s(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    const d = $s(r.x);
    d === null || t.has(c) || (e.has(d) ? (t.set(c, "dup"), t.has(e.get(d)) || t.set(e.get(d), "dup")) : e.set(d, c));
  });
  let s = null;
  n.length < ko ? s = l("At least {n} points", { n: ko }) : n.length > gi ? s = l("At most {n} points", { n: gi }) : [...t.values()].some((r) => r === "x" || r === "y") ? s = l("Not a number") : t.size && (s = l("Each x value only once"));
  const i = n.map((r) => ({ x: $s(r.x) ?? NaN, y: $s(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: s ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: s, unsorted: o };
}
function Js(n) {
  const t = (e) => $s(e.x) ?? 1 / 0;
  return n.map((e, s) => ({ r: e, i: s })).sort((e, s) => t(e.r) - t(s.r) || e.i - s.i).map((e) => e.r);
}
function Ih(n, t) {
  const e = kr(n), s = Ee(e);
  if (s.error) return { ok: !1, error: s.error };
  const i = s.unsorted ? Lh(Js(e)) : n.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function vi(n, t, e = !1) {
  const s = n.length;
  if (!e && t <= n[0].x) return n[0].y;
  if (!e && t >= n[s - 1].x) return n[s - 1].y;
  let i = 1;
  for (; i < s - 1 && t > n[i].x; ) i++;
  const o = n[i - 1], a = n[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function ec(n, t = !1, e, s) {
  let i = Math.min(...n.map((f) => f.x)), o = Math.max(...n.map((f) => f.x));
  e !== void 0 && Number.isFinite(e) && (i = Math.min(i, e), o = Math.max(o, e));
  const a = o - i || Math.abs(i) || 1, r = i - a * 0.08, c = o + a * 0.08, d = [...n.map((f) => f.y), vi(n, r, t), vi(n, c, t)];
  let h = Math.min(...d), p = Math.max(...d);
  const u = p - h || Math.abs(h) || 1;
  return h -= u * 0.1, p += u * 0.1, s && (d.every((f) => f >= s[0] && f <= s[1]) ? [h, p] = s : [h, p] = [Math.min(h, s[0]), Math.max(p, s[1])]), { xmin: r, xmax: c, ymin: h, ymax: p };
}
function sc(n, t, e) {
  const s = yi(n, t, e);
  return s.length > 1 ? s[1] - s[0] : Math.abs(t - n) / e || 1;
}
function Sy(n, t, e) {
  return {
    x: t.left + (e.x - n.xmin) / (n.xmax - n.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - n.ymin) / (n.ymax - n.ymin)) * (t.h - t.top - t.bottom)
  };
}
function nc(n, t, e, s) {
  return {
    x: n.xmin + (e - t.left) / (t.w - t.left - t.right) * (n.xmax - n.xmin),
    y: n.ymin + (1 - (s - t.top) / (t.h - t.top - t.bottom)) * (n.ymax - n.ymin)
  };
}
function Bi(n, t) {
  return { x: sc(n.xmin, n.xmax, 6) / 5, y: t && t > 0 ? t : sc(n.ymin, n.ymax, 5) / 5 };
}
function _y(n, t, e, s) {
  const i = e.y > n[t].y, o = e.y < n[t].y;
  return n.map((a, r) => {
    if (r === t) return e;
    const c = s === "left" ? r < t : r > t;
    return i && c && a.y < e.y ? { ...a, y: e.y } : o && !c && a.y > e.y ? { ...a, y: e.y } : a;
  });
}
function ks(n, t) {
  if (!(t > 0)) return n;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(n / t) * t).toFixed(Math.min(e, 10)));
}
function ic(n, t, e, s, i) {
  var h, p;
  const o = i ? s.x : s.x / 100, a = i ? s.y : s.y / 100;
  let r = ks(e.x, o);
  const c = (h = n[t - 1]) == null ? void 0 : h.x, d = (p = n[t + 1]) == null ? void 0 : p.x;
  return c !== void 0 && r <= c && (r = ks(c + o, o)), d !== void 0 && r >= d && (r = ks(d - o, o)), (c !== void 0 && r <= c || d !== void 0 && r >= d) && (r = n[t].x), { x: r, y: ks(e.y, a) };
}
function oc(n, t, e) {
  return n.map((s, i) => i === t ? { x: xt(e.x), y: xt(e.y) } : s);
}
function Ey(n, t = { x: 1, y: 1 }) {
  if (n.length >= gi) return null;
  const s = Ee(n).points;
  if (!s) {
    const r = n.map((d) => $s(d.x)).filter((d) => d !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...n, { x: xt(c), y: n.length && n[n.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < s.length; r++) s[r].x - s[r - 1].x > s[i].x - s[i - 1].x && (i = r);
  const o = ks((s[i].x + s[i - 1].x) / 2, t.x / 100), a = ks(vi(s, o), t.y / 100);
  return Js([...n, { x: xt(o), y: xt(a) }]);
}
function Oy(n, t) {
  return n.length >= gi || n.some((e) => $s(e.x) === t.x) ? null : Js([...n, { x: xt(t.x), y: xt(t.y) }]);
}
function ac(n, t) {
  return n.length <= ko ? n : n.filter((e, s) => s !== t);
}
function Ty(n) {
  const t = Ee(kr(n)).points;
  if (!t) return null;
  const e = t[0].x, s = t[t.length - 1].x, i = t.map((h) => h.y), o = Math.min(...i), a = Math.max(...i), r = (h) => 4 + (h - e) / (s - e) * 18, c = (h) => a === o ? 8 : 13 - (h - o) / (a - o) * 10, d = (h) => Math.round(h * 10) / 10;
  return t.map((h, p) => `${p ? "L" : "M"}${d(r(h.x))} ${d(c(h.y))}`).join("");
}
function Ay(n, t) {
  if (!n.length || t === null || t === void 0 || !Number.isFinite(t)) return [];
  if (t <= n[0].x) return [0];
  const e = n.length - 1;
  if (t >= n[e].x) return [e];
  const s = n.findIndex((i) => i.x >= t);
  return n[s].x === t ? [s] : [s - 1, s];
}
const Dh = "COLOR", bi = "RGBWW", Mr = ["R", "G", "B"], Cy = { R: "RO", G: "GO", B: "BO" }, Ny = 255, Py = [207, 227, 255], Ly = [255, 217, 160];
function Iy(n) {
  const [t, e, s, i, o, a] = n, r = [t, e, s].map((c, d) => Math.min(255, c + i * Py[d] / 255 + o * Ly[d] / 255) * (a / 100));
  return xi(r);
}
const fs = {
  type: Dh,
  channels: Mr,
  outputs: Cy,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (n) => xi(n),
  label: (n) => xi(n)
}, Dy = {
  type: bi,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: Iy,
  label: (n) => `${n[5]} %`
}, Ry = { [Dh]: fs, [bi]: Dy };
function Es(n) {
  return Ry[n];
}
function jy(n) {
  return sn(n, 255);
}
function sn(n, t) {
  return typeof n != "number" || Number.isNaN(n) ? null : Math.round(Math.min(t, Math.max(0, n)));
}
function Ei(n, t = fs) {
  return t.max[n] ?? 255;
}
function xi(n) {
  return `#${n.map((t) => (jy(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function Sr(n) {
  let t = n.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function zy(n, t, e = /* @__PURE__ */ new Set(), s = fs) {
  return s.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in n.params ? n.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? s.defaults[i];
    return sn(o, Ei(i, s));
  });
}
function By(n, t = fs) {
  return t.channels.map((e) => sn(n(t.outputs[e]), Ei(e, t)));
}
function Rh(n, t) {
  return n.length === t.channels.length && n.every((e) => e !== null);
}
function Ho(n, t = fs) {
  return Rh(n, t) ? t.swatch(n) : null;
}
function _r(n, t = fs) {
  return Rh(n, t) ? t.label(n) : null;
}
function jh(n) {
  const t = n.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? xi(t) : null;
}
function zh(n) {
  const t = Sr(n);
  if (!t) return "#000";
  const [e, s, i] = t;
  return 0.299 * e + 0.587 * s + 0.114 * i > 150 ? "#000" : "#fff";
}
function Bh(n) {
  const { h: t } = te(n), e = hr(n), s = Math.round(Ss * e.scale), i = Math.min(s, t - we - 12);
  return { x: Math.round(e.x - s / 2), y: Math.round(e.y - i / 2), w: s, h: i };
}
function Fy(n, t = Ny, e = 255) {
  const s = typeof n == "string" ? n.trim() : "";
  if (!s) return sn(t, e);
  const i = Zt(s);
  return i === null ? null : sn(i, e);
}
function Hy(n, t, e = {}, s = {}, i = fs) {
  return i.channels.map((o) => {
    const a = Ei(o, i);
    if (t.has(o)) return sn(e[o], a);
    const r = s[o];
    return Fy(n[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function Er(n, t, e, s, i = fs) {
  if (t.has(e)) return n;
  const o = sn(s, Ei(e, i));
  return o === null ? n : { ...n, [e]: String(o) };
}
function Uy(n, t, e, s, i = fs) {
  if (t.has(e)) return n;
  const o = Zt(s);
  return o === null ? { ...n, [e]: s } : Er(n, t, e, o, i);
}
function rc(n, t, e) {
  const s = Sr(e);
  if (!s) return null;
  let i = n;
  return Mr.forEach((o, a) => i = Er(i, t, o, s[a])), i;
}
const se = 8, nn = 3.5;
function Wy(n, t) {
  const e = Ty(String(n.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function Fh(n) {
  return `M0 ${we}V${se}a${se} ${se} 0 0 1 ${se} -${se}H${n - se}a${se} ${se} 0 0 1 ${se} ${se}V${we}Z`;
}
function Vy(n, t, e) {
  const s = e - Vd + 2, i = (o, a, r, c) => R`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${s})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return R`${t < n.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: n.max })) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Hh(n, t, e, s = !1, i = 0, o = 0, a = t) {
  const r = i + n.x, c = o + n.y;
  return R`<g class="swatch ${t ? "" : s ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${n.w} height=${n.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? R`<text x=${r + n.w / 2} y=${c + n.h - 4} style="fill:${zh(t)}">${a ?? t}</text>` : s ? R`<path d="M${r + 4} ${c + 4}L${r + n.w - 4} ${c + n.h - 4}M${r + n.w - 4} ${c + 4}L${r + 4} ${c + n.h - 4}"></path>` : R`<text class="q" x=${r + n.w / 2} y=${c + n.h / 2 + 4}>?</text>`}
  </g>`;
}
function Ky(n, t) {
  return t.type !== bi ? l("Color {hex}", { hex: Ho(n, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: jh(n) ?? "",
    cw: n[3] ?? "",
    ww: n[4] ?? "",
    bri: n[5] ?? ""
  });
}
function qy(n, t, e, s) {
  const i = new Set(s.channels.filter((c) => !e.has(c))), o = zy(n, t, i, s), a = Ho(o, s), r = a ? Ky(o, s) : l("Color from wired inputs (shown online)");
  return Hh(Bh(t), a, r, !1, 0, 0, _r(o, s));
}
function Gy(n, t) {
  const { w: e, h: s } = Zd(n.params, n.comment), i = qd(n.params), o = n.comment ? Xd(n.comment, e, i) : [l("Note – double-click to edit")], a = Gd(i), r = Jd(i);
  return R`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? R`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, d) => R`<tspan x="10" y=${r + d * a}>${c}</tspan>`)}</text>
    </g>`;
}
function Uh(n, t, e) {
  const { w: s, h: i } = e ?? An(n.params), o = (n.comment ?? "").split(/\r?\n/)[0].trim();
  return R`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${n.id} data-type=${Nt}
       transform="translate(${n.x} ${n.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${Kd} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Wh(n.id, 10, 10, !1)}
      ${t ? R`<g class="frame-grip" data-frameresize=${n.id}><title>${l("Drag: resize")}</title>
            <rect x=${s - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${i - 2} L${s - 2} ${i - 10} M${s - 5} ${i - 2} L${s - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function Wh(n, t, e, s) {
  return R`<g class="collapse-btn" data-collapse=${n} transform="translate(${t} ${e})">
    <title>${s ? l("Expand area") : l("Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Jy(n, t, e) {
  const s = t.box, { w: i, h: o } = s, a = t.symbol || l("Area"), r = (c) => {
    var u;
    const d = (c.dir === "in" ? t.inputs : t.outputs)[c.name], h = ((u = s.labels) == null ? void 0 : u[c.name]) ?? c.name, p = c.dir === "out";
    return R`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${h} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${nn}></circle>
        <text x=${p ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${p ? "end" : "start"}>${h}</text>
      </g>`;
  };
  return R`
    <g class="block area ${e ? "selected" : ""}" data-id=${n.id} data-type=${Nt} transform="translate(${n.x} ${n.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${s.area ? R`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? R`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${se + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${se}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${se}></rect>
      <path class="header" d=${Fh(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${Wh(n.id, 2, 2, !0)}
      ${s.ports.map(r)}
    </g>`;
}
function Xy(n, t, e, s) {
  const { w: i, h: o } = te(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, d = a ? i - c - 4 : 4, h = `M${d} ${r - 9} L${d + c} ${r} L${d} ${r + 9} Z`, p = a ? `M0 ${r} H${d}` : `M${d + c} ${r} H${i}`, u = `M${d} ${r - 11} V${r + 11}`, [f, x] = Object.entries(a ? t.inputs : t.outputs)[0], m = a ? 0 : i, b = String(n.params.name ?? "") || "?";
  return R`
    <g class="block ref ${e ? "selected" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? R`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${h} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : i} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${b}</text>
      ${s ? R`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${x}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${x})</title>
        <circle class="hit" cx=${m} cy=${r} r="8"></circle>
        <circle class="dot" cx=${m} cy=${r} r=${nn}></circle>
      </g>
    </g>`;
}
function Yy(n, t, e, s) {
  const { w: i, h: o } = te(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = String(n.params.name ?? "").trim(), d = c ? `hsl(${$y(c)} 55% 45%)` : t.color, h = 8, p = i - 8, u = 9, f = a ? `M${h} ${r - u} H${p - 8} L${p} ${r} L${p - 8} ${r + u} H${h} Z` : `M${h} ${r - u} H${p} V${r + u} H${h} L${h + 8} ${r} Z`, x = a ? `M0 ${r} H${h}` : `M${p} ${r} H${i}`, [m, b] = Object.entries(a ? t.inputs : t.outputs)[0], g = a ? 0 : i, v = c.length > 9 ? `${c.slice(0, 8)}…` : c || "?";
  return R`
    <g class="block ref jump ${e ? "selected" : ""} ${s != null && s.hot ? "hot" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}: ${c || "?"}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e || s != null && s.hot ? R`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${x} style="stroke:${d}"></path>
      <path class="body ref-body jump-body" d=${f} style="stroke:${d};fill:${d}"></path>
      <text class="jump-name" x=${(h + p) / 2 + (a ? -3 : 3)} y=${r + 4} style="text-anchor:middle;fill:#fff;font-size:10px">${v}</text>
      ${s ? R`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${b}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${b})</title>
        <circle class="hit" cx=${g} cy=${r} r="8"></circle>
        <circle class="dot" cx=${g} cy=${r} r=${nn}></circle>
      </g>
    </g>`;
}
function lc(n, t, e) {
  const s = nn * 1.8;
  return e ? R`<rect class="dot" x=${n - s / 2} y=${t - s / 2} width=${s} height=${s} rx="1.5"></rect>` : R`<circle class="dot" cx=${n} cy=${t} r=${nn}></circle>`;
}
function Zy(n, t) {
  const e = uu(n), s = e ? "#e65100" : "#5c6bc0";
  return R`<g class="central ${e ? "on" : ""}" transform="translate(${t - 9} -9)" data-central="1">
    <title>${l("Central control")}\n${hu(n).join(`
`)}\n${l("Click: open the central block")}</title>
    <circle r="8" cx="0" cy="0" fill="#fff" stroke=${s} stroke-width="1.2"></circle>
    <path d="M0 3 V-2 M-3 -3 A4 4 0 0 1 3 -3 M-5 -5 A7 7 0 0 1 5 -5" fill="none" stroke=${s} stroke-width="1.3" stroke-linecap="round"></path>
    <circle r="1.3" cx="0" cy="-2" fill=${s}></circle>
  </g>`;
}
function cc(n, t, e, s = /* @__PURE__ */ new Set(), i, o) {
  var A;
  if (n.type === rs) return Gy(n, e);
  if (n.type === Nt) return Uh(n, e);
  if ((t == null ? void 0 : t.category) === "ref") return Xy(n, t, e, i);
  if ((t == null ? void 0 : t.category) === "jump") return Yy(n, t, e, i);
  if ((A = t == null ? void 0 : t.box) != null && A.collapsed) return Jy(n, t, e);
  const { w: a, h: r } = te(t, n.params), c = (t == null ? void 0 : t.color) ?? "#9e9e9e", d = Object.entries(ge(t, n.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(n.neg ?? []), u = Mh(n, t), f = Sh(t), x = u ? f ? l("no action") : l("no entity") : Qd(n), m = f ? l("No action set yet – double-click to set one") : l("No entity chosen yet – double-click to pick one"), b = t ? `${t.title} (${n.type})
${t.desc}${u ? `
${m}` : ""}` : l("Unknown type {type}", { type: n.type }), g = (w) => we + w * zt + zt / 2, v = th(n.comment), $ = r + (x ? 26 : 13);
  return R`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${u ? "noentity" : ""}" data-id=${n.id} data-type=${n.type}
       transform="translate(${n.x} ${n.y})">
      <title>${b}</title>
      ${e ? R`<rect class="halo" x="-4" y="-4" width=${a + 8} height=${r + 8} rx=${se + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${a} height=${r} rx=${se}></rect>
      <rect class="body" width=${a} height=${r} rx=${se}></rect>
      <path class="header" d=${Fh(a)} fill=${c}></path>
      <text class="symbol" x=${a / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t && Es(n.type) ? qy(n, t, s, Es(n.type)) : ""}
      ${t && !Es(n.type) ? (() => {
    const w = hr(t);
    return Ph(n.type, w.x, w.y, c, w.scale, n.type === "INTERP" ? Wy(n, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${o != null && o.length ? Zy(o, a) : ""}
      ${t != null && t.variadic ? Vy(t.variadic, yo(t, n.params), r) : ""}
      ${x ? R`<text class="sub" x=${a / 2} y=${r + 13}>${x}</text>` : ""}
      ${v.length ? R`<text class="comment" x=${a / 2} y=${$}>${v.map(
    (w, S) => R`<tspan x=${a / 2} dy=${S ? 12 : 0}>${w}</tspan>`
  )}</text>` : ""}
      ${xr(n, t, s).map(
    (w) => R`<g class="const ${w.type} ${w.explicit ? "explicit" : ""}" data-const=${w.name}>
            <title>${l("Constant {name} = {value}", { name: oe(t, w.name), value: w.full })}${w.explicit ? "" : ` (${l("default")})`}
${w.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${w.x} y=${w.y} width=${w.w} height=${w.h} rx="4"></rect>
            <text x=${w.x + w.w - 3} y=${w.y + 10.5} text-anchor="end">${w.text}</text>
          </g>`
  )}
      ${d.map(
    ([w, S], C) => {
      var k, L;
      return R`
          <g class="port in ${S} ${Dl(t, "in", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="in">
            <title>${(L = t == null ? void 0 : t.stale) != null && L.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : `${Tl(t, w, ws(t, "in", w) ? l("DATA bundle") : S)}${S === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(C)} r="8"></circle>
            ${p.has(w) ? R`<circle class="neg" cx=${-nn - 1} cy=${g(C)} r=${nn + 0.5}></circle>` : lc(0, g(C), ws(t, "in", w))}
            <text x="8" y=${g(C) + 3.5}>${oe(t, w)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([w, S], C) => {
      var k, L;
      return R`
          <g class="port out ${S} ${Dl(t, "out", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="out">
            <title>${(L = t == null ? void 0 : t.stale) != null && L.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : Tl(t, w, ws(t, "out", w) ? l("DATA bundle") : S)}</title>
            <circle class="hit" cx=${a} cy=${g(C)} r="8"></circle>
            ${lc(a, g(C), ws(t, "out", w))}
            <text x=${a - 8} y=${g(C) + 3.5} text-anchor="end">${oe(t, w)}</text>
          </g>`;
    }
  )}
    </g>`;
}
function dc(n, t) {
  for (let e = 0; e < n.length - 1; e++) {
    const [s, i] = [n[e], n[e + 1]];
    s.x === i.x && t.push(s.x, Math.min(s.y, i.y), Math.max(s.y, i.y));
  }
}
function Qy(n, t) {
  for (let e = 0; e < n.length - 1; e++) {
    const [s, i] = [n[e], n[e + 1]];
    if (s.y !== i.y) continue;
    const [o, a] = s.x < i.x ? [s.x, i.x] : [i.x, s.x];
    for (let r = 0; r < t.length; r += 3) if (t[r] >= o && t[r] <= a && s.y >= t[r + 1] && s.y <= t[r + 2]) return !0;
  }
  return !1;
}
class tg {
  constructor() {
    this.last = null, this.parts = /* @__PURE__ */ new WeakMap();
  }
  of(t) {
    var h;
    if (((h = this.last) == null ? void 0 : h.layout) === t) return this.last.geo;
    const e = t.lines;
    let s;
    const i = this.last;
    if (!i) s = Ba(e);
    else {
      const p = /* @__PURE__ */ new Map();
      i.layout.lines.forEach((b, g) => p.set(b.pts, { net: b.net, hops: i.hops[g] }));
      const u = e.map((b) => {
        var g;
        return ((g = p.get(b.pts)) == null ? void 0 : g.net) === b.net;
      }), f = /* @__PURE__ */ new Set();
      e.forEach((b, g) => u[g] && f.add(b.pts));
      const x = [];
      e.forEach((b, g) => u[g] || dc(b.pts, x));
      for (const b of i.layout.lines) f.has(b.pts) || dc(b.pts, x);
      const m = e.map((b, g) => !u[g] || Qy(b.pts, x));
      s = Ba(e, void 0, void 0, (b) => m[b]), e.forEach((b, g) => m[g] || (s[g] = p.get(b.pts).hops));
    }
    const o = new Set(t.junctions.map((p) => `${p.x},${p.y}`)), a = e.map((p, u) => {
      const f = p.pts.filter((b) => o.has(`${b.x},${b.y}`)).map((b) => `${b.x},${b.y}`).join(";"), x = this.parts.get(p.pts);
      if (x && x.sharp === f && (x.hops === s[u] || JSON.stringify(x.hops) === JSON.stringify(s[u])))
        return x.hops = s[u], x;
      const m = { hops: s[u], sharp: f, d: lh(p.pts, void 0, s[u], void 0, o), ...Jf(p.pts, s[u]) };
      return this.parts.set(p.pts, m), m;
    }), r = a.map((p) => p.d), c = e.map((p, u) => ({ l: p, d: a[u].arc, gap: a[u].gap })).filter((p) => p.d), d = { paths: r, bridges: c, gap: c.map((p) => p.gap).join("") };
    return this.last = { layout: t, geo: d, hops: s }, d;
  }
}
const eg = 8;
function Vh(n, t, e) {
  var s;
  return (s = Object.entries(ge(n, t)).find(([, i]) => br(e, i))) == null ? void 0 : s[0];
}
function sg(n, t, e) {
  const s = e.trim().toLowerCase(), i = (o) => !s || o.type.toLowerCase().startsWith(s) || o.symbol.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return n.filter((o) => o.type !== rs && o.type !== Nt && Vh(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, eg).map((o) => o.e);
}
function ng(n, t, e, s, i, o) {
  const a = Dt({ ...n, x: 0, y: 0 }, t).find((h) => h.dir === "in" && h.name === e), r = Math.ceil((s.x + 3 * N) / N) * N;
  let c = s.y - a.y;
  const d = (h) => !o.some((p) => r < p.x + p.w + pt && p.x < r + i.w + pt && h < p.y + p.h + 2 * pt && p.y < h + i.h + 2 * pt);
  for (let h = 0; h < 50 && !d(c); h++) c += N;
  return { x: r, y: c };
}
const ig = 250, og = 30;
class ag {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * og : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > ig;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(s || i), dy: 0 } : (o && (this.mouse = rg(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -s, dy: -i });
  }
}
function rg(n) {
  if (n.deltaMode !== 0) return !0;
  if (n.deltaX !== 0) return !1;
  const t = n.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(n.deltaY) && Math.abs(n.deltaY) >= 50;
}
const qa = "BLINDS", $i = 8, Kh = /^[A-Za-z][A-Za-z0-9]{0,19}$/, Is = (n) => n !== null && typeof n == "object" && !Array.isArray(n);
function Mo(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Ns(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Is(i)) return { ok: !1 };
    const o = {
      name: typeof i.name == "string" ? i.name : "",
      window: typeof i.window == "number" ? i.window : 0,
      door: i.door === !0
    };
    Is(i.override) && Object.keys(i.override).length && (o.override = i.override), s.push(o);
  }
  return { ok: !0, rows: s };
}
function lg(n) {
  return n.map((t) => {
    const e = { name: t.name, window: t.window, door: t.door };
    return t.override && Object.keys(t.override).length && (e.override = t.override), e;
  });
}
function qh(n) {
  if (!n.length) return [l("At least one blind is needed.")];
  const t = [];
  n.length > $i && t.push(l("At most {n} blinds.", { n: $i }));
  const e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    const o = i + 1;
    Kh.test(s.name) ? e.has(s.name) ? t.push(l("Blind {n}: the name {name} is used twice.", { n: o, name: s.name })) : e.add(s.name) : t.push(l("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n: o })), (!Number.isInteger(s.window) || s.window < 0) && t.push(l("Blind {n}: window must be a whole number from 0.", { n: o }));
  }), t;
}
function cg(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    (!Kh.test(s.name) || e.has(s.name)) && t.add(i), e.add(s.name);
  }), t;
}
function dg(n) {
  if (n.length >= $i) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "blind";
  for (let s = 2; t.has(e); s++) e = `blind${s}`;
  return [...n, { name: e, window: 1, door: !1 }];
}
function hg(n, t) {
  return n.length > 1 ? n.filter((e, s) => s !== t) : n;
}
function hc(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Yn(n, t, e) {
  return n.map((s, i) => {
    if (i !== t) return s;
    const o = { ...s, ...e };
    return (!o.override || !Object.keys(o.override).length) && delete o.override, o;
  });
}
const pg = ["south_window", "roof_window", "patio_door", "awning"];
function Gh(n) {
  return n ? pg.filter((t) => t in n.presets).map((t) => ({ name: t, title: n.texts.presets[t] ?? t })) : [];
}
function ug(n, t, e) {
  const s = t == null ? void 0 : t.presets[e];
  return s ? { ...n, override: { ...n.override ?? {}, ...s } } : n;
}
function pc(n, t) {
  var s;
  const e = n.override;
  return !e || !t ? "" : ((s = Gh(t).find(({ name: i }) => Object.entries(t.presets[i]).every(([o, a]) => e[o] === a))) == null ? void 0 : s.name) ?? "";
}
function fg(n) {
  const t = n.trim();
  if (!t) return { ok: !0, value: void 0 };
  const e = Ns(t);
  return e.ok && Is(e.value) ? { ok: !0, value: Object.keys(e.value).length ? e.value : void 0 } : { ok: !1 };
}
function mg(n) {
  const t = n.trim();
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const wi = 8, uc = 720;
function Jh(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Ns(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Is(i)) return { ok: !1 };
    s.push({
      name: typeof i.name == "string" ? i.name : "",
      max_h: typeof i.max_h == "number" ? i.max_h : 0,
      set: Is(i.set) ? i.set : {}
    });
  }
  return { ok: !0, rows: s };
}
function yg(n) {
  return n.map((t) => ({ name: t.name, max_h: t.max_h, set: t.set }));
}
function Xh(n, t, e) {
  var a;
  const s = n == null ? void 0 : n.fields[t];
  if (!n) return;
  if (!s) return l("{key} is not a setting of the blinds.", { key: t });
  if (typeof s.default == "boolean") return typeof e == "boolean" ? void 0 : l("{key}: true or false", { key: t });
  if ((a = s.options) != null && a.length) return typeof e == "string" && s.options.includes(e) ? void 0 : l("{key}: one of {list}", { key: t, list: s.options.join(", ") });
  if (typeof s.default == "string") return typeof e == "string" ? void 0 : l("{key}: a text", { key: t });
  if (e === null && s.default === null) return;
  const i = s.min ?? -1 / 0, o = s.max ?? 1 / 0;
  if (!(typeof e == "number" && Number.isFinite(e) && e >= i && e <= o))
    return l("{key}: a number from {lo} to {hi}", { key: t, lo: s.min ?? "-∞", hi: s.max ?? "∞" });
}
function Yh(n, t) {
  const e = [];
  n.length > wi && e.push(l("At most {n} profiles.", { n: wi }));
  const s = /* @__PURE__ */ new Set();
  return n.forEach((i, o) => {
    const a = o + 1;
    !i.name.trim() || i.name.length > 30 ? e.push(l("Profile {n}: a name of 1 to 30 characters.", { n: a })) : s.has(i.name) ? e.push(l("Profile {n}: the name {name} is used twice.", { n: a, name: i.name })) : s.add(i.name), (!Number.isFinite(i.max_h) || i.max_h < 0 || i.max_h > uc) && e.push(l("Profile {n}: max_h from 0 to {max} hours (0 = unlimited).", { n: a, max: uc }));
    for (const [r, c] of Object.entries(i.set)) {
      const d = Xh(t, r, c);
      d && e.push(l("Profile {n}: {problem}", { n: a, problem: d }));
    }
  }), e;
}
function gg(n) {
  if (n.length >= wi) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "profile1";
  for (let s = 2; t.has(e); s++) e = `profile${s}`;
  return [...n, { name: e, max_h: 0, set: {} }];
}
function vg(n, t) {
  return n.filter((e, s) => s !== t);
}
function fc(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Zn(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
function bg(n, t) {
  var o;
  const s = Object.keys((t == null ? void 0 : t.fields) ?? {}).find((a) => !(a in n.set)) ?? "";
  if (!s) return n;
  const i = (o = t == null ? void 0 : t.fields[s]) == null ? void 0 : o.default;
  return { ...n, set: { ...n.set, [s]: i ?? 0 } };
}
function xg(n, t) {
  const e = { ...n.set };
  return delete e[t], { ...n, set: e };
}
function $g(n, t, e) {
  const s = e.key ?? t;
  if (s !== t && s in n.set) return n;
  const i = {};
  for (const [o, a] of Object.entries(n.set))
    o === t ? i[s] = e.value !== void 0 ? e.value : a : i[o] = a;
  return { ...n, set: i };
}
function wg(n, t, e) {
  var a;
  const s = n == null ? void 0 : n.fields[t], i = e.trim();
  if ((a = s == null ? void 0 : s.options) != null && a.length || typeof (s == null ? void 0 : s.default) == "string") return { ok: !0, value: e };
  if (i === "true" || i === "false") return { ok: !0, value: i === "true" };
  if (i === "null" || i === "") return { ok: !0, value: null };
  const o = Number(i);
  return Number.isFinite(o) ? { ok: !0, value: o } : { ok: !1 };
}
const So = [
  "title",
  "privacy",
  "wind",
  "wind_fail",
  "wind_hand",
  "ask_auto",
  "why_windy",
  "why_nodata",
  "why_door",
  "why_hand",
  "why_privacy",
  "why_privacy_eve",
  "why_privacy_hand",
  "why_hold_closed",
  "why_profile",
  "why_windy_hold",
  "why_tilted",
  "why_closed",
  "why_wind_hand",
  "why_central_lock",
  "why_central_wind",
  "why_central_hand",
  "why_central_shade_off",
  "why_central_rain",
  "why_central_frost",
  "why_ice",
  "why_rain",
  "why_frost",
  "why_night",
  "why_wait_off",
  "why_shade",
  "why_heat",
  "why_wait_on",
  "why_low",
  "why_away",
  "why_dull",
  "why_cool",
  "why_glass"
];
function Zh(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Ns(t);
  if (!e.ok || !Is(e.value)) return { ok: !1 };
  const s = [];
  for (const [i, o] of Object.entries(e.value)) {
    if (typeof o != "string") return { ok: !1 };
    s.push({ key: i, value: o });
  }
  return { ok: !0, rows: s };
}
function kg(n) {
  return Object.fromEntries(n.map((t) => [t.key, t.value]));
}
function Qh(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  for (const s of n)
    So.includes(s.key) ? e.has(s.key) && t.push(l("The text key {key} is used twice.", { key: s.key })) : t.push(l("Unknown text key {key}.", { key: s.key || "?" })), e.add(s.key);
  return t;
}
function Mg(n) {
  const t = new Set(n.map((e) => e.key));
  return [...n, { key: So.find((e) => !t.has(e)) ?? "", value: "" }];
}
function Sg(n, t) {
  return n.filter((e, s) => s !== t);
}
function mc(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
const yc = 64;
function _g(n, t) {
  if (!Is(t)) return [];
  const e = [];
  if (Array.isArray(n))
    for (const i of n) Is(i) && typeof i.name == "string" && e.push(i.name);
  else e.push("blind");
  const s = [];
  for (const i of e) {
    const o = t[`why_${i}`];
    typeof o == "string" && o && s.push({ name: i, why: o });
  }
  return s;
}
function Eg(n, t) {
  const e = t ? `${n.name}: ${n.why}` : n.why;
  return e.length > yc ? `${e.slice(0, yc - 1)}…` : e;
}
const Nn = (n, t) => `${n}.${t}`;
function ri(n) {
  const t = Math.max(0, Math.ceil(n));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${i}` : `${s}:${i}`;
}
class Uo {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, s, i, o, a, r;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [c, d] of Object.entries(t.values ?? {})) this.values.set(c, d);
    for (const [c, d] of Object.entries(t.blocks ?? {})) this.blocks.set(c, d);
    for (const [c, d] of Object.entries(t.forces ?? {})) this.forces.set(c, d);
    for (const c of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(c);
    for (const c of ((s = t.removed) == null ? void 0 : s.blocks) ?? []) this.blocks.delete(c);
    for (const c of ((i = t.removed) == null ? void 0 : i.forces) ?? []) this.forces.delete(c);
    for (const [c, d] of Object.entries(t.hands ?? {})) this.hands.set(c, d);
    for (const c of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(c);
    for (const [c, d] of Object.entries(t.timers ?? {})) this.timers.set(c, d);
    for (const c of ((a = t.removed) == null ? void 0 : a.timers) ?? []) this.timers.delete(c);
    for (const [c, d] of Object.entries(t.errors ?? {})) this.errors.set(c, d);
    for (const c of ((r = t.removed) == null ? void 0 : r.errors) ?? []) this.errors.delete(c);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(Nn(t, e));
  }
  forced(t, e) {
    return this.forces.has(Nn(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Nn(t, e)) && !this.forced(t, e);
  }
  /** Running timer of a block: seconds left (>= 0) and PT, or undefined. */
  timer(t, e = Date.now()) {
    const s = this.timers.get(t);
    if (!s) return;
    const i = this.frozenNow ?? (e + this.skew) / 1e3;
    return { left: Math.max(0, s.due - i), pt: s.pt };
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function Xs(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(s)));
  }
  return ep(typeof n == "string" ? `"${n}"` : JSON.stringify(n), tp);
}
const tp = 24;
function ep(n, t) {
  return n.length > t ? `${n.slice(0, t - 1)}…` : n;
}
function Fi(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function gc(n, t) {
  const e = n.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "on", "an", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (t === "TEXT") return n;
  if (t === "DATA")
    try {
      return JSON.parse(n);
    } catch {
      return null;
    }
  if (!e) return null;
  const s = Number(e.replace(",", "."));
  return Number.isFinite(s) ? t === "INT" ? Math.round(s) : s : null;
}
function Og(n, t) {
  const e = typeof n == "boolean" ? Number(n) : typeof n == "number" ? n : Number(n);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Tg(n, t, e = []) {
  const s = `${t}/`, i = new Uo(), o = (r, c) => {
    for (const [d, h] of r) d.startsWith(s) && c.set(d.slice(s.length), h);
  };
  o(n.values, i.values), o(n.blocks, i.blocks), o(n.forces, i.forces), o(n.hands, i.hands), o(n.timers, i.timers), o(n.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const h of r.outputs)
      for (const p of [i.values, i.forces, i.hands]) {
        const u = p.get(Nn(`${r.id}/${h}`, "OUT"));
        u !== void 0 && !p.has(Nn(r.id, h)) && p.set(Nn(r.id, h), u);
      }
    let c;
    for (const [h, p] of i.blocks)
      !h.startsWith(`${r.id}/`) || !a.includes(p) || (!c || a.indexOf(p) < a.indexOf(c)) && (c = p);
    c && !i.blocks.has(r.id) && i.blocks.set(r.id, c);
    const d = [...i.errors].find(([h]) => h.startsWith(`${r.id}/`));
    d && !i.errors.has(r.id) && i.errors.set(r.id, d[1]);
  }
  return i.skew = n.skew, i.frozenNow = n.frozenNow, i.status = n.status, i.error = n.error, i.load = n.load, i.version = n.version, i;
}
const Ag = 1e5;
function Cg(n, t, e = Ag) {
  if (n == null) return { text: "?", json: !1, cut: !1 };
  let s, i = !1;
  if (t === "TEXT") s = typeof n == "string" ? n : JSON.stringify(n);
  else {
    let o = n;
    if (typeof n == "string")
      try {
        o = JSON.parse(n), i = !0;
      } catch {
        o = void 0;
      }
    else i = !0;
    s = o === void 0 ? String(n) : JSON.stringify(o, null, 2) ?? String(n);
  }
  return s.length > e ? { text: s.slice(0, e), json: i, cut: !0 } : { text: s, json: i, cut: !1 };
}
function vc(n, t) {
  return n == null || t !== "TEXT" && t !== "DATA" || typeof n == "boolean" || typeof n == "number" ? !1 : (typeof n == "string" ? n.length + 2 : (JSON.stringify(n) ?? "").length) > tp;
}
const Ng = {
  plus: "M12 5v14M5 12h14",
  maximize: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  close: "M6 6l12 12M18 6 6 18",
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
  warning: "M12 3 2 20h20zM12 10v4.5M12 17.2v.3",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14",
  chart: "M4 4v16h16M7 15l4-5 3 3 5-6",
  pause: "M8 5v14M16 5v14",
  step: "M6 5v14l9-7zM18 5v14",
  stop: "M6 6h12v12H6z",
  flask: "M9 3h6M10 3v6L4.5 19a1.3 1.3 0 0 0 1.1 2h12.8a1.3 1.3 0 0 0 1.1-2L14 9V3M7 15h10",
  history: "M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5M12 7v5l3 2",
  menu: "M4 6h16M4 12h16M4 18h16",
  more: "M12 5h.01M12 12h.01M12 19h.01",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
  unlock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 6.8-1.2",
  blocks: "M4 4h7v7H4zM4 15h7v5H4zM15 4h5v5h-5zM17.5 13v8M13.5 17h8"
};
function ht(n, t = 18) {
  return R`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Ng[n] ?? ""}></path></svg>`;
}
const bc = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], sp = [5, 20, 60, 180], Pg = 20;
function Lg(n) {
  const t = Number(n);
  return sp.includes(t) ? t : Pg;
}
function Ig(n, t) {
  let e = 0, s = n.length - 1, i = -1;
  for (; e <= s; ) {
    const o = e + s >> 1;
    n[o][0] <= t ? (i = o, e = o + 1) : s = o - 1;
  }
  return i;
}
function Dg(n, t) {
  if (!n) return;
  const e = Ig(n, t);
  return e < 0 ? void 0 : n[e][1];
}
function xc(n, t) {
  const e = new Uo();
  for (const [s, i] of Object.entries(n.series)) {
    const o = Dg(i, t);
    o !== void 0 && e.values.set(s, o);
  }
  for (const [s, i] of Object.entries(n.status)) e.blocks.set(s, i);
  return e.status = n.error && n.error_t !== null && t >= n.error_t ? "error" : "running", e.error = e.status === "error" ? n.error : null, e.version = Math.round(t), e;
}
function np(n) {
  return !!(n != null && n.length) && n.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Rg(n) {
  return !!(n != null && n.some(([, t]) => typeof t == "boolean")) && n.every(([, t]) => t === null || typeof t == "boolean");
}
const Or = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, jg = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, zg = 6;
function Bg(n, t) {
  const e = [];
  for (const s of n.blocks)
    if (Or.test(s.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${s.id}.`) && e.push(i);
  for (const s of n.blocks) jg.test(s.type) && e.push(`${s.id}.IN`);
  return e.filter((s) => np(t.series[s])).slice(0, zg);
}
function Fg(n, t, e, s) {
  if (s === "in") {
    const i = n.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function Hg(n, t) {
  return n.includes(t) ? n.filter((e) => e !== t) : [...n, t];
}
function Ug(n, t) {
  const e = /* @__PURE__ */ new Set([n.t0, n.t1]);
  for (const o of t) for (const [a] of n.series[o] ?? []) a >= n.t0 && a <= n.t1 && e.add(a);
  const s = [...e].sort((o, a) => o - a), i = t.map((o) => {
    const a = n.series[o] ?? [], r = [];
    let c = -1;
    for (const d of s) {
      for (; c + 1 < a.length && a[c + 1][0] <= d; ) c++;
      const h = c < 0 ? null : a[c][1];
      r.push(typeof h == "boolean" ? Number(h) : typeof h == "number" && Number.isFinite(h) ? h : null);
    }
    return r;
  });
  return { x: s, ys: i, bool: t.map((o) => Rg(n.series[o])) };
}
function Wg(n, t, e) {
  const s = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? n.map((a) => o.format(s(a))) : n.map((a, r) => {
    const c = s(a), d = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || d ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function Vg(n, t) {
  var e, s;
  return ((e = n.write_counts) == null ? void 0 : e[t]) ?? ((s = n.writes[t]) == null ? void 0 : s.length) ?? 0;
}
const Kg = ["constant", "step", "ramp", "sine", "pulse"], qg = ["constant", "step", "pulse"], ip = 86400, Pn = 31 * ip, ha = 1e-6, on = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: ip, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Tr = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function Gg(n) {
  return Tr.has(n) ? "" : n === "phase" ? "°" : "s";
}
function op(n) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[n] ?? n;
}
function Jg(n) {
  return {
    value: l("Value"),
    from: l("From"),
    to: l("To"),
    at: l("At"),
    start: l("Starts at"),
    duration: l("Duration"),
    offset: l("Offset"),
    amplitude: l("Amplitude"),
    period: l("Period"),
    phase: l("Phase"),
    low: l("Low"),
    high: l("High"),
    width: l("Width")
  }[n] ?? n;
}
function Wo(n) {
  return n === "BOOL" ? qg : n === "REAL" || n === "INT" ? Kg : [];
}
function Xg(n, t, e) {
  const s = { kind: n };
  for (const [i, o] of Object.entries(on[n])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? s[i] = a : s[i] = t === "BOOL" && Tr.has(i) ? o !== 0 : o;
  }
  return s;
}
function Yg(n, t) {
  var s;
  const e = [];
  for (const i of n.blocks) {
    if (!Or.test(i.type)) continue;
    const o = (s = t.get(i.type)) == null ? void 0 : s.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !Wo(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function Ga(n) {
  var t;
  return ((t = n.sim) == null ? void 0 : t.signals) ?? {};
}
const Ar = (n, t) => {
  var s;
  const e = n[t] ?? ((s = on[n.kind]) == null ? void 0 : s[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function Zg(n, t, e = "REAL") {
  const s = (o) => Ar(n, o);
  let i;
  switch (n.kind) {
    case "step":
      i = t >= s("at") - ha ? s("to") : s("from");
      break;
    case "ramp": {
      const o = s("start"), a = s("duration");
      a <= 0 ? i = t >= o - ha ? s("to") : s("from") : t <= o ? i = s("from") : t >= o + a ? i = s("to") : i = s("from") + (s("to") - s("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = s("offset") + s("amplitude") * Math.sin(2 * Math.PI * t / s("period") + s("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = s("period");
      i = ((t + ha) % o + o) % o < s("width") ? s("high") : s("low");
      break;
    }
    default:
      i = s("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function Qg(n, t, e, s = 120) {
  const i = [];
  for (let o = 0; o <= s; o++) {
    const a = e * o / s, r = Zg(n, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function pa(n) {
  const t = (s) => Ar(n, s);
  let e = 3600;
  return n.kind === "sine" || n.kind === "pulse" ? e = 2 * t("period") : n.kind === "step" ? e = 2 * Math.max(t("at"), 1) : n.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(Pn, Math.max(60, e || 3600));
}
function tv(n, t, e) {
  if (!n.length) return "";
  const s = n.map((p) => p[0]), i = n.map((p) => p[1]), o = Math.min(...s), a = Math.max(...s) - o || 1, r = Math.min(...i), c = Math.max(...i), d = 2, h = (p) => c === r ? e / 2 : d + (c - p) / (c - r) * (e - 2 * d);
  return n.map((p, u) => `${u ? "L" : "M"}${((p[0] - o) / a * t).toFixed(1)},${h(p[1]).toFixed(1)}`).join("");
}
function ap(n, t, e) {
  const s = { kind: n }, i = {};
  for (const o of Object.keys(on[n])) {
    const a = e[o];
    if (typeof a == "boolean") {
      s[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Zt(a ?? "");
    r === null ? i[o] = l("A number is needed") : s[o] = r;
  }
  return { spec: s, errors: { ...ev(s, t), ...i } };
}
function ev(n, t) {
  const e = {};
  Wo(t).includes(n.kind) || (e.kind = l("Not available for this input"));
  const s = (i) => Ar(n, i);
  (n.kind === "sine" || n.kind === "pulse") && (s("period") >= 2 && s("period") <= Pn || (e.period = l("Between 2 s and 31 days"))), n.kind === "pulse" && !(s("width") >= 0 && s("width") <= s("period")) && (e.width = l("Between 0 and the period")), n.kind === "ramp" && !(s("duration") >= 0 && s("duration") <= Pn) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in on[n.kind] && !(Math.abs(s(i)) <= Pn) && (e[i] = l("At most 31 days"));
  return e;
}
function rp(n) {
  const t = {};
  for (const e of Object.keys(on[n.kind])) {
    const s = n[e] ?? on[n.kind][e];
    t[e] = typeof s == "boolean" ? s : String(s);
  }
  return t;
}
function sv(n) {
  const t = (e) => {
    var s;
    return String(n[e] ?? ((s = on[n.kind]) == null ? void 0 : s[e]) ?? "");
  };
  switch (n.kind) {
    case "step":
      return l("Step {from} → {to} at {at} s", { from: t("from"), to: t("to"), at: t("at") });
    case "ramp":
      return l("Ramp {from} → {to} in {duration} s", { from: t("from"), to: t("to"), duration: t("duration") });
    case "sine":
      return l("Sine {offset} ± {amplitude}, period {period} s", { offset: t("offset"), amplitude: t("amplitude"), period: t("period") });
    case "pulse":
      return l("Pulse {low}/{high}, period {period} s", { low: t("low"), high: t("high"), period: t("period") });
    default:
      return l("Constant {value}", { value: t("value") });
  }
}
function nv(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    JSON.stringify(n[s] ?? null) !== JSON.stringify(t[s] ?? null) && (e[s] = t[s] ?? null);
  return e;
}
class iv {
  constructor(t) {
    this.signals = t, this.label = l("Test signals");
  }
  do(t) {
    this.before = t.plan.sim === void 0 ? void 0 : structuredClone(t.plan.sim);
    const e = { ...t.plan.sim ?? {} };
    delete e.signals;
    const s = Object.keys(this.signals).length ? { ...e, signals: structuredClone(this.signals) } : e;
    Object.keys(s).length ? t.plan.sim = s : delete t.plan.sim;
  }
  undo(t) {
    this.before === void 0 ? delete t.plan.sim : t.plan.sim = structuredClone(this.before);
  }
}
function $c(n) {
  return n.startsWith("signal:") ? l("test signal ({kind})", { kind: op(n.slice(7)) }) : n.startsWith("ref:") ? l("replayed from plan {id}", { id: n.slice(4) }) : n === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : n === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : n;
}
function ua(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function ov(n) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(n)) return null;
  const t = new Date(n).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function av(n, t) {
  return n === null ? l("Choose a date and time") : n >= t ? l("The start must be in the past") : n < t - Pn ? l("The start can be at most 31 days back") : "";
}
function rv(n, t) {
  const e = {};
  for (const s of n) {
    const i = t[s.id];
    e[s.id] = i && Wo(s.type).includes(i.kind) ? { kind: i.kind, raw: rp(i) } : { kind: "", raw: {} };
  }
  return e;
}
function lv(n, t, e) {
  if (!t) return { kind: "", raw: {} };
  const s = { kind: t };
  for (const [i, o] of Object.entries(n.raw)) {
    if (!Tr.has(i)) continue;
    const a = typeof o == "boolean" ? o : Zt(o);
    a !== null && (s[i] = a);
  }
  return { kind: t, raw: rp(Xg(t, e, s)) };
}
function wc(n, t) {
  const e = {}, s = {};
  for (const i of n) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = ap(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (s[i.id] = a.errors);
  }
  return { signals: e, errors: s };
}
const cv = [1, 10, 60, 600], dv = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function hv(n) {
  return n.target === null || n.target <= n.now ? "" : `+${Qs(n.target - n.now)}`;
}
function pv(n) {
  return !n.done && (n.target ?? n.now) < n.t1;
}
function Cr(n) {
  return l("Block {block} failed at {time}: {text}", { block: n.block, time: Xa(n.t), text: n.text });
}
function uv(n) {
  var s;
  const t = (s = n.block_errors) == null ? void 0 : s[0];
  if (!t) return null;
  const e = n.block_error_count ?? n.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${Cr(t)}`;
}
function fv(n) {
  const t = n.block_errors ?? 0;
  return !t || !n.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: Cr(n.last_block_error) };
}
const mv = 6e4;
function yv(n, t) {
  return !!n && n.session !== "" && n.ended === null && t;
}
function gv(n) {
  const t = Object.entries(n.writes).map(([e, s]) => `${e}: ${s}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), n.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: n.fed_back ?? 0 })), n.write_back && n.write_back_from != null && n.now < n.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function _o(n) {
  return !!n && Or.test(n);
}
const kc = { YES: "yes", NO: "no", ALT: "alt" };
function vv(n, t, e, s) {
  return n === "ASK" && s === !0 && kc[e] ? { action: "answer", block_id: t, value: kc[e] } : _o(n) && e === "OUT" && s !== null ? { action: "set_input", block_id: t, value: s } : s === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: s };
}
class Ja {
  constructor() {
    this.live = new Uo(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
  }
  apply(t) {
    t.session && (this.session = t.session), t.history_end !== void 0 && (this.historyEnd = t.history_end), t.missing && (this.missing = t.missing), t.assumed && (this.assumed = t.assumed), t.ended && (this.ended = t.ended), t.sim && this.setInfo(t.sim), this.live.apply(t);
  }
  /** Result of a control or set request (the next event confirms it). */
  setInfo(t) {
    this.info = { ...t }, this.live.frozenNow = t.now;
  }
  get version() {
    return this.live.version;
  }
  /** Can still run (not ended, failed or at the end of its span). */
  get active() {
    return !!this.info && !this.info.done && !this.ended;
  }
  /** Simulated time since the start, e.g. "+2 d 3:04:05". */
  elapsed() {
    return this.info ? `+${Qs(this.info.now - this.info.t0)}` : "";
  }
  /** Inputs without a start value that still have none (an input set by hand drops out). */
  stillMissing() {
    return this.missing.filter((t) => this.live.value(t, "OUT") == null);
  }
  /** The simulated time is past the recorded history: the inputs hold their last value. */
  get pastHistory() {
    return this.historyEnd !== null && !!this.info && this.info.now >= this.historyEnd;
  }
  /** Total values the outputs would have written. */
  writes() {
    var t;
    return Object.values(((t = this.info) == null ? void 0 : t.writes) ?? {}).reduce((e, s) => e + s, 0);
  }
}
function Qs(n) {
  const t = Math.max(0, Math.floor(n)), e = Math.floor(t / 86400), s = t % 86400;
  if (!e) return ri(s);
  const i = Math.floor(s / 3600), o = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), a = String(s % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function Xa(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function bv(n) {
  try {
    const t = JSON.parse(n ?? "");
    if (t && (t.from === "now" || t.from === "history"))
      return {
        from: t.from,
        at: typeof t.at == "string" ? t.at : "",
        states: t.states === "live" ? "live" : "fresh",
        scenario: typeof t.scenario == "string" ? t.scenario : ""
      };
  } catch {
  }
  return { from: "now", at: "", states: "fresh", scenario: "" };
}
function xv(n, t) {
  return n.from === "now" && n.states === "live" && t ? "live" : "fresh";
}
function $v(n, t) {
  if (n.from === "now") return { start: "now" };
  const e = ov(n.at), s = av(e, t);
  return s ? { error: s } : { start: { at: e } };
}
const wv = 1180, kv = 900, Mv = 600, Sv = 500;
function Mc(n, t) {
  return { size: n <= Mv ? "phone" : n <= wv ? "compact" : "full", short: t > 0 && t <= Sv, drawers: n <= kv };
}
const _v = "Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them", Ev = "Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)";
function lp(n) {
  const t = !n.editor || n.typeEdit;
  return [
    { action: "simulation", label: n.simStarting ? "Starting…" : "Simulation", disabled: t || !!n.simStarting, active: !!n.sim, title: Ev },
    { action: "backtest", label: "Backtest", disabled: t, active: !!n.backtest, title: _v }
  ];
}
function Sc(n, t) {
  return n && !t ? "stop" : "start";
}
function _c(n) {
  const t = !n.editor || n.online;
  return [
    { action: "new", label: "New plan", disabled: n.online },
    { action: "duplicate", label: "Duplicate", disabled: t || n.typeEdit },
    { action: "export", label: "Export as JSON", disabled: !n.editor || n.typeEdit },
    { action: "import", label: "Import JSON", disabled: n.online },
    { action: "settings", label: n.typeEdit ? "Block type settings" : "Plan settings", disabled: t },
    { action: "versions", label: "Versions", disabled: !n.saved || n.typeEdit },
    { action: "delete", label: n.typeEdit ? "Delete block type" : "Delete plan", disabled: t, danger: !0 },
    null,
    ...lp(n),
    null,
    { action: "undo", label: "Undo", disabled: n.online && !n.movable || !n.canUndo },
    { action: "redo", label: "Redo", disabled: n.online && !n.movable || !n.canRedo },
    { action: "properties", label: "Properties…", disabled: n.online || !n.single },
    { action: "arrange", label: "Arrange", disabled: t },
    { action: "untangle", label: "Untangle inputs", disabled: t },
    ...n.blinds ? [{ action: "blindsDemo", label: "Blinds demo…", disabled: !n.editor || n.typeEdit }] : [],
    { action: "snippet", label: "Save selection as snippet", disabled: n.online || !n.selection },
    { action: "deleteSelection", label: "Delete selection", disabled: n.online || !n.selection, danger: !0 },
    null,
    { action: "theme", label: n.theme }
  ];
}
const Ov = 0.55;
function Tv(n, t) {
  return Math.min(n, t) < 600 ? Ov : 0;
}
function Av(n, t) {
  if (!t) return 0;
  const e = Math.round(n - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Cv(n, t, e) {
  return n === "1" ? !0 : n === "0" ? !1 : t && !e;
}
function Nv(n) {
  return n.live && !n.drill && !n.backtest && !n.revision && !n.locked;
}
const Pv = 10, cp = 500, Lv = 400, Iv = 30, Dv = 26, Rv = 14;
function Eo(n, t, e = Pv) {
  return Math.hypot(t.x - n.x, t.y - n.y) > e;
}
function jv(n, t, e, s) {
  const i = { x: (n.x + t.x) / 2, y: (n.y + t.y) / 2 }, o = { x: (e.x + s.x) / 2, y: (e.y + s.y) / 2 }, a = Math.hypot(t.x - n.x, t.y - n.y), r = Math.hypot(s.x - e.x, s.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class zv {
  constructor() {
    this.pts = /* @__PURE__ */ new Map(), this.pair = null, this.spent = !1;
  }
  /** A finger went down; true when it starts a pinch (the single-finger gesture must be cancelled). */
  down(t, e) {
    if (this.pts.set(t, e), this.pair || this.pts.size !== 2) return !1;
    const [s, i] = [...this.pts.keys()];
    return this.pair = [s, i], this.spent = !0, !0;
  }
  /** A finger moved; the pinch step while two fingers pinch, else null. */
  move(t, e) {
    if (!this.pts.get(t)) return null;
    if (!this.pair || !this.pair.includes(t))
      return this.pts.set(t, e), null;
    const [i, o] = this.pair, a = this.pts.get(i), r = this.pts.get(o);
    return this.pts.set(t, e), jv(a, r, this.pts.get(i), this.pts.get(o));
  }
  up(t) {
    var e;
    this.pts.delete(t), (e = this.pair) != null && e.includes(t) && (this.pair = null), this.pts.size || (this.spent = !1);
  }
  get pinching() {
    return this.pair !== null;
  }
  /** A pinch happened and fingers are still down: single-finger gestures are off. */
  get blocked() {
    return this.spent;
  }
  get count() {
    return this.pts.size;
  }
}
class Bv {
  constructor() {
    this.last = null;
  }
  hit(t, e, s) {
    const i = this.last;
    return i && i.key === t && s - i.t < Lv && !Eo(i.p, e, Iv) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: s }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Fv(n, t, e) {
  switch (n.kind) {
    case "block": {
      const s = n.selected && t > 1;
      return [
        { action: "edit", label: "Properties…" },
        ...n.blinds ? [{ action: "blindsDemo", label: "Blinds demo…" }] : [],
        { action: "toggleSelect", label: n.selected ? "Remove from selection" : "Add to selection" },
        { action: "copy", label: s ? "Copy selection" : "Copy" },
        { action: "duplicate", label: s ? "Duplicate selection" : "Duplicate" },
        ...n.jump ? [{ action: "toWire", label: "Wire jump mark again" }] : [],
        { action: "delete", label: s ? "Delete selection" : "Delete", danger: !0 }
      ];
    }
    case "wire":
      return [
        { action: "toJump", label: "Replace with jump mark" },
        { action: "deleteWire", label: "Delete wire", danger: !0 }
      ];
    case "port":
      return n.dir === "out" ? [{ action: "next", label: "Add next block…" }] : [{ action: "negate", label: "Negate input", disabled: !n.bool }];
    case "canvas":
      return [
        { action: "paste", label: "Paste", disabled: !e },
        { action: "selectAll", label: "Select all" },
        { action: "marquee", label: "Select area" },
        { action: "arrange", label: "Arrange" },
        { action: "untangle", label: "Untangle inputs" },
        { action: "fit", label: "Fit" }
      ];
  }
}
var Hv = Object.defineProperty, Gt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Hv(t, e, i), i;
};
const Uv = () => {
  var n;
  return !!((n = window.matchMedia) != null && n.call(window, "(pointer: coarse)").matches);
}, Ya = "application/x-yaac-block", Za = "application/x-yaac-snippet", Br = class Br extends ce {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.viewer = null, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new zv(), this.press = null, this.dblTap = new Bv(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.hoverJump = "", this.onPointerDown = (t) => {
      var r, c, d, h, p;
      if (!this.editor) return;
      const e = t.pointerType === "touch";
      if (this.menu = null, this.tip = null, e) {
        if (t.preventDefault(), this.touch.down(t.pointerId, this.local(t))) {
          this.autoFit = !1, this.endPress(), this.pointerId !== null && (this.pointerId = null, this.classList.remove("panning"), this.editor.cancelGesture());
          return;
        }
        if (this.touch.count > 1) return;
      }
      if (this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      let s = this.targetOf(t);
      if (t.button === 0 && s.kind === "block" && t.composedPath().some((u) => u instanceof SVGGElement && !!u.dataset.central)) {
        this.pointerId = null, this.dispatchEvent(new CustomEvent("yaac-central-jump", { detail: { id: s.id }, bubbles: !0, composed: !0 }));
        return;
      }
      this.editor.tapWiring = e, this.editor.snapPx = e ? Dv : Rv;
      const i = this.local(t);
      if (this.startPress(t, s, i, e), e && s.kind === "canvas" && !this.marqueeNext && this.dblTap.hit("canvas", i, performance.now())) {
        this.pointerId = null, this.endPress(), this.editor.zoomBy(2, i);
        return;
      }
      if (s.kind === "collapse" && t.button === 0 && !this.live) {
        this.pointerId = null, this.editor.toggleCollapse(s.id);
        return;
      }
      if (s.kind === "refjump" && t.button === 0) {
        this.pointerId = null;
        const u = { id: s.id, x: t.clientX, y: t.clientY };
        this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: u, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live || this.locked) {
        if (this.forceEdit = null, (r = this.viewer) != null && r.edit && (this.viewer = null), this.pick && s.kind === "port" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null;
          const u = { id: s.id, port: s.port, dir: s.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: u, bubbles: !0, composed: !0 }));
          return;
        }
        if (this.readonly && (s.kind === "port" || s.kind === "const") && (s = { kind: "canvas" }), this.live && s.kind === "port" && s.dir === "out" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.endPress(), this.openForce(s.id, s.port);
          return;
        }
        if (this.constEdit && this.commitConst(), this.live && s.kind === "const" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(s.id, s.port);
          return;
        }
        if (s.kind === "block" && t.button === 0) {
          const u = `b:${s.id}`, f = performance.now();
          if (((c = this.lastPortClick) == null ? void 0 : c.key) === u && f - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && re(((d = this.editor.model.block(s.id)) == null ? void 0 : d.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: s.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(s.id);
            return;
          }
          this.lastPortClick = { key: u, t: f };
          const x = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && _o((h = this.editor.model.block(s.id)) == null ? void 0 : h.type)) {
            this.editor.viewSelect(s.id, x), this.pointerId = null, this.endPress(), this.openForce(s.id, "OUT");
            return;
          }
          if (this.movable && !this.spaceDown) {
            this.editor.viewPress(s.id, this.local(t), x);
            return;
          }
          this.editor.viewSelect(s.id, x);
        } else s.kind === "canvas" && t.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const o = s.kind === "port" && s.dir === "in" ? `p:${s.id}.${s.port}` : s.kind === "junction" || s.kind === "busgrip" ? `j:${s.net}` : s.kind === "lanegrip" ? `l:${s.key}` : s.kind === "sidegrip" ? `s:${s.side}:${s.key}` : s.kind === "block" ? `b:${s.id}` : s.kind === "wire" ? `w:${s.key}` : null;
      if (o && t.button === 0) {
        const u = o, f = performance.now();
        if (((p = this.lastPortClick) == null ? void 0 : p.key) === u && f - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.endPress(), s.kind === "port" ? this.editor.toggleNegation(s.id, s.port) : s.kind === "junction" || s.kind === "busgrip" ? this.editor.resetBus(s.net) : s.kind === "lanegrip" ? this.editor.resetLane(s.key) : s.kind === "sidegrip" ? this.editor.resetSide(s.key, s.side) : s.kind === "block" ? this.requestEdit(s.id) : s.kind === "wire" && this.editor.deleteWire(s.key);
          return;
        }
        this.lastPortClick = { key: u, t: f };
      }
      if (s.kind === "inputs" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(s, this.local(t));
        return;
      }
      if (s.kind === "const" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(s, this.local(t)), this.startConstEdit(s.id, s.port);
        return;
      }
      const a = t.button === 1 || this.spaceDown || e && s.kind === "canvas" && !this.marqueeNext;
      s.kind === "canvas" && (this.marqueeNext = !1), this.classList.toggle("panning", a), this.editor.pointerDown(s, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: a });
    }, this.onPointerMove = (t) => {
      var i, o, a;
      const e = this.local(t);
      if (t.pointerType === "touch") {
        const r = this.touch.move(t.pointerId, e);
        if (r) {
          const c = (i = this.editor) == null ? void 0 : i.viewport;
          c && !this.pinchFrom && (this.pinchFrom = { x: c.x, y: c.y, scale: c.scale, transform: c.transform }), (o = this.editor) == null || o.pinch(r.center, r.factor, r.dx, r.dy);
          return;
        }
        if (this.touch.blocked) return;
      }
      if (t.pointerId !== this.pointerId) return;
      const s = this.press;
      if (s && !s.moved) {
        if (s.touch && !Eo(s.start, e)) return;
        s.moved = Eo(s.start, e, 3), s.moved && clearTimeout(s.timer);
      }
      (a = this.editor) == null || a.pointerMove(e, { alt: t.altKey });
    }, this.onPointerUp = (t) => {
      var s;
      if (t.pointerType === "touch" && (this.touch.up(t.pointerId), this.pinchFrom && !this.touch.pinching && this.pinchEnd()), this.menu && this.menu.ready === 1 / 0 && (this.menu.ready = performance.now() + 350), t.pointerId !== this.pointerId) return;
      this.pointerId = null;
      const e = this.press;
      this.endPress(), this.classList.remove("panning"), (s = this.editor) == null || s.pointerUp(), e != null && e.touch && !e.moved && t.type === "pointerup" && this.showTip(e);
    }, this.onContextMenu = (t) => {
      if (t.preventDefault(), !this.editor || this.live || this.locked || t.pointerType === "touch") return;
      const e = this.targetOf(t);
      e.kind !== "canvas" && this.openMenu(e, this.local(t), 0);
    }, this.onBlockOver = (t) => {
      var o, a;
      const e = this.targetOf(t), s = e.kind === "block" || e.kind === "port" || e.kind === "refjump" ? e.id : "", i = s && Ls(((a = (o = this.editor) == null ? void 0 : o.model.block(s)) == null ? void 0 : a.type) ?? "") ? s : "";
      i !== this.hoverJump && (this.hoverJump = i);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new ag(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Ya) || (s = t.dataTransfer) != null && s.types.includes(Za)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(Za);
      if (e && this.editor && !this.live) {
        t.preventDefault();
        try {
          const a = JSON.parse(e), r = this.editor.insertSnippet(a, this.local(t));
          this.dispatchEvent(new CustomEvent("yaac-snippet-inserted", { detail: { name: a.name, ids: r }, bubbles: !0, composed: !0 }));
        } catch {
        }
        this.focus();
        return;
      }
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(Ya);
      !s || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(s, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const s = t.ctrlKey || t.metaKey, i = t.key.toLowerCase();
      let o = !0;
      if (!(this.live && this.movable && this.onlineKey(t, s, i)) && !(this.live && t.key !== " " && i !== "f" && t.key !== "Escape")) {
        if (this.live && t.key === "Escape" && (this.forceEdit = null), t.key === " ")
          this.spaceDown = !0, this.classList.add("space");
        else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
        else if (t.key === "Escape")
          e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
        else if (s && i === "z" && !t.shiftKey) e.undo();
        else if (s && (i === "y" || i === "z" && t.shiftKey)) e.redo();
        else if (s && i === "a") e.selectAll();
        else if (s && (i === "c" || i === "x")) this.copy(i === "x");
        else if (s && i === "v") this.pasteClip();
        else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !s && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * pt * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !s && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * pt * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !s) {
          const a = t.shiftKey ? 5 : 1, r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(r[0] * a, r[1] * a);
        } else i === "f" && !s ? this.fit(!0) : i === "a" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : i === "u" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
        o && t.preventDefault();
      }
    }, this.memo = null, this.onKeyUp = (t) => {
      t.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    }, this.wireGeo = new tg();
  }
  connectedCallback() {
    super.connectedCallback(), this.tabIndex = 0, this.addEventListener("keydown", this.onKeyDown), this.addEventListener("keyup", this.onKeyUp), this.resizer.observe(this);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.unsub) == null || t.call(this), this.setTicking(!1), this.removeEventListener("keydown", this.onKeyDown), this.removeEventListener("keyup", this.onKeyUp), this.resizer.disconnect();
  }
  setTicking(t) {
    t && this.tickHandle === void 0 && (this.tickHandle = window.setInterval(() => this.timerTick++, 1e3)), !t && this.tickHandle !== void 0 && (window.clearInterval(this.tickHandle), this.tickHandle = void 0);
  }
  willUpdate(t) {
    var e, s, i;
    this.setTicking(!!this.live && this.live.timers.size > 0), t.has("movable") && this.classList.toggle("movable", this.movable), t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null, this.viewer = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((s = this.unsub) == null || s.call(this), this.unsub = (i = this.editor) == null ? void 0 : i.onChange(() => this.schedule()));
  }
  /** Coalesce editor changes into one render per animation frame. */
  schedule() {
    if (this.pinchFrom) return this.pinchPreview();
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
    for (const a of t.composedPath()) {
      if (a instanceof SVGGElement && a.dataset.inputs && (i = Number(a.dataset.inputs)), a instanceof SVGGElement && a.dataset.const && (s = a.dataset.const), a instanceof SVGGElement && a.dataset.refjump && (o = !0), a instanceof SVGGElement && a.dataset.port && (e = { port: a.dataset.port, dir: a.dataset.dir }), a instanceof SVGGElement && a.dataset.wire) return { kind: "wire", key: a.dataset.wire };
      if (a instanceof SVGGElement && a.dataset.junction) return { kind: "junction", net: a.dataset.junction };
      if (a instanceof SVGGElement && a.dataset.busgrip) return { kind: "busgrip", net: a.dataset.busgrip };
      if (a instanceof SVGGElement && a.dataset.lanegrip) return { kind: "lanegrip", key: a.dataset.lanegrip };
      if (a instanceof SVGGElement && a.dataset.sidegrip)
        return { kind: "sidegrip", key: a.dataset.sidegrip, side: a.dataset.side === "a" ? "a" : "b" };
      if (a instanceof SVGGElement && a.dataset.frameresize) return { kind: "frameresize", id: a.dataset.frameresize };
      if (a instanceof SVGGElement && a.dataset.collapse) return { kind: "collapse", id: a.dataset.collapse };
      if (a instanceof SVGGElement && a.dataset.id)
        return s ? { kind: "const", id: a.dataset.id, port: s } : o ? { kind: "refjump", id: a.dataset.id } : i !== null ? { kind: "inputs", id: a.dataset.id, n: i } : e ? { kind: "port", id: a.dataset.id, ...e } : { kind: "block", id: a.dataset.id };
      if (a === this) break;
    }
    return { kind: "canvas" };
  }
  /** Pinch in progress: the drawn sheet (at the start view) is moved and scaled onto the current view. */
  pinchPreview() {
    var o;
    const t = this.pinchFrom, e = this.editor.viewport, s = e.scale / t.scale, i = (o = this.shadowRoot) == null ? void 0 : o.querySelector("svg.canvas");
    i && (i.style.willChange = "transform", i.style.transform = `translate(${e.x - t.x * s}px, ${e.y - t.y * s}px) scale(${s})`);
  }
  pinchEnd() {
    var e;
    this.pinchFrom = null;
    const t = (e = this.shadowRoot) == null ? void 0 : e.querySelector("svg.canvas");
    t && (t.style.transform = t.style.willChange = ""), this.requestUpdate();
  }
  startPress(t, e, s, i) {
    this.endPress();
    const o = { id: t.pointerId, start: s, target: e, touch: i, path: t.composedPath(), moved: !1, timer: 0 };
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), cp)), this.press = o;
  }
  endPress() {
    this.press && clearTimeout(this.press.timer), this.press = null;
  }
  /** Held without moving: the gesture is dropped and the menu for the thing under the finger opens. */
  longPress(t) {
    var s;
    const e = this.editor;
    !e || this.press !== t || t.moved || this.pointerId !== t.id || (this.pointerId = null, this.press = null, this.classList.remove("panning"), e.cancelGesture(), e.disarm(), this.openMenu(t.target, t.start) && ((s = navigator.vibrate) == null || s.call(navigator, 15)));
  }
  /** Context menu for a target at a local point; ``ready`` Infinity waits for the finger to lift. */
  openMenu(t, e, s = 1 / 0) {
    var p, u;
    const i = this.editor;
    if (!i) return !1;
    let o = t;
    (o.kind === "const" || o.kind === "inputs" || o.kind === "refjump" || o.kind === "frameresize") && (o = { kind: "block", id: o.id });
    const a = o.kind === "block" && Ls(((p = i.model.block(o.id)) == null ? void 0 : p.type) ?? ""), r = o.kind === "block" ? { kind: "block", selected: i.selection.has(o.id), jump: a, blinds: ((u = i.model.block(o.id)) == null ? void 0 : u.type) === "BLINDS" } : o.kind === "wire" ? { kind: "wire" } : o.kind === "port" ? { kind: "port", dir: o.dir, bool: o.dir === "out" || Ye(i.model, ...this.real(o), "in") === "BOOL" } : o.kind === "canvas" ? { kind: "canvas" } : null;
    if (!r) return !1;
    const c = Fv(r, i.selection.size, !!this.memo), d = Math.max(8, Math.min(e.x, this.clientWidth - 216)), h = Math.max(8, Math.min(e.y, this.clientHeight - c.length * 42 - 16));
    return this.menu = { x: d, y: h, target: o, items: c, ready: s }, !0;
  }
  real(t) {
    const e = this.editor.realPort(t.id, t.port, t.dir);
    return [e.id, e.port];
  }
  menuAction(t, e) {
    var a, r;
    const s = this.editor, i = { x: ((a = this.menu) == null ? void 0 : a.x) ?? 20, y: ((r = this.menu) == null ? void 0 : r.y) ?? 20 };
    if (this.menu = null, !s) return;
    const o = () => {
      e.kind === "block" && !s.selection.has(e.id) && s.viewSelect(e.id);
    };
    if (t === "edit" && e.kind === "block") this.requestEdit(e.id);
    else if (t === "blindsDemo" && e.kind === "block") this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: e.id } }));
    else if (t === "toggleSelect" && e.kind === "block") s.viewSelect(e.id, !0);
    else if (t === "copy")
      o(), this.copy(!1);
    else if (t === "duplicate") {
      o();
      const c = s.copySelection();
      c && s.paste(c);
    } else if (t === "delete")
      o(), s.deleteSelection();
    else if (t === "deleteWire" && e.kind === "wire") s.deleteWire(e.key);
    else if (t === "toJump" && e.kind === "wire") s.wireToJump(e.key);
    else if (t === "toWire" && e.kind === "block") {
      const c = s.jumpToWire(e.id);
      c && (this.tip = { x: i.x, y: i.y, text: c });
    } else t === "negate" && e.kind === "port" ? s.toggleNegation(...this.real(e)) : t === "next" && e.kind === "port" ? s.offerPort(...this.real(e)) : t === "paste" ? this.pasteClip() : t === "selectAll" ? s.selectAll() : t === "marquee" ? this.marqueeNext = !0 : t === "arrange" ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t === "untangle" ? this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: !0, composed: !0 })) : t === "fit" && this.fit();
    this.focus();
  }
  renderMenu() {
    const t = this.menu;
    if (!t) return "";
    const e = (s) => s.stopPropagation();
    return y`<div class="cm-back" @pointerdown=${(s) => {
      s.stopPropagation(), this.menu = null;
    }}></div>
      <div class="cmenu" role="menu" style="left:${t.x}px;top:${t.y}px" @pointerdown=${e}>
        ${t.items.map((s) => y`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
          @click=${() => performance.now() > t.ready && this.menuAction(s.action, t.target)}>${l(s.label)}</button>`)}
      </div>`;
  }
  /** Touch has no hover: a tap shows the tooltip of what was tapped (wires always, everything when only viewing). */
  showTip(t) {
    var o;
    if (t.target.kind === "canvas" || !this.live && !this.locked && t.target.kind !== "wire" && t.target.kind !== "junction") return;
    let e = "";
    for (const a of t.path) {
      if (a === this) break;
      const r = a instanceof SVGElement ? a.querySelector(":scope > title") : null;
      if ((o = r == null ? void 0 : r.textContent) != null && o.trim()) {
        e = r.textContent.trim();
        break;
      }
    }
    if (!e) return;
    const s = Math.max(8, Math.min(t.start.x - 40, this.clientWidth - 330)), i = t.start.y > this.clientHeight / 2 ? Math.max(8, t.start.y - 90) : t.start.y + 24;
    this.tip = { x: s, y: i, text: e }, clearTimeout(this.tipTimer), this.tipTimer = window.setTimeout(() => this.tip = null, 4e3);
  }
  /** Insert a block in the middle of the view (library tap on a touch device). */
  insertAtCenter(t) {
    !this.editor || this.live || (this.editor.addBlock(t, { x: this.clientWidth / 2, y: this.clientHeight / 2 }), this.focus());
  }
  /** Online with movable blocks: arrow keys move the selection, Ctrl+Z/Y undo and redo moves. */
  onlineKey(t, e, s) {
    const i = this.editor;
    if (t.key.startsWith("Arrow") && !e && i.selection.size) {
      const o = t.shiftKey ? 5 : 1, a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
      if (!a) return !1;
      i.nudge(a[0] * o, a[1] * o);
    } else if (e && s === "z" && !t.shiftKey) i.undoMove();
    else if (e && (s === "y" || s === "z" && t.shiftKey)) i.redoMove();
    else return !1;
    return t.preventDefault(), !0;
  }
  copy(t) {
    var i;
    const e = this.editor, s = t ? e.cutSelection() : e.copySelection();
    s && ((i = navigator.clipboard) == null || i.writeText(JSON.stringify(s)).catch(() => {
    })), this.memo = s ? JSON.stringify(s) : this.memo;
  }
  pasteClip() {
    var s;
    const t = this.editor, e = this.memo;
    (((s = navigator.clipboard) == null ? void 0 : s.readText()) ?? Promise.reject()).then((i) => t.paste(i) || (e ? t.paste(e) : !1)).catch(() => e && t.paste(e));
  }
  /** Online: ask the panel to send a changed block to the running plan. */
  requestTune(t) {
    this.live && this.dispatchEvent(new CustomEvent("yaac-tune", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** Drag grip on the vertical segment of the selected wire (drag sideways moves it, double-click = automatic). */
  renderBusGrip() {
    const t = this.editor, e = t.laneHandle();
    if (e) {
      const o = Math.max(14, Math.min(36, e.len - 8)), a = t.sideHandles().map((r) => {
        const c = Math.max(10, Math.min(36, r.len - 8));
        return R`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return R`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const s = t.busHandle();
    if (!s) return "";
    const i = Math.max(14, Math.min(36, s.len - 8));
    return R`<g class="bus-grip" data-busgrip=${s.net} transform="translate(${s.x} ${s.y})">
      <title>${l("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x="-9" y=${-i / 2 - 4} width="18" height=${i + 8}></rect>
      <rect class="pill" x="-4.5" y=${-i / 2} width="9" height=${i} rx="4.5"></rect>
      <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const s = this.editor, i = Wm(s.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        s.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      if (i.type === "TEXT" || i.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: xt(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = Zt(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && Dt(s, Q(e.model.catalog, s)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((h = s.neg) != null && h.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(Uv() ? 16 : 11, 10 * o)}px`;
    return y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${d}
      title=${l("Constant {port}: empty = default, Enter applies, Esc cancels", { port: t.port })} .value=${t.text}
      @input=${(p) => this.constEdit = { ...t, text: p.target.value, error: !1 }}
      @keydown=${(p) => {
      p.stopPropagation(), p.key === "Enter" ? this.commitConst() : p.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(p) => p.stopPropagation()} />`;
  }
  /**
   * Fit the plan into view; refits on resize until the user pans or zooms. On a small screen a big
   * plan is shown at a readable zoom from its top-left corner; ``toggle`` (fit button, F) pressed
   * again without moving the view switches to the whole plan and back.
   */
  fit(t = !1) {
    this.fitWhole = t && this.autoFit && this.fitCut ? !this.fitWhole : !1, this.autoFit = !0, this.fitNow();
  }
  /** Centre a block (no refit on resize afterwards). */
  centerOn(t) {
    var s;
    const e = this.getBoundingClientRect();
    e.width < 50 || e.height < 50 || (this.autoFit = !1, (s = this.editor) == null || s.centerOn(t, e.width, e.height));
  }
  fitNow() {
    var s;
    const t = this.getBoundingClientRect();
    if (t.width < 50 || t.height < 50) return;
    const e = (s = this.editor) == null ? void 0 : s.fit(t.width, t.height, this.fitWhole ? 0 : Tv(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, d;
    const s = this.editor.model.block(t), i = s && ((r = Q(this.editor.model.catalog, s)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((d = this.live) == null ? void 0 : d.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : Xs(o, i);
    this.forceEdit = { id: t, port: e, type: i, text: a, error: !1 }, i !== "BOOL" && this.updateComplete.then(() => {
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
  /** "MANUAL" pill (German "HAND") above blocks with an output in manual mode (edit and online). */
  renderHandBadges() {
    const t = this.editor;
    return R`${t.shownBlocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!s.length) return "";
      const { w: i } = te(Q(t.model.catalog, e), e.params), o = l("MANUAL");
      return R`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = gc(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, s = e && t.model.block(e.id), i = s && Q(t.model.catalog, s), o = i && Dt(s, i).find((m) => m.dir === "out" && m.name === e.port), a = i == null ? void 0 : i.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var m;
      return (m = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : m.focus();
    }));
    const c = sg([...t.model.catalog.values()], a, this.qaText), d = Math.min(this.qaIndex, c.length - 1), h = (m) => {
      var b;
      m && (t.addAfter(m.type), t.quickAdd ? (b = this.renderRoot.querySelector(".quick-add input")) == null || b.focus() : this.focus());
    }, p = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), f = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), x = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return y`<div class="quick-add" style="left:${f}px;top:${x}px" @pointerdown=${(m) => m.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(m) => {
      this.qaText = m.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && p()}
        @keydown=${(m) => {
      if (m.stopPropagation(), m.key === "Escape") p();
      else if (m.key === "Enter") h(c[d]);
      else if (m.key === "ArrowDown") this.qaIndex = Math.min(d + 1, c.length - 1);
      else if (m.key === "ArrowUp") this.qaIndex = Math.max(d - 1, 0);
      else return;
      m.preventDefault();
    }} />
      ${c.length ? c.map((m, b) => y`<div class="qa-item ${b === d ? "sel" : ""}" @pointerdown=${(g) => g.preventDefault()}
              @click=${() => h(m)} @pointerenter=${() => this.qaIndex = b}>
              <b style="background:${m.color}">${Eh(m)}</b><span>${m.title}</span><small>${m.type}</small></div>`) : y`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  /** Open the full-value viewer of a DATA/TEXT port; ``edit`` = multi-line force editor (needs the force popup). */
  openViewer(t, e, s, i) {
    this.viewer = { id: t, port: e, type: s, paused: !1, frozen: void 0, edit: i, copied: !1 };
  }
  closeViewer() {
    var e;
    const t = (e = this.viewer) == null ? void 0 : e.edit;
    this.viewer = null, t && (this.forceEdit = null), this.focus();
  }
  renderViewer() {
    var c, d;
    const t = this.viewer;
    if (!t) return "";
    const e = t.paused ? t.frozen : (c = this.live) == null ? void 0 : c.value(t.id, t.port), s = this.forceEdit;
    if (t.edit && (!s || s.id !== t.id || s.port !== t.port)) return "";
    const i = Cg(e, t.type), o = t.edit ? s.text : i.text, a = () => {
      var h;
      (h = navigator.clipboard) == null || h.writeText(o).then(() => {
        this.viewer && (this.viewer = { ...this.viewer, copied: !0 });
      }, () => {
      });
    }, r = (d = this.live) == null ? void 0 : d.forced(t.id, t.port);
    return y`<div class="viewer" @pointerdown=${(h) => h.stopPropagation()}
      @keydown=${(h) => {
      h.stopPropagation(), h.key === "Escape" && this.closeViewer();
    }}>
      <div class="bar">
        <span class="t">${t.id}.${t.port}${t.edit ? ` · ${l("Edit and force")}` : t.paused ? ` · ${l("Frozen")}` : ""}</span>
        ${t.edit ? "" : y`<button class=${t.paused ? "on" : ""} title=${l("Freeze the view so you can read it")}
              @click=${() => {
      var h;
      return this.viewer = { ...t, paused: !t.paused, frozen: (h = this.live) == null ? void 0 : h.value(t.id, t.port) };
    }}>${t.paused ? l("Resume") : l("Pause")}</button>`}
        <button title=${l("Copy the value to the clipboard")} @click=${a}>${t.copied ? l("Copied") : l("Copy")}</button>
        ${t.edit ? y`<button class="f" @click=${() => this.applyForceText()}>${l("Force")}</button>
              ${r ? y`<button @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}` : ""}
        <button title=${l("Close")} aria-label=${l("Close")} @click=${() => this.closeViewer()}>${ht("close", 14)}</button>
      </div>
      ${t.edit ? y`<textarea class=${s.error ? "error" : ""} spellcheck="false" .value=${s.text}
            @input=${(h) => this.forceEdit = { ...s, text: h.target.value, error: !1 }}></textarea>` : y`<pre class=${t.type === "TEXT" ? "wrap" : ""}>${i.text}</pre>`}
      ${i.cut && !t.edit ? y`<div class="note">${l("Value cut: too large to show in full")}</div>` : ""}
    </div>`;
  }
  renderForcePop() {
    var u, f, x;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && Dt(s, Q(e.model.catalog, s)).find((m) => m.dir === "out" && m.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), r = (f = s.hand) == null ? void 0 : f[t.port], c = this.sim && t.port === "OUT" && _o(s.type), d = c ? l("Set") : l("Force"), h = `${t.id}.${t.port} = ${Xs((x = this.live) == null ? void 0 : x.value(t.id, t.port), t.type)}`, p = () => {
      const m = gc(t.text, t.type);
      m === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: m });
    };
    return y`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(m) => m.stopPropagation()}
      @keydown=${(m) => {
      m.stopPropagation(), m.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${h}</span>
      ${t.type === "TEXT" || t.type === "DATA" ? y`<button title=${l("Show the full value")} aria-label=${l("Show the full value")} @click=${() => this.openViewer(t.id, t.port, t.type, !0)}>${ht("maximize", 14)}</button>` : ""}
      ${t.type === "BOOL" ? y`<button class="f" title=${c ? l("Set the input to 1 (true)") : l("Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${c ? l("Set the input to 0 (false)") : l("Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : y`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(m) => this.forceEdit = { ...t, text: m.target.value, error: !1 }}
              @keydown=${(m) => m.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${c ? l("Set the input to this value") : l("Force this value")} @click=${() => this.applyForceText()}>${d}</button>`}
      ${a ? y`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : y`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? y`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : y`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${p}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? y`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((a) => [a.id, a])), i = new Map(e.wires.map((a) => [`${a.to[0]}.${a.to[1]}`, a.from])), o = new Set(e.wires.map((a) => `${a.from[0]}.${a.from[1]}`));
    return R`${e.shownBlocks.map((a) => {
      const r = Q(e.model.catalog, a);
      if (!r) return "";
      const { w: c, h: d } = te(r, a.params), h = t.blockStatus(a.id), u = Object.keys(r.outputs).some((b) => t.forced(a.id, b)) ? "forced" : h === "invalid" || h === "error" ? h : "", f = t.errors.get(a.id), x = f ? ep(ie(f), 60) : "", m = u === "forced" ? l("Output forced") : u === "invalid" ? l("Invalid: input or output without a valid value") : u === "error" ? f ? ie(f) : l("Error in block") : "";
      return R`<g class="live">
        ${u ? R`<rect class="bstat ${u}" x=${a.x - 3} y=${a.y - 3} width=${c + 6} height=${d + 6} rx="10"><title>${m}</title></rect>` : ""}
        ${f ? R`<g class="block-err" transform="translate(${a.x} ${a.y - 34})"><title>${ie(f)}</title>
            <rect width=${x.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${x}</text></g>` : ""}
        ${a.type === qa ? this.renderBlindWhys(a, t, f ? 17 : 0) : ""}
        ${Dt(a, r).filter((b) => b.dir === "out").map((b) => {
        const g = r.outputs[b.name], v = t.value(a.id, b.name), $ = t.forced(a.id, b.name), A = t.hand(a.id, b.name), w = `${$ ? "F " : A ? "H " : ""}${Xs(v, g)}`, S = w.length * 5.8 + 8, C = `${g} ${g === "BOOL" ? Fi(v) : ""} ${v == null ? "invalid" : ""} ${$ ? "forced" : A ? "hand" : ""}`, k = o.has(`${a.id}.${b.name}`) ? 0 : 10.5, L = vc(v, g);
        return R`<g class="live-val ${C} ${L ? "clipped" : ""}" pointer-events=${L ? "all" : "none"}
            @pointerdown=${L ? (z) => z.stopPropagation() : E} @click=${L ? () => this.openViewer(a.id, b.name, g, !1) : E}>
            ${L ? R`<title>${l("Show the full value")}</title>` : ""}
            <rect x=${b.x + 6} y=${b.y - 17 + k} width=${S} height="13" rx="4"></rect>
            <text x=${b.x + 10} y=${b.y - 7.5 + k}>${w}</text></g>`;
      })}
        ${a.type === "SEL" || a.type === "SEL_DATA" ? this.renderSelLive(a, r, t, i) : ""}
        ${Es(a.type) ? this.renderColorLive(a, r, t, Es(a.type)) : ""}
        ${Dt(a, r).filter((b) => b.dir === "in").map((b) => {
        var z;
        const g = i.get(`${a.id}.${b.name}`);
        if (!g) return "";
        const v = r.inputs[b.name] ?? "REAL";
        let $ = t.value(g[0], g[1]);
        v === "BOOL" && ((z = a.neg) != null && z.includes(b.name)) && typeof $ == "boolean" && ($ = !$);
        const A = Xs($, v), w = A.length * 5.8 + 8, S = s.get(g[0]), C = S && Dt(S, Q(e.model.catalog, S)).find((J) => J.dir === "out" && J.name === g[1]);
        if (C && Math.abs(C.y - b.y) < 1 && b.x - C.x < w + 70) return "";
        const k = `in ${v} ${v === "BOOL" ? Fi($) : ""} ${$ == null ? "invalid" : ""}`, L = vc($, v);
        return R`<g class="live-val ${k} ${L ? "clipped" : ""}" pointer-events=${L ? "all" : "none"}
            @pointerdown=${L ? (J) => J.stopPropagation() : E} @click=${L ? () => this.openViewer(g[0], g[1], v, !1) : E}>
            ${L ? R`<title>${l("Show the full value")}</title>` : ""}
            <rect x=${b.x - 6 - w} y=${b.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${b.x - 2 - w} y=${b.y - 7.5}>${A}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  renderBlindWhys(t, e, s) {
    const i = _g(t.params.blinds ?? [{ name: "blind" }], e.value(t.id, "status"));
    return R`${i.map((o, a) => {
      const r = Eg(o, i.length > 1), c = t.y - 17 - s - 15 * (i.length - 1 - a);
      return R`<g class="blind-why" pointer-events="none" transform="translate(${t.x} ${c})">
        <title>${o.name}: ${o.why}</title>
        <rect width=${r.length * 5.4 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${r}</text></g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, s = Date.now();
    return R`${e.shownBlocks.map((i) => {
      const o = t.timer(i.id, s), a = Q(e.model.catalog, i);
      if (!o || !a) return "";
      const { w: r, h: c } = te(a, i.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, h = ri(o.left), p = h.length * 5.8 + 20;
      return R`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: ri(o.left), pt: ri(o.pt) })}</title>
        <rect class="track" x=${i.x + 3} y=${i.y + c - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${i.x + 3} y=${i.y + c - 4} width=${(r - 6) * d} height="2.5" rx="1.25"></rect>
        <g transform="translate(${i.x + r - p} ${i.y - 17})">
          <rect width=${p} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${h}</text>
        </g></g>`;
    })}`;
  }
  /**
   * COLOR/RGBWW online (also backtest and simulation): swatch of the output channels (RO/GO/BO, RGBWW also
   * CWO/WWO/BRIO) over the edit-mode one.
   */
  renderColorLive(t, e, s, i) {
    const o = By((r) => s.value(t.id, r), i), a = Ho(o, i);
    return R`<g class="color-live" pointer-events="none">
      ${Hh(Bh(e), a, "", !a, t.x, t.y, _r(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, i) {
    const o = Dt(t, e).filter((x) => x.dir === "in" && /^IN\d+$/.test(x.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = Og(r, o.length), d = o[c], h = hr(e), p = t.x + h.x - Ss * h.scale / 2, u = t.y + h.y - Tn * h.scale / 2, f = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return R`<g class="sel-live" pointer-events="none">
      <text x=${d.x + 8} y=${d.y + 3.5}>${d.name}</text>
      <circle cx=${d.x} cy=${d.y} r="4"></circle>
      <g transform="translate(${p} ${u}) scale(${h.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / h.scale}></path>
        <path class="lever" style="d: path('M1 ${f}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(h.scale)}></path>
      </g></g>`;
  }
  /** The hop arcs are drawn in their own layer on top: they follow the hover of their wire. */
  hoverBridge(t, e) {
    this.renderRoot.querySelectorAll(".bridges [data-bridge]").forEach((s) => {
      s.dataset.bridge === t && s.classList.toggle("hover", e);
    });
  }
  /** A wire at a port its block type no longer has. */
  staleWire(t) {
    const e = this.editor.model, s = (i, o) => {
      var a, r, c;
      return !!((c = (r = e.catalog.get(((a = e.block(i)) == null ? void 0 : a.type) ?? "")) == null ? void 0 : r.stale) != null && c.includes(o));
    };
    return s(t.from[0], t.from[1]) || s(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, s = this.live, { paths: i, bridges: o, gap: a } = this.wireGeo.of(t), r = (d) => e.selection.has(d.from[0]) || e.selection.has(d.to[0]), c = t.lines.map((d, h) => ({ l: d, i: h, flow: r(d.wire) }));
    return c.sort((d, h) => Number(d.flow) - Number(h.flow)), R`${zi(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: h, flow: p }) => {
        const u = i[h], f = e.wireSelection.has(d.key), x = !!d.wire.delay, m = s && d.type === "BOOL" ? Fi(s.value(d.wire.from[0], d.wire.from[1])) : "", b = this.staleWire(d.wire) ? "stale" : "";
        return R`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${f ? "selected" : ""} ${p ? "flow" : ""} ${x ? "delay" : ""} ${m} ${b}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${x ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${a}></path>${zi(o, ({ l: d }) => d.key, ({ l: d, d: h }) => {
      const p = s && d.type === "BOOL" ? Fi(s.value(d.wire.from[0], d.wire.from[1])) : "", u = e.wireSelection.has(d.key);
      return R`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${u ? "selected" : ""} ${r(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${p}" data-bridge=${d.key}><path class="wire bridge" d=${h}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (d) => R`<g class="junction ${d.type ?? ""} ${d.bundle ? "bundle" : ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? sh(t.a, t.b) : [t.a, t.b];
    return R`
      <g class="targets">
        ${t.targets.map(
      (i) => R`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${lh(s)}></path>`;
  }
  render() {
    var m, b;
    const t = this.editor;
    if (!t) return y``;
    const e = this.pinchFrom ?? t.viewport, s = t.dragOffset, i = t.marquee, o = pt * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), d = t.layout(), h = t.wirePreview, p = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), u = new Map(Ud(t.refs, t.model.plan)), f = xy(t.model.plan, [...t.selection.list(), this.hoverJump]);
    for (const [g, v] of vy(t.model.plan)) u.set(g, { label: v.label, ok: v.ok, hot: f.has(g) });
    const x = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(ge(Q(t.model.catalog, g), g.params)).filter((v) => !p.has(`${g.id}.${v}`) && !this.fed.has(`${g.id}.${v}`)));
    return y`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${this.onContextMenu}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(e.x % o + o) % o} y=${(e.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
          <pattern id="grid-major" width=${a} height=${a} patternUnits="userSpaceOnUse"
                   x=${(e.x % a + a) % a} y=${(e.y % a + a) % a}>
            <path class="grid-line" shape-rendering="crispEdges" d=${`M1 0V${a}M0 1H${a}`}></path>
          </pattern>
        </defs>
        ${a >= 40 ? R`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${vn([t.model, t.model.version, r, t.sheet, (m = t.frameResize) == null ? void 0 : m.w, (b = t.frameResize) == null ? void 0 : b.h], () => {
      const g = t.frameResize;
      return zi(
        t.shownBlocks.filter((v) => v.type === Nt),
        (v) => v.id,
        (v) => Uh(v, t.selection.has(v.id), g && g.id === v.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${vn([d, c, r, this.live, this.liveVersion], () => this.renderWires(d))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${vn(
      [t.model, t.model.version, r, t.sheet, t.serverRefs, t.centralLinks, this.hoverJump],
      () => zi(
        t.shownBlocks.filter((g) => g.type !== Nt),
        (g) => g.id,
        (g) => cc(g, t.entryOf(g), t.selection.has(g.id), x(g), u.get(g.id), t.centralLinks[g.id])
      )
    )}
          </g>
          ${vn([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${vn([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${vn([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? R`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => s.ids.has(g.id)).map((g) => cc(g, t.entryOf(g), !0, x(g)))}
              </g>` : ""}
          ${h ? this.renderPreview(h, e.scale) : ""}
          ${t.armed ? R`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${i ? R`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : y`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? y`<div class="hint">${t.hint}</div>` : t.armed && !this.live ? y`<div class="info">${t.armed.dir === "out" ? l("Tap an input to connect · tap the output again: next block") : l("Tap an output to connect")}</div>` : this.marqueeNext ? y`<div class="info">${l("Drag over the blocks to select them")}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.live ? this.renderViewer() : ""}
      ${this.renderMenu()}
      ${this.tip ? y`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${ht("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${ht("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${ht("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
Br.styles = Vt`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; transform-origin: 0 0; }
    :host(.panning) svg.canvas, :host(.space) svg.canvas { cursor: grab; }
    :host(.panning) svg.canvas { cursor: grabbing; }
    .grid-dot { fill: var(--yaac-grid); }
    .grid-line { stroke: var(--yaac-grid); stroke-width: 1; fill: none; opacity: 0.5; }
    .block { cursor: pointer; }
    .block .shadow { fill: var(--yaac-block-shadow); }
    .block .body { fill: var(--yaac-block-body, var(--yaac-surface)); stroke: var(--yaac-block-border, var(--yaac-border)); stroke-width: 1; }
    .block:hover .body { stroke: var(--yaac-muted); }
    .block .halo { fill: none; stroke: var(--yaac-accent); stroke-width: 2; opacity: 0.9; }
    .block.unknown .body { stroke: var(--yaac-error); stroke-dasharray: 4 3; }
    .block.noentity .body { stroke: var(--yaac-error); stroke-width: 1.5; }
    .block.noentity .sub { fill: var(--yaac-error); }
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
    .block.frame .frame-bg { fill: color-mix(in srgb, var(--yaac-accent) 4%, transparent); stroke: var(--yaac-muted);
      stroke-width: 1.5; stroke-dasharray: 8 5; opacity: 0.8; pointer-events: none; }
    .block.frame.selected .frame-bg { stroke: var(--yaac-accent); opacity: 1; }
    .block.frame .frame-hit { fill: none; stroke: transparent; stroke-width: 10; pointer-events: stroke; cursor: move; }
    .block.frame .frame-title-hit { fill: transparent; cursor: move; }
    .block.frame .frame-title { font-size: 20px; font-weight: 700; fill: var(--yaac-text); opacity: 0.55; pointer-events: none; }
    .block.frame.empty-frame .frame-title { font-style: italic; font-weight: 400; opacity: 0.4; }
    .block.frame .frame-grip { cursor: nwse-resize; }
    .collapse-btn { cursor: pointer; }
    .collapse-btn rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .collapse-btn path { fill: none; stroke: var(--yaac-muted); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .collapse-btn:hover rect { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .collapse-btn:hover path { stroke: #fff; }
    .block.area .header + .symbol { font-weight: 700; }
    .block.area .area-rest { fill: none; stroke: var(--yaac-muted); stroke-width: 1; stroke-dasharray: 4 6; opacity: 0.45; pointer-events: none; }
    .block.frame .frame-grip path { stroke: var(--yaac-accent); stroke-width: 1.5; stroke-linecap: round; }
    .block.note .note-bg { fill: var(--yaac-note-bg); stroke: var(--yaac-note-border); stroke-width: 1; }
    .sel-live text { font-size: 10px; font-weight: 700; fill: var(--yaac-ok); stroke: var(--yaac-surface); stroke-width: 3px; paint-order: stroke; }
    .sel-live circle { fill: var(--yaac-ok); }
    .sel-live .lever { fill: none; stroke: var(--yaac-ok); stroke-linecap: round; stroke-linejoin: round; transition: d 0.35s ease; }
    :host(.online) .block[data-type="SEL"] .glyph .main,
    :host(.online) .block[data-type="SEL_DATA"] .glyph .main { opacity: 0; }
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
    .swatch rect { fill: none; stroke: var(--yaac-border); stroke-width: 1; }
    .swatch.unknown rect, .swatch.invalid rect { fill: var(--yaac-surface-2); stroke: var(--yaac-muted); stroke-dasharray: 3 2; }
    .swatch text { font: 600 8px var(--yaac-font, system-ui, sans-serif); text-anchor: middle; pointer-events: none; }
    .swatch .q { font-size: 14px; fill: var(--yaac-muted); }
    .swatch path { stroke: var(--yaac-muted); stroke-width: 1.2; stroke-linecap: round; }
    .color-live .swatch:not(.invalid) rect { stroke: var(--yaac-ok); stroke-width: 1.5; }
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
    .port.TEXT .dot { fill: var(--yaac-textport); }
    .port.DATA .dot { fill: var(--yaac-data); }
    /* bundle (DATA of named values): own colour and a square pin */
    .port.bundle .dot { fill: var(--yaac-bundle); }
    .port.bundle:hover .dot { transform: scale(1.25); transform-box: fill-box; transform-origin: center; }
    .port .neg { fill: var(--yaac-surface); stroke: var(--yaac-bool); stroke-width: 1.5; }
    .port { cursor: crosshair; }
    .port .hit { fill: transparent; }
    .port:hover .dot { r: 5px; }
    .port.stale .dot { fill: var(--yaac-error); }
    .port.stale text { fill: var(--yaac-error); text-decoration: line-through; }
    .wire-g.stale.stale .wire { --wc: var(--yaac-error); stroke-dasharray: 3 3; --mix: 100%; }
    .wire-g { cursor: pointer; }
    .wire-hit { fill: none; stroke: transparent; stroke-width: 10; }
    /* opaque colours mixed with the background instead of opacity: where a wire is drawn twice
       (bridge arcs on top, shared trunks of a branched net) it keeps the same colour */
    .wire { fill: none; stroke-width: 1.75; stroke-linecap: round; pointer-events: none; --mix: 80%;
      stroke: color-mix(in srgb, var(--wc) var(--mix), var(--yaac-bg)); transition: stroke-width 0.1s; }
    .wire-g.BOOL .wire { --wc: var(--yaac-bool); }
    .wire-g.REAL .wire, .wire-g.INT .wire { --wc: var(--yaac-real); }
    .wire-g.TEXT .wire { --wc: var(--yaac-textport); }
    .wire-g.DATA .wire { --wc: var(--yaac-data); }
    .wire-g.bundle .wire { --wc: var(--yaac-bundle); stroke-width: 2.25; }
    .preview.BOOL { stroke: var(--yaac-bool); }
    .preview.REAL, .preview.INT { stroke: var(--yaac-real); }
    .preview.TEXT { stroke: var(--yaac-textport); }
    .preview.DATA { stroke: var(--yaac-data); }
    .preview.bundle { stroke: var(--yaac-bundle); }
    .wire-g.delay .wire { stroke-dasharray: 6 4; }
    .wire.bridge { stroke-dasharray: none; }
    /* background-coloured band under each bridge: the crossing wire gets a small gap (no shadow, no filter) */
    .bridge-gap { fill: none; stroke: var(--yaac-bg); stroke-width: 4.5; stroke-linecap: butt; }
    .junction { cursor: ew-resize; }
    .junction .hit { fill: transparent; }
    .junction.BOOL .dot { fill: var(--yaac-bool); }
    .junction.REAL .dot, .junction.INT .dot { fill: var(--yaac-real); }
    .junction.TEXT .dot { fill: var(--yaac-textport); }
    .junction.DATA .dot { fill: var(--yaac-data); }
    .junction.bundle .dot { fill: var(--yaac-bundle); }
    .junction:hover .dot { r: 5px; }
    .wire-g:hover .wire, .wire-g.hover .wire { stroke-width: 3; --mix: 100%; }
    .wire-g.selected .wire { --wc: var(--yaac-accent); stroke-width: 3; --mix: 100%; }
    /* wires of the selected blocks: dashes running in signal direction */
    .wire-g.flow .wire { stroke-width: 2.5; --mix: 100%; stroke-dasharray: 6 4; animation: yaac-flow 0.5s linear infinite; }
    @keyframes yaac-flow { to { stroke-dashoffset: -10; } }
    @media (prefers-reduced-motion: reduce) { .wire-g.flow .wire { animation: none; } }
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
    .wire-g.BOOL.on .wire { --wc: var(--yaac-ok); stroke-width: 2.5; --mix: 100%; }
    .wire-g.BOOL.off .wire { --mix: 45%; }
    .live-val rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .live-val text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; fill: var(--yaac-text); }
    .live-val.BOOL.on rect { fill: var(--yaac-ok); stroke: var(--yaac-ok); }
    .live-val.BOOL.on text { fill: #fff; }
    .live-val.clipped { cursor: zoom-in; }
    .live-val.clipped rect { stroke-dasharray: 3 2; }
    .live-val.in rect { opacity: 0.85; }
    .live-val.invalid text { fill: var(--yaac-muted); }
    .live-val.forced rect { fill: var(--yaac-force); stroke: var(--yaac-force); }
    .live-val.forced text { fill: #fff; }
    .bus-grip { cursor: ew-resize; }
    .bus-grip.lane { cursor: ns-resize; }
    .bus-grip .hit { fill: transparent; }
    .bus-grip .pill { fill: var(--yaac-accent); stroke: var(--yaac-surface); stroke-width: 1.5; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5)); }
    .bus-grip:hover .pill { fill: color-mix(in srgb, var(--yaac-accent) 80%, #fff); }
    .bus-grip path { fill: none; stroke: #fff; stroke-width: 1.5; stroke-linecap: round; }
    .live-val.hand rect { fill: var(--yaac-hand); stroke: var(--yaac-hand); }
    .live-val.hand text { fill: #fff; }
    .timer-live .track { fill: var(--yaac-border); }
    .timer-live .bar { fill: var(--yaac-accent); transition: width 1s linear; }
    .timer-live g rect { fill: var(--yaac-accent); }
    .timer-live g text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; fill: #fff; }
    .timer-live g circle, .timer-live g path { fill: none; stroke: #fff; stroke-width: 1.2; stroke-linecap: round; }
    .hand-badge rect { fill: var(--yaac-hand); }
    .hand-badge text { font: 700 9px var(--yaac-font, system-ui, sans-serif); fill: #fff; letter-spacing: 0.06em; }
    .bstat { fill: none; stroke-width: 2; pointer-events: none; }
    .bstat.invalid { stroke: var(--yaac-warn); stroke-dasharray: 5 3; }
    .bstat.error { stroke: var(--yaac-error); }
    .bstat.forced { stroke: var(--yaac-force); }
    .block-err rect { fill: var(--yaac-error); }
    .blind-why rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .blind-why text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-text); }
    .block-err text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); fill: #fff; }
    :host(.online) .block, :host(.online) .wire-g, :host(.online) .const, :host(.online) .junction { cursor: default; }
    :host(.online) .port.out { cursor: pointer; }
    :host(.online) .port.in, :host(.online) .vbtn { pointer-events: none; }
    :host(.online) .const { cursor: pointer; }
    :host(.online.movable) .block { cursor: move; }
    .viewer { position: absolute; z-index: 4; left: 50%; top: 50%; transform: translate(-50%, -50%); box-sizing: border-box;
      width: min(720px, 70%); max-height: 70%; display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .viewer .bar { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .viewer .bar .t { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--yaac-muted); }
    .viewer button { all: unset; padding: 5px 10px; border-radius: 7px; cursor: pointer; background: var(--yaac-surface-2); }
    .viewer button:hover { background: var(--yaac-surface-hover); }
    .viewer button.on { background: var(--yaac-accent, var(--yaac-surface-hover)); }
    .viewer button.f { background: var(--yaac-force); color: #fff; }
    .viewer pre, .viewer textarea { box-sizing: border-box; margin: 0; width: 100%; min-height: 80px; overflow: auto; padding: 6px 8px;
      border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 12px ui-monospace, Consolas, monospace; outline: none; user-select: text; }
    .viewer pre { flex: 1; white-space: pre; }
    .viewer pre.wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
    .viewer textarea { resize: vertical; height: 40vh; max-height: 100%; white-space: pre; }
    .viewer textarea.error { border-color: var(--yaac-error); }
    .viewer .note { color: var(--yaac-muted); }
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
    .quick-add { position: absolute; z-index: 3; width: 240px; padding: 6px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .quick-add input { box-sizing: border-box; width: 100%; padding: 5px 8px; margin-bottom: 4px; border-radius: 6px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .quick-add input:focus { border-color: var(--yaac-accent); }
    .qa-item { display: flex; align-items: center; gap: 8px; padding: 4px 6px; border-radius: 6px; cursor: pointer; }
    .qa-item.sel { background: var(--yaac-surface-hover); }
    .qa-item b { min-width: 26px; padding: 2px 4px; border-radius: 4px; color: #fff; font-size: 10px; text-align: center; }
    .qa-item span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .qa-item small { color: var(--yaac-muted); }
    .qa-none { padding: 4px 6px; color: var(--yaac-muted); }
    .empty b { display: block; color: var(--yaac-text); font-size: 16px; margin-bottom: 4px; }
    .info { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); max-width: calc(100% - 32px); box-sizing: border-box;
      padding: 6px 12px; border-radius: 10px; font: 12px var(--yaac-font, system-ui, sans-serif); color: #fff; text-align: center;
      background: var(--yaac-accent); box-shadow: 0 4px 12px var(--yaac-shadow); pointer-events: none; }
    .armed { fill: none; stroke: var(--yaac-accent); stroke-width: 2.5; pointer-events: none; animation: yaac-pulse 1s ease-in-out infinite alternate; }
    @keyframes yaac-pulse { to { stroke-opacity: 0.35; } }
    .cm-back { position: absolute; inset: 0; z-index: 4; }
    .cmenu { position: absolute; z-index: 5; min-width: 200px; padding: 4px; border-radius: 12px; display: flex; flex-direction: column;
      background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .cmenu button { all: unset; box-sizing: border-box; padding: 10px 14px; border-radius: 8px; cursor: pointer; white-space: nowrap; }
    .cmenu button:hover:not([disabled]) { background: var(--yaac-surface-hover); }
    .cmenu button[disabled] { opacity: 0.4; cursor: default; }
    .cmenu button.danger { color: var(--yaac-error); }
    .tip { position: absolute; z-index: 4; max-width: min(320px, calc(100% - 24px)); padding: 8px 10px; border-radius: 10px; white-space: pre-line;
      font: 12.5px/1.4 var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); background: var(--yaac-surface);
      box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); pointer-events: none; }
    /* touch: bigger invisible hit areas (screen pixels at any zoom), bigger controls */
    @media (pointer: coarse) {
      .port .hit, .junction .hit, .bus-grip .hit { stroke: transparent; stroke-width: 14px; vector-effect: non-scaling-stroke; }
      .wire-hit { stroke-width: 22px; vector-effect: non-scaling-stroke; }
      .zoom button { width: 40px; height: 40px; }
      .force-pop { flex-wrap: wrap; max-width: calc(100% - 24px); }
      .force-pop input, .quick-add input, .viewer textarea { font-size: 16px; }
      .viewer { width: calc(100% - 16px); max-height: calc(100% - 16px); }
      .viewer button { padding: 8px 12px; }
      .force-pop button { padding: 8px 12px; }
      .qa-item { padding: 9px 6px; }
      .quick-add { width: min(280px, calc(100% - 16px)); }
    }
  `;
let Bt = Br;
Gt([
  j({ attribute: !1 })
], Bt.prototype, "editor");
Gt([
  j({ attribute: !1 })
], Bt.prototype, "live");
Gt([
  j({ type: Number })
], Bt.prototype, "liveVersion");
Gt([
  j({ type: Boolean })
], Bt.prototype, "readonly");
Gt([
  j({ type: Boolean })
], Bt.prototype, "pick");
Gt([
  j({ type: Boolean })
], Bt.prototype, "sim");
Gt([
  j({ attribute: !1 })
], Bt.prototype, "fed");
Gt([
  j({ type: Boolean })
], Bt.prototype, "locked");
Gt([
  j({ type: Boolean })
], Bt.prototype, "movable");
Gt([
  D()
], Bt.prototype, "viewer");
Gt([
  D()
], Bt.prototype, "qaText");
Gt([
  D()
], Bt.prototype, "qaIndex");
Gt([
  D()
], Bt.prototype, "forceEdit");
Gt([
  D()
], Bt.prototype, "menu");
Gt([
  D()
], Bt.prototype, "tip");
Gt([
  D()
], Bt.prototype, "marqueeNext");
Gt([
  D()
], Bt.prototype, "constEdit");
Gt([
  D()
], Bt.prototype, "timerTick");
Gt([
  D()
], Bt.prototype, "hoverJump");
Ft("yaac-canvas", Bt);
const dp = 60, Wv = 60, Oo = (n) => String(n).padStart(2, "0");
function He(n) {
  return `${n.getFullYear()}-${Oo(n.getMonth() + 1)}-${Oo(n.getDate())}`;
}
function tn(n) {
  return `${Oo(n.getHours())}:${Oo(n.getMinutes())}`;
}
function To(n, t = "00:00") {
  const e = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n), s = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!e || !s) return null;
  const [i, o, a, r, c] = [+e[1], +e[2], +e[3], +s[1], +s[2]], d = new Date(i, o - 1, a, r, c, 0, 0);
  return d.getFullYear() === i && d.getMonth() === o - 1 && d.getDate() === a && r < 24 && c < 60 ? d : null;
}
function Nr(n, t) {
  const e = To(n);
  return e ? (e.setDate(e.getDate() + t), He(e)) : n;
}
function Vv(n, t = dp) {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + t, 0, 0, 0, 0), s = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, 0, 0, 0);
  return { start: `${He(s)}T00:00:00`, end: `${He(e)}T00:00:00` };
}
function Kv(n, t = "") {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours() + 1, 0, 0, 0), s = new Date(e.getTime() + Wv * 6e4);
  return { uid: null, summary: t, allDay: !1, startDate: He(e), startTime: tn(e), endDate: He(s), endTime: tn(s), description: "" };
}
function qv(n) {
  if (n.all_day) {
    const s = Nr(n.end.slice(0, 10), -1), i = n.start.slice(0, 10);
    return { uid: n.uid, summary: n.summary, allDay: !0, startDate: i, startTime: "00:00", endDate: s < i ? i : s, endTime: "23:59", description: n.description };
  }
  const t = new Date(n.start), e = new Date(n.end);
  return { uid: n.uid, summary: n.summary, allDay: !1, startDate: He(t), startTime: tn(t), endDate: He(e), endTime: tn(e), description: n.description };
}
function Gv(n, t) {
  return t === n.allDay ? n : t ? { ...n, allDay: t, startTime: "00:00", endTime: "23:59" } : { ...n, allDay: t, startTime: "08:00", endTime: "09:00", endDate: n.startDate };
}
function Jv(n) {
  const t = [];
  n.summary.trim() || t.push(l("The title is empty."));
  const e = To(n.startDate, n.allDay ? "00:00" : n.startTime), s = To(n.endDate, n.allDay ? "00:00" : n.endTime);
  return !e || !s ? t.push(l("Start or end is not a valid date.")) : (n.allDay ? s < e : s <= e) && t.push(l("The end must be after the start.")), t;
}
function Ec(n) {
  const t = n.allDay ? { summary: n.summary.trim(), start: n.startDate, end: Nr(n.endDate, 1) } : { summary: n.summary.trim(), start: `${n.startDate}T${n.startTime}:00`, end: `${n.endDate}T${n.endTime}:00` };
  return t.description = n.description, t;
}
function Xv(n, t) {
  return n.recurring ? l("Recurring events are changed in Home Assistant.") : n.uid ? !t.update && !t.delete ? l("This calendar is read-only.") : null : l("This event has no id and cannot be changed.");
}
function Qn(n) {
  return n.all_day ? n.start.slice(0, 10) : He(new Date(n.start));
}
function Yv(n) {
  const t = [...n].sort((s, i) => Qn(s) === Qn(i) ? Number(i.all_day) - Number(s.all_day) || s.start.localeCompare(i.start) : Qn(s).localeCompare(Qn(i))), e = [];
  for (const s of t) {
    const i = Qn(s), o = e[e.length - 1];
    (o == null ? void 0 : o.day) === i ? o.events.push(s) : e.push({ day: i, events: [s] });
  }
  return e;
}
function Qa(n) {
  const t = To(n);
  return t ? t.toLocaleDateString(di() === "de" ? "de-DE" : "en-GB", { weekday: "short", day: "numeric", month: "short" }) : n;
}
function Zv(n) {
  if (n.all_day) {
    const i = Nr(n.end.slice(0, 10), -1);
    return i > n.start.slice(0, 10) ? l("all day until {day}", { day: Qa(i) }) : l("all day");
  }
  const t = new Date(n.start), e = new Date(n.end), s = He(t) === He(e) ? tn(e) : `${Qa(He(e))} ${tn(e)}`;
  return `${tn(t)}–${s}`;
}
function Qv(n, t = di()) {
  let e = n;
  if (typeof n == "string")
    try {
      e = JSON.parse(n);
    } catch {
      e = [];
    }
  if (!Array.isArray(e)) return [];
  const s = [];
  for (const i of e) {
    if (typeof i != "object" || i === null) continue;
    const o = i, a = String(o.id ?? "");
    if (!a || a === "present" || a === "sleep" || o.manual_only === !0) continue;
    const r = String(o[`label_${t}`] ?? "") || tb[t][a] || a;
    s.includes(r) || s.push(r);
  }
  return s;
}
const tb = {
  en: { away: "Away", away_far: "Away (far)", vacation: "Vacation", guests: "Guests" },
  de: { away: "Abwesend", away_far: "Abwesend (weit)", vacation: "Urlaub", guests: "Gäste" }
};
function eb(n) {
  const t = n == null ? void 0 : n.blocks.find((i) => i.type === "HOUSE_MODE"), e = t == null ? void 0 : t.params.modes;
  return Qv(e ?? [{ id: "away" }, { id: "vacation" }, { id: "guests" }]);
}
const sb = "/yaac_doc";
function li(n) {
  return !re(n);
}
function hp(n, t = di()) {
  return li(n) ? `${sb}/${t}/${encodeURIComponent(n)}` : null;
}
function pp(n, t = (e, s, i) => window.open(e, s, i)) {
  const e = hp(n);
  return e ? (t(e, "_blank", "noopener"), !0) : !1;
}
var nb = Object.defineProperty, zn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && nb(t, e, i), i;
};
const tr = {
  user: "My blocks",
  io: "Inputs/outputs",
  net: "Network",
  logic: "Logic",
  timer: "Time & edges",
  compare: "Compare",
  math: "Math",
  math_adv: "Advanced math",
  analog: "Analog",
  control: "Control",
  energy: "Energy",
  note: "Notes",
  select: "Selection",
  convert: "Conversion",
  random: "Random",
  code: "Code",
  ref: "Page references",
  jump: "Jump marks"
};
function ib(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(tr)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(tr[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const ob = ["math_adv", "templates"];
function ab(n, t) {
  const e = t.trim().toLowerCase(), s = n.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: s.filter((o) => o.builtin).sort(i), own: s.filter((o) => !o.builtin) };
}
function fa(n, t, e) {
  return !e.trim() && t.has(n);
}
const Fr = class Fr extends ce {
  constructor() {
    super(...arguments), this.collapsed = new Set(ob), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
  }
  toggleOpen() {
    this.closed = !this.closed, localStorage.setItem("yaac-lib", this.closed ? "0" : "1");
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent(t, { detail: e, bubbles: !0, composed: !0 }));
  }
  toggle(t) {
    const e = new Set(this.collapsed);
    e.delete(t) || e.add(t), this.collapsed = e;
  }
  /** Library row of a snippet; shipped templates cannot be deleted. */
  snippetItem(t) {
    return y`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${t.name}
${t.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(Za, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : y`<span class="del" title=${l("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed && !this.drawer)
      return y`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const t = ib(this.catalog, this.filter), { templates: e, own: s } = ab(this.snippets, this.filter), i = fa("templates", this.collapsed, this.filter);
    return y`
      <div class="top"><label class="search">
        ${ht("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? y`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : y`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? y`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${i ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(i ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${s.length ? y`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || s.length || e.length ? "" : y`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, a]) => y`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${fa(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(tr[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(fa(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => y`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${re(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => re(r.type) && this.emit("yaac-type-open", { id: r.type.slice(js.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(Ya, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${Bo(r.type) ? ky(r.type) : Eh(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                  ${li(r.type) ? y`<button class="doc" title=${l("Documentation of this block (opens a new tab)")} aria-label=${l("Documentation of this block (opens a new tab)")}
                        draggable="false" @click=${(c) => {
          c.stopPropagation(), pp(r.type);
        }}>?</button>` : ""}
                </div>`
      )}`
    )}
      </div>`;
  }
};
Fr.styles = Vt`
    :host { display: flex; flex-direction: column; width: 236px; flex-shrink: 0;
      background: var(--yaac-surface); color: var(--yaac-text);
      border-right: 1px solid var(--yaac-border);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    :host([closed]) { width: 28px; align-items: center; padding: 6px 0; gap: 10px; overflow: hidden; }
    .top { display: flex; align-items: center; gap: 4px; margin: 12px 6px 4px 12px; }
    .search { position: relative; flex: 1; min-width: 0; color: var(--yaac-muted); }
    .fold-btn { height: 24px; min-width: 24px; padding: 0 4px; font-size: 14px; border: none; border-radius: 6px;
      background: transparent; color: var(--yaac-muted); cursor: pointer; }
    .fold-btn:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .vlabel { writing-mode: vertical-rl; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
      color: var(--yaac-muted); cursor: pointer; }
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
    .name { overflow-wrap: anywhere; }
    .type { font-size: 10.5px; color: var(--yaac-muted); overflow-wrap: anywhere; }
    .snipsym { background: var(--yaac-surface-2); color: var(--yaac-text); border: 1px dashed var(--yaac-muted); }
    .snipsym.tpl { border-style: solid; border-color: var(--yaac-accent); }
    .item .del { margin-left: auto; padding: 0 6px; border-radius: 6px; opacity: 0; color: var(--yaac-muted); cursor: pointer; }
    .item:hover .del { opacity: 1; }
    .item .del:hover { color: var(--yaac-error); background: var(--yaac-surface-2); }
    .item .doc { margin-left: auto; flex: 0 0 auto; width: 20px; height: 20px; padding: 0; border: none; border-radius: 50%;
      background: var(--yaac-surface-2); color: var(--yaac-muted); font: 600 12px/20px var(--yaac-font, system-ui, sans-serif);
      text-align: center; cursor: pointer; opacity: 0; }
    .item:hover .doc, .item .doc:focus-visible { opacity: 1; }
    .item .doc:hover { color: var(--yaac-accent); }
    @media (pointer: coarse) { .item .doc { opacity: 1; width: 28px; height: 28px; font-size: 14px; line-height: 28px; } }
    :host([drawer]) .item .doc { opacity: 1; width: 28px; height: 28px; font-size: 14px; line-height: 28px; }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
    :host([drawer]) .item { padding: 9px 6px; cursor: pointer; }
    :host([drawer]) .item .del { opacity: 1; padding: 4px 10px; }
    :host([drawer]) .fold-btn { height: 36px; min-width: 36px; }
    :host([drawer]) h4.fold { padding: 6px 0; }
    @media (pointer: coarse) { input { font-size: 16px; } }
  `;
let ls = Fr;
zn([
  D()
], ls.prototype, "collapsed");
zn([
  j({ attribute: !1 })
], ls.prototype, "catalog");
zn([
  j({ attribute: !1 })
], ls.prototype, "snippets");
zn([
  D()
], ls.prototype, "filter");
zn([
  j({ type: Boolean, reflect: !0 })
], ls.prototype, "closed");
zn([
  j({ type: Boolean, reflect: !0 })
], ls.prototype, "drawer");
Ft("yaac-library", ls);
const rb = ["number", "input_number"], lb = [...rb, "climate", "light", "cover"], cb = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], db = [...cb, "cover"], hb = /* @__PURE__ */ new Set([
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
]), pb = [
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
  "siren",
  "input_button",
  "button",
  "event"
], ub = ["sensor", "number", "input_number", "counter"], fb = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function mb(n) {
  if (Array.isArray(n)) {
    const t = n[0];
    return typeof t == "object" && t !== null && ("datetime" in t || "period_start" in t);
  }
  if (typeof n == "object" && n !== null) {
    const t = Object.keys(n);
    return t.length > 0 && !Number.isNaN(Date.parse(t[0]));
  }
  return !1;
}
function up(n, t, e = "") {
  if (n.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : fb).some((i) => mb(s[i]));
}
function yb(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !up(e, s, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function gb(n, t = "entity_id") {
  var o, a;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = n.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function vb(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return up(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? db : lb).includes(s);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? pb.includes(s) || hb.has(i) : s === "cover" ? "current_position" in (t.attributes ?? {}) || o : ub.includes(s) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function bb(n, t, e = "", s = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const d of Object.keys(n).sort()) {
    const h = n[d];
    if (t && !s && !vb(d, h, t)) continue;
    const p = String(((r = h.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${d} ${p}`.toLowerCase();
    if (o.every((f) => u.includes(f)) && (a.push({ id: d, name: p, state: h.state, unit: String(((c = h.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function xb(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const zs = Vt`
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
  .card { display: flex; flex-direction: column; width: min(520px, calc(100% - 32px)); max-height: calc(100% - 48px - 2 * var(--yaac-sab, 0px));
    border-radius: 16px; background: var(--yaac-surface); box-shadow: 0 24px 64px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
  header { display: flex; align-items: center; gap: 10px; padding: 16px 20px 12px; border-bottom: 1px solid var(--yaac-border); }
  header .badge { padding: 3px 8px; border-radius: 6px; color: #fff; font-size: 12px; font-weight: 600; }
  header h2 { margin: 0; font-size: 16px; font-weight: 650; }
  header .sub { color: var(--yaac-muted); font-size: 12px; }
  header .sub input.id { width: auto; field-sizing: content; min-width: 4ch; height: 20px; padding: 0 4px; margin-left: -5px; border-radius: 5px; font-size: 12px;
    border-color: transparent; background: transparent; color: inherit; cursor: text; user-select: text; }
  header .sub input.id:hover { border-color: var(--yaac-border); }
  header .sub input.id:focus { border-color: var(--yaac-accent); background: var(--yaac-surface-2); color: var(--yaac-text); }
  header .sub input.id.bad { border-color: var(--yaac-error); }
  .body { min-height: 0; padding: 14px 20px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }
  .desc { margin: 0; color: var(--yaac-muted); font-size: 13px; line-height: 1.45; }
  .desc.clamp { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; cursor: pointer; }
  h3 { margin: 6px 0 0; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
    color: var(--yaac-muted); }
  .row { display: grid; grid-template-columns: 130px 1fr; align-items: start; gap: 10px; }
  .row > label { padding-top: 8px; font-size: 13px; font-weight: 550; overflow-wrap: anywhere; }
  .row .unit { color: var(--yaac-muted); font-weight: 400; }
  .tparam { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; font-size: 12px; }
  .tparam input[type=text] { flex: 1 1 10em; }
  .help { margin-top: 4px; font-size: 12px; color: var(--yaac-muted); line-height: 1.35; }
  .program .prow { display: flex; gap: 4px; align-items: center; margin-bottom: 4px; }
  .program .prow input { min-width: 0; }
  .err { margin-top: 4px; font-size: 12px; color: var(--yaac-error); }
  .webhook-url { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .webhook-url code { flex: 1; min-width: 0; padding: 6px 8px; border-radius: 6px; background: var(--yaac-surface-2); font-size: 12px;
    overflow-wrap: anywhere; user-select: all; }
  .webhook-url button { flex: none; height: 30px; padding: 0 10px; }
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
  /* colour mixer (COLOR, RGBWW) */
  .mixer { display: flex; flex-direction: column; gap: 8px; }
  .mix-top { display: flex; align-items: center; gap: 8px; }
  .swatch-big { flex: 0 0 72px; height: 34px; border-radius: 8px; border: 1px solid var(--yaac-border); display: flex;
    align-items: center; justify-content: center; font: 600 11px var(--yaac-font, system-ui, sans-serif); }
  .swatch-big.unknown { border-style: dashed; color: var(--yaac-muted); background: var(--yaac-surface-2); }
  .mix-top input[type="color"] { flex: 0 0 44px; height: 34px; padding: 2px; border-radius: 8px; border: 1px solid var(--yaac-border);
    background: var(--yaac-surface-2); cursor: pointer; }
  .mix-top input[type="color"]:disabled { opacity: 0.45; cursor: default; }
  .mix-top .hex { flex: 1; font-family: ui-monospace, monospace; }
  .mix-rows { display: grid; grid-template-columns: minmax(28px, max-content) 1fr 64px auto; align-items: center; gap: 8px; }
  .mix-row { display: contents; }
  .mix-row > label { font-size: 13px; font-weight: 600; }
  .mix-row input[type="range"] { width: 100%; margin: 0; accent-color: var(--yaac-accent); }
  .mix-row input.ch-R { accent-color: #e53935; }
  .mix-row input.ch-G { accent-color: #43a047; }
  .mix-row input.ch-B { accent-color: #1e88e5; }
  .mix-row input.ch-CW { accent-color: #90b4e8; }
  .mix-row input.ch-WW { accent-color: #f0a830; }
  .mix-row input.ch-BRI { accent-color: #9e9e9e; }
  .mix-row .num { text-align: right; font-variant-numeric: tabular-nums; }
  .mix-row .help { margin: 0; white-space: nowrap; }
  .mix-row .err { grid-column: 2 / -1; margin-top: 0; }
  /* balcony / facade (FACADE) */
  .fac-fields { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 6px 10px; margin-top: 8px; }
  .fac-az { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .fac-az label { font-size: 12px; font-weight: 550; }
  .fac-az input { width: 6em; flex: 0 0 auto; }
  .fac-az .help { margin: 0; flex: 1 1 12em; }
  .fac-win-bar { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
  .fac-win-bar .help { margin: 0; flex: 1; }
  /* collapsible groups (FACADE balcony, CFG settings) */
  details.grp { border: 1px solid var(--yaac-border); border-radius: 10px; padding: 0 10px; }
  details.grp + details.grp { margin-top: 6px; }
  details.grp > summary { cursor: pointer; padding: 7px 0; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; list-style: none; }
  details.grp > summary::-webkit-details-marker { display: none; }
  details.grp > summary::before { content: "▸"; color: var(--yaac-muted); font-size: 11px; transition: transform 0.15s; }
  details.grp[open] > summary::before { transform: rotate(90deg); }
  details.grp > summary .sum { font-weight: 400; font-size: 12px; color: var(--yaac-muted); margin-left: auto; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
  details.grp[open] { padding-bottom: 10px; }
  .dev-badge { font-size: 11px; font-weight: 600; padding: 1px 7px; border-radius: 999px; background: color-mix(in srgb, var(--yaac-accent) 22%, transparent); color: var(--yaac-text); white-space: nowrap; }
  .cfg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 6px 12px; }
  .cfg-field { display: grid; grid-template-columns: minmax(0, 1fr) 6.5em; gap: 2px 8px; align-items: center; min-width: 0; padding: 2px 0 2px 8px; border-left: 3px solid transparent; }
  .cfg-field.set { border-left-color: var(--yaac-accent); }
  .cfg-field.preset { border-left-color: color-mix(in srgb, var(--yaac-accent) 40%, transparent); }
  .cfg-field > label { font-size: 12px; font-family: var(--yaac-mono, ui-monospace, monospace); overflow-wrap: anywhere; }
  .cfg-field > label .unit { color: var(--yaac-muted); font-family: var(--yaac-font, system-ui, sans-serif); }
  .cfg-field input[type="text"] { width: 100%; min-width: 0; box-sizing: border-box; text-align: right; font-variant-numeric: tabular-nums; }
  .cfg-field .help, .cfg-field .err { grid-column: 1 / -1; margin: 0; font-size: 11px; }
  .cfg-preset { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .cfg-preset select { width: auto; flex: 1 1 14em; }
  .fac-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .fac-field > label { font-size: 12px; font-weight: 550; }
  .fac-field .unit { color: var(--yaac-muted); font-weight: 400; }
  .fac-win { display: grid; grid-template-columns: auto minmax(5em, 1.4fr) repeat(4, minmax(3.6em, 1fr)) auto; gap: 4px 6px; align-items: center; }
  .fac-win .hd { font-size: 11px; font-weight: 600; color: var(--yaac-muted); }
  .fac-win .wnum { font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; min-width: 1.4em; }
  .fac-win input { min-width: 0; width: 100%; box-sizing: border-box; }
  .fac-win .err { grid-column: 1 / -1; margin-top: 0; }
  @media (max-width: 600px) {
    .fac-win { grid-template-columns: repeat(4, minmax(0, 1fr)) auto; }
    .fac-win .wname { grid-column: 2 / -1; }
    .fac-win .hd.wname, .fac-win .hd.wnum { display: none; }
  }
  /* Python code block */
  .card.wide { width: min(760px, calc(100% - 32px)); position: relative; }
  .card.wide .body > * { flex-shrink: 0; }
  /* central block: the target table needs room for its columns */
  .card.xwide { width: min(1100px, calc(100% - 32px)); position: relative; }
  .port-add { align-self: flex-start; }
  .port-row { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
  .port-row .pname { flex: 1 1 8em; min-width: 6em; }
  .port-row select { width: auto; flex: 0 0 auto; }
  .port-row .pdef { flex: 1 1 8em; min-width: 5em; }
  .port-row button { padding: 0 10px; }
  .port-row .pdesc { flex-basis: 100%; font-size: 12px; }
  .port-row + .port-row { margin-top: 6px; }
  .port-row .err { flex-basis: 100%; margin-top: 0; }
  .code-bar { display: flex; align-items: center; gap: 8px; }
  .code-bar .grow { flex: 1; }
  .code-bar .ok { font-size: 12px; color: var(--yaac-ok); }
  .code-errors { margin: 0; padding-left: 18px; }
  .code-errors a { color: inherit; font-weight: 600; }
  details.limits summary { cursor: pointer; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--yaac-muted); }
  details.limits[open] { display: flex; flex-direction: column; gap: 8px; }
  details.limits > button { align-self: flex-start; }
  .confirm { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; border-radius: 16px;
    background: color-mix(in srgb, #000 45%, transparent); }
  .confirm-card { width: min(440px, calc(100% - 32px)); padding: 16px 20px 0; border-radius: 14px; background: var(--yaac-surface);
    box-shadow: 0 12px 40px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); font-size: 13px; line-height: 1.45; }
  .confirm-card footer { padding: 12px 0 16px; border: none; }
  /* phones: full-screen sheet above the on-screen keyboard (--yaac-kb, set by the panel), no dragging;
     16 px inputs (smaller ones make iOS zoom into the page on focus) */
  @media (max-width: 600px) {
    :host { align-items: stretch; }
    .card, :host .card { width: 100%; max-width: none; height: calc(100% - var(--yaac-kb, 0px)); max-height: none;
      border-radius: 0; transform: none !important; box-shadow: none; }
    header { cursor: default; padding: 12px 16px 10px; }
    .body { padding: 12px 16px; }
    .row { grid-template-columns: 1fr; gap: 4px; }
    .row > label { padding-top: 0; }
    /* the sheet reaches under the system navigation bar: keep the buttons above it (like the sheet tabs),
       not while the keyboard covers that part anyway */
    footer { flex-wrap: wrap; padding: 10px calc(16px + var(--yaac-sar, 0px)) calc(12px + max(0px, var(--yaac-sab, 0px) - var(--yaac-kb, 0px)))
      calc(16px + var(--yaac-sal, 0px)); }    footer button { height: 40px; }
  }
  @media (pointer: coarse) {
    input[type="text"], input:not([type]), input[type="number"], input[type="search"], select, textarea { font-size: 16px; }
    input[type="text"], select { height: 40px; }
    button { min-height: 36px; }
  }
`, Oc = "yaac-dialog-ghost";
var $b = Object.defineProperty, Pr = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && $b(t, e, i), i;
};
class We extends ce {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Oc) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      var o;
      if (t.target.closest("button") || t.button !== 0 || (o = window.matchMedia) != null && o.call(window, "(max-width: 600px)").matches) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const s = (a) => {
        this.drag && (this.dx = this.drag.dx + a.clientX - this.drag.x, this.dy = this.drag.dy + a.clientY - this.drag.y);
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
    return y`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(Oc, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Pr([
  D()
], We.prototype, "dx");
Pr([
  D()
], We.prototype, "dy");
Pr([
  D()
], We.prototype, "ghost");
var wb = Object.defineProperty, Bn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && wb(t, e, i), i;
};
const Hr = class Hr extends ce {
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
    return bb(this.states, this.entityRole, t, this.all, 100);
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
    return y`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : y`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? y`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, i) => y`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : y`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? y`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Hr.styles = Vt`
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
let cs = Hr;
Bn([
  j()
], cs.prototype, "value");
Bn([
  j({ attribute: !1 })
], cs.prototype, "states");
Bn([
  j({ attribute: !1 })
], cs.prototype, "entityRole");
Bn([
  D()
], cs.prototype, "open");
Bn([
  D()
], cs.prototype, "all");
Bn([
  D()
], cs.prototype, "active");
Ft("yaac-entity-picker", cs);
function kb(n, t, e) {
  const s = [...new Set(n.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return s;
  const o = [], a = [];
  for (const r of s) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var Mb = Object.defineProperty, Fn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Mb(t, e, i), i;
};
const Ur = class Ur extends ce {
  constructor() {
    super(...arguments), this.value = "", this.options = [], this.placeholder = "", this.inputClass = "", this.open = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input");
      if (!t || !e) return;
      const s = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const i = t.getBoundingClientRect();
      t.style.left = `${s.left - i.left}px`, t.style.top = `${s.bottom + 4 - i.top}px`, t.style.minWidth = `${s.width}px`;
    };
  }
  get shown() {
    return kb(this.options, this.value, this.typed);
  }
  emit() {
    this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value } }));
  }
  choose(t) {
    this.value = t, this.open = !1, this.typed = !1, this.emit();
  }
  show() {
    this.typed = !1;
    const t = this.shown.indexOf(this.value.trim());
    this.active = Math.max(0, t), this.open = !0;
  }
  onInput(t) {
    this.value = t.target.value, this.typed = !0, this.open = !0, this.active = 0, this.emit();
  }
  onKey(t) {
    const e = this.shown;
    if (t.key === "ArrowDown" || t.key === "ArrowUp") {
      if (t.preventDefault(), !this.open) return this.show();
      this.active = Math.max(0, Math.min(e.length - 1, this.active + (t.key === "ArrowDown" ? 1 : -1)));
    } else t.key === "Enter" && this.open && e[this.active] !== void 0 ? (t.preventDefault(), t.stopPropagation(), this.choose(e[this.active])) : t.key === "Escape" && this.open && (t.stopPropagation(), this.open = !1);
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
  /** Option text with the query part in bold. */
  label(t) {
    const e = this.typed ? this.value.trim() : "", s = e ? t.toLocaleLowerCase().indexOf(e.toLocaleLowerCase()) : -1;
    return s < 0 ? t : y`${t.slice(0, s)}<b>${t.slice(s, s + e.length)}</b>${t.slice(s + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return y`
      <div class="field">
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" spellcheck="false"
          class=${this.inputClass} .value=${this.value} placeholder=${this.placeholder}
          @focus=${() => this.show()} @click=${() => !this.open && this.show()}
          @blur=${() => setTimeout(() => this.open = !1, 150)}
          @input=${this.onInput} @keydown=${this.onKey} />
        <button class="caret" type="button" tabindex="-1" title=${l("Show suggestions")}
          @pointerdown=${(e) => e.preventDefault()}
          @click=${() => {
      var e;
      this.open ? this.open = !1 : ((e = this.renderRoot.querySelector("input")) == null || e.focus(), this.show());
    }}>▼</button>
      </div>
      ${this.open ? y`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, s) => y`<div class="opt ${s === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : y`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
Ur.styles = Vt`
    :host { display: block; position: relative; }
    .field { position: relative; }
    input { box-sizing: border-box; width: 100%; height: 34px; padding: 0 30px 0 10px; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
    input:focus { border-color: var(--yaac-accent); }
    input.bad { border-color: var(--yaac-error); }
    .caret { position: absolute; right: 4px; top: 4px; width: 26px; height: 26px; border: 0; border-radius: 6px;
      background: transparent; color: var(--yaac-muted); cursor: pointer; font-size: 11px; }
    .caret:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .list { position: fixed; left: 0; top: 0; z-index: 20; width: max-content; max-height: 260px; overflow: auto; padding: 4px;
      border-radius: 10px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .opt { padding: 7px 10px; border-radius: 7px; cursor: pointer; font-size: 13px; white-space: nowrap; }
    .opt.active, .opt:hover { background: var(--yaac-surface-hover); }
    .opt.cur { color: var(--yaac-accent); font-weight: 600; }
    .opt b { font-weight: 700; }
    .empty { padding: 8px 10px; font-size: 12.5px; color: var(--yaac-muted); }
  `;
let ds = Ur;
Fn([
  j()
], ds.prototype, "value");
Fn([
  j({ attribute: !1 })
], ds.prototype, "options");
Fn([
  j()
], ds.prototype, "placeholder");
Fn([
  j()
], ds.prototype, "inputClass");
Fn([
  D()
], ds.prototype, "open");
Fn([
  D()
], ds.prototype, "active");
Ft("yaac-combo", ds);
var Sb = Object.defineProperty, Lr = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Sb(t, e, i), i;
};
const Ge = 460, es = 230, _e = 44, vs = 12, Vs = 10, Ks = 26, Wr = class Wr extends ce {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return y`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = My(t, this.live), s = (u) => _e + (u - e.xmin) / (e.xmax - e.xmin) * (Ge - _e - vs), i = (u) => Vs + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (es - Vs - Ks), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${s(u)},${i(io(t, u))}`).join(" "), r = (u) => Xs(u, "REAL"), c = (u, f, x) => {
      const m = x.length * 6.2 + 10, b = Math.min(Math.max(u + 8, _e), Ge - vs - m), g = Math.max(f - 22, Vs);
      return R`<g class="lbl"><rect x=${b} y=${g} width=${m} height="17" rx="5"></rect><text x=${b + 5} y=${g + 12.5}>${x}</text></g>`;
    }, d = this.hoverX, h = d === null ? null : io(t, d), p = this.live === void 0 ? null : io(t, this.live);
    return y`<svg viewBox="0 0 ${Ge} ${es}"
      @pointermove=${(u) => {
      const f = u.currentTarget.getBoundingClientRect(), x = (u.clientX - f.left) / f.width * Ge;
      this.hoverX = x < _e || x > Ge - vs ? null : e.xmin + (x - _e) / (Ge - _e - vs) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${yi(e.xmin, e.xmax, 6).map((u) => R`<line class="grid" x1=${s(u)} x2=${s(u)} y1=${Vs} y2=${es - Ks}></line>
        <text class="tick" x=${s(u)} y=${es - Ks + 14} text-anchor="middle">${r(u)}</text>`)}
      ${yi(e.ymin, e.ymax, 5).map((u) => R`<line class="grid" x1=${_e} x2=${Ge - vs} y1=${i(u)} y2=${i(u)}></line>
        <text class="tick" x=${_e - 5} y=${i(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${_e} x2=${Ge - vs} y1=${es - Ks} y2=${es - Ks}></line>
      <line class="axis" x1=${_e} x2=${_e} y1=${Vs} y2=${es - Ks}></line>
      <text class="tick" x=${Ge - vs} y=${es - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Vs + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? R`<circle class="live" cx=${s(this.live)} cy=${i(p)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(s(this.live), i(p), `IN ${r(this.live)} → ${r(p)}`) : ""}` : ""}
      ${d !== null && h !== null ? R`<line class="cross" x1=${s(d)} x2=${s(d)} y1=${Vs} y2=${es - Ks}></line>
            <line class="cross" x1=${_e} x2=${Ge - vs} y1=${i(h)} y2=${i(h)}></line>
            <circle class="hit" cx=${s(d)} cy=${i(h)} r="3.5"></circle>
            ${c(s(d), i(h), `${r(d)} → ${r(h)}`)}` : ""}
    </svg>`;
  }
};
Wr.styles = Vt`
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
let Dn = Wr;
Lr([
  j({ attribute: !1 })
], Dn.prototype, "cfg");
Lr([
  j({ attribute: !1 })
], Dn.prototype, "live");
Lr([
  D()
], Dn.prototype, "hoverX");
Ft("yaac-scale-chart", Dn);
var _b = Object.defineProperty, Qe = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && _b(t, e, i), i;
};
const at = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, Vr = class Vr extends ce {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.pull = !0, this.snap = !0, this.drag = null, this.picked = null, this.editing = !1, this.shownActive = null, this.shownPick = null;
  }
  /** Set a new value and tell the parent (the dialog keeps the undo history, see model/dialog-history.ts). */
  emit(t) {
    const e = Lh(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  /** A drag / text edit starts or ends: the dialog records the whole edit as one undo step. */
  edit(t) {
    !t && !this.editing || (this.editing = t, this.dispatchEvent(new CustomEvent(t ? "edit-begin" : "edit-end", { bubbles: !0, composed: !0 })));
  }
  rows() {
    return kr(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const s = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - s.left) / s.width * at.w, sy: (t.clientY - s.top) / s.height * at.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? ec(t, this.outside === "extrapolate", this.live, this.yRange);
  }
  onDown(t, e, s) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    Ee(i).unsorted && this.emit(Js(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.edit(!0), this.drag = { i: e, view: s, start: Ee(i).points ?? [] }, this.picked = e;
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), s = Ee(e).points;
    if (!s) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = ic(s, this.drag.i, nc(a, at, i, o), Bi(a, this.ySnap), this.snap);
    this.emit(this.moved(e, this.drag.i, r, this.drag.start.length === s.length ? this.drag.start : s));
  }
  /** The whole drag is one undo step. */
  onUp() {
    this.drag = null, this.edit(!1);
  }
  /** Double click on the plot: new point there (on the snap raster). */
  onDbl(t, e) {
    if (t.target.closest(".pt")) return;
    const { sx: s, sy: i } = this.local(t);
    if (s < at.left || s > at.w - at.right || i < at.top || i > at.h - at.bottom) return;
    const o = nc(e, at, s, i), a = Bi(e, this.ySnap), r = this.snap ? 1 : 0.01, c = Oy(this.rows(), { x: ks(o.x, a.x * r), y: ks(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, s, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.picked = null, this.emit(ac(Js(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = Bi(i, this.ySnap), c = t.shiftKey ? 5 : 1, d = { x: s[e].x + a[0] * r.x * c, y: s[e].y + a[1] * r.y * c };
    this.emit(this.moved(Js(this.rows()), e, ic(s, e, d, r, !0), s));
  }
  /** Rows with point ``i`` moved to ``p``; with ``follow`` on, the neighbours of ``start`` pulled along. */
  moved(t, e, s, i) {
    return !this.follow || !this.pull || i.length !== t.length ? oc(t, e, s) : _y(i, e, s, this.follow).reduce((o, a, r) => r === e || a.y !== i[r].y ? oc(o, r, a) : o, t);
  }
  renderPlot(t) {
    const e = this.view(t), s = this.outside === "extrapolate", i = (g) => Sy(e, at, g), o = (g) => Xs(g, "REAL"), a = (g) => i({ x: g, y: vi(t, g, s) }), r = (g) => g.map((v) => `${v.x},${v.y}`).join(" "), c = t[0], d = t[t.length - 1], h = (g, v, $) => {
      const A = $.length * 6.2 + 10, w = Math.min(Math.max(g + 8, at.left), at.w - at.right - A), S = Math.max(v - 24, at.top);
      return R`<g class="lbl" pointer-events="none"><rect x=${w} y=${S} width=${A} height="17" rx="5"></rect><text x=${w + 5} y=${S + 12.5}>${$}</text></g>`;
    }, p = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, u = p === null ? null : vi(t, p, s), f = this.drag, x = this.active(t), m = new Set(this.liveRows(t)), b = [...m].sort((g, v) => g - v).map((g) => i(t[g]));
    return y`<svg viewBox="0 0 ${at.w} ${at.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(g) => this.onMove(g)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(g) => this.onDbl(g, e)}>
      ${yi(e.xmin, e.xmax, 6).map((g) => {
      const v = i({ x: g, y: e.ymin });
      return R`<line class="grid" x1=${v.x} x2=${v.x} y1=${at.top} y2=${at.h - at.bottom}></line>
          <text class="tick" x=${v.x} y=${at.h - at.bottom + 14} text-anchor="middle">${o(g)}</text>`;
    })}
      ${yi(e.ymin, e.ymax, 5).map((g) => {
      const v = i({ x: e.xmin, y: g });
      return R`<line class="grid" x1=${at.left} x2=${at.w - at.right} y1=${v.y} y2=${v.y}></line>
          <text class="tick" x=${at.left - 5} y=${v.y + 3.5} text-anchor="end">${o(g)}</text>`;
    })}
      <line class="axis" x1=${at.left} x2=${at.w - at.right} y1=${at.h - at.bottom} y2=${at.h - at.bottom}></line>
      <line class="axis" x1=${at.left} x2=${at.left} y1=${at.top} y2=${at.h - at.bottom}></line>
      <text class="tick" x=${at.w - at.right - 2} y=${at.h - at.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${at.top + 8}>OUT</text>
      ${p !== null && u !== null ? R`<line class="cross" x1=${a(p).x} x2=${a(p).x} y1=${at.top} y2=${at.h - at.bottom} pointer-events="none"></line>
            <line class="cross" x1=${at.left} x2=${at.w - at.right} y1=${a(p).y} y2=${a(p).y} pointer-events="none"></line>` : ""}
      ${b.length === 2 ? R`<polyline class="seg" points=${r(b)} pointer-events="none"></polyline>` : ""}
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(d), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((g, v) => {
      const $ = i(g);
      return R`<g class="pt ${(f == null ? void 0 : f.i) === v ? "on" : ""} ${x === v ? "act" : ""} ${m.has(v) ? "lv" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: v + 1 })}
            aria-valuetext=${`${o(g.x)} → ${o(g.y)}`}
            @pointerdown=${(A) => this.onDown(A, v, e)} @keydown=${(A) => this.onKey(A, v, t, e)}
            @focus=${() => this.picked = v}>
          <circle class="hit" cx=${$.x} cy=${$.y} r="13"></circle>
          <circle class="dot" cx=${$.x} cy=${$.y} r=${x === v || m.has(v) ? 6 : 4.5}></circle>
          <title>${o(g.x)} → ${o(g.y)}</title></g>`;
    })}
      ${p !== null && u !== null ? R`<circle class="live" cx=${a(p).x} cy=${a(p).y} r="5.5" pointer-events="none"></circle>
            ${f ? "" : h(a(p).x, a(p).y, `IN ${o(p)} → ${o(u)}`)}` : ""}
      ${f && t[f.i] ? h(i(t[f.i]).x, i(t[f.i]).y, `${o(t[f.i].x)} → ${o(t[f.i].y)}`) : ""}
    </svg>`;
  }
  /** Index of the picked point in the sorted points (null while the rows are unsorted). */
  active(t) {
    return Ee(this.rows()).unsorted || this.picked === null || this.picked < 0 || this.picked >= t.length ? null : this.picked;
  }
  /** Points that make the output at the current input (none while the rows are unsorted). */
  liveRows(t) {
    return Ee(this.rows()).unsorted ? [] : Ay(t, this.live);
  }
  updated(t) {
    super.updated(t);
    const e = Ee(this.rows()).points, s = e ? this.active(e) : null, i = s ?? (e ? this.liveRows(e)[0] ?? null : null);
    if (s !== this.shownPick && (this.shownPick = s, this.dispatchEvent(new CustomEvent("active", { detail: { index: s, x: s === null || !e ? null : e[s].x } }))), i === this.shownActive) return;
    this.shownActive = i;
    const o = this.renderRoot.querySelector(".rows"), a = (o == null ? void 0 : o.querySelector(".prow.act")) ?? (o == null ? void 0 : o.querySelector(".prow.lv"));
    if (!o || !a) return;
    const r = a.offsetTop - o.offsetTop;
    r < o.scrollTop ? o.scrollTop = r : r + a.offsetHeight > o.scrollTop + o.clientHeight && (o.scrollTop = r + a.offsetHeight - o.clientHeight);
  }
  renderTable(t, e) {
    const s = (h, p, u) => {
      this.edit(!0), this.emit(t.map((f, x) => x === h ? { ...f, [p]: u } : f));
    }, i = () => {
      this.emit(Js(this.rows())), this.edit(!1);
    }, o = (h, p) => {
      const u = e.get(h) === p || e.get(h) === "dup" && p === "x";
      return y`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${u ? "bad" : ""}
        aria-label=${`${p} ${h + 1}`} .value=${t[h][p]} @focus=${() => this.picked = h}
        @input=${(f) => s(h, p, f.target.value)}
        @change=${i} />`;
    }, a = Ey(t, this.stepsFor(t)), r = Ee(t).points, c = r ? this.active(r) : null, d = new Set(r ? this.liveRows(r) : []);
    return y`<div class="table">
      <div class="head" title=${l("Green: the points that make the current output; accent: the picked point")}><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (h, p) => y`<div class="prow ${c === p ? "act" : ""} ${d.has(p) ? "lv" : ""}">
            <span class="n">${p + 1}</span>${o(p, "x")}${o(p, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= ko}
              @click=${() => {
        this.picked = null, this.emit(ac(t, p));
      }}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!a} @click=${() => a && this.emit(a)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${gi}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(h) => this.snap = h.target.checked} />${l("Snap")}</label>
        ${this.follow ? y`<label title=${this.follow === "left" ? l("Raising a point lifts the points left of it, lowering drops the points right of it") : l("Raising a point lifts the points right of it, lowering drops the points left of it")}><input type="checkbox" .checked=${this.pull} @change=${(h) => this.pull = h.target.checked} />${l("Pull neighbours along")}</label>` : ""}
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = Ee(t).points;
    return e ? Bi(ec(e, this.outside === "extrapolate", void 0, this.yRange), this.ySnap) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = Ee(t);
    return y`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : y`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? y`<div class="err">${e.error}</div>` : E}`;
  }
};
Vr.styles = Vt`
    :host { display: block; }
    .wrap { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; }
    svg { flex: 1 1 300px; min-width: 0; width: 100%; height: auto; display: block; border-radius: 10px; background: var(--yaac-surface-2); touch-action: none; user-select: none; -webkit-user-select: none; }
    .grid { stroke: var(--yaac-border); stroke-width: 1; }
    .axis { stroke: var(--yaac-muted); stroke-width: 1.2; }
    .tick { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .curve { fill: none; stroke: var(--yaac-real); stroke-width: 2.4; stroke-linejoin: round; }
    .outer { fill: none; stroke: var(--yaac-real); stroke-width: 1.6; stroke-dasharray: 5 4; opacity: 0.7; }
    .pt { cursor: grab; outline: none; }
    .pt .hit { fill: transparent; }
    .pt .dot { fill: var(--yaac-surface); stroke: var(--yaac-real); stroke-width: 2; }
    .pt:hover .dot, .pt:focus-visible .dot, .pt.on .dot { fill: var(--yaac-real); }
    .pt:focus-visible .hit { stroke: var(--yaac-accent); stroke-width: 1.5; }
    .live { fill: var(--yaac-ok); stroke: #fff; stroke-width: 1.5; }
    .pt.act .dot { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .cross { stroke: var(--yaac-ok); stroke-width: 1; stroke-dasharray: 4 3; }
    .seg { fill: none; stroke: var(--yaac-ok); stroke-width: 4; stroke-linecap: round; opacity: 0.55; }
    .pt.lv .dot { stroke: var(--yaac-ok); }
    .prow.lv .n { color: var(--yaac-ok); font-weight: 700; }
    .prow.lv input[type="text"] { border-color: var(--yaac-ok); }
    .prow.act input[type="text"] { border-color: var(--yaac-accent); box-shadow: 0 0 0 1px var(--yaac-accent); }
    .prow.act .n { color: var(--yaac-accent); font-weight: 700; }
    .lbl rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .lbl text { fill: var(--yaac-text); font: 600 11px var(--yaac-font, system-ui, sans-serif); }
    .table { flex: 1 0 170px; max-width: 240px; display: flex; flex-direction: column; gap: 4px; }
    .head, .prow { display: grid; grid-template-columns: 1.4em 1fr 1fr 28px; gap: 4px; align-items: center; }
    .head { font-size: 11px; color: var(--yaac-muted); font-weight: 600; }
    .rows { display: flex; flex-direction: column; gap: 4px; max-height: 236px; overflow-y: auto; padding-right: 2px; }
    .n { font-size: 11px; color: var(--yaac-muted); text-align: right; }
    input[type="text"] { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input.bad { border-color: var(--yaac-error); }
    button { height: 28px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    .tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; }
    .tools label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
    .tools input { accent-color: var(--yaac-accent); margin: 0; }
    .err { font-size: 12px; color: var(--yaac-error); }
    .none { padding: 12px; color: var(--yaac-muted); font-size: 12px; }
    @media (pointer: coarse) {
      input[type="text"], button { height: 36px; }
      .head, .prow { grid-template-columns: 1.4em 1fr 1fr 36px; }
    }
  `;
let ke = Vr;
Qe([
  j()
], ke.prototype, "value");
Qe([
  j()
], ke.prototype, "outside");
Qe([
  j({ attribute: !1 })
], ke.prototype, "live");
Qe([
  j({ attribute: !1 })
], ke.prototype, "yRange");
Qe([
  j({ attribute: !1 })
], ke.prototype, "ySnap");
Qe([
  j()
], ke.prototype, "follow");
Qe([
  D()
], ke.prototype, "pull");
Qe([
  D()
], ke.prototype, "snap");
Qe([
  D()
], ke.prototype, "drag");
Qe([
  j({ attribute: !1 })
], ke.prototype, "picked");
Ft("yaac-curve-editor", ke);
function Tc() {
  return { past: [], future: [] };
}
function Eb(n, t, e) {
  return t === e ? n : { past: [...n.past, t].slice(-100), future: [] };
}
const fp = (n) => n.past.length > 0, mp = (n) => n.future.length > 0;
function Ob(n, t) {
  if (!fp(n)) return { history: n, value: null };
  const e = n.past[n.past.length - 1];
  return { history: { past: n.past.slice(0, -1), future: [...n.future, t].slice(-100) }, value: e };
}
function Tb(n, t) {
  if (!mp(n)) return { history: n, value: null };
  const e = n.future[n.future.length - 1];
  return { history: { past: [...n.past, t].slice(-100), future: n.future.slice(0, -1) }, value: e };
}
function Ab(n) {
  if (!(n.ctrlKey || n.metaKey) || n.altKey) return null;
  const t = n.key.toLowerCase();
  return t === "z" ? n.shiftKey ? "redo" : "undo" : t === "y" && !n.shiftKey ? "redo" : null;
}
class Cb {
  constructor(t) {
    this.history = Tc(), this.editing = !1, this.committed = t;
  }
  /** Start over with ``snapshot`` as the base (dialog opened). */
  reset(t) {
    this.history = Tc(), this.committed = t, this.editing = !1;
  }
  /** A running edit starts: changes are held back until ``end``. */
  begin() {
    this.editing = !0;
  }
  /** The state is now ``snapshot``; recorded as one step unless an edit is running. */
  change(t) {
    this.editing || t === this.committed || (this.history = Eb(this.history, this.committed, t), this.committed = t);
  }
  /** The running edit is done. */
  end(t) {
    this.editing = !1, this.change(t);
  }
  /** A change not made by the user (async load): accepted without a step when nothing else is pending. */
  adopt(t, e) {
    this.committed === t && (this.committed = e);
  }
  /** Previous snapshot to show, or null. Closes a running edit first. */
  undo(t) {
    this.end(t);
    const e = Ob(this.history, t);
    return e.value === null ? null : (this.history = e.history, this.committed = e.value, e.value);
  }
  redo(t) {
    this.end(t);
    const e = Tb(this.history, t);
    return e.value === null ? null : (this.history = e.history, this.committed = e.value, e.value);
  }
}
var Nb = Object.defineProperty, Hn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Nb(t, e, i), i;
};
const Kr = class Kr extends ce {
  constructor() {
    super(...arguments), this.blinds = "", this.texts = "", this.profiles = "", this.drafts = {};
  }
  rows() {
    const t = Mo(this.blinds);
    if (!t.ok) return null;
    if (t.rows.length || this.blinds.trim()) return t.rows;
    const e = Mo(JSON.stringify(this.fallback ?? []));
    return e.ok ? e.rows : [];
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent("change", { detail: { key: t, value: JSON.stringify(e) }, bubbles: !0, composed: !0 }));
  }
  putBlinds(t) {
    this.emit("blinds", lg(t));
  }
  putTexts(t) {
    this.emit("texts", kg(t));
  }
  onOverride(t, e, s) {
    const i = fg(s), o = { ...this.drafts };
    i.ok ? (delete o[e], this.drafts = o, this.putBlinds(Yn(t, e, { override: i.value }))) : (o[e] = s, this.drafts = o);
  }
  renderBlinds(t) {
    const e = cg(t), s = qh(t), i = (o) => o.target.value;
    return y`<div class="grid">
        <span></span><span class="head">${l("Name")}</span><span class="head">${l("Window")}</span><span class="head">${l("Door")}</span><span class="head" title=${l("Fills the own settings with the values of a window type")}>${l("Window type")}</span><span class="head">${l("Own settings (JSON)")}</span><span></span>
        ${t.map((o, a) => {
      const r = this.drafts[a], c = Number.isInteger(o.window) && o.window >= 0;
      return y`<span class="n">${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e.has(a) ? "bad" : ""} .value=${o.name} aria-label=${l("Name")}
              @change=${(d) => this.putBlinds(Yn(t, a, { name: i(d).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "" : "bad"} .value=${String(o.window)} aria-label=${l("Window")}
              title=${l("Window number in the facade block, 0 = no glass geometry")}
              @change=${(d) => {
        const h = mg(i(d));
        this.putBlinds(Yn(t, a, { window: Number.isNaN(h) ? -1 : h }));
      }} />
            <input type="checkbox" .checked=${o.door} aria-label=${l("Door")} title=${l("The door input blocks this blind")}
              @change=${(d) => this.putBlinds(Yn(t, a, { door: d.target.checked }))} />
            <select aria-label=${l("Window type")} title=${l("Fills the own settings with the values of a window type")}
              @change=${(d) => {
        const h = d.target.value;
        h && this.putBlinds(Yn(t, a, { override: ug(o, this.schema, h).override }));
      }}>
              <option value="" ?selected=${pc(o, this.schema) === ""}>${l("Choose…")}</option>
              ${Gh(this.schema).map(({ name: d, title: h }) => y`<option value=${d} ?selected=${pc(o, this.schema) === d}>${h}</option>`)}
            </select>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class=${r !== void 0 ? "bad" : ""} placeholder='{"pos_shade": 20}'
              .value=${r ?? (o.override ? JSON.stringify(o.override) : "")} aria-label=${l("Own settings (JSON)")}
              @input=${(d) => this.onOverride(t, a, i(d))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putBlinds(hc(t, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === t.length - 1} @click=${() => this.putBlinds(hc(t, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} ?disabled=${t.length <= 1} @click=${() => this.putBlinds(hg(t, a))}>✕</button>
            </span>`;
    })}
      </div>
      ${Object.keys(this.drafts).length ? y`<div class="err">${l("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : E}
      ${s.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${t.length >= $i} @click=${() => this.putBlinds(dg(t))}>+ ${l("Blind")}</button>
        <span>${t.length} / ${$i}</span></div>`;
  }
  putProfiles(t) {
    this.emit("profiles", yg(t));
  }
  renderSetting(t, e, s) {
    var h, p;
    const i = t[e], o = i.set[s], a = (h = this.schema) == null ? void 0 : h.fields[s], r = Xh(this.schema, s, o) !== void 0, c = (u) => this.putProfiles(Zn(t, e, { set: $g(i, s, u).set })), d = typeof (a == null ? void 0 : a.default) == "boolean" ? y`<input type="checkbox" .checked=${o === !0} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.checked })} />` : (p = a == null ? void 0 : a.options) != null && p.length ? y`<select class=${r ? "bad" : ""} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.value })}>
              ${a.options.map((u) => y`<option value=${u} ?selected=${u === o}>${u}</option>`)}
            </select>` : y`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""} .value=${o === null ? "" : String(o)} aria-label=${l("Value")}
              title=${(a == null ? void 0 : a.unit) ?? ""}
              @change=${(u) => {
      const f = wg(this.schema, s, u.target.value);
      f.ok && c({ value: f.value });
    }} />`;
    return y`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${a || !this.schema ? "" : "bad"} .value=${s} aria-label=${l("Setting")}
        @change=${(u) => c({ key: u.target.value.trim() })} />
      ${d}
      <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Zn(t, e, xg(i, s)))}>✕</button>
    </div>`;
  }
  renderProfiles() {
    var i;
    const t = Jh(this.profiles);
    if (!t.ok) return y`<div class="err">${l("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const e = t.rows, s = Yh(e, this.schema);
    return y`${e.length ? E : y`<div class="none">${l("No profiles: only the base settings apply.")}</div>`}
      ${e.map(
      (o, a) => y`<div class="prof">
          <div class="phead">
            <span class="n" title=${l("Profile index (input profile)")}>${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${o.name} aria-label=${l("Name")}
              @change=${(r) => this.putProfiles(Zn(e, a, { name: r.target.value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(o.max_h)} aria-label=${l("Max. hours")}
              title=${l("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(r) => this.putProfiles(Zn(e, a, { max_h: Number(r.target.value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putProfiles(fc(e, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === e.length - 1} @click=${() => this.putProfiles(fc(e, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(vg(e, a))}>✕</button>
            </span>
          </div>
          ${Object.keys(o.set).map((r) => this.renderSetting(e, a, r))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(Zn(e, a, bg(o, this.schema)))}>+ ${l("Setting")}</button></div>
        </div>`
    )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(((i = this.schema) == null ? void 0 : i.fields) ?? {}).map((o) => y`<option value=${o}></option>`)}</datalist>
      ${s.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${e.length >= wi} @click=${() => this.putProfiles(gg(e))}>+ ${l("Profile")}</button>
        <span>${e.length} / ${wi}</span></div>`;
  }
  renderTexts() {
    const t = Zh(this.texts);
    if (!t.ok) return y`<div class="none">${l("The texts are not valid; fix them in the field below.")}</div>`;
    const e = t.rows, s = Qh(e);
    return y`${e.length ? E : y`<div class="none">${l("No own texts: the built-in texts of the language are used.")}</div>`}
      ${e.map(
      (i, o) => y`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${So.includes(i.key) ? "" : "bad"} .value=${i.key}
            @change=${(a) => this.putTexts(mc(e, o, { key: a.target.value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${i.value} placeholder=${l("Text (placeholders in curly braces are filled in)")}
            @change=${(a) => this.putTexts(mc(e, o, { value: a.target.value }))} />
          <button type="button" title=${l("Delete row")} @click=${() => this.putTexts(Sg(e, o))}>✕</button>
        </div>`
    )}
      <datalist id="yaac-blind-text-keys">${So.map((i) => y`<option value=${i}></option>`)}</datalist>
      ${s.map((i) => y`<div class="err">${i}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(Mg(e))}>+ ${l("Text")}</button></div>`;
  }
  render() {
    const t = this.rows();
    return y`${t ? this.renderBlinds(t) : y`<div class="err">${l("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${l("Profiles")}</h4>${this.renderProfiles()}
      <h4>${l("Own texts")}</h4>${this.renderTexts()}`;
  }
};
Kr.styles = Vt`
    :host { display: block; }
    .grid { display: grid; grid-template-columns: 1.4em minmax(7em, 1fr) 5em 3.6em minmax(7em, 1fr) minmax(8em, 1.4fr) auto; gap: 4px; align-items: center; }
    .head { font-size: 11px; color: var(--yaac-muted); font-weight: 600; }
    .n { font-size: 11px; color: var(--yaac-muted); text-align: right; }
    input[type="text"] { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input.bad { border-color: var(--yaac-error); }
    select { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 12px var(--yaac-font, system-ui, sans-serif); }
    input[type="checkbox"] { accent-color: var(--yaac-accent); margin: 0 auto; }
    button { height: 28px; min-width: 28px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    .acts { display: flex; gap: 2px; }
    .tools { margin-top: 6px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; color: var(--yaac-muted); }
    .err { font-size: 12px; color: var(--yaac-error); margin-top: 4px; }
    h4 { margin: 14px 0 6px; font-size: 13px; }
    .trow { display: grid; grid-template-columns: minmax(8em, 12em) 1fr 28px; gap: 4px; align-items: center; margin-bottom: 4px; }
    .prof { border: 1px solid var(--yaac-border); border-radius: 8px; padding: 6px; margin-bottom: 6px; }
    .phead { display: grid; grid-template-columns: 1.4em minmax(7em, 1fr) 5em auto; gap: 4px; align-items: center; margin-bottom: 4px; }
    .srow { display: grid; grid-template-columns: minmax(8em, 1fr) minmax(6em, 1fr) 28px; gap: 4px; align-items: center; margin: 0 0 3px 1.4em; }
    .none { padding: 6px 0; color: var(--yaac-muted); font-size: 12px; }
  `;
let hs = Kr;
Hn([
  j()
], hs.prototype, "blinds");
Hn([
  j()
], hs.prototype, "texts");
Hn([
  j()
], hs.prototype, "profiles");
Hn([
  j({ attribute: !1 })
], hs.prototype, "schema");
Hn([
  j({ attribute: !1 })
], hs.prototype, "fallback");
Hn([
  D()
], hs.prototype, "drafts");
Ft("yaac-blinds-editor", hs);
var Pb = Object.defineProperty, Ve = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Pb(t, e, i), i;
};
const qr = class qr extends ce {
  constructor() {
    super(...arguments), this.entityId = "", this.quick = [], this.events = [], this.features = { create: !1, update: !1, delete: !1 }, this.loading = !1, this.error = "", this.form = null, this.problems = [], this.saving = !1, this.deleting = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.reload();
  }
  updated(t) {
    t.has("entityId") && t.get("entityId") !== void 0 && this.reload();
  }
  /** Load the events of the next 60 days. */
  async reload() {
    if (!(!this.api || !this.entityId)) {
      this.loading = !0, this.error = "";
      try {
        const t = Vv(/* @__PURE__ */ new Date()), e = await this.api.calendarEvents(this.entityId, t.start, t.end);
        this.events = e.events, this.features = e.features;
      } catch (t) {
        this.events = [], this.error = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  async run(t) {
    this.error = "";
    try {
      return await t(), await this.reload(), !0;
    } catch (e) {
      return this.error = e instanceof Error ? e.message : String(e), !1;
    }
  }
  async save() {
    const t = this.form;
    if (!t || !this.api || (this.problems = Jv(t), this.problems.length)) return;
    this.saving = !0;
    const e = this.api, s = await this.run(() => t.uid ? e.calendarUpdate(this.entityId, t.uid, Ec(t)) : e.calendarCreate(this.entityId, Ec(t)));
    this.saving = !1, s && (this.form = null);
  }
  async removeEvent(t) {
    if (!t.uid || !this.api) return;
    const e = this.api, s = t.uid;
    this.deleting = null, await this.run(() => e.calendarDelete(this.entityId, s));
  }
  edit(t) {
    this.form && (this.form = { ...this.form, ...t });
  }
  render() {
    return this.entityId ? y`<div class="bar">
        <span class="grow">${l("Next {n} days", { n: dp })}</span>
        <button type="button" @click=${() => void this.reload()} ?disabled=${this.loading}>${l("Refresh")}</button>
        <button type="button" class="primary" ?disabled=${!this.features.create || this.form !== null} title=${this.features.create ? "" : l("This calendar cannot create events.")}
          @click=${() => {
      this.form = Kv(/* @__PURE__ */ new Date()), this.problems = [];
    }}>${l("Add event")}</button>
      </div>
      ${this.error ? y`<div class="err">${this.error}</div>` : E}
      ${this.renderList()} ${this.form ? this.renderForm(this.form) : E}` : y`<div class="muted">${l("Choose a calendar first.")}</div>`;
  }
  renderList() {
    return this.loading && !this.events.length ? y`<div class="muted">${l("Loading…")}</div>` : this.events.length ? y`<div class="list">
      ${Yv(this.events).map(
      (t) => y`<div class="day">${Qa(t.day)}</div>
          ${t.events.map((e) => this.renderEvent(e))}`
    )}
    </div>` : y`<div class="muted">${this.error ? "" : l("No events in this period.")}</div>`;
  }
  renderEvent(t) {
    const e = Xv(t, this.features), s = e === null && this.features.update, i = e === null && this.features.delete;
    return y`<div class="ev">
      <span class="span">${Zv(t)}</span>
      <span class="title" title=${t.description || t.summary}>${t.summary}</span>
      ${e ? y`<span class="ro">${e}</span>` : E}
      ${this.deleting === t.uid && t.uid ? y`<button type="button" class="danger" @click=${() => void this.removeEvent(t)}>${l("Delete?")}</button>
            <button type="button" @click=${() => this.deleting = null}>${l("Cancel")}</button>` : y`<button type="button" ?disabled=${!s} @click=${() => {
      this.form = qv(t), this.problems = [];
    }}>${l("Edit")}</button>
            <button type="button" class="danger" ?disabled=${!i} @click=${() => this.deleting = t.uid}>${l("Delete")}</button>`}
    </div>`;
  }
  renderForm(t) {
    return y`<div class="form">
      <label>${l("Title")}</label>
      <input type="text" .value=${t.summary} @input=${(e) => this.edit({ summary: e.target.value })} />
      ${this.quick.length ? y`<span></span>
            <div class="picks">${this.quick.map((e) => y`<button type="button" @click=${() => this.edit({ summary: e })}>${e}</button>`)}</div>` : E}
      <label>${l("All day")}</label>
      <input type="checkbox" .checked=${t.allDay} @change=${(e) => {
      this.form = Gv(t, e.target.checked);
    }} />
      <label>${l("Start")}</label>
      <div class="row">
        <input type="date" .value=${t.startDate} @input=${(e) => this.edit({ startDate: e.target.value })} />
        ${t.allDay ? E : y`<input type="time" .value=${t.startTime} @input=${(e) => this.edit({ startTime: e.target.value })} />`}
      </div>
      <label>${t.allDay ? l("Last day") : l("End")}</label>
      <div class="row">
        <input type="date" .value=${t.endDate} @input=${(e) => this.edit({ endDate: e.target.value })} />
        ${t.allDay ? E : y`<input type="time" .value=${t.endTime} @input=${(e) => this.edit({ endTime: e.target.value })} />`}
      </div>
      <label>${l("Description")}</label>
      <textarea .value=${t.description} @input=${(e) => this.edit({ description: e.target.value })}></textarea>
      ${this.problems.map((e) => y`<div class="err full">${e}</div>`)}
      <div class="row full">
        <button type="button" class="primary" ?disabled=${this.saving} @click=${() => void this.save()}>${t.uid ? l("Save event") : l("Create event")}</button>
        <button type="button" @click=${() => this.form = null}>${l("Cancel")}</button>
      </div>
    </div>`;
  }
};
qr.styles = Vt`
    :host { display: block; }
    .bar { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; font-size: 12px; }
    .bar .grow { flex: 1; color: var(--yaac-muted); }
    input[type="text"], input[type="date"], input[type="time"], textarea { box-sizing: border-box; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    textarea { height: 3.6em; padding: 4px 6px; width: 100%; resize: vertical; }
    input[type="text"] { width: 100%; }
    button { height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.5; cursor: default; }
    button.primary { background: var(--yaac-accent); color: var(--yaac-on-accent, #fff); border-color: var(--yaac-accent); }
    button.danger { color: var(--yaac-error); }
    .list { max-height: 34vh; overflow: auto; border: 1px solid var(--yaac-border); border-radius: 8px; }
    .day { padding: 3px 8px; font-size: 11px; font-weight: 600; background: var(--yaac-surface-2); color: var(--yaac-muted); position: sticky; top: 0; }
    .ev { display: flex; gap: 8px; align-items: center; padding: 4px 8px; border-top: 1px solid var(--yaac-border); font-size: 13px; }
    .ev .span { flex: 0 0 9em; color: var(--yaac-muted); font-size: 12px; }
    .ev .title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ev .ro { color: var(--yaac-muted); font-size: 11px; }
    .form { display: grid; grid-template-columns: 6em 1fr; gap: 6px 8px; align-items: center; margin-top: 8px; padding: 8px; border: 1px solid var(--yaac-border); border-radius: 8px; font-size: 12px; }
    .form label { color: var(--yaac-muted); }
    .form .full { grid-column: 1 / -1; }
    .picks { display: flex; flex-wrap: wrap; gap: 4px; }
    .picks button { height: 24px; border-radius: 12px; }
    .row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .err { color: var(--yaac-error); font-size: 12px; margin: 4px 0; }
    .muted { color: var(--yaac-muted); font-size: 12px; padding: 8px; }
  `;
let me = qr;
Ve([
  j()
], me.prototype, "entityId");
Ve([
  j({ attribute: !1 })
], me.prototype, "api");
Ve([
  j({ attribute: !1 })
], me.prototype, "quick");
Ve([
  D()
], me.prototype, "events");
Ve([
  D()
], me.prototype, "features");
Ve([
  D()
], me.prototype, "loading");
Ve([
  D()
], me.prototype, "error");
Ve([
  D()
], me.prototype, "form");
Ve([
  D()
], me.prototype, "problems");
Ve([
  D()
], me.prototype, "saving");
Ve([
  D()
], me.prototype, "deleting");
Ft("yaac-calendar-editor", me);
var Lb = Object.defineProperty, ts = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Lb(t, e, i), i;
};
const Gr = class Gr extends ce {
  constructor() {
    super(...arguments), this.value = "", this.domain = "shading", this.planId = "", this.blockId = "", this.cands = [], this.error = "", this.loading = !1, this.filter = { ...Zp }, this.sort = { key: "room", desc: !1 }, this.initial = "";
  }
  connectedCallback() {
    super.connectedCallback(), this.initial = this.value, this.reload();
  }
  /** Load the candidates again (the plans may have changed). */
  async reload() {
    if (this.load) {
      this.loading = !0, this.error = "";
      try {
        this.cands = await this.load(this.domain, this.planId, this.blockId);
      } catch (t) {
        this.error = t instanceof Error ? t.message : String(t);
      } finally {
        this.loading = !1;
      }
    }
  }
  emit(t) {
    this.dispatchEvent(new CustomEvent("change", { detail: { value: su(t) }, bubbles: !0, composed: !0 }));
  }
  jump(t) {
    const e = pl(Li(this.initial) ?? [], Li(this.value) ?? []);
    (e.added.length || e.removed.length) && !confirm(l("The target changes are not saved and will be lost. Jump anyway?")) || this.dispatchEvent(new CustomEvent("jump", { detail: { plan: t.plan, sheet: t.sheet, block: t.block }, bubbles: !0, composed: !0 }));
  }
  head(t, e) {
    const s = this.sort.key === t;
    return y`<th @click=${() => this.sort = { key: t, desc: s ? !this.sort.desc : !1 }} title=${l("Sort by this column")}>${e}${s ? this.sort.desc ? " ▼" : " ▲" : ""}</th>`;
  }
  render() {
    const t = Li(this.value);
    if (t === null) return y`<div class="err">${l("The targets are not a valid list; fix them in the field below.")}</div>`;
    const e = nu(this.cands, t), s = ou(iu(e, this.filter), this.sort.key, this.sort.desc), i = new Set(t.map(fe)), o = Qp[this.domain] ?? [], a = au(e, i, o), r = e.filter((h) => h.missing).length, c = pl(Li(this.initial) ?? [], t), d = du(e);
    return y`
      <div class="bar">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" placeholder=${l("Filter: name, room, plan, sheet, type")} .value=${this.filter.text}
          @input=${(h) => this.filter = { ...this.filter, text: h.target.value }} />
        ${d.length > 1 ? y`<select @change=${(h) => this.filter = { ...this.filter, group: h.target.value }} title=${l("Plan group")}>
              <option value="">${l("All groups")}</option>
              ${d.map((h) => y`<option value=${h} ?selected=${this.filter.group === h}>${h}</option>`)}
            </select>` : E}
        <select @change=${(h) => this.filter = { ...this.filter, feature: h.target.value }} title=${l("Function")}>
          <option value="">${l("All functions")}</option>
          ${o.map((h) => y`<option value=${h} ?selected=${this.filter.feature === h}>${Pi(h)}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${this.filter.onlyFree} @change=${(h) => this.filter = { ...this.filter, onlyFree: h.target.checked }} />${l("Not linked yet")}</label>
        <label><input type="checkbox" .checked=${this.filter.onlyRunning} @change=${(h) => this.filter = { ...this.filter, onlyRunning: h.target.checked }} />${l("Running plans only")}</label>
      </div>
      <div class="bar">
        <button type="button" @click=${() => this.emit(hl(t, s, !0))}>${l("All")}</button>
        <button type="button" @click=${() => this.emit(hl(t, s, !1))}>${l("None")}</button>
        <button type="button" @click=${() => this.emit(lu(t, s))}>${l("Invert")}</button>
        ${r ? y`<button type="button" @click=${() => this.emit(cu(t, e))}>${l("Remove missing links")}</button>` : E}
        <button type="button" @click=${() => void this.reload()}>${l("Reload")}</button>
        <span class="muted">${this.loading ? l("Loading…") : l("{n} of {total} selected", { n: i.size, total: e.filter((h) => !h.missing).length })}</span>
      </div>
      <div class="cov" title=${l("How many of the selected blocks support each function")}>
        ${a.map((h) => y`<span class=${h.total === 0 ? "" : h.have === 0 ? "none" : h.have < h.total ? "part" : ""}>${Pi(h.feature)} ${h.have}/${h.total}</span>`)}
      </div>
      ${this.error ? y`<div class="err">${this.error}</div>` : E}
      <div class="wrap"><table>
        <thead><tr><th></th>${this.head("name", l("Name"))}${this.head("room", l("Room"))}${this.head("plan", l("Plan"))}${this.head("sheet", l("Sheet"))}${this.head("type", l("Type"))}<th>${l("Functions")}</th>${this.head("state", l("Status"))}<th>${l("Also in")}</th><th></th></tr></thead>
        <tbody>
          ${s.map(
      (h) => y`<tr class=${h.missing ? "missing" : h.state === "ok" ? "" : "off"}>
              <td><input type="checkbox" .checked=${i.has(h.key)} ?disabled=${h.missing} @change=${() => this.emit(ru(t, h))} /></td>
              <td class="name" title=${h.name}><span>${h.name}</span></td><td>${h.missing ? "" : lr(h)}</td><td>${h.missing ? h.plan : h.plan_name}</td><td>${h.sheet_name}</td><td>${h.type}</td>
              <td><span class="feat">${h.features.map((p) => y`<b title=${Pi(p)}>${Pi(p).slice(0, 3)}</b>`)}</span></td>
              <td class="state ${h.state}">${eu(h.state)}</td>
              <td class="muted">${h.also_in.map((p) => p.name).join(", ")}</td>
              <td class="go">${h.missing ? E : y`<button type="button" title=${l("Jump to block")} aria-label=${l("Jump to block")} @click=${() => this.jump(h)}>→</button>`}</td>
            </tr>`
    )}
          ${s.length ? E : y`<tr><td colspan="10" class="muted">${this.loading ? l("Loading…") : l("No compatible blocks found.")}</td></tr>`}
        </tbody>
      </table></div>
      ${c.added.length || c.removed.length ? y`<div class="sum">${l("Not saved yet: {added} added, {removed} removed.", { added: c.added.length, removed: c.removed.length })}</div>` : E}`;
  }
};
Gr.styles = Vt`
    :host { display: block; }
    .bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 6px; font-size: 12px; }
    input[type="text"], select { box-sizing: border-box; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input[type="text"] { flex: 1 1 10em; min-width: 8em; }
    button { height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
    input[type="checkbox"] { accent-color: var(--yaac-accent); }
    .cov { display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 12px; margin: 4px 0 8px; }
    .cov span { padding: 1px 6px; border-radius: 10px; background: var(--yaac-surface-2); }
    .cov .part { color: var(--yaac-warn, #b26a00); }
    .cov .none { color: var(--yaac-error); }
    .wrap { max-height: 46vh; overflow: auto; border: 1px solid var(--yaac-border); border-radius: 8px; }
    table { border-collapse: collapse; width: 100%; font-size: 12px; }
    th { position: sticky; top: 0; background: var(--yaac-surface-2); text-align: left; font-weight: 600; padding: 4px 6px; cursor: pointer; white-space: nowrap; user-select: none; }
    td { padding: 3px 6px; border-top: 1px solid var(--yaac-border); vertical-align: middle; white-space: nowrap; }
    td.name { white-space: normal; min-width: 16em; max-width: 30em; }
    td.name span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    td.go button { height: 22px; padding: 0 6px; }
    tr.missing td { background: color-mix(in srgb, var(--yaac-error) 14%, transparent); }
    tr.off td.state { color: var(--yaac-muted); }
    td.state.error, td.state.missing { color: var(--yaac-error); }
    .feat { display: inline-flex; gap: 2px; flex-wrap: wrap; }
    .feat b { font-size: 10px; font-weight: 600; padding: 0 4px; border-radius: 8px; background: var(--yaac-surface-2); }
    .muted { color: var(--yaac-muted); }
    .err { color: var(--yaac-error); font-size: 12px; margin: 4px 0; }
    .sum { font-size: 12px; color: var(--yaac-muted); margin-top: 6px; }
  `;
let Me = Gr;
ts([
  j()
], Me.prototype, "value");
ts([
  j()
], Me.prototype, "domain");
ts([
  j()
], Me.prototype, "planId");
ts([
  j()
], Me.prototype, "blockId");
ts([
  j({ attribute: !1 })
], Me.prototype, "load");
ts([
  D()
], Me.prototype, "cands");
ts([
  D()
], Me.prototype, "error");
ts([
  D()
], Me.prototype, "loading");
ts([
  D()
], Me.prototype, "filter");
ts([
  D()
], Me.prototype, "sort");
Ft("yaac-central-targets", Me);
var Ib = Object.defineProperty, Ae = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ib(t, e, i), i;
};
const Db = {
  base: () => l("Base (no claim)"),
  auto: () => l("Automatic"),
  manual: () => l("Manual"),
  time: () => l("Time")
}, Rb = {
  present: () => l("Present"),
  sleep: () => l("Sleeping"),
  guests: () => l("Guests"),
  away: () => l("Away"),
  vacation: () => l("Vacation")
}, Jr = class Jr extends ce {
  constructor() {
    super(...arguments), this.scenes = "", this.auto = "", this.targets = "", this.states = {}, this.plans = {}, this.error = "", this.sel = null, this.curveAct = { x: null, pick: null }, this.asJson = !1, this.loadedFor = "";
  }
  async reset(t, e) {
    if (this.clearLearned) {
      this.error = "";
      try {
        await this.clearLearned(t, e);
      } catch (s) {
        this.error = s instanceof Error ? s.message : String(s);
      }
    }
  }
  connectedCallback() {
    super.connectedCallback(), this.ensurePlans();
  }
  updated() {
    this.loadedFor !== this.targets && this.ensurePlans();
  }
  /** Load the plans of the targets (once per change of the target list). */
  async ensurePlans() {
    this.loadedFor = this.targets;
    const t = Sl(this.targets) ?? [], e = [...new Set(t.map((i) => i.plan))].filter((i) => !(i in this.plans));
    if (!e.length || !this.loadPlan) return;
    this.error = "";
    const s = {};
    await Promise.all(
      e.map(async (i) => {
        try {
          s[i] = await this.loadPlan(i);
        } catch (o) {
          this.error = o instanceof Error ? o.message : String(o);
        }
      })
    ), this.plans = { ...this.plans, ...s };
  }
  set() {
    return Nu(this.scenes, this.auto);
  }
  emit(t) {
    const e = bl(t);
    e !== bl(this.set() ?? { scenes: [] }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "scenes", value: e }, bubbles: !0, composed: !0 }));
    const s = xl(t);
    s !== xl(this.set() ?? { auto_scene: {} }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "auto_scene", value: s }, bubbles: !0, composed: !0 }));
  }
  lampList(t) {
    const e = Sl(this.targets) ?? [];
    return of(nf(this.plans, e), t);
  }
  render() {
    const t = this.set();
    if (!t) return y`<div class="err">${l("The scenes are not a valid list; fix them in the field below.")}</div>`;
    if (this.asJson)
      return y`<div class="bar"><button type="button" @click=${() => this.asJson = !1}>${l("Back to the editor")}</button>
        <span class="muted">${l("Edit the scenes in the fields below.")}</span></div>`;
    const e = this.lampList(t), s = af(this.status), i = ef(t), o = this.sel && t.scenes.some((a) => a.id === this.sel.id) ? this.sel : null;
    return y`
      <div class="bar">
        <button type="button" @click=${() => this.emit(Gu(t))}>+ ${l("Scene")}</button>
        <button type="button" @click=${() => this.asJson = !0} title=${l("Edit the scenes as JSON or YAML text")}>${l("Edit as text")}</button>
        ${this.clearLearned && Object.keys(s).length ? y`<button type="button" @click=${() => this.reset()} title=${l("Drop all learned levels of this block")}>${l("Reset all learned")}</button>` : E}
        <span class="muted">${l("{n} scenes, {m} lamps", { n: t.scenes.length, m: e.length })}</span>
      </div>
      ${this.error ? y`<div class="err">${this.error}</div>` : E}
      ${e.length === 0 ? y`<div class="muted">${l("No LAMP blocks among the targets yet; link them above.")}</div>` : E}
      <div class="wrap">
        <table>
          <thead>
            <tr>
              <th>${l("Scene")}</th>
              ${e.map((a) => y`<th class=${a.known ? "" : "unknown"} title=${a.known ? `${a.lamp} · ${a.entity}` : l("This lamp is not among the targets")}>${a.name}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${t.scenes.map((a, r) => this.renderRow(t, a, r, e, s, o))}
          </tbody>
        </table>
      </div>
      ${i.length ? y`<div class="err">${i.map((a) => y`<div>${a}</div>`)}</div>` : E}
      ${o ? this.renderDetail(t, o, e, s) : y`<div class="muted" style="margin-top:6px;font-size:12px">${l("Click a cell to edit the level of the lamp in that scene.")}</div>`}
      ${this.renderAuto(t)}
    `;
  }
  renderRow(t, e, s, i, o, a) {
    const r = e.prio ?? Rd[e.kind];
    return y`<tr>
      <td class="scene">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${e.name ?? ""} aria-label=${l("Scene name")}
          @change=${(c) => this.emit(Xu(t, e.id, c.target.value))} />
        <select aria-label=${l("Kind")} @change=${(c) => this.emit(Yu(t, e.id, c.target.value))}>
          ${Id.map((c) => y`<option value=${c} ?selected=${e.kind === c}>${Db[c]()}</option>`)}
        </select>
        ${e.kind !== "base" ? y`<input type="number" step="1" .value=${r === void 0 ? "" : String(r)} title=${l("Priority (empty: default of the kind)")} aria-label=${l("Priority")}
              @change=${(c) => {
      const d = c.target.value.trim();
      this.emit(Zu(t, e.id, d === "" ? null : Number(d)));
    }} />` : E}
        <span class="ctl">
          <button type="button" class="icon" title=${l("Move up")} aria-label=${l("Move up")} ?disabled=${s === 0} @click=${() => this.emit(Ml(t, s, -1))}>↑</button>
          <button type="button" class="icon" title=${l("Move down")} aria-label=${l("Move down")} ?disabled=${s === t.scenes.length - 1} @click=${() => this.emit(Ml(t, s, 1))}>↓</button>
          <button type="button" class="icon" title=${l("Remove scene")} aria-label=${l("Remove scene")} @click=${() => this.emit(Ju(t, e.id))}>✕</button>
        </span>
        <span class="muted"> #${e.id}</span>
      </td>
      ${i.map((c) => {
      const d = $l(e, c.lamp), h = e.lamps[c.lamp], p = ta(h), u = (a == null ? void 0 : a.id) === e.id && a.lamp === c.lamp;
      return y`<td class="cell ${d === "none" ? "none" : d === "off" ? "off" : ""} ${u ? "sel" : ""}" tabindex="0"
          @click=${() => this.sel = { id: e.id, lamp: c.lamp }}
          @keydown=${(f) => f.key === "Enter" && (this.sel = { id: e.id, lamp: c.lamp })}>
          ${d === "none" ? "–" : d === "off" ? l("Off") : y`${p ? y`<span class="sw" style="background:${p}"></span>` : E}${Qo(h)}`}
          ${_l(o, e.id, c.lamp) ? y`<span class="badge" title=${l("Learned from a change at the lamp")}>${l("learned")}</span>` : E}
        </td>`;
    })}
    </tr>`;
  }
  renderDetail(t, e, s, i) {
    var x, m;
    const o = t.scenes.find((b) => b.id === e.id), a = s.find((b) => b.lamp === e.lamp), r = $l(o, e.lamp), c = o.lamps[e.lamp], d = c && !Wt(c) ? c : null, h = a != null && a.entity ? lf(this.states[a.entity]) : null, p = (b) => this.emit(Iu(t, o.id, e.lamp, b)), u = (x = i[String(o.id)]) == null ? void 0 : x[e.lamp], f = o.kind === "base";
    return y`<div class="detail">
      <h4>${o.name} · ${(a == null ? void 0 : a.name) ?? e.lamp}</h4>
      ${f ? y`<div class="muted">${l("A base scene sends no claims; its lamp entries are ignored.")}</div>` : E}
      <div class="line">
        <span class="seg">
          <button type="button" class=${r === "none" ? "on" : ""} @click=${() => p("none")}>${l("Not in scene")}</button>
          <button type="button" class=${r === "off" ? "on" : ""} @click=${() => p("off")}>${l("Off")}</button>
          <button type="button" class=${r === "level" || r === "curve" ? "on" : ""} @click=${() => p(o.kind === "time" ? "curve" : "level")}>${o.kind === "time" ? l("Curve") : l("Level")}</button>
        </span>
        <button type="button" ?disabled=${!h} title=${h ? l("Take the lamp's current state into this cell") : l("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => h && this.emit(cf(t, o.id, e.lamp, h))}>${l("Apply current lamp state")}</button>
        ${_l(i, o.id, e.lamp) ? y`<span class="badge" title=${Qo(u)}>${l("learned")}: ${Qo(u)}</span>
              ${this.clearLearned ? y`<button type="button" class="reset" title=${l("Drop the learned level; the scene's own level is used again")} @click=${() => this.reset(o.id, e.lamp)}>${l("Reset learned")}</button>` : E}` : E}
      </div>
      ${r === "none" ? y`<div class="muted">${l("The lamp is not touched by this scene.")}</div>` : E}
      ${r === "off" ? y`<div class="muted">${l("The scene switches the lamp off.")}</div>` : E}
      ${o.kind === "manual" && d && (r === "level" || r === "off") ? y`<div class="line"><label title=${l("An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.")}>
            <input type="checkbox" .checked=${d.yield === !0} @change=${(b) => this.emit(zu(t, o.id, e.lamp, b.target.checked))} /> ${l("Automation may override")}</label></div>` : E}
      ${d && r === "level" ? this.renderLevel(t, o, e.lamp, d) : E}
      ${c && Wt(c) ? this.renderCurve(t, o, e.lamp, (m = c.curve[0]) == null ? void 0 : m.ct) : E}
    </div>`;
  }
  renderLevel(t, e, s, i) {
    var c, d;
    const o = Du(i), a = (h) => Number(h.target.value), r = (h, p) => y`<label>${p}
      <input type="number" min="0" step="any" placeholder=${l("lamp default")} .value=${i[h] === void 0 ? "" : String(i[h])}
        @change=${(u) => {
      const f = u.target.value.trim();
      this.emit(ju(t, e.id, s, h, f === "" ? null : Number(f)));
    }} /> s</label>`;
    return y`
      <div class="line"><label>${l("Brightness")}
        <input type="range" min="0" max="100" .value=${String(i.bri)} @input=${(h) => this.emit(wl(t, e.id, s, a(h)))} />
        <input type="number" min="0" max="100" step="1" .value=${String(i.bri)} @change=${(h) => this.emit(wl(t, e.id, s, a(h)))} /> %</label></div>
      <div class="line"><label>${l("Colour")}
        <select @change=${(h) => this.emit(Ru(t, e.id, s, h.target.value))}>
          <option value="none" ?selected=${o === "none"}>${l("None (lamp colour)")}</option>
          <option value="ct" ?selected=${o === "ct"}>${l("White (colour temperature)")}</option>
          <option value="hs" ?selected=${o === "hs"}>${l("Hue / saturation")}</option>
          <option value="rgb" ?selected=${o === "rgb"}>RGB</option>
        </select></label>
        ${o === "ct" ? y`<span class="sw" style="background:${Pa(i.ct ?? 2700)}"></span>
              <input type="range" min="1500" max="6500" step="50" .value=${String(i.ct ?? 2700)} @input=${(h) => this.emit(Jn(t, e.id, s, { ct: a(h) }))} />
              <input type="number" min="1000" max="20000" step="50" .value=${String(i.ct ?? 2700)} @change=${(h) => this.emit(Jn(t, e.id, s, { ct: a(h) }))} /> K` : E}
        ${o === "hs" ? y`<label>${l("Hue")}<input type="number" min="0" max="360" .value=${String(((c = i.hs) == null ? void 0 : c[0]) ?? 0)} @change=${(h) => {
      var p;
      return this.emit(Jn(t, e.id, s, { hs: [a(h), ((p = i.hs) == null ? void 0 : p[1]) ?? 100] }));
    }} />°</label>
              <label>${l("Saturation")}<input type="number" min="0" max="100" .value=${String(((d = i.hs) == null ? void 0 : d[1]) ?? 0)} @change=${(h) => {
      var p;
      return this.emit(Jn(t, e.id, s, { hs: [((p = i.hs) == null ? void 0 : p[0]) ?? 0, a(h)] }));
    }} />%</label>
              <span class="sw" style="background:${ta(i) ?? "none"}"></span>` : E}
        ${o === "rgb" ? y`<input type="color" .value=${pi(i.rgb ?? [255, 255, 255])} @input=${(h) => {
      const p = h.target.value;
      this.emit(Jn(t, e.id, s, { rgb: [parseInt(p.slice(1, 3), 16), parseInt(p.slice(3, 5), 16), parseInt(p.slice(5, 7), 16)] }));
    }} />` : E}
      </div>
      <div class="line">${r("up_s", l("Fade up"))}${r("down_s", l("Fade down"))}</div>`;
  }
  renderCurve(t, e, s, i) {
    const o = e.lamps[s];
    return Wt(o) ? y`
      <div class="muted">${l("x: minutes after the start, y: brightness in %. Linear between the points.")}</div>
      <yaac-curve-editor .value=${Bu(o)} .outside=${"hold"} .picked=${this.curveAct.pick}
        @active=${(a) => this.curveAct = { x: a.detail.x, pick: a.detail.index }}
        @change=${(a) => this.emit(Hu(t, e.id, s, a.detail.value))}></yaac-curve-editor>
      ${this.renderPoints(t, e, s, o)}
      <div class="line"><label>${l("Colour temperature of all points")}
        <input type="number" min="1000" max="20000" step="50" placeholder=${l("none")} .value=${i === void 0 ? "" : String(i)}
          @change=${(a) => {
      const r = a.target.value.trim();
      this.emit(Uu(t, e.id, s, r === "" ? null : Number(r)));
    }} /> K</label></div>` : E;
  }
  /** The points of a curve as a list: minutes, brightness, colour mode and value per point. */
  renderPoints(t, e, s, i) {
    const o = (a) => Number(a.target.value);
    return y`<div class="points">
      <div class="muted">${l("Points: minutes, brightness and colour of each curve point")}</div>
      ${i.curve.map((a, r) => {
      var h, p;
      const c = Wu(a), d = i.curve.filter((u) => u.t < a.t).length;
      return y`<div class="line ${this.curveAct.x === a.t ? "act" : ""}" @focusin=${() => this.curveAct = { x: a.t, pick: d }}>
          <label>${l("Minutes")}<input type="number" step="any" .value=${String(a.t)} @change=${(u) => this.emit(kl(t, e.id, s, r, { t: o(u) }))} /></label>
          <label>${l("Brightness")}<input type="number" min="0" max="100" step="1" ?disabled=${a.bri === null} .value=${a.bri === null ? "" : String(a.bri)} @change=${(u) => this.emit(kl(t, e.id, s, r, { bri: o(u) }))} /> %</label>
          ${r === 0 ? y`<label><input type="checkbox" .checked=${a.bri === null} @change=${(u) => this.emit(Vu(t, e.id, s, u.target.checked))} /> ${l("Start from the current level")}</label>` : E}
          <select aria-label=${l("Colour")} @change=${(u) => this.emit(Ku(t, e.id, s, r, u.target.value))}>
            <option value="none" ?selected=${c === "none"}>${l("None (lamp colour)")}</option>
            <option value="ct" ?selected=${c === "ct"}>${l("White (colour temperature)")}</option>
            <option value="hs" ?selected=${c === "hs"}>${l("Hue / saturation")}</option>
            <option value="rgb" ?selected=${c === "rgb"}>RGB</option>
          </select>
          ${c === "ct" ? y`<span class="sw" style="background:${Pa(a.ct ?? 2700)}"></span><input type="number" min="1000" max="20000" step="50" .value=${String(a.ct ?? 2700)} @change=${(u) => this.emit(Ii(t, e.id, s, r, { ct: o(u) }))} /> K` : E}
          ${c === "hs" ? y`<input type="number" min="0" max="360" aria-label=${l("Hue")} .value=${String(((h = a.hs) == null ? void 0 : h[0]) ?? 0)} @change=${(u) => {
        var f;
        return this.emit(Ii(t, e.id, s, r, { hs: [o(u), ((f = a.hs) == null ? void 0 : f[1]) ?? 100] }));
      }} />°
              <input type="number" min="0" max="100" aria-label=${l("Saturation")} .value=${String(((p = a.hs) == null ? void 0 : p[1]) ?? 0)} @change=${(u) => {
        var f;
        return this.emit(Ii(t, e.id, s, r, { hs: [((f = a.hs) == null ? void 0 : f[0]) ?? 0, o(u)] }));
      }} />%
              <span class="sw" style="background:${ta({ bri: a.bri ?? 0, hs: a.hs }) ?? "none"}"></span>` : E}
          ${c === "rgb" ? y`<input type="color" .value=${pi(a.rgb ?? [255, 255, 255])} @input=${(u) => {
        const f = u.target.value;
        this.emit(Ii(t, e.id, s, r, { rgb: [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)] }));
      }} />` : E}
        </div>`;
    })}
    </div>`;
  }
  renderAuto(t) {
    const e = tf(t);
    return y`<div class="auto">
      <h4>${l("Automatic scene per house mode")}</h4>
      <div class="grid">
        ${Dd.map(
      (s) => y`<label>${Rb[s]()}
            <select @change=${(i) => this.emit(Qu(t, s, Number(i.target.value)))}>
              <option value="0" ?selected=${(t.auto_scene[s] ?? 0) === 0}>${l("none")}</option>
              ${e.map((i) => y`<option value=${i.id} ?selected=${t.auto_scene[s] === i.id}>${i.name || `#${i.id}`}</option>`)}
            </select></label>`
    )}
      </div>
    </div>`;
  }
};
Jr.styles = Vt`
    :host { display: block; }
    .bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 4px 0 8px; font-size: 12px; }
    input[type="text"], input[type="number"], select { box-sizing: border-box; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); min-width: 0; }
    input[type="number"] { width: 5.5em; }
    input[type="color"] { width: 38px; height: 28px; padding: 0; border: 1px solid var(--yaac-border); border-radius: 6px; background: none; }
    input[type="range"] { accent-color: var(--yaac-accent); flex: 1 1 8em; min-width: 6em; }
    button { height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    button.on { background: var(--yaac-accent); color: #fff; border-color: var(--yaac-accent); }
    button.icon { padding: 0; width: 28px; }
    .wrap { overflow: auto; border: 1px solid var(--yaac-border); border-radius: 8px; max-height: 50vh; }
    table { border-collapse: collapse; width: 100%; font-size: 12px; }
    th { position: sticky; top: 0; background: var(--yaac-surface-2); text-align: left; font-weight: 600; padding: 4px 6px; white-space: nowrap; z-index: 1; }
    th.unknown { color: var(--yaac-error); }
    td { padding: 3px 6px; border-top: 1px solid var(--yaac-border); vertical-align: middle; }
    td.scene { white-space: nowrap; }
    td.scene input[type="text"] { width: 9em; }
    td.scene .ctl { display: inline-flex; gap: 2px; margin-left: 2px; }
    td.cell { cursor: pointer; text-align: center; min-width: 6.5em; }
    td.cell:hover { background: var(--yaac-surface-2); }
    td.cell.sel { outline: 2px solid var(--yaac-accent); outline-offset: -2px; }
    td.cell.none { color: var(--yaac-muted); }
    td.cell.off { color: var(--yaac-muted); font-style: italic; }
    .sw { display: inline-block; width: 10px; height: 10px; border-radius: 50%; border: 1px solid var(--yaac-border); margin-right: 4px; vertical-align: -1px; }
    .badge { display: inline-block; margin-left: 4px; padding: 0 5px; border-radius: 8px; font-size: 10px; background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); }
    .detail { margin-top: 8px; padding: 8px; border: 1px solid var(--yaac-border); border-radius: 8px; display: flex; flex-direction: column; gap: 6px; }
    .detail h4 { margin: 0; font-size: 13px; }
    .line { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; }
    .line > label { color: var(--yaac-muted); display: inline-flex; gap: 4px; align-items: center; }
    .points .line.act { border-left: 3px solid var(--yaac-accent); padding-left: 5px; border-radius: 2px; }
    .seg { display: inline-flex; gap: 0; }
    .seg button { border-radius: 0; margin-left: -1px; }
    .seg button:first-child { border-radius: 6px 0 0 6px; margin-left: 0; }
    .seg button:last-child { border-radius: 0 6px 6px 0; }
    .muted { color: var(--yaac-muted); }
    .err { color: var(--yaac-error); font-size: 12px; margin: 2px 0; }
    .auto { margin-top: 10px; }
    .auto h4 { margin: 0 0 4px; font-size: 13px; }
    .auto .grid { display: flex; flex-wrap: wrap; gap: 6px 12px; font-size: 12px; }
    .auto label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
  `;
let le = Jr;
Ae([
  j()
], le.prototype, "scenes");
Ae([
  j()
], le.prototype, "auto");
Ae([
  j()
], le.prototype, "targets");
Ae([
  j({ attribute: !1 })
], le.prototype, "loadPlan");
Ae([
  j({ attribute: !1 })
], le.prototype, "states");
Ae([
  j({ attribute: !1 })
], le.prototype, "status");
Ae([
  j({ attribute: !1 })
], le.prototype, "clearLearned");
Ae([
  D()
], le.prototype, "plans");
Ae([
  D()
], le.prototype, "error");
Ae([
  D()
], le.prototype, "sel");
Ae([
  D()
], le.prototype, "curveAct");
Ae([
  D()
], le.prototype, "asJson");
Ft("yaac-scene-editor", le);
const yp = "SETPOINT_LEARN", jb = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" }
];
function oo(n) {
  var e;
  const t = n.type === yp ? "" : (e = n.learn) == null ? void 0 : e.prefix;
  return t === void 0 ? [] : jb.filter((s) => t === "" || `${t}${s.key}` in n.params).map((s) => {
    var i;
    return {
      key: `${t}${s.key}`,
      output: t === "" ? s.output : (i = n.learn) == null ? void 0 : i.outputs[s.output],
      ofs: `${t}${s.ofs}`,
      grid: { min: `${t}at_min`, max: `${t}at_max`, step: `${t}at_step` }
    };
  });
}
function zb(n) {
  var t;
  return n.type === yp ? "AT" : (t = n.learn) == null ? void 0 : t.at;
}
function Ac(n, t) {
  return oo(n).some((e) => e.key === t);
}
function Bb(n, t) {
  return n.trim() ? Ih(n, t) : { ok: !0, value: t === "" ? void 0 : "" };
}
function Hi(n, t) {
  const e = typeof n == "number" ? n : typeof n == "string" && n.trim() ? Number(n.replace(",", ".")) : NaN;
  return Number.isFinite(e) ? e : t;
}
function Fb(n, t, e, s) {
  let i = Hi(n, -16), o = Hi(t, 32), a = Hi(e, 4);
  (!(o > i) || !(a > 0) || Math.floor((o - i) / a + 1e-6) + 1 > 20) && ([i, o, a] = [-16, 32, 4]);
  const r = xt(Hi(s, 0)), c = [], d = Math.floor((o - i) / a + 1e-6);
  for (let h = 0; h <= d; h++) c.push(Number((i + h * a).toFixed(6)));
  return o - c[c.length - 1] > 1e-6 && c.push(o), c.map((h) => `${xt(h)}:${r}`).join("; ");
}
function Hb(n) {
  return n.touched ? n.param : typeof n.live == "string" && n.live.trim() ? n.live : n.param.trim() ? n.param : n.flat;
}
function Ub(n) {
  return n.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: s.trim() };
  });
}
function ma(n) {
  return n.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Wb(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Wb(n) {
  const [t, e = "0"] = n.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
function Ao(n) {
  return n === "BOOL" || n === "REAL" || n === "INT";
}
function Vb(n, t, e, s) {
  var m;
  const i = n.block(t), o = i && n.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = xo(o, e.params), r = (b, g) => g in s[b] ? s[b][g] : g, c = [], d = [];
  for (const b of n.plan.wires) {
    if (b.to[0] !== t && b.from[0] !== t) continue;
    const g = b.to[0] === t ? r("in", b.to[1]) : b.to[1], v = b.from[0] === t ? r("out", b.from[1]) : b.from[1], $ = b.from[0] === t ? v === null ? void 0 : a.outputs[v] : Ye(n, b.from[0], b.from[1], "out"), A = b.to[0] === t ? g === null ? void 0 : a.inputs[g] : Ye(n, b.to[0], b.to[1], "in");
    g === null || v === null || !$ || !A || !br($, A) ? c.push(b) : (g !== b.to[1] || v !== b.from[1]) && (c.push(b), d.push({ ...structuredClone(b), from: [b.from[0], v], to: [b.to[0], g] }));
  }
  const h = { ...e }, p = (e.neg ?? i.neg ?? []).flatMap((b) => {
    const g = r("in", b);
    return g !== null && a.inputs[g] === "BOOL" ? [g] : [];
  });
  (p.length || (m = i.neg) != null && m.length) && (h.neg = p);
  const u = (b, g) => {
    if (!b) return;
    const v = {};
    for (const [$, A] of Object.entries(b)) {
      const w = r("out", $), S = w === null ? void 0 : a.outputs[w], C = S && g(S, A);
      w !== null && C && (v[w] = C);
    }
    return v;
  }, f = u(e.expose ?? i.expose, (b, g) => Ao(b) ? g : null);
  f && (h.expose = f);
  const x = u(e.hand ?? i.hand, (b, g) => Ao(b) ? g : g.on ? { ...g, ha: !1 } : null);
  return x && (h.hand = x), { patch: h, remove: c, add: d };
}
var Kb = Object.defineProperty, Vo = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Kb(t, e, i), i;
};
const Xr = class Xr extends ce {
  constructor() {
    super(...arguments), this.value = "", this.errors = [], this.loaded = !1, this.failed = !1, this.editor = null;
  }
  firstUpdated() {
    import("./yaac-code-mirror-BMfQqm_a.js").then(({ createCodeEditor: t }) => {
      if (!this.isConnected) return;
      const e = this.renderRoot.querySelector(".host");
      this.editor = t(e, this.value, (s) => this.emit(s)), this.editor.setErrors(this.errors), this.loaded = !0;
    }).catch(() => this.failed = !0);
  }
  updated(t) {
    var e, s;
    t.has("errors") && ((e = this.editor) == null || e.setErrors(this.errors)), t.has("value") && ((s = this.editor) == null || s.setValue(this.value));
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.editor) == null || t.destroy(), this.editor = null;
  }
  /** Put the cursor on ``line`` (from the error list). */
  goto(t) {
    var e;
    (e = this.editor) == null || e.goto(t);
  }
  emit(t) {
    this.value = t, this.dispatchEvent(new CustomEvent("change", { detail: { value: t } }));
  }
  render() {
    return this.failed ? y`<textarea spellcheck="false" .value=${this.value} @input=${(t) => this.emit(t.target.value)}
        @keydown=${(t) => {
      if (t.key !== "Tab") return;
      t.preventDefault();
      const e = t.target;
      e.setRangeText("    ", e.selectionStart, e.selectionEnd, "end"), this.emit(e.value);
    }}></textarea>` : y`<div class="host"></div>${this.loaded ? "" : y`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
Xr.styles = Vt`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let an = Xr;
Vo([
  j()
], an.prototype, "value");
Vo([
  j({ attribute: !1 })
], an.prototype, "errors");
Vo([
  D()
], an.prototype, "loaded");
Vo([
  D()
], an.prototype, "failed");
Ft("yaac-code-editor", an);
function qb(n) {
  const t = Math.max(n.inputs.length, n.outputs.length);
  return Array.from({ length: t }, (e, s) => [n.inputs[s] ?? null, n.outputs[s] ?? null]);
}
function Gb(n, t = {}, e = /* @__PURE__ */ new Set()) {
  const s = no(n, t), i = new Map(s.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(ge(n, t)).map(([c, d]) => {
    const h = i.get(c), p = (h == null ? void 0 : h.default) ?? null, u = c in t ? t[c] : p, f = e.has(c);
    return {
      name: c,
      label: oe(n, c),
      type: d,
      bundle: ws(n, "in", c),
      desc: n.port_desc[c] ?? "",
      value: f ? "" : xt(u),
      changed: !f && c in t && xt(t[c]) !== xt(p),
      wired: f
    };
  }), a = Object.entries(n.outputs).map(([c, d]) => ({
    name: c,
    label: oe(n, c),
    type: d,
    bundle: ws(n, "out", c),
    desc: n.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = s.filter((c) => !c.input && kh(c, t)).map((c) => {
    const d = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: xt(d),
      def: xt(c.default),
      unit: c.meta.unit ?? "",
      changed: xt(d) !== xt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const Jb = Vt`
  .bh { gap: 10px; container-type: inline-size; }
  .bh-dir { display: none; }
  .bh-cols, .bh-grid { display: grid; grid-template-columns: minmax(0, 1fr) 26px minmax(96px, auto) 26px minmax(0, 1fr); column-gap: 0; }
  .bh-cols h3 { margin: 0; }
  .bh-cols h3.in { text-align: right; padding-right: 6px; }
  .bh-cols h3.out { padding-left: 6px; }
  .bh-txt { padding: 6px 0 10px; min-width: 0; }
  .bh-txt.in { text-align: right; padding-right: 6px; }
  .bh-txt.out { padding-left: 6px; }
  .bh-txt .help { margin-top: 2px; overflow-wrap: anywhere; }
  .bh-name { font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
  .bh-type { display: inline-block; padding: 0 5px; border-radius: 4px; font: 600 10px/16px ui-monospace, monospace; vertical-align: 1px;
    color: #fff; background: var(--bh-pin, var(--yaac-muted)); }
  .bh-val { font: 12px ui-monospace, monospace; color: var(--yaac-muted); overflow-wrap: anywhere; }
  .bh-val.set { color: var(--yaac-text); font-weight: 600; background: color-mix(in srgb, var(--yaac-accent) 18%, transparent);
    padding: 0 4px; border-radius: 4px; }
  .t-BOOL { --bh-pin: var(--yaac-bool); }
  .t-REAL, .t-INT { --bh-pin: var(--yaac-real); }
  .t-TEXT { --bh-pin: var(--yaac-textport); }
  .t-DATA { --bh-pin: var(--yaac-data); }
  .t-DATA.bundle { --bh-pin: var(--yaac-bundle); }
  /* pin: a line from the text to the block at the height of the port name, a dot at the open end */
  .bh-pin { position: relative; }
  .bh-pin:not(.none)::before { content: ""; position: absolute; left: 0; right: 0; top: 15px; height: 2px; background: var(--bh-pin); }
  .bh-pin:not(.none)::after { content: ""; position: absolute; top: 12px; width: 8px; height: 8px; border-radius: 50%; background: var(--bh-pin); }
  .bh-pin.bundle::after { border-radius: 2px; }
  .bh-pin.in::after { left: 0; }
  .bh-pin.out::after { right: 0; }
  .bh-pin.wired::after { box-shadow: 0 0 0 3px color-mix(in srgb, var(--bh-pin) 30%, transparent); }
  .bh-body { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; gap: 6px; padding: 6px 8px 10px;
    background: color-mix(in srgb, var(--bh-color) 14%, var(--yaac-surface-2));
    border-left: 2px solid var(--bh-color); border-right: 2px solid var(--bh-color); }
  .bh-body.top { border-top: 2px solid var(--bh-color); border-radius: 10px 10px 0 0; padding-top: 6px; }
  .bh-body.bottom { border-bottom: 2px solid var(--bh-color); border-radius: 0 0 10px 10px; }
  .bh-body.top.bottom { border-radius: 10px; }
  .bh-body .pn { font: 600 12px/20px ui-monospace, monospace; white-space: nowrap; }
  .bh-body .pn.r { text-align: right; }
  .bh-sym { padding: 0 7px; border-radius: 6px; color: #fff; font: 700 12px/20px var(--yaac-font, system-ui, sans-serif); white-space: nowrap; }
  .bh-params { display: flex; flex-direction: column; gap: 8px; }
  .bh-param { display: grid; grid-template-columns: 150px 1fr; gap: 10px; }
  .bh-param .unit { color: var(--yaac-muted); font-weight: 400; }
  @container (max-width: 560px) {
    .bh-cols, .bh-grid { grid-template-columns: minmax(0, 1fr) 14px minmax(72px, auto) 14px minmax(0, 1fr); }
    .bh-body { padding: 6px 4px 10px; gap: 2px; }
    .bh-body .pn { font-size: 11px; }
    .bh-param { grid-template-columns: 1fr; gap: 2px; }
  }
  /* Long port names (class bh-list, set by the dialog) or a dialog too narrow for the block drawing: inputs list, then outputs list. */
  .bh-list .bh-cols { display: none; }
  .bh-list .bh-grid { grid-template-columns: minmax(0, 1fr); }
  .bh-list .bh-grid > .bh-pin, .bh-list .bh-grid > .bh-body { display: none; }
  .bh-list .bh-txt:empty { display: none; }
  .bh-list .bh-txt.in { order: 1; }
  .bh-list .bh-txt.out { order: 2; }
  .bh-list .bh-txt.in, .bh-list .bh-txt.out { text-align: left; padding: 6px 0 6px 8px; border-left: 3px solid var(--yaac-border, #8884); }
  .bh-list .bh-txt.out { border-left-style: dashed; }
  .bh-list .bh-dir { display: inline-block; margin-right: 6px; font-size: 11px; color: var(--yaac-muted); text-transform: uppercase; }
  @container (max-width: 460px) {
    .bh-cols { display: none; }
    .bh-grid { grid-template-columns: minmax(0, 1fr); }
    .bh-grid > .bh-pin, .bh-grid > .bh-body { display: none; }
    .bh-txt:empty { display: none; }
    .bh-txt.in { order: 1; }
    .bh-txt.out { order: 2; }
    .bh-txt.in, .bh-txt.out { text-align: left; padding: 6px 0 6px 8px; border-left: 3px solid var(--yaac-border, #8884); }
    .bh-txt.out { border-left-style: dashed; }
    .bh-dir { display: inline-block; margin-right: 6px; font-size: 11px; color: var(--yaac-muted); text-transform: uppercase; }
  }
`, xn = "FACADE", Co = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], er = ["win_x", "win_w", "win_bottom", "win_top"], ti = 16, Oi = 180, ue = (n) => n * Math.PI / 180, Cc = (n) => n * 180 / Math.PI, $n = (n, t) => (n % t + t) % t;
function gp(n, t, e) {
  const s = n / 864e5 + 24405875e-1 - 2451545, i = ue($n(357.529 + 0.98560028 * s, 360)), o = $n(280.459 + 0.98564736 * s, 360), a = ue($n(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = ue(23.439 - 36e-8 * s), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), d = Math.asin(Math.sin(r) * Math.sin(a)), h = $n(18.697374558 + 24.06570982441908 * s, 24), p = ue(h * 15 + e) - c, u = ue(t), f = Math.sin(u) * Math.sin(d) + Math.cos(u) * Math.cos(d) * Math.cos(p), x = Cc(Math.asin(Math.max(-1, Math.min(1, f)))), m = Math.atan2(-Math.sin(p), Math.tan(d) * Math.cos(u) - Math.sin(u) * Math.cos(p));
  return { elev: x, az: $n(Cc(m), 360) };
}
function Rn(n, t) {
  return $n(n - t + 180, 360) - 180;
}
function No(n, t = Oi) {
  const e = n.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function vp(n) {
  const t = n.tilt_deg;
  return typeof t == "number" && Number.isFinite(t) ? t : 90;
}
const bp = (n) => Math.abs(vp(n) - 90) > 1e-9;
function Xb(n, t, e, s) {
  const i = ue(s), o = ue(t - e), a = ue(n);
  return Math.sin(i) * Math.cos(a) * Math.cos(o) + Math.cos(i) * Math.sin(a);
}
const Yb = Math.cos(ue(89.5));
function xp(n, t, e, s = Oi) {
  if (t <= 0) return !1;
  const i = No(n, s);
  return bp(n) ? Xb(t, e, i, vp(n)) > Yb : Math.abs(Rn(e, i)) < 89.5;
}
function $p(n, t, e, s, i = Oi) {
  const o = (S) => {
    const C = n[S];
    return typeof C == "number" && Number.isFinite(C) ? C : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: d } = t, h = (S, C) => Array.from({ length: ti }, (k, L) => {
    const z = a + (L + 0.5) / ti * r;
    return { x0: a + L / ti * r, x1: a + (L + 1) / ti * r, bot: S(z), top: C };
  }), p = Rn(s, No(n, i));
  if (bp(n)) {
    const S = xp(n, e, s, i);
    return S && d > c ? { lit: 1, strips: h(() => c, d) } : { lit: S ? 1 : 0, strips: h(() => c, c) };
  }
  if (e <= 0 || Math.abs(p) >= 89.5) return { lit: 0, strips: h(() => c, c) };
  if (!Object.keys(n).length || d <= c) return { lit: 1, strips: d > c ? h(() => c, d) : [] };
  const u = Math.tan(ue(e));
  let f = d;
  o("ovh_depth") > 0 && (f = Math.min(f, (o("ovh_height") || d) - o("ovh_depth") * u / Math.cos(ue(p))));
  const x = p < 0 ? "l" : "r", m = o(`wall_${x}_depth`), b = o(`wall_${x}_height`), g = o("wall_r_x"), v = Math.sin(ue(Math.abs(p))), A = h((S) => {
    const C = p < 0 ? S : g - S;
    let k = c;
    return m > 0 && (p < 0 || g > 0) && v > 0.01 && C < m * v / Math.cos(ue(p)) && (k = Math.max(k, (b || 1 / 0) - Math.max(C, 0) * u / v)), k;
  }, f), w = A.reduce((S, C) => S + Math.max(0, C.top - C.bot), 0);
  return { lit: Math.min(w / ti / (d - c), 1), strips: A };
}
function Zb(n, t, e, s, i = Oi) {
  return $p(n, t, e, s, i).lit;
}
const ii = (n) => typeof n == "number" && Number.isFinite(n) ? n : 0;
function wp(n) {
  return Array.isArray(n) ? n.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: ii(t.win_x), win_w: ii(t.win_w), win_bottom: ii(t.win_bottom), win_top: ii(t.win_top) })) : [];
}
function Nc(n) {
  const t = n.trim();
  if (!t) return [];
  const e = Ns(t);
  return e.ok && Array.isArray(e.value) ? wp(e.value) : null;
}
function Qb(n) {
  return JSON.stringify(n);
}
function tx(n) {
  const t = {};
  for (const s of Co) t[s] = Zt(String(n[s] ?? "")) ?? 0;
  const e = Zt(String(n.facade_az ?? ""));
  return t.facade_az = e, t.tilt_deg = Zt(String(n.tilt_deg ?? "")), t;
}
function ao(n, t) {
  const e = n.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function ex(n, t) {
  const e = n[n.length - 1];
  return e ? { name: t, win_x: sx(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const sx = (n) => Math.round(n * 1e3) / 1e3;
function Pc(n) {
  const t = er.filter((e) => !(n[e] >= 0));
  return n.win_top <= n.win_bottom && t.push("top"), t;
}
function ya(n, t) {
  const e = (c) => Math.max(0, ii(n[c])), s = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...s), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function Lc(n, t) {
  const e = ue(n - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function kp(n, t) {
  const [e, s, i] = n.split("-").map(Number);
  return new Date(e, (s || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function Mp(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${n.getFullYear()}-${t(n.getMonth() + 1)}-${t(n.getDate())}`;
}
function nx(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(n / 60))}:${t(n % 60)}`;
}
var ix = Object.defineProperty, cn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && ix(t, e, i), i;
};
const Je = 360, xe = 26, he = 0.14, Ui = 0.55, Re = (n) => (Math.round(n * 10) / 10).toFixed(1), Ic = (n) => `${Math.round(n * 100)} %`, Dc = { lat: 48.14, lon: 11.58 }, Yr = class Yr extends ce {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = Mp(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? Dc.lat, e = this.lon ?? Dc.lon, { elev: s, az: i } = gp(kp(this.date, this.minutes), t, e), o = Rn(i, No(this.geo));
    return { elev: s, az: i, g: o, on: xp(this.geo, s, i) };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => $p(this.geo, o, t.elev, t.az)), s = [
      ["front", l("Inside"), l("View from inside")],
      ["top", l("Top"), l("Top view (outside up)")],
      ["side", l("Side"), l("Side cut (outside right)")]
    ], i = this.view === "top" ? this.topView(t, e) : this.view === "side" ? this.sideView(t) : this.frontView(e);
    return y`<div class="bar"><div class="tabs" role="tablist" aria-label=${l("Drawing")}>
        ${s.map(
      ([o, a, r]) => y`<button type="button" role="tab" title=${r} aria-selected=${this.view === o ? "true" : "false"}
            @click=${() => this.view = o}>${a}</button>`
    )}
        </div>
        <span class="cap">${s.find(([o]) => o === this.view)[2]}</span>
      </div>
      <div class="drawing" role="tabpanel">${i}</div>
      ${this.renderPreview(t, e)}`;
  }
  renderPreview(t, e) {
    const s = t.g < 0 ? l("from the left") : l("from the right"), i = typeof this.geo.facade_az != "number";
    return y`<div class="preview">
      <div class="when">
        <input id="fd" type="date" aria-label=${l("Date")} .value=${this.date} @change=${(o) => this.date = o.target.value || this.date} />
        <label for="ft" class="time">${nx(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => y`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${ao(o, a)} <b>${Ic(e[a].lit)}</b></span>`
    ) : y`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: Re(t.elev), az: Re(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${s}` : l("not on the facade")}
        ${i ? y` · ${l("facade azimuth empty: preview with {az}°", { az: Oi })}` : E}
        ${this.lat === null ? y` · ${l("location unknown: preview for Munich")}` : E}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const s = this.geo, i = ya(s, this.windows), o = i.x0 - he - 0.3, a = i.x1 + he + 0.3, r = (Je - 2 * xe) / (a - o), c = i.depth + 0.4, d = xe + 26, h = Math.round((c + Ui) * r + d + xe), p = (k) => xe + (k - o) * r, u = (k) => d + (c - k) * r, f = (k) => Math.max(0, Number(s[k]) || 0), x = f("wall_r_x") || i.x1, m = No(s), b = (k, L, z, J) => L > 0 ? R`<rect class="wall ${z > 0 ? "low" : ""}" x=${p(k)} y=${u(L)} width=${he * r} height=${L * r} />
          <text class="lbl mid" x=${p(k + he / 2)} y=${u(L) - 4}>${J} ${Re(L)} m</text>` : E, g = Je - 12, v = 6, $ = Lc(0, m), A = Lc(t.az, m), w = { x: p((i.x0 + x) / 2), y: u(i.depth / 2) }, S = Math.min(Je, h) / 2 - 16, C = { x: w.x + A.dx * S, y: w.y + A.dy * S };
    return R`<svg viewBox="0 0 ${Je} ${h}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${p(o)} y=${u(0)} width=${(a - o) * r} height=${Ui * r} />
      <text class="lbl" x=${p(o) + 4} y=${u(-Ui) - 4}>${l("inside")}</text>
      ${f("ovh_depth") > 0 ? R`<rect class="ceil" x=${p(Math.min(0, i.x0))} y=${u(f("ovh_depth"))} width=${(x - Math.min(0, i.x0)) * r} height=${f("ovh_depth") * r} />
          <text class="lbl end" x=${p(x) - 6} y=${u(f("ovh_depth")) + 12}>${l("ceiling")} ${Re(f("ovh_depth"))} m</text>` : E}
      ${t.on ? this.windows.map((k) => {
      const L = p(k.win_x + k.win_w / 2);
      return R`<line class="ray" x1=${L} y1=${u(0)} x2=${L + A.dx * 2 * S} y2=${u(0) + A.dy * 2 * S} />`;
    }) : E}
      ${b(-he, f("wall_l_depth"), f("wall_l_height"), l("left"))}
      ${f("wall_r_x") > 0 ? b(f("wall_r_x"), f("wall_r_depth"), f("wall_r_height"), l("right")) : E}
      <line class="glassline" x1=${p(o)} y1=${u(0)} x2=${p(a)} y2=${u(0)} />
      ${this.windows.map((k, L) => {
      const z = p(k.win_x), J = p(k.win_x + k.win_w);
      return R`<line class="glass-top" x1=${z + 1} y1=${u(0)} x2=${J - 1} y2=${u(0)} />
          ${e[L].lit > 0 ? R`<line class="glass-top" style="stroke:#facc15" x1=${z + 1} y1=${u(0)} x2=${z + 1 + (J - z - 2) * e[L].lit} y2=${u(0)} />` : E}
          <text class="lbl mid" x=${(z + J) / 2} y=${u(0) + 14}>${ao(k, L)}</text>`;
    })}
      <circle cx=${p(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${g - 10} cy=${v + 10} r="14" />
        <line class="needle" x1=${g - 10} y1=${v + 10} x2=${g - 10 + $.dx * 11} y2=${v + 10 + $.dy * 11} />
        <text class="lbl strong mid" x=${g - 10 + $.dx * 22} y=${v + 13 + $.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(m)}°</text>
      ${t.elev > 0 ? R`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(Je - 8, Math.max(8, C.x))} cy=${Math.min(h - 8, Math.max(8, C.y))} r="7" />` : E}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, s = ya(e, this.windows), i = s.x0 - he - 0.3, o = s.x1 + he + 0.3, a = (Je - 2 * xe) / (o - i), r = s.height + 0.35, c = Math.round(r * a + 2 * xe), d = (m) => xe + (m - i) * a, h = (m) => xe + (r - m) * a, p = (m) => Math.max(0, Number(e[m]) || 0), u = p("wall_r_x") || s.x1, f = (m, b, g) => b > 0 ? R`<rect class="wall ${g > 0 ? "low" : ""}" x=${d(m)} y=${h(g || r)} width=${he * a} height=${(g || r) * a} />` : E, x = p("ovh_depth") > 0 ? p("ovh_height") || Math.max(0, ...this.windows.map((m) => m.win_top)) : 0;
    return R`<svg viewBox="0 0 ${Je} ${c}" role="img" aria-label=${l("View from inside")}>
      ${x > 0 ? R`<rect class="slab" x=${d(Math.min(0, s.x0))} y=${h(x + he)} width=${(u - Math.min(0, s.x0)) * a} height=${he * a} />
          <text class="lbl" x=${d(Math.min(0, s.x0)) + 4} y=${h(x + he) - 4}>${l("ceiling")} ${Re(x)} m</text>` : E}
      ${f(-he, p("wall_l_depth"), p("wall_l_height"))}
      ${p("wall_r_x") > 0 ? f(p("wall_r_x"), p("wall_r_depth"), p("wall_r_height")) : E}
      ${p("wall_l_depth") > 0 && p("wall_l_height") > 0 ? R`<text class="lbl" x=${d(0) + 3} y=${h(p("wall_l_height")) - 3}>${Re(p("wall_l_height"))} m</text>` : E}
      ${p("wall_r_x") > 0 && p("wall_r_depth") > 0 && p("wall_r_height") > 0 ? R`<text class="lbl end" x=${d(p("wall_r_x")) - 3} y=${h(p("wall_r_height")) - 3}>${Re(p("wall_r_height"))} m</text>` : E}
      ${this.windows.map((m, b) => m.win_top > m.win_bottom && m.win_w > 0 ? R`<rect class="glass" x=${d(m.win_x)} y=${h(m.win_top)} width=${m.win_w * a} height=${(m.win_top - m.win_bottom) * a} />
          ${t[b].strips.map((v) => {
      const $ = Math.max(v.bot, m.win_bottom), A = Math.min(v.top, m.win_top);
      return A > $ ? R`<rect class="lit" x=${d(v.x0)} y=${h(A)} width=${(v.x1 - v.x0) * a + 0.4} height=${(A - $) * a} />` : E;
    })}
          <text class="lbl strong mid" x=${d(m.win_x + m.win_w / 2)} y=${h(m.win_top) + 12}>${ao(m, b)}</text>
          <text class="lbl strong mid" x=${d(m.win_x + m.win_w / 2)} y=${h(m.win_bottom) - 6}>${Ic(t[b].lit)}</text>` : E)}
      <line class="floor" x1=${d(i)} y1=${h(0)} x2=${d(o)} y2=${h(0)} />
      <circle cx=${d(0)} cy=${h(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${d(0) + 5} y=${h(0) + 13}>x = 0</text>
      ${p("wall_r_x") > 0 ? R`<text class="lbl end" x=${d(p("wall_r_x"))} y=${h(0) + 13}>${Re(p("wall_r_x"))} m</text>` : E}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, s = ya(e, this.windows), i = ($) => Math.max(0, Number(e[$]) || 0), o = s.depth + 0.6, a = -Ui, r = s.height + 0.35, c = Math.min((Je - 2 * xe) / (o - a), 150 / r), d = Math.round(r * c + 2 * xe), h = ($) => xe + ($ - a) * c + (Je - 2 * xe - (o - a) * c) / 2, p = ($) => xe + (r - $) * c, u = Math.max(0, ...this.windows.map(($) => $.win_top)), f = this.windows.length ? Math.min(...this.windows.map(($) => $.win_bottom)) : 0, x = i("ovh_depth"), m = x > 0 ? i("ovh_height") || u : 0, b = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, g = x > 0 && t.on ? m - x * b : u, v = Math.min(u, g);
    return R`<svg viewBox="0 0 ${Je} ${d}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${h(a)} y=${p(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${h(a) + 4} y=${p(r) + 12}>${l("inside")}</text>
      ${x > 0 ? R`<rect class="slab" x=${h(0)} y=${p(m + he)} width=${x * c} height=${he * c} />
          <text class="lbl end" x=${h(x)} y=${p(m) + 12}>${Re(x)} m · ${Re(m)} m</text>` : E}
      ${u > f ? R`<rect class="glass" x=${h(0) - 3} y=${p(u)} width="6" height=${(u - f) * c} />` : E}
      ${t.on && v > f ? R`<rect class="lit" x=${h(0) - 3} y=${p(v)} width="6" height=${(v - f) * c} />` : E}
      ${t.on ? R`<line class="ray" x1=${h(0)} y1=${p(Math.max(f, v))} x2=${h(o)} y2=${p(Math.max(f, v) + (o - 0) * b)} />` : E}
      <line class="floor" x1=${h(a)} y1=${p(0)} x2=${h(o)} y2=${p(0)} />
      ${t.on ? R`<text class="lbl end" x=${h(o) - 2} y=${p(0) - 4}>${l("profile angle {p}°", { p: Re(Math.atan(b) * 180 / Math.PI) })}</text>` : E}
    </svg>`;
  }
};
Yr.styles = Vt`
    :host { display: block; }
    .bar { display: flex; align-items: center; gap: 4px 10px; flex-wrap: wrap; margin-bottom: 6px; }
    .cap { font-size: 12px; color: var(--yaac-muted); }
    .tabs { display: flex; gap: 2px; padding: 2px; border-radius: 9px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); }
    .tabs button { font: inherit; font-size: 12px; padding: 4px 10px; border: 0; border-radius: 7px; background: none; color: var(--yaac-muted); cursor: pointer; white-space: nowrap; }
    .tabs button[aria-selected="true"] { background: var(--yaac-surface); color: var(--yaac-text); font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25); }
    .drawing { display: flex; justify-content: center; border-radius: 10px; background: var(--yaac-surface-2); }
    svg { width: 100%; max-width: 520px; height: auto; max-height: 250px; display: block; }
    .lbl { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .lbl.strong { fill: var(--yaac-text); font-weight: 600; }
    .lbl.mid { text-anchor: middle; }
    .lbl.end { text-anchor: end; }
    .room { fill: var(--yaac-surface); }
    .glassline { stroke: var(--yaac-muted); stroke-width: 2; }
    .glass { fill: rgba(96, 165, 250, 0.28); stroke: #60a5fa; stroke-width: 1.2; }
    .glass-top { stroke: #60a5fa; stroke-width: 5; stroke-linecap: butt; }
    .lit { fill: rgba(250, 204, 21, 0.85); }
    .wall { fill: var(--yaac-muted); fill-opacity: 0.55; }
    .wall.low { fill-opacity: 0.25; stroke: var(--yaac-muted); stroke-dasharray: 3 2; stroke-width: 1; }
    .ceil { fill: var(--yaac-muted); fill-opacity: 0.14; stroke: var(--yaac-muted); stroke-dasharray: 5 3; stroke-width: 1; }
    .slab { fill: var(--yaac-muted); fill-opacity: 0.55; }
    .floor { stroke: var(--yaac-muted); stroke-width: 1.5; }
    .ray { stroke: #eab308; stroke-width: 1.2; stroke-dasharray: 4 3; }
    .sun { fill: #facc15; stroke: #eab308; stroke-width: 1.5; }
    .sun.off { fill: var(--yaac-surface); stroke: var(--yaac-muted); }
    .compass circle { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .needle { stroke: var(--yaac-error); stroke-width: 2; stroke-linecap: round; }
    .normal { stroke: var(--yaac-accent); stroke-width: 1.5; marker-end: none; }
    .preview { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; margin-top: 8px; font-size: 13px; }
    /* Date, time and slider on a row of their own: the chips change width with their values, and a
       slider sharing their row would resize under the pointer and jump. */
    .when { display: flex; flex: 1 1 100%; gap: 8px; align-items: center; min-width: 0; }
    .when .time { flex: 0 0 auto; min-width: 5ch; text-align: right; }
    .preview input[type="range"] { flex: 1 1 auto; min-width: 0; width: 100%; margin: 0; accent-color: #eab308; touch-action: none; }
    .preview input[type="date"] { font: inherit; padding: 3px 6px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface); color: var(--yaac-text); }
    .readout { flex: 1 1 100%; color: var(--yaac-muted); font-size: 12px; }
    .chips { display: contents; }
    .chip { padding: 3px 9px; border-radius: 999px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); font-size: 12px; }
    .chip b { font-variant-numeric: tabular-nums; display: inline-block; min-width: 4.5ch; text-align: right; }
    .chip.sunny { background: rgba(250, 204, 21, 0.25); border-color: #eab308; }
    .time { font-variant-numeric: tabular-nums; font-weight: 600; }
  `;
let Ze = Yr;
cn([
  j({ attribute: !1 })
], Ze.prototype, "geo");
cn([
  j({ attribute: !1 })
], Ze.prototype, "windows");
cn([
  j({ attribute: !1 })
], Ze.prototype, "lat");
cn([
  j({ attribute: !1 })
], Ze.prototype, "lon");
cn([
  D()
], Ze.prototype, "date");
cn([
  D()
], Ze.prototype, "minutes");
cn([
  D()
], Ze.prototype, "view");
Ft("yaac-facade-view", Ze);
const ox = "simple", Sp = (n) => (n == null ? void 0 : n.advanced) === !0;
function ax(n, t) {
  var e;
  return t === ox && ((e = n == null ? void 0 : n.simple) != null && e.length) ? n.simple : null;
}
function ro(n, t, e) {
  return e.showAdvanced ? n : n.filter((s) => (e.simple ? e.simple.includes(s) : !Sp(t[s])) || e.isSet(s));
}
function ga(n, t, e) {
  return n.length - ro(n, t, { ...e, showAdvanced: !1 }).length;
}
let _p = !1;
const rx = () => _p, lx = (n) => {
  _p = n;
};
var cx = Object.defineProperty, ft = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && cx(t, e, i), i;
};
const bn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, va = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, ba = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, Zr = class Zr extends We {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.liveOutputs = {}, this.typeActions = !1, this.typeSheet = !1, this.codePolicy = null, this.site = null, this.planId = "", this.quickTitles = [], this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.touchedCurves = /* @__PURE__ */ new Set(), this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.tp = {}, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.showAdvanced = rx(), this.fields = [], this.tracker = new Cb(""), this.tick = 0, this.onFieldInput = (t) => {
      const e = t.target;
      (e instanceof HTMLTextAreaElement || e instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(e.type)) && this.tracker.begin();
    }, this.onEditBegin = () => this.tracker.begin(), this.onEditEnd = () => {
      this.tracker.end(this.snapshot()), this.tick++;
    }, this.onKey = (t) => {
      t.stopPropagation();
      const e = Ab(t);
      if (e && !this.isTextField(t.composedPath()[0])) {
        t.preventDefault(), this.doHistory(e);
        return;
      }
      t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = no(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const s = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Rm().then(() => {
      const o = { ...this.raw };
      for (const r of s) o[r.key] === JSON.stringify(t[r.key]) && (o[r.key] = Ri(t[r.key]));
      const a = this.snapshot();
      this.raw = o, this.tracker.adopt(a, this.snapshot());
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.tp = { ...this.block.tparams ?? {} };
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = fm("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = Mm(mh(i, t.limits), this.ports, this.code);
      this.limits = Object.fromEntries(Object.entries(o).map(([a, r]) => [a, String(r)]));
      for (const a of this.portsBefore.in) a.name in t && (e[a.name] = this.rawConst(a, t[a.name]));
      this.raw = e;
    }
    this.addEventListener("keydown", this.onKey), this.renderRoot.addEventListener("input", this.onFieldInput), this.renderRoot.addEventListener("change", this.onEditEnd), this.renderRoot.addEventListener("edit-begin", this.onEditBegin), this.renderRoot.addEventListener("edit-end", this.onEditEnd), this.tracker.reset(this.snapshot());
  }
  /** The pending values the undo covers (code, ports and limits of code blocks have their own editors). */
  snapshot() {
    return JSON.stringify([this.raw, [...this.touchedCurves], this.comment, this.blockId, this.expose, this.hand, this.retain, this.tp]);
  }
  restore(t) {
    const [e, s, i, o, a, r, c, d] = JSON.parse(t);
    this.raw = e, this.touchedCurves = new Set(s), this.comment = i, this.blockId = o, this.expose = a, this.hand = r, this.retain = c, this.tp = d, this.hexDraft = null, this.winDraft = {};
  }
  doHistory(t) {
    const e = t === "undo" ? this.tracker.undo(this.snapshot()) : this.tracker.redo(this.snapshot());
    e !== null && this.restore(e), this.tick++;
  }
  updated() {
    super.updated();
    const t = this.tracker.history;
    this.tracker.change(this.snapshot()), this.tracker.history !== t && this.tick++;
  }
  /** Dialog texts of the param fields for stored params (missing ones show the default). */
  rawFrom(t) {
    const e = {};
    for (const s of this.fields) {
      const i = Object.prototype.hasOwnProperty.call(t, s.key), o = i ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "json" ? e[s.key] = i ? Ri(o) : "" : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : xt(o) : s.kind === "number" ? e[s.key] = i ? xt(o) : "" : e[s.key] = String(o ?? "");
    }
    return e;
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  isTextField(t) {
    return t instanceof HTMLTextAreaElement || t instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(t.type) || t instanceof HTMLElement && t.isContentEditable;
  }
  /** Enter inserts a line break here instead of applying (text areas, the code editor). */
  multiline(t) {
    return t instanceof HTMLTextAreaElement || t instanceof HTMLElement && t.isContentEditable;
  }
  /** Fields shown now: for code blocks the constants of the edited inputs. */
  currentFields() {
    if (this.entry.type === xs) {
      const e = String(this.raw[is] ?? "");
      return this.fields.map((s) => s.meta.group ? { ...s, default: rm(this.entry, e, s.key) } : s);
    }
    if (!this.entry.code) return this.fields;
    const t = xo(this.entry, { ports: gn(this.ports) });
    return no(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : xt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: Ac(this.entry, t.key) ? Bb(String(this.rawOf(t)), String(t.default ?? "")) : this.isCurve(t) ? Ih(String(this.rawOf(t)), String(t.default)) : this.checkBlinds(t, ql(t, this.rawOf(t))) }));
  }
  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  checkBlinds(t, e) {
    if (this.entry.type !== qa || !e.ok || e.value === void 0) return e;
    const s = t.key === "blinds" ? (() => {
      const i = Mo(JSON.stringify(e.value));
      return i.ok ? qh(i.rows) : [l("Not valid JSON or YAML")];
    })() : t.key === "profiles" ? (() => {
      const i = Jh(JSON.stringify(e.value));
      return i.ok ? Yh(i.rows, this.cfgSchema) : [l("Not valid JSON or YAML")];
    })() : t.key === "texts" ? (() => {
      const i = Zh(JSON.stringify(e.value));
      return i.ok ? Qh(i.rows) : [l("Not valid JSON or YAML")];
    })() : [];
    return s.length ? { ok: !1, error: s.join(" ") } : e;
  }
  /** The POINTS text of the characteristic curve (checked like the engine, sorted by x on apply). */
  isCurve(t) {
    return this.entry.type === "INTERP" && t.key === "POINTS";
  }
  apply(t = !1) {
    var h, p;
    const e = this.parsed();
    if (e.some(({ r: u }) => !u.ok) || this.idProblem() || this.codeProblems()) return;
    const s = this.entry.code, i = s ? this.limitValues() : {};
    if (s && !t && Sm(s, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Zs in this.block.params ? { [Zs]: this.block.params[Zs] } : {};
    s && (o.code = this.code, o.ports = gn(this.ports), o.limits = so(s, i));
    const a = this.wiredNow();
    for (const { f: u, r: f } of e)
      u.input && a.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : f.ok && f.value !== void 0 && (o[u.key] = f.value);
    const r = {};
    for (const [u, f] of Object.entries(this.expose)) {
      const x = {};
      (h = f.name) != null && h.trim() && (x.name = f.name.trim()), (p = f.unit) != null && p.trim() && (x.unit = f.unit.trim()), r[u] = x;
    }
    const c = {};
    for (const [u, f] of Object.entries(this.hand)) (f.on || f.ha) && (c[u] = { on: f.on, value: f.value, ha: !!f.ha });
    const d = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (d.retain = this.retain), this.typeSheet && (d.tparams = this.tparamsNow()), s && (d.portMap = $m(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return y`${this.block.id}`;
    const t = this.idProblem();
    return y`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${t ?? l("Block id (click to rename)")} aria-label=${l("Block id (click to rename)")}
      @pointerdown=${(e) => e.stopPropagation()} @input=${(e) => this.blockId = e.target.value} />`;
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e }, Ac(this.entry, t) && (this.touchedCurves = /* @__PURE__ */ new Set([...this.touchedCurves, t]));
  }
  /** On commit, a duration like "15m" in a time-unit number field becomes the number in the field's unit. */
  commitDuration(t, e) {
    if (t.kind !== "number" && t.kind !== "optional") return;
    const s = e.target;
    if (Zt(s.value) !== null) return;
    const i = xh(s.value, t.meta.unit);
    i !== null && (s.value = xt(i), this.set(t.key, s.value));
  }
  renderInput(t, e) {
    var d;
    const s = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), a = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return y`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${gb(this.entry, t.key)}
        @change=${(h) => this.set(t.key, h.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return y`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${i}
        @change=${(h) => this.set(t.key, h.target.checked)} />${s ? l("1 (on)") : l("0 (off)")}</label>`;
    if (t.kind === "choice")
      return y`<select .value=${String(s)} @change=${o}>
        ${t.meta.options.map((h) => y`<option value=${h} ?selected=${h === String(s)}>${h}</option>`)}</select>`;
    const r = this.entry.cfg && t.meta.group ? this.cfgPlaceholder(t) : null;
    if (t.kind === "optional" && t.type === "BOOL")
      return y`<select .value=${String(s)} @change=${o}>
        <option value="" ?selected=${s === ""}>${r ?? l("empty: hold last value")}</option>
        <option value="false" ?selected=${s === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${s === "true"}>${l("1 (on)")}</option></select>`;
    if ((this.entry.category === "ref" || this.entry.category === "jump") && t.key === "name")
      return y`<yaac-combo placeholder=${this.entry.category === "jump" ? l("e.g. sun_shading") : l("e.g. setpoint_living")} .value=${String(s)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((d = t.meta.suggest) != null && d.length))
      return y`<yaac-combo .value=${String(s)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const h = Ub(String(s)), p = (f, x, m) => this.set(t.key, ma(h.map((b, g) => g === f ? { ...b, [x]: m } : b))), u = (f, x, m, b) => y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${b}" placeholder=${m} .value=${h[f][x]} @change=${(g) => p(f, x, g.target.value)} />`;
      return y`<div class="program">
        ${h.map(
        (f, x) => y`<div class="prow">
            ${u(x, "days", l("daily"), "7em")} ${u(x, "time", "06:00", "4.5em")} = ${u(x, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, ma(h.filter((m, b) => b !== x)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, ma([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? y`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : E}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return y`<yaac-combo .value=${String(s)} placeholder=${l("empty = state")} .options=${xb(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: xt(t.default) }) : "");
    return t.kind === "json" ? y`<textarea rows=${Math.min(10, Math.max(2, String(s).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(s)} placeholder=${i ? l("wired") : c}
        ?disabled=${i} @input=${o}></textarea>` : y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${i ? l("wired") : c} ?disabled=${i} @input=${o} @change=${(h) => this.commitDuration(t, h)} />`;
  }
  /** The type parameters as they are edited now: only params this block still has. */
  tparamsNow() {
    const t = new Set(this.fields.filter((e) => !e.input).map((e) => e.key));
    return Object.fromEntries(Object.entries(this.tp).filter(([e]) => t.has(e)).map(([e, s]) => [e, s.trim()]));
  }
  /** Block type sheet: checkbox that offers the param to the instances, with its label. */
  renderTypeParam(t) {
    const e = t.key in this.tp, s = (i) => {
      const o = { ...this.tp };
      i === null ? delete o[t.key] : o[t.key] = i, this.tp = o;
    };
    return y`<div class="tparam">
      <label class="check"><input type="checkbox" .checked=${e}
        @change=${(i) => s(i.target.checked ? "" : null)} />${l("Type parameter")}</label>
      ${e ? y`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.tp[t.key]}
            placeholder=${l("Label on the block (empty = {name})", { name: t.key })} @input=${(i) => s(i.target.value)} />` : E}
    </div>`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : E;
    return y`<div class="row">
      <label title=${t.key}>${oe(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? y`<div class="err">${e}</div>` : E}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? y`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : E}
        ${this.entry.type === mi && t.key === "webhook_id" ? this.renderWebhookUrl() : E}
        ${this.typeSheet && !t.input ? this.renderTypeParam(t) : E}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return y`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = oy(t, this.baseUrl || location.origin), s = () => {
      var i;
      return void ((i = navigator.clipboard) == null ? void 0 : i.writeText(e).then(() => this.copied = !0).catch(() => {
      }));
    };
    return y`<div class="webhook-url">
      <code>${e}</code>
      <button type="button" title=${l("Copy URL")} @click=${s}>${this.copied ? l("Copied") : l("Copy")}</button>
    </div>
    <div class="help">${l("Anyone who knows this URL can send to the block: share it like a password.")}</div>`;
  }
  setExpose(t, e) {
    const s = { ...this.expose };
    e ? s[t] = e : delete s[t], this.expose = s;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs).filter(([, s]) => Ao(s));
    if (!t.length || this.entry.type.startsWith("OUT_")) return E;
    const e = (s, i, o) => {
      var a;
      return y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[s]) == null ? void 0 : a[i]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(s, { ...this.expose[s], [i]: r.target.value })} />`;
    };
    return y`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([s, i]) => {
      const o = s in this.expose;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${oe(this.entry, s)}</label>
          <div>
            ${o ? y`${e(s, "name", l("Name (empty = plan, block, output)"))}
                  ${i === "BOOL" ? E : e(s, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${i === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : y`<div class="help">${i}</div>`}
          </div>
        </div>`;
    })}`;
  }
  setHand(t, e) {
    const s = this.entry.outputs[t], i = this.hand[t] ?? { on: !1, value: s === "BOOL" ? !1 : 0, ha: !1 };
    this.hand = { ...this.hand, [t]: { ...i, ...e } };
  }
  /** Keep the state (timer, latch, ramp ...) across a Home Assistant restart; only blocks with a state. */
  renderRetain() {
    return this.entry.retain ? y`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : E;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Ao(e));
    return t.length ? y`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, s]) => {
      const i = this.hand[e], o = s === "BOOL" ? y`<label class="check"><input type="checkbox" .checked=${!!(i != null && i.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${l("Manual value 1")}</label>` : y`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(i == null ? void 0 : i.value) === null || (i == null ? void 0 : i.value) === void 0 ? "" : String(i.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(i != null && i.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${oe(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${i != null && i.on ? l("Output is at the manual value") : l("Automatic")}${i != null && i.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: s === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : E;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const i = this.fields.find((r) => r.key === e), o = i ? ql(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return y`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /** BLINDS: table of the blinds and the own texts, synced with the two JSON fields below. */
  renderBlinds() {
    const t = this.fields.find((e) => e.key === "blinds");
    return y`<h3>${l("Blinds")}</h3>
      <yaac-blinds-editor .blinds=${String(this.raw.blinds ?? "")} .profiles=${String(this.raw.profiles ?? "")} .schema=${this.cfgSchema} .texts=${String(this.raw.texts ?? "")} .fallback=${t == null ? void 0 : t.default}
        @change=${(e) => {
      const { key: s, value: i } = e.detail, o = Ns(i);
      this.set(s, o.ok ? Ri(o.value) : i);
    }}></yaac-blinds-editor>
      <div class="help">${l("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: this.block.id } }))}>${l("Blinds demo…")}</button>
        <span class="help">${l("Runs this block on a simulated day (the plan as saved in the editor; apply changes first).")}</span></div>`;
  }
  /** LIGHT_SCENE_MGR: scene matrix (scenes x lamps), synced with the `scenes` and `auto_scene` fields below. */
  renderScenes() {
    return y`<h3>${l("Scenes")}</h3>
      <yaac-scene-editor .scenes=${String(this.raw.scenes ?? "")} .auto=${String(this.raw.auto_scene ?? "")} .targets=${String(this.raw.targets ?? "")}
        .loadPlan=${this.planLoad} .states=${this.states} .status=${this.liveOutputs.STATUS} .clearLearned=${this.sceneClearLearned}
        @change=${(t) => {
      const { key: e, value: s } = t.detail, i = Ns(s);
      this.set(e, i.ok ? Ri(i.value) : s);
    }}></yaac-scene-editor>
      <div class="help">${l("A lamp that is not in a scene is left as it is; Off switches it off. A change at a lamp is learned into the active scene (badge “learned”).")}</div>`;
  }
  /** CALENDAR: the events of the chosen calendar (list, add, edit, delete). */
  renderCalendar() {
    const t = String(this.raw.entity_id ?? "");
    return y`<h3>${l("Events")}</h3>
      <yaac-calendar-editor .entityId=${t} .api=${this.calendarApi} .quick=${this.quickTitles}></yaac-calendar-editor>
      <div class="help">${l("Changes are written to the calendar at once. A local calendar (Home Assistant integration Local Calendar) can be edited here; calendars that do not support writing are read-only.")}</div>`;
  }
  /** CENTRAL_*: the target selection (all compatible blocks of all plans), synced with the `targets` field. */
  renderCentral() {
    return y`<h3>${l("Targets")}</h3>
      <yaac-central-targets .value=${String(this.raw.targets ?? "")} domain=${tu(this.entry.bus_domain)} .planId=${this.planId} .blockId=${this.block.id} .load=${this.centralLoad}
        @change=${(t) => this.set("targets", t.detail.value)}
        @jump=${(t) => this.dispatchEvent(new CustomEvent("central-jump", { detail: t.detail }))}></yaac-central-targets>
      <div class="help">${l("The plans of the targets are not changed; only this plan is saved. Commands run once in every running target, states reach a target again whenever its plan starts.")}</div>`;
  }
  /** INTERP: graphical editor of the points (table + plot), synced with the POINTS text field. */
  renderCurve() {
    const t = this.liveInputs.IN;
    return y`<h3>${l("Characteristic")}</h3>
      <yaac-curve-editor .value=${String(this.raw.POINTS ?? "")} .outside=${String(this.raw.OUTSIDE ?? "hold")}
        .live=${typeof t == "number" ? t : void 0}
        @change=${(e) => this.set("POINTS", e.detail.value)}></yaac-curve-editor>
      <div class="help">${l("Drag points or use the arrow keys; double-click the plot to add one. Rows are sorted by x.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * SETPOINT_LEARN: the heating and cooling offset curves over the outdoor temperature in the
   * curve editor (online the learned ones); an edit goes to ``curve_heat``/``curve_cool`` and the
   * block takes it over.
   */
  renderLearnCurves() {
    var c;
    const t = zb(this.entry), e = t ? this.liveInputs[t] : void 0, s = oo(this.entry), i = (d) => String(this.raw[d] ?? "").trim() !== "" ? this.raw[d] : this.entry.params[d], o = ((c = s[0]) == null ? void 0 : c.ofs.replace(/ofs_heat$/, "unit")) ?? "unit", a = ["K", "°C", "°K", ""].includes(String(this.raw[o] ?? this.entry.params[o] ?? "K").trim()), r = s.some((d) => d.output !== void 0 && typeof this.liveOutputs[d.output] == "string");
    return y`${s.map((d) => {
      const h = Hb({
        param: String(this.raw[d.key] ?? ""),
        touched: this.touchedCurves.has(d.key),
        live: d.output === void 0 ? void 0 : this.liveOutputs[d.output],
        flat: Fb(i(d.grid.min), i(d.grid.max), i(d.grid.step), i(d.ofs))
      });
      return y`<h3>${d.key.endsWith("curve_cool") ? l("Cooling offset curve") : l("Heating offset curve")}</h3>
          <yaac-curve-editor .value=${h} .outside=${"hold"} .live=${typeof e == "number" ? e : void 0}
            .yRange=${[-3, 3]} .ySnap=${a ? 0.1 : void 0} .follow=${d.key.endsWith("curve_cool") ? "right" : "left"}
            @change=${(p) => this.set(d.key, p.detail.value)}></yaac-curve-editor>`;
    })}
      <div class="help">${r ? l("Shows the learned curves (x: outdoor temperature °C, y: offset K). An edit replaces the learned curve when applied.") : l("Shows the curve params; the learned curves are shown in online mode. An edit replaces the learned curve when applied.")}
        ${typeof e == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const s = this.wiredNow(), i = this.entry.input_defaults, o = Hy(this.raw, s, this.liveInputs, i, e), a = Ho(o, e), r = _r(o, e), c = xi(o.slice(0, 3).map((m) => m ?? 0)), d = e.channels.every((m) => s.has(m)), h = Mr.every((m) => s.has(m)), p = this.hexDraft ?? jh(o) ?? "", u = this.hexDraft !== null && !Sr(this.hexDraft), f = (m, b = null) => {
      this.hexDraft = b, m && (this.raw = m);
    }, x = (m, b) => {
      const g = s.has(m), v = o[b], $ = g ? void 0 : t.get(m);
      return y`<div class="mix-row">
        <label for="mix-${m}" title=${m}>${oe(this.entry, m)}</label>
        <input id="mix-${m}" type="range" min="0" max=${Ei(m, e)} step="1" class="ch-${m}" .value=${String(v ?? 0)} ?disabled=${g}
          aria-label=${oe(this.entry, m)} @input=${(A) => f(Er(this.raw, s, m, Number(A.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${$ ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${oe(this.entry, m)} ?disabled=${g}
          .value=${g ? v === null ? "" : String(v) : String(this.raw[m] ?? "")}
          placeholder=${g ? "–" : xt(i[m])} title=${g ? l("wired") : l("Default {value}", { value: xt(i[m]) })}
          @input=${(A) => f(Uy(this.raw, s, m, A.target.value, e))} />
        <span class="help">${g ? v === null ? l("wired") : `${l("wired")} · ${l("live")}` : E}</span>
        ${$ ? y`<div class="err">${$}</div>` : E}
      </div>`;
    };
    return y`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${zh(a)}` : ""}
            title=${e.type === bi ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${h} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(m) => f(rc(this.raw, s, m.target.value))} />
          <input type="text" class="hex ${u ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${p} ?disabled=${h}
            @input=${(m) => {
      const b = m.target.value;
      f(rc(this.raw, s, b), b);
    }}
            @change=${() => {
      u || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(x)}</div>
        <div class="help">${d ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((m) => s.has(m)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === bi ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return Nc(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", Qb(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, s, i) {
    const o = t.map((a) => ({ ...a }));
    if (s === "name") o[e].name = i;
    else {
      const a = Zt(i);
      a !== null && (o[e][s] = a);
    }
    this.setWindows(o, s === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${s}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Zt(t) === null || Zt(t) < 0) ? !0 : this.facadeWindows().some((t) => Pc(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var f, x;
    const e = this.facadeWindows(), s = Nc(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((m) => [m.key, m])), o = (m) => {
      const b = i.get(m);
      if (!b) return E;
      const g = t.get(m);
      return y`<div class="fac-field">
        <label title=${b.desc}>${m}${b.meta.unit ? y` <span class="unit">[${b.meta.unit}]</span>` : E}</label>
        ${this.renderInput(b, g)}
        ${g ? y`<div class="err">${g}</div>` : E}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = i.get("tilt_deg"), d = tx(this.raw), h = (m) => Number(d[m]) || 0, p = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${xt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${xt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${xt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), u = Co.some((m) => t.get(m));
    return y`<h3>${l("Balcony / facade")}</h3>
      ${a ? y`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(m) => this.set("facade_az", m.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? y`<div class="err">${r}</div>` : E}
          </div>` : E}
      ${c ? y`<div class="fac-az">
            <label for="fac-tilt">tilt_deg <span class="unit">[°]</span></label>
            <input id="fac-tilt" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${t.get("tilt_deg") ? "bad" : ""}
              .value=${String(this.raw.tilt_deg ?? "")} placeholder=${l("empty = vertical wall (90)")} @input=${(m) => this.set("tilt_deg", m.target.value)} />
            <div class="help">${c.desc}</div>
            ${t.get("tilt_deg") ? y`<div class="err">${t.get("tilt_deg")}</div>` : E}
          </div>` : E}
      <yaac-facade-view .geo=${d} .windows=${e} .lat=${((f = this.site) == null ? void 0 : f.lat) ?? null} .lon=${((x = this.site) == null ? void 0 : x.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${u}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${p.length ? p.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${Co.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, s)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const s = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (Zt(r) === null || Zt(r) < 0);
      return y`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${ao(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(d) => this.typeWindowCell(t, i, a, d.target.value)} />`;
    };
    return y`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${er.map((i) => y`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = Pc(i);
      return y`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${er.map((r) => s(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? y`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : E}`;
    })}
      </div>
      ${e ? y`<div class="err">${l("Not valid JSON or YAML")}</div>` : E}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, ex(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Basic / advanced -----------------------------------------------------------------
  /** The parameters: the basic ones (and those with a value), all of them with the Advanced switch on. */
  renderParams(t, e) {
    const s = t.map((r) => r.key), i = { isSet: this.setKeys() }, o = new Set(ro(s, this.entry.meta, { ...i, showAdvanced: this.showAdvanced })), a = ga(s, this.entry.meta, i);
    return y`<h3>${l("Parameters")} ${this.renderAdvancedSwitch(s, a)}</h3>${t.filter((r) => o.has(r.key)).map((r) => this.renderField(r, e.get(r.key)))}`;
  }
  /** Keys that have a value of their own: stored in the plan or typed here (they show without the switch). */
  setKeys() {
    const t = this.rawFrom({});
    return (e) => Object.prototype.hasOwnProperty.call(this.block.params, e) || this.raw[e] !== void 0 && this.raw[e] !== t[e];
  }
  /** The switch between the basic and all parameters; nothing when none of ``keys`` is advanced. */
  renderAdvancedSwitch(t, e) {
    if (!t.some((i) => Sp(this.entry.meta[i]))) return E;
    const s = () => {
      this.showAdvanced = !this.showAdvanced, lx(this.showAdvanced);
    };
    return y`<button type="button" class="link adv-switch" aria-pressed=${this.showAdvanced ? "true" : "false"}
      title=${l("Advanced parameters are rarely needed; one with a value always shows.")} @click=${s}>${this.showAdvanced ? l("Basic only") : l("Advanced ({n})", { n: e })}</button>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[pe] && (this.entry = hh(this.entry, { [pe]: t }), this.fields = no(this.entry, { [pe]: t }), this.raw = this.rawFrom({ [pe]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = cm(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const s = typeof e == "boolean" ? e ? l("1 (on)") : l("0 (off)") : xt(e);
    return l("from CFG / default: {value}", { value: s });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((a) => [a.key, a])), s = (a) => this.raw[a] !== "" && this.raw[a] !== void 0, i = Fa(this.entry), o = { isSet: s };
    return y`<h3>${l("Settings (override)")} ${this.renderAdvancedSwitch(i, ga(i, this.entry.meta, o))}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${lm(this.entry, this.cfgSchema).map(({ title: a, keys: r }) => {
      const c = ro(r, this.entry.meta, { ...o, showAdvanced: this.showAdvanced });
      if (!c.length) return E;
      const d = c.filter(s);
      return y`<details class="grp cfg-group" ?open=${d.length > 0 || c.some((h) => t.get(h))}>
          <summary>${a || l("Settings")}${d.length ? y`<span class="dev-badge">${l("{n} changed", { n: d.length })}</span>` : E}
            <span class="sum">${d.join(", ")}</span></summary>
          ${c.map((h) => e.get(h)).filter((h) => !!h).map((h) => this.renderField(h, t.get(h.key)))}
        </details>`;
    })}`;
  }
  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  renderCfg(t) {
    var p, u;
    const e = this.entry, s = this.currentParams(), i = String(this.raw[is] ?? ""), o = String(this.raw[pe] ?? ""), a = new Map(this.currentFields().map((f) => [f.key, f])), r = ((p = e.meta[pe]) == null ? void 0 : p.options) ?? [], c = ((u = e.meta[is]) == null ? void 0 : u.options) ?? [""], d = mr(e, { [pe]: o }), h = ax(d, i);
    return y`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(pe) ? "bad" : ""} @change=${(f) => this.changeKind(f.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((f) => y`<option value=${f} ?selected=${f === o}>${am(e, f)}</option>`)}
        </select>
      </div>
      ${d ? y`<div class="help">${d.texts.text}</div>` : y`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? y`<div class="cfg-preset">
            <label for="cfg-preset">${(d == null ? void 0 : d.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(f) => this.set(is, f.target.value)}>
              ${c.map((f) => y`<option value=${f} ?selected=${f === i}>${om(e, f)}</option>`)}
            </select>
          </div>` : E}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${this.renderCfgSwitch(e, s, h)}
      ${jl(e).map(({ title: f, keys: x }) => {
      const m = ro(x, e.meta, { showAdvanced: this.showAdvanced, simple: h, isSet: (g) => eo(e, s, g) === "set" });
      if (!m.length) return E;
      const b = dm(e, s, x);
      return y`<details class="grp cfg-group" ?open=${m.some((g) => t.get(g))}>
          <summary>${f}${b.length ? y`<span class="dev-badge">${l("{n} changed", { n: b.length })}</span>` : E}
            <span class="sum">${b.join(", ")}</span></summary>
          <div class="cfg-grid">${m.map((g) => this.renderCfgField(a.get(g), t.get(g), eo(e, s, g)))}</div>
        </details>`;
    })}`;
  }
  /** The Advanced switch of a Settings block (all keys of all groups; simple mode narrows the basic list). */
  renderCfgSwitch(t, e, s) {
    const i = jl(t).flatMap((r) => r.keys), o = ga(i, t.meta, { simple: s, isSet: (r) => eo(t, e, r) === "set" }), a = s ? y`<span class="help">${l("Simple mode: only the essential settings show.")}</span> ` : E;
    return o > 0 || this.showAdvanced ? y`<div class="cfg-preset">${a}${this.renderAdvancedSwitch(i, o)}</div>` : E;
  }
  renderCfgField(t, e, s) {
    const i = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : E, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? y`<input id=${o} type="checkbox" .checked=${!!a} @change=${(d) => this.set(t.key, d.target.checked)} />` : y`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : xt(t.default)}
            @input=${(d) => this.set(t.key, d.target.value)} @change=${(d) => this.commitDuration(t, d)} />`, c = s === "set" ? l("Changed here") : s === "preset" ? l("Changed by the preset") : l("Default");
    return y`<div class="cfg-field ${s ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? y`<div class="err">${e}</div>` : E}
      ${t.desc ? y`<div class="help">${t.desc}</div>` : E}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? yb(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: h, r: p }) => [h.key, p.ok ? void 0 : p.error])), i = new Set(Fa(t)), o = this.fields.filter((h) => !h.input && !i.has(h.key) && kh(h, this.raw)), a = this.fields.filter((h) => h.input), r = this.idProblem(), c = this.wiredNow(), d = !!r || this.codeProblems() || t.type === xn && this.facadeProblems() || e.some(({ f: h, r: p }) => !p.ok && !(h.input && c.has(h.key)));
    return y`
      <div class="card ${t.code || t.type === xn || t.type === xs || t.type === "INTERP" || oo(t).length ? "wide" : ""} ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? "xwide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          ${li(t.type) ? y`<button class="ghost-btn" title=${l("Documentation of this block (opens a new tab)")} @click=${() => pp(t.type)}>?</button>` : E}
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>${li(t.type) ? "ⓘ" : "?"}</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : y`<div class="body">
          ${t.desc ? (t.type === xn || t.type === xs) && !this.descOpen ? y`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : y`<p class="desc">${t.desc}</p>` : E}
          ${r ? y`<p class="err">${r}</p>` : E}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? y`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : E}
          ${this.warning() ? y`<p class="warn">${this.warning()}</p>` : E}
          ${t.code ? this.renderCode() : E}
          ${t.type === "INTERP" ? this.renderCurve() : E}
          ${t.type === "CALENDAR" ? this.renderCalendar() : E}
          ${t.type === qa ? this.renderBlinds() : E}
          ${t.type === Ou ? this.renderScenes() : E}
          ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? this.renderCentral() : E}
          ${oo(t).length ? this.renderLearnCurves() : E}
          ${o.length && t.type !== xn && t.type !== xs ? this.renderParams(o, s) : E}
          ${t.type === xn ? this.renderFacade(s) : E}
          ${t.type === xs ? this.renderCfg(s) : E}
          ${i.size ? this.renderSettings(s) : E}
          ${Es(t.type) ? this.renderMixer(s, Es(t.type)) : E}
          ${a.length && !Es(t.type) ? y`<h3>${l("Constants at inputs")}</h3>${a.map((h) => this.renderField(h, s.get(h.key)))}` : E}
          ${t.type === "SCALE" ? this.renderScale() : E}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(h) => this.comment = h.target.value}></textarea>
        </div>`}
        <footer>
          <span style="margin-right:auto;display:flex;gap:6px" data-tick=${this.tick}>
            <button type="button" title=${l("Undo (Ctrl+Z)")} aria-label=${l("Undo (Ctrl+Z)")} ?disabled=${!fp(this.tracker.history)} @click=${() => this.doHistory("undo")}>↶</button>
            <button type="button" title=${l("Redo (Ctrl+Y)")} aria-label=${l("Redo (Ctrl+Y)")} ?disabled=${!mp(this.tracker.history)} @click=${() => this.doHistory("redo")}>↷</button>
          </span>
          ${this.typeActions && t.type === "FRAME" ? y`<button @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : E}
          ${this.typeActions && re(t.type) ? y`<button @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : E}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${d} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : E}
      </div>`;
  }
  // -- Help view ---------------------------------------------------------------------
  /** Params as they are edited now (unparseable fields keep their saved value). */
  currentParams() {
    const t = { ...this.block.params };
    for (const { f: e, r: s } of this.parsed())
      s.ok && (s.value === void 0 ? delete t[e.key] : t[e.key] = s.value);
    return t;
  }
  renderHelpPort(t, e) {
    if (!t) return y`<div class="bh-txt ${e}"></div>`;
    const s = e === "in" ? this.liveInputs[t.name] : void 0;
    return y`<div class="bh-txt ${e}">
      <div class="bh-name"><span class="bh-dir">${e === "in" ? l("Input") : l("Output")}</span><b>${t.label}</b> <span class="bh-type t-${t.type} ${t.bundle ? "bundle" : ""}">${t.bundle ? l("DATA bundle") : t.type}</span>
        ${t.wired ? y`<span class="bh-val">${l("wired")}${typeof s == "number" ? ` · ${xt(s)}` : ""}</span>` : e === "in" ? y`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : E}</div>
      ${t.desc ? y`<div class="help">${t.desc}</div>` : E}</div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), s = t.code ? xo(t, { ports: gn(this.ports) }) : t, i = Gb(s, e, this.wiredNow()), o = qb(i), a = o.length, r = [...i.inputs, ...i.outputs].some((c) => c.label.length > 14);
    return y`<div class="body bh ${r ? "bh-list" : ""}">
      ${t.desc ? y`<p class="desc">${t.desc}</p>` : E}
      ${a ? y`<div class="bh-cols"><h3 class="in">${i.inputs.length ? l("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${i.outputs.length ? l("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${t.color}">
            ${o.map(([c, d], h) => y`
              ${this.renderHelpPort(c, "in")}
              <div class="bh-pin in ${c ? `t-${c.type}` : "none"} ${c != null && c.bundle ? "bundle" : ""} ${c != null && c.wired ? "wired" : ""}"></div>
              <div class="bh-body ${h === 0 ? "top" : ""} ${h === a - 1 ? "bottom" : ""}">
                <span class="pn">${(c == null ? void 0 : c.label) ?? ""}</span>
                ${h === 0 ? y`<span class="bh-sym" style="background:${t.color}">${t.symbol}</span>` : y`<span></span>`}
                <span class="pn r">${(d == null ? void 0 : d.label) ?? ""}</span></div>
              <div class="bh-pin out ${d ? `t-${d.type}` : "none"} ${d != null && d.bundle ? "bundle" : ""}"></div>
              ${this.renderHelpPort(d, "out")}`)}
          </div>` : E}
      ${i.params.length ? y`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${i.params.map((c) => y`<div class="bh-param">
              <div class="bh-name"><b>${c.key}</b>${c.unit ? y` <span class="unit">[${c.unit}]</span>` : E}</div>
              <div><span class="bh-val ${c.changed ? "set" : ""}">= ${c.value || "—"}</span>
                ${c.changed ? y`<span class="help"> · ${l("Default {value}", { value: c.def || "—" })}</span>` : E}
                <div class="help">${c.desc || l("No description")}</div></div></div>`)}
          </div>` : E}
      <p class="help">${l("Highlighted values differ from the default. Inputs without a wire use their constant.")}</p>
      ${li(t.type) ? y`<p class="help"><a href=${hp(t.type) ?? ""} target="_blank" rel="noopener">${l("Full documentation of this block")} ↗</a></p>` : E}
    </div>`;
  }
  // -- Python code block ---------------------------------------------------------
  limitValues() {
    return Object.fromEntries(Object.entries(this.limits).map(([t, e]) => [t, Number(e.trim().replace(",", "."))]));
  }
  /** Ports, limits or code length are not acceptable (Apply is disabled). */
  codeProblems() {
    const t = this.entry.code;
    if (!t) return !1;
    const e = this.limitValues();
    return Hl(t, e).size || ra(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : Wa(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = vh(this.code, gn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const s = ym(this.ports, t, e);
    s !== this.ports && (this.ports = s, this.code = Cm(this.code, gn(s), t, s[t][s[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const s = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !s || !i || s === i || ra(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = Om(this.code, s, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, s) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (s.name !== void 0 && s.name !== i.name || s.type && s.type !== i.type)) {
      const o = { ...this.raw };
      (!s.type || s.type === i.type) && (o[s.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(vm(this.ports, t, e, s));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: gn(this.ports), limits: so(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(t)).errors;
      } catch (t) {
        this.checkErrors = [String(t.message ?? t)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(t, e, s, i) {
    var h;
    const o = this.entry.code, a = this.ports[t], r = (p) => this.changePort(t, s, p), c = t === "in" && e.invalid === "default", d = (p) => {
      const u = wm(e.type, p);
      r({ default: u.ok ? u.value : p });
    };
    return y`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(p) => r({ name: p.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, s)} />
      <select aria-label=${l("Type")} .value=${la(e)} @change=${(p) => r(xm(p.target.value))}>
        ${o.types.map((p) => y`<option value=${p} ?selected=${p === la(e)}>${p}</option>`)}
        ${o.types.includes("DATA") ? y`<option value=${$o} ?selected=${la(e) === $o} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : E}
      </select>
      ${t === "in" ? y`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(p) => r({ invalid: p.target.value })}>
            ${o.invalid.map((p) => {
      var u;
      return y`<option value=${p} ?selected=${p === (e.invalid ?? "skip")}>${((u = va[p]) == null ? void 0 : u.call(va)) ?? p}</option>`;
    })}
          </select>` : E}
      ${c ? y`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${km(e.type, e.default)}
            @change=${(p) => d(p.target.value)} />` : E}
      <button type="button" title=${l("Move up")} ?disabled=${s === 0} @click=${() => this.setPorts(Fl(this.ports, t, s, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${s === a.length - 1} @click=${() => this.setPorts(Fl(this.ports, t, s, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(gm(this.ports, t, s))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(p) => r({ desc: p.target.value })} />
      ${i ? y`<div class="err">${((h = ba[i]) == null ? void 0 : h.call(ba)) ?? i}</div>` : E}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, s = this.limitValues().ports || e.limits.ports, i = ra(this.ports, e.reserved), o = this.ports[t];
    return y`<h3>${t === "in" ? l("Inputs") : l("Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > s ? y`<div class="err">${l("At most {n}", { n: s })}</div>` : E}
      <button type="button" class="port-add" ?disabled=${o.length >= s} @click=${() => this.addPortTo(t, s)}>
        + ${t === "in" ? l("Input") : l("Output")}</button>
      ${o.length === s ? y`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n: s })}</div>` : E}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), s = Hl(t, e), i = Object.keys(so(t, e)).length;
    return y`<details class="limits" ?open=${i > 0 || s.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = s.get(o);
      return y`<div class="row">
          <label>${((r = bn[o]) == null ? void 0 : r.call(bn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? y`<div class="err">${this.limitProblemText(o, a)}</div>` : E}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${yr(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(t.limits).map(([o, a]) => [o, String(a)]))}>${l("Reset to defaults")}</button>
    </details>`;
  }
  limitProblemText(t, e) {
    const s = this.entry.code;
    return e === "below" ? l("Must not be below the time per run") : e === "min" ? l("A whole number of at least {min}", { min: s.min[t] }) : l("{min} to {max}", { min: s.min[t], max: s.max[t] ?? "" });
  }
  renderCode() {
    const t = this.entry.code, e = this.codePolicy, s = this.limitValues(), i = Wa(this.code), o = _m(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return y`
      ${e && !e.code ? y`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : E}
      ${e != null && e.imports ? y`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : E}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${i > (s.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: i, max: s.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? y`<span class="ok">${l("No problems found")}</span>` : E}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? y`<ul class="code-errors">${o.map(
      (r) => y`<li class="err">${r.line ? y`<a href="#" @click=${(c) => {
        var d;
        c.preventDefault(), (d = a()) == null || d.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${ie(r.text)}` : ie(r.text)}</li>`
    )}</ul>` : E}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = Ua(t, this.limitValues()), s = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = bn[i]) == null ? void 0 : a.call(bn)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
    });
    return y`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${s.map((i) => y`<li>${i}</li>`)}</ul>
        <p>${l("Higher limits let a faulty or slow block hold up Home Assistant for longer; lower ones switch it off sooner. The checks are no sandbox.")}</p>
        <footer>
          <button @click=${() => this.confirmLimits = !1}>${l("Back")}</button>
          <button class="primary" @click=${() => {
      this.confirmLimits = !1, this.apply(!0);
    }}>${l("Apply with these limits")}</button>
        </footer>
      </div>
    </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
Zr.styles = [zs, Jb];
let ct = Zr;
ft([
  j({ attribute: !1 })
], ct.prototype, "block");
ft([
  j({ attribute: !1 })
], ct.prototype, "entry");
ft([
  j({ attribute: !1 })
], ct.prototype, "wired");
ft([
  j({ attribute: !1 })
], ct.prototype, "refNames");
ft([
  j({ attribute: !1 })
], ct.prototype, "states");
ft([
  j({ attribute: !1 })
], ct.prototype, "baseUrl");
ft([
  j({ attribute: !1 })
], ct.prototype, "idError");
ft([
  j({ attribute: !1 })
], ct.prototype, "liveInputs");
ft([
  j({ attribute: !1 })
], ct.prototype, "liveOutputs");
ft([
  j({ type: Boolean })
], ct.prototype, "typeActions");
ft([
  j({ type: Boolean })
], ct.prototype, "typeSheet");
ft([
  j({ attribute: !1 })
], ct.prototype, "codePolicy");
ft([
  j({ attribute: !1 })
], ct.prototype, "codeCheck");
ft([
  j({ attribute: !1 })
], ct.prototype, "site");
ft([
  j({ attribute: !1 })
], ct.prototype, "cfgSchema");
ft([
  j()
], ct.prototype, "planId");
ft([
  j({ attribute: !1 })
], ct.prototype, "centralLoad");
ft([
  j({ attribute: !1 })
], ct.prototype, "planLoad");
ft([
  j({ attribute: !1 })
], ct.prototype, "sceneClearLearned");
ft([
  j({ attribute: !1 })
], ct.prototype, "calendarApi");
ft([
  j({ attribute: !1 })
], ct.prototype, "quickTitles");
ft([
  D()
], ct.prototype, "code");
ft([
  D()
], ct.prototype, "ports");
ft([
  D()
], ct.prototype, "limits");
ft([
  D()
], ct.prototype, "checkErrors");
ft([
  D()
], ct.prototype, "checking");
ft([
  D()
], ct.prototype, "confirmLimits");
ft([
  D()
], ct.prototype, "raw");
ft([
  D()
], ct.prototype, "touchedCurves");
ft([
  D()
], ct.prototype, "comment");
ft([
  D()
], ct.prototype, "blockId");
ft([
  D()
], ct.prototype, "expose");
ft([
  D()
], ct.prototype, "hand");
ft([
  D()
], ct.prototype, "retain");
ft([
  D()
], ct.prototype, "tp");
ft([
  D()
], ct.prototype, "hexDraft");
ft([
  D()
], ct.prototype, "copied");
ft([
  D()
], ct.prototype, "help");
ft([
  D()
], ct.prototype, "winDraft");
ft([
  D()
], ct.prototype, "descOpen");
ft([
  D()
], ct.prototype, "showAdvanced");
ft([
  D()
], ct.prototype, "tick");
Ft("yaac-block-dialog", ct);
var dx = Object.defineProperty, ms = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && dx(t, e, i), i;
};
const Qr = class Qr extends We {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(ae(this.plan).map((t) => [t.id, ss(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Zt(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Jl(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Jl(this.values), e = (s) => (i) => s(i.target.value);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? y`<div class="err">${t.name}</div>` : E}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(as)} .value=${this.group} .options=${this.groups}
              @change=${(s) => this.group = s.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? y`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? y`<div class="err">${t.cycle_ms}</div>` : E}</div></div>` : E}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${ae(this.plan).map(
      (s) => y`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[s.id] !== !1}
                @change=${(i) => this.sheetsOn = { ...this.sheetsOn, [s.id]: i.target.checked }} />${s.name}</label>`
    )}
            <div class="help">${l("A switched-off sheet is stopped like a stopped plan: its blocks do not run and send nothing.")}</div></div></div>
        </div>
        <footer>
          <button @click=${() => this.dispatchEvent(new CustomEvent("close"))}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${Object.keys(t).length > 0} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
Qr.styles = zs;
let Oe = Qr;
ms([
  j({ attribute: !1 })
], Oe.prototype, "plan");
ms([
  j({ type: Boolean })
], Oe.prototype, "saved");
ms([
  D()
], Oe.prototype, "name");
ms([
  D()
], Oe.prototype, "mode");
ms([
  D()
], Oe.prototype, "cycle");
ms([
  D()
], Oe.prototype, "enabled");
ms([
  D()
], Oe.prototype, "group");
ms([
  D()
], Oe.prototype, "sheetsOn");
ms([
  j({ attribute: !1 })
], Oe.prototype, "groups");
Ft("yaac-plan-dialog", Oe);
var hx = Object.defineProperty, Ti = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && hx(t, e, i), i;
};
const tl = class tl extends We {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(ei)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(ei(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(ei(t)) : s.delete(ei(t)), this.picked = s;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => y`<label class="check"><input type="checkbox" .checked=${this.picked.has(ei(t))}
              @change=${(e) => this.toggle(t, e.target.checked)} />${this.where(t)}</label>`
    )}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button @click=${() => this.apply(!1)}>${l("Only this block")}</button>
          <button class="primary" ?disabled=${!this.picked.size} @click=${() => this.apply(!0)}>${l("Rename selected")}</button>
        </footer>
      </div>`;
  }
};
tl.styles = zs;
let Ds = tl;
Ti([
  j()
], Ds.prototype, "from");
Ti([
  j()
], Ds.prototype, "to");
Ti([
  j()
], Ds.prototype, "planId");
Ti([
  j({ attribute: !1 })
], Ds.prototype, "links");
Ti([
  D()
], Ds.prototype, "picked");
const ei = (n) => `${n.plan_id}/${n.block_id}`;
Ft("yaac-ref-rename-dialog", Ds);
var px = Object.defineProperty, Ko = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && px(t, e, i), i;
};
const Wi = 140, Vi = 30, el = class el extends We {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = rv(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  setRow(t, e) {
    this.rows = { ...this.rows, [t]: e };
  }
  setField(t, e, s) {
    const i = this.rows[t];
    this.setRow(t, { ...i, raw: { ...i.raw, [e]: s } });
  }
  apply() {
    const t = wc(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, s = e.kind ? ap(e.kind, t.type, e.raw) : null, i = (s == null ? void 0 : s.errors) ?? {}, o = s && !Object.keys(i).length ? Qg(s.spec, t.type, pa(s.spec)) : null;
    return y`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? y`<svg width=${Wi} height=${Vi} viewBox="0 0 ${Wi} ${Vi}" role="img"
              aria-label=${l("Preview over {span}", { span: Qs(pa(s.spec)) })}>
              <title>${l("Preview over {span}", { span: Qs(pa(s.spec)) })}</title>
              ${R`<rect width=${Wi} height=${Vi} rx="4"></rect><path d=${tv(o, Wi, Vi)}></path>`}</svg>` : E}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, lv(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${Wo(t.type).map((a) => y`<option value=${a} ?selected=${e.kind === a}>${op(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? y`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = Gg(a), d = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return y`<label class="field">
                <span>${Jg(a)}${c ? y` <span class="hint">[${c}]</span>` : E}</span>
                ${typeof r == "boolean" ? y`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(h) => this.setField(t.id, a, h.target.checked)} />${r ? l("on") : l("off")}</span>` : y`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(h) => this.setField(t.id, a, h.target.value)} />`}
                ${i[a] ? y`<span class="err">${i[a]}</span>` : y`<span class="hint">${Number.isFinite(d) && d >= 60 ? Qs(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : E}
    </div>`;
  }
  render() {
    const t = Object.keys(wc(this.inputs, this.rows).errors).length > 0;
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((e) => this.renderInput(e)) : y`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${t} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
el.styles = [
  zs,
  Vt`
      .card { width: min(720px, calc(100% - 32px)); }
      .sig { display: flex; flex-direction: column; gap: 6px; padding: 8px 0; border-bottom: 1px solid var(--yaac-border); }
      .sig:last-child { border-bottom: none; }
      .head { display: flex; align-items: center; gap: 10px; }
      .head .name { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
      .head .name .src { color: var(--yaac-muted); font-weight: 400; }
      .head select { width: 140px; flex: 0 0 auto; }
      .head svg { flex: 0 0 auto; }
      .head svg path { fill: none; stroke: var(--yaac-accent); stroke-width: 1.5; }
      .head svg rect { fill: var(--yaac-surface-2); }
      .fields { display: flex; flex-wrap: wrap; gap: 6px 10px; padding-left: 2px; }
      .field { display: flex; flex-direction: column; gap: 2px; width: 110px; font-size: 12px; }
      .field input[type="text"] { height: 30px; }
      .field .check { height: 30px; }
      .field .hint { color: var(--yaac-muted); font-size: 11px; min-height: 13px; }
      .field .err { margin-top: 0; font-size: 11px; }
    `
];
let rn = el;
Ko([
  j({ attribute: !1 })
], rn.prototype, "inputs");
Ko([
  j({ attribute: !1 })
], rn.prototype, "signals");
Ko([
  j()
], rn.prototype, "mode");
Ko([
  D()
], rn.prototype, "rows");
Ft("yaac-signal-dialog", rn);
const Rc = 50;
function wn(n) {
  var e;
  const t = (e = n.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((s) => s && typeof s.name == "string") : [];
}
function ux(n, t, e) {
  const s = { name: t, overrides: structuredClone(e) }, i = n.findIndex((o) => o.name === t);
  return i < 0 ? [...n, s] : n.map((o, a) => a === i ? s : o);
}
function fx(n, t) {
  return n.filter((e) => e.name !== t);
}
function mx(n) {
  const t = new Set(n.map((s) => s.name));
  let e = n.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function jc(n, t) {
  return t.trim() ? !n.some((e) => e.name === t) && n.length >= Rc ? l("At most {n} scenarios per plan", { n: Rc }) : "" : l("Enter a name");
}
function Ep(n) {
  const t = n.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...n.overrides.map((s) => Number(s.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: Qs(e) });
}
function yx(n) {
  return n.overrides.map((t) => `+${Qs(t.dt)}  ${zc[t.kind] ? l(zc[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const zc = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function xa(n, t) {
  return t && wn(n).some((e) => e.name === t) ? t : "";
}
class gx {
  constructor(t) {
    this.scenarios = t, this.label = l("Scenarios");
  }
  do(t) {
    this.before = t.plan.sim === void 0 ? void 0 : structuredClone(t.plan.sim);
    const e = { ...t.plan.sim ?? {} };
    delete e.scenarios;
    const s = this.scenarios.length ? { ...e, scenarios: structuredClone(this.scenarios) } : e;
    Object.keys(s).length ? t.plan.sim = s : delete t.plan.sim;
  }
  undo(t) {
    this.before === void 0 ? delete t.plan.sim : t.plan.sim = structuredClone(this.before);
  }
}
var vx = Object.defineProperty, Ir = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && vx(t, e, i), i;
};
const sl = class sl extends We {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = mx(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || jc(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = jc(this.scenarios, t), s = this.scenarios.some((i) => i.name === t);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(i) => i.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? y`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(i) => this.name = i.target.value}
                    @keydown=${(i) => {
      i.key === "Enter" && (i.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${s ? l("Replace") : l("Save")}</button>
                </div>
                ${e ? y`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : y`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (i) => y`<div class="item" title=${yx(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${Ep(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : y`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
sl.styles = [
  zs,
  Vt`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let jn = sl;
Ir([
  j({ attribute: !1 })
], jn.prototype, "scenarios");
Ir([
  j({ type: Boolean })
], jn.prototype, "canSave");
Ir([
  D()
], jn.prototype, "name");
Ft("yaac-scenario-dialog", jn);
function Xe(n) {
  return Array.isArray(n) ? `[${n.map(Xe).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Xe(n[t])}`).join(",")}}` : JSON.stringify(n);
}
const Bc = /* @__PURE__ */ new Set(["x", "y", "sheet"]), bx = ["name", "group", "mode", "cycle_ms", "sheets"];
function Fc(n, t) {
  return Object.fromEntries(Object.entries(n).filter(([e]) => !t.has(e)));
}
const Hc = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}${n.delay ? "~" : ""}`;
function xx(n, t) {
  const e = new Map(n.blocks.map((b) => [b.id, b])), s = new Map(t.blocks.map((b) => [b.id, b])), i = [...s.keys()].filter((b) => !e.has(b)), o = [...e.keys()].filter((b) => !s.has(b)), a = [], r = [];
  for (const [b, g] of e) {
    const v = s.get(b);
    v && (Xe(Fc(g, Bc)) !== Xe(Fc(v, Bc)) ? a.push(b) : Xe(g) !== Xe(v) && r.push(b));
  }
  const c = new Map(n.wires.map((b) => [Hc(b), b])), d = new Map(t.wires.map((b) => [Hc(b), b])), h = [...d.keys()].filter((b) => !c.has(b)).length, p = [...c.keys()].filter((b) => !d.has(b)).length, u = [...c].filter(([b, g]) => d.has(b) && Xe(g) !== Xe(d.get(b))).length, f = bx.filter((b) => Xe(n[b] ?? (b === "group" ? "" : null)) !== Xe(t[b] ?? (b === "group" ? "" : null))), x = i.length + o.length + a.length + h + p + f.length, m = r.length + u;
  return {
    blocksAdded: i,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: h,
    wiresRemoved: p,
    wiresRerouted: u,
    settings: f,
    layoutOnly: !x && m > 0,
    same: !x && !m
  };
}
function $x(n) {
  if (n.same) return l("No differences");
  if (n.layoutOnly) return l("Only the layout differs");
  const t = [], e = [
    n.blocksAdded.length ? `+${n.blocksAdded.length}` : "",
    n.blocksRemoved.length ? `−${n.blocksRemoved.length}` : "",
    n.blocksChanged.length ? l("{n} changed", { n: n.blocksChanged.length }) : ""
  ].filter(Boolean);
  e.length && t.push(`${l("Blocks")}: ${e.join(" ")}`);
  const s = [n.wiresAdded ? `+${n.wiresAdded}` : "", n.wiresRemoved ? `−${n.wiresRemoved}` : ""].filter(Boolean);
  return s.length && t.push(`${l("Wires")}: ${s.join(" ")}`), n.settings.length && t.push(l("Plan settings")), (n.blocksMoved.length || n.wiresRerouted) && t.push(l("layout")), t.join(" · ");
}
function wx(n) {
  switch (n) {
    case "save":
      return l("Saved");
    case "tune":
      return l("Changed online");
    case "hand":
      return l("Manual mode");
    case "meta":
      return l("Renamed or moved");
    case "sheet":
      return l("Sheet switched on/off");
    case "restore":
      return l("Restored");
    case "delete":
      return l("Deleted");
    default:
      return "";
  }
}
function kx(n) {
  return n < 1e3 ? `${n} B` : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)} kB` : `${(n / 1e6).toFixed(1)} MB`;
}
var Mx = Object.defineProperty, Un = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Mx(t, e, i), i;
};
function Po(n) {
  return n ? new Date(n * 1e3).toLocaleString(Gp(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const nl = class nl extends We {
  constructor() {
    super(...arguments), this.planId = "", this.planName = "", this.viewing = 0, this.data = null, this.error = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.addEventListener("keydown", this.onKey), this.load();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  async load() {
    try {
      this.data = await this.api.planHistory(this.planId);
    } catch (t) {
      this.error = t.message;
    }
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent(t, { detail: { rev: e } }));
  }
  what(t) {
    const e = wx(t.kind);
    return y`${e || "—"}${t.restored_from !== void 0 ? y` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : E}
      ${t.note ? y`<div class="note">${t.note}</div>` : E}`;
  }
  row(t) {
    return y`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Po(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${kx(t.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", t.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", t.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const t = this.data, e = t == null ? void 0 : t.current;
    return y`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? y`<div class="err">${this.error}</div>` : t ? y`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${e ? y`<tr class="cur"><td class="num">${e.rev}</td><td>${Po(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : E}
                    ${t.revisions.map((s) => this.row(s))}
                  </tbody>
                </table>
                ${t.revisions.length ? E : y`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : y`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
nl.styles = [
  zs,
  Vt`
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th { text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
        color: var(--yaac-muted); padding: 4px 6px; border-bottom: 1px solid var(--yaac-border); }
      td { padding: 6px; border-bottom: 1px solid var(--yaac-border); vertical-align: top; }
      td.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
      td.what .note { color: var(--yaac-muted); font-size: 12px; }
      tr.cur td { background: color-mix(in srgb, var(--yaac-accent) 8%, transparent); }
      tr.on td { background: color-mix(in srgb, var(--yaac-accent) 16%, transparent); }
      td.act { white-space: nowrap; text-align: right; }
      td.act button { padding: 4px 10px; }
      .tag { font-size: 11px; color: var(--yaac-muted); }
    `
];
let ps = nl;
Un([
  j({ attribute: !1 })
], ps.prototype, "api");
Un([
  j()
], ps.prototype, "planId");
Un([
  j()
], ps.prototype, "planName");
Un([
  j({ type: Number })
], ps.prototype, "viewing");
Un([
  D()
], ps.prototype, "data");
Un([
  D()
], ps.prototype, "error");
Ft("yaac-history-dialog", ps);
function qo(n, t) {
  const e = n.filter((i) => i.type === Nt).map((i) => ({ id: i.id, r: Qt(i, Q(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), s = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = Qt(i, Q(t, i)), a = e.find((r) => r.id !== i.id && pr(r.r, o));
    a && s.set(i.id, a.id);
  }
  return s;
}
function Ln(n, t, e) {
  const s = [...e].map((o) => n.find((a) => a.id === o && a.type === Nt)).filter((o) => !!o).map((o) => ({ id: o.id, r: Qt(o, Q(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of n) {
    const a = Qt(o, Q(t, o));
    s.some((r) => r.id !== o.id && pr(r.r, a)) && i.add(o.id);
  }
  return i;
}
const oi = (n) => n.type === Nt && n.params.collapsed === !0;
function Op(n, t, e, s) {
  return {
    type: `${Nt}:${n.id}`,
    category: "area",
    symbol: "",
    color: Sx,
    doc: "",
    title: "",
    desc: "",
    port_desc: {},
    inputs: Object.fromEntries(t.map((i) => [i.name, i.type])),
    outputs: Object.fromEntries(e.map((i) => [i.name, i.type])),
    params: {},
    input_defaults: {},
    meta: {},
    box: s
  };
}
const Sx = "#78909c", Uc = (n) => (n.comment ?? "").split(/\r?\n/)[0].trim();
function Wc(n, t, e, s) {
  return t.filter((i) => s.test(i.type) && e.get(i.id) === n.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const kn = (n, t, e) => `${n}|${t}|${e}`;
function _x(n, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = n.filter(oi);
  if (!s.length) return e;
  e.hidden = Ln(n, t, s.map((o) => o.id));
  const i = qo(n, t);
  for (const o of s) {
    if (e.hidden.has(o.id)) continue;
    const a = Wc(o, n, i, As), r = Wc(o, n, i, Cs), c = (v) => String(v.params.name ?? "") || v.id, d = (v) => Math.max(0, ...v.map(($) => c($).length)), h = An(o.params), p = Math.max(h.w, La + 40, St((d(a) + d(r)) * 7 + 40, N), St(Uc(o).length * 7 + 50, N)), u = we + Math.max(a.length, r.length, 1) * zt, f = (v) => we + v * zt + zt / 2, x = [
      ...a.map((v, $) => ({ name: v.id, dir: "in", x: 0, y: f($) })),
      ...r.map((v, $) => ({ name: v.id, dir: "out", x: p, y: f($) }))
    ], m = Object.fromEntries([...a, ...r].map((v) => [v.id, c(v)])), b = (v) => {
      var $;
      return (($ = Q(t, v)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, g = Op(
      o,
      a.map((v) => ({ name: v.id, type: b(v) })),
      r.map((v) => ({ name: v.id, type: b(v) })),
      { w: p, h: u, ports: x, labels: m, collapsed: !0, area: h }
    );
    g.symbol = Uc(o), e.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const v of a)
      e.shown.set(kn(v.id, "IN", "in"), { id: o.id, port: v.id }), e.real.set(kn(o.id, v.id, "in"), { id: v.id, port: "IN" });
    for (const v of r)
      e.shown.set(kn(v.id, "OUT", "out"), { id: o.id, port: v.id }), e.real.set(kn(o.id, v.id, "out"), { id: v.id, port: "OUT" });
  }
  return e;
}
function Ex(n, t, e, s) {
  const i = (c, d) => e.filter((h) => c.test(h.type)).flatMap((h) => {
    const p = Dt(h, Q(s, h)).find((u) => u.dir === d);
    return p ? [{ name: h.id, dir: d, x: d === "in" ? 0 : t.width, y: p.y - n.y, type: Q(s, h).inputs.IN }] : [];
  }).sort((h, p) => h.y - p.y), o = i(As, "in"), a = i(Cs, "out"), r = Op(n, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: d, x: h, y: p }) => ({ name: c, dir: d, x: h, y: p }))
  });
  return { block: { id: n.id, type: r.type, x: n.x, y: n.y, params: {} }, entry: r };
}
const Ox = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/, Tp = /^[A-Za-z0-9_]+$/, Vc = 2 * N, Ap = (n) => As.test(n.type) || Cs.test(n.type), sr = (n, t) => n.y - t.y || n.x - t.x;
function Kc(n, t) {
  const e = n.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let i = 2;
  for (; s.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function Cp(n, t, e, s) {
  const i = [];
  for (const o of n)
    Ox.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !s.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !s.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, d) => c && a.indexOf(c) !== d))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function qc(n, t, e) {
  const s = structuredClone(n);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function Tx(n, t, e) {
  const s = structuredClone(n);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function Gc(n, t, e) {
  var v;
  const s = n.block(t);
  if ((s == null ? void 0 : s.type) !== Nt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = n.plan.blocks, o = Ln(i, n.catalog, [t]), a = qo(i, n.catalog), r = i.filter(($) => a.get($.id) === t && Ap($)), c = r.filter(($) => As.test($.type)).sort(sr), d = r.filter(($) => Cs.test($.type)).sort(sr), h = new Set(r.map(($) => $.id)), p = i.filter(($) => o.has($.id)), u = Cp(p, c, d, h), f = new Set(c.map(($) => $.id)), x = new Set(d.map(($) => $.id));
  for (const $ of n.plan.wires) {
    const A = o.has($.from[0]), w = o.has($.to[0]);
    A !== w && (w && !(f.has($.to[0]) && $.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), A && !(x.has($.from[0]) && $.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), Tp.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const m = Vc - Math.round(s.x / N) * N, b = Vc - Math.round(s.y / N) * N;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((v = e.desc) == null ? void 0 : v.trim()) ?? "",
    rev: 0,
    inputs: c.map(($) => $.id),
    outputs: d.map(($) => $.id),
    blocks: [qc(s, m, b), ...p.map(($) => qc($, m, b))],
    wires: n.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => Tx($, m, b))
  }, problems: u };
}
function Ax(n, t, e) {
  var f, x, m, b;
  const s = n.block(t), i = Ln(n.plan.blocks, n.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = n.newId(Ps(e.id)), r = { id: a, type: Ps(e.id), x: s.x, y: s.y, params: {} }, c = [];
  for (const g of e.inputs) (x = (f = n.block(g)) == null ? void 0 : f.neg) != null && x.includes("IN") && c.push(g);
  c.length && (r.neg = c);
  for (const g of e.outputs) {
    const v = n.block(g);
    (m = v == null ? void 0 : v.expose) != null && m.OUT && ((r.expose ?? (r.expose = {}))[g] = structuredClone(v.expose.OUT)), (b = v == null ? void 0 : v.hand) != null && b.OUT && ((r.hand ?? (r.hand = {}))[g] = structuredClone(v.hand.OUT));
  }
  s.sheet && (r.sheet = s.sheet);
  const d = new Set(e.inputs), h = new Set(e.outputs), p = [];
  for (const g of n.plan.wires) {
    const v = o.has(g.from[0]), $ = o.has(g.to[0]);
    v !== $ && ($ && d.has(g.to[0]) && p.push({ from: g.from, to: [a, g.to[0]], ...g.delay ? { delay: !0 } : {} }), v && h.has(g.from[0]) && p.push({ from: [a, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const u = n.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new Fe([new $r(u), new In([r], p)], l("Replace area with block")), id: a };
}
const Cx = (n) => `${js}${n}`;
function Np(n) {
  const t = Wd(Cx(n.id), n.name);
  return t.rev = n.rev, t.blocks = structuredClone(n.blocks), t.wires = structuredClone(n.wires), t;
}
function Nx(n, t, e) {
  const s = Np(n), i = /* @__PURE__ */ new Set();
  for (const o of s.blocks)
    n.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: s, fed: i };
}
function Px(n, t, e) {
  const s = n.blocks.map((x) => {
    const m = structuredClone(x);
    return delete m.sheet, m;
  }), i = qo(s, t), o = s.filter((x) => x.type === Nt && !i.has(x.id)), a = o.length === 1 ? o[0].id : void 0, r = s.filter((x) => Ap(x) && (!i.has(x.id) || i.get(x.id) === a)), c = (x, m) => {
    const b = new Set(m.map((v) => v.id)), g = x.filter((v) => b.has(v));
    return [...g, ...m.filter((v) => !g.includes(v.id)).sort(sr).map((v) => v.id)];
  }, d = r.filter((x) => As.test(x.type)), h = r.filter((x) => Cs.test(x.type)), p = new Set(r.map((x) => x.id)), u = Cp(s, d, h, p);
  s.some((x) => x.type === Ps(e.id)) && u.push(l("A block type cannot contain itself"));
  for (const x of s)
    p.has(x.id) && (delete x.expose, delete x.hand);
  return { type: {
    id: e.id,
    name: n.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, d),
    outputs: c(e.outputs, h),
    blocks: s,
    wires: structuredClone(n.wires)
  }, problems: u };
}
function Lx(n, t) {
  return [
    ...Object.entries(n.plans).map(([s, i]) => `• ${l("Plan")} ${t(s)}: ${i[0] ?? ""}`),
    ...Object.entries(n.types).map(([s, i]) => `• ${l("Block type")} ${s}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var Ix = Object.defineProperty, Ke = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ix(t, e, i), i;
};
const il = class il extends We {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Kc(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Tp.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
  }
  errors() {
    const t = { id: this.newId, name: this.name.trim() };
    return this.mode === "area" ? this.problems(t) : t.name ? [] : [l("Name missing")];
  }
  apply() {
    if (this.idError() || this.errors().length) return;
    const t = { id: this.newId, name: this.name.trim(), desc: this.text.trim(), replace: this.replace };
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  render() {
    const t = this.idError(), e = this.errors(), s = this.mode === "area", i = s ? l("Save area as block type") : l("Block type settings");
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${i} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${i}</h2>${s ? E : y`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Kc(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${s ? y`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? y`<div class="err">${t}</div>` : y`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : E}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${s ? y`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? y`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : E}
          ${e.length ? y`<div class="err">${e.map((o) => y`<div>• ${o}</div>`)}</div>` : E}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${!!t || e.length > 0} @click=${() => this.apply()}>${s ? l("Save") : l("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
il.styles = zs;
let ye = il;
Ke([
  j()
], ye.prototype, "mode");
Ke([
  j()
], ye.prototype, "typeId");
Ke([
  j()
], ye.prototype, "typeName");
Ke([
  j()
], ye.prototype, "desc");
Ke([
  j({ attribute: !1 })
], ye.prototype, "taken");
Ke([
  j({ attribute: !1 })
], ye.prototype, "problems");
Ke([
  j({ attribute: !1 })
], ye.prototype, "usedBy");
Ke([
  D()
], ye.prototype, "name");
Ke([
  D()
], ye.prototype, "newId");
Ke([
  D()
], ye.prototype, "text");
Ke([
  D()
], ye.prototype, "replace");
Ft("yaac-type-dialog", ye);
function Pp(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function Dx(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: gr(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Jc(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(uh).filter((d) => n.catalog.has(d.type)).map((d) => {
    const h = n.newId(d.type, i);
    return i.add(h), o.set(d.id, h), { ...structuredClone(d), id: h, x: d.x + e, y: d.y + s };
  }), r = t.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] }));
  ay(a);
  const c = new In(a, r);
  return c.label = l("Paste"), c;
}
function Rx(n, t, e, s) {
  const i = Pp(n, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function jx(n, t) {
  const e = `snip_${n.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let i = e;
  for (let o = 2; s.has(i); o++) i = `${e}_${o}`;
  return i;
}
function zx(n) {
  const t = n.length;
  return t >= 4 && n[t - 2].x === n[t - 3].x && n[t - 2].y !== n[t - 3].y ? n[t - 3].y : n[t - 1].y;
}
function Dr(n, t = {}) {
  if (!(n != null && n.commutative)) return [];
  const e = ge(n, t), s = n.commutative.filter((i) => i in e);
  return s.length >= 2 ? s : [];
}
function Xc(n, t, e, s) {
  var a, r;
  const i = new Map(n.map((c) => [c.id, Dt({ ...c, ...s == null ? void 0 : s.get(c.id) }, Q(e.catalog, c))])), o = [];
  for (const c of t) {
    const d = (a = i.get(c.from[0])) == null ? void 0 : a.find((p) => p.dir === "out" && p.name === c.from[1]), h = (r = i.get(c.to[0])) == null ? void 0 : r.find((p) => p.dir === "in" && p.name === c.to[1]);
    d && h && o.push({ to: c.to, a: d, b: h });
  }
  return o;
}
function Lo(n, t, e, s = "source") {
  const i = /* @__PURE__ */ new Map();
  for (const a of e) (i.get(a.to[0]) ?? i.set(a.to[0], []).get(a.to[0])).push(a);
  const o = [];
  for (const a of n) {
    const r = i.get(a.id);
    if (!r || r.length < 2) continue;
    const c = Dr(Q(t.catalog, a), a.params);
    if (!c.length || c.some((u) => a.tparams && u in a.tparams)) continue;
    const d = [];
    for (const u of c) {
      const f = r.filter((x) => x.to[1] === u);
      f.length === 1 && ja(f[0].a, f[0].b) && d.push({ port: u, y: s === "approach" ? f[0].via ?? f[0].a.y : f[0].a.y, s: f[0].a.y, i: d.length });
    }
    const h = [...d].sort((u, f) => u.y - f.y || u.s - f.s || u.i - f.i), p = {};
    h.forEach((u, f) => {
      u.port !== d[f].port && (p[u.port] = d[f].port);
    }), Object.keys(p).length && o.push({ id: a.id, map: p });
  }
  return o;
}
function Bx(n, t) {
  const e = new Map(t.map((s) => [s.id, s.map]));
  return n.map((s) => {
    var i;
    return { ...s, to: [s.to[0], ((i = e.get(s.to[0])) == null ? void 0 : i[s.to[1]]) ?? s.to[1]] };
  });
}
function Yc(n, t) {
  const e = new Map(n.map((o) => [o.id, o.map])), s = new Map(t.map((o) => [o.id, o.map])), i = [];
  for (const o of /* @__PURE__ */ new Set([...e.keys(), ...s.keys()])) {
    const a = e.get(o) ?? {}, r = s.get(o) ?? {}, c = {};
    for (const d of /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(r)])) {
      const h = a[d] ?? d, p = r[h] ?? h;
      p !== d && (c[d] = p);
    }
    Object.keys(c).length && i.push({ id: o, map: c });
  }
  return i;
}
function Fx(n) {
  return n.map((t) => ({ id: t.id, map: Object.fromEntries(Object.entries(t.map).map(([e, s]) => [s, e])) }));
}
function Hx(n, t, e) {
  const s = new Set(Dr(Q(n.catalog, t), t.params)), i = Object.keys(e), o = new Set(Object.values(e));
  return i.every((a) => s.has(a) && o.has(a)) && o.size === i.length;
}
class Ki {
  constructor(t, e = l("Untangle inputs")) {
    this.swaps = t, this.label = e, this.prev = [], this.prevTo = /* @__PURE__ */ new Map();
  }
  do(t) {
    var e;
    this.prev = [], this.prevTo.clear();
    for (const { id: s, map: i } of this.swaps) {
      const o = t.block(s);
      if (!o || !Hx(t, o, i)) continue;
      this.prev.push({ b: o, params: o.params, neg: o.neg });
      const a = {};
      for (const [r, c] of Object.entries(o.params)) r in i || (a[r] = c);
      for (const [r, c] of Object.entries(o.params)) r in i && (a[i[r]] = c);
      o.params = a, (e = o.neg) != null && e.some((r) => r in i) && (o.neg = o.neg.map((r) => i[r] ?? r).sort());
      for (const r of t.plan.wires)
        r.to[0] !== s || !(r.to[1] in i) || (this.prevTo.set(r, r.to), r.to = [s, i[r.to[1]]]);
    }
  }
  undo() {
    for (const { b: t, params: e, neg: s } of this.prev)
      t.params = e, s ? t.neg = s : delete t.neg;
    for (const [t, e] of this.prevTo) t.to = e;
  }
}
function qi(n) {
  const t = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map();
  for (const { net: o, pts: a } of n)
    for (let r = 0; r < a.length - 1; r++) {
      const [c, d] = [a[r], a[r + 1]], h = c.y === d.y, p = h ? { net: o, c: c.y, lo: Math.min(c.x, d.x), hi: Math.max(c.x, d.x) } : { net: o, c: c.x, lo: Math.min(c.y, d.y), hi: Math.max(c.y, d.y) };
      p.hi - p.lo >= 0.5 && (h ? t : e).set(`${o}|${p.c}|${p.lo}|${p.hi}`, p);
    }
  let s = 0;
  const i = /* @__PURE__ */ new Set();
  for (const o of t.values())
    for (const a of e.values()) {
      if (o.net === a.net || !(a.c > o.lo + 1 && a.c < o.hi - 1 && o.c > a.lo + 1 && o.c < a.hi - 1)) continue;
      const r = `${o.net}|${a.net}|${a.c}|${o.c}`;
      i.has(r) || (i.add(r), s++);
    }
  return s;
}
function Ux(n, t) {
  const e = [], s = (i, o) => {
    if (!i.length) {
      const a = {};
      o.forEach((r, c) => {
        r !== t[c] && (a[t[c]] = r);
      }), Object.keys(a).length && e.push({ id: n, map: a });
      return;
    }
    i.forEach((a, r) => s([...i.slice(0, r), ...i.slice(r + 1)], [...o, a]));
  };
  return s(t, []), e;
}
const Zc = 1.3, Qc = 1600, Wx = [
  { name: "Signal flow, rows", gap: 120, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 120, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 200, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 80, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 120, vgap: 60, skipControl: !1 }
], Vx = 2, td = N, Kx = 2 * N, $a = 4, ed = 6.5 * N, qx = 2, Gx = [1, 3 / 4, 9 / 16], Jx = 1.25, Xx = 3, Yx = 6, Zx = 3 * N, Qx = 26, t$ = 4, e$ = 4 * N, s$ = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), nr = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;
function n$(n, t, e) {
  const s = /* @__PURE__ */ new Map();
  for (const a of n) {
    const r = t(a);
    r !== void 0 && s.set(r, [...s.get(r) ?? [], a]);
  }
  const i = [], o = /* @__PURE__ */ new Set();
  for (const a of n) {
    if (o.has(a)) continue;
    const r = t(a), c = r === void 0 ? [a] : s.get(r).map((d, h) => ({ g: d, i: h, k: e(d) })).sort((d, h) => d.k - h.k || d.i - h.i).map((d) => d.g);
    for (const d of c) o.add(d) && i.push(d);
  }
  return i;
}
function sd(n, t, e, s, i = /* @__PURE__ */ new Set(), o = td) {
  var Pe, de, st;
  const a = new Map(n.map((M) => [M.id, M])), r = (M) => {
    const O = a.get(M);
    return te(Q(e.catalog, O), O.params, O.comment);
  }, c = new Map(n.map((M) => [M.id, eh(M, r(M.id).w)])), d = (M) => c.get(M).ext, h = (M) => Object.keys(ge(Q(e.catalog, a.get(M)), a.get(M).params)), p = new Map(
    n.map((M) => {
      const O = new Set(h(M.id).filter((W) => !i.has(`${M.id}.${W}`)));
      return [M.id, Vm(M, Q(e.catalog, M), O)];
    })
  ), u = (M) => Math.max(d(M), p.get(M)), f = new Map(n.map((M) => [M.id, []])), x = new Map(n.map((M) => [M.id, []]));
  for (const M of t)
    M.from[0] !== M.to[0] && ((Pe = f.get(M.to[0])) == null || Pe.push(M), (de = x.get(M.from[0])) == null || de.push(M));
  for (const [M, O] of f) {
    const W = h(M);
    O.sort((K, U) => W.indexOf(K.to[1]) - W.indexOf(U.to[1]));
  }
  const m = (M) => !f.get(M).length, b = (M) => new Set(f.get(M).filter((O) => m(O.from[0])).map((O) => O.from[0])), g = (M) => new Set(x.get(M).map((O) => O.to[0])), v = (M, O) => {
    const W = /* @__PURE__ */ new Set([M]), K = [M];
    for (; K.length; )
      for (const U of g(K.pop())) {
        if (U === O) return !0;
        W.has(U) || W.add(U) && K.push(U);
      }
    return !1;
  }, $ = new Set(n.filter((M) => b(M.id).size >= $a).map((M) => M.id)), A = (M, O) => M !== O && $.has(O) && !v(M, O) && !v(O, M), w = new Set([...$].filter((M) => [...b(M)].some((O) => [...g(O)].some((W) => A(M, W))))), S = (M) => {
    const O = new Set(f.get(M).map((W) => W.from[0]));
    return O.size === 1 ? [...O][0] : void 0;
  }, C = (M) => {
    var B;
    const O = a.get(S(M)), W = Object.keys(((B = Q(e.catalog, O)) == null ? void 0 : B.outputs) ?? {}), K = Dt({ ...O, x: 0, y: 0 }, Q(e.catalog, O)).filter((q) => q.dir === "out"), U = (q) => {
      var it;
      return ((it = K.find((G) => G.name === q)) == null ? void 0 : it.y) ?? W.indexOf(q);
    };
    return Math.min(...f.get(M).map((q) => U(q.from[1])));
  }, k = (M) => nr.test(a.get(M).type) && !m(M), L = (M) => {
    var O;
    return k(M) || !m(M) && !x.get(M).length && ((O = Q(e.catalog, a.get(M))) == null ? void 0 : O.category) === "io" && !$.has(M);
  }, z = new Map(n.map((M) => [M.id, []])), J = /* @__PURE__ */ new Map(), Y = (M) => {
    J.set(M, 1);
    for (const O of x.get(M)) {
      const W = O.to[0];
      J.get(W) !== 1 && (z.get(M).includes(W) || z.get(M).push(W), J.has(W) || Y(W));
    }
    J.set(M, 2);
  }, et = [...n].sort((M, O) => M.y - O.y || M.x - O.x);
  et.forEach((M) => m(M.id) && !J.has(M.id) && Y(M.id)), et.forEach((M) => !J.has(M.id) && Y(M.id));
  const nt = new Map(n.map((M) => [M.id, /* @__PURE__ */ new Set()]));
  for (const [M, O] of z) for (const W of O) nt.get(W).add(M);
  const ot = /* @__PURE__ */ new Map(), Rt = /* @__PURE__ */ new Map(), Ce = /* @__PURE__ */ new Map();
  let It = 0;
  const ve = (M, O) => {
    ot.set(M, O);
    let W = f.get(M).filter((q) => nt.get(M).has(q.from[0]));
    const K = W.filter((q) => !ot.has(q.from[0]) && !(w.has(M) && m(q.from[0]))), U = (q) => !(s.skipControl && s$.has(q.to[1]));
    let B = K.find((q) => U(q) && !m(q.from[0])) ?? K.find(U) ?? K.find((q) => !m(q.from[0]));
    B && new Set(K.slice(0, K.indexOf(B)).map((q) => q.from[0])).size >= Vx && (B = K.find(U) ?? B), B && (Rt.set(M, B), ve(B.from[0], O)), w.has(M) && (W = [...W.filter((q) => g(q.from[0]).size < 2), ...W.filter((q) => g(q.from[0]).size >= 2)]);
    for (const q of W)
      ot.has(q.from[0]) || (Ce.set(q.from[0], M), ve(q.from[0], It++));
  }, dn = n$(
    et.filter((M) => nr.test(M.type) || !x.get(M.id).length && !m(M.id)).map((M) => M.id),
    (M) => x.get(M).length ? void 0 : S(M),
    C
  ).map((M) => a.get(M));
  for (const M of dn) ot.has(M.id) || ve(M.id, It++);
  for (const M of et) ot.has(M.id) || ve(M.id, It++);
  const Ai = (M) => new Set(f.get(M).filter((O) => O.from[0] !== M && !nt.get(M).has(O.from[0])).map((O) => O.from.join("."))).size, Se = (M) => new Set(f.get(M).filter((O) => m(O.from[0])).map((O) => O.from.join("."))).size, Bs = [], gs = /* @__PURE__ */ new Set(), qe = (M) => {
    gs.add(M), z.get(M).forEach((O) => !gs.has(O) && qe(O)), Bs.push(M);
  };
  et.forEach((M) => !gs.has(M.id) && qe(M.id)), Bs.reverse();
  const Ne = /* @__PURE__ */ new Map();
  if ((s.fold ?? 1) > 1) {
    for (const M of [...Ce.keys()].filter(m).sort((O, W) => ot.get(O) - ot.get(W))) {
      const O = Ce.get(M);
      Ne.set(O, [...Ne.get(O) ?? [], M]);
    }
    for (const [M, O] of Ne) (O.length < $a || w.has(M)) && Ne.delete(M);
  }
  const hn = /* @__PURE__ */ new Map();
  if (s.centre)
    for (let M = 0; M < It; M++) {
      const O = Bs.find((W) => ot.get(W) === M && !m(W));
      O && Se(O) >= $a && !Ne.has(O) && !w.has(O) && hn.set(M, O);
    }
  const P = new Set(hn.values()), T = (M) => {
    const O = Se(M), W = P.has(M) ? Math.ceil((O - 1) / 2) : O - 1;
    return W >= 3 ? (W - 1 + Ai(M)) * N + ed : 0;
  }, _ = (M, O) => Math.ceil((r(M).w + Math.max(s.gap, d(M) + u(O) + 30, T(O) + (Ne.has(O) ? d(M) : 0))) / N) * N, I = [], V = /* @__PURE__ */ new Map(), Z = (M) => {
    const O = V.get(M);
    return O.run.get(M).back + O.col.get(M) * O.run.get(M).cs;
  }, ut = /* @__PURE__ */ new Map();
  for (const [M, O] of Ne) {
    const W = (st = Rt.get(M)) == null ? void 0 : st.from[0], K = W !== void 0 && m(W) && ot.get(W) === ot.get(M) ? [W] : [], U = [...K, ...O], B = [], q = (H) => `${r(H).w}x${r(H).h}`;
    for (const H of s.runs ? U : [])
      B.length && q(B[B.length - 1][0]) === q(H) ? B[B.length - 1].push(H) : B.push([H]);
    for (let H = 0; H < B.length && B.length > 1; )
      B[H].length >= Xx ? H++ : H ? B.splice(H - 1, 2, [...B[H - 1], ...B[H]]) : B.splice(0, 2, [...B[0], ...B[1]]);
    B.length || B.push(U);
    const it = { to: M, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    I.push(it);
    let G = 0;
    for (const H of B) {
      const tt = Math.min(s.fold, Math.max(B.length > 1 ? Math.min(2, H.length) : 1, Math.floor(H.length / 2))), Lt = Math.max(...H.map(u)) + Math.max(...H.map((yt) => r(yt).w + d(yt))), Kt = (yt) => Math.max(s.gap, d(yt) + u(M) + 30, Math.max(ed, T(M) - G * N) + d(yt)), Pt = { cs: Math.ceil((Lt + Zx) / N) * N, back: Math.ceil(Math.max(...H.map((yt) => r(yt).w + Kt(yt))) / N) * N, right: 0 }, wt = H.filter((yt) => !K.includes(yt));
      for (const yt of H) {
        const vt = wt.indexOf(yt);
        it.col.set(yt, vt < 0 ? 0 : s.farFirst ? tt - 1 - vt % tt : (vt + H.length - wt.length) % tt), it.run.set(yt, Pt), V.set(yt, it);
      }
      G += H.length;
    }
    ut.set(M, Math.ceil(Math.max(...U.map((H) => Z(H) + u(H))) / N) * N);
  }
  const mt = (M, O) => {
    var W;
    return ((W = V.get(M)) == null ? void 0 : W.to) === O ? Z(M) : _(M, O);
  }, Et = (M) => {
    const O = new Map(n.map((U) => [U.id, 0]));
    for (const U of I) {
      const B = Math.max(...[...U.col.keys()].map(Z));
      for (const q of U.col.keys()) O.set(q, B - Z(q));
    }
    const W = () => {
      for (const U of Bs)
        for (const B of z.get(U))
          M.has(`${U}>${B}`) || O.set(B, Math.max(O.get(B), O.get(U) + Math.max(mt(U, B), m(U) ? 0 : ut.get(B) ?? 0)));
    };
    W();
    for (let U = 0; !s.ragged && U < 8; U++) {
      const B = [...new Set(O.values())].sort((it, G) => it - G), q = /* @__PURE__ */ new Map();
      for (let it = B.length - 1; it >= 0; it--) q.set(B[it], it + 1 < B.length && B[it + 1] - B[it] <= Kx ? q.get(B[it + 1]) : B[it]);
      if (B.every((it) => q.get(it) === it)) break;
      for (const [it, G] of O) O.set(it, q.get(G));
      W();
    }
    const K = Math.ceil(Math.max(0, ...n.filter((U) => !L(U.id)).map((U) => O.get(U.id) + r(U.id).w + s.gap)) / N) * N;
    for (const U of n) L(U.id) && O.set(U.id, Math.max(O.get(U.id), K));
    return { x: O, width: Math.max(0, ...n.map((U) => O.get(U.id) + r(U.id).w)) };
  };
  let Ot = Et(/* @__PURE__ */ new Set());
  if (s.wrap && !Ne.size && Ot.width > Qc) {
    const M = (K, U) => {
      for (const B of nt.get(K)) U.has(B) || (U.add(B), M(B, U));
      return U;
    }, O = /* @__PURE__ */ new Map();
    for (let K = 0; K < It; K++) {
      const U = /* @__PURE__ */ new Set();
      for (const it of n) ot.get(it.id) === K && M(it.id, U);
      const B = /* @__PURE__ */ new Set([K, ...[...U].filter((it) => !m(it)).map((it) => ot.get(it))]), q = [];
      for (const [it, G] of z) for (const H of G) B.has(ot.get(it)) && !B.has(ot.get(H)) && q.push(`${it}>${H}`);
      q.length && O.set([...B].sort().join(","), q);
    }
    const W = /* @__PURE__ */ new Set();
    for (let K = 0; K < 6 && Ot.width > Qc; K++) {
      let U = null;
      for (const B of O.values()) {
        if (B.every((G) => W.has(G))) continue;
        const q = /* @__PURE__ */ new Set([...W, ...B]);
        if (n.some((G) => nt.get(G.id).size && [...nt.get(G.id)].every((H) => q.has(`${H}>${G.id}`)))) continue;
        const it = Et(q);
        (!U || it.width < U.c.width) && (U = { links: B, c: it });
      }
      if (!U || U.c.width > Ot.width * 0.9) break;
      U.links.forEach((B) => W.add(B)), Ot = U.c;
    }
  }
  const gt = Ot.x;
  for (const M of I) {
    const O = [...M.col.keys()], W = (K) => gt.get(M.to) - Z(K);
    if (O.every((K) => W(K) >= gt.get(K) && z.get(K).every((U) => W(K) + mt(K, U) <= gt.get(U)))) for (const K of O) gt.set(K, W(K));
    for (const K of O) {
      const U = M.run.get(K);
      U.right = Math.max(U.right, gt.get(K) + r(K).w + d(K));
    }
    M.right = Math.max(...O.map((K) => M.run.get(K).right));
  }
  const $t = (M, O, W) => {
    var K;
    return ((K = Dt({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).find((U) => U.dir === O && U.name === W)) == null ? void 0 : K.y) ?? 0;
  }, Tt = (M) => {
    const O = new Set(x.get(M).map((W) => W.from[1]));
    return Dt({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).filter((W) => W.dir === "out" && O.has(W.name)).map((W) => W.y).sort((W, K) => W - K);
  }, Mt = (M) => {
    var O;
    return ((O = Dt({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M)))[0]) == null ? void 0 : O.y) ?? 0;
  }, Yt = (M) => {
    const O = /* @__PURE__ */ new Map(), W = [], K = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Map(), B = (G, H) => {
      const tt = Rt.get(G), Lt = h(G), Kt = Math.min(...f.get(G).filter((Pt) => Pt.from[0] === H).map((Pt) => Lt.indexOf(Pt.to[1])));
      return tt && O.has(G) && Kt > Lt.indexOf(tt.to[1]) ? O.get(G).y + $t(G, "in", tt.to[1]) : -1 / 0;
    };
    let q = 0, it = -1 / 0;
    for (let G = 0; G < It; G++) {
      const H = Bs.filter((F) => ot.get(F) === G);
      if (!H.length) continue;
      const tt = /* @__PURE__ */ new Map();
      for (const F of H) {
        const X = Rt.get(F);
        tt.set(F, X && tt.has(X.from[0]) ? tt.get(X.from[0]) + $t(X.from[0], "out", X.from[1]) - $t(F, "in", X.to[1]) : 0);
      }
      for (const F of H) {
        let X = 0;
        for (const Xt of f.get(F)) {
          const ee = Xt.from[0];
          if (Xt === Rt.get(F) || !tt.has(ee) || ee === F) continue;
          const Ci = gt.get(ee) + r(ee).w, Ni = gt.get(F), qn = H.filter((De) => De !== ee && De !== F && gt.get(De) < Ni && gt.get(De) + r(De).w > Ci);
          if (!qn.length) continue;
          const Jo = tt.get(F) + $t(F, "in", Xt.to[1]), Kp = qn.map((De) => tt.get(De) - 16), ll = qn.map((De) => tt.get(De) + r(De).h + c.get(De).h);
          Jo > Math.min(...Kp) && Jo < Math.max(...ll) && (X = Math.max(X, Math.max(...ll) + pt - Jo));
        }
        if (!X) continue;
        X = Math.ceil(X / N) * N;
        const lt = /* @__PURE__ */ new Set([F]);
        for (const Xt of H) {
          const ee = Rt.get(Xt);
          ee && lt.has(ee.from[0]) && lt.add(Xt);
        }
        for (const Xt of lt) tt.set(Xt, tt.get(Xt) + X);
      }
      const Lt = M.get(G) ?? 0;
      if (Lt)
        for (const F of H) m(F) || tt.set(F, tt.get(F) + Lt);
      const Kt = Math.min(...tt.values()), Pt = Kt - r$(pt - (tt.get(H[0]) - Kt + Mt(H[0])), N), wt = H.map((F) => {
        const X = r(F);
        return { id: F, x: gt.get(F) - u(F), dy: tt.get(F) - Pt, w: X.w + u(F) + d(F), h: X.h + c.get(F).h };
      });
      for (const F of H) {
        const X = Rt.get(F);
        if (!X || !tt.has(X.from[0])) continue;
        const lt = gt.get(X.from[0]) + r(X.from[0]).w;
        gt.get(F) > lt && wt.push({ id: "", x: lt, dy: tt.get(F) - Pt + $t(F, "in", X.to[1]), w: gt.get(F) - lt, h: 0, row: !0 });
      }
      const yt = H.length === 1 && m(H[0]) ? H : [], vt = yt.length ? V.get(H[0]) : void 0, qt = vt ? Tt(H[0]) : [];
      if (vt && qt.length) {
        const F = gt.get(H[0]) + r(H[0]).w, X = vt.right;
        X > F && wt.push({ id: "", x: F, dy: wt[0].dy + qt[0], w: X - F, h: qt[qt.length - 1] - qt[0] });
      }
      if (!vt)
        for (const F of H)
          for (const X of x.get(F)) {
            const lt = I.find((ee) => ee.to === X.to[0]), Xt = gt.get(F) + r(F).w;
            lt && ot.get(lt.to) !== G && lt.right > Xt && wt.push({ id: "", x: Xt, dy: tt.get(F) - Pt + $t(F, "out", X.from[1]), w: lt.right - Xt, h: 0 });
          }
      const Le = (F, X) => F.src && (yt.length || X.id && m(X.id)) || F.out && (Jt || X.id && L(X.id)) ? Math.min(F.lines && o === td ? pt : o, s.vgap) : s.vgap, Ct = (F, X, lt) => F.row ? lt.wire ? X > lt.y - N && X < lt.y + lt.h + N : X > lt.y - pt && X < lt.y + lt.h + pt + 2 : !F.id && lt.wire ? X < lt.y + lt.h + N && lt.y < X + F.h + N : F.id ? lt.wire ? X - 16 - pt < lt.y + lt.h && lt.y < X + F.h + N : X < lt.y + lt.h + Math.max(Le(lt, F), vt && lt.src ? Qx : 0) && lt.y < X + F.h : X < lt.y + lt.h + Le(lt, F) && lt.y - pt < X + F.h, Ht = (F) => wt.some((X) => W.some((lt) => X.x < lt.x + lt.w + 30 && lt.x < X.x + X.w + 30 && Ct(X, F + X.dy, lt))), Fs = vt ? Math.max(U.get(vt) ?? -1 / 0, B(vt.to, H[0])) : 0, Ie = vt && Math.max(K.get(ot.get(vt.to)) ?? 0, qt.length ? Math.ceil((Fs + N - qt[0] - wt[0].dy) / N) * N : 0), Jt = H.length === 1 && L(H[0]) ? f.get(H[0])[0] : void 0, Vn = H.some((F) => w.has(F)) ? Math.min(q, Math.max(0, it)) : Jt && O.has(Jt.from[0]) ? Math.min(q, O.get(Jt.from[0]).y) : q, pn = Jt ? [...g(Jt.from[0])].filter((F) => F !== H[0] && O.has(F) && L(F)).map((F) => O.get(F).y) : [];
      let be = Ie ?? Math.floor(Math.max(Vn, ...pn) / N) * N;
      const Vp = (F, X) => O.get(X).x - (gt.get(F) + r(F).w) <= _(F, X), Hs = (vt || yt.some((F) => [...g(F)].some((X) => w.has(X))) ? [] : yt).flatMap((F) => x.get(F).filter((X) => O.has(X.to[0]) && !P.has(X.to[0]) && Vp(F, X.to[0])).map((X) => ({ id: F, w: X })))[0], Kn = Hs ? O.get(Hs.w.to[0]).y + $t(Hs.w.to[0], "in", Hs.w.to[1]) - $t(Hs.id, "out", Hs.w.from[1]) - (tt.get(Hs.id) - Pt) : (
        // (an output: level with the output feeding it)
        Jt && O.has(Jt.from[0]) && O.get(Jt.from[0]).y + $t(Jt.from[0], "out", Jt.from[1]) - $t(H[0], "in", Jt.to[1]) - wt[0].dy
      );
      if (Kn !== void 0 && Kn !== !1 && Kn >= be && !Ht(Kn)) be = Kn;
      else for (; Ht(be); ) be += N;
      for (const F of wt) {
        if (!F.id) {
          F.row || W.push({ x: F.x, y: be + F.dy, w: F.w, h: F.h, src: !0, wire: !0 });
          continue;
        }
        O.set(F.id, { x: F.x + u(F.id), y: be + F.dy }), W.push({ x: F.x, y: be + F.dy - 16, w: F.w, h: F.h + 16, src: m(F.id), out: L(F.id), lines: c.get(F.id).h > 21 });
        const X = V.get(F.id), lt = X ? Tt(F.id) : [];
        X && lt.length && U.set(X, Math.max(U.get(X) ?? -1 / 0, be + F.dy + lt[lt.length - 1]));
        const Xt = Ne.has(F.id) ? Rt.get(F.id) : void 0;
        if (Xt && tt.has(Xt.from[0])) {
          const ee = Xt.from[0], Ci = gt.get(ee) + r(ee).w, Ni = be + F.dy + $t(F.id, "in", Xt.to[1]), qn = be + tt.get(ee) - Pt + r(ee).h + c.get(ee).h;
          W.push({ x: Ci, y: Ni, w: gt.get(F.id) - Ci, h: Math.max(0, qn - Ni), src: !0, wire: !0 });
        }
      }
      K.set(G, be), H.some((F) => w.has(F)) && (it = be), q = Math.max(q, be);
    }
    return O;
  };
  let At = Yt(/* @__PURE__ */ new Map());
  const bt = /* @__PURE__ */ new Map();
  for (const [M, O] of hn) {
    const W = At.get(O), K = f.get(O).filter((B) => m(B.from[0]) && At.has(B.from[0])).map((B) => At.get(B.from[0]).y + $t(B.from[0], "out", B.from[1]) - W.y - $t(O, "in", B.to[1])).sort((B, q) => B - q), U = Math.round(K[K.length >> 1] / N) * N;
    U >= N && bt.set(M, U);
  }
  return bt.size && (At = Yt(bt)), At;
}
function nd(n, t, e) {
  const s = t.flatMap((i) => {
    const o = n.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = Q(e.catalog, i);
    return [Qt(a, r), ...Rs(a, r)].filter((c) => !!c);
  });
  return s.length ? {
    w: Math.max(...s.map((i) => i.x + i.w)) - Math.min(...s.map((i) => i.x)),
    h: Math.max(...s.map((i) => i.y + i.h)) - Math.min(...s.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function Gi(n, t, e, s, i, o) {
  const a = (u) => {
    const { w: f, h: x } = nd(u, n, e);
    return x / Math.max(f / Zc, 1);
  }, r = (u) => Math.min(...Gx.map((f) => Math.max(u / f, f / u))), c = sd(n, t, e, s, i, o);
  if (a(c) <= qx) return c;
  const d = (u) => {
    const { w: f, h: x } = nd(u, n, e);
    return (lo(n, t, e, u) + f * x / 1e3) * (1 + (r(x / Math.max(f / Zc, 1)) - 1) / 4);
  };
  let h = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const p = /* @__PURE__ */ new Set();
  for (let u = 2; u <= Yx; u++)
    for (const f of [!0, !1])
      for (const x of [!1, !0]) {
        const m = sd(n, t, e, { ...s, fold: u, farFirst: x, runs: f }, i, o), b = Rr(m);
        if (p.has(b)) continue;
        p.add(b);
        const g = { pos: m, off: Math.max(r(a(m)), Jx), cost: d(m) };
        (g.off < h.off - 1e-6 || g.off < h.off + 1e-6 && g.cost < h.cost) && (h = g);
      }
  return h.pos;
}
const id = (n) => n.slice(1, -1).filter((t, e) => n[e].x === t.x != (t.x === n[e + 2].x)).length;
function i$(n, t, e, s, i) {
  const o = new Map(t.map((d) => [d.id, d])), a = /* @__PURE__ */ new Map();
  for (const d of e) for (const h of /* @__PURE__ */ new Set([d.from[0], d.to[0]])) a.set(h, (a.get(h) ?? 0) + 1);
  const r = (d, h) => {
    const p = { ...o.get(d), ...n.get(d) }, u = Q(s.catalog, p);
    return [Qt(p, u), ...Rs(p, u)].filter((f) => !!f).map((f) => ({ x: f.x - h, y: f.y - h, w: f.w + 2 * h, h: f.h + 2 * h }));
  };
  let c = Io(n, t, e, s);
  for (let d = 0; d < c.routes.length; d++) {
    const h = c.routes[d], p = id(h);
    if (!p) continue;
    let u = { y: h[0].y, len: -1 };
    for (let m = 1; m < h.length; m++) h[m].y === h[m - 1].y && Math.abs(h[m].x - h[m - 1].x) > u.len && (u = { y: h[m].y, len: Math.abs(h[m].x - h[m - 1].x) });
    const [f, x] = c.ends[d];
    for (const [m, b] of [[f, u.y - h[0].y], [x, u.y - h[h.length - 1].y]]) {
      if (a.get(m) !== 1 || !b || Math.abs(b) > e$) continue;
      const g = n.get(m);
      g.y += b;
      const v = r(m, t$), A = !t.some((S) => S.id !== m && r(S.id, 0).some((C) => v.some((k) => ur(k, C)))) ? Io(n, t, e, s) : void 0, w = A && id(A.routes[d]) < p ? Mn(Ms(n, t, e, s)) : 1 / 0;
      if (w <= i) {
        i = w, c = A;
        break;
      }
      g.y -= b;
    }
  }
  return i;
}
function lo(n, t, e, s) {
  const i = new Map(n.map((h) => [h.id, { ...h, ...s.get(h.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const h of t) {
    const p = i.get(h.from[0]), u = i.get(h.to[0]);
    if (!p || !u) continue;
    const f = Dt(p, Q(e.catalog, p)).find((m) => m.dir === "out" && m.name === h.from[1]), x = Dt(u, Q(e.catalog, u)).find((m) => m.dir === "in" && m.name === h.to[1]);
    !f || !x || (o.push({ x1: f.x, y1: f.y, x2: x.x, y2: x.y }), a += Math.abs(x.x - f.x) + Math.abs(x.y - f.y), Math.abs(x.y - f.y) > 1 && r++, x.x < f.x && c++);
  }
  let d = 0;
  for (let h = 0; h < o.length; h++)
    for (let p = h + 1; p < o.length; p++) {
      const u = o[h], f = o[p];
      Math.min(u.x2, f.x2) - Math.max(u.x1, f.x1) > 0 && (u.y1 - f.y1) * (u.y2 - f.y2) < 0 && d++;
    }
  return d * 1e3 + c * 500 + r * 40 + a / 10;
}
const od = 2 * pt, o$ = 6;
function a$(n, t, e, s, i, o, a, r) {
  const c = t.map((k) => te(Q(i.catalog, k), k.params, k.comment)), d = Math.max(...c.map((k) => k.w)), h = c.reduce((k, L) => k + L.h, 0) + (t.length - 1) * od, p = [], u = [];
  for (const k of e) {
    const L = { ...k, ...n.get(k.id) }, z = Q(i.catalog, L), J = Rs(L, z).filter((nt) => !!nt), Y = new Set(Object.keys(ge(z, L.params)).filter((nt) => !o.has(`${k.id}.${nt}`))), et = xr(L, z, Y).map((nt) => ({ x: L.x + nt.x, y: L.y + nt.y, w: nt.w, h: nt.h }));
    p.push(Qt(L, z), ...J), u.push(...[Qt(L, z), ...et].map((nt) => ({ r: nt, gap: N })), ...J.map((nt) => ({ r: nt, gap: 0 })));
  }
  for (const k of Io(n, e, s, i).routes)
    for (let L = 1; L < k.length; L++) {
      const [z, J] = [k[L - 1], k[L]];
      u.push({ r: { x: Math.min(z.x, J.x), y: Math.min(z.y, J.y), w: Math.abs(J.x - z.x), h: Math.abs(J.y - z.y) }, gap: N });
    }
  const f = {
    x: Math.min(...p.map((k) => k.x)),
    y: Math.min(...p.map((k) => k.y)),
    r: Math.max(...p.map((k) => k.x + k.w)),
    b: Math.max(...p.map((k) => k.y + k.h))
  }, x = (k) => {
    const L = u.filter(({ r: z }) => z.x < k + d + N && z.x + z.w > k - N);
    return Math.floor(((L.length ? Math.min(...L.map(({ r: z, gap: J }) => z.y - J)) : f.y) - h) / N) * N;
  }, m = /* @__PURE__ */ new Map();
  for (const k of s) k.from[0] !== k.to[0] && m.set(k.to[0], (m.get(k.to[0]) ?? /* @__PURE__ */ new Set()).add(k.to[1]));
  const b = e.filter((k) => m.has(k.id) && !nr.test(k.type)).map((k) => ({ id: k.id, ...n.get(k.id) })).sort((k, L) => m.get(L.id).size - m.get(k.id).size || k.x - L.x || k.y - L.y)[0], g = St(a.x, N), v = [];
  if (b) {
    const k = Math.max(g, Math.floor((f.r - d) / N) * N);
    for (let L = St(b.x, N); !v.length || L >= k; L -= N) v.push(L);
  }
  const $ = [.../* @__PURE__ */ new Set([...v, g])].map((k, L) => {
    const z = x(k);
    return { x: k, y: z, i: L, area: (Math.max(f.r, k + d) - Math.min(f.x, k)) * (f.b - Math.min(f.y, z)) };
  }).sort((k, L) => k.area - L.area || k.i - L.i), A = $.slice(0, o$ - 1);
  A.some((k) => k.x === g) || A.push($.find((k) => k.x === g));
  const w = (k, L) => {
    let z = L;
    return t.map((J, Y) => {
      const et = { ...J, x: k, y: z };
      return z += c[Y].h + od, et;
    });
  };
  let S;
  for (const k of A) {
    const L = w(k.x, k.y), z = Mn(Ms(n, e, s, i, L));
    if ((!S || z < S.left) && (S = { y: k.y, placed: L, left: z }), z <= r) break;
  }
  const C = Math.max(0, St(a.y, N) - S.y);
  if (C) for (const k of n.values()) k.y += C;
  for (const k of S.placed) n.set(k.id, { x: k.x, y: k.y + C });
  return S.left;
}
function ad(n, t, e, s = [], i) {
  const o = n.filter((g) => g.type !== rs);
  if (o.length < 2) return [];
  const a = new Set(o.map((g) => g.id)), r = new Map(o.map((g) => [g.id, g])), c = t.filter((g) => a.has(g.from[0]) && a.has(g.to[0])).map((g) => ({ ...g, to: [...g.to] })), d = (i == null ? void 0 : i.x) ?? Math.min(...n.map((g) => g.x)), h = n.filter((g) => g.type === rs).sort((g, v) => g.y - v.y || g.x - v.x), p = (i == null ? void 0 : i.y) ?? Math.min(...n.map((g) => g.y)), u = Math.ceil((p - pt) / N) * N + pt, f = new Set(t.map((g) => `${g.to[0]}.${g.to[1]}`)), x = /* @__PURE__ */ new Set(), m = [], b = (g) => new Map([...g].map(([v, $]) => [v, co(r.get(v), $.x + d, $.y + u, e)]));
  for (const g of Wx) {
    let v = Gi(o, c, e, g, f), $ = c;
    const A = Lo(o, e, Xc(o, c, e, v));
    if (A.length) {
      $ = Bx(c, A);
      const k = Gi(o, $, e, g, f);
      !Lo(o, e, Xc(o, $, e, k)).length && lo(o, $, e, k) <= lo(o, $, e, v) && (v = k);
    }
    let w = b(v);
    const S = Rr(w) + (A.length ? JSON.stringify(A) : "");
    if (x.has(S)) continue;
    x.add(S);
    let C;
    m.push({
      name: g.name,
      result: () => {
        if (!C) {
          let k = wa(w, o, $, e);
          if (k) {
            const L = b(Gi(o, $, e, g, f, g.vgap)), z = wa(L, o, $, e);
            z < k && ([w, k] = [L, z]);
          }
          if (k) {
            const L = b(Gi(o, $, e, { ...g, ragged: !0 }, f)), z = wa(L, o, $, e);
            z < k && ([w, k] = [L, z]);
          }
          k = i$(w, o, $, e, k), h.length && (k = a$(w, h, o, $, e, f, { x: d, y: p }, k)), s.length && d$(w, n, s, e), C = { name: g.name, pos: w, score: lo(o, $, e, w), left: k, swaps: A };
        }
        return C;
      }
    });
  }
  return m;
}
function rd(n, t) {
  if (!n.length || !n[0].result().left) return n;
  const e = n.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let s = e[0];
  for (const i of e)
    if (i.result().left < s.result().left && (s = i), !s.result().left) break;
  return [s, ...n.filter((i) => i !== s)];
}
const r$ = (n, t) => (n % t + t) % t, Rr = (n) => [...n].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), Ys = 2 * N;
function l$(n) {
  return { x: Math.ceil((n.x + Ys) / N) * N, y: n.y + Kd + N };
}
function c$(n, t, e, s) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const d = { ...r, ...c }, h = Q(s.catalog, r);
    return [Qt(d, h), ...Rs(d, h)].filter((p) => !!p);
  });
  if (!i.length) return { width: n.params.width, height: n.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + Ys, a = Math.max(...i.map((r) => r.y + r.h)) + Ys;
  return {
    width: Math.max(80, Math.ceil((o - n.x) / N) * N),
    height: Math.max(60, Math.ceil((a - n.y) / N) * N)
  };
}
function d$(n, t, e, s) {
  const i = (c) => {
    const d = Q(s.catalog, c);
    return [Qt(c, d), ...Rs(c, d)].filter((h) => !!h);
  }, o = t.flatMap((c) => n.has(c.id) ? i({ ...c, ...n.get(c.id) }) : []).map((c) => ({ x: c.x - Ys, y: c.y - Ys, w: c.w + 2 * Ys, h: c.h + 2 * Ys })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, d) => !o.some((h) => a.some((p) => ur({ ...h, x: h.x + c, y: h.y + d }, p)));
  for (let c = 0; c < 400; c++) {
    let d = null;
    for (let h = -c; h <= c; h++)
      for (const [p, u] of [[h, -c], [h, c], [-c, h], [c, h]])
        d && Math.hypot(p, u) >= Math.hypot(...d) || r(p * N, u * N) && (d = [p, u]);
    if (d) {
      for (const h of n.values())
        h.x += d[0] * N, h.y += d[1] * N;
      return;
    }
  }
}
function co(n, t, e, s) {
  const i = Dt({ ...n, x: 0, y: 0 }, Q(s.catalog, n))[0], o = i ? (i.y % N + N) % N : 0;
  return { x: St(t, N), y: St(e + o, N) - o };
}
function Io(n, t, e, s, i = []) {
  const o = new Map([...i, ...t].map((p) => [p.id, { ...p, ...n.get(p.id) }])), a = [], r = [];
  for (const p of e) {
    const u = o.get(p.from[0]), f = o.get(p.to[0]), x = u && Dt(u, Q(s.catalog, u)).find((b) => b.dir === "out" && b.name === p.from[1]), m = f && Dt(f, Q(s.catalog, f)).find((b) => b.dir === "in" && b.name === p.to[1]);
    x && m && (a.push({ a: x, b: m, net: `${p.from[0]}.${p.from[1]}` }), r.push([p.from[0], p.to[0]]));
  }
  const c = [...o.values()].flatMap((p) => oh(p, Q(s.catalog, p))), d = [...o.values()].map((p) => ({ id: p.id, r: { x: p.x, y: p.y, ...te(Q(s.catalog, p), p.params, p.comment) } })), h = [...o.values()].flatMap(
    (p) => Rs(p, Q(s.catalog, p)).flatMap((u) => u ? [{ id: p.id, r: u }] : [])
  );
  return { routes: rh(a, void 0, c).routes, nets: a.map((p) => p.net), ends: r, bodies: d, texts: h };
}
function Ms(n, t, e, s, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: d } = Io(n, t, e, s, i), h = new Map(c.map((m) => [m.id, m.r])), p = [], u = (m) => {
    const b = o[m.n], [g, v] = r[m.n], $ = b[0].y === m.c ? g : b[b.length - 1].y === m.c ? v : void 0;
    return $ === void 0 ? void 0 : h.get($);
  }, f = (m, b, g, v) => {
    if (m.dir === "v") {
      const [S, C] = [b.x + 0.5, Math.min(m.c, b.x) - 0.5];
      return { axis: "x", at: m.c, from: g ? S : C, why: v, alt: { axis: "x", at: m.c, from: g ? C : S, why: v } };
    }
    const $ = u(m), A = Math.min(m.c, b.y), w = (S) => {
      const C = $.x > b.x === S, k = b.x + (C === S ? 0.5 : -0.5);
      return C ? [k, 1 / 0] : [-1 / 0, k];
    };
    return g ? !$ || $.y > b.y + 0.5 ? { axis: "y", at: m.c, from: b.y + 0.5, why: v } : $.y < b.y - 0.5 ? { axis: "y", at: m.c, from: b.y - 0.5, why: v } : { axis: "y", at: m.c, from: $.y - 0.5, xr: w(!0), why: v } : !$ || $.y < A - 0.5 ? { axis: "y", at: m.c, from: A - 0.5, why: v } : $.y > b.y + 0.5 ? { axis: "y", at: m.c, from: b.y + 0.5, why: v } : { axis: "y", at: m.c, from: b.y - 0.5, xr: w(!1), why: v };
  }, x = (m, b) => m.dir === "h" ? m.c > b.y + b.h / 2 : m.c > b.x + b.w / 2;
  for (const m of Hf(o, a, r, c, N)) p.push(f(m, m.r, x(m, m.r), `near ${m.id}`));
  for (const m of Uf(o, d)) {
    const b = h.get(m.id);
    p.push(f(m, b, m.dir === "h" ? m.r.y >= b.y + b.h - 0.5 : x(m, b), `text ${m.id}`));
  }
  p.push(...h$(o, a)), o.forEach((m) => {
    const b = m[m.length - 1];
    for (let g = m.length - 2; g >= 0; g--)
      if (!(m[g].x !== m[g + 1].x || m[g].y === m[g + 1].y)) {
        b.x - m[g].x < to && p.push({ axis: "x", at: m[g].x, from: m[g].x + 0.5, why: "pin" });
        break;
      }
  });
  for (const m of Wf(o)) p.push({ axis: m.dir === "h" ? "y" : "x", at: m.c, from: m.c - 0.5, why: "off raster" });
  if (!p.length)
    for (const m of Kf(o, a)) {
      const b = Math.min(m.corner, m.x) - 0.5;
      p.push({ axis: "x", at: b, from: b, cosmetic: !0, why: "tight" });
    }
  return p;
}
function h$(n, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, s = new Set(za(n, t).map(e));
  return za(n, t, N).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: s.has(e(i)) || void 0 };
  });
}
const Mn = (n) => n.length + 1e3 * n.filter((t) => t.hard).length, p$ = 60, u$ = 10;
function wa(n, t, e, s, i = []) {
  let o = 3;
  const a = (f) => `${f.axis}|${f.from}|${f.xr ?? ""}`, r = (f) => `${f.why}|${f.axis}`, c = /* @__PURE__ */ new Set(), d = (f) => new Map([...f].map(([x, m]) => [x, { ...m }])), h = /* @__PURE__ */ new Set();
  let p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
  for (let f = 0; f < p$; f++) {
    const x = (w) => [...n.values()].some((S) => S[w.axis] > w.from && (!w.xr || S.x > w.xr[0] && S.x < w.xr[1])), m = Ms(n, t, e, s, i).filter((w) => !h.has(a(w)) && (x(w) || w.alt && x(w.alt))), b = m.filter((w) => w.axis === "y").sort((w, S) => w.at - S.at), g = m.filter((w) => w.axis === "x").sort((w, S) => w.at - S.at), v = m.filter((w) => w.hard).sort((w, S) => w.at - S.at)[0] ?? b[0] ?? g[0];
    if (!v) return h.size ? Mn(Ms(n, t, e, s, i)) : 0;
    const $ = m.length + 1e3 * m.filter((w) => w.hard).length;
    if (v.cosmetic && o-- <= 0) {
      if (p.n >= $) return Mn(m);
      for (const [w, S] of p.pos) n.set(w, S);
      return Mn(Ms(n, t, e, s, i));
    }
    const A = v.alt && c.has(r(v)) ? v.alt : v;
    if ($ < p.n)
      p = { n: $, pos: d(n), first: a(v), kind: v.alt && !c.has(r(v)) ? r(v) : "" }, u = 0;
    else if (++u >= u$) {
      for (const [w, S] of p.pos) n.set(w, { ...S });
      p.kind ? c.add(p.kind) : h.add(p.first), p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const w of n.values()) w[A.axis] > A.from && (!A.xr || w.x > A.xr[0] && w.x < A.xr[1]) && (w[A.axis] += N);
  }
  if (p.n < 1 / 0) for (const [f, x] of p.pos) n.set(f, x);
  return Mn(Ms(n, t, e, s, i));
}
const Ji = ["x", "y", "xa", "xb"];
class ld {
  constructor(t, e = l("Arrange")) {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, s] of this.pos) {
      const i = t.block(e);
      i && (this.prev.set(e, { x: i.x, y: i.y }), i.x = s.x, i.y = s.y);
    }
    this.prevWires.clear();
    for (const e of t.plan.wires)
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Ji.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Ji.map((s) => [s, e[s]])));
        for (const s of Ji) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, s);
    }
    for (const [e, s] of this.prevWires) for (const i of Ji) s[i] !== void 0 && (e[i] = s[i]);
  }
}
function f$(n) {
  const t = n.filter((i) => i.type !== rs), e = /* @__PURE__ */ new Map();
  for (const i of t) e.set(`${i.x},${i.y}`, (e.get(`${i.x},${i.y}`) ?? 0) + 1);
  const s = Math.max(0, ...e.values());
  return t.length >= 2 && (s === t.length || s >= 3);
}
class cd {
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
function m$(n) {
  const t = new Map(n.blocks.map((e) => [e.id, jt(n, e)]));
  return n.wires.filter((e) => {
    const s = t.get(e.from[0]), i = t.get(e.to[0]);
    return s !== void 0 && i !== void 0 && s !== i;
  });
}
function y$(n) {
  var g;
  const t = m$(n.plan);
  if (!t.length) return null;
  const e = n.plan, s = ae(e), i = (v) => {
    var $;
    return (($ = s.find((A) => A.id === v)) == null ? void 0 : $.name) || v;
  }, o = new Map(e.blocks.map((v) => [v.id, jt(e, v)])), a = [], r = [], c = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), h = (v) => o.get(v.id) ?? jt(e, v), p = /* @__PURE__ */ new Map();
  for (const v of e.blocks) {
    const $ = h(v);
    p.has($) || p.set($, []), p.get($).push(Qt(v, Q(n.catalog, v)));
  }
  const u = (v, $, A) => {
    const w = p.get(v) ?? [], S = () => {
      const C = Qt($, Q(n.catalog, $));
      return w.some((k) => C.x < k.x + k.w + pt && k.x < C.x + C.w + pt && C.y < k.y + k.h && k.y < C.y + C.h);
    };
    for (let C = 0; C < 200 && S(); C++) $.x += A * N;
    w.push(Qt($, Q(n.catalog, $))), p.set(v, w);
  }, f = (v, $, A) => {
    const w = n.block(v);
    return w && Dt(w, Q(n.catalog, w)).find((S) => S.name === $ && S.dir === A);
  }, x = /* @__PURE__ */ new Map();
  for (const v of e.wires) {
    const $ = n.block(v.to[0]), A = n.block(v.from[0]);
    $ && A && Ue($.type) && _t($) && h($) === h(A) && x.set(`${v.from[0]}.${v.from[1]}`, { name: _t($), src: v.from[0], port: v.from[1] });
  }
  const m = /* @__PURE__ */ new Map();
  for (const v of e.blocks) en(v.type) && _t(v) && m.set(`${_t(v)}\0${h(v)}`, v.id);
  const b = /* @__PURE__ */ new Map();
  for (const v of t) {
    const $ = n.block(v.from[0]), A = n.block(v.to[0]), w = h($), S = h(A), C = `${v.from[0]}.${v.from[1]}`, k = Ah((g = Q(n.catalog, $)) == null ? void 0 : g.outputs[v.from[1]]);
    let L = x.get(C);
    if (!L) {
      const Y = Nh(e, `${v.from[0]}_${v.from[1]}`, d);
      d.add(Y);
      const et = n.createBlock(`JUMP_OUT_${k}`, 0, 0, c);
      c.add(et.id), et.params = { name: Y };
      const nt = f(v.from[0], v.from[1], "out");
      et.x = Math.ceil((((nt == null ? void 0 : nt.x) ?? 0) + 2 * N) / N) * N, et.y = ((nt == null ? void 0 : nt.y) ?? zt) - zt, et.sheet = w, u(w, et, 1), a.push(et), o.set(et.id, w), r.push({ from: [v.from[0], v.from[1]], to: [et.id, "IN"] }), L = { name: Y, src: v.from[0], port: v.from[1], block: et }, x.set(C, L), b.set(et.id, /* @__PURE__ */ new Set());
    }
    L.block && b.get(L.block.id).add(i(S));
    const z = `${L.name}\0${S}`;
    let J = m.get(z);
    if (!J) {
      const Y = n.createBlock(`JUMP_IN_${k}`, 0, 0, c);
      c.add(Y.id), Y.params = { name: L.name };
      const et = f(v.to[0], v.to[1], "in"), nt = Qt(Y, Q(n.catalog, Y)).w;
      Y.x = Math.floor((((et == null ? void 0 : et.x) ?? 0) - nt - 2 * N) / N) * N, Y.y = ((et == null ? void 0 : et.y) ?? zt) - zt, Y.sheet = S, Y.comment = l("{src}.{port} from sheet {sheet}", { src: v.from[0], port: v.from[1], sheet: i(w) }), u(S, Y, -1), a.push(Y), o.set(Y.id, S), m.set(z, Y.id), J = Y.id;
    }
    r.push({ from: [J, "OUT"], to: [v.to[0], v.to[1]], ...v.delay ? { delay: !0 } : {} });
  }
  for (const v of x.values())
    v.block && (v.block.comment = l("{src}.{port} → sheet {sheet}", { src: v.src, port: v.port, sheet: [...b.get(v.block.id)].join(", ") }));
  return new Fe([new Be(t, []), new In(a, r)], l("Replace cross-sheet wires by jump marks"));
}
const dd = 0.2, ka = 4;
class g$ {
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
    this.scale = Math.min(ka, Math.max(dd, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /**
   * Fit a world rectangle into a screen area with a margin. With ``minScale`` (small screens) the
   * zoom does not drop below it: the plan is shown readable from its top-left corner (the axis
   * that fits stays centred) and the rest is reached by panning. Returns whether the plan is
   * shown cut (false = the whole plan is visible).
   */
  fit(t, e, s, i = 40, o = 0) {
    if (t.w <= 0 || t.h <= 0)
      return this.x = i - t.x, this.y = i - t.y, this.scale = 1, !1;
    const a = (e - 2 * i) / t.w, r = (s - 2 * i) / t.h, c = Math.min(a, r), d = c < o, h = d ? Math.min(1, Math.max(o, Math.max(a, r))) : c;
    this.scale = Math.min(ka, Math.max(dd, Math.min(h, 1.5)));
    const p = (u, f, x) => x * this.scale <= u - 2 * i || !d ? (u - x * this.scale) / 2 - f * this.scale : i - f * this.scale;
    return this.x = p(e, t.x, t.w), this.y = p(s, t.y, t.h), d && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > s - 2 * i + 0.5);
  }
  /** Centre a world rectangle in a screen area; the zoom stays (at least ``minScale``, so a far-out view zooms in). */
  centerOn(t, e, s, i = 0.6) {
    this.scale = Math.min(ka, Math.max(this.scale, i)), this.x = e / 2 - (t.x + t.w / 2) * this.scale, this.y = s / 2 - (t.y + t.h / 2) * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const v$ = 14, b$ = 2 * pt;
class bs {
  constructor(t, e) {
    this.selection = new cd(), this.wireSelection = new cd(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = v$, this.viewport = new g$(), this.serverRefs = [], this.centralLinks = {}, this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.staticKey = "", this.staticLayout = null, this.staticEnds = /* @__PURE__ */ new Map(), this.fullRoutes = 0, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new ly(t, e), this.history = new py(this.model), this.history.fixup = y$, this.sheet = ae(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), ae(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = ae(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map($e)), this.emit();
    });
  }
  /**
   * Change notification. With ``view`` false the listener skips view-only changes (pan, zoom and
   * the previews of a running gesture): only the canvas draws those, many times per second.
   */
  onChange(t, e = !0) {
    return this.listeners.add(t), e && this.viewListeners.add(t), () => {
      this.listeners.delete(t), this.viewListeners.delete(t);
    };
  }
  emit() {
    for (const t of this.listeners) t();
  }
  emitView() {
    for (const t of this.viewListeners) t();
  }
  // -- view state for rendering ------------------------------------------------
  /** Pending move offset (world units) while dragging blocks, applied only in rendering. */
  get dragOffset() {
    const t = this.gesture;
    return t.kind === "move" ? { ids: new Set(t.ids), dx: t.dx, dy: t.dy } : null;
  }
  /** Size of the area (FRAME) being resized. */
  get frameResize() {
    const t = this.gesture;
    return t.kind === "resize" ? { id: t.id, w: t.w, h: t.h } : null;
  }
  /** Marquee rectangle in world coordinates. */
  get marquee() {
    const t = this.gesture;
    if (t.kind !== "marquee") return null;
    const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end);
    return Il(e.x, e.y, s.x, s.y);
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
    return t.blocks.filter((e) => jt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = _x(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
  }
  /** Blocks as shown: without the contents of collapsed areas, each collapsed area as its stand-in. */
  get shownBlocks() {
    const t = this.view;
    return !t.hidden.size && !t.stand.size ? this.blocks : this.blocks.filter((e) => !t.hidden.has(e.id)).map((e) => {
      var s;
      return ((s = t.stand.get(e.id)) == null ? void 0 : s.block) ?? e;
    });
  }
  /** Catalog entry of a shown block (for a collapsed area its stand-in's). */
  entryOf(t) {
    var e;
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? Q(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, s) {
    return this.view.real.get(kn(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, i) {
    var d;
    const o = this.view, a = o.shown.get(kn(t, e, s)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((d = o.stand.get(a.id)) == null ? void 0 : d.block) ?? this.model.block(a.id);
    if (!r) return null;
    i != null && i.ids.has(a.id) && (r = { ...r, x: r.x + i.dx, y: r.y + i.dy });
    const c = Dt(r, this.entryOf(r)).find((h) => h.dir === s && h.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const s of this.shownBlocks)
      for (const i of Dt(s, this.entryOf(s))) {
        if (t && i.dir !== t) continue;
        const o = this.realPort(s.id, i.name, i.dir);
        e.push({ ...i, id: o.id, name: o.port });
      }
    return e;
  }
  /**
   * Show the stale ports of block type instances (ports the type lost that wires still use). Call
   * after the type entries in the catalog changed.
   */
  syncStale() {
    const t = this.model.catalog;
    for (const [e, s] of t) {
      if (!re(e)) continue;
      const i = s.stale ? this.typeBase.get(e) ?? s : s;
      this.typeBase.set(e, i);
      const o = iy(i, this.model.plan, t);
      (o.stale ?? []).join() !== (s.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== Nt) return;
    const s = { ...e.params, collapsed: !oi(e) }, i = new ai(t, { params: s });
    i.label = oi(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Hd(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return ae(this.model.plan);
  }
  /**
   * The current sheet has no layout (blocks stacked on identical coordinates): arrange it, unsaved
   * (the change is on the undo stack and marks the plan dirty). True when it arranged.
   */
  arrangeIfMissing() {
    return f$(this.blocks) ? (this.selection.clear(), this.wireSelection.clear(), this.arrange() !== null) : !1;
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit(), this.onLayoutMissing && this.arrangeIfMissing() && this.onLayoutMissing());
  }
  /** Which wire ends where: variants are made for the wires of the moment. */
  wireSig() {
    return this.wires.map($e).join(";");
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === Nt ? `,${s.params.width}x${s.params.height}${oi(s) ? "c" : ""}` : "");
    }).join(";");
  }
  /**
   * Arrange the selection (2+ blocks), the selected areas (FRAME) or the whole sheet. An area is
   * arranged inside itself and fits itself around its blocks; around it, it is placed like one block
   * with its area connections as its ports, and takes everything inside it along. Clicking again right
   * after tries the next variant (best first); returns its name and position, or null when nothing to
   * arrange. Wires on interchangeable inputs (+ × & ≥1 …) change places where that keeps them from
   * crossing (same undo step; ``swapped`` = blocks with such a change).
   */
  arrange() {
    const t = this.blocks.filter((m) => m.type !== Nt && this.selection.has(m.id)), e = this.blocks.filter((m) => m.type === Nt && this.selection.has(m.id)), s = qo(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const m = this.blocks.filter((b) => b.type !== Nt && !this.selection.has(b.id));
      i = t.map((b) => b.id), o = () => this.groupVariants(t, m);
    } else e.length ? (i = [...e.map((m) => m.id), ...Ln(this.blocks, this.model.catalog, e.map((m) => m.id))], o = () => this.areasArranged(e, s)) : (i = this.blocks.map((m) => m.id), o = () => this.areasArranged([void 0], s));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(i) + this.wireSig()) {
      const m = o();
      if (!m.length) return null;
      a = { key: "", variants: m, i: -1, shown: /* @__PURE__ */ new Map(), applied: [] };
    }
    const r = (m, b) => (a.shown.get(b) ?? m) !== m;
    let c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, d.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(d.key, c);
    const h = l("Arrange ({name})", { name: l(d.name) }), p = [];
    for (const [m, b] of d.sizes) {
      const g = this.model.block(m);
      g && (g.params.width !== b.width || g.params.height !== b.height) && p.push(new ai(m, { params: { ...g.params, ...b } }));
    }
    const u = new ld(d.pos, h), f = Yc(Fx(a.applied), d.swaps), x = [u, ...p, ...f.length ? [new Ki(f, h)] : []];
    return this.history.run(x.length > 1 ? new Fe(x, h) : u), f.length && this.wireSelection.clear(), a.applied = d.swaps, a.key = this.posKey(i) + this.wireSig(), this.arrangeState = a, { name: d.name, i: a.i, n: a.variants.length, swapped: d.swaps.length };
  }
  /**
   * Swap the wires on interchangeable inputs (+ × & ≥1 MIN MAX …) so that they cross less: for the
   * selected blocks, else the whole sheet. First the wires of each block go in the order of their
   * sources, top down (``inputSwaps``), then in the order they arrive at the block (the row of their
   * last vertical part: detour lanes, trunks); then any two wires of a block change places where the
   * routed sheet has fewer crossings after it (also a wire coming back from the right), and blocks with
   * 3 or 4 wired inputs try every order. Nothing moves; the
   * negation and the stored constant of an input go with its wire, the plan computes the same. A swap
   * that would leave more crossings than before is dropped. One that would bring wires closer than one
   * raster step only stays when moving everything beyond it apart (at most 3 raster steps, areas stay
   * whole) gives them room again, without new wires close to blocks or texts. Returns the number of
   * blocks changed (one undo step).
   */
  untangle() {
    const t = this.view.hidden, e = this.blocks.filter((k) => !t.has(k.id)), s = this.selection.size ? e.filter((k) => this.selection.has(k.id)) : e, i = (k) => za(k.map((L) => L.pts), k.map((L) => L.net), N).length, o = () => (this.layoutKey = "", this.layout().lines), a = () => new Map(e.map((k) => [k.id, { x: k.x, y: k.y }])), r = () => Ms(a(), e, this.wires, this.model).filter((k) => k.why.startsWith("near") || k.why.startsWith("text")).length, c = (k, L) => {
      if (t.size) return;
      const z = e.filter((et) => et.type === Nt), J = a(), Y = () => J.forEach((et, nt) => Object.assign(this.model.block(nt), et));
      try {
        for (let et = 0; et < w$; et++) {
          const ot = Ms(a(), e, this.wires, this.model).filter((It) => It.why === "overlap").sort((It, ve) => +!!ve.hard - +!!It.hard || It.at - ve.at)[0];
          if (!ot || z.some((It) => {
            const { w: ve, h: dn } = An(It.params);
            return ot.axis === "x" ? It.x <= ot.from && It.x + ve > ot.from : It.y <= ot.from && It.y + dn > ot.from;
          })) return;
          for (const It of e) It[ot.axis] > ot.from && (It[ot.axis] += N);
          const Ce = o();
          if (i(Ce) <= k) return r() <= L ? { pos: a(), n: qi(Ce) } : void 0;
        }
        return;
      } finally {
        Y();
      }
    };
    let d = this.layout().lines, h = i(d), p = qi(d), u = 0;
    const f = (k) => {
      const L = new Ki(k);
      L.do(this.model);
      const z = o(), J = qi(z);
      let Y = { n: J };
      if (i(z) > h)
        if (J >= p) Y = { n: 1 / 0 };
        else {
          const et = c(h, u);
          Y = et ? { n: et.n, pos: et.pos } : { n: 1 / 0 };
        }
      return L.undo(), o(), Y;
    }, x = [];
    let m = [], b = /* @__PURE__ */ new Set();
    const g = (k, L) => {
      const z = [new Ki(k), new ld(L)];
      for (const J of z) J.do(this.model);
      x.push(...z);
      for (const J of k) b.add(J.id);
      m = [], d = o(), h = i(d), p = qi(d), u = r();
    };
    u = r();
    const v = () => d.map((k) => ({ to: k.wire.to, a: k.from, b: k.pts.at(-1), via: zx(k.pts) })), $ = Lo(s, this.model, v());
    if ($.length) {
      const k = f($);
      if (k.pos) g($, k.pos);
      else if (k.n <= p) [m, p] = [$, k.n];
      else
        for (const L of $) {
          const z = f([...m, L]);
          z.pos ? g([...m, L], z.pos) : z.n <= p && ([m, p] = [[...m, L], z.n]);
        }
    }
    const A = Lo(s, this.model, v(), "approach");
    if (A.length && JSON.stringify(A) !== JSON.stringify($)) {
      const k = f(A);
      k.pos ? g(A, k.pos) : k.n < p && ([m, p] = [A, k.n]);
    }
    let w = x$;
    for (let k = !0; k && p > 0 && w > 0; ) {
      k = !1;
      const L = /* @__PURE__ */ new Map();
      for (const z of d) (L.get(z.wire.to[0]) ?? L.set(z.wire.to[0], /* @__PURE__ */ new Set()).get(z.wire.to[0])).add(z.wire.to[1]);
      for (const z of [!1, !0]) {
        for (const J of s) {
          const Y = Dr(Q(this.model.catalog, J), J.params).filter((nt) => {
            var ot;
            return (ot = L.get(J.id)) == null ? void 0 : ot.has(nt);
          });
          if (Y.some((nt) => J.tparams && nt in J.tparams)) continue;
          const et = [];
          if (z) Y.length >= 3 && Y.length <= $$ && et.push(...Ux(J.id, Y).map((nt) => nt.map).filter((nt) => Object.keys(nt).length > 2));
          else for (let nt = 0; nt < Y.length; nt++) for (let ot = nt + 1; ot < Y.length; ot++) et.push({ [Y[nt]]: Y[ot], [Y[ot]]: Y[nt] });
          for (const nt of et) {
            if (p <= 0 || w <= 0) break;
            w--;
            const ot = Yc(m, [{ id: J.id, map: nt }]), Rt = f(ot);
            Rt.pos ? (g(ot, Rt.pos), k = !0) : Rt.n < p && ([m, p, k] = [ot, Rt.n, !0]);
          }
        }
        if (k) break;
      }
    }
    const S = /* @__PURE__ */ new Set([...b, ...m.map((k) => k.id)]);
    if (!S.size) return 0;
    for (const k of [...x].reverse()) k.undo(this.model);
    o();
    const C = [...x, ...m.length ? [new Ki(m)] : []];
    return this.history.run(C.length > 1 ? new Fe(C, l("Untangle inputs")) : C[0]), this.wireSelection.clear(), S.size;
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return rd(ad(t, this.wires, this.model, e), t.length).map((s) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const { pos: o, swaps: a } = s.result();
            i = { name: s.name, pos: o, sizes: /* @__PURE__ */ new Map(), swaps: a, key: hd(o, /* @__PURE__ */ new Map(), a) };
          }
          return i;
        }
      };
    });
  }
  /** Variants of the areas ``roots`` (undefined: the whole sheet); variant i is variant i of each. */
  areasArranged(t, e) {
    const s = t.map((o) => this.areaVariants(o, e)).filter((o) => o.length);
    if (!s.length) return [];
    const i = Math.max(...s.map((o) => o.length));
    return Array.from({ length: i }, (o, a) => {
      let r;
      return {
        result: () => {
          if (!r) {
            const c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), h = [];
            for (const p of s) {
              const u = p[a % p.length].result();
              u.pos.forEach((f, x) => c.set(x, f)), u.sizes.forEach((f, x) => d.set(x, f)), h.push(...u.swaps);
            }
            r = { name: s[0][a % s[0].length].name, pos: c, sizes: d, swaps: h, key: hd(c, d, h) };
          }
          return r;
        }
      };
    });
  }
  /**
   * Variants for the blocks directly inside ``frame`` (undefined: the sheet). Each area in it is first
   * arranged inside itself (its best variant) and fitted, then stands in as one block (``standIn``)
   * with its area connections as its ports, and takes everything inside it along. An area fits itself
   * around the result. Each variant gives the places of everything inside and the new area sizes.
   */
  areaVariants(t, e) {
    const s = this.model.catalog, i = (v) => e.get(v.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((v) => v.type !== Nt && i(v)), a = this.blocks.filter((v) => v.type === Nt && i(v)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), d = [];
    for (const v of a) {
      if (oi(v)) {
        const { w: A, h: w } = An(v.params);
        c.set(v.id, { width: A, height: w });
        continue;
      }
      const $ = this.areaVariants(v, e)[0].result();
      $.pos.forEach((A, w) => r.set(w, A)), $.sizes.forEach((A, w) => c.set(w, A)), d.push(...$.swaps);
    }
    const h = /* @__PURE__ */ new Map();
    for (const v of a) for (const $ of Ln(this.blocks, s, [v.id])) h.set($, v.id);
    const p = new Map(s), u = a.map((v) => {
      const $ = this.blocks.filter((S) => e.get(S.id) === v.id && (As.test(S.type) || Cs.test(S.type))).map((S) => ({ ...S, ...r.get(S.id) })), A = this.view.stand.get(v.id), w = A ? { ...A, entry: { ...A.entry, box: { ...A.entry.box, h: Math.max(A.entry.box.h, c.get(v.id).height) } } } : Ex(v, c.get(v.id), $, s);
      return p.set(w.entry.type, w.entry), w.block;
    }), f = (v, $) => {
      var A;
      return $.test(((A = this.model.block(v)) == null ? void 0 : A.type) ?? "") && e.get(v) === h.get(v) ? v : "";
    }, x = [];
    for (const v of this.wires) {
      const $ = h.get(v.from[0]), A = h.get(v.to[0]);
      $ && $ === A || x.push({ ...v, from: $ ? [$, f(v.from[0], Cs)] : v.from, to: A ? [A, f(v.to[0], As)] : v.to });
    }
    const m = (v, $ = []) => {
      const A = /* @__PURE__ */ new Map();
      for (const S of o) {
        const C = (v == null ? void 0 : v.get(S.id)) ?? S;
        A.set(S.id, { x: C.x, y: C.y });
      }
      for (const S of a) {
        const C = (v == null ? void 0 : v.get(S.id)) ?? S, k = C.x - S.x, L = C.y - S.y;
        A.set(S.id, { x: S.x + k, y: S.y + L });
        for (const [z, J] of h) {
          if (J !== S.id) continue;
          const Y = r.get(z) ?? this.model.block(z);
          A.set(z, { x: Y.x + k, y: Y.y + L });
        }
      }
      const w = new Map(c);
      if (t) {
        const S = a.map((C) => ({ ...C, params: { ...C.params, ...c.get(C.id) } }));
        w.set(t.id, c$(t, [...o, ...S], A, this.model));
      }
      return { pos: A, sizes: w, swaps: [...d, ...$] };
    }, b = [...o, ...u], g = rd(ad(b, x, { catalog: p }, [], t && l$(t)), b.length);
    return g.length ? g.map((v) => {
      let $;
      return { name: v.name, result: () => $ ?? ($ = m(v.result().pos, v.result().swaps)) };
    }) : [{ name: "Signal flow", result: () => m() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== jt(t, i));
    (s = t.sheets) != null && s.length || this.history.run(new un(this.sheets)), e.length && this.history.run(new Ol(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = yf(this.model.plan), s = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new un(s, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const s = e.trim();
    return !s || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === s ? !1 : (this.history.run(new un(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => jt(e, o) === t)) return l("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new un(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? s), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const s = e.filter((o) => o.id in t && ss(o) !== t[o.id]);
    if (!s.length) return !1;
    for (const o of s) e = ff(e, o.id, t[o.id]);
    const i = s.length > 1 ? l("Switch sheets on/off") : t[s[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new un(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], i = s.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= s.length || ([s[i], s[o]] = [s[o], s[i]], this.pinSheets(), this.history.run(new un(s, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(t) {
    return El(this.model.plan, new Set(this.selection.list()), t).length;
  }
  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(t, e = !1) {
    const s = new Set(this.selection.list());
    if (!s.size || t === this.sheet) return null;
    const i = El(this.model.plan, s, t);
    if (i.length && !e)
      return l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: i.length });
    this.pinSheets();
    const o = this.model.plan, a = Ql(this.model, i, (c) => s.has(c) ? t : jt(o, this.model.block(c))), r = new Ol([...s], t);
    return this.history.run(a ? new Fe([a, r], l("Move to other sheet")) : r), this.setSheet(t), this.selection.set([...s]), this.emit(), null;
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      s ? $e(s) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|"), c = `${e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : ""}|${r}`;
    if (c === this.layoutKey) return this.layoutCache;
    const d = ($) => e != null && e.ids.has($.id) ? { ...$, x: $.x + e.dx, y: $.y + e.dy } : $, h = [];
    for (const $ of this.wires) {
      if (s && _s($, s)) continue;
      const A = this.shownPort($.from[0], $.from[1], "out", e), w = this.shownPort($.to[0], $.to[1], "in", e);
      if (!A || !w) continue;
      const S = Cn($.from);
      h.push({
        wire: $,
        key: $e($),
        net: S,
        type: Ye(this.model, $.from[0], $.from[1], "out"),
        bundle: ca(this.model, $.from[0], $.from[1], "out"),
        from: A,
        a: A,
        b: w,
        x: i && i.net === S ? i.x : $.x,
        y: o && o.key === $e($) ? o.y : $.y,
        xa: a && a.side === "a" && a.key === $e($) ? a.x : $.xa,
        xb: a && a.side === "b" && a.key === $e($) ? a.x : $.xb
      });
    }
    const p = this.shownBlocks.flatMap(($) => oh(d($), this.entryOf($)));
    let u, f;
    const x = this.staticLayout;
    if (e && x && this.staticKey === r) {
      const $ = new Map(x.lines.map((w) => [w.key, w])), A = /* @__PURE__ */ new Set();
      for (const w of h) {
        const S = this.staticEnds.get(w.key);
        (!S || S[0].x !== w.a.x || S[0].y !== w.a.y || S[1].x !== w.b.x || S[1].y !== w.b.y) && A.add(w.net);
      }
      A.size < h.length && (f = h.map((w) => A.has(w.net) ? void 0 : $.get(w.key)), u = f.map((w) => w == null ? void 0 : w.pts));
    }
    u || this.fullRoutes++;
    const { routes: m, junctions: b } = rh(h, void 0, p, u, !!u), g = new Map(h.map(($) => [$.net, $.type])), v = new Set(h.filter(($) => $.bundle).map(($) => $.net));
    return this.layoutKey = c, this.layoutCache = {
      lines: h.map(({ wire: $, key: A, net: w, type: S, bundle: C, from: k }, L) => {
        const z = f == null ? void 0 : f[L];
        return z && z.wire === $ && z.from.x === k.x && z.from.y === k.y && z.type === S && z.bundle === C ? z : { wire: $, key: A, net: w, type: S, bundle: C, from: k, pts: m[L] };
      }),
      junctions: b.map(($) => ({ ...$, type: g.get($.net), bundle: v.has($.net) }))
    }, e || (this.staticKey = r, this.staticLayout = this.layoutCache, this.staticEnds = new Map(h.map(($) => [$.key, [$.a, $.b]]))), this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = Ye(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: ca(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const s = this.wireTarget(t), i = s ? ji(this.model, t.fixed, s.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (s == null ? void 0 : s.at) ?? this.viewport.toWorld(t.cursor),
      type: Ye(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: ca(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(i != null && i.ok),
      reason: i && !i.ok ? i.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), i = this.snapPx / this.viewport.scale;
    let o = null, a = i;
    for (const d of this.shownPorts(e)) {
      const h = Math.hypot(d.x - s.x, d.y - s.y);
      h <= a && (a = h, o = d);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, c = i / 2;
    for (const d of this.layout().lines) {
      const { d: h, q: p } = Ll(s, d.pts);
      h <= c && (c = h, r = { port: d.from, at: p });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.shownPorts(e)) s.push({ ...i, ok: ji(this.model, t.fixed, i, t.detached).ok });
    return s;
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  /** Online: a click on a block selects it (shift/ctrl toggles), on the canvas clears the
   *  selection; it only highlights the block's wires, nothing can be edited. */
  viewSelect(t, e = !1) {
    if (t === null) {
      if (!this.selection.size) return;
      this.selection.clear();
    } else e ? this.selection.click(t, !0) : this.selection.set([t]);
    this.emit();
  }
  /**
   * Online: a press on a block selects it like in edit mode (shift/ctrl toggles, a selected block
   * keeps the selection) and a drag moves the selection. Only positions change: no wires, ports,
   * grips or parameters are touched.
   */
  viewPress(t, e, s = !1) {
    this.hint = "", this.quickAdd = null, this.armed = null, this.wireSelection.clear(), this.selection.click(t, s), this.selection.has(t) && this.startMove(t, e), this.emit();
  }
  /** Online: undo the last step when it is a move of blocks (other steps stay for edit mode). */
  undoMove() {
    return this.history.canUndoMove && this.history.undo();
  }
  /** Online: redo the next step when it is a move of blocks. */
  redoMove() {
    return this.history.canRedoMove && this.history.redo();
  }
  /** Drag the selection, grabbed at block ``grab``; an area (FRAME) takes the blocks inside it along. */
  startMove(t, e) {
    const s = this.selection.list(), i = [...Ln(this.blocks, this.model.catalog, s)].filter((o) => !this.selection.has(o));
    this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: [...s, ...i], grab: t };
  }
  pointerDown(t, e, s = {}) {
    if (this.hint = "", this.quickAdd = null, t.kind !== "port" && !s.pan && (this.armed = null), s.pan) {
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
    if (t.kind === "sidegrip") {
      const o = this.sideHandles().find((a) => a.key === t.key && a.side === t.side);
      o && (this.gesture = { kind: "side", key: o.key, side: o.side, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (t.kind === "lanegrip") {
      const o = this.laneHandle();
      o && o.key === t.key && (this.gesture = { kind: "lane", key: o.key, start: e, y0: o.y, y: o.y }), this.emit();
      return;
    }
    if (t.kind === "busgrip") {
      const o = this.busHandle();
      o && o.net === t.net && (this.gesture = { kind: "bus", net: o.net, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (t.kind === "frameresize") {
      const o = this.model.block(t.id);
      if (o) {
        const { w: a, h: r } = An(o.params);
        this.gesture = { kind: "resize", id: o.id, start: e, w0: a, h0: r, w: a, h: r };
      }
      this.emit();
      return;
    }
    if (t.kind === "junction") {
      const o = this.layout().junctions.find((a) => a.net === t.net);
      o && (this.gesture = { kind: "bus", net: t.net, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    i || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, i), this.selection.has(t.id) && this.startMove(t.id, e)) : (i || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: i }), this.emit();
  }
  /**
   * Pointer moved. Blocks snap their ports onto the raster, wire grips snap to raster lines; with
   * ``alt`` both use the fine grid.
   */
  pointerMove(t, e = {}) {
    const s = this.gesture, i = e.alt ? pt : N;
    if (s.kind === "pan")
      this.viewport.pan(t.x - s.last.x, t.y - s.last.y), s.last = t;
    else if (s.kind === "move") {
      const o = (t.x - s.start.x) / this.viewport.scale, a = (t.y - s.start.y) / this.viewport.scale, r = this.model.block(s.grab), c = r && !e.alt ? co(r, r.x + o, r.y + a, this.model) : null;
      s.dx = c ? c.x - r.x : St(o), s.dy = c ? c.y - r.y : St(a);
    } else if (s.kind === "marquee")
      s.end = t;
    else if (s.kind === "resize")
      s.w = Math.max(80, St(s.w0 + (t.x - s.start.x) / this.viewport.scale)), s.h = Math.max(60, St(s.h0 + (t.y - s.start.y) / this.viewport.scale));
    else if (s.kind === "wire")
      s.cursor = t, s.moved || (s.moved = Math.hypot(t.x - s.start.x, t.y - s.start.y) > 3);
    else if (s.kind === "wirePress") {
      if (Math.hypot(t.x - s.start.x, t.y - s.start.y) <= 3) return;
      this.dragFromWire(s, t);
    } else if (s.kind === "bus")
      s.x = St(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else if (s.kind === "lane")
      s.y = St(s.y0 + (t.y - s.start.y) / this.viewport.scale, i);
    else if (s.kind === "side")
      s.x = St(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new da(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Xn(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Xn(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new wo(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = Il(e.x, e.y, s.x, s.y);
      if (i.w > 0 || i.h > 0) {
        const o = new Set(this.shownBlocks.map((a) => a.id));
        this.selection.set(this.model.blocksIn(i).filter((a) => o.has(a)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, i) {
    ({ id: t, port: e } = this.realPort(t, e, s));
    const o = this.shownPort(t, e, s);
    if (!o) return;
    const a = s === "in" ? wh(this.model, t, e) : void 0;
    let r = o;
    a && (r = this.shownPort(a.from[0], a.from[1], "out") ?? r), this.gesture = { kind: "wire", fixed: r, detached: a, start: i, cursor: i, moved: !1, tapped: o }, this.hint = "", this.emit();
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = St(o + (e.x - t.start.x) / this.viewport.scale, N));
      return;
    }
    this.wireSelection.clear();
    const i = Ll(this.viewport.toWorld(t.start), s.pts).q;
    this.gesture = { kind: "wire", fixed: s.from, start: t.start, cursor: e, moved: !0, anchor: i };
  }
  /** Grip position: middle of the vertical segment of the single selected wire (``len`` = segment length). */
  busHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 4 || e.pts[1].x !== e.pts[2].x) return null;
    const [s, i] = [e.pts[1].y, e.pts[2].y];
    return { net: e.net, x: e.pts[1].x, y: (s + i) / 2, len: Math.abs(i - s) };
  }
  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(t) {
    const e = this.busHandle();
    return !e || !t ? !1 : (this.history.run(new da(e.net, St(e.x + t, Math.abs(t) < N ? pt : N))), !0);
  }
  /** Grip position: middle of the horizontal middle segment of the single selected backward wire. */
  laneHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return null;
    const [s, i] = [e.pts[2].x, e.pts[3].x];
    return { key: e.key, x: (s + i) / 2, y: e.pts[2].y, len: Math.abs(i - s) };
  }
  /** Move the middle segment of the selected backward wire by ``dy`` (one undo step). */
  shiftLane(t) {
    const e = this.laneHandle();
    return !e || !t ? !1 : (this.history.run(new Xn(e.key, "y", St(e.y + t, Math.abs(t) < N ? pt : N))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => $e(e) === t && e.y !== void 0) && this.history.run(new Xn(t, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return [];
    const e = this.layout().lines.find((i) => i.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return [];
    const s = (i, o, a) => ({ key: e.key, side: i, x: o.x, y: (o.y + a.y) / 2, len: Math.abs(a.y - o.y) });
    return [s("a", e.pts[1], e.pts[2]), s("b", e.pts[3], e.pts[4])].filter((i) => i.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(t, e) {
    const s = e === "a" ? "xa" : "xb";
    this.model.plan.wires.some((i) => $e(i) === t && i[s] !== void 0) && this.history.run(new Xn(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Cn(e.from) === t && e.x !== void 0) && this.history.run(new da(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Be([t.detached], [], l("Delete wire")));
      return;
    }
    const s = ji(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new Be(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Tap wiring: arm a port, connect it to the armed one, or open quick add on a second tap. */
  tapPort(t) {
    const e = this.armed;
    if (this.armed = null, e && e.id === t.id && e.name === t.name && e.dir === t.dir) {
      t.dir === "out" && (this.quickAdd = { id: t.id, port: t.name });
      return;
    }
    if (!e || e.dir === t.dir) {
      this.armed = t;
      return;
    }
    const s = ji(this.model, e, t);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    this.history.run(new Be(s.replaces ? [s.replaces] : [], [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Drop the armed port of tap wiring. */
  disarm() {
    this.armed && (this.armed = null, this.emit());
  }
  /** Open the quick-add search at one output. */
  offerPort(t, e) {
    this.quickAdd = { id: t, port: e }, this.emit();
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return Ye(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Bm(t, e)), !0);
  }
  cancelGesture() {
    this.gesture = { kind: "none" }, this.emit();
  }
  /** Move the view by screen pixels (touchpad scrolling). */
  panBy(t, e) {
    this.viewport.pan(t, e), this.emitView();
  }
  wheel(t, e) {
    this.viewport.zoomAt(t, Math.exp(-e * 15e-4)), this.emitView();
  }
  /** Two-finger gesture: the view follows the finger centre and zooms around it (one update). */
  pinch(t, e, s, i) {
    this.viewport.pan(s, i), this.viewport.zoomAt(t, e), this.emitView();
  }
  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(t, e) {
    this.viewport.zoomAt(e, t), this.emitView();
  }
  // -- commands --------------------------------------------------------------------
  /**
   * Quick add: a new block of ``type`` right of the output in ``quickAdd``, its first fitting input
   * wired to it (one undo step), selected; the search moves on to its output. Returns its id.
   */
  addAfter(t) {
    const e = this.quickAdd;
    this.quickAdd = null;
    const s = e && this.model.block(e.id), i = this.model.catalog.get(t), o = s && Dt(s, Q(this.model.catalog, s)).find((u) => u.dir === "out" && u.name === e.port), a = s && Ye(this.model, s.id, e.port, "out"), r = i && a && Vh(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), d = this.blocks.filter((u) => u.type !== Nt).flatMap((u) => [Qt(u, Q(this.model.catalog, u)), ...Rs(u, Q(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, ng(c, i, r, o, te(i, c.params), d)), this.placeOnSheet([c]);
    const h = { from: [s.id, e.port], to: [c.id, r] }, p = $h(this.model, Cn(h.from));
    return p !== void 0 && (h.x = p), this.history.run(new Fe([new In([c]), new Be([], [h])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
  }
  /** Open the quick-add search at the first output of a block (Shift+Enter). */
  openQuickAdd(t) {
    this.offerNext(t), this.emit();
  }
  closeQuickAdd() {
    this.quickAdd && (this.quickAdd = null, this.emit());
  }
  /** Drop a new block from the library at a screen point (snapped). */
  addBlock(t, e) {
    const s = this.viewport.toWorld(e), i = this.model.createBlock(t, 0, 0);
    return Object.assign(i, co(i, s.x, s.y, this.model)), this.placeOnSheet([i]), this.history.run(new In([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), s = e && Object.keys(((i = Q(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has($e(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new Be(e, [], l("Delete wires"))), this.selection.size && s.push(new $r(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new Fe(s, l("Delete"))), this.wireSelection.clear();
  }
  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(t) {
    var r;
    const e = this.wireSelection.ids.has(t) ? this.wireSelection.ids : /* @__PURE__ */ new Set([t]), s = this.model.plan, i = s.wires.filter((c) => e.has($e(c))), o = !!((r = s.sheets) != null && r.length), a = Ql(this.model, i, (c) => o ? jt(s, this.model.block(c)) : void 0);
    a && (this.history.run(a), this.wireSelection.clear());
  }
  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(t) {
    const e = gy(this.model, t);
    return typeof e == "string" ? e : (this.history.run(e), this.selection.clear(), null);
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => $e(s) === t);
    e.length && (this.history.run(new Be(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? Vb(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && Th(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.tparams === void 0 || JSON.stringify(e.tparams) === JSON.stringify(o.tparams ?? {})) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new ai(t, e)), a && (a.remove.length || a.add.length) && d.push(new Be(a.remove, a.add)), r !== void 0 && d.push(new dy(t, r)), s.length && d.push(new $f(s)), !d.length) return !1;
    const h = r !== void 0 && this.selection.has(t);
    return this.history.run(d.length === 1 ? d[0] : new Fe(d, s.length ? l("Rename reference") : l("Properties"))), h && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const o = Km(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = qm(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(wn(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new gx(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = nv(Ga(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new iv(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(s).length ? (this.history.run(new Gm(s)), !0) : !1;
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
    this.selection.size && this.history.run(new wo(this.selection.list(), t * pt, e * pt));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Pp(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = Jc(this.model, { blocks: t.blocks, wires: t.wires }, St(s.x), St(s.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== Nt && c.type !== rs) ?? i.blocks[0], a = co(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? Dx(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = b$ * this.pasteCount, i = Jc(this.model, e, s, s);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Centre one block of this sheet in the view. */
  centerOn(t, e, s) {
    this.viewport.centerOn(this.model.bounds(/* @__PURE__ */ new Set([t])), e, s), this.emit();
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, s = 0) {
    const i = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, s);
    return this.emit(), i;
  }
}
const x$ = 300, $$ = 4, w$ = 3, hd = (n, t, e) => Rr(n) + [...t].map(([s, i]) => `;${s}=${i.width}x${i.height}`).join("") + (e.length ? JSON.stringify(e) : ""), k$ = 5, M$ = 20, S$ = 1e4;
function ir(n) {
  return n >= 1 ? n.toFixed(1) : n >= 0.01 ? n.toFixed(3) : n > 0 ? "<0.01" : "0";
}
function _$(n) {
  return n >= M$ ? "alarm" : n >= k$ ? "warn" : "ok";
}
function E$(n, t, e, s) {
  if (!n) return null;
  let i = null;
  if (e && t) {
    const o = s ?? n.plans[t];
    i = o ? ir(o.cpu_pct) : "–";
  }
  return { plan: i, total: ir(n.total.cpu_pct), level: _$(n.total.cpu_pct) };
}
function pd(n, t, e, s, i, o) {
  const a = [n, l("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs: t, ms: e, pct: ir(s) })];
  return i !== void 0 && o !== void 0 && a.push(l("Avg {avg} ms, max {max} ms per run", { avg: i, max: o })), a;
}
function O$(n, t, e, s) {
  const i = [l("Compute load, last minute")];
  if (e && t) {
    const a = s ?? n.plans[t];
    a ? i.push("", ...pd(l("This plan"), a.runs_per_min, a.ms_per_min, a.cpu_pct, a.avg_ms, a.max_ms)) : i.push("", l("This plan"), l("Not running"));
  }
  const o = n.total;
  return i.push("", ...pd(l("All plans"), o.runs_per_min, o.ms_per_min, o.cpu_pct)), i.join(`
`);
}
class T$ {
  constructor(t, e, s = S$) {
    this.fetch = t, this.onChange = e, this.every = s, this.report = null, this.timer = null, this.busy = !1, this.gen = 0;
  }
  get running() {
    return this.timer !== null;
  }
  start() {
    this.timer || (this.tick(), this.timer = setInterval(() => void this.tick(), this.every));
  }
  stop() {
    this.timer && clearInterval(this.timer), this.timer = null, this.gen++;
  }
  async tick() {
    if (this.busy) return;
    this.busy = !0;
    const t = this.gen;
    try {
      const e = await this.fetch();
      t === this.gen && (this.report = e, this.onChange());
    } catch {
    } finally {
      this.busy = !1;
    }
  }
}
var A$ = Object.defineProperty, Wn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && A$(t, e, i), i;
};
let ud = null;
function fd() {
  return ud ?? (ud = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([n, t]) => ({
    uPlot: n.default ?? n,
    css: t.default
  }))), ud;
}
const md = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], C$ = 0.8, ol = class ol extends ce {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), fd().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), (t = this.resize) == null || t.disconnect(), (e = this.plot) == null || e.destroy(), this.plot = void 0, cancelAnimationFrame(this.frame);
  }
  updated(t) {
    var s;
    const e = JSON.stringify([this.keys, this.keys.map((i) => this.labels[i] ?? i), this.loaded]);
    this.result !== this.built.result || e !== this.built.sig || this.keys.length && !this.plot ? (this.built = { result: this.result, sig: e }, this.build()) : t.has("cursor") && !this.hovering && ((s = this.plot) == null || s.redraw(!1, !1));
  }
  fit() {
    const t = this.renderRoot.querySelector(".box");
    this.plot && t && this.plot.setSize(this.size(t));
  }
  size(t) {
    var s, i;
    const e = ((i = (s = this.plot) == null ? void 0 : s.root.querySelector(".u-legend")) == null ? void 0 : i.offsetHeight) ?? 24;
    return { width: Math.max(200, t.clientWidth), height: Math.max(80, this.clientHeight - e - 8) };
  }
  async build() {
    var b;
    const t = ++this.token;
    (b = this.plot) == null || b.destroy(), this.plot = void 0;
    const e = this.result, s = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !s || !this.loaded) return;
    const { uPlot: i, css: o } = await fd();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const a = Ug(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const d = a.bool.map((g) => g ? c++ : -1), h = [a.x, ...a.ys.map((g, v) => a.bool[v] ? g.map(($) => $ === null ? null : $ * C$ + d[v]) : g)], p = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", f = { stroke: p, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, x = a.bool.some((g) => !g), m = {
      ...this.size(s),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...f, values: (g, v) => Wg(v, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), di()) },
        { ...f, scale: "y", show: x, size: 50 },
        { ...f, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, v) => v === null ? "" : new Date(v * 1e3).toLocaleString(di()) },
        ...this.keys.map((g, v) => ({
          label: this.labels[g] ?? g,
          scale: a.bool[v] ? "b" : "y",
          stroke: md[v % md.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: ($, A, w, S) => S === null ? "–" : Xs(a.bool[v] ? a.ys[v][S] === null ? null : a.ys[v][S] === 1 : a.ys[v][S])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (g) => {
            const v = g.cursor.left ?? -1;
            if (this.hovering = v >= 0, v < 0) return;
            const $ = g.posToVal(v, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: $ }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (g) => {
            if (this.hovering || !this.cursor) return;
            const v = g.valToPos(this.cursor, "x", !0);
            if (v < g.bbox.left || v > g.bbox.left + g.bbox.width) return;
            const $ = g.ctx;
            $.save(), $.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", $.setLineDash([4, 3]), $.lineWidth = 1.2 * devicePixelRatio, $.beginPath(), $.moveTo(v, g.bbox.top), $.lineTo(v, g.bbox.top + g.bbox.height), $.stroke(), $.restore();
          }
        ]
      }
    };
    this.plot = new i(m, h, s), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? y`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? y`<div class="box"></div>` : y`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
ol.styles = Vt`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let us = ol;
Wn([
  j({ attribute: !1 })
], us.prototype, "result");
Wn([
  j({ attribute: !1 })
], us.prototype, "keys");
Wn([
  j({ attribute: !1 })
], us.prototype, "labels");
Wn([
  j({ type: Number })
], us.prototype, "cursor");
Wn([
  D()
], us.prototype, "loaded");
Wn([
  D()
], us.prototype, "failed");
Ft("yaac-trend", us);
const os = (n) => n * Math.PI / 180, Lp = (n) => n * 180 / Math.PI, Os = (n, t, e) => Math.min(e, Math.max(t, n));
function N$(n = /* @__PURE__ */ new Date()) {
  return Mp(new Date(n.getFullYear(), 5, 21));
}
function P$(n = /* @__PURE__ */ new Date()) {
  return { date: N$(n), weather: "sunny", presence: !0 };
}
function ln(n) {
  return kp(n, 0) / 1e3;
}
function L$(n, t) {
  return ln(n) + t * 60;
}
function I$(n, t) {
  return (t - ln(n)) / 60;
}
const Ip = 86400;
function yd(n) {
  const t = Math.max(0, Math.min(1440, Math.floor(n)));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
const gd = { lat: 48.14, lon: 11.58 };
function ci(n, t, e) {
  return gp(L$(n, t) * 1e3, e.lat, e.lon);
}
function D$(n, t, e = 10) {
  const s = [];
  for (let i = 0; i <= 1440; i += e) s.push({ minutes: i, ...ci(n, i, t) });
  return s;
}
function Dp(n, t, e) {
  const s = Math.cos(os(t - e));
  return n <= 0 || s <= 0.01 ? null : Lp(Math.atan(Math.tan(os(n)) / s));
}
const R$ = {
  slat_ratio: 0.9,
  slat_deg_closed: 80,
  slat_deg_open: -80,
  tilt_max: 50,
  tilt_min: 0,
  tilt_margin: 5,
  facade_az: 180
};
function j$(n) {
  const t = { ...R$ };
  for (const e of Object.keys(t)) {
    const s = n[e];
    typeof s == "number" && Number.isFinite(s) && (t[e] = s);
  }
  return t;
}
function Rp(n, t) {
  return t.slat_deg_closed + (t.slat_deg_open - t.slat_deg_closed) * Os(n, 0, 100) / 100;
}
function jp(n, t) {
  const e = t.slat_ratio * Math.cos(os(n));
  return e >= 1 ? t.slat_deg_closed : Lp(Math.asin(e)) - n;
}
function z$(n, t, e) {
  return Rp(t, e) >= jp(n, e) - 1e-9;
}
const or = 0.1, B$ = (n) => or * n.slat_ratio * 1.7;
function F$(n, t, e, s, i, o, a, r, c = 1 / 0) {
  const d = typeof n.facade_az == "number" ? n.facade_az : a.facade_az, h = Math.max(t.win_top - t.win_bottom, 0.1), p = (1 - Os(i, 0, 100) / 100) * h, u = -0.12, f = p > 5e-3 ? { top: t.win_top, bottom: t.win_top - p } : null, x = Rp(o, a), m = [];
  if (f) {
    const w = B$(a), S = os(x);
    for (let C = f.top - or / 2; C > f.bottom; C -= or)
      m.push({ x0: u - w / 2 * Math.cos(S), y0: C - w / 2 * Math.sin(S), x1: u + w / 2 * Math.cos(S), y1: C + w / 2 * Math.sin(S) });
  }
  const b = Dp(e, s, d);
  let g = null, v = !1;
  if (b !== null) {
    const w = f ? (f.top + f.bottom) / 2 : t.win_bottom + h / 2, S = f ? u : 0, C = Math.max(0.9, Math.min(2.4, (c - w) / Math.sin(os(b))));
    g = { x0: S - C * Math.cos(os(b)), y0: w + C * Math.sin(os(b)), x1: S, y1: w }, v = f !== null && z$(b, o, a);
  }
  const $ = (w) => {
    const S = n[w];
    return typeof S == "number" && Number.isFinite(S) ? S : 0;
  }, A = Rn(s, d) < 0 ? "wall_l" : "wall_r";
  return {
    glass: { bottom: t.win_bottom, top: t.win_top },
    blindX: u,
    blind: f,
    slats: m,
    slatAngle: x,
    ceiling: $("ovh_depth") > 0 ? { depth: $("ovh_depth"), height: $("ovh_height") || t.win_top } : null,
    wall: $(`${A}_depth`) > 0 ? { depth: $(`${A}_depth`), height: $(`${A}_height`) } : null,
    ray: g,
    profile: b,
    blocked: v,
    lit: r
  };
}
function H$(n) {
  return n > 0 ? 1e3 * Math.sin(os(n)) ** 1.2 : 0;
}
const U$ = {
  sunny: { t_max: 30, cloud: 1, room: 22.5, roomSun: 3.5, gust: 12 },
  cloudy: { t_max: 17, cloud: 0.2, room: 21.5, roomSun: 1, gust: 25 }
};
function W$(n, t) {
  const e = U$[n], s = H$(t);
  return {
    t_max: e.t_max,
    sun: Math.round(s * e.cloud),
    t_room: Math.round((e.room + e.roomSun * s / 1e3) * 10) / 10,
    gust: e.gust
  };
}
function V$(n, t, e) {
  const s = ci(n.date, t, e);
  return { ...W$(n.weather, s.elev), elev: vd(s.elev, 2), az: vd(s.az, 1), presence: n.presence, home: n.presence ? 1 : 0 };
}
const vd = (n, t) => Math.round(n * 10 ** t) / 10 ** t, Do = [1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720], K$ = [1, 10, 60, 720], zp = 60;
function q$(n) {
  let t = 0;
  return Do.forEach((e, s) => {
    Math.abs(Math.log(e / n)) < Math.abs(Math.log(Do[t] / n)) && (t = s);
  }), t;
}
function bd(n) {
  return Do[Os(Math.round(n), 0, Do.length - 1)];
}
function G$(n) {
  const t = Ip / n;
  return t < 90 ? `${Math.round(t)} s` : t < 5400 ? `${Math.round(t / 60)} min` : `${Math.round(t / 3600 * 10) / 10} h`;
}
const _n = class _n {
  constructor() {
    this.base = 0, this.wall = 0, this.speed = 1, this.playing = !1, this.samples = [];
  }
  update(t, e, s, i, o = !1) {
    if (!s || o || e !== this.speed || t < this.base) this.samples = [];
    else
      for (this.samples.push([i, t]); this.samples.length > 2 && i - this.samples[0][0] > _n.WINDOW_MS; ) this.samples.shift();
    this.base = t, this.wall = i, this.speed = e, this.playing = s;
  }
  /** Simulated seconds per wall second the server achieves while playing (undefined: not enough messages yet). */
  achieved() {
    const t = this.samples[0], e = this.samples[this.samples.length - 1];
    if (!(!this.playing || !t || !e || e[0] - t[0] < 1500))
      return (e[1] - t[1]) / ((e[0] - t[0]) / 1e3);
  }
  estimate(t) {
    return this.playing ? this.base + Math.min(Math.max(t - this.wall, 0), _n.MAX_AHEAD_MS) / 1e3 * this.speed : this.base;
  }
};
_n.MAX_AHEAD_MS = 600, _n.WINDOW_MS = 3e3;
let ar = _n;
function J$(n, t, e) {
  const s = Os(e, 0, 1440) * 60, i = t - ln(n);
  return Math.abs(s - i) < 1 ? { kind: "none" } : s > i ? { kind: "jump", seconds: s - i } : { kind: "restart", seconds: s };
}
function xd(n, t) {
  return t - ln(n) >= Ip - 1;
}
const X$ = 30, Y$ = 4;
class Z$ {
  constructor(t = 100, e = 50, s = X$, i = Y$) {
    this.travel = s, this.tiltTravel = i, this.pos = t, this.tilt = e, this.axis = { pos: { from: t, to: t, t0: 0 }, tilt: { from: e, to: e, t0: 0 } };
  }
  /** New targets (null = unchanged) given at simulated time ``now`` (seconds); the blind continues from where it is. */
  command(t, e, s) {
    this.step(t), e !== null && e !== this.axis.pos.to && (this.axis.pos = { from: this.pos, to: Os(e, 0, 100), t0: t }), s !== null && s !== this.axis.tilt.to && (this.axis.tilt = { from: this.tilt, to: Os(s, 0, 100), t0: t });
  }
  /** Position and slats at simulated time ``now`` (never earlier than the last command). */
  step(t) {
    const e = (s, i) => {
      const o = Math.abs(s.to - s.from) / 100 * Math.max(i, 0), a = o <= 0 ? 1 : Os((t - s.t0) / o, 0, 1);
      return s.from + (s.to - s.from) * a;
    };
    return this.pos = e(this.axis.pos, this.travel), this.tilt = e(this.axis.tilt, this.tiltTravel), { pos: this.pos, tilt: this.tilt, moving: this.pos !== this.axis.pos.to || this.tilt !== this.axis.tilt.to };
  }
  /** Where the blind is heading. */
  get target() {
    return { pos: this.axis.pos.to, tilt: this.axis.tilt.to };
  }
  /** The target position was reached at ``now``. */
  arrived(t) {
    return this.step(t).pos === this.axis.pos.to;
  }
}
function Q$(n) {
  const t = n.saved ? !n.hasTilt && !n.hasPos ? l("No cover entity found behind the status of this blind") : "" : l("Save the plan first: real devices are driven through its outputs"), e = t ? { enabled: !1, reason: t } : n.hasTilt ? { enabled: !0, reason: "" } : { enabled: !1, reason: l("No slats output (OUT_REAL, cover: tilt) found") }, s = t ? { enabled: !1, reason: t } : n.hasPos ? n.speed > zp ? { enabled: !1, reason: l("Only up to 60×: the motor cannot follow faster") } : { enabled: !0, reason: "" } : { enabled: !1, reason: l("No position output (OUT_REAL on a cover) found") };
  return { slats: e, height: s };
}
const En = class En {
  constructor() {
    this.slats = !1, this.height = !1, this.lastTilt = null, this.lastPos = null;
  }
  /** ``tilt`` = the tilt as animated now, ``pos`` = the position the logic commands. */
  next(t, e, s) {
    const i = [];
    if (this.slats) {
      const o = this.lastTilt;
      (!o || Math.abs(e - o.value) >= En.TILT_STEP && t - o.wall >= En.MIN_WALL_MS) && (i.push({ kind: "tilt", value: Math.round(e) }), this.lastTilt = { value: e, wall: t });
    }
    return this.height && (this.lastPos === null || Math.abs(s - this.lastPos) >= 1) && (i.push({ kind: "position", value: Math.round(s) }), this.lastPos = s), i;
  }
  /** The option was switched on or off (a fresh start sends the current values at once). */
  set(t, e) {
    t !== this.slats && (this.lastTilt = null), e !== this.height && (this.lastPos = null), this.slats = t, this.height = e;
  }
};
En.TILT_STEP = 2, En.MIN_WALL_MS = 5e3;
let rr = En;
const $d = 70;
function Ma(n, t, e, s = 14) {
  const i = (t % 360 + 360) % 360, o = Os(e, -18, $d);
  return { x: n.x + i / 360 * n.w, y: n.y - (o >= 0 ? o / $d * n.h : o / 18 * s) };
}
function tw(n, t, e = 90) {
  const s = ((t - e) % 360 + 360) % 360, i = s + 2 * e, o = (a) => n.x + a / 360 * n.w;
  return i <= 360 ? [[o(s), o(i)]] : [[o(s), o(360)], [o(0), o(i - 360)]];
}
function Xi(n, t, e, s) {
  const i = os(s);
  return { x: n + e * Math.sin(i), y: t - e * Math.cos(i) };
}
function wd(n) {
  const t = Math.round(Math.abs(n));
  return n < 0 ? l("{n}° from the left", { n: t }) : l("{n}° from the right", { n: t });
}
const Ro = (n) => typeof n == "string" ? n : "";
function ew(n, t) {
  const e = Ro(n.keys).split(",").map((i) => i.trim()), s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function Sa(n) {
  return n.blocks.filter((t) => t.type === "BLINDS");
}
function sw(n, t) {
  var a, r;
  const e = {}, s = t.get(xs), i = (a = s == null ? void 0 : s.schemas) == null ? void 0 : a.blind;
  if (i) for (const [c, d] of Object.entries(i.fields)) e[c] = d.default;
  if (!n) return e;
  const o = n.params ?? {};
  if (s && fr(s, o) === "blind") {
    const c = Ro(o.preset);
    Object.assign(e, ((r = i == null ? void 0 : i.presets) == null ? void 0 : r[c]) ?? {});
    for (const [d, h] of Object.entries(o)) d !== "kind" && d !== "preset" && (e[d] = h);
  }
  return e;
}
function nw(n) {
  if (!n || n.type !== xn) return { geometry: {}, windows: [] };
  const t = {};
  for (const s of Co) {
    const i = n.params[s];
    typeof i == "number" && i > 0 && (t[s] = i);
  }
  const e = n.params.facade_az;
  return typeof e == "number" && (t.facade_az = e), { geometry: t, windows: wp(n.params.windows) };
}
function kd(n, t) {
  return n.type === "SEL" ? /^IN\d+$/.test(t) ? "OUT" : void 0 : ["ROUND", "LIMIT", "B2R"].includes(n.type) && t === "IN" ? "OUT" : void 0;
}
function iw(n, t) {
  const e = Ro(n.block.params.entity_id).trim();
  if (!e.startsWith("cover.")) return;
  if (n.block.type === "COVER")
    return n.port !== (t === "tilt" ? "TILT" : "POS") ? void 0 : { block: `${n.block.id}/${t === "tilt" ? "set_tilt" : "set_pos"}`, entity: e };
  if (!(n.block.type !== "OUT_REAL" || n.port !== "IN" || (Ro(n.block.params.cover) || "position") !== (t === "tilt" ? "tilt" : "position")))
    return { block: n.block.id, entity: e };
}
function ow(n, t, e) {
  var $, A;
  const i = new Map(n.blocks.map((w) => [w.id, w])).get(t);
  if (!i || i.type !== "BLINDS") return null;
  const o = Mo(JSON.stringify(i.params.blinds ?? [])), a = o.ok ? o.rows : [], r = (w, S) => Ch(n, w, S), c = (w) => r(t, w), d = c("env");
  let h = { kind: "none" }, p = !1;
  const u = {};
  if (d != null && d.block && d.block.type === "PACK") {
    const w = d.block, S = typeof w.params.n_inputs == "number" ? w.params.n_inputs : 0, C = Math.max(S, ...n.wires.filter((J) => J.to[0] === w.id).map((J) => {
      var Y;
      return Number(((Y = /^IN(\d+)$/.exec(J.to[1])) == null ? void 0 : Y[1]) ?? 0);
    })), k = ew(w.params, C), L = [], z = {};
    k.forEach((J, Y) => {
      var Rt;
      const et = `IN${Y + 1}`, nt = r(w.id, et), ot = nt == null ? void 0 : nt.block;
      nt && ot ? (L.push({ key: J, block: ot.id, port: nt.port, type: ot.type, ptype: ((Rt = e.get(ot.type)) == null ? void 0 : Rt.outputs[nt.port]) ?? "" }), ot.type === "SUN" && (J === "elev" || J === "az") && (p = !0)) : z[J] = et;
    }), h = { kind: "pack", pack: w.id, params: w.params, sources: L, consts: z };
    for (const J of a) u[J.name] = L.find((Y) => Y.key === `pos_${J.name}`);
  }
  const f = c("facade"), { geometry: x, windows: m } = nw(f == null ? void 0 : f.block), b = sw(($ = c("cfg")) == null ? void 0 : $.block, e), g = {}, v = /* @__PURE__ */ new Set();
  for (const w of Yl(n, t, "status", kd)) {
    if (w.block.type !== "UNPACK" || w.port !== "IN") continue;
    const S = w.block;
    for (const C of new Set(n.wires.filter((k) => k.from[0] === S.id).map((k) => k.from[1]))) {
      const k = /^(pos|tilt)_(.+)$/.exec(C);
      if (!k) continue;
      const L = k[1], z = Yl(n, S.id, C, kd).map((Y) => iw(Y, L)).filter((Y) => !!Y), J = [...new Map(z.map((Y) => [Y.block, Y])).values()];
      J.length > 1 ? v.add(k[2]) : J.length === 1 && ((g[A = k[2]] ?? (g[A] = {}))[L] = J[0]);
    }
  }
  for (const w of v) delete g[w];
  return { block: t, blinds: a, env: h, geometry: x, windows: m, settings: b, covers: g, unclear: [...v], sunBlock: p, posIn: u };
}
function aw(n, t) {
  const e = { ...n.settings, ...(t == null ? void 0 : t.override) ?? {} };
  return typeof n.geometry.facade_az == "number" && (e.facade_az = n.geometry.facade_az), j$(e);
}
function rw(n, t) {
  const e = (t == null ? void 0 : t.window) ?? 0;
  return n.windows[e - 1] ?? { name: "", win_x: 0, win_w: 1.2, win_bottom: 0, win_top: 2.2 };
}
const Go = (n) => _o(n) || n === "FORECAST";
function Bp(n, t) {
  const e = ln(n.date), s = { sun: 5, t_room: 5, elev: 2, az: 2 }, i = ["elev", "az", "t_max", "sun", "t_room", "presence", "home", "gust", "heating", "wind_ok", "door", "anyone", "ankunft", "dark"], o = {};
  for (const a of i) {
    const r = s[a] ?? 1440, c = [];
    for (let d = 0; d <= 1440; d += r) {
      const h = V$(n, d, t), u = { ...h, heating: 0, wind_ok: 1, door: !1, anyone: h.presence, ankunft: !1, dark: h.elev < -3 }[a];
      (!c.length || c[c.length - 1][1] !== u) && c.push([e + d * 60, u]);
    }
    o[a] = c;
  }
  return o;
}
function ho(n, t) {
  return n[t] ?? (t.startsWith("door_") ? n.door : void 0);
}
function lw(n, t) {
  const e = {};
  if (n.env.kind !== "pack") return e;
  for (const s of n.env.sources) {
    const i = ho(t, s.key);
    if (!i || s.port !== "OUT" || !Go(s.type) || e[s.block]) continue;
    const o = s.ptype === "BOOL" || s.type === "IN_BOOL";
    e[s.block] = i.map(([a, r]) => [a, o ? r === !0 || typeof r == "number" && r !== 0 : typeof r == "boolean" ? r ? 1 : 0 : r]);
  }
  return e;
}
function cw(n) {
  return n.env.kind !== "pack" ? [] : n.env.sources.filter((t) => ["elev", "az", "sun", "t_room"].includes(t.key) && t.port !== "VALID" && t.type !== "SUN" && !Go(t.type)).map((t) => t.key);
}
function dw(n, t, e) {
  if (n.env.kind !== "pack") return [];
  const s = Bp(t, e), i = [], o = { ...n.env.params };
  let a = 0;
  for (const [c, d] of Object.entries(n.env.consts))
    ho(s, c) && (o[d] = ho(s, c)[0][1], a++);
  a && i.push({ action: "set_params", block_id: n.env.pack, params: o });
  const r = /* @__PURE__ */ new Set();
  for (const c of n.env.sources) {
    const d = ho(s, c.key);
    if (!d || Go(c.type) || c.type === "SUN" || c.port === "VALID" || r.has(`${c.block}.${c.port}`)) continue;
    r.add(`${c.block}.${c.port}`);
    const h = d[0][1], p = c.ptype === "BOOL" ? h === !0 || h === 1 : typeof h == "boolean" ? h ? 1 : 0 : h;
    i.push({ action: "force", block_id: c.block, port: c.port, value: p });
  }
  return i;
}
function hw(n, t) {
  const e = [];
  for (const [s, i] of Object.entries(t)) {
    const o = n.posIn[s];
    o && o.port === "OUT" && Go(o.type) && e.push({ action: "set_input", block_id: o.block, value: Math.round(i) });
  }
  return e;
}
const pw = 1e3, _a = (n) => typeof n == "number" && Number.isFinite(n) ? n : null, Yi = (n) => (n == null ? void 0 : n.message) ?? String(n);
class uw {
  constructor(t, e, s, i, o, a, r = () => Date.now()) {
    this.api = t, this.plan = e, this.site = o, this.saved = a, this.wallNow = r, this.setup = P$(), this.selected = 0, this.speed = 10, this.sim = new Ja(), this.clock = new ar(), this.motion = /* @__PURE__ */ new Map(), this.travel = 30, this.busy = !1, this.error = "", this.slats = !1, this.height = !1, this.realEnded = "", this.demoId = "", this.realRemaining = null, this.driver = new rr(), this.realBlind = "", this.unsub = null, this.unsubDemo = null, this.token = 0, this.lastFeed = 0, this.sentPos = /* @__PURE__ */ new Map(), this.closed = !1, this.onChange = () => {
    };
    const c = ow(e, s, i);
    if (!c) throw new Error(`${s} is not a BLINDS block`);
    this.wiring = c, this.resetMotion();
  }
  resetMotion() {
    for (const t of this.wiring.blinds) this.motion.set(t.name, new Z$(100, 50, this.travel));
  }
  // -- derived --------------------------------------------------------------------------------
  get blind() {
    return this.wiring.blinds[this.selected];
  }
  get slat() {
    return aw(this.wiring, this.blind);
  }
  get window() {
    return rw(this.wiring, this.blind);
  }
  /** Simulated time now (epoch seconds), smooth between the server's messages. */
  now() {
    return this.sim.info ? this.clock.estimate(this.wallNow()) : ln(this.setup.date);
  }
  /** Minutes after midnight of the demo day. */
  minutes() {
    return I$(this.setup.date, this.now());
  }
  get playing() {
    var t;
    return !!((t = this.sim.info) != null && t.playing);
  }
  /** Status values of a blind from the logic's ``status`` bundle. */
  status(t) {
    const e = this.sim.live.value(this.wiring.block, "status"), s = e && typeof e == "object" && !Array.isArray(e) ? e : {}, i = (r) => s[`${r}_${t}`] === !0, o = s[`why_${t}`], a = this.sim.live.value(this.wiring.block, "why");
    return {
      pos: _a(s[`pos_${t}`]),
      tilt: _a(s[`tilt_${t}`]),
      shade: i("shade"),
      privacy: i("privacy"),
      wind: i("wind"),
      hand: i("hand"),
      lit: _a(s[`lit_${t}`]),
      why: typeof o == "string" ? o : typeof a == "string" ? a : ""
    };
  }
  /** The animated state of a blind at the simulated time now (height and slats in percent). */
  blindNow(t) {
    var e;
    return ((e = this.motion.get(t)) == null ? void 0 : e.step(this.now())) ?? { pos: 100, tilt: 50, moving: !1 };
  }
  /** The speed the server really runs at when it falls clearly short of the chosen one (else null). */
  get lagging() {
    var e;
    const t = this.clock.achieved();
    return t !== void 0 && ((e = this.sim.info) != null && e.playing) && t < this.speed * 0.85 ? Math.max(0, Math.round(t)) : null;
  }
  get options() {
    var s, i;
    const t = this.wiring.covers[((s = this.blind) == null ? void 0 : s.name) ?? ""] ?? {}, e = Q$({ speed: this.speed, hasTilt: !!t.tilt, hasPos: !!t.pos, saved: this.saved });
    if (this.wiring.unclear.includes(((i = this.blind) == null ? void 0 : i.name) ?? "")) {
      const o = l("The height or slats of this blind reach more than one cover: the demo cannot tell which one to drive");
      return { slats: { enabled: !1, reason: o }, height: { enabled: !1, reason: o } };
    }
    return e;
  }
  // -- session ----------------------------------------------------------------------------------
  /** Start the session at midnight, run to ``minutes`` of the demo day and play. */
  async start(t = 0) {
    const e = ++this.token;
    this.busy = !0, this.error = "", this.stopSim(), this.sentPos.clear(), this.sim = new Ja(), this.resetMotion(), this.onChange();
    try {
      const s = await this.api.subscribeSim(
        {
          plan: this.plan,
          start: "hand",
          t0: ln(this.setup.date),
          series: lw(this.wiring, Bp(this.setup, this.site)),
          speed: this.speed,
          playing: !1,
          write_back: !1
        },
        (i) => this.onMessage(e, i)
      );
      if (this.token !== e || this.closed) {
        s();
        return;
      }
      this.unsub = s;
      for (const i of dw(this.wiring, this.setup, this.site)) await this.api.simSet(this.sim.session, i);
      t > 0 && await this.control({ action: "jump", seconds: t * 60 }), this.token === e && await this.control({ action: "play" });
    } catch (s) {
      this.token === e && (this.error = Yi(s));
    } finally {
      this.token === e && (this.busy = !1), this.onChange();
    }
  }
  stopSim() {
    var t;
    (t = this.unsub) == null || t.call(this), this.unsub = null;
  }
  onMessage(t, e) {
    if (t !== this.token || this.closed) return;
    this.sim.apply(e);
    const s = this.sim.info;
    s && this.clock.update(s.now, s.speed, s.playing, this.wallNow(), !!s.target), e.ended && (this.error = `ended: ${e.ended}`), this.follow(), this.onChange();
  }
  /** After a message: the animated blinds take the logic's commands, the positions are reported back and real
   * devices follow. */
  follow() {
    var i;
    const t = this.sim.info;
    if (!t) return;
    const e = this.clock.estimate(this.wallNow());
    for (const o of this.wiring.blinds) {
      const a = this.status(o.name);
      (i = this.motion.get(o.name)) == null || i.command(e, a.pos, a.tilt);
    }
    t.playing && xd(this.setup.date, t.now) && this.control({ action: "pause" });
    const s = this.wallNow();
    this.feedPos(s, e), this.drive(s);
  }
  /** The positions of the animated blinds back into the logic (like a cover reporting its position). */
  async feedPos(t, e) {
    var a;
    if (t - this.lastFeed < pw || !this.sim.session || this.sim.ended) return;
    const s = {};
    for (const r of this.wiring.blinds) {
      const c = Math.round(((a = this.motion.get(r.name)) == null ? void 0 : a.step(e).pos) ?? 100);
      this.sentPos.get(r.name) !== c && (s[r.name] = c);
    }
    const i = hw(this.wiring, s);
    if (!i.length) return;
    this.lastFeed = t;
    for (const [r, c] of Object.entries(s)) this.sentPos.set(r, c);
    const o = this.token;
    for (const r of i) {
      if (o !== this.token) return;
      try {
        await this.api.simSet(this.sim.session, r);
      } catch {
      }
    }
  }
  async control(t) {
    if (this.sim.session) {
      try {
        const e = await this.api.simControl(this.sim.session, t);
        this.sim.setInfo(e), this.clock.update(e.now, e.speed, e.playing, this.wallNow(), !!e.target);
      } catch (e) {
        this.error = Yi(e);
      }
      this.onChange();
    }
  }
  // -- controls -----------------------------------------------------------------------------------
  play() {
    return this.sim.info && xd(this.setup.date, this.sim.info.now) ? this.start(0) : this.control({ action: "play" });
  }
  pause() {
    return this.control({ action: "pause" });
  }
  /** The height of real devices goes off when the speed gets too fast for the motor. */
  async setSpeed(t) {
    this.speed = t, this.height && t > zp && await this.setReal(this.slats, !1), await this.control({ action: "speed", speed: t });
  }
  /** Date, weather or presence changed: the day starts again from midnight and runs to where it was. */
  async reconfigure(t) {
    const e = Math.max(0, this.minutes()), s = t.date !== void 0 && t.date !== this.setup.date;
    this.setup = { ...this.setup, ...t }, await this.start(s ? 0 : e);
  }
  /** Go to ``minutes`` of the day: ahead by a jump of the running session, back by starting the day again (the
   * simulation cannot go back; the logic then has run through the morning like on a real day). */
  async seek(t) {
    const e = J$(this.setup.date, this.now(), t);
    e.kind !== "none" && (e.kind === "restart" ? await this.start(e.seconds / 60) : await this.control({ action: "jump", seconds: e.seconds }));
  }
  setBlind(t) {
    t >= 0 && t < this.wiring.blinds.length && (this.selected = t), this.onChange();
  }
  setTravel(t) {
    this.travel = Math.max(1, Math.min(300, t));
    for (const e of this.motion.values()) e.travel = this.travel;
    this.onChange();
  }
  // -- real devices ------------------------------------------------------------------------------------
  /** Switch the real device options (the slats of the shown blind's cover, its height too). Starts or ends the
   * server side demo session; an option the rules (``options``) refuse stays off. */
  async setReal(t, e) {
    var i, o, a, r;
    const s = this.options;
    if (t = t && s.slats.enabled, e = e && s.height.enabled, this.realEnded = "", (t || e) && !this.demoId) {
      const c = ((i = this.blind) == null ? void 0 : i.name) ?? "", d = this.wiring.covers[c] ?? {}, h = [(o = d.pos) == null ? void 0 : o.block, (a = d.tilt) == null ? void 0 : a.block].filter((p) => !!p);
      this.realBlind = c;
      try {
        this.unsubDemo = await this.api.demoStart({ plan_id: this.plan.id, blocks: h }, (p) => this.onDemo(p));
        for (let p = 0; p < 100 && !this.demoId; p++) await new Promise((u) => setTimeout(u, 20));
        if (!this.demoId) throw new Error("the demo session did not start");
      } catch (p) {
        this.error = Yi(p), (r = this.unsubDemo) == null || r.call(this), this.unsubDemo = null, this.slats = this.height = !1, this.driver.set(!1, !1), this.onChange();
        return;
      }
    }
    this.slats = t, this.height = e, this.driver.set(t, e), !t && !e && this.demoId && await this.endReal(), this.onChange();
  }
  onDemo(t) {
    t.demo && (this.demoId = t.demo), typeof t.remaining == "number" && (this.realRemaining = t.remaining), t.ended && (this.realEnded = t.ended, this.slats = this.height = !1, this.driver.set(!1, !1), this.demoId = "", this.unsubDemo = null, this.realRemaining = null, this.onChange());
  }
  /** Give the covers back (position and tilt as they were) and let the live plan write again. */
  async endReal() {
    var e;
    const t = this.demoId;
    if (this.slats = this.height = !1, this.driver.set(!1, !1), this.demoId = "", this.realRemaining = null, t)
      try {
        await this.api.demoStop(t);
      } catch {
      }
    (e = this.unsubDemo) == null || e.call(this), this.unsubDemo = null;
  }
  drive(t) {
    var o, a;
    if (!this.demoId || !this.slats && !this.height) return;
    const e = this.motion.get(this.realBlind), s = this.wiring.covers[this.realBlind];
    if (!e || !s) return;
    const i = this.driver.next(t, e.step(this.clock.estimate(t)).tilt, e.target.pos);
    for (const r of i) {
      const c = r.kind === "tilt" ? (o = s.tilt) == null ? void 0 : o.entity : (a = s.pos) == null ? void 0 : a.entity;
      c && this.api.demoWrite(this.demoId, c, r.kind, r.value).then((d) => {
        typeof (d == null ? void 0 : d.remaining) == "number" && (this.realRemaining = d.remaining);
      }).catch((d) => {
        this.error = Yi(d), this.onChange();
      });
    }
  }
  /** Leave: end the simulation and give real covers back. */
  async close() {
    this.closed = !0, this.token++, this.stopSim(), await this.endReal();
  }
}
var fw = Object.defineProperty, ys = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && fw(t, e, i), i;
};
const qs = (n) => (Math.round(n * 10) / 10).toFixed(1), kt = { x: 24, y: 150, w: 472, h: 118 }, al = class al extends We {
  constructor() {
    super(...arguments), this.blindsId = "", this.site = null, this.saved = !1, this.scrub = null, this.speedPreview = null, this.goTime = "12:00", this.failure = "", this.frame = 0, this.last = 0, this.pathKey = "", this.path = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    }, this.loop = () => {
      const t = performance.now();
      t - this.last >= 33 && (this.last = t, this.requestUpdate()), this.frame = requestAnimationFrame(this.loop);
    }, this.seekFromSlider = (t) => {
      var s;
      const e = Number(t.target.value);
      this.scrub = null, (s = this.demo) == null || s.seek(e);
    }, this.goToTime = () => {
      var s;
      const [t, e] = this.goTime.split(":").map(Number);
      Number.isFinite(t) && Number.isFinite(e) && ((s = this.demo) == null || s.seek(t * 60 + e));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.addEventListener("keydown", this.onKey);
    try {
      this.demo = new uw(this.api, this.plan, this.blindsId, this.catalog, this.site ?? gd, this.saved), this.demo.onChange = () => this.requestUpdate(), this.demo.wiring.env.kind === "pack" && this.demo.start(0);
    } catch (t) {
      this.failure = t.message;
    }
    this.loop();
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey), cancelAnimationFrame(this.frame), this.frame = 0, (t = this.demo) == null || t.close();
  }
  get loc() {
    return this.site ?? gd;
  }
  dayPath() {
    const t = this.demo, e = `${t.setup.date}|${this.loc.lat}|${this.loc.lon}`;
    return e !== this.pathKey && (this.pathKey = e, this.path = D$(t.setup.date, this.loc, 10)), this.path;
  }
  // -- drawings ---------------------------------------------------------------------------------------
  skyView(t, e) {
    const s = this.demo, i = ci(s.setup.date, t, this.loc), o = this.dayPath().filter((h) => h.elev >= -1).map((h) => Ma(kt, h.az, h.elev)), a = this.dayPath().filter((h) => h.minutes % 180 === 0 && h.elev > 1), r = Ma(kt, i.az, i.elev), c = i.elev > 0, d = [[0, "N"], [90, "E"], [180, "S"], [270, "W"], [360, "N"]];
    return R`<svg viewBox="0 0 520 188" role="img" aria-label=${l("Sun on the sky arc")}>
      <rect class="sky" x=${kt.x} y=${kt.y - kt.h - 4} width=${kt.w} height=${kt.h + 4} />
      <rect class="night" x=${kt.x} y=${kt.y} width=${kt.w} height="28" />
      ${tw(kt, e).map(([h, p]) => R`<rect class="band" x=${h} y=${kt.y - kt.h - 4} width=${p - h} height=${kt.h + 4} />`)}
      <line class="horizon" x1=${kt.x} y1=${kt.y} x2=${kt.x + kt.w} y2=${kt.y} />
      <polyline class="path" points=${o.map((h) => `${qs(h.x)},${qs(h.y)}`).join(" ")} />
      ${a.map((h) => {
      const p = Ma(kt, h.az, h.elev);
      return R`<circle cx=${p.x} cy=${p.y} r="2.2" fill="#eab308" /><text class="lbl mid" x=${p.x} y=${p.y - 6}>${yd(h.minutes).slice(0, 2)}</text>`;
    })}
      ${d.map(([h, p]) => R`<text class="lbl strong mid" x=${kt.x + h / 360 * kt.w} y=${kt.y + 14}>${p}</text>`)}
      <path d=${`M${kt.x + e / 360 * kt.w} ${kt.y + 2}l-5 8h10z`} fill="var(--yaac-accent)" />
      <text class="lbl mid" style="fill:var(--yaac-accent)" x=${kt.x + e / 360 * kt.w} y=${kt.y + 24}>${l("facade {az}°", { az: Math.round(e) })}</text>
      ${c ? R`<g>${Array.from({ length: 8 }, (h, p) => {
      const u = p * Math.PI / 4;
      return R`<line class="glow" x1=${r.x + Math.cos(u) * 12} y1=${r.y + Math.sin(u) * 12} x2=${r.x + Math.cos(u) * 17} y2=${r.y + Math.sin(u) * 17} />`;
    })}</g>` : E}
      <circle class="sun ${c ? "" : "off"}" cx=${r.x} cy=${r.y} r=${c ? 9 : 6} />
    </svg>`;
  }
  compassView(t, e) {
    const s = this.demo, i = ci(s.setup.date, t, this.loc), o = Rn(i.az, e), a = i.elev > 0 && Math.abs(o) < 90, r = 100, c = 66, d = Xi(r, r, c, i.az), h = Xi(r, r, 30, e), p = Xi(r, r, 30, i.az), u = o >= 0 ? 1 : 0;
    return R`<svg viewBox="0 0 200 200" role="img" aria-label=${l("Compass with facade and sun")}>
      <circle class="ring" cx=${r} cy=${r} r=${c} />
      ${[0, 90, 180, 270].map((f) => {
      const x = Xi(r, r, c + 13, f);
      return R`<text class="lbl strong mid" x=${x.x} y=${x.y + 3.5}>${["N", "E", "S", "W"][f / 90]}</text>`;
    })}
      <g transform=${`rotate(${e} ${r} ${r})`}>
        <rect class="facade" x=${r - 32} y=${r - c - 4} width="64" height="8" rx="2" />
        <path class="normal" d=${`M${r} ${r - c + 6}V${r - c - 26}M${r - 5} ${r - c - 20}L${r} ${r - c - 27}L${r + 5} ${r - c - 20}`} />
      </g>
      ${i.elev > 0 ? R`<line class="ray" x1=${r} y1=${r} x2=${d.x} y2=${d.y} />
          <path class="arc" d=${`M${h.x} ${h.y}A30 30 0 ${Math.abs(o) > 180 ? 1 : 0} ${u} ${p.x} ${p.y}`} />
          <circle class="sun ${a ? "" : "off"}" cx=${d.x} cy=${d.y} r="7" />` : E}
      <circle cx=${r} cy=${r} r="3" fill="var(--yaac-muted)" />
      <text class="lbl strong mid" x=${r} y="196">${i.elev > 0 ? wd(o) : l("below the horizon")}</text>
    </svg>`;
  }
  sideView(t, e) {
    const { top: a, d0: r, d1: c } = e, d = Math.min(332 / (c - r), 230 / a), h = Math.round(a * d + 32), p = ($) => 14 + (-$ - r) * d, u = ($) => 16 + (a - $) * d, f = this.demo.window, x = 0.14, m = t.ray ? { x: p(t.ray.x0), y: u(t.ray.y0) } : null, b = t.ray, g = b ? (b.y0 - b.y1) / (b.x1 - b.x0 || 1) : 0, v = b && !t.blocked ? { x: b.x1 + (b.x1 - b.x0) * 0.5, y: b.y1 - g * (b.x1 - b.x0) * 0.5 } : null;
    return R`<svg viewBox="0 0 ${360} ${h}" role="img" aria-label=${l("Side section with blind and sun ray")}>
      <rect class="room" x=${14} y=${u(a)} width=${-r * d} height=${a * d} />
      <rect class="wall" x=${p(0) - x * d} y=${u(t.glass.bottom)} width=${x * d} height=${t.glass.bottom * d} />
      <rect class="wall" x=${p(0) - x * d} y=${u(a)} width=${x * d} height=${(a - t.glass.top) * d} />
      <rect class="glass" x=${p(0) - 3} y=${u(t.glass.top)} width="6" height=${(t.glass.top - t.glass.bottom) * d} />
      ${t.wall ? R`<rect class="sidewall" x=${p(0)} y=${u(t.wall.height || a)} width=${t.wall.depth * d} height=${(t.wall.height || a) * d} />` : E}
      ${t.ceiling ? R`<rect class="slab" x=${p(0)} y=${u(t.ceiling.height + x)} width=${t.ceiling.depth * d} height=${x * d} />
          <text class="lbl" x=${p(0) + 4} y=${u(t.ceiling.height + x) - 4}>${l("ceiling")} ${qs(t.ceiling.depth)} m</text>` : E}
      <line class="floor" x1=${14} y1=${u(0)} x2=${p(-c)} y2=${u(0)} />
      <rect class="rail" x=${p(t.blindX) - 6} y=${u(f.win_top + 0.1)} width="12" height=${0.1 * d} rx="1" />
      ${t.blind ? R`<line stroke="var(--yaac-muted)" stroke-width="0.8" x1=${p(t.blindX)} y1=${u(t.blind.top)} x2=${p(t.blindX)} y2=${u(t.blind.bottom)} />
          ${t.slats.map(($) => R`<line class="slat" x1=${p($.x0)} y1=${u($.y0)} x2=${p($.x1)} y2=${u($.y1)} />`)}
          <rect class="rail" x=${p(t.blindX) - 5} y=${u(t.blind.bottom) - 1} width="10" height="3" rx="1" />` : E}
      ${b ? R`<line class="ray" x1=${p(b.x0)} y1=${u(b.y0)} x2=${p(b.x1)} y2=${u(b.y1)} />
          ${v ? R`<line class="ray through" x1=${p(b.x1)} y1=${u(b.y1)} x2=${p(v.x)} y2=${u(v.y)} />` : E}
          <circle class="sun" cx=${m.x} cy=${m.y} r="8" />` : E}
      <text class="lbl" x=${18} y=${u(a) + 12}>${l("inside")}</text>
      <text class="lbl end" x=${354} y=${u(0) - 5}>${l("outside")}</text>
    </svg>`;
  }
  realText(t) {
    return {
      timeout: l("the safety time of 30 minutes ended"),
      disconnect: l("the connection was closed"),
      shutdown: l("Home Assistant stopped"),
      unload: l("YAAC was unloaded"),
      stopped: l("stopped"),
      wind: l("the wind guard wants the blind up")
    }[t] ?? t;
  }
  renderReal(t) {
    const e = t.options, s = t.slats || t.height;
    return y`<div class="panel real">
      <h3>${l("Real devices")}</h3>
      <label class="check"><input type="checkbox" .checked=${t.slats} ?disabled=${!e.slats.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o, o && t.height);
    }} />
        <span>${l("Drive real slats")}</span></label>
      ${e.slats.enabled ? E : y`<p class="why-off">${e.slats.reason}</p>`}
      <label class="check"><input type="checkbox" .checked=${t.height} ?disabled=${!e.height.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o || t.slats, o);
    }} />
        <span>${l("Drive real height too")}</span></label>
      ${e.height.enabled ? E : y`<p class="why-off">${e.height.reason}</p>`}
      ${s ? y`<p class="note warn">${l("The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.")}
            ${t.realRemaining !== null ? y` ${l("Time left: {time}", { time: ri(t.realRemaining) })}` : E}</p>` : y`<p class="note">${l("Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.")}</p>`}
      ${t.realEnded ? y`<p class="note err">${l("The demo of the real devices ended: {reason}. The covers were set back.", { reason: this.realText(t.realEnded) })}</p>` : E}
    </div>`;
  }
  render() {
    var S, C;
    if (this.failure || !this.demo)
      return y`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")}>
        <header><div><h2>${l("Blinds demo")}</h2></div></header>
        <div class="body"><p class="note err">${this.failure || l("No blinds block")}</p></div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
    const t = this.demo, e = t.sim.info, s = this.scrub ?? t.minutes(), i = Math.max(0, Math.min(1440, s)), o = t.blind, a = (o == null ? void 0 : o.name) ?? "", r = ci(t.setup.date, i, this.loc), c = t.slat, d = typeof t.wiring.geometry.facade_az == "number" ? t.wiring.geometry.facade_az : c.facade_az, h = t.blindNow(a), p = t.status(a), u = t.window, f = Zb(t.wiring.geometry, u, r.elev, r.az, d), x = p.lit ?? f, m = Math.max(2.6, u.win_top + 0.5, (t.wiring.geometry.ovh_height ?? 0) + 0.4), b = F$(t.wiring.geometry, u, r.elev, r.az, h.pos, h.tilt, c, x, m - 0.15), g = Dp(r.elev, r.az, d), v = {
      top: m,
      d0: -0.9,
      d1: Math.max(2.8, (((S = b.ceiling) == null ? void 0 : S.depth) ?? 0) + 1, (((C = b.wall) == null ? void 0 : C.depth) ?? 0) + 0.6)
    }, $ = this.speedPreview ?? t.speed, A = cw(t.wiring), w = Rn(r.az, d);
    return y`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")} @pointerdown=${(k) => k.stopPropagation()}>
      <header @pointerdown=${this.onHeaderDown}>
        <div><h2>${l("Blinds demo")}</h2>
          <div class="sub">${l("The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).")}</div></div>
        <span class="grow"></span>${this.ghostButton()}
      </header>
      <div class="body">
        ${t.wiring.env.kind !== "pack" ? y`<p class="note err">${l("The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.")}</p>` : E}
        ${t.error ? y`<p class="note err">${t.error}</p>` : E}
        ${A.length ? y`<p class="note warn">${l("These values come from blocks the demo cannot change over the day: {keys}", { keys: A.join(", ") })}</p>` : E}
        ${this.site === null ? y`<p class="note">${l("Location unknown: the sun is calculated for Munich.")}</p>` : E}
        <div class="grid ${t.busy ? "busy" : ""}">
          <div class="col">
            <div class="panel">
              <h3>${l("Sun")}</h3>
              ${this.skyView(i, d)}
              <div class="readout">${l("Elevation")} <b>${qs(r.elev)}°</b> · ${l("Azimuth")} <b>${qs(r.az)}°</b>
                · ${r.elev <= 0 ? l("below the horizon") : Math.abs(w) < 90 ? l("on the facade: {side}", { side: wd(w) }) : l("not on the facade")}</div>
            </div>
            <div class="pair">
              <div class="panel"><h3>${l("From above")}</h3>${this.compassView(i, d)}</div>
              <div class="panel"><h3>${l("Side section")}</h3>${this.sideView(b, v)}
                <div class="readout">${g === null ? l("No direct sun on the facade") : y`${l("Profile angle")} <b>${qs(g)}°</b>${b.blind ? y` · ${l("Slats")} <b>${Math.round(b.slatAngle)}°</b> (${l("cut-off")} ${qs(jp(g, c))}°) · ${b.blocked ? l("sun blocked") : l("sun passes")}` : E}`}
                  · ${l("sunlit glass")} <b>${Math.round(x * 100)} %</b></div>
              </div>
            </div>
          </div>
          <div class="col">
            <div class="panel">
              <h3>${l("Day")}</h3>
              <div class="controls">
                <input type="date" aria-label=${l("Date")} .value=${t.setup.date} @change=${(k) => {
      const L = k.target.value;
      L && t.reconfigure({ date: L });
    }} />
                <span class="seg" role="group" aria-label=${l("Weather")}>
                  ${["sunny", "cloudy"].map(
      (k) => y`<button class=${t.setup.weather === k ? "on" : ""} @click=${() => void t.reconfigure({ weather: k })}>${k === "sunny" ? l("Sunny, hot") : l("Cloudy")}</button>`
    )}
                </span>
                <label class="check" style="height:30px"><input type="checkbox" .checked=${t.setup.presence}
                  @change=${(k) => void t.reconfigure({ presence: k.target.checked })} />${l("Someone at home")}</label>
              </div>
              <div class="readout">${t.setup.weather === "sunny" ? l("30 °C maximum, clear sky") : l("17 °C maximum, a fifth of the sunshine")}</div>
            </div>
            <div class="panel">
              <h3>${l("Time")}</h3>
              <div class="controls">
                ${t.playing ? y`<button title=${l("Pause")} @click=${() => void t.pause()}>${ht("pause", 16)}</button>` : y`<button title=${l("Play")} @click=${() => void t.play()}>${ht("play", 16)}</button>`}
                <span class="clock">${yd(i)}</span>
                <span class="readout" style="margin:0">${e != null && e.target ? l("Running…") : ""} ${t.busy ? l("Starting…") : ""}</span>
                <span style="flex:1"></span>
                <input type="time" aria-label=${l("Time of day")} .value=${this.goTime} @input=${(k) => this.goTime = k.target.value} />
                <button @click=${this.goToTime}>${l("Go to")}</button>
              </div>
              <input type="range" min="0" max="1440" step="1" aria-label=${l("Timeline")} .value=${String(Math.round(i))}
                @input=${(k) => this.scrub = Number(k.target.value)} @change=${this.seekFromSlider} />
              <div class="controls">
                <span class="readout" style="margin:0">${l("Speed")}</span>
                <span class="seg" role="group" aria-label=${l("Speed")}>
                  ${K$.map((k) => y`<button class=${t.speed === k ? "on" : ""} @click=${() => void t.setSpeed(k)}>${k}×</button>`)}
                </span>
                <b>${$}×</b><span class="readout" style="margin:0">${l("a day in {time}", { time: G$($) })}</span>
                ${t.lagging !== null ? y`<span class="readout" style="margin:0;color:var(--warning-color,#d98e04)">${l("runs at {speed}×", { speed: t.lagging })}</span>` : E}
              </div>
              <input type="range" min="0" max="11" step="1" aria-label=${l("Speed")} .value=${String(q$($))}
                @input=${(k) => this.speedPreview = bd(Number(k.target.value))}
                @change=${(k) => {
      const L = bd(Number(k.target.value));
      this.speedPreview = null, t.setSpeed(L);
    }} />
            </div>
            <div class="panel">
              <h3>${l("Blind")}${t.wiring.blinds.length > 1 ? y` <select aria-label=${l("Blind")} @change=${(k) => t.setBlind(Number(k.target.value))}>
                    ${t.wiring.blinds.map((k, L) => y`<option value=${L} ?selected=${L === t.selected}>${k.name}</option>`)}</select>` : y` <span class="readout">${a}</span>`}</h3>
              <div class="why">${p.why || "–"}</div>
              <div class="chips">
                <span class="chip ${p.shade ? "on" : ""}">${l("Shading")}</span>
                <span class="chip ${p.privacy ? "on" : ""}">${l("Privacy")}</span>
                <span class="chip ${p.wind ? "on" : ""}">${l("Wind guard")}</span>
                <span class="chip ${p.hand ? "on" : ""}">${l("Manual")}</span>
              </div>
              <div class="readout">${l("Height")} <b>${Math.round(h.pos)} %</b> · ${l("Slats")} <b>${Math.round(h.tilt)} %</b>
                ${h.moving ? y` · ${l("moving")}` : E}
                · ${l("Travel time")} <input type="number" min="1" max="300" step="1" .value=${String(t.travel)} aria-label=${l("Travel time (s)")}
                  @change=${(k) => t.setTravel(Number(k.target.value))} /> s</div>
            </div>
            ${this.renderReal(t)}
          </div>
        </div>
      </div>
      <footer><button class="primary" @click=${() => this.requestClose()}>${l("Close")}</button></footer>
    </div>`;
  }
};
al.styles = [
  zs,
  Vt`
      .card { width: min(1020px, calc(100% - 24px)); }
      .grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 14px; align-items: start; }
      @media (max-width: 820px) { .grid { grid-template-columns: minmax(0, 1fr); } }
      .col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      .panel { padding: 10px 12px; border-radius: 12px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); }
      .panel h3 { margin: 0 0 6px; }
      .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: 10px; }
      @media (max-width: 560px) { .pair { grid-template-columns: minmax(0, 1fr); } }
      svg:not(.icon) { width: 100%; height: auto; display: block; }
      .lbl { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
      .lbl.strong { fill: var(--yaac-text); font-weight: 600; }
      .lbl.mid { text-anchor: middle; }
      .lbl.end { text-anchor: end; }
      .sky { fill: color-mix(in srgb, #60a5fa 14%, var(--yaac-surface)); }
      .night { fill: color-mix(in srgb, #1e293b 30%, transparent); }
      .band { fill: color-mix(in srgb, var(--yaac-accent) 16%, transparent); }
      .horizon { stroke: var(--yaac-muted); stroke-width: 1.2; }
      .path { fill: none; stroke: #eab308; stroke-width: 1.4; stroke-dasharray: 4 3; }
      .sun { fill: #facc15; stroke: #eab308; stroke-width: 1.5; }
      .sun.off { fill: var(--yaac-surface); stroke: var(--yaac-muted); }
      .glow { stroke: #eab308; stroke-width: 1.3; stroke-linecap: round; }
      .ring { fill: var(--yaac-surface); stroke: var(--yaac-border); stroke-width: 1.2; }
      .facade { fill: var(--yaac-muted); }
      .normal { stroke: var(--yaac-accent); stroke-width: 1.6; fill: none; }
      .arc { fill: none; stroke: #eab308; stroke-width: 1.5; }
      .ray { stroke: #eab308; stroke-width: 1.6; stroke-dasharray: 5 3; fill: none; }
      .ray.through { stroke-dasharray: none; opacity: 0.55; }
      .room { fill: var(--yaac-surface); }
      .wall { fill: var(--yaac-muted); fill-opacity: 0.55; }
      .slab { fill: var(--yaac-muted); fill-opacity: 0.6; }
      .sidewall { fill: var(--yaac-muted); fill-opacity: 0.12; stroke: var(--yaac-muted); stroke-dasharray: 3 2; }
      .glass { fill: rgba(96, 165, 250, 0.3); stroke: #60a5fa; stroke-width: 1; }
      .slat { stroke: var(--yaac-text); stroke-width: 2; stroke-linecap: round; }
      .rail { fill: var(--yaac-text); }
      .floor { stroke: var(--yaac-muted); stroke-width: 1.5; }
      .readout { margin-top: 4px; font-size: 12px; color: var(--yaac-muted); font-variant-numeric: tabular-nums; }
      .readout b { color: var(--yaac-text); }
      .controls { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; }
      .controls .grow { flex: 1 1 100%; }
      .seg { display: inline-flex; border-radius: 9px; overflow: hidden; border: 1px solid var(--yaac-border); }
      .seg button { height: 30px; border-radius: 0; padding: 0 10px; background: var(--yaac-surface); }
      .seg button.on { background: var(--yaac-accent); color: var(--yaac-accent-text); }
      .clock { font: 600 18px ui-monospace, monospace; font-variant-numeric: tabular-nums; min-width: 5ch; }
      input[type="range"] { width: 100%; margin: 4px 0; accent-color: #eab308; }
      input[type="date"], input[type="time"], input[type="number"] { height: 30px; padding: 0 6px; border-radius: 8px; border: 1px solid var(--yaac-border);
        background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); box-sizing: border-box; }
      input[type="number"] { width: 5em; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      .chip { padding: 2px 9px; border-radius: 999px; font-size: 12px; background: var(--yaac-surface); border: 1px solid var(--yaac-border); color: var(--yaac-muted); }
      .chip.on { color: var(--yaac-text); background: rgba(250, 204, 21, 0.28); border-color: #eab308; font-weight: 600; }
      .why { font-size: 13px; line-height: 1.4; overflow-wrap: anywhere; }
      .real label.check { height: auto; padding: 4px 0; align-items: flex-start; }
      .real label.check input { margin-top: 2px; }
      .real .why-off { margin: 0 0 4px 24px; font-size: 12px; color: var(--yaac-muted); }
      .note { font-size: 12px; line-height: 1.4; color: var(--yaac-muted); margin: 4px 0 0; }
      .note.warn { color: var(--yaac-text); background: color-mix(in srgb, var(--yaac-real) 16%, transparent); padding: 6px 10px; border-radius: 8px; }
      .note.err { color: var(--yaac-error); }
      .busy { opacity: 0.6; }
    `
];
let Te = al;
ys([
  j({ attribute: !1 })
], Te.prototype, "api");
ys([
  j({ attribute: !1 })
], Te.prototype, "plan");
ys([
  j({ attribute: !1 })
], Te.prototype, "blindsId");
ys([
  j({ attribute: !1 })
], Te.prototype, "catalog");
ys([
  j({ attribute: !1 })
], Te.prototype, "site");
ys([
  j({ type: Boolean })
], Te.prototype, "saved");
ys([
  D()
], Te.prototype, "scrub");
ys([
  D()
], Te.prototype, "speedPreview");
ys([
  D()
], Te.prototype, "goTime");
Ft("yaac-blind-demo", Te);
function mw(n, t) {
  const e = new Map(n.blocks.map((s) => [s.id, s]));
  return t.map((s) => {
    const i = /^([^\s:]+): /.exec(s);
    let o = (i == null ? void 0 : i[1]) ?? "";
    o && !e.has(o) && o.includes(".") && (o = o.slice(0, o.indexOf(".")));
    const a = e.get(o);
    return { text: s, block: a ? a.id : null, sheet: a ? jt(n, a) : null };
  });
}
function Fp(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function jr(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}_${s}`)) return `${n}_${s}`;
}
function Md(n, t) {
  const e = structuredClone(n);
  return e.id = jr(`${n.id}_copy`, t), e.name = l("{name} (copy)", { name: n.name || n.id }), e.rev = 0, e.enabled = !1, e;
}
const zr = "yaac-plan";
function yw(n, t) {
  const e = new Map(t.map((a) => [a.id, a])), s = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!re(r.type)) continue;
      const c = r.type.slice(js.length), d = e.get(c);
      !d || i.has(c) || (i.add(c), o(d.blocks), s.push(d));
    }
  };
  return o(n), s;
}
function gw(n, t = []) {
  const { rev: e, enabled: s, ...i } = structuredClone(n);
  i.blocks = Vl(i.blocks);
  const o = yw(n.blocks, t).map(({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: p, wires: u }) => ({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: Vl(p), wires: u }));
  return JSON.stringify({ kind: zr, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function vw(n) {
  try {
    const t = JSON.parse(n);
    return (t == null ? void 0 : t.kind) !== zr || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: gr(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function Sd(n, t) {
  const e = (s) => JSON.stringify([s.inputs, s.outputs, s.blocks, s.wires]);
  return e(n) === e(t);
}
function bw(n, t, e) {
  const s = (i) => {
    for (const o of i) {
      if (!re(o.type)) continue;
      const a = e.get(o.type.slice(js.length));
      a && (o.type = Ps(a));
    }
  };
  s(n.blocks);
  for (const i of t)
    s(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function xw(n) {
  return `yaac_${Fp(n.id)}.json`;
}
function $w(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const s = e, i = s && typeof s == "object" && s.kind === zr ? s.plan : s;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = Fp(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: gr(i.blocks).map(uh),
    id: jr(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function ww(n) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of n) {
    const i = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(s.id);
  }
  return t;
}
const kw = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Hp(n) {
  return [...n.message ?? [], n.exception ?? ""].join(`
`);
}
function Mw(n, t) {
  const e = ww(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${kw(o)}(?![\\w])`)]), i = [];
  for (const o of n) {
    const a = Hp(o), r = s.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function Sw(n, t) {
  return n.filter((e) => e.entry.timestamp > t).length;
}
function _w(n) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of n) {
    const i = s.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const Ew = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error", "shelly"], Up = 2e3;
function Zi(n, t, e = Up) {
  if (!t.length) return n;
  const s = /* @__PURE__ */ new Map();
  for (const o of n) s.set(o.seq, o);
  for (const o of t) s.set(o.seq, o);
  const i = [...s.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const Ow = { plan: "", entity: "", kinds: [] };
function Tw(n, t) {
  const e = new Set(t.kinds), s = [];
  for (let i = n.length - 1; i >= 0; i--) {
    const o = n[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || s.push(o);
  }
  return s;
}
function Aw(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const s of n)
    s.plan && t.add(s.plan), s.entity && e.add(s.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class Cw {
  constructor(t = Up) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = Zi([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = Zi(this.held, t.entries, this.max) : this.entries = Zi(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = Zi(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Nw(n) {
  return n.kind === "write_failed" || n.kind === "block_error" || n.kind === "plan" && n.text.startsWith("error") ? "error" : n.kind === "write_blocked" || n.kind === "shelly" && n.text.includes("fallback since") || n.kind === "plan" && n.text.startsWith("fallback") ? "warning" : "";
}
function je(n) {
  return n == null ? "–" : typeof n == "boolean" ? n ? l("on") : l("off") : String(typeof n == "number" ? Math.round(n * 1e3) / 1e3 : n);
}
function Pw(n) {
  const t = n.indexOf(":"), e = t < 0 ? n : n.slice(0, t), s = t < 0 ? "" : n.slice(t + 1);
  switch (e) {
    case "entity":
      return l("{id} changed", { id: s });
    case "timer":
      return l("timer of {id}", { id: s });
    case "cycle":
      return l("cycle");
    case "start":
      return l("plan start");
    case "hand":
      return l("manual mode");
    case "force":
      return l("force");
    case "tune":
      return l("online change");
    case "demo":
      return l("blinds demo");
    case "ref":
      return l("page reference {id}", { id: s });
    case "forecast":
      return l("forecast of {id}", { id: s });
    case "net":
      return l("answer to {id}", { id: s });
    case "net_in":
      return l("message to {id}", { id: s });
    case "poll":
      return l("poll of {id}", { id: s });
    case "ask":
      return l("answer to question {id}", { id: s });
    case "sheet":
      return l("sheet {id} switched on", { id: s });
    case "sheet_off":
      return l("sheet {id} switched off", { id: s });
    case "":
      return "";
    default:
      return n;
  }
}
function _d(n) {
  switch (n) {
    case "write":
      return l("Write");
    case "write_blocked":
      return l("Blocked write");
    case "write_failed":
      return l("Failed write");
    case "hand":
      return l("Manual mode");
    case "force":
      return l("Force");
    case "tune":
      return l("Online change");
    case "plan":
      return l("Plan");
    case "save":
      return l("Saved");
    case "block_error":
      return l("Block error");
    case "shelly":
      return l("Shelly");
    default:
      return n;
  }
}
function Ed(n) {
  const t = n.indexOf(":"), e = t < 0 ? n : n.slice(0, t), s = t < 0 ? "" : n.slice(t + 1).trim(), o = {
    started: l("started"),
    stopped: l("stopped"),
    deleted: l("deleted"),
    promoted: l("now the last working version"),
    error: l("stopped with an error"),
    fallback: l("runs its last working version"),
    "sheet off": l("sheet switched off"),
    "demo started": l("blinds demo started"),
    "demo ended": l("blinds demo ended"),
    "sheet on": l("sheet switched on")
  }[e] ?? e;
  return s ? `${o}: ${s}` : o;
}
function Lw(n) {
  const t = `${je(n.old)} → ${je(n.new)}`, e = n.block ? n.port ? `${n.block}.${n.port}` : n.block : "";
  switch (n.kind) {
    case "write":
      return n.text === "restore" ? l("{entity}: {change} (set back after the blinds demo)", { entity: n.entity, change: t }) : l("{entity}: {change}", { entity: n.entity, change: t });
    case "write_blocked":
      return n.text === "demo" ? l("{entity}: {value} not written (a blinds demo drives the cover)", { entity: n.entity, value: je(n.new) }) : l("{entity}: {value} not written (write protection)", { entity: n.entity, value: je(n.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: n.entity, value: je(n.new), error: n.text });
    case "hand":
      return n.new === null || n.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: je(n.new) });
    case "force":
      return n.new === null || n.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: je(n.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: n.text, rev: je(n.new) });
    case "plan":
      return n.new !== null && n.new !== void 0 ? `${Ed(n.text)} (rev ${je(n.new)})` : Ed(n.text);
    case "save":
      return n.text === "type" ? l("block type {id} saved (rev {rev})", { id: n.block, rev: je(n.new) }) : l("saved (rev {rev})", { rev: je(n.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: n.text });
    default:
      return n.text;
  }
}
function Od(n) {
  return n.plan ? { plan: n.plan, block: n.block ? n.block.split("/")[0] : "" } : null;
}
function po(n) {
  const t = n.trim();
  return t === as ? "" : t;
}
function jo(n) {
  var t;
  return ((t = n.group) == null ? void 0 : t.trim()) || as;
}
function Td(n, t) {
  return jo(n) === (t.trim() || as) ? null : po(t);
}
function Iw(n, t, e) {
  return !e.trim() || jo({ group: e }) === t ? [] : n.filter((s) => jo(s) === t).map((s) => s.id);
}
function Ad(n) {
  var t, e;
  if (n.kind === "plan") {
    const { plan: s, current: i, saved: o, online: a } = n;
    return [
      { action: "open", label: "Open", disabled: i },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: a && i },
      o ? { action: "versions", label: "Versions…" } : null,
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !o && !i },
      o ? s.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: o ? "Delete" : "Discard", danger: !0, disabled: a && i }
    ].filter((r, c, d) => r !== null || c > 0 && d[c - 1] !== null);
  }
  if (n.kind === "type") {
    const s = !!((t = n.type.used_by) != null && t.plans.length || (e = n.type.used_by) != null && e.types.length);
    return [
      { action: "open", label: "Open", disabled: n.current },
      { action: "settings", label: "Block type settings…" },
      null,
      { action: "delete", label: "Delete", danger: !0, disabled: s }
    ];
  }
  if (n.kind === "sheet") {
    const { sheet: s, shown: i, editable: o, toggle: a, empty: r, last: c } = n;
    return [
      { action: "open", label: "Show", disabled: i },
      { action: "rename", label: "Rename", disabled: !o },
      s.enabled === !1 ? { action: "sheet-on", label: "Switch sheet on", disabled: !a } : { action: "sheet-off", label: "Switch sheet off", disabled: !a },
      null,
      { action: "delete", label: "Delete empty sheet", danger: !0, disabled: !o || !r || c }
    ];
  }
  return n.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: n.group === as }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
function Sn(n) {
  return n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}
function Dw(n, t, e, s = (i) => i.name || i.id) {
  const i = Sn(t.trim()), o = /* @__PURE__ */ new Map();
  if (!i) return { tree: n, sheets: o };
  const a = [];
  for (const r of n) {
    const c = Sn(r.group).includes(i), d = [];
    for (const h of r.plans) {
      if (c || Sn(s(h)).includes(i)) {
        d.push(h), o.set(h.id, null);
        continue;
      }
      const p = e(h).filter((u) => Sn(u.name).includes(i));
      p.length && (d.push(h), o.set(h.id, new Set(p.map((u) => u.id))));
    }
    d.length && a.push({ group: r.group, plans: d });
  }
  return { tree: a, sheets: o };
}
const uo = ["auto", "light", "dark"], Wp = "yaac-theme";
function Rw(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function jw(n) {
  return uo[(uo.indexOf(n) + 1) % uo.length];
}
function zw() {
  try {
    const n = localStorage.getItem(Wp);
    return uo.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function Bw(n) {
  try {
    localStorage.setItem(Wp, n);
  } catch {
  }
}
const Fw = Vt`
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
    --yaac-textport: #db2777;
    --yaac-data: #7c3aed;
    --yaac-bundle: #0891b2;
    --yaac-code-kw: #7c3aed;
    --yaac-code-str: #15803d;
    --yaac-code-num: #b45309;
    --yaac-code-com: #6b7280;
    --yaac-code-fn: #1d4ed8;
    --yaac-code-err: rgba(239, 68, 68, 0.16);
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
    --yaac-textport: #f472b6;
    --yaac-data: #a78bfa;
    --yaac-bundle: #22d3ee;
    --yaac-code-kw: #c4b5fd;
    --yaac-code-str: #86efac;
    --yaac-code-num: #fcd34d;
    --yaac-code-com: #8b93a3;
    --yaac-code-fn: #93c5fd;
    --yaac-code-err: rgba(248, 113, 113, 0.2);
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
`, Hw = "0.28.0", Ea = "yaac-last-plan";
function Uw(n, t) {
  return JSON.stringify({ plan: n, sheet: t });
}
function Ww(n, t) {
  if (!t.length) return null;
  try {
    const e = JSON.parse(n ?? "null");
    if (e && typeof e.plan == "string" && t.includes(e.plan)) return { plan: e.plan, sheet: typeof e.sheet == "string" ? e.sheet : "" };
  } catch {
  }
  return { plan: t[0], sheet: "" };
}
function Vw(n, t, e, s) {
  var h;
  const i = Ch(n, t, e);
  if (!i || i.block.type !== "IN_REAL" || i.port !== "OUT") return;
  const o = String(i.block.params.entity_id ?? "").trim(), a = o ? s[o] : void 0;
  if (!a) return;
  const r = String(i.block.params.attribute ?? "").trim(), c = r ? (h = a.attributes) == null ? void 0 : h[r] : a.state, d = typeof c == "number" ? c : typeof c == "string" && c.trim() !== "" ? Number(c) : NaN;
  return Number.isFinite(d) ? d : void 0;
}
var Kw = Object.defineProperty, dt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Kw(t, e, i), i;
};
const Oa = (n) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, n).matches);
};
function Cd(n) {
  var s, i;
  const t = (s = n == null ? void 0 : n.config) == null ? void 0 : s.latitude, e = (i = n == null ? void 0 : n.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const si = "\0new", qw = /* @__PURE__ */ new Set(), Ta = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Qi(n) {
  return n ? n.status === "fallback" && n.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: n.fallback_rev })}
${ie(n.error ?? "")}` : ie(n.error ?? "") : "";
}
const Nd = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, rl = class rl extends ce {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = zw(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = bv(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Lg(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = Mc(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.navFilter = "", this.libDrawer = !1, this.toolMenu = null, this.locked = Cv(localStorage.getItem("yaac-lock"), Oa("(pointer: coarse)"), Oa("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Av(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.warnCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = Ow, this.evVersion = 0, this.tail = new Cw(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.loadPoller = new T$(
      () => this.api.load(),
      () => this.requestUpdate()
    ), this.syncLoad = () => {
      this.isConnected && this.api && !document.hidden ? this.loadPoller.start() : this.loadPoller.stop();
    }, this.navDown = (e) => {
      var o, a, r;
      if (e.pointerType !== "touch" || (a = (o = e.target).closest) != null && a.call(o, "input")) return;
      const s = e.target, i = { timer: 0, x: e.clientX, y: e.clientY, fired: !1 };
      i.timer = window.setTimeout(() => {
        var c;
        this.navPress === i && (i.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), s.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: i.x, clientY: i.y })));
      }, cp), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const s = this.navPress;
      s && !s.fired && Eo({ x: s.x, y: s.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(s.timer), this.navPress = null);
    }, this.navUp = () => {
      const e = this.navPress;
      e && (clearTimeout(e.timer), e.fired ? window.setTimeout(() => this.navPress === e && (this.navPress = null), 600) : this.navPress = null);
    }, this.navClick = {
      handleEvent: (e) => {
        var s;
        (s = this.navPress) != null && s.fired && (this.navPress = null, e.preventDefault(), e.stopPropagation());
      },
      capture: !0
    }, this.drawerClick = {
      handleEvent: (e) => {
        var s, i, o;
        (s = this.navPress) != null && s.fired || (o = (i = e.target).closest) != null && o.call(i, ".sheet, .plan:not(.on)") && (this.navDrawer = !1);
      },
      capture: !0
    }, this.navNativeMenu = {
      handleEvent: (e) => {
        const s = this.navPress;
        if (s) {
          if (clearTimeout(s.timer), s.fired && e.isTrusted) {
            e.preventDefault(), e.stopPropagation();
            return;
          }
          e.isTrusted && (s.fired = !0);
        }
      },
      capture: !0
    };
  }
  get simStarting() {
    return this.starting === "sim";
  }
  connectedCallback() {
    var t, e;
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4), document.addEventListener("visibilitychange", this.syncLoad), this.syncLoad(), this.resizer.observe(this), (e = window.visualViewport) == null || e.addEventListener("resize", this.onViewport);
  }
  measure() {
    if (!this.clientWidth) return;
    const t = Mc(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), document.removeEventListener("visibilitychange", this.syncLoad), this.loadPoller.stop(), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, s, i, o;
    this.hass && Jp(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new df(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.api && !this.loadPoller.running && this.syncLoad(), this.setAttribute("theme", Rw(this.themeMode, (i = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Oa("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return Nv({
      live: !!this.live,
      drill: this.drill.length > 0,
      backtest: !!this.backtest,
      revision: !!this.revView,
      locked: this.lockable && this.locked
    });
  }
  /** Undo or redo; online only moves of blocks (structural steps wait for edit mode). */
  undoRedo(t) {
    const e = this.editor;
    if (!e) return;
    !!this.live || !!this.backtest || !!this.revView ? this.movable && (t ? e.redoMove() : e.undoMove()) : t ? e.redo() : e.undo();
  }
  toggleLock() {
    this.locked = !this.locked, localStorage.setItem("yaac-lock", this.locked ? "1" : "0"), this.notify(this.locked ? l("View only: tap shows, drag pans") : l("Editing unlocked"));
  }
  /** HA menu button (opens the HA sidebar on a phone); a plain button if HA's element is not loaded. */
  renderMenuButton() {
    var t;
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? y`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : y`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${ht("menu", 20)}</button>`;
  }
  toolState() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id;
    return {
      editor: !!t,
      online: !!this.live || !!this.backtest || !!this.revView,
      typeEdit: !!this.typeEdit,
      saved: this.plans.some((s) => s.id === e),
      movable: this.movable,
      canUndo: !!(this.live || this.backtest || this.revView ? t != null && t.history.canUndoMove : t != null && t.history.canUndo),
      canRedo: !!(this.live || this.backtest || this.revView ? t != null && t.history.canRedoMove : t != null && t.history.canRedo),
      single: !!(t != null && t.singleBlock),
      selection: (t == null ? void 0 : t.selection.size) ?? 0,
      blinds: t ? Sa(t.model.plan).length : 0,
      theme: Nd[this.themeMode],
      backtest: !!this.backtest,
      sim: !!this.sim,
      simStarting: this.simStarting
    };
  }
  openToolMenu(t) {
    const e = t.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(e.right - 230, window.innerWidth - 238)), y: e.bottom + 4 };
  }
  openBrandMenu(t) {
    const e = t.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(e.left, window.innerWidth - 238)), y: e.bottom + 4, brand: !0 };
  }
  toolAction(t) {
    const e = this.editor;
    this.toolMenu = null, t === "new" ? this.newPlan() : t === "duplicate" ? this.duplicate() : t === "export" ? this.exportCurrent() : t === "import" ? this.importFile() : t === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : t === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : t === "versions" ? this.dialog = { kind: "history" } : t === "undo" ? this.undoRedo(!1) : t === "redo" ? this.undoRedo(!0) : t === "properties" ? this.editBlock((e == null ? void 0 : e.singleBlock) ?? null) : t === "blindsDemo" ? this.openBlindsDemo(null) : t === "arrange" ? this.arrange() : t === "untangle" ? this.untangle() : t === "snippet" ? this.saveSnippet() : t === "deleteSelection" ? e == null || e.deleteSelection() : t === "theme" ? this.toggleTheme() : t === "simulation" ? this.goSim() : t === "backtest" && (this.backtest || this.goBacktest());
  }
  /** Menu of the YAAC logo: simulation and backtest, plus the blinds demo when the plan has blinds. */
  brandItems() {
    const t = this.toolState();
    return [...lp(t), ..._c(t).filter((e) => (e == null ? void 0 : e.action) === "blindsDemo")];
  }
  renderToolMenu() {
    const t = this.toolMenu;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.toolMenu = null;
    };
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${(t.brand ? this.brandItems() : _c(this.toolState())).map(
      (s) => s ? y`<button role="menuitem" class="${s.danger ? "danger" : ""} ${s.active ? "on" : ""}" ?disabled=${s.disabled}
                title=${s.title ? l(s.title) : ""} aria-checked=${s.active ? "true" : "false"}
                @click=${() => this.toolAction(s.action)}>${l(s.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = cl(this.catalog);
    for (const s of this.catalog) (t = this.editor) == null || t.model.catalog.set(s.type, s);
    (e = this.editor) == null || e.syncStale(), this.snippets = Xo(this.snippets);
  }
  toggleTheme() {
    this.themeMode = jw(this.themeMode), Bw(this.themeMode);
  }
  async init() {
    var t;
    try {
      this.catalog = cl(await this.api.catalog()), this.loadCodePolicy(), await this.refresh();
      const e = Ww(localStorage.getItem(Ea), this.plans.map((s) => s.id));
      e ? (await this.open(e.plan), e.sheet && ((t = this.editor) == null || t.setSheet(e.sheet))) : this.newPlan();
    } catch (e) {
      this.fail(e);
    }
  }
  /** Options for Python code blocks; an older backend without ``yaac/code/policy`` leaves it null. */
  async loadCodePolicy() {
    try {
      this.codePolicy = await this.api.codePolicy();
    } catch {
      this.codePolicy = null;
    }
  }
  /** Fetch the HA log (warnings/errors); silently empty without admin rights or system_log. */
  async loadLog() {
    if (this.api)
      try {
        this.haLog = await this.api.systemLog();
      } catch {
        this.haLog = [];
      }
  }
  /** The central blocks that link blocks of the open plan (the central symbol on the blocks). */
  async loadCentralLinks() {
    if (this.editor) {
      try {
        const t = await this.api.centralLinks(), e = this.editor.model.plan.id, s = {};
        for (const [i, o] of Object.entries(t)) i.startsWith(`${e}/`) && (s[i.slice(e.length + 1)] = o);
        this.editor.centralLinks = s;
      } catch {
        this.editor.centralLinks = {};
      }
      this.requestUpdate();
    }
  }
  async refresh() {
    this.loadLog(), this.plans = await this.api.listPlans();
    try {
      this.deleted = await this.api.deletedPlans();
    } catch {
      this.deleted = [];
    }
    try {
      this.refs = await this.api.refs();
    } catch {
      this.refs = [];
    }
    this.editor && (this.editor.serverRefs = this.refs), await this.loadCentralLinks();
    try {
      this.snippets = Xo(await this.api.snippets());
    } catch {
      this.snippets = [];
    }
    await this.loadTypes();
  }
  /** Fetch the block types and put their entries into the catalog (and the open editor's). */
  async loadTypes() {
    var e;
    try {
      this.blockTypes = await this.api.types();
    } catch {
      this.blockTypes = [];
    }
    this.catalog = ny(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) re(s) && t.delete(s);
      for (const s of this.catalog) re(s.type) && t.set(s.type, s);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var a;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify(l("Select blocks first"), "error");
    const s = (a = prompt(l("Snippet from {n} blocks – name:", { n: e.length }), "")) == null ? void 0 : a.trim();
    if (!s) return;
    const i = this.snippets.find((r) => !r.builtin && r.name.toLowerCase() === s.toLowerCase());
    if (i && !confirm(l("Overwrite snippet “{name}”?", { name: i.name }))) return;
    const o = Rx(t.model, e, s, (i == null ? void 0 : i.id) ?? jx(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Xo(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: s }));
    } catch (r) {
      this.fail(r);
    }
  }
  insertSnippet(t) {
    var a;
    const e = this.editor, s = this.snippets.find((r) => r.id === t);
    if (!e || !s || this.live) return;
    const i = (a = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : a.getBoundingClientRect(), o = e.insertSnippet(s, i ? { x: i.width / 3, y: i.height / 3 } : void 0);
    this.snippetInserted(s.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(t, e) {
    const s = this.editor;
    if (!s || !e.length) return;
    const i = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), o = Jm(i, s.model.catalog);
    this.notify(
      o ? l("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: t, n: o }) : l("Snippet “{name}” inserted – wire its inputs/outputs", { name: t })
    );
  }
  async deleteSnippet(t) {
    const e = this.snippets.find((s) => s.id === t);
    if (!(!e || !confirm(l("Delete snippet “{name}” permanently?", { name: e.name }))))
      try {
        await this.api.deleteSnippet(t), this.snippets = await this.api.snippets();
      } catch (s) {
        this.fail(s);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan); with
   * several senders or targets a menu at the click position lists them all. */
  async jumpRef(t, e, s) {
    const i = this.editor, o = i == null ? void 0 : i.model.block(t), a = i ? o && Ls(o.type) ? by(i.model.plan, t, i.sheet) : bf(i.refs, i.model.plan, t) : [];
    if (!i || !a.length) return this.notify(l("No counterpart for this reference"), "error");
    if (a.length > 1) {
      const r = e ?? window.innerWidth / 2, c = s ?? window.innerHeight / 3, d = (a.length + 1) * 32 + 20;
      this.refCtx = {
        x: Math.max(4, Math.min(r, window.innerWidth - 264)),
        y: c + d > this.viewBottom() - 8 ? Math.max(8, c - d) : c,
        entries: a
      };
      return;
    }
    await this.jumpTo(a[0]);
  }
  /** A click on the central symbol of a block: open the central block (its plan and sheet, block selected). */
  async jumpCentral(t) {
    const e = this.editor, s = e ? pu(e.centralLinks[t] ?? []) : null;
    if (!(!e || !s)) {
      if (s.plan !== e.model.plan.id && e.history.dirty && !this.live) return this.notify(l("Unsaved changes: save first"), "error");
      await this.gotoSheet(s.plan, s.sheet, s.block);
    }
  }
  /** From the target table of a central block: open a target (its plan and sheet, block selected). */
  async jumpCentralTarget(t) {
    const e = this.editor;
    if (e) {
      if (t.plan !== e.model.plan.id && e.history.dirty && !this.live) return this.notify(l("Unsaved changes: save first"), "error");
      this.closeDialog(), await this.gotoSheet(t.plan, t.sheet, t.block);
    }
  }
  async jumpTo(t) {
    this.refCtx = null;
    const e = this.editor;
    if (e) {
      if (t.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
        return this.notify(l("Unsaved changes: save first"), "error");
      await this.gotoSheet(t.plan_id, t.sheet, t.block_id);
    }
  }
  renderRefMenu() {
    const t = this.refCtx;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.refCtx = null;
    };
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" aria-label=${l("Jump to")} style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        <div class="ctxhead">${l("Jump to")}</div>
        ${t.entries.map(
      (s) => y`<button role="menuitem" class=${s.current ? "cur" : ""} @click=${() => void this.jumpTo(s)}>${s.label}</button>`
    )}
      </div>`;
  }
  /** Warnings of the open plan (server list, saved plans only) assigned to their blocks. */
  planWarnings() {
    const t = this.editor, e = t && !this.typeEdit ? this.plans.find((s) => s.id === t.model.plan.id) : void 0;
    return t && e ? mw(t.model.plan, e.warnings ?? []) : [];
  }
  openWarnings(t) {
    if (this.warnCtx) {
      this.warnCtx = null;
      return;
    }
    const e = t.currentTarget.getBoundingClientRect();
    this.warnCtx = { x: e.left, y: e.bottom + 6 };
  }
  /** A click on a warning: show its block (sheet switched, centred, selected). */
  showWarning(t) {
    this.warnCtx = null;
    const e = this.editor;
    !e || !t.block || !t.sheet || (e.setSheet(t.sheet), e.selection.set([t.block]), this.updateComplete.then(() => requestAnimationFrame(() => {
      var s;
      return (s = this.canvas) == null ? void 0 : s.centerOn(t.block);
    })));
  }
  renderWarnings() {
    const t = this.warnCtx, e = this.planWarnings();
    if (!t || !e.length) return "";
    const s = (o) => {
      o.preventDefault(), this.warnCtx = null;
    }, i = Math.max(8, Math.min(t.x, window.innerWidth - 8 - Math.min(420, window.innerWidth - 16)));
    return y`<div class="ctxback" @pointerdown=${s} @contextmenu=${s}></div>
      <div class="ctxmenu warnmenu" role="menu" aria-label=${l("Warnings of this plan")} style="left:${i}px;top:${t.y}px"
        @keydown=${(o) => o.key === "Escape" && s(o)}>
        <div class="ctxhead">${l("Warnings of this plan")}</div>
        ${e.map(
      (o) => y`<button role="menuitem" ?disabled=${!o.block} @click=${() => this.showWarning(o)}>${ie(o.text)}</button>`
    )}
      </div>`;
  }
  setEditor(t) {
    var s;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (s = this.unsub) == null || s.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new wu(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate(), !1);
    const e = () => this.notify(l("Layout was missing; arranged automatically – save to keep"));
    t.onLayoutMissing = () => {
      e(), this.fitSoon();
    }, this.updateComplete.then(() => {
      var i;
      this.editor === t && t.arrangeIfMissing() && e(), (i = this.canvas) == null || i.fit();
    });
  }
  async open(t) {
    var i;
    if ((i = this.editor) != null && i.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), s = !!this.live && !this.sim;
    this.setEditor(new bs(e, Ws(this.catalog))), this.warnCtx = null, this.notify(""), this.api.listPlans().then((o) => this.plans = o).catch(() => {
    }), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new bs(t, Ws(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(Md(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([gw(t, this.blockTypes)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = xw(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const i = await e.text(), o = $w(i, this.plans.map((h) => h.id)), a = vw(i), r = await this.importTypes(o, a), c = Ul(o.blocks, a), d = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, c.length ? `${d}. ${l("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: c.join(", ") })}` : d);
        } catch (i) {
          this.notify(i.message, "error");
        }
    }, t.click();
  }
  /**
   * Save the block types of an imported plan. A type whose id exists with the same content is
   * reused; with other content the user chooses: import it under a new id or use the existing one.
   * Returns the number of types created.
   */
  async importTypes(t, e) {
    if (!e.length) return 0;
    const s = new Map(this.blockTypes.map((r) => [r.id, r])), i = /* @__PURE__ */ new Set([...s.keys(), ...e.map((r) => r.id)]), o = /* @__PURE__ */ new Map(), a = [];
    for (const r of e) {
      const c = s.get(r.id), d = this.blockTypes.find((h) => h.id.startsWith(`${r.id}_`) && /^\d+$/.test(h.id.slice(r.id.length + 1)) && Sd(h, r));
      if (!c) a.push(r);
      else {
        if (Sd(c, r)) continue;
        if (d) o.set(r.id, d.id);
        else {
          const h = jr(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: h })
          ) && (i.add(h), o.set(r.id, h), a.push(r));
        }
      }
    }
    bw(t, e, o);
    for (const r of a) await this.api.saveType(r, null);
    return a.length && await this.loadTypes(), a.length;
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, s = this.plans.some((i) => i.id === e);
    if (confirm(s ? l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: t.model.plan.name || e }) : l("Discard unsaved plan?")))
      try {
        s && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(s ? l("Plan deleted") : "");
      } catch (i) {
        this.fail(i);
      }
  }
  newPlan(t = "") {
    var i;
    if ((i = this.editor) != null && i.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = `plan_${Date.now().toString(36)}`, s = Wd(e, l("New plan"));
    t && (s.group = t), this.setEditor(new bs(s, Ws(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), s = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = s.rev, t.model.plan.enabled = s.enabled, ry(t.model.plan, s.plan), t.history.markSaved();
        const i = await this.saveRefRenames(t.model.pendingRefRenames);
        t.model.pendingRefRenames = [], this.notify(
          i ? l("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: s.rev, n: i }) : l("Saved (revision {rev})", { rev: s.rev })
        ), await this.refresh();
      } catch (e) {
        this.fail(e);
      }
    }
  }
  /** Show revision ``rev`` of the open plan read-only on the canvas, with its changes up to the current plan. */
  async showRevision(t) {
    const e = this.editor;
    if (e)
      try {
        const s = await this.api.planRevision(e.model.plan.id, t);
        this.closeRevision(), (this.live || this.backtest) && this.stopLive();
        const i = new bs(s.plan, Ws(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: s, editor: i, changes: xx(s.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
      } catch (s) {
        this.fail(s);
      }
  }
  closeRevision() {
    this.revView && (this.revView.unsub(), this.revView = null, this.fitSoon());
  }
  /** Restore revision ``rev`` of the open plan as a new revision (it keeps running or stopped as it is). */
  async restoreRevision(t) {
    const e = this.editor;
    if (!e) return;
    const s = e.model.plan.id, i = e.model.plan.name || s;
    if (confirm(l("Restore revision {rev} of “{name}”? It is saved as a new revision; the current version stays in the history.", { rev: t, name: i })) && !(e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const o = await this.api.restorePlan(s, t, e.model.plan.rev);
        e.history.markSaved(), this.setEditor(new bs(o.plan, Ws(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Bring a deleted plan back (its last revision, disabled) and open it. */
  async restoreDeleted(t) {
    var e, s;
    if (confirm(l("Restore deleted plan “{name}” (revision {rev})? It comes back disabled.", { name: t.name, rev: t.rev })) && !((e = this.editor) != null && e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const i = await this.api.restorePlan(t.id);
        (s = this.editor) == null || s.history.markSaved(), await this.refresh(), this.setEditor(new bs(i.plan, Ws(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
      } catch (i) {
        this.fail(i);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return y`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${Po(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${$x(t.changes)}</span>
      <button class="txt" @click=${() => this.restoreRevision(e.rev)}>${l("Restore")}</button>
      <button class="txt" @click=${() => this.dialog = { kind: "history" }}>${l("Versions")}</button>
      <button title=${l("Close (Esc)")} @click=${() => this.closeRevision()}>×</button>
    </div>`;
  }
  planName(t) {
    var e;
    return ((e = this.plans.find((s) => s.id === t)) == null ? void 0 : e.name) || t;
  }
  /** Open block type ``id`` in the editor as its own sheet. */
  async openType(t) {
    var i, o, a;
    if (((i = this.typeEdit) == null ? void 0 : i.id) === t || (o = this.editor) != null && o.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((r) => r.id === t);
    if (!e) return this.notify(l("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new bs(Np(e), Ws(this.catalog))), this.typeEdit = e;
    const s = ((a = e.used_by) == null ? void 0 : a.plans.length) ?? 0;
    this.notify(
      s === 1 ? l("Editing block type “{name}” – saving changes the plan that uses it", { name: e.name }) : s ? l("Editing block type “{name}” – saving changes {n} plans that use it", { name: e.name, n: s }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const t = this.editor, e = this.typeEdit;
    if (!t || !e) return;
    const { type: s, problems: i } = Px(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(s, e.rev);
      } catch (c) {
        if (!(c instanceof On) || c.code !== "type_impact" || !c.impact) throw c;
        const d = Lx(c.impact, (p) => this.planName(p)), h = `${l("This change breaks:")}
${d}

${l("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(h)) return;
        a = await this.api.saveType(s, e.rev, !0);
      }
      t.model.plan.rev = a.rev, t.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((c) => c.id === a.id) ?? a;
      const r = ((o = this.typeEdit.used_by) == null ? void 0 : o.plans.length) ?? 0;
      this.notify(
        r === 1 ? l("Block type saved (revision {rev}), 1 plan uses it", { rev: a.rev }) : r ? l("Block type saved (revision {rev}), {n} plans use it", { rev: a.rev, n: r }) : l("Block type saved (revision {rev})", { rev: a.rev })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(t, e) {
    const s = this.editor;
    if (!s) return;
    const { type: i, problems: o } = Gc(s.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = Ax(s.model, t, i);
        s.history.run(a), s.selection.set([r]);
      }
      this.notify(
        e.replace ? l("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: i.name }) : l("Block type “{name}” saved – it is in the library under “My blocks”", { name: i.name })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(t, e) {
    var i;
    const s = this.blockTypes.find((o) => o.id === t);
    if (s)
      try {
        const { ports: o, used_by: a, ...r } = s, c = await this.api.saveType({ ...r, name: e.name, desc: e.desc }, s.rev);
        this.closeDialog(), await this.refresh(), ((i = this.typeEdit) == null ? void 0 : i.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: c.name, desc: c.desc, rev: c.rev }, this.editor.model.plan.name = c.name, this.editor.model.plan.rev = c.rev), this.notify(l("Block type “{name}” saved", { name: c.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var i, o, a, r;
    const e = this.blockTypes.find((c) => c.id === t);
    if (!e) return;
    const s = [...(((i = e.used_by) == null ? void 0 : i.plans) ?? []).map((c) => this.planName(c)), ...((o = e.used_by) == null ? void 0 : o.types) ?? []];
    if (s.length) return this.notify(l("“{name}” is used by {list} – remove its blocks there first", { name: e.name, list: s.join(", ") }), "error");
    if (confirm(l("Delete block type “{name}” permanently?", { name: e.name || t })))
      try {
        await this.api.deleteType(t);
        const c = ((a = this.typeEdit) == null ? void 0 : a.id) === t;
        c && ((r = this.editor) == null || r.history.markSaved()), await this.refresh(), c && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(l("Block type deleted"));
      } catch (c) {
        this.fail(c);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(t) {
    let e = 0;
    for (const s of new Set(t.map((i) => i.plan_id))) {
      const i = await this.api.getPlan(s), o = wf(i, t.filter((a) => a.plan_id === s));
      o && await this.api.savePlan(i, i.rev ?? 0), e += o;
    }
    return e;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live && !this.sim) return;
    const e = t.model.plan.id;
    if (!this.plans.some((o) => o.id === e)) return this.notify(l("Save the plan first"), "error");
    (this.sim || this.simPending) && this.stopLive(), this.closeRevision();
    const s = new Uo(), i = {};
    this.dialog = null, this.onlinePending = i, this.starting = "online";
    try {
      const o = await this.api.subscribeLive(e, (a) => {
        s.apply(a), this.live === s && (this.liveVersion = s.version, s.deleted && (this.stopLive(), this.notify(l("Plan was deleted"), "error")));
      });
      if (this.onlinePending !== i || this.editor !== t || this.sim || this.backtest) return o();
      this.liveUnsub = o, this.live = s, this.liveVersion = s.version, t.history.dirty ? this.notify(l("Unsaved changes: live values show the saved version"), "error") : s.status === "fallback" ? this.notify(l("This version does not run – live values of the last working version"), "error") : s.status !== "running" && this.notify(l("Plan is not running – no live values"));
    } catch (o) {
      this.onlinePending === i && this.fail(o);
    } finally {
      this.onlinePending === i && (this.onlinePending = null, this.starting === "online" && (this.starting = null));
    }
  }
  stopLive() {
    var t, e;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, (e = this.simUnsub) == null || e.call(this), this.simUnsub = void 0, clearInterval(this.simAlive), this.simAlive = void 0, this.sim = null, this.simPending = null, this.onlinePending = null, this.starting = null, this.live = void 0, this.drill = [], this.backtest = null;
  }
  /** Simulation: run the shown plan (also unsaved) in a sandbox from the current HA states or a past
   * point of the history (played forward), as chosen in the simulation bar. Writes nothing. */
  async goSim() {
    const t = this.editor;
    if (!t || this.sim || this.simStarting) return;
    const e = this.chosenStart();
    e && ((this.live || this.backtest || this.onlinePending) && this.stopLive(), this.closeRevision(), this.dialog = null, await this.openSim(t, e));
  }
  /** The start chosen in the simulation bar; null (with a message) when it cannot be used. */
  chosenStart() {
    const t = $v(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var h, p;
    const s = new Ja(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? xv(this.simStart, this.planRunning(t)) : "fresh", r = xa(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, d = (u) => {
      var b, g, v, $;
      const f = (b = s.info) == null ? void 0 : b.error, x = ((g = s.info) == null ? void 0 : g.block_errors) ?? 0;
      if (s.apply(u), this.sim !== s) return;
      this.liveVersion = s.version, this.requestUpdate();
      const m = (v = s.info) == null ? void 0 : v.last_block_error;
      u.ended ? (this.stopLive(), this.notify(u.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : ($ = s.info) != null && $.error && !f ? this.notify(`${l("Simulation stopped with an error")}: ${ie(s.info.error)}`, "error") : !x && m && this.notify(Cr(m), "error");
    };
    try {
      let u;
      try {
        u = await this.api.subscribeSim(c, d);
      } catch (x) {
        if (!(x instanceof On && x.code === "too_many_sessions" && o && this.sim === o)) throw x;
        if ((h = this.simUnsub) == null || h.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        u = await this.api.subscribeSim(c, d);
      }
      const f = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || f) return u();
      (p = this.simUnsub) == null || p.call(this), this.simUnsub = u, this.sim = s, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const x = this.sim;
        x && yv(x, document.visibilityState === "visible") && this.api.simControl(x.session, { action: "keepalive" }).catch(() => {
        });
      }, mv), this.live = s.live, this.drill = [], this.liveVersion = s.version, s.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: s.missing.join(", ") }), "error");
    } catch (u) {
      this.simPending === i && this.fail(u);
    } finally {
      this.simPending === i && (this.simPending = null, this.starting === "sim" && (this.starting = null), this.sim === o && o && !this.simUnsub && this.stopLive());
    }
  }
  /** The plan shown in ``ed`` runs in Home Assistant (as saved). */
  planRunning(t) {
    var e;
    return ((e = this.plans.find((s) => s.id === t.model.plan.id)) == null ? void 0 : e.status) === "running";
  }
  async simControl(t) {
    const e = this.sim;
    if (e)
      try {
        const s = await this.api.simControl(e.session, t);
        if (this.sim !== e) return;
        e.setInfo(s), this.liveVersion = e.version, this.requestUpdate();
      } catch (s) {
        this.fail(s);
      }
  }
  /** End the running simulation and start it again from the chosen start (now or a history point). */
  async restartSim() {
    const t = this.editor;
    if (!t || this.simStarting) return;
    const e = this.chosenStart();
    e && await this.openSim(t, e);
  }
  /** Test signals of the inputs changed in the dialog: one undo step; the simulation follows at once, a backtest runs again. */
  async applySignals(t) {
    const e = this.editor;
    if (this.closeDialog(), !e) return;
    const s = e.setSignals(t);
    if (!Object.keys(s).length) return;
    this.requestUpdate();
    const i = this.sim;
    if (i)
      try {
        for (const [o, a] of Object.entries(s)) {
          const r = await this.api.simSet(i.session, { action: "set_signal", block_id: o, value: a });
          this.sim === i && i.setInfo(r.sim);
        }
        this.notify(l("Test signals applied in the simulation (save to keep them)"));
      } catch (o) {
        this.fail(o);
      }
    else this.backtest && await this.goBacktest();
  }
  /** Choice of the scenario a simulation start or backtest applies (hidden while the plan has none). */
  scenarioSelect(t, e, s = !1) {
    const i = this.editor, o = i ? wn(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? xa(i.model.plan, t) : "";
    return y`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${s}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => y`<option value=${r.name} title=${Ep(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, s = this.sim;
    if (!(!e || !(s != null && s.session)))
      try {
        const i = await this.api.simScenario(s.session);
        if (this.editor !== e) return;
        e.setScenarios(ux(wn(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(fx(wn(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(Ga(t.model.plan)), s = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${sv(a)}`)];
    return y`<button class=${s ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${s ? ` (${s})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), s = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...s.map(([o, a]) => `${o}: ${$c(a)}`)].join(`
`);
    return y`${e.length ? y`<span class="chip warn" title=${l("Click an input to set its value")}>${ht("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${s.length ? y`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: s.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? y`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: Xa(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), s = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), i = e && this.simStart.states === "live";
    return y`<select title=${e ? s : `${s}
${l("Only for a start from now while the plan is running")}`} ?disabled=${!e}
      @change=${(o) => this.setSimStart({ states: o.target.value })}>
      <option value="fresh" ?selected=${!i}>${l("States: fresh")}</option>
      <option value="live" ?selected=${i}>${l("States: from the running plan")}</option>
    </select>`;
  }
  renderSimBar() {
    const t = this.sim, e = t == null ? void 0 : t.info;
    if (!t || !e) return "";
    const s = !t.active;
    return y`<div class="sim-bar">
      ${e.playing ? y`<button title=${l("Pause")} ?disabled=${s} @click=${() => this.simControl({ action: "pause" })}>${ht("pause", 14)}</button>` : y`<button title=${l("Play")} ?disabled=${s} @click=${() => this.simControl({ action: "play" })}>${ht("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${s} @click=${() => this.simControl({ action: "step" })}>${ht("step", 14)}</button>
      <span class="sep"></span>
      ${cv.map(
      (i) => y`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${dv.map(
      (i) => y`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${s || !pv(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${Xa(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? y`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${hv(e)}</span>` : ""}
      ${e.slow ? y`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? y`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? y`<span class="chip warn" title=${ie(e.error)}>${ht("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? y`<span class="chip warn" title=${i.title}>${ht("warning", 12)} ${i.label}</span>` : "")(fv(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? y`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: ua(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? y`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${ua(Date.now() / 1e3 - Pn)} max=${ua(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? y`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${gv(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${ht("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const s = this.editor;
    if (!s) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = bc.find((d) => d.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const d = s.model.plan, h = xa(d, this.btScenario), p = await this.api.replay({ plan: d, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...h ? { scenario: h } : {} });
      if (this.backtest !== r || this.editor !== s) return;
      const u = r.keys.length ? r.keys.filter((x) => x in p.series) : Bg(d, p);
      this.backtest = { ...r, loading: !1, result: p, keys: u, live: xc(p, o) }, this.liveVersion++;
      const f = uv(p);
      p.error ? this.notify(`${l("Backtest stopped with an error")}: ${ie(p.error)}`, "error") : p.truncated && p.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(p.t_end), s: this.btLimit }), "error") : f && this.notify(f, "error");
    } catch (d) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(d);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: xc(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, s) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = Fg(o.model.plan, t, e, s);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!np(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: Hg(i.keys, a) };
  }
  /** Legend names: block id and port, with the entity of input/output blocks. */
  trendLabels(t) {
    var i;
    const e = this.editor, s = {};
    for (const o of t) {
      const [a] = o.split("."), r = (i = e == null ? void 0 : e.model.block(a)) == null ? void 0 : i.params.entity_id;
      s[o] = typeof r == "string" && r ? `${o} (${r})` : o;
    }
    return s;
  }
  renderTrend() {
    const t = this.backtest;
    if (!t) return "";
    const e = t.result, s = [];
    e != null && e.missing.length && s.push(l("No history: {ids}", { ids: e.missing.join(", ") }));
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) s.push(`${a}: ${$c(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${Vg(e, a)}`).join(" · ");
    return y`<div class="trend">
      <div class="trend-bar">
        ${bc.map(
      (a) => y`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${ht("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${sp.map((a) => y`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? y`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? y`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${s.length ? y`<span class="chip warn" title=${s.join(`
`)}>${ht("warning", 12)} ${s.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(a) => this.setCursor(a.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var h;
    const e = ((h = this.drill.at(-1)) == null ? void 0 : h.editor) ?? this.editor, s = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !s || !re(s.type)) return;
    const i = this.blockTypes.find((p) => Ps(p.id) === s.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: s.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((p) => p.to[0] === t).map((p) => p.to[1])), { plan: r, fed: c } = Nx(i, s, a), d = new bs(r, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: i.name, editor: d, fed: c }], this.updateComplete.then(() => {
      var p;
      return (p = this.canvas) == null ? void 0 : p.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const t = this.drill.at(-1), e = this.live;
    if (!t || !e) return e;
    const s = this.scoped;
    if (s && s.live === e && s.prefix === t.id && s.version === e.version) return s.view;
    const i = t.editor.model.plan.blocks.filter((a) => re(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => Ps(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = Tg(e, t.id, i);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return y`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, s) => y`<span>›</span>${s === this.drill.length - 1 ? y`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : y`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, s + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
      <span class="ro">${l("read-only")}</span>
      <button title=${l("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
    </div>`;
  }
  async setForce(t, e, s) {
    var o;
    const i = this.editor;
    if (!(!i || !this.live))
      try {
        const a = this.sim;
        let r;
        if (a) {
          const d = await this.api.simSet(a.session, vv((o = i.model.block(t)) == null ? void 0 : o.type, t, e, s));
          a.setInfo(d.sim), r = d.forces;
        } else r = await this.api.force(i.model.plan.id, t, e, s);
        const c = this.live;
        if (!c) return;
        c.apply({ forces: r, removed: { forces: [...c.forces.keys()].filter((d) => !(d in r)) } }), this.liveVersion = c.version;
      } catch (a) {
        this.fail(a);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, s) {
    var o, a, r;
    const i = this.editor;
    if (!(!i || this.sim)) {
      if (i.history.dirty) return this.notify(l("Save first: manual mode changes the saved plan"), "error");
      try {
        const c = await this.api.hand(i.model.plan.id, t, e, s), d = i.model.block(t);
        if (i.model.plan.rev = c.rev, d) {
          const h = { ...d.hand };
          c.hand ? h[e] = c.hand : delete h[e], Object.keys(h).length ? d.hand = h : delete d.hand;
        }
        this.requestUpdate(), (a = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || a.requestUpdate(), this.notify((r = c.hand) != null && r.on ? l("{port} in manual mode", { port: `${t}.${e}` }) : l("{port} back to automatic", { port: `${t}.${e}` })), await this.refresh();
      } catch (c) {
        this.fail(c);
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
      if (this.sim) {
        try {
          await this.api.simSet(this.sim.session, { action: "set_params", block_id: t, params: s.params }), this.notify(l("{id}: applied in the simulation (save to keep it)", { id: t }));
        } catch (i) {
          e.undo(), this.fail(i);
        }
        this.requestUpdate();
        return;
      }
      try {
        const i = await this.api.tune(
          e.model.plan.id,
          t,
          { params: s.params, comment: s.comment ?? "", expose: s.expose ?? {}, hand: s.hand ?? {}, retain: s.retain !== !1 },
          e.model.plan.rev
        );
        e.model.plan.rev = i.rev, e.history.markSaved(), this.notify(i.live ? l("{id}: applied (live)", { id: t }) : l("{id}: applied, plan restarted", { id: t })), await this.refresh();
      } catch (i) {
        e.undo(), e.history.markSaved(), this.fail(i);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, s;
    if (this.live && !this.sim && ((e = this.editor) != null && e.history.dirty))
      return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
    t && ((s = this.editor) != null && s.model.block(t)) && (this.dialog = { kind: "block", id: t });
  }
  /** Blinds demo of a BLINDS block (``id``; null: the selected one, else the first of the plan). */
  openBlindsDemo(t) {
    const e = this.editor;
    if (!e || this.typeEdit) return;
    const s = Sa(e.model.plan), i = s.find((a) => a.id === t) ?? s.find((a) => a.id === e.singleBlock) ?? s[0];
    if (!i) return this.notify(l("This plan has no BLINDS block"), "error");
    const o = this.plans.some((a) => a.id === e.model.plan.id) && !e.history.dirty;
    this.dialog = { kind: "blindsDemo", id: i.id, plan: structuredClone(e.model.plan), saved: o };
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var c, d, h, p, u, f, x, m, b;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return y`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((c = this.revView) == null ? void 0 : c.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(g) => void this.showRevision(g.detail.rev)}
        @restore=${(g) => void this.restoreRevision(g.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "blindsDemo")
      return y`<yaac-blind-demo .api=${this.api} .plan=${e.plan} .blindsId=${e.id} .catalog=${t.model.catalog}
        .site=${Cd(this.hass)} ?saved=${e.saved} @close=${() => this.closeDialog()}></yaac-blind-demo>`;
    if (e.kind === "refRename")
      return y`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const v = g.detail.map(($) => ({ plan_id: $.plan_id, block_id: $.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, v), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return y`<yaac-signal-dialog .inputs=${Yg(t.model.plan, t.model.catalog)} .signals=${Ga(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.applySignals(g.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return y`<yaac-scenario-dialog .scenarios=${wn(t.model.plan)} ?canSave=${!!((d = this.sim) != null && d.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(g) => void this.saveScenario(g.detail.name)}
        @delete=${(g) => this.deleteScenario(g.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return y`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((g) => g.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((g) => g.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const { sheetsOn: v, ...$ } = g.detail;
        t.setPlanSettings($), t.setSheetsOn(v), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const g = t.model.block(e.frame), v = ((g == null ? void 0 : g.comment) ?? "").split(/\r?\n/)[0].trim();
      return y`<yaac-type-dialog mode="area" .typeName=${v} .taken=${this.blockTypes.map(($) => $.id)}
        .problems=${($) => Gc(t.model, e.frame, $).problems}
        @close=${() => this.closeDialog()}
        @apply=${($) => this.saveAreaAsType(e.frame, $.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const g = this.blockTypes.find((v) => v.id === e.id);
      return g ? y`<yaac-type-dialog mode="edit" .typeId=${g.id} .typeName=${g.name} .desc=${g.desc ?? ""}
        .usedBy=${[...(((h = g.used_by) == null ? void 0 : h.plans) ?? []).map((v) => this.planName(v)), ...((p = g.used_by) == null ? void 0 : p.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(v) => this.setTypeMeta(g.id, v.detail)}></yaac-type-dialog>` : "";
    }
    const s = t.model.block(e.id), i = s && Q(t.model.catalog, s);
    if (!s || !i) return "";
    const o = new Set(t.model.plan.wires.filter((g) => g.to[0] === s.id).map((g) => g.to[1])), a = {}, r = {};
    if (this.live) {
      for (const g of t.model.plan.wires.filter((v) => v.to[0] === s.id)) {
        const v = this.live.value(g.from[0], g.from[1]);
        typeof v == "number" && (a[g.to[1]] = v);
      }
      for (const g of Object.keys(i.outputs)) r[g] = this.live.value(s.id, g);
    } else if (this.hass)
      for (const g of o) {
        const v = Vw(t.model.plan, s.id, g, this.hass.states);
        v !== void 0 && (a[g] = v);
      }
    return y`<yaac-block-dialog .block=${s} .planId=${t.model.plan.id} .centralLoad=${(g, v, $) => this.api.centralCandidates(g, v, $)} .calendarApi=${this.api} .planLoad=${(g) => this.api.getPlan(g)} .sceneClearLearned=${this.live ? (g, v) => this.api.sceneClearLearned(t.model.plan.id, s.id, g, v) : void 0} .quickTitles=${eb(t.model.plan)} .refNames=${i.category === "jump" ? fy(t.model.plan) : kf(t.refs)} .entry=${i} .wired=${o} .states=${((u = this.hass) == null ? void 0 : u.states) ?? {}} .baseUrl=${((x = (f = this.hass) == null ? void 0 : f.hassUrl) == null ? void 0 : x.call(f, "")) ?? ""} .liveInputs=${a} .liveOutputs=${r} .site=${Cd(this.hass)} .cfgSchema=${i.cfg ? (b = (m = t.model.catalog.get("CFG")) == null ? void 0 : m.schemas) == null ? void 0 : b[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(g) => this.api.codeCheck(g)}
      .idError=${this.live ? void 0 : (g) => Th(t.model, s.id, g)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @central-jump=${(g) => void this.jumpCentralTarget(g.detail)}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(js.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(g) => {
      var S;
      const v = String(s.params.name ?? ""), $ = String(((S = g.detail.params) == null ? void 0 : S.name) ?? v), A = $ !== v ? xf(t.refs, t.model.plan, s.id, v) : [];
      if (A.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: g.detail, from: v, to: $, links: A };
        return;
      }
      const w = t.updateBlock(s.id, g.detail, [], g.detail.portMap);
      this.closeDialog(), w && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, s = e == null ? void 0 : e.model.plan.id, i = [...this.plans];
    if (e && !this.typeEdit && !i.some((f) => f.id === s) && i.push({ id: s, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return y`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = !!this.navFilter.trim(), r = Dw(gf(i), this.navFilter, ae, (f) => (f.id === s ? e.model.plan.name : f.name) || f.id), c = (f) => !a || Sn(f).includes(Sn(this.navFilter.trim())), d = this.blockTypes.filter((f) => c(f.name || f.id)), h = this.deleted.filter((f) => c(f.name)), p = i.find((f) => f.id === this.dragPlan), u = (f) => ({
      kind: "plan",
      plan: f,
      current: f.id === s,
      saved: this.plans.some((x) => x.id === f.id),
      online: o
    });
    return y`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(f) => this.openNavMenu(f, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? y`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : y`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${ht("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        type="search" placeholder=${l("Search plans")} .value=${this.navFilter}
        @input=${(f) => this.navFilter = f.target.value}
        @keydown=${(f) => {
      f.key === "Escape" && this.navFilter && (f.stopPropagation(), this.navFilter = "");
    }} /></label>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${a && !r.tree.length && !d.length && !h.length ? y`<div class="navnone">${l("No plans found")}</div>` : ""}
      ${r.tree.map(
      (f) => {
        var x;
        return Eu(a, y`<details open class=${this.dropGroup === f.group ? "drop" : ""}
            @dragover=${(m) => {
          !p || Td(p, f.group) === null || (m.preventDefault(), m.dataTransfer.dropEffect = "move", this.dropGroup = f.group);
        }}
            @dragleave=${(m) => {
          !m.currentTarget.contains(m.relatedTarget) && this.dropGroup === f.group && (this.dropGroup = "");
        }}
            @drop=${(m) => {
          m.preventDefault(), this.dropOnGroup(f.group);
        }}>
          <summary @contextmenu=${(m) => this.openNavMenu(m, { kind: "group", group: f.group })}>${((x = this.renaming) == null ? void 0 : x.kind) === "group" && this.renaming.key === f.group ? this.renameInput(f.group, (m) => this.renameGroup(f.group, m)) : l(f.group)}</summary>
          ${f.plans.map((m) => {
          var w;
          const b = m.id === s, g = r.sheets.get(m.id), v = (b ? e.sheets : ae(m)).filter((S) => !g || g.has(S.id)), $ = (b ? e.model.plan.name : m.name) || m.id, A = ((w = this.renaming) == null ? void 0 : w.kind) === "plan" && this.renaming.key === m.id;
          return y`<div class="plan ${b ? "on" : ""} ${this.dragPlan === m.id ? "dragging" : ""}" title=${Qi(m) || l(Ta[m.status] ?? m.status)}
                draggable=${A || t ? "false" : "true"}
                @dragstart=${(S) => {
            S.dataTransfer.setData("application/x-yaac-plan", m.id), S.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = m.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !b && !A && this.open(m.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: m.id }}
                @contextmenu=${(S) => this.openNavMenu(S, u(m))}>
                <span class="led ${m.status}"></span>${A ? this.renameInput($, (S) => this.renamePlan(m.id, S)) : $}</div>
              ${v.length > 1 || b || g ? v.map(
            (S) => y`<div class="sheet ${b && e.sheet === S.id ? "on" : ""} ${ss(S) ? "" : "off"}"
                      title=${ss(S) ? S.name : `${S.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(C) => this.openNavMenu(C, b ? this.sheetTarget(e, S) : u(m))}
                      @click=${() => this.gotoSheet(m.id, S.id)}>${S.name}${ss(S) ? "" : y`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`);
      }
    )}
      ${d.length ? y`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${d.map((f) => {
      var b, g;
      const x = ((b = this.typeEdit) == null ? void 0 : b.id) === f.id, m = ((g = f.used_by) == null ? void 0 : g.plans.length) ?? 0;
      return y`<div class="plan ${x ? "on" : ""}" title=${`${f.desc || f.id}
${m === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: m })}`}
                @click=${() => !x && this.openType(f.id)}
                @contextmenu=${(v) => this.openNavMenu(v, { kind: "type", type: f, current: x })}>
                <span class="led type"></span>${f.name || f.id}</div>`;
    })}</details>` : ""}
      ${h.length ? y`<details class="deleted">
            <summary>${l("Deleted plans")} (${h.length})</summary>
            ${h.map(
      (f) => y`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: f.rev, time: Po(f.archived) })}${f.by ? ` (${f.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(f)}><span class="led"></span>${f.name}</div>`
    )}</details>` : ""}
      ${p ? y`<div class="newgroup ${this.dropGroup === si ? "drop" : ""}"
            @dragover=${(f) => {
      f.preventDefault(), this.dropGroup = si;
    }}
            @dragleave=${() => this.dropGroup === si && (this.dropGroup = "")}
            @drop=${(f) => {
      f.preventDefault(), this.dropOnGroup(si);
    }}>+ ${l("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let s = !1;
    const i = (o) => {
      s || (s = !0, this.renaming = null, o !== null && o.trim() && o.trim() !== t && e(o.trim()));
    };
    return y`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? i(o.target.value) : o.key === "Escape" && i(null);
    }}
      @blur=${(o) => i(o.target.value)} />`;
  }
  /** Bottom of the usable screen: above the system navigation bar (safe area), like the sheet tabs. */
  viewBottom() {
    var t;
    return window.innerHeight - (((t = this.renderRoot.querySelector(".sab-probe")) == null ? void 0 : t.offsetHeight) ?? 0);
  }
  openNavMenu(t, e) {
    var a, r;
    if ((r = (a = t.target).closest) != null && r.call(a, "input")) return;
    t.preventDefault(), t.stopPropagation();
    const s = Ad(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + s > this.viewBottom() - 8 ? Math.max(8, t.clientY - s) : t.clientY;
    this.navCtx = { x: i, y: o, target: e };
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.navCtx = null;
    };
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${Ad(t.target).map(
      (s) => s ? y`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${l(s.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(t) {
    var r;
    if (this.rememberPlan(), t.has("renaming") && this.renaming) {
      const c = this.renderRoot.querySelector(".nav input.ren");
      c == null || c.focus(), c == null || c.select();
    }
    const e = t.has("navCtx") && this.navCtx, s = t.has("refCtx") && this.refCtx;
    if (!e && !s) return;
    const i = this.renderRoot.querySelector(".ctxmenu");
    if (!i) return;
    const o = i.getBoundingClientRect();
    o.right > innerWidth - 4 && (i.style.left = `${Math.max(4, innerWidth - o.width - 4)}px`);
    const a = this.viewBottom();
    o.bottom > a - 4 && (i.style.top = `${Math.max(4, a - o.height - 4)}px`), (r = i.querySelector("button:not([disabled])")) == null || r.focus();
  }
  async navAction(t, e) {
    var a, r;
    if (this.navCtx = null, e.kind === "type") {
      t === "open" ? await this.openType(e.type.id) : t === "settings" ? this.dialog = { kind: "typeSettings", id: e.type.id } : t === "delete" && await this.deleteType(e.type.id);
      return;
    }
    if (e.kind === "sheet") {
      const c = this.editor, d = e.sheet.id;
      if (!c) return;
      if (t === "open")
        c.setSheet(d), this.fitSoon();
      else if (t === "rename") this.renameSheet(c, d);
      else if (t === "sheet-off" || t === "sheet-on") await this.setSheetOn(d, t === "sheet-on");
      else if (t === "delete") {
        const h = c.removeSheet(d);
        h && this.notify(h, "error");
      }
      this.requestUpdate();
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? po(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
      return;
    }
    const { plan: s, current: i } = e, o = async () => i ? this.editor.model.toJSON() : await this.api.getPlan(s.id);
    try {
      switch (t) {
        case "open":
          return await this.open(s.id);
        case "rename":
          this.renaming = { kind: "plan", key: s.id };
          return;
        case "settings":
          i || await this.open(s.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === s.id && (this.dialog = { kind: "plan" });
          return;
        case "versions":
          i || await this.open(s.id), ((r = this.editor) == null ? void 0 : r.model.plan.id) === s.id && (this.dialog = { kind: "history" });
          return;
        case "duplicate":
          return this.loadUnsaved(Md(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
        case "export":
          return this.download(await o());
        case "enable":
        case "disable": {
          const c = await this.api.enablePlan(s.id, t === "enable");
          return i && (this.editor.model.plan.enabled = c.enabled), await this.refresh(), this.notify(c.enabled ? l("Plan enabled") : l("Plan disabled"));
        }
        case "delete":
          return i ? await this.deleteCurrent() : confirm(l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: s.name || s.id })) ? (await this.api.deletePlan(s.id), await this.refresh(), this.notify(l("Plan deleted"))) : void 0;
      }
    } catch (c) {
      this.fail(c);
    }
  }
  /** Rename or move a plan: saved plans via the backend (no restart), the open unsaved one in the editor. */
  async setMeta(t, e) {
    const s = this.editor, i = (s == null ? void 0 : s.model.plan.id) === t ? s : void 0;
    if (!this.plans.some((a) => a.id === t)) {
      i == null || i.setPlanSettings(e);
      return;
    }
    const o = await this.api.setPlanMeta(t, e);
    if (i) {
      const a = i.model.plan;
      e.name !== void 0 && (a.name = o.name), e.group !== void 0 && (a.group = o.group || void 0), a.rev = o.rev;
    }
  }
  async renamePlan(t, e) {
    try {
      await this.setMeta(t, { name: e }), await this.refresh();
    } catch (s) {
      this.fail(s);
    }
  }
  async renameGroup(t, e) {
    const s = Iw(this.plans, t, e), i = this.editor;
    try {
      for (const o of s) await this.setMeta(o, { group: po(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && jo(i.model.plan) === t && i.setPlanSettings({ group: po(e) }), await this.refresh();
    } catch (o) {
      this.fail(o), await this.refresh();
    }
  }
  async dropOnGroup(t) {
    var o, a;
    const e = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const s = this.plans.find((r) => r.id === e) ?? (((o = this.editor) == null ? void 0 : o.model.plan.id) === e ? this.editor.model.plan : void 0);
    if (!s) return;
    if (t === si) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = Td(s, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: s.name || e, group: l(i || as) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Mw(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, s = t.model.plan.id, i = this.logSeen[s] ?? 0, o = Sw(e, i), a = _w(o ? e.filter((d) => d.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return y`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${ht(o ? "warning" : "list")}
        ${o ? y`<span class="n"><span>${o}</span></span>` : e.length ? y`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? y`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? y`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : y`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
                    <button ?disabled=${!o} @click=${() => this.markLogSeen(s, e)}>${l("Mark as read")}</button>`}
              <button title=${l("Close")} @click=${() => this.toggleConsole(!1)}>✕</button></header>
            ${c === "events" ? this.renderEvents() : this.renderHaLog(e, i)}
          </div>` : ""}`;
  }
  when(t) {
    const e = new Date(t * 1e3);
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? e.toLocaleTimeString() : e.toLocaleString();
  }
  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  renderEvents() {
    this.evVersion;
    const t = this.evFilter, e = this.tail.entries, { plans: s, entities: i } = Aw(e), o = new Map(this.plans.map((p) => [p.id, p.name || p.id])), a = (p) => o.get(p) ?? p, r = Tw(e, t), c = 300, d = (p) => this.evFilter = { ...t, ...p }, h = (p) => p.target.value;
    return y`<div class="evfilter">
        <select title=${l("Plan")} @change=${(p) => d({ plan: h(p) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${s.map((p) => y`<option value=${p} ?selected=${t.plan === p}>${a(p)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(p) => d({ entity: h(p) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${i.map((p) => y`<option value=${p} ?selected=${t.entity === p}>${p}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(p) => d({ kinds: h(p) ? [h(p)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${Ew.map((p) => y`<option value=${p} ?selected=${t.kinds[0] === p}>${_d(p)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((p) => this.renderEvent(p, a))}
      ${r.length > c ? y`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const s = Nw(t), i = Od(t);
    return y`<div class="logitem ${s}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${s}">${_d(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? y`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Lw(t)}${t.trigger ? y`<span class="trg"> ← ${Pw(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const s = (i) => {
      const o = [];
      let a = Hp(i.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const d of i.entities) {
          const h = a.indexOf(d);
          h >= 0 && (r < 0 || h < r) && ([r, c] = [h, d]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), y`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
    };
    return y`${t.map(
      (i) => y`<div class="logitem ${i.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(i)}>
          <div class="meta"><span class="lvl ${i.entry.level.toUpperCase()}">${i.entry.level}</span>
            <span>${this.when(i.entry.timestamp)}</span>${(i.entry.count ?? 1) > 1 ? y`<span>${l("{n}×", { n: i.entry.count ?? 1 })}</span>` : ""}
            <span>${i.entry.name}</span></div>
          <div class="msg">${s(i)}</div></div>`
    )}
      <div class="hint">${l("Warnings and errors since the last Home Assistant start that name an entity of this plan.")}</div>`;
  }
  toggleConsole(t = !this.logOpen) {
    this.logOpen = t, t ? this.startEvents() : this.stopEvents();
  }
  setLogTab(t) {
    this.logTab = t, localStorage.setItem("yaac-logtab", t);
  }
  /** Live tail of the event log while the console is open. */
  async startEvents() {
    if (!(this.evUnsub || !this.api))
      try {
        this.evUnsub = await this.api.subscribeEvents((t) => {
          this.tail.push(t), this.evVersion++;
        }), this.logOpen || this.stopEvents();
      } catch (t) {
        this.fail(t);
      }
  }
  stopEvents() {
    var t;
    (t = this.evUnsub) == null || t.call(this), this.evUnsub = void 0;
  }
  toggleEventPause() {
    this.tail.paused ? this.tail.resume() : this.tail.pause(), this.evVersion++;
  }
  async clearEventLog() {
    if (confirm(l("Delete all entries of the event log? This cannot be undone.")))
      try {
        await this.api.clearEvents(), this.tail.clear(), this.evVersion++;
      } catch (t) {
        this.fail(t);
      }
  }
  /** Open the plan of an event (if another one is open) and select its block. */
  async showEvent(t) {
    var o, a;
    const e = Od(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const s = this.editor, i = e.block && (s == null ? void 0 : s.model.plan.id) === e.plan ? s.model.block(e.block) : void 0;
    !s || !i || (s.setSheet(jt(s.model.plan, i)), s.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const i = jt(e.model.plan, s);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && jt(e.model.plan, r) === i;
    })), (o = this.canvas) == null || o.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  /** Store the open plan and sheet (saved plans only) for the next page load. */
  rememberPlan() {
    const t = this.editor;
    if (!t || !this.plans.some((s) => s.id === t.model.plan.id)) return;
    const e = Uw(t.model.plan.id, t.sheet);
    localStorage.getItem(Ea) !== e && localStorage.setItem(Ea, e);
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
    for (const a of t.model.plan.blocks) s.set(jt(t.model.plan, a), (s.get(jt(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return y`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = mf(t.model.plan, a.id, t.sheet === a.id, i), d = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return y`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${ss(a) ? "" : "off"}"
          title=${ss(a) ? d : `${d}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(h) => o && this.openNavMenu(h, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${ss(a) ? "" : y`<span class="offb">${l("off")}</span>`}<span class="n">${s.get(a.id) ?? 0}</span>
          ${c.move ? y`<span class="tb" title=${l("Move left")} @click=${(h) => this.sheetOp(h, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(h) => this.sheetOp(h, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? y`<span class="tb del" title=${l("Delete empty sheet")} @click=${(h) => this.sheetOp(h, () => {
        const p = t.removeSheet(a.id);
        p && this.notify(p, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${i ? y`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${i && t.selection.size && t.sheets.length > 1 ? y`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r ? t.crossingCount(r) : 0;
      if (c && !confirm(l("{n} wire(s) would connect sheets. Replace them with jump marks?", { n: c }))) return;
      const d = r && t.moveSelectionToSheet(r, c > 0);
      d && this.notify(d, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => y`<option value=${a.id}>${a.name}</option>`)}
          </select>` : ""}
      ${this.renderLoad(t)}
    </div>`;
  }
  /** Compute load of the open plan and of all plans, right-aligned in the tab bar. */
  renderLoad(t) {
    var r;
    const e = t.model.plan.id, s = t === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim, i = ((r = this.live) == null ? void 0 : r.load) ?? null, o = this.loadPoller.report, a = E$(o, e, s, i);
    return !a || !o ? "" : y`<span class="loadbar ${a.level}" title=${O$(o, e, s, i)}>
      ${a.plan === null ? "" : y`<span class="lp"><span class="lbl">${l("Plan")}</span> ${a.plan}</span>`}
      <span class="lt"><span class="lbl">${l("Total")}</span> ${a.total}</span><span class="unit">% CPU</span></span>`;
  }
  /** Context menu target of a sheet of the open plan. */
  sheetTarget(t, e) {
    const s = t.model.plan;
    return {
      kind: "sheet",
      sheet: e,
      shown: t.sheet === e.id,
      editable: t === this.editor && !this.live && !this.backtest && !this.revView && !this.starting,
      toggle: t === this.editor && !this.typeEdit && !this.revView,
      empty: !s.blocks.some((i) => jt(s, i) === e.id),
      last: t.sheets.length < 2
    };
  }
  /**
   * Switch a sheet of the open plan off (its blocks stop as in a stopped plan) or back on. Edit mode:
   * an undoable change saved with the plan. Online: sent at once, applied without a restart.
   */
  async setSheetOn(t, e) {
    const s = this.editor;
    if (!(!s || this.typeEdit || this.revView)) {
      if (this.sim || this.backtest || this.starting)
        return this.notify(l("Not during a simulation or backtest: stop it first"), "error");
      if (!this.live) {
        s.setSheetOn(t, e) && this.notify(e ? l("Sheet switched on – save to apply it") : l("Sheet switched off – save to apply it")), this.requestUpdate();
        return;
      }
      if (s.history.dirty) return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
      if (s.setSheetOn(t, e)) {
        try {
          const i = await this.api.setSheets(s.model.plan.id, s.sheets, s.model.plan.rev);
          s.model.plan.rev = i.rev, s.history.markSaved(), this.notify(e ? l("Sheet switched on (live)") : l("Sheet switched off (live)")), await this.refresh();
        } catch (i) {
          s.undo(), s.history.markSaved(), this.fail(i);
        }
        this.requestUpdate();
      }
    }
  }
  /** Banner over the canvas while the shown sheet is switched off. */
  renderSheetOff() {
    const t = this.editor;
    if (!t || this.revView || this.drill.length || this.typeEdit) return "";
    const e = t.sheets.find((s) => s.id === t.sheet);
    return !e || ss(e) ? "" : y`<div class="crumbs sheetoff" role="status">
      <span class="offb">${l("off")}</span>
      <span>${l("This sheet is switched off: its blocks do not run, as if the plan were stopped.")}</span>
      <button class="txt" @click=${() => void this.setSheetOn(e.id, !0)}>${l("Switch sheet on")}</button>
    </div>`;
  }
  renameSheet(t, e) {
    const s = t.sheets.find((o) => o.id === e), i = prompt(l("Sheet name"), (s == null ? void 0 : s.name) ?? "");
    i !== null && t.renameSheet(e, i), this.requestUpdate();
  }
  arrange() {
    var s;
    const t = (s = this.editor) == null ? void 0 : s.arrange();
    if (!t) return this.notify(l("Nothing to arrange"), "error");
    const e = t.swapped ? ` · ${l("inputs swapped on {n} blocks", { n: t.swapped })}` : "";
    this.notify(l("Arrangement {i}/{n}: {name}", { i: t.i + 1, n: t.n, name: l(t.name) }) + e), this.fitSoon();
  }
  /** Swap the wires on interchangeable inputs (+ × & ≥1 …) so that they do not cross; nothing moves. */
  untangle() {
    var e;
    const t = (e = this.editor) == null ? void 0 : e.untangle();
    if (t !== void 0) {
      if (!t) return this.notify(l("No crossing wires on interchangeable inputs"));
      this.notify(l("Untangled: inputs swapped on {n} blocks", { n: t }));
    }
  }
  sheetOp(t, e) {
    t.stopPropagation(), e(), this.requestUpdate();
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof On)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.code === "empty_plan" ? l("Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.") : t.errors.length && t.message !== t.errors.join("; ") ? `${ie(t.message)}: ${t.errors.map(ie).join("; ")}` : t.errors.length === 1 ? ie(t.errors[0]) : ie(t.message);
    this.notify(e, "error");
  }
  render() {
    var f, x, m, b, g, v, $, A;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((w) => w.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((f = this.live) == null ? void 0 : f.forces.size) ?? 0, r = [...(((x = this.live) == null ? void 0 : x.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([w, S]) => `${w} = ${S}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", d = this.layout.size === "phone", h = this.layout.size !== "full", p = this.layout.drawers, u = y`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${ht("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? y`<span class="dirty"></span>` : ""}
        </button>`;
    return y`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${p ? y`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${ht("list", 20)}</button>` : ""}
        <button class="brand ${(m = this.toolMenu) != null && m.brand ? "on" : ""}" title=${l("Simulation and backtest")} aria-haspopup="menu" @click=${(w) => this.openBrandMenu(w)}><span class="logo">${ht("logo", 18)}</span><span>YAAC<span class="version">${Hw}</span></span></button>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(w) => this.open(w.target.value)}>
            ${this.plans.map(
      (w) => y`<option value=${w.id} ?selected=${w.id === e}>${(w.id === e ? t.model.plan.name : w.name) || w.id}</option>`
    )}
            ${t && !s ? y`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${h ? y`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(w) => this.openToolMenu(w)}>${ht("more", 20)}</button>` : y`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${ht("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${ht("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${ht("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${ht("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${ht("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${ht("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!s || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${ht("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${ht("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${ht("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${ht("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${ht("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${ht("snippet")}</button>
          ${t && !this.typeEdit && Sa(t.model.plan).length ? y`<button title=${l("Blinds demo: a simulated day of the blind automation")} ?disabled=${o}
                @click=${() => this.openBlindsDemo(null)}>${ht("sun")}<span class="label">${l("Blinds demo")}</span></button>` : ""}
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${ht("trash")}
          </button>
        </div>`}
        ${d ? y`${u}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${ht("edit")}<span class="label">Edit</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" aria-pressed=${this.live && !this.sim ? "true" : "false"} ?disabled=${!t || !s}
            title=${s ? Sc(!!this.live, !!this.sim) === "stop" ? l("Back to edit mode") : l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => {
      Sc(!!this.live, !!this.sim) === "stop" ? (this.closeRevision(), this.stopLive()) : this.goOnline();
    }}>${ht("play")}<span class="label">Online</span></button>
        </div>
        ${s && !this.typeEdit ? y`<button title=${s.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? y`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? y`${this.typeEdit ? y`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((b = this.typeEdit.used_by) == null ? void 0 : b.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((g = this.typeEdit.used_by) == null ? void 0 : g.plans.length) ?? 0 })}</span>` : y`<span class="chip status ${i}" title=${Qi(s)}
                    @click=${() => d && this.notify(`${l(Ta[i] ?? i)}${Qi(s) ? ` – ${Qi(s)}` : ""}`)}><span class="led"></span><span class="txt">${l(Ta[i] ?? i)}</span></span>`}
              ${this.planWarnings().length ? y`<button class="chip warncount ${this.warnCtx ? "on" : ""}" aria-haspopup="menu"
                    title=${l("Plan warnings: click to show the block")}
                    aria-label=${this.planWarnings().length === 1 ? l("1 warning") : l("{n} warnings", { n: this.planWarnings().length })}
                    @click=${(w) => this.openWarnings(w)}>${ht("warning", 14)}<span>${this.planWarnings().length}</span></button>` : ""}
              ${this.codePolicy && !this.codePolicy.code && Ul(t.model.plan.blocks).length ? y`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? y`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${ht(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${p && !o ? y`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${ht("blocks", 20)}</button>` : ""}
        ${h ? "" : y`<button title=${l(Nd[this.themeMode])} @click=${() => this.toggleTheme()}>${ht(c)}</button>
          <span class="divider"></span>`}
        ${d ? "" : u}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(w) => this.pickPort(w.detail.id, w.detail.port, w.detail.dir)} @yaac-force=${(w) => this.setForce(w.detail.id, w.detail.port, w.detail.value)}
        @yaac-blinds-demo=${(w) => this.openBlindsDemo(w.detail.id)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-untangle=${() => this.untangle()}
        @yaac-ref-jump=${(w) => this.jumpRef(w.detail.id, w.detail.x, w.detail.y)}
        @yaac-central-jump=${(w) => void this.jumpCentral(w.detail.id)}
        @yaac-tune=${(w) => this.tuneBlock(w.detail.id)}
        @yaac-hand=${(w) => this.setHand(w.detail.id, w.detail.port, w.detail.change)} @yaac-edit-block=${(w) => this.editBlock(w.detail.id)}
        @keydown=${(w) => {
      (w.ctrlKey || w.metaKey) && w.key.toLowerCase() === "s" && !this.revView && (w.preventDefault(), this.save()), w.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : w.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(w) => this.drillInto(w.detail.id)}>
        ${p ? "" : this.renderNav()}
        ${o || p && !this.libDrawer ? "" : y`<yaac-library class=${p ? "drawer" : ""} .drawer=${p} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(w) => {
      var S;
      this.libDrawer = !1, (S = this.canvas) == null || S.insertAtCenter(w.detail.type);
    }}
          @yaac-snippet-insert=${(w) => {
      this.libDrawer = !1, this.insertSnippet(w.detail.id);
    }}
          @yaac-snippet-delete=${(w) => this.deleteSnippet(w.detail.id)}
          @yaac-type-open=${(w) => this.openType(w.detail.id)}></yaac-library>`}
        <div class="sab-probe" aria-hidden="true"></div>
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}${this.renderSheetOff()}
          <yaac-canvas .editor=${((v = this.revView) == null ? void 0 : v.editor) ?? (($ = this.drill.at(-1)) == null ? void 0 : $.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((A = this.drill.at(-1)) == null ? void 0 : A.fed) ?? qw}
            @yaac-snippet-inserted=${(w) => this.snippetInserted(w.detail.name, w.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${p && (this.navDrawer || this.libDrawer && !o) ? y`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${p && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderWarnings()}${this.renderToolMenu()}
        ${this.message ? y`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
rl.styles = [
  Fw,
  Vt`
      :host { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; overflow: hidden; color: var(--yaac-text);
        font: 14px var(--yaac-font); background: var(--yaac-bg); -webkit-font-smoothing: antialiased;
        /* safe areas (notch, system bars) like the HA frontend: its variables, env() outside HA */
        --yaac-sat: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
        --yaac-sab: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
        --yaac-sal: var(--safe-area-inset-left, env(safe-area-inset-left, 0px));
        --yaac-sar: var(--safe-area-inset-right, env(safe-area-inset-right, 0px)); }
      .toolbar { display: flex; align-items: center; gap: 8px; height: 56px; padding: 0 12px; flex-shrink: 0;
        position: relative; z-index: 1; background: var(--yaac-surface); border-bottom: 1px solid var(--yaac-border);
        box-shadow: 0 1px 3px var(--yaac-shadow); }
      .brand { display: flex; background: none; border: 0; color: inherit; font: inherit; cursor: pointer; border-radius: 6px; align-items: center; gap: 10px; padding-right: 6px; font-weight: 650; letter-spacing: 0.02em; }
      .brand:hover, .brand.on { background: var(--yaac-surface); }
      .ctxmenu button.on { font-weight: 650; color: var(--yaac-accent); }
      .version { margin-left: 6px; font-size: 11px; font-weight: 500; letter-spacing: 0; color: var(--yaac-muted); }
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
      .chip.fallback { color: var(--yaac-warn); }
      .chip.fallback .led { background: var(--yaac-warn); }
      .chip.warn { color: var(--yaac-warn); }
      .toast { position: absolute; left: 50%; bottom: calc(20px + var(--yaac-sab)); transform: translateX(-50%); z-index: 2; max-width: 70%;
        padding: 10px 16px; border-radius: 12px; font-size: 13px; color: #fff; background: var(--yaac-toast);
        box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); animation: pop 0.18s ease-out; }
      .toast.error { background: #b91c1c; }
      @keyframes pop { from { opacity: 0; transform: translate(-50%, 8px); } }
      .mode { display: flex; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .mode button { height: 30px; padding: 0 12px; }
      .mode button.on { background: var(--yaac-surface); color: var(--yaac-text); box-shadow: 0 1px 2px var(--yaac-shadow); }
      .mode button.on.online { color: var(--yaac-ok); }
      .mode button.on.backtest { color: var(--yaac-accent); }
      .main.backtest { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-accent) 55%, transparent); }
      .mode button.on.sim { color: var(--yaac-warn); }
      .main.sim { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-warn) 55%, transparent); }
      .beta { margin-left: 4px; padding: 0 4px; border-radius: 4px; font-size: 9px; font-weight: 700; line-height: 14px;
        letter-spacing: 0.04em; color: #fff; background: #d97706; }
      .sim-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 4px 8px; font-size: 12px;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .sim-bar button { padding: 2px 8px; font-size: 12px; }
      .sim-bar button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
      .sim-bar .clock { font-variant-numeric: tabular-nums; font-weight: 600; padding: 0 6px; }
      .sim-bar .spacer { flex: 1; }
      .sim-bar select, .sim-bar input { font-size: 12px; padding: 1px 2px; }
      .sim-bar .sep { width: 1px; height: 16px; background: var(--yaac-border); margin: 0 4px; }
      .trend { display: flex; flex-direction: column; height: 34%; min-height: 170px; border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .trend-bar { display: flex; align-items: center; gap: 4px; padding: 4px 8px; font-size: 12px; }
      .trend-bar button { padding: 2px 8px; font-size: 12px; }
      .trend-bar button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
      .trend-bar .spacer { flex: 1; }
      .trend-bar select { font-size: 12px; padding: 1px 2px; }
      .trend-bar .muted { color: var(--yaac-muted); }
      .trend yaac-trend { flex: 1; min-height: 0; padding: 0 8px 4px; }
      .chip.forces { color: #fff; background: var(--yaac-force); cursor: pointer; }
      .chip.forces:hover { filter: brightness(1.1); }
      .main.online { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-ok) 55%, transparent); }
      .main { display: flex; flex: 1; min-height: 0; position: relative; overflow: hidden; }
      yaac-canvas { flex: 1; }
      .work { display: flex; flex-direction: column; flex: 1; min-width: 0; position: relative; }
      .logbtn { position: absolute; top: 10px; right: 12px; z-index: 5; display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px;
        border-radius: 15px; border: 1px solid var(--yaac-border); background: var(--yaac-surface); color: var(--yaac-muted); cursor: pointer;
        font: 600 12.5px var(--yaac-font, system-ui, sans-serif); box-shadow: 0 4px 14px var(--yaac-shadow); }
      .logbtn svg { width: 16px; height: 16px; }
      .logbtn.warning { color: var(--yaac-warn); border-color: color-mix(in srgb, var(--yaac-warn) 55%, transparent); }
      .logbtn.error { color: var(--yaac-error); border-color: color-mix(in srgb, var(--yaac-error) 55%, transparent); }
      .logbtn.seen { color: var(--yaac-muted); border-color: var(--yaac-border); }
      .logbtn .n { min-width: 18px; height: 18px; padding: 0 4px; box-sizing: border-box; border-radius: 9px; background: currentColor; display: grid; place-items: center; }
      .logbtn .n span { color: var(--yaac-surface); font-size: 11px; }
      .logpop { position: absolute; top: 46px; right: 12px; z-index: 6; width: min(560px, calc(100% - 24px)); max-height: 60%; overflow: auto;
        border-radius: 12px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); font-size: 12.5px; }
      .logpop header { position: sticky; top: 0; display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: var(--yaac-surface);
        border-bottom: 1px solid var(--yaac-border); font-weight: 700; font-size: 13px; }
      .logpop header .sp { flex: 1; }
      .logpop header button { height: 26px; padding: 0 10px; font-size: 12px; }
      .logitem { padding: 8px 12px; border-bottom: 1px solid var(--yaac-border); cursor: pointer; }
      .logitem:hover { background: var(--yaac-surface-2); }
      .logitem.new { box-shadow: inset 3px 0 0 var(--yaac-accent); }
      .logitem .meta { display: flex; gap: 8px; align-items: baseline; color: var(--yaac-muted); font-size: 11.5px; margin-bottom: 3px; }
      .logitem .lvl { font-weight: 700; }
      .logitem .lvl.ERROR, .logitem .lvl.CRITICAL { color: var(--yaac-error); }
      .logitem .lvl.WARNING { color: var(--yaac-warn); }
      .logitem .msg { white-space: pre-wrap; word-break: break-word; font-family: var(--yaac-mono, ui-monospace, monospace); font-size: 11.5px; }
      .logitem .msg mark { background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); color: inherit; border-radius: 3px; }
      .logpop .hint { padding: 8px 12px; color: var(--yaac-muted); font-size: 11.5px; }
      .logpop .tabs { display: flex; gap: 2px; }
      .logpop .tabs button { border: 0; background: none; color: var(--yaac-muted); font-weight: 700; }
      .logpop .tabs button.on { color: inherit; box-shadow: inset 0 -2px 0 var(--yaac-accent); border-radius: 0; }
      .logpop .evfilter { position: sticky; top: 47px; display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; background: var(--yaac-surface);
        border-bottom: 1px solid var(--yaac-border); }
      .logpop .evfilter select { flex: 1 1 120px; min-width: 0; height: 26px; font-size: 12px; }
      .logitem .lvl.error { color: var(--yaac-error); }
      .logitem .lvl.warning { color: var(--yaac-warn); }
      .logitem.error { box-shadow: inset 3px 0 0 var(--yaac-error); }
      .logitem.warning { box-shadow: inset 3px 0 0 var(--yaac-warn); }
      .logitem .trg { color: var(--yaac-muted); }
      .work yaac-canvas { flex: 1; min-height: 0; }
      .crumbs { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 3; display: flex; align-items: center;
        gap: 6px; padding: 4px 6px 4px 12px; border-radius: 10px; background: var(--yaac-surface); border: 1px solid var(--yaac-border);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); font-size: 12.5px; white-space: nowrap; }
      .crumbs a { color: var(--yaac-accent); cursor: pointer; }
      .crumbs .ro { color: var(--yaac-muted); margin-left: 6px; }
      .revbar { left: 20px; right: 20px; transform: none; width: fit-content; margin: 0 auto; border-color: var(--yaac-accent);
        flex-wrap: wrap; row-gap: 2px; }
      .revbar button.txt { height: 26px; padding: 0 10px; font-size: 12px; }
      .nav .plan.del { color: var(--yaac-muted); }
      .nav { width: 210px; flex-shrink: 0; overflow: hidden; padding: 8px 6px 0; font-size: 13px;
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
      .nav .led.fallback { background: var(--yaac-warn); }
      .nav .led.type { border-radius: 2px; background: #5c6bc0; }
      .nav { display: flex; flex-direction: column; }
      .nav .navtree { flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 8px; scrollbar-width: thin; }
      .navsearch { position: relative; flex-shrink: 0; margin: 0 2px 6px; color: var(--yaac-muted); }
      .navsearch .icon { position: absolute; left: 9px; top: 50%; transform: translateY(-50%); }
      .navsearch input { width: 100%; box-sizing: border-box; height: 30px; padding: 0 10px 0 30px; border-radius: 9px;
        border: 1px solid transparent; background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
      .navsearch input:focus { border-color: var(--yaac-accent); background: var(--yaac-surface); }
      .navnone { padding: 8px; color: var(--yaac-muted); }
      .nav details.drop > summary, .nav .newgroup.drop { outline: 2px dashed var(--yaac-accent); outline-offset: -2px; border-radius: 6px;
        background: color-mix(in srgb, var(--yaac-accent) 10%, transparent); }
      .nav .plan.dragging { opacity: 0.45; }
      .nav .newgroup { margin: 6px 2px; padding: 8px; border: 1px dashed var(--yaac-border); border-radius: 8px; color: var(--yaac-muted);
        font-size: 12px; text-align: center; }
      .nav input.ren { flex: 1; min-width: 0; height: 22px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-accent);
        background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; text-transform: none; letter-spacing: 0; outline: none; }
      .ctxback { position: fixed; inset: 0; z-index: 40; }
      .ctxmenu { position: fixed; z-index: 41; min-width: 190px; padding: 4px; border-radius: 10px; background: var(--yaac-surface);
        box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); display: flex; flex-direction: column; font-size: 13px; }
      .ctxmenu button { all: unset; box-sizing: border-box; padding: 7px 12px; border-radius: 7px; cursor: pointer; white-space: nowrap; }
      .ctxmenu button:hover:not([disabled]), .ctxmenu button:focus-visible { background: var(--yaac-surface-hover); }
      .ctxmenu button[disabled] { opacity: 0.4; cursor: default; }
      .ctxmenu button.danger { color: var(--yaac-error); }
      .ctxmenu hr { border: 0; border-top: 1px solid var(--yaac-border); margin: 4px 6px; }
      .ctxmenu .ctxhead { padding: 5px 12px 3px; font-size: 11px; color: var(--yaac-muted); text-transform: uppercase; letter-spacing: 0.04em; }
      .warnmenu { width: min(420px, calc(100vw - 16px)); max-height: calc(100dvh - 120px); overflow-y: auto; }
      .warnmenu button { white-space: normal; min-height: 36px; line-height: 1.35; }
      .chip.warncount { cursor: pointer; font: inherit; border: 0; color: var(--yaac-warn); min-width: 28px; justify-content: center; }
      .chip.warncount:hover { filter: brightness(1.15); }
      .ctxmenu button.cur { font-weight: 600; }
      .nav .sheet { padding: 3px 8px 3px 26px; border-radius: 6px; cursor: pointer; color: var(--yaac-muted); }
      .nav .sheet:hover { background: var(--yaac-surface-2); }
      .nav .sheet.on { color: var(--yaac-accent); font-weight: 600; }
      .nav .sheet.off, .tab.off { opacity: 0.55; text-decoration: line-through; }
      .offb { display: inline-block; margin-left: 4px; padding: 0 5px; border-radius: 5px; font-size: 10px; font-weight: 700; line-height: 15px;
        text-transform: uppercase; text-decoration: none; background: var(--yaac-muted); color: var(--yaac-surface); }
      .sheetoff { left: 20px; right: 20px; transform: none; width: fit-content; max-width: calc(100% - 40px); margin: 0 auto;
        white-space: normal; border-color: var(--yaac-muted); }
      .sheetoff .offb { margin-left: 0; flex-shrink: 0; }
      .sheetoff button.txt { height: 26px; padding: 0 10px; font-size: 12px; flex-shrink: 0; }
      .tabs { display: flex; align-items: center; gap: 2px; height: 34px; padding: 0 8px; flex-shrink: 0; overflow-x: auto;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); font-size: 13px; }
      .loadbar { margin-left: auto; padding-left: 12px; display: flex; align-items: baseline; gap: 4px; flex-shrink: 0;
        white-space: nowrap; font-size: 11px; color: var(--yaac-muted); font-variant-numeric: tabular-nums; cursor: default; }
      .loadbar .lp { margin-right: 6px; }
      .loadbar.warn { color: var(--yaac-warn); }
      .loadbar.alarm { color: var(--yaac-error); font-weight: 600; }
      .tab { display: flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border-radius: 7px; cursor: pointer;
        white-space: nowrap; color: var(--yaac-muted); user-select: none; }
      @media (max-width: 640px) { .loadbar .lbl { display: none; } .loadbar { padding-left: 6px; } .loadbar .lp::after { content: " ·"; } }
      .tab:hover { background: var(--yaac-surface-2); }
      .tab.on { background: var(--yaac-surface-2); color: var(--yaac-text); font-weight: 600; }
      .tab.drop { outline: 2px dashed var(--yaac-accent); }
      .tab .n { font-size: 11px; opacity: 0.6; }
      .tab .tb { padding: 0 3px; border-radius: 4px; opacity: 0.6; }
      .tab .tb:hover { opacity: 1; background: var(--yaac-surface); }
      .tab .tb.del { margin-left: 8px; }
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      /* --- phones and small windows (layout attribute from the panel width) --- */
      .toolbar { box-sizing: border-box; flex-wrap: wrap; height: auto; min-height: calc(56px + var(--yaac-sat)); row-gap: 6px;
        padding-top: calc(var(--yaac-sat) + 6px); padding-bottom: 6px; padding-right: calc(12px + var(--yaac-sar)); }
      :host([narrow]) .toolbar { padding-left: calc(12px + var(--yaac-sal)); }
      .sab-probe { position: absolute; width: 0; height: var(--yaac-sab); visibility: hidden; pointer-events: none; }
      .work { padding-bottom: var(--yaac-sab); padding-right: var(--yaac-sar); background: var(--yaac-surface); }
      :host([narrow]) .nav:not(.drawer) { padding-left: calc(6px + var(--yaac-sal)); }
      ha-menu-button { color: var(--yaac-text); margin: 0 -4px 0 -8px; }
      .hamenu { color: var(--yaac-text); }
      .lock.on { color: var(--yaac-accent); background: color-mix(in srgb, var(--yaac-accent) 14%, transparent); }
      .break { display: none; }
      .tools { min-width: 230px; overflow-y: auto; }
      :host(:not([layout="full"])) .toolbar > * { flex-shrink: 0; }
      :host(:not([layout="full"])) .toolbar > .select { flex: 0 1 260px; min-width: 96px; }
      :host(:not([layout="full"])) .toolbar select { width: 100%; max-width: none; text-overflow: ellipsis; }
      :host(:not([layout="full"])) .brand span:last-child, :host(:not([layout="full"])) .mode .label,
      :host(:not([layout="full"])) .beta, :host(:not([layout="full"])) .count { display: none; }
      :host([layout="phone"]) .toolbar { column-gap: 6px;
        padding: calc(6px + var(--yaac-sat)) calc(8px + var(--yaac-sar)) 6px 8px; }
      :host([layout="phone"][narrow]) .toolbar { padding-left: calc(8px + var(--yaac-sal)); }
      :host([layout="phone"]) .toolbar > .select { flex: 1 1 0; }
      :host([layout="phone"]) .break { display: block; flex-basis: 100%; height: 0; }
      :host([layout="phone"]) .brand, :host([layout="phone"]) .label { display: none; }
      :host([layout="phone"]) .chip.status .txt { display: none; }
      :host([layout="phone"]) .chip { padding: 0 9px; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
      :host([layout="phone"]) button.primary { padding: 0 10px; }
      :host([short]) .toolbar { min-height: calc(48px + var(--yaac-sat)); padding-top: calc(var(--yaac-sat) + 3px); padding-bottom: 3px; row-gap: 3px; }
      :host([short]) .tabs { height: 30px; }
      :host([drawers]) .brand { display: none; }
      .scrim { position: absolute; inset: 0; z-index: 20; background: rgba(0, 0, 0, 0.35); animation: fade 0.15s ease-out; }
      @keyframes fade { from { opacity: 0; } }
      .nav.drawer, yaac-library.drawer { position: absolute; top: 0; bottom: 0; z-index: 21; width: min(320px, 86%); box-sizing: border-box;
        box-shadow: 0 12px 40px var(--yaac-shadow); padding-bottom: calc(8px + var(--yaac-sab)); }
      .nav.drawer { left: 0; padding-left: calc(6px + var(--yaac-sal)); animation: from-left 0.18s ease-out; }
      yaac-library.drawer { right: 0; border-left: 1px solid var(--yaac-border); padding-right: var(--yaac-sar); animation: from-right 0.18s ease-out; }
      @keyframes from-left { from { transform: translateX(-100%); } }
      @keyframes from-right { from { transform: translateX(100%); } }
      .nav.drawer .plan, .nav.drawer .sheet { padding-top: 10px; padding-bottom: 10px; }
      .nav.drawer .navbtn { height: 36px; min-width: 36px; }
      :host([layout="phone"]) .sim-bar { gap: 2px; padding: 4px 6px; }
      :host([layout="phone"]) .trend { min-height: 140px; }
      :host([layout="phone"]) .toast { max-width: 90%; }
      :host([drawers]) .tabs { padding-left: calc(8px + var(--yaac-sal)); }
      @media (pointer: coarse) {
        select, input { font-size: 16px; }
        .tabs { height: 42px; }
        .tab { height: 34px; }
        .sim-bar button, .trend-bar button { min-height: 32px; }
        .ctxmenu button { padding: 11px 14px; font-size: 14px; }
      }
    `
];
let rt = rl;
dt([
  j({ attribute: !1 })
], rt.prototype, "hass");
dt([
  j({ type: Boolean, reflect: !0 })
], rt.prototype, "narrow");
dt([
  j({ attribute: !1 })
], rt.prototype, "api");
dt([
  D()
], rt.prototype, "catalog");
dt([
  D()
], rt.prototype, "codePolicy");
dt([
  D()
], rt.prototype, "plans");
dt([
  D()
], rt.prototype, "editor");
dt([
  D()
], rt.prototype, "message");
dt([
  D()
], rt.prototype, "messageKind");
dt([
  D()
], rt.prototype, "dialog");
dt([
  D()
], rt.prototype, "revView");
dt([
  D()
], rt.prototype, "deleted");
dt([
  j({ attribute: !1 })
], rt.prototype, "themeMode");
dt([
  D()
], rt.prototype, "live");
dt([
  D()
], rt.prototype, "liveVersion");
dt([
  D()
], rt.prototype, "backtest");
dt([
  D()
], rt.prototype, "sim");
dt([
  D()
], rt.prototype, "simStart");
dt([
  D()
], rt.prototype, "starting");
dt([
  D()
], rt.prototype, "btLimit");
dt([
  D()
], rt.prototype, "btScenario");
dt([
  D()
], rt.prototype, "navOpen");
dt([
  D()
], rt.prototype, "layout");
dt([
  D()
], rt.prototype, "navDrawer");
dt([
  D()
], rt.prototype, "navFilter");
dt([
  D()
], rt.prototype, "libDrawer");
dt([
  D()
], rt.prototype, "toolMenu");
dt([
  D()
], rt.prototype, "locked");
dt([
  D()
], rt.prototype, "dropSheet");
dt([
  D()
], rt.prototype, "navCtx");
dt([
  D()
], rt.prototype, "warnCtx");
dt([
  D()
], rt.prototype, "refCtx");
dt([
  D()
], rt.prototype, "renaming");
dt([
  D()
], rt.prototype, "dragPlan");
dt([
  D()
], rt.prototype, "haLog");
dt([
  D()
], rt.prototype, "logOpen");
dt([
  D()
], rt.prototype, "logTab");
dt([
  D()
], rt.prototype, "evFilter");
dt([
  D()
], rt.prototype, "evVersion");
dt([
  D()
], rt.prototype, "logSeen");
dt([
  D()
], rt.prototype, "dropGroup");
dt([
  D()
], rt.prototype, "snippets");
dt([
  D()
], rt.prototype, "typeEdit");
dt([
  D()
], rt.prototype, "drill");
dt([
  Yp("yaac-canvas")
], rt.prototype, "canvas");
Ft("yaac-panel", rt);
export {
  rt as YaacPanel
};
