import { t as l, j as af, A as _, c as Me, E as dr, w as j, i as zt, a as It, b as m, e as ae, n as D, r as I, d as $t, l as rf, s as lf, f as ec, g as _a } from "./yaac-i18n-D001f0y5.js";
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const cf = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function df(n, t) {
  return (e, s, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(n)) ?? null;
    };
    return cf(e, s, { get() {
      return o(this);
    } });
  };
}
const hf = { text: "", group: "", feature: "", onlyFree: !1, onlyRunning: !1 }, pf = {
  shading: ["move", "position", "auto", "shade_now", "shade_off", "lock", "wind", "frost", "rain"],
  heating: ["offset", "force", "reset"]
}, uf = (n) => n || "shading";
function Zi(n) {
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
function ff(n) {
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
const me = (n) => `${n.plan}/${n.block}`;
function Qi(n) {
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
    const r = me(a);
    i.has(r) || (i.add(r), s.push({ plan: a.plan, block: a.block }));
  }
  return s;
}
function mf(n) {
  return JSON.stringify(n.map((t) => ({ plan: t.plan, block: t.block })));
}
function yf(n, t) {
  const e = n.map((i) => ({ ...i, key: me(i), missing: !1 })), s = new Set(e.map((i) => i.key));
  for (const i of t) {
    const o = me(i);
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
const Ur = (n) => n.room || n.plan_name;
function gf(n, t) {
  const e = t.text.toLowerCase().split(/\s+/).filter(Boolean);
  return n.filter((s) => {
    if (s.missing) return !0;
    const i = [s.name, Ur(s), s.plan_name, s.sheet_name, s.type, s.block].join(" ").toLowerCase();
    return !(!e.every((o) => i.includes(o)) || t.group && s.group !== t.group || t.feature && !s.features.includes(t.feature) || t.onlyFree && s.also_in.length || t.onlyRunning && s.state !== "ok");
  });
}
const sc = (n, t) => {
  switch (t) {
    case "room":
      return Ur(n);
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
function bf(n, t, e = !1) {
  const s = (i, o) => i.localeCompare(o, void 0, { numeric: !0, sensitivity: "base" });
  return [...n].sort((i, o) => i.missing !== o.missing ? i.missing ? -1 : 1 : s(sc(i, t), sc(o, t)) * (e ? -1 : 1) || s(i.name, o.name) || s(i.key, o.key));
}
function vf(n, t, e) {
  const s = n.filter((i) => t.has(i.key) && !i.missing);
  return e.map((i) => ({
    feature: i,
    have: s.filter((o) => o.features.includes(i)).length,
    total: s.length
  }));
}
function nc(n, t, e) {
  const s = new Set(t.filter((o) => !o.missing).map((o) => o.key)), i = n.filter((o) => !s.has(me(o)));
  return e ? [...i, ...t.filter((o) => !o.missing).map((o) => ({ plan: o.plan, block: o.block }))] : i;
}
function xf(n, t) {
  return n.some((s) => me(s) === t.key) ? n.filter((s) => me(s) !== t.key) : [...n, { plan: t.plan, block: t.block }];
}
function $f(n, t) {
  const e = new Set(n.map(me)), s = t.filter((a) => !a.missing), i = s.filter((a) => !e.has(a.key)), o = new Set(s.filter((a) => e.has(a.key)).map((a) => a.key));
  return [...n.filter((a) => !o.has(me(a))), ...i.map((a) => ({ plan: a.plan, block: a.block }))];
}
function wf(n, t) {
  const e = new Set(t.filter((s) => s.missing).map((s) => s.key));
  return n.filter((s) => !e.has(me(s)));
}
function ic(n, t) {
  const e = new Set(n.map(me)), s = new Set(t.map(me));
  return { added: t.filter((i) => !e.has(me(i))), removed: n.filter((i) => !s.has(me(i))) };
}
function kf(n) {
  return [...new Set(n.map((t) => t.group).filter(Boolean))].sort((t, e) => t.localeCompare(e));
}
function Mf(n) {
  return n.map((t) => {
    const e = Object.entries(t.states).filter(([, i]) => i).map(([i]) => Ef(i)), s = t.running ? e.length ? e.join(", ") : l("no state active") : l("not running");
    return `${t.name}: ${s}`;
  });
}
function Sf(n) {
  const t = n.find((e) => e.running) ?? n[0];
  return t ? { plan: t.plan, block: t.block, sheet: t.sheet, name: t.name } : null;
}
const _f = (n) => n.some((t) => t.running && Object.values(t.states).some(Boolean));
function Ef(n) {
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
const oc = "yaac-undo:", Of = 720 * 3600 * 1e3, Tf = 6e5, Af = 20, Cf = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Lo = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
function Ei(n) {
  return Array.isArray(n) ? `[${n.map(Ei).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Ei(n[t])}`).join(",")}}` : JSON.stringify(n);
}
function Nf(n) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < n.length; s++) {
    const i = n.charCodeAt(s);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function hr(n) {
  return Object.fromEntries(Object.entries(n).filter(([t]) => !Cf.has(t)));
}
function Lh(n) {
  const t = Object.fromEntries(n.blocks.map((s) => [s.id, s])), e = Object.fromEntries(n.wires.map((s) => [Lo(s), s]));
  return Nf(Ei({ f: hr(n), b: t, w: e }));
}
function Ea(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)])) {
    const i = n[s] === void 0 ? null : n[s], o = t[s] === void 0 ? null : t[s];
    Ei(i) !== Ei(o) && (e[s] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Pf(n, t) {
  const e = {}, s = Ea(Object.fromEntries(n.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = Ea(Object.fromEntries(n.wires.map((a) => [Lo(a), a])), Object.fromEntries(t.wires.map((a) => [Lo(a), a]))), o = Ea(hr(n), hr(t));
  return s && (e.b = s), i && (e.w = i), o && (e.f = o), e;
}
function ac(n, t, e) {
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
  s(n.blocks, (o) => o.id, t.b), s(n.wires, Lo, t.w);
  const i = n;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class Lf {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    ac(t.plan, this.step.d, 1);
  }
  undo(t) {
    ac(t.plan, this.step.d, 0);
  }
}
class If {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return oc + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((i) => i.h).lastIndexOf(Lh(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let i = t.filter((r) => s - r.t < Of).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > Tf; ) {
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
  prune(t = Af) {
    var s;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(oc)) || o === this.key))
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
const Rf = { CHILD: 2 }, Wr = (n) => (...t) => ({ _$litDirective$: n, values: t });
let Vr = class {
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
const { I: Df } = af, rc = (n) => n, lc = () => document.createComment(""), di = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(lc(), i), r = s.insertBefore(lc(), i);
    e = new Df(a, r, n, n.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== n;
    if (c) {
      let d;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (d = n._$AU) !== r._$AU && e._$AP(d);
    }
    if (a !== i || c) {
      let d = e._$AA;
      for (; d !== a; ) {
        const h = rc(d).nextSibling;
        rc(s).insertBefore(d, i), d = h;
      }
    }
  }
  return e;
}, Zs = (n, t, e = n) => (n._$AI(t, e), n), jf = {}, Ih = (n, t = jf) => n._$AH = t, zf = (n) => n._$AH, Oa = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Bf = Wr(class extends Vr {
  constructor() {
    super(...arguments), this.key = _;
  }
  render(n, t) {
    return this.key = n, t;
  }
  update(n, [t, e]) {
    return t !== this.key && (Ih(n), this.key = t), e;
  }
}), Ff = "LIGHT_SCENE_MGR", Rh = ["base", "auto", "manual", "time"], Dh = ["present", "sleep", "guests", "away", "vacation"], cc = 15, jh = { manual: 50, auto: 20, time: 10 }, Hf = 1e3, Uf = 2e4, zh = 20, Wf = Object.fromEntries(Dh.map((n) => [n, 0])), ds = (n) => typeof n == "object" && n !== null && !Array.isArray(n), Vt = (n) => typeof n == "number" && Number.isFinite(n), Ds = (n) => structuredClone(n), Kt = (n) => !!n && Array.isArray(n.curve);
function Vf(n, t) {
  const e = typeof n == "string" ? Io(n) : n, s = typeof t == "string" ? Io(t) : t;
  return e === void 0 || e === "" || typeof n == "string" && !n.trim() ? { scenes: [], auto_scene: dc(s) } : !Array.isArray(e) || !e.every(ds) || s !== void 0 && s !== "" && !ds(s) ? null : { scenes: e.map((o) => {
    const a = Ds(o);
    return ds(a.lamps) || (a.lamps = {}), a;
  }), auto_scene: dc(s) };
}
function dc(n) {
  const t = { ...Wf };
  if (ds(n))
    for (const [e, s] of Object.entries(n)) typeof s == "number" && Number.isInteger(s) && (t[e] = s);
  return t;
}
function Io(n) {
  try {
    return n.trim() ? JSON.parse(n) : void 0;
  } catch {
    return null;
  }
}
function hc(n) {
  return JSON.stringify(n.scenes);
}
function pc(n) {
  return JSON.stringify(n.auto_scene);
}
function uc(n, t) {
  const e = n.lamps[t];
  return e ? Kt(e) ? "curve" : e.bri === 0 ? "off" : "level" : "none";
}
const Kf = { bri: 60, ct: 2700 }, qf = [
  { t: 0, bri: 60, ct: 2700 },
  { t: 60, bri: 10, ct: 2e3 }
], oe = (n, t, e) => {
  const s = Ds(n), i = s.scenes.find((o) => o.id === t);
  return i && e(i), s;
};
function Gf(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = i.lamps[e];
    if (s === "none")
      delete i.lamps[e];
    else if (s === "off") {
      const a = o && !Kt(o) ? o.down_s : void 0, r = a === void 0 ? { bri: 0 } : { bri: 0, down_s: a };
      o && !Kt(o) && o.yield === !0 && (r.yield = !0), i.lamps[e] = r;
    } else if (i.kind === "time" || s === "curve")
      i.lamps[e] = Kt(o) ? o : { curve: Ds(qf) };
    else if (o && !Kt(o) && o.bri > 0)
      i.lamps[e] = o;
    else {
      const a = { ...Ds(Kf) };
      o && !Kt(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s), o.yield === !0 && (a.yield = !0)), i.lamps[e] = a;
    }
  });
}
const Fi = (n, t) => {
  const e = n.lamps[t];
  return e && !Kt(e) ? e : null;
}, Hi = (n, t, e) => Math.min(e, Math.max(t, n));
function fc(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = Fi(i, e);
    o && Vt(s) && (o.bri = Math.round(Hi(s, 0, 100)));
  });
}
function Xf(n) {
  if (!n) return "none";
  const t = Kt(n) ? n.curve[0] ?? {} : n;
  return t.ct !== void 0 ? "ct" : t.hs !== void 0 ? "hs" : t.rgb !== void 0 ? "rgb" : "none";
}
function Jf(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = Fi(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, s === "ct" ? o.ct = 2700 : s === "hs" ? o.hs = [30, 60] : s === "rgb" && (o.rgb = [255, 255, 255]));
  });
}
function hi(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = Fi(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, Object.assign(o, s));
  });
}
function Yf(n, t, e, s, i) {
  return oe(n, t, (o) => {
    const a = Fi(o, e);
    a && (i === null || !Number.isFinite(i) ? delete a[s] : a[s] = Math.max(0, i));
  });
}
function Zf(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = Fi(i, e);
    o && (s ? o.yield = !0 : delete o.yield);
  });
}
function Qf(n) {
  return n.curve.map((t) => `${t.t}:${t.bri ?? "now"}`).join("; ");
}
function tm(n, t) {
  const e = [];
  for (const s of t.split(";").map((i) => i.trim()).filter(Boolean)) {
    const i = s.indexOf(":"), o = Number(s.slice(0, i).trim().replace(",", ".")), a = s.slice(i + 1).trim(), r = Number(a.replace(",", "."));
    if (i >= 0 && Number.isFinite(o) && a.toLowerCase() === "now") {
      e.push({ t: o, bri: null });
      continue;
    }
    if (i < 0 || !Number.isFinite(o) || !Number.isFinite(r)) return n;
    e.push({ t: o, bri: Math.round(Hi(r, 0, 100)) });
  }
  return e.length < 2 || e.length > zh ? n : (e.sort((s, i) => s.t - i.t), e.forEach((s, i) => {
    s.bri === null && i > 0 && (s.bri = 50);
    const o = n.curve.find((a) => a.t === s.t) ?? n.curve[i];
    s.bri !== null && ((o == null ? void 0 : o.ct) !== void 0 ? s.ct = o.ct : (o == null ? void 0 : o.hs) !== void 0 ? s.hs = [...o.hs] : (o == null ? void 0 : o.rgb) !== void 0 && (s.rgb = [...o.rgb]));
  }), { curve: e });
}
function em(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = i.lamps[e];
    Kt(o) && (i.lamps[e] = tm(o, s));
  });
}
function sm(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = i.lamps[e];
    if (Kt(o))
      for (const a of o.curve)
        delete a.ct, delete a.hs, delete a.rgb, s !== null && Number.isFinite(s) && (a.ct = s);
  });
}
function nm(n) {
  return n ? n.ct !== void 0 ? "ct" : n.hs !== void 0 ? "hs" : n.rgb !== void 0 ? "rgb" : "none" : "none";
}
const ua = (n, t, e) => {
  const s = n.lamps[t];
  return Kt(s) ? s.curve[e] ?? null : null;
};
function mc(n, t, e, s, i) {
  return oe(n, t, (o) => {
    const a = ua(o, e, s);
    a && (i.t !== void 0 && Vt(i.t) && (a.t = i.t), i.bri !== void 0 && Vt(i.bri) && (a.bri = Math.round(Hi(i.bri, 0, 100))));
  });
}
function im(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = ua(i, e, 0);
    o && (s ? (o.bri = null, delete o.ct, delete o.hs, delete o.rgb) : o.bri === null && (o.bri = 50));
  });
}
function om(n, t, e, s, i) {
  return oe(n, t, (o) => {
    const a = ua(o, e, s);
    !a || a.bri === null || (delete a.ct, delete a.hs, delete a.rgb, i === "ct" ? a.ct = 2700 : i === "hs" ? a.hs = [30, 60] : i === "rgb" && (a.rgb = [255, 255, 255]));
  });
}
function to(n, t, e, s, i) {
  return oe(n, t, (o) => {
    const a = ua(o, e, s);
    a && (delete a.ct, delete a.hs, delete a.rgb, Object.assign(a, i));
  });
}
function am(n) {
  return n.scenes.reduce((t, e) => Vt(e.id) ? Math.max(t, e.id) : t, 0) + 1;
}
function rm(n, t = "manual", e = "") {
  const s = Ds(n), i = am(n);
  return s.scenes.push({ id: i, name: e || l("Scene {n}", { n: i }), kind: t, lamps: {} }), s;
}
function lm(n, t) {
  const e = Ds(n);
  e.scenes = e.scenes.filter((s) => s.id !== t);
  for (const s of Object.keys(e.auto_scene)) e.auto_scene[s] === t && (e.auto_scene[s] = 0);
  return e;
}
function cm(n, t, e) {
  return oe(n, t, (s) => {
    s.name = e;
  });
}
function yc(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.scenes.length || s < 0 || s >= n.scenes.length) return n;
  const i = Ds(n);
  return [i.scenes[t], i.scenes[s]] = [i.scenes[s], i.scenes[t]], i;
}
function dm(n, t, e) {
  const s = oe(n, t, (i) => {
    const o = i.kind;
    if (i.kind = e, e === "time" && o !== "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (Kt(r)) continue;
        const { bri: c, ct: d, hs: h } = r, p = { t: 0, bri: c };
        d !== void 0 ? p.ct = d : h !== void 0 && (p.hs = h), i.lamps[a] = { curve: [p, { ...p, t: 60 }] };
      }
    else if (e !== "time" && o === "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (!Kt(r)) continue;
        const c = r.curve[0] ?? { bri: 60 }, d = { bri: c.bri ?? 50 };
        c.ct !== void 0 ? d.ct = c.ct : c.hs !== void 0 && (d.hs = c.hs), i.lamps[a] = d;
      }
    if (e !== "manual")
      for (const a of Object.values(i.lamps)) Kt(a) || delete a.yield;
  });
  if (e !== "auto")
    for (const i of Object.keys(s.auto_scene)) s.auto_scene[i] === t && (s.auto_scene[i] = 0);
  return s;
}
function hm(n, t, e) {
  return oe(n, t, (s) => {
    e === null || !Number.isFinite(e) || e === jh[s.kind] ? delete s.prio : s.prio = e;
  });
}
function pm(n, t, e) {
  const s = Ds(n);
  return s.auto_scene[t] = e, s;
}
const um = (n) => n.scenes.filter((t) => t.kind === "auto");
function fm(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  n.scenes.forEach((s, i) => {
    const o = l("Scene {n}", { n: i + 1 });
    if (!Number.isInteger(s.id) || s.id < 1 ? t.push(l("{where}: the id must be a whole number >= 1", { where: o })) : e.has(s.id) ? t.push(l("{where}: id {id} is used twice", { where: o, id: s.id })) : e.add(s.id), Rh.includes(s.kind) || t.push(l("{where}: unknown kind", { where: o })), s.prio !== void 0 && !Vt(s.prio) && t.push(l("{where}: the priority must be a number", { where: o })), s.kind !== "base")
      for (const [a, r] of Object.entries(s.lamps)) {
        const c = `${o} / ${a}`;
        Kt(r) ? t.push(...mm(c, r.curve)) : (t.push(...Bh(c, r)), s.kind === "manual" && r.yield === !0 && Vt(s.prio) && s.prio < cc && t.push(l("{where}: automation may override has no effect, the scene priority is below {prio}", { where: c, prio: cc })));
      }
  });
  for (const [s, i] of Object.entries(n.auto_scene)) {
    const o = n.scenes.find((a) => a.id === i);
    (!Number.isInteger(i) || i !== 0 && (!o || o.kind !== "auto")) && t.push(l("House mode {mode}: 0 or an automatic scene", { mode: s }));
  }
  return t;
}
const pr = (n) => Vt(n) && n >= 0 && n <= 100;
function Bh(n, t) {
  const e = [];
  pr(t.bri) || e.push(l("{where}: brightness must be 0..100", { where: n })), ["ct", "hs", "rgb"].filter((i) => t[i] !== void 0).length > 1 && e.push(l("{where}: one colour only", { where: n })), t.ct !== void 0 && !(Vt(t.ct) && t.ct >= Hf && t.ct <= Uf) && e.push(l("{where}: colour temperature must be 1000..20000 K", { where: n })), t.hs !== void 0 && !(Array.isArray(t.hs) && t.hs.length === 2 && Vt(t.hs[0]) && Vt(t.hs[1]) && t.hs[0] >= 0 && t.hs[0] <= 360 && t.hs[1] >= 0 && t.hs[1] <= 100) && e.push(l("{where}: hue 0..360 and saturation 0..100 expected", { where: n })), t.rgb !== void 0 && !(Array.isArray(t.rgb) && t.rgb.length === 3 && t.rgb.every((i) => Vt(i) && i >= 0 && i <= 255)) && e.push(l("{where}: red, green, blue 0..255 expected", { where: n }));
  for (const i of ["up_s", "down_s"]) t[i] !== void 0 && !(Vt(t[i]) && t[i] >= 0) && e.push(l("{where}: fade times must be >= 0", { where: n }));
  return t.cycle !== void 0 && (!Array.isArray(t.cycle) || t.cycle.length < 2 ? e.push(l("{where}: a colour cycle needs at least 2 colours", { where: n })) : t.cycle.some((i) => !i || typeof i != "object" || [i.ct, i.hs, i.rgb].filter((o) => o !== void 0).length !== 1 || i.bri !== void 0 && !pr(i.bri)) && e.push(l("{where}: every cycle colour needs exactly one of ct, hs, rgb (brightness 0..100)", { where: n }))), t.period_s !== void 0 && !(Vt(t.period_s) && t.period_s >= 5) && e.push(l("{where}: cycle period must be >= 5 s", { where: n })), t.yield !== void 0 && typeof t.yield != "boolean" && e.push(l("{where}: automation may override must be true or false", { where: n })), e;
}
function mm(n, t) {
  const e = [];
  return (t.length < 2 || t.length > zh) && e.push(l("{where}: a curve needs 2..20 points", { where: n })), t.forEach((s, i) => {
    if ((!Vt(s.t) || s.t < 0 || i > 0 && Vt(t[i - 1].t) && s.t <= t[i - 1].t) && e.push(l("{where}: curve minutes must rise from 0", { where: n })), s.bri === null) {
      i > 0 ? e.push(l("{where}: only the first point can start from the current level", { where: n })) : ["ct", "hs", "rgb"].some((o) => s[o] !== void 0) && e.push(l("{where}: a point that starts from the current level has no colour", { where: n }));
      return;
    }
    pr(s.bri) || e.push(l("{where}: brightness must be 0..100", { where: n })), ["ct", "hs", "rgb"].filter((o) => s[o] !== void 0).length > 1 && e.push(l("{where}: one colour only", { where: n })), e.push(...Bh(n, { bri: 50, ct: s.ct, hs: s.hs, rgb: s.rgb }).filter((o) => !o.includes("one colour")));
  }), [...new Set(e)];
}
function ym(n, t) {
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
function gm(n, t) {
  const e = [...n];
  for (const s of t.scenes)
    for (const i of Object.keys(s.lamps))
      e.some((o) => o.lamp === i) || e.push({ plan: "", block: "", lamp: i, entity: "", name: i, known: !1 });
  return e;
}
function gc(n) {
  const t = typeof n == "string" ? Io(n) : n;
  if (t === void 0 || t === "") return [];
  if (!Array.isArray(t)) return null;
  const e = [];
  for (const s of t) {
    if (!ds(s) || typeof s.plan != "string" || typeof s.block != "string") return null;
    e.push({ plan: s.plan, block: s.block });
  }
  return e;
}
function bm(n) {
  const t = typeof n == "string" ? Io(n) : n, e = ds(t) && ds(t.learned) ? t.learned : {}, s = {};
  for (const [i, o] of Object.entries(e))
    if (ds(o))
      for (const [a, r] of Object.entries(o)) ds(r) && Vt(r.bri) && ((s[i] ?? (s[i] = {}))[a] = r);
  return s;
}
function bc(n, t, e) {
  var s;
  return ((s = n[String(t)]) == null ? void 0 : s[e]) !== void 0;
}
function vm(n, t, e, s) {
  return { type: "yaac/scene_mgr/clear_learned", plan: n, block: t, ...e !== void 0 ? { scene: e } : {}, ...s ? { lamp: s } : {} };
}
function Ta(n) {
  if (!n) return "";
  if (Kt(n)) return l("Curve, {n} points", { n: n.curve.length });
  const t = `${Math.round(n.bri)} %`;
  return n.ct !== void 0 ? `${t} · ${Math.round(n.ct)} K` : n.hs !== void 0 ? `${t} · ${Math.round(n.hs[0])}°/${Math.round(n.hs[1])} %` : n.rgb !== void 0 ? `${t} · ${Oi(n.rgb)}` : t;
}
function Oi(n) {
  return "#" + n.map((t) => Math.round(Hi(t, 0, 255)).toString(16).padStart(2, "0")).join("");
}
function Aa(n) {
  if (!n) return null;
  const t = Kt(n) ? { ...n.curve[0] ?? { bri: 0 } } : n;
  return t.rgb ? Oi(t.rgb) : t.hs ? `hsl(${Math.round(t.hs[0])} ${Math.round(t.hs[1])}% 50%)` : t.ct !== void 0 ? Ti(t.ct) : null;
}
function Ti(n) {
  const t = Hi(n, 1e3, 2e4) / 100, e = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332), s = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755), i = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return Oi([e, s, i]);
}
function xm(n) {
  if (!n || n.state === "unavailable" || n.state === "unknown") return null;
  if (n.state === "off") return { bri: 0 };
  const t = n.attributes ?? {}, e = t.brightness, s = { bri: Vt(e) ? Math.max(1, Math.round(e / 255 * 100)) : 100 }, i = t.color_mode, o = t.color_temp_kelvin, a = t.hs_color, r = t.rgb_color;
  return i === "color_temp" && Vt(o) ? s.ct = Math.round(o) : (i === "hs" || i === "xy") && Array.isArray(a) && a.length === 2 && a.every(Vt) ? s.hs = [Math.round(a[0] * 10) / 10, Math.round(a[1] * 10) / 10] : Array.isArray(r) && r.length === 3 && r.every(Vt) ? s.rgb = [Math.round(r[0]), Math.round(r[1]), Math.round(r[2])] : Vt(o) && (s.ct = Math.round(o)), s;
}
function $m(n, t, e, s) {
  return oe(n, t, (i) => {
    const o = i.lamps[e], a = {};
    if (o && !Kt(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s), o.yield === !0 && (a.yield = !0)), i.kind === "time") {
      const r = { t: 0, bri: s.bri };
      s.ct !== void 0 ? r.ct = s.ct : s.hs !== void 0 && (r.hs = s.hs), i.lamps[e] = { curve: [r, { ...r, t: 60 }] };
    } else {
      const r = { bri: s.bri };
      s.ct !== void 0 && (r.ct = s.ct), s.hs !== void 0 && (r.hs = s.hs), s.rgb !== void 0 && (r.rgb = s.rgb), i.lamps[e] = { ...r, ...a };
    }
  });
}
class Hn extends Error {
  constructor(t, e, s = [], i) {
    super(e), this.code = t, this.errors = s, this.impact = i;
  }
}
class wm {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new Hn(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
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
    await this.ws(vm(t, e, s, i));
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
    if (!this.hass.connection) throw new Hn("unsupported", "no websocket connection");
    try {
      const s = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const i = s;
      throw new Hn(i.code ?? "unknown", i.message ?? String(s));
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
  debugIndex() {
    return this.ws({ type: "yaac/debug/index" });
  }
  debugGet(t, e, s, i) {
    return this.ws({ type: "yaac/debug/get", subject: t, lang: Me(), ...e !== void 0 ? { start: e } : {}, ...s !== void 0 ? { end: s } : {}, ...i ? { ports: i } : {} });
  }
  subscribeDebug(t, e) {
    return this.subscribe(e, { type: "yaac/debug/subscribe", subject: t, lang: Me() });
  }
  debugExport(t) {
    return this.ws({ type: "yaac/debug/export", subject: t, lang: Me() });
  }
  debugStats() {
    return this.ws({ type: "yaac/debug/stats" });
  }
  async debugClear(t) {
    await this.ws({ type: "yaac/debug/clear", ...t ? { subject: t } : {} });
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
const km = { id: "1", name: "Sheet 1" }, us = "General", Mm = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Fh = (n) => Mm.includes(n), Hh = (n) => n.startsWith("REF_OUT_"), Sm = (n) => Fh(n) && /_(TEXT|DATA)$/.test(n);
function le(n) {
  var t;
  return (t = n.sheets) != null && t.length ? n.sheets : [km];
}
function Ft(n, t) {
  const e = le(n);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
const cs = (n) => n.enabled !== !1;
function _m(n, t, e) {
  return n.map((s) => {
    if (s.id !== t) return s;
    const { enabled: i, ...o } = s;
    return e ? o : { ...o, enabled: !1 };
  });
}
function Em(n, t, e, s) {
  const i = s && e && le(n).length > 1;
  return { move: i, remove: i && !n.blocks.some((o) => Ft(n, o) === t) };
}
function Om(n) {
  const t = new Set(le(n).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function vc(n, t, e) {
  const s = new Map(n.blocks.map((i) => [i.id, t.has(i.id) ? e : Ft(n, i)]));
  return n.wires.filter((i) => s.get(i.from[0]) !== s.get(i.to[0]));
}
function Tm(n) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = ((s = i.group) == null ? void 0 : s.trim()) || us;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === us ? -1 : o === us ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class Sn {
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
class xc {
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
function Am(n) {
  const t = le(n);
  return n.blocks.filter((e) => Fh(e.type)).map((e) => {
    var i;
    const s = Ft(n, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Hh(e.type) ? "out" : "in",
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
function Uh(n, t) {
  return [...n.filter((e) => e.plan_id !== t.id), ...Am(t)];
}
function Wh(n, t) {
  const e = /* @__PURE__ */ new Map(), s = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of n) {
    if (i.plan_id !== t.id) continue;
    const o = n.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${s(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function Cm(n, t, e) {
  const s = Wh(n, t).get(e);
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
function Nm(n, t, e, s) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !Hh(i.type) || Sm(i.type) || !s ? [] : Uh(n, t).filter((o) => o.dir === "in" && o.name === s);
}
class Pm {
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
function Lm(n, t) {
  let e = 0;
  for (const s of t) {
    const i = n.blocks.find((o) => o.id === s.block_id && o.params.name === s.from);
    i && (i.params = { ...i.params, name: s.to }, e++);
  }
  return e;
}
function Im(n) {
  const t = n.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...n.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
const Ps = 24, Un = 16, Rm = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Dm = {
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
function fa(n) {
  return Dm[n];
}
const rn = "n_inputs";
function Vh(n, t = "") {
  return { id: n, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const pt = 10, P = 2 * pt, Se = 20, Ht = 20, ur = 80;
function _t(n, t = pt) {
  return Math.round(n / t) * t;
}
function Ro(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[rn];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function ve(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, Ro(n, t))) : n.inputs : {};
}
function re(n, t) {
  var e;
  return ((e = n == null ? void 0 : n.labels) == null ? void 0 : e[t]) ?? t;
}
function $c(n, t, e) {
  var i;
  const s = (i = n == null ? void 0 : n.port_desc) == null ? void 0 : i[t];
  return `${re(n, t)} (${e})${s ? `: ${s}` : ""}`;
}
const Kh = 14, ms = "NOTE", Pt = "FRAME", qh = 36;
function Wn(n) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: _t(Math.min(4e3, Math.max(80, t(n.width, 400))), pt),
    h: _t(Math.min(4e3, Math.max(60, t(n.height, 240))), pt)
  };
}
const Do = 10, jm = 14, zm = 6.4;
function Bm(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return _t(Math.min(800, Math.max(80, t)), pt);
}
function Gh(n = {}) {
  const t = typeof n.font_size == "number" ? n.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function Xh(n = 12) {
  return Math.round(jm * n / 12);
}
function Jh(n = 12) {
  return Do + Math.round(n * 0.85);
}
function Yh(n, t, e = 12) {
  return Zh(n, Math.max(4, Math.floor((t - 2 * Do) / (zm * e / 12))));
}
function Zh(n, t) {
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
function Qh(n, t) {
  const e = Bm(n), s = Gh(n), i = t ? Yh(t, e, s).length : 1;
  return { w: e, h: _t(i * Xh(s) + 2 * Do + (Jh(s) - Do - 10), pt) };
}
function ee(n, t = {}, e) {
  if (!n) return { w: ur, h: Se + Ht };
  if (n.box) return { w: n.box.w, h: n.box.h };
  if (n.type === ms) return Qh(t, e);
  if (n.type === Pt) return Wn(t);
  if (n.category === "ref" || n.category === "jump") return { w: 6 * pt, h: 2 * Ht };
  const s = ve(n, t), i = Math.max(Object.keys(s).length, Object.keys(n.outputs).length, 1), o = (h) => re(n, h).length, a = Math.max(0, ...Object.keys(s).map(o)) + Math.max(0, ...Object.keys(n.outputs).map(o)), r = fa(n.type) ? Ps + 8 : 0, c = n.labels ? n.symbol.length * 7 + 24 : 0;
  return { w: Math.max(ur, _t(Math.max(a * 7 + 30 + r, c), pt * 2)), h: Se + i * Ht + (n.variadic ? Kh : 0) };
}
function Kr(n) {
  const { w: t, h: e } = ee(n), s = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs).map((r) => re(n, r))), o = t - s(Object.keys(n.outputs).map((r) => re(n, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / Ps, (e - Se - 8) / Un));
  return { x: (i + o) / 2, y: (Se + e) / 2, scale: a };
}
const js = /^AREA_IN_/, zs = /^AREA_OUT_/;
function tp(n) {
  if (js.test(n.type) || zs.test(n.type)) return String(n.params.name ?? "");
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
const wc = 34, Ca = 6;
function ep(n) {
  if (!n) return [];
  const t = Zh(n, wc);
  if (t.length <= Ca) return t;
  const e = t[Ca - 1].slice(0, wc - 2);
  return [...t.slice(0, Ca - 1), `${e} …`];
}
function sp(n, t) {
  const e = tp(n), s = ep(n.comment), i = Math.max(e.length, ...s.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function te(n, t) {
  const { w: e, h: s } = ee(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: s };
}
function jt(n, t) {
  if (!t) return [];
  const { w: e } = ee(t, n.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: n.x + i.x, y: n.y + i.y }));
  const s = [];
  if (t.category === "ref" || t.category === "jump") {
    const i = n.y + Ht;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: n.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: n.x + e, y: i, dir: "out" });
    return s;
  }
  return Object.keys(ve(t, n.params)).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + Se + o * Ht + Ht / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + Se + o * Ht + Ht / 2, dir: "out" })
  ), s;
}
function np(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = _t((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
const fr = /* @__PURE__ */ new WeakMap();
function vi(n, t) {
  let [e, s] = [0, n.length];
  for (; e < s; ) {
    const i = e + s >> 1;
    n[i] <= t ? e = i + 1 : s = i;
  }
  return e;
}
function Fm(n, t) {
  let [e, s] = [0, n.length];
  for (; e < s; ) {
    const i = e + s >> 1;
    n[i] < t ? e = i + 1 : s = i;
  }
  return e;
}
function Na(n) {
  let t = fr.get(n);
  return t || fr.set(n, t = [...n.keys()].sort((e, s) => e - s)), t;
}
function _n(n, t) {
  const e = Math.round(t.c);
  let s = n.get(e);
  if (!s) {
    n.set(e, s = []);
    const i = fr.get(n);
    i && i.splice(vi(i, e), 0, e);
  }
  s.push(t);
}
const jo = Math.ceil(pt / 2) - 1;
function ip(n, t, e, s, i) {
  const o = Math.round(t);
  for (let a = -jo; a <= jo; a++) {
    const r = n.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < s - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function En(n, t, e, s, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -jo; r <= jo; r++) {
    const c = n.get(o + r);
    if (c)
      for (const d of c) {
        const h = Math.min(s, d.hi) - Math.max(e, d.lo);
        d.net !== i && h > -0.5 && (a += yr + Math.max(h, 0));
      }
  }
  return a;
}
function Pa(n, t, e, s, i) {
  return ip(n, t, Math.min(e, s), Math.max(e, s), i) ? rp : 0;
}
const op = 300, zo = 120, Hm = 60;
function ap(n, t) {
  if (n.type === Pt) return [];
  const { w: e, h: s } = ee(t, n.params, n.comment), [i, o] = Ks(n, t), a = [{ x: n.x, y: n.y, w: e, h: s, hit: op }];
  return i && a.push({ ...i, hit: zo }), o && a.push({ ...o, hit: zo / 2 }), a;
}
const Um = pt;
function Ks(n, t) {
  if (n.type === Pt || n.type === ms) return [void 0, void 0];
  const { w: e, h: s } = ee(t, n.params, n.comment), i = sp(n, e), o = Um;
  return [i.h > 8 ? { x: n.x - i.ext - o, y: n.y + s, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: n.x - o, y: n.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const On = 100;
class Wm {
  constructor(t) {
    this.xBands = /* @__PURE__ */ new Map(), this.yBands = /* @__PURE__ */ new Map(), this.rows = /* @__PURE__ */ new Map(), this.cols = /* @__PURE__ */ new Map();
    const e = t.filter((i) => i.hit === op).map((i) => ({ x: i.x - P, y: i.y - P, w: i.w + 2 * P, h: i.h + 2 * P, hit: Hm }));
    this.halos = new Set(e), this.list = [...t, ...e];
    const s = (i, o, a) => (i.get(o) ?? i.set(o, []).get(o)).push(a);
    for (const i of this.list) {
      for (let o = Math.floor(i.x / On); o <= Math.floor((i.x + i.w) / On); o++) s(this.xBands, o, i);
      for (let o = Math.floor(i.y / On); o <= Math.floor((i.y + i.h) / On); o++) s(this.yBands, o, i);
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
    return e || this.rows.set(t, e = this.strip((this.yBands.get(Math.floor(t / On)) ?? []).filter((s) => s.y + 0.5 < t && t < s.y + s.h - 0.5), !0)), e;
  }
  col(t) {
    let e = this.cols.get(t);
    return e || this.cols.set(t, e = this.strip((this.xBands.get(Math.floor(t / On)) ?? []).filter((s) => s.x + 0.5 < t && t < s.x + s.w - 0.5), !1)), e;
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
      e < o[a] - 0.5 && (!t.halo[a] || Math.min(s, o[a]) - Math.max(e, i[a]) > P + 0.5) && (d += t.hit[a]);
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
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / P) * P - P), o.add(Math.ceil((c.y + c.h) / P) * P + P));
    return [...o].sort((c, d) => Math.abs(c - (s + i) / 2) - Math.abs(d - (s + i) / 2)).slice(0, 12);
  }
}
const mr = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => n * P), rp = 1e3, kc = [...mr, ...[1, -1, 3, -3, 5, -5, 7, -7].map((n) => n * pt)], yr = 100, La = 30, Vm = 50, Km = 25, Mc = 80, eo = 40, qm = 10, Gm = 1, Xm = 1500, Jm = 4, $o = 2 * P, Ia = 20, Ym = 12, Zm = 40, Sc = 4, He = (n) => Math.abs(n % P) > 0.5 ? 1 : 0;
function Ra(n, t, e) {
  const s = [];
  for (let i = Math.ceil(n / pt) * pt; i <= t; i += pt) s.push(i);
  return s.sort((i, o) => He(i) - He(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function gr(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Qm(n, t, e, s = []) {
  const i = [];
  for (const [p, u] of t) {
    const f = u.filter((k) => n[k].y === void 0 && n[k].xa === void 0 && n[k].xb === void 0);
    if (!f.length) continue;
    const x = n[f[0]].a, y = f.map((k) => n[k].b.y), [v, g] = [Math.min(x.y, ...y), Math.max(x.y, ...y)];
    if (g - v < 0.5) continue;
    const b = f.map((k) => n[k].x).find((k) => k !== void 0), $ = Math.max(...f.map((k) => n[k].b.x)) - e / 2, O = Math.min(...f.map((k) => n[k].b.x)) - e / 2, w = x.x + e / 2, S = Math.max(w, ...s.filter((k) => k.hit >= zo && k.y < g && v < k.y + k.h && k.x + k.w > w && k.x + k.w < O).map((k) => k.x + k.w)), A = O - S >= 2 * P ? S : w;
    i.push({ net: p, lo: v, hi: g, minX: A, maxX: O, src: x.y, dst: y, manual: b !== void 0 && b <= $ ? b : void 0 });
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
    p.sort((A, k) => Math.min(...A.dst) - Math.min(...k.dst));
    const u = [];
    for (const A of p) {
      let k = 0, N = 1 / 0;
      for (let z = 0; z <= u.length; z++) {
        const K = u.slice(0, z).reduce((J, et) => J + d(et, A), 0) + u.slice(z).reduce((J, et) => J + d(A, et), 0);
        K < N && ([k, N] = [z, K]);
      }
      u.splice(k, 0, A);
    }
    const f = Math.min(...u.map((A) => A.maxX));
    let x = Math.min(...u.map((A) => A.minX));
    const [y, v] = [Math.min(...u.map((A) => A.lo)), Math.max(...u.map((A) => A.hi))], g = s.filter((A) => A.hit >= zo && A.y < v && y < A.y + A.h && A.x + A.w > x && A.x + A.w < f).map((A) => A.x + A.w), b = Math.max(x, ...g);
    f - b >= (u.length + 1) * P && (x = b);
    const [$, O] = [Math.ceil(x / P) * P, Math.floor(f / P) * P], w = $, S = [{ k: -1, x: $ - P }];
    u.forEach((A, k) => A.manual !== void 0 && S.push({ k, x: A.manual })), S.push({ k: u.length, x: O + P });
    for (let A = 0; A < S.length - 1; A++) {
      const [k, N] = [S[A], S[A + 1]], [z, K] = [Math.floor(k.x / P + 1 + 1e-6) * P, Math.ceil(N.x / P - 1 - 1e-6) * P], J = z + (N.k - k.k - 2) * P <= K;
      for (let et = k.k + 1; et < N.k; et++) {
        const nt = w + et * P;
        h.set(u[et].net, J ? Math.min(Math.max(nt, z + (et - k.k - 1) * P), K - (N.k - et - 1) * P) : nt);
      }
    }
    if (S.length === 2) {
      const A = [];
      u.forEach((k, N) => A.push(Math.max(h.get(k.net), k.minX > x ? (Math.floor(k.minX / P + 1e-6) + 1) * P : -1 / 0, N ? A[N - 1] + P : -1 / 0))), A[A.length - 1] <= O && u.forEach((k, N) => h.set(k.net, A[N]));
    }
  }
  return h;
}
function lp(n, t = 15, e = [], s, i = !1) {
  const o = new Wm(e), a = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), c = new Array(n.length), d = /* @__PURE__ */ new Map();
  n.forEach((L, C) => {
    !(s != null && s[C]) && gr(L.a, L.b, t) && (d.get(L.net) ?? d.set(L.net, []).get(L.net)).push(C);
  });
  const h = /* @__PURE__ */ new Map(), p = Wi + Ui - 1, u = (L, C, E) => L > C + 1 && L < E - 1, f = (L, C) => {
    let E = 0;
    for (let R = 1; R < C.length - 1; R++) {
      const V = C[R];
      for (const Z of [C[R - 1], C[R + 1]]) {
        if (Z.y !== V.y || Z.x === V.x) continue;
        const ut = Math.sign(Z.x - V.x);
        for (let mt = 1; mt <= p; mt++)
          for (const Ot of a.get(Math.round(V.x) + ut * mt) ?? []) Ot.net !== L && u(V.y, Ot.lo, Ot.hi) && E++;
      }
    }
    for (let R = 0; R < C.length - 1; R++) {
      const [V, Z] = [C[R], C[R + 1]];
      if (V.x !== Z.x) continue;
      const [ut, mt] = [Math.min(V.y, Z.y), Math.max(V.y, Z.y)];
      for (let Ot = -p; Ot <= p; Ot++)
        for (const Tt of h.get(Math.round(V.x) + Ot) ?? [])
          Tt.net !== L && Tt.s === Math.sign(V.x - Tt.x) && u(Tt.y, ut, mt) && E++;
    }
    return E * Km;
  }, x = (L, C) => {
    let E = 0;
    for (let R = 0; R < C.length - 1; R++) {
      const [V, Z] = [C[R], C[R + 1]], ut = V.y === Z.y, [mt, Ot, Tt] = ut ? [V.y, Math.min(V.x, Z.x), Math.max(V.x, Z.x)] : [V.x, Math.min(V.y, Z.y), Math.max(V.y, Z.y)], gt = ut ? a : r, wt = Na(gt);
      for (let At = vi(wt, Ot + 1); At < wt.length && wt[At] < Tt - 1; At++) {
        const St = gt.get(wt[At]);
        let Zt, Ct;
        for (const vt of St)
          vt.net === L || vt.net === Zt || !u(mt, vt.lo, vt.hi) || Ct != null && Ct.has(vt.net) || (Zt === void 0 ? Zt = vt.net : (Ct ?? (Ct = /* @__PURE__ */ new Set())).add(vt.net), E++);
      }
    }
    return E;
  }, y = (L, C, E) => {
    for (let R = 1; R < L.length - 1; R++) {
      const V = L[R];
      for (const Z of [L[R - 1], L[R + 1]])
        if (Z.y === V.y && Z.x !== V.x) {
          const ut = Math.round(V.x);
          (h.get(ut) ?? h.set(ut, []).get(ut)).push({ x: V.x, y: V.y, s: Math.sign(Z.x - V.x), net: C, w: E });
        }
    }
    for (let R = 0; R < L.length - 1; R++) {
      const [V, Z] = [L[R], L[R + 1]];
      V.x === Z.x ? _n(a, { c: V.x, lo: Math.min(V.y, Z.y), hi: Math.max(V.y, Z.y), net: C, w: E }) : _n(r, { c: V.y, lo: Math.min(V.x, Z.x), hi: Math.max(V.x, Z.x), net: C, w: E });
    }
  }, v = (L) => {
    for (const C of [a, r]) for (const [E, R] of C) R.some((V) => V.w === L) && C.set(E, R.filter((V) => V.w !== L));
    for (const [C, E] of h) E.some((R) => R.w === L) && h.set(C, E.filter((R) => R.w !== L));
  }, g = (L) => {
    for (const C of n)
      L !== void 0 && C.net !== L || (_n(r, { c: C.a.y, lo: C.a.x, hi: C.a.x + t / 2, net: C.net }), _n(r, { c: C.b.y, lo: C.b.x - t / 2, hi: C.b.x, net: C.net }));
  };
  g(), s == null || s.forEach((L, C) => {
    L && (c[C] = L, y(L, n[C].net));
  });
  const b = (L) => {
    for (const C of [a, r]) for (const [E, R] of C) C.set(E, R.filter((V) => V.net !== L));
    for (const [C, E] of h) h.set(C, E.filter((R) => R.net !== L));
    g(L);
  }, $ = [], O = [], w = (L, C) => {
    const [E, R] = [L.x, C.x];
    if (R < L.lo || R > L.hi || E < C.lo || E > C.hi) return !1;
    const V = L.crossings() + C.crossings();
    b(C.net);
    let Z = !1;
    return L.fits(R) && (L.place(R), C.fits(E) && (C.place(E), Z = L.crossings() + C.crossings() < V)), Z || (L.place(E), C.place(R)), Z;
  }, S = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Set();
  for (const [L, C] of d) {
    const E = n[C[0]].a;
    _n(S, { c: E.y, lo: E.x, hi: Math.min(...C.map((R) => n[R].b.x)), net: L });
    for (const R of C) _n(S, { c: n[R].b.y, lo: E.x, hi: n[R].b.x, net: L });
  }
  const k = (L, C, E, R) => {
    const [V, Z] = E < R ? [E, R] : [R, E];
    let ut = 0;
    for (const mt of S.get(Math.round(C)) ?? []) mt.net !== L && !A.has(mt.net) && mt.lo < Z - 0.5 && V < mt.hi - 0.5 && ut++;
    return ut * Vm;
  }, N = (L) => Math.min(...L.map((C) => n[C].b.x)) - n[L[0]].a.x, z = /* @__PURE__ */ new Map();
  for (const [L, C] of d) {
    const E = n[C[0]].a, R = C.map((mt) => n[mt].b.y), [V, Z] = [Math.min(E.y, ...R), Math.max(E.y, ...R)];
    let ut = 0;
    if (Z - V > 0.5)
      for (let mt = Math.ceil((E.x + t / 2 + 0.5) / P) * P; mt <= N(C) + E.x - t / 2 - 0.5; mt += P)
        o.v(mt, V, Z) + o.h(E.y, E.x, mt) + C.reduce((Ot, Tt) => Ot + o.h(n[Tt].b.y, mt, n[Tt].b.x), 0) === 0 && ut++;
    z.set(L, Z - V > 0.5 ? ut : 1 / 0);
  }
  const K = [...d].sort(([L, C], [E, R]) => N(C) - N(R) || z.get(L) - z.get(E)), J = Qm(n, d, t, e), et = /* @__PURE__ */ new Map();
  for (const [L, C] of n.entries()) {
    if (gr(C.a, C.b, t) || C.xb !== void 0 || s != null && s[L]) continue;
    const E = et.get(C.b.x) ?? et.set(C.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(C.b.x);
    [E.n, E.lo, E.hi] = [E.n + 1, Math.min(E.lo, C.a.y, C.b.y), Math.max(E.hi, C.a.y, C.b.y)];
  }
  const nt = (L, C, E) => [...et].some(([R, V]) => L < R && L > (Math.floor((R - t) / P) - Math.min(V.n, Jm)) * P + pt / 2 && V.lo < E && C < V.hi), ot = (L, C, E, R) => Pa(a, C, E, R, L) + o.v(C, E, R), Bt = (L, C, E, R) => En(r, C, Math.min(E, R), Math.max(E, R), L) + o.h(C, E, R) + k(L, C, E, R), Le = (L, C, E, R, V, Z, ut, mt) => {
    const Ot = R.map((St) => Bt(E, L.y, L.x, St)), Tt = V.map((St) => Bt(E, C.y, St, C.x)), gt = Math.min(...Ot), wt = Math.min(...Tt), At = new Array(V.length);
    for (const St of Z) {
      if (La + gt + wt >= ut.cost) break;
      let Zt = 1 / 0;
      for (let Ct = 0; Ct < V.length; Ct++) Zt = Math.min(Zt, At[Ct] = Tt[Ct] + ot(E, V[Ct], St, C.y));
      for (let Ct = 0; Ct < R.length; Ct++) {
        if (La + Ot[Ct] + Zt >= ut.cost) continue;
        const vt = R[Ct], Re = La + Ot[Ct] + ot(E, vt, L.y, St);
        if (!(Re + Zt >= ut.cost))
          for (let he = 0; he < V.length; he++) {
            const st = V[he];
            if (st <= vt || Re + At[he] >= ut.cost) continue;
            let M = Re + At[he] + (C.x - st < $o ? Ia : 0) + Bt(E, St, vt, st) + Mc * (He(St) + He(vt) + He(st));
            if (M >= ut.cost) continue;
            const T = [L, { x: vt, y: L.y }, { x: vt, y: St }, { x: st, y: St }, { x: st, y: C.y }, C];
            M += f(E, T), mt && M < ut.cost && (M += mt(T)), M < ut.cost && (ut = { cost: M, pts: T });
          }
      }
    }
    return ut;
  }, Dt = (L) => {
    const C = (E) => L.slice().sort((R, V) => He(R) - He(V) || E * (R - V)).slice(0, 6);
    return [C(1), C(-1)];
  }, xe = (L, C) => {
    const E = Math.round((L.y + C.y) / 2 / P) * P;
    return i ? [...mr.map((R) => E + R), ...o.around(L.x, C.x, L.y, C.y).slice(0, Sc)] : [...kc.map((R) => E + R), ...o.around(L.x, C.x, L.y, C.y)];
  };
  for (const [L, C] of K) {
    A.add(L);
    const E = n[C[0]].a, R = E.x + t / 2, V = C.filter((st) => n[st].y !== void 0 || n[st].xa !== void 0 || n[st].xb !== void 0);
    for (const st of V) {
      const { b: M, y: T, xa: W, xb: q } = n[st], [U, B] = Dt(Ra(R + 0.5, M.x - t / 2 - 0.5, E.x)), G = W !== void 0 ? [Math.max(W, R)] : U, it = q !== void 0 ? [Math.min(q, M.x - t / 2)] : B, X = _t((E.x + M.x) / 2), H = { cost: 1 / 0, pts: [E, { x: X, y: E.y }, { x: X, y: M.y }, M] };
      c[st] = nn(Le(E, M, L, G, it, T !== void 0 ? [T] : xe(E, M), H).pts), y(c[st], L);
    }
    const Z = C.filter((st) => !V.includes(st));
    if (!Z.length) continue;
    const ut = Math.min(...Z.map((st) => n[st].b.x)), mt = Z.map((st) => n[st].b.y), Ot = Math.min(E.y, ...mt), Tt = Math.max(E.y, ...mt), gt = ut - t / 2, wt = Z.map((st) => n[st].x).find((st) => st !== void 0), At = (st) => Z.map((M) => {
      const T = (q) => Math.floor((n[M].b.x - t / 2) / q) * q, W = st <= n[M].b.x - t / 2 ? st : Math.max(R, T(P) >= R ? T(P) : T(pt));
      return nn([E, { x: W, y: E.y }, { x: W, y: n[M].b.y }, n[M].b]);
    }), St = (st) => {
      At(st).forEach((M, T) => {
        c[Z[T]] = M, y(M, L);
      });
    }, Zt = Math.max(...Z.map((st) => n[st].b.x)) - t / 2;
    if (wt !== void 0 && wt <= Zt) {
      St(Math.max(wt, R));
      continue;
    }
    const Ct = _t((E.x + ut) / 2), vt = (st) => (ip(a, st, Ot, Tt, L) ? rp : 0) + En(r, E.y, E.x, st, L) + o.h(E.y, E.x, st) + o.v(st, Ot, Tt) + Z.reduce((M, T) => M + En(r, n[T].b.y, st, n[T].b.x, L) + o.h(n[T].b.y, st, n[T].b.x), 0), Re = () => {
      const st = wt !== void 0 ? gt : J.get(L) ?? Ct, M = Ra(R + 0.5, gt - 0.5, st).filter((B) => vt(B) === 0), T = M.filter((B) => At(B).every((G) => f(L, G) === 0)), W = /* @__PURE__ */ new Map(), q = (B) => {
        let G = W.get(B);
        return G === void 0 && W.set(B, G = U(B)), G;
      }, U = (B) => At(B).reduce((G, it) => G + 1e3 * x(L, it), 0) + Z.reduce((G, it) => G + k(L, n[it].b.y, B, n[it].b.x), 0) + k(L, E.y, E.x, B) + (nt(B, Ot, Tt) ? Xm : 0) + Z.reduce((G, it) => G + (n[it].b.x - B < $o ? Ia : 0), 0);
      return T.length ? T.reduce((B, G) => q(G) < q(B) ? G : B) : M[0];
    }, he = Re();
    if (he !== void 0) {
      St(he);
      const st = {
        net: L,
        x: he,
        lo: R,
        hi: gt,
        crossings: () => Z.reduce((M, T) => M + x(L, c[T]), 0),
        fits: (M) => vt(M) === 0 && At(M).every((T) => f(L, T) === 0),
        place: (M) => {
          b(L), St(M), st.x = M;
        },
        again: () => {
          const M = st.crossings();
          if (!M) return !1;
          const T = Re();
          return T === void 0 || At(T).reduce((W, q) => W + x(L, q), 0) >= M ? !1 : (st.place(T), !0);
        }
      };
      $.push(st);
      continue;
    }
    for (const st of Z) {
      const M = n[st].b, T = _t((E.x + M.x) / 2), W = Ra(R + 0.5, M.x - t / 2 - 0.5, T);
      let q = { cost: 1 / 0, pts: [E, { x: T, y: E.y }, { x: T, y: M.y }, M] };
      for (const U of W) {
        let B = Bt(L, E.y, E.x, U) + ot(L, U, E.y, M.y) + Bt(L, M.y, U, M.x);
        const G = [E, { x: U, y: E.y }, { x: U, y: M.y }, M];
        if (B < q.cost && (B += f(L, G)), B < q.cost && (q = { cost: B, pts: G }), B === 0) break;
      }
      if (q.cost > 0) {
        const [U, B] = Dt(W);
        if (q = Le(E, M, L, U, B, xe(E, M), q), q.cost >= yr && !i) {
          const G = [];
          for (let X = Math.ceil(Math.min(E.y, M.y) / P) * P; X <= Math.max(E.y, M.y); X += P) G.push(X);
          const it = W.filter((X) => !He(X));
          q = Le(E, M, L, it, it, G, q);
        }
      }
      if (c[st] = nn(q.pts), y(c[st], L, st), q.pts.length === 6) {
        const [U, B] = Dt(W);
        O.push(() => {
          const G = c[st], it = x(L, G);
          if (!it) return !1;
          v(st);
          const X = /* @__PURE__ */ new Map(), [H, tt] = [Math.min(...U), Math.max(...B)], Rt = /* @__PURE__ */ new Map(), qt = (bt, Gt, De) => {
            let Nt = Rt.get(bt);
            if (!Nt) {
              Nt = { ks: [], pre: [0] };
              const je = Na(a);
              for (let Jt = vi(je, H); Jt < je.length && je[Jt] < tt; Jt++) {
                const ri = /* @__PURE__ */ new Set();
                for (const Mn of a.get(je[Jt])) Mn.net !== L && u(bt, Mn.lo, Mn.hi) && ri.add(Mn.net);
                ri.size && (Nt.ks.push(je[Jt]), Nt.pre.push(Nt.pre[Nt.pre.length - 1] + ri.size));
              }
              Rt.set(bt, Nt);
            }
            const [Wt, Js] = [vi(Nt.ks, Gt + 1), Fm(Nt.ks, De - 1)];
            return Js > Wt ? Nt.pre[Js] - Nt.pre[Wt] : 0;
          }, Lt = (bt) => {
            let Gt = 0;
            for (let De = 0; De < bt.length - 1; De++) {
              const [Nt, Wt] = [bt[De], bt[De + 1]];
              if (Nt.y === Wt.y && Nt.x !== Wt.x && Math.min(Nt.x, Wt.x) >= H && Math.max(Nt.x, Wt.x) <= tt) {
                Gt += qt(Nt.y, Math.min(Nt.x, Wt.x), Math.max(Nt.x, Wt.x));
                continue;
              }
              const Js = `${Nt.x}|${Nt.y}|${Wt.x}|${Wt.y}`;
              let je = X.get(Js);
              je === void 0 && X.set(Js, je = x(L, [Nt, Wt])), Gt += je;
            }
            return Gt;
          }, kt = Le(E, M, L, U, B, xe(E, M), { cost: 1 / 0, pts: G }, (bt) => eo * Lt(bt)), yt = kt.cost < 1 / 0 ? Lt(kt.pts) : it;
          return yt < it && kt.cost - eo * yt < yr ? (c[st] = nn(kt.pts), y(c[st], L, st), !0) : (y(G, L, st), !1);
        });
      }
    }
  }
  for (let L = Zm, C = 0, E = !0; !i && C < 2 && E; C++) {
    E = !1;
    for (const R of O) L > 0 && (L--, E = R() || E);
  }
  let wn = 300;
  for (let L = 0; !i && L < 3; L++) {
    let C = !1;
    for (const E of $) C = E.again() || C;
    for (const E of $)
      for (const R of $)
        E !== R && wn > 0 && E.crossings() > 0 && R.crossings() > 0 && (wn--, w(E, R) && (C = !0));
    if (!C) break;
  }
  const Xi = [0, 1, 2, 3], Oe = [];
  let Xs = i ? 0 : Ym;
  const Ss = (L) => {
    const { a: C, b: E, net: R, y: V, xa: Z, xb: ut } = n[L], mt = np(C, E, t), Ot = Math.ceil(mt[1].x / P) * P, Tt = Math.floor(mt[3].x / P) * P, gt = Math.round(mt[2].y / P) * P, wt = /* @__PURE__ */ new Set();
    n.forEach((X, H) => {
      const tt = c[H];
      H !== L && tt && X.net === R && tt.length > 3 && tt[1].y === C.y && tt[2].x === tt[1].x && tt[1].x >= C.x + t / 2 && wt.add(tt[1].x);
    });
    const At = Z !== void 0 ? [Math.max(Z, C.x + t / 2)] : [.../* @__PURE__ */ new Set([...Xi.map((X) => Ot + X * P), ...wt])], St = ut !== void 0 ? [Math.min(ut, E.x - t / 2)] : Xi.map((X) => Tt - X * P), Zt = V !== void 0 ? [V] : i ? [...mr.map((X) => gt + X), ...o.around(Math.min(C.x, E.x) - t, Math.max(C.x, E.x) + t, C.y, E.y).slice(0, Sc)] : [...kc.map((X) => gt + X), ...o.around(Math.min(C.x, E.x) - t, Math.max(C.x, E.x) + t, C.y, E.y)], Ct = (X, H, tt) => [C, { x: X, y: C.y }, { x: X, y: tt }, { x: H, y: tt }, { x: H, y: E.y }, E];
    let vt = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: At[0], x2: St[0], y: Zt[0] };
    const Re = At.map((X) => En(r, C.y, C.x, X, R) + o.h(C.y, C.x, X)), he = St.map((X) => En(r, E.y, X, E.x, R) + o.h(E.y, X, E.x)), st = At.map((X) => x(R, [C, { x: X, y: C.y }])), M = St.map((X) => x(R, [{ x: X, y: E.y }, E])), T = /* @__PURE__ */ new Map(), W = (X) => {
      let H = T.get(X);
      return H || T.set(X, H = {
        up: At.map((tt) => Pa(a, tt, C.y, X, R) + o.v(tt, C.y, X)),
        down: St.map((tt) => Pa(a, tt, X, E.y, R) + o.v(tt, X, E.y)),
        cu: new Float64Array(At.length).fill(NaN),
        cd: new Float64Array(St.length).fill(NaN)
      }), H;
    }, [q, U] = [Math.min(...At, ...St), Math.max(...At, ...St)], B = /* @__PURE__ */ new Map(), G = (X, H, tt) => {
      let Rt = B.get(X);
      if (!Rt) {
        B.set(X, Rt = []);
        const yt = Na(a);
        for (let bt = vi(yt, q + 1); bt < yt.length && yt[bt] < U - 1; bt++) {
          const Gt = yt[bt], De = a.get(Gt), Nt = /* @__PURE__ */ new Set();
          for (const Wt of De)
            Wt.net !== R && !Nt.has(Wt.net) && u(X, Wt.lo, Wt.hi) && (Nt.add(Wt.net), Rt.push(Gt));
        }
      }
      const [qt, Lt] = [Math.min(H, tt), Math.max(H, tt)];
      let kt = 0;
      for (const yt of Rt) u(yt, qt, Lt) && kt++;
      return kt;
    }, it = (X) => {
      for (const H of X) {
        const tt = W(H);
        for (let Rt = 0; Rt < At.length; Rt++) {
          const qt = At[Rt];
          for (let Lt = 0; Lt < St.length; Lt++) {
            const kt = St[Lt], yt = Re[Rt] + tt.up[Rt] + En(r, H, Math.min(qt, kt), Math.max(qt, kt), R) + o.h(H, qt, kt) + tt.down[Lt] + he[Lt] + Mc * He(H);
            if (yt > vt.cost) continue;
            Number.isNaN(tt.cu[Rt]) && (tt.cu[Rt] = x(R, [{ x: qt, y: C.y }, { x: qt, y: H }])), Number.isNaN(tt.cd[Lt]) && (tt.cd[Lt] = x(R, [{ x: kt, y: H }, { x: kt, y: E.y }]));
            const bt = st[Rt] + tt.cu[Rt] + G(H, qt, kt) + tt.cd[Lt] + M[Lt];
            if (yt === vt.cost && eo * bt >= vt.rank) continue;
            const Gt = eo * bt + f(R, Ct(qt, kt, H)) + (wt.size && !wt.has(qt) ? qm : 0) + (kt === Tt ? Gm : 0) + (E.x - kt < $o ? Ia : 0);
            if ((yt < vt.cost || Gt < vt.rank) && (vt = { cost: yt, rank: Gt, n: bt, x1: qt, x2: kt, y: H }), yt === 0 && Gt === 0) return !0;
          }
        }
      }
      return !1;
    };
    if (!it(Zt) && V === void 0 && vt.n > 0 && Xs-- > 0) {
      const X = [];
      for (let H = Math.ceil((Math.min(C.y, E.y) + P) / P) * P; H <= Math.max(C.y, E.y) - P; H += P) Zt.includes(H) || X.push(H);
      it(X.sort((H, tt) => Math.abs(H - gt) - Math.abs(tt - gt)));
    }
    return c[L] = nn(Ct(vt.x1, vt.x2, vt.y)), y(c[L], R, L), Oe[L] = vt;
  }, Ze = [];
  n.forEach((L, C) => {
    c[C] || Ss(C).n > 0 && L.y === void 0 && L.xa === void 0 && L.xb === void 0 && Ze.push(C);
  });
  for (let L = 0, C = Ze.length > 0; !i && L < 2 && C; L++) {
    C = !1;
    for (const E of Ze) {
      const R = c[E];
      v(E), Ss(E), C || (C = R.length !== c[E].length || R.some((V, Z) => V.x !== c[E][Z].x || V.y !== c[E][Z].y));
    }
  }
  const Ie = (L, C) => {
    for (let E = 0; E < L.length - 1; E++)
      for (let R = 0; R < C.length - 1; R++) {
        const [V, Z, ut, mt] = L[E].y === L[E + 1].y ? [L[E], L[E + 1], C[R], C[R + 1]] : [C[R], C[R + 1], L[E], L[E + 1]];
        if (!(V.y !== Z.y || ut.x !== mt.x) && u(ut.x, Math.min(V.x, Z.x), Math.max(V.x, Z.x)) && u(V.y, Math.min(ut.y, mt.y), Math.max(ut.y, mt.y)))
          return !0;
      }
    return !1;
  };
  let kn = i ? 0 : 6;
  for (let L = 0; L < Ze.length; L++)
    for (let C = L + 1; C < Ze.length && kn > 0; C++) {
      const [E, R] = [Ze[L], Ze[C]];
      if (n[E].net === n[R].net || !Ie(c[E], c[R])) continue;
      kn--;
      const V = () => x(n[E].net, c[E]) + x(n[R].net, c[R]), [Z, ut, mt, Ot, Tt, gt] = [V(), Oe[E].cost + Oe[R].cost, c[E], c[R], Oe[E], Oe[R]];
      v(E), v(R), Ss(R), Ss(E), !(V() < Z && Oe[E].cost + Oe[R].cost <= ut) && ([Oe[E], Oe[R]] = [Tt, gt], v(E), v(R), c[E] = mt, c[R] = Ot, y(mt, n[E].net, E), y(Ot, n[R].net, R));
    }
  return { routes: c, junctions: ny(n.map((L) => L.net), c) };
}
function br(n, t, e = pt / 2) {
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
function ty(n, t, e, s, i = pt) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, d) => {
    const h = `${c}|${e[d][1]}`;
    (o.get(h) ?? o.set(h, []).get(h)).push(d);
  });
  const a = (c, d, h, p, u, f) => (o.get(`${c}|${d}`) ?? []).some((x) => {
    const y = n[x];
    for (let v = 0; v < y.length - 1; v++) {
      const [g, b] = [y[v], y[v + 1]];
      if (h ? g.y !== b.y || Math.abs(g.y - p) > 0.5 : g.x !== b.x || Math.abs(g.x - p) > 0.5) continue;
      const [$, O] = h ? [Math.min(g.x, b.x), Math.max(g.x, b.x)] : [Math.min(g.y, b.y), Math.max(g.y, b.y)];
      if ($ <= u + 0.5 && f - 0.5 <= O) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < n.length; c++) {
    const d = n[c];
    for (let h = 0; h < d.length - 1; h++) {
      const [p, u] = [d[h], d[h + 1]], f = p.y === u.y;
      for (const { id: x, r: y } of s) {
        if (x === e[c][0] || x === e[c][1]) continue;
        const [v, g, b, $] = [y.x - i, y.x + y.w + i, y.y - i, y.y + y.h + i], [O, w] = f ? [Math.max(Math.min(p.x, u.x), v), Math.min(Math.max(p.x, u.x), g)] : [Math.max(Math.min(p.y, u.y), b), Math.min(Math.max(p.y, u.y), $)];
        (f ? b + 0.5 < p.y && p.y < $ - 0.5 : v + 0.5 < p.x && p.x < g - 0.5) && w - O > i + 0.5 && !a(t[c], x, f, f ? p.y : p.x, O, w) && r.push({ dir: f ? "h" : "v", c: f ? p.y : p.x, r: y, id: x, n: c });
      }
    }
  }
  return r;
}
function ey(n, t) {
  const e = [];
  return n.forEach((s, i) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [a, r] = [s[o], s[o + 1]], c = a.y === r.y;
      for (const { id: d, r: h } of t)
        (c ? h.y + 0.5 < a.y && a.y < h.y + h.h - 0.5 && Math.max(a.x, r.x) > h.x + 0.5 && Math.min(a.x, r.x) < h.x + h.w - 0.5 : h.x + 0.5 < a.x && a.x < h.x + h.w - 0.5 && Math.max(a.y, r.y) > h.y + 0.5 && Math.min(a.y, r.y) < h.y + h.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: h, id: d, n: i });
    }
  }), e;
}
function sy(n) {
  const t = [];
  for (const e of n)
    for (let s = 0; s < e.length - 1; s++) {
      const [i, o] = [e[s], e[s + 1]];
      i.y === o.y && i.x !== o.x && He(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && He(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function ny(n, t) {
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
            const x = Math.min(u.y, f.y), y = Math.max(u.y, f.y);
            d.y >= x - 0.5 && d.y <= y + 0.5 && (x < d.y - 0.5 && p.add("u"), y > d.y + 0.5 && p.add("d"));
          } else if (u.y === f.y && Math.abs(u.y - d.y) < 0.5) {
            const x = Math.min(u.x, f.x), y = Math.max(u.x, f.x);
            d.x >= x - 0.5 && d.x <= y + 0.5 && (x < d.x - 0.5 && p.add("l"), y > d.x + 0.5 && p.add("r"));
          }
        p.size >= 3 && s.push({ x: d.x, y: d.y, net: i });
      }
  }
  return s;
}
function _c(n, t) {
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
function nn(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const Ui = 5, Wi = 6;
function vr(n, t = Ui, e = Wi, s) {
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
      const [x, y] = [a[p], a[f + 1]], v = (S) => S > 0 && S < a.length - 1 ? oy : e + t, [g, b] = u > 0 ? [p, f + 1] : [f + 1, p], $ = Math.min(x.x, y.x) + v(g), O = Math.max(x.x, y.x) - v(b), w = [];
      for (let S = o($); S < i.length && i[S].x < O; S++) {
        const A = i[S];
        A.net !== r && x.y > A.y1 + 1 && x.y < A.y2 - 1 && w.push(A.x);
      }
      w.sort((S, A) => u * (S - A));
      for (const [S, A] of w.entries()) {
        if (S > 0 && Math.abs(A - w[S - 1]) <= 2 * t) continue;
        let k = p;
        for (; k < f && u * (A - a[k + 1].x) > 0; ) k++;
        d[k].push(A);
      }
      p = f + 1;
    }
    return d;
  });
}
function iy(n, t, e = Ui, s = Wi) {
  const i = n.map((r, c) => ({ pts: r, net: t[c] })), o = vr(i, e, s), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((d, h) => {
      const [p, u] = [r[h], r[h + 1]];
      for (const f of d)
        h > 0 && r[h - 1].x === p.x && Math.abs(f - p.x) < s + e ? a.push({ corner: p.x, x: f }) : h + 1 < r.length - 1 && r[h + 2].x === u.x && Math.abs(u.x - f) < s + e && a.push({ corner: u.x, x: f });
    })
  ), a;
}
function cp(n, t = Wi, e, s = Ui, i) {
  const o = nn(n);
  if (o.length < 2) return "";
  const a = dp(o, e, t, s);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (h) => {
    for (const p of a.segs[h] ?? []) r += p.lead + p.arc;
  };
  for (let h = 1; h < o.length - 1; h++) {
    c(h - 1);
    const [p, u, f] = [o[h - 1], o[h], o[h + 1]], x = Math.hypot(u.x - p.x, u.y - p.y), y = Math.hypot(f.x - u.x, f.y - u.y), v = Math.min(t, x / 2, y / 2);
    if (p.x === u.x && u.x === f.x || p.y === u.y && u.y === f.y) continue;
    if (v <= 0 || i != null && i.has(`${u.x},${u.y}`) || a.merged.has(h)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const g = u.x - Math.sign(u.x - p.x) * v, b = u.y - Math.sign(u.y - p.y) * v, $ = u.x + Math.sign(f.x - u.x) * v, O = u.y + Math.sign(f.y - u.y) * v;
    r += `L${g} ${b}Q${u.x} ${u.y} ${$} ${O}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${r}L${d.x} ${d.y}`;
}
const oy = 3;
function dp(n, t, e, s) {
  const i = /* @__PURE__ */ new Set();
  return { segs: n.slice(0, -1).map((a, r) => {
    const c = n[r + 1], d = t == null ? void 0 : t[r];
    if (!(d != null && d.length) || a.y !== c.y) return [];
    const h = Math.sign(c.x - a.x), p = (f) => h > 0 === f ? 1 : 0, u = [];
    return d.forEach((f, x) => {
      const y = x === 0 && r > 0 && n[r - 1].x === a.x && Math.abs(f - a.x) < e + s, v = !y && x === d.length - 1 && r + 1 < n.length - 1 && n[r + 2].x === c.x && Math.abs(c.x - f) < e + s;
      if (y) {
        const g = n[r - 1].y > a.y, b = f + h * s;
        i.add(r);
        const $ = Math.abs(b - a.x) / 2;
        u.push({ x: f, lead: `L${a.x} ${a.y}`, from: a, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${b} ${a.y}` });
      } else if (v) {
        const g = n[r + 2].y < c.y, b = { x: f - h * s, y: a.y };
        i.add(r + 1);
        const $ = Math.abs(c.x - b.x) / 2;
        u.push({ x: f, lead: `L${b.x} ${b.y}`, from: b, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: f - h * s, y: a.y };
        u.push({ x: f, lead: `L${g.x} ${g.y}`, from: g, rx: s, ry: s, sweep: p(!0), arc: `A${s} ${s} 0 0 ${p(!0)} ${f + h * s} ${a.y}` });
      }
    }), u;
  }), merged: i };
}
function ay(n) {
  if (Number.isInteger(n)) return n;
  const t = n * 100, e = Math.round(t);
  return Math.abs(Math.abs(t - Math.trunc(t)) - 0.5) > 1e-6 ? e / 100 : +n.toFixed(2);
}
function ry(n, t, e = Ui, s = Wi, i = 50) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return { arc: "", gap: "" };
  const o = nn(n), a = e * Math.cos(i * Math.PI / 180), r = ay;
  let c = "", d = "";
  for (const h of dp(o, t, s, e).segs.flat()) {
    c += `M${h.from.x} ${h.from.y}${h.arc}`;
    const p = h.sweep === 1 ? 1 : -1, u = Math.sign(h.x - h.from.x) || 1, f = h.from.x + u * h.rx, x = u > 0 == p > 0, y = (b) => {
      const $ = Math.max(-1, Math.min(1, (b - f) / h.rx));
      return { x: b, y: h.from.y + (x ? -1 : 1) * h.ry * Math.sqrt(1 - $ * $) };
    }, v = y(h.x - u * a), g = y(h.x + u * a);
    d += `M${r(v.x)} ${r(v.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(g.x)} ${r(g.y)}`;
  }
  return { arc: c, gap: d };
}
function Ec(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function qr(n, t) {
  return t.x >= n.x && t.y >= n.y && t.x + t.w <= n.x + n.w && t.y + t.h <= n.y + n.h;
}
function Gr(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
const ly = "PACK", hp = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function cy(n, t) {
  const e = typeof n == "string" ? n.split(",").map((i) => i.trim()) : [], s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(hp.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function As(n, t, e) {
  var i, o;
  return n ? (t === "in" ? n.inputs[e] : n.outputs[e]) === "DATA" && !!((o = (i = n.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function Oc(n, t, e) {
  return As(n, t, e) ? "bundle" : "";
}
function dy(n, t) {
  var o;
  const e = ((o = n.variadic) == null ? void 0 : o.max) ?? Object.keys(n.inputs).length, s = cy(t.keys, e), i = { ...n.labels ?? {} };
  return s.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...n, labels: i } : n;
}
const hy = "UNPACK", py = ["REAL", "BOOL", "INT", "TEXT"], uy = 16;
function fy(n) {
  if (typeof n != "string") return [];
  const t = [];
  for (const e of n.split(",")) {
    const [s, i = ""] = e.trim().split(":", 2).map((a) => a.trim()), o = i.toUpperCase() || "REAL";
    hp.test(s) && py.includes(o) && !t.some(([a]) => a === s) && t.push([s, o]);
  }
  return t.slice(0, uy);
}
const Tc = /* @__PURE__ */ new WeakMap();
function my(n, t) {
  const e = fy(t.keys), s = e.map(([a, r]) => `${a}:${r}`).join(",");
  let i = Tc.get(n);
  i || Tc.set(n, i = /* @__PURE__ */ new Map());
  let o = i.get(s);
  return o || i.set(s, o = { ...n, outputs: Object.fromEntries(e) }), o;
}
const Os = "CFG", ue = "kind", hs = "preset", yy = "BLIND_CFG";
function Xr(n, t) {
  const e = t == null ? void 0 : t[ue];
  return typeof e == "string" && e ? e : String(n.params[ue] ?? "blind");
}
function Jr(n, t) {
  var e;
  return (e = n.schemas) == null ? void 0 : e[Xr(n, t ?? n.params)];
}
function pp(n, t) {
  var a;
  const e = Xr(n, t), s = (a = n.schemas) == null ? void 0 : a[e];
  if (!s) return n;
  const i = {}, o = { [ue]: n.meta[ue] ?? {} };
  o[hs] = { options: ["", ...Object.keys(s.presets)], presets: s.presets };
  for (const [r, c] of Object.entries(s.fields)) {
    const { default: d, ...h } = c;
    i[r] = d, o[r] = h;
  }
  return {
    ...n,
    cfgKind: e,
    params: { [ue]: e, [hs]: "", ...i },
    meta: o,
    port_desc: { ...n.port_desc, ...s.texts.preset ? { [hs]: s.texts.preset } : {}, ...s.texts.fields }
  };
}
function Ac(n) {
  const t = Jr(n);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(n.params).filter((s) => {
      var i;
      return ((i = n.meta[s]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function gy(n, t) {
  var e;
  return ((e = Jr(n)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function by(n, t) {
  var e, s;
  return ((s = (e = n.schemas) == null ? void 0 : e[t]) == null ? void 0 : s.texts.title) ?? t;
}
function up(n, t) {
  var e, s;
  return ((s = (e = n.meta[hs]) == null ? void 0 : e.presets) == null ? void 0 : s[t]) ?? {};
}
function vy(n, t, e) {
  const s = up(n, t);
  return e in s ? s[e] : n.params[e];
}
function wo(n, t, e) {
  const s = n.params[e], i = up(n, String(t[hs] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== s || e in i ? "set" : null : e in i && i[e] !== s ? "preset" : null;
}
function xr(n) {
  return n.cfg ? Object.keys(n.params).filter((t) => {
    var e;
    return (e = n.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function xy(n, t) {
  const e = xr(n);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const s = [...new Set(e.map((i) => String(n.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...s].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => n.meta[o].group === i) })).filter((i) => i.keys.length);
}
function $y(n, t) {
  var e;
  return (e = n == null ? void 0 : n.fields[t]) == null ? void 0 : e.default;
}
function wy(n, t, e) {
  return e.filter((s) => wo(n, t, s) !== null);
}
function fp(n) {
  return n.type !== yy ? n : { ...n, type: Os, params: { [ue]: "blind", ...n.params ?? {} } };
}
const ky = ["BOOL", "REAL", "INT", "TEXT", "DATA"], My = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function mp(n, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(n) && !My.has(n) && !t.includes(n);
}
function $r(n, t, e = []) {
  const s = n == null ? void 0 : n.ports, i = s && typeof s == "object" && !Array.isArray(s) ? s[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, d = r.type ?? "REAL";
    typeof c != "string" || !mp(c, e) || o.has(c) || !ky.includes(d) || (o.add(c), a.push({ ...r, type: d }));
  }
  return a;
}
const Cc = /* @__PURE__ */ new WeakMap();
function Bo(n, t) {
  var u;
  const e = t && "ports" in t ? t : n.params, s = e == null ? void 0 : e.ports, i = s && typeof s == "object" ? Cc.get(s) : void 0;
  if (i && i.base === n) return i.entry;
  const o = ((u = n.code) == null ? void 0 : u.reserved) ?? [], a = { in: $r(e, "in", o), out: $r(e, "out", o) }, r = (f) => Object.fromEntries(a[f].map((x) => [x.name, x.type])), c = {};
  for (const f of [...a.in, ...a.out]) typeof f.desc == "string" && f.desc.trim() && (c[f.name] = f.desc.trim());
  const d = (f) => a[f].filter((x) => x.type === "DATA" && x.bundle === !0).map((x) => x.name), h = { in: d("in"), out: d("out") }, p = { ...n, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: h };
  return s && typeof s == "object" && Cc.set(s, { base: n, entry: p }), p;
}
const Nc = /* @__PURE__ */ new WeakMap();
function Sy(n, t = {}) {
  const e = n.optional_outputs;
  if (!e) return n;
  const s = (r) => {
    const c = t[e[r]] ?? n.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => s(r) ? "1" : "0").join("");
  let o = Nc.get(n);
  o || Nc.set(n, o = /* @__PURE__ */ new Map());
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
  return (e == null ? void 0 : e.type) === ly ? dy(e, t.params) : (e == null ? void 0 : e.type) === hy ? my(e, t.params) : (e == null ? void 0 : e.type) === Os ? pp(e, t.params) : e != null && e.optional_outputs ? Sy(e, t.params) : e != null && e.code ? Bo(e, t.params) : e;
}
function _y(n, t) {
  const e = (s) => $r(n, s, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function Ey(n, t) {
  const e = new Set([...n.in, ...n.out].map((i) => i.name)), s = t === "in" ? "x" : "y";
  if (!e.has(s)) return s;
  for (let i = 2; ; i++) if (!e.has(`${s}${i}`)) return `${s}${i}`;
}
function Oy(n, t, e) {
  return n[t].length >= e ? n : { ...n, [t]: [...n[t], { name: Ey(n, t), type: "REAL" }] };
}
function Ty(n, t, e) {
  return { ...n, [t]: n[t].filter((s, i) => i !== e) };
}
function Pc(n, t, e, s) {
  const i = [...n[t]], o = e + s;
  return o < 0 || o >= i.length ? n : ([i[e], i[o]] = [i[o], i[e]], { ...n, [t]: i });
}
function Ay(n, t, e, s) {
  return { ...n, [t]: n[t].map((i, o) => o === e ? { ...i, ...s } : i) };
}
function Da(n, t) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const i of [...n.in, ...n.out]) s.set(i.name, (s.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    n[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      mp(o.name, t) ? (s.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Cy(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function Cy(n, t) {
  return n === "BOOL" ? typeof t == "boolean" || typeof t == "number" : n === "REAL" || n === "INT" ? typeof t == "number" || typeof t == "boolean" : n === "TEXT" ? typeof t == "string" : !0;
}
function Tn(n) {
  const t = (e, s) => {
    const i = { name: e.name, type: e.type };
    s && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), s && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: n.in.map((e) => t(e, !0)), out: n.out.map((e) => t(e, !1)) };
}
const Fo = "BUNDLE";
function ja(n) {
  return n.type === "DATA" && n.bundle === !0 ? Fo : n.type;
}
function Ny(n) {
  return n === Fo ? { type: "DATA", bundle: !0 } : { type: n, bundle: void 0 };
}
function Py(n, t) {
  const e = (s) => {
    const i = {};
    for (const o of t[s]) i[o.name] = null;
    for (const o of n[s]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function Ly(n, t) {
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
function Iy(n, t) {
  return t == null ? "" : n === "TEXT" && typeof t == "string" ? t : n === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Yr(n, t) {
  return n.max[t] === void 0;
}
function yp(n, t) {
  const e = { ...n.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [s, i] of Object.entries(t))
      s in e && typeof i == "number" && (e[s] = Math.round(Math.min(Math.max(i, n.min[s]), n.max[s] ?? 1 / 0)));
  return e;
}
function Ry(n, t, e) {
  const s = { ...n }, i = Math.max(t.in.length, t.out.length);
  "ports" in s && i > s.ports && (s.ports = i);
  const o = kr(e);
  return "chars" in s && o > s.chars && (s.chars = o), s;
}
function ko(n, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, s]) => e in n.limits && s !== n.limits[e]));
}
function Lc(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [s, i] of Object.entries(t)) {
    const o = n.max[s] ?? 1 / 0;
    (!Number.isInteger(i) || i < n.min[s] || i > o) && e.set(s, Yr(n, s) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function wr(n, t) {
  return Object.fromEntries(Object.entries(ko(n, t)).filter(([e]) => !Yr(n, e)));
}
function Dy(n, t, e) {
  const s = wr(n, yp(n, t)), i = wr(n, e);
  return Object.entries(i).some(([o, a]) => s[o] !== a);
}
function jy(n) {
  return n.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function kr(n) {
  return [...n].length;
}
function Ic(n, t = []) {
  return [
    ...n.filter((e) => e.type === Rc).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((s) => s.type === Rc).map((s) => `${e.id}/${s.id}`))
  ];
}
const Rc = "PY";
function Dc(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Zr(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const zy = /^(r|u|f|b|br|rb|fr|rf)$/i;
function gp(n, t) {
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
      if ((n[d] === '"' || n[d] === "'") && zy.test(h))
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
function bp(n) {
  const t = /* @__PURE__ */ new Set();
  return gp(n, (e) => (t.add(e), e)), t;
}
function By(n, t, e) {
  return !t || t === e || bp(n).has(e) ? n : gp(n, (s) => s === t ? e : s);
}
const Mr = "# inputs:", Qr = "# outputs:";
function Fy(n) {
  const t = (s) => s.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${Mr} ${t(n.in)}   outputs: ${t(n.out)}`;
  return e.length <= 88 ? [e] : [`${Mr} ${t(n.in)}`, `${Qr} ${t(n.out)}`];
}
function vp(n, t, e = !1) {
  var o, a;
  const s = n.split(`
`);
  let i = 0;
  if ((o = s[0]) != null && o.startsWith(Mr)) i = (a = s[1]) != null && a.startsWith(Qr) ? 2 : 1;
  else if (!e) return n;
  return [...Fy(t), ...s.slice(i)].join(`
`);
}
const Hy = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Uy(n, t, e, s) {
  var c;
  const i = vp(n, t, !0);
  if (e === "in") return i;
  const o = t.out.find((d) => d.name === s);
  if (!o || bp(n).has(s)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(Qr) ? 2 : 1;
  return a.splice(r, 0, `${s} = ${Hy[o.type]}`), a.join(`
`);
}
const xp = { s: 1, min: 60, h: 3600, d: 86400, w: 604800 }, Wy = { s: 1, sec: 1, m: 60, min: 60, h: 3600, d: 86400, w: 604800 };
function Vy(n) {
  return !!n && n.trim() in xp;
}
function $p(n, t) {
  if (!Vy(t)) return null;
  const e = n.trim().toLowerCase().replace(/,/g, ".");
  if (!e) return null;
  const s = /(\d+\.?\d*|\.\d+)\s*(sec|min|s|m|h|d|w)(?![a-z])/y;
  let i = 0, o = 0;
  for (; o < e.length; ) {
    for (; e[o] === " "; ) o++;
    s.lastIndex = o;
    const a = s.exec(e);
    if (!a) return null;
    i += Number(a[1]) * Wy[a[2]], o = s.lastIndex;
  }
  return Number.isFinite(i) ? Number((i / xp[t.trim()]).toPrecision(10)) : null;
}
let Ai = null, Ci = null, jc = null;
const Ky = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, qy = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Gy(n) {
  const t = new n.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Ky.test(e),
    construct: (e) => qy.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return n.CORE_SCHEMA.extend({ implicit: [t] });
}
function Xy() {
  return jc ?? (jc = import("./yaac-js-yaml-D_GngZ8w.js").then((n) => Jy(n.default ?? n))), jc;
}
function Jy(n) {
  Ai = n, Ci = n && Gy(n);
}
function Sr(n) {
  return typeof n == "number" ? Number.isFinite(n) : Array.isArray(n) ? n.every(Sr) : n && typeof n == "object" ? Object.values(n).every(Sr) : !0;
}
function Bs(n) {
  const t = n.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Ai || !Ci) return { ok: !1 };
  }
  try {
    const e = Ai.load(t, { schema: Ci });
    return e !== null && typeof e == "object" && Sr(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function so(n) {
  return Ai && Ci && n && typeof n == "object" && !Array.isArray(n) && Object.keys(n).length ? Ai.dump(n, { flowLevel: 1, lineWidth: -1, schema: Ci }).trimEnd() : JSON.stringify(n);
}
function tl(n, t) {
  return n === t || (n === "INT" || n === "BOOL") && t === "REAL";
}
function ss(n, t, e, s) {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "in" ? i && ve(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function za(n, t, e, s) {
  const i = n.block(t);
  return As(i && Q(n.catalog, i), s, e);
}
function ke(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function Vn(n) {
  return `${n[0]}.${n[1]}`;
}
function wp(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => Vn(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function kp(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function Yy(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const r of n.plan.wires)
    r.delay || s && Ls(r, s) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  for (const [r, c] of Eg(n.plan)) (i.get(r) ?? i.set(r, []).get(r)).push(c);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function no(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = ss(n, i.id, i.name, "out"), r = ss(n, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (f) => {
    var x, y, v;
    return !!((v = (y = n.catalog.get(((x = n.block(f.id)) == null ? void 0 : x.type) ?? "")) == null ? void 0 : y.stale) != null && v.includes(f.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!tl(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const d = { from: [i.id, i.name], to: [o.id, o.name] }, h = kp(n, o.id, o.name), p = h && !(s && Ls(h, s)) ? h : void 0;
  if (p && Ls(p, d)) return { ok: !1, reason: l("Already connected") };
  Yy(n, i.id, o.id, p ?? s) && (d.delay = !0);
  const u = wp(n, Vn(d.from));
  return u !== void 0 && (d.x = u), { ok: !0, wire: d, replaces: p };
}
class Ue {
  constructor(t, e, s = l("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => Ls(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => Ls(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => Ls(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class Ba {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Vn(e.from) === this.net);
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
class pi {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => ke(e) === this.key);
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
class Zy {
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
class We {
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
const Qy = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function ma(n) {
  return n === "TEXT" ? "" : n === "DATA" ? {} : n === "BOOL" ? !1 : 0;
}
function tg(n) {
  return n === "BOOL" ? "bool" : n === "TEXT" ? "text" : n === "DATA" ? "json" : "number";
}
function eg(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Mp(n, t) {
  const e = n.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function Mo(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).filter(([i]) => {
    var o;
    return !Qy.has(((o = n.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = n.meta[i] ?? {}, r = eg(i, o, a);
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
  for (const [i, o] of Object.entries(ve(n, t)))
    s.push({
      key: i,
      kind: tg(o),
      type: o,
      default: n.input_defaults[i] ?? ma(o),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function Qt(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function zc(n, t) {
  let e;
  if (n.kind === "bool") e = !!t;
  else if (n.kind === "entity" || n.kind === "text" && n.type !== "TEXT") e = String(t).trim();
  else if (n.kind === "text") e = String(t);
  else if (n.kind === "json") {
    const s = String(t).trim();
    if (!s) return { ok: !0, value: void 0 };
    const i = Bs(s);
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
      const i = Qt(s) ?? $p(s, n.meta.unit);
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
function sg(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = s && ve(i, s.params)[e];
  if (!s || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : i.input_defaults[e] ?? ma(o), explicit: a, type: o };
}
const Bc = 16;
function el(n, t, e) {
  if (!t || t.box || t.category === "ref" || t.category === "jump" || n.type === ms || n.type === Pt) return [];
  const s = [];
  return Object.entries(ve(t, n.params)).forEach(([i, o], a) => {
    var f;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(n.params, i), c = r ? n.params[i] : t.input_defaults[i] ?? ma(o), d = o === "TEXT" ? JSON.stringify(c) : xt(c), h = d.length > Bc ? `${d.slice(0, Bc - 1)}…` : d, p = (f = n.neg) != null && f.includes(i) ? -11 : -7, u = h.length * 6 + 6;
    s.push({ name: i, type: o, explicit: r, full: d, text: h, x: p - u, y: Se + a * Ht + Ht / 2 - 7, w: u, h: 14 });
  }), s;
}
function ng(n, t, e) {
  return Math.max(0, ...el(n, t, e).map((s) => -s.x));
}
class wi {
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
function ig(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const o = { ...i.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const a = new wi(t, { params: o });
  return a.label = l("Constant"), a;
}
function og(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = i == null ? void 0 : i.variadic;
  if (!s || !i || !o || e < o.min || e > o.max || e === Ro(i, s.params)) return null;
  const a = new Set(Object.keys(ve(i, { [rn]: e }))), r = (p) => p in i.inputs && !a.has(p), c = Object.fromEntries(Object.entries(s.params).filter(([p]) => !r(p)));
  e === o.min ? delete c[rn] : c[rn] = e;
  const d = [], h = n.plan.wires.filter((p) => p.to[0] === t && r(p.to[1]));
  return h.length && d.push(new Ue(h, [])), d.push(new wi(t, { params: c, neg: (s.neg ?? []).filter((p) => !r(p)) })), new We(d, e > Ro(i, s.params) ? l("Add input") : l("Remove input"));
}
class ag {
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
function Fc(n) {
  const t = {};
  return n.name.trim() || (t.name = l("Name missing")), n.mode !== "event" && n.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Sp(n, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (_p(t)) return !String(n.params.service ?? "").includes(".");
  const e = n.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function _p(n) {
  return !!n && n.inputs.IN === "DATA" && "service" in n.params && "entity_id" in n.params;
}
function rg(n, t) {
  return n.filter((e) => Sp(e, Q(t, e))).length;
}
const qs = "USER:", lg = "user", cg = "#5c6bc0";
function ce(n) {
  return n.startsWith(qs);
}
function Fs(n) {
  return qs + n;
}
function dg(n) {
  if (n.ports) return n.ports;
  const t = new Map(n.blocks.map((s) => [s.id, s])), e = (s) => {
    const i = t.get(s), o = i == null ? void 0 : i.type.slice(i.type.lastIndexOf("_") + 1), a = o === "BOOL" || o === "TEXT" || o === "DATA" ? o : "REAL";
    return { id: s, label: String((i == null ? void 0 : i.params.name) ?? s), type: a };
  };
  return { inputs: n.inputs.map(e), outputs: n.outputs.map(e) };
}
const Ep = "@";
function hg(n) {
  return n.blocks.flatMap(
    (t) => Object.entries(t.tparams ?? {}).map(([e, s]) => ({ id: `${Ep}${t.id}.${e}`, block: t.id, param: e, label: s.trim() || e }))
  );
}
function pg(n, t) {
  const e = { params: {}, meta: {}, port_desc: {}, labels: {} }, s = new Map(n.blocks.map((i) => [i.id, i]));
  for (const i of hg(n)) {
    const o = s.get(i.block), a = o && (t == null ? void 0 : t.get(o.type)), r = o == null ? void 0 : o.params[i.param];
    e.params[i.id] = r !== void 0 ? r : (a == null ? void 0 : a.params[i.param]) ?? null, e.labels[i.id] = i.label;
    const c = a == null ? void 0 : a.meta[i.param];
    c && (e.meta[i.id] = { ...c });
    const d = a == null ? void 0 : a.port_desc[i.param];
    d && (e.port_desc[i.id] = d);
  }
  return e;
}
function Hc(n, t) {
  const { inputs: e, outputs: s } = dg(n), i = t ? fg(n, e, s, t) : void 0, o = new Map(n.blocks.map((d) => [d.id, d])), a = (d) => {
    var p;
    const h = (p = o.get(d.id)) == null ? void 0 : p.params.IN;
    return h ?? ma(d.type);
  }, r = pg(n, t), c = { ...Object.fromEntries([...e, ...s].map((d) => [d.id, d.label])), ...r.labels };
  return {
    type: Fs(n.id),
    category: lg,
    symbol: n.name || n.id,
    color: cg,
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
    ...ug(n, new Set(e.map((d) => d.id)), new Set(s.map((d) => d.id)))
  };
}
function ug(n, t, e) {
  var a;
  const s = n.blocks.find((r) => r.type === "SETPOINT_LEARN" && r.tparams && ("curve_heat" in r.tparams || "curve_cool" in r.tparams));
  if (!s) return {};
  const i = {};
  for (const r of ["CURVE_HEAT", "CURVE_COOL"]) {
    const c = n.wires.find((d) => d.from[0] === s.id && d.from[1] === r && e.has(d.to[0]));
    c && (i[r] = c.to[0]);
  }
  const o = (a = n.wires.find((r) => r.to[0] === s.id && r.to[1] === "AT" && t.has(r.from[0]))) == null ? void 0 : a.from[0];
  return { learn: { prefix: `${Ep}${s.id}.`, ...o ? { at: o } : {}, outputs: i } };
}
function fg(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = (c, d, h) => {
    var u, f, x;
    const p = i.get(c);
    return !!(p && ((x = (f = (u = s.get(p.type)) == null ? void 0 : u.bundles) == null ? void 0 : f[d]) != null && x.includes(h)));
  }, a = t.filter((c) => c.type === "DATA" && n.wires.some((d) => d.from[0] === c.id && o(d.to[0], "in", d.to[1]))).map((c) => c.id), r = e.filter((c) => c.type === "DATA" && n.wires.some((d) => d.to[0] === c.id && o(d.from[0], "out", d.from[1]))).map((c) => c.id);
  if (!(!a.length && !r.length))
    return { ...a.length ? { in: a } : {}, ...r.length ? { out: r } : {} };
}
function mg(n, t) {
  const e = new Map(n.map((s) => [s.type, s]));
  for (const s of t) e.set(Fs(s.id), Hc(s, e));
  return [...n.filter((s) => !ce(s.type)), ...t.map((s) => Hc(s, e))];
}
function Op(n) {
  if (!ce(n.type)) return n.symbol;
  const t = n.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? n.symbol).slice(0, 3).toUpperCase();
}
function yg(n, t, e) {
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
const Ni = "NET_WEBHOOK";
function Tp(n = (t) => crypto.getRandomValues(t)) {
  return Array.from(n(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function gg(n, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(n)}`;
}
function bg(n, t = Tp) {
  for (const e of n) e.type === Ni && (e.params = { ...e.params, webhook_id: t() });
}
function vg(n, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === Ni).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let s = 0;
  for (const o of n.blocks) {
    const a = e.get(o.id);
    o.type !== Ni || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, s++);
  }
  return s;
}
function Qs(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class xg {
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
    const s = ce(t) ? t.slice(qs.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === Ni && (a.webhook_id = Tp()), { id: this.newId(t, i), type: t, x: e, y: s, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const s = te(e, Q(this.catalog, e));
      return e.type === Pt ? qr(t, s) : Gr(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = te(r, Q(this.catalog, r));
      s = Math.min(s, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: s, y: i, w: o - s, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const $g = /^[A-Za-z0-9_]+$/;
function Ap(n, t, e) {
  return $g.test(e) ? e !== t && n.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class wg {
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
class Jn {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => Ls(i, s)));
  }
}
class sl {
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
class Ho {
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
function Ls(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class kg {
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
class Mg {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new Lf(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    var i;
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model);
    const s = (i = this.fixup) == null ? void 0 : i.call(this, this.model);
    s && (s.do(this.model), t = new kg([t, s], t.label)), e && this.steps.set(t, { label: t.label, d: Pf(e, this.model.plan), h: Lh(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    return this.done.at(-1) instanceof Ho;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof Ho;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
const Sg = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/, Hs = (n) => Sg.test(n), qe = (n) => n.startsWith("JUMP_OUT_"), hn = (n) => n.startsWith("JUMP_IN_"), Et = (n) => String(n.params.name ?? "").trim();
function Cp(n) {
  return n === "BOOL" || n === "TEXT" || n === "DATA" ? n : "REAL";
}
function _g(n) {
  const t = n.blocks.filter((s) => qe(s.type)).map(Et), e = n.blocks.filter((s) => Hs(s.type)).map(Et);
  return [.../* @__PURE__ */ new Set([...t.sort((s, i) => s.localeCompare(i)), ...e])].filter(Boolean);
}
function nl(n, t) {
  const e = n.blocks.find((i) => i.id === t);
  if (!e || !Hs(e.type) || !Et(e)) return [];
  const s = qe(e.type) ? hn : qe;
  return n.blocks.filter((i) => i.id !== t && s(i.type) && Et(i) === Et(e));
}
function Eg(n) {
  const t = /* @__PURE__ */ new Map();
  for (const e of n.blocks) qe(e.type) && Et(e) && !t.has(Et(e)) && t.set(Et(e), e.id);
  return n.blocks.filter((e) => hn(e.type) && t.has(Et(e))).map((e) => [t.get(Et(e)), e.id]);
}
function Np(n, t, e) {
  const s = new Map(n.blocks.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set();
  let o = n.wires.find((a) => a.to[0] === t && a.to[1] === e);
  for (; o; ) {
    const a = s.get(o.from[0]);
    if (!a) return;
    if (!hn(a.type)) return { block: a, port: o.from[1] };
    if (i.has(a.id) || !Et(a)) return;
    i.add(a.id);
    const c = n.blocks.filter((d) => qe(d.type) && Et(d) === Et(a)).find((d) => n.wires.some((h) => h.to[0] === d.id && h.to[1] === "IN"));
    if (!c) return;
    o = n.wires.find((d) => d.to[0] === c.id && d.to[1] === "IN");
  }
}
function Uc(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = [], a = /* @__PURE__ */ new Set(), r = [[t, e]];
  for (; r.length; ) {
    const [c, d] = r.shift();
    if (!a.has(`${c}.${d}`)) {
      a.add(`${c}.${d}`);
      for (const h of n.wires) {
        if (h.from[0] !== c || h.from[1] !== d) continue;
        const p = i.get(h.to[0]);
        if (!p) continue;
        if (qe(p.type)) {
          for (const f of n.blocks) hn(f.type) && Et(f) === Et(p) && Et(p) && r.push([f.id, "OUT"]);
          continue;
        }
        const u = s == null ? void 0 : s(p, h.to[1]);
        u ? r.push([p.id, u]) : o.push({ block: p, port: h.to[1] });
      }
    }
  }
  return o;
}
function Pp(n, t, e = /* @__PURE__ */ new Set()) {
  const s = /* @__PURE__ */ new Set([...n.blocks.filter((a) => Hs(a.type)).map(Et), ...e]), i = t.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!s.has(i)) return i;
  let o = 2;
  for (; s.has(`${i}_${o}`); ) o++;
  return `${i}_${o}`;
}
const Wc = (n, t, e, s) => {
  const i = n.block(t);
  return i && jt(i, Q(n.catalog, i)).find((o) => o.name === e && o.dir === s);
}, Og = (n, t, e, s) => {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "out" ? o == null ? void 0 : o.outputs[e] : o == null ? void 0 : o.inputs[e];
};
function Vc(n, t, e) {
  if (!t.length) return null;
  const s = [], i = [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
  for (const c of n.plan.wires) {
    const d = n.block(c.to[0]);
    d && qe(d.type) && Et(d) && r.set(`${c.from[0]}.${c.from[1]}`, Et(d));
  }
  for (const c of t) {
    const d = Cp(Og(n, c.from[0], c.from[1], "out")), h = `${c.from[0]}.${c.from[1]}`;
    let p = r.get(h);
    if (!p) {
      p = Pp(n.plan, `${c.from[0]}_${c.from[1]}`, a), a.add(p), r.set(h, p);
      const v = Wc(n, c.from[0], c.from[1], "out"), g = n.createBlock(`JUMP_OUT_${d}`, 0, 0, o);
      o.add(g.id), g.params = { name: p }, g.x = ((v == null ? void 0 : v.x) ?? 0) + 2 * P, g.y = ((v == null ? void 0 : v.y) ?? Ht) - Ht;
      const b = e(c.from[0]);
      b && (g.sheet = b), s.push(g), i.push({ from: [c.from[0], c.from[1]], to: [g.id, "IN"] });
    }
    const u = Wc(n, c.to[0], c.to[1], "in"), f = n.createBlock(`JUMP_IN_${d}`, 0, 0, o);
    o.add(f.id), f.params = { name: p };
    const x = n.catalog.get(f.type);
    f.x = ((u == null ? void 0 : u.x) ?? 0) - (x ? ee(x).w : 60) - 2 * P, f.y = ((u == null ? void 0 : u.y) ?? Ht) - Ht;
    const y = e(c.to[0]);
    y && (f.sheet = y), s.push(f), i.push({ from: [f.id, "OUT"], to: [c.to[0], c.to[1]], ...c.delay ? { delay: !0 } : {} });
  }
  return new We([new Ue(t, []), new Jn(s, i)], l("Replace with jump mark"));
}
function Tg(n, t) {
  const e = (y) => Ft(n.plan, y), s = n.block(t);
  if (!s || !Hs(s.type)) return l("Not a jump mark");
  const i = Et(s), o = qe(s.type) ? s : n.plan.blocks.find((y) => qe(y.type) && Et(y) === i), a = o && n.plan.wires.find((y) => y.to[0] === o.id && y.to[1] === "IN");
  if (!o || !a) return l("The jump mark has no wired source");
  const r = n.block(a.from[0]), c = e(r ?? o), d = n.plan.blocks.filter((y) => hn(y.type) && Et(y) === i), h = d.filter((y) => e(y) === c), p = hn(s.type) ? h.filter((y) => y.id === s.id) : h;
  if (!p.length) return l("The targets are on other sheets: move them to the sheet of the source first");
  const u = new Set(p.map((y) => y.id)), f = n.plan.wires.filter((y) => u.has(y.from[0])).map((y) => ({ from: [a.from[0], a.from[1]], to: [y.to[0], y.to[1]], ...y.delay || a.delay ? { delay: !0 } : {} })), x = [...u];
  return d.length === p.length && x.push(o.id), new We([new sl(x), new Ue([], f)], l("Wire jump mark"));
}
function Ag(n) {
  const t = /* @__PURE__ */ new Map(), e = le(n), s = (i) => {
    var a;
    const o = Ft(n, i);
    return ((a = e.find((r) => r.id === o)) == null ? void 0 : a.name) || o;
  };
  for (const i of n.blocks) {
    if (!Hs(i.type)) continue;
    const o = nl(n, i.id), a = qe(i.type), r = a ? "→" : "←", c = (h) => Ft(n, h) === Ft(n, i);
    let d;
    if (!Et(i)) d = l("no name");
    else if (!o.length) d = a ? l("→ (unused)") : l("← no source!");
    else if (a && o.length > 1) d = l("{arrow} {n} targets", { arrow: r, n: o.length });
    else if (!a && o.length > 1) d = l("← {n} senders", { n: o.length });
    else if (!c(o[0])) d = `${r} ${s(o[0])}`;
    else if (a) d = `${r} ${o[0].id}`;
    else {
      const h = n.wires.find((p) => p.to[0] === o[0].id && p.to[1] === "IN");
      d = `${r} ${h ? h.from[0] : o[0].id}`;
    }
    t.set(i.id, { label: d, ok: !!Et(i) && (a || o.length === 1), targets: o });
  }
  return t;
}
function Cg(n, t, e) {
  const s = le(n);
  return nl(n, t).map((i) => {
    var a;
    const o = Ft(n, i);
    return { label: `${((a = s.find((r) => r.id === o)) == null ? void 0 : a.name) || o} / ${i.id}`, plan_id: n.id, sheet: o, block_id: i.id, current: o === e };
  }).sort((i, o) => Number(o.current) - Number(i.current) || i.label.localeCompare(o.label, void 0, { numeric: !0 }));
}
function Ng(n, t) {
  const e = /* @__PURE__ */ new Set();
  for (const s of t) for (const i of nl(n, s)) e.add(i.id);
  return e;
}
function Pg(n) {
  let t = 0;
  for (const e of n) t = (t * 31 + e.charCodeAt(0)) % 360;
  return t;
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Lg = {}, An = Wr(class extends Vr {
  constructor() {
    super(...arguments), this.ot = Lg;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return dr;
    } else if (this.ot === t) return dr;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Kc = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, io = Wr(class extends Vr {
  constructor(n) {
    if (super(n), n.type !== Rf.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = zf(n), { values: o, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let d, h, p = 0, u = i.length - 1, f = 0, x = o.length - 1;
    for (; p <= u && f <= x; ) if (i[p] === null) p++;
    else if (i[u] === null) u--;
    else if (r[p] === a[f]) c[f] = Zs(i[p], o[f]), p++, f++;
    else if (r[u] === a[x]) c[x] = Zs(i[u], o[x]), u--, x--;
    else if (r[p] === a[x]) c[x] = Zs(i[p], o[x]), di(n, c[x + 1], i[p]), p++, x--;
    else if (r[u] === a[f]) c[f] = Zs(i[u], o[f]), di(n, i[p], i[u]), u--, f++;
    else if (d === void 0 && (d = Kc(a, f, x), h = Kc(r, p, u)), d.has(r[p])) if (d.has(r[u])) {
      const y = h.get(a[f]), v = y !== void 0 ? i[y] : null;
      if (v === null) {
        const g = di(n, i[p]);
        Zs(g, o[f]), c[f] = g;
      } else c[f] = Zs(v, o[f]), di(n, i[p], v), i[y] = null;
      f++;
    } else Oa(i[u]), u--;
    else Oa(i[p]), p++;
    for (; f <= x; ) {
      const y = di(n, c[x + 1]);
      Zs(y, o[f]), c[f++] = y;
    }
    for (; p <= u; ) {
      const y = i[p++];
      y !== null && Oa(y);
    }
    return this.ut = a, Ih(n, c), dr;
  }
});
function Lp(n, t, e, s, i = 1, o = fa(n)) {
  if (!o) return "";
  const a = t - Ps * i / 2, r = e - Un * i / 2;
  return j`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? j`<path class="axes" d=${Rm} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? j`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function Ig(n, t = 26) {
  if (!fa(n)) return "";
  const e = t * Un / Ps;
  return j`<svg width=${t} height=${e} viewBox="-1 -1 ${Ps + 2} ${Un + 2}" aria-hidden="true">
    ${Lp(n, Ps / 2, Un / 2, "currentColor")}</svg>`;
}
function So(n, t) {
  if (n.x0 === n.x1) return null;
  let e = n.y0 + (t - n.x0) * (n.y1 - n.y0) / (n.x1 - n.x0);
  return n.clamp && (e = Math.min(Math.max(e, Math.min(n.y0, n.y1)), Math.max(n.y0, n.y1))), e;
}
function Rg(n, t) {
  let e = Math.min(n.x0, n.x1), s = Math.max(n.x0, n.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const i = s - e || Math.abs(e) || 1, o = e - i * 0.25, a = s + i * 0.25, r = [o, a, n.x0, n.x1].map((p) => So(n, p)).filter((p) => p !== null);
  let c = Math.min(...r, n.y0, n.y1), d = Math.max(...r, n.y0, n.y1);
  const h = d - c || Math.abs(c) || 1;
  return c -= h * 0.1, d += h * 0.1, { xmin: o, xmax: a, ymin: c, ymax: d };
}
function Pi(n, t, e = 5) {
  const s = (t - n) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [n];
  const i = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= s), a = [];
  for (let r = Math.ceil(n / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const Uo = 2, Li = 20;
function il(n) {
  return n.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function Ip(n) {
  return n.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function Ts(n) {
  return Qt(n);
}
function Ae(n) {
  const t = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    Ts(r.x) === null ? t.set(c, "x") : Ts(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    const d = Ts(r.x);
    d === null || t.has(c) || (e.has(d) ? (t.set(c, "dup"), t.has(e.get(d)) || t.set(e.get(d), "dup")) : e.set(d, c));
  });
  let s = null;
  n.length < Uo ? s = l("At least {n} points", { n: Uo }) : n.length > Li ? s = l("At most {n} points", { n: Li }) : [...t.values()].some((r) => r === "x" || r === "y") ? s = l("Not a number") : t.size && (s = l("Each x value only once"));
  const i = n.map((r) => ({ x: Ts(r.x) ?? NaN, y: Ts(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: s ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: s, unsorted: o };
}
function on(n) {
  const t = (e) => Ts(e.x) ?? 1 / 0;
  return n.map((e, s) => ({ r: e, i: s })).sort((e, s) => t(e.r) - t(s.r) || e.i - s.i).map((e) => e.r);
}
function Rp(n, t) {
  const e = il(n), s = Ae(e);
  if (s.error) return { ok: !1, error: s.error };
  const i = s.unsorted ? Ip(on(e)) : n.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function Ii(n, t, e = !1) {
  const s = n.length;
  if (!e && t <= n[0].x) return n[0].y;
  if (!e && t >= n[s - 1].x) return n[s - 1].y;
  let i = 1;
  for (; i < s - 1 && t > n[i].x; ) i++;
  const o = n[i - 1], a = n[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function qc(n, t = !1, e, s) {
  let i = Math.min(...n.map((f) => f.x)), o = Math.max(...n.map((f) => f.x));
  e !== void 0 && Number.isFinite(e) && (i = Math.min(i, e), o = Math.max(o, e));
  const a = o - i || Math.abs(i) || 1, r = i - a * 0.08, c = o + a * 0.08, d = [...n.map((f) => f.y), Ii(n, r, t), Ii(n, c, t)];
  let h = Math.min(...d), p = Math.max(...d);
  const u = p - h || Math.abs(h) || 1;
  return h -= u * 0.1, p += u * 0.1, s && (d.every((f) => f >= s[0] && f <= s[1]) ? [h, p] = s : [h, p] = [Math.min(h, s[0]), Math.max(p, s[1])]), { xmin: r, xmax: c, ymin: h, ymax: p };
}
function Gc(n, t, e) {
  const s = Pi(n, t, e);
  return s.length > 1 ? s[1] - s[0] : Math.abs(t - n) / e || 1;
}
function Dg(n, t, e) {
  return {
    x: t.left + (e.x - n.xmin) / (n.xmax - n.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - n.ymin) / (n.ymax - n.ymin)) * (t.h - t.top - t.bottom)
  };
}
function Xc(n, t, e, s) {
  return {
    x: n.xmin + (e - t.left) / (t.w - t.left - t.right) * (n.xmax - n.xmin),
    y: n.ymin + (1 - (s - t.top) / (t.h - t.top - t.bottom)) * (n.ymax - n.ymin)
  };
}
function oo(n, t) {
  return { x: Gc(n.xmin, n.xmax, 6) / 5, y: t && t > 0 ? t : Gc(n.ymin, n.ymax, 5) / 5 };
}
function jg(n, t, e, s) {
  const i = e.y > n[t].y, o = e.y < n[t].y;
  return n.map((a, r) => {
    if (r === t) return e;
    const c = s === "left" ? r < t : r > t;
    return i && c && a.y < e.y ? { ...a, y: e.y } : o && !c && a.y > e.y ? { ...a, y: e.y } : a;
  });
}
function Cs(n, t) {
  if (!(t > 0)) return n;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(n / t) * t).toFixed(Math.min(e, 10)));
}
function Jc(n, t, e, s, i) {
  var h, p;
  const o = i ? s.x : s.x / 100, a = i ? s.y : s.y / 100;
  let r = Cs(e.x, o);
  const c = (h = n[t - 1]) == null ? void 0 : h.x, d = (p = n[t + 1]) == null ? void 0 : p.x;
  return c !== void 0 && r <= c && (r = Cs(c + o, o)), d !== void 0 && r >= d && (r = Cs(d - o, o)), (c !== void 0 && r <= c || d !== void 0 && r >= d) && (r = n[t].x), { x: r, y: Cs(e.y, a) };
}
function Yc(n, t, e) {
  return n.map((s, i) => i === t ? { x: xt(e.x), y: xt(e.y) } : s);
}
function zg(n, t = { x: 1, y: 1 }) {
  if (n.length >= Li) return null;
  const s = Ae(n).points;
  if (!s) {
    const r = n.map((d) => Ts(d.x)).filter((d) => d !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...n, { x: xt(c), y: n.length && n[n.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < s.length; r++) s[r].x - s[r - 1].x > s[i].x - s[i - 1].x && (i = r);
  const o = Cs((s[i].x + s[i - 1].x) / 2, t.x / 100), a = Cs(Ii(s, o), t.y / 100);
  return on([...n, { x: xt(o), y: xt(a) }]);
}
function Bg(n, t) {
  return n.length >= Li || n.some((e) => Ts(e.x) === t.x) ? null : on([...n, { x: xt(t.x), y: xt(t.y) }]);
}
function Zc(n, t) {
  return n.length <= Uo ? n : n.filter((e, s) => s !== t);
}
function Fg(n) {
  const t = Ae(il(n)).points;
  if (!t) return null;
  const e = t[0].x, s = t[t.length - 1].x, i = t.map((h) => h.y), o = Math.min(...i), a = Math.max(...i), r = (h) => 4 + (h - e) / (s - e) * 18, c = (h) => a === o ? 8 : 13 - (h - o) / (a - o) * 10, d = (h) => Math.round(h * 10) / 10;
  return t.map((h, p) => `${p ? "L" : "M"}${d(r(h.x))} ${d(c(h.y))}`).join("");
}
function Hg(n, t) {
  if (!n.length || t === null || t === void 0 || !Number.isFinite(t)) return [];
  if (t <= n[0].x) return [0];
  const e = n.length - 1;
  if (t >= n[e].x) return [e];
  const s = n.findIndex((i) => i.x >= t);
  return n[s].x === t ? [s] : [s - 1, s];
}
const Dp = "COLOR", Ri = "RGBWW", ol = ["R", "G", "B"], Ug = { R: "RO", G: "GO", B: "BO" }, Wg = 255, Vg = [207, 227, 255], Kg = [255, 217, 160];
function jp(n) {
  const [t, e, s, i, o, a] = n, r = [t, e, s].map((c, d) => Math.min(255, c + i * Vg[d] / 255 + o * Kg[d] / 255) * (a / 100));
  return Yn(r);
}
const ws = {
  type: Dp,
  channels: ol,
  outputs: Ug,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (n) => Yn(n),
  label: (n) => Yn(n)
}, qg = {
  type: Ri,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: jp,
  label: (n) => `${n[5]} %`
}, Gg = { [Dp]: ws, [Ri]: qg };
function Is(n) {
  return Gg[n];
}
function Xg(n) {
  return pn(n, 255);
}
function pn(n, t) {
  return typeof n != "number" || Number.isNaN(n) ? null : Math.round(Math.min(t, Math.max(0, n)));
}
function Vi(n, t = ws) {
  return t.max[n] ?? 255;
}
function Yn(n) {
  return `#${n.map((t) => (Xg(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function al(n) {
  let t = n.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function Jg(n, t, e = /* @__PURE__ */ new Set(), s = ws) {
  return s.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in n.params ? n.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? s.defaults[i];
    return pn(o, Vi(i, s));
  });
}
function Yg(n, t = ws) {
  return t.channels.map((e) => pn(n(t.outputs[e]), Vi(e, t)));
}
function zp(n, t) {
  return n.length === t.channels.length && n.every((e) => e !== null);
}
function ya(n, t = ws) {
  return zp(n, t) ? t.swatch(n) : null;
}
function rl(n, t = ws) {
  return zp(n, t) ? t.label(n) : null;
}
function Bp(n) {
  const t = n.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? Yn(t) : null;
}
function Fp(n) {
  const t = al(n);
  if (!t) return "#000";
  const [e, s, i] = t;
  return 0.299 * e + 0.587 * s + 0.114 * i > 150 ? "#000" : "#fff";
}
function Hp(n) {
  const { h: t } = ee(n), e = Kr(n), s = Math.round(Ps * e.scale), i = Math.min(s, t - Se - 12);
  return { x: Math.round(e.x - s / 2), y: Math.round(e.y - i / 2), w: s, h: i };
}
function Zg(n, t = Wg, e = 255) {
  const s = typeof n == "string" ? n.trim() : "";
  if (!s) return pn(t, e);
  const i = Qt(s);
  return i === null ? null : pn(i, e);
}
function Qg(n, t, e = {}, s = {}, i = ws) {
  return i.channels.map((o) => {
    const a = Vi(o, i);
    if (t.has(o)) return pn(e[o], a);
    const r = s[o];
    return Zg(n[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function ll(n, t, e, s, i = ws) {
  if (t.has(e)) return n;
  const o = pn(s, Vi(e, i));
  return o === null ? n : { ...n, [e]: String(o) };
}
function tb(n, t, e, s, i = ws) {
  if (t.has(e)) return n;
  const o = Qt(s);
  return o === null ? { ...n, [e]: s } : ll(n, t, e, o, i);
}
function Qc(n, t, e) {
  const s = al(e);
  if (!s) return null;
  let i = n;
  return ol.forEach((o, a) => i = ll(i, t, o, s[a])), i;
}
const ie = 8, un = 3.5;
function eb(n, t) {
  const e = Fg(String(n.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function Up(n) {
  return `M0 ${Se}V${ie}a${ie} ${ie} 0 0 1 ${ie} -${ie}H${n - ie}a${ie} ${ie} 0 0 1 ${ie} ${ie}V${Se}Z`;
}
function sb(n, t, e) {
  const s = e - Kh + 2, i = (o, a, r, c) => j`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${s})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return j`${t < n.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: n.max })) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Wp(n, t, e, s = !1, i = 0, o = 0, a = t) {
  const r = i + n.x, c = o + n.y;
  return j`<g class="swatch ${t ? "" : s ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${n.w} height=${n.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? j`<text x=${r + n.w / 2} y=${c + n.h - 4} style="fill:${Fp(t)}">${a ?? t}</text>` : s ? j`<path d="M${r + 4} ${c + 4}L${r + n.w - 4} ${c + n.h - 4}M${r + n.w - 4} ${c + 4}L${r + 4} ${c + n.h - 4}"></path>` : j`<text class="q" x=${r + n.w / 2} y=${c + n.h / 2 + 4}>?</text>`}
  </g>`;
}
function nb(n, t) {
  return t.type !== Ri ? l("Color {hex}", { hex: ya(n, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: Bp(n) ?? "",
    cw: n[3] ?? "",
    ww: n[4] ?? "",
    bri: n[5] ?? ""
  });
}
function ib(n, t, e, s) {
  const i = new Set(s.channels.filter((c) => !e.has(c))), o = Jg(n, t, i, s), a = ya(o, s), r = a ? nb(o, s) : l("Color from wired inputs (shown online)");
  return Wp(Hp(t), a, r, !1, 0, 0, rl(o, s));
}
function ob(n, t) {
  const { w: e, h: s } = Qh(n.params, n.comment), i = Gh(n.params), o = n.comment ? Yh(n.comment, e, i) : [l("Note – double-click to edit")], a = Xh(i), r = Jh(i);
  return j`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? j`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, d) => j`<tspan x="10" y=${r + d * a}>${c}</tspan>`)}</text>
    </g>`;
}
function Vp(n, t, e) {
  const { w: s, h: i } = e ?? Wn(n.params), o = (n.comment ?? "").split(/\r?\n/)[0].trim();
  return j`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${n.id} data-type=${Pt}
       transform="translate(${n.x} ${n.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${qh} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Kp(n.id, 10, 10, !1)}
      ${t ? j`<g class="frame-grip" data-frameresize=${n.id}><title>${l("Drag: resize")}</title>
            <rect x=${s - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${i - 2} L${s - 2} ${i - 10} M${s - 5} ${i - 2} L${s - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function Kp(n, t, e, s) {
  return j`<g class="collapse-btn" data-collapse=${n} transform="translate(${t} ${e})">
    <title>${s ? l("Expand area") : l("Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function ab(n, t, e) {
  const s = t.box, { w: i, h: o } = s, a = t.symbol || l("Area"), r = (c) => {
    var u;
    const d = (c.dir === "in" ? t.inputs : t.outputs)[c.name], h = ((u = s.labels) == null ? void 0 : u[c.name]) ?? c.name, p = c.dir === "out";
    return j`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${h} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${un}></circle>
        <text x=${p ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${p ? "end" : "start"}>${h}</text>
      </g>`;
  };
  return j`
    <g class="block area ${e ? "selected" : ""}" data-id=${n.id} data-type=${Pt} transform="translate(${n.x} ${n.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${s.area ? j`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? j`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${ie + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${ie}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${ie}></rect>
      <path class="header" d=${Up(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${Kp(n.id, 2, 2, !0)}
      ${s.ports.map(r)}
    </g>`;
}
function rb(n, t, e, s) {
  const { w: i, h: o } = ee(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, d = a ? i - c - 4 : 4, h = `M${d} ${r - 9} L${d + c} ${r} L${d} ${r + 9} Z`, p = a ? `M0 ${r} H${d}` : `M${d + c} ${r} H${i}`, u = `M${d} ${r - 11} V${r + 11}`, [f, x] = Object.entries(a ? t.inputs : t.outputs)[0], y = a ? 0 : i, v = String(n.params.name ?? "") || "?";
  return j`
    <g class="block ref ${e ? "selected" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? j`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${h} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : i} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${v}</text>
      ${s ? j`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${x}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${x})</title>
        <circle class="hit" cx=${y} cy=${r} r="8"></circle>
        <circle class="dot" cx=${y} cy=${r} r=${un}></circle>
      </g>
    </g>`;
}
function lb(n, t, e, s) {
  const { w: i, h: o } = ee(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = String(n.params.name ?? "").trim(), d = c ? `hsl(${Pg(c)} 55% 45%)` : t.color, h = 8, p = i - 8, u = 9, f = a ? `M${h} ${r - u} H${p - 8} L${p} ${r} L${p - 8} ${r + u} H${h} Z` : `M${h} ${r - u} H${p} V${r + u} H${h} L${h + 8} ${r} Z`, x = a ? `M0 ${r} H${h}` : `M${p} ${r} H${i}`, [y, v] = Object.entries(a ? t.inputs : t.outputs)[0], g = a ? 0 : i, b = c.length > 9 ? `${c.slice(0, 8)}…` : c || "?";
  return j`
    <g class="block ref jump ${e ? "selected" : ""} ${s != null && s.hot ? "hot" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}: ${c || "?"}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e || s != null && s.hot ? j`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${x} style="stroke:${d}"></path>
      <path class="body ref-body jump-body" d=${f} style="stroke:${d};fill:${d}"></path>
      <text class="jump-name" x=${(h + p) / 2 + (a ? -3 : 3)} y=${r + 4} style="text-anchor:middle;fill:#fff;font-size:10px">${b}</text>
      ${s ? j`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${v}" data-port=${y} data-dir=${a ? "in" : "out"}>
        <title>${y} (${v})</title>
        <circle class="hit" cx=${g} cy=${r} r="8"></circle>
        <circle class="dot" cx=${g} cy=${r} r=${un}></circle>
      </g>
    </g>`;
}
function td(n, t, e) {
  const s = un * 1.8;
  return e ? j`<rect class="dot" x=${n - s / 2} y=${t - s / 2} width=${s} height=${s} rx="1.5"></rect>` : j`<circle class="dot" cx=${n} cy=${t} r=${un}></circle>`;
}
function cb(n, t) {
  const e = _f(n), s = e ? "#e65100" : "#5c6bc0";
  return j`<g class="central ${e ? "on" : ""}" transform="translate(${t - 9} -9)" data-central="1">
    <title>${l("Central control")}\n${Mf(n).join(`
`)}\n${l("Click: open the central block")}</title>
    <circle r="8" cx="0" cy="0" fill="#fff" stroke=${s} stroke-width="1.2"></circle>
    <path d="M0 3 V-2 M-3 -3 A4 4 0 0 1 3 -3 M-5 -5 A7 7 0 0 1 5 -5" fill="none" stroke=${s} stroke-width="1.3" stroke-linecap="round"></path>
    <circle r="1.3" cx="0" cy="-2" fill=${s}></circle>
  </g>`;
}
function ed(n, t, e, s = /* @__PURE__ */ new Set(), i, o) {
  var O;
  if (n.type === ms) return ob(n, e);
  if (n.type === Pt) return Vp(n, e);
  if ((t == null ? void 0 : t.category) === "ref") return rb(n, t, e, i);
  if ((t == null ? void 0 : t.category) === "jump") return lb(n, t, e, i);
  if ((O = t == null ? void 0 : t.box) != null && O.collapsed) return ab(n, t, e);
  const { w: a, h: r } = ee(t, n.params), c = (t == null ? void 0 : t.color) ?? "#9e9e9e", d = Object.entries(ve(t, n.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(n.neg ?? []), u = Sp(n, t), f = _p(t), x = u ? f ? l("no action") : l("no entity") : tp(n), y = f ? l("No action set yet – double-click to set one") : l("No entity chosen yet – double-click to pick one"), v = t ? `${t.title} (${n.type})
${t.desc}${u ? `
${y}` : ""}` : l("Unknown type {type}", { type: n.type }), g = (w) => Se + w * Ht + Ht / 2, b = ep(n.comment), $ = r + (x ? 26 : 13);
  return j`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${u ? "noentity" : ""}" data-id=${n.id} data-type=${n.type}
       transform="translate(${n.x} ${n.y})">
      <title>${v}</title>
      ${e ? j`<rect class="halo" x="-4" y="-4" width=${a + 8} height=${r + 8} rx=${ie + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${a} height=${r} rx=${ie}></rect>
      <rect class="body" width=${a} height=${r} rx=${ie}></rect>
      <path class="header" d=${Up(a)} fill=${c}></path>
      <text class="symbol" x=${a / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t && Is(n.type) ? ib(n, t, s, Is(n.type)) : ""}
      ${t && !Is(n.type) ? (() => {
    const w = Kr(t);
    return Lp(n.type, w.x, w.y, c, w.scale, n.type === "INTERP" ? eb(n, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${o != null && o.length ? cb(o, a) : ""}
      ${t != null && t.variadic ? sb(t.variadic, Ro(t, n.params), r) : ""}
      ${x ? j`<text class="sub" x=${a / 2} y=${r + 13}>${x}</text>` : ""}
      ${b.length ? j`<text class="comment" x=${a / 2} y=${$}>${b.map(
    (w, S) => j`<tspan x=${a / 2} dy=${S ? 12 : 0}>${w}</tspan>`
  )}</text>` : ""}
      ${el(n, t, s).map(
    (w) => j`<g class="const ${w.type} ${w.explicit ? "explicit" : ""}" data-const=${w.name}>
            <title>${l("Constant {name} = {value}", { name: re(t, w.name), value: w.full })}${w.explicit ? "" : ` (${l("default")})`}
${w.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${w.x} y=${w.y} width=${w.w} height=${w.h} rx="4"></rect>
            <text x=${w.x + w.w - 3} y=${w.y + 10.5} text-anchor="end">${w.text}</text>
          </g>`
  )}
      ${d.map(
    ([w, S], A) => {
      var k, N;
      return j`
          <g class="port in ${S} ${Oc(t, "in", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="in">
            <title>${(N = t == null ? void 0 : t.stale) != null && N.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : `${$c(t, w, As(t, "in", w) ? l("DATA bundle") : S)}${S === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(A)} r="8"></circle>
            ${p.has(w) ? j`<circle class="neg" cx=${-un - 1} cy=${g(A)} r=${un + 0.5}></circle>` : td(0, g(A), As(t, "in", w))}
            <text x="8" y=${g(A) + 3.5}>${re(t, w)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([w, S], A) => {
      var k, N;
      return j`
          <g class="port out ${S} ${Oc(t, "out", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="out">
            <title>${(N = t == null ? void 0 : t.stale) != null && N.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : $c(t, w, As(t, "out", w) ? l("DATA bundle") : S)}</title>
            <circle class="hit" cx=${a} cy=${g(A)} r="8"></circle>
            ${td(a, g(A), As(t, "out", w))}
            <text x=${a - 8} y=${g(A) + 3.5} text-anchor="end">${re(t, w)}</text>
          </g>`;
    }
  )}
    </g>`;
}
function sd(n, t) {
  for (let e = 0; e < n.length - 1; e++) {
    const [s, i] = [n[e], n[e + 1]];
    s.x === i.x && t.push(s.x, Math.min(s.y, i.y), Math.max(s.y, i.y));
  }
}
function db(n, t) {
  for (let e = 0; e < n.length - 1; e++) {
    const [s, i] = [n[e], n[e + 1]];
    if (s.y !== i.y) continue;
    const [o, a] = s.x < i.x ? [s.x, i.x] : [i.x, s.x];
    for (let r = 0; r < t.length; r += 3) if (t[r] >= o && t[r] <= a && s.y >= t[r + 1] && s.y <= t[r + 2]) return !0;
  }
  return !1;
}
class hb {
  constructor() {
    this.last = null, this.parts = /* @__PURE__ */ new WeakMap();
  }
  of(t) {
    var h;
    if (((h = this.last) == null ? void 0 : h.layout) === t) return this.last.geo;
    const e = t.lines;
    let s;
    const i = this.last;
    if (!i) s = vr(e);
    else {
      const p = /* @__PURE__ */ new Map();
      i.layout.lines.forEach((v, g) => p.set(v.pts, { net: v.net, hops: i.hops[g] }));
      const u = e.map((v) => {
        var g;
        return ((g = p.get(v.pts)) == null ? void 0 : g.net) === v.net;
      }), f = /* @__PURE__ */ new Set();
      e.forEach((v, g) => u[g] && f.add(v.pts));
      const x = [];
      e.forEach((v, g) => u[g] || sd(v.pts, x));
      for (const v of i.layout.lines) f.has(v.pts) || sd(v.pts, x);
      const y = e.map((v, g) => !u[g] || db(v.pts, x));
      s = vr(e, void 0, void 0, (v) => y[v]), e.forEach((v, g) => y[g] || (s[g] = p.get(v.pts).hops));
    }
    const o = new Set(t.junctions.map((p) => `${p.x},${p.y}`)), a = e.map((p, u) => {
      const f = p.pts.filter((v) => o.has(`${v.x},${v.y}`)).map((v) => `${v.x},${v.y}`).join(";"), x = this.parts.get(p.pts);
      if (x && x.sharp === f && (x.hops === s[u] || JSON.stringify(x.hops) === JSON.stringify(s[u])))
        return x.hops = s[u], x;
      const y = { hops: s[u], sharp: f, d: cp(p.pts, void 0, s[u], void 0, o), ...ry(p.pts, s[u]) };
      return this.parts.set(p.pts, y), y;
    }), r = a.map((p) => p.d), c = e.map((p, u) => ({ l: p, d: a[u].arc, gap: a[u].gap })).filter((p) => p.d), d = { paths: r, bridges: c, gap: c.map((p) => p.gap).join("") };
    return this.last = { layout: t, geo: d, hops: s }, d;
  }
}
const pb = 8;
function qp(n, t, e) {
  var s;
  return (s = Object.entries(ve(n, t)).find(([, i]) => tl(e, i))) == null ? void 0 : s[0];
}
function ub(n, t, e) {
  const s = e.trim().toLowerCase(), i = (o) => !s || o.type.toLowerCase().startsWith(s) || o.symbol.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return n.filter((o) => o.type !== ms && o.type !== Pt && qp(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, pb).map((o) => o.e);
}
function fb(n, t, e, s, i, o) {
  const a = jt({ ...n, x: 0, y: 0 }, t).find((h) => h.dir === "in" && h.name === e), r = Math.ceil((s.x + 3 * P) / P) * P;
  let c = s.y - a.y;
  const d = (h) => !o.some((p) => r < p.x + p.w + pt && p.x < r + i.w + pt && h < p.y + p.h + 2 * pt && p.y < h + i.h + 2 * pt);
  for (let h = 0; h < 50 && !d(c); h++) c += P;
  return { x: r, y: c };
}
const mb = 250, yb = 30;
class gb {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * yb : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > mb;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(s || i), dy: 0 } : (o && (this.mouse = bb(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -s, dy: -i });
  }
}
function bb(n) {
  if (n.deltaMode !== 0) return !0;
  if (n.deltaX !== 0) return !1;
  const t = n.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(n.deltaY) && Math.abs(n.deltaY) >= 50;
}
const _r = "BLINDS", Di = 8, Gp = /^[A-Za-z][A-Za-z0-9]{0,19}$/, Us = (n) => n !== null && typeof n == "object" && !Array.isArray(n);
function Wo(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Bs(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Us(i)) return { ok: !1 };
    const o = {
      name: typeof i.name == "string" ? i.name : "",
      window: typeof i.window == "number" ? i.window : 0,
      door: i.door === !0
    };
    Us(i.override) && Object.keys(i.override).length && (o.override = i.override), s.push(o);
  }
  return { ok: !0, rows: s };
}
function vb(n) {
  return n.map((t) => {
    const e = { name: t.name, window: t.window, door: t.door };
    return t.override && Object.keys(t.override).length && (e.override = t.override), e;
  });
}
function Xp(n) {
  if (!n.length) return [l("At least one blind is needed.")];
  const t = [];
  n.length > Di && t.push(l("At most {n} blinds.", { n: Di }));
  const e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    const o = i + 1;
    Gp.test(s.name) ? e.has(s.name) ? t.push(l("Blind {n}: the name {name} is used twice.", { n: o, name: s.name })) : e.add(s.name) : t.push(l("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n: o })), (!Number.isInteger(s.window) || s.window < 0) && t.push(l("Blind {n}: window must be a whole number from 0.", { n: o }));
  }), t;
}
function xb(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    (!Gp.test(s.name) || e.has(s.name)) && t.add(i), e.add(s.name);
  }), t;
}
function $b(n) {
  if (n.length >= Di) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "blind";
  for (let s = 2; t.has(e); s++) e = `blind${s}`;
  return [...n, { name: e, window: 1, door: !1 }];
}
function wb(n, t) {
  return n.length > 1 ? n.filter((e, s) => s !== t) : n;
}
function nd(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function ui(n, t, e) {
  return n.map((s, i) => {
    if (i !== t) return s;
    const o = { ...s, ...e };
    return (!o.override || !Object.keys(o.override).length) && delete o.override, o;
  });
}
const kb = ["south_window", "roof_window", "patio_door", "awning"];
function Jp(n) {
  return n ? kb.filter((t) => t in n.presets).map((t) => ({ name: t, title: n.texts.presets[t] ?? t })) : [];
}
function Mb(n, t, e) {
  const s = t == null ? void 0 : t.presets[e];
  return s ? { ...n, override: { ...n.override ?? {}, ...s } } : n;
}
function id(n, t) {
  var s;
  const e = n.override;
  return !e || !t ? "" : ((s = Jp(t).find(({ name: i }) => Object.entries(t.presets[i]).every(([o, a]) => e[o] === a))) == null ? void 0 : s.name) ?? "";
}
function Sb(n) {
  const t = n.trim();
  if (!t) return { ok: !0, value: void 0 };
  const e = Bs(t);
  return e.ok && Us(e.value) ? { ok: !0, value: Object.keys(e.value).length ? e.value : void 0 } : { ok: !1 };
}
function _b(n) {
  const t = n.trim();
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const ji = 8, od = 720;
function Yp(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Bs(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Us(i)) return { ok: !1 };
    s.push({
      name: typeof i.name == "string" ? i.name : "",
      max_h: typeof i.max_h == "number" ? i.max_h : 0,
      set: Us(i.set) ? i.set : {}
    });
  }
  return { ok: !0, rows: s };
}
function Eb(n) {
  return n.map((t) => ({ name: t.name, max_h: t.max_h, set: t.set }));
}
function Zp(n, t, e) {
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
function Qp(n, t) {
  const e = [];
  n.length > ji && e.push(l("At most {n} profiles.", { n: ji }));
  const s = /* @__PURE__ */ new Set();
  return n.forEach((i, o) => {
    const a = o + 1;
    !i.name.trim() || i.name.length > 30 ? e.push(l("Profile {n}: a name of 1 to 30 characters.", { n: a })) : s.has(i.name) ? e.push(l("Profile {n}: the name {name} is used twice.", { n: a, name: i.name })) : s.add(i.name), (!Number.isFinite(i.max_h) || i.max_h < 0 || i.max_h > od) && e.push(l("Profile {n}: max_h from 0 to {max} hours (0 = unlimited).", { n: a, max: od }));
    for (const [r, c] of Object.entries(i.set)) {
      const d = Zp(t, r, c);
      d && e.push(l("Profile {n}: {problem}", { n: a, problem: d }));
    }
  }), e;
}
function Ob(n) {
  if (n.length >= ji) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "profile1";
  for (let s = 2; t.has(e); s++) e = `profile${s}`;
  return [...n, { name: e, max_h: 0, set: {} }];
}
function Tb(n, t) {
  return n.filter((e, s) => s !== t);
}
function ad(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function fi(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
function Ab(n, t) {
  var o;
  const s = Object.keys((t == null ? void 0 : t.fields) ?? {}).find((a) => !(a in n.set)) ?? "";
  if (!s) return n;
  const i = (o = t == null ? void 0 : t.fields[s]) == null ? void 0 : o.default;
  return { ...n, set: { ...n.set, [s]: i ?? 0 } };
}
function Cb(n, t) {
  const e = { ...n.set };
  return delete e[t], { ...n, set: e };
}
function Nb(n, t, e) {
  const s = e.key ?? t;
  if (s !== t && s in n.set) return n;
  const i = {};
  for (const [o, a] of Object.entries(n.set))
    o === t ? i[s] = e.value !== void 0 ? e.value : a : i[o] = a;
  return { ...n, set: i };
}
function Pb(n, t, e) {
  var a;
  const s = n == null ? void 0 : n.fields[t], i = e.trim();
  if ((a = s == null ? void 0 : s.options) != null && a.length || typeof (s == null ? void 0 : s.default) == "string") return { ok: !0, value: e };
  if (i === "true" || i === "false") return { ok: !0, value: i === "true" };
  if (i === "null" || i === "") return { ok: !0, value: null };
  const o = Number(i);
  return Number.isFinite(o) ? { ok: !0, value: o } : { ok: !1 };
}
const Vo = [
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
function tu(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Bs(t);
  if (!e.ok || !Us(e.value)) return { ok: !1 };
  const s = [];
  for (const [i, o] of Object.entries(e.value)) {
    if (typeof o != "string") return { ok: !1 };
    s.push({ key: i, value: o });
  }
  return { ok: !0, rows: s };
}
function Lb(n) {
  return Object.fromEntries(n.map((t) => [t.key, t.value]));
}
function eu(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  for (const s of n)
    Vo.includes(s.key) ? e.has(s.key) && t.push(l("The text key {key} is used twice.", { key: s.key })) : t.push(l("Unknown text key {key}.", { key: s.key || "?" })), e.add(s.key);
  return t;
}
function Ib(n) {
  const t = new Set(n.map((e) => e.key));
  return [...n, { key: Vo.find((e) => !t.has(e)) ?? "", value: "" }];
}
function Rb(n, t) {
  return n.filter((e, s) => s !== t);
}
function rd(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
const ld = 64;
function Db(n, t) {
  if (!Us(t)) return [];
  const e = [];
  if (Array.isArray(n))
    for (const i of n) Us(i) && typeof i.name == "string" && e.push(i.name);
  else e.push("blind");
  const s = [];
  for (const i of e) {
    const o = t[`why_${i}`];
    typeof o == "string" && o && s.push({ name: i, why: o });
  }
  return s;
}
function jb(n, t) {
  const e = t ? `${n.name}: ${n.why}` : n.why;
  return e.length > ld ? `${e.slice(0, ld - 1)}…` : e;
}
const Kn = (n, t) => `${n}.${t}`;
function ki(n) {
  const t = Math.max(0, Math.ceil(n));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${i}` : `${s}:${i}`;
}
class ga {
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
    return this.values.get(Kn(t, e));
  }
  forced(t, e) {
    return this.forces.has(Kn(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Kn(t, e)) && !this.forced(t, e);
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
function Ve(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(s)));
  }
  return nu(typeof n == "string" ? `"${n}"` : JSON.stringify(n), su);
}
const su = 24;
function nu(n, t) {
  return n.length > t ? `${n.slice(0, t - 1)}…` : n;
}
function ao(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function cd(n, t) {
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
function zb(n, t) {
  const e = typeof n == "boolean" ? Number(n) : typeof n == "number" ? n : Number(n);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Bb(n, t, e = []) {
  const s = `${t}/`, i = new ga(), o = (r, c) => {
    for (const [d, h] of r) d.startsWith(s) && c.set(d.slice(s.length), h);
  };
  o(n.values, i.values), o(n.blocks, i.blocks), o(n.forces, i.forces), o(n.hands, i.hands), o(n.timers, i.timers), o(n.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const h of r.outputs)
      for (const p of [i.values, i.forces, i.hands]) {
        const u = p.get(Kn(`${r.id}/${h}`, "OUT"));
        u !== void 0 && !p.has(Kn(r.id, h)) && p.set(Kn(r.id, h), u);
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
const Fb = 1e5;
function Hb(n, t, e = Fb) {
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
function dd(n, t) {
  return n == null || t !== "TEXT" && t !== "DATA" || typeof n == "boolean" || typeof n == "number" ? !1 : (typeof n == "string" ? n.length + 2 : (JSON.stringify(n) ?? "").length) > su;
}
const Ub = {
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
  bug: "M9 9a3 3 0 0 1 6 0v1H9zM8 10h8v6a4 4 0 0 1-8 0zM12 10v10M3 11h5M16 11h5M4 18l4-2M20 18l-4-2M5 5l3 2M19 5l-3 2",
  blocks: "M4 4h7v7H4zM4 15h7v5H4zM15 4h5v5h-5zM17.5 13v8M13.5 17h8"
};
function lt(n, t = 18) {
  return j`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Ub[n] ?? ""}></path></svg>`;
}
const hd = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], iu = [5, 20, 60, 180], Wb = 20;
function Vb(n) {
  const t = Number(n);
  return iu.includes(t) ? t : Wb;
}
function Kb(n, t) {
  let e = 0, s = n.length - 1, i = -1;
  for (; e <= s; ) {
    const o = e + s >> 1;
    n[o][0] <= t ? (i = o, e = o + 1) : s = o - 1;
  }
  return i;
}
function qb(n, t) {
  if (!n) return;
  const e = Kb(n, t);
  return e < 0 ? void 0 : n[e][1];
}
function pd(n, t) {
  const e = new ga();
  for (const [s, i] of Object.entries(n.series)) {
    const o = qb(i, t);
    o !== void 0 && e.values.set(s, o);
  }
  for (const [s, i] of Object.entries(n.status)) e.blocks.set(s, i);
  return e.status = n.error && n.error_t !== null && t >= n.error_t ? "error" : "running", e.error = e.status === "error" ? n.error : null, e.version = Math.round(t), e;
}
function ou(n) {
  return !!(n != null && n.length) && n.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Gb(n) {
  return !!(n != null && n.some(([, t]) => typeof t == "boolean")) && n.every(([, t]) => t === null || typeof t == "boolean");
}
const cl = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, Xb = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, Jb = 6;
function Yb(n, t) {
  const e = [];
  for (const s of n.blocks)
    if (cl.test(s.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${s.id}.`) && e.push(i);
  for (const s of n.blocks) Xb.test(s.type) && e.push(`${s.id}.IN`);
  return e.filter((s) => ou(t.series[s])).slice(0, Jb);
}
function Zb(n, t, e, s) {
  if (s === "in") {
    const i = n.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function Qb(n, t) {
  return n.includes(t) ? n.filter((e) => e !== t) : [...n, t];
}
function tv(n, t) {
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
  return { x: s, ys: i, bool: t.map((o) => Gb(n.series[o])) };
}
function au(n, t, e) {
  const s = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? n.map((a) => o.format(s(a))) : n.map((a, r) => {
    const c = s(a), d = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || d ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function ev(n, t) {
  var e, s;
  return ((e = n.write_counts) == null ? void 0 : e[t]) ?? ((s = n.writes[t]) == null ? void 0 : s.length) ?? 0;
}
const sv = ["constant", "step", "ramp", "sine", "pulse"], nv = ["constant", "step", "pulse"], ru = 86400, qn = 31 * ru, Fa = 1e-6, fn = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: ru, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, dl = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function iv(n) {
  return dl.has(n) ? "" : n === "phase" ? "°" : "s";
}
function lu(n) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[n] ?? n;
}
function ov(n) {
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
function ba(n) {
  return n === "BOOL" ? nv : n === "REAL" || n === "INT" ? sv : [];
}
function av(n, t, e) {
  const s = { kind: n };
  for (const [i, o] of Object.entries(fn[n])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? s[i] = a : s[i] = t === "BOOL" && dl.has(i) ? o !== 0 : o;
  }
  return s;
}
function rv(n, t) {
  var s;
  const e = [];
  for (const i of n.blocks) {
    if (!cl.test(i.type)) continue;
    const o = (s = t.get(i.type)) == null ? void 0 : s.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !ba(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function Er(n) {
  var t;
  return ((t = n.sim) == null ? void 0 : t.signals) ?? {};
}
const hl = (n, t) => {
  var s;
  const e = n[t] ?? ((s = fn[n.kind]) == null ? void 0 : s[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function lv(n, t, e = "REAL") {
  const s = (o) => hl(n, o);
  let i;
  switch (n.kind) {
    case "step":
      i = t >= s("at") - Fa ? s("to") : s("from");
      break;
    case "ramp": {
      const o = s("start"), a = s("duration");
      a <= 0 ? i = t >= o - Fa ? s("to") : s("from") : t <= o ? i = s("from") : t >= o + a ? i = s("to") : i = s("from") + (s("to") - s("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = s("offset") + s("amplitude") * Math.sin(2 * Math.PI * t / s("period") + s("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = s("period");
      i = ((t + Fa) % o + o) % o < s("width") ? s("high") : s("low");
      break;
    }
    default:
      i = s("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function cv(n, t, e, s = 120) {
  const i = [];
  for (let o = 0; o <= s; o++) {
    const a = e * o / s, r = lv(n, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function Ha(n) {
  const t = (s) => hl(n, s);
  let e = 3600;
  return n.kind === "sine" || n.kind === "pulse" ? e = 2 * t("period") : n.kind === "step" ? e = 2 * Math.max(t("at"), 1) : n.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(qn, Math.max(60, e || 3600));
}
function dv(n, t, e) {
  if (!n.length) return "";
  const s = n.map((p) => p[0]), i = n.map((p) => p[1]), o = Math.min(...s), a = Math.max(...s) - o || 1, r = Math.min(...i), c = Math.max(...i), d = 2, h = (p) => c === r ? e / 2 : d + (c - p) / (c - r) * (e - 2 * d);
  return n.map((p, u) => `${u ? "L" : "M"}${((p[0] - o) / a * t).toFixed(1)},${h(p[1]).toFixed(1)}`).join("");
}
function cu(n, t, e) {
  const s = { kind: n }, i = {};
  for (const o of Object.keys(fn[n])) {
    const a = e[o];
    if (typeof a == "boolean") {
      s[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Qt(a ?? "");
    r === null ? i[o] = l("A number is needed") : s[o] = r;
  }
  return { spec: s, errors: { ...hv(s, t), ...i } };
}
function hv(n, t) {
  const e = {};
  ba(t).includes(n.kind) || (e.kind = l("Not available for this input"));
  const s = (i) => hl(n, i);
  (n.kind === "sine" || n.kind === "pulse") && (s("period") >= 2 && s("period") <= qn || (e.period = l("Between 2 s and 31 days"))), n.kind === "pulse" && !(s("width") >= 0 && s("width") <= s("period")) && (e.width = l("Between 0 and the period")), n.kind === "ramp" && !(s("duration") >= 0 && s("duration") <= qn) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in fn[n.kind] && !(Math.abs(s(i)) <= qn) && (e[i] = l("At most 31 days"));
  return e;
}
function du(n) {
  const t = {};
  for (const e of Object.keys(fn[n.kind])) {
    const s = n[e] ?? fn[n.kind][e];
    t[e] = typeof s == "boolean" ? s : String(s);
  }
  return t;
}
function pv(n) {
  const t = (e) => {
    var s;
    return String(n[e] ?? ((s = fn[n.kind]) == null ? void 0 : s[e]) ?? "");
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
function uv(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    JSON.stringify(n[s] ?? null) !== JSON.stringify(t[s] ?? null) && (e[s] = t[s] ?? null);
  return e;
}
class fv {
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
function ud(n) {
  return n.startsWith("signal:") ? l("test signal ({kind})", { kind: lu(n.slice(7)) }) : n.startsWith("ref:") ? l("replayed from plan {id}", { id: n.slice(4) }) : n === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : n === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : n;
}
function Ua(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function mv(n) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(n)) return null;
  const t = new Date(n).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function yv(n, t) {
  return n === null ? l("Choose a date and time") : n >= t ? l("The start must be in the past") : n < t - qn ? l("The start can be at most 31 days back") : "";
}
function gv(n, t) {
  const e = {};
  for (const s of n) {
    const i = t[s.id];
    e[s.id] = i && ba(s.type).includes(i.kind) ? { kind: i.kind, raw: du(i) } : { kind: "", raw: {} };
  }
  return e;
}
function bv(n, t, e) {
  if (!t) return { kind: "", raw: {} };
  const s = { kind: t };
  for (const [i, o] of Object.entries(n.raw)) {
    if (!dl.has(i)) continue;
    const a = typeof o == "boolean" ? o : Qt(o);
    a !== null && (s[i] = a);
  }
  return { kind: t, raw: du(av(t, e, s)) };
}
function fd(n, t) {
  const e = {}, s = {};
  for (const i of n) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = cu(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (s[i.id] = a.errors);
  }
  return { signals: e, errors: s };
}
const vv = [1, 10, 60, 600], xv = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function $v(n) {
  return n.target === null || n.target <= n.now ? "" : `+${ln(n.target - n.now)}`;
}
function wv(n) {
  return !n.done && (n.target ?? n.now) < n.t1;
}
function pl(n) {
  return l("Block {block} failed at {time}: {text}", { block: n.block, time: Tr(n.t), text: n.text });
}
function kv(n) {
  var s;
  const t = (s = n.block_errors) == null ? void 0 : s[0];
  if (!t) return null;
  const e = n.block_error_count ?? n.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${pl(t)}`;
}
function Mv(n) {
  const t = n.block_errors ?? 0;
  return !t || !n.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: pl(n.last_block_error) };
}
const Sv = 6e4;
function _v(n, t) {
  return !!n && n.session !== "" && n.ended === null && t;
}
function Ev(n) {
  const t = Object.entries(n.writes).map(([e, s]) => `${e}: ${s}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), n.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: n.fed_back ?? 0 })), n.write_back && n.write_back_from != null && n.now < n.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function Ko(n) {
  return !!n && cl.test(n);
}
const md = { YES: "yes", NO: "no", ALT: "alt" };
function Ov(n, t, e, s) {
  return n === "ASK" && s === !0 && md[e] ? { action: "answer", block_id: t, value: md[e] } : Ko(n) && e === "OUT" && s !== null ? { action: "set_input", block_id: t, value: s } : s === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: s };
}
class Or {
  constructor() {
    this.live = new ga(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${ln(this.info.now - this.info.t0)}` : "";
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
function ln(n) {
  const t = Math.max(0, Math.floor(n)), e = Math.floor(t / 86400), s = t % 86400;
  if (!e) return ki(s);
  const i = Math.floor(s / 3600), o = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), a = String(s % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function Tr(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function Tv(n) {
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
function Av(n, t) {
  return n.from === "now" && n.states === "live" && t ? "live" : "fresh";
}
function Cv(n, t) {
  if (n.from === "now") return { start: "now" };
  const e = mv(n.at), s = yv(e, t);
  return s ? { error: s } : { start: { at: e } };
}
const Nv = 1180, Pv = 900, Lv = 600, Iv = 500;
function yd(n, t) {
  return { size: n <= Lv ? "phone" : n <= Nv ? "compact" : "full", short: t > 0 && t <= Iv, drawers: n <= Pv };
}
const Rv = "Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them", Dv = "Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)", jv = "Debug: timeline of every block, also across restarts (24 h)";
function hu(n) {
  const t = !n.editor || n.typeEdit;
  return [
    { action: "simulation", label: n.simStarting ? "Starting…" : "Simulation", disabled: t || !!n.simStarting, active: !!n.sim, title: Dv },
    { action: "backtest", label: "Backtest", disabled: t, active: !!n.backtest, title: Rv }
  ];
}
function gd(n, t) {
  return n && !t ? "stop" : "start";
}
function bd(n) {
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
    ...hu(n),
    { action: "debug", label: "Debug", title: jv },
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
const zv = 0.55;
function Bv(n, t) {
  return Math.min(n, t) < 600 ? zv : 0;
}
function Fv(n, t) {
  if (!t) return 0;
  const e = Math.round(n - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Hv(n, t, e) {
  return n === "1" ? !0 : n === "0" ? !1 : t && !e;
}
function Uv(n) {
  return n.live && !n.drill && !n.backtest && !n.revision && !n.locked;
}
const Wv = 10, pu = 500, Vv = 400, Kv = 30, qv = 26, Gv = 14;
function qo(n, t, e = Wv) {
  return Math.hypot(t.x - n.x, t.y - n.y) > e;
}
function Xv(n, t, e, s) {
  const i = { x: (n.x + t.x) / 2, y: (n.y + t.y) / 2 }, o = { x: (e.x + s.x) / 2, y: (e.y + s.y) / 2 }, a = Math.hypot(t.x - n.x, t.y - n.y), r = Math.hypot(s.x - e.x, s.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class Jv {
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
    return this.pts.set(t, e), Xv(a, r, this.pts.get(i), this.pts.get(o));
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
class Yv {
  constructor() {
    this.last = null;
  }
  hit(t, e, s) {
    const i = this.last;
    return i && i.key === t && s - i.t < Vv && !qo(i.p, e, Kv) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: s }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Zv(n, t, e) {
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
var Qv = Object.defineProperty, Xt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Qv(t, e, i), i;
};
const tx = () => {
  var n;
  return !!((n = window.matchMedia) != null && n.call(window, "(pointer: coarse)").matches);
}, Ar = "application/x-yaac-block", Cr = "application/x-yaac-snippet", kl = class kl extends zt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.viewer = null, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Jv(), this.press = null, this.dblTap = new Yv(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.hoverJump = "", this.onPointerDown = (t) => {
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? qv : Gv;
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
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && ce(((d = this.editor.model.block(s.id)) == null ? void 0 : d.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: s.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(s.id);
            return;
          }
          this.lastPortClick = { key: u, t: f };
          const x = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && Ko((h = this.editor.model.block(s.id)) == null ? void 0 : h.type)) {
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
        if (s.touch && !qo(s.start, e)) return;
        s.moved = qo(s.start, e, 3), s.moved && clearTimeout(s.timer);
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
      const e = this.targetOf(t), s = e.kind === "block" || e.kind === "port" || e.kind === "refjump" ? e.id : "", i = s && Hs(((a = (o = this.editor) == null ? void 0 : o.model.block(s)) == null ? void 0 : a.type) ?? "") ? s : "";
      i !== this.hoverJump && (this.hoverJump = i);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new gb(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Ar) || (s = t.dataTransfer) != null && s.types.includes(Cr)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(Cr);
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
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(Ar);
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
    }, this.wireGeo = new hb();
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
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), pu)), this.press = o;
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
    const a = o.kind === "block" && Hs(((p = i.model.block(o.id)) == null ? void 0 : p.type) ?? ""), r = o.kind === "block" ? { kind: "block", selected: i.selection.has(o.id), jump: a, blinds: ((u = i.model.block(o.id)) == null ? void 0 : u.type) === "BLINDS" } : o.kind === "wire" ? { kind: "wire" } : o.kind === "port" ? { kind: "port", dir: o.dir, bool: o.dir === "out" || ss(i.model, ...this.real(o), "in") === "BOOL" } : o.kind === "canvas" ? { kind: "canvas" } : null;
    if (!r) return !1;
    const c = Zv(r, i.selection.size, !!this.memo), d = Math.max(8, Math.min(e.x, this.clientWidth - 216)), h = Math.max(8, Math.min(e.y, this.clientHeight - c.length * 42 - 16));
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
    return m`<div class="cm-back" @pointerdown=${(s) => {
      s.stopPropagation(), this.menu = null;
    }}></div>
      <div class="cmenu" role="menu" style="left:${t.x}px;top:${t.y}px" @pointerdown=${e}>
        ${t.items.map((s) => m`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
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
        return j`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return j`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const s = t.busHandle();
    if (!s) return "";
    const i = Math.max(14, Math.min(36, s.len - 8));
    return j`<g class="bus-grip" data-busgrip=${s.net} transform="translate(${s.x} ${s.y})">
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
    const s = this.editor, i = sg(s.model, t, e);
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
    const e = t.text.trim(), s = Qt(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && jt(s, Q(e.model.catalog, s)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((h = s.neg) != null && h.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(tx() ? 16 : 11, 10 * o)}px`;
    return m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${d}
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
    const e = (s = this.editor) == null ? void 0 : s.fit(t.width, t.height, this.fitWhole ? 0 : Bv(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, d;
    const s = this.editor.model.block(t), i = s && ((r = Q(this.editor.model.catalog, s)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((d = this.live) == null ? void 0 : d.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : Ve(o, i);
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
    return j`${t.shownBlocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!s.length) return "";
      const { w: i } = ee(Q(t.model.catalog, e), e.params), o = l("MANUAL");
      return j`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = cd(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, s = e && t.model.block(e.id), i = s && Q(t.model.catalog, s), o = i && jt(s, i).find((y) => y.dir === "out" && y.name === e.port), a = i == null ? void 0 : i.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var y;
      return (y = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : y.focus();
    }));
    const c = ub([...t.model.catalog.values()], a, this.qaText), d = Math.min(this.qaIndex, c.length - 1), h = (y) => {
      var v;
      y && (t.addAfter(y.type), t.quickAdd ? (v = this.renderRoot.querySelector(".quick-add input")) == null || v.focus() : this.focus());
    }, p = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), f = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), x = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return m`<div class="quick-add" style="left:${f}px;top:${x}px" @pointerdown=${(y) => y.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(y) => {
      this.qaText = y.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && p()}
        @keydown=${(y) => {
      if (y.stopPropagation(), y.key === "Escape") p();
      else if (y.key === "Enter") h(c[d]);
      else if (y.key === "ArrowDown") this.qaIndex = Math.min(d + 1, c.length - 1);
      else if (y.key === "ArrowUp") this.qaIndex = Math.max(d - 1, 0);
      else return;
      y.preventDefault();
    }} />
      ${c.length ? c.map((y, v) => m`<div class="qa-item ${v === d ? "sel" : ""}" @pointerdown=${(g) => g.preventDefault()}
              @click=${() => h(y)} @pointerenter=${() => this.qaIndex = v}>
              <b style="background:${y.color}">${Op(y)}</b><span>${y.title}</span><small>${y.type}</small></div>`) : m`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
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
    const i = Hb(e, t.type), o = t.edit ? s.text : i.text, a = () => {
      var h;
      (h = navigator.clipboard) == null || h.writeText(o).then(() => {
        this.viewer && (this.viewer = { ...this.viewer, copied: !0 });
      }, () => {
      });
    }, r = (d = this.live) == null ? void 0 : d.forced(t.id, t.port);
    return m`<div class="viewer" @pointerdown=${(h) => h.stopPropagation()}
      @keydown=${(h) => {
      h.stopPropagation(), h.key === "Escape" && this.closeViewer();
    }}>
      <div class="bar">
        <span class="t">${t.id}.${t.port}${t.edit ? ` · ${l("Edit and force")}` : t.paused ? ` · ${l("Frozen")}` : ""}</span>
        ${t.edit ? "" : m`<button class=${t.paused ? "on" : ""} title=${l("Freeze the view so you can read it")}
              @click=${() => {
      var h;
      return this.viewer = { ...t, paused: !t.paused, frozen: (h = this.live) == null ? void 0 : h.value(t.id, t.port) };
    }}>${t.paused ? l("Resume") : l("Pause")}</button>`}
        <button title=${l("Copy the value to the clipboard")} @click=${a}>${t.copied ? l("Copied") : l("Copy")}</button>
        ${t.edit ? m`<button class="f" @click=${() => this.applyForceText()}>${l("Force")}</button>
              ${r ? m`<button @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}` : ""}
        <button title=${l("Close")} aria-label=${l("Close")} @click=${() => this.closeViewer()}>${lt("close", 14)}</button>
      </div>
      ${t.edit ? m`<textarea class=${s.error ? "error" : ""} spellcheck="false" .value=${s.text}
            @input=${(h) => this.forceEdit = { ...s, text: h.target.value, error: !1 }}></textarea>` : m`<pre class=${t.type === "TEXT" ? "wrap" : ""}>${i.text}</pre>`}
      ${i.cut && !t.edit ? m`<div class="note">${l("Value cut: too large to show in full")}</div>` : ""}
    </div>`;
  }
  renderForcePop() {
    var u, f, x;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && jt(s, Q(e.model.catalog, s)).find((y) => y.dir === "out" && y.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), r = (f = s.hand) == null ? void 0 : f[t.port], c = this.sim && t.port === "OUT" && Ko(s.type), d = c ? l("Set") : l("Force"), h = `${t.id}.${t.port} = ${Ve((x = this.live) == null ? void 0 : x.value(t.id, t.port), t.type)}`, p = () => {
      const y = cd(t.text, t.type);
      y === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: y });
    };
    return m`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(y) => y.stopPropagation()}
      @keydown=${(y) => {
      y.stopPropagation(), y.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${h}</span>
      ${t.type === "TEXT" || t.type === "DATA" ? m`<button title=${l("Show the full value")} aria-label=${l("Show the full value")} @click=${() => this.openViewer(t.id, t.port, t.type, !0)}>${lt("maximize", 14)}</button>` : ""}
      ${t.type === "BOOL" ? m`<button class="f" title=${c ? l("Set the input to 1 (true)") : l("Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${c ? l("Set the input to 0 (false)") : l("Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : m`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(y) => this.forceEdit = { ...t, text: y.target.value, error: !1 }}
              @keydown=${(y) => y.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${c ? l("Set the input to this value") : l("Force this value")} @click=${() => this.applyForceText()}>${d}</button>`}
      ${a ? m`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : m`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? m`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : m`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${p}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? m`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((a) => [a.id, a])), i = new Map(e.wires.map((a) => [`${a.to[0]}.${a.to[1]}`, a.from])), o = new Set(e.wires.map((a) => `${a.from[0]}.${a.from[1]}`));
    return j`${e.shownBlocks.map((a) => {
      const r = Q(e.model.catalog, a);
      if (!r) return "";
      const { w: c, h: d } = ee(r, a.params), h = t.blockStatus(a.id), u = Object.keys(r.outputs).some((v) => t.forced(a.id, v)) ? "forced" : h === "invalid" || h === "error" ? h : "", f = t.errors.get(a.id), x = f ? nu(ae(f), 60) : "", y = u === "forced" ? l("Output forced") : u === "invalid" ? l("Invalid: input or output without a valid value") : u === "error" ? f ? ae(f) : l("Error in block") : "";
      return j`<g class="live">
        ${u ? j`<rect class="bstat ${u}" x=${a.x - 3} y=${a.y - 3} width=${c + 6} height=${d + 6} rx="10"><title>${y}</title></rect>` : ""}
        ${f ? j`<g class="block-err" transform="translate(${a.x} ${a.y - 34})"><title>${ae(f)}</title>
            <rect width=${x.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${x}</text></g>` : ""}
        ${a.type === _r ? this.renderBlindWhys(a, t, f ? 17 : 0) : ""}
        ${jt(a, r).filter((v) => v.dir === "out").map((v) => {
        const g = r.outputs[v.name], b = t.value(a.id, v.name), $ = t.forced(a.id, v.name), O = t.hand(a.id, v.name), w = `${$ ? "F " : O ? "H " : ""}${Ve(b, g)}`, S = w.length * 5.8 + 8, A = `${g} ${g === "BOOL" ? ao(b) : ""} ${b == null ? "invalid" : ""} ${$ ? "forced" : O ? "hand" : ""}`, k = o.has(`${a.id}.${v.name}`) ? 0 : 10.5, N = dd(b, g);
        return j`<g class="live-val ${A} ${N ? "clipped" : ""}" pointer-events=${N ? "all" : "none"}
            @pointerdown=${N ? (z) => z.stopPropagation() : _} @click=${N ? () => this.openViewer(a.id, v.name, g, !1) : _}>
            ${N ? j`<title>${l("Show the full value")}</title>` : ""}
            <rect x=${v.x + 6} y=${v.y - 17 + k} width=${S} height="13" rx="4"></rect>
            <text x=${v.x + 10} y=${v.y - 7.5 + k}>${w}</text></g>`;
      })}
        ${a.type === "SEL" || a.type === "SEL_DATA" ? this.renderSelLive(a, r, t, i) : ""}
        ${Is(a.type) ? this.renderColorLive(a, r, t, Is(a.type)) : ""}
        ${jt(a, r).filter((v) => v.dir === "in").map((v) => {
        var z;
        const g = i.get(`${a.id}.${v.name}`);
        if (!g) return "";
        const b = r.inputs[v.name] ?? "REAL";
        let $ = t.value(g[0], g[1]);
        b === "BOOL" && ((z = a.neg) != null && z.includes(v.name)) && typeof $ == "boolean" && ($ = !$);
        const O = Ve($, b), w = O.length * 5.8 + 8, S = s.get(g[0]), A = S && jt(S, Q(e.model.catalog, S)).find((K) => K.dir === "out" && K.name === g[1]);
        if (A && Math.abs(A.y - v.y) < 1 && v.x - A.x < w + 70) return "";
        const k = `in ${b} ${b === "BOOL" ? ao($) : ""} ${$ == null ? "invalid" : ""}`, N = dd($, b);
        return j`<g class="live-val ${k} ${N ? "clipped" : ""}" pointer-events=${N ? "all" : "none"}
            @pointerdown=${N ? (K) => K.stopPropagation() : _} @click=${N ? () => this.openViewer(g[0], g[1], b, !1) : _}>
            ${N ? j`<title>${l("Show the full value")}</title>` : ""}
            <rect x=${v.x - 6 - w} y=${v.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${v.x - 2 - w} y=${v.y - 7.5}>${O}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  renderBlindWhys(t, e, s) {
    const i = Db(t.params.blinds ?? [{ name: "blind" }], e.value(t.id, "status"));
    return j`${i.map((o, a) => {
      const r = jb(o, i.length > 1), c = t.y - 17 - s - 15 * (i.length - 1 - a);
      return j`<g class="blind-why" pointer-events="none" transform="translate(${t.x} ${c})">
        <title>${o.name}: ${o.why}</title>
        <rect width=${r.length * 5.4 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${r}</text></g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, s = Date.now();
    return j`${e.shownBlocks.map((i) => {
      const o = t.timer(i.id, s), a = Q(e.model.catalog, i);
      if (!o || !a) return "";
      const { w: r, h: c } = ee(a, i.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, h = ki(o.left), p = h.length * 5.8 + 20;
      return j`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: ki(o.left), pt: ki(o.pt) })}</title>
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
    const o = Yg((r) => s.value(t.id, r), i), a = ya(o, i);
    return j`<g class="color-live" pointer-events="none">
      ${Wp(Hp(e), a, "", !a, t.x, t.y, rl(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, i) {
    const o = jt(t, e).filter((x) => x.dir === "in" && /^IN\d+$/.test(x.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = zb(r, o.length), d = o[c], h = Kr(e), p = t.x + h.x - Ps * h.scale / 2, u = t.y + h.y - Un * h.scale / 2, f = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return j`<g class="sel-live" pointer-events="none">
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
    return c.sort((d, h) => Number(d.flow) - Number(h.flow)), j`${io(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: h, flow: p }) => {
        const u = i[h], f = e.wireSelection.has(d.key), x = !!d.wire.delay, y = s && d.type === "BOOL" ? ao(s.value(d.wire.from[0], d.wire.from[1])) : "", v = this.staleWire(d.wire) ? "stale" : "";
        return j`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${f ? "selected" : ""} ${p ? "flow" : ""} ${x ? "delay" : ""} ${y} ${v}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${x ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${a}></path>${io(o, ({ l: d }) => d.key, ({ l: d, d: h }) => {
      const p = s && d.type === "BOOL" ? ao(s.value(d.wire.from[0], d.wire.from[1])) : "", u = e.wireSelection.has(d.key);
      return j`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${u ? "selected" : ""} ${r(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${p}" data-bridge=${d.key}><path class="wire bridge" d=${h}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (d) => j`<g class="junction ${d.type ?? ""} ${d.bundle ? "bundle" : ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? np(t.a, t.b) : [t.a, t.b];
    return j`
      <g class="targets">
        ${t.targets.map(
      (i) => j`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${cp(s)}></path>`;
  }
  render() {
    var y, v;
    const t = this.editor;
    if (!t) return m``;
    const e = this.pinchFrom ?? t.viewport, s = t.dragOffset, i = t.marquee, o = pt * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), d = t.layout(), h = t.wirePreview, p = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), u = new Map(Wh(t.refs, t.model.plan)), f = Ng(t.model.plan, [...t.selection.list(), this.hoverJump]);
    for (const [g, b] of Ag(t.model.plan)) u.set(g, { label: b.label, ok: b.ok, hot: f.has(g) });
    const x = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(ve(Q(t.model.catalog, g), g.params)).filter((b) => !p.has(`${g.id}.${b}`) && !this.fed.has(`${g.id}.${b}`)));
    return m`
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
        ${a >= 40 ? j`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${An([t.model, t.model.version, r, t.sheet, (y = t.frameResize) == null ? void 0 : y.w, (v = t.frameResize) == null ? void 0 : v.h], () => {
      const g = t.frameResize;
      return io(
        t.shownBlocks.filter((b) => b.type === Pt),
        (b) => b.id,
        (b) => Vp(b, t.selection.has(b.id), g && g.id === b.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${An([d, c, r, this.live, this.liveVersion], () => this.renderWires(d))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${An(
      [t.model, t.model.version, r, t.sheet, t.serverRefs, t.centralLinks, this.hoverJump],
      () => io(
        t.shownBlocks.filter((g) => g.type !== Pt),
        (g) => g.id,
        (g) => ed(g, t.entryOf(g), t.selection.has(g.id), x(g), u.get(g.id), t.centralLinks[g.id])
      )
    )}
          </g>
          ${An([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${An([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${An([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? j`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => s.ids.has(g.id)).map((g) => ed(g, t.entryOf(g), !0, x(g)))}
              </g>` : ""}
          ${h ? this.renderPreview(h, e.scale) : ""}
          ${t.armed ? j`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${i ? j`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : m`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? m`<div class="hint">${t.hint}</div>` : t.armed && !this.live ? m`<div class="info">${t.armed.dir === "out" ? l("Tap an input to connect · tap the output again: next block") : l("Tap an output to connect")}</div>` : this.marqueeNext ? m`<div class="info">${l("Drag over the blocks to select them")}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.live ? this.renderViewer() : ""}
      ${this.renderMenu()}
      ${this.tip ? m`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${lt("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${lt("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${lt("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
kl.styles = It`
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
let Ut = kl;
Xt([
  D({ attribute: !1 })
], Ut.prototype, "editor");
Xt([
  D({ attribute: !1 })
], Ut.prototype, "live");
Xt([
  D({ type: Number })
], Ut.prototype, "liveVersion");
Xt([
  D({ type: Boolean })
], Ut.prototype, "readonly");
Xt([
  D({ type: Boolean })
], Ut.prototype, "pick");
Xt([
  D({ type: Boolean })
], Ut.prototype, "sim");
Xt([
  D({ attribute: !1 })
], Ut.prototype, "fed");
Xt([
  D({ type: Boolean })
], Ut.prototype, "locked");
Xt([
  D({ type: Boolean })
], Ut.prototype, "movable");
Xt([
  I()
], Ut.prototype, "viewer");
Xt([
  I()
], Ut.prototype, "qaText");
Xt([
  I()
], Ut.prototype, "qaIndex");
Xt([
  I()
], Ut.prototype, "forceEdit");
Xt([
  I()
], Ut.prototype, "menu");
Xt([
  I()
], Ut.prototype, "tip");
Xt([
  I()
], Ut.prototype, "marqueeNext");
Xt([
  I()
], Ut.prototype, "constEdit");
Xt([
  I()
], Ut.prototype, "timerTick");
Xt([
  I()
], Ut.prototype, "hoverJump");
$t("yaac-canvas", Ut);
const uu = 60, ex = 60, Go = (n) => String(n).padStart(2, "0");
function Ke(n) {
  return `${n.getFullYear()}-${Go(n.getMonth() + 1)}-${Go(n.getDate())}`;
}
function cn(n) {
  return `${Go(n.getHours())}:${Go(n.getMinutes())}`;
}
function Xo(n, t = "00:00") {
  const e = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n), s = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!e || !s) return null;
  const [i, o, a, r, c] = [+e[1], +e[2], +e[3], +s[1], +s[2]], d = new Date(i, o - 1, a, r, c, 0, 0);
  return d.getFullYear() === i && d.getMonth() === o - 1 && d.getDate() === a && r < 24 && c < 60 ? d : null;
}
function ul(n, t) {
  const e = Xo(n);
  return e ? (e.setDate(e.getDate() + t), Ke(e)) : n;
}
function sx(n, t = uu) {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + t, 0, 0, 0, 0), s = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, 0, 0, 0);
  return { start: `${Ke(s)}T00:00:00`, end: `${Ke(e)}T00:00:00` };
}
function nx(n, t = "") {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours() + 1, 0, 0, 0), s = new Date(e.getTime() + ex * 6e4);
  return { uid: null, summary: t, allDay: !1, startDate: Ke(e), startTime: cn(e), endDate: Ke(s), endTime: cn(s), description: "" };
}
function ix(n) {
  if (n.all_day) {
    const s = ul(n.end.slice(0, 10), -1), i = n.start.slice(0, 10);
    return { uid: n.uid, summary: n.summary, allDay: !0, startDate: i, startTime: "00:00", endDate: s < i ? i : s, endTime: "23:59", description: n.description };
  }
  const t = new Date(n.start), e = new Date(n.end);
  return { uid: n.uid, summary: n.summary, allDay: !1, startDate: Ke(t), startTime: cn(t), endDate: Ke(e), endTime: cn(e), description: n.description };
}
function ox(n, t) {
  return t === n.allDay ? n : t ? { ...n, allDay: t, startTime: "00:00", endTime: "23:59" } : { ...n, allDay: t, startTime: "08:00", endTime: "09:00", endDate: n.startDate };
}
function ax(n) {
  const t = [];
  n.summary.trim() || t.push(l("The title is empty."));
  const e = Xo(n.startDate, n.allDay ? "00:00" : n.startTime), s = Xo(n.endDate, n.allDay ? "00:00" : n.endTime);
  return !e || !s ? t.push(l("Start or end is not a valid date.")) : (n.allDay ? s < e : s <= e) && t.push(l("The end must be after the start.")), t;
}
function vd(n) {
  const t = n.allDay ? { summary: n.summary.trim(), start: n.startDate, end: ul(n.endDate, 1) } : { summary: n.summary.trim(), start: `${n.startDate}T${n.startTime}:00`, end: `${n.endDate}T${n.endTime}:00` };
  return t.description = n.description, t;
}
function rx(n, t) {
  return n.recurring ? l("Recurring events are changed in Home Assistant.") : n.uid ? !t.update && !t.delete ? l("This calendar is read-only.") : null : l("This event has no id and cannot be changed.");
}
function mi(n) {
  return n.all_day ? n.start.slice(0, 10) : Ke(new Date(n.start));
}
function lx(n) {
  const t = [...n].sort((s, i) => mi(s) === mi(i) ? Number(i.all_day) - Number(s.all_day) || s.start.localeCompare(i.start) : mi(s).localeCompare(mi(i))), e = [];
  for (const s of t) {
    const i = mi(s), o = e[e.length - 1];
    (o == null ? void 0 : o.day) === i ? o.events.push(s) : e.push({ day: i, events: [s] });
  }
  return e;
}
function Nr(n) {
  const t = Xo(n);
  return t ? t.toLocaleDateString(Me() === "de" ? "de-DE" : "en-GB", { weekday: "short", day: "numeric", month: "short" }) : n;
}
function cx(n) {
  if (n.all_day) {
    const i = ul(n.end.slice(0, 10), -1);
    return i > n.start.slice(0, 10) ? l("all day until {day}", { day: Nr(i) }) : l("all day");
  }
  const t = new Date(n.start), e = new Date(n.end), s = Ke(t) === Ke(e) ? cn(e) : `${Nr(Ke(e))} ${cn(e)}`;
  return `${cn(t)}–${s}`;
}
function dx(n, t = Me()) {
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
    const r = String(o[`label_${t}`] ?? "") || hx[t][a] || a;
    s.includes(r) || s.push(r);
  }
  return s;
}
const hx = {
  en: { away: "Away", away_far: "Away (far)", vacation: "Vacation", guests: "Guests" },
  de: { away: "Abwesend", away_far: "Abwesend (weit)", vacation: "Urlaub", guests: "Gäste" }
};
function px(n) {
  const t = n == null ? void 0 : n.blocks.find((i) => i.type === "HOUSE_MODE"), e = t == null ? void 0 : t.params.modes;
  return dx(e ?? [{ id: "away" }, { id: "vacation" }, { id: "guests" }]);
}
const ux = "/yaac_doc";
function Mi(n) {
  return !ce(n);
}
function fu(n, t = Me()) {
  return Mi(n) ? `${ux}/${t}/${encodeURIComponent(n)}` : null;
}
function mu(n, t = (e, s, i) => window.open(e, s, i)) {
  const e = fu(n);
  return e ? (t(e, "_blank", "noopener"), !0) : !1;
}
var fx = Object.defineProperty, ei = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && fx(t, e, i), i;
};
const Pr = {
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
function mx(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(Pr)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(Pr[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const yx = ["math_adv", "templates"];
function gx(n, t) {
  const e = t.trim().toLowerCase(), s = n.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: s.filter((o) => o.builtin).sort(i), own: s.filter((o) => !o.builtin) };
}
function Wa(n, t, e) {
  return !e.trim() && t.has(n);
}
const Ml = class Ml extends zt {
  constructor() {
    super(...arguments), this.collapsed = new Set(yx), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
    return m`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${t.name}
${t.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(Cr, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : m`<span class="del" title=${l("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed && !this.drawer)
      return m`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const t = mx(this.catalog, this.filter), { templates: e, own: s } = gx(this.snippets, this.filter), i = Wa("templates", this.collapsed, this.filter);
    return m`
      <div class="top"><label class="search">
        ${lt("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? m`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : m`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? m`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${i ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(i ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${s.length ? m`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || s.length || e.length ? "" : m`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, a]) => m`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${Wa(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Pr[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(Wa(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => m`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${ce(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => ce(r.type) && this.emit("yaac-type-open", { id: r.type.slice(qs.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(Ar, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${fa(r.type) ? Ig(r.type) : Op(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                  ${Mi(r.type) ? m`<button class="doc" title=${l("Documentation of this block (opens a new tab)")} aria-label=${l("Documentation of this block (opens a new tab)")}
                        draggable="false" @click=${(c) => {
          c.stopPropagation(), mu(r.type);
        }}>?</button>` : ""}
                </div>`
      )}`
    )}
      </div>`;
  }
};
Ml.styles = It`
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
let ys = Ml;
ei([
  I()
], ys.prototype, "collapsed");
ei([
  D({ attribute: !1 })
], ys.prototype, "catalog");
ei([
  D({ attribute: !1 })
], ys.prototype, "snippets");
ei([
  I()
], ys.prototype, "filter");
ei([
  D({ type: Boolean, reflect: !0 })
], ys.prototype, "closed");
ei([
  D({ type: Boolean, reflect: !0 })
], ys.prototype, "drawer");
$t("yaac-library", ys);
const bx = ["number", "input_number"], vx = [...bx, "climate", "light", "cover"], xx = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], $x = [...xx, "cover"], wx = /* @__PURE__ */ new Set([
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
]), kx = [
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
], Mx = ["sensor", "number", "input_number", "counter"], Sx = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function _x(n) {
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
function yu(n, t, e = "") {
  if (n.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Sx).some((i) => _x(s[i]));
}
function Ex(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !yu(e, s, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function Ox(n, t = "entity_id") {
  var o, a;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = n.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function Tx(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return yu(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? $x : vx).includes(s);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? kx.includes(s) || wx.has(i) : s === "cover" ? "current_position" in (t.attributes ?? {}) || o : Mx.includes(s) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function Ax(n, t, e = "", s = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const d of Object.keys(n).sort()) {
    const h = n[d];
    if (t && !s && !Tx(d, h, t)) continue;
    const p = String(((r = h.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${d} ${p}`.toLowerCase();
    if (o.every((f) => u.includes(f)) && (a.push({ id: d, name: p, state: h.state, unit: String(((c = h.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function Cx(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Gs = It`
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
`, xd = "yaac-dialog-ghost";
var Nx = Object.defineProperty, fl = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Nx(t, e, i), i;
};
class Ge extends zt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(xd) === "1", this.drag = null, this.onHostDown = (t) => {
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
    return m`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(xd, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
fl([
  I()
], Ge.prototype, "dx");
fl([
  I()
], Ge.prototype, "dy");
fl([
  I()
], Ge.prototype, "ghost");
var Px = Object.defineProperty, si = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Px(t, e, i), i;
};
const Sl = class Sl extends zt {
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
    return Ax(this.states, this.entityRole, t, this.all, 100);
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
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : m`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? m`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, i) => m`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : m`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? m`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Sl.styles = It`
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
let gs = Sl;
si([
  D()
], gs.prototype, "value");
si([
  D({ attribute: !1 })
], gs.prototype, "states");
si([
  D({ attribute: !1 })
], gs.prototype, "entityRole");
si([
  I()
], gs.prototype, "open");
si([
  I()
], gs.prototype, "all");
si([
  I()
], gs.prototype, "active");
$t("yaac-entity-picker", gs);
function Lx(n, t, e) {
  const s = [...new Set(n.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return s;
  const o = [], a = [];
  for (const r of s) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var Ix = Object.defineProperty, ni = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ix(t, e, i), i;
};
const _l = class _l extends zt {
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
    return Lx(this.options, this.value, this.typed);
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
    return s < 0 ? t : m`${t.slice(0, s)}<b>${t.slice(s, s + e.length)}</b>${t.slice(s + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return m`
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
      ${this.open ? m`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, s) => m`<div class="opt ${s === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : m`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
_l.styles = It`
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
let bs = _l;
ni([
  D()
], bs.prototype, "value");
ni([
  D({ attribute: !1 })
], bs.prototype, "options");
ni([
  D()
], bs.prototype, "placeholder");
ni([
  D()
], bs.prototype, "inputClass");
ni([
  I()
], bs.prototype, "open");
ni([
  I()
], bs.prototype, "active");
$t("yaac-combo", bs);
var Rx = Object.defineProperty, ml = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Rx(t, e, i), i;
};
const Qe = 460, rs = 230, Te = 44, _s = 12, tn = 10, en = 26, El = class El extends zt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return m`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = Rg(t, this.live), s = (u) => Te + (u - e.xmin) / (e.xmax - e.xmin) * (Qe - Te - _s), i = (u) => tn + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (rs - tn - en), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${s(u)},${i(So(t, u))}`).join(" "), r = (u) => Ve(u, "REAL"), c = (u, f, x) => {
      const y = x.length * 6.2 + 10, v = Math.min(Math.max(u + 8, Te), Qe - _s - y), g = Math.max(f - 22, tn);
      return j`<g class="lbl"><rect x=${v} y=${g} width=${y} height="17" rx="5"></rect><text x=${v + 5} y=${g + 12.5}>${x}</text></g>`;
    }, d = this.hoverX, h = d === null ? null : So(t, d), p = this.live === void 0 ? null : So(t, this.live);
    return m`<svg viewBox="0 0 ${Qe} ${rs}"
      @pointermove=${(u) => {
      const f = u.currentTarget.getBoundingClientRect(), x = (u.clientX - f.left) / f.width * Qe;
      this.hoverX = x < Te || x > Qe - _s ? null : e.xmin + (x - Te) / (Qe - Te - _s) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Pi(e.xmin, e.xmax, 6).map((u) => j`<line class="grid" x1=${s(u)} x2=${s(u)} y1=${tn} y2=${rs - en}></line>
        <text class="tick" x=${s(u)} y=${rs - en + 14} text-anchor="middle">${r(u)}</text>`)}
      ${Pi(e.ymin, e.ymax, 5).map((u) => j`<line class="grid" x1=${Te} x2=${Qe - _s} y1=${i(u)} y2=${i(u)}></line>
        <text class="tick" x=${Te - 5} y=${i(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${Te} x2=${Qe - _s} y1=${rs - en} y2=${rs - en}></line>
      <line class="axis" x1=${Te} x2=${Te} y1=${tn} y2=${rs - en}></line>
      <text class="tick" x=${Qe - _s} y=${rs - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${tn + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? j`<circle class="live" cx=${s(this.live)} cy=${i(p)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(s(this.live), i(p), `IN ${r(this.live)} → ${r(p)}`) : ""}` : ""}
      ${d !== null && h !== null ? j`<line class="cross" x1=${s(d)} x2=${s(d)} y1=${tn} y2=${rs - en}></line>
            <line class="cross" x1=${Te} x2=${Qe - _s} y1=${i(h)} y2=${i(h)}></line>
            <circle class="hit" cx=${s(d)} cy=${i(h)} r="3.5"></circle>
            ${c(s(d), i(h), `${r(d)} → ${r(h)}`)}` : ""}
    </svg>`;
  }
};
El.styles = It`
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
let Zn = El;
ml([
  D({ attribute: !1 })
], Zn.prototype, "cfg");
ml([
  D({ attribute: !1 })
], Zn.prototype, "live");
ml([
  I()
], Zn.prototype, "hoverX");
$t("yaac-scale-chart", Zn);
var Dx = Object.defineProperty, os = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Dx(t, e, i), i;
};
const at = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, Ol = class Ol extends zt {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.pull = !0, this.snap = !0, this.drag = null, this.picked = null, this.editing = !1, this.shownActive = null, this.shownPick = null;
  }
  /** Set a new value and tell the parent (the dialog keeps the undo history, see model/dialog-history.ts). */
  emit(t) {
    const e = Ip(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  /** A drag / text edit starts or ends: the dialog records the whole edit as one undo step. */
  edit(t) {
    !t && !this.editing || (this.editing = t, this.dispatchEvent(new CustomEvent(t ? "edit-begin" : "edit-end", { bubbles: !0, composed: !0 })));
  }
  rows() {
    return il(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const s = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - s.left) / s.width * at.w, sy: (t.clientY - s.top) / s.height * at.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? qc(t, this.outside === "extrapolate", this.live, this.yRange);
  }
  onDown(t, e, s) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    Ae(i).unsorted && this.emit(on(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.edit(!0), this.drag = { i: e, view: s, start: Ae(i).points ?? [] }, this.picked = e;
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), s = Ae(e).points;
    if (!s) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = Jc(s, this.drag.i, Xc(a, at, i, o), oo(a, this.ySnap), this.snap);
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
    const o = Xc(e, at, s, i), a = oo(e, this.ySnap), r = this.snap ? 1 : 0.01, c = Bg(this.rows(), { x: Cs(o.x, a.x * r), y: Cs(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, s, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.picked = null, this.emit(Zc(on(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = oo(i, this.ySnap), c = t.shiftKey ? 5 : 1, d = { x: s[e].x + a[0] * r.x * c, y: s[e].y + a[1] * r.y * c };
    this.emit(this.moved(on(this.rows()), e, Jc(s, e, d, r, !0), s));
  }
  /** Rows with point ``i`` moved to ``p``; with ``follow`` on, the neighbours of ``start`` pulled along. */
  moved(t, e, s, i) {
    return !this.follow || !this.pull || i.length !== t.length ? Yc(t, e, s) : jg(i, e, s, this.follow).reduce((o, a, r) => r === e || a.y !== i[r].y ? Yc(o, r, a) : o, t);
  }
  renderPlot(t) {
    const e = this.view(t), s = this.outside === "extrapolate", i = (g) => Dg(e, at, g), o = (g) => Ve(g, "REAL"), a = (g) => i({ x: g, y: Ii(t, g, s) }), r = (g) => g.map((b) => `${b.x},${b.y}`).join(" "), c = t[0], d = t[t.length - 1], h = (g, b, $) => {
      const O = $.length * 6.2 + 10, w = Math.min(Math.max(g + 8, at.left), at.w - at.right - O), S = Math.max(b - 24, at.top);
      return j`<g class="lbl" pointer-events="none"><rect x=${w} y=${S} width=${O} height="17" rx="5"></rect><text x=${w + 5} y=${S + 12.5}>${$}</text></g>`;
    }, p = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, u = p === null ? null : Ii(t, p, s), f = this.drag, x = this.active(t), y = new Set(this.liveRows(t)), v = [...y].sort((g, b) => g - b).map((g) => i(t[g]));
    return m`<svg viewBox="0 0 ${at.w} ${at.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(g) => this.onMove(g)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(g) => this.onDbl(g, e)}>
      ${Pi(e.xmin, e.xmax, 6).map((g) => {
      const b = i({ x: g, y: e.ymin });
      return j`<line class="grid" x1=${b.x} x2=${b.x} y1=${at.top} y2=${at.h - at.bottom}></line>
          <text class="tick" x=${b.x} y=${at.h - at.bottom + 14} text-anchor="middle">${o(g)}</text>`;
    })}
      ${Pi(e.ymin, e.ymax, 5).map((g) => {
      const b = i({ x: e.xmin, y: g });
      return j`<line class="grid" x1=${at.left} x2=${at.w - at.right} y1=${b.y} y2=${b.y}></line>
          <text class="tick" x=${at.left - 5} y=${b.y + 3.5} text-anchor="end">${o(g)}</text>`;
    })}
      <line class="axis" x1=${at.left} x2=${at.w - at.right} y1=${at.h - at.bottom} y2=${at.h - at.bottom}></line>
      <line class="axis" x1=${at.left} x2=${at.left} y1=${at.top} y2=${at.h - at.bottom}></line>
      <text class="tick" x=${at.w - at.right - 2} y=${at.h - at.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${at.top + 8}>OUT</text>
      ${p !== null && u !== null ? j`<line class="cross" x1=${a(p).x} x2=${a(p).x} y1=${at.top} y2=${at.h - at.bottom} pointer-events="none"></line>
            <line class="cross" x1=${at.left} x2=${at.w - at.right} y1=${a(p).y} y2=${a(p).y} pointer-events="none"></line>` : ""}
      ${v.length === 2 ? j`<polyline class="seg" points=${r(v)} pointer-events="none"></polyline>` : ""}
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(d), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((g, b) => {
      const $ = i(g);
      return j`<g class="pt ${(f == null ? void 0 : f.i) === b ? "on" : ""} ${x === b ? "act" : ""} ${y.has(b) ? "lv" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: b + 1 })}
            aria-valuetext=${`${o(g.x)} → ${o(g.y)}`}
            @pointerdown=${(O) => this.onDown(O, b, e)} @keydown=${(O) => this.onKey(O, b, t, e)}
            @focus=${() => this.picked = b}>
          <circle class="hit" cx=${$.x} cy=${$.y} r="13"></circle>
          <circle class="dot" cx=${$.x} cy=${$.y} r=${x === b || y.has(b) ? 6 : 4.5}></circle>
          <title>${o(g.x)} → ${o(g.y)}</title></g>`;
    })}
      ${p !== null && u !== null ? j`<circle class="live" cx=${a(p).x} cy=${a(p).y} r="5.5" pointer-events="none"></circle>
            ${f ? "" : h(a(p).x, a(p).y, `IN ${o(p)} → ${o(u)}`)}` : ""}
      ${f && t[f.i] ? h(i(t[f.i]).x, i(t[f.i]).y, `${o(t[f.i].x)} → ${o(t[f.i].y)}`) : ""}
    </svg>`;
  }
  /** Index of the picked point in the sorted points (null while the rows are unsorted). */
  active(t) {
    return Ae(this.rows()).unsorted || this.picked === null || this.picked < 0 || this.picked >= t.length ? null : this.picked;
  }
  /** Points that make the output at the current input (none while the rows are unsorted). */
  liveRows(t) {
    return Ae(this.rows()).unsorted ? [] : Hg(t, this.live);
  }
  updated(t) {
    super.updated(t);
    const e = Ae(this.rows()).points, s = e ? this.active(e) : null, i = s ?? (e ? this.liveRows(e)[0] ?? null : null);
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
      this.emit(on(this.rows())), this.edit(!1);
    }, o = (h, p) => {
      const u = e.get(h) === p || e.get(h) === "dup" && p === "x";
      return m`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${u ? "bad" : ""}
        aria-label=${`${p} ${h + 1}`} .value=${t[h][p]} @focus=${() => this.picked = h}
        @input=${(f) => s(h, p, f.target.value)}
        @change=${i} />`;
    }, a = zg(t, this.stepsFor(t)), r = Ae(t).points, c = r ? this.active(r) : null, d = new Set(r ? this.liveRows(r) : []);
    return m`<div class="table">
      <div class="head" title=${l("Green: the points that make the current output; accent: the picked point")}><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (h, p) => m`<div class="prow ${c === p ? "act" : ""} ${d.has(p) ? "lv" : ""}">
            <span class="n">${p + 1}</span>${o(p, "x")}${o(p, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= Uo}
              @click=${() => {
        this.picked = null, this.emit(Zc(t, p));
      }}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!a} @click=${() => a && this.emit(a)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${Li}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(h) => this.snap = h.target.checked} />${l("Snap")}</label>
        ${this.follow ? m`<label title=${this.follow === "left" ? l("Raising a point lifts the points left of it, lowering drops the points right of it") : l("Raising a point lifts the points right of it, lowering drops the points left of it")}><input type="checkbox" .checked=${this.pull} @change=${(h) => this.pull = h.target.checked} />${l("Pull neighbours along")}</label>` : ""}
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = Ae(t).points;
    return e ? oo(qc(e, this.outside === "extrapolate", void 0, this.yRange), this.ySnap) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = Ae(t);
    return m`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : m`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? m`<div class="err">${e.error}</div>` : _}`;
  }
};
Ol.styles = It`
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
let _e = Ol;
os([
  D()
], _e.prototype, "value");
os([
  D()
], _e.prototype, "outside");
os([
  D({ attribute: !1 })
], _e.prototype, "live");
os([
  D({ attribute: !1 })
], _e.prototype, "yRange");
os([
  D({ attribute: !1 })
], _e.prototype, "ySnap");
os([
  D()
], _e.prototype, "follow");
os([
  I()
], _e.prototype, "pull");
os([
  I()
], _e.prototype, "snap");
os([
  I()
], _e.prototype, "drag");
os([
  D({ attribute: !1 })
], _e.prototype, "picked");
$t("yaac-curve-editor", _e);
function $d() {
  return { past: [], future: [] };
}
function jx(n, t, e) {
  return t === e ? n : { past: [...n.past, t].slice(-100), future: [] };
}
const gu = (n) => n.past.length > 0, bu = (n) => n.future.length > 0;
function zx(n, t) {
  if (!gu(n)) return { history: n, value: null };
  const e = n.past[n.past.length - 1];
  return { history: { past: n.past.slice(0, -1), future: [...n.future, t].slice(-100) }, value: e };
}
function Bx(n, t) {
  if (!bu(n)) return { history: n, value: null };
  const e = n.future[n.future.length - 1];
  return { history: { past: [...n.past, t].slice(-100), future: n.future.slice(0, -1) }, value: e };
}
function Fx(n) {
  if (!(n.ctrlKey || n.metaKey) || n.altKey) return null;
  const t = n.key.toLowerCase();
  return t === "z" ? n.shiftKey ? "redo" : "undo" : t === "y" && !n.shiftKey ? "redo" : null;
}
class Hx {
  constructor(t) {
    this.history = $d(), this.editing = !1, this.committed = t;
  }
  /** Start over with ``snapshot`` as the base (dialog opened). */
  reset(t) {
    this.history = $d(), this.committed = t, this.editing = !1;
  }
  /** A running edit starts: changes are held back until ``end``. */
  begin() {
    this.editing = !0;
  }
  /** The state is now ``snapshot``; recorded as one step unless an edit is running. */
  change(t) {
    this.editing || t === this.committed || (this.history = jx(this.history, this.committed, t), this.committed = t);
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
    const e = zx(this.history, t);
    return e.value === null ? null : (this.history = e.history, this.committed = e.value, e.value);
  }
  redo(t) {
    this.end(t);
    const e = Bx(this.history, t);
    return e.value === null ? null : (this.history = e.history, this.committed = e.value, e.value);
  }
}
var Ux = Object.defineProperty, ii = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ux(t, e, i), i;
};
const Tl = class Tl extends zt {
  constructor() {
    super(...arguments), this.blinds = "", this.texts = "", this.profiles = "", this.drafts = {};
  }
  rows() {
    const t = Wo(this.blinds);
    if (!t.ok) return null;
    if (t.rows.length || this.blinds.trim()) return t.rows;
    const e = Wo(JSON.stringify(this.fallback ?? []));
    return e.ok ? e.rows : [];
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent("change", { detail: { key: t, value: JSON.stringify(e) }, bubbles: !0, composed: !0 }));
  }
  putBlinds(t) {
    this.emit("blinds", vb(t));
  }
  putTexts(t) {
    this.emit("texts", Lb(t));
  }
  onOverride(t, e, s) {
    const i = Sb(s), o = { ...this.drafts };
    i.ok ? (delete o[e], this.drafts = o, this.putBlinds(ui(t, e, { override: i.value }))) : (o[e] = s, this.drafts = o);
  }
  renderBlinds(t) {
    const e = xb(t), s = Xp(t), i = (o) => o.target.value;
    return m`<div class="grid">
        <span></span><span class="head">${l("Name")}</span><span class="head">${l("Window")}</span><span class="head">${l("Door")}</span><span class="head" title=${l("Fills the own settings with the values of a window type")}>${l("Window type")}</span><span class="head">${l("Own settings (JSON)")}</span><span></span>
        ${t.map((o, a) => {
      const r = this.drafts[a], c = Number.isInteger(o.window) && o.window >= 0;
      return m`<span class="n">${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e.has(a) ? "bad" : ""} .value=${o.name} aria-label=${l("Name")}
              @change=${(d) => this.putBlinds(ui(t, a, { name: i(d).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "" : "bad"} .value=${String(o.window)} aria-label=${l("Window")}
              title=${l("Window number in the facade block, 0 = no glass geometry")}
              @change=${(d) => {
        const h = _b(i(d));
        this.putBlinds(ui(t, a, { window: Number.isNaN(h) ? -1 : h }));
      }} />
            <input type="checkbox" .checked=${o.door} aria-label=${l("Door")} title=${l("The door input blocks this blind")}
              @change=${(d) => this.putBlinds(ui(t, a, { door: d.target.checked }))} />
            <select aria-label=${l("Window type")} title=${l("Fills the own settings with the values of a window type")}
              @change=${(d) => {
        const h = d.target.value;
        h && this.putBlinds(ui(t, a, { override: Mb(o, this.schema, h).override }));
      }}>
              <option value="" ?selected=${id(o, this.schema) === ""}>${l("Choose…")}</option>
              ${Jp(this.schema).map(({ name: d, title: h }) => m`<option value=${d} ?selected=${id(o, this.schema) === d}>${h}</option>`)}
            </select>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class=${r !== void 0 ? "bad" : ""} placeholder='{"pos_shade": 20}'
              .value=${r ?? (o.override ? JSON.stringify(o.override) : "")} aria-label=${l("Own settings (JSON)")}
              @input=${(d) => this.onOverride(t, a, i(d))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putBlinds(nd(t, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === t.length - 1} @click=${() => this.putBlinds(nd(t, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} ?disabled=${t.length <= 1} @click=${() => this.putBlinds(wb(t, a))}>✕</button>
            </span>`;
    })}
      </div>
      ${Object.keys(this.drafts).length ? m`<div class="err">${l("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : _}
      ${s.map((o) => m`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${t.length >= Di} @click=${() => this.putBlinds($b(t))}>+ ${l("Blind")}</button>
        <span>${t.length} / ${Di}</span></div>`;
  }
  putProfiles(t) {
    this.emit("profiles", Eb(t));
  }
  renderSetting(t, e, s) {
    var h, p;
    const i = t[e], o = i.set[s], a = (h = this.schema) == null ? void 0 : h.fields[s], r = Zp(this.schema, s, o) !== void 0, c = (u) => this.putProfiles(fi(t, e, { set: Nb(i, s, u).set })), d = typeof (a == null ? void 0 : a.default) == "boolean" ? m`<input type="checkbox" .checked=${o === !0} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.checked })} />` : (p = a == null ? void 0 : a.options) != null && p.length ? m`<select class=${r ? "bad" : ""} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.value })}>
              ${a.options.map((u) => m`<option value=${u} ?selected=${u === o}>${u}</option>`)}
            </select>` : m`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""} .value=${o === null ? "" : String(o)} aria-label=${l("Value")}
              title=${(a == null ? void 0 : a.unit) ?? ""}
              @change=${(u) => {
      const f = Pb(this.schema, s, u.target.value);
      f.ok && c({ value: f.value });
    }} />`;
    return m`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${a || !this.schema ? "" : "bad"} .value=${s} aria-label=${l("Setting")}
        @change=${(u) => c({ key: u.target.value.trim() })} />
      ${d}
      <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(fi(t, e, Cb(i, s)))}>✕</button>
    </div>`;
  }
  renderProfiles() {
    var i;
    const t = Yp(this.profiles);
    if (!t.ok) return m`<div class="err">${l("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const e = t.rows, s = Qp(e, this.schema);
    return m`${e.length ? _ : m`<div class="none">${l("No profiles: only the base settings apply.")}</div>`}
      ${e.map(
      (o, a) => m`<div class="prof">
          <div class="phead">
            <span class="n" title=${l("Profile index (input profile)")}>${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${o.name} aria-label=${l("Name")}
              @change=${(r) => this.putProfiles(fi(e, a, { name: r.target.value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(o.max_h)} aria-label=${l("Max. hours")}
              title=${l("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(r) => this.putProfiles(fi(e, a, { max_h: Number(r.target.value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putProfiles(ad(e, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === e.length - 1} @click=${() => this.putProfiles(ad(e, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Tb(e, a))}>✕</button>
            </span>
          </div>
          ${Object.keys(o.set).map((r) => this.renderSetting(e, a, r))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(fi(e, a, Ab(o, this.schema)))}>+ ${l("Setting")}</button></div>
        </div>`
    )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(((i = this.schema) == null ? void 0 : i.fields) ?? {}).map((o) => m`<option value=${o}></option>`)}</datalist>
      ${s.map((o) => m`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${e.length >= ji} @click=${() => this.putProfiles(Ob(e))}>+ ${l("Profile")}</button>
        <span>${e.length} / ${ji}</span></div>`;
  }
  renderTexts() {
    const t = tu(this.texts);
    if (!t.ok) return m`<div class="none">${l("The texts are not valid; fix them in the field below.")}</div>`;
    const e = t.rows, s = eu(e);
    return m`${e.length ? _ : m`<div class="none">${l("No own texts: the built-in texts of the language are used.")}</div>`}
      ${e.map(
      (i, o) => m`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${Vo.includes(i.key) ? "" : "bad"} .value=${i.key}
            @change=${(a) => this.putTexts(rd(e, o, { key: a.target.value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${i.value} placeholder=${l("Text (placeholders in curly braces are filled in)")}
            @change=${(a) => this.putTexts(rd(e, o, { value: a.target.value }))} />
          <button type="button" title=${l("Delete row")} @click=${() => this.putTexts(Rb(e, o))}>✕</button>
        </div>`
    )}
      <datalist id="yaac-blind-text-keys">${Vo.map((i) => m`<option value=${i}></option>`)}</datalist>
      ${s.map((i) => m`<div class="err">${i}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(Ib(e))}>+ ${l("Text")}</button></div>`;
  }
  render() {
    const t = this.rows();
    return m`${t ? this.renderBlinds(t) : m`<div class="err">${l("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${l("Profiles")}</h4>${this.renderProfiles()}
      <h4>${l("Own texts")}</h4>${this.renderTexts()}`;
  }
};
Tl.styles = It`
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
let vs = Tl;
ii([
  D()
], vs.prototype, "blinds");
ii([
  D()
], vs.prototype, "texts");
ii([
  D()
], vs.prototype, "profiles");
ii([
  D({ attribute: !1 })
], vs.prototype, "schema");
ii([
  D({ attribute: !1 })
], vs.prototype, "fallback");
ii([
  I()
], vs.prototype, "drafts");
$t("yaac-blinds-editor", vs);
var Wx = Object.defineProperty, Xe = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Wx(t, e, i), i;
};
const Al = class Al extends zt {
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
        const t = sx(/* @__PURE__ */ new Date()), e = await this.api.calendarEvents(this.entityId, t.start, t.end);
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
    if (!t || !this.api || (this.problems = ax(t), this.problems.length)) return;
    this.saving = !0;
    const e = this.api, s = await this.run(() => t.uid ? e.calendarUpdate(this.entityId, t.uid, vd(t)) : e.calendarCreate(this.entityId, vd(t)));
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
    return this.entityId ? m`<div class="bar">
        <span class="grow">${l("Next {n} days", { n: uu })}</span>
        <button type="button" @click=${() => void this.reload()} ?disabled=${this.loading}>${l("Refresh")}</button>
        <button type="button" class="primary" ?disabled=${!this.features.create || this.form !== null} title=${this.features.create ? "" : l("This calendar cannot create events.")}
          @click=${() => {
      this.form = nx(/* @__PURE__ */ new Date()), this.problems = [];
    }}>${l("Add event")}</button>
      </div>
      ${this.error ? m`<div class="err">${this.error}</div>` : _}
      ${this.renderList()} ${this.form ? this.renderForm(this.form) : _}` : m`<div class="muted">${l("Choose a calendar first.")}</div>`;
  }
  renderList() {
    return this.loading && !this.events.length ? m`<div class="muted">${l("Loading…")}</div>` : this.events.length ? m`<div class="list">
      ${lx(this.events).map(
      (t) => m`<div class="day">${Nr(t.day)}</div>
          ${t.events.map((e) => this.renderEvent(e))}`
    )}
    </div>` : m`<div class="muted">${this.error ? "" : l("No events in this period.")}</div>`;
  }
  renderEvent(t) {
    const e = rx(t, this.features), s = e === null && this.features.update, i = e === null && this.features.delete;
    return m`<div class="ev">
      <span class="span">${cx(t)}</span>
      <span class="title" title=${t.description || t.summary}>${t.summary}</span>
      ${e ? m`<span class="ro">${e}</span>` : _}
      ${this.deleting === t.uid && t.uid ? m`<button type="button" class="danger" @click=${() => void this.removeEvent(t)}>${l("Delete?")}</button>
            <button type="button" @click=${() => this.deleting = null}>${l("Cancel")}</button>` : m`<button type="button" ?disabled=${!s} @click=${() => {
      this.form = ix(t), this.problems = [];
    }}>${l("Edit")}</button>
            <button type="button" class="danger" ?disabled=${!i} @click=${() => this.deleting = t.uid}>${l("Delete")}</button>`}
    </div>`;
  }
  renderForm(t) {
    return m`<div class="form">
      <label>${l("Title")}</label>
      <input type="text" .value=${t.summary} @input=${(e) => this.edit({ summary: e.target.value })} />
      ${this.quick.length ? m`<span></span>
            <div class="picks">${this.quick.map((e) => m`<button type="button" @click=${() => this.edit({ summary: e })}>${e}</button>`)}</div>` : _}
      <label>${l("All day")}</label>
      <input type="checkbox" .checked=${t.allDay} @change=${(e) => {
      this.form = ox(t, e.target.checked);
    }} />
      <label>${l("Start")}</label>
      <div class="row">
        <input type="date" .value=${t.startDate} @input=${(e) => this.edit({ startDate: e.target.value })} />
        ${t.allDay ? _ : m`<input type="time" .value=${t.startTime} @input=${(e) => this.edit({ startTime: e.target.value })} />`}
      </div>
      <label>${t.allDay ? l("Last day") : l("End")}</label>
      <div class="row">
        <input type="date" .value=${t.endDate} @input=${(e) => this.edit({ endDate: e.target.value })} />
        ${t.allDay ? _ : m`<input type="time" .value=${t.endTime} @input=${(e) => this.edit({ endTime: e.target.value })} />`}
      </div>
      <label>${l("Description")}</label>
      <textarea .value=${t.description} @input=${(e) => this.edit({ description: e.target.value })}></textarea>
      ${this.problems.map((e) => m`<div class="err full">${e}</div>`)}
      <div class="row full">
        <button type="button" class="primary" ?disabled=${this.saving} @click=${() => void this.save()}>${t.uid ? l("Save event") : l("Create event")}</button>
        <button type="button" @click=${() => this.form = null}>${l("Cancel")}</button>
      </div>
    </div>`;
  }
};
Al.styles = It`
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
let ye = Al;
Xe([
  D()
], ye.prototype, "entityId");
Xe([
  D({ attribute: !1 })
], ye.prototype, "api");
Xe([
  D({ attribute: !1 })
], ye.prototype, "quick");
Xe([
  I()
], ye.prototype, "events");
Xe([
  I()
], ye.prototype, "features");
Xe([
  I()
], ye.prototype, "loading");
Xe([
  I()
], ye.prototype, "error");
Xe([
  I()
], ye.prototype, "form");
Xe([
  I()
], ye.prototype, "problems");
Xe([
  I()
], ye.prototype, "saving");
Xe([
  I()
], ye.prototype, "deleting");
$t("yaac-calendar-editor", ye);
var Vx = Object.defineProperty, as = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Vx(t, e, i), i;
};
const Cl = class Cl extends zt {
  constructor() {
    super(...arguments), this.value = "", this.domain = "shading", this.planId = "", this.blockId = "", this.cands = [], this.error = "", this.loading = !1, this.filter = { ...hf }, this.sort = { key: "room", desc: !1 }, this.initial = "";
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
    this.dispatchEvent(new CustomEvent("change", { detail: { value: mf(t) }, bubbles: !0, composed: !0 }));
  }
  jump(t) {
    const e = ic(Qi(this.initial) ?? [], Qi(this.value) ?? []);
    (e.added.length || e.removed.length) && !confirm(l("The target changes are not saved and will be lost. Jump anyway?")) || this.dispatchEvent(new CustomEvent("jump", { detail: { plan: t.plan, sheet: t.sheet, block: t.block }, bubbles: !0, composed: !0 }));
  }
  head(t, e) {
    const s = this.sort.key === t;
    return m`<th @click=${() => this.sort = { key: t, desc: s ? !this.sort.desc : !1 }} title=${l("Sort by this column")}>${e}${s ? this.sort.desc ? " ▼" : " ▲" : ""}</th>`;
  }
  render() {
    const t = Qi(this.value);
    if (t === null) return m`<div class="err">${l("The targets are not a valid list; fix them in the field below.")}</div>`;
    const e = yf(this.cands, t), s = bf(gf(e, this.filter), this.sort.key, this.sort.desc), i = new Set(t.map(me)), o = pf[this.domain] ?? [], a = vf(e, i, o), r = e.filter((h) => h.missing).length, c = ic(Qi(this.initial) ?? [], t), d = kf(e);
    return m`
      <div class="bar">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" placeholder=${l("Filter: name, room, plan, sheet, type")} .value=${this.filter.text}
          @input=${(h) => this.filter = { ...this.filter, text: h.target.value }} />
        ${d.length > 1 ? m`<select @change=${(h) => this.filter = { ...this.filter, group: h.target.value }} title=${l("Plan group")}>
              <option value="">${l("All groups")}</option>
              ${d.map((h) => m`<option value=${h} ?selected=${this.filter.group === h}>${h}</option>`)}
            </select>` : _}
        <select @change=${(h) => this.filter = { ...this.filter, feature: h.target.value }} title=${l("Function")}>
          <option value="">${l("All functions")}</option>
          ${o.map((h) => m`<option value=${h} ?selected=${this.filter.feature === h}>${Zi(h)}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${this.filter.onlyFree} @change=${(h) => this.filter = { ...this.filter, onlyFree: h.target.checked }} />${l("Not linked yet")}</label>
        <label><input type="checkbox" .checked=${this.filter.onlyRunning} @change=${(h) => this.filter = { ...this.filter, onlyRunning: h.target.checked }} />${l("Running plans only")}</label>
      </div>
      <div class="bar">
        <button type="button" @click=${() => this.emit(nc(t, s, !0))}>${l("All")}</button>
        <button type="button" @click=${() => this.emit(nc(t, s, !1))}>${l("None")}</button>
        <button type="button" @click=${() => this.emit($f(t, s))}>${l("Invert")}</button>
        ${r ? m`<button type="button" @click=${() => this.emit(wf(t, e))}>${l("Remove missing links")}</button>` : _}
        <button type="button" @click=${() => void this.reload()}>${l("Reload")}</button>
        <span class="muted">${this.loading ? l("Loading…") : l("{n} of {total} selected", { n: i.size, total: e.filter((h) => !h.missing).length })}</span>
      </div>
      <div class="cov" title=${l("How many of the selected blocks support each function")}>
        ${a.map((h) => m`<span class=${h.total === 0 ? "" : h.have === 0 ? "none" : h.have < h.total ? "part" : ""}>${Zi(h.feature)} ${h.have}/${h.total}</span>`)}
      </div>
      ${this.error ? m`<div class="err">${this.error}</div>` : _}
      <div class="wrap"><table>
        <thead><tr><th></th>${this.head("name", l("Name"))}${this.head("room", l("Room"))}${this.head("plan", l("Plan"))}${this.head("sheet", l("Sheet"))}${this.head("type", l("Type"))}<th>${l("Functions")}</th>${this.head("state", l("Status"))}<th>${l("Also in")}</th><th></th></tr></thead>
        <tbody>
          ${s.map(
      (h) => m`<tr class=${h.missing ? "missing" : h.state === "ok" ? "" : "off"}>
              <td><input type="checkbox" .checked=${i.has(h.key)} ?disabled=${h.missing} @change=${() => this.emit(xf(t, h))} /></td>
              <td class="name" title=${h.name}><span>${h.name}</span></td><td>${h.missing ? "" : Ur(h)}</td><td>${h.missing ? h.plan : h.plan_name}</td><td>${h.sheet_name}</td><td>${h.type}</td>
              <td><span class="feat">${h.features.map((p) => m`<b title=${Zi(p)}>${Zi(p).slice(0, 3)}</b>`)}</span></td>
              <td class="state ${h.state}">${ff(h.state)}</td>
              <td class="muted">${h.also_in.map((p) => p.name).join(", ")}</td>
              <td class="go">${h.missing ? _ : m`<button type="button" title=${l("Jump to block")} aria-label=${l("Jump to block")} @click=${() => this.jump(h)}>→</button>`}</td>
            </tr>`
    )}
          ${s.length ? _ : m`<tr><td colspan="10" class="muted">${this.loading ? l("Loading…") : l("No compatible blocks found.")}</td></tr>`}
        </tbody>
      </table></div>
      ${c.added.length || c.removed.length ? m`<div class="sum">${l("Not saved yet: {added} added, {removed} removed.", { added: c.added.length, removed: c.removed.length })}</div>` : _}`;
  }
};
Cl.styles = It`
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
let Ee = Cl;
as([
  D()
], Ee.prototype, "value");
as([
  D()
], Ee.prototype, "domain");
as([
  D()
], Ee.prototype, "planId");
as([
  D()
], Ee.prototype, "blockId");
as([
  D({ attribute: !1 })
], Ee.prototype, "load");
as([
  I()
], Ee.prototype, "cands");
as([
  I()
], Ee.prototype, "error");
as([
  I()
], Ee.prototype, "loading");
as([
  I()
], Ee.prototype, "filter");
as([
  I()
], Ee.prototype, "sort");
$t("yaac-central-targets", Ee);
var Kx = Object.defineProperty, Pe = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Kx(t, e, i), i;
};
const qx = {
  base: () => l("Base (no claim)"),
  auto: () => l("Automatic"),
  manual: () => l("Manual"),
  time: () => l("Time")
}, Gx = {
  present: () => l("Present"),
  sleep: () => l("Sleeping"),
  guests: () => l("Guests"),
  away: () => l("Away"),
  vacation: () => l("Vacation")
}, Nl = class Nl extends zt {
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
    const t = gc(this.targets) ?? [], e = [...new Set(t.map((i) => i.plan))].filter((i) => !(i in this.plans));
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
    return Vf(this.scenes, this.auto);
  }
  emit(t) {
    const e = hc(t);
    e !== hc(this.set() ?? { scenes: [] }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "scenes", value: e }, bubbles: !0, composed: !0 }));
    const s = pc(t);
    s !== pc(this.set() ?? { auto_scene: {} }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "auto_scene", value: s }, bubbles: !0, composed: !0 }));
  }
  lampList(t) {
    const e = gc(this.targets) ?? [];
    return gm(ym(this.plans, e), t);
  }
  render() {
    const t = this.set();
    if (!t) return m`<div class="err">${l("The scenes are not a valid list; fix them in the field below.")}</div>`;
    if (this.asJson)
      return m`<div class="bar"><button type="button" @click=${() => this.asJson = !1}>${l("Back to the editor")}</button>
        <span class="muted">${l("Edit the scenes in the fields below.")}</span></div>`;
    const e = this.lampList(t), s = bm(this.status), i = fm(t), o = this.sel && t.scenes.some((a) => a.id === this.sel.id) ? this.sel : null;
    return m`
      <div class="bar">
        <button type="button" @click=${() => this.emit(rm(t))}>+ ${l("Scene")}</button>
        <button type="button" @click=${() => this.asJson = !0} title=${l("Edit the scenes as JSON or YAML text")}>${l("Edit as text")}</button>
        ${this.clearLearned && Object.keys(s).length ? m`<button type="button" @click=${() => this.reset()} title=${l("Drop all learned levels of this block")}>${l("Reset all learned")}</button>` : _}
        <span class="muted">${l("{n} scenes, {m} lamps", { n: t.scenes.length, m: e.length })}</span>
      </div>
      ${this.error ? m`<div class="err">${this.error}</div>` : _}
      ${e.length === 0 ? m`<div class="muted">${l("No LAMP blocks among the targets yet; link them above.")}</div>` : _}
      <div class="wrap">
        <table>
          <thead>
            <tr>
              <th>${l("Scene")}</th>
              ${e.map((a) => m`<th class=${a.known ? "" : "unknown"} title=${a.known ? `${a.lamp} · ${a.entity}` : l("This lamp is not among the targets")}>${a.name}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${t.scenes.map((a, r) => this.renderRow(t, a, r, e, s, o))}
          </tbody>
        </table>
      </div>
      ${i.length ? m`<div class="err">${i.map((a) => m`<div>${a}</div>`)}</div>` : _}
      ${o ? this.renderDetail(t, o, e, s) : m`<div class="muted" style="margin-top:6px;font-size:12px">${l("Click a cell to edit the level of the lamp in that scene.")}</div>`}
      ${this.renderAuto(t)}
    `;
  }
  renderRow(t, e, s, i, o, a) {
    const r = e.prio ?? jh[e.kind];
    return m`<tr>
      <td class="scene">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${e.name ?? ""} aria-label=${l("Scene name")}
          @change=${(c) => this.emit(cm(t, e.id, c.target.value))} />
        <select aria-label=${l("Kind")} @change=${(c) => this.emit(dm(t, e.id, c.target.value))}>
          ${Rh.map((c) => m`<option value=${c} ?selected=${e.kind === c}>${qx[c]()}</option>`)}
        </select>
        ${e.kind !== "base" ? m`<input type="number" step="1" .value=${r === void 0 ? "" : String(r)} title=${l("Priority (empty: default of the kind)")} aria-label=${l("Priority")}
              @change=${(c) => {
      const d = c.target.value.trim();
      this.emit(hm(t, e.id, d === "" ? null : Number(d)));
    }} />` : _}
        <span class="ctl">
          <button type="button" class="icon" title=${l("Move up")} aria-label=${l("Move up")} ?disabled=${s === 0} @click=${() => this.emit(yc(t, s, -1))}>↑</button>
          <button type="button" class="icon" title=${l("Move down")} aria-label=${l("Move down")} ?disabled=${s === t.scenes.length - 1} @click=${() => this.emit(yc(t, s, 1))}>↓</button>
          <button type="button" class="icon" title=${l("Remove scene")} aria-label=${l("Remove scene")} @click=${() => this.emit(lm(t, e.id))}>✕</button>
        </span>
        <span class="muted"> #${e.id}</span>
      </td>
      ${i.map((c) => {
      const d = uc(e, c.lamp), h = e.lamps[c.lamp], p = Aa(h), u = (a == null ? void 0 : a.id) === e.id && a.lamp === c.lamp;
      return m`<td class="cell ${d === "none" ? "none" : d === "off" ? "off" : ""} ${u ? "sel" : ""}" tabindex="0"
          @click=${() => this.sel = { id: e.id, lamp: c.lamp }}
          @keydown=${(f) => f.key === "Enter" && (this.sel = { id: e.id, lamp: c.lamp })}>
          ${d === "none" ? "–" : d === "off" ? l("Off") : m`${p ? m`<span class="sw" style="background:${p}"></span>` : _}${Ta(h)}`}
          ${bc(o, e.id, c.lamp) ? m`<span class="badge" title=${l("Learned from a change at the lamp")}>${l("learned")}</span>` : _}
        </td>`;
    })}
    </tr>`;
  }
  renderDetail(t, e, s, i) {
    var x, y;
    const o = t.scenes.find((v) => v.id === e.id), a = s.find((v) => v.lamp === e.lamp), r = uc(o, e.lamp), c = o.lamps[e.lamp], d = c && !Kt(c) ? c : null, h = a != null && a.entity ? xm(this.states[a.entity]) : null, p = (v) => this.emit(Gf(t, o.id, e.lamp, v)), u = (x = i[String(o.id)]) == null ? void 0 : x[e.lamp], f = o.kind === "base";
    return m`<div class="detail">
      <h4>${o.name} · ${(a == null ? void 0 : a.name) ?? e.lamp}</h4>
      ${f ? m`<div class="muted">${l("A base scene sends no claims; its lamp entries are ignored.")}</div>` : _}
      <div class="line">
        <span class="seg">
          <button type="button" class=${r === "none" ? "on" : ""} @click=${() => p("none")}>${l("Not in scene")}</button>
          <button type="button" class=${r === "off" ? "on" : ""} @click=${() => p("off")}>${l("Off")}</button>
          <button type="button" class=${r === "level" || r === "curve" ? "on" : ""} @click=${() => p(o.kind === "time" ? "curve" : "level")}>${o.kind === "time" ? l("Curve") : l("Level")}</button>
        </span>
        <button type="button" ?disabled=${!h} title=${h ? l("Take the lamp's current state into this cell") : l("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => h && this.emit($m(t, o.id, e.lamp, h))}>${l("Apply current lamp state")}</button>
        ${bc(i, o.id, e.lamp) ? m`<span class="badge" title=${Ta(u)}>${l("learned")}: ${Ta(u)}</span>
              ${this.clearLearned ? m`<button type="button" class="reset" title=${l("Drop the learned level; the scene's own level is used again")} @click=${() => this.reset(o.id, e.lamp)}>${l("Reset learned")}</button>` : _}` : _}
      </div>
      ${r === "none" ? m`<div class="muted">${l("The lamp is not touched by this scene.")}</div>` : _}
      ${r === "off" ? m`<div class="muted">${l("The scene switches the lamp off.")}</div>` : _}
      ${o.kind === "manual" && d && (r === "level" || r === "off") ? m`<div class="line"><label title=${l("An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.")}>
            <input type="checkbox" .checked=${d.yield === !0} @change=${(v) => this.emit(Zf(t, o.id, e.lamp, v.target.checked))} /> ${l("Automation may override")}</label></div>` : _}
      ${d && r === "level" ? this.renderLevel(t, o, e.lamp, d) : _}
      ${c && Kt(c) ? this.renderCurve(t, o, e.lamp, (y = c.curve[0]) == null ? void 0 : y.ct) : _}
    </div>`;
  }
  renderLevel(t, e, s, i) {
    var c, d;
    const o = Xf(i), a = (h) => Number(h.target.value), r = (h, p) => m`<label>${p}
      <input type="number" min="0" step="any" placeholder=${l("lamp default")} .value=${i[h] === void 0 ? "" : String(i[h])}
        @change=${(u) => {
      const f = u.target.value.trim();
      this.emit(Yf(t, e.id, s, h, f === "" ? null : Number(f)));
    }} /> s</label>`;
    return m`
      <div class="line"><label>${l("Brightness")}
        <input type="range" min="0" max="100" .value=${String(i.bri)} @input=${(h) => this.emit(fc(t, e.id, s, a(h)))} />
        <input type="number" min="0" max="100" step="1" .value=${String(i.bri)} @change=${(h) => this.emit(fc(t, e.id, s, a(h)))} /> %</label></div>
      <div class="line"><label>${l("Colour")}
        <select @change=${(h) => this.emit(Jf(t, e.id, s, h.target.value))}>
          <option value="none" ?selected=${o === "none"}>${l("None (lamp colour)")}</option>
          <option value="ct" ?selected=${o === "ct"}>${l("White (colour temperature)")}</option>
          <option value="hs" ?selected=${o === "hs"}>${l("Hue / saturation")}</option>
          <option value="rgb" ?selected=${o === "rgb"}>RGB</option>
        </select></label>
        ${o === "ct" ? m`<span class="sw" style="background:${Ti(i.ct ?? 2700)}"></span>
              <input type="range" min="1500" max="6500" step="50" .value=${String(i.ct ?? 2700)} @input=${(h) => this.emit(hi(t, e.id, s, { ct: a(h) }))} />
              <input type="number" min="1000" max="20000" step="50" .value=${String(i.ct ?? 2700)} @change=${(h) => this.emit(hi(t, e.id, s, { ct: a(h) }))} /> K` : _}
        ${o === "hs" ? m`<label>${l("Hue")}<input type="number" min="0" max="360" .value=${String(((c = i.hs) == null ? void 0 : c[0]) ?? 0)} @change=${(h) => {
      var p;
      return this.emit(hi(t, e.id, s, { hs: [a(h), ((p = i.hs) == null ? void 0 : p[1]) ?? 100] }));
    }} />°</label>
              <label>${l("Saturation")}<input type="number" min="0" max="100" .value=${String(((d = i.hs) == null ? void 0 : d[1]) ?? 0)} @change=${(h) => {
      var p;
      return this.emit(hi(t, e.id, s, { hs: [((p = i.hs) == null ? void 0 : p[0]) ?? 0, a(h)] }));
    }} />%</label>
              <span class="sw" style="background:${Aa(i) ?? "none"}"></span>` : _}
        ${o === "rgb" ? m`<input type="color" .value=${Oi(i.rgb ?? [255, 255, 255])} @input=${(h) => {
      const p = h.target.value;
      this.emit(hi(t, e.id, s, { rgb: [parseInt(p.slice(1, 3), 16), parseInt(p.slice(3, 5), 16), parseInt(p.slice(5, 7), 16)] }));
    }} />` : _}
      </div>
      <div class="line">${r("up_s", l("Fade up"))}${r("down_s", l("Fade down"))}</div>`;
  }
  renderCurve(t, e, s, i) {
    const o = e.lamps[s];
    return Kt(o) ? m`
      <div class="muted">${l("x: minutes after the start, y: brightness in %. Linear between the points.")}</div>
      <yaac-curve-editor .value=${Qf(o)} .outside=${"hold"} .picked=${this.curveAct.pick}
        @active=${(a) => this.curveAct = { x: a.detail.x, pick: a.detail.index }}
        @change=${(a) => this.emit(em(t, e.id, s, a.detail.value))}></yaac-curve-editor>
      ${this.renderPoints(t, e, s, o)}
      <div class="line"><label>${l("Colour temperature of all points")}
        <input type="number" min="1000" max="20000" step="50" placeholder=${l("none")} .value=${i === void 0 ? "" : String(i)}
          @change=${(a) => {
      const r = a.target.value.trim();
      this.emit(sm(t, e.id, s, r === "" ? null : Number(r)));
    }} /> K</label></div>` : _;
  }
  /** The points of a curve as a list: minutes, brightness, colour mode and value per point. */
  renderPoints(t, e, s, i) {
    const o = (a) => Number(a.target.value);
    return m`<div class="points">
      <div class="muted">${l("Points: minutes, brightness and colour of each curve point")}</div>
      ${i.curve.map((a, r) => {
      var h, p;
      const c = nm(a), d = i.curve.filter((u) => u.t < a.t).length;
      return m`<div class="line ${this.curveAct.x === a.t ? "act" : ""}" @focusin=${() => this.curveAct = { x: a.t, pick: d }}>
          <label>${l("Minutes")}<input type="number" step="any" .value=${String(a.t)} @change=${(u) => this.emit(mc(t, e.id, s, r, { t: o(u) }))} /></label>
          <label>${l("Brightness")}<input type="number" min="0" max="100" step="1" ?disabled=${a.bri === null} .value=${a.bri === null ? "" : String(a.bri)} @change=${(u) => this.emit(mc(t, e.id, s, r, { bri: o(u) }))} /> %</label>
          ${r === 0 ? m`<label><input type="checkbox" .checked=${a.bri === null} @change=${(u) => this.emit(im(t, e.id, s, u.target.checked))} /> ${l("Start from the current level")}</label>` : _}
          <select aria-label=${l("Colour")} @change=${(u) => this.emit(om(t, e.id, s, r, u.target.value))}>
            <option value="none" ?selected=${c === "none"}>${l("None (lamp colour)")}</option>
            <option value="ct" ?selected=${c === "ct"}>${l("White (colour temperature)")}</option>
            <option value="hs" ?selected=${c === "hs"}>${l("Hue / saturation")}</option>
            <option value="rgb" ?selected=${c === "rgb"}>RGB</option>
          </select>
          ${c === "ct" ? m`<span class="sw" style="background:${Ti(a.ct ?? 2700)}"></span><input type="number" min="1000" max="20000" step="50" .value=${String(a.ct ?? 2700)} @change=${(u) => this.emit(to(t, e.id, s, r, { ct: o(u) }))} /> K` : _}
          ${c === "hs" ? m`<input type="number" min="0" max="360" aria-label=${l("Hue")} .value=${String(((h = a.hs) == null ? void 0 : h[0]) ?? 0)} @change=${(u) => {
        var f;
        return this.emit(to(t, e.id, s, r, { hs: [o(u), ((f = a.hs) == null ? void 0 : f[1]) ?? 100] }));
      }} />°
              <input type="number" min="0" max="100" aria-label=${l("Saturation")} .value=${String(((p = a.hs) == null ? void 0 : p[1]) ?? 0)} @change=${(u) => {
        var f;
        return this.emit(to(t, e.id, s, r, { hs: [((f = a.hs) == null ? void 0 : f[0]) ?? 0, o(u)] }));
      }} />%
              <span class="sw" style="background:${Aa({ bri: a.bri ?? 0, hs: a.hs }) ?? "none"}"></span>` : _}
          ${c === "rgb" ? m`<input type="color" .value=${Oi(a.rgb ?? [255, 255, 255])} @input=${(u) => {
        const f = u.target.value;
        this.emit(to(t, e.id, s, r, { rgb: [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)] }));
      }} />` : _}
        </div>`;
    })}
    </div>`;
  }
  renderAuto(t) {
    const e = um(t);
    return m`<div class="auto">
      <h4>${l("Automatic scene per house mode")}</h4>
      <div class="grid">
        ${Dh.map(
      (s) => m`<label>${Gx[s]()}
            <select @change=${(i) => this.emit(pm(t, s, Number(i.target.value)))}>
              <option value="0" ?selected=${(t.auto_scene[s] ?? 0) === 0}>${l("none")}</option>
              ${e.map((i) => m`<option value=${i.id} ?selected=${t.auto_scene[s] === i.id}>${i.name || `#${i.id}`}</option>`)}
            </select></label>`
    )}
      </div>
    </div>`;
  }
};
Nl.styles = It`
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
let de = Nl;
Pe([
  D()
], de.prototype, "scenes");
Pe([
  D()
], de.prototype, "auto");
Pe([
  D()
], de.prototype, "targets");
Pe([
  D({ attribute: !1 })
], de.prototype, "loadPlan");
Pe([
  D({ attribute: !1 })
], de.prototype, "states");
Pe([
  D({ attribute: !1 })
], de.prototype, "status");
Pe([
  D({ attribute: !1 })
], de.prototype, "clearLearned");
Pe([
  I()
], de.prototype, "plans");
Pe([
  I()
], de.prototype, "error");
Pe([
  I()
], de.prototype, "sel");
Pe([
  I()
], de.prototype, "curveAct");
Pe([
  I()
], de.prototype, "asJson");
$t("yaac-scene-editor", de);
const vu = "SETPOINT_LEARN", Xx = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" }
];
function _o(n) {
  var e;
  const t = n.type === vu ? "" : (e = n.learn) == null ? void 0 : e.prefix;
  return t === void 0 ? [] : Xx.filter((s) => t === "" || `${t}${s.key}` in n.params).map((s) => {
    var i;
    return {
      key: `${t}${s.key}`,
      output: t === "" ? s.output : (i = n.learn) == null ? void 0 : i.outputs[s.output],
      ofs: `${t}${s.ofs}`,
      grid: { min: `${t}at_min`, max: `${t}at_max`, step: `${t}at_step` }
    };
  });
}
function Jx(n) {
  var t;
  return n.type === vu ? "AT" : (t = n.learn) == null ? void 0 : t.at;
}
function wd(n, t) {
  return _o(n).some((e) => e.key === t);
}
function Yx(n, t) {
  return n.trim() ? Rp(n, t) : { ok: !0, value: t === "" ? void 0 : "" };
}
function ro(n, t) {
  const e = typeof n == "number" ? n : typeof n == "string" && n.trim() ? Number(n.replace(",", ".")) : NaN;
  return Number.isFinite(e) ? e : t;
}
function Zx(n, t, e, s) {
  let i = ro(n, -16), o = ro(t, 32), a = ro(e, 4);
  (!(o > i) || !(a > 0) || Math.floor((o - i) / a + 1e-6) + 1 > 20) && ([i, o, a] = [-16, 32, 4]);
  const r = xt(ro(s, 0)), c = [], d = Math.floor((o - i) / a + 1e-6);
  for (let h = 0; h <= d; h++) c.push(Number((i + h * a).toFixed(6)));
  return o - c[c.length - 1] > 1e-6 && c.push(o), c.map((h) => `${xt(h)}:${r}`).join("; ");
}
function Qx(n) {
  return n.touched ? n.param : typeof n.live == "string" && n.live.trim() ? n.live : n.param.trim() ? n.param : n.flat;
}
function t$(n) {
  return n.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: s.trim() };
  });
}
function Va(n) {
  return n.filter((t) => t.time.trim()).map((t) => ({ ...t, key: e$(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function e$(n) {
  const [t, e = "0"] = n.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
function Jo(n) {
  return n === "BOOL" || n === "REAL" || n === "INT";
}
function s$(n, t, e, s) {
  var y;
  const i = n.block(t), o = i && n.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = Bo(o, e.params), r = (v, g) => g in s[v] ? s[v][g] : g, c = [], d = [];
  for (const v of n.plan.wires) {
    if (v.to[0] !== t && v.from[0] !== t) continue;
    const g = v.to[0] === t ? r("in", v.to[1]) : v.to[1], b = v.from[0] === t ? r("out", v.from[1]) : v.from[1], $ = v.from[0] === t ? b === null ? void 0 : a.outputs[b] : ss(n, v.from[0], v.from[1], "out"), O = v.to[0] === t ? g === null ? void 0 : a.inputs[g] : ss(n, v.to[0], v.to[1], "in");
    g === null || b === null || !$ || !O || !tl($, O) ? c.push(v) : (g !== v.to[1] || b !== v.from[1]) && (c.push(v), d.push({ ...structuredClone(v), from: [v.from[0], b], to: [v.to[0], g] }));
  }
  const h = { ...e }, p = (e.neg ?? i.neg ?? []).flatMap((v) => {
    const g = r("in", v);
    return g !== null && a.inputs[g] === "BOOL" ? [g] : [];
  });
  (p.length || (y = i.neg) != null && y.length) && (h.neg = p);
  const u = (v, g) => {
    if (!v) return;
    const b = {};
    for (const [$, O] of Object.entries(v)) {
      const w = r("out", $), S = w === null ? void 0 : a.outputs[w], A = S && g(S, O);
      w !== null && A && (b[w] = A);
    }
    return b;
  }, f = u(e.expose ?? i.expose, (v, g) => Jo(v) ? g : null);
  f && (h.expose = f);
  const x = u(e.hand ?? i.hand, (v, g) => Jo(v) ? g : g.on ? { ...g, ha: !1 } : null);
  return x && (h.hand = x), { patch: h, remove: c, add: d };
}
var n$ = Object.defineProperty, va = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && n$(t, e, i), i;
};
const Pl = class Pl extends zt {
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
    return this.failed ? m`<textarea spellcheck="false" .value=${this.value} @input=${(t) => this.emit(t.target.value)}
        @keydown=${(t) => {
      if (t.key !== "Tab") return;
      t.preventDefault();
      const e = t.target;
      e.setRangeText("    ", e.selectionStart, e.selectionEnd, "end"), this.emit(e.value);
    }}></textarea>` : m`<div class="host"></div>${this.loaded ? "" : m`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
Pl.styles = It`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let mn = Pl;
va([
  D()
], mn.prototype, "value");
va([
  D({ attribute: !1 })
], mn.prototype, "errors");
va([
  I()
], mn.prototype, "loaded");
va([
  I()
], mn.prototype, "failed");
$t("yaac-code-editor", mn);
function i$(n) {
  const t = Math.max(n.inputs.length, n.outputs.length);
  return Array.from({ length: t }, (e, s) => [n.inputs[s] ?? null, n.outputs[s] ?? null]);
}
function o$(n, t = {}, e = /* @__PURE__ */ new Set()) {
  const s = Mo(n, t), i = new Map(s.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(ve(n, t)).map(([c, d]) => {
    const h = i.get(c), p = (h == null ? void 0 : h.default) ?? null, u = c in t ? t[c] : p, f = e.has(c);
    return {
      name: c,
      label: re(n, c),
      type: d,
      bundle: As(n, "in", c),
      desc: n.port_desc[c] ?? "",
      value: f ? "" : xt(u),
      changed: !f && c in t && xt(t[c]) !== xt(p),
      wired: f
    };
  }), a = Object.entries(n.outputs).map(([c, d]) => ({
    name: c,
    label: re(n, c),
    type: d,
    bundle: As(n, "out", c),
    desc: n.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = s.filter((c) => !c.input && Mp(c, t)).map((c) => {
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
const a$ = It`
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
`, Pn = "FACADE", Yo = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], Lr = ["win_x", "win_w", "win_bottom", "win_top"], yi = 16, Ki = 180, fe = (n) => n * Math.PI / 180, kd = (n) => n * 180 / Math.PI, Ln = (n, t) => (n % t + t) % t;
function xu(n, t, e) {
  const s = n / 864e5 + 24405875e-1 - 2451545, i = fe(Ln(357.529 + 0.98560028 * s, 360)), o = Ln(280.459 + 0.98564736 * s, 360), a = fe(Ln(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = fe(23.439 - 36e-8 * s), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), d = Math.asin(Math.sin(r) * Math.sin(a)), h = Ln(18.697374558 + 24.06570982441908 * s, 24), p = fe(h * 15 + e) - c, u = fe(t), f = Math.sin(u) * Math.sin(d) + Math.cos(u) * Math.cos(d) * Math.cos(p), x = kd(Math.asin(Math.max(-1, Math.min(1, f)))), y = Math.atan2(-Math.sin(p), Math.tan(d) * Math.cos(u) - Math.sin(u) * Math.cos(p));
  return { elev: x, az: Ln(kd(y), 360) };
}
function Qn(n, t) {
  return Ln(n - t + 180, 360) - 180;
}
function Zo(n, t = Ki) {
  const e = n.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function $u(n) {
  const t = n.tilt_deg;
  return typeof t == "number" && Number.isFinite(t) ? t : 90;
}
const wu = (n) => Math.abs($u(n) - 90) > 1e-9;
function r$(n, t, e, s) {
  const i = fe(s), o = fe(t - e), a = fe(n);
  return Math.sin(i) * Math.cos(a) * Math.cos(o) + Math.cos(i) * Math.sin(a);
}
const l$ = Math.cos(fe(89.5));
function ku(n, t, e, s = Ki) {
  if (t <= 0) return !1;
  const i = Zo(n, s);
  return wu(n) ? r$(t, e, i, $u(n)) > l$ : Math.abs(Qn(e, i)) < 89.5;
}
function Mu(n, t, e, s, i = Ki) {
  const o = (S) => {
    const A = n[S];
    return typeof A == "number" && Number.isFinite(A) ? A : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: d } = t, h = (S, A) => Array.from({ length: yi }, (k, N) => {
    const z = a + (N + 0.5) / yi * r;
    return { x0: a + N / yi * r, x1: a + (N + 1) / yi * r, bot: S(z), top: A };
  }), p = Qn(s, Zo(n, i));
  if (wu(n)) {
    const S = ku(n, e, s, i);
    return S && d > c ? { lit: 1, strips: h(() => c, d) } : { lit: S ? 1 : 0, strips: h(() => c, c) };
  }
  if (e <= 0 || Math.abs(p) >= 89.5) return { lit: 0, strips: h(() => c, c) };
  if (!Object.keys(n).length || d <= c) return { lit: 1, strips: d > c ? h(() => c, d) : [] };
  const u = Math.tan(fe(e));
  let f = d;
  o("ovh_depth") > 0 && (f = Math.min(f, (o("ovh_height") || d) - o("ovh_depth") * u / Math.cos(fe(p))));
  const x = p < 0 ? "l" : "r", y = o(`wall_${x}_depth`), v = o(`wall_${x}_height`), g = o("wall_r_x"), b = Math.sin(fe(Math.abs(p))), O = h((S) => {
    const A = p < 0 ? S : g - S;
    let k = c;
    return y > 0 && (p < 0 || g > 0) && b > 0.01 && A < y * b / Math.cos(fe(p)) && (k = Math.max(k, (v || 1 / 0) - Math.max(A, 0) * u / b)), k;
  }, f), w = O.reduce((S, A) => S + Math.max(0, A.top - A.bot), 0);
  return { lit: Math.min(w / yi / (d - c), 1), strips: O };
}
function c$(n, t, e, s, i = Ki) {
  return Mu(n, t, e, s, i).lit;
}
const xi = (n) => typeof n == "number" && Number.isFinite(n) ? n : 0;
function Su(n) {
  return Array.isArray(n) ? n.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: xi(t.win_x), win_w: xi(t.win_w), win_bottom: xi(t.win_bottom), win_top: xi(t.win_top) })) : [];
}
function Md(n) {
  const t = n.trim();
  if (!t) return [];
  const e = Bs(t);
  return e.ok && Array.isArray(e.value) ? Su(e.value) : null;
}
function d$(n) {
  return JSON.stringify(n);
}
function h$(n) {
  const t = {};
  for (const s of Yo) t[s] = Qt(String(n[s] ?? "")) ?? 0;
  const e = Qt(String(n.facade_az ?? ""));
  return t.facade_az = e, t.tilt_deg = Qt(String(n.tilt_deg ?? "")), t;
}
function Eo(n, t) {
  const e = n.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function p$(n, t) {
  const e = n[n.length - 1];
  return e ? { name: t, win_x: u$(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const u$ = (n) => Math.round(n * 1e3) / 1e3;
function Sd(n) {
  const t = Lr.filter((e) => !(n[e] >= 0));
  return n.win_top <= n.win_bottom && t.push("top"), t;
}
function Ka(n, t) {
  const e = (c) => Math.max(0, xi(n[c])), s = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...s), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function _d(n, t) {
  const e = fe(n - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function _u(n, t) {
  const [e, s, i] = n.split("-").map(Number);
  return new Date(e, (s || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function Eu(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${n.getFullYear()}-${t(n.getMonth() + 1)}-${t(n.getDate())}`;
}
function f$(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(n / 60))}:${t(n % 60)}`;
}
var m$ = Object.defineProperty, vn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && m$(t, e, i), i;
};
const ts = 360, we = 26, pe = 0.14, lo = 0.55, Be = (n) => (Math.round(n * 10) / 10).toFixed(1), Ed = (n) => `${Math.round(n * 100)} %`, Od = { lat: 48.14, lon: 11.58 }, Ll = class Ll extends zt {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = Eu(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? Od.lat, e = this.lon ?? Od.lon, { elev: s, az: i } = xu(_u(this.date, this.minutes), t, e), o = Qn(i, Zo(this.geo));
    return { elev: s, az: i, g: o, on: ku(this.geo, s, i) };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => Mu(this.geo, o, t.elev, t.az)), s = [
      ["front", l("Inside"), l("View from inside")],
      ["top", l("Top"), l("Top view (outside up)")],
      ["side", l("Side"), l("Side cut (outside right)")]
    ], i = this.view === "top" ? this.topView(t, e) : this.view === "side" ? this.sideView(t) : this.frontView(e);
    return m`<div class="bar"><div class="tabs" role="tablist" aria-label=${l("Drawing")}>
        ${s.map(
      ([o, a, r]) => m`<button type="button" role="tab" title=${r} aria-selected=${this.view === o ? "true" : "false"}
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
    return m`<div class="preview">
      <div class="when">
        <input id="fd" type="date" aria-label=${l("Date")} .value=${this.date} @change=${(o) => this.date = o.target.value || this.date} />
        <label for="ft" class="time">${f$(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => m`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${Eo(o, a)} <b>${Ed(e[a].lit)}</b></span>`
    ) : m`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: Be(t.elev), az: Be(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${s}` : l("not on the facade")}
        ${i ? m` · ${l("facade azimuth empty: preview with {az}°", { az: Ki })}` : _}
        ${this.lat === null ? m` · ${l("location unknown: preview for Munich")}` : _}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const s = this.geo, i = Ka(s, this.windows), o = i.x0 - pe - 0.3, a = i.x1 + pe + 0.3, r = (ts - 2 * we) / (a - o), c = i.depth + 0.4, d = we + 26, h = Math.round((c + lo) * r + d + we), p = (k) => we + (k - o) * r, u = (k) => d + (c - k) * r, f = (k) => Math.max(0, Number(s[k]) || 0), x = f("wall_r_x") || i.x1, y = Zo(s), v = (k, N, z, K) => N > 0 ? j`<rect class="wall ${z > 0 ? "low" : ""}" x=${p(k)} y=${u(N)} width=${pe * r} height=${N * r} />
          <text class="lbl mid" x=${p(k + pe / 2)} y=${u(N) - 4}>${K} ${Be(N)} m</text>` : _, g = ts - 12, b = 6, $ = _d(0, y), O = _d(t.az, y), w = { x: p((i.x0 + x) / 2), y: u(i.depth / 2) }, S = Math.min(ts, h) / 2 - 16, A = { x: w.x + O.dx * S, y: w.y + O.dy * S };
    return j`<svg viewBox="0 0 ${ts} ${h}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${p(o)} y=${u(0)} width=${(a - o) * r} height=${lo * r} />
      <text class="lbl" x=${p(o) + 4} y=${u(-lo) - 4}>${l("inside")}</text>
      ${f("ovh_depth") > 0 ? j`<rect class="ceil" x=${p(Math.min(0, i.x0))} y=${u(f("ovh_depth"))} width=${(x - Math.min(0, i.x0)) * r} height=${f("ovh_depth") * r} />
          <text class="lbl end" x=${p(x) - 6} y=${u(f("ovh_depth")) + 12}>${l("ceiling")} ${Be(f("ovh_depth"))} m</text>` : _}
      ${t.on ? this.windows.map((k) => {
      const N = p(k.win_x + k.win_w / 2);
      return j`<line class="ray" x1=${N} y1=${u(0)} x2=${N + O.dx * 2 * S} y2=${u(0) + O.dy * 2 * S} />`;
    }) : _}
      ${v(-pe, f("wall_l_depth"), f("wall_l_height"), l("left"))}
      ${f("wall_r_x") > 0 ? v(f("wall_r_x"), f("wall_r_depth"), f("wall_r_height"), l("right")) : _}
      <line class="glassline" x1=${p(o)} y1=${u(0)} x2=${p(a)} y2=${u(0)} />
      ${this.windows.map((k, N) => {
      const z = p(k.win_x), K = p(k.win_x + k.win_w);
      return j`<line class="glass-top" x1=${z + 1} y1=${u(0)} x2=${K - 1} y2=${u(0)} />
          ${e[N].lit > 0 ? j`<line class="glass-top" style="stroke:#facc15" x1=${z + 1} y1=${u(0)} x2=${z + 1 + (K - z - 2) * e[N].lit} y2=${u(0)} />` : _}
          <text class="lbl mid" x=${(z + K) / 2} y=${u(0) + 14}>${Eo(k, N)}</text>`;
    })}
      <circle cx=${p(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${g - 10} cy=${b + 10} r="14" />
        <line class="needle" x1=${g - 10} y1=${b + 10} x2=${g - 10 + $.dx * 11} y2=${b + 10 + $.dy * 11} />
        <text class="lbl strong mid" x=${g - 10 + $.dx * 22} y=${b + 13 + $.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(y)}°</text>
      ${t.elev > 0 ? j`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(ts - 8, Math.max(8, A.x))} cy=${Math.min(h - 8, Math.max(8, A.y))} r="7" />` : _}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, s = Ka(e, this.windows), i = s.x0 - pe - 0.3, o = s.x1 + pe + 0.3, a = (ts - 2 * we) / (o - i), r = s.height + 0.35, c = Math.round(r * a + 2 * we), d = (y) => we + (y - i) * a, h = (y) => we + (r - y) * a, p = (y) => Math.max(0, Number(e[y]) || 0), u = p("wall_r_x") || s.x1, f = (y, v, g) => v > 0 ? j`<rect class="wall ${g > 0 ? "low" : ""}" x=${d(y)} y=${h(g || r)} width=${pe * a} height=${(g || r) * a} />` : _, x = p("ovh_depth") > 0 ? p("ovh_height") || Math.max(0, ...this.windows.map((y) => y.win_top)) : 0;
    return j`<svg viewBox="0 0 ${ts} ${c}" role="img" aria-label=${l("View from inside")}>
      ${x > 0 ? j`<rect class="slab" x=${d(Math.min(0, s.x0))} y=${h(x + pe)} width=${(u - Math.min(0, s.x0)) * a} height=${pe * a} />
          <text class="lbl" x=${d(Math.min(0, s.x0)) + 4} y=${h(x + pe) - 4}>${l("ceiling")} ${Be(x)} m</text>` : _}
      ${f(-pe, p("wall_l_depth"), p("wall_l_height"))}
      ${p("wall_r_x") > 0 ? f(p("wall_r_x"), p("wall_r_depth"), p("wall_r_height")) : _}
      ${p("wall_l_depth") > 0 && p("wall_l_height") > 0 ? j`<text class="lbl" x=${d(0) + 3} y=${h(p("wall_l_height")) - 3}>${Be(p("wall_l_height"))} m</text>` : _}
      ${p("wall_r_x") > 0 && p("wall_r_depth") > 0 && p("wall_r_height") > 0 ? j`<text class="lbl end" x=${d(p("wall_r_x")) - 3} y=${h(p("wall_r_height")) - 3}>${Be(p("wall_r_height"))} m</text>` : _}
      ${this.windows.map((y, v) => y.win_top > y.win_bottom && y.win_w > 0 ? j`<rect class="glass" x=${d(y.win_x)} y=${h(y.win_top)} width=${y.win_w * a} height=${(y.win_top - y.win_bottom) * a} />
          ${t[v].strips.map((b) => {
      const $ = Math.max(b.bot, y.win_bottom), O = Math.min(b.top, y.win_top);
      return O > $ ? j`<rect class="lit" x=${d(b.x0)} y=${h(O)} width=${(b.x1 - b.x0) * a + 0.4} height=${(O - $) * a} />` : _;
    })}
          <text class="lbl strong mid" x=${d(y.win_x + y.win_w / 2)} y=${h(y.win_top) + 12}>${Eo(y, v)}</text>
          <text class="lbl strong mid" x=${d(y.win_x + y.win_w / 2)} y=${h(y.win_bottom) - 6}>${Ed(t[v].lit)}</text>` : _)}
      <line class="floor" x1=${d(i)} y1=${h(0)} x2=${d(o)} y2=${h(0)} />
      <circle cx=${d(0)} cy=${h(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${d(0) + 5} y=${h(0) + 13}>x = 0</text>
      ${p("wall_r_x") > 0 ? j`<text class="lbl end" x=${d(p("wall_r_x"))} y=${h(0) + 13}>${Be(p("wall_r_x"))} m</text>` : _}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, s = Ka(e, this.windows), i = ($) => Math.max(0, Number(e[$]) || 0), o = s.depth + 0.6, a = -lo, r = s.height + 0.35, c = Math.min((ts - 2 * we) / (o - a), 150 / r), d = Math.round(r * c + 2 * we), h = ($) => we + ($ - a) * c + (ts - 2 * we - (o - a) * c) / 2, p = ($) => we + (r - $) * c, u = Math.max(0, ...this.windows.map(($) => $.win_top)), f = this.windows.length ? Math.min(...this.windows.map(($) => $.win_bottom)) : 0, x = i("ovh_depth"), y = x > 0 ? i("ovh_height") || u : 0, v = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, g = x > 0 && t.on ? y - x * v : u, b = Math.min(u, g);
    return j`<svg viewBox="0 0 ${ts} ${d}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${h(a)} y=${p(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${h(a) + 4} y=${p(r) + 12}>${l("inside")}</text>
      ${x > 0 ? j`<rect class="slab" x=${h(0)} y=${p(y + pe)} width=${x * c} height=${pe * c} />
          <text class="lbl end" x=${h(x)} y=${p(y) + 12}>${Be(x)} m · ${Be(y)} m</text>` : _}
      ${u > f ? j`<rect class="glass" x=${h(0) - 3} y=${p(u)} width="6" height=${(u - f) * c} />` : _}
      ${t.on && b > f ? j`<rect class="lit" x=${h(0) - 3} y=${p(b)} width="6" height=${(b - f) * c} />` : _}
      ${t.on ? j`<line class="ray" x1=${h(0)} y1=${p(Math.max(f, b))} x2=${h(o)} y2=${p(Math.max(f, b) + (o - 0) * v)} />` : _}
      <line class="floor" x1=${h(a)} y1=${p(0)} x2=${h(o)} y2=${p(0)} />
      ${t.on ? j`<text class="lbl end" x=${h(o) - 2} y=${p(0) - 4}>${l("profile angle {p}°", { p: Be(Math.atan(v) * 180 / Math.PI) })}</text>` : _}
    </svg>`;
  }
};
Ll.styles = It`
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
let ns = Ll;
vn([
  D({ attribute: !1 })
], ns.prototype, "geo");
vn([
  D({ attribute: !1 })
], ns.prototype, "windows");
vn([
  D({ attribute: !1 })
], ns.prototype, "lat");
vn([
  D({ attribute: !1 })
], ns.prototype, "lon");
vn([
  I()
], ns.prototype, "date");
vn([
  I()
], ns.prototype, "minutes");
vn([
  I()
], ns.prototype, "view");
$t("yaac-facade-view", ns);
const y$ = "simple", Ou = (n) => (n == null ? void 0 : n.advanced) === !0;
function g$(n, t) {
  var e;
  return t === y$ && ((e = n == null ? void 0 : n.simple) != null && e.length) ? n.simple : null;
}
function Oo(n, t, e) {
  return e.showAdvanced ? n : n.filter((s) => (e.simple ? e.simple.includes(s) : !Ou(t[s])) || e.isSet(s));
}
function qa(n, t, e) {
  return n.length - Oo(n, t, { ...e, showAdvanced: !1 }).length;
}
let Tu = !1;
const b$ = () => Tu, v$ = (n) => {
  Tu = n;
};
var x$ = Object.defineProperty, ft = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && x$(t, e, i), i;
};
const Cn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, Ga = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, Xa = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, Il = class Il extends Ge {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.liveOutputs = {}, this.typeActions = !1, this.typeSheet = !1, this.codePolicy = null, this.site = null, this.planId = "", this.quickTitles = [], this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.touchedCurves = /* @__PURE__ */ new Set(), this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.tp = {}, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.showAdvanced = b$(), this.fields = [], this.tracker = new Hx(""), this.tick = 0, this.onFieldInput = (t) => {
      const e = t.target;
      (e instanceof HTMLTextAreaElement || e instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(e.type)) && this.tracker.begin();
    }, this.onEditBegin = () => this.tracker.begin(), this.onEditEnd = () => {
      this.tracker.end(this.snapshot()), this.tick++;
    }, this.onKey = (t) => {
      t.stopPropagation();
      const e = Fx(t);
      if (e && !this.isTextField(t.composedPath()[0])) {
        t.preventDefault(), this.doHistory(e);
        return;
      }
      t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Mo(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const s = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Xy().then(() => {
      const o = { ...this.raw };
      for (const r of s) o[r.key] === JSON.stringify(t[r.key]) && (o[r.key] = so(t[r.key]));
      const a = this.snapshot();
      this.raw = o, this.tracker.adopt(a, this.snapshot());
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.tp = { ...this.block.tparams ?? {} };
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = _y("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = Ry(yp(i, t.limits), this.ports, this.code);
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
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "json" ? e[s.key] = i ? so(o) : "" : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : xt(o) : s.kind === "number" ? e[s.key] = i ? xt(o) : "" : e[s.key] = String(o ?? "");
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
    if (this.entry.type === Os) {
      const e = String(this.raw[hs] ?? "");
      return this.fields.map((s) => s.meta.group ? { ...s, default: vy(this.entry, e, s.key) } : s);
    }
    if (!this.entry.code) return this.fields;
    const t = Bo(this.entry, { ports: Tn(this.ports) });
    return Mo(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : xt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: wd(this.entry, t.key) ? Yx(String(this.rawOf(t)), String(t.default ?? "")) : this.isCurve(t) ? Rp(String(this.rawOf(t)), String(t.default)) : this.checkBlinds(t, zc(t, this.rawOf(t))) }));
  }
  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  checkBlinds(t, e) {
    if (this.entry.type !== _r || !e.ok || e.value === void 0) return e;
    const s = t.key === "blinds" ? (() => {
      const i = Wo(JSON.stringify(e.value));
      return i.ok ? Xp(i.rows) : [l("Not valid JSON or YAML")];
    })() : t.key === "profiles" ? (() => {
      const i = Yp(JSON.stringify(e.value));
      return i.ok ? Qp(i.rows, this.cfgSchema) : [l("Not valid JSON or YAML")];
    })() : t.key === "texts" ? (() => {
      const i = tu(JSON.stringify(e.value));
      return i.ok ? eu(i.rows) : [l("Not valid JSON or YAML")];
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
    if (s && !t && Dy(s, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = rn in this.block.params ? { [rn]: this.block.params[rn] } : {};
    s && (o.code = this.code, o.ports = Tn(this.ports), o.limits = ko(s, i));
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
    this.entry.retain && (d.retain = this.retain), this.typeSheet && (d.tparams = this.tparamsNow()), s && (d.portMap = Py(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return m`${this.block.id}`;
    const t = this.idProblem();
    return m`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${t ?? l("Block id (click to rename)")} aria-label=${l("Block id (click to rename)")}
      @pointerdown=${(e) => e.stopPropagation()} @input=${(e) => this.blockId = e.target.value} />`;
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e }, wd(this.entry, t) && (this.touchedCurves = /* @__PURE__ */ new Set([...this.touchedCurves, t]));
  }
  /** On commit, a duration like "15m" in a time-unit number field becomes the number in the field's unit. */
  commitDuration(t, e) {
    if (t.kind !== "number" && t.kind !== "optional") return;
    const s = e.target;
    if (Qt(s.value) !== null) return;
    const i = $p(s.value, t.meta.unit);
    i !== null && (s.value = xt(i), this.set(t.key, s.value));
  }
  renderInput(t, e) {
    var d;
    const s = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), a = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return m`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${Ox(this.entry, t.key)}
        @change=${(h) => this.set(t.key, h.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return m`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${i}
        @change=${(h) => this.set(t.key, h.target.checked)} />${s ? l("1 (on)") : l("0 (off)")}</label>`;
    if (t.kind === "choice")
      return m`<select .value=${String(s)} @change=${o}>
        ${t.meta.options.map((h) => m`<option value=${h} ?selected=${h === String(s)}>${h}</option>`)}</select>`;
    const r = this.entry.cfg && t.meta.group ? this.cfgPlaceholder(t) : null;
    if (t.kind === "optional" && t.type === "BOOL")
      return m`<select .value=${String(s)} @change=${o}>
        <option value="" ?selected=${s === ""}>${r ?? l("empty: hold last value")}</option>
        <option value="false" ?selected=${s === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${s === "true"}>${l("1 (on)")}</option></select>`;
    if ((this.entry.category === "ref" || this.entry.category === "jump") && t.key === "name")
      return m`<yaac-combo placeholder=${this.entry.category === "jump" ? l("e.g. sun_shading") : l("e.g. setpoint_living")} .value=${String(s)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((d = t.meta.suggest) != null && d.length))
      return m`<yaac-combo .value=${String(s)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const h = t$(String(s)), p = (f, x, y) => this.set(t.key, Va(h.map((v, g) => g === f ? { ...v, [x]: y } : v))), u = (f, x, y, v) => m`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${v}" placeholder=${y} .value=${h[f][x]} @change=${(g) => p(f, x, g.target.value)} />`;
      return m`<div class="program">
        ${h.map(
        (f, x) => m`<div class="prow">
            ${u(x, "days", l("daily"), "7em")} ${u(x, "time", "06:00", "4.5em")} = ${u(x, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, Va(h.filter((y, v) => v !== x)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, Va([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? m`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : _}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return m`<yaac-combo .value=${String(s)} placeholder=${l("empty = state")} .options=${Cx(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: xt(t.default) }) : "");
    return t.kind === "json" ? m`<textarea rows=${Math.min(10, Math.max(2, String(s).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(s)} placeholder=${i ? l("wired") : c}
        ?disabled=${i} @input=${o}></textarea>` : m`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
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
    return m`<div class="tparam">
      <label class="check"><input type="checkbox" .checked=${e}
        @change=${(i) => s(i.target.checked ? "" : null)} />${l("Type parameter")}</label>
      ${e ? m`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.tp[t.key]}
            placeholder=${l("Label on the block (empty = {name})", { name: t.key })} @input=${(i) => s(i.target.value)} />` : _}
    </div>`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? m` <span class="unit">[${t.meta.unit}]</span>` : _;
    return m`<div class="row">
      <label title=${t.key}>${re(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? m`<div class="err">${e}</div>` : _}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? m`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : _}
        ${this.entry.type === Ni && t.key === "webhook_id" ? this.renderWebhookUrl() : _}
        ${this.typeSheet && !t.input ? this.renderTypeParam(t) : _}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return m`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = gg(t, this.baseUrl || location.origin), s = () => {
      var i;
      return void ((i = navigator.clipboard) == null ? void 0 : i.writeText(e).then(() => this.copied = !0).catch(() => {
      }));
    };
    return m`<div class="webhook-url">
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
    const t = Object.entries(this.entry.outputs).filter(([, s]) => Jo(s));
    if (!t.length || this.entry.type.startsWith("OUT_")) return _;
    const e = (s, i, o) => {
      var a;
      return m`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[s]) == null ? void 0 : a[i]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(s, { ...this.expose[s], [i]: r.target.value })} />`;
    };
    return m`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([s, i]) => {
      const o = s in this.expose;
      return m`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${re(this.entry, s)}</label>
          <div>
            ${o ? m`${e(s, "name", l("Name (empty = plan, block, output)"))}
                  ${i === "BOOL" ? _ : e(s, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${i === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : m`<div class="help">${i}</div>`}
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
    return this.entry.retain ? m`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : _;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Jo(e));
    return t.length ? m`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, s]) => {
      const i = this.hand[e], o = s === "BOOL" ? m`<label class="check"><input type="checkbox" .checked=${!!(i != null && i.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${l("Manual value 1")}</label>` : m`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(i == null ? void 0 : i.value) === null || (i == null ? void 0 : i.value) === void 0 ? "" : String(i.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return m`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(i != null && i.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${re(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${i != null && i.on ? l("Output is at the manual value") : l("Automatic")}${i != null && i.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: s === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : _;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const i = this.fields.find((r) => r.key === e), o = i ? zc(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return m`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /** BLINDS: table of the blinds and the own texts, synced with the two JSON fields below. */
  renderBlinds() {
    const t = this.fields.find((e) => e.key === "blinds");
    return m`<h3>${l("Blinds")}</h3>
      <yaac-blinds-editor .blinds=${String(this.raw.blinds ?? "")} .profiles=${String(this.raw.profiles ?? "")} .schema=${this.cfgSchema} .texts=${String(this.raw.texts ?? "")} .fallback=${t == null ? void 0 : t.default}
        @change=${(e) => {
      const { key: s, value: i } = e.detail, o = Bs(i);
      this.set(s, o.ok ? so(o.value) : i);
    }}></yaac-blinds-editor>
      <div class="help">${l("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: this.block.id } }))}>${l("Blinds demo…")}</button>
        <span class="help">${l("Runs this block on a simulated day (the plan as saved in the editor; apply changes first).")}</span></div>`;
  }
  /** LIGHT_SCENE_MGR: scene matrix (scenes x lamps), synced with the `scenes` and `auto_scene` fields below. */
  renderScenes() {
    return m`<h3>${l("Scenes")}</h3>
      <yaac-scene-editor .scenes=${String(this.raw.scenes ?? "")} .auto=${String(this.raw.auto_scene ?? "")} .targets=${String(this.raw.targets ?? "")}
        .loadPlan=${this.planLoad} .states=${this.states} .status=${this.liveOutputs.STATUS} .clearLearned=${this.sceneClearLearned}
        @change=${(t) => {
      const { key: e, value: s } = t.detail, i = Bs(s);
      this.set(e, i.ok ? so(i.value) : s);
    }}></yaac-scene-editor>
      <div class="help">${l("A lamp that is not in a scene is left as it is; Off switches it off. A change at a lamp is learned into the active scene (badge “learned”).")}</div>`;
  }
  /** CALENDAR: the events of the chosen calendar (list, add, edit, delete). */
  renderCalendar() {
    const t = String(this.raw.entity_id ?? "");
    return m`<h3>${l("Events")}</h3>
      <yaac-calendar-editor .entityId=${t} .api=${this.calendarApi} .quick=${this.quickTitles}></yaac-calendar-editor>
      <div class="help">${l("Changes are written to the calendar at once. A local calendar (Home Assistant integration Local Calendar) can be edited here; calendars that do not support writing are read-only.")}</div>`;
  }
  /** CENTRAL_*: the target selection (all compatible blocks of all plans), synced with the `targets` field. */
  renderCentral() {
    return m`<h3>${l("Targets")}</h3>
      <yaac-central-targets .value=${String(this.raw.targets ?? "")} domain=${uf(this.entry.bus_domain)} .planId=${this.planId} .blockId=${this.block.id} .load=${this.centralLoad}
        @change=${(t) => this.set("targets", t.detail.value)}
        @jump=${(t) => this.dispatchEvent(new CustomEvent("central-jump", { detail: t.detail }))}></yaac-central-targets>
      <div class="help">${l("The plans of the targets are not changed; only this plan is saved. Commands run once in every running target, states reach a target again whenever its plan starts.")}</div>`;
  }
  /** INTERP: graphical editor of the points (table + plot), synced with the POINTS text field. */
  renderCurve() {
    const t = this.liveInputs.IN;
    return m`<h3>${l("Characteristic")}</h3>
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
    const t = Jx(this.entry), e = t ? this.liveInputs[t] : void 0, s = _o(this.entry), i = (d) => String(this.raw[d] ?? "").trim() !== "" ? this.raw[d] : this.entry.params[d], o = ((c = s[0]) == null ? void 0 : c.ofs.replace(/ofs_heat$/, "unit")) ?? "unit", a = ["K", "°C", "°K", ""].includes(String(this.raw[o] ?? this.entry.params[o] ?? "K").trim()), r = s.some((d) => d.output !== void 0 && typeof this.liveOutputs[d.output] == "string");
    return m`${s.map((d) => {
      const h = Qx({
        param: String(this.raw[d.key] ?? ""),
        touched: this.touchedCurves.has(d.key),
        live: d.output === void 0 ? void 0 : this.liveOutputs[d.output],
        flat: Zx(i(d.grid.min), i(d.grid.max), i(d.grid.step), i(d.ofs))
      });
      return m`<h3>${d.key.endsWith("curve_cool") ? l("Cooling offset curve") : l("Heating offset curve")}</h3>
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
    const s = this.wiredNow(), i = this.entry.input_defaults, o = Qg(this.raw, s, this.liveInputs, i, e), a = ya(o, e), r = rl(o, e), c = Yn(o.slice(0, 3).map((y) => y ?? 0)), d = e.channels.every((y) => s.has(y)), h = ol.every((y) => s.has(y)), p = this.hexDraft ?? Bp(o) ?? "", u = this.hexDraft !== null && !al(this.hexDraft), f = (y, v = null) => {
      this.hexDraft = v, y && (this.raw = y);
    }, x = (y, v) => {
      const g = s.has(y), b = o[v], $ = g ? void 0 : t.get(y);
      return m`<div class="mix-row">
        <label for="mix-${y}" title=${y}>${re(this.entry, y)}</label>
        <input id="mix-${y}" type="range" min="0" max=${Vi(y, e)} step="1" class="ch-${y}" .value=${String(b ?? 0)} ?disabled=${g}
          aria-label=${re(this.entry, y)} @input=${(O) => f(ll(this.raw, s, y, Number(O.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${$ ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${re(this.entry, y)} ?disabled=${g}
          .value=${g ? b === null ? "" : String(b) : String(this.raw[y] ?? "")}
          placeholder=${g ? "–" : xt(i[y])} title=${g ? l("wired") : l("Default {value}", { value: xt(i[y]) })}
          @input=${(O) => f(tb(this.raw, s, y, O.target.value, e))} />
        <span class="help">${g ? b === null ? l("wired") : `${l("wired")} · ${l("live")}` : _}</span>
        ${$ ? m`<div class="err">${$}</div>` : _}
      </div>`;
    };
    return m`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${Fp(a)}` : ""}
            title=${e.type === Ri ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${h} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(y) => f(Qc(this.raw, s, y.target.value))} />
          <input type="text" class="hex ${u ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${p} ?disabled=${h}
            @input=${(y) => {
      const v = y.target.value;
      f(Qc(this.raw, s, v), v);
    }}
            @change=${() => {
      u || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(x)}</div>
        <div class="help">${d ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((y) => s.has(y)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === Ri ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return Md(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", d$(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, s, i) {
    const o = t.map((a) => ({ ...a }));
    if (s === "name") o[e].name = i;
    else {
      const a = Qt(i);
      a !== null && (o[e][s] = a);
    }
    this.setWindows(o, s === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${s}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Qt(t) === null || Qt(t) < 0) ? !0 : this.facadeWindows().some((t) => Sd(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var f, x;
    const e = this.facadeWindows(), s = Md(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((y) => [y.key, y])), o = (y) => {
      const v = i.get(y);
      if (!v) return _;
      const g = t.get(y);
      return m`<div class="fac-field">
        <label title=${v.desc}>${y}${v.meta.unit ? m` <span class="unit">[${v.meta.unit}]</span>` : _}</label>
        ${this.renderInput(v, g)}
        ${g ? m`<div class="err">${g}</div>` : _}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = i.get("tilt_deg"), d = h$(this.raw), h = (y) => Number(d[y]) || 0, p = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${xt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${xt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${xt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), u = Yo.some((y) => t.get(y));
    return m`<h3>${l("Balcony / facade")}</h3>
      ${a ? m`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(y) => this.set("facade_az", y.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? m`<div class="err">${r}</div>` : _}
          </div>` : _}
      ${c ? m`<div class="fac-az">
            <label for="fac-tilt">tilt_deg <span class="unit">[°]</span></label>
            <input id="fac-tilt" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${t.get("tilt_deg") ? "bad" : ""}
              .value=${String(this.raw.tilt_deg ?? "")} placeholder=${l("empty = vertical wall (90)")} @input=${(y) => this.set("tilt_deg", y.target.value)} />
            <div class="help">${c.desc}</div>
            ${t.get("tilt_deg") ? m`<div class="err">${t.get("tilt_deg")}</div>` : _}
          </div>` : _}
      <yaac-facade-view .geo=${d} .windows=${e} .lat=${((f = this.site) == null ? void 0 : f.lat) ?? null} .lon=${((x = this.site) == null ? void 0 : x.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${u}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${p.length ? p.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${Yo.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, s)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const s = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (Qt(r) === null || Qt(r) < 0);
      return m`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${Eo(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(d) => this.typeWindowCell(t, i, a, d.target.value)} />`;
    };
    return m`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${Lr.map((i) => m`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = Sd(i);
      return m`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${Lr.map((r) => s(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? m`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : _}`;
    })}
      </div>
      ${e ? m`<div class="err">${l("Not valid JSON or YAML")}</div>` : _}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, p$(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Basic / advanced -----------------------------------------------------------------
  /** The parameters: the basic ones (and those with a value), all of them with the Advanced switch on. */
  renderParams(t, e) {
    const s = t.map((r) => r.key), i = { isSet: this.setKeys() }, o = new Set(Oo(s, this.entry.meta, { ...i, showAdvanced: this.showAdvanced })), a = qa(s, this.entry.meta, i);
    return m`<h3>${l("Parameters")} ${this.renderAdvancedSwitch(s, a)}</h3>${t.filter((r) => o.has(r.key)).map((r) => this.renderField(r, e.get(r.key)))}`;
  }
  /** Keys that have a value of their own: stored in the plan or typed here (they show without the switch). */
  setKeys() {
    const t = this.rawFrom({});
    return (e) => Object.prototype.hasOwnProperty.call(this.block.params, e) || this.raw[e] !== void 0 && this.raw[e] !== t[e];
  }
  /** The switch between the basic and all parameters; nothing when none of ``keys`` is advanced. */
  renderAdvancedSwitch(t, e) {
    if (!t.some((i) => Ou(this.entry.meta[i]))) return _;
    const s = () => {
      this.showAdvanced = !this.showAdvanced, v$(this.showAdvanced);
    };
    return m`<button type="button" class="link adv-switch" aria-pressed=${this.showAdvanced ? "true" : "false"}
      title=${l("Advanced parameters are rarely needed; one with a value always shows.")} @click=${s}>${this.showAdvanced ? l("Basic only") : l("Advanced ({n})", { n: e })}</button>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[ue] && (this.entry = pp(this.entry, { [ue]: t }), this.fields = Mo(this.entry, { [ue]: t }), this.raw = this.rawFrom({ [ue]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = $y(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const s = typeof e == "boolean" ? e ? l("1 (on)") : l("0 (off)") : xt(e);
    return l("from CFG / default: {value}", { value: s });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((a) => [a.key, a])), s = (a) => this.raw[a] !== "" && this.raw[a] !== void 0, i = xr(this.entry), o = { isSet: s };
    return m`<h3>${l("Settings (override)")} ${this.renderAdvancedSwitch(i, qa(i, this.entry.meta, o))}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${xy(this.entry, this.cfgSchema).map(({ title: a, keys: r }) => {
      const c = Oo(r, this.entry.meta, { ...o, showAdvanced: this.showAdvanced });
      if (!c.length) return _;
      const d = c.filter(s);
      return m`<details class="grp cfg-group" ?open=${d.length > 0 || c.some((h) => t.get(h))}>
          <summary>${a || l("Settings")}${d.length ? m`<span class="dev-badge">${l("{n} changed", { n: d.length })}</span>` : _}
            <span class="sum">${d.join(", ")}</span></summary>
          ${c.map((h) => e.get(h)).filter((h) => !!h).map((h) => this.renderField(h, t.get(h.key)))}
        </details>`;
    })}`;
  }
  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  renderCfg(t) {
    var p, u;
    const e = this.entry, s = this.currentParams(), i = String(this.raw[hs] ?? ""), o = String(this.raw[ue] ?? ""), a = new Map(this.currentFields().map((f) => [f.key, f])), r = ((p = e.meta[ue]) == null ? void 0 : p.options) ?? [], c = ((u = e.meta[hs]) == null ? void 0 : u.options) ?? [""], d = Jr(e, { [ue]: o }), h = g$(d, i);
    return m`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(ue) ? "bad" : ""} @change=${(f) => this.changeKind(f.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((f) => m`<option value=${f} ?selected=${f === o}>${by(e, f)}</option>`)}
        </select>
      </div>
      ${d ? m`<div class="help">${d.texts.text}</div>` : m`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? m`<div class="cfg-preset">
            <label for="cfg-preset">${(d == null ? void 0 : d.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(f) => this.set(hs, f.target.value)}>
              ${c.map((f) => m`<option value=${f} ?selected=${f === i}>${gy(e, f)}</option>`)}
            </select>
          </div>` : _}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${this.renderCfgSwitch(e, s, h)}
      ${Ac(e).map(({ title: f, keys: x }) => {
      const y = Oo(x, e.meta, { showAdvanced: this.showAdvanced, simple: h, isSet: (g) => wo(e, s, g) === "set" });
      if (!y.length) return _;
      const v = wy(e, s, x);
      return m`<details class="grp cfg-group" ?open=${y.some((g) => t.get(g))}>
          <summary>${f}${v.length ? m`<span class="dev-badge">${l("{n} changed", { n: v.length })}</span>` : _}
            <span class="sum">${v.join(", ")}</span></summary>
          <div class="cfg-grid">${y.map((g) => this.renderCfgField(a.get(g), t.get(g), wo(e, s, g)))}</div>
        </details>`;
    })}`;
  }
  /** The Advanced switch of a Settings block (all keys of all groups; simple mode narrows the basic list). */
  renderCfgSwitch(t, e, s) {
    const i = Ac(t).flatMap((r) => r.keys), o = qa(i, t.meta, { simple: s, isSet: (r) => wo(t, e, r) === "set" }), a = s ? m`<span class="help">${l("Simple mode: only the essential settings show.")}</span> ` : _;
    return o > 0 || this.showAdvanced ? m`<div class="cfg-preset">${a}${this.renderAdvancedSwitch(i, o)}</div>` : _;
  }
  renderCfgField(t, e, s) {
    const i = t.meta.unit ? m` <span class="unit">[${t.meta.unit}]</span>` : _, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? m`<input id=${o} type="checkbox" .checked=${!!a} @change=${(d) => this.set(t.key, d.target.checked)} />` : m`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : xt(t.default)}
            @input=${(d) => this.set(t.key, d.target.value)} @change=${(d) => this.commitDuration(t, d)} />`, c = s === "set" ? l("Changed here") : s === "preset" ? l("Changed by the preset") : l("Default");
    return m`<div class="cfg-field ${s ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? m`<div class="err">${e}</div>` : _}
      ${t.desc ? m`<div class="help">${t.desc}</div>` : _}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Ex(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: h, r: p }) => [h.key, p.ok ? void 0 : p.error])), i = new Set(xr(t)), o = this.fields.filter((h) => !h.input && !i.has(h.key) && Mp(h, this.raw)), a = this.fields.filter((h) => h.input), r = this.idProblem(), c = this.wiredNow(), d = !!r || this.codeProblems() || t.type === Pn && this.facadeProblems() || e.some(({ f: h, r: p }) => !p.ok && !(h.input && c.has(h.key)));
    return m`
      <div class="card ${t.code || t.type === Pn || t.type === Os || t.type === "INTERP" || _o(t).length ? "wide" : ""} ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? "xwide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          ${Mi(t.type) ? m`<button class="ghost-btn" title=${l("Documentation of this block (opens a new tab)")} @click=${() => mu(t.type)}>?</button>` : _}
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>${Mi(t.type) ? "ⓘ" : "?"}</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : m`<div class="body">
          ${t.desc ? (t.type === Pn || t.type === Os) && !this.descOpen ? m`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : m`<p class="desc">${t.desc}</p>` : _}
          ${r ? m`<p class="err">${r}</p>` : _}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? m`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : _}
          ${this.warning() ? m`<p class="warn">${this.warning()}</p>` : _}
          ${t.code ? this.renderCode() : _}
          ${t.type === "INTERP" ? this.renderCurve() : _}
          ${t.type === "CALENDAR" ? this.renderCalendar() : _}
          ${t.type === _r ? this.renderBlinds() : _}
          ${t.type === Ff ? this.renderScenes() : _}
          ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? this.renderCentral() : _}
          ${_o(t).length ? this.renderLearnCurves() : _}
          ${o.length && t.type !== Pn && t.type !== Os ? this.renderParams(o, s) : _}
          ${t.type === Pn ? this.renderFacade(s) : _}
          ${t.type === Os ? this.renderCfg(s) : _}
          ${i.size ? this.renderSettings(s) : _}
          ${Is(t.type) ? this.renderMixer(s, Is(t.type)) : _}
          ${a.length && !Is(t.type) ? m`<h3>${l("Constants at inputs")}</h3>${a.map((h) => this.renderField(h, s.get(h.key)))}` : _}
          ${t.type === "SCALE" ? this.renderScale() : _}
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
            <button type="button" title=${l("Undo (Ctrl+Z)")} aria-label=${l("Undo (Ctrl+Z)")} ?disabled=${!gu(this.tracker.history)} @click=${() => this.doHistory("undo")}>↶</button>
            <button type="button" title=${l("Redo (Ctrl+Y)")} aria-label=${l("Redo (Ctrl+Y)")} ?disabled=${!bu(this.tracker.history)} @click=${() => this.doHistory("redo")}>↷</button>
          </span>
          ${this.typeActions && t.type === "FRAME" ? m`<button @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : _}
          ${this.typeActions && ce(t.type) ? m`<button @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : _}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${d} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : _}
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
    if (!t) return m`<div class="bh-txt ${e}"></div>`;
    const s = e === "in" ? this.liveInputs[t.name] : void 0;
    return m`<div class="bh-txt ${e}">
      <div class="bh-name"><span class="bh-dir">${e === "in" ? l("Input") : l("Output")}</span><b>${t.label}</b> <span class="bh-type t-${t.type} ${t.bundle ? "bundle" : ""}">${t.bundle ? l("DATA bundle") : t.type}</span>
        ${t.wired ? m`<span class="bh-val">${l("wired")}${typeof s == "number" ? ` · ${xt(s)}` : ""}</span>` : e === "in" ? m`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : _}</div>
      ${t.desc ? m`<div class="help">${t.desc}</div>` : _}</div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), s = t.code ? Bo(t, { ports: Tn(this.ports) }) : t, i = o$(s, e, this.wiredNow()), o = i$(i), a = o.length, r = [...i.inputs, ...i.outputs].some((c) => c.label.length > 14);
    return m`<div class="body bh ${r ? "bh-list" : ""}">
      ${t.desc ? m`<p class="desc">${t.desc}</p>` : _}
      ${a ? m`<div class="bh-cols"><h3 class="in">${i.inputs.length ? l("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${i.outputs.length ? l("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${t.color}">
            ${o.map(([c, d], h) => m`
              ${this.renderHelpPort(c, "in")}
              <div class="bh-pin in ${c ? `t-${c.type}` : "none"} ${c != null && c.bundle ? "bundle" : ""} ${c != null && c.wired ? "wired" : ""}"></div>
              <div class="bh-body ${h === 0 ? "top" : ""} ${h === a - 1 ? "bottom" : ""}">
                <span class="pn">${(c == null ? void 0 : c.label) ?? ""}</span>
                ${h === 0 ? m`<span class="bh-sym" style="background:${t.color}">${t.symbol}</span>` : m`<span></span>`}
                <span class="pn r">${(d == null ? void 0 : d.label) ?? ""}</span></div>
              <div class="bh-pin out ${d ? `t-${d.type}` : "none"} ${d != null && d.bundle ? "bundle" : ""}"></div>
              ${this.renderHelpPort(d, "out")}`)}
          </div>` : _}
      ${i.params.length ? m`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${i.params.map((c) => m`<div class="bh-param">
              <div class="bh-name"><b>${c.key}</b>${c.unit ? m` <span class="unit">[${c.unit}]</span>` : _}</div>
              <div><span class="bh-val ${c.changed ? "set" : ""}">= ${c.value || "—"}</span>
                ${c.changed ? m`<span class="help"> · ${l("Default {value}", { value: c.def || "—" })}</span>` : _}
                <div class="help">${c.desc || l("No description")}</div></div></div>`)}
          </div>` : _}
      <p class="help">${l("Highlighted values differ from the default. Inputs without a wire use their constant.")}</p>
      ${Mi(t.type) ? m`<p class="help"><a href=${fu(t.type) ?? ""} target="_blank" rel="noopener">${l("Full documentation of this block")} ↗</a></p>` : _}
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
    return Lc(t, e).size || Da(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : kr(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = vp(this.code, Tn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const s = Oy(this.ports, t, e);
    s !== this.ports && (this.ports = s, this.code = Uy(this.code, Tn(s), t, s[t][s[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const s = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !s || !i || s === i || Da(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = By(this.code, s, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, s) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (s.name !== void 0 && s.name !== i.name || s.type && s.type !== i.type)) {
      const o = { ...this.raw };
      (!s.type || s.type === i.type) && (o[s.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(Ay(this.ports, t, e, s));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: Tn(this.ports), limits: ko(this.entry.code, this.limitValues()) };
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
      const u = Ly(e.type, p);
      r({ default: u.ok ? u.value : p });
    };
    return m`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(p) => r({ name: p.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, s)} />
      <select aria-label=${l("Type")} .value=${ja(e)} @change=${(p) => r(Ny(p.target.value))}>
        ${o.types.map((p) => m`<option value=${p} ?selected=${p === ja(e)}>${p}</option>`)}
        ${o.types.includes("DATA") ? m`<option value=${Fo} ?selected=${ja(e) === Fo} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : _}
      </select>
      ${t === "in" ? m`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(p) => r({ invalid: p.target.value })}>
            ${o.invalid.map((p) => {
      var u;
      return m`<option value=${p} ?selected=${p === (e.invalid ?? "skip")}>${((u = Ga[p]) == null ? void 0 : u.call(Ga)) ?? p}</option>`;
    })}
          </select>` : _}
      ${c ? m`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${Iy(e.type, e.default)}
            @change=${(p) => d(p.target.value)} />` : _}
      <button type="button" title=${l("Move up")} ?disabled=${s === 0} @click=${() => this.setPorts(Pc(this.ports, t, s, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${s === a.length - 1} @click=${() => this.setPorts(Pc(this.ports, t, s, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(Ty(this.ports, t, s))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(p) => r({ desc: p.target.value })} />
      ${i ? m`<div class="err">${((h = Xa[i]) == null ? void 0 : h.call(Xa)) ?? i}</div>` : _}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, s = this.limitValues().ports || e.limits.ports, i = Da(this.ports, e.reserved), o = this.ports[t];
    return m`<h3>${t === "in" ? l("Inputs") : l("Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > s ? m`<div class="err">${l("At most {n}", { n: s })}</div>` : _}
      <button type="button" class="port-add" ?disabled=${o.length >= s} @click=${() => this.addPortTo(t, s)}>
        + ${t === "in" ? l("Input") : l("Output")}</button>
      ${o.length === s ? m`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n: s })}</div>` : _}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), s = Lc(t, e), i = Object.keys(ko(t, e)).length;
    return m`<details class="limits" ?open=${i > 0 || s.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = s.get(o);
      return m`<div class="row">
          <label>${((r = Cn[o]) == null ? void 0 : r.call(Cn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? m`<div class="err">${this.limitProblemText(o, a)}</div>` : _}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Yr(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, s = this.limitValues(), i = kr(this.code), o = jy(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return m`
      ${e && !e.code ? m`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : _}
      ${e != null && e.imports ? m`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : _}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${i > (s.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: i, max: s.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? m`<span class="ok">${l("No problems found")}</span>` : _}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? m`<ul class="code-errors">${o.map(
      (r) => m`<li class="err">${r.line ? m`<a href="#" @click=${(c) => {
        var d;
        c.preventDefault(), (d = a()) == null || d.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${ae(r.text)}` : ae(r.text)}</li>`
    )}</ul>` : _}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = wr(t, this.limitValues()), s = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = Cn[i]) == null ? void 0 : a.call(Cn)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
    });
    return m`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${s.map((i) => m`<li>${i}</li>`)}</ul>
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
Il.styles = [Gs, a$];
let ht = Il;
ft([
  D({ attribute: !1 })
], ht.prototype, "block");
ft([
  D({ attribute: !1 })
], ht.prototype, "entry");
ft([
  D({ attribute: !1 })
], ht.prototype, "wired");
ft([
  D({ attribute: !1 })
], ht.prototype, "refNames");
ft([
  D({ attribute: !1 })
], ht.prototype, "states");
ft([
  D({ attribute: !1 })
], ht.prototype, "baseUrl");
ft([
  D({ attribute: !1 })
], ht.prototype, "idError");
ft([
  D({ attribute: !1 })
], ht.prototype, "liveInputs");
ft([
  D({ attribute: !1 })
], ht.prototype, "liveOutputs");
ft([
  D({ type: Boolean })
], ht.prototype, "typeActions");
ft([
  D({ type: Boolean })
], ht.prototype, "typeSheet");
ft([
  D({ attribute: !1 })
], ht.prototype, "codePolicy");
ft([
  D({ attribute: !1 })
], ht.prototype, "codeCheck");
ft([
  D({ attribute: !1 })
], ht.prototype, "site");
ft([
  D({ attribute: !1 })
], ht.prototype, "cfgSchema");
ft([
  D()
], ht.prototype, "planId");
ft([
  D({ attribute: !1 })
], ht.prototype, "centralLoad");
ft([
  D({ attribute: !1 })
], ht.prototype, "planLoad");
ft([
  D({ attribute: !1 })
], ht.prototype, "sceneClearLearned");
ft([
  D({ attribute: !1 })
], ht.prototype, "calendarApi");
ft([
  D({ attribute: !1 })
], ht.prototype, "quickTitles");
ft([
  I()
], ht.prototype, "code");
ft([
  I()
], ht.prototype, "ports");
ft([
  I()
], ht.prototype, "limits");
ft([
  I()
], ht.prototype, "checkErrors");
ft([
  I()
], ht.prototype, "checking");
ft([
  I()
], ht.prototype, "confirmLimits");
ft([
  I()
], ht.prototype, "raw");
ft([
  I()
], ht.prototype, "touchedCurves");
ft([
  I()
], ht.prototype, "comment");
ft([
  I()
], ht.prototype, "blockId");
ft([
  I()
], ht.prototype, "expose");
ft([
  I()
], ht.prototype, "hand");
ft([
  I()
], ht.prototype, "retain");
ft([
  I()
], ht.prototype, "tp");
ft([
  I()
], ht.prototype, "hexDraft");
ft([
  I()
], ht.prototype, "copied");
ft([
  I()
], ht.prototype, "help");
ft([
  I()
], ht.prototype, "winDraft");
ft([
  I()
], ht.prototype, "descOpen");
ft([
  I()
], ht.prototype, "showAdvanced");
ft([
  I()
], ht.prototype, "tick");
$t("yaac-block-dialog", ht);
var $$ = Object.defineProperty, ks = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && $$(t, e, i), i;
};
const Rl = class Rl extends Ge {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(le(this.plan).map((t) => [t.id, cs(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Qt(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Fc(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Fc(this.values), e = (s) => (i) => s(i.target.value);
    return m`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? m`<div class="err">${t.name}</div>` : _}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(us)} .value=${this.group} .options=${this.groups}
              @change=${(s) => this.group = s.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? m`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? m`<div class="err">${t.cycle_ms}</div>` : _}</div></div>` : _}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${le(this.plan).map(
      (s) => m`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[s.id] !== !1}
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
Rl.styles = Gs;
let Ce = Rl;
ks([
  D({ attribute: !1 })
], Ce.prototype, "plan");
ks([
  D({ type: Boolean })
], Ce.prototype, "saved");
ks([
  I()
], Ce.prototype, "name");
ks([
  I()
], Ce.prototype, "mode");
ks([
  I()
], Ce.prototype, "cycle");
ks([
  I()
], Ce.prototype, "enabled");
ks([
  I()
], Ce.prototype, "group");
ks([
  I()
], Ce.prototype, "sheetsOn");
ks([
  D({ attribute: !1 })
], Ce.prototype, "groups");
$t("yaac-plan-dialog", Ce);
var w$ = Object.defineProperty, qi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && w$(t, e, i), i;
};
const Dl = class Dl extends Ge {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(gi)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(gi(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(gi(t)) : s.delete(gi(t)), this.picked = s;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return m`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => m`<label class="check"><input type="checkbox" .checked=${this.picked.has(gi(t))}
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
Dl.styles = Gs;
let Ws = Dl;
qi([
  D()
], Ws.prototype, "from");
qi([
  D()
], Ws.prototype, "to");
qi([
  D()
], Ws.prototype, "planId");
qi([
  D({ attribute: !1 })
], Ws.prototype, "links");
qi([
  I()
], Ws.prototype, "picked");
const gi = (n) => `${n.plan_id}/${n.block_id}`;
$t("yaac-ref-rename-dialog", Ws);
var k$ = Object.defineProperty, xa = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && k$(t, e, i), i;
};
const co = 140, ho = 30, jl = class jl extends Ge {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = gv(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = fd(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, s = e.kind ? cu(e.kind, t.type, e.raw) : null, i = (s == null ? void 0 : s.errors) ?? {}, o = s && !Object.keys(i).length ? cv(s.spec, t.type, Ha(s.spec)) : null;
    return m`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? m`<svg width=${co} height=${ho} viewBox="0 0 ${co} ${ho}" role="img"
              aria-label=${l("Preview over {span}", { span: ln(Ha(s.spec)) })}>
              <title>${l("Preview over {span}", { span: ln(Ha(s.spec)) })}</title>
              ${j`<rect width=${co} height=${ho} rx="4"></rect><path d=${dv(o, co, ho)}></path>`}</svg>` : _}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, bv(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${ba(t.type).map((a) => m`<option value=${a} ?selected=${e.kind === a}>${lu(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? m`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = iv(a), d = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return m`<label class="field">
                <span>${ov(a)}${c ? m` <span class="hint">[${c}]</span>` : _}</span>
                ${typeof r == "boolean" ? m`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(h) => this.setField(t.id, a, h.target.checked)} />${r ? l("on") : l("off")}</span>` : m`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(h) => this.setField(t.id, a, h.target.value)} />`}
                ${i[a] ? m`<span class="err">${i[a]}</span>` : m`<span class="hint">${Number.isFinite(d) && d >= 60 ? ln(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : _}
    </div>`;
  }
  render() {
    const t = Object.keys(fd(this.inputs, this.rows).errors).length > 0;
    return m`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((e) => this.renderInput(e)) : m`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${t} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
jl.styles = [
  Gs,
  It`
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
let yn = jl;
xa([
  D({ attribute: !1 })
], yn.prototype, "inputs");
xa([
  D({ attribute: !1 })
], yn.prototype, "signals");
xa([
  D()
], yn.prototype, "mode");
xa([
  I()
], yn.prototype, "rows");
$t("yaac-signal-dialog", yn);
const Td = 50;
function In(n) {
  var e;
  const t = (e = n.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((s) => s && typeof s.name == "string") : [];
}
function M$(n, t, e) {
  const s = { name: t, overrides: structuredClone(e) }, i = n.findIndex((o) => o.name === t);
  return i < 0 ? [...n, s] : n.map((o, a) => a === i ? s : o);
}
function S$(n, t) {
  return n.filter((e) => e.name !== t);
}
function _$(n) {
  const t = new Set(n.map((s) => s.name));
  let e = n.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function Ad(n, t) {
  return t.trim() ? !n.some((e) => e.name === t) && n.length >= Td ? l("At most {n} scenarios per plan", { n: Td }) : "" : l("Enter a name");
}
function Au(n) {
  const t = n.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...n.overrides.map((s) => Number(s.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: ln(e) });
}
function E$(n) {
  return n.overrides.map((t) => `+${ln(t.dt)}  ${Cd[t.kind] ? l(Cd[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const Cd = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function Ja(n, t) {
  return t && In(n).some((e) => e.name === t) ? t : "";
}
class O$ {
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
var T$ = Object.defineProperty, yl = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && T$(t, e, i), i;
};
const zl = class zl extends Ge {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = _$(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || Ad(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = Ad(this.scenarios, t), s = this.scenarios.some((i) => i.name === t);
    return m`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(i) => i.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? m`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(i) => this.name = i.target.value}
                    @keydown=${(i) => {
      i.key === "Enter" && (i.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${s ? l("Replace") : l("Save")}</button>
                </div>
                ${e ? m`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : m`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (i) => m`<div class="item" title=${E$(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${Au(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : m`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
zl.styles = [
  Gs,
  It`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let ti = zl;
yl([
  D({ attribute: !1 })
], ti.prototype, "scenarios");
yl([
  D({ type: Boolean })
], ti.prototype, "canSave");
yl([
  I()
], ti.prototype, "name");
$t("yaac-scenario-dialog", ti);
function es(n) {
  return Array.isArray(n) ? `[${n.map(es).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${es(n[t])}`).join(",")}}` : JSON.stringify(n);
}
const Nd = /* @__PURE__ */ new Set(["x", "y", "sheet"]), A$ = ["name", "group", "mode", "cycle_ms", "sheets"];
function Pd(n, t) {
  return Object.fromEntries(Object.entries(n).filter(([e]) => !t.has(e)));
}
const Ld = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}${n.delay ? "~" : ""}`;
function C$(n, t) {
  const e = new Map(n.blocks.map((v) => [v.id, v])), s = new Map(t.blocks.map((v) => [v.id, v])), i = [...s.keys()].filter((v) => !e.has(v)), o = [...e.keys()].filter((v) => !s.has(v)), a = [], r = [];
  for (const [v, g] of e) {
    const b = s.get(v);
    b && (es(Pd(g, Nd)) !== es(Pd(b, Nd)) ? a.push(v) : es(g) !== es(b) && r.push(v));
  }
  const c = new Map(n.wires.map((v) => [Ld(v), v])), d = new Map(t.wires.map((v) => [Ld(v), v])), h = [...d.keys()].filter((v) => !c.has(v)).length, p = [...c.keys()].filter((v) => !d.has(v)).length, u = [...c].filter(([v, g]) => d.has(v) && es(g) !== es(d.get(v))).length, f = A$.filter((v) => es(n[v] ?? (v === "group" ? "" : null)) !== es(t[v] ?? (v === "group" ? "" : null))), x = i.length + o.length + a.length + h + p + f.length, y = r.length + u;
  return {
    blocksAdded: i,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: h,
    wiresRemoved: p,
    wiresRerouted: u,
    settings: f,
    layoutOnly: !x && y > 0,
    same: !x && !y
  };
}
function N$(n) {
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
function P$(n) {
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
function L$(n) {
  return n < 1e3 ? `${n} B` : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)} kB` : `${(n / 1e6).toFixed(1)} MB`;
}
var I$ = Object.defineProperty, oi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && I$(t, e, i), i;
};
function Qo(n) {
  return n ? new Date(n * 1e3).toLocaleString(rf(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const Bl = class Bl extends Ge {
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
    const e = P$(t.kind);
    return m`${e || "—"}${t.restored_from !== void 0 ? m` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : _}
      ${t.note ? m`<div class="note">${t.note}</div>` : _}`;
  }
  row(t) {
    return m`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Qo(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${L$(t.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", t.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", t.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const t = this.data, e = t == null ? void 0 : t.current;
    return m`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? m`<div class="err">${this.error}</div>` : t ? m`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${e ? m`<tr class="cur"><td class="num">${e.rev}</td><td>${Qo(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : _}
                    ${t.revisions.map((s) => this.row(s))}
                  </tbody>
                </table>
                ${t.revisions.length ? _ : m`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : m`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Bl.styles = [
  Gs,
  It`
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
let xs = Bl;
oi([
  D({ attribute: !1 })
], xs.prototype, "api");
oi([
  D()
], xs.prototype, "planId");
oi([
  D()
], xs.prototype, "planName");
oi([
  D({ type: Number })
], xs.prototype, "viewing");
oi([
  I()
], xs.prototype, "data");
oi([
  I()
], xs.prototype, "error");
$t("yaac-history-dialog", xs);
function $a(n, t) {
  const e = n.filter((i) => i.type === Pt).map((i) => ({ id: i.id, r: te(i, Q(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), s = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = te(i, Q(t, i)), a = e.find((r) => r.id !== i.id && qr(r.r, o));
    a && s.set(i.id, a.id);
  }
  return s;
}
function Gn(n, t, e) {
  const s = [...e].map((o) => n.find((a) => a.id === o && a.type === Pt)).filter((o) => !!o).map((o) => ({ id: o.id, r: te(o, Q(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of n) {
    const a = te(o, Q(t, o));
    s.some((r) => r.id !== o.id && qr(r.r, a)) && i.add(o.id);
  }
  return i;
}
const $i = (n) => n.type === Pt && n.params.collapsed === !0;
function Cu(n, t, e, s) {
  return {
    type: `${Pt}:${n.id}`,
    category: "area",
    symbol: "",
    color: R$,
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
const R$ = "#78909c", Id = (n) => (n.comment ?? "").split(/\r?\n/)[0].trim();
function Rd(n, t, e, s) {
  return t.filter((i) => s.test(i.type) && e.get(i.id) === n.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const Rn = (n, t, e) => `${n}|${t}|${e}`;
function D$(n, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = n.filter($i);
  if (!s.length) return e;
  e.hidden = Gn(n, t, s.map((o) => o.id));
  const i = $a(n, t);
  for (const o of s) {
    if (e.hidden.has(o.id)) continue;
    const a = Rd(o, n, i, js), r = Rd(o, n, i, zs), c = (b) => String(b.params.name ?? "") || b.id, d = (b) => Math.max(0, ...b.map(($) => c($).length)), h = Wn(o.params), p = Math.max(h.w, ur + 40, _t((d(a) + d(r)) * 7 + 40, P), _t(Id(o).length * 7 + 50, P)), u = Se + Math.max(a.length, r.length, 1) * Ht, f = (b) => Se + b * Ht + Ht / 2, x = [
      ...a.map((b, $) => ({ name: b.id, dir: "in", x: 0, y: f($) })),
      ...r.map((b, $) => ({ name: b.id, dir: "out", x: p, y: f($) }))
    ], y = Object.fromEntries([...a, ...r].map((b) => [b.id, c(b)])), v = (b) => {
      var $;
      return (($ = Q(t, b)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, g = Cu(
      o,
      a.map((b) => ({ name: b.id, type: v(b) })),
      r.map((b) => ({ name: b.id, type: v(b) })),
      { w: p, h: u, ports: x, labels: y, collapsed: !0, area: h }
    );
    g.symbol = Id(o), e.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const b of a)
      e.shown.set(Rn(b.id, "IN", "in"), { id: o.id, port: b.id }), e.real.set(Rn(o.id, b.id, "in"), { id: b.id, port: "IN" });
    for (const b of r)
      e.shown.set(Rn(b.id, "OUT", "out"), { id: o.id, port: b.id }), e.real.set(Rn(o.id, b.id, "out"), { id: b.id, port: "OUT" });
  }
  return e;
}
function j$(n, t, e, s) {
  const i = (c, d) => e.filter((h) => c.test(h.type)).flatMap((h) => {
    const p = jt(h, Q(s, h)).find((u) => u.dir === d);
    return p ? [{ name: h.id, dir: d, x: d === "in" ? 0 : t.width, y: p.y - n.y, type: Q(s, h).inputs.IN }] : [];
  }).sort((h, p) => h.y - p.y), o = i(js, "in"), a = i(zs, "out"), r = Cu(n, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: d, x: h, y: p }) => ({ name: c, dir: d, x: h, y: p }))
  });
  return { block: { id: n.id, type: r.type, x: n.x, y: n.y, params: {} }, entry: r };
}
const z$ = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/, Nu = /^[A-Za-z0-9_]+$/, Dd = 2 * P, Pu = (n) => js.test(n.type) || zs.test(n.type), Ir = (n, t) => n.y - t.y || n.x - t.x;
function jd(n, t) {
  const e = n.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let i = 2;
  for (; s.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function Lu(n, t, e, s) {
  const i = [];
  for (const o of n)
    z$.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !s.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !s.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, d) => c && a.indexOf(c) !== d))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function zd(n, t, e) {
  const s = structuredClone(n);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function B$(n, t, e) {
  const s = structuredClone(n);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function Bd(n, t, e) {
  var b;
  const s = n.block(t);
  if ((s == null ? void 0 : s.type) !== Pt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = n.plan.blocks, o = Gn(i, n.catalog, [t]), a = $a(i, n.catalog), r = i.filter(($) => a.get($.id) === t && Pu($)), c = r.filter(($) => js.test($.type)).sort(Ir), d = r.filter(($) => zs.test($.type)).sort(Ir), h = new Set(r.map(($) => $.id)), p = i.filter(($) => o.has($.id)), u = Lu(p, c, d, h), f = new Set(c.map(($) => $.id)), x = new Set(d.map(($) => $.id));
  for (const $ of n.plan.wires) {
    const O = o.has($.from[0]), w = o.has($.to[0]);
    O !== w && (w && !(f.has($.to[0]) && $.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), O && !(x.has($.from[0]) && $.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), Nu.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const y = Dd - Math.round(s.x / P) * P, v = Dd - Math.round(s.y / P) * P;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((b = e.desc) == null ? void 0 : b.trim()) ?? "",
    rev: 0,
    inputs: c.map(($) => $.id),
    outputs: d.map(($) => $.id),
    blocks: [zd(s, y, v), ...p.map(($) => zd($, y, v))],
    wires: n.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => B$($, y, v))
  }, problems: u };
}
function F$(n, t, e) {
  var f, x, y, v;
  const s = n.block(t), i = Gn(n.plan.blocks, n.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = n.newId(Fs(e.id)), r = { id: a, type: Fs(e.id), x: s.x, y: s.y, params: {} }, c = [];
  for (const g of e.inputs) (x = (f = n.block(g)) == null ? void 0 : f.neg) != null && x.includes("IN") && c.push(g);
  c.length && (r.neg = c);
  for (const g of e.outputs) {
    const b = n.block(g);
    (y = b == null ? void 0 : b.expose) != null && y.OUT && ((r.expose ?? (r.expose = {}))[g] = structuredClone(b.expose.OUT)), (v = b == null ? void 0 : b.hand) != null && v.OUT && ((r.hand ?? (r.hand = {}))[g] = structuredClone(b.hand.OUT));
  }
  s.sheet && (r.sheet = s.sheet);
  const d = new Set(e.inputs), h = new Set(e.outputs), p = [];
  for (const g of n.plan.wires) {
    const b = o.has(g.from[0]), $ = o.has(g.to[0]);
    b !== $ && ($ && d.has(g.to[0]) && p.push({ from: g.from, to: [a, g.to[0]], ...g.delay ? { delay: !0 } : {} }), b && h.has(g.from[0]) && p.push({ from: [a, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const u = n.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new We([new sl(u), new Jn([r], p)], l("Replace area with block")), id: a };
}
const H$ = (n) => `${qs}${n}`;
function Iu(n) {
  const t = Vh(H$(n.id), n.name);
  return t.rev = n.rev, t.blocks = structuredClone(n.blocks), t.wires = structuredClone(n.wires), t;
}
function U$(n, t, e) {
  const s = Iu(n), i = /* @__PURE__ */ new Set();
  for (const o of s.blocks)
    n.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: s, fed: i };
}
function W$(n, t, e) {
  const s = n.blocks.map((x) => {
    const y = structuredClone(x);
    return delete y.sheet, y;
  }), i = $a(s, t), o = s.filter((x) => x.type === Pt && !i.has(x.id)), a = o.length === 1 ? o[0].id : void 0, r = s.filter((x) => Pu(x) && (!i.has(x.id) || i.get(x.id) === a)), c = (x, y) => {
    const v = new Set(y.map((b) => b.id)), g = x.filter((b) => v.has(b));
    return [...g, ...y.filter((b) => !g.includes(b.id)).sort(Ir).map((b) => b.id)];
  }, d = r.filter((x) => js.test(x.type)), h = r.filter((x) => zs.test(x.type)), p = new Set(r.map((x) => x.id)), u = Lu(s, d, h, p);
  s.some((x) => x.type === Fs(e.id)) && u.push(l("A block type cannot contain itself"));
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
function V$(n, t) {
  return [
    ...Object.entries(n.plans).map(([s, i]) => `• ${l("Plan")} ${t(s)}: ${i[0] ?? ""}`),
    ...Object.entries(n.types).map(([s, i]) => `• ${l("Block type")} ${s}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var K$ = Object.defineProperty, Je = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && K$(t, e, i), i;
};
const Fl = class Fl extends Ge {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || jd(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Nu.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    return m`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${i} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${i}</h2>${s ? _ : m`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = jd(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${s ? m`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? m`<div class="err">${t}</div>` : m`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : _}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${s ? m`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? m`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : _}
          ${e.length ? m`<div class="err">${e.map((o) => m`<div>• ${o}</div>`)}</div>` : _}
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
Fl.styles = Gs;
let ge = Fl;
Je([
  D()
], ge.prototype, "mode");
Je([
  D()
], ge.prototype, "typeId");
Je([
  D()
], ge.prototype, "typeName");
Je([
  D()
], ge.prototype, "desc");
Je([
  D({ attribute: !1 })
], ge.prototype, "taken");
Je([
  D({ attribute: !1 })
], ge.prototype, "problems");
Je([
  D({ attribute: !1 })
], ge.prototype, "usedBy");
Je([
  I()
], ge.prototype, "name");
Je([
  I()
], ge.prototype, "newId");
Je([
  I()
], ge.prototype, "text");
Je([
  I()
], ge.prototype, "replace");
$t("yaac-type-dialog", ge);
function Ru(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function q$(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Zr(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Fd(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(fp).filter((d) => n.catalog.has(d.type)).map((d) => {
    const h = n.newId(d.type, i);
    return i.add(h), o.set(d.id, h), { ...structuredClone(d), id: h, x: d.x + e, y: d.y + s };
  }), r = t.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] }));
  bg(a);
  const c = new Jn(a, r);
  return c.label = l("Paste"), c;
}
function G$(n, t, e, s) {
  const i = Ru(n, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function X$(n, t) {
  const e = `snip_${n.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let i = e;
  for (let o = 2; s.has(i); o++) i = `${e}_${o}`;
  return i;
}
function J$(n) {
  const t = n.length;
  return t >= 4 && n[t - 2].x === n[t - 3].x && n[t - 2].y !== n[t - 3].y ? n[t - 3].y : n[t - 1].y;
}
function gl(n, t = {}) {
  if (!(n != null && n.commutative)) return [];
  const e = ve(n, t), s = n.commutative.filter((i) => i in e);
  return s.length >= 2 ? s : [];
}
function Hd(n, t, e, s) {
  var a, r;
  const i = new Map(n.map((c) => [c.id, jt({ ...c, ...s == null ? void 0 : s.get(c.id) }, Q(e.catalog, c))])), o = [];
  for (const c of t) {
    const d = (a = i.get(c.from[0])) == null ? void 0 : a.find((p) => p.dir === "out" && p.name === c.from[1]), h = (r = i.get(c.to[0])) == null ? void 0 : r.find((p) => p.dir === "in" && p.name === c.to[1]);
    d && h && o.push({ to: c.to, a: d, b: h });
  }
  return o;
}
function ta(n, t, e, s = "source") {
  const i = /* @__PURE__ */ new Map();
  for (const a of e) (i.get(a.to[0]) ?? i.set(a.to[0], []).get(a.to[0])).push(a);
  const o = [];
  for (const a of n) {
    const r = i.get(a.id);
    if (!r || r.length < 2) continue;
    const c = gl(Q(t.catalog, a), a.params);
    if (!c.length || c.some((u) => a.tparams && u in a.tparams)) continue;
    const d = [];
    for (const u of c) {
      const f = r.filter((x) => x.to[1] === u);
      f.length === 1 && gr(f[0].a, f[0].b) && d.push({ port: u, y: s === "approach" ? f[0].via ?? f[0].a.y : f[0].a.y, s: f[0].a.y, i: d.length });
    }
    const h = [...d].sort((u, f) => u.y - f.y || u.s - f.s || u.i - f.i), p = {};
    h.forEach((u, f) => {
      u.port !== d[f].port && (p[u.port] = d[f].port);
    }), Object.keys(p).length && o.push({ id: a.id, map: p });
  }
  return o;
}
function Y$(n, t) {
  const e = new Map(t.map((s) => [s.id, s.map]));
  return n.map((s) => {
    var i;
    return { ...s, to: [s.to[0], ((i = e.get(s.to[0])) == null ? void 0 : i[s.to[1]]) ?? s.to[1]] };
  });
}
function Ud(n, t) {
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
function Z$(n) {
  return n.map((t) => ({ id: t.id, map: Object.fromEntries(Object.entries(t.map).map(([e, s]) => [s, e])) }));
}
function Q$(n, t, e) {
  const s = new Set(gl(Q(n.catalog, t), t.params)), i = Object.keys(e), o = new Set(Object.values(e));
  return i.every((a) => s.has(a) && o.has(a)) && o.size === i.length;
}
class po {
  constructor(t, e = l("Untangle inputs")) {
    this.swaps = t, this.label = e, this.prev = [], this.prevTo = /* @__PURE__ */ new Map();
  }
  do(t) {
    var e;
    this.prev = [], this.prevTo.clear();
    for (const { id: s, map: i } of this.swaps) {
      const o = t.block(s);
      if (!o || !Q$(t, o, i)) continue;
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
function uo(n) {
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
function tw(n, t) {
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
const Wd = 1.3, Vd = 1600, ew = [
  { name: "Signal flow, rows", gap: 120, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 120, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 200, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 80, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 120, vgap: 60, skipControl: !1 }
], sw = 2, Kd = P, nw = 2 * P, Ya = 4, qd = 6.5 * P, iw = 2, ow = [1, 3 / 4, 9 / 16], aw = 1.25, rw = 3, lw = 6, cw = 3 * P, dw = 26, hw = 4, pw = 4 * P, uw = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Rr = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;
function fw(n, t, e) {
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
function Gd(n, t, e, s, i = /* @__PURE__ */ new Set(), o = Kd) {
  var Re, he, st;
  const a = new Map(n.map((M) => [M.id, M])), r = (M) => {
    const T = a.get(M);
    return ee(Q(e.catalog, T), T.params, T.comment);
  }, c = new Map(n.map((M) => [M.id, sp(M, r(M.id).w)])), d = (M) => c.get(M).ext, h = (M) => Object.keys(ve(Q(e.catalog, a.get(M)), a.get(M).params)), p = new Map(
    n.map((M) => {
      const T = new Set(h(M.id).filter((W) => !i.has(`${M.id}.${W}`)));
      return [M.id, ng(M, Q(e.catalog, M), T)];
    })
  ), u = (M) => Math.max(d(M), p.get(M)), f = new Map(n.map((M) => [M.id, []])), x = new Map(n.map((M) => [M.id, []]));
  for (const M of t)
    M.from[0] !== M.to[0] && ((Re = f.get(M.to[0])) == null || Re.push(M), (he = x.get(M.from[0])) == null || he.push(M));
  for (const [M, T] of f) {
    const W = h(M);
    T.sort((q, U) => W.indexOf(q.to[1]) - W.indexOf(U.to[1]));
  }
  const y = (M) => !f.get(M).length, v = (M) => new Set(f.get(M).filter((T) => y(T.from[0])).map((T) => T.from[0])), g = (M) => new Set(x.get(M).map((T) => T.to[0])), b = (M, T) => {
    const W = /* @__PURE__ */ new Set([M]), q = [M];
    for (; q.length; )
      for (const U of g(q.pop())) {
        if (U === T) return !0;
        W.has(U) || W.add(U) && q.push(U);
      }
    return !1;
  }, $ = new Set(n.filter((M) => v(M.id).size >= Ya).map((M) => M.id)), O = (M, T) => M !== T && $.has(T) && !b(M, T) && !b(T, M), w = new Set([...$].filter((M) => [...v(M)].some((T) => [...g(T)].some((W) => O(M, W))))), S = (M) => {
    const T = new Set(f.get(M).map((W) => W.from[0]));
    return T.size === 1 ? [...T][0] : void 0;
  }, A = (M) => {
    var B;
    const T = a.get(S(M)), W = Object.keys(((B = Q(e.catalog, T)) == null ? void 0 : B.outputs) ?? {}), q = jt({ ...T, x: 0, y: 0 }, Q(e.catalog, T)).filter((G) => G.dir === "out"), U = (G) => {
      var it;
      return ((it = q.find((X) => X.name === G)) == null ? void 0 : it.y) ?? W.indexOf(G);
    };
    return Math.min(...f.get(M).map((G) => U(G.from[1])));
  }, k = (M) => Rr.test(a.get(M).type) && !y(M), N = (M) => {
    var T;
    return k(M) || !y(M) && !x.get(M).length && ((T = Q(e.catalog, a.get(M))) == null ? void 0 : T.category) === "io" && !$.has(M);
  }, z = new Map(n.map((M) => [M.id, []])), K = /* @__PURE__ */ new Map(), J = (M) => {
    K.set(M, 1);
    for (const T of x.get(M)) {
      const W = T.to[0];
      K.get(W) !== 1 && (z.get(M).includes(W) || z.get(M).push(W), K.has(W) || J(W));
    }
    K.set(M, 2);
  }, et = [...n].sort((M, T) => M.y - T.y || M.x - T.x);
  et.forEach((M) => y(M.id) && !K.has(M.id) && J(M.id)), et.forEach((M) => !K.has(M.id) && J(M.id));
  const nt = new Map(n.map((M) => [M.id, /* @__PURE__ */ new Set()]));
  for (const [M, T] of z) for (const W of T) nt.get(W).add(M);
  const ot = /* @__PURE__ */ new Map(), Bt = /* @__PURE__ */ new Map(), Le = /* @__PURE__ */ new Map();
  let Dt = 0;
  const xe = (M, T) => {
    ot.set(M, T);
    let W = f.get(M).filter((G) => nt.get(M).has(G.from[0]));
    const q = W.filter((G) => !ot.has(G.from[0]) && !(w.has(M) && y(G.from[0]))), U = (G) => !(s.skipControl && uw.has(G.to[1]));
    let B = q.find((G) => U(G) && !y(G.from[0])) ?? q.find(U) ?? q.find((G) => !y(G.from[0]));
    B && new Set(q.slice(0, q.indexOf(B)).map((G) => G.from[0])).size >= sw && (B = q.find(U) ?? B), B && (Bt.set(M, B), xe(B.from[0], T)), w.has(M) && (W = [...W.filter((G) => g(G.from[0]).size < 2), ...W.filter((G) => g(G.from[0]).size >= 2)]);
    for (const G of W)
      ot.has(G.from[0]) || (Le.set(G.from[0], M), xe(G.from[0], Dt++));
  }, wn = fw(
    et.filter((M) => Rr.test(M.type) || !x.get(M.id).length && !y(M.id)).map((M) => M.id),
    (M) => x.get(M).length ? void 0 : S(M),
    A
  ).map((M) => a.get(M));
  for (const M of wn) ot.has(M.id) || xe(M.id, Dt++);
  for (const M of et) ot.has(M.id) || xe(M.id, Dt++);
  const Xi = (M) => new Set(f.get(M).filter((T) => T.from[0] !== M && !nt.get(M).has(T.from[0])).map((T) => T.from.join("."))).size, Oe = (M) => new Set(f.get(M).filter((T) => y(T.from[0])).map((T) => T.from.join("."))).size, Xs = [], Ss = /* @__PURE__ */ new Set(), Ze = (M) => {
    Ss.add(M), z.get(M).forEach((T) => !Ss.has(T) && Ze(T)), Xs.push(M);
  };
  et.forEach((M) => !Ss.has(M.id) && Ze(M.id)), Xs.reverse();
  const Ie = /* @__PURE__ */ new Map();
  if ((s.fold ?? 1) > 1) {
    for (const M of [...Le.keys()].filter(y).sort((T, W) => ot.get(T) - ot.get(W))) {
      const T = Le.get(M);
      Ie.set(T, [...Ie.get(T) ?? [], M]);
    }
    for (const [M, T] of Ie) (T.length < Ya || w.has(M)) && Ie.delete(M);
  }
  const kn = /* @__PURE__ */ new Map();
  if (s.centre)
    for (let M = 0; M < Dt; M++) {
      const T = Xs.find((W) => ot.get(W) === M && !y(W));
      T && Oe(T) >= Ya && !Ie.has(T) && !w.has(T) && kn.set(M, T);
    }
  const L = new Set(kn.values()), C = (M) => {
    const T = Oe(M), W = L.has(M) ? Math.ceil((T - 1) / 2) : T - 1;
    return W >= 3 ? (W - 1 + Xi(M)) * P + qd : 0;
  }, E = (M, T) => Math.ceil((r(M).w + Math.max(s.gap, d(M) + u(T) + 30, C(T) + (Ie.has(T) ? d(M) : 0))) / P) * P, R = [], V = /* @__PURE__ */ new Map(), Z = (M) => {
    const T = V.get(M);
    return T.run.get(M).back + T.col.get(M) * T.run.get(M).cs;
  }, ut = /* @__PURE__ */ new Map();
  for (const [M, T] of Ie) {
    const W = (st = Bt.get(M)) == null ? void 0 : st.from[0], q = W !== void 0 && y(W) && ot.get(W) === ot.get(M) ? [W] : [], U = [...q, ...T], B = [], G = (H) => `${r(H).w}x${r(H).h}`;
    for (const H of s.runs ? U : [])
      B.length && G(B[B.length - 1][0]) === G(H) ? B[B.length - 1].push(H) : B.push([H]);
    for (let H = 0; H < B.length && B.length > 1; )
      B[H].length >= rw ? H++ : H ? B.splice(H - 1, 2, [...B[H - 1], ...B[H]]) : B.splice(0, 2, [...B[0], ...B[1]]);
    B.length || B.push(U);
    const it = { to: M, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    R.push(it);
    let X = 0;
    for (const H of B) {
      const tt = Math.min(s.fold, Math.max(B.length > 1 ? Math.min(2, H.length) : 1, Math.floor(H.length / 2))), Rt = Math.max(...H.map(u)) + Math.max(...H.map((yt) => r(yt).w + d(yt))), qt = (yt) => Math.max(s.gap, d(yt) + u(M) + 30, Math.max(qd, C(M) - X * P) + d(yt)), Lt = { cs: Math.ceil((Rt + cw) / P) * P, back: Math.ceil(Math.max(...H.map((yt) => r(yt).w + qt(yt))) / P) * P, right: 0 }, kt = H.filter((yt) => !q.includes(yt));
      for (const yt of H) {
        const bt = kt.indexOf(yt);
        it.col.set(yt, bt < 0 ? 0 : s.farFirst ? tt - 1 - bt % tt : (bt + H.length - kt.length) % tt), it.run.set(yt, Lt), V.set(yt, it);
      }
      X += H.length;
    }
    ut.set(M, Math.ceil(Math.max(...U.map((H) => Z(H) + u(H))) / P) * P);
  }
  const mt = (M, T) => {
    var W;
    return ((W = V.get(M)) == null ? void 0 : W.to) === T ? Z(M) : E(M, T);
  }, Ot = (M) => {
    const T = new Map(n.map((U) => [U.id, 0]));
    for (const U of R) {
      const B = Math.max(...[...U.col.keys()].map(Z));
      for (const G of U.col.keys()) T.set(G, B - Z(G));
    }
    const W = () => {
      for (const U of Xs)
        for (const B of z.get(U))
          M.has(`${U}>${B}`) || T.set(B, Math.max(T.get(B), T.get(U) + Math.max(mt(U, B), y(U) ? 0 : ut.get(B) ?? 0)));
    };
    W();
    for (let U = 0; !s.ragged && U < 8; U++) {
      const B = [...new Set(T.values())].sort((it, X) => it - X), G = /* @__PURE__ */ new Map();
      for (let it = B.length - 1; it >= 0; it--) G.set(B[it], it + 1 < B.length && B[it + 1] - B[it] <= nw ? G.get(B[it + 1]) : B[it]);
      if (B.every((it) => G.get(it) === it)) break;
      for (const [it, X] of T) T.set(it, G.get(X));
      W();
    }
    const q = Math.ceil(Math.max(0, ...n.filter((U) => !N(U.id)).map((U) => T.get(U.id) + r(U.id).w + s.gap)) / P) * P;
    for (const U of n) N(U.id) && T.set(U.id, Math.max(T.get(U.id), q));
    return { x: T, width: Math.max(0, ...n.map((U) => T.get(U.id) + r(U.id).w)) };
  };
  let Tt = Ot(/* @__PURE__ */ new Set());
  if (s.wrap && !Ie.size && Tt.width > Vd) {
    const M = (q, U) => {
      for (const B of nt.get(q)) U.has(B) || (U.add(B), M(B, U));
      return U;
    }, T = /* @__PURE__ */ new Map();
    for (let q = 0; q < Dt; q++) {
      const U = /* @__PURE__ */ new Set();
      for (const it of n) ot.get(it.id) === q && M(it.id, U);
      const B = /* @__PURE__ */ new Set([q, ...[...U].filter((it) => !y(it)).map((it) => ot.get(it))]), G = [];
      for (const [it, X] of z) for (const H of X) B.has(ot.get(it)) && !B.has(ot.get(H)) && G.push(`${it}>${H}`);
      G.length && T.set([...B].sort().join(","), G);
    }
    const W = /* @__PURE__ */ new Set();
    for (let q = 0; q < 6 && Tt.width > Vd; q++) {
      let U = null;
      for (const B of T.values()) {
        if (B.every((X) => W.has(X))) continue;
        const G = /* @__PURE__ */ new Set([...W, ...B]);
        if (n.some((X) => nt.get(X.id).size && [...nt.get(X.id)].every((H) => G.has(`${H}>${X.id}`)))) continue;
        const it = Ot(G);
        (!U || it.width < U.c.width) && (U = { links: B, c: it });
      }
      if (!U || U.c.width > Tt.width * 0.9) break;
      U.links.forEach((B) => W.add(B)), Tt = U.c;
    }
  }
  const gt = Tt.x;
  for (const M of R) {
    const T = [...M.col.keys()], W = (q) => gt.get(M.to) - Z(q);
    if (T.every((q) => W(q) >= gt.get(q) && z.get(q).every((U) => W(q) + mt(q, U) <= gt.get(U)))) for (const q of T) gt.set(q, W(q));
    for (const q of T) {
      const U = M.run.get(q);
      U.right = Math.max(U.right, gt.get(q) + r(q).w + d(q));
    }
    M.right = Math.max(...T.map((q) => M.run.get(q).right));
  }
  const wt = (M, T, W) => {
    var q;
    return ((q = jt({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).find((U) => U.dir === T && U.name === W)) == null ? void 0 : q.y) ?? 0;
  }, At = (M) => {
    const T = new Set(x.get(M).map((W) => W.from[1]));
    return jt({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).filter((W) => W.dir === "out" && T.has(W.name)).map((W) => W.y).sort((W, q) => W - q);
  }, St = (M) => {
    var T;
    return ((T = jt({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M)))[0]) == null ? void 0 : T.y) ?? 0;
  }, Zt = (M) => {
    const T = /* @__PURE__ */ new Map(), W = [], q = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Map(), B = (X, H) => {
      const tt = Bt.get(X), Rt = h(X), qt = Math.min(...f.get(X).filter((Lt) => Lt.from[0] === H).map((Lt) => Rt.indexOf(Lt.to[1])));
      return tt && T.has(X) && qt > Rt.indexOf(tt.to[1]) ? T.get(X).y + wt(X, "in", tt.to[1]) : -1 / 0;
    };
    let G = 0, it = -1 / 0;
    for (let X = 0; X < Dt; X++) {
      const H = Xs.filter((F) => ot.get(F) === X);
      if (!H.length) continue;
      const tt = /* @__PURE__ */ new Map();
      for (const F of H) {
        const Y = Bt.get(F);
        tt.set(F, Y && tt.has(Y.from[0]) ? tt.get(Y.from[0]) + wt(Y.from[0], "out", Y.from[1]) - wt(F, "in", Y.to[1]) : 0);
      }
      for (const F of H) {
        let Y = 0;
        for (const Yt of f.get(F)) {
          const se = Yt.from[0];
          if (Yt === Bt.get(F) || !tt.has(se) || se === F) continue;
          const Ji = gt.get(se) + r(se).w, Yi = gt.get(F), ci = H.filter((ze) => ze !== se && ze !== F && gt.get(ze) < Yi && gt.get(ze) + r(ze).w > Ji);
          if (!ci.length) continue;
          const Sa = tt.get(F) + wt(F, "in", Yt.to[1]), of = ci.map((ze) => tt.get(ze) - 16), tc = ci.map((ze) => tt.get(ze) + r(ze).h + c.get(ze).h);
          Sa > Math.min(...of) && Sa < Math.max(...tc) && (Y = Math.max(Y, Math.max(...tc) + pt - Sa));
        }
        if (!Y) continue;
        Y = Math.ceil(Y / P) * P;
        const ct = /* @__PURE__ */ new Set([F]);
        for (const Yt of H) {
          const se = Bt.get(Yt);
          se && ct.has(se.from[0]) && ct.add(Yt);
        }
        for (const Yt of ct) tt.set(Yt, tt.get(Yt) + Y);
      }
      const Rt = M.get(X) ?? 0;
      if (Rt)
        for (const F of H) y(F) || tt.set(F, tt.get(F) + Rt);
      const qt = Math.min(...tt.values()), Lt = qt - bw(pt - (tt.get(H[0]) - qt + St(H[0])), P), kt = H.map((F) => {
        const Y = r(F);
        return { id: F, x: gt.get(F) - u(F), dy: tt.get(F) - Lt, w: Y.w + u(F) + d(F), h: Y.h + c.get(F).h };
      });
      for (const F of H) {
        const Y = Bt.get(F);
        if (!Y || !tt.has(Y.from[0])) continue;
        const ct = gt.get(Y.from[0]) + r(Y.from[0]).w;
        gt.get(F) > ct && kt.push({ id: "", x: ct, dy: tt.get(F) - Lt + wt(F, "in", Y.to[1]), w: gt.get(F) - ct, h: 0, row: !0 });
      }
      const yt = H.length === 1 && y(H[0]) ? H : [], bt = yt.length ? V.get(H[0]) : void 0, Gt = bt ? At(H[0]) : [];
      if (bt && Gt.length) {
        const F = gt.get(H[0]) + r(H[0]).w, Y = bt.right;
        Y > F && kt.push({ id: "", x: F, dy: kt[0].dy + Gt[0], w: Y - F, h: Gt[Gt.length - 1] - Gt[0] });
      }
      if (!bt)
        for (const F of H)
          for (const Y of x.get(F)) {
            const ct = R.find((se) => se.to === Y.to[0]), Yt = gt.get(F) + r(F).w;
            ct && ot.get(ct.to) !== X && ct.right > Yt && kt.push({ id: "", x: Yt, dy: tt.get(F) - Lt + wt(F, "out", Y.from[1]), w: ct.right - Yt, h: 0 });
          }
      const De = (F, Y) => F.src && (yt.length || Y.id && y(Y.id)) || F.out && (Jt || Y.id && N(Y.id)) ? Math.min(F.lines && o === Kd ? pt : o, s.vgap) : s.vgap, Nt = (F, Y, ct) => F.row ? ct.wire ? Y > ct.y - P && Y < ct.y + ct.h + P : Y > ct.y - pt && Y < ct.y + ct.h + pt + 2 : !F.id && ct.wire ? Y < ct.y + ct.h + P && ct.y < Y + F.h + P : F.id ? ct.wire ? Y - 16 - pt < ct.y + ct.h && ct.y < Y + F.h + P : Y < ct.y + ct.h + Math.max(De(ct, F), bt && ct.src ? dw : 0) && ct.y < Y + F.h : Y < ct.y + ct.h + De(ct, F) && ct.y - pt < Y + F.h, Wt = (F) => kt.some((Y) => W.some((ct) => Y.x < ct.x + ct.w + 30 && ct.x < Y.x + Y.w + 30 && Nt(Y, F + Y.dy, ct))), Js = bt ? Math.max(U.get(bt) ?? -1 / 0, B(bt.to, H[0])) : 0, je = bt && Math.max(q.get(ot.get(bt.to)) ?? 0, Gt.length ? Math.ceil((Js + P - Gt[0] - kt[0].dy) / P) * P : 0), Jt = H.length === 1 && N(H[0]) ? f.get(H[0])[0] : void 0, ri = H.some((F) => w.has(F)) ? Math.min(G, Math.max(0, it)) : Jt && T.has(Jt.from[0]) ? Math.min(G, T.get(Jt.from[0]).y) : G, Mn = Jt ? [...g(Jt.from[0])].filter((F) => F !== H[0] && T.has(F) && N(F)).map((F) => T.get(F).y) : [];
      let $e = je ?? Math.floor(Math.max(ri, ...Mn) / P) * P;
      const nf = (F, Y) => T.get(Y).x - (gt.get(F) + r(F).w) <= E(F, Y), Ys = (bt || yt.some((F) => [...g(F)].some((Y) => w.has(Y))) ? [] : yt).flatMap((F) => x.get(F).filter((Y) => T.has(Y.to[0]) && !L.has(Y.to[0]) && nf(F, Y.to[0])).map((Y) => ({ id: F, w: Y })))[0], li = Ys ? T.get(Ys.w.to[0]).y + wt(Ys.w.to[0], "in", Ys.w.to[1]) - wt(Ys.id, "out", Ys.w.from[1]) - (tt.get(Ys.id) - Lt) : (
        // (an output: level with the output feeding it)
        Jt && T.has(Jt.from[0]) && T.get(Jt.from[0]).y + wt(Jt.from[0], "out", Jt.from[1]) - wt(H[0], "in", Jt.to[1]) - kt[0].dy
      );
      if (li !== void 0 && li !== !1 && li >= $e && !Wt(li)) $e = li;
      else for (; Wt($e); ) $e += P;
      for (const F of kt) {
        if (!F.id) {
          F.row || W.push({ x: F.x, y: $e + F.dy, w: F.w, h: F.h, src: !0, wire: !0 });
          continue;
        }
        T.set(F.id, { x: F.x + u(F.id), y: $e + F.dy }), W.push({ x: F.x, y: $e + F.dy - 16, w: F.w, h: F.h + 16, src: y(F.id), out: N(F.id), lines: c.get(F.id).h > 21 });
        const Y = V.get(F.id), ct = Y ? At(F.id) : [];
        Y && ct.length && U.set(Y, Math.max(U.get(Y) ?? -1 / 0, $e + F.dy + ct[ct.length - 1]));
        const Yt = Ie.has(F.id) ? Bt.get(F.id) : void 0;
        if (Yt && tt.has(Yt.from[0])) {
          const se = Yt.from[0], Ji = gt.get(se) + r(se).w, Yi = $e + F.dy + wt(F.id, "in", Yt.to[1]), ci = $e + tt.get(se) - Lt + r(se).h + c.get(se).h;
          W.push({ x: Ji, y: Yi, w: gt.get(F.id) - Ji, h: Math.max(0, ci - Yi), src: !0, wire: !0 });
        }
      }
      q.set(X, $e), H.some((F) => w.has(F)) && (it = $e), G = Math.max(G, $e);
    }
    return T;
  };
  let Ct = Zt(/* @__PURE__ */ new Map());
  const vt = /* @__PURE__ */ new Map();
  for (const [M, T] of kn) {
    const W = Ct.get(T), q = f.get(T).filter((B) => y(B.from[0]) && Ct.has(B.from[0])).map((B) => Ct.get(B.from[0]).y + wt(B.from[0], "out", B.from[1]) - W.y - wt(T, "in", B.to[1])).sort((B, G) => B - G), U = Math.round(q[q.length >> 1] / P) * P;
    U >= P && vt.set(M, U);
  }
  return vt.size && (Ct = Zt(vt)), Ct;
}
function Xd(n, t, e) {
  const s = t.flatMap((i) => {
    const o = n.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = Q(e.catalog, i);
    return [te(a, r), ...Ks(a, r)].filter((c) => !!c);
  });
  return s.length ? {
    w: Math.max(...s.map((i) => i.x + i.w)) - Math.min(...s.map((i) => i.x)),
    h: Math.max(...s.map((i) => i.y + i.h)) - Math.min(...s.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function fo(n, t, e, s, i, o) {
  const a = (u) => {
    const { w: f, h: x } = Xd(u, n, e);
    return x / Math.max(f / Wd, 1);
  }, r = (u) => Math.min(...ow.map((f) => Math.max(u / f, f / u))), c = Gd(n, t, e, s, i, o);
  if (a(c) <= iw) return c;
  const d = (u) => {
    const { w: f, h: x } = Xd(u, n, e);
    return (To(n, t, e, u) + f * x / 1e3) * (1 + (r(x / Math.max(f / Wd, 1)) - 1) / 4);
  };
  let h = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const p = /* @__PURE__ */ new Set();
  for (let u = 2; u <= lw; u++)
    for (const f of [!0, !1])
      for (const x of [!1, !0]) {
        const y = Gd(n, t, e, { ...s, fold: u, farFirst: x, runs: f }, i, o), v = bl(y);
        if (p.has(v)) continue;
        p.add(v);
        const g = { pos: y, off: Math.max(r(a(y)), aw), cost: d(y) };
        (g.off < h.off - 1e-6 || g.off < h.off + 1e-6 && g.cost < h.cost) && (h = g);
      }
  return h.pos;
}
const Jd = (n) => n.slice(1, -1).filter((t, e) => n[e].x === t.x != (t.x === n[e + 2].x)).length;
function mw(n, t, e, s, i) {
  const o = new Map(t.map((d) => [d.id, d])), a = /* @__PURE__ */ new Map();
  for (const d of e) for (const h of /* @__PURE__ */ new Set([d.from[0], d.to[0]])) a.set(h, (a.get(h) ?? 0) + 1);
  const r = (d, h) => {
    const p = { ...o.get(d), ...n.get(d) }, u = Q(s.catalog, p);
    return [te(p, u), ...Ks(p, u)].filter((f) => !!f).map((f) => ({ x: f.x - h, y: f.y - h, w: f.w + 2 * h, h: f.h + 2 * h }));
  };
  let c = ea(n, t, e, s);
  for (let d = 0; d < c.routes.length; d++) {
    const h = c.routes[d], p = Jd(h);
    if (!p) continue;
    let u = { y: h[0].y, len: -1 };
    for (let y = 1; y < h.length; y++) h[y].y === h[y - 1].y && Math.abs(h[y].x - h[y - 1].x) > u.len && (u = { y: h[y].y, len: Math.abs(h[y].x - h[y - 1].x) });
    const [f, x] = c.ends[d];
    for (const [y, v] of [[f, u.y - h[0].y], [x, u.y - h[h.length - 1].y]]) {
      if (a.get(y) !== 1 || !v || Math.abs(v) > pw) continue;
      const g = n.get(y);
      g.y += v;
      const b = r(y, hw), O = !t.some((S) => S.id !== y && r(S.id, 0).some((A) => b.some((k) => Gr(k, A)))) ? ea(n, t, e, s) : void 0, w = O && Jd(O.routes[d]) < p ? Dn(Ns(n, t, e, s)) : 1 / 0;
      if (w <= i) {
        i = w, c = O;
        break;
      }
      g.y -= v;
    }
  }
  return i;
}
function To(n, t, e, s) {
  const i = new Map(n.map((h) => [h.id, { ...h, ...s.get(h.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const h of t) {
    const p = i.get(h.from[0]), u = i.get(h.to[0]);
    if (!p || !u) continue;
    const f = jt(p, Q(e.catalog, p)).find((y) => y.dir === "out" && y.name === h.from[1]), x = jt(u, Q(e.catalog, u)).find((y) => y.dir === "in" && y.name === h.to[1]);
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
const Yd = 2 * pt, yw = 6;
function gw(n, t, e, s, i, o, a, r) {
  const c = t.map((k) => ee(Q(i.catalog, k), k.params, k.comment)), d = Math.max(...c.map((k) => k.w)), h = c.reduce((k, N) => k + N.h, 0) + (t.length - 1) * Yd, p = [], u = [];
  for (const k of e) {
    const N = { ...k, ...n.get(k.id) }, z = Q(i.catalog, N), K = Ks(N, z).filter((nt) => !!nt), J = new Set(Object.keys(ve(z, N.params)).filter((nt) => !o.has(`${k.id}.${nt}`))), et = el(N, z, J).map((nt) => ({ x: N.x + nt.x, y: N.y + nt.y, w: nt.w, h: nt.h }));
    p.push(te(N, z), ...K), u.push(...[te(N, z), ...et].map((nt) => ({ r: nt, gap: P })), ...K.map((nt) => ({ r: nt, gap: 0 })));
  }
  for (const k of ea(n, e, s, i).routes)
    for (let N = 1; N < k.length; N++) {
      const [z, K] = [k[N - 1], k[N]];
      u.push({ r: { x: Math.min(z.x, K.x), y: Math.min(z.y, K.y), w: Math.abs(K.x - z.x), h: Math.abs(K.y - z.y) }, gap: P });
    }
  const f = {
    x: Math.min(...p.map((k) => k.x)),
    y: Math.min(...p.map((k) => k.y)),
    r: Math.max(...p.map((k) => k.x + k.w)),
    b: Math.max(...p.map((k) => k.y + k.h))
  }, x = (k) => {
    const N = u.filter(({ r: z }) => z.x < k + d + P && z.x + z.w > k - P);
    return Math.floor(((N.length ? Math.min(...N.map(({ r: z, gap: K }) => z.y - K)) : f.y) - h) / P) * P;
  }, y = /* @__PURE__ */ new Map();
  for (const k of s) k.from[0] !== k.to[0] && y.set(k.to[0], (y.get(k.to[0]) ?? /* @__PURE__ */ new Set()).add(k.to[1]));
  const v = e.filter((k) => y.has(k.id) && !Rr.test(k.type)).map((k) => ({ id: k.id, ...n.get(k.id) })).sort((k, N) => y.get(N.id).size - y.get(k.id).size || k.x - N.x || k.y - N.y)[0], g = _t(a.x, P), b = [];
  if (v) {
    const k = Math.max(g, Math.floor((f.r - d) / P) * P);
    for (let N = _t(v.x, P); !b.length || N >= k; N -= P) b.push(N);
  }
  const $ = [.../* @__PURE__ */ new Set([...b, g])].map((k, N) => {
    const z = x(k);
    return { x: k, y: z, i: N, area: (Math.max(f.r, k + d) - Math.min(f.x, k)) * (f.b - Math.min(f.y, z)) };
  }).sort((k, N) => k.area - N.area || k.i - N.i), O = $.slice(0, yw - 1);
  O.some((k) => k.x === g) || O.push($.find((k) => k.x === g));
  const w = (k, N) => {
    let z = N;
    return t.map((K, J) => {
      const et = { ...K, x: k, y: z };
      return z += c[J].h + Yd, et;
    });
  };
  let S;
  for (const k of O) {
    const N = w(k.x, k.y), z = Dn(Ns(n, e, s, i, N));
    if ((!S || z < S.left) && (S = { y: k.y, placed: N, left: z }), z <= r) break;
  }
  const A = Math.max(0, _t(a.y, P) - S.y);
  if (A) for (const k of n.values()) k.y += A;
  for (const k of S.placed) n.set(k.id, { x: k.x, y: k.y + A });
  return S.left;
}
function Zd(n, t, e, s = [], i) {
  const o = n.filter((g) => g.type !== ms);
  if (o.length < 2) return [];
  const a = new Set(o.map((g) => g.id)), r = new Map(o.map((g) => [g.id, g])), c = t.filter((g) => a.has(g.from[0]) && a.has(g.to[0])).map((g) => ({ ...g, to: [...g.to] })), d = (i == null ? void 0 : i.x) ?? Math.min(...n.map((g) => g.x)), h = n.filter((g) => g.type === ms).sort((g, b) => g.y - b.y || g.x - b.x), p = (i == null ? void 0 : i.y) ?? Math.min(...n.map((g) => g.y)), u = Math.ceil((p - pt) / P) * P + pt, f = new Set(t.map((g) => `${g.to[0]}.${g.to[1]}`)), x = /* @__PURE__ */ new Set(), y = [], v = (g) => new Map([...g].map(([b, $]) => [b, Ao(r.get(b), $.x + d, $.y + u, e)]));
  for (const g of ew) {
    let b = fo(o, c, e, g, f), $ = c;
    const O = ta(o, e, Hd(o, c, e, b));
    if (O.length) {
      $ = Y$(c, O);
      const k = fo(o, $, e, g, f);
      !ta(o, e, Hd(o, $, e, k)).length && To(o, $, e, k) <= To(o, $, e, b) && (b = k);
    }
    let w = v(b);
    const S = bl(w) + (O.length ? JSON.stringify(O) : "");
    if (x.has(S)) continue;
    x.add(S);
    let A;
    y.push({
      name: g.name,
      result: () => {
        if (!A) {
          let k = Za(w, o, $, e);
          if (k) {
            const N = v(fo(o, $, e, g, f, g.vgap)), z = Za(N, o, $, e);
            z < k && ([w, k] = [N, z]);
          }
          if (k) {
            const N = v(fo(o, $, e, { ...g, ragged: !0 }, f)), z = Za(N, o, $, e);
            z < k && ([w, k] = [N, z]);
          }
          k = mw(w, o, $, e, k), h.length && (k = gw(w, h, o, $, e, f, { x: d, y: p }, k)), s.length && $w(w, n, s, e), A = { name: g.name, pos: w, score: To(o, $, e, w), left: k, swaps: O };
        }
        return A;
      }
    });
  }
  return y;
}
function Qd(n, t) {
  if (!n.length || !n[0].result().left) return n;
  const e = n.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let s = e[0];
  for (const i of e)
    if (i.result().left < s.result().left && (s = i), !s.result().left) break;
  return [s, ...n.filter((i) => i !== s)];
}
const bw = (n, t) => (n % t + t) % t, bl = (n) => [...n].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), an = 2 * P;
function vw(n) {
  return { x: Math.ceil((n.x + an) / P) * P, y: n.y + qh + P };
}
function xw(n, t, e, s) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const d = { ...r, ...c }, h = Q(s.catalog, r);
    return [te(d, h), ...Ks(d, h)].filter((p) => !!p);
  });
  if (!i.length) return { width: n.params.width, height: n.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + an, a = Math.max(...i.map((r) => r.y + r.h)) + an;
  return {
    width: Math.max(80, Math.ceil((o - n.x) / P) * P),
    height: Math.max(60, Math.ceil((a - n.y) / P) * P)
  };
}
function $w(n, t, e, s) {
  const i = (c) => {
    const d = Q(s.catalog, c);
    return [te(c, d), ...Ks(c, d)].filter((h) => !!h);
  }, o = t.flatMap((c) => n.has(c.id) ? i({ ...c, ...n.get(c.id) }) : []).map((c) => ({ x: c.x - an, y: c.y - an, w: c.w + 2 * an, h: c.h + 2 * an })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, d) => !o.some((h) => a.some((p) => Gr({ ...h, x: h.x + c, y: h.y + d }, p)));
  for (let c = 0; c < 400; c++) {
    let d = null;
    for (let h = -c; h <= c; h++)
      for (const [p, u] of [[h, -c], [h, c], [-c, h], [c, h]])
        d && Math.hypot(p, u) >= Math.hypot(...d) || r(p * P, u * P) && (d = [p, u]);
    if (d) {
      for (const h of n.values())
        h.x += d[0] * P, h.y += d[1] * P;
      return;
    }
  }
}
function Ao(n, t, e, s) {
  const i = jt({ ...n, x: 0, y: 0 }, Q(s.catalog, n))[0], o = i ? (i.y % P + P) % P : 0;
  return { x: _t(t, P), y: _t(e + o, P) - o };
}
function ea(n, t, e, s, i = []) {
  const o = new Map([...i, ...t].map((p) => [p.id, { ...p, ...n.get(p.id) }])), a = [], r = [];
  for (const p of e) {
    const u = o.get(p.from[0]), f = o.get(p.to[0]), x = u && jt(u, Q(s.catalog, u)).find((v) => v.dir === "out" && v.name === p.from[1]), y = f && jt(f, Q(s.catalog, f)).find((v) => v.dir === "in" && v.name === p.to[1]);
    x && y && (a.push({ a: x, b: y, net: `${p.from[0]}.${p.from[1]}` }), r.push([p.from[0], p.to[0]]));
  }
  const c = [...o.values()].flatMap((p) => ap(p, Q(s.catalog, p))), d = [...o.values()].map((p) => ({ id: p.id, r: { x: p.x, y: p.y, ...ee(Q(s.catalog, p), p.params, p.comment) } })), h = [...o.values()].flatMap(
    (p) => Ks(p, Q(s.catalog, p)).flatMap((u) => u ? [{ id: p.id, r: u }] : [])
  );
  return { routes: lp(a, void 0, c).routes, nets: a.map((p) => p.net), ends: r, bodies: d, texts: h };
}
function Ns(n, t, e, s, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: d } = ea(n, t, e, s, i), h = new Map(c.map((y) => [y.id, y.r])), p = [], u = (y) => {
    const v = o[y.n], [g, b] = r[y.n], $ = v[0].y === y.c ? g : v[v.length - 1].y === y.c ? b : void 0;
    return $ === void 0 ? void 0 : h.get($);
  }, f = (y, v, g, b) => {
    if (y.dir === "v") {
      const [S, A] = [v.x + 0.5, Math.min(y.c, v.x) - 0.5];
      return { axis: "x", at: y.c, from: g ? S : A, why: b, alt: { axis: "x", at: y.c, from: g ? A : S, why: b } };
    }
    const $ = u(y), O = Math.min(y.c, v.y), w = (S) => {
      const A = $.x > v.x === S, k = v.x + (A === S ? 0.5 : -0.5);
      return A ? [k, 1 / 0] : [-1 / 0, k];
    };
    return g ? !$ || $.y > v.y + 0.5 ? { axis: "y", at: y.c, from: v.y + 0.5, why: b } : $.y < v.y - 0.5 ? { axis: "y", at: y.c, from: v.y - 0.5, why: b } : { axis: "y", at: y.c, from: $.y - 0.5, xr: w(!0), why: b } : !$ || $.y < O - 0.5 ? { axis: "y", at: y.c, from: O - 0.5, why: b } : $.y > v.y + 0.5 ? { axis: "y", at: y.c, from: v.y + 0.5, why: b } : { axis: "y", at: y.c, from: v.y - 0.5, xr: w(!1), why: b };
  }, x = (y, v) => y.dir === "h" ? y.c > v.y + v.h / 2 : y.c > v.x + v.w / 2;
  for (const y of ty(o, a, r, c, P)) p.push(f(y, y.r, x(y, y.r), `near ${y.id}`));
  for (const y of ey(o, d)) {
    const v = h.get(y.id);
    p.push(f(y, v, y.dir === "h" ? y.r.y >= v.y + v.h - 0.5 : x(y, v), `text ${y.id}`));
  }
  p.push(...ww(o, a)), o.forEach((y) => {
    const v = y[y.length - 1];
    for (let g = y.length - 2; g >= 0; g--)
      if (!(y[g].x !== y[g + 1].x || y[g].y === y[g + 1].y)) {
        v.x - y[g].x < $o && p.push({ axis: "x", at: y[g].x, from: y[g].x + 0.5, why: "pin" });
        break;
      }
  });
  for (const y of sy(o)) p.push({ axis: y.dir === "h" ? "y" : "x", at: y.c, from: y.c - 0.5, why: "off raster" });
  if (!p.length)
    for (const y of iy(o, a)) {
      const v = Math.min(y.corner, y.x) - 0.5;
      p.push({ axis: "x", at: v, from: v, cosmetic: !0, why: "tight" });
    }
  return p;
}
function ww(n, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, s = new Set(br(n, t).map(e));
  return br(n, t, P).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: s.has(e(i)) || void 0 };
  });
}
const Dn = (n) => n.length + 1e3 * n.filter((t) => t.hard).length, kw = 60, Mw = 10;
function Za(n, t, e, s, i = []) {
  let o = 3;
  const a = (f) => `${f.axis}|${f.from}|${f.xr ?? ""}`, r = (f) => `${f.why}|${f.axis}`, c = /* @__PURE__ */ new Set(), d = (f) => new Map([...f].map(([x, y]) => [x, { ...y }])), h = /* @__PURE__ */ new Set();
  let p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
  for (let f = 0; f < kw; f++) {
    const x = (w) => [...n.values()].some((S) => S[w.axis] > w.from && (!w.xr || S.x > w.xr[0] && S.x < w.xr[1])), y = Ns(n, t, e, s, i).filter((w) => !h.has(a(w)) && (x(w) || w.alt && x(w.alt))), v = y.filter((w) => w.axis === "y").sort((w, S) => w.at - S.at), g = y.filter((w) => w.axis === "x").sort((w, S) => w.at - S.at), b = y.filter((w) => w.hard).sort((w, S) => w.at - S.at)[0] ?? v[0] ?? g[0];
    if (!b) return h.size ? Dn(Ns(n, t, e, s, i)) : 0;
    const $ = y.length + 1e3 * y.filter((w) => w.hard).length;
    if (b.cosmetic && o-- <= 0) {
      if (p.n >= $) return Dn(y);
      for (const [w, S] of p.pos) n.set(w, S);
      return Dn(Ns(n, t, e, s, i));
    }
    const O = b.alt && c.has(r(b)) ? b.alt : b;
    if ($ < p.n)
      p = { n: $, pos: d(n), first: a(b), kind: b.alt && !c.has(r(b)) ? r(b) : "" }, u = 0;
    else if (++u >= Mw) {
      for (const [w, S] of p.pos) n.set(w, { ...S });
      p.kind ? c.add(p.kind) : h.add(p.first), p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const w of n.values()) w[O.axis] > O.from && (!O.xr || w.x > O.xr[0] && w.x < O.xr[1]) && (w[O.axis] += P);
  }
  if (p.n < 1 / 0) for (const [f, x] of p.pos) n.set(f, x);
  return Dn(Ns(n, t, e, s, i));
}
const mo = ["x", "y", "xa", "xb"];
class th {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && mo.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(mo.map((s) => [s, e[s]])));
        for (const s of mo) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, s);
    }
    for (const [e, s] of this.prevWires) for (const i of mo) s[i] !== void 0 && (e[i] = s[i]);
  }
}
function Sw(n) {
  const t = n.filter((i) => i.type !== ms), e = /* @__PURE__ */ new Map();
  for (const i of t) e.set(`${i.x},${i.y}`, (e.get(`${i.x},${i.y}`) ?? 0) + 1);
  const s = Math.max(0, ...e.values());
  return t.length >= 2 && (s === t.length || s >= 3);
}
class eh {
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
function _w(n) {
  const t = new Map(n.blocks.map((e) => [e.id, Ft(n, e)]));
  return n.wires.filter((e) => {
    const s = t.get(e.from[0]), i = t.get(e.to[0]);
    return s !== void 0 && i !== void 0 && s !== i;
  });
}
function Ew(n) {
  var g;
  const t = _w(n.plan);
  if (!t.length) return null;
  const e = n.plan, s = le(e), i = (b) => {
    var $;
    return (($ = s.find((O) => O.id === b)) == null ? void 0 : $.name) || b;
  }, o = new Map(e.blocks.map((b) => [b.id, Ft(e, b)])), a = [], r = [], c = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), h = (b) => o.get(b.id) ?? Ft(e, b), p = /* @__PURE__ */ new Map();
  for (const b of e.blocks) {
    const $ = h(b);
    p.has($) || p.set($, []), p.get($).push(te(b, Q(n.catalog, b)));
  }
  const u = (b, $, O) => {
    const w = p.get(b) ?? [], S = () => {
      const A = te($, Q(n.catalog, $));
      return w.some((k) => A.x < k.x + k.w + pt && k.x < A.x + A.w + pt && A.y < k.y + k.h && k.y < A.y + A.h);
    };
    for (let A = 0; A < 200 && S(); A++) $.x += O * P;
    w.push(te($, Q(n.catalog, $))), p.set(b, w);
  }, f = (b, $, O) => {
    const w = n.block(b);
    return w && jt(w, Q(n.catalog, w)).find((S) => S.name === $ && S.dir === O);
  }, x = /* @__PURE__ */ new Map();
  for (const b of e.wires) {
    const $ = n.block(b.to[0]), O = n.block(b.from[0]);
    $ && O && qe($.type) && Et($) && h($) === h(O) && x.set(`${b.from[0]}.${b.from[1]}`, { name: Et($), src: b.from[0], port: b.from[1] });
  }
  const y = /* @__PURE__ */ new Map();
  for (const b of e.blocks) hn(b.type) && Et(b) && y.set(`${Et(b)}\0${h(b)}`, b.id);
  const v = /* @__PURE__ */ new Map();
  for (const b of t) {
    const $ = n.block(b.from[0]), O = n.block(b.to[0]), w = h($), S = h(O), A = `${b.from[0]}.${b.from[1]}`, k = Cp((g = Q(n.catalog, $)) == null ? void 0 : g.outputs[b.from[1]]);
    let N = x.get(A);
    if (!N) {
      const J = Pp(e, `${b.from[0]}_${b.from[1]}`, d);
      d.add(J);
      const et = n.createBlock(`JUMP_OUT_${k}`, 0, 0, c);
      c.add(et.id), et.params = { name: J };
      const nt = f(b.from[0], b.from[1], "out");
      et.x = Math.ceil((((nt == null ? void 0 : nt.x) ?? 0) + 2 * P) / P) * P, et.y = ((nt == null ? void 0 : nt.y) ?? Ht) - Ht, et.sheet = w, u(w, et, 1), a.push(et), o.set(et.id, w), r.push({ from: [b.from[0], b.from[1]], to: [et.id, "IN"] }), N = { name: J, src: b.from[0], port: b.from[1], block: et }, x.set(A, N), v.set(et.id, /* @__PURE__ */ new Set());
    }
    N.block && v.get(N.block.id).add(i(S));
    const z = `${N.name}\0${S}`;
    let K = y.get(z);
    if (!K) {
      const J = n.createBlock(`JUMP_IN_${k}`, 0, 0, c);
      c.add(J.id), J.params = { name: N.name };
      const et = f(b.to[0], b.to[1], "in"), nt = te(J, Q(n.catalog, J)).w;
      J.x = Math.floor((((et == null ? void 0 : et.x) ?? 0) - nt - 2 * P) / P) * P, J.y = ((et == null ? void 0 : et.y) ?? Ht) - Ht, J.sheet = S, J.comment = l("{src}.{port} from sheet {sheet}", { src: b.from[0], port: b.from[1], sheet: i(w) }), u(S, J, -1), a.push(J), o.set(J.id, S), y.set(z, J.id), K = J.id;
    }
    r.push({ from: [K, "OUT"], to: [b.to[0], b.to[1]], ...b.delay ? { delay: !0 } : {} });
  }
  for (const b of x.values())
    b.block && (b.block.comment = l("{src}.{port} → sheet {sheet}", { src: b.src, port: b.port, sheet: [...v.get(b.block.id)].join(", ") }));
  return new We([new Ue(t, []), new Jn(a, r)], l("Replace cross-sheet wires by jump marks"));
}
const sh = 0.2, Qa = 4;
class Ow {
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
    this.scale = Math.min(Qa, Math.max(sh, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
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
    this.scale = Math.min(Qa, Math.max(sh, Math.min(h, 1.5)));
    const p = (u, f, x) => x * this.scale <= u - 2 * i || !d ? (u - x * this.scale) / 2 - f * this.scale : i - f * this.scale;
    return this.x = p(e, t.x, t.w), this.y = p(s, t.y, t.h), d && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > s - 2 * i + 0.5);
  }
  /** Centre a world rectangle in a screen area; the zoom stays (at least ``minScale``, so a far-out view zooms in). */
  centerOn(t, e, s, i = 0.6) {
    this.scale = Math.min(Qa, Math.max(this.scale, i)), this.x = e / 2 - (t.x + t.w / 2) * this.scale, this.y = s / 2 - (t.y + t.h / 2) * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Tw = 14, Aw = 2 * pt;
class Es {
  constructor(t, e) {
    this.selection = new eh(), this.wireSelection = new eh(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = Tw, this.viewport = new Ow(), this.serverRefs = [], this.centralLinks = {}, this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.staticKey = "", this.staticLayout = null, this.staticEnds = /* @__PURE__ */ new Map(), this.fullRoutes = 0, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new xg(t, e), this.history = new Mg(this.model), this.history.fixup = Ew, this.sheet = le(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), le(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = le(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(ke)), this.emit();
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
    return Ec(e.x, e.y, s.x, s.y);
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
    return t.blocks.filter((e) => Ft(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = D$(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return this.view.real.get(Rn(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, i) {
    var d;
    const o = this.view, a = o.shown.get(Rn(t, e, s)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((d = o.stand.get(a.id)) == null ? void 0 : d.block) ?? this.model.block(a.id);
    if (!r) return null;
    i != null && i.ids.has(a.id) && (r = { ...r, x: r.x + i.dx, y: r.y + i.dy });
    const c = jt(r, this.entryOf(r)).find((h) => h.dir === s && h.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const s of this.shownBlocks)
      for (const i of jt(s, this.entryOf(s))) {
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
      if (!ce(e)) continue;
      const i = s.stale ? this.typeBase.get(e) ?? s : s;
      this.typeBase.set(e, i);
      const o = yg(i, this.model.plan, t);
      (o.stale ?? []).join() !== (s.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== Pt) return;
    const s = { ...e.params, collapsed: !$i(e) }, i = new wi(t, { params: s });
    i.label = $i(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Uh(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return le(this.model.plan);
  }
  /**
   * The current sheet has no layout (blocks stacked on identical coordinates): arrange it, unsaved
   * (the change is on the undo stack and marks the plan dirty). True when it arranged.
   */
  arrangeIfMissing() {
    return Sw(this.blocks) ? (this.selection.clear(), this.wireSelection.clear(), this.arrange() !== null) : !1;
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit(), this.onLayoutMissing && this.arrangeIfMissing() && this.onLayoutMissing());
  }
  /** Which wire ends where: variants are made for the wires of the moment. */
  wireSig() {
    return this.wires.map(ke).join(";");
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === Pt ? `,${s.params.width}x${s.params.height}${$i(s) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((y) => y.type !== Pt && this.selection.has(y.id)), e = this.blocks.filter((y) => y.type === Pt && this.selection.has(y.id)), s = $a(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const y = this.blocks.filter((v) => v.type !== Pt && !this.selection.has(v.id));
      i = t.map((v) => v.id), o = () => this.groupVariants(t, y);
    } else e.length ? (i = [...e.map((y) => y.id), ...Gn(this.blocks, this.model.catalog, e.map((y) => y.id))], o = () => this.areasArranged(e, s)) : (i = this.blocks.map((y) => y.id), o = () => this.areasArranged([void 0], s));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(i) + this.wireSig()) {
      const y = o();
      if (!y.length) return null;
      a = { key: "", variants: y, i: -1, shown: /* @__PURE__ */ new Map(), applied: [] };
    }
    const r = (y, v) => (a.shown.get(v) ?? y) !== y;
    let c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, d.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(d.key, c);
    const h = l("Arrange ({name})", { name: l(d.name) }), p = [];
    for (const [y, v] of d.sizes) {
      const g = this.model.block(y);
      g && (g.params.width !== v.width || g.params.height !== v.height) && p.push(new wi(y, { params: { ...g.params, ...v } }));
    }
    const u = new th(d.pos, h), f = Ud(Z$(a.applied), d.swaps), x = [u, ...p, ...f.length ? [new po(f, h)] : []];
    return this.history.run(x.length > 1 ? new We(x, h) : u), f.length && this.wireSelection.clear(), a.applied = d.swaps, a.key = this.posKey(i) + this.wireSig(), this.arrangeState = a, { name: d.name, i: a.i, n: a.variants.length, swapped: d.swaps.length };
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
    const t = this.view.hidden, e = this.blocks.filter((k) => !t.has(k.id)), s = this.selection.size ? e.filter((k) => this.selection.has(k.id)) : e, i = (k) => br(k.map((N) => N.pts), k.map((N) => N.net), P).length, o = () => (this.layoutKey = "", this.layout().lines), a = () => new Map(e.map((k) => [k.id, { x: k.x, y: k.y }])), r = () => Ns(a(), e, this.wires, this.model).filter((k) => k.why.startsWith("near") || k.why.startsWith("text")).length, c = (k, N) => {
      if (t.size) return;
      const z = e.filter((et) => et.type === Pt), K = a(), J = () => K.forEach((et, nt) => Object.assign(this.model.block(nt), et));
      try {
        for (let et = 0; et < Pw; et++) {
          const ot = Ns(a(), e, this.wires, this.model).filter((Dt) => Dt.why === "overlap").sort((Dt, xe) => +!!xe.hard - +!!Dt.hard || Dt.at - xe.at)[0];
          if (!ot || z.some((Dt) => {
            const { w: xe, h: wn } = Wn(Dt.params);
            return ot.axis === "x" ? Dt.x <= ot.from && Dt.x + xe > ot.from : Dt.y <= ot.from && Dt.y + wn > ot.from;
          })) return;
          for (const Dt of e) Dt[ot.axis] > ot.from && (Dt[ot.axis] += P);
          const Le = o();
          if (i(Le) <= k) return r() <= N ? { pos: a(), n: uo(Le) } : void 0;
        }
        return;
      } finally {
        J();
      }
    };
    let d = this.layout().lines, h = i(d), p = uo(d), u = 0;
    const f = (k) => {
      const N = new po(k);
      N.do(this.model);
      const z = o(), K = uo(z);
      let J = { n: K };
      if (i(z) > h)
        if (K >= p) J = { n: 1 / 0 };
        else {
          const et = c(h, u);
          J = et ? { n: et.n, pos: et.pos } : { n: 1 / 0 };
        }
      return N.undo(), o(), J;
    }, x = [];
    let y = [], v = /* @__PURE__ */ new Set();
    const g = (k, N) => {
      const z = [new po(k), new th(N)];
      for (const K of z) K.do(this.model);
      x.push(...z);
      for (const K of k) v.add(K.id);
      y = [], d = o(), h = i(d), p = uo(d), u = r();
    };
    u = r();
    const b = () => d.map((k) => ({ to: k.wire.to, a: k.from, b: k.pts.at(-1), via: J$(k.pts) })), $ = ta(s, this.model, b());
    if ($.length) {
      const k = f($);
      if (k.pos) g($, k.pos);
      else if (k.n <= p) [y, p] = [$, k.n];
      else
        for (const N of $) {
          const z = f([...y, N]);
          z.pos ? g([...y, N], z.pos) : z.n <= p && ([y, p] = [[...y, N], z.n]);
        }
    }
    const O = ta(s, this.model, b(), "approach");
    if (O.length && JSON.stringify(O) !== JSON.stringify($)) {
      const k = f(O);
      k.pos ? g(O, k.pos) : k.n < p && ([y, p] = [O, k.n]);
    }
    let w = Cw;
    for (let k = !0; k && p > 0 && w > 0; ) {
      k = !1;
      const N = /* @__PURE__ */ new Map();
      for (const z of d) (N.get(z.wire.to[0]) ?? N.set(z.wire.to[0], /* @__PURE__ */ new Set()).get(z.wire.to[0])).add(z.wire.to[1]);
      for (const z of [!1, !0]) {
        for (const K of s) {
          const J = gl(Q(this.model.catalog, K), K.params).filter((nt) => {
            var ot;
            return (ot = N.get(K.id)) == null ? void 0 : ot.has(nt);
          });
          if (J.some((nt) => K.tparams && nt in K.tparams)) continue;
          const et = [];
          if (z) J.length >= 3 && J.length <= Nw && et.push(...tw(K.id, J).map((nt) => nt.map).filter((nt) => Object.keys(nt).length > 2));
          else for (let nt = 0; nt < J.length; nt++) for (let ot = nt + 1; ot < J.length; ot++) et.push({ [J[nt]]: J[ot], [J[ot]]: J[nt] });
          for (const nt of et) {
            if (p <= 0 || w <= 0) break;
            w--;
            const ot = Ud(y, [{ id: K.id, map: nt }]), Bt = f(ot);
            Bt.pos ? (g(ot, Bt.pos), k = !0) : Bt.n < p && ([y, p, k] = [ot, Bt.n, !0]);
          }
        }
        if (k) break;
      }
    }
    const S = /* @__PURE__ */ new Set([...v, ...y.map((k) => k.id)]);
    if (!S.size) return 0;
    for (const k of [...x].reverse()) k.undo(this.model);
    o();
    const A = [...x, ...y.length ? [new po(y)] : []];
    return this.history.run(A.length > 1 ? new We(A, l("Untangle inputs")) : A[0]), this.wireSelection.clear(), S.size;
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Qd(Zd(t, this.wires, this.model, e), t.length).map((s) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const { pos: o, swaps: a } = s.result();
            i = { name: s.name, pos: o, sizes: /* @__PURE__ */ new Map(), swaps: a, key: nh(o, /* @__PURE__ */ new Map(), a) };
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
            r = { name: s[0][a % s[0].length].name, pos: c, sizes: d, swaps: h, key: nh(c, d, h) };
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
    const s = this.model.catalog, i = (b) => e.get(b.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((b) => b.type !== Pt && i(b)), a = this.blocks.filter((b) => b.type === Pt && i(b)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), d = [];
    for (const b of a) {
      if ($i(b)) {
        const { w: O, h: w } = Wn(b.params);
        c.set(b.id, { width: O, height: w });
        continue;
      }
      const $ = this.areaVariants(b, e)[0].result();
      $.pos.forEach((O, w) => r.set(w, O)), $.sizes.forEach((O, w) => c.set(w, O)), d.push(...$.swaps);
    }
    const h = /* @__PURE__ */ new Map();
    for (const b of a) for (const $ of Gn(this.blocks, s, [b.id])) h.set($, b.id);
    const p = new Map(s), u = a.map((b) => {
      const $ = this.blocks.filter((S) => e.get(S.id) === b.id && (js.test(S.type) || zs.test(S.type))).map((S) => ({ ...S, ...r.get(S.id) })), O = this.view.stand.get(b.id), w = O ? { ...O, entry: { ...O.entry, box: { ...O.entry.box, h: Math.max(O.entry.box.h, c.get(b.id).height) } } } : j$(b, c.get(b.id), $, s);
      return p.set(w.entry.type, w.entry), w.block;
    }), f = (b, $) => {
      var O;
      return $.test(((O = this.model.block(b)) == null ? void 0 : O.type) ?? "") && e.get(b) === h.get(b) ? b : "";
    }, x = [];
    for (const b of this.wires) {
      const $ = h.get(b.from[0]), O = h.get(b.to[0]);
      $ && $ === O || x.push({ ...b, from: $ ? [$, f(b.from[0], zs)] : b.from, to: O ? [O, f(b.to[0], js)] : b.to });
    }
    const y = (b, $ = []) => {
      const O = /* @__PURE__ */ new Map();
      for (const S of o) {
        const A = (b == null ? void 0 : b.get(S.id)) ?? S;
        O.set(S.id, { x: A.x, y: A.y });
      }
      for (const S of a) {
        const A = (b == null ? void 0 : b.get(S.id)) ?? S, k = A.x - S.x, N = A.y - S.y;
        O.set(S.id, { x: S.x + k, y: S.y + N });
        for (const [z, K] of h) {
          if (K !== S.id) continue;
          const J = r.get(z) ?? this.model.block(z);
          O.set(z, { x: J.x + k, y: J.y + N });
        }
      }
      const w = new Map(c);
      if (t) {
        const S = a.map((A) => ({ ...A, params: { ...A.params, ...c.get(A.id) } }));
        w.set(t.id, xw(t, [...o, ...S], O, this.model));
      }
      return { pos: O, sizes: w, swaps: [...d, ...$] };
    }, v = [...o, ...u], g = Qd(Zd(v, x, { catalog: p }, [], t && vw(t)), v.length);
    return g.length ? g.map((b) => {
      let $;
      return { name: b.name, result: () => $ ?? ($ = y(b.result().pos, b.result().swaps)) };
    }) : [{ name: "Signal flow", result: () => y() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== Ft(t, i));
    (s = t.sheets) != null && s.length || this.history.run(new Sn(this.sheets)), e.length && this.history.run(new xc(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Om(this.model.plan), s = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new Sn(s, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const s = e.trim();
    return !s || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === s ? !1 : (this.history.run(new Sn(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Ft(e, o) === t)) return l("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new Sn(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? s), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const s = e.filter((o) => o.id in t && cs(o) !== t[o.id]);
    if (!s.length) return !1;
    for (const o of s) e = _m(e, o.id, t[o.id]);
    const i = s.length > 1 ? l("Switch sheets on/off") : t[s[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new Sn(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], i = s.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= s.length || ([s[i], s[o]] = [s[o], s[i]], this.pinSheets(), this.history.run(new Sn(s, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(t) {
    return vc(this.model.plan, new Set(this.selection.list()), t).length;
  }
  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(t, e = !1) {
    const s = new Set(this.selection.list());
    if (!s.size || t === this.sheet) return null;
    const i = vc(this.model.plan, s, t);
    if (i.length && !e)
      return l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: i.length });
    this.pinSheets();
    const o = this.model.plan, a = Vc(this.model, i, (c) => s.has(c) ? t : Ft(o, this.model.block(c))), r = new xc([...s], t);
    return this.history.run(a ? new We([a, r], l("Move to other sheet")) : r), this.setSheet(t), this.selection.set([...s]), this.emit(), null;
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      s ? ke(s) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|"), c = `${e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : ""}|${r}`;
    if (c === this.layoutKey) return this.layoutCache;
    const d = ($) => e != null && e.ids.has($.id) ? { ...$, x: $.x + e.dx, y: $.y + e.dy } : $, h = [];
    for (const $ of this.wires) {
      if (s && Ls($, s)) continue;
      const O = this.shownPort($.from[0], $.from[1], "out", e), w = this.shownPort($.to[0], $.to[1], "in", e);
      if (!O || !w) continue;
      const S = Vn($.from);
      h.push({
        wire: $,
        key: ke($),
        net: S,
        type: ss(this.model, $.from[0], $.from[1], "out"),
        bundle: za(this.model, $.from[0], $.from[1], "out"),
        from: O,
        a: O,
        b: w,
        x: i && i.net === S ? i.x : $.x,
        y: o && o.key === ke($) ? o.y : $.y,
        xa: a && a.side === "a" && a.key === ke($) ? a.x : $.xa,
        xb: a && a.side === "b" && a.key === ke($) ? a.x : $.xb
      });
    }
    const p = this.shownBlocks.flatMap(($) => ap(d($), this.entryOf($)));
    let u, f;
    const x = this.staticLayout;
    if (e && x && this.staticKey === r) {
      const $ = new Map(x.lines.map((w) => [w.key, w])), O = /* @__PURE__ */ new Set();
      for (const w of h) {
        const S = this.staticEnds.get(w.key);
        (!S || S[0].x !== w.a.x || S[0].y !== w.a.y || S[1].x !== w.b.x || S[1].y !== w.b.y) && O.add(w.net);
      }
      O.size < h.length && (f = h.map((w) => O.has(w.net) ? void 0 : $.get(w.key)), u = f.map((w) => w == null ? void 0 : w.pts));
    }
    u || this.fullRoutes++;
    const { routes: y, junctions: v } = lp(h, void 0, p, u, !!u), g = new Map(h.map(($) => [$.net, $.type])), b = new Set(h.filter(($) => $.bundle).map(($) => $.net));
    return this.layoutKey = c, this.layoutCache = {
      lines: h.map(({ wire: $, key: O, net: w, type: S, bundle: A, from: k }, N) => {
        const z = f == null ? void 0 : f[N];
        return z && z.wire === $ && z.from.x === k.x && z.from.y === k.y && z.type === S && z.bundle === A ? z : { wire: $, key: O, net: w, type: S, bundle: A, from: k, pts: y[N] };
      }),
      junctions: v.map(($) => ({ ...$, type: g.get($.net), bundle: b.has($.net) }))
    }, e || (this.staticKey = r, this.staticLayout = this.layoutCache, this.staticEnds = new Map(h.map(($) => [$.key, [$.a, $.b]]))), this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = ss(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: za(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const s = this.wireTarget(t), i = s ? no(this.model, t.fixed, s.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (s == null ? void 0 : s.at) ?? this.viewport.toWorld(t.cursor),
      type: ss(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: za(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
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
      const { d: h, q: p } = _c(s, d.pts);
      h <= c && (c = h, r = { port: d.from, at: p });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.shownPorts(e)) s.push({ ...i, ok: no(this.model, t.fixed, i, t.detached).ok });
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
    const s = this.selection.list(), i = [...Gn(this.blocks, this.model.catalog, s)].filter((o) => !this.selection.has(o));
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
        const { w: a, h: r } = Wn(o.params);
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
    const s = this.gesture, i = e.alt ? pt : P;
    if (s.kind === "pan")
      this.viewport.pan(t.x - s.last.x, t.y - s.last.y), s.last = t;
    else if (s.kind === "move") {
      const o = (t.x - s.start.x) / this.viewport.scale, a = (t.y - s.start.y) / this.viewport.scale, r = this.model.block(s.grab), c = r && !e.alt ? Ao(r, r.x + o, r.y + a, this.model) : null;
      s.dx = c ? c.x - r.x : _t(o), s.dy = c ? c.y - r.y : _t(a);
    } else if (s.kind === "marquee")
      s.end = t;
    else if (s.kind === "resize")
      s.w = Math.max(80, _t(s.w0 + (t.x - s.start.x) / this.viewport.scale)), s.h = Math.max(60, _t(s.h0 + (t.y - s.start.y) / this.viewport.scale));
    else if (s.kind === "wire")
      s.cursor = t, s.moved || (s.moved = Math.hypot(t.x - s.start.x, t.y - s.start.y) > 3);
    else if (s.kind === "wirePress") {
      if (Math.hypot(t.x - s.start.x, t.y - s.start.y) <= 3) return;
      this.dragFromWire(s, t);
    } else if (s.kind === "bus")
      s.x = _t(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else if (s.kind === "lane")
      s.y = _t(s.y0 + (t.y - s.start.y) / this.viewport.scale, i);
    else if (s.kind === "side")
      s.x = _t(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new Ba(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new pi(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new pi(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Ho(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = Ec(e.x, e.y, s.x, s.y);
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
    const a = s === "in" ? kp(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = _t(o + (e.x - t.start.x) / this.viewport.scale, P));
      return;
    }
    this.wireSelection.clear();
    const i = _c(this.viewport.toWorld(t.start), s.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new Ba(e.net, _t(e.x + t, Math.abs(t) < P ? pt : P))), !0);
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
    return !e || !t ? !1 : (this.history.run(new pi(e.key, "y", _t(e.y + t, Math.abs(t) < P ? pt : P))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => ke(e) === t && e.y !== void 0) && this.history.run(new pi(t, "y", void 0));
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
    this.model.plan.wires.some((i) => ke(i) === t && i[s] !== void 0) && this.history.run(new pi(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Vn(e.from) === t && e.x !== void 0) && this.history.run(new Ba(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Ue([t.detached], [], l("Delete wire")));
      return;
    }
    const s = no(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new Ue(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    const s = no(this.model, e, t);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    this.history.run(new Ue(s.replaces ? [s.replaces] : [], [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    return ss(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Zy(t, e)), !0);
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
    const s = e && this.model.block(e.id), i = this.model.catalog.get(t), o = s && jt(s, Q(this.model.catalog, s)).find((u) => u.dir === "out" && u.name === e.port), a = s && ss(this.model, s.id, e.port, "out"), r = i && a && qp(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), d = this.blocks.filter((u) => u.type !== Pt).flatMap((u) => [te(u, Q(this.model.catalog, u)), ...Ks(u, Q(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, fb(c, i, r, o, ee(i, c.params), d)), this.placeOnSheet([c]);
    const h = { from: [s.id, e.port], to: [c.id, r] }, p = wp(this.model, Vn(h.from));
    return p !== void 0 && (h.x = p), this.history.run(new We([new Jn([c]), new Ue([], [h])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(i, Ao(i, s.x, s.y, this.model)), this.placeOnSheet([i]), this.history.run(new Jn([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), s = e && Object.keys(((i = Q(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(ke(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new Ue(e, [], l("Delete wires"))), this.selection.size && s.push(new sl(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new We(s, l("Delete"))), this.wireSelection.clear();
  }
  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(t) {
    var r;
    const e = this.wireSelection.ids.has(t) ? this.wireSelection.ids : /* @__PURE__ */ new Set([t]), s = this.model.plan, i = s.wires.filter((c) => e.has(ke(c))), o = !!((r = s.sheets) != null && r.length), a = Vc(this.model, i, (c) => o ? Ft(s, this.model.block(c)) : void 0);
    a && (this.history.run(a), this.wireSelection.clear());
  }
  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(t) {
    const e = Tg(this.model, t);
    return typeof e == "string" ? e : (this.history.run(e), this.selection.clear(), null);
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => ke(s) === t);
    e.length && (this.history.run(new Ue(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? s$(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && Ap(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.tparams === void 0 || JSON.stringify(e.tparams) === JSON.stringify(o.tparams ?? {})) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new wi(t, e)), a && (a.remove.length || a.add.length) && d.push(new Ue(a.remove, a.add)), r !== void 0 && d.push(new wg(t, r)), s.length && d.push(new Pm(s)), !d.length) return !1;
    const h = r !== void 0 && this.selection.has(t);
    return this.history.run(d.length === 1 ? d[0] : new We(d, s.length ? l("Rename reference") : l("Properties"))), h && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const o = ig(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = og(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(In(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new O$(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = uv(Er(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new fv(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(s).length ? (this.history.run(new ag(s)), !0) : !1;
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
    this.selection.size && this.history.run(new Ho(this.selection.list(), t * pt, e * pt));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Ru(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = Fd(this.model, { blocks: t.blocks, wires: t.wires }, _t(s.x), _t(s.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== Pt && c.type !== ms) ?? i.blocks[0], a = Ao(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? q$(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = Aw * this.pasteCount, i = Fd(this.model, e, s, s);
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
const Cw = 300, Nw = 4, Pw = 3, nh = (n, t, e) => bl(n) + [...t].map(([s, i]) => `;${s}=${i.width}x${i.height}`).join("") + (e.length ? JSON.stringify(e) : ""), Lw = 5, Iw = 20, Rw = 1e4;
function Dr(n) {
  return n >= 1 ? n.toFixed(1) : n >= 0.01 ? n.toFixed(3) : n > 0 ? "<0.01" : "0";
}
function Dw(n) {
  return n >= Iw ? "alarm" : n >= Lw ? "warn" : "ok";
}
function jw(n, t, e, s) {
  if (!n) return null;
  let i = null;
  if (e && t) {
    const o = s ?? n.plans[t];
    i = o ? Dr(o.cpu_pct) : "–";
  }
  return { plan: i, total: Dr(n.total.cpu_pct), level: Dw(n.total.cpu_pct) };
}
function ih(n, t, e, s, i, o) {
  const a = [n, l("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs: t, ms: e, pct: Dr(s) })];
  return i !== void 0 && o !== void 0 && a.push(l("Avg {avg} ms, max {max} ms per run", { avg: i, max: o })), a;
}
function zw(n, t, e, s) {
  const i = [l("Compute load, last minute")];
  if (e && t) {
    const a = s ?? n.plans[t];
    a ? i.push("", ...ih(l("This plan"), a.runs_per_min, a.ms_per_min, a.cpu_pct, a.avg_ms, a.max_ms)) : i.push("", l("This plan"), l("Not running"));
  }
  const o = n.total;
  return i.push("", ...ih(l("All plans"), o.runs_per_min, o.ms_per_min, o.cpu_pct)), i.join(`
`);
}
class Bw {
  constructor(t, e, s = Rw) {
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
let oh = null;
function sa() {
  return oh ?? (oh = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([n, t]) => ({
    uPlot: n.default ?? n,
    css: t.default
  }))), oh;
}
const jn = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"];
var Fw = Object.defineProperty, ai = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Fw(t, e, i), i;
};
const Hw = 0.8, Hl = class Hl extends zt {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), sa().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    var v;
    const t = ++this.token;
    (v = this.plot) == null || v.destroy(), this.plot = void 0;
    const e = this.result, s = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !s || !this.loaded) return;
    const { uPlot: i, css: o } = await sa();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const a = tv(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const d = a.bool.map((g) => g ? c++ : -1), h = [a.x, ...a.ys.map((g, b) => a.bool[b] ? g.map(($) => $ === null ? null : $ * Hw + d[b]) : g)], p = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", f = { stroke: p, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, x = a.bool.some((g) => !g), y = {
      ...this.size(s),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...f, values: (g, b) => au(b, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), Me()) },
        { ...f, scale: "y", show: x, size: 50 },
        { ...f, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, b) => b === null ? "" : new Date(b * 1e3).toLocaleString(Me()) },
        ...this.keys.map((g, b) => ({
          label: this.labels[g] ?? g,
          scale: a.bool[b] ? "b" : "y",
          stroke: jn[b % jn.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: ($, O, w, S) => S === null ? "–" : Ve(a.bool[b] ? a.ys[b][S] === null ? null : a.ys[b][S] === 1 : a.ys[b][S])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (g) => {
            const b = g.cursor.left ?? -1;
            if (this.hovering = b >= 0, b < 0) return;
            const $ = g.posToVal(b, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: $ }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (g) => {
            if (this.hovering || !this.cursor) return;
            const b = g.valToPos(this.cursor, "x", !0);
            if (b < g.bbox.left || b > g.bbox.left + g.bbox.width) return;
            const $ = g.ctx;
            $.save(), $.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", $.setLineDash([4, 3]), $.lineWidth = 1.2 * devicePixelRatio, $.beginPath(), $.moveTo(b, g.bbox.top), $.lineTo(b, g.bbox.top + g.bbox.height), $.stroke(), $.restore();
          }
        ]
      }
    };
    this.plot = new i(y, h, s), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? m`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? m`<div class="box"></div>` : m`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Hl.styles = It`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let $s = Hl;
ai([
  D({ attribute: !1 })
], $s.prototype, "result");
ai([
  D({ attribute: !1 })
], $s.prototype, "keys");
ai([
  D({ attribute: !1 })
], $s.prototype, "labels");
ai([
  D({ type: Number })
], $s.prototype, "cursor");
ai([
  I()
], $s.prototype, "loaded");
ai([
  I()
], $s.prototype, "failed");
$t("yaac-trend", $s);
const Du = {
  hand_pause: "Hand pause: automatic claims wait until the room is empty",
  hand_kept: "Active at the hand change: waits for a new level",
  hand_open: "Passes the pause (the hand change overrode a yielding scene)",
  follow: "Time curve follows the hand change",
  yielded: "Yielding manual scene (priority below 20)",
  room_empty: "Room empty: ends the hand pause, writes nothing",
  lock: "Central lock",
  disabled: "Switched off (EN)",
  central_off: "Central off",
  central_on: "Central on",
  lower_prio: "Lower priority",
  older: "Same priority, older"
}, ju = {
  win: "Wins",
  lost: "Loses",
  suppressed: "Suppressed",
  release: "Release only",
  overridden: "Overridden"
}, vl = {
  manual: "Manual scene",
  auto: "Automatic scene",
  time: "Time",
  central: "Central"
}, zu = {
  hand: "Hand",
  protect: "Protection",
  privacy_hand: "Privacy (by hand)",
  privacy: "Privacy",
  cinema: "Cinema",
  shade: "Shade",
  lit: "Light on (lit)",
  auto: "Automatic"
}, jr = {
  shade: "Shade",
  privacy: "Privacy",
  privacy_hand: "Privacy (by hand)",
  cinema: "Cinema",
  wind: "Wind",
  rain: "Rain",
  frost: "Frost",
  ice: "Ice",
  hand: "Hand",
  lit: "Light on (lit)"
}, Bu = {
  auto: "Automatic",
  deviating: "Deviation",
  paused: "Hand pause",
  frozen: "Frozen",
  off: "Off"
}, Uw = [
  ...Object.values(Du),
  ...Object.values(ju),
  ...Object.values(vl),
  ...Object.values(zu),
  ...Object.values(jr),
  ...Object.values(Bu)
], Xn = (n, t) => t in n ? l(n[t]) : t;
function na(n) {
  var e;
  if (!n) return "–";
  const t = [`${Math.round(n.bri)} %`];
  return n.ct !== void 0 ? t.push(`${Math.round(n.ct)} K`) : n.hs ? t.push(`H ${Math.round(n.hs[0])} S ${Math.round(n.hs[1])}`) : n.rgb && t.push(`rgb(${n.rgb.map((s) => Math.round(s)).join(", ")})`), (e = n.cycle) != null && e.length && t.push(`⟳ ${n.cycle.length}`), t.join(" · ");
}
function dn(n) {
  return n ? n.rgb ? `rgb(${n.rgb.map((t) => Math.round(t)).join(",")})` : n.hs ? `hsl(${Math.round(n.hs[0])} ${Math.round(n.hs[1])}% 50%)` : n.ct !== void 0 ? Ti(n.ct) : null : null;
}
const ah = { win: 0 };
function Ww(n) {
  return ((n == null ? void 0 : n.claims) ?? []).map((e, s) => ({ c: e, i: s })).sort((e, s) => (ah[e.c.state] ?? 1) - (ah[s.c.state] ?? 1) || s.c.prio - e.c.prio || e.i - s.i).map(({ c: e, i: s }) => ({
    key: `${e.src}|${e.scene ?? ""}|${s}`,
    source: e.kind === "central" ? l("Central") : e.source ?? e.src,
    scene: e.scene === null || e.scene === void 0 ? "" : String(e.scene),
    kind: e.kind,
    kindLabel: Xn(vl, e.kind),
    prio: e.prio,
    state: e.state,
    stateLabel: Xn(ju, e.state),
    reasons: (e.reasons ?? []).map((i) => Xn(Du, i)),
    levelText: e.state === "release" ? "–" : na(e.level),
    css: dn(e.level)
  }));
}
function Vw(n, t) {
  var h, p, u, f;
  const e = n ?? {}, s = e.scene !== null && e.scene !== void 0 ? (h = e.scenes) == null ? void 0 : h[String(e.scene)] : void 0, i = (x) => {
    var y, v;
    return ((v = (y = e.scenes) == null ? void 0 : y[x]) == null ? void 0 : v.name) ?? x;
  }, o = (x) => x && typeof x == "object" && !Array.isArray(x) ? x : {}, a = [];
  for (const [x, y] of Object.entries(o(e.learned)))
    for (const [v, g] of Object.entries(o(y))) {
      const b = g;
      a.push({ scene: i(x), lamp: v, levelText: na(b), css: dn(b) });
    }
  const r = [], c = [];
  for (const [x, y] of Object.entries(o(e.time_adapt)))
    for (const [v, g] of Object.entries(o(y))) {
      const b = o(g);
      typeof b.scale == "number" && (r.push({ scene: i(x), lamp: v, scale: b.scale, col: b.col !== null && b.col !== void 0, learned: !!b.learned }), c.push(`${i(x)} / ${v}: ${l("Scale {pct} %", { pct: Math.round(b.scale * 100) })}`));
    }
  const d = (p = t == null ? void 0 : t.claims) == null ? void 0 : p.find((x) => x.state === "win");
  return {
    sceneName: e.scene_name || (s == null ? void 0 : s.name) || "–",
    kindLabel: s ? Xn(vl, s.kind) : "",
    manual: e.manual === null || e.manual === void 0 || e.manual === "" ? null : ((f = (u = e.scenes) == null ? void 0 : u[String(e.manual)]) == null ? void 0 : f.name) ?? String(e.manual),
    auto: !!e.auto,
    present: !!e.present,
    why: e.why_text ?? e.why ?? "",
    learned: a.length,
    learnedRows: a,
    adaptRows: r,
    scales: c,
    lamp: t ? { owner: String(t.owner ?? "–"), levelText: na((d == null ? void 0 : d.level) ?? null), css: dn((d == null ? void 0 : d.level) ?? null) } : null
  };
}
function Kw(n) {
  return Object.entries((n == null ? void 0 : n.covers) ?? {}).map(([t, e]) => ({
    cover: t,
    pos: e.pos ?? null,
    tilt: e.tilt ?? null,
    layer: e.layer ?? "",
    layerLabel: e.layer ? Xn(zu, e.layer) : "–",
    flags: Object.entries(e.flags ?? {}).filter(([s, i]) => i && s in jr).map(([s]) => l(jr[s])),
    why: e.why_text ?? e.why ?? ""
  }));
}
function qw(n, t = Date.now() / 1e3) {
  const e = (n == null ? void 0 : n.phase) ?? "off", s = (n == null ? void 0 : n.until) ?? null;
  return {
    phase: e,
    phaseLabel: Xn(Bu, e),
    since: (n == null ? void 0 : n.since) ?? null,
    until: s,
    remainMin: s === null ? null : Math.max(0, Math.round((s - t) / 60))
  };
}
const Gw = [1, 3, 6, 12, 24];
function yo(n, t, e) {
  if (!t.length) return;
  let s = n.t.length;
  for (; s > 0 && n.t[s - 1] >= t[0]; ) s--;
  n.t.length = s, n.v.length = s;
  for (let i = 0; i < t.length; i++)
    n.t.push(t[i]), n.v.push(e[i]);
}
function tr(n, t) {
  let e = 0;
  for (; e + 1 < n.t.length && n.t[e + 1] <= t; ) e++;
  e > 0 && (n.t.splice(0, e), n.v.splice(0, e));
}
const rh = (n) => `${n[0]}|${n[1]}|${JSON.stringify(n[2])}`;
function lh(n, t) {
  if (!(t != null && t.length)) return;
  const e = new Set(n.slice(-200).map(rh));
  for (const s of t) e.has(rh(s)) || n.push(s);
}
function Xw(n, t, e = 86400) {
  if (t.deleted) return { ...n, deleted: !0 };
  const s = { ...n, now: t.now, end: Math.max(n.end, t.now), seq: t.seq, blocks: n.blocks.map((o) => ({ ...o })), events: n.events.slice() }, i = t.now - e;
  for (const o of t.blocks) {
    const a = s.blocks.findIndex((d) => d.plan === o.plan && d.block === o.block);
    if (a < 0) continue;
    let r = s.blocks[a];
    r = { ...r, ports: r.ports.slice(), status: { t: r.status.t.slice(), v: r.status.v.slice() }, errors: { t: r.errors.t.slice(), v: r.errors.v.slice() } };
    const c = (d, h) => {
      for (const p of h ?? []) {
        const u = d.findIndex((x) => x.key === p.key);
        if (u < 0) continue;
        const f = { ...d[u], t: d[u].t.slice(), v: d[u].v.slice() };
        yo(f, p.t, p.v), tr(f, i), d[u] = f;
      }
    };
    if (c(r.ports, o.ports), o.status && yo(r.status, o.status.t, o.status.v), o.errors && yo(r.errors, o.errors.t, o.errors.v), r.adapter && o.adapter) {
      const d = r.adapter.fields.slice();
      c(d, o.adapter.fields);
      const h = { t: r.adapter.state.t.slice(), v: r.adapter.state.v.slice() };
      o.adapter.state && yo(h, o.adapter.state.t, o.adapter.state.v);
      const p = r.adapter.events.slice();
      lh(p, o.adapter.events), r = { ...r, adapter: { ...r.adapter, fields: d, state: h, events: p, current: o.adapter.current !== void 0 ? o.adapter.current : r.adapter.current } };
    }
    tr(r.status, i), tr(r.errors, i), s.blocks[a] = r;
  }
  return lh(s.events, t.events), s;
}
function Fu(n) {
  if (!n) return null;
  try {
    const t = JSON.parse(n);
    if (!Array.isArray(t)) return null;
    const e = { ct: 2, hs: 3, rgb: 4, rgbww: 6 };
    return typeof t[0] != "string" || e[t[0]] !== t.length || !t.slice(1).every((s) => typeof s == "number") ? null : t;
  } catch {
    return null;
  }
}
function Hu(n) {
  return n ? Array.isArray(n) ? n[0] === "ct" ? Ti(n[1]) : n[0] === "hs" ? `hsl(${Math.round(n[1])} ${Math.round(n[2])}% 50%)` : n[0] === "rgb" ? Yn([n[1], n[2], n[3]]) : jp([n[1], n[2], n[3], n[4], n[5], 100]) : dn(n) : null;
}
function ia(n, t, e, s, i) {
  const o = [];
  for (let a = 0; a < n.length; a++) {
    const r = Math.max(n[a], e);
    let c = a + 1 < n.length ? Math.min(n[a + 1], s) : s;
    for (const h of i) h > n[a] && h < c && (c = h);
    if (c <= r || n[a] >= s) continue;
    const d = o[o.length - 1];
    d && d.t1 === r && d.value === t[a] ? d.t1 = c : o.push({ t0: r, t1: c, value: t[a] });
  }
  return o;
}
function wa(n, t, e) {
  let s = 0, i = n.length - 1, o = -1;
  for (; s <= i; ) {
    const a = s + i >> 1;
    n[a] <= e ? (o = a, s = a + 1) : i = a - 1;
  }
  return o < 0 ? void 0 : t[o];
}
function Jw(n, t, e, s, i) {
  const o = n.v.map((p) => Hu(Fu(p))), a = ia(n.t, o, e, s, i);
  if (!t) return a;
  const r = t.t, c = t.v, d = [], h = (p) => {
    const u = d[d.length - 1];
    u && u.t1 === p.t0 && u.value === p.value ? u.t1 = p.t1 : d.push(p);
  };
  for (const p of a) {
    const u = [p.t0, ...r.filter((f) => f > p.t0 && f < p.t1), p.t1];
    for (let f = 0; f + 1 < u.length; f++) {
      const x = wa(r, c, u[f]);
      h({ t0: u[f], t1: u[f + 1], value: x != null && x <= 0 ? null : p.value });
    }
  }
  return d;
}
function Yw(n, t) {
  const e = [];
  for (const [s, i, o] of n.events) {
    if (i !== "stop" && i !== "restart") continue;
    (o && typeof o.plan == "string" ? o.plan : t) === t && e.push(s);
  }
  return e.sort((s, i) => s - i);
}
function Vs(n) {
  const t = n.key.indexOf("#~");
  return t >= 0 ? n.key.slice(t + 2) : n.port;
}
function oa(n) {
  if (n.meta) {
    const t = Vs(n), e = t.indexOf("."), s = l(n.meta.label);
    return e > 0 ? `${t.slice(0, e)} ${s}` : s;
  }
  return n.path ? `${n.port}.${n.path}` : n.port;
}
function fs(n) {
  var t;
  return [...n.ports, ...((t = n.adapter) == null ? void 0 : t.fields) ?? []];
}
const Uu = (n) => n.meta ? n.meta.kind === "line" : n.enc === "num" && n.type !== "BOOL", Zw = (n) => {
  var t;
  return ((t = n.meta) == null ? void 0 : t.kind) === "colour";
}, Qw = (n) => n.meta ? n.meta.kind === "lane" : !Uu(n);
function Wu(n, t) {
  var o, a;
  const e = /* @__PURE__ */ new Map(), s = [], i = [];
  for (const r of fs(n))
    if (t.has(r.key))
      if (Zw(r)) i.push(r.key);
      else if (Uu(r)) {
        const c = r.meta ? `g:${r.meta.group}` : `u:${r.unit ?? ""}`;
        let d = e.get(c);
        d || e.set(c, d = { id: c, unit: ((o = r.meta) == null ? void 0 : o.unit) ?? r.unit ?? "", series: [] }), d.series.push({ key: r.key, label: oa(r), ...(a = r.meta) != null && a.dashed || /^act|^read/.test(Vs(r)) && r.meta ? { dashed: !0 } : {}, ...r.agg_t0 !== void 0 ? { agg_t0: r.agg_t0 } : {} });
      } else Qw(r) && s.push(r.key);
  return { charts: [...e.values()], lanes: s, colours: i };
}
function t0(n, t, e, s, i = []) {
  const o = new Map(fs(n).map((h) => [h.key, h])), a = /* @__PURE__ */ new Set([e, s]), r = t.series.map((h) => o.get(h.key));
  for (const h of r) for (const p of (h == null ? void 0 : h.t) ?? []) p > e && p < s && a.add(p);
  for (const h of i) h > e && h < s && a.add(h);
  const c = [...a].sort((h, p) => h - p), d = [c];
  for (const h of r) {
    const p = [];
    let u = -1;
    const f = (h == null ? void 0 : h.t) ?? [], x = (h == null ? void 0 : h.v) ?? [];
    for (const y of c) {
      for (; u + 1 < f.length && f[u + 1] <= y; ) u++;
      let v = u >= 0 ? x[u] : null;
      v !== null && i.some((g) => g > f[u] && g <= y) && (v = null), p.push(v === void 0 || Number.isNaN(v) ? null : v);
    }
    d.push(p);
  }
  return d;
}
function e0(n) {
  return n[0] === "ct" ? `${Math.round(n[1])} K` : `${n[0]} ${n.slice(1).map((t) => Math.round(t)).join(",")}`;
}
function s0(n, t, e, s) {
  var d;
  const i = Wu(n, t), o = new Map(fs(n).map((h) => [h.key, h])), a = (h) => {
    let p = 0, u = h.t.length - 1, f = -1;
    for (; p <= u; ) {
      const x = p + u >> 1;
      h.t[x] <= e ? (f = x, p = x + 1) : u = x - 1;
    }
    return f < 0 || s.some((x) => x > h.t[f] && x <= e) ? null : h.v[f];
  }, r = [], c = "–";
  for (const h of i.charts)
    for (const p of h.series) {
      const u = o.get(p.key), f = u ? a(u) : null, x = typeof f == "number" && !Number.isNaN(f);
      r.push({ key: p.key, label: p.label, group: h.id, kind: "num", text: x ? `${Ve(f)}${h.unit ? ` ${h.unit}` : ""}` : c, css: null });
    }
  for (const h of i.colours) {
    const p = o.get(h);
    if (!p) continue;
    const u = fs(n).find((g) => Vs(g) === Vs(p).replace("col", "bri")), f = a(p), x = typeof f == "string" ? Fu(f) : null, y = u ? a(u) : null, v = typeof y == "number" && y <= 0;
    r.push({ key: h, label: oa(p), group: "colour", kind: "colour", text: x ? e0(x) : c, css: x && !v ? Hu(x) : null });
  }
  for (const h of i.lanes) {
    const p = o.get(h);
    if (!p) continue;
    const u = a(p);
    let f = c;
    typeof u == "string" ? f = u === "" ? c : u : typeof u == "number" && (f = p.type === "BOOL" || ((d = p.meta) == null ? void 0 : d.kind) === "lane" && (u === 0 || u === 1) ? l(u ? "on" : "off") : Ve(u)), r.push({ key: h, label: oa(p), group: "lane", kind: "lane", text: f, css: null });
  }
  return r;
}
function er(n) {
  var s;
  const t = /* @__PURE__ */ new Set();
  if (n.adapter) {
    for (const i of n.adapter.fields) ((s = i.meta) == null ? void 0 : s.kind) !== "marker" && t.add(i.key);
    for (const i of n.ports) i.dir === "out" && i.t.length && t.add(i.key);
    return t;
  }
  let e = 0;
  for (const i of n.ports)
    (i.dir === "out" || i.dir === "in" && i.t.length && e++ < 8) && t.add(i.key);
  return t;
}
function n0(n) {
  const t = { in: 0, out: 1, hidden: 2 }, e = [];
  for (const s of n.ports) {
    const i = e.find((o) => o.dir === s.dir && o.port === s.port);
    i ? i.keys.push(s.key) : e.push({ dir: s.dir, port: s.port, keys: [s.key] });
  }
  return e.sort((s, i) => t[s.dir] - t[i.dir]);
}
function ch(n, t, e) {
  return t === null ? e ?? n.v[n.v.length - 1] ?? null : wa(n.t, n.v, t) ?? null;
}
const xl = { ok: "OK", invalid: "Invalid", error: "Error" }, Vu = {
  start: "Plan started",
  stop: "Plan stopped",
  save: "Plan saved",
  restart: "Restart",
  force: "Forced",
  hand: "Manual value",
  write: "Written by YAAC",
  learn: "Learned: {scene}",
  learned: "Learned: {scene}",
  hand_on: "Hand change",
  hand_off: "Hand pause ended"
};
function i0(n) {
  return n ? Object.entries(n).filter(([, t]) => t != null && typeof t != "object").map(([t, e]) => `${t}: ${e}`).join(", ") : "";
}
function dh(n, t, e, s) {
  var r, c;
  const i = [], o = (d, h, p) => {
    if (d < e || d > s || p && typeof p.plan == "string" && p.plan !== t.plan && h !== "write") return;
    const u = Vu[h], f = (p == null ? void 0 : p.scene) ?? (p == null ? void 0 : p.name) ?? "";
    i.push({ t: d, kind: h, label: u ? l(u, { scene: String(f) }) : h, detail: i0(p) });
  };
  for (const [d, h, p] of n.events) o(d, h, p);
  for (const [d, h, p] of ((r = t.adapter) == null ? void 0 : r.events) ?? []) o(d, h, p);
  const a = (c = t.adapter) == null ? void 0 : c.fields.find((d) => Vs(d) === "hand");
  if (a) {
    const d = a.v;
    for (let h = 0; h < a.t.length; h++) {
      const p = h ? d[h - 1] : 0;
      !!d[h] != !!p && o(a.t[h], d[h] ? "hand_on" : "hand_off", null);
    }
  }
  return i.sort((d, h) => d.t - h.t);
}
function hh(n, t, e, s) {
  var o;
  const i = (o = n.adapter) == null ? void 0 : o.fields.find((a) => Vs(a) === "hand");
  return i ? ia(i.t, i.v, t, e, s).filter((a) => !!a.value).map((a) => ({ t0: a.t0, t1: a.t1 })) : [];
}
function ph(n, t, e) {
  const s = [], i = (a, r) => {
    const c = Math.max(a, t), d = Math.min(r, e);
    d > c && s.push({ t0: c, t1: d });
  };
  let o = -1 / 0;
  for (const [a, r] of n)
    a !== null && i(o, a), r !== null && (o = r);
  return o > -1 / 0 && i(o, e), s;
}
const sr = (n) => n.kind === "block" ? `block:${n.plan}/${n.block}` : `entity:${n.entity}`;
function o0(n, t) {
  const e = t.trim().toLowerCase(), s = (...c) => !e || c.some((d) => d && d.toLowerCase().includes(e)), i = [], o = new Set(n.plans.map((c) => c.plan));
  for (const c of n.plans) {
    const d = c.blocks.filter((h) => s(c.name, h.title, h.type, h.block, h.entity, c.plan)).map((h) => {
      const p = { kind: "block", plan: c.plan, block: h.block };
      return { key: sr(p), label: h.title || h.block, detail: [h.type, h.entity].filter(Boolean).join(" · "), subject: p };
    });
    d.length && i.push({ group: c.name || c.plan, items: d });
  }
  const a = /* @__PURE__ */ new Map();
  for (const c of n.recorded_only) {
    if (!s(c.plan, c.title, c.type, c.block)) continue;
    const d = { kind: "block", plan: c.plan, block: c.block }, h = o.has(c.plan) ? c.plan : `${c.plan} ${l("(deleted)")}`;
    a.has(h) || a.set(h, []), a.get(h).push({ key: sr(d), label: c.title || c.block, detail: c.type, subject: d });
  }
  for (const [c, d] of a) {
    const h = i.find((p) => p.group === c);
    h ? h.items.push(...d) : i.push({ group: c, items: d });
  }
  const r = Object.entries(n.entities).filter(([c]) => s(c)).map(([c, d]) => {
    const h = { kind: "entity", entity: c };
    return { key: sr(h), label: c, detail: d.map((p) => p.type).join(", "), subject: h };
  }).sort((c, d) => c.label.localeCompare(d.label));
  return r.length && i.push({ group: l("Entity"), items: r }), i;
}
const nr = (n) => n.replace(/[^\w.-]+/g, "_");
function a0(n, t) {
  const e = (o) => String(o).padStart(2, "0"), s = `${t.getFullYear()}${e(t.getMonth() + 1)}${e(t.getDate())}-${e(t.getHours())}${e(t.getMinutes())}`;
  return `yaac-debug-${n.kind === "block" ? `${nr(n.plan)}-${nr(n.block)}` : `entity-${nr(n.entity)}`}-${s}.json`;
}
const r0 = [
  "Brightness",
  "Commanded",
  "Read back",
  "Colour (commanded)",
  "Colour (read back)",
  "Owner",
  "Hand pause",
  "Locked",
  "Fading",
  "Presence",
  "Motion",
  "Automation on",
  "Present",
  "House mode",
  "Lux",
  "Scene",
  "Position",
  "Tilt",
  "Layer",
  "Protection",
  "Privacy",
  "Cinema",
  "Shade",
  "Wind",
  "Rain",
  "Frost",
  "Ice",
  "Light on (lit)",
  "Hand",
  "Profile",
  "Automatic value",
  "Actual value",
  "Deviation",
  "Frozen",
  "Sunset",
  "Day / night",
  "Not driven",
  "Unavailable",
  "Central",
  "Sun"
];
[
  .../* @__PURE__ */ new Set([...Object.values(xl), ...Object.values(Vu), ...r0, ...Uw])
];
var l0 = Object.defineProperty, xn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && l0(t, e, i), i;
};
const Gi = It`
  :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
  h4 { margin: 0 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
  .kv { display: flex; flex-wrap: wrap; gap: 2px 14px; margin-bottom: 6px; }
  .kv span.k { color: var(--yaac-muted); margin-right: 4px; }
  table { border-collapse: collapse; width: 100%; }
  th { text-align: left; font-weight: 500; color: var(--yaac-muted); padding: 2px 8px 2px 0; }
  td { padding: 2px 8px 2px 0; vertical-align: top; border-top: 1px solid var(--yaac-border); }
  tr.win td { font-weight: 600; }
  .sw { display: inline-block; width: 10px; height: 10px; margin-right: 4px; border-radius: 50%; border: 1px solid var(--yaac-border); vertical-align: -1px; }
  .reasons { color: var(--yaac-muted); }
  .muted { color: var(--yaac-muted); }
  .chip { display: inline-block; margin: 0 4px 2px 0; padding: 0 7px; border-radius: 9px; background: var(--yaac-surface-2); }
  pre { margin: 0; max-height: 260px; overflow: auto; font: 11px ui-monospace, monospace; }
`, uh = (n) => n === null ? "–" : new Date(n * 1e3).toLocaleTimeString(Me(), { hour: "2-digit", minute: "2-digit" }), Si = (n) => n ? "●" : "○", Ul = class Ul extends zt {
  constructor() {
    super(...arguments), this.data = null;
  }
  render() {
    var s;
    const t = this.data;
    if (!t) return m`<div class="muted">${l("No data recorded yet")}</div>`;
    const e = Ww(t);
    return m`
      <div class="kv">
        <span><span class="k">${l("Owner")}</span>${t.owner ?? l("Not driven")}</span>
        <span><span class="k">${l("Hand pause")}</span>${Si(t.hand)}</span>
        <span><span class="k">${l("Locked")}</span>${Si(t.lock)}</span>
        <span><span class="k">${l("Fading")}</span>${Si(t.fading)}</span>
      </div>
      ${t.why_text ?? t.why ? m`<div class="kv"><span><span class="k">${l("Why")}</span>${t.why_text ?? t.why}</span></div>` : ""}
      <h4>${l("Claims")} · ${e.length === 0 ? l("No claims") : e.length === 1 ? l("1 claim") : l("{n} claims", { n: e.length })}</h4>
      ${e.length ? m`<table>
            <tr><th>${l("Source")}</th><th>${l("Scene")}</th><th>${l("Kind")}</th><th>${l("Priority")}</th><th>${l("Level")}</th><th>${l("State")}</th><th>${l("Why")}</th></tr>
            ${e.map(
      (i) => m`<tr class=${i.state}>
                <td>${i.source}</td><td>${i.scene}</td><td>${i.kindLabel}</td><td>${i.prio}</td>
                <td>${i.css ? m`<span class="sw" style="background:${i.css}"></span>` : ""}${i.levelText}</td>
                <td>${i.stateLabel}</td><td class="reasons">${i.reasons.join("; ")}</td></tr>`
    )}</table>` : ""}
      ${t.base !== void 0 ? m`<div class="kv" style="margin-top:6px"><span><span class="k">${l("Base (state before the first claim)")}</span>
            ${((s = t.base) == null ? void 0 : s.bri) === 0 && !dn(t.base) ? l("Off") : m`${dn(t.base) ? m`<span class="sw" style="background:${dn(t.base)}"></span>` : ""}${na(t.base)}`}</span></div>` : ""}`;
  }
};
Ul.styles = Gi;
let aa = Ul;
xn([
  D({ attribute: !1 })
], aa.prototype, "data");
const Wl = class Wl extends zt {
  constructor() {
    super(...arguments), this.data = null, this.lamp = null;
  }
  render() {
    if (!this.data) return m`<div class="muted">${l("No data recorded yet")}</div>`;
    const t = Vw(this.data, this.lamp);
    return m`
      <div class="kv">
        <span><span class="k">${l("Active scene")}</span>${t.sceneName}${t.kindLabel ? m` <span class="muted">(${t.kindLabel})</span>` : ""}</span>
        <span><span class="k">${l("Manual scene")}</span>${t.manual ?? l("None")}</span>
        <span><span class="k">${l("Automation on")}</span>${Si(t.auto)}</span>
        <span><span class="k">${l("Present")}</span>${Si(t.present)}</span>
      </div>
      ${t.why ? m`<div class="kv"><span><span class="k">${l("Why")}</span>${t.why}</span></div>` : ""}
      ${t.lamp ? m`<div class="kv"><span><span class="k">${l("Owner")}</span>${t.lamp.owner}</span>
            <span>${t.lamp.css ? m`<span class="sw" style="background:${t.lamp.css}"></span>` : ""}${t.lamp.levelText}</span></div>` : ""}
      <div class="kv"><span><span class="k">${l("Learned levels")}</span>${t.learned}</span></div>
      ${t.learnedRows.length ? m`<table>${t.learnedRows.map(
      (e) => m`<tr><td>${e.scene}</td><td>${e.lamp}</td><td>${e.css ? m`<span class="sw" style="background:${e.css}"></span>` : ""}${e.levelText}</td></tr>`
    )}</table>` : ""}
      ${t.adaptRows.length ? m`<h4>${l("Time curve adaptation")}</h4><table>${t.adaptRows.map(
      (e) => m`<tr><td>${e.scene}</td><td>${e.lamp}</td><td>${l("Scale {pct} %", { pct: Math.round(e.scale * 100) })}</td>
              <td class="reasons">${e.col ? m`${l("Colour taken from the hand change")}<br>` : ""}${e.learned ? l("permanent (learned)") : l("this time window only")}</td></tr>`
    )}</table>` : ""}`;
  }
};
Wl.styles = Gi;
let zi = Wl;
xn([
  D({ attribute: !1 })
], zi.prototype, "data");
xn([
  D({ attribute: !1 })
], zi.prototype, "lamp");
const Vl = class Vl extends zt {
  constructor() {
    super(...arguments), this.data = null;
  }
  render() {
    if (!this.data) return m`<div class="muted">${l("No data recorded yet")}</div>`;
    const t = Kw(this.data);
    return m`
      ${this.data.profile ? m`<div class="kv"><span><span class="k">${l("Profile")}</span>${this.data.profile}</span></div>` : ""}
      <h4>${l("Covers")}</h4>
      <table>
        <tr><th></th><th>${l("Position")}</th><th>${l("Tilt")}</th><th>${l("Layer")}</th><th>${l("Why")}</th></tr>
        ${t.map(
      (e) => m`<tr><td>${e.cover}</td><td>${e.pos ?? "–"}${e.pos === null ? "" : " %"}</td><td>${e.tilt ?? "–"}${e.tilt === null ? "" : " %"}</td>
            <td>${e.layerLabel}${e.flags.map((s) => m` <span class="chip">${s}</span>`)}</td><td class="reasons">${e.why}</td></tr>`
    )}
      </table>`;
  }
};
Vl.styles = Gi;
let ra = Vl;
xn([
  D({ attribute: !1 })
], ra.prototype, "data");
const Kl = class Kl extends zt {
  constructor() {
    super(...arguments), this.data = null, this.now = 0;
  }
  render() {
    if (!this.data) return m`<div class="muted">${l("No data recorded yet")}</div>`;
    const t = qw(this.data, this.now || void 0);
    return m`<div class="kv">
      <span>${t.phaseLabel}</span>
      ${t.phase === "deviating" && t.since !== null ? m`<span>${l("Deviating since {time}", { time: uh(t.since) })}</span>` : ""}
      ${t.phase === "paused" && t.until !== null ? m`<span>${l("Paused until {time}", { time: uh(t.until) })}</span><span><span class="k">${l("Remaining")}</span>${t.remainMin} min</span>` : ""}
    </div>`;
  }
};
Kl.styles = Gi;
let Bi = Kl;
xn([
  D({ attribute: !1 })
], Bi.prototype, "data");
xn([
  D({ type: Number })
], Bi.prototype, "now");
const ql = class ql extends zt {
  constructor() {
    super(...arguments), this.data = null;
  }
  render() {
    return m`<pre>${this.data === null ? l("No data recorded yet") : JSON.stringify(this.data, null, 2)}</pre>`;
  }
};
ql.styles = Gi;
let la = ql;
xn([
  D({ attribute: !1 })
], la.prototype, "data");
$t("yaac-debug-lamp", aa);
$t("yaac-debug-scenemgr", zi);
$t("yaac-debug-blinds", ra);
$t("yaac-debug-hand", Bi);
$t("yaac-debug-json", la);
var c0 = Object.defineProperty, d0 = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && c0(t, e, i), i;
};
const Gl = class Gl extends zt {
  open(t, e) {
    const s = { kind: "block", plan: t, block: e };
    this.dispatchEvent(new CustomEvent("yaac-debug-open", { detail: { subject: s }, bubbles: !0, composed: !0 }));
  }
  chip(t, e) {
    return m`<button title=${`${t.type} · ${t.plan}/${t.block}`} @click=${() => this.open(t.plan, t.block)}>
      ${t.title || t.block} <span class="port">${e}${t.port ? ` ${t.port}` : ""}</span></button>`;
  }
  render() {
    var o;
    const t = (o = this.block) == null ? void 0 : o.neighbours;
    if (!t) return "";
    const e = t.in.filter((a) => a.from), s = t.in.filter((a) => !a.from && a.const !== void 0), i = t.out.flatMap((a) => a.to.map((r) => ({ port: a.port, to: r })));
    return m`
      ${e.length || s.length ? m`<h4>${l("Upstream")}</h4><div class="chips">
            ${e.map((a) => this.chip(a.from, `${a.port} ←`))}
            ${s.map((a) => m`<span class="const">${a.port}: ${l("Constant: {value}", { value: String(a.const) })}</span>`)}</div>` : ""}
      ${i.length ? m`<h4>${l("Downstream")}</h4><div class="chips">${i.map((a) => this.chip(a.to, `${a.port} →`))}</div>` : ""}
      ${t.links.length ? m`<h4>${l("Linked")}</h4><div class="chips">${t.links.map(
      (a) => m`<button @click=${() => this.open(a.plan, a.block)}>${a.title || a.block} <span class="tag">${a.domain}</span></button>`
    )}</div>` : ""}
      ${t.refs.length ? m`<h4>${l("References")}</h4><div class="chips">${t.refs.map(
      (a) => m`<button @click=${() => this.open(a.plan, a.block)}>${a.name} <span class="tag">${a.dir}</span></button>`
    )}</div>` : ""}`;
  }
};
Gl.styles = It`
    :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    h4 { margin: 8px 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; }
    button { all: unset; box-sizing: border-box; cursor: pointer; padding: 2px 8px; border-radius: 10px; background: var(--yaac-surface-2); color: var(--yaac-text); }
    button:hover { background: var(--yaac-surface-hover); }
    button .port, .tag { color: var(--yaac-muted); font-size: 10.5px; }
    .const { color: var(--yaac-muted); }
  `;
let ca = Gl;
d0([
  D({ attribute: !1 })
], ca.prototype, "block");
$t("yaac-debug-neighbours", ca);
var h0 = Object.defineProperty, ka = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && h0(t, e, i), i;
};
const p0 = { in: "Inputs", out: "Outputs", hidden: "Hidden inputs" }, Xl = class Xl extends zt {
  constructor() {
    super(...arguments), this.visible = /* @__PURE__ */ new Set(), this.cursor = null, this.now = 0;
  }
  toggle(t, e) {
    const s = new Set(this.visible);
    for (const i of t) e ? s.add(i) : s.delete(i);
    this.dispatchEvent(new CustomEvent("yaac-debug-visible", { detail: { visible: s }, bubbles: !0, composed: !0 }));
  }
  valueText(t) {
    if (t.const !== void 0 && !t.t.length) return l("Constant: {value}", { value: String(t.const) });
    if (t.dir === "in" && !t.source && !t.t.length) return l("Not wired");
    const e = this.cursor ?? this.now, s = wa(t.t, t.v, e || 1 / 0);
    return s === void 0 ? "–" : s === null ? "?" : t.enc === "text" ? String(s) : Ve(s, t.type === "INT" ? "INT" : void 0);
  }
  row(t, e) {
    return m`<div class="port">
      <input type="checkbox" .checked=${this.visible.has(t.key)} @change=${(s) => this.toggle([t.key], s.target.checked)} />
      <span class="name" title=${t.key}>${e}${t.unit ? m` <span class="muted">${t.unit}</span>` : ""}</span>
      <span class="val">${this.valueText(t)}</span>
    </div>
    ${t.agg_t0 !== void 0 ? m`<div class="note sub">${l("Aggregated (min/max per minute)")}</div>` : ""}
    ${t.coarse ? m`<div class="note sub">${l("Recorded coarsely")}</div>` : ""}
    ${t.dropped ? m`<div class="note sub">${l("{n} values dropped (too fast)", { n: t.dropped })}</div>` : ""}`;
  }
  render() {
    const t = this.block;
    if (!t) return "";
    const e = new Map(fs(t).map((i) => [i.key, i])), s = n0(t);
    return m`<div>
      ${["in", "out", "hidden"].map((i) => {
      const o = s.filter((a) => a.dir === i);
      return o.length ? m`<h4>${l(p0[i])}</h4>
          ${o.map(
        (a) => a.keys.length === 1 && !e.get(a.keys[0]).path ? this.row(e.get(a.keys[0]), a.port) : m`<div class="port"><span class="name">${a.port}</span></div>
                  <div class="sub">${a.keys.map((r) => this.row(e.get(r), e.get(r).path ?? a.port))}</div>`
      )}` : "";
    })}
      <button @click=${() => this.toggle(fs(t).map((i) => i.key), !0)}>${l("Show all ports")}</button>
    </div>`;
  }
};
Xl.styles = It`
    :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    h4 { margin: 8px 0 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .port { display: flex; align-items: center; gap: 6px; padding: 2px 0; }
    .port .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .port .val { font-variant-numeric: tabular-nums; color: var(--yaac-muted); max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sub { padding-left: 18px; }
    .note { font-size: 10.5px; color: var(--yaac-warn); }
    .muted { color: var(--yaac-muted); }
    input { margin: 0; accent-color: var(--yaac-accent); }
    button { all: unset; cursor: pointer; color: var(--yaac-accent); font-size: 11px; margin-top: 6px; }
  `;
let gn = Xl;
ka([
  D({ attribute: !1 })
], gn.prototype, "block");
ka([
  D({ attribute: !1 })
], gn.prototype, "visible");
ka([
  D({ attribute: !1 })
], gn.prototype, "cursor");
ka([
  D({ type: Number })
], gn.prototype, "now");
$t("yaac-debug-ports", gn);
var u0 = Object.defineProperty, $n = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && u0(t, e, i), i;
};
const ne = 120, Nn = 12, ls = 20, fh = 150, f0 = { ok: "#59a14f", invalid: "#f28e2b", error: "#e15759" }, m0 = (n) => [...n].reduce((t, e) => t * 31 + e.charCodeAt(0) >>> 0, 7), Jl = class Jl extends zt {
  constructor() {
    super(...arguments), this.visible = /* @__PURE__ */ new Set(), this.cursor = null, this.loaded = !1, this.tipAt = null, this.zoomed = !1, this.zoom = null, this.plots = /* @__PURE__ */ new Map(), this.built = "", this.hovering = !1, this.frame = 0, this.dragFrom = null;
  }
  connectedCallback() {
    super.connectedCallback(), sa().then(() => this.loaded = !0).catch(() => {
    }), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.resize) == null || t.disconnect();
    for (const e of this.plots.values()) e.destroy();
    this.plots.clear(), this.built = "", cancelAnimationFrame(this.frame);
  }
  win() {
    var t, e;
    return [((t = this.payload) == null ? void 0 : t.start) ?? 0, ((e = this.payload) == null ? void 0 : e.end) ?? 1];
  }
  /** Shown time range. */
  view() {
    return this.zoom ?? this.win();
  }
  groups() {
    return this.block ? Wu(this.block, this.visible) : { charts: [], lanes: [], colours: [] };
  }
  colourOf(t) {
    const e = this.block ? fs(this.block).findIndex((s) => s.key === t) : 0;
    return jn[Math.max(0, e) % jn.length];
  }
  gaps() {
    return this.payload && this.block ? Yw(this.payload, this.block.plan) : [];
  }
  track(t) {
    return this.block ? fs(this.block).find((e) => e.key === t) : void 0;
  }
  rows() {
    const t = this.groups(), e = (s) => this.track(s) ? oa(this.track(s)) : s;
    return [
      ...t.colours.map((s) => ({ kind: "colour", key: s, label: e(s) })),
      ...t.lanes.map((s) => ({ kind: "lane", key: s, label: e(s) })),
      { kind: "status", key: "status", label: l("Status") },
      { kind: "events", key: "events", label: "◆" }
    ];
  }
  updated(t) {
    var s, i;
    const e = JSON.stringify([(s = this.block) == null ? void 0 : s.plan, (i = this.block) == null ? void 0 : i.block, this.groups().charts.map((o) => [o.id, o.series.map((a) => a.key)]), this.loaded]);
    if (e !== this.built ? (this.built = e, this.zoom = null, this.build()) : (t.has("payload") || t.has("block")) && this.refresh(), this.drawRows(), t.has("cursor") && !this.hovering) for (const o of this.plots.values()) o.redraw(!1, !1);
  }
  async build() {
    for (const s of this.plots.values()) s.destroy();
    if (this.plots.clear(), !this.loaded || !this.block || !this.payload) return;
    const { uPlot: t, css: e } = await sa();
    if (this.sheet !== e) {
      this.sheet = e;
      const s = document.createElement("style");
      s.textContent = e, this.renderRoot.prepend(s);
    }
    for (const s of this.groups().charts) {
      const i = this.renderRoot.querySelector(`[data-plot="${CSS.escape(s.id)}"]`);
      if (!i) continue;
      const o = new t(this.options(t, s, i), this.data(s), i);
      this.plots.set(s.id, o);
      const a = o.over, r = (c) => {
        const d = a.getBoundingClientRect();
        this.showTip(c.clientX, c.clientY, o.posToVal(c.clientX - d.left, "x"));
      };
      a.addEventListener("pointermove", r), a.addEventListener("pointerdown", r), a.addEventListener("pointerleave", (c) => {
        c.pointerType !== "touch" && (this.tipAt = null);
      });
    }
  }
  options(t, e, s) {
    const i = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", o = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", a = { stroke: i, grid: { stroke: o, width: 1 }, ticks: { stroke: o, width: 1 } };
    return {
      width: Math.max(200, s.clientWidth),
      height: fh,
      padding: [8, Nn, 0, 0],
      scales: { x: { time: !0, range: () => this.view() }, y: {} },
      axes: [
        { ...a, values: (r, c) => au(c, (r.scales.x.max ?? 0) - (r.scales.x.min ?? 0), Me()) },
        { ...a, size: ne, scale: "y" }
      ],
      series: [
        {},
        ...e.series.map((r) => ({
          label: r.label,
          stroke: this.colourOf(r.key),
          width: 1.6,
          dash: r.dashed ? [6, 4] : void 0,
          paths: t.paths.stepped({ align: 1 }),
          points: { show: !1 }
        }))
      ],
      cursor: { sync: { key: "yaac-debug" }, drag: { x: !0, y: !1, setScale: !1 }, points: { size: 6 } },
      legend: { show: !1 },
      hooks: {
        drawClear: [(r) => this.bands(r)],
        draw: [(r) => this.overlay(r, e)],
        setSelect: [
          (r) => {
            if (r.select.width < 6) return;
            const c = r.posToVal(r.select.left, "x"), d = r.posToVal(r.select.left + r.select.width, "x");
            r.setSelect({ left: 0, top: 0, width: 0, height: 0 }, !1), this.zoomTo(c, d);
          }
        ],
        setCursor: [
          (r) => {
            const c = r.cursor.left ?? -1;
            if (this.hovering = c >= 0, c < 0) return;
            const d = r.posToVal(c, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(() => this.emit(d));
          }
        ]
      }
    };
  }
  /** Night and hand-pause bands behind the series. */
  bands(t) {
    if (!this.block || !this.payload) return;
    const [e, s] = this.view(), i = t.ctx, o = (a, r, c) => {
      const d = Math.max(t.bbox.left, t.valToPos(a, "x", !0)), h = Math.min(t.bbox.left + t.bbox.width, t.valToPos(r, "x", !0));
      h > d && (i.fillStyle = c, i.fillRect(d, t.bbox.top, h - d, t.bbox.height));
    };
    i.save();
    for (const a of ph(this.payload.sun, e, s)) o(a.t0, a.t1, "rgba(120,130,160,0.14)");
    for (const a of hh(this.block, e, s, this.gaps())) o(a.t0, a.t1, "rgba(242,142,43,0.20)");
    i.restore();
  }
  /** Hatching where the rows are aggregated, and the cursor line. */
  overlay(t, e) {
    const s = t.ctx;
    s.save();
    const i = Math.max(0, ...e.series.map((a) => a.agg_t0 ?? 0));
    if (i > 0) {
      const a = Math.min(t.bbox.left + t.bbox.width, t.valToPos(i, "x", !0));
      if (a > t.bbox.left) {
        s.beginPath(), s.rect(t.bbox.left, t.bbox.top, a - t.bbox.left, t.bbox.height), s.clip(), s.strokeStyle = "rgba(128,128,128,0.25)", s.lineWidth = devicePixelRatio;
        for (let r = t.bbox.left - t.bbox.height; r < a; r += 10 * devicePixelRatio)
          s.beginPath(), s.moveTo(r, t.bbox.top + t.bbox.height), s.lineTo(r + t.bbox.height, t.bbox.top), s.stroke();
      }
    }
    if (s.restore(), this.hovering || this.cursor === null) return;
    const o = t.valToPos(this.cursor, "x", !0);
    o < t.bbox.left || o > t.bbox.left + t.bbox.width || (s.save(), s.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", s.setLineDash([4, 3]), s.lineWidth = 1.2 * devicePixelRatio, s.beginPath(), s.moveTo(o, t.bbox.top), s.lineTo(o, t.bbox.top + t.bbox.height), s.stroke(), s.restore());
  }
  emit(t) {
    this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t }, bubbles: !0, composed: !0 }));
  }
  zoomTo(t, e) {
    const [s, i] = t < e ? [t, e] : [e, t];
    if (!(i - s < 5)) {
      this.zoom = [s, i], this.zoomed = !0;
      for (const o of this.plots.values()) o.setScale("x", { min: s, max: i });
      this.drawRows();
    }
  }
  resetZoom() {
    this.zoom = null, this.zoomed = !1;
    const [t, e] = this.win();
    for (const s of this.plots.values()) s.setScale("x", { min: t, max: e });
    this.drawRows();
  }
  /** New rows arrived: set the data of the charts again (the structure is unchanged). */
  refresh() {
    var t;
    for (const e of this.groups().charts) (t = this.plots.get(e.id)) == null || t.setData(this.data(e), !this.zoom);
  }
  fit() {
    for (const t of this.plots.values()) t.setSize({ width: Math.max(200, this.clientWidth), height: fh });
    this.drawRows();
  }
  /* ---- lanes canvas ---- */
  drawRows() {
    const t = this.renderRoot.querySelector("canvas.rows"), e = this.block, s = this.payload;
    if (!t || !e || !s) return;
    const i = this.rows(), o = Math.max(200, this.clientWidth), a = i.length * ls + 4, r = devicePixelRatio || 1;
    (t.width !== Math.round(o * r) || t.height !== Math.round(a * r)) && (t.width = Math.round(o * r), t.height = Math.round(a * r), t.style.height = `${a}px`);
    const c = t.getContext("2d");
    if (!c) return;
    const d = getComputedStyle(this), h = d.getPropertyValue("--yaac-muted").trim() || "#888", p = d.getPropertyValue("--yaac-accent").trim() || "#e91e63";
    c.setTransform(r, 0, 0, r, 0, 0), c.clearRect(0, 0, o, a);
    const [u, f] = this.view(), x = Math.max(1, o - ne - Nn), y = (b) => ne + (b - u) / (f - u) * x, v = (b, $) => [Math.max(ne, y(b)), Math.min(ne + x, y($))], g = this.gaps();
    c.fillStyle = "rgba(120,130,160,0.14)";
    for (const b of ph(s.sun, u, f)) {
      const [$, O] = v(b.t0, b.t1);
      O > $ && c.fillRect($, 0, O - $, a);
    }
    c.fillStyle = "rgba(242,142,43,0.20)";
    for (const b of hh(e, u, f, g)) {
      const [$, O] = v(b.t0, b.t1);
      O > $ && c.fillRect($, 0, O - $, a);
    }
    c.font = "10.5px system-ui, sans-serif", c.textBaseline = "middle", i.forEach((b, $) => {
      const O = $ * ls + 2;
      c.fillStyle = h, c.textAlign = "right", c.fillText(g0(c, b.label, ne - 10), ne - 6, O + ls / 2);
      const w = (S, A, k, N, z = !1) => {
        const [K, J] = v(S, A);
        J - K < 0.5 || (c.fillStyle = k, c.fillRect(K, O + 3, J - K, ls - 6), z && (c.strokeStyle = h, c.strokeRect(K + 0.5, O + 3.5, J - K - 1, ls - 7)), N && J - K > 28 && (c.fillStyle = "#fff", c.textAlign = "left", c.fillText(y0(N, Math.floor((J - K - 6) / 6)), K + 3, O + ls / 2)));
      };
      if (b.kind === "status")
        for (const S of ia(e.status.t, e.status.v, u, f, g)) S.value && w(S.t0, S.t1, f0[S.value] ?? h, l(xl[S.value] ?? S.value));
      else if (b.kind === "colour") {
        const S = this.track(b.key), A = S && this.block ? fs(this.block).find((k) => Vs(k) === Vs(S).replace("col", "bri")) ?? null : null;
        if (S) for (const k of Jw(S, A, u, f, g)) w(k.t0, k.t1, k.value ?? "rgba(128,128,128,0.15)", void 0, k.value === null);
      } else if (b.kind === "lane") {
        const S = this.track(b.key);
        if (S) {
          const A = this.colourOf(b.key);
          for (const k of ia(S.t, S.v, u, f, g))
            if (!(k.value === null || k.value === ""))
              if (typeof k.value == "string") w(k.t0, k.t1, jn[m0(k.value) % jn.length], k.value);
              else if (k.value) w(k.t0, k.t1, A);
              else {
                const [N, z] = v(k.t0, k.t1);
                c.fillStyle = h, c.globalAlpha = 0.5, c.fillRect(N, O + ls - 5, z - N, 1), c.globalAlpha = 1;
              }
        }
      } else {
        c.fillStyle = p, c.textAlign = "center";
        for (const S of dh(s, e, u, f)) {
          const A = y(S.t);
          c.fillText("◆", A, O + ls / 2);
        }
      }
    }), this.cursor !== null && this.cursor >= u && this.cursor <= f && (c.strokeStyle = p, c.setLineDash([4, 3]), c.beginPath(), c.moveTo(y(this.cursor), 0), c.lineTo(y(this.cursor), a), c.stroke(), c.setLineDash([]));
  }
  showTip(t, e, s) {
    const i = this.getBoundingClientRect();
    this.tipAt = { x: t - i.left, y: e - i.top, t: s };
  }
  rowsPointer(t) {
    const e = t.currentTarget, s = e.getBoundingClientRect(), [i, o] = this.view(), a = Math.max(1, s.width - ne - Nn), r = t.clientX - s.left, c = this.rows()[Math.floor((t.clientY - s.top - 2) / ls)];
    if (e.title = r < ne && c ? c.label : "", r < ne || r > s.width - Nn) {
      t.pointerType !== "touch" && (this.tipAt = null);
      return;
    }
    const d = i + (r - ne) / a * (o - i);
    this.hovering = !1, this.emit(d), this.showTip(t.clientX, t.clientY, d);
  }
  fmtTime(t) {
    const e = new Date(t * 1e3), s = e.toLocaleTimeString(Me(), { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? s : `${e.toLocaleDateString(Me())} ${s}`;
  }
  renderTip() {
    const t = this.tipAt, e = this.block;
    if (!t || !e || !this.payload) return "";
    const [s, i] = this.view(), a = 6 / Math.max(1, this.clientWidth - ne - Nn) * (i - s), r = s0(e, this.visible, t.t, this.gaps()), c = dh(this.payload, e, t.t - a, t.t + a), h = `${t.x > this.clientWidth / 2 ? `right:${Math.max(0, this.clientWidth - t.x) + 14}px` : `left:${t.x + 14}px`};top:${Math.max(0, t.y - 10)}px`;
    let p = "";
    return m`<div class="tip" style=${h}>
      <div class="tt">${this.fmtTime(t.t)}</div>
      ${r.map((u) => {
      const f = p !== "" && p !== u.group;
      return p = u.group, m`<div class="tr ${f ? "tg" : ""}"><span class="k">${u.kind === "num" ? m`<span class="sw" style="background:${this.colourOf(u.key)}"></span>` : ""}${u.label}</span>
          <span class="v">${u.kind === "colour" ? m`<span class="sw" style="background:${u.css ?? "transparent"}"></span>` : ""}${u.text}</span></div>`;
    })}
      ${c.map((u) => m`<div class="tr ev ${r.length ? "tg" : ""}">◆ ${u.label}${u.detail ? ` (${u.detail})` : ""}</div>`)}
    </div>`;
  }
  render() {
    if (!this.block || !this.payload) return m`<div class="empty">${l("No data recorded yet")}</div>`;
    const e = this.groups();
    return m`
      ${e.charts.map(
      (s) => m`<div class="chart">
          <div class="head">
            ${s.series.map(
        (i) => m`<span><span class="sw" style="background:${this.colourOf(i.key)}"></span>${i.label}
                <span class="val">${this.valueAt(i.key)}</span></span>`
      )}
            ${s.unit ? m`<span class="unit">${s.unit}</span>` : ""}
          </div>
          <div data-plot=${s.id}></div>
        </div>`
    )}
      <canvas class="rows" @pointermove=${(s) => this.rowsPointer(s)}
        @pointerdown=${(s) => this.dragFrom = s.clientX}
        @pointerup=${(s) => this.rowsUp(s)}
        @pointerleave=${(s) => {
      s.pointerType !== "touch" && (this.tipAt = null);
    }}
        @dblclick=${() => this.resetZoom()}></canvas>
      <div class="hint">${l("Drag to zoom, double-click: whole range")}${this.zoomed ? m`<button @click=${() => this.resetZoom()}>${l("Whole range")}</button>` : ""}</div>
      ${this.renderTip()}`;
  }
  rowsUp(t) {
    const e = this.dragFrom;
    if (this.dragFrom = null, e === null || Math.abs(t.clientX - e) < 6) return;
    const s = t.currentTarget.getBoundingClientRect(), [i, o] = this.view(), a = Math.max(1, s.width - ne - Nn), r = (c) => i + (c - s.left - ne) / a * (o - i);
    this.zoomTo(r(e), r(t.clientX));
  }
  data(t) {
    const e = this.payload;
    return t0(this.block, t, e.start, e.end, this.gaps());
  }
  valueAt(t) {
    var o;
    const e = this.track(t);
    if (!e) return "";
    const s = this.cursor ?? ((o = this.payload) == null ? void 0 : o.now) ?? 0, i = wa(e.t, e.v, s);
    return i == null ? "–" : Ve(i);
  }
};
Jl.styles = It`
    :host { display: block; position: relative; }
    .chart { margin-bottom: 4px; }
    .head { display: flex; flex-wrap: wrap; gap: 4px 12px; padding: 2px 4px 2px ${ne}px; font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .head .sw { display: inline-block; width: 10px; height: 3px; margin-right: 4px; vertical-align: middle; border-radius: 2px; }
    .head .val { color: var(--yaac-muted); font-variant-numeric: tabular-nums; }
    .head .unit { color: var(--yaac-muted); }
    canvas { display: block; width: 100%; cursor: crosshair; }
    .hint { padding: 2px 4px 0 ${ne}px; font-size: 11px; color: var(--yaac-muted); display: flex; gap: 8px; }
    .hint button { all: unset; cursor: pointer; color: var(--yaac-accent); }
    .tip { position: absolute; z-index: 5; padding: 6px 8px; font: 11px var(--yaac-font, system-ui, sans-serif); border-radius: 6px; pointer-events: none;
      background: var(--yaac-surface-2); color: var(--yaac-text); box-shadow: 0 2px 8px var(--yaac-shadow); max-width: 70%; }
    .tip .tt { font-weight: 600; margin-bottom: 3px; font-variant-numeric: tabular-nums; }
    .tip .tr { display: flex; gap: 8px; align-items: baseline; white-space: nowrap; }
    .tip .tr .k { color: var(--yaac-muted); flex: 1; }
    .tip .tr .v { font-variant-numeric: tabular-nums; }
    .tip .tg { margin-top: 3px; border-top: 1px solid var(--yaac-border); padding-top: 3px; }
    .tip .sw { display: inline-block; width: 9px; height: 9px; margin-right: 4px; border-radius: 2px; vertical-align: -1px; border: 1px solid var(--yaac-border); }
    .tip .ev { color: var(--yaac-accent); }
    .u-legend { display: none; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
  `;
let is = Jl;
$n([
  D({ attribute: !1 })
], is.prototype, "payload");
$n([
  D({ attribute: !1 })
], is.prototype, "block");
$n([
  D({ attribute: !1 })
], is.prototype, "visible");
$n([
  D({ attribute: !1 })
], is.prototype, "cursor");
$n([
  I()
], is.prototype, "loaded");
$n([
  I()
], is.prototype, "tipAt");
$n([
  I()
], is.prototype, "zoomed");
function y0(n, t) {
  return n.length > t ? `${n.slice(0, Math.max(1, t - 1))}…` : n;
}
function g0(n, t, e) {
  if (n.measureText(t).width <= e) return t;
  let s = t.length;
  for (; s > 1 && n.measureText(`${t.slice(0, s)}…`).width > e; ) s--;
  return `${t.slice(0, s)}…`;
}
$t("yaac-debug-timeline", is);
var b0 = Object.defineProperty, Ye = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && b0(t, e, i), i;
};
const zr = "yaac-debug-subject", mh = "yaac-debug-range", yh = 300;
function v0() {
  try {
    const n = JSON.parse(localStorage.getItem(zr) ?? "null");
    return n && (n.kind === "block" ? n.plan && n.block : n.kind === "entity" && n.entity) ? n : null;
  } catch {
    return null;
  }
}
const Yl = class Yl extends zt {
  constructor() {
    super(...arguments), this.index = null, this.subject = v0(), this.payload = null, this.rangeH = Number(localStorage.getItem(mh)) || 24, this.cursor = null, this.filter = "", this.pick = !1, this.live = !1, this.error = "", this.visibleBy = /* @__PURE__ */ new Map(), this.token = 0, this.onVisible = () => {
      document.hidden ? this.stop() : this.subscribe();
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("visibilitychange", this.onVisible), this.loadIndex(), this.subscribe();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), document.removeEventListener("visibilitychange", this.onVisible), this.stop();
  }
  willUpdate(t) {
    t.has("api") && this.isConnected && t.get("api") !== void 0 && (this.loadIndex(), this.subscribe());
  }
  stop() {
    var t;
    this.token++, (t = this.unsub) == null || t.call(this), this.unsub = void 0, this.live = !1;
  }
  async loadIndex() {
    var t;
    try {
      this.index = await ((t = this.api) == null ? void 0 : t.debugIndex()) ?? null;
    } catch (e) {
      this.error = String(e.message ?? e);
    }
  }
  /** Select a block or entity (also called by the panel, e.g. from the block context menu). */
  setSubject(t) {
    this.subject = t, this.pick = !1, this.filter = "", this.cursor = null, this.payload = null, this.visibleBy = /* @__PURE__ */ new Map(), t ? localStorage.setItem(zr, JSON.stringify(t)) : localStorage.removeItem(zr), this.subscribe();
  }
  async subscribe() {
    this.stop();
    const t = this.api, e = this.subject;
    if (!t || !e || document.hidden) return;
    const s = this.token;
    this.error = "";
    try {
      const i = await t.subscribeDebug(e, (o) => s === this.token && this.onMessage(o));
      if (s !== this.token) return i();
      this.unsub = i, this.live = !0;
    } catch (i) {
      this.error = String(i.message ?? i);
    }
  }
  onMessage(t) {
    if (!("delta" in t)) {
      this.payload = t;
      for (const e of t.blocks) {
        const s = `${e.plan}/${e.block}`;
        this.visibleBy.has(s) || this.visibleBy.set(s, er(e));
      }
      return;
    }
    if (t.meta) return void this.reload();
    this.payload && (this.payload = Xw(this.payload, t));
  }
  /** The wiring changed: load the payload again. */
  async reload() {
    const t = this.subject;
    if (!(!t || !this.api))
      try {
        const e = await this.api.debugGet(t);
        t === this.subject && (this.payload = e, this.visibleBy = new Map(e.blocks.map((s) => [`${s.plan}/${s.block}`, er(s)])));
      } catch (e) {
        this.error = String(e.message ?? e);
      }
  }
  setRange(t) {
    this.rangeH = t, localStorage.setItem(mh, String(t));
  }
  /** The payload cut to the chosen range (cached, so charts only redraw when the data or the range changes). */
  view() {
    var s;
    const t = this.payload;
    if (!t) return null;
    if (((s = this.shown) == null ? void 0 : s.src) === t && this.shown.h === this.rangeH) return this.shown.out;
    const e = { ...t, start: Math.max(t.start, t.end - this.rangeH * 3600) };
    return this.shown = { src: t, h: this.rangeH, out: e }, e;
  }
  async export() {
    if (!this.subject || !this.api) return;
    const t = await this.api.debugExport(this.subject), e = URL.createObjectURL(new Blob([JSON.stringify(t, null, 1)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = a0(this.subject, /* @__PURE__ */ new Date()), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  async clear() {
    !this.api || !confirm(`${l("Clear recording")}?`) || (await this.api.debugClear(this.subject ?? void 0), this.reload());
  }
  label(t) {
    var s;
    if (!t) return "";
    if (t.kind === "entity") return t.entity;
    const e = (s = this.payload) == null ? void 0 : s.blocks.find((i) => i.plan === t.plan && i.block === t.block);
    return e ? `${e.plan_name || e.plan} · ${e.title || e.block}` : `${t.plan} · ${t.block}`;
  }
  renderPicker() {
    const t = this.pick && this.index ? o0(this.index, this.filter) : [];
    let e = 0;
    return m`<div class="picker">
      <input type="search" .value=${this.pick ? this.filter : this.label(this.subject)} placeholder=${l("Search block or entity")}
        @focus=${(s) => {
      this.pick = !0, s.target.select();
    }}
        @input=${(s) => this.filter = s.target.value}
        @blur=${() => setTimeout(() => this.pick = !1, 150)}
        @keydown=${(s) => s.key === "Escape" && (this.pick = !1)} />
      ${this.pick ? m`<div class="list">${t.map(
      (s) => e >= yh ? "" : m`<div class="grp">${s.group}</div>${s.items.slice(0, Math.max(0, yh - e)).map((i) => (e++, m`<button class="item" @pointerdown=${(o) => o.preventDefault()} @click=${() => this.setSubject(i.subject)}>
                    <span>${i.label}</span><span class="detail">${i.detail}</span></button>`))}`
    )}</div>` : _}
    </div>`;
  }
  renderBlock(t, e) {
    const s = `${t.plan}/${t.block}`, i = this.visibleBy.get(s) ?? er(t), o = t.status.v[t.status.v.length - 1] ?? null, a = t.adapter;
    return m`<section class="blk">
      <header>
        <h3>${t.title || t.block}</h3>
        <span class="sub">${t.type} · ${t.plan_name || t.plan}${t.sheet ? ` · ${t.sheet}` : ""}</span>
        ${o ? m`<span class="st ${o}">${l(xl[o] ?? o)}</span>` : _}
      </header>
      <div class="grid">
        <yaac-debug-timeline .payload=${e} .block=${t} .visible=${i} .cursor=${this.cursor}></yaac-debug-timeline>
        <div class="side"
          @yaac-debug-visible=${(r) => {
      this.visibleBy = new Map(this.visibleBy).set(s, r.detail.visible);
    }}>
          <yaac-debug-ports .block=${t} .visible=${i} .cursor=${this.cursor} .now=${e.now}></yaac-debug-ports>
          <yaac-debug-neighbours .block=${t}></yaac-debug-neighbours>
        </div>
      </div>
      ${a ? m`<div class="adapter">${this.renderAdapter(t, e)}</div>` : _}
    </section>`;
  }
  renderAdapter(t, e) {
    const s = t.adapter, i = ch(s.state, this.cursor, s.current);
    if (s.kind === "lamp") return m`<yaac-debug-lamp .data=${i}></yaac-debug-lamp>`;
    if (s.kind === "scene_mgr") {
      const o = e.blocks.find((r) => {
        var c;
        return ((c = r.adapter) == null ? void 0 : c.kind) === "lamp";
      }), a = o != null && o.adapter ? ch(o.adapter.state, this.cursor, o.adapter.current) : null;
      return m`<yaac-debug-scenemgr .data=${i} .lamp=${a}></yaac-debug-scenemgr>`;
    }
    return s.kind === "blinds" ? m`<yaac-debug-blinds .data=${i}></yaac-debug-blinds>` : s.kind === "hand_override" ? m`<yaac-debug-hand .data=${i} .now=${this.cursor ?? e.now}></yaac-debug-hand>` : m`<yaac-debug-json .data=${i}></yaac-debug-json>`;
  }
  render() {
    const t = this.view(), e = !!(t != null && t.blocks.some((s) => {
      var i;
      return s.ports.some((o) => o.t.length) || ((i = s.adapter) == null ? void 0 : i.fields.some((o) => o.t.length));
    }));
    return m`
      <div class="bar" @yaac-debug-open=${(s) => this.setSubject(s.detail.subject)}>
        <h2>${l("Debug")}</h2>
        ${this.renderPicker()}
        <div class="ranges">${Gw.map((s) => m`<button class=${s === this.rangeH ? "on" : ""} @click=${() => this.setRange(s)}>${l("Last {n} h", { n: s })}</button>`)}</div>
        <span class="live ${this.live ? "on" : ""}" style="display:inline-flex;align-items:center;gap:5px"><span class="dot"></span>${l("Live")}</span>
        ${this.cursor !== null ? m`<button @click=${() => this.cursor = null}>${l("At {time}", { time: new Date(this.cursor * 1e3).toLocaleTimeString(Me()) })} · ${l("Now")}</button>` : _}
        <span class="spacer"></span>
        <button ?disabled=${!this.subject} @click=${() => void this.export()}>${lt("download", 16)}${l("Export JSON")}</button>
        <button ?disabled=${!this.subject} @click=${() => void this.clear()}>${lt("trash", 16)}<span>${l("Clear recording")}</span></button>
        <button title=${l("Close")} @click=${() => this.dispatchEvent(new CustomEvent("yaac-debug-close", { bubbles: !0, composed: !0 }))}>${lt("close", 16)}</button>
      </div>
      ${this.error ? m`<div class="err">${this.error}</div>` : _}
      <div class="body" @yaac-cursor=${(s) => this.cursor = s.detail.t}>
        ${this.subject ? t ? t.deleted ? m`<div class="empty">${l("(deleted)")}</div>` : m`${this.subject.kind === "entity" ? m`<h4 class="entity">${l("Blocks using this entity")}: ${this.subject.entity}</h4>` : _}
                ${e ? _ : m`<div class="empty">${l("No data recorded yet")}</div>`}
                ${t.blocks.map((s) => this.renderBlock(s, t))}` : m`<div class="empty">${this.live ? l("No data recorded yet") : ""}</div>` : m`<div class="empty">${l("Timeline of every block, also across restarts (24 h)")}</div>`}
      </div>`;
  }
};
Yl.styles = It`
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; height: 100%; background: var(--yaac-bg); color: var(--yaac-text);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 8px 12px; border-bottom: 1px solid var(--yaac-border); background: var(--yaac-surface); }
    .bar h2 { margin: 0 8px 0 0; font-size: 15px; }
    .picker { position: relative; flex: 1 1 220px; max-width: 420px; }
    .picker input { box-sizing: border-box; width: 100%; height: 32px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .picker input:focus { border-color: var(--yaac-accent); }
    .list { position: absolute; z-index: 20; left: 0; right: 0; top: 36px; max-height: min(60vh, 420px); overflow: auto; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow); }
    .list .grp { padding: 6px 10px 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .list button.item { display: flex; width: 100%; gap: 8px; height: auto; padding: 4px 10px; border-radius: 0; justify-content: flex-start; text-align: left; }
    .list .detail { color: var(--yaac-muted); font-size: 11px; }
    button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; min-width: 30px;
      padding: 0 10px; border-radius: 8px; cursor: pointer; color: var(--yaac-muted); font: 500 12.5px var(--yaac-font, system-ui, sans-serif); }
    button:hover:not(:disabled) { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
    button:disabled { opacity: 0.35; cursor: default; }
    button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
    .ranges { display: flex; gap: 2px; padding: 2px; border-radius: 9px; background: var(--yaac-surface-2); }
    .ranges button { height: 26px; min-width: 0; padding: 0 8px; }
    .spacer { flex: 1; }
    .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--yaac-muted); }
    .live.on .dot { background: var(--yaac-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-ok) 25%, transparent); }
    .body { flex: 1; min-height: 0; overflow: auto; padding: 8px 12px calc(12px + var(--yaac-sab, 0px)); }
    .empty { padding: 32px 12px; color: var(--yaac-muted); text-align: center; }
    .err { padding: 8px 12px; color: var(--yaac-error); }
    section.blk { margin-bottom: 18px; }
    section.blk > header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin-bottom: 4px; }
    section.blk h3 { margin: 0; font-size: 14px; }
    section.blk .sub { color: var(--yaac-muted); font-size: 12px; }
    .st { padding: 0 8px; border-radius: 9px; font-size: 11px; background: var(--yaac-surface-2); }
    .st.error { color: var(--yaac-error); }
    .st.invalid { color: var(--yaac-warn); }
    .grid { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 12px; align-items: start; }
    .side { min-width: 0; border-left: 1px solid var(--yaac-border); padding-left: 12px; }
    .adapter { margin-top: 8px; padding: 8px 10px; border-radius: 10px; background: var(--yaac-surface); border: 1px solid var(--yaac-border); }
    h4.entity { margin: 0 0 8px; font-size: 12px; color: var(--yaac-muted); }
    @media (max-width: 800px) {
      .grid { grid-template-columns: minmax(0, 1fr); }
      .side { border-left: 0; padding-left: 0; }
      .bar { padding: 6px 8px; }
      .picker { max-width: none; flex-basis: 100%; }
    }
  `;
let be = Yl;
Ye([
  D({ attribute: !1 })
], be.prototype, "api");
Ye([
  I()
], be.prototype, "index");
Ye([
  I()
], be.prototype, "subject");
Ye([
  I()
], be.prototype, "payload");
Ye([
  I()
], be.prototype, "rangeH");
Ye([
  I()
], be.prototype, "cursor");
Ye([
  I()
], be.prototype, "filter");
Ye([
  I()
], be.prototype, "pick");
Ye([
  I()
], be.prototype, "live");
Ye([
  I()
], be.prototype, "error");
Ye([
  I()
], be.prototype, "visibleBy");
$t("yaac-debug-view", be);
const ps = (n) => n * Math.PI / 180, Ku = (n) => n * 180 / Math.PI, Rs = (n, t, e) => Math.min(e, Math.max(t, n));
function x0(n = /* @__PURE__ */ new Date()) {
  return Eu(new Date(n.getFullYear(), 5, 21));
}
function $0(n = /* @__PURE__ */ new Date()) {
  return { date: x0(n), weather: "sunny", presence: !0 };
}
function bn(n) {
  return _u(n, 0) / 1e3;
}
function w0(n, t) {
  return bn(n) + t * 60;
}
function k0(n, t) {
  return (t - bn(n)) / 60;
}
const qu = 86400;
function gh(n) {
  const t = Math.max(0, Math.min(1440, Math.floor(n)));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
const bh = { lat: 48.14, lon: 11.58 };
function _i(n, t, e) {
  return xu(w0(n, t) * 1e3, e.lat, e.lon);
}
function M0(n, t, e = 10) {
  const s = [];
  for (let i = 0; i <= 1440; i += e) s.push({ minutes: i, ..._i(n, i, t) });
  return s;
}
function Gu(n, t, e) {
  const s = Math.cos(ps(t - e));
  return n <= 0 || s <= 0.01 ? null : Ku(Math.atan(Math.tan(ps(n)) / s));
}
const S0 = {
  slat_ratio: 0.9,
  slat_deg_closed: 80,
  slat_deg_open: -80,
  tilt_max: 50,
  tilt_min: 0,
  tilt_margin: 5,
  facade_az: 180
};
function _0(n) {
  const t = { ...S0 };
  for (const e of Object.keys(t)) {
    const s = n[e];
    typeof s == "number" && Number.isFinite(s) && (t[e] = s);
  }
  return t;
}
function Xu(n, t) {
  return t.slat_deg_closed + (t.slat_deg_open - t.slat_deg_closed) * Rs(n, 0, 100) / 100;
}
function Ju(n, t) {
  const e = t.slat_ratio * Math.cos(ps(n));
  return e >= 1 ? t.slat_deg_closed : Ku(Math.asin(e)) - n;
}
function E0(n, t, e) {
  return Xu(t, e) >= Ju(n, e) - 1e-9;
}
const Br = 0.1, O0 = (n) => Br * n.slat_ratio * 1.7;
function T0(n, t, e, s, i, o, a, r, c = 1 / 0) {
  const d = typeof n.facade_az == "number" ? n.facade_az : a.facade_az, h = Math.max(t.win_top - t.win_bottom, 0.1), p = (1 - Rs(i, 0, 100) / 100) * h, u = -0.12, f = p > 5e-3 ? { top: t.win_top, bottom: t.win_top - p } : null, x = Xu(o, a), y = [];
  if (f) {
    const w = O0(a), S = ps(x);
    for (let A = f.top - Br / 2; A > f.bottom; A -= Br)
      y.push({ x0: u - w / 2 * Math.cos(S), y0: A - w / 2 * Math.sin(S), x1: u + w / 2 * Math.cos(S), y1: A + w / 2 * Math.sin(S) });
  }
  const v = Gu(e, s, d);
  let g = null, b = !1;
  if (v !== null) {
    const w = f ? (f.top + f.bottom) / 2 : t.win_bottom + h / 2, S = f ? u : 0, A = Math.max(0.9, Math.min(2.4, (c - w) / Math.sin(ps(v))));
    g = { x0: S - A * Math.cos(ps(v)), y0: w + A * Math.sin(ps(v)), x1: S, y1: w }, b = f !== null && E0(v, o, a);
  }
  const $ = (w) => {
    const S = n[w];
    return typeof S == "number" && Number.isFinite(S) ? S : 0;
  }, O = Qn(s, d) < 0 ? "wall_l" : "wall_r";
  return {
    glass: { bottom: t.win_bottom, top: t.win_top },
    blindX: u,
    blind: f,
    slats: y,
    slatAngle: x,
    ceiling: $("ovh_depth") > 0 ? { depth: $("ovh_depth"), height: $("ovh_height") || t.win_top } : null,
    wall: $(`${O}_depth`) > 0 ? { depth: $(`${O}_depth`), height: $(`${O}_height`) } : null,
    ray: g,
    profile: v,
    blocked: b,
    lit: r
  };
}
function A0(n) {
  return n > 0 ? 1e3 * Math.sin(ps(n)) ** 1.2 : 0;
}
const C0 = {
  sunny: { t_max: 30, cloud: 1, room: 22.5, roomSun: 3.5, gust: 12 },
  cloudy: { t_max: 17, cloud: 0.2, room: 21.5, roomSun: 1, gust: 25 }
};
function N0(n, t) {
  const e = C0[n], s = A0(t);
  return {
    t_max: e.t_max,
    sun: Math.round(s * e.cloud),
    t_room: Math.round((e.room + e.roomSun * s / 1e3) * 10) / 10,
    gust: e.gust
  };
}
function P0(n, t, e) {
  const s = _i(n.date, t, e);
  return { ...N0(n.weather, s.elev), elev: vh(s.elev, 2), az: vh(s.az, 1), presence: n.presence, home: n.presence ? 1 : 0 };
}
const vh = (n, t) => Math.round(n * 10 ** t) / 10 ** t, da = [1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720], L0 = [1, 10, 60, 720], Yu = 60;
function I0(n) {
  let t = 0;
  return da.forEach((e, s) => {
    Math.abs(Math.log(e / n)) < Math.abs(Math.log(da[t] / n)) && (t = s);
  }), t;
}
function xh(n) {
  return da[Rs(Math.round(n), 0, da.length - 1)];
}
function R0(n) {
  const t = qu / n;
  return t < 90 ? `${Math.round(t)} s` : t < 5400 ? `${Math.round(t / 60)} min` : `${Math.round(t / 3600 * 10) / 10} h`;
}
const Bn = class Bn {
  constructor() {
    this.base = 0, this.wall = 0, this.speed = 1, this.playing = !1, this.samples = [];
  }
  update(t, e, s, i, o = !1) {
    if (!s || o || e !== this.speed || t < this.base) this.samples = [];
    else
      for (this.samples.push([i, t]); this.samples.length > 2 && i - this.samples[0][0] > Bn.WINDOW_MS; ) this.samples.shift();
    this.base = t, this.wall = i, this.speed = e, this.playing = s;
  }
  /** Simulated seconds per wall second the server achieves while playing (undefined: not enough messages yet). */
  achieved() {
    const t = this.samples[0], e = this.samples[this.samples.length - 1];
    if (!(!this.playing || !t || !e || e[0] - t[0] < 1500))
      return (e[1] - t[1]) / ((e[0] - t[0]) / 1e3);
  }
  estimate(t) {
    return this.playing ? this.base + Math.min(Math.max(t - this.wall, 0), Bn.MAX_AHEAD_MS) / 1e3 * this.speed : this.base;
  }
};
Bn.MAX_AHEAD_MS = 600, Bn.WINDOW_MS = 3e3;
let Fr = Bn;
function D0(n, t, e) {
  const s = Rs(e, 0, 1440) * 60, i = t - bn(n);
  return Math.abs(s - i) < 1 ? { kind: "none" } : s > i ? { kind: "jump", seconds: s - i } : { kind: "restart", seconds: s };
}
function $h(n, t) {
  return t - bn(n) >= qu - 1;
}
const j0 = 30, z0 = 4;
class B0 {
  constructor(t = 100, e = 50, s = j0, i = z0) {
    this.travel = s, this.tiltTravel = i, this.pos = t, this.tilt = e, this.axis = { pos: { from: t, to: t, t0: 0 }, tilt: { from: e, to: e, t0: 0 } };
  }
  /** New targets (null = unchanged) given at simulated time ``now`` (seconds); the blind continues from where it is. */
  command(t, e, s) {
    this.step(t), e !== null && e !== this.axis.pos.to && (this.axis.pos = { from: this.pos, to: Rs(e, 0, 100), t0: t }), s !== null && s !== this.axis.tilt.to && (this.axis.tilt = { from: this.tilt, to: Rs(s, 0, 100), t0: t });
  }
  /** Position and slats at simulated time ``now`` (never earlier than the last command). */
  step(t) {
    const e = (s, i) => {
      const o = Math.abs(s.to - s.from) / 100 * Math.max(i, 0), a = o <= 0 ? 1 : Rs((t - s.t0) / o, 0, 1);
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
function F0(n) {
  const t = n.saved ? !n.hasTilt && !n.hasPos ? l("No cover entity found behind the status of this blind") : "" : l("Save the plan first: real devices are driven through its outputs"), e = t ? { enabled: !1, reason: t } : n.hasTilt ? { enabled: !0, reason: "" } : { enabled: !1, reason: l("No slats output (OUT_REAL, cover: tilt) found") }, s = t ? { enabled: !1, reason: t } : n.hasPos ? n.speed > Yu ? { enabled: !1, reason: l("Only up to 60×: the motor cannot follow faster") } : { enabled: !0, reason: "" } : { enabled: !1, reason: l("No position output (OUT_REAL on a cover) found") };
  return { slats: e, height: s };
}
const Fn = class Fn {
  constructor() {
    this.slats = !1, this.height = !1, this.lastTilt = null, this.lastPos = null;
  }
  /** ``tilt`` = the tilt as animated now, ``pos`` = the position the logic commands. */
  next(t, e, s) {
    const i = [];
    if (this.slats) {
      const o = this.lastTilt;
      (!o || Math.abs(e - o.value) >= Fn.TILT_STEP && t - o.wall >= Fn.MIN_WALL_MS) && (i.push({ kind: "tilt", value: Math.round(e) }), this.lastTilt = { value: e, wall: t });
    }
    return this.height && (this.lastPos === null || Math.abs(s - this.lastPos) >= 1) && (i.push({ kind: "position", value: Math.round(s) }), this.lastPos = s), i;
  }
  /** The option was switched on or off (a fresh start sends the current values at once). */
  set(t, e) {
    t !== this.slats && (this.lastTilt = null), e !== this.height && (this.lastPos = null), this.slats = t, this.height = e;
  }
};
Fn.TILT_STEP = 2, Fn.MIN_WALL_MS = 5e3;
let Hr = Fn;
const wh = 70;
function ir(n, t, e, s = 14) {
  const i = (t % 360 + 360) % 360, o = Rs(e, -18, wh);
  return { x: n.x + i / 360 * n.w, y: n.y - (o >= 0 ? o / wh * n.h : o / 18 * s) };
}
function H0(n, t, e = 90) {
  const s = ((t - e) % 360 + 360) % 360, i = s + 2 * e, o = (a) => n.x + a / 360 * n.w;
  return i <= 360 ? [[o(s), o(i)]] : [[o(s), o(360)], [o(0), o(i - 360)]];
}
function go(n, t, e, s) {
  const i = ps(s);
  return { x: n + e * Math.sin(i), y: t - e * Math.cos(i) };
}
function kh(n) {
  const t = Math.round(Math.abs(n));
  return n < 0 ? l("{n}° from the left", { n: t }) : l("{n}° from the right", { n: t });
}
const ha = (n) => typeof n == "string" ? n : "";
function U0(n, t) {
  const e = ha(n.keys).split(",").map((i) => i.trim()), s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function or(n) {
  return n.blocks.filter((t) => t.type === "BLINDS");
}
function W0(n, t) {
  var a, r;
  const e = {}, s = t.get(Os), i = (a = s == null ? void 0 : s.schemas) == null ? void 0 : a.blind;
  if (i) for (const [c, d] of Object.entries(i.fields)) e[c] = d.default;
  if (!n) return e;
  const o = n.params ?? {};
  if (s && Xr(s, o) === "blind") {
    const c = ha(o.preset);
    Object.assign(e, ((r = i == null ? void 0 : i.presets) == null ? void 0 : r[c]) ?? {});
    for (const [d, h] of Object.entries(o)) d !== "kind" && d !== "preset" && (e[d] = h);
  }
  return e;
}
function V0(n) {
  if (!n || n.type !== Pn) return { geometry: {}, windows: [] };
  const t = {};
  for (const s of Yo) {
    const i = n.params[s];
    typeof i == "number" && i > 0 && (t[s] = i);
  }
  const e = n.params.facade_az;
  return typeof e == "number" && (t.facade_az = e), { geometry: t, windows: Su(n.params.windows) };
}
function Mh(n, t) {
  return n.type === "SEL" ? /^IN\d+$/.test(t) ? "OUT" : void 0 : ["ROUND", "LIMIT", "B2R"].includes(n.type) && t === "IN" ? "OUT" : void 0;
}
function K0(n, t) {
  const e = ha(n.block.params.entity_id).trim();
  if (!e.startsWith("cover.")) return;
  if (n.block.type === "COVER")
    return n.port !== (t === "tilt" ? "TILT" : "POS") ? void 0 : { block: `${n.block.id}/${t === "tilt" ? "set_tilt" : "set_pos"}`, entity: e };
  if (!(n.block.type !== "OUT_REAL" || n.port !== "IN" || (ha(n.block.params.cover) || "position") !== (t === "tilt" ? "tilt" : "position")))
    return { block: n.block.id, entity: e };
}
function q0(n, t, e) {
  var $, O;
  const i = new Map(n.blocks.map((w) => [w.id, w])).get(t);
  if (!i || i.type !== "BLINDS") return null;
  const o = Wo(JSON.stringify(i.params.blinds ?? [])), a = o.ok ? o.rows : [], r = (w, S) => Np(n, w, S), c = (w) => r(t, w), d = c("env");
  let h = { kind: "none" }, p = !1;
  const u = {};
  if (d != null && d.block && d.block.type === "PACK") {
    const w = d.block, S = typeof w.params.n_inputs == "number" ? w.params.n_inputs : 0, A = Math.max(S, ...n.wires.filter((K) => K.to[0] === w.id).map((K) => {
      var J;
      return Number(((J = /^IN(\d+)$/.exec(K.to[1])) == null ? void 0 : J[1]) ?? 0);
    })), k = U0(w.params, A), N = [], z = {};
    k.forEach((K, J) => {
      var Bt;
      const et = `IN${J + 1}`, nt = r(w.id, et), ot = nt == null ? void 0 : nt.block;
      nt && ot ? (N.push({ key: K, block: ot.id, port: nt.port, type: ot.type, ptype: ((Bt = e.get(ot.type)) == null ? void 0 : Bt.outputs[nt.port]) ?? "" }), ot.type === "SUN" && (K === "elev" || K === "az") && (p = !0)) : z[K] = et;
    }), h = { kind: "pack", pack: w.id, params: w.params, sources: N, consts: z };
    for (const K of a) u[K.name] = N.find((J) => J.key === `pos_${K.name}`);
  }
  const f = c("facade"), { geometry: x, windows: y } = V0(f == null ? void 0 : f.block), v = W0(($ = c("cfg")) == null ? void 0 : $.block, e), g = {}, b = /* @__PURE__ */ new Set();
  for (const w of Uc(n, t, "status", Mh)) {
    if (w.block.type !== "UNPACK" || w.port !== "IN") continue;
    const S = w.block;
    for (const A of new Set(n.wires.filter((k) => k.from[0] === S.id).map((k) => k.from[1]))) {
      const k = /^(pos|tilt)_(.+)$/.exec(A);
      if (!k) continue;
      const N = k[1], z = Uc(n, S.id, A, Mh).map((J) => K0(J, N)).filter((J) => !!J), K = [...new Map(z.map((J) => [J.block, J])).values()];
      K.length > 1 ? b.add(k[2]) : K.length === 1 && ((g[O = k[2]] ?? (g[O] = {}))[N] = K[0]);
    }
  }
  for (const w of b) delete g[w];
  return { block: t, blinds: a, env: h, geometry: x, windows: y, settings: v, covers: g, unclear: [...b], sunBlock: p, posIn: u };
}
function G0(n, t) {
  const e = { ...n.settings, ...(t == null ? void 0 : t.override) ?? {} };
  return typeof n.geometry.facade_az == "number" && (e.facade_az = n.geometry.facade_az), _0(e);
}
function X0(n, t) {
  const e = (t == null ? void 0 : t.window) ?? 0;
  return n.windows[e - 1] ?? { name: "", win_x: 0, win_w: 1.2, win_bottom: 0, win_top: 2.2 };
}
const Ma = (n) => Ko(n) || n === "FORECAST";
function Zu(n, t) {
  const e = bn(n.date), s = { sun: 5, t_room: 5, elev: 2, az: 2 }, i = ["elev", "az", "t_max", "sun", "t_room", "presence", "home", "gust", "heating", "wind_ok", "door", "anyone", "ankunft", "dark"], o = {};
  for (const a of i) {
    const r = s[a] ?? 1440, c = [];
    for (let d = 0; d <= 1440; d += r) {
      const h = P0(n, d, t), u = { ...h, heating: 0, wind_ok: 1, door: !1, anyone: h.presence, ankunft: !1, dark: h.elev < -3 }[a];
      (!c.length || c[c.length - 1][1] !== u) && c.push([e + d * 60, u]);
    }
    o[a] = c;
  }
  return o;
}
function Co(n, t) {
  return n[t] ?? (t.startsWith("door_") ? n.door : void 0);
}
function J0(n, t) {
  const e = {};
  if (n.env.kind !== "pack") return e;
  for (const s of n.env.sources) {
    const i = Co(t, s.key);
    if (!i || s.port !== "OUT" || !Ma(s.type) || e[s.block]) continue;
    const o = s.ptype === "BOOL" || s.type === "IN_BOOL";
    e[s.block] = i.map(([a, r]) => [a, o ? r === !0 || typeof r == "number" && r !== 0 : typeof r == "boolean" ? r ? 1 : 0 : r]);
  }
  return e;
}
function Y0(n) {
  return n.env.kind !== "pack" ? [] : n.env.sources.filter((t) => ["elev", "az", "sun", "t_room"].includes(t.key) && t.port !== "VALID" && t.type !== "SUN" && !Ma(t.type)).map((t) => t.key);
}
function Z0(n, t, e) {
  if (n.env.kind !== "pack") return [];
  const s = Zu(t, e), i = [], o = { ...n.env.params };
  let a = 0;
  for (const [c, d] of Object.entries(n.env.consts))
    Co(s, c) && (o[d] = Co(s, c)[0][1], a++);
  a && i.push({ action: "set_params", block_id: n.env.pack, params: o });
  const r = /* @__PURE__ */ new Set();
  for (const c of n.env.sources) {
    const d = Co(s, c.key);
    if (!d || Ma(c.type) || c.type === "SUN" || c.port === "VALID" || r.has(`${c.block}.${c.port}`)) continue;
    r.add(`${c.block}.${c.port}`);
    const h = d[0][1], p = c.ptype === "BOOL" ? h === !0 || h === 1 : typeof h == "boolean" ? h ? 1 : 0 : h;
    i.push({ action: "force", block_id: c.block, port: c.port, value: p });
  }
  return i;
}
function Q0(n, t) {
  const e = [];
  for (const [s, i] of Object.entries(t)) {
    const o = n.posIn[s];
    o && o.port === "OUT" && Ma(o.type) && e.push({ action: "set_input", block_id: o.block, value: Math.round(i) });
  }
  return e;
}
const tk = 1e3, ar = (n) => typeof n == "number" && Number.isFinite(n) ? n : null, bo = (n) => (n == null ? void 0 : n.message) ?? String(n);
class ek {
  constructor(t, e, s, i, o, a, r = () => Date.now()) {
    this.api = t, this.plan = e, this.site = o, this.saved = a, this.wallNow = r, this.setup = $0(), this.selected = 0, this.speed = 10, this.sim = new Or(), this.clock = new Fr(), this.motion = /* @__PURE__ */ new Map(), this.travel = 30, this.busy = !1, this.error = "", this.slats = !1, this.height = !1, this.realEnded = "", this.demoId = "", this.realRemaining = null, this.driver = new Hr(), this.realBlind = "", this.unsub = null, this.unsubDemo = null, this.token = 0, this.lastFeed = 0, this.sentPos = /* @__PURE__ */ new Map(), this.closed = !1, this.onChange = () => {
    };
    const c = q0(e, s, i);
    if (!c) throw new Error(`${s} is not a BLINDS block`);
    this.wiring = c, this.resetMotion();
  }
  resetMotion() {
    for (const t of this.wiring.blinds) this.motion.set(t.name, new B0(100, 50, this.travel));
  }
  // -- derived --------------------------------------------------------------------------------
  get blind() {
    return this.wiring.blinds[this.selected];
  }
  get slat() {
    return G0(this.wiring, this.blind);
  }
  get window() {
    return X0(this.wiring, this.blind);
  }
  /** Simulated time now (epoch seconds), smooth between the server's messages. */
  now() {
    return this.sim.info ? this.clock.estimate(this.wallNow()) : bn(this.setup.date);
  }
  /** Minutes after midnight of the demo day. */
  minutes() {
    return k0(this.setup.date, this.now());
  }
  get playing() {
    var t;
    return !!((t = this.sim.info) != null && t.playing);
  }
  /** Status values of a blind from the logic's ``status`` bundle. */
  status(t) {
    const e = this.sim.live.value(this.wiring.block, "status"), s = e && typeof e == "object" && !Array.isArray(e) ? e : {}, i = (r) => s[`${r}_${t}`] === !0, o = s[`why_${t}`], a = this.sim.live.value(this.wiring.block, "why");
    return {
      pos: ar(s[`pos_${t}`]),
      tilt: ar(s[`tilt_${t}`]),
      shade: i("shade"),
      privacy: i("privacy"),
      wind: i("wind"),
      hand: i("hand"),
      lit: ar(s[`lit_${t}`]),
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
    const t = this.wiring.covers[((s = this.blind) == null ? void 0 : s.name) ?? ""] ?? {}, e = F0({ speed: this.speed, hasTilt: !!t.tilt, hasPos: !!t.pos, saved: this.saved });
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
    this.busy = !0, this.error = "", this.stopSim(), this.sentPos.clear(), this.sim = new Or(), this.resetMotion(), this.onChange();
    try {
      const s = await this.api.subscribeSim(
        {
          plan: this.plan,
          start: "hand",
          t0: bn(this.setup.date),
          series: J0(this.wiring, Zu(this.setup, this.site)),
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
      for (const i of Z0(this.wiring, this.setup, this.site)) await this.api.simSet(this.sim.session, i);
      t > 0 && await this.control({ action: "jump", seconds: t * 60 }), this.token === e && await this.control({ action: "play" });
    } catch (s) {
      this.token === e && (this.error = bo(s));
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
    t.playing && $h(this.setup.date, t.now) && this.control({ action: "pause" });
    const s = this.wallNow();
    this.feedPos(s, e), this.drive(s);
  }
  /** The positions of the animated blinds back into the logic (like a cover reporting its position). */
  async feedPos(t, e) {
    var a;
    if (t - this.lastFeed < tk || !this.sim.session || this.sim.ended) return;
    const s = {};
    for (const r of this.wiring.blinds) {
      const c = Math.round(((a = this.motion.get(r.name)) == null ? void 0 : a.step(e).pos) ?? 100);
      this.sentPos.get(r.name) !== c && (s[r.name] = c);
    }
    const i = Q0(this.wiring, s);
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
        this.error = bo(e);
      }
      this.onChange();
    }
  }
  // -- controls -----------------------------------------------------------------------------------
  play() {
    return this.sim.info && $h(this.setup.date, this.sim.info.now) ? this.start(0) : this.control({ action: "play" });
  }
  pause() {
    return this.control({ action: "pause" });
  }
  /** The height of real devices goes off when the speed gets too fast for the motor. */
  async setSpeed(t) {
    this.speed = t, this.height && t > Yu && await this.setReal(this.slats, !1), await this.control({ action: "speed", speed: t });
  }
  /** Date, weather or presence changed: the day starts again from midnight and runs to where it was. */
  async reconfigure(t) {
    const e = Math.max(0, this.minutes()), s = t.date !== void 0 && t.date !== this.setup.date;
    this.setup = { ...this.setup, ...t }, await this.start(s ? 0 : e);
  }
  /** Go to ``minutes`` of the day: ahead by a jump of the running session, back by starting the day again (the
   * simulation cannot go back; the logic then has run through the morning like on a real day). */
  async seek(t) {
    const e = D0(this.setup.date, this.now(), t);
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
        this.error = bo(p), (r = this.unsubDemo) == null || r.call(this), this.unsubDemo = null, this.slats = this.height = !1, this.driver.set(!1, !1), this.onChange();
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
        this.error = bo(d), this.onChange();
      });
    }
  }
  /** Leave: end the simulation and give real covers back. */
  async close() {
    this.closed = !0, this.token++, this.stopSim(), await this.endReal();
  }
}
var sk = Object.defineProperty, Ms = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && sk(t, e, i), i;
};
const sn = (n) => (Math.round(n * 10) / 10).toFixed(1), Mt = { x: 24, y: 150, w: 472, h: 118 }, Zl = class Zl extends Ge {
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
      this.demo = new ek(this.api, this.plan, this.blindsId, this.catalog, this.site ?? bh, this.saved), this.demo.onChange = () => this.requestUpdate(), this.demo.wiring.env.kind === "pack" && this.demo.start(0);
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
    return this.site ?? bh;
  }
  dayPath() {
    const t = this.demo, e = `${t.setup.date}|${this.loc.lat}|${this.loc.lon}`;
    return e !== this.pathKey && (this.pathKey = e, this.path = M0(t.setup.date, this.loc, 10)), this.path;
  }
  // -- drawings ---------------------------------------------------------------------------------------
  skyView(t, e) {
    const s = this.demo, i = _i(s.setup.date, t, this.loc), o = this.dayPath().filter((h) => h.elev >= -1).map((h) => ir(Mt, h.az, h.elev)), a = this.dayPath().filter((h) => h.minutes % 180 === 0 && h.elev > 1), r = ir(Mt, i.az, i.elev), c = i.elev > 0, d = [[0, "N"], [90, "E"], [180, "S"], [270, "W"], [360, "N"]];
    return j`<svg viewBox="0 0 520 188" role="img" aria-label=${l("Sun on the sky arc")}>
      <rect class="sky" x=${Mt.x} y=${Mt.y - Mt.h - 4} width=${Mt.w} height=${Mt.h + 4} />
      <rect class="night" x=${Mt.x} y=${Mt.y} width=${Mt.w} height="28" />
      ${H0(Mt, e).map(([h, p]) => j`<rect class="band" x=${h} y=${Mt.y - Mt.h - 4} width=${p - h} height=${Mt.h + 4} />`)}
      <line class="horizon" x1=${Mt.x} y1=${Mt.y} x2=${Mt.x + Mt.w} y2=${Mt.y} />
      <polyline class="path" points=${o.map((h) => `${sn(h.x)},${sn(h.y)}`).join(" ")} />
      ${a.map((h) => {
      const p = ir(Mt, h.az, h.elev);
      return j`<circle cx=${p.x} cy=${p.y} r="2.2" fill="#eab308" /><text class="lbl mid" x=${p.x} y=${p.y - 6}>${gh(h.minutes).slice(0, 2)}</text>`;
    })}
      ${d.map(([h, p]) => j`<text class="lbl strong mid" x=${Mt.x + h / 360 * Mt.w} y=${Mt.y + 14}>${p}</text>`)}
      <path d=${`M${Mt.x + e / 360 * Mt.w} ${Mt.y + 2}l-5 8h10z`} fill="var(--yaac-accent)" />
      <text class="lbl mid" style="fill:var(--yaac-accent)" x=${Mt.x + e / 360 * Mt.w} y=${Mt.y + 24}>${l("facade {az}°", { az: Math.round(e) })}</text>
      ${c ? j`<g>${Array.from({ length: 8 }, (h, p) => {
      const u = p * Math.PI / 4;
      return j`<line class="glow" x1=${r.x + Math.cos(u) * 12} y1=${r.y + Math.sin(u) * 12} x2=${r.x + Math.cos(u) * 17} y2=${r.y + Math.sin(u) * 17} />`;
    })}</g>` : _}
      <circle class="sun ${c ? "" : "off"}" cx=${r.x} cy=${r.y} r=${c ? 9 : 6} />
    </svg>`;
  }
  compassView(t, e) {
    const s = this.demo, i = _i(s.setup.date, t, this.loc), o = Qn(i.az, e), a = i.elev > 0 && Math.abs(o) < 90, r = 100, c = 66, d = go(r, r, c, i.az), h = go(r, r, 30, e), p = go(r, r, 30, i.az), u = o >= 0 ? 1 : 0;
    return j`<svg viewBox="0 0 200 200" role="img" aria-label=${l("Compass with facade and sun")}>
      <circle class="ring" cx=${r} cy=${r} r=${c} />
      ${[0, 90, 180, 270].map((f) => {
      const x = go(r, r, c + 13, f);
      return j`<text class="lbl strong mid" x=${x.x} y=${x.y + 3.5}>${["N", "E", "S", "W"][f / 90]}</text>`;
    })}
      <g transform=${`rotate(${e} ${r} ${r})`}>
        <rect class="facade" x=${r - 32} y=${r - c - 4} width="64" height="8" rx="2" />
        <path class="normal" d=${`M${r} ${r - c + 6}V${r - c - 26}M${r - 5} ${r - c - 20}L${r} ${r - c - 27}L${r + 5} ${r - c - 20}`} />
      </g>
      ${i.elev > 0 ? j`<line class="ray" x1=${r} y1=${r} x2=${d.x} y2=${d.y} />
          <path class="arc" d=${`M${h.x} ${h.y}A30 30 0 ${Math.abs(o) > 180 ? 1 : 0} ${u} ${p.x} ${p.y}`} />
          <circle class="sun ${a ? "" : "off"}" cx=${d.x} cy=${d.y} r="7" />` : _}
      <circle cx=${r} cy=${r} r="3" fill="var(--yaac-muted)" />
      <text class="lbl strong mid" x=${r} y="196">${i.elev > 0 ? kh(o) : l("below the horizon")}</text>
    </svg>`;
  }
  sideView(t, e) {
    const { top: a, d0: r, d1: c } = e, d = Math.min(332 / (c - r), 230 / a), h = Math.round(a * d + 32), p = ($) => 14 + (-$ - r) * d, u = ($) => 16 + (a - $) * d, f = this.demo.window, x = 0.14, y = t.ray ? { x: p(t.ray.x0), y: u(t.ray.y0) } : null, v = t.ray, g = v ? (v.y0 - v.y1) / (v.x1 - v.x0 || 1) : 0, b = v && !t.blocked ? { x: v.x1 + (v.x1 - v.x0) * 0.5, y: v.y1 - g * (v.x1 - v.x0) * 0.5 } : null;
    return j`<svg viewBox="0 0 ${360} ${h}" role="img" aria-label=${l("Side section with blind and sun ray")}>
      <rect class="room" x=${14} y=${u(a)} width=${-r * d} height=${a * d} />
      <rect class="wall" x=${p(0) - x * d} y=${u(t.glass.bottom)} width=${x * d} height=${t.glass.bottom * d} />
      <rect class="wall" x=${p(0) - x * d} y=${u(a)} width=${x * d} height=${(a - t.glass.top) * d} />
      <rect class="glass" x=${p(0) - 3} y=${u(t.glass.top)} width="6" height=${(t.glass.top - t.glass.bottom) * d} />
      ${t.wall ? j`<rect class="sidewall" x=${p(0)} y=${u(t.wall.height || a)} width=${t.wall.depth * d} height=${(t.wall.height || a) * d} />` : _}
      ${t.ceiling ? j`<rect class="slab" x=${p(0)} y=${u(t.ceiling.height + x)} width=${t.ceiling.depth * d} height=${x * d} />
          <text class="lbl" x=${p(0) + 4} y=${u(t.ceiling.height + x) - 4}>${l("ceiling")} ${sn(t.ceiling.depth)} m</text>` : _}
      <line class="floor" x1=${14} y1=${u(0)} x2=${p(-c)} y2=${u(0)} />
      <rect class="rail" x=${p(t.blindX) - 6} y=${u(f.win_top + 0.1)} width="12" height=${0.1 * d} rx="1" />
      ${t.blind ? j`<line stroke="var(--yaac-muted)" stroke-width="0.8" x1=${p(t.blindX)} y1=${u(t.blind.top)} x2=${p(t.blindX)} y2=${u(t.blind.bottom)} />
          ${t.slats.map(($) => j`<line class="slat" x1=${p($.x0)} y1=${u($.y0)} x2=${p($.x1)} y2=${u($.y1)} />`)}
          <rect class="rail" x=${p(t.blindX) - 5} y=${u(t.blind.bottom) - 1} width="10" height="3" rx="1" />` : _}
      ${v ? j`<line class="ray" x1=${p(v.x0)} y1=${u(v.y0)} x2=${p(v.x1)} y2=${u(v.y1)} />
          ${b ? j`<line class="ray through" x1=${p(v.x1)} y1=${u(v.y1)} x2=${p(b.x)} y2=${u(b.y)} />` : _}
          <circle class="sun" cx=${y.x} cy=${y.y} r="8" />` : _}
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
    return m`<div class="panel real">
      <h3>${l("Real devices")}</h3>
      <label class="check"><input type="checkbox" .checked=${t.slats} ?disabled=${!e.slats.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o, o && t.height);
    }} />
        <span>${l("Drive real slats")}</span></label>
      ${e.slats.enabled ? _ : m`<p class="why-off">${e.slats.reason}</p>`}
      <label class="check"><input type="checkbox" .checked=${t.height} ?disabled=${!e.height.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o || t.slats, o);
    }} />
        <span>${l("Drive real height too")}</span></label>
      ${e.height.enabled ? _ : m`<p class="why-off">${e.height.reason}</p>`}
      ${s ? m`<p class="note warn">${l("The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.")}
            ${t.realRemaining !== null ? m` ${l("Time left: {time}", { time: ki(t.realRemaining) })}` : _}</p>` : m`<p class="note">${l("Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.")}</p>`}
      ${t.realEnded ? m`<p class="note err">${l("The demo of the real devices ended: {reason}. The covers were set back.", { reason: this.realText(t.realEnded) })}</p>` : _}
    </div>`;
  }
  render() {
    var S, A;
    if (this.failure || !this.demo)
      return m`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")}>
        <header><div><h2>${l("Blinds demo")}</h2></div></header>
        <div class="body"><p class="note err">${this.failure || l("No blinds block")}</p></div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
    const t = this.demo, e = t.sim.info, s = this.scrub ?? t.minutes(), i = Math.max(0, Math.min(1440, s)), o = t.blind, a = (o == null ? void 0 : o.name) ?? "", r = _i(t.setup.date, i, this.loc), c = t.slat, d = typeof t.wiring.geometry.facade_az == "number" ? t.wiring.geometry.facade_az : c.facade_az, h = t.blindNow(a), p = t.status(a), u = t.window, f = c$(t.wiring.geometry, u, r.elev, r.az, d), x = p.lit ?? f, y = Math.max(2.6, u.win_top + 0.5, (t.wiring.geometry.ovh_height ?? 0) + 0.4), v = T0(t.wiring.geometry, u, r.elev, r.az, h.pos, h.tilt, c, x, y - 0.15), g = Gu(r.elev, r.az, d), b = {
      top: y,
      d0: -0.9,
      d1: Math.max(2.8, (((S = v.ceiling) == null ? void 0 : S.depth) ?? 0) + 1, (((A = v.wall) == null ? void 0 : A.depth) ?? 0) + 0.6)
    }, $ = this.speedPreview ?? t.speed, O = Y0(t.wiring), w = Qn(r.az, d);
    return m`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")} @pointerdown=${(k) => k.stopPropagation()}>
      <header @pointerdown=${this.onHeaderDown}>
        <div><h2>${l("Blinds demo")}</h2>
          <div class="sub">${l("The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).")}</div></div>
        <span class="grow"></span>${this.ghostButton()}
      </header>
      <div class="body">
        ${t.wiring.env.kind !== "pack" ? m`<p class="note err">${l("The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.")}</p>` : _}
        ${t.error ? m`<p class="note err">${t.error}</p>` : _}
        ${O.length ? m`<p class="note warn">${l("These values come from blocks the demo cannot change over the day: {keys}", { keys: O.join(", ") })}</p>` : _}
        ${this.site === null ? m`<p class="note">${l("Location unknown: the sun is calculated for Munich.")}</p>` : _}
        <div class="grid ${t.busy ? "busy" : ""}">
          <div class="col">
            <div class="panel">
              <h3>${l("Sun")}</h3>
              ${this.skyView(i, d)}
              <div class="readout">${l("Elevation")} <b>${sn(r.elev)}°</b> · ${l("Azimuth")} <b>${sn(r.az)}°</b>
                · ${r.elev <= 0 ? l("below the horizon") : Math.abs(w) < 90 ? l("on the facade: {side}", { side: kh(w) }) : l("not on the facade")}</div>
            </div>
            <div class="pair">
              <div class="panel"><h3>${l("From above")}</h3>${this.compassView(i, d)}</div>
              <div class="panel"><h3>${l("Side section")}</h3>${this.sideView(v, b)}
                <div class="readout">${g === null ? l("No direct sun on the facade") : m`${l("Profile angle")} <b>${sn(g)}°</b>${v.blind ? m` · ${l("Slats")} <b>${Math.round(v.slatAngle)}°</b> (${l("cut-off")} ${sn(Ju(g, c))}°) · ${v.blocked ? l("sun blocked") : l("sun passes")}` : _}`}
                  · ${l("sunlit glass")} <b>${Math.round(x * 100)} %</b></div>
              </div>
            </div>
          </div>
          <div class="col">
            <div class="panel">
              <h3>${l("Day")}</h3>
              <div class="controls">
                <input type="date" aria-label=${l("Date")} .value=${t.setup.date} @change=${(k) => {
      const N = k.target.value;
      N && t.reconfigure({ date: N });
    }} />
                <span class="seg" role="group" aria-label=${l("Weather")}>
                  ${["sunny", "cloudy"].map(
      (k) => m`<button class=${t.setup.weather === k ? "on" : ""} @click=${() => void t.reconfigure({ weather: k })}>${k === "sunny" ? l("Sunny, hot") : l("Cloudy")}</button>`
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
                ${t.playing ? m`<button title=${l("Pause")} @click=${() => void t.pause()}>${lt("pause", 16)}</button>` : m`<button title=${l("Play")} @click=${() => void t.play()}>${lt("play", 16)}</button>`}
                <span class="clock">${gh(i)}</span>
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
                  ${L0.map((k) => m`<button class=${t.speed === k ? "on" : ""} @click=${() => void t.setSpeed(k)}>${k}×</button>`)}
                </span>
                <b>${$}×</b><span class="readout" style="margin:0">${l("a day in {time}", { time: R0($) })}</span>
                ${t.lagging !== null ? m`<span class="readout" style="margin:0;color:var(--warning-color,#d98e04)">${l("runs at {speed}×", { speed: t.lagging })}</span>` : _}
              </div>
              <input type="range" min="0" max="11" step="1" aria-label=${l("Speed")} .value=${String(I0($))}
                @input=${(k) => this.speedPreview = xh(Number(k.target.value))}
                @change=${(k) => {
      const N = xh(Number(k.target.value));
      this.speedPreview = null, t.setSpeed(N);
    }} />
            </div>
            <div class="panel">
              <h3>${l("Blind")}${t.wiring.blinds.length > 1 ? m` <select aria-label=${l("Blind")} @change=${(k) => t.setBlind(Number(k.target.value))}>
                    ${t.wiring.blinds.map((k, N) => m`<option value=${N} ?selected=${N === t.selected}>${k.name}</option>`)}</select>` : m` <span class="readout">${a}</span>`}</h3>
              <div class="why">${p.why || "–"}</div>
              <div class="chips">
                <span class="chip ${p.shade ? "on" : ""}">${l("Shading")}</span>
                <span class="chip ${p.privacy ? "on" : ""}">${l("Privacy")}</span>
                <span class="chip ${p.wind ? "on" : ""}">${l("Wind guard")}</span>
                <span class="chip ${p.hand ? "on" : ""}">${l("Manual")}</span>
              </div>
              <div class="readout">${l("Height")} <b>${Math.round(h.pos)} %</b> · ${l("Slats")} <b>${Math.round(h.tilt)} %</b>
                ${h.moving ? m` · ${l("moving")}` : _}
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
Zl.styles = [
  Gs,
  It`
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
let Ne = Zl;
Ms([
  D({ attribute: !1 })
], Ne.prototype, "api");
Ms([
  D({ attribute: !1 })
], Ne.prototype, "plan");
Ms([
  D({ attribute: !1 })
], Ne.prototype, "blindsId");
Ms([
  D({ attribute: !1 })
], Ne.prototype, "catalog");
Ms([
  D({ attribute: !1 })
], Ne.prototype, "site");
Ms([
  D({ type: Boolean })
], Ne.prototype, "saved");
Ms([
  I()
], Ne.prototype, "scrub");
Ms([
  I()
], Ne.prototype, "speedPreview");
Ms([
  I()
], Ne.prototype, "goTime");
$t("yaac-blind-demo", Ne);
function nk(n, t) {
  const e = new Map(n.blocks.map((s) => [s.id, s]));
  return t.map((s) => {
    const i = /^([^\s:]+): /.exec(s);
    let o = (i == null ? void 0 : i[1]) ?? "";
    o && !e.has(o) && o.includes(".") && (o = o.slice(0, o.indexOf(".")));
    const a = e.get(o);
    return { text: s, block: a ? a.id : null, sheet: a ? Ft(n, a) : null };
  });
}
function Qu(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function $l(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}_${s}`)) return `${n}_${s}`;
}
function Sh(n, t) {
  const e = structuredClone(n);
  return e.id = $l(`${n.id}_copy`, t), e.name = l("{name} (copy)", { name: n.name || n.id }), e.rev = 0, e.enabled = !1, e;
}
const wl = "yaac-plan";
function ik(n, t) {
  const e = new Map(t.map((a) => [a.id, a])), s = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!ce(r.type)) continue;
      const c = r.type.slice(qs.length), d = e.get(c);
      !d || i.has(c) || (i.add(c), o(d.blocks), s.push(d));
    }
  };
  return o(n), s;
}
function ok(n, t = []) {
  const { rev: e, enabled: s, ...i } = structuredClone(n);
  i.blocks = Dc(i.blocks);
  const o = ik(n.blocks, t).map(({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: p, wires: u }) => ({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: Dc(p), wires: u }));
  return JSON.stringify({ kind: wl, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function ak(n) {
  try {
    const t = JSON.parse(n);
    return (t == null ? void 0 : t.kind) !== wl || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Zr(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function _h(n, t) {
  const e = (s) => JSON.stringify([s.inputs, s.outputs, s.blocks, s.wires]);
  return e(n) === e(t);
}
function rk(n, t, e) {
  const s = (i) => {
    for (const o of i) {
      if (!ce(o.type)) continue;
      const a = e.get(o.type.slice(qs.length));
      a && (o.type = Fs(a));
    }
  };
  s(n.blocks);
  for (const i of t)
    s(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function lk(n) {
  return `yaac_${Qu(n.id)}.json`;
}
function ck(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const s = e, i = s && typeof s == "object" && s.kind === wl ? s.plan : s;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = Qu(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: Zr(i.blocks).map(fp),
    id: $l(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function dk(n) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of n) {
    const i = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(s.id);
  }
  return t;
}
const hk = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function tf(n) {
  return [...n.message ?? [], n.exception ?? ""].join(`
`);
}
function pk(n, t) {
  const e = dk(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${hk(o)}(?![\\w])`)]), i = [];
  for (const o of n) {
    const a = tf(o), r = s.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function uk(n, t) {
  return n.filter((e) => e.entry.timestamp > t).length;
}
function fk(n) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of n) {
    const i = s.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const mk = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error", "shelly"], ef = 2e3;
function vo(n, t, e = ef) {
  if (!t.length) return n;
  const s = /* @__PURE__ */ new Map();
  for (const o of n) s.set(o.seq, o);
  for (const o of t) s.set(o.seq, o);
  const i = [...s.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const yk = { plan: "", entity: "", kinds: [] };
function gk(n, t) {
  const e = new Set(t.kinds), s = [];
  for (let i = n.length - 1; i >= 0; i--) {
    const o = n[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || s.push(o);
  }
  return s;
}
function bk(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const s of n)
    s.plan && t.add(s.plan), s.entity && e.add(s.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class vk {
  constructor(t = ef) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = vo([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = vo(this.held, t.entries, this.max) : this.entries = vo(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = vo(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function xk(n) {
  return n.kind === "write_failed" || n.kind === "block_error" || n.kind === "plan" && n.text.startsWith("error") ? "error" : n.kind === "write_blocked" || n.kind === "shelly" && n.text.includes("fallback since") || n.kind === "plan" && n.text.startsWith("fallback") ? "warning" : "";
}
function Fe(n) {
  return n == null ? "–" : typeof n == "boolean" ? n ? l("on") : l("off") : String(typeof n == "number" ? Math.round(n * 1e3) / 1e3 : n);
}
function $k(n) {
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
function Eh(n) {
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
function Oh(n) {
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
function wk(n) {
  const t = `${Fe(n.old)} → ${Fe(n.new)}`, e = n.block ? n.port ? `${n.block}.${n.port}` : n.block : "";
  switch (n.kind) {
    case "write":
      return n.text === "restore" ? l("{entity}: {change} (set back after the blinds demo)", { entity: n.entity, change: t }) : l("{entity}: {change}", { entity: n.entity, change: t });
    case "write_blocked":
      return n.text === "demo" ? l("{entity}: {value} not written (a blinds demo drives the cover)", { entity: n.entity, value: Fe(n.new) }) : l("{entity}: {value} not written (write protection)", { entity: n.entity, value: Fe(n.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: n.entity, value: Fe(n.new), error: n.text });
    case "hand":
      return n.new === null || n.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: Fe(n.new) });
    case "force":
      return n.new === null || n.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: Fe(n.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: n.text, rev: Fe(n.new) });
    case "plan":
      return n.new !== null && n.new !== void 0 ? `${Oh(n.text)} (rev ${Fe(n.new)})` : Oh(n.text);
    case "save":
      return n.text === "type" ? l("block type {id} saved (rev {rev})", { id: n.block, rev: Fe(n.new) }) : l("saved (rev {rev})", { rev: Fe(n.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: n.text });
    default:
      return n.text;
  }
}
function Th(n) {
  return n.plan ? { plan: n.plan, block: n.block ? n.block.split("/")[0] : "" } : null;
}
function No(n) {
  const t = n.trim();
  return t === us ? "" : t;
}
function pa(n) {
  var t;
  return ((t = n.group) == null ? void 0 : t.trim()) || us;
}
function Ah(n, t) {
  return pa(n) === (t.trim() || us) ? null : No(t);
}
function kk(n, t, e) {
  return !e.trim() || pa({ group: e }) === t ? [] : n.filter((s) => pa(s) === t).map((s) => s.id);
}
function Ch(n) {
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
    { action: "rename-group", label: "Rename group", disabled: n.group === us }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
function zn(n) {
  return n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}
function Mk(n, t, e, s = (i) => i.name || i.id) {
  const i = zn(t.trim()), o = /* @__PURE__ */ new Map();
  if (!i) return { tree: n, sheets: o };
  const a = [];
  for (const r of n) {
    const c = zn(r.group).includes(i), d = [];
    for (const h of r.plans) {
      if (c || zn(s(h)).includes(i)) {
        d.push(h), o.set(h.id, null);
        continue;
      }
      const p = e(h).filter((u) => zn(u.name).includes(i));
      p.length && (d.push(h), o.set(h.id, new Set(p.map((u) => u.id))));
    }
    d.length && a.push({ group: r.group, plans: d });
  }
  return { tree: a, sheets: o };
}
const Po = ["auto", "light", "dark"], sf = "yaac-theme";
function Sk(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function _k(n) {
  return Po[(Po.indexOf(n) + 1) % Po.length];
}
function Ek() {
  try {
    const n = localStorage.getItem(sf);
    return Po.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function Ok(n) {
  try {
    localStorage.setItem(sf, n);
  } catch {
  }
}
const Tk = It`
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
`, Ak = "0.28.0", rr = "yaac-last-plan";
function Ck(n, t) {
  return JSON.stringify({ plan: n, sheet: t });
}
function Nk(n, t) {
  if (!t.length) return null;
  try {
    const e = JSON.parse(n ?? "null");
    if (e && typeof e.plan == "string" && t.includes(e.plan)) return { plan: e.plan, sheet: typeof e.sheet == "string" ? e.sheet : "" };
  } catch {
  }
  return { plan: t[0], sheet: "" };
}
function Pk(n, t, e, s) {
  var h;
  const i = Np(n, t, e);
  if (!i || i.block.type !== "IN_REAL" || i.port !== "OUT") return;
  const o = String(i.block.params.entity_id ?? "").trim(), a = o ? s[o] : void 0;
  if (!a) return;
  const r = String(i.block.params.attribute ?? "").trim(), c = r ? (h = a.attributes) == null ? void 0 : h[r] : a.state, d = typeof c == "number" ? c : typeof c == "string" && c.trim() !== "" ? Number(c) : NaN;
  return Number.isFinite(d) ? d : void 0;
}
var Lk = Object.defineProperty, dt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Lk(t, e, i), i;
};
const lr = (n) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, n).matches);
};
function Nh(n) {
  var s, i;
  const t = (s = n == null ? void 0 : n.config) == null ? void 0 : s.latitude, e = (i = n == null ? void 0 : n.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const bi = "\0new", Ik = /* @__PURE__ */ new Set(), cr = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function xo(n) {
  return n ? n.status === "fallback" && n.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: n.fallback_rev })}
${ae(n.error ?? "")}` : ae(n.error ?? "") : "";
}
const Ph = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Ql = class Ql extends zt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = Ek(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = Tv(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Vb(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.view = localStorage.getItem("yaac-view") === "debug" ? "debug" : "plans", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = yd(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.navFilter = "", this.libDrawer = !1, this.toolMenu = null, this.locked = Hv(localStorage.getItem("yaac-lock"), lr("(pointer: coarse)"), lr("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Fv(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.warnCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = yk, this.evVersion = 0, this.tail = new vk(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.loadPoller = new Bw(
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
      }, pu), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const s = this.navPress;
      s && !s.fired && qo({ x: s.x, y: s.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(s.timer), this.navPress = null);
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
    const t = yd(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), document.removeEventListener("visibilitychange", this.syncLoad), this.loadPoller.stop(), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, s, i, o;
    this.hass && lf(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new wm(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.api && !this.loadPoller.running && this.syncLoad(), this.setAttribute("theme", Sk(this.themeMode, (i = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || lr("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return Uv({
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
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? m`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : m`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${lt("menu", 20)}</button>`;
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
      blinds: t ? or(t.model.plan).length : 0,
      theme: Ph[this.themeMode],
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
  setView(t) {
    this.view = t, localStorage.setItem("yaac-view", t), this.toolMenu = null;
  }
  toolAction(t) {
    const e = this.editor;
    this.toolMenu = null, t === "new" ? this.newPlan() : t === "duplicate" ? this.duplicate() : t === "export" ? this.exportCurrent() : t === "import" ? this.importFile() : t === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : t === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : t === "versions" ? this.dialog = { kind: "history" } : t === "undo" ? this.undoRedo(!1) : t === "redo" ? this.undoRedo(!0) : t === "properties" ? this.editBlock((e == null ? void 0 : e.singleBlock) ?? null) : t === "blindsDemo" ? this.openBlindsDemo(null) : t === "arrange" ? this.arrange() : t === "untangle" ? this.untangle() : t === "snippet" ? this.saveSnippet() : t === "deleteSelection" ? e == null || e.deleteSelection() : t === "theme" ? this.toggleTheme() : t === "debug" ? this.setView(this.view === "debug" ? "plans" : "debug") : t === "simulation" ? this.goSim() : t === "backtest" && (this.backtest || this.goBacktest());
  }
  /** Menu of the YAAC logo: simulation and backtest, plus the blinds demo when the plan has blinds. */
  brandItems() {
    const t = this.toolState();
    return [...hu(t), ...bd(t).filter((e) => (e == null ? void 0 : e.action) === "blindsDemo")];
  }
  renderToolMenu() {
    const t = this.toolMenu;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.toolMenu = null;
    };
    return m`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${(t.brand ? this.brandItems() : bd(this.toolState())).map(
      (s) => s ? m`<button role="menuitem" class="${s.danger ? "danger" : ""} ${s.active ? "on" : ""}" ?disabled=${s.disabled}
                title=${s.title ? l(s.title) : ""} aria-checked=${s.active ? "true" : "false"}
                @click=${() => this.toolAction(s.action)}>${l(s.label)}</button>` : m`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = ec(this.catalog);
    for (const s of this.catalog) (t = this.editor) == null || t.model.catalog.set(s.type, s);
    (e = this.editor) == null || e.syncStale(), this.snippets = _a(this.snippets);
  }
  toggleTheme() {
    this.themeMode = _k(this.themeMode), Ok(this.themeMode);
  }
  async init() {
    var t;
    try {
      this.catalog = ec(await this.api.catalog()), this.loadCodePolicy(), await this.refresh();
      const e = Nk(localStorage.getItem(rr), this.plans.map((s) => s.id));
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
      this.snippets = _a(await this.api.snippets());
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
    this.catalog = mg(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) ce(s) && t.delete(s);
      for (const s of this.catalog) ce(s.type) && t.set(s.type, s);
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
    const o = G$(t.model, e, s, (i == null ? void 0 : i.id) ?? X$(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = _a(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: s }));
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
    const i = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), o = rg(i, s.model.catalog);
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
    const i = this.editor, o = i == null ? void 0 : i.model.block(t), a = i ? o && Hs(o.type) ? Cg(i.model.plan, t, i.sheet) : Cm(i.refs, i.model.plan, t) : [];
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
    const e = this.editor, s = e ? Sf(e.centralLinks[t] ?? []) : null;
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
    return m`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" aria-label=${l("Jump to")} style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        <div class="ctxhead">${l("Jump to")}</div>
        ${t.entries.map(
      (s) => m`<button role="menuitem" class=${s.current ? "cur" : ""} @click=${() => void this.jumpTo(s)}>${s.label}</button>`
    )}
      </div>`;
  }
  /** Warnings of the open plan (server list, saved plans only) assigned to their blocks. */
  planWarnings() {
    const t = this.editor, e = t && !this.typeEdit ? this.plans.find((s) => s.id === t.model.plan.id) : void 0;
    return t && e ? nk(t.model.plan, e.warnings ?? []) : [];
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
    return m`<div class="ctxback" @pointerdown=${s} @contextmenu=${s}></div>
      <div class="ctxmenu warnmenu" role="menu" aria-label=${l("Warnings of this plan")} style="left:${i}px;top:${t.y}px"
        @keydown=${(o) => o.key === "Escape" && s(o)}>
        <div class="ctxhead">${l("Warnings of this plan")}</div>
        ${e.map(
      (o) => m`<button role="menuitem" ?disabled=${!o.block} @click=${() => this.showWarning(o)}>${ae(o.text)}</button>`
    )}
      </div>`;
  }
  setEditor(t) {
    var s;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (s = this.unsub) == null || s.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new If(t.model.plan.id, localStorage));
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
    this.setEditor(new Es(e, Qs(this.catalog))), this.warnCtx = null, this.notify(""), this.api.listPlans().then((o) => this.plans = o).catch(() => {
    }), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new Es(t, Qs(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(Sh(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([ok(t, this.blockTypes)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = lk(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const i = await e.text(), o = ck(i, this.plans.map((h) => h.id)), a = ak(i), r = await this.importTypes(o, a), c = Ic(o.blocks, a), d = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
      const c = s.get(r.id), d = this.blockTypes.find((h) => h.id.startsWith(`${r.id}_`) && /^\d+$/.test(h.id.slice(r.id.length + 1)) && _h(h, r));
      if (!c) a.push(r);
      else {
        if (_h(c, r)) continue;
        if (d) o.set(r.id, d.id);
        else {
          const h = $l(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: h })
          ) && (i.add(h), o.set(r.id, h), a.push(r));
        }
      }
    }
    rk(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, s = Vh(e, l("New plan"));
    t && (s.group = t), this.setEditor(new Es(s, Qs(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), s = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = s.rev, t.model.plan.enabled = s.enabled, vg(t.model.plan, s.plan), t.history.markSaved();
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
        const i = new Es(s.plan, Qs(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: s, editor: i, changes: C$(s.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new Es(o.plan, Qs(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (s = this.editor) == null || s.history.markSaved(), await this.refresh(), this.setEditor(new Es(i.plan, Qs(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
      } catch (i) {
        this.fail(i);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return m`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${Qo(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${N$(t.changes)}</span>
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
    this.setEditor(new Es(Iu(e), Qs(this.catalog))), this.typeEdit = e;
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
    const { type: s, problems: i } = W$(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(s, e.rev);
      } catch (c) {
        if (!(c instanceof Hn) || c.code !== "type_impact" || !c.impact) throw c;
        const d = V$(c.impact, (p) => this.planName(p)), h = `${l("This change breaks:")}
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
    const { type: i, problems: o } = Bd(s.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = F$(s.model, t, i);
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
      const i = await this.api.getPlan(s), o = Lm(i, t.filter((a) => a.plan_id === s));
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
    const s = new ga(), i = {};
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
    const t = Cv(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var h, p;
    const s = new Or(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? Av(this.simStart, this.planRunning(t)) : "fresh", r = Ja(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, d = (u) => {
      var v, g, b, $;
      const f = (v = s.info) == null ? void 0 : v.error, x = ((g = s.info) == null ? void 0 : g.block_errors) ?? 0;
      if (s.apply(u), this.sim !== s) return;
      this.liveVersion = s.version, this.requestUpdate();
      const y = (b = s.info) == null ? void 0 : b.last_block_error;
      u.ended ? (this.stopLive(), this.notify(u.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : ($ = s.info) != null && $.error && !f ? this.notify(`${l("Simulation stopped with an error")}: ${ae(s.info.error)}`, "error") : !x && y && this.notify(pl(y), "error");
    };
    try {
      let u;
      try {
        u = await this.api.subscribeSim(c, d);
      } catch (x) {
        if (!(x instanceof Hn && x.code === "too_many_sessions" && o && this.sim === o)) throw x;
        if ((h = this.simUnsub) == null || h.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        u = await this.api.subscribeSim(c, d);
      }
      const f = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || f) return u();
      (p = this.simUnsub) == null || p.call(this), this.simUnsub = u, this.sim = s, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const x = this.sim;
        x && _v(x, document.visibilityState === "visible") && this.api.simControl(x.session, { action: "keepalive" }).catch(() => {
        });
      }, Sv), this.live = s.live, this.drill = [], this.liveVersion = s.version, s.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: s.missing.join(", ") }), "error");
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
    const i = this.editor, o = i ? In(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? Ja(i.model.plan, t) : "";
    return m`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${s}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => m`<option value=${r.name} title=${Au(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, s = this.sim;
    if (!(!e || !(s != null && s.session)))
      try {
        const i = await this.api.simScenario(s.session);
        if (this.editor !== e) return;
        e.setScenarios(M$(In(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(S$(In(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(Er(t.model.plan)), s = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${pv(a)}`)];
    return m`<button class=${s ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${s ? ` (${s})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), s = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...s.map(([o, a]) => `${o}: ${ud(a)}`)].join(`
`);
    return m`${e.length ? m`<span class="chip warn" title=${l("Click an input to set its value")}>${lt("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${s.length ? m`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: s.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? m`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: Tr(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), s = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), i = e && this.simStart.states === "live";
    return m`<select title=${e ? s : `${s}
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
    return m`<div class="sim-bar">
      ${e.playing ? m`<button title=${l("Pause")} ?disabled=${s} @click=${() => this.simControl({ action: "pause" })}>${lt("pause", 14)}</button>` : m`<button title=${l("Play")} ?disabled=${s} @click=${() => this.simControl({ action: "play" })}>${lt("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${s} @click=${() => this.simControl({ action: "step" })}>${lt("step", 14)}</button>
      <span class="sep"></span>
      ${vv.map(
      (i) => m`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${xv.map(
      (i) => m`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${s || !wv(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${Tr(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? m`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${$v(e)}</span>` : ""}
      ${e.slow ? m`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? m`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? m`<span class="chip warn" title=${ae(e.error)}>${lt("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? m`<span class="chip warn" title=${i.title}>${lt("warning", 12)} ${i.label}</span>` : "")(Mv(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? m`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Ua(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? m`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Ua(Date.now() / 1e3 - qn)} max=${Ua(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? m`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${Ev(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${lt("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const s = this.editor;
    if (!s) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = hd.find((d) => d.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const d = s.model.plan, h = Ja(d, this.btScenario), p = await this.api.replay({ plan: d, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...h ? { scenario: h } : {} });
      if (this.backtest !== r || this.editor !== s) return;
      const u = r.keys.length ? r.keys.filter((x) => x in p.series) : Yb(d, p);
      this.backtest = { ...r, loading: !1, result: p, keys: u, live: pd(p, o) }, this.liveVersion++;
      const f = kv(p);
      p.error ? this.notify(`${l("Backtest stopped with an error")}: ${ae(p.error)}`, "error") : p.truncated && p.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(p.t_end), s: this.btLimit }), "error") : f && this.notify(f, "error");
    } catch (d) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(d);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: pd(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, s) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = Zb(o.model.plan, t, e, s);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!ou(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: Qb(i.keys, a) };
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
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) s.push(`${a}: ${ud(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${ev(e, a)}`).join(" · ");
    return m`<div class="trend">
      <div class="trend-bar">
        ${hd.map(
      (a) => m`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${lt("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${iu.map((a) => m`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? m`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? m`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${s.length ? m`<span class="chip warn" title=${s.join(`
`)}>${lt("warning", 12)} ${s.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(a) => this.setCursor(a.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var h;
    const e = ((h = this.drill.at(-1)) == null ? void 0 : h.editor) ?? this.editor, s = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !s || !ce(s.type)) return;
    const i = this.blockTypes.find((p) => Fs(p.id) === s.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: s.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((p) => p.to[0] === t).map((p) => p.to[1])), { plan: r, fed: c } = U$(i, s, a), d = new Es(r, new Map(this.editor.model.catalog));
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
    const i = t.editor.model.plan.blocks.filter((a) => ce(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => Fs(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = Bb(e, t.id, i);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return m`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, s) => m`<span>›</span>${s === this.drill.length - 1 ? m`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : m`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, s + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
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
          const d = await this.api.simSet(a.session, Ov((o = i.model.block(t)) == null ? void 0 : o.type, t, e, s));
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
    const s = or(e.model.plan), i = s.find((a) => a.id === t) ?? s.find((a) => a.id === e.singleBlock) ?? s[0];
    if (!i) return this.notify(l("This plan has no BLINDS block"), "error");
    const o = this.plans.some((a) => a.id === e.model.plan.id) && !e.history.dirty;
    this.dialog = { kind: "blindsDemo", id: i.id, plan: structuredClone(e.model.plan), saved: o };
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var c, d, h, p, u, f, x, y, v;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return m`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((c = this.revView) == null ? void 0 : c.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(g) => void this.showRevision(g.detail.rev)}
        @restore=${(g) => void this.restoreRevision(g.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "blindsDemo")
      return m`<yaac-blind-demo .api=${this.api} .plan=${e.plan} .blindsId=${e.id} .catalog=${t.model.catalog}
        .site=${Nh(this.hass)} ?saved=${e.saved} @close=${() => this.closeDialog()}></yaac-blind-demo>`;
    if (e.kind === "refRename")
      return m`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const b = g.detail.map(($) => ({ plan_id: $.plan_id, block_id: $.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, b), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return m`<yaac-signal-dialog .inputs=${rv(t.model.plan, t.model.catalog)} .signals=${Er(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.applySignals(g.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return m`<yaac-scenario-dialog .scenarios=${In(t.model.plan)} ?canSave=${!!((d = this.sim) != null && d.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(g) => void this.saveScenario(g.detail.name)}
        @delete=${(g) => this.deleteScenario(g.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return m`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((g) => g.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((g) => g.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const { sheetsOn: b, ...$ } = g.detail;
        t.setPlanSettings($), t.setSheetsOn(b), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const g = t.model.block(e.frame), b = ((g == null ? void 0 : g.comment) ?? "").split(/\r?\n/)[0].trim();
      return m`<yaac-type-dialog mode="area" .typeName=${b} .taken=${this.blockTypes.map(($) => $.id)}
        .problems=${($) => Bd(t.model, e.frame, $).problems}
        @close=${() => this.closeDialog()}
        @apply=${($) => this.saveAreaAsType(e.frame, $.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const g = this.blockTypes.find((b) => b.id === e.id);
      return g ? m`<yaac-type-dialog mode="edit" .typeId=${g.id} .typeName=${g.name} .desc=${g.desc ?? ""}
        .usedBy=${[...(((h = g.used_by) == null ? void 0 : h.plans) ?? []).map((b) => this.planName(b)), ...((p = g.used_by) == null ? void 0 : p.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(b) => this.setTypeMeta(g.id, b.detail)}></yaac-type-dialog>` : "";
    }
    const s = t.model.block(e.id), i = s && Q(t.model.catalog, s);
    if (!s || !i) return "";
    const o = new Set(t.model.plan.wires.filter((g) => g.to[0] === s.id).map((g) => g.to[1])), a = {}, r = {};
    if (this.live) {
      for (const g of t.model.plan.wires.filter((b) => b.to[0] === s.id)) {
        const b = this.live.value(g.from[0], g.from[1]);
        typeof b == "number" && (a[g.to[1]] = b);
      }
      for (const g of Object.keys(i.outputs)) r[g] = this.live.value(s.id, g);
    } else if (this.hass)
      for (const g of o) {
        const b = Pk(t.model.plan, s.id, g, this.hass.states);
        b !== void 0 && (a[g] = b);
      }
    return m`<yaac-block-dialog .block=${s} .planId=${t.model.plan.id} .centralLoad=${(g, b, $) => this.api.centralCandidates(g, b, $)} .calendarApi=${this.api} .planLoad=${(g) => this.api.getPlan(g)} .sceneClearLearned=${this.live ? (g, b) => this.api.sceneClearLearned(t.model.plan.id, s.id, g, b) : void 0} .quickTitles=${px(t.model.plan)} .refNames=${i.category === "jump" ? _g(t.model.plan) : Im(t.refs)} .entry=${i} .wired=${o} .states=${((u = this.hass) == null ? void 0 : u.states) ?? {}} .baseUrl=${((x = (f = this.hass) == null ? void 0 : f.hassUrl) == null ? void 0 : x.call(f, "")) ?? ""} .liveInputs=${a} .liveOutputs=${r} .site=${Nh(this.hass)} .cfgSchema=${i.cfg ? (v = (y = t.model.catalog.get("CFG")) == null ? void 0 : y.schemas) == null ? void 0 : v[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(g) => this.api.codeCheck(g)}
      .idError=${this.live ? void 0 : (g) => Ap(t.model, s.id, g)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @central-jump=${(g) => void this.jumpCentralTarget(g.detail)}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(qs.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(g) => {
      var S;
      const b = String(s.params.name ?? ""), $ = String(((S = g.detail.params) == null ? void 0 : S.name) ?? b), O = $ !== b ? Nm(t.refs, t.model.plan, s.id, b) : [];
      if (O.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: g.detail, from: b, to: $, links: O };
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
      return m`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = !!this.navFilter.trim(), r = Mk(Tm(i), this.navFilter, le, (f) => (f.id === s ? e.model.plan.name : f.name) || f.id), c = (f) => !a || zn(f).includes(zn(this.navFilter.trim())), d = this.blockTypes.filter((f) => c(f.name || f.id)), h = this.deleted.filter((f) => c(f.name)), p = i.find((f) => f.id === this.dragPlan), u = (f) => ({
      kind: "plan",
      plan: f,
      current: f.id === s,
      saved: this.plans.some((x) => x.id === f.id),
      online: o
    });
    return m`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(f) => this.openNavMenu(f, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? m`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : m`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${lt("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        type="search" placeholder=${l("Search plans")} .value=${this.navFilter}
        @input=${(f) => this.navFilter = f.target.value}
        @keydown=${(f) => {
      f.key === "Escape" && this.navFilter && (f.stopPropagation(), this.navFilter = "");
    }} /></label>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${a && !r.tree.length && !d.length && !h.length ? m`<div class="navnone">${l("No plans found")}</div>` : ""}
      ${r.tree.map(
      (f) => {
        var x;
        return Bf(a, m`<details open class=${this.dropGroup === f.group ? "drop" : ""}
            @dragover=${(y) => {
          !p || Ah(p, f.group) === null || (y.preventDefault(), y.dataTransfer.dropEffect = "move", this.dropGroup = f.group);
        }}
            @dragleave=${(y) => {
          !y.currentTarget.contains(y.relatedTarget) && this.dropGroup === f.group && (this.dropGroup = "");
        }}
            @drop=${(y) => {
          y.preventDefault(), this.dropOnGroup(f.group);
        }}>
          <summary @contextmenu=${(y) => this.openNavMenu(y, { kind: "group", group: f.group })}>${((x = this.renaming) == null ? void 0 : x.kind) === "group" && this.renaming.key === f.group ? this.renameInput(f.group, (y) => this.renameGroup(f.group, y)) : l(f.group)}</summary>
          ${f.plans.map((y) => {
          var w;
          const v = y.id === s, g = r.sheets.get(y.id), b = (v ? e.sheets : le(y)).filter((S) => !g || g.has(S.id)), $ = (v ? e.model.plan.name : y.name) || y.id, O = ((w = this.renaming) == null ? void 0 : w.kind) === "plan" && this.renaming.key === y.id;
          return m`<div class="plan ${v ? "on" : ""} ${this.dragPlan === y.id ? "dragging" : ""}" title=${xo(y) || l(cr[y.status] ?? y.status)}
                draggable=${O || t ? "false" : "true"}
                @dragstart=${(S) => {
            S.dataTransfer.setData("application/x-yaac-plan", y.id), S.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = y.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !v && !O && this.open(y.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: y.id }}
                @contextmenu=${(S) => this.openNavMenu(S, u(y))}>
                <span class="led ${y.status}"></span>${O ? this.renameInput($, (S) => this.renamePlan(y.id, S)) : $}</div>
              ${b.length > 1 || v || g ? b.map(
            (S) => m`<div class="sheet ${v && e.sheet === S.id ? "on" : ""} ${cs(S) ? "" : "off"}"
                      title=${cs(S) ? S.name : `${S.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(A) => this.openNavMenu(A, v ? this.sheetTarget(e, S) : u(y))}
                      @click=${() => this.gotoSheet(y.id, S.id)}>${S.name}${cs(S) ? "" : m`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`);
      }
    )}
      ${d.length ? m`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${d.map((f) => {
      var v, g;
      const x = ((v = this.typeEdit) == null ? void 0 : v.id) === f.id, y = ((g = f.used_by) == null ? void 0 : g.plans.length) ?? 0;
      return m`<div class="plan ${x ? "on" : ""}" title=${`${f.desc || f.id}
${y === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: y })}`}
                @click=${() => !x && this.openType(f.id)}
                @contextmenu=${(b) => this.openNavMenu(b, { kind: "type", type: f, current: x })}>
                <span class="led type"></span>${f.name || f.id}</div>`;
    })}</details>` : ""}
      ${h.length ? m`<details class="deleted">
            <summary>${l("Deleted plans")} (${h.length})</summary>
            ${h.map(
      (f) => m`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: f.rev, time: Qo(f.archived) })}${f.by ? ` (${f.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(f)}><span class="led"></span>${f.name}</div>`
    )}</details>` : ""}
      ${p ? m`<div class="newgroup ${this.dropGroup === bi ? "drop" : ""}"
            @dragover=${(f) => {
      f.preventDefault(), this.dropGroup = bi;
    }}
            @dragleave=${() => this.dropGroup === bi && (this.dropGroup = "")}
            @drop=${(f) => {
      f.preventDefault(), this.dropOnGroup(bi);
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
    return m`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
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
    const s = Ch(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + s > this.viewBottom() - 8 ? Math.max(8, t.clientY - s) : t.clientY;
    this.navCtx = { x: i, y: o, target: e };
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.navCtx = null;
    };
    return m`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${Ch(t.target).map(
      (s) => s ? m`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${l(s.label)}</button>` : m`<hr />`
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
      t === "new" ? this.newPlan(e.kind === "group" ? No(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(Sh(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const s = kk(this.plans, t, e), i = this.editor;
    try {
      for (const o of s) await this.setMeta(o, { group: No(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && pa(i.model.plan) === t && i.setPlanSettings({ group: No(e) }), await this.refresh();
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
    if (t === bi) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = Ah(s, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: s.name || e, group: l(i || us) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? pk(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, s = t.model.plan.id, i = this.logSeen[s] ?? 0, o = uk(e, i), a = fk(o ? e.filter((d) => d.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return m`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${lt(o ? "warning" : "list")}
        ${o ? m`<span class="n"><span>${o}</span></span>` : e.length ? m`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? m`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? m`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : m`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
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
    const t = this.evFilter, e = this.tail.entries, { plans: s, entities: i } = bk(e), o = new Map(this.plans.map((p) => [p.id, p.name || p.id])), a = (p) => o.get(p) ?? p, r = gk(e, t), c = 300, d = (p) => this.evFilter = { ...t, ...p }, h = (p) => p.target.value;
    return m`<div class="evfilter">
        <select title=${l("Plan")} @change=${(p) => d({ plan: h(p) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${s.map((p) => m`<option value=${p} ?selected=${t.plan === p}>${a(p)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(p) => d({ entity: h(p) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${i.map((p) => m`<option value=${p} ?selected=${t.entity === p}>${p}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(p) => d({ kinds: h(p) ? [h(p)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${mk.map((p) => m`<option value=${p} ?selected=${t.kinds[0] === p}>${Eh(p)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((p) => this.renderEvent(p, a))}
      ${r.length > c ? m`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const s = xk(t), i = Th(t);
    return m`<div class="logitem ${s}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${s}">${Eh(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? m`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${wk(t)}${t.trigger ? m`<span class="trg"> ← ${$k(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const s = (i) => {
      const o = [];
      let a = tf(i.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const d of i.entities) {
          const h = a.indexOf(d);
          h >= 0 && (r < 0 || h < r) && ([r, c] = [h, d]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), m`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
    };
    return m`${t.map(
      (i) => m`<div class="logitem ${i.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(i)}>
          <div class="meta"><span class="lvl ${i.entry.level.toUpperCase()}">${i.entry.level}</span>
            <span>${this.when(i.entry.timestamp)}</span>${(i.entry.count ?? 1) > 1 ? m`<span>${l("{n}×", { n: i.entry.count ?? 1 })}</span>` : ""}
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
    const e = Th(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const s = this.editor, i = e.block && (s == null ? void 0 : s.model.plan.id) === e.plan ? s.model.block(e.block) : void 0;
    !s || !i || (s.setSheet(Ft(s.model.plan, i)), s.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const i = Ft(e.model.plan, s);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Ft(e.model.plan, r) === i;
    })), (o = this.canvas) == null || o.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  /** Store the open plan and sheet (saved plans only) for the next page load. */
  rememberPlan() {
    const t = this.editor;
    if (!t || !this.plans.some((s) => s.id === t.model.plan.id)) return;
    const e = Ck(t.model.plan.id, t.sheet);
    localStorage.getItem(rr) !== e && localStorage.setItem(rr, e);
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
    for (const a of t.model.plan.blocks) s.set(Ft(t.model.plan, a), (s.get(Ft(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return m`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = Em(t.model.plan, a.id, t.sheet === a.id, i), d = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return m`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${cs(a) ? "" : "off"}"
          title=${cs(a) ? d : `${d}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(h) => o && this.openNavMenu(h, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${cs(a) ? "" : m`<span class="offb">${l("off")}</span>`}<span class="n">${s.get(a.id) ?? 0}</span>
          ${c.move ? m`<span class="tb" title=${l("Move left")} @click=${(h) => this.sheetOp(h, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(h) => this.sheetOp(h, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? m`<span class="tb del" title=${l("Delete empty sheet")} @click=${(h) => this.sheetOp(h, () => {
        const p = t.removeSheet(a.id);
        p && this.notify(p, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${i ? m`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${i && t.selection.size && t.sheets.length > 1 ? m`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r ? t.crossingCount(r) : 0;
      if (c && !confirm(l("{n} wire(s) would connect sheets. Replace them with jump marks?", { n: c }))) return;
      const d = r && t.moveSelectionToSheet(r, c > 0);
      d && this.notify(d, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => m`<option value=${a.id}>${a.name}</option>`)}
          </select>` : ""}
      ${this.renderLoad(t)}
    </div>`;
  }
  /** Compute load of the open plan and of all plans, right-aligned in the tab bar. */
  renderLoad(t) {
    var r;
    const e = t.model.plan.id, s = t === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim, i = ((r = this.live) == null ? void 0 : r.load) ?? null, o = this.loadPoller.report, a = jw(o, e, s, i);
    return !a || !o ? "" : m`<span class="loadbar ${a.level}" title=${zw(o, e, s, i)}>
      ${a.plan === null ? "" : m`<span class="lp"><span class="lbl">${l("Plan")}</span> ${a.plan}</span>`}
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
      empty: !s.blocks.some((i) => Ft(s, i) === e.id),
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
    return !e || cs(e) ? "" : m`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof Hn)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.code === "empty_plan" ? l("Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.") : t.errors.length && t.message !== t.errors.join("; ") ? `${ae(t.message)}: ${t.errors.map(ae).join("; ")}` : t.errors.length === 1 ? ae(t.errors[0]) : ae(t.message);
    this.notify(e, "error");
  }
  render() {
    var f, x, y, v, g, b, $, O;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((w) => w.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((f = this.live) == null ? void 0 : f.forces.size) ?? 0, r = [...(((x = this.live) == null ? void 0 : x.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([w, S]) => `${w} = ${S}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", d = this.layout.size === "phone", h = this.layout.size !== "full", p = this.layout.drawers, u = m`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${lt("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? m`<span class="dirty"></span>` : ""}
        </button>`;
    return m`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${p ? m`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${lt("list", 20)}</button>` : ""}
        <button class="brand ${(y = this.toolMenu) != null && y.brand ? "on" : ""}" title=${l("Simulation and backtest")} aria-haspopup="menu" @click=${(w) => this.openBrandMenu(w)}><span class="logo">${lt("logo", 18)}</span><span>YAAC<span class="version">${Ak}</span></span></button>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(w) => this.open(w.target.value)}>
            ${this.plans.map(
      (w) => m`<option value=${w.id} ?selected=${w.id === e}>${(w.id === e ? t.model.plan.name : w.name) || w.id}</option>`
    )}
            ${t && !s ? m`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${h ? m`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(w) => this.openToolMenu(w)}>${lt("more", 20)}</button>` : m`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${lt("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${lt("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${lt("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${lt("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${lt("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${lt("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!s || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${lt("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${lt("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${lt("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${lt("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${lt("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${lt("snippet")}</button>
          ${t && !this.typeEdit && or(t.model.plan).length ? m`<button title=${l("Blinds demo: a simulated day of the blind automation")} ?disabled=${o}
                @click=${() => this.openBlindsDemo(null)}>${lt("sun")}<span class="label">${l("Blinds demo")}</span></button>` : ""}
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${lt("trash")}
          </button>
        </div>`}
        ${d ? m`${u}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${lt("edit")}<span class="label">Edit</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" aria-pressed=${this.live && !this.sim ? "true" : "false"} ?disabled=${!t || !s}
            title=${s ? gd(!!this.live, !!this.sim) === "stop" ? l("Back to edit mode") : l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => {
      gd(!!this.live, !!this.sim) === "stop" ? (this.closeRevision(), this.stopLive()) : this.goOnline();
    }}>${lt("play")}<span class="label">Online</span></button>
        </div>
        ${s && !this.typeEdit ? m`<button title=${s.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? m`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? m`${this.typeEdit ? m`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((v = this.typeEdit.used_by) == null ? void 0 : v.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((g = this.typeEdit.used_by) == null ? void 0 : g.plans.length) ?? 0 })}</span>` : m`<span class="chip status ${i}" title=${xo(s)}
                    @click=${() => d && this.notify(`${l(cr[i] ?? i)}${xo(s) ? ` – ${xo(s)}` : ""}`)}><span class="led"></span><span class="txt">${l(cr[i] ?? i)}</span></span>`}
              ${this.planWarnings().length ? m`<button class="chip warncount ${this.warnCtx ? "on" : ""}" aria-haspopup="menu"
                    title=${l("Plan warnings: click to show the block")}
                    aria-label=${this.planWarnings().length === 1 ? l("1 warning") : l("{n} warnings", { n: this.planWarnings().length })}
                    @click=${(w) => this.openWarnings(w)}>${lt("warning", 14)}<span>${this.planWarnings().length}</span></button>` : ""}
              ${this.codePolicy && !this.codePolicy.code && Ic(t.model.plan.blocks).length ? m`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? m`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${lt(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${p && !o ? m`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${lt("blocks", 20)}</button>` : ""}
        <button class=${this.view === "debug" ? "on" : ""} title=${l("Debug")} aria-pressed=${this.view === "debug" ? "true" : "false"}
          @click=${() => this.setView(this.view === "debug" ? "plans" : "debug")}>${lt("bug", 18)}</button>
        ${h ? "" : m`<button title=${l(Ph[this.themeMode])} @click=${() => this.toggleTheme()}>${lt(c)}</button>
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
        ${this.view === "debug" ? m`<yaac-debug-view .api=${this.api} @yaac-debug-close=${() => this.setView("plans")}></yaac-debug-view>` : m`${p ? "" : this.renderNav()}
        ${o || p && !this.libDrawer ? "" : m`<yaac-library class=${p ? "drawer" : ""} .drawer=${p} .catalog=${this.catalog} .snippets=${this.snippets}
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
          <yaac-canvas .editor=${((b = this.revView) == null ? void 0 : b.editor) ?? (($ = this.drill.at(-1)) == null ? void 0 : $.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((O = this.drill.at(-1)) == null ? void 0 : O.fed) ?? Ik}
            @yaac-snippet-inserted=${(w) => this.snippetInserted(w.detail.name, w.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>`}
        ${p && (this.navDrawer || this.libDrawer && !o) ? m`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${p && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderWarnings()}${this.renderToolMenu()}
        ${this.message ? m`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Ql.styles = [
  Tk,
  It`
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
      .toolbar > button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); }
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
let rt = Ql;
dt([
  D({ attribute: !1 })
], rt.prototype, "hass");
dt([
  D({ type: Boolean, reflect: !0 })
], rt.prototype, "narrow");
dt([
  D({ attribute: !1 })
], rt.prototype, "api");
dt([
  I()
], rt.prototype, "catalog");
dt([
  I()
], rt.prototype, "codePolicy");
dt([
  I()
], rt.prototype, "plans");
dt([
  I()
], rt.prototype, "editor");
dt([
  I()
], rt.prototype, "message");
dt([
  I()
], rt.prototype, "messageKind");
dt([
  I()
], rt.prototype, "dialog");
dt([
  I()
], rt.prototype, "revView");
dt([
  I()
], rt.prototype, "deleted");
dt([
  D({ attribute: !1 })
], rt.prototype, "themeMode");
dt([
  I()
], rt.prototype, "live");
dt([
  I()
], rt.prototype, "liveVersion");
dt([
  I()
], rt.prototype, "backtest");
dt([
  I()
], rt.prototype, "sim");
dt([
  I()
], rt.prototype, "simStart");
dt([
  I()
], rt.prototype, "starting");
dt([
  I()
], rt.prototype, "btLimit");
dt([
  I()
], rt.prototype, "btScenario");
dt([
  I()
], rt.prototype, "view");
dt([
  I()
], rt.prototype, "navOpen");
dt([
  I()
], rt.prototype, "layout");
dt([
  I()
], rt.prototype, "navDrawer");
dt([
  I()
], rt.prototype, "navFilter");
dt([
  I()
], rt.prototype, "libDrawer");
dt([
  I()
], rt.prototype, "toolMenu");
dt([
  I()
], rt.prototype, "locked");
dt([
  I()
], rt.prototype, "dropSheet");
dt([
  I()
], rt.prototype, "navCtx");
dt([
  I()
], rt.prototype, "warnCtx");
dt([
  I()
], rt.prototype, "refCtx");
dt([
  I()
], rt.prototype, "renaming");
dt([
  I()
], rt.prototype, "dragPlan");
dt([
  I()
], rt.prototype, "haLog");
dt([
  I()
], rt.prototype, "logOpen");
dt([
  I()
], rt.prototype, "logTab");
dt([
  I()
], rt.prototype, "evFilter");
dt([
  I()
], rt.prototype, "evVersion");
dt([
  I()
], rt.prototype, "logSeen");
dt([
  I()
], rt.prototype, "dropGroup");
dt([
  I()
], rt.prototype, "snippets");
dt([
  I()
], rt.prototype, "typeEdit");
dt([
  I()
], rt.prototype, "drill");
dt([
  df("yaac-canvas")
], rt.prototype, "canvas");
$t("yaac-panel", rt);
export {
  rt as YaacPanel
};
