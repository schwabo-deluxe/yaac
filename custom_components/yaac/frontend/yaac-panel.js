import { t as l, j as mm, A as _, c as pe, E as Br, w as D, i as Dt, a as It, b as f, e as ce, n as R, r as P, d as $t, l as ym, s as gm, f as Vc, g as er } from "./yaac-i18n-BWMGuptz.js";
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const bm = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function vm(n, t) {
  return (e, s, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(n)) ?? null;
    };
    return bm(e, s, { get() {
      return o(this);
    } });
  };
}
const xm = { text: "", group: "", feature: "", onlyFree: !1, onlyRunning: !1 }, $m = {
  shading: ["move", "position", "auto", "shade_now", "shade_off", "lock", "wind", "frost", "rain"],
  heating: ["offset", "force", "reset"]
}, wm = (n) => n || "shading";
function bo(n) {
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
function km(n) {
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
const xe = (n) => `${n.plan}/${n.block}`;
function vo(n) {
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
    const r = xe(a);
    i.has(r) || (i.add(r), s.push({ plan: a.plan, block: a.block }));
  }
  return s;
}
function Mm(n) {
  return JSON.stringify(n.map((t) => ({ plan: t.plan, block: t.block })));
}
function Sm(n, t) {
  const e = n.map((i) => ({ ...i, key: xe(i), missing: !1 })), s = new Set(e.map((i) => i.key));
  for (const i of t) {
    const o = xe(i);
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
const _l = (n) => n.room || n.plan_name;
function _m(n, t) {
  const e = t.text.toLowerCase().split(/\s+/).filter(Boolean);
  return n.filter((s) => {
    if (s.missing) return !0;
    const i = [s.name, _l(s), s.plan_name, s.sheet_name, s.type, s.block].join(" ").toLowerCase();
    return !(!e.every((o) => i.includes(o)) || t.group && s.group !== t.group || t.feature && !s.features.includes(t.feature) || t.onlyFree && s.also_in.length || t.onlyRunning && s.state !== "ok");
  });
}
const Kc = (n, t) => {
  switch (t) {
    case "room":
      return _l(n);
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
function Em(n, t, e = !1) {
  const s = (i, o) => i.localeCompare(o, void 0, { numeric: !0, sensitivity: "base" });
  return [...n].sort((i, o) => i.missing !== o.missing ? i.missing ? -1 : 1 : s(Kc(i, t), Kc(o, t)) * (e ? -1 : 1) || s(i.name, o.name) || s(i.key, o.key));
}
function Om(n, t, e) {
  const s = n.filter((i) => t.has(i.key) && !i.missing);
  return e.map((i) => ({
    feature: i,
    have: s.filter((o) => o.features.includes(i)).length,
    total: s.length
  }));
}
function Gc(n, t, e) {
  const s = new Set(t.filter((o) => !o.missing).map((o) => o.key)), i = n.filter((o) => !s.has(xe(o)));
  return e ? [...i, ...t.filter((o) => !o.missing).map((o) => ({ plan: o.plan, block: o.block }))] : i;
}
function Tm(n, t) {
  return n.some((s) => xe(s) === t.key) ? n.filter((s) => xe(s) !== t.key) : [...n, { plan: t.plan, block: t.block }];
}
function Cm(n, t) {
  const e = new Set(n.map(xe)), s = t.filter((a) => !a.missing), i = s.filter((a) => !e.has(a.key)), o = new Set(s.filter((a) => e.has(a.key)).map((a) => a.key));
  return [...n.filter((a) => !o.has(xe(a))), ...i.map((a) => ({ plan: a.plan, block: a.block }))];
}
function Am(n, t) {
  const e = new Set(t.filter((s) => s.missing).map((s) => s.key));
  return n.filter((s) => !e.has(xe(s)));
}
function qc(n, t) {
  const e = new Set(n.map(xe)), s = new Set(t.map(xe));
  return { added: t.filter((i) => !e.has(xe(i))), removed: n.filter((i) => !s.has(xe(i))) };
}
function Nm(n) {
  return [...new Set(n.map((t) => t.group).filter(Boolean))].sort((t, e) => t.localeCompare(e));
}
function Pm(n) {
  return n.map((t) => {
    const e = Object.entries(t.states).filter(([, i]) => i).map(([i]) => Rm(i)), s = t.running ? e.length ? e.join(", ") : l("no state active") : l("not running");
    return `${t.name}: ${s}`;
  });
}
function Lm(n) {
  const t = n.find((e) => e.running) ?? n[0];
  return t ? { plan: t.plan, block: t.block, sheet: t.sheet, name: t.name } : null;
}
const Im = (n) => n.some((t) => t.running && Object.values(t.states).some(Boolean));
function Rm(n) {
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
const Xc = "yaac-undo:", jm = 720 * 3600 * 1e3, Dm = 6e5, zm = 20, Bm = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), oa = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
function Ui(n) {
  return Array.isArray(n) ? `[${n.map(Ui).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Ui(n[t])}`).join(",")}}` : JSON.stringify(n);
}
function Fm(n) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < n.length; s++) {
    const i = n.charCodeAt(s);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function Fr(n) {
  return Object.fromEntries(Object.entries(n).filter(([t]) => !Bm.has(t)));
}
function Eu(n) {
  const t = Object.fromEntries(n.blocks.map((s) => [s.id, s])), e = Object.fromEntries(n.wires.map((s) => [oa(s), s]));
  return Fm(Ui({ f: Fr(n), b: t, w: e }));
}
function sr(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)])) {
    const i = n[s] === void 0 ? null : n[s], o = t[s] === void 0 ? null : t[s];
    Ui(i) !== Ui(o) && (e[s] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Hm(n, t) {
  const e = {}, s = sr(Object.fromEntries(n.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = sr(Object.fromEntries(n.wires.map((a) => [oa(a), a])), Object.fromEntries(t.wires.map((a) => [oa(a), a]))), o = sr(Fr(n), Fr(t));
  return s && (e.b = s), i && (e.w = i), o && (e.f = o), e;
}
function Jc(n, t, e) {
  const s = (o, a, r) => {
    for (const [c, d] of Object.entries(r ?? {})) {
      const h = d[e], u = o.findIndex((p) => a(p) === c);
      if (!h)
        u >= 0 && o.splice(u, 1);
      else if (u >= 0) {
        const p = o[u];
        for (const m of Object.keys(p)) delete p[m];
        Object.assign(p, structuredClone(h));
      } else o.push(structuredClone(h));
    }
  };
  s(n.blocks, (o) => o.id, t.b), s(n.wires, oa, t.w);
  const i = n;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class Wm {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Jc(t.plan, this.step.d, 1);
  }
  undo(t) {
    Jc(t.plan, this.step.d, 0);
  }
}
class Um {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Xc + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((i) => i.h).lastIndexOf(Eu(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let i = t.filter((r) => s - r.t < jm).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > Dm; ) {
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
  prune(t = zm) {
    var s;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(Xc)) || o === this.key))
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
const Vm = { CHILD: 2 }, El = (n) => (...t) => ({ _$litDirective$: n, values: t });
let Ol = class {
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
const { I: Km } = mm, Yc = (n) => n, Zc = () => document.createComment(""), Mi = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(Zc(), i), r = s.insertBefore(Zc(), i);
    e = new Km(a, r, n, n.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== n;
    if (c) {
      let d;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (d = n._$AU) !== r._$AU && e._$AP(d);
    }
    if (a !== i || c) {
      let d = e._$AA;
      for (; d !== a; ) {
        const h = Yc(d).nextSibling;
        Yc(s).insertBefore(d, i), d = h;
      }
    }
  }
  return e;
}, dn = (n, t, e = n) => (n._$AI(t, e), n), Gm = {}, Ou = (n, t = Gm) => n._$AH = t, qm = (n) => n._$AH, nr = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Xm = El(class extends Ol {
  constructor() {
    super(...arguments), this.key = _;
  }
  render(n, t) {
    return this.key = n, t;
  }
  update(n, [t, e]) {
    return t !== this.key && (Ou(n), this.key = t), e;
  }
});
let Vi = null, Ki = null, Qc = null;
const Jm = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Ym = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Zm(n) {
  const t = new n.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Jm.test(e),
    construct: (e) => Ym.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return n.CORE_SCHEMA.extend({ implicit: [t] });
}
function Qm() {
  return Qc ?? (Qc = import("./yaac-js-yaml-D_GngZ8w.js").then((n) => ty(n.default ?? n))), Qc;
}
function ty(n) {
  Vi = n, Ki = n && Zm(n);
}
function Hr(n) {
  return typeof n == "number" ? Number.isFinite(n) : Array.isArray(n) ? n.every(Hr) : n && typeof n == "object" ? Object.values(n).every(Hr) : !0;
}
function us(n) {
  const t = n.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Vi || !Ki) return { ok: !1 };
  }
  try {
    const e = Vi.load(t, { schema: Ki });
    return e !== null && typeof e == "object" && Hr(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Si(n) {
  return Vi && Ki && n && typeof n == "object" && !Array.isArray(n) && Object.keys(n).length ? Vi.dump(n, { flowLevel: 1, lineWidth: -1, schema: Ki }).trimEnd() : JSON.stringify(n);
}
const td = "LIGHT_SCENE_MGR", Tl = ["base", "auto", "manual", "time"], Cl = ["present", "sleep", "guests", "away", "vacation"], ed = 15, aa = { manual: 50, auto: 20, time: 10 }, ey = 1e3, sy = 2e4, Al = 20, ny = Object.fromEntries(Cl.map((n) => [n, 0])), $s = (n) => typeof n == "object" && n !== null && !Array.isArray(n), qt = (n) => typeof n == "number" && Number.isFinite(n), qs = (n) => structuredClone(n), gt = (n) => !!n && Array.isArray(n.curve);
function Tu(n, t) {
  const e = typeof n == "string" ? ra(n) : n, s = typeof t == "string" ? ra(t) : t;
  return e === void 0 || e === "" || typeof n == "string" && !n.trim() ? { scenes: [], auto_scene: sd(s) } : !Array.isArray(e) || !e.every($s) || s !== void 0 && s !== "" && !$s(s) ? null : { scenes: e.map((o) => {
    const a = qs(o);
    return $s(a.lamps) || (a.lamps = {}), a;
  }), auto_scene: sd(s) };
}
function sd(n) {
  const t = { ...ny };
  if ($s(n))
    for (const [e, s] of Object.entries(n)) typeof s == "number" && Number.isInteger(s) && (t[e] = s);
  return t;
}
function ra(n) {
  if (!n.trim()) return;
  const t = us(n);
  return t.ok ? t.value : null;
}
function Wr(n) {
  return JSON.stringify(n.scenes);
}
function Ur(n) {
  return JSON.stringify(n.auto_scene);
}
function nd(n, t) {
  const e = n.lamps[t];
  return e ? gt(e) ? "curve" : e.bri === 0 ? "off" : "level" : "none";
}
const iy = { bri: 60, ct: 2700 }, oy = [
  { t: 0, bri: 60, ct: 2700 },
  { t: 60, bri: 10, ct: 2e3 }
], le = (n, t, e) => {
  const s = qs(n), i = s.scenes.find((o) => o.id === t);
  return i && e(i), s;
};
function Vr(n, t, e, s) {
  return le(n, t, (i) => {
    const o = i.lamps[e];
    if (s === "none")
      delete i.lamps[e];
    else if (s === "off") {
      const a = o && !gt(o) ? o.down_s : void 0, r = a === void 0 ? { bri: 0 } : { bri: 0, down_s: a };
      o && !gt(o) && o.yield === !0 && (r.yield = !0), i.lamps[e] = r;
    } else if (i.kind === "time" || s === "curve")
      i.lamps[e] = gt(o) ? o : { curve: qs(oy) };
    else if (o && !gt(o) && o.bri > 0)
      i.lamps[e] = o;
    else {
      const a = { ...qs(iy) };
      o && !gt(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s), o.yield === !0 && (a.yield = !0)), i.lamps[e] = a;
    }
  });
}
const io = (n, t) => {
  const e = n.lamps[t];
  return e && !gt(e) ? e : null;
}, oo = (n, t, e) => Math.min(e, Math.max(t, n));
function id(n, t, e, s) {
  return le(n, t, (i) => {
    const o = io(i, e);
    o && qt(s) && (o.bri = Math.round(oo(s, 0, 100)));
  });
}
function ay(n) {
  if (!n) return "none";
  const t = gt(n) ? n.curve[0] ?? {} : n;
  return t.ct !== void 0 ? "ct" : t.hs !== void 0 ? "hs" : t.rgb !== void 0 ? "rgb" : "none";
}
function ry(n, t, e, s) {
  return le(n, t, (i) => {
    const o = io(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, s === "ct" ? o.ct = 2700 : s === "hs" ? o.hs = [30, 60] : s === "rgb" && (o.rgb = [255, 255, 255]));
  });
}
function _i(n, t, e, s) {
  return le(n, t, (i) => {
    const o = io(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, Object.assign(o, s));
  });
}
function ly(n, t, e, s, i) {
  return le(n, t, (o) => {
    const a = io(o, e);
    a && (i === null || !Number.isFinite(i) ? delete a[s] : a[s] = Math.max(0, i));
  });
}
function cy(n, t, e, s) {
  return le(n, t, (i) => {
    const o = io(i, e);
    o && (s ? o.yield = !0 : delete o.yield);
  });
}
function dy(n) {
  return n.curve.map((t) => `${t.t}:${t.bri ?? "now"}`).join("; ");
}
function hy(n, t) {
  const e = [];
  for (const s of t.split(";").map((i) => i.trim()).filter(Boolean)) {
    const i = s.indexOf(":"), o = Number(s.slice(0, i).trim().replace(",", ".")), a = s.slice(i + 1).trim(), r = Number(a.replace(",", "."));
    if (i >= 0 && Number.isFinite(o) && a.toLowerCase() === "now") {
      e.push({ t: o, bri: null });
      continue;
    }
    if (i < 0 || !Number.isFinite(o) || !Number.isFinite(r)) return n;
    e.push({ t: o, bri: Math.round(oo(r, 0, 100)) });
  }
  return e.length < 2 || e.length > Al ? n : (e.sort((s, i) => s.t - i.t), e.forEach((s, i) => {
    s.bri === null && i > 0 && (s.bri = 50);
    const o = n.curve.find((a) => a.t === s.t) ?? n.curve[i];
    s.bri !== null && ((o == null ? void 0 : o.ct) !== void 0 ? s.ct = o.ct : (o == null ? void 0 : o.hs) !== void 0 ? s.hs = [...o.hs] : (o == null ? void 0 : o.rgb) !== void 0 && (s.rgb = [...o.rgb]));
  }), { curve: e });
}
function uy(n, t, e, s) {
  return le(n, t, (i) => {
    const o = i.lamps[e];
    gt(o) && (i.lamps[e] = hy(o, s));
  });
}
function py(n, t, e, s) {
  return le(n, t, (i) => {
    const o = i.lamps[e];
    if (gt(o))
      for (const a of o.curve)
        delete a.ct, delete a.hs, delete a.rgb, s !== null && Number.isFinite(s) && (a.ct = s);
  });
}
function fy(n) {
  return n ? n.ct !== void 0 ? "ct" : n.hs !== void 0 ? "hs" : n.rgb !== void 0 ? "rgb" : "none" : "none";
}
const Wa = (n, t, e) => {
  const s = n.lamps[t];
  return gt(s) ? s.curve[e] ?? null : null;
};
function od(n, t, e, s, i) {
  return le(n, t, (o) => {
    const a = Wa(o, e, s);
    a && (i.t !== void 0 && qt(i.t) && (a.t = i.t), i.bri !== void 0 && qt(i.bri) && (a.bri = Math.round(oo(i.bri, 0, 100))));
  });
}
function my(n, t, e, s) {
  return le(n, t, (i) => {
    const o = Wa(i, e, 0);
    o && (s ? (o.bri = null, delete o.ct, delete o.hs, delete o.rgb) : o.bri === null && (o.bri = 50));
  });
}
function yy(n, t, e, s, i) {
  return le(n, t, (o) => {
    const a = Wa(o, e, s);
    !a || a.bri === null || (delete a.ct, delete a.hs, delete a.rgb, i === "ct" ? a.ct = 2700 : i === "hs" ? a.hs = [30, 60] : i === "rgb" && (a.rgb = [255, 255, 255]));
  });
}
function xo(n, t, e, s, i) {
  return le(n, t, (o) => {
    const a = Wa(o, e, s);
    a && (delete a.ct, delete a.hs, delete a.rgb, Object.assign(a, i));
  });
}
function Cu(n) {
  return n.scenes.reduce((t, e) => qt(e.id) ? Math.max(t, e.id) : t, 0) + 1;
}
function Au(n, t = "manual", e = "") {
  const s = qs(n), i = Cu(n);
  return s.scenes.push({ id: i, name: e || l("Scene {n}", { n: i }), kind: t, lamps: {} }), s;
}
function Nu(n, t) {
  const e = qs(n);
  e.scenes = e.scenes.filter((s) => s.id !== t);
  for (const s of Object.keys(e.auto_scene)) e.auto_scene[s] === t && (e.auto_scene[s] = 0);
  return e;
}
function Pu(n, t, e) {
  return le(n, t, (s) => {
    s.name = e;
  });
}
function la(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.scenes.length || s < 0 || s >= n.scenes.length) return n;
  const i = qs(n);
  return [i.scenes[t], i.scenes[s]] = [i.scenes[s], i.scenes[t]], i;
}
function Lu(n, t, e) {
  const s = le(n, t, (i) => {
    const o = i.kind;
    if (i.kind = e, e === "time" && o !== "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (gt(r)) continue;
        const { bri: c, ct: d, hs: h } = r, u = { t: 0, bri: c };
        d !== void 0 ? u.ct = d : h !== void 0 && (u.hs = h), i.lamps[a] = { curve: [u, { ...u, t: 60 }] };
      }
    else if (e !== "time" && o === "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (!gt(r)) continue;
        const c = r.curve[0] ?? { bri: 60 }, d = { bri: c.bri ?? 50 };
        c.ct !== void 0 ? d.ct = c.ct : c.hs !== void 0 && (d.hs = c.hs), i.lamps[a] = d;
      }
    if (e !== "manual")
      for (const a of Object.values(i.lamps)) gt(a) || delete a.yield;
  });
  if (e !== "auto")
    for (const i of Object.keys(s.auto_scene)) s.auto_scene[i] === t && (s.auto_scene[i] = 0);
  return s;
}
function Iu(n, t, e) {
  return le(n, t, (s) => {
    e === null || !Number.isFinite(e) || e === aa[s.kind] ? delete s.prio : s.prio = e;
  });
}
function Ru(n, t, e) {
  const s = qs(n);
  return s.auto_scene[t] = e, s;
}
const ju = (n) => n.scenes.filter((t) => t.kind === "auto");
function Kr(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  n.scenes.forEach((s, i) => {
    const o = l("Scene {n}", { n: i + 1 });
    if (!Number.isInteger(s.id) || s.id < 1 ? t.push(l("{where}: the id must be a whole number >= 1", { where: o })) : e.has(s.id) ? t.push(l("{where}: id {id} is used twice", { where: o, id: s.id })) : e.add(s.id), Tl.includes(s.kind) || t.push(l("{where}: unknown kind", { where: o })), s.prio !== void 0 && !qt(s.prio) && t.push(l("{where}: the priority must be a number", { where: o })), s.kind !== "base")
      for (const [a, r] of Object.entries(s.lamps)) {
        const c = `${o} / ${a}`;
        gt(r) ? t.push(...gy(c, r.curve, s.anchor === "sunset" ? "sunset" : "clock")) : (t.push(...Du(c, r)), s.kind === "manual" && r.yield === !0 && qt(s.prio) && s.prio < ed && t.push(l("{where}: automation may override has no effect, the scene priority is below {prio}", { where: c, prio: ed })));
      }
  });
  for (const [s, i] of Object.entries(n.auto_scene)) {
    const o = n.scenes.find((a) => a.id === i);
    (!Number.isInteger(i) || i !== 0 && (!o || o.kind !== "auto")) && t.push(l("House mode {mode}: 0 or an automatic scene", { mode: s }));
  }
  return t;
}
const Gr = (n) => qt(n) && n >= 0 && n <= 100;
function Du(n, t) {
  const e = [];
  Gr(t.bri) || e.push(l("{where}: brightness must be 0..100", { where: n })), ["ct", "hs", "rgb"].filter((i) => t[i] !== void 0).length > 1 && e.push(l("{where}: one colour only", { where: n })), t.ct !== void 0 && !(qt(t.ct) && t.ct >= ey && t.ct <= sy) && e.push(l("{where}: colour temperature must be 1000..20000 K", { where: n })), t.hs !== void 0 && !(Array.isArray(t.hs) && t.hs.length === 2 && qt(t.hs[0]) && qt(t.hs[1]) && t.hs[0] >= 0 && t.hs[0] <= 360 && t.hs[1] >= 0 && t.hs[1] <= 100) && e.push(l("{where}: hue 0..360 and saturation 0..100 expected", { where: n })), t.rgb !== void 0 && !(Array.isArray(t.rgb) && t.rgb.length === 3 && t.rgb.every((i) => qt(i) && i >= 0 && i <= 255)) && e.push(l("{where}: red, green, blue 0..255 expected", { where: n }));
  for (const i of ["up_s", "down_s"]) t[i] !== void 0 && !(qt(t[i]) && t[i] >= 0) && e.push(l("{where}: fade times must be >= 0", { where: n }));
  return t.cycle !== void 0 && (!Array.isArray(t.cycle) || t.cycle.length < 2 ? e.push(l("{where}: a colour cycle needs at least 2 colours", { where: n })) : t.cycle.some((i) => !i || typeof i != "object" || [i.ct, i.hs, i.rgb].filter((o) => o !== void 0).length !== 1 || i.bri !== void 0 && !Gr(i.bri)) && e.push(l("{where}: every cycle colour needs exactly one of ct, hs, rgb (brightness 0..100)", { where: n }))), t.period_s !== void 0 && !(qt(t.period_s) && t.period_s >= 5) && e.push(l("{where}: cycle period must be >= 5 s", { where: n })), t.yield !== void 0 && typeof t.yield != "boolean" && e.push(l("{where}: automation may override must be true or false", { where: n })), e;
}
function gy(n, t, e = "clock") {
  const s = [], [i, o] = e === "sunset" ? [-1440, 1440] : [0, 2880];
  return (t.length < 2 || t.length > Al) && s.push(l("{where}: a curve needs 2..20 points", { where: n })), t.forEach((a, r) => {
    if (!qt(a.t) || a.t < i || a.t > o ? s.push(l("{where}: curve minutes must be {lo}..{hi}", { where: n, lo: i, hi: o })) : r > 0 && qt(t[r - 1].t) && a.t <= t[r - 1].t && s.push(l("{where}: curve minutes must rise", { where: n })), a.bri === null) {
      r > 0 ? s.push(l("{where}: only the first point can start from the current level", { where: n })) : ["ct", "hs", "rgb"].some((c) => a[c] !== void 0) && s.push(l("{where}: a point that starts from the current level has no colour", { where: n }));
      return;
    }
    Gr(a.bri) || s.push(l("{where}: brightness must be 0..100", { where: n })), ["ct", "hs", "rgb"].filter((c) => a[c] !== void 0).length > 1 && s.push(l("{where}: one colour only", { where: n })), s.push(...Du(n, { bri: 50, ct: a.ct, hs: a.hs, rgb: a.rgb }).filter((c) => !c.includes("one colour")));
  }), [...new Set(s)];
}
function zu(n, t) {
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
function Bu(n, t) {
  const e = [...n];
  for (const s of t.scenes)
    for (const i of Object.keys(s.lamps))
      e.some((o) => o.lamp === i) || e.push({ plan: "", block: "", lamp: i, entity: "", name: i, known: !1 });
  return e;
}
function ca(n) {
  const t = typeof n == "string" ? ra(n) : n;
  if (t === void 0 || t === "") return [];
  if (!Array.isArray(t)) return null;
  const e = [];
  for (const s of t) {
    if (!$s(s) || typeof s.plan != "string" || typeof s.block != "string") return null;
    e.push({ plan: s.plan, block: s.block });
  }
  return e;
}
function Fu(n) {
  const t = typeof n == "string" ? ra(n) : n, e = $s(t) && $s(t.learned) ? t.learned : {}, s = {};
  for (const [i, o] of Object.entries(e))
    if ($s(o))
      for (const [a, r] of Object.entries(o)) $s(r) && qt(r.bri) && ((s[i] ?? (s[i] = {}))[a] = r);
  return s;
}
function da(n, t, e) {
  var s;
  return ((s = n[String(t)]) == null ? void 0 : s[e]) !== void 0;
}
function by(n, t, e, s) {
  return { type: "yaac/scene_mgr/clear_learned", plan: n, block: t, ...e !== void 0 ? { scene: e } : {}, ...s ? { lamp: s } : {} };
}
function Uo(n) {
  if (!n) return "";
  if (gt(n)) return l("Curve, {n} points", { n: n.curve.length });
  const t = `${Math.round(n.bri)} %`;
  return n.ct !== void 0 ? `${t} · ${Math.round(n.ct)} K` : n.hs !== void 0 ? `${t} · ${Math.round(n.hs[0])}°/${Math.round(n.hs[1])} %` : n.rgb !== void 0 ? `${t} · ${ps(n.rgb)}` : t;
}
function ps(n) {
  return "#" + n.map((t) => Math.round(oo(t, 0, 255)).toString(16).padStart(2, "0")).join("");
}
function Vo(n) {
  if (!n) return null;
  const t = gt(n) ? { ...n.curve[0] ?? { bri: 0 } } : n;
  return t.rgb ? ps(t.rgb) : t.hs ? `hsl(${Math.round(t.hs[0])} ${Math.round(t.hs[1])}% 50%)` : t.ct !== void 0 ? ls(t.ct) : null;
}
function ls(n) {
  const t = oo(n, 1e3, 2e4) / 100, e = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332), s = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755), i = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return ps([e, s, i]);
}
function Hu(n) {
  if (!n || n.state === "unavailable" || n.state === "unknown") return null;
  if (n.state === "off") return { bri: 0 };
  const t = n.attributes ?? {}, e = t.brightness, s = { bri: qt(e) ? Math.max(1, Math.round(e / 255 * 100)) : 100 }, i = t.color_mode, o = t.color_temp_kelvin, a = t.hs_color, r = t.rgb_color;
  return i === "color_temp" && qt(o) ? s.ct = Math.round(o) : (i === "hs" || i === "xy") && Array.isArray(a) && a.length === 2 && a.every(qt) ? s.hs = [Math.round(a[0] * 10) / 10, Math.round(a[1] * 10) / 10] : Array.isArray(r) && r.length === 3 && r.every(qt) ? s.rgb = [Math.round(r[0]), Math.round(r[1]), Math.round(r[2])] : qt(o) && (s.ct = Math.round(o)), s;
}
function vy(n, t, e, s) {
  return le(n, t, (i) => {
    const o = i.lamps[e], a = {};
    if (o && !gt(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s), o.yield === !0 && (a.yield = !0)), i.kind === "time") {
      const r = { t: 0, bri: s.bri };
      s.ct !== void 0 ? r.ct = s.ct : s.hs !== void 0 && (r.hs = s.hs), i.lamps[e] = { curve: [r, { ...r, t: 60 }] };
    } else {
      const r = { bri: s.bri };
      s.ct !== void 0 && (r.ct = s.ct), s.hs !== void 0 && (r.hs = s.hs), s.rgb !== void 0 && (r.rgb = s.rgb), i.lamps[e] = { ...r, ...a };
    }
  });
}
const Ye = (n) => structuredClone(n), hs = (n) => typeof n == "number" && Number.isFinite(n), Ze = (n, t, e) => Math.min(e, Math.max(t, n)), Tn = (n, t, e) => {
  const s = Ye(n), i = s.scenes.find((o) => o.id === t);
  return i && e(i), s;
}, cs = (n) => n ? n.ct !== void 0 ? { ct: n.ct } : n.hs !== void 0 ? { hs: [n.hs[0], n.hs[1]] } : n.rgb !== void 0 ? { rgb: [n.rgb[0], n.rgb[1], n.rgb[2]] } : null : null, xy = (n, t) => JSON.stringify(n) === JSON.stringify(t);
function qr(n, t) {
  const e = (n % 360 + 360) % 360 / 60, i = Ze(t, 0, 100) / 100, o = i * (1 - Math.abs(e % 2 - 1)), a = 1 - i, [r, c, d] = e < 1 ? [i, o, 0] : e < 2 ? [o, i, 0] : e < 3 ? [0, i, o] : e < 4 ? [0, o, i] : e < 5 ? [o, 0, i] : [i, 0, o];
  return [Math.round((r + a) * 255), Math.round((c + a) * 255), Math.round((d + a) * 255)];
}
function $y(n) {
  const [t, e, s] = n.map((c) => Ze(c, 0, 255) / 255), i = Math.max(t, e, s), o = Math.min(t, e, s), a = i - o;
  let r = 0;
  return a > 0 && (r = i === t ? (e - s) / a % 6 : i === e ? (s - t) / a + 2 : (t - e) / a + 4), r = Math.round((r * 60 + 360) % 360 * 10) / 10, [r, Math.round((i === 0 ? 0 : a / i) * 1e3) / 10];
}
function wy(n, t, e) {
  const s = Ze(Math.hypot(n, t) / e * 100, 0, 100), i = (Math.atan2(t, n) * 180 / Math.PI + 360) % 360;
  return [Math.round(i * 10) / 10, Math.round(s * 10) / 10];
}
function ky(n, t) {
  const e = n[0] * Math.PI / 180, s = Ze(n[1], 0, 100) / 100 * t;
  return { x: Math.cos(e) * s, y: Math.sin(e) * s };
}
function My(n) {
  if (typeof n != "object" || n === null) return null;
  const t = n;
  if (hs(t.color_temp_kelvin)) return { ct: Math.round(t.color_temp_kelvin) };
  const e = t.hs_color;
  if (Array.isArray(e) && e.length === 2 && e.every(hs)) return { hs: [e[0], e[1]] };
  const s = t.rgb_color;
  return Array.isArray(s) && s.length === 3 && s.every(hs) ? { rgb: [s[0], s[1], s[2]] } : null;
}
function Sy(n, t = 12) {
  var i;
  const e = n == null ? void 0 : n.options, s = (i = e == null ? void 0 : e.light) == null ? void 0 : i.favorite_colors;
  return Array.isArray(s) ? s.map(My).filter((o) => o !== null).slice(0, t) : [];
}
function ir(n, t) {
  return n ? "ct" in n ? t(n.ct) : "rgb" in n ? ps(n.rgb) : ps(qr(n.hs[0], n.hs[1])) : "transparent";
}
function ad(n) {
  if (!n || gt(n)) return { state: "none", bri: 60, colour: null, yield: !1, cycle: null };
  const t = { state: n.bri === 0 ? "off" : "level", bri: n.bri, colour: cs(n), yield: n.yield === !0, cycle: null };
  return n.up_s !== void 0 && (t.up_s = n.up_s), n.down_s !== void 0 && (t.down_s = n.down_s), Array.isArray(n.cycle) && (t.cycle = n.cycle.flatMap((e) => {
    const s = cs(e);
    return s ? [{ colour: s, ...e.bri !== void 0 ? { bri: e.bri } : {} }] : [];
  }), n.period_s !== void 0 && (t.period_s = n.period_s)), t;
}
function _y(n, t) {
  if (n.state === "none") return null;
  const s = { ...t && !gt(t) ? t : {} };
  for (const o of ["bri", "ct", "hs", "rgb", "up_s", "down_s", "yield", "cycle", "period_s"]) delete s[o];
  const i = { ...s, bri: n.state === "off" ? 0 : Math.round(Ze(n.bri, 0, 100)) };
  return n.state === "level" && n.colour && Object.assign(i, Ye(n.colour)), n.up_s !== void 0 && (i.up_s = n.up_s), n.down_s !== void 0 && (i.down_s = n.down_s), n.yield && (i.yield = !0), n.state === "level" && n.cycle && n.cycle.length >= 2 && (i.cycle = n.cycle.map((o) => ({ ...Ye(o.colour), ...o.bri !== void 0 ? { bri: o.bri } : {} })), n.period_s !== void 0 && (i.period_s = n.period_s)), i;
}
function Ey(n, t, e, s) {
  return Tn(n, t, (i) => {
    const o = i.lamps[e], a = _y({ ...s, yield: s.yield && i.kind === "manual" }, o);
    a === null ? delete i.lamps[e] : i.lamps[e] = a;
  });
}
function ws(n, t) {
  const e = { ...n, ...t };
  return e.cycle && e.cycle.length < 2 && (e.cycle = null), e.cycle || delete e.period_s, e;
}
const Wu = 30, Oy = 5, Ty = 12;
function Cy(n) {
  const t = n.colour ?? { ct: 2700 }, e = "hs" in t ? { hs: [(t.hs[0] + 120) % 360, t.hs[1]] } : { hs: [240, 80] };
  return ws(n, { cycle: [{ colour: t }, { colour: e }], period_s: Wu });
}
function Ay(n, t) {
  const e = [...n.cycle ?? []];
  return e.length >= Ty ? n : (e.push({ colour: t }), ws(n, { cycle: e }));
}
function Ny(n, t, e) {
  var s;
  return (s = n.cycle) != null && s[t] ? ws(n, { cycle: n.cycle.map((i, o) => o === t ? { ...i, colour: e } : i) }) : n;
}
function Py(n, t) {
  return n.cycle ? ws(n, { cycle: n.cycle.filter((e, s) => s !== t) }) : n;
}
function Ly(n, t) {
  return ws(n, { period_s: hs(t) ? Math.max(Oy, t) : Wu });
}
function Iy(n, t) {
  const e = Ye(n), s = e.scenes.findIndex((o) => o.id === t);
  if (s < 0) return n;
  const i = Ye(e.scenes[s]);
  return i.id = Cu(n), i.name = l("{name} (copy)", { name: i.name || l("Scene {n}", { n: t }) }), e.scenes.splice(s + 1, 0, i), e;
}
function rd(n, t, e, s) {
  return Tn(n, t, (i) => {
    s === void 0 || s === "" || e === "active" && s === !0 ? delete i[e] : i[e] = s;
  });
}
function Ry(n) {
  const t = Object.values(n.lamps);
  return { lamps: t.length, yields: t.filter((e) => !gt(e) && e.yield === !0).length };
}
const jy = ["clock", "sunset"], ao = { clock: [0, 2880], sunset: [-1440, 1440] }, Gi = (n) => n.anchor === "sunset" ? "sunset" : "clock";
function Dy(n, t, e) {
  return Tn(n, t, (s) => {
    if (Gi(s) === e) return;
    e === "sunset" ? s.anchor = "sunset" : delete s.anchor;
    const [i, o] = ao[e];
    for (const a of Object.values(s.lamps)) if (gt(a)) for (const r of a.curve) r.t = Ze(r.t, i, o);
  });
}
function Ei(n, t) {
  if (t === "sunset") return `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(Math.round(n))} min`;
  const e = Math.round(n), s = Math.floor(e / 1440), i = e - s * 1440;
  return `${String(Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}${s > 0 ? ` +${s}` : ""}`;
}
function zy(n, t) {
  const e = n.trim().replace(",", ".");
  if (t === "clock") {
    const i = /^(\d{1,2}):(\d{2})$/.exec(e);
    if (i) return Number(i[1]) * 60 + Number(i[2]);
  }
  const s = Number(e.replace(/\s*min$/i, "").replace("−", "-"));
  return e !== "" && Number.isFinite(s) ? s : null;
}
function By(n) {
  if (typeof n != "object" || n === null) return null;
  const t = n;
  if (Array.isArray(t.curve) || typeof t.from != "object" || t.from === null) return null;
  const e = (o, a) => {
    const r = typeof o == "object" && o !== null ? o : {}, c = hs(r.bri) ? r.bri : r.bri === null ? null : 50, d = { t: a, bri: c };
    return c !== null && (hs(r.ct) ? d.ct = r.ct : Array.isArray(r.hs) && r.hs.length === 2 ? d.hs = [Number(r.hs[0]), Number(r.hs[1])] : Array.isArray(r.rgb) && r.rgb.length === 3 && (d.rgb = [Number(r.rgb[0]), Number(r.rgb[1]), Number(r.rgb[2])])), d;
  }, s = hs(t.start) ? t.start : 0, i = hs(t.duration) && t.duration > 0 ? t.duration : 60;
  return { curve: [e(t.from, s), e(t.to ?? t.from, s + i)] };
}
function Fy(n) {
  let t = !1;
  const e = Ye(n);
  for (const s of e.scenes)
    if (s.kind === "time")
      for (const [i, o] of Object.entries(s.lamps)) {
        const a = By(o);
        a && (s.lamps[i] = a, t = !0);
      }
  return t ? e : n;
}
const Ua = (n, t) => {
  const e = n.lamps[t];
  return gt(e) ? e.curve : null;
}, $o = 1;
function wo(n, t, e, s, i, o) {
  return Tn(n, t, (a) => {
    var u, p;
    const r = Ua(a, e), c = r == null ? void 0 : r[s];
    if (!r || !c) return;
    const [d, h] = ao[Gi(a)];
    i !== null && hs(i) && (c.t = Math.round(Ze(i, Math.max(d, (((u = r[s - 1]) == null ? void 0 : u.t) ?? d - $o) + $o), Math.min(h, (((p = r[s + 1]) == null ? void 0 : p.t) ?? h + $o) - $o)))), o !== null && hs(o) && c.bri !== null && (c.bri = Math.round(Ze(o, 0, 100)));
  });
}
function Hy(n, t, e, s, i) {
  let o = -1;
  const a = Tn(n, t, (r) => {
    const c = Ua(r, e);
    if (!c || c.length >= Al) return;
    const [d, h] = ao[Gi(r)], u = Math.round(Ze(s, d, h));
    if (c.some((b) => b.t === u)) return;
    const p = [...c].reverse().find((b) => b.t < u && b.bri !== null) ?? c.find((b) => b.bri !== null), m = { t: u, bri: Math.round(Ze(i, 0, 100)) }, x = cs(p);
    x && Object.assign(m, Ye(x));
    const y = c.filter((b) => b.t < u).length;
    c.splice(y, 0, m), o = y;
  });
  return o < 0 ? null : { set: a, index: o };
}
function Wy(n, t, e, s) {
  return Tn(n, t, (i) => {
    const o = Ua(i, e);
    !o || o.length <= 2 || !o[s] || o.splice(s, 1);
  });
}
function ld(n, t, e, s, i) {
  return Tn(n, t, (o) => {
    var r;
    const a = (r = Ua(o, e)) == null ? void 0 : r[s];
    !a || a.bri === null || (delete a.ct, delete a.hs, delete a.rgb, i && Object.assign(a, Ye(i)));
  });
}
function ko(n, t, e, s) {
  var o;
  const i = (o = n.scenes.find((a) => a.id === t)) == null ? void 0 : o.lamps[e];
  return gt(i) ? i.curve[s] : void 0;
}
function Rn(n) {
  if (!n || n.bri === null) return null;
  const t = { bri: n.bri }, e = cs(n);
  return e && Object.assign(t, Ye(e)), t;
}
function Uy(n, t, e, s, i) {
  const o = e - t || 1;
  return n.map((a, r) => {
    var d;
    const c = a.bri ?? ((d = n[r + 1]) == null ? void 0 : d.bri) ?? 50;
    return `${r ? "L" : "M"}${((a.t - t) / o * s).toFixed(1)} ${(i - Ze(c, 0, 100) / 100 * i).toFixed(1)}`;
  }).join("");
}
function Vy(n, t) {
  const [e, s] = ao[t], i = Math.min(...n.map((d) => d.t)), o = Math.max(...n.map((d) => d.t)), a = Math.max(30, (o - i) * 0.15);
  let r = Math.max(e, i - a), c = Math.min(s, o + a);
  return c - r < 60 && (c = Math.min(s, r + 60)), c - r < 60 && (r = Math.max(e, c - 60)), [r, c];
}
const Ky = 60, Gy = 2e4, qy = 300, Xy = (n) => typeof n.state == "string" && "colour" in n;
function or(n) {
  var s, i;
  if (!n) return null;
  if (Xy(n)) {
    if (n.state === "none") return null;
    if (n.state === "off") return { bri: 0 };
    const o = (s = n.cycle) == null ? void 0 : s[0], a = { bri: (o == null ? void 0 : o.bri) ?? n.bri }, r = (o == null ? void 0 : o.colour) ?? n.colour;
    return r && Object.assign(a, Ye(r)), a;
  }
  if (gt(n)) return null;
  const t = { bri: n.bri }, e = cs(((i = n.cycle) == null ? void 0 : i[0]) ?? n);
  return e && Object.assign(t, Ye(e)), t;
}
function Jy(n, t, e, s = Ky) {
  return { type: "yaac/lamp/preview", plan: n, block: t, level: e, ...e ? { ttl_s: s } : {} };
}
const ar = (n) => n ? JSON.stringify(n) : "";
class Yy {
  constructor(t, e = qy, s = () => Date.now(), i = (a, r) => setTimeout(a, r), o = (a) => clearTimeout(a)) {
    this.send = t, this.ms = e, this.now = s, this.setTimer = i, this.clearTimer = o, this.last = 0, this.sentKey = null, this.pending = null, this.timer = null, this.current = null;
  }
  /** The lamp should show ``level`` (null = no preview). */
  push(t) {
    if (this.current = t, ar(t) === (this.pending ? ar(this.pending.level) : this.sentKey ?? "")) return;
    this.pending = { level: t };
    const e = this.last + this.ms - this.now();
    e <= 0 ? this.flush() : this.timer === null && (this.timer = this.setTimer(() => this.flush(), e));
  }
  flush() {
    this.timer !== null && this.clearTimer(this.timer), this.timer = null;
    const t = this.pending;
    this.pending = null, t && (this.last = this.now(), this.sentKey = ar(t.level), this.send(t.level));
  }
  /** Repeat the last level (keeps the backend preview alive). */
  refresh() {
    this.current !== null && this.pending === null && (this.last = this.now(), this.send(this.current));
  }
  /** End the preview now. */
  release() {
    this.timer !== null && this.clearTimer(this.timer), this.timer = null, this.pending = null, this.current = null, this.sentKey !== null && this.sentKey !== "" && (this.sentKey = "", this.last = this.now(), this.send(null)), this.sentKey = null;
  }
  get active() {
    return this.current !== null;
  }
}
class ei extends Error {
  constructor(t, e, s = [], i) {
    super(e), this.code = t, this.errors = s, this.impact = i;
  }
}
class Zy {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new ei(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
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
  async lampPreview(t, e, s) {
    await this.ws(Jy(t, e, s));
  }
  async sceneClearLearned(t, e, s, i) {
    await this.ws(by(t, e, s, i));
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
  savePlan(t, e, s) {
    const i = s && Object.keys(s).length ? { renames: s } : {};
    return this.ws({ type: "yaac/plans/save", plan: t, rev: e || null, ...i });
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
    if (!this.hass.connection) throw new ei("unsupported", "no websocket connection");
    try {
      const s = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const i = s;
      throw new ei(i.code ?? "unknown", i.message ?? String(s));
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
    return this.ws({ type: "yaac/debug/get", subject: t, lang: pe(), ...e !== void 0 ? { start: e } : {}, ...s !== void 0 ? { end: s } : {}, ...i ? { ports: i } : {} });
  }
  subscribeDebug(t, e) {
    return this.subscribe(e, { type: "yaac/debug/subscribe", subject: t, lang: pe() });
  }
  debugExport(t) {
    return this.ws({ type: "yaac/debug/export", subject: t, lang: pe() });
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
const Qy = { id: "1", name: "Sheet 1" }, Ss = "General", tg = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Uu = (n) => tg.includes(n), Vu = (n) => n.startsWith("REF_OUT_"), eg = (n) => Uu(n) && /_(TEXT|DATA)$/.test(n);
function he(n) {
  var t;
  return (t = n.sheets) != null && t.length ? n.sheets : [Qy];
}
function Ht(n, t) {
  const e = he(n);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
const xs = (n) => n.enabled !== !1;
function sg(n, t, e) {
  return n.map((s) => {
    if (s.id !== t) return s;
    const { enabled: i, ...o } = s;
    return e ? o : { ...o, enabled: !1 };
  });
}
function ng(n, t, e, s) {
  const i = s && e && he(n).length > 1;
  return { move: i, remove: i && !n.blocks.some((o) => Ht(n, o) === t) };
}
function ig(n) {
  const t = new Set(he(n).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function cd(n, t, e) {
  const s = new Map(n.blocks.map((i) => [i.id, t.has(i.id) ? e : Ht(n, i)]));
  return n.wires.filter((i) => s.get(i.from[0]) !== s.get(i.to[0]));
}
function og(n) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = ((s = i.group) == null ? void 0 : s.trim()) || Ss;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === Ss ? -1 : o === Ss ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class jn {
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
class dd {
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
function ag(n) {
  const t = he(n);
  return n.blocks.filter((e) => Uu(e.type)).map((e) => {
    var i;
    const s = Ht(n, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Vu(e.type) ? "out" : "in",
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
function Ku(n, t) {
  return [...n.filter((e) => e.plan_id !== t.id), ...ag(t)];
}
function Gu(n, t) {
  const e = /* @__PURE__ */ new Map(), s = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of n) {
    if (i.plan_id !== t.id) continue;
    const o = n.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${s(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function rg(n, t, e) {
  const s = Gu(n, t).get(e);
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
function lg(n, t, e, s) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !Vu(i.type) || eg(i.type) || !s ? [] : Ku(n, t).filter((o) => o.dir === "in" && o.name === s);
}
class cg {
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
function dg(n, t) {
  let e = 0;
  for (const s of t) {
    const i = n.blocks.find((o) => o.id === s.block_id && o.params.name === s.from);
    i && (i.params = { ...i.params, name: s.to }, e++);
  }
  return e;
}
function hg(n) {
  const t = n.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...n.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
const Us = 24, si = 16, ug = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", pg = {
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
function Va(n) {
  return pg[n];
}
const bn = "n_inputs";
function qu(n, t = "") {
  return { id: n, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const pt = 10, L = 2 * pt, Oe = 20, Wt = 20, Xr = 80;
function Et(n, t = pt) {
  return Math.round(n / t) * t;
}
function ha(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[bn];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function ke(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, ha(n, t))) : n.inputs : {};
}
function de(n, t) {
  var e;
  return ((e = n == null ? void 0 : n.labels) == null ? void 0 : e[t]) ?? t;
}
function hd(n, t, e) {
  var i;
  const s = (i = n == null ? void 0 : n.port_desc) == null ? void 0 : i[t];
  return `${de(n, t)} (${e})${s ? `: ${s}` : ""}`;
}
const Xu = 14, _s = "NOTE", Lt = "FRAME", Ju = 36;
function ni(n) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: Et(Math.min(4e3, Math.max(80, t(n.width, 400))), pt),
    h: Et(Math.min(4e3, Math.max(60, t(n.height, 240))), pt)
  };
}
const ua = 10, fg = 14, mg = 6.4;
function yg(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return Et(Math.min(800, Math.max(80, t)), pt);
}
function Yu(n = {}) {
  const t = typeof n.font_size == "number" ? n.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function Zu(n = 12) {
  return Math.round(fg * n / 12);
}
function Qu(n = 12) {
  return ua + Math.round(n * 0.85);
}
function tp(n, t, e = 12) {
  return ep(n, Math.max(4, Math.floor((t - 2 * ua) / (mg * e / 12))));
}
function ep(n, t) {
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
function sp(n, t) {
  const e = yg(n), s = Yu(n), i = t ? tp(t, e, s).length : 1;
  return { w: e, h: Et(i * Zu(s) + 2 * ua + (Qu(s) - ua - 10), pt) };
}
function ie(n, t = {}, e) {
  if (!n) return { w: Xr, h: Oe + Wt };
  if (n.box) return { w: n.box.w, h: n.box.h };
  if (n.type === _s) return sp(t, e);
  if (n.type === Lt) return ni(t);
  if (n.category === "ref" || n.category === "jump") return { w: 6 * pt, h: 2 * Wt };
  const s = ke(n, t), i = Math.max(Object.keys(s).length, Object.keys(n.outputs).length, 1), o = (h) => de(n, h).length, a = Math.max(0, ...Object.keys(s).map(o)) + Math.max(0, ...Object.keys(n.outputs).map(o)), r = Va(n.type) ? Us + 8 : 0, c = n.labels ? n.symbol.length * 7 + 24 : 0;
  return { w: Math.max(Xr, Et(Math.max(a * 7 + 30 + r, c), pt * 2)), h: Oe + i * Wt + (n.variadic ? Xu : 0) };
}
function Nl(n) {
  const { w: t, h: e } = ie(n), s = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs).map((r) => de(n, r))), o = t - s(Object.keys(n.outputs).map((r) => de(n, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / Us, (e - Oe - 8) / si));
  return { x: (i + o) / 2, y: (Oe + e) / 2, scale: a };
}
const Xs = /^AREA_IN_/, Js = /^AREA_OUT_/;
function np(n) {
  if (Xs.test(n.type) || Js.test(n.type)) return String(n.params.name ?? "");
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
const ud = 34, rr = 6;
function ip(n) {
  if (!n) return [];
  const t = ep(n, ud);
  if (t.length <= rr) return t;
  const e = t[rr - 1].slice(0, ud - 2);
  return [...t.slice(0, rr - 1), `${e} …`];
}
function op(n, t) {
  const e = np(n), s = ip(n.comment), i = Math.max(e.length, ...s.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function ne(n, t) {
  const { w: e, h: s } = ie(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: s };
}
function Bt(n, t) {
  if (!t) return [];
  const { w: e } = ie(t, n.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: n.x + i.x, y: n.y + i.y }));
  const s = [];
  if (t.category === "ref" || t.category === "jump") {
    const i = n.y + Wt;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: n.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: n.x + e, y: i, dir: "out" });
    return s;
  }
  return Object.keys(ke(t, n.params)).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + Oe + o * Wt + Wt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + Oe + o * Wt + Wt / 2, dir: "out" })
  ), s;
}
function ap(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = Et((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
const Jr = /* @__PURE__ */ new WeakMap();
function Ri(n, t) {
  let [e, s] = [0, n.length];
  for (; e < s; ) {
    const i = e + s >> 1;
    n[i] <= t ? e = i + 1 : s = i;
  }
  return e;
}
function gg(n, t) {
  let [e, s] = [0, n.length];
  for (; e < s; ) {
    const i = e + s >> 1;
    n[i] < t ? e = i + 1 : s = i;
  }
  return e;
}
function lr(n) {
  let t = Jr.get(n);
  return t || Jr.set(n, t = [...n.keys()].sort((e, s) => e - s)), t;
}
function Dn(n, t) {
  const e = Math.round(t.c);
  let s = n.get(e);
  if (!s) {
    n.set(e, s = []);
    const i = Jr.get(n);
    i && i.splice(Ri(i, e), 0, e);
  }
  s.push(t);
}
const pa = Math.ceil(pt / 2) - 1;
function rp(n, t, e, s, i) {
  const o = Math.round(t);
  for (let a = -pa; a <= pa; a++) {
    const r = n.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < s - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function zn(n, t, e, s, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -pa; r <= pa; r++) {
    const c = n.get(o + r);
    if (c)
      for (const d of c) {
        const h = Math.min(s, d.hi) - Math.max(e, d.lo);
        d.net !== i && h > -0.5 && (a += Zr + Math.max(h, 0));
      }
  }
  return a;
}
function cr(n, t, e, s, i) {
  return rp(n, t, Math.min(e, s), Math.max(e, s), i) ? dp : 0;
}
const lp = 300, fa = 120, bg = 60;
function cp(n, t) {
  if (n.type === Lt) return [];
  const { w: e, h: s } = ie(t, n.params, n.comment), [i, o] = nn(n, t), a = [{ x: n.x, y: n.y, w: e, h: s, hit: lp }];
  return i && a.push({ ...i, hit: fa }), o && a.push({ ...o, hit: fa / 2 }), a;
}
const vg = pt;
function nn(n, t) {
  if (n.type === Lt || n.type === _s) return [void 0, void 0];
  const { w: e, h: s } = ie(t, n.params, n.comment), i = op(n, e), o = vg;
  return [i.h > 8 ? { x: n.x - i.ext - o, y: n.y + s, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: n.x - o, y: n.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const Bn = 100;
class xg {
  constructor(t) {
    this.xBands = /* @__PURE__ */ new Map(), this.yBands = /* @__PURE__ */ new Map(), this.rows = /* @__PURE__ */ new Map(), this.cols = /* @__PURE__ */ new Map();
    const e = t.filter((i) => i.hit === lp).map((i) => ({ x: i.x - L, y: i.y - L, w: i.w + 2 * L, h: i.h + 2 * L, hit: bg }));
    this.halos = new Set(e), this.list = [...t, ...e];
    const s = (i, o, a) => (i.get(o) ?? i.set(o, []).get(o)).push(a);
    for (const i of this.list) {
      for (let o = Math.floor(i.x / Bn); o <= Math.floor((i.x + i.w) / Bn); o++) s(this.xBands, o, i);
      for (let o = Math.floor(i.y / Bn); o <= Math.floor((i.y + i.h) / Bn); o++) s(this.yBands, o, i);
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
    return e || this.rows.set(t, e = this.strip((this.yBands.get(Math.floor(t / Bn)) ?? []).filter((s) => s.y + 0.5 < t && t < s.y + s.h - 0.5), !0)), e;
  }
  col(t) {
    let e = this.cols.get(t);
    return e || this.cols.set(t, e = this.strip((this.xBands.get(Math.floor(t / Bn)) ?? []).filter((s) => s.x + 0.5 < t && t < s.x + s.w - 0.5), !1)), e;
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
      e < o[a] - 0.5 && (!t.halo[a] || Math.min(s, o[a]) - Math.max(e, i[a]) > L + 0.5) && (d += t.hit[a]);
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
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / L) * L - L), o.add(Math.ceil((c.y + c.h) / L) * L + L));
    return [...o].sort((c, d) => Math.abs(c - (s + i) / 2) - Math.abs(d - (s + i) / 2)).slice(0, 12);
  }
}
const Yr = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => n * L), dp = 1e3, pd = [...Yr, ...[1, -1, 3, -3, 5, -5, 7, -7].map((n) => n * pt)], Zr = 100, dr = 30, $g = 50, wg = 25, fd = 80, Mo = 40, kg = 10, Mg = 1, Sg = 1500, _g = 4, Ko = 2 * L, hr = 20, Eg = 12, Og = 40, md = 4, Ke = (n) => Math.abs(n % L) > 0.5 ? 1 : 0;
function ur(n, t, e) {
  const s = [];
  for (let i = Math.ceil(n / pt) * pt; i <= t; i += pt) s.push(i);
  return s.sort((i, o) => Ke(i) - Ke(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function Qr(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Tg(n, t, e, s = []) {
  const i = [];
  for (const [u, p] of t) {
    const m = p.filter((k) => n[k].y === void 0 && n[k].xa === void 0 && n[k].xb === void 0);
    if (!m.length) continue;
    const x = n[m[0]].a, y = m.map((k) => n[k].b.y), [b, g] = [Math.min(x.y, ...y), Math.max(x.y, ...y)];
    if (g - b < 0.5) continue;
    const v = m.map((k) => n[k].x).find((k) => k !== void 0), $ = Math.max(...m.map((k) => n[k].b.x)) - e / 2, C = Math.min(...m.map((k) => n[k].b.x)) - e / 2, w = x.x + e / 2, M = Math.max(w, ...s.filter((k) => k.hit >= fa && k.y < g && b < k.y + k.h && k.x + k.w > w && k.x + k.w < C).map((k) => k.x + k.w)), O = C - M >= 2 * L ? M : w;
    i.push({ net: u, lo: b, hi: g, minX: O, maxX: C, src: x.y, dst: y, manual: v !== void 0 && v <= $ ? v : void 0 });
  }
  const o = i.map((u, p) => p), a = (u) => o[u] === u ? u : o[u] = a(o[u]);
  for (let u = 0; u < i.length; u++)
    for (let p = u + 1; p < i.length; p++) {
      const [m, x] = [i[u], i[p]];
      m.minX < x.maxX && x.minX < m.maxX && m.lo < x.hi && x.lo < m.hi && (o[a(u)] = a(p));
    }
  const r = /* @__PURE__ */ new Map();
  i.forEach((u, p) => (r.get(a(p)) ?? r.set(a(p), []).get(a(p))).push(u));
  const c = (u, p) => u > p.lo + 0.5 && u < p.hi - 0.5, d = (u, p) => u.dst.filter((m) => c(m, p)).length + (c(p.src, u) ? 1 : 0), h = /* @__PURE__ */ new Map();
  for (const u of r.values()) {
    if (u.length < 2) continue;
    u.sort((O, k) => Math.min(...O.dst) - Math.min(...k.dst));
    const p = [];
    for (const O of u) {
      let k = 0, E = 1 / 0;
      for (let z = 0; z <= p.length; z++) {
        const B = p.slice(0, z).reduce((X, Y) => X + d(Y, O), 0) + p.slice(z).reduce((X, Y) => X + d(O, Y), 0);
        B < E && ([k, E] = [z, B]);
      }
      p.splice(k, 0, O);
    }
    const m = Math.min(...p.map((O) => O.maxX));
    let x = Math.min(...p.map((O) => O.minX));
    const [y, b] = [Math.min(...p.map((O) => O.lo)), Math.max(...p.map((O) => O.hi))], g = s.filter((O) => O.hit >= fa && O.y < b && y < O.y + O.h && O.x + O.w > x && O.x + O.w < m).map((O) => O.x + O.w), v = Math.max(x, ...g);
    m - v >= (p.length + 1) * L && (x = v);
    const [$, C] = [Math.ceil(x / L) * L, Math.floor(m / L) * L], w = $, M = [{ k: -1, x: $ - L }];
    p.forEach((O, k) => O.manual !== void 0 && M.push({ k, x: O.manual })), M.push({ k: p.length, x: C + L });
    for (let O = 0; O < M.length - 1; O++) {
      const [k, E] = [M[O], M[O + 1]], [z, B] = [Math.floor(k.x / L + 1 + 1e-6) * L, Math.ceil(E.x / L - 1 - 1e-6) * L], X = z + (E.k - k.k - 2) * L <= B;
      for (let Y = k.k + 1; Y < E.k; Y++) {
        const Z = w + Y * L;
        h.set(p[Y].net, X ? Math.min(Math.max(Z, z + (Y - k.k - 1) * L), B - (E.k - Y - 1) * L) : Z);
      }
    }
    if (M.length === 2) {
      const O = [];
      p.forEach((k, E) => O.push(Math.max(h.get(k.net), k.minX > x ? (Math.floor(k.minX / L + 1e-6) + 1) * L : -1 / 0, E ? O[E - 1] + L : -1 / 0))), O[O.length - 1] <= C && p.forEach((k, E) => h.set(k.net, O[E]));
    }
  }
  return h;
}
function hp(n, t = 15, e = [], s, i = !1) {
  const o = new xg(e), a = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), c = new Array(n.length), d = /* @__PURE__ */ new Map();
  n.forEach((I, N) => {
    !(s != null && s[N]) && Qr(I.a, I.b, t) && (d.get(I.net) ?? d.set(I.net, []).get(I.net)).push(N);
  });
  const h = /* @__PURE__ */ new Map(), u = lo + ro - 1, p = (I, N, T) => I > N + 1 && I < T - 1, m = (I, N) => {
    let T = 0;
    for (let j = 1; j < N.length - 1; j++) {
      const K = N[j];
      for (const tt of [N[j - 1], N[j + 1]]) {
        if (tt.y !== K.y || tt.x === K.x) continue;
        const ft = Math.sign(tt.x - K.x);
        for (let mt = 1; mt <= u; mt++)
          for (const Tt of a.get(Math.round(K.x) + ft * mt) ?? []) Tt.net !== I && p(K.y, Tt.lo, Tt.hi) && T++;
      }
    }
    for (let j = 0; j < N.length - 1; j++) {
      const [K, tt] = [N[j], N[j + 1]];
      if (K.x !== tt.x) continue;
      const [ft, mt] = [Math.min(K.y, tt.y), Math.max(K.y, tt.y)];
      for (let Tt = -u; Tt <= u; Tt++)
        for (const Ct of h.get(Math.round(K.x) + Tt) ?? [])
          Ct.net !== I && Ct.s === Math.sign(K.x - Ct.x) && p(Ct.y, ft, mt) && T++;
    }
    return T * wg;
  }, x = (I, N) => {
    let T = 0;
    for (let j = 0; j < N.length - 1; j++) {
      const [K, tt] = [N[j], N[j + 1]], ft = K.y === tt.y, [mt, Tt, Ct] = ft ? [K.y, Math.min(K.x, tt.x), Math.max(K.x, tt.x)] : [K.x, Math.min(K.y, tt.y), Math.max(K.y, tt.y)], bt = ft ? a : r, kt = lr(bt);
      for (let At = Ri(kt, Tt + 1); At < kt.length && kt[At] < Ct - 1; At++) {
        const _t = bt.get(kt[At]);
        let ee, Nt;
        for (const xt of _t)
          xt.net === I || xt.net === ee || !p(mt, xt.lo, xt.hi) || Nt != null && Nt.has(xt.net) || (ee === void 0 ? ee = xt.net : (Nt ?? (Nt = /* @__PURE__ */ new Set())).add(xt.net), T++);
      }
    }
    return T;
  }, y = (I, N, T) => {
    for (let j = 1; j < I.length - 1; j++) {
      const K = I[j];
      for (const tt of [I[j - 1], I[j + 1]])
        if (tt.y === K.y && tt.x !== K.x) {
          const ft = Math.round(K.x);
          (h.get(ft) ?? h.set(ft, []).get(ft)).push({ x: K.x, y: K.y, s: Math.sign(tt.x - K.x), net: N, w: T });
        }
    }
    for (let j = 0; j < I.length - 1; j++) {
      const [K, tt] = [I[j], I[j + 1]];
      K.x === tt.x ? Dn(a, { c: K.x, lo: Math.min(K.y, tt.y), hi: Math.max(K.y, tt.y), net: N, w: T }) : Dn(r, { c: K.y, lo: Math.min(K.x, tt.x), hi: Math.max(K.x, tt.x), net: N, w: T });
    }
  }, b = (I) => {
    for (const N of [a, r]) for (const [T, j] of N) j.some((K) => K.w === I) && N.set(T, j.filter((K) => K.w !== I));
    for (const [N, T] of h) T.some((j) => j.w === I) && h.set(N, T.filter((j) => j.w !== I));
  }, g = (I) => {
    for (const N of n)
      I !== void 0 && N.net !== I || (Dn(r, { c: N.a.y, lo: N.a.x, hi: N.a.x + t / 2, net: N.net }), Dn(r, { c: N.b.y, lo: N.b.x - t / 2, hi: N.b.x, net: N.net }));
  };
  g(), s == null || s.forEach((I, N) => {
    I && (c[N] = I, y(I, n[N].net));
  });
  const v = (I) => {
    for (const N of [a, r]) for (const [T, j] of N) N.set(T, j.filter((K) => K.net !== I));
    for (const [N, T] of h) h.set(N, T.filter((j) => j.net !== I));
    g(I);
  }, $ = [], C = [], w = (I, N) => {
    const [T, j] = [I.x, N.x];
    if (j < I.lo || j > I.hi || T < N.lo || T > N.hi) return !1;
    const K = I.crossings() + N.crossings();
    v(N.net);
    let tt = !1;
    return I.fits(j) && (I.place(j), N.fits(T) && (N.place(T), tt = I.crossings() + N.crossings() < K)), tt || (I.place(T), N.place(j)), tt;
  }, M = /* @__PURE__ */ new Map(), O = /* @__PURE__ */ new Set();
  for (const [I, N] of d) {
    const T = n[N[0]].a;
    Dn(M, { c: T.y, lo: T.x, hi: Math.min(...N.map((j) => n[j].b.x)), net: I });
    for (const j of N) Dn(M, { c: n[j].b.y, lo: T.x, hi: n[j].b.x, net: I });
  }
  const k = (I, N, T, j) => {
    const [K, tt] = T < j ? [T, j] : [j, T];
    let ft = 0;
    for (const mt of M.get(Math.round(N)) ?? []) mt.net !== I && !O.has(mt.net) && mt.lo < tt - 0.5 && K < mt.hi - 0.5 && ft++;
    return ft * $g;
  }, E = (I) => Math.min(...I.map((N) => n[N].b.x)) - n[I[0]].a.x, z = /* @__PURE__ */ new Map();
  for (const [I, N] of d) {
    const T = n[N[0]].a, j = N.map((mt) => n[mt].b.y), [K, tt] = [Math.min(T.y, ...j), Math.max(T.y, ...j)];
    let ft = 0;
    if (tt - K > 0.5)
      for (let mt = Math.ceil((T.x + t / 2 + 0.5) / L) * L; mt <= E(N) + T.x - t / 2 - 0.5; mt += L)
        o.v(mt, K, tt) + o.h(T.y, T.x, mt) + N.reduce((Tt, Ct) => Tt + o.h(n[Ct].b.y, mt, n[Ct].b.x), 0) === 0 && ft++;
    z.set(I, tt - K > 0.5 ? ft : 1 / 0);
  }
  const B = [...d].sort(([I, N], [T, j]) => E(N) - E(j) || z.get(I) - z.get(T)), X = Tg(n, d, t, e), Y = /* @__PURE__ */ new Map();
  for (const [I, N] of n.entries()) {
    if (Qr(N.a, N.b, t) || N.xb !== void 0 || s != null && s[I]) continue;
    const T = Y.get(N.b.x) ?? Y.set(N.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(N.b.x);
    [T.n, T.lo, T.hi] = [T.n + 1, Math.min(T.lo, N.a.y, N.b.y), Math.max(T.hi, N.a.y, N.b.y)];
  }
  const Z = (I, N, T) => [...Y].some(([j, K]) => I < j && I > (Math.floor((j - t) / L) - Math.min(K.n, _g)) * L + pt / 2 && K.lo < T && N < K.hi), ot = (I, N, T, j) => cr(a, N, T, j, I) + o.v(N, T, j), Ft = (I, N, T, j) => zn(r, N, Math.min(T, j), Math.max(T, j), I) + o.h(N, T, j) + k(I, N, T, j), De = (I, N, T, j, K, tt, ft, mt) => {
    const Tt = j.map((_t) => Ft(T, I.y, I.x, _t)), Ct = K.map((_t) => Ft(T, N.y, _t, N.x)), bt = Math.min(...Tt), kt = Math.min(...Ct), At = new Array(K.length);
    for (const _t of tt) {
      if (dr + bt + kt >= ft.cost) break;
      let ee = 1 / 0;
      for (let Nt = 0; Nt < K.length; Nt++) ee = Math.min(ee, At[Nt] = Ct[Nt] + ot(T, K[Nt], _t, N.y));
      for (let Nt = 0; Nt < j.length; Nt++) {
        if (dr + Tt[Nt] + ee >= ft.cost) continue;
        const xt = j[Nt], Be = dr + Tt[Nt] + ot(T, xt, I.y, _t);
        if (!(Be + ee >= ft.cost))
          for (let ye = 0; ye < K.length; ye++) {
            const nt = K[ye];
            if (nt <= xt || Be + At[ye] >= ft.cost) continue;
            let S = Be + At[ye] + (N.x - nt < Ko ? hr : 0) + Ft(T, _t, xt, nt) + fd * (Ke(_t) + Ke(xt) + Ke(nt));
            if (S >= ft.cost) continue;
            const A = [I, { x: xt, y: I.y }, { x: xt, y: _t }, { x: nt, y: _t }, { x: nt, y: N.y }, N];
            S += m(T, A), mt && S < ft.cost && (S += mt(A)), S < ft.cost && (ft = { cost: S, pts: A });
          }
      }
    }
    return ft;
  }, zt = (I) => {
    const N = (T) => I.slice().sort((j, K) => Ke(j) - Ke(K) || T * (j - K)).slice(0, 6);
    return [N(1), N(-1)];
  }, Me = (I, N) => {
    const T = Math.round((I.y + N.y) / 2 / L) * L;
    return i ? [...Yr.map((j) => T + j), ...o.around(I.x, N.x, I.y, N.y).slice(0, md)] : [...pd.map((j) => T + j), ...o.around(I.x, N.x, I.y, N.y)];
  };
  for (const [I, N] of B) {
    O.add(I);
    const T = n[N[0]].a, j = T.x + t / 2, K = N.filter((nt) => n[nt].y !== void 0 || n[nt].xa !== void 0 || n[nt].xb !== void 0);
    for (const nt of K) {
      const { b: S, y: A, xa: V, xb: G } = n[nt], [U, F] = zt(ur(j + 0.5, S.x - t / 2 - 0.5, T.x)), q = V !== void 0 ? [Math.max(V, j)] : U, it = G !== void 0 ? [Math.min(G, S.x - t / 2)] : F, J = Et((T.x + S.x) / 2), W = { cost: 1 / 0, pts: [T, { x: J, y: T.y }, { x: J, y: S.y }, S] };
      c[nt] = mn(De(T, S, I, q, it, A !== void 0 ? [A] : Me(T, S), W).pts), y(c[nt], I);
    }
    const tt = N.filter((nt) => !K.includes(nt));
    if (!tt.length) continue;
    const ft = Math.min(...tt.map((nt) => n[nt].b.x)), mt = tt.map((nt) => n[nt].b.y), Tt = Math.min(T.y, ...mt), Ct = Math.max(T.y, ...mt), bt = ft - t / 2, kt = tt.map((nt) => n[nt].x).find((nt) => nt !== void 0), At = (nt) => tt.map((S) => {
      const A = (G) => Math.floor((n[S].b.x - t / 2) / G) * G, V = nt <= n[S].b.x - t / 2 ? nt : Math.max(j, A(L) >= j ? A(L) : A(pt));
      return mn([T, { x: V, y: T.y }, { x: V, y: n[S].b.y }, n[S].b]);
    }), _t = (nt) => {
      At(nt).forEach((S, A) => {
        c[tt[A]] = S, y(S, I);
      });
    }, ee = Math.max(...tt.map((nt) => n[nt].b.x)) - t / 2;
    if (kt !== void 0 && kt <= ee) {
      _t(Math.max(kt, j));
      continue;
    }
    const Nt = Et((T.x + ft) / 2), xt = (nt) => (rp(a, nt, Tt, Ct, I) ? dp : 0) + zn(r, T.y, T.x, nt, I) + o.h(T.y, T.x, nt) + o.v(nt, Tt, Ct) + tt.reduce((S, A) => S + zn(r, n[A].b.y, nt, n[A].b.x, I) + o.h(n[A].b.y, nt, n[A].b.x), 0), Be = () => {
      const nt = kt !== void 0 ? bt : X.get(I) ?? Nt, S = ur(j + 0.5, bt - 0.5, nt).filter((F) => xt(F) === 0), A = S.filter((F) => At(F).every((q) => m(I, q) === 0)), V = /* @__PURE__ */ new Map(), G = (F) => {
        let q = V.get(F);
        return q === void 0 && V.set(F, q = U(F)), q;
      }, U = (F) => At(F).reduce((q, it) => q + 1e3 * x(I, it), 0) + tt.reduce((q, it) => q + k(I, n[it].b.y, F, n[it].b.x), 0) + k(I, T.y, T.x, F) + (Z(F, Tt, Ct) ? Sg : 0) + tt.reduce((q, it) => q + (n[it].b.x - F < Ko ? hr : 0), 0);
      return A.length ? A.reduce((F, q) => G(q) < G(F) ? q : F) : S[0];
    }, ye = Be();
    if (ye !== void 0) {
      _t(ye);
      const nt = {
        net: I,
        x: ye,
        lo: j,
        hi: bt,
        crossings: () => tt.reduce((S, A) => S + x(I, c[A]), 0),
        fits: (S) => xt(S) === 0 && At(S).every((A) => m(I, A) === 0),
        place: (S) => {
          v(I), _t(S), nt.x = S;
        },
        again: () => {
          const S = nt.crossings();
          if (!S) return !1;
          const A = Be();
          return A === void 0 || At(A).reduce((V, G) => V + x(I, G), 0) >= S ? !1 : (nt.place(A), !0);
        }
      };
      $.push(nt);
      continue;
    }
    for (const nt of tt) {
      const S = n[nt].b, A = Et((T.x + S.x) / 2), V = ur(j + 0.5, S.x - t / 2 - 0.5, A);
      let G = { cost: 1 / 0, pts: [T, { x: A, y: T.y }, { x: A, y: S.y }, S] };
      for (const U of V) {
        let F = Ft(I, T.y, T.x, U) + ot(I, U, T.y, S.y) + Ft(I, S.y, U, S.x);
        const q = [T, { x: U, y: T.y }, { x: U, y: S.y }, S];
        if (F < G.cost && (F += m(I, q)), F < G.cost && (G = { cost: F, pts: q }), F === 0) break;
      }
      if (G.cost > 0) {
        const [U, F] = zt(V);
        if (G = De(T, S, I, U, F, Me(T, S), G), G.cost >= Zr && !i) {
          const q = [];
          for (let J = Math.ceil(Math.min(T.y, S.y) / L) * L; J <= Math.max(T.y, S.y); J += L) q.push(J);
          const it = V.filter((J) => !Ke(J));
          G = De(T, S, I, it, it, q, G);
        }
      }
      if (c[nt] = mn(G.pts), y(c[nt], I, nt), G.pts.length === 6) {
        const [U, F] = zt(V);
        C.push(() => {
          const q = c[nt], it = x(I, q);
          if (!it) return !1;
          b(nt);
          const J = /* @__PURE__ */ new Map(), [W, st] = [Math.min(...U), Math.max(...F)], jt = /* @__PURE__ */ new Map(), Xt = (vt, Jt, Fe) => {
            let Pt = jt.get(vt);
            if (!Pt) {
              Pt = { ks: [], pre: [0] };
              const He = lr(a);
              for (let Qt = Ri(He, W); Qt < He.length && He[Qt] < st; Qt++) {
                const $i = /* @__PURE__ */ new Set();
                for (const In of a.get(He[Qt])) In.net !== I && p(vt, In.lo, In.hi) && $i.add(In.net);
                $i.size && (Pt.ks.push(He[Qt]), Pt.pre.push(Pt.pre[Pt.pre.length - 1] + $i.size));
              }
              jt.set(vt, Pt);
            }
            const [Kt, ln] = [Ri(Pt.ks, Jt + 1), gg(Pt.ks, Fe - 1)];
            return ln > Kt ? Pt.pre[ln] - Pt.pre[Kt] : 0;
          }, Rt = (vt) => {
            let Jt = 0;
            for (let Fe = 0; Fe < vt.length - 1; Fe++) {
              const [Pt, Kt] = [vt[Fe], vt[Fe + 1]];
              if (Pt.y === Kt.y && Pt.x !== Kt.x && Math.min(Pt.x, Kt.x) >= W && Math.max(Pt.x, Kt.x) <= st) {
                Jt += Xt(Pt.y, Math.min(Pt.x, Kt.x), Math.max(Pt.x, Kt.x));
                continue;
              }
              const ln = `${Pt.x}|${Pt.y}|${Kt.x}|${Kt.y}`;
              let He = J.get(ln);
              He === void 0 && J.set(ln, He = x(I, [Pt, Kt])), Jt += He;
            }
            return Jt;
          }, Mt = De(T, S, I, U, F, Me(T, S), { cost: 1 / 0, pts: q }, (vt) => Mo * Rt(vt)), yt = Mt.cost < 1 / 0 ? Rt(Mt.pts) : it;
          return yt < it && Mt.cost - Mo * yt < Zr ? (c[nt] = mn(Mt.pts), y(c[nt], I, nt), !0) : (y(q, I, nt), !1);
        });
      }
    }
  }
  for (let I = Og, N = 0, T = !0; !i && N < 2 && T; N++) {
    T = !1;
    for (const j of C) I > 0 && (I--, T = j() || T);
  }
  let Pn = 300;
  for (let I = 0; !i && I < 3; I++) {
    let N = !1;
    for (const T of $) N = T.again() || N;
    for (const T of $)
      for (const j of $)
        T !== j && Pn > 0 && T.crossings() > 0 && j.crossings() > 0 && (Pn--, w(T, j) && (N = !0));
    if (!N) break;
  }
  const mo = [0, 1, 2, 3], Ae = [];
  let rn = i ? 0 : Eg;
  const Rs = (I) => {
    const { a: N, b: T, net: j, y: K, xa: tt, xb: ft } = n[I], mt = ap(N, T, t), Tt = Math.ceil(mt[1].x / L) * L, Ct = Math.floor(mt[3].x / L) * L, bt = Math.round(mt[2].y / L) * L, kt = /* @__PURE__ */ new Set();
    n.forEach((J, W) => {
      const st = c[W];
      W !== I && st && J.net === j && st.length > 3 && st[1].y === N.y && st[2].x === st[1].x && st[1].x >= N.x + t / 2 && kt.add(st[1].x);
    });
    const At = tt !== void 0 ? [Math.max(tt, N.x + t / 2)] : [.../* @__PURE__ */ new Set([...mo.map((J) => Tt + J * L), ...kt])], _t = ft !== void 0 ? [Math.min(ft, T.x - t / 2)] : mo.map((J) => Ct - J * L), ee = K !== void 0 ? [K] : i ? [...Yr.map((J) => bt + J), ...o.around(Math.min(N.x, T.x) - t, Math.max(N.x, T.x) + t, N.y, T.y).slice(0, md)] : [...pd.map((J) => bt + J), ...o.around(Math.min(N.x, T.x) - t, Math.max(N.x, T.x) + t, N.y, T.y)], Nt = (J, W, st) => [N, { x: J, y: N.y }, { x: J, y: st }, { x: W, y: st }, { x: W, y: T.y }, T];
    let xt = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: At[0], x2: _t[0], y: ee[0] };
    const Be = At.map((J) => zn(r, N.y, N.x, J, j) + o.h(N.y, N.x, J)), ye = _t.map((J) => zn(r, T.y, J, T.x, j) + o.h(T.y, J, T.x)), nt = At.map((J) => x(j, [N, { x: J, y: N.y }])), S = _t.map((J) => x(j, [{ x: J, y: T.y }, T])), A = /* @__PURE__ */ new Map(), V = (J) => {
      let W = A.get(J);
      return W || A.set(J, W = {
        up: At.map((st) => cr(a, st, N.y, J, j) + o.v(st, N.y, J)),
        down: _t.map((st) => cr(a, st, J, T.y, j) + o.v(st, J, T.y)),
        cu: new Float64Array(At.length).fill(NaN),
        cd: new Float64Array(_t.length).fill(NaN)
      }), W;
    }, [G, U] = [Math.min(...At, ..._t), Math.max(...At, ..._t)], F = /* @__PURE__ */ new Map(), q = (J, W, st) => {
      let jt = F.get(J);
      if (!jt) {
        F.set(J, jt = []);
        const yt = lr(a);
        for (let vt = Ri(yt, G + 1); vt < yt.length && yt[vt] < U - 1; vt++) {
          const Jt = yt[vt], Fe = a.get(Jt), Pt = /* @__PURE__ */ new Set();
          for (const Kt of Fe)
            Kt.net !== j && !Pt.has(Kt.net) && p(J, Kt.lo, Kt.hi) && (Pt.add(Kt.net), jt.push(Jt));
        }
      }
      const [Xt, Rt] = [Math.min(W, st), Math.max(W, st)];
      let Mt = 0;
      for (const yt of jt) p(yt, Xt, Rt) && Mt++;
      return Mt;
    }, it = (J) => {
      for (const W of J) {
        const st = V(W);
        for (let jt = 0; jt < At.length; jt++) {
          const Xt = At[jt];
          for (let Rt = 0; Rt < _t.length; Rt++) {
            const Mt = _t[Rt], yt = Be[jt] + st.up[jt] + zn(r, W, Math.min(Xt, Mt), Math.max(Xt, Mt), j) + o.h(W, Xt, Mt) + st.down[Rt] + ye[Rt] + fd * Ke(W);
            if (yt > xt.cost) continue;
            Number.isNaN(st.cu[jt]) && (st.cu[jt] = x(j, [{ x: Xt, y: N.y }, { x: Xt, y: W }])), Number.isNaN(st.cd[Rt]) && (st.cd[Rt] = x(j, [{ x: Mt, y: W }, { x: Mt, y: T.y }]));
            const vt = nt[jt] + st.cu[jt] + q(W, Xt, Mt) + st.cd[Rt] + S[Rt];
            if (yt === xt.cost && Mo * vt >= xt.rank) continue;
            const Jt = Mo * vt + m(j, Nt(Xt, Mt, W)) + (kt.size && !kt.has(Xt) ? kg : 0) + (Mt === Ct ? Mg : 0) + (T.x - Mt < Ko ? hr : 0);
            if ((yt < xt.cost || Jt < xt.rank) && (xt = { cost: yt, rank: Jt, n: vt, x1: Xt, x2: Mt, y: W }), yt === 0 && Jt === 0) return !0;
          }
        }
      }
      return !1;
    };
    if (!it(ee) && K === void 0 && xt.n > 0 && rn-- > 0) {
      const J = [];
      for (let W = Math.ceil((Math.min(N.y, T.y) + L) / L) * L; W <= Math.max(N.y, T.y) - L; W += L) ee.includes(W) || J.push(W);
      it(J.sort((W, st) => Math.abs(W - bt) - Math.abs(st - bt)));
    }
    return c[I] = mn(Nt(xt.x1, xt.x2, xt.y)), y(c[I], j, I), Ae[I] = xt;
  }, ns = [];
  n.forEach((I, N) => {
    c[N] || Rs(N).n > 0 && I.y === void 0 && I.xa === void 0 && I.xb === void 0 && ns.push(N);
  });
  for (let I = 0, N = ns.length > 0; !i && I < 2 && N; I++) {
    N = !1;
    for (const T of ns) {
      const j = c[T];
      b(T), Rs(T), N || (N = j.length !== c[T].length || j.some((K, tt) => K.x !== c[T][tt].x || K.y !== c[T][tt].y));
    }
  }
  const ze = (I, N) => {
    for (let T = 0; T < I.length - 1; T++)
      for (let j = 0; j < N.length - 1; j++) {
        const [K, tt, ft, mt] = I[T].y === I[T + 1].y ? [I[T], I[T + 1], N[j], N[j + 1]] : [N[j], N[j + 1], I[T], I[T + 1]];
        if (!(K.y !== tt.y || ft.x !== mt.x) && p(ft.x, Math.min(K.x, tt.x), Math.max(K.x, tt.x)) && p(K.y, Math.min(ft.y, mt.y), Math.max(ft.y, mt.y)))
          return !0;
      }
    return !1;
  };
  let Ln = i ? 0 : 6;
  for (let I = 0; I < ns.length; I++)
    for (let N = I + 1; N < ns.length && Ln > 0; N++) {
      const [T, j] = [ns[I], ns[N]];
      if (n[T].net === n[j].net || !ze(c[T], c[j])) continue;
      Ln--;
      const K = () => x(n[T].net, c[T]) + x(n[j].net, c[j]), [tt, ft, mt, Tt, Ct, bt] = [K(), Ae[T].cost + Ae[j].cost, c[T], c[j], Ae[T], Ae[j]];
      b(T), b(j), Rs(j), Rs(T), !(K() < tt && Ae[T].cost + Ae[j].cost <= ft) && ([Ae[T], Ae[j]] = [Ct, bt], b(T), b(j), c[T] = mt, c[j] = Tt, y(mt, n[T].net, T), y(Tt, n[j].net, j));
    }
  return { routes: c, junctions: Pg(n.map((I) => I.net), c) };
}
function tl(n, t, e = pt / 2) {
  const s = n.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: t[a], p: o[c], q: r }))), i = [];
  for (let o = 0; o < s.length; o++)
    for (let a = o + 1; a < s.length; a++) {
      const [r, c] = [s[o], s[a]];
      if (r.net === c.net) continue;
      const d = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < e, h = !d && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < e;
      if (!d && !h) continue;
      const u = d ? "x" : "y", p = Math.max(Math.min(r.p[u], r.q[u]), Math.min(c.p[u], c.q[u])), m = Math.min(Math.max(r.p[u], r.q[u]), Math.max(c.p[u], c.q[u]));
      m - p > 0.5 && i.push({ dir: d ? "h" : "v", c: d ? r.p.y : r.p.x, lo: p, hi: m });
    }
  return i;
}
function Cg(n, t, e, s, i = pt) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, d) => {
    const h = `${c}|${e[d][1]}`;
    (o.get(h) ?? o.set(h, []).get(h)).push(d);
  });
  const a = (c, d, h, u, p, m) => (o.get(`${c}|${d}`) ?? []).some((x) => {
    const y = n[x];
    for (let b = 0; b < y.length - 1; b++) {
      const [g, v] = [y[b], y[b + 1]];
      if (h ? g.y !== v.y || Math.abs(g.y - u) > 0.5 : g.x !== v.x || Math.abs(g.x - u) > 0.5) continue;
      const [$, C] = h ? [Math.min(g.x, v.x), Math.max(g.x, v.x)] : [Math.min(g.y, v.y), Math.max(g.y, v.y)];
      if ($ <= p + 0.5 && m - 0.5 <= C) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < n.length; c++) {
    const d = n[c];
    for (let h = 0; h < d.length - 1; h++) {
      const [u, p] = [d[h], d[h + 1]], m = u.y === p.y;
      for (const { id: x, r: y } of s) {
        if (x === e[c][0] || x === e[c][1]) continue;
        const [b, g, v, $] = [y.x - i, y.x + y.w + i, y.y - i, y.y + y.h + i], [C, w] = m ? [Math.max(Math.min(u.x, p.x), b), Math.min(Math.max(u.x, p.x), g)] : [Math.max(Math.min(u.y, p.y), v), Math.min(Math.max(u.y, p.y), $)];
        (m ? v + 0.5 < u.y && u.y < $ - 0.5 : b + 0.5 < u.x && u.x < g - 0.5) && w - C > i + 0.5 && !a(t[c], x, m, m ? u.y : u.x, C, w) && r.push({ dir: m ? "h" : "v", c: m ? u.y : u.x, r: y, id: x, n: c });
      }
    }
  }
  return r;
}
function Ag(n, t) {
  const e = [];
  return n.forEach((s, i) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [a, r] = [s[o], s[o + 1]], c = a.y === r.y;
      for (const { id: d, r: h } of t)
        (c ? h.y + 0.5 < a.y && a.y < h.y + h.h - 0.5 && Math.max(a.x, r.x) > h.x + 0.5 && Math.min(a.x, r.x) < h.x + h.w - 0.5 : h.x + 0.5 < a.x && a.x < h.x + h.w - 0.5 && Math.max(a.y, r.y) > h.y + 0.5 && Math.min(a.y, r.y) < h.y + h.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: h, id: d, n: i });
    }
  }), e;
}
function Ng(n) {
  const t = [];
  for (const e of n)
    for (let s = 0; s < e.length - 1; s++) {
      const [i, o] = [e[s], e[s + 1]];
      i.y === o.y && i.x !== o.x && Ke(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && Ke(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function Pg(n, t) {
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
        const u = /* @__PURE__ */ new Set();
        for (const [p, m] of a)
          if (p.x === m.x && Math.abs(p.x - d.x) < 0.5) {
            const x = Math.min(p.y, m.y), y = Math.max(p.y, m.y);
            d.y >= x - 0.5 && d.y <= y + 0.5 && (x < d.y - 0.5 && u.add("u"), y > d.y + 0.5 && u.add("d"));
          } else if (p.y === m.y && Math.abs(p.y - d.y) < 0.5) {
            const x = Math.min(p.x, m.x), y = Math.max(p.x, m.x);
            d.x >= x - 0.5 && d.x <= y + 0.5 && (x < d.x - 0.5 && u.add("l"), y > d.x + 0.5 && u.add("r"));
          }
        u.size >= 3 && s.push({ x: d.x, y: d.y, net: i });
      }
  }
  return s;
}
function yd(n, t) {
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
function mn(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const ro = 5, lo = 6;
function el(n, t = ro, e = lo, s) {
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
    const h = (u) => a[u].y === a[u + 1].y ? Math.sign(a[u + 1].x - a[u].x) : 0;
    for (let u = 0; u < a.length - 1; ) {
      const p = h(u);
      let m = u;
      for (; p && m + 1 < a.length - 1 && h(m + 1) === p; ) m++;
      if (!p) {
        u++;
        continue;
      }
      const [x, y] = [a[u], a[m + 1]], b = (M) => M > 0 && M < a.length - 1 ? Ig : e + t, [g, v] = p > 0 ? [u, m + 1] : [m + 1, u], $ = Math.min(x.x, y.x) + b(g), C = Math.max(x.x, y.x) - b(v), w = [];
      for (let M = o($); M < i.length && i[M].x < C; M++) {
        const O = i[M];
        O.net !== r && x.y > O.y1 + 1 && x.y < O.y2 - 1 && w.push(O.x);
      }
      w.sort((M, O) => p * (M - O));
      for (const [M, O] of w.entries()) {
        if (M > 0 && Math.abs(O - w[M - 1]) <= 2 * t) continue;
        let k = u;
        for (; k < m && p * (O - a[k + 1].x) > 0; ) k++;
        d[k].push(O);
      }
      u = m + 1;
    }
    return d;
  });
}
function Lg(n, t, e = ro, s = lo) {
  const i = n.map((r, c) => ({ pts: r, net: t[c] })), o = el(i, e, s), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((d, h) => {
      const [u, p] = [r[h], r[h + 1]];
      for (const m of d)
        h > 0 && r[h - 1].x === u.x && Math.abs(m - u.x) < s + e ? a.push({ corner: u.x, x: m }) : h + 1 < r.length - 1 && r[h + 2].x === p.x && Math.abs(p.x - m) < s + e && a.push({ corner: p.x, x: m });
    })
  ), a;
}
function up(n, t = lo, e, s = ro, i) {
  const o = mn(n);
  if (o.length < 2) return "";
  const a = pp(o, e, t, s);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (h) => {
    for (const u of a.segs[h] ?? []) r += u.lead + u.arc;
  };
  for (let h = 1; h < o.length - 1; h++) {
    c(h - 1);
    const [u, p, m] = [o[h - 1], o[h], o[h + 1]], x = Math.hypot(p.x - u.x, p.y - u.y), y = Math.hypot(m.x - p.x, m.y - p.y), b = Math.min(t, x / 2, y / 2);
    if (u.x === p.x && p.x === m.x || u.y === p.y && p.y === m.y) continue;
    if (b <= 0 || i != null && i.has(`${p.x},${p.y}`) || a.merged.has(h)) {
      r += `L${p.x} ${p.y}`;
      continue;
    }
    const g = p.x - Math.sign(p.x - u.x) * b, v = p.y - Math.sign(p.y - u.y) * b, $ = p.x + Math.sign(m.x - p.x) * b, C = p.y + Math.sign(m.y - p.y) * b;
    r += `L${g} ${v}Q${p.x} ${p.y} ${$} ${C}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${r}L${d.x} ${d.y}`;
}
const Ig = 3;
function pp(n, t, e, s) {
  const i = /* @__PURE__ */ new Set();
  return { segs: n.slice(0, -1).map((a, r) => {
    const c = n[r + 1], d = t == null ? void 0 : t[r];
    if (!(d != null && d.length) || a.y !== c.y) return [];
    const h = Math.sign(c.x - a.x), u = (m) => h > 0 === m ? 1 : 0, p = [];
    return d.forEach((m, x) => {
      const y = x === 0 && r > 0 && n[r - 1].x === a.x && Math.abs(m - a.x) < e + s, b = !y && x === d.length - 1 && r + 1 < n.length - 1 && n[r + 2].x === c.x && Math.abs(c.x - m) < e + s;
      if (y) {
        const g = n[r - 1].y > a.y, v = m + h * s;
        i.add(r);
        const $ = Math.abs(v - a.x) / 2;
        p.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: $, ry: $, sweep: u(g), arc: `A${$} ${$} 0 0 ${u(g)} ${v} ${a.y}` });
      } else if (b) {
        const g = n[r + 2].y < c.y, v = { x: m - h * s, y: a.y };
        i.add(r + 1);
        const $ = Math.abs(c.x - v.x) / 2;
        p.push({ x: m, lead: `L${v.x} ${v.y}`, from: v, rx: $, ry: $, sweep: u(g), arc: `A${$} ${$} 0 0 ${u(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: m - h * s, y: a.y };
        p.push({ x: m, lead: `L${g.x} ${g.y}`, from: g, rx: s, ry: s, sweep: u(!0), arc: `A${s} ${s} 0 0 ${u(!0)} ${m + h * s} ${a.y}` });
      }
    }), p;
  }), merged: i };
}
function Rg(n) {
  if (Number.isInteger(n)) return n;
  const t = n * 100, e = Math.round(t);
  return Math.abs(Math.abs(t - Math.trunc(t)) - 0.5) > 1e-6 ? e / 100 : +n.toFixed(2);
}
function jg(n, t, e = ro, s = lo, i = 50) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return { arc: "", gap: "" };
  const o = mn(n), a = e * Math.cos(i * Math.PI / 180), r = Rg;
  let c = "", d = "";
  for (const h of pp(o, t, s, e).segs.flat()) {
    c += `M${h.from.x} ${h.from.y}${h.arc}`;
    const u = h.sweep === 1 ? 1 : -1, p = Math.sign(h.x - h.from.x) || 1, m = h.from.x + p * h.rx, x = p > 0 == u > 0, y = (v) => {
      const $ = Math.max(-1, Math.min(1, (v - m) / h.rx));
      return { x: v, y: h.from.y + (x ? -1 : 1) * h.ry * Math.sqrt(1 - $ * $) };
    }, b = y(h.x - p * a), g = y(h.x + p * a);
    d += `M${r(b.x)} ${r(b.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(g.x)} ${r(g.y)}`;
  }
  return { arc: c, gap: d };
}
function gd(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function Pl(n, t) {
  return t.x >= n.x && t.y >= n.y && t.x + t.w <= n.x + n.w && t.y + t.h <= n.y + n.h;
}
function Ll(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
const Dg = "PACK", fp = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function zg(n, t) {
  const e = typeof n == "string" ? n.split(",").map((i) => i.trim()) : [], s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(fp.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function Fs(n, t, e) {
  var i, o;
  return n ? (t === "in" ? n.inputs[e] : n.outputs[e]) === "DATA" && !!((o = (i = n.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function bd(n, t, e) {
  return Fs(n, t, e) ? "bundle" : "";
}
function Bg(n, t) {
  var o;
  const e = ((o = n.variadic) == null ? void 0 : o.max) ?? Object.keys(n.inputs).length, s = zg(t.keys, e), i = { ...n.labels ?? {} };
  return s.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...n, labels: i } : n;
}
const Fg = "UNPACK", Hg = ["REAL", "BOOL", "INT", "TEXT"], Wg = 16;
function Ug(n) {
  if (typeof n != "string") return [];
  const t = [];
  for (const e of n.split(",")) {
    const [s, i = ""] = e.trim().split(":", 2).map((a) => a.trim()), o = i.toUpperCase() || "REAL";
    fp.test(s) && Hg.includes(o) && !t.some(([a]) => a === s) && t.push([s, o]);
  }
  return t.slice(0, Wg);
}
const vd = /* @__PURE__ */ new WeakMap();
function Vg(n, t) {
  const e = Ug(t.keys), s = e.map(([a, r]) => `${a}:${r}`).join(",");
  let i = vd.get(n);
  i || vd.set(n, i = /* @__PURE__ */ new Map());
  let o = i.get(s);
  return o || i.set(s, o = { ...n, outputs: Object.fromEntries(e) }), o;
}
const zs = "CFG", be = "kind", ks = "preset", Kg = "BLIND_CFG";
function Il(n, t) {
  const e = t == null ? void 0 : t[be];
  return typeof e == "string" && e ? e : String(n.params[be] ?? "blind");
}
function Rl(n, t) {
  var e;
  return (e = n.schemas) == null ? void 0 : e[Il(n, t ?? n.params)];
}
function mp(n, t) {
  var a;
  const e = Il(n, t), s = (a = n.schemas) == null ? void 0 : a[e];
  if (!s) return n;
  const i = {}, o = { [be]: n.meta[be] ?? {} };
  o[ks] = { options: ["", ...Object.keys(s.presets)], presets: s.presets };
  for (const [r, c] of Object.entries(s.fields)) {
    const { default: d, ...h } = c;
    i[r] = d, o[r] = h;
  }
  return {
    ...n,
    cfgKind: e,
    params: { [be]: e, [ks]: "", ...i },
    meta: o,
    port_desc: { ...n.port_desc, ...s.texts.preset ? { [ks]: s.texts.preset } : {}, ...s.texts.fields }
  };
}
function xd(n) {
  const t = Rl(n);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(n.params).filter((s) => {
      var i;
      return ((i = n.meta[s]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function Gg(n, t) {
  var e;
  return ((e = Rl(n)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function qg(n, t) {
  var e, s;
  return ((s = (e = n.schemas) == null ? void 0 : e[t]) == null ? void 0 : s.texts.title) ?? t;
}
function yp(n, t) {
  var e, s;
  return ((s = (e = n.meta[ks]) == null ? void 0 : e.presets) == null ? void 0 : s[t]) ?? {};
}
function Xg(n, t, e) {
  const s = yp(n, t);
  return e in s ? s[e] : n.params[e];
}
function Go(n, t, e) {
  const s = n.params[e], i = yp(n, String(t[ks] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== s || e in i ? "set" : null : e in i && i[e] !== s ? "preset" : null;
}
function sl(n) {
  return n.cfg ? Object.keys(n.params).filter((t) => {
    var e;
    return (e = n.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function Jg(n, t) {
  const e = sl(n);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const s = [...new Set(e.map((i) => String(n.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...s].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => n.meta[o].group === i) })).filter((i) => i.keys.length);
}
function Yg(n, t) {
  var e;
  return (e = n == null ? void 0 : n.fields[t]) == null ? void 0 : e.default;
}
function Zg(n, t, e) {
  return e.filter((s) => Go(n, t, s) !== null);
}
function gp(n) {
  return n.type !== Kg ? n : { ...n, type: zs, params: { [be]: "blind", ...n.params ?? {} } };
}
const Qg = ["BOOL", "REAL", "INT", "TEXT", "DATA"], tb = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function bp(n, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(n) && !tb.has(n) && !t.includes(n);
}
function nl(n, t, e = []) {
  const s = n == null ? void 0 : n.ports, i = s && typeof s == "object" && !Array.isArray(s) ? s[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, d = r.type ?? "REAL";
    typeof c != "string" || !bp(c, e) || o.has(c) || !Qg.includes(d) || (o.add(c), a.push({ ...r, type: d }));
  }
  return a;
}
const $d = /* @__PURE__ */ new WeakMap();
function ma(n, t) {
  var p;
  const e = t && "ports" in t ? t : n.params, s = e == null ? void 0 : e.ports, i = s && typeof s == "object" ? $d.get(s) : void 0;
  if (i && i.base === n) return i.entry;
  const o = ((p = n.code) == null ? void 0 : p.reserved) ?? [], a = { in: nl(e, "in", o), out: nl(e, "out", o) }, r = (m) => Object.fromEntries(a[m].map((x) => [x.name, x.type])), c = {};
  for (const m of [...a.in, ...a.out]) typeof m.desc == "string" && m.desc.trim() && (c[m.name] = m.desc.trim());
  const d = (m) => a[m].filter((x) => x.type === "DATA" && x.bundle === !0).map((x) => x.name), h = { in: d("in"), out: d("out") }, u = { ...n, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: h };
  return s && typeof s == "object" && $d.set(s, { base: n, entry: u }), u;
}
const wd = /* @__PURE__ */ new WeakMap();
function eb(n, t = {}) {
  const e = n.optional_outputs;
  if (!e) return n;
  const s = (r) => {
    const c = t[e[r]] ?? n.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => s(r) ? "1" : "0").join("");
  let o = wd.get(n);
  o || wd.set(n, o = /* @__PURE__ */ new Map());
  let a = o.get(i);
  if (!a) {
    const r = Object.fromEntries(Object.entries(n.outputs).filter(([c]) => !(c in e) || s(c)));
    a = Object.keys(r).length === Object.keys(n.outputs).length ? n : { ...n, outputs: r }, o.set(i, a);
  }
  return a;
}
function et(n, t) {
  if (!t) return;
  const e = n.get(t.type);
  return (e == null ? void 0 : e.type) === Dg ? Bg(e, t.params) : (e == null ? void 0 : e.type) === Fg ? Vg(e, t.params) : (e == null ? void 0 : e.type) === zs ? mp(e, t.params) : e != null && e.optional_outputs ? eb(e, t.params) : e != null && e.code ? ma(e, t.params) : e;
}
function sb(n, t) {
  const e = (s) => nl(n, s, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function nb(n, t) {
  const e = new Set([...n.in, ...n.out].map((i) => i.name)), s = t === "in" ? "x" : "y";
  if (!e.has(s)) return s;
  for (let i = 2; ; i++) if (!e.has(`${s}${i}`)) return `${s}${i}`;
}
function ib(n, t, e) {
  return n[t].length >= e ? n : { ...n, [t]: [...n[t], { name: nb(n, t), type: "REAL" }] };
}
function ob(n, t, e) {
  return { ...n, [t]: n[t].filter((s, i) => i !== e) };
}
function kd(n, t, e, s) {
  const i = [...n[t]], o = e + s;
  return o < 0 || o >= i.length ? n : ([i[e], i[o]] = [i[o], i[e]], { ...n, [t]: i });
}
function ab(n, t, e, s) {
  return { ...n, [t]: n[t].map((i, o) => o === e ? { ...i, ...s } : i) };
}
function pr(n, t) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const i of [...n.in, ...n.out]) s.set(i.name, (s.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    n[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      bp(o.name, t) ? (s.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !rb(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function rb(n, t) {
  return n === "BOOL" ? typeof t == "boolean" || typeof t == "number" : n === "REAL" || n === "INT" ? typeof t == "number" || typeof t == "boolean" : n === "TEXT" ? typeof t == "string" : !0;
}
function Fn(n) {
  const t = (e, s) => {
    const i = { name: e.name, type: e.type };
    s && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), s && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: n.in.map((e) => t(e, !0)), out: n.out.map((e) => t(e, !1)) };
}
const ya = "BUNDLE";
function fr(n) {
  return n.type === "DATA" && n.bundle === !0 ? ya : n.type;
}
function lb(n) {
  return n === ya ? { type: "DATA", bundle: !0 } : { type: n, bundle: void 0 };
}
function cb(n, t) {
  const e = (s) => {
    const i = {};
    for (const o of t[s]) i[o.name] = null;
    for (const o of n[s]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function db(n, t) {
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
function hb(n, t) {
  return t == null ? "" : n === "TEXT" && typeof t == "string" ? t : n === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function jl(n, t) {
  return n.max[t] === void 0;
}
function vp(n, t) {
  const e = { ...n.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [s, i] of Object.entries(t))
      s in e && typeof i == "number" && (e[s] = Math.round(Math.min(Math.max(i, n.min[s]), n.max[s] ?? 1 / 0)));
  return e;
}
function ub(n, t, e) {
  const s = { ...n }, i = Math.max(t.in.length, t.out.length);
  "ports" in s && i > s.ports && (s.ports = i);
  const o = ol(e);
  return "chars" in s && o > s.chars && (s.chars = o), s;
}
function qo(n, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, s]) => e in n.limits && s !== n.limits[e]));
}
function Md(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [s, i] of Object.entries(t)) {
    const o = n.max[s] ?? 1 / 0;
    (!Number.isInteger(i) || i < n.min[s] || i > o) && e.set(s, jl(n, s) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function il(n, t) {
  return Object.fromEntries(Object.entries(qo(n, t)).filter(([e]) => !jl(n, e)));
}
function pb(n, t, e) {
  const s = il(n, vp(n, t)), i = il(n, e);
  return Object.entries(i).some(([o, a]) => s[o] !== a);
}
function fb(n) {
  return n.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function ol(n) {
  return [...n].length;
}
function Sd(n, t = []) {
  return [
    ...n.filter((e) => e.type === _d).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((s) => s.type === _d).map((s) => `${e.id}/${s.id}`))
  ];
}
const _d = "PY";
function Ed(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Dl(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const mb = /^(r|u|f|b|br|rb|fr|rf)$/i;
function xp(n, t) {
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
      if ((n[d] === '"' || n[d] === "'") && mb.test(h))
        r = h, e += h, s = d;
      else {
        e += i === "." ? h : t(h), i = "a", s = d;
        continue;
      }
    }
    const c = n[s];
    if (c === '"' || c === "'") {
      const d = n.startsWith(c.repeat(3), s), h = d ? c.repeat(3) : c;
      let u = s + h.length;
      for (; u < n.length && !n.startsWith(h, u); ) {
        if (n[u] === "\\") u++;
        else if (!d && n[u] === `
`) break;
        u++;
      }
      u = Math.min(u + h.length, n.length);
      let p = n.slice(s, u);
      /f/i.test(r) && (p = p.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, x) => x === void 0 ? m : `{${o(x)}}`)), e += p, i = "a", s = u;
      continue;
    }
    e += a, /\s/.test(a) || (i = a), s++;
  }
  return e;
}
function $p(n) {
  const t = /* @__PURE__ */ new Set();
  return xp(n, (e) => (t.add(e), e)), t;
}
function yb(n, t, e) {
  return !t || t === e || $p(n).has(e) ? n : xp(n, (s) => s === t ? e : s);
}
const al = "# inputs:", zl = "# outputs:";
function gb(n) {
  const t = (s) => s.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${al} ${t(n.in)}   outputs: ${t(n.out)}`;
  return e.length <= 88 ? [e] : [`${al} ${t(n.in)}`, `${zl} ${t(n.out)}`];
}
function wp(n, t, e = !1) {
  var o, a;
  const s = n.split(`
`);
  let i = 0;
  if ((o = s[0]) != null && o.startsWith(al)) i = (a = s[1]) != null && a.startsWith(zl) ? 2 : 1;
  else if (!e) return n;
  return [...gb(t), ...s.slice(i)].join(`
`);
}
const bb = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function vb(n, t, e, s) {
  var c;
  const i = wp(n, t, !0);
  if (e === "in") return i;
  const o = t.out.find((d) => d.name === s);
  if (!o || $p(n).has(s)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(zl) ? 2 : 1;
  return a.splice(r, 0, `${s} = ${bb[o.type]}`), a.join(`
`);
}
const kp = { s: 1, min: 60, h: 3600, d: 86400, w: 604800 }, xb = { s: 1, sec: 1, m: 60, min: 60, h: 3600, d: 86400, w: 604800 };
function $b(n) {
  return !!n && n.trim() in kp;
}
function Mp(n, t) {
  if (!$b(t)) return null;
  const e = n.trim().toLowerCase().replace(/,/g, ".");
  if (!e) return null;
  const s = /(\d+\.?\d*|\.\d+)\s*(sec|min|s|m|h|d|w)(?![a-z])/y;
  let i = 0, o = 0;
  for (; o < e.length; ) {
    for (; e[o] === " "; ) o++;
    s.lastIndex = o;
    const a = s.exec(e);
    if (!a) return null;
    i += Number(a[1]) * xb[a[2]], o = s.lastIndex;
  }
  return Number.isFinite(i) ? Number((i / kp[t.trim()]).toPrecision(10)) : null;
}
function Bl(n, t) {
  return n === t || (n === "INT" || n === "BOOL") && t === "REAL";
}
function ds(n, t, e, s) {
  const i = n.block(t), o = i && et(n.catalog, i);
  return s === "in" ? i && ke(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function mr(n, t, e, s) {
  const i = n.block(t);
  return Fs(i && et(n.catalog, i), s, e);
}
function Ee(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function ii(n) {
  return `${n[0]}.${n[1]}`;
}
function Sp(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => ii(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function _p(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function wb(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const r of n.plan.wires)
    r.delay || s && Vs(r, s) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  for (const [r, c] of Qb(n.plan)) (i.get(r) ?? i.set(r, []).get(r)).push(c);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function So(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = ds(n, i.id, i.name, "out"), r = ds(n, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var x, y, b;
    return !!((b = (y = n.catalog.get(((x = n.block(m.id)) == null ? void 0 : x.type) ?? "")) == null ? void 0 : y.stale) != null && b.includes(m.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Bl(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const d = { from: [i.id, i.name], to: [o.id, o.name] }, h = _p(n, o.id, o.name), u = h && !(s && Vs(h, s)) ? h : void 0;
  if (u && Vs(u, d)) return { ok: !1, reason: l("Already connected") };
  wb(n, i.id, o.id, u ?? s) && (d.delay = !0);
  const p = Sp(n, ii(d.from));
  return p !== void 0 && (d.x = p), { ok: !0, wire: d, replaces: u };
}
class Ge {
  constructor(t, e, s = l("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => Vs(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => Vs(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => Vs(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class yr {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => ii(e.from) === this.net);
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
class Oi {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => Ee(e) === this.key);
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
class kb {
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
class qe {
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
const Mb = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function Ka(n) {
  return n === "TEXT" ? "" : n === "DATA" ? {} : n === "BOOL" ? !1 : 0;
}
function Sb(n) {
  return n === "BOOL" ? "bool" : n === "TEXT" ? "text" : n === "DATA" ? "json" : "number";
}
function _b(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Ep(n, t) {
  const e = n.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function Xo(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).filter(([i]) => {
    var o;
    return !Mb.has(((o = n.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = n.meta[i] ?? {}, r = _b(i, o, a);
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
  for (const [i, o] of Object.entries(ke(n, t)))
    s.push({
      key: i,
      kind: Sb(o),
      type: o,
      default: n.input_defaults[i] ?? Ka(o),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function se(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Od(n, t) {
  let e;
  if (n.kind === "bool") e = !!t;
  else if (n.kind === "entity" || n.kind === "text" && n.type !== "TEXT") e = String(t).trim();
  else if (n.kind === "text") e = String(t);
  else if (n.kind === "json") {
    const s = String(t).trim();
    if (!s) return { ok: !0, value: void 0 };
    const i = us(s);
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
      const i = se(s) ?? Mp(s, n.meta.unit);
      if (i === null) return { ok: !1, error: l("Not a number") };
      if (n.meta.min !== void 0 && i < n.meta.min) return { ok: !1, error: l("At least {n}", { n: n.meta.min }) };
      if (n.meta.max !== void 0 && i > n.meta.max) return { ok: !1, error: l("At most {n}", { n: n.meta.max }) };
      e = i;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function wt(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : typeof n == "string" ? n : JSON.stringify(n);
}
function Eb(n, t, e) {
  const s = n.block(t), i = s && et(n.catalog, s), o = s && ke(i, s.params)[e];
  if (!s || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : i.input_defaults[e] ?? Ka(o), explicit: a, type: o };
}
const Td = 16;
function Fl(n, t, e) {
  if (!t || t.box || t.category === "ref" || t.category === "jump" || n.type === _s || n.type === Lt) return [];
  const s = [];
  return Object.entries(ke(t, n.params)).forEach(([i, o], a) => {
    var m;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(n.params, i), c = r ? n.params[i] : t.input_defaults[i] ?? Ka(o), d = o === "TEXT" ? JSON.stringify(c) : wt(c), h = d.length > Td ? `${d.slice(0, Td - 1)}…` : d, u = (m = n.neg) != null && m.includes(i) ? -11 : -7, p = h.length * 6 + 6;
    s.push({ name: i, type: o, explicit: r, full: d, text: h, x: u - p, y: Oe + a * Wt + Wt / 2 - 7, w: p, h: 14 });
  }), s;
}
function Ob(n, t, e) {
  return Math.max(0, ...Fl(n, t, e).map((s) => -s.x));
}
class zi {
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
function Tb(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const o = { ...i.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const a = new zi(t, { params: o });
  return a.label = l("Constant"), a;
}
function Cb(n, t, e) {
  const s = n.block(t), i = s && et(n.catalog, s), o = i == null ? void 0 : i.variadic;
  if (!s || !i || !o || e < o.min || e > o.max || e === ha(i, s.params)) return null;
  const a = new Set(Object.keys(ke(i, { [bn]: e }))), r = (u) => u in i.inputs && !a.has(u), c = Object.fromEntries(Object.entries(s.params).filter(([u]) => !r(u)));
  e === o.min ? delete c[bn] : c[bn] = e;
  const d = [], h = n.plan.wires.filter((u) => u.to[0] === t && r(u.to[1]));
  return h.length && d.push(new Ge(h, [])), d.push(new zi(t, { params: c, neg: (s.neg ?? []).filter((u) => !r(u)) })), new qe(d, e > ha(i, s.params) ? l("Add input") : l("Remove input"));
}
class Ab {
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
function Cd(n) {
  const t = {};
  return n.name.trim() || (t.name = l("Name missing")), n.mode !== "event" && n.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Op(n, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (Tp(t)) return !String(n.params.service ?? "").includes(".");
  const e = n.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Tp(n) {
  return !!n && n.inputs.IN === "DATA" && "service" in n.params && "entity_id" in n.params;
}
function Nb(n, t) {
  return n.filter((e) => Op(e, et(t, e))).length;
}
const on = "USER:", Pb = "user", Lb = "#5c6bc0";
function ue(n) {
  return n.startsWith(on);
}
function Ys(n) {
  return on + n;
}
function Ib(n) {
  if (n.ports) return n.ports;
  const t = new Map(n.blocks.map((s) => [s.id, s])), e = (s) => {
    const i = t.get(s), o = i == null ? void 0 : i.type.slice(i.type.lastIndexOf("_") + 1), a = o === "BOOL" || o === "TEXT" || o === "DATA" ? o : "REAL";
    return { id: s, label: String((i == null ? void 0 : i.params.name) ?? s), type: a };
  };
  return { inputs: n.inputs.map(e), outputs: n.outputs.map(e) };
}
const Cp = "@";
function Rb(n) {
  return n.blocks.flatMap(
    (t) => Object.entries(t.tparams ?? {}).map(([e, s]) => ({ id: `${Cp}${t.id}.${e}`, block: t.id, param: e, label: s.trim() || e }))
  );
}
function jb(n, t) {
  const e = { params: {}, meta: {}, port_desc: {}, labels: {} }, s = new Map(n.blocks.map((i) => [i.id, i]));
  for (const i of Rb(n)) {
    const o = s.get(i.block), a = o && (t == null ? void 0 : t.get(o.type)), r = o == null ? void 0 : o.params[i.param];
    e.params[i.id] = r !== void 0 ? r : (a == null ? void 0 : a.params[i.param]) ?? null, e.labels[i.id] = i.label;
    const c = a == null ? void 0 : a.meta[i.param];
    c && (e.meta[i.id] = { ...c });
    const d = a == null ? void 0 : a.port_desc[i.param];
    d && (e.port_desc[i.id] = d);
  }
  return e;
}
function Ad(n, t) {
  const { inputs: e, outputs: s } = Ib(n), i = t ? zb(n, e, s, t) : void 0, o = new Map(n.blocks.map((d) => [d.id, d])), a = (d) => {
    var u;
    const h = (u = o.get(d.id)) == null ? void 0 : u.params.IN;
    return h ?? Ka(d.type);
  }, r = jb(n, t), c = { ...Object.fromEntries([...e, ...s].map((d) => [d.id, d.label])), ...r.labels };
  return {
    type: Ys(n.id),
    category: Pb,
    symbol: n.name || n.id,
    color: Lb,
    doc: "",
    title: n.name || n.id,
    desc: n.desc ?? "",
    // the comment of the area connection inside the type describes the port
    port_desc: { ...Object.fromEntries([...e, ...s].flatMap((d) => {
      var u, p;
      const h = (p = (u = o.get(d.id)) == null ? void 0 : u.comment) == null ? void 0 : p.trim();
      return h ? [[d.id, h]] : [];
    })), ...r.port_desc },
    labels: c,
    inputs: Object.fromEntries(e.map((d) => [d.id, d.type])),
    outputs: Object.fromEntries(s.map((d) => [d.id, d.type])),
    params: r.params,
    input_defaults: Object.fromEntries(e.map((d) => [d.id, a(d)])),
    meta: r.meta,
    ...i ? { bundles: i } : {},
    ...Db(n, new Set(e.map((d) => d.id)), new Set(s.map((d) => d.id)))
  };
}
function Db(n, t, e) {
  var a;
  const s = n.blocks.find((r) => r.type === "SETPOINT_LEARN" && r.tparams && ("curve_heat" in r.tparams || "curve_cool" in r.tparams));
  if (!s) return {};
  const i = {};
  for (const r of ["CURVE_HEAT", "CURVE_COOL"]) {
    const c = n.wires.find((d) => d.from[0] === s.id && d.from[1] === r && e.has(d.to[0]));
    c && (i[r] = c.to[0]);
  }
  const o = (a = n.wires.find((r) => r.to[0] === s.id && r.to[1] === "AT" && t.has(r.from[0]))) == null ? void 0 : a.from[0];
  return { learn: { prefix: `${Cp}${s.id}.`, ...o ? { at: o } : {}, outputs: i } };
}
function zb(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = (c, d, h) => {
    var p, m, x;
    const u = i.get(c);
    return !!(u && ((x = (m = (p = s.get(u.type)) == null ? void 0 : p.bundles) == null ? void 0 : m[d]) != null && x.includes(h)));
  }, a = t.filter((c) => c.type === "DATA" && n.wires.some((d) => d.from[0] === c.id && o(d.to[0], "in", d.to[1]))).map((c) => c.id), r = e.filter((c) => c.type === "DATA" && n.wires.some((d) => d.to[0] === c.id && o(d.from[0], "out", d.from[1]))).map((c) => c.id);
  if (!(!a.length && !r.length))
    return { ...a.length ? { in: a } : {}, ...r.length ? { out: r } : {} };
}
function Bb(n, t) {
  const e = new Map(n.map((s) => [s.type, s]));
  for (const s of t) e.set(Ys(s.id), Ad(s, e));
  return [...n.filter((s) => !ue(s.type)), ...t.map((s) => Ad(s, e))];
}
function Ap(n) {
  if (!ue(n.type)) return n.symbol;
  const t = n.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? n.symbol).slice(0, 3).toUpperCase();
}
function Fb(n, t, e) {
  var c, d;
  const s = new Set(t.blocks.filter((h) => h.type === n.type).map((h) => h.id));
  if (!s.size) return n;
  const i = (h, u, p) => {
    const m = et(e, t.blocks.find((x) => x.id === h));
    return (p === "in" ? m == null ? void 0 : m.inputs[u] : m == null ? void 0 : m.outputs[u]) ?? "REAL";
  }, o = {}, a = {};
  for (const h of t.wires)
    s.has(h.to[0]) && !(h.to[1] in n.inputs) && (o[c = h.to[1]] ?? (o[c] = i(h.from[0], h.from[1], "out"))), s.has(h.from[0]) && !(h.from[1] in n.outputs) && (a[d = h.from[1]] ?? (a[d] = i(h.to[0], h.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...n, inputs: { ...n.inputs, ...o }, outputs: { ...n.outputs, ...a }, stale: r } : n;
}
const qi = "NET_WEBHOOK";
function Np(n = (t) => crypto.getRandomValues(t)) {
  return Array.from(n(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function Hb(n, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(n)}`;
}
function Wb(n, t = Np) {
  for (const e of n) e.type === qi && (e.params = { ...e.params, webhook_id: t() });
}
function Ub(n, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === qi).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let s = 0;
  for (const o of n.blocks) {
    const a = e.get(o.id);
    o.type !== qi || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, s++);
  }
  return s;
}
function hn(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class Vb {
  constructor(t, e) {
    this.catalog = e, this.version = 0, this.pendingRefRenames = [], this.renameLog = [], this.listeners = /* @__PURE__ */ new Set(), this.plan = structuredClone(t);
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
    const s = ue(t) ? t.slice(on.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === qi && (a.webhook_id = Np()), { id: this.newId(t, i), type: t, x: e, y: s, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const s = ne(e, et(this.catalog, e));
      return e.type === Lt ? Pl(t, s) : Ll(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = ne(r, et(this.catalog, r));
      s = Math.min(s, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: s, y: i, w: o - s, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Kb = /^[A-Za-z0-9_]+$/;
function Pp(n, t, e) {
  return Kb.test(e) ? e !== t && n.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
function Gb(n) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const { from: s, to: i } of n) {
    const o = ((e = [...t].find(([, a]) => a === s)) == null ? void 0 : e[0]) ?? s;
    o === i ? t.delete(o) : t.set(o, i);
  }
  return Object.fromEntries(t);
}
class qb {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = l("Rename block");
  }
  swap(t, e, s) {
    var a;
    const i = t.block(e);
    if (!i) return;
    i.id = s, t.renameLog.push({ from: e, to: s });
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
class ci {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => Vs(i, s)));
  }
}
class Hl {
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
class ga {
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
function Vs(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class Xb {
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
class Jb {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new Wm(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    var i;
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model);
    const s = (i = this.fixup) == null ? void 0 : i.call(this, this.model);
    s && (s.do(this.model), t = new Xb([t, s], t.label)), e && this.steps.set(t, { label: t.label, d: Hm(e, this.model.plan), h: Eu(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    return this.done.at(-1) instanceof ga;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof ga;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
const Yb = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/, Zs = (n) => Yb.test(n), Qe = (n) => n.startsWith("JUMP_OUT_"), wn = (n) => n.startsWith("JUMP_IN_"), Ot = (n) => String(n.params.name ?? "").trim();
function Lp(n) {
  return n === "BOOL" || n === "TEXT" || n === "DATA" ? n : "REAL";
}
function Zb(n) {
  const t = n.blocks.filter((s) => Qe(s.type)).map(Ot), e = n.blocks.filter((s) => Zs(s.type)).map(Ot);
  return [.../* @__PURE__ */ new Set([...t.sort((s, i) => s.localeCompare(i)), ...e])].filter(Boolean);
}
function Wl(n, t) {
  const e = n.blocks.find((i) => i.id === t);
  if (!e || !Zs(e.type) || !Ot(e)) return [];
  const s = Qe(e.type) ? wn : Qe;
  return n.blocks.filter((i) => i.id !== t && s(i.type) && Ot(i) === Ot(e));
}
function Qb(n) {
  const t = /* @__PURE__ */ new Map();
  for (const e of n.blocks) Qe(e.type) && Ot(e) && !t.has(Ot(e)) && t.set(Ot(e), e.id);
  return n.blocks.filter((e) => wn(e.type) && t.has(Ot(e))).map((e) => [t.get(Ot(e)), e.id]);
}
function Ip(n, t, e) {
  const s = new Map(n.blocks.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set();
  let o = n.wires.find((a) => a.to[0] === t && a.to[1] === e);
  for (; o; ) {
    const a = s.get(o.from[0]);
    if (!a) return;
    if (!wn(a.type)) return { block: a, port: o.from[1] };
    if (i.has(a.id) || !Ot(a)) return;
    i.add(a.id);
    const c = n.blocks.filter((d) => Qe(d.type) && Ot(d) === Ot(a)).find((d) => n.wires.some((h) => h.to[0] === d.id && h.to[1] === "IN"));
    if (!c) return;
    o = n.wires.find((d) => d.to[0] === c.id && d.to[1] === "IN");
  }
}
function Nd(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = [], a = /* @__PURE__ */ new Set(), r = [[t, e]];
  for (; r.length; ) {
    const [c, d] = r.shift();
    if (!a.has(`${c}.${d}`)) {
      a.add(`${c}.${d}`);
      for (const h of n.wires) {
        if (h.from[0] !== c || h.from[1] !== d) continue;
        const u = i.get(h.to[0]);
        if (!u) continue;
        if (Qe(u.type)) {
          for (const m of n.blocks) wn(m.type) && Ot(m) === Ot(u) && Ot(u) && r.push([m.id, "OUT"]);
          continue;
        }
        const p = s == null ? void 0 : s(u, h.to[1]);
        p ? r.push([u.id, p]) : o.push({ block: u, port: h.to[1] });
      }
    }
  }
  return o;
}
function Rp(n, t, e = /* @__PURE__ */ new Set()) {
  const s = /* @__PURE__ */ new Set([...n.blocks.filter((a) => Zs(a.type)).map(Ot), ...e]), i = t.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!s.has(i)) return i;
  let o = 2;
  for (; s.has(`${i}_${o}`); ) o++;
  return `${i}_${o}`;
}
const Pd = (n, t, e, s) => {
  const i = n.block(t);
  return i && Bt(i, et(n.catalog, i)).find((o) => o.name === e && o.dir === s);
}, tv = (n, t, e, s) => {
  const i = n.block(t), o = i && et(n.catalog, i);
  return s === "out" ? o == null ? void 0 : o.outputs[e] : o == null ? void 0 : o.inputs[e];
};
function Ld(n, t, e) {
  if (!t.length) return null;
  const s = [], i = [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
  for (const c of n.plan.wires) {
    const d = n.block(c.to[0]);
    d && Qe(d.type) && Ot(d) && r.set(`${c.from[0]}.${c.from[1]}`, Ot(d));
  }
  for (const c of t) {
    const d = Lp(tv(n, c.from[0], c.from[1], "out")), h = `${c.from[0]}.${c.from[1]}`;
    let u = r.get(h);
    if (!u) {
      u = Rp(n.plan, `${c.from[0]}_${c.from[1]}`, a), a.add(u), r.set(h, u);
      const b = Pd(n, c.from[0], c.from[1], "out"), g = n.createBlock(`JUMP_OUT_${d}`, 0, 0, o);
      o.add(g.id), g.params = { name: u }, g.x = ((b == null ? void 0 : b.x) ?? 0) + 2 * L, g.y = ((b == null ? void 0 : b.y) ?? Wt) - Wt;
      const v = e(c.from[0]);
      v && (g.sheet = v), s.push(g), i.push({ from: [c.from[0], c.from[1]], to: [g.id, "IN"] });
    }
    const p = Pd(n, c.to[0], c.to[1], "in"), m = n.createBlock(`JUMP_IN_${d}`, 0, 0, o);
    o.add(m.id), m.params = { name: u };
    const x = n.catalog.get(m.type);
    m.x = ((p == null ? void 0 : p.x) ?? 0) - (x ? ie(x).w : 60) - 2 * L, m.y = ((p == null ? void 0 : p.y) ?? Wt) - Wt;
    const y = e(c.to[0]);
    y && (m.sheet = y), s.push(m), i.push({ from: [m.id, "OUT"], to: [c.to[0], c.to[1]], ...c.delay ? { delay: !0 } : {} });
  }
  return new qe([new Ge(t, []), new ci(s, i)], l("Replace with jump mark"));
}
function ev(n, t) {
  const e = (y) => Ht(n.plan, y), s = n.block(t);
  if (!s || !Zs(s.type)) return l("Not a jump mark");
  const i = Ot(s), o = Qe(s.type) ? s : n.plan.blocks.find((y) => Qe(y.type) && Ot(y) === i), a = o && n.plan.wires.find((y) => y.to[0] === o.id && y.to[1] === "IN");
  if (!o || !a) return l("The jump mark has no wired source");
  const r = n.block(a.from[0]), c = e(r ?? o), d = n.plan.blocks.filter((y) => wn(y.type) && Ot(y) === i), h = d.filter((y) => e(y) === c), u = wn(s.type) ? h.filter((y) => y.id === s.id) : h;
  if (!u.length) return l("The targets are on other sheets: move them to the sheet of the source first");
  const p = new Set(u.map((y) => y.id)), m = n.plan.wires.filter((y) => p.has(y.from[0])).map((y) => ({ from: [a.from[0], a.from[1]], to: [y.to[0], y.to[1]], ...y.delay || a.delay ? { delay: !0 } : {} })), x = [...p];
  return d.length === u.length && x.push(o.id), new qe([new Hl(x), new Ge([], m)], l("Wire jump mark"));
}
function sv(n) {
  const t = /* @__PURE__ */ new Map(), e = he(n), s = (i) => {
    var a;
    const o = Ht(n, i);
    return ((a = e.find((r) => r.id === o)) == null ? void 0 : a.name) || o;
  };
  for (const i of n.blocks) {
    if (!Zs(i.type)) continue;
    const o = Wl(n, i.id), a = Qe(i.type), r = a ? "→" : "←", c = (h) => Ht(n, h) === Ht(n, i);
    let d;
    if (!Ot(i)) d = l("no name");
    else if (!o.length) d = a ? l("→ (unused)") : l("← no source!");
    else if (a && o.length > 1) d = l("{arrow} {n} targets", { arrow: r, n: o.length });
    else if (!a && o.length > 1) d = l("← {n} senders", { n: o.length });
    else if (!c(o[0])) d = `${r} ${s(o[0])}`;
    else if (a) d = `${r} ${o[0].id}`;
    else {
      const h = n.wires.find((u) => u.to[0] === o[0].id && u.to[1] === "IN");
      d = `${r} ${h ? h.from[0] : o[0].id}`;
    }
    t.set(i.id, { label: d, ok: !!Ot(i) && (a || o.length === 1), targets: o });
  }
  return t;
}
function nv(n, t, e) {
  const s = he(n);
  return Wl(n, t).map((i) => {
    var a;
    const o = Ht(n, i);
    return { label: `${((a = s.find((r) => r.id === o)) == null ? void 0 : a.name) || o} / ${i.id}`, plan_id: n.id, sheet: o, block_id: i.id, current: o === e };
  }).sort((i, o) => Number(o.current) - Number(i.current) || i.label.localeCompare(o.label, void 0, { numeric: !0 }));
}
function iv(n, t) {
  const e = /* @__PURE__ */ new Set();
  for (const s of t) for (const i of Wl(n, s)) e.add(i.id);
  return e;
}
function ov(n) {
  let t = 0;
  for (const e of n) t = (t * 31 + e.charCodeAt(0)) % 360;
  return t;
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const av = {}, Hn = El(class extends Ol {
  constructor() {
    super(...arguments), this.ot = av;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return Br;
    } else if (this.ot === t) return Br;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Id = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, _o = El(class extends Ol {
  constructor(n) {
    if (super(n), n.type !== Vm.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = qm(n), { values: o, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let d, h, u = 0, p = i.length - 1, m = 0, x = o.length - 1;
    for (; u <= p && m <= x; ) if (i[u] === null) u++;
    else if (i[p] === null) p--;
    else if (r[u] === a[m]) c[m] = dn(i[u], o[m]), u++, m++;
    else if (r[p] === a[x]) c[x] = dn(i[p], o[x]), p--, x--;
    else if (r[u] === a[x]) c[x] = dn(i[u], o[x]), Mi(n, c[x + 1], i[u]), u++, x--;
    else if (r[p] === a[m]) c[m] = dn(i[p], o[m]), Mi(n, i[u], i[p]), p--, m++;
    else if (d === void 0 && (d = Id(a, m, x), h = Id(r, u, p)), d.has(r[u])) if (d.has(r[p])) {
      const y = h.get(a[m]), b = y !== void 0 ? i[y] : null;
      if (b === null) {
        const g = Mi(n, i[u]);
        dn(g, o[m]), c[m] = g;
      } else c[m] = dn(b, o[m]), Mi(n, i[u], b), i[y] = null;
      m++;
    } else nr(i[p]), p--;
    else nr(i[u]), u++;
    for (; m <= x; ) {
      const y = Mi(n, c[x + 1]);
      dn(y, o[m]), c[m++] = y;
    }
    for (; u <= p; ) {
      const y = i[u++];
      y !== null && nr(y);
    }
    return this.ut = a, Ou(n, c), Br;
  }
});
function jp(n, t, e, s, i = 1, o = Va(n)) {
  if (!o) return "";
  const a = t - Us * i / 2, r = e - si * i / 2;
  return D`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? D`<path class="axes" d=${ug} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? D`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function rv(n, t = 26) {
  if (!Va(n)) return "";
  const e = t * si / Us;
  return D`<svg width=${t} height=${e} viewBox="-1 -1 ${Us + 2} ${si + 2}" aria-hidden="true">
    ${jp(n, Us / 2, si / 2, "currentColor")}</svg>`;
}
function Jo(n, t) {
  if (n.x0 === n.x1) return null;
  let e = n.y0 + (t - n.x0) * (n.y1 - n.y0) / (n.x1 - n.x0);
  return n.clamp && (e = Math.min(Math.max(e, Math.min(n.y0, n.y1)), Math.max(n.y0, n.y1))), e;
}
function lv(n, t) {
  let e = Math.min(n.x0, n.x1), s = Math.max(n.x0, n.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const i = s - e || Math.abs(e) || 1, o = e - i * 0.25, a = s + i * 0.25, r = [o, a, n.x0, n.x1].map((u) => Jo(n, u)).filter((u) => u !== null);
  let c = Math.min(...r, n.y0, n.y1), d = Math.max(...r, n.y0, n.y1);
  const h = d - c || Math.abs(c) || 1;
  return c -= h * 0.1, d += h * 0.1, { xmin: o, xmax: a, ymin: c, ymax: d };
}
function Xi(n, t, e = 5) {
  const s = (t - n) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [n];
  const i = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= s), a = [];
  for (let r = Math.ceil(n / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const ba = 2, Ji = 20;
function Ul(n) {
  return n.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function Dp(n) {
  return n.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function Bs(n) {
  return se(n);
}
function Pe(n) {
  const t = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    Bs(r.x) === null ? t.set(c, "x") : Bs(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    const d = Bs(r.x);
    d === null || t.has(c) || (e.has(d) ? (t.set(c, "dup"), t.has(e.get(d)) || t.set(e.get(d), "dup")) : e.set(d, c));
  });
  let s = null;
  n.length < ba ? s = l("At least {n} points", { n: ba }) : n.length > Ji ? s = l("At most {n} points", { n: Ji }) : [...t.values()].some((r) => r === "x" || r === "y") ? s = l("Not a number") : t.size && (s = l("Each x value only once"));
  const i = n.map((r) => ({ x: Bs(r.x) ?? NaN, y: Bs(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: s ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: s, unsorted: o };
}
function yn(n) {
  const t = (e) => Bs(e.x) ?? 1 / 0;
  return n.map((e, s) => ({ r: e, i: s })).sort((e, s) => t(e.r) - t(s.r) || e.i - s.i).map((e) => e.r);
}
function zp(n, t) {
  const e = Ul(n), s = Pe(e);
  if (s.error) return { ok: !1, error: s.error };
  const i = s.unsorted ? Dp(yn(e)) : n.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function Yi(n, t, e = !1) {
  const s = n.length;
  if (!e && t <= n[0].x) return n[0].y;
  if (!e && t >= n[s - 1].x) return n[s - 1].y;
  let i = 1;
  for (; i < s - 1 && t > n[i].x; ) i++;
  const o = n[i - 1], a = n[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function Rd(n, t = !1, e, s) {
  let i = Math.min(...n.map((m) => m.x)), o = Math.max(...n.map((m) => m.x));
  e !== void 0 && Number.isFinite(e) && (i = Math.min(i, e), o = Math.max(o, e));
  const a = o - i || Math.abs(i) || 1, r = i - a * 0.08, c = o + a * 0.08, d = [...n.map((m) => m.y), Yi(n, r, t), Yi(n, c, t)];
  let h = Math.min(...d), u = Math.max(...d);
  const p = u - h || Math.abs(h) || 1;
  return h -= p * 0.1, u += p * 0.1, s && (d.every((m) => m >= s[0] && m <= s[1]) ? [h, u] = s : [h, u] = [Math.min(h, s[0]), Math.max(u, s[1])]), { xmin: r, xmax: c, ymin: h, ymax: u };
}
function jd(n, t, e) {
  const s = Xi(n, t, e);
  return s.length > 1 ? s[1] - s[0] : Math.abs(t - n) / e || 1;
}
function cv(n, t, e) {
  return {
    x: t.left + (e.x - n.xmin) / (n.xmax - n.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - n.ymin) / (n.ymax - n.ymin)) * (t.h - t.top - t.bottom)
  };
}
function Dd(n, t, e, s) {
  return {
    x: n.xmin + (e - t.left) / (t.w - t.left - t.right) * (n.xmax - n.xmin),
    y: n.ymin + (1 - (s - t.top) / (t.h - t.top - t.bottom)) * (n.ymax - n.ymin)
  };
}
function Eo(n, t) {
  return { x: jd(n.xmin, n.xmax, 6) / 5, y: t && t > 0 ? t : jd(n.ymin, n.ymax, 5) / 5 };
}
function dv(n, t, e, s) {
  const i = e.y > n[t].y, o = e.y < n[t].y;
  return n.map((a, r) => {
    if (r === t) return e;
    const c = s === "left" ? r < t : r > t;
    return i && c && a.y < e.y ? { ...a, y: e.y } : o && !c && a.y > e.y ? { ...a, y: e.y } : a;
  });
}
function Hs(n, t) {
  if (!(t > 0)) return n;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(n / t) * t).toFixed(Math.min(e, 10)));
}
function zd(n, t, e, s, i) {
  var h, u;
  const o = i ? s.x : s.x / 100, a = i ? s.y : s.y / 100;
  let r = Hs(e.x, o);
  const c = (h = n[t - 1]) == null ? void 0 : h.x, d = (u = n[t + 1]) == null ? void 0 : u.x;
  return c !== void 0 && r <= c && (r = Hs(c + o, o)), d !== void 0 && r >= d && (r = Hs(d - o, o)), (c !== void 0 && r <= c || d !== void 0 && r >= d) && (r = n[t].x), { x: r, y: Hs(e.y, a) };
}
function Bd(n, t, e) {
  return n.map((s, i) => i === t ? { x: wt(e.x), y: wt(e.y) } : s);
}
function hv(n, t = { x: 1, y: 1 }) {
  if (n.length >= Ji) return null;
  const s = Pe(n).points;
  if (!s) {
    const r = n.map((d) => Bs(d.x)).filter((d) => d !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...n, { x: wt(c), y: n.length && n[n.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < s.length; r++) s[r].x - s[r - 1].x > s[i].x - s[i - 1].x && (i = r);
  const o = Hs((s[i].x + s[i - 1].x) / 2, t.x / 100), a = Hs(Yi(s, o), t.y / 100);
  return yn([...n, { x: wt(o), y: wt(a) }]);
}
function uv(n, t) {
  return n.length >= Ji || n.some((e) => Bs(e.x) === t.x) ? null : yn([...n, { x: wt(t.x), y: wt(t.y) }]);
}
function Fd(n, t) {
  return n.length <= ba ? n : n.filter((e, s) => s !== t);
}
function pv(n) {
  const t = Pe(Ul(n)).points;
  if (!t) return null;
  const e = t[0].x, s = t[t.length - 1].x, i = t.map((h) => h.y), o = Math.min(...i), a = Math.max(...i), r = (h) => 4 + (h - e) / (s - e) * 18, c = (h) => a === o ? 8 : 13 - (h - o) / (a - o) * 10, d = (h) => Math.round(h * 10) / 10;
  return t.map((h, u) => `${u ? "L" : "M"}${d(r(h.x))} ${d(c(h.y))}`).join("");
}
function fv(n, t) {
  if (!n.length || t === null || t === void 0 || !Number.isFinite(t)) return [];
  if (t <= n[0].x) return [0];
  const e = n.length - 1;
  if (t >= n[e].x) return [e];
  const s = n.findIndex((i) => i.x >= t);
  return n[s].x === t ? [s] : [s - 1, s];
}
const Bp = "COLOR", Zi = "RGBWW", Vl = ["R", "G", "B"], mv = { R: "RO", G: "GO", B: "BO" }, yv = 255, gv = [207, 227, 255], bv = [255, 217, 160];
function Fp(n) {
  const [t, e, s, i, o, a] = n, r = [t, e, s].map((c, d) => Math.min(255, c + i * gv[d] / 255 + o * bv[d] / 255) * (a / 100));
  return di(r);
}
const Ps = {
  type: Bp,
  channels: Vl,
  outputs: mv,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (n) => di(n),
  label: (n) => di(n)
}, vv = {
  type: Zi,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: Fp,
  label: (n) => `${n[5]} %`
}, xv = { [Bp]: Ps, [Zi]: vv };
function Ks(n) {
  return xv[n];
}
function $v(n) {
  return kn(n, 255);
}
function kn(n, t) {
  return typeof n != "number" || Number.isNaN(n) ? null : Math.round(Math.min(t, Math.max(0, n)));
}
function co(n, t = Ps) {
  return t.max[n] ?? 255;
}
function di(n) {
  return `#${n.map((t) => ($v(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function Kl(n) {
  let t = n.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function wv(n, t, e = /* @__PURE__ */ new Set(), s = Ps) {
  return s.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in n.params ? n.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? s.defaults[i];
    return kn(o, co(i, s));
  });
}
function kv(n, t = Ps) {
  return t.channels.map((e) => kn(n(t.outputs[e]), co(e, t)));
}
function Hp(n, t) {
  return n.length === t.channels.length && n.every((e) => e !== null);
}
function Ga(n, t = Ps) {
  return Hp(n, t) ? t.swatch(n) : null;
}
function Gl(n, t = Ps) {
  return Hp(n, t) ? t.label(n) : null;
}
function Wp(n) {
  const t = n.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? di(t) : null;
}
function Up(n) {
  const t = Kl(n);
  if (!t) return "#000";
  const [e, s, i] = t;
  return 0.299 * e + 0.587 * s + 0.114 * i > 150 ? "#000" : "#fff";
}
function Vp(n) {
  const { h: t } = ie(n), e = Nl(n), s = Math.round(Us * e.scale), i = Math.min(s, t - Oe - 12);
  return { x: Math.round(e.x - s / 2), y: Math.round(e.y - i / 2), w: s, h: i };
}
function Mv(n, t = yv, e = 255) {
  const s = typeof n == "string" ? n.trim() : "";
  if (!s) return kn(t, e);
  const i = se(s);
  return i === null ? null : kn(i, e);
}
function Sv(n, t, e = {}, s = {}, i = Ps) {
  return i.channels.map((o) => {
    const a = co(o, i);
    if (t.has(o)) return kn(e[o], a);
    const r = s[o];
    return Mv(n[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function ql(n, t, e, s, i = Ps) {
  if (t.has(e)) return n;
  const o = kn(s, co(e, i));
  return o === null ? n : { ...n, [e]: String(o) };
}
function _v(n, t, e, s, i = Ps) {
  if (t.has(e)) return n;
  const o = se(s);
  return o === null ? { ...n, [e]: s } : ql(n, t, e, o, i);
}
function Hd(n, t, e) {
  const s = Kl(e);
  if (!s) return null;
  let i = n;
  return Vl.forEach((o, a) => i = ql(i, t, o, s[a])), i;
}
const re = 8, Mn = 3.5;
function Ev(n, t) {
  const e = pv(String(n.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function Kp(n) {
  return `M0 ${Oe}V${re}a${re} ${re} 0 0 1 ${re} -${re}H${n - re}a${re} ${re} 0 0 1 ${re} ${re}V${Oe}Z`;
}
function Ov(n, t, e) {
  const s = e - Xu + 2, i = (o, a, r, c) => D`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${s})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return D`${t < n.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: n.max })) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Tv(n) {
  return D`<g class="scn-btn" data-scenes="1" transform="translate(${n - 24} 4)">
    <title>${l("Scenes…")}</title>
    <rect width="20" height="12" rx="3"></rect>
    <path d="M4 3.5h12M4 6h12M4 8.5h8"></path>
  </g>`;
}
function Gp(n, t, e, s = !1, i = 0, o = 0, a = t) {
  const r = i + n.x, c = o + n.y;
  return D`<g class="swatch ${t ? "" : s ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${n.w} height=${n.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? D`<text x=${r + n.w / 2} y=${c + n.h - 4} style="fill:${Up(t)}">${a ?? t}</text>` : s ? D`<path d="M${r + 4} ${c + 4}L${r + n.w - 4} ${c + n.h - 4}M${r + n.w - 4} ${c + 4}L${r + 4} ${c + n.h - 4}"></path>` : D`<text class="q" x=${r + n.w / 2} y=${c + n.h / 2 + 4}>?</text>`}
  </g>`;
}
function Cv(n, t) {
  return t.type !== Zi ? l("Color {hex}", { hex: Ga(n, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: Wp(n) ?? "",
    cw: n[3] ?? "",
    ww: n[4] ?? "",
    bri: n[5] ?? ""
  });
}
function Av(n, t, e, s) {
  const i = new Set(s.channels.filter((c) => !e.has(c))), o = wv(n, t, i, s), a = Ga(o, s), r = a ? Cv(o, s) : l("Color from wired inputs (shown online)");
  return Gp(Vp(t), a, r, !1, 0, 0, Gl(o, s));
}
function Nv(n, t) {
  const { w: e, h: s } = sp(n.params, n.comment), i = Yu(n.params), o = n.comment ? tp(n.comment, e, i) : [l("Note – double-click to edit")], a = Zu(i), r = Qu(i);
  return D`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? D`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, d) => D`<tspan x="10" y=${r + d * a}>${c}</tspan>`)}</text>
    </g>`;
}
function qp(n, t, e) {
  const { w: s, h: i } = e ?? ni(n.params), o = (n.comment ?? "").split(/\r?\n/)[0].trim();
  return D`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${n.id} data-type=${Lt}
       transform="translate(${n.x} ${n.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${Ju} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Xp(n.id, 10, 10, !1)}
      ${t ? D`<g class="frame-grip" data-frameresize=${n.id}><title>${l("Drag: resize")}</title>
            <rect x=${s - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${i - 2} L${s - 2} ${i - 10} M${s - 5} ${i - 2} L${s - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function Xp(n, t, e, s) {
  return D`<g class="collapse-btn" data-collapse=${n} transform="translate(${t} ${e})">
    <title>${s ? l("Expand area") : l("Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Pv(n, t, e) {
  const s = t.box, { w: i, h: o } = s, a = t.symbol || l("Area"), r = (c) => {
    var p;
    const d = (c.dir === "in" ? t.inputs : t.outputs)[c.name], h = ((p = s.labels) == null ? void 0 : p[c.name]) ?? c.name, u = c.dir === "out";
    return D`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${h} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Mn}></circle>
        <text x=${u ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${u ? "end" : "start"}>${h}</text>
      </g>`;
  };
  return D`
    <g class="block area ${e ? "selected" : ""}" data-id=${n.id} data-type=${Lt} transform="translate(${n.x} ${n.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${s.area ? D`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? D`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${re + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${re}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${re}></rect>
      <path class="header" d=${Kp(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${Xp(n.id, 2, 2, !0)}
      ${s.ports.map(r)}
    </g>`;
}
function Lv(n, t, e, s) {
  const { w: i, h: o } = ie(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, d = a ? i - c - 4 : 4, h = `M${d} ${r - 9} L${d + c} ${r} L${d} ${r + 9} Z`, u = a ? `M0 ${r} H${d}` : `M${d + c} ${r} H${i}`, p = `M${d} ${r - 11} V${r + 11}`, [m, x] = Object.entries(a ? t.inputs : t.outputs)[0], y = a ? 0 : i, b = String(n.params.name ?? "") || "?";
  return D`
    <g class="block ref ${e ? "selected" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? D`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${h} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : i} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${b}</text>
      ${s ? D`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${x}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${x})</title>
        <circle class="hit" cx=${y} cy=${r} r="8"></circle>
        <circle class="dot" cx=${y} cy=${r} r=${Mn}></circle>
      </g>
    </g>`;
}
function Iv(n, t, e, s) {
  const { w: i, h: o } = ie(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = String(n.params.name ?? "").trim(), d = c ? `hsl(${ov(c)} 55% 45%)` : t.color, h = 8, u = i - 8, p = 9, m = a ? `M${h} ${r - p} H${u - 8} L${u} ${r} L${u - 8} ${r + p} H${h} Z` : `M${h} ${r - p} H${u} V${r + p} H${h} L${h + 8} ${r} Z`, x = a ? `M0 ${r} H${h}` : `M${u} ${r} H${i}`, [y, b] = Object.entries(a ? t.inputs : t.outputs)[0], g = a ? 0 : i, v = c.length > 9 ? `${c.slice(0, 8)}…` : c || "?";
  return D`
    <g class="block ref jump ${e ? "selected" : ""} ${s != null && s.hot ? "hot" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}: ${c || "?"}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e || s != null && s.hot ? D`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${x} style="stroke:${d}"></path>
      <path class="body ref-body jump-body" d=${m} style="stroke:${d};fill:${d}"></path>
      <text class="jump-name" x=${(h + u) / 2 + (a ? -3 : 3)} y=${r + 4} style="text-anchor:middle;fill:#fff;font-size:10px">${v}</text>
      ${s ? D`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${b}" data-port=${y} data-dir=${a ? "in" : "out"}>
        <title>${y} (${b})</title>
        <circle class="hit" cx=${g} cy=${r} r="8"></circle>
        <circle class="dot" cx=${g} cy=${r} r=${Mn}></circle>
      </g>
    </g>`;
}
function Wd(n, t, e) {
  const s = Mn * 1.8;
  return e ? D`<rect class="dot" x=${n - s / 2} y=${t - s / 2} width=${s} height=${s} rx="1.5"></rect>` : D`<circle class="dot" cx=${n} cy=${t} r=${Mn}></circle>`;
}
function Rv(n, t) {
  const e = Im(n), s = e ? "#e65100" : "#5c6bc0";
  return D`<g class="central ${e ? "on" : ""}" transform="translate(${t - 9} -9)" data-central="1">
    <title>${l("Central control")}\n${Pm(n).join(`
`)}\n${l("Click: open the central block")}</title>
    <circle r="8" cx="0" cy="0" fill="#fff" stroke=${s} stroke-width="1.2"></circle>
    <path d="M0 3 V-2 M-3 -3 A4 4 0 0 1 3 -3 M-5 -5 A7 7 0 0 1 5 -5" fill="none" stroke=${s} stroke-width="1.3" stroke-linecap="round"></path>
    <circle r="1.3" cx="0" cy="-2" fill=${s}></circle>
  </g>`;
}
function Ud(n, t, e, s = /* @__PURE__ */ new Set(), i, o) {
  var C;
  if (n.type === _s) return Nv(n, e);
  if (n.type === Lt) return qp(n, e);
  if ((t == null ? void 0 : t.category) === "ref") return Lv(n, t, e, i);
  if ((t == null ? void 0 : t.category) === "jump") return Iv(n, t, e, i);
  if ((C = t == null ? void 0 : t.box) != null && C.collapsed) return Pv(n, t, e);
  const { w: a, h: r } = ie(t, n.params), c = (t == null ? void 0 : t.color) ?? "#9e9e9e", d = Object.entries(ke(t, n.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), u = new Set(n.neg ?? []), p = Op(n, t), m = Tp(t), x = p ? m ? l("no action") : l("no entity") : np(n), y = m ? l("No action set yet – double-click to set one") : l("No entity chosen yet – double-click to pick one"), b = t ? `${t.title} (${n.type})
${t.desc}${p ? `
${y}` : ""}` : l("Unknown type {type}", { type: n.type }), g = (w) => Oe + w * Wt + Wt / 2, v = ip(n.comment), $ = r + (x ? 26 : 13);
  return D`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${p ? "noentity" : ""}" data-id=${n.id} data-type=${n.type}
       transform="translate(${n.x} ${n.y})">
      <title>${b}</title>
      ${e ? D`<rect class="halo" x="-4" y="-4" width=${a + 8} height=${r + 8} rx=${re + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${a} height=${r} rx=${re}></rect>
      <rect class="body" width=${a} height=${r} rx=${re}></rect>
      <path class="header" d=${Kp(a)} fill=${c}></path>
      <text class="symbol" x=${a / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${n.type === "LIGHT_SCENE_MGR" ? Tv(a) : ""}
      ${t && Ks(n.type) ? Av(n, t, s, Ks(n.type)) : ""}
      ${t && !Ks(n.type) ? (() => {
    const w = Nl(t);
    return jp(n.type, w.x, w.y, c, w.scale, n.type === "INTERP" ? Ev(n, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${o != null && o.length ? Rv(o, a) : ""}
      ${t != null && t.variadic ? Ov(t.variadic, ha(t, n.params), r) : ""}
      ${x ? D`<text class="sub" x=${a / 2} y=${r + 13}>${x}</text>` : ""}
      ${v.length ? D`<text class="comment" x=${a / 2} y=${$}>${v.map(
    (w, M) => D`<tspan x=${a / 2} dy=${M ? 12 : 0}>${w}</tspan>`
  )}</text>` : ""}
      ${Fl(n, t, s).map(
    (w) => D`<g class="const ${w.type} ${w.explicit ? "explicit" : ""}" data-const=${w.name}>
            <title>${l("Constant {name} = {value}", { name: de(t, w.name), value: w.full })}${w.explicit ? "" : ` (${l("default")})`}
${w.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${w.x} y=${w.y} width=${w.w} height=${w.h} rx="4"></rect>
            <text x=${w.x + w.w - 3} y=${w.y + 10.5} text-anchor="end">${w.text}</text>
          </g>`
  )}
      ${d.map(
    ([w, M], O) => {
      var k, E;
      return D`
          <g class="port in ${M} ${bd(t, "in", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="in">
            <title>${(E = t == null ? void 0 : t.stale) != null && E.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : `${hd(t, w, Fs(t, "in", w) ? l("DATA bundle") : M)}${M === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(O)} r="8"></circle>
            ${u.has(w) ? D`<circle class="neg" cx=${-Mn - 1} cy=${g(O)} r=${Mn + 0.5}></circle>` : Wd(0, g(O), Fs(t, "in", w))}
            <text x="8" y=${g(O) + 3.5}>${de(t, w)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([w, M], O) => {
      var k, E;
      return D`
          <g class="port out ${M} ${bd(t, "out", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="out">
            <title>${(E = t == null ? void 0 : t.stale) != null && E.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : hd(t, w, Fs(t, "out", w) ? l("DATA bundle") : M)}</title>
            <circle class="hit" cx=${a} cy=${g(O)} r="8"></circle>
            ${Wd(a, g(O), Fs(t, "out", w))}
            <text x=${a - 8} y=${g(O) + 3.5} text-anchor="end">${de(t, w)}</text>
          </g>`;
    }
  )}
    </g>`;
}
function Vd(n, t) {
  for (let e = 0; e < n.length - 1; e++) {
    const [s, i] = [n[e], n[e + 1]];
    s.x === i.x && t.push(s.x, Math.min(s.y, i.y), Math.max(s.y, i.y));
  }
}
function jv(n, t) {
  for (let e = 0; e < n.length - 1; e++) {
    const [s, i] = [n[e], n[e + 1]];
    if (s.y !== i.y) continue;
    const [o, a] = s.x < i.x ? [s.x, i.x] : [i.x, s.x];
    for (let r = 0; r < t.length; r += 3) if (t[r] >= o && t[r] <= a && s.y >= t[r + 1] && s.y <= t[r + 2]) return !0;
  }
  return !1;
}
class Dv {
  constructor() {
    this.last = null, this.parts = /* @__PURE__ */ new WeakMap();
  }
  of(t) {
    var h;
    if (((h = this.last) == null ? void 0 : h.layout) === t) return this.last.geo;
    const e = t.lines;
    let s;
    const i = this.last;
    if (!i) s = el(e);
    else {
      const u = /* @__PURE__ */ new Map();
      i.layout.lines.forEach((b, g) => u.set(b.pts, { net: b.net, hops: i.hops[g] }));
      const p = e.map((b) => {
        var g;
        return ((g = u.get(b.pts)) == null ? void 0 : g.net) === b.net;
      }), m = /* @__PURE__ */ new Set();
      e.forEach((b, g) => p[g] && m.add(b.pts));
      const x = [];
      e.forEach((b, g) => p[g] || Vd(b.pts, x));
      for (const b of i.layout.lines) m.has(b.pts) || Vd(b.pts, x);
      const y = e.map((b, g) => !p[g] || jv(b.pts, x));
      s = el(e, void 0, void 0, (b) => y[b]), e.forEach((b, g) => y[g] || (s[g] = u.get(b.pts).hops));
    }
    const o = new Set(t.junctions.map((u) => `${u.x},${u.y}`)), a = e.map((u, p) => {
      const m = u.pts.filter((b) => o.has(`${b.x},${b.y}`)).map((b) => `${b.x},${b.y}`).join(";"), x = this.parts.get(u.pts);
      if (x && x.sharp === m && (x.hops === s[p] || JSON.stringify(x.hops) === JSON.stringify(s[p])))
        return x.hops = s[p], x;
      const y = { hops: s[p], sharp: m, d: up(u.pts, void 0, s[p], void 0, o), ...jg(u.pts, s[p]) };
      return this.parts.set(u.pts, y), y;
    }), r = a.map((u) => u.d), c = e.map((u, p) => ({ l: u, d: a[p].arc, gap: a[p].gap })).filter((u) => u.d), d = { paths: r, bridges: c, gap: c.map((u) => u.gap).join("") };
    return this.last = { layout: t, geo: d, hops: s }, d;
  }
}
const zv = 8;
function Jp(n, t, e) {
  var s;
  return (s = Object.entries(ke(n, t)).find(([, i]) => Bl(e, i))) == null ? void 0 : s[0];
}
function Bv(n, t, e) {
  const s = e.trim().toLowerCase(), i = (o) => !s || o.type.toLowerCase().startsWith(s) || o.symbol.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return n.filter((o) => o.type !== _s && o.type !== Lt && Jp(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, zv).map((o) => o.e);
}
function Fv(n, t, e, s, i, o) {
  const a = Bt({ ...n, x: 0, y: 0 }, t).find((h) => h.dir === "in" && h.name === e), r = Math.ceil((s.x + 3 * L) / L) * L;
  let c = s.y - a.y;
  const d = (h) => !o.some((u) => r < u.x + u.w + pt && u.x < r + i.w + pt && h < u.y + u.h + 2 * pt && u.y < h + i.h + 2 * pt);
  for (let h = 0; h < 50 && !d(c); h++) c += L;
  return { x: r, y: c };
}
const Hv = 250, Wv = 30;
class Uv {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * Wv : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > Hv;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(s || i), dy: 0 } : (o && (this.mouse = Vv(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -s, dy: -i });
  }
}
function Vv(n) {
  if (n.deltaMode !== 0) return !0;
  if (n.deltaX !== 0) return !1;
  const t = n.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(n.deltaY) && Math.abs(n.deltaY) >= 50;
}
const rl = "BLINDS", Qi = 8, Yp = /^[A-Za-z][A-Za-z0-9]{0,19}$/, Qs = (n) => n !== null && typeof n == "object" && !Array.isArray(n);
function va(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = us(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Qs(i)) return { ok: !1 };
    const o = {
      name: typeof i.name == "string" ? i.name : "",
      window: typeof i.window == "number" ? i.window : 0,
      door: i.door === !0
    };
    Qs(i.override) && Object.keys(i.override).length && (o.override = i.override), s.push(o);
  }
  return { ok: !0, rows: s };
}
function Kv(n) {
  return n.map((t) => {
    const e = { name: t.name, window: t.window, door: t.door };
    return t.override && Object.keys(t.override).length && (e.override = t.override), e;
  });
}
function Zp(n) {
  if (!n.length) return [l("At least one blind is needed.")];
  const t = [];
  n.length > Qi && t.push(l("At most {n} blinds.", { n: Qi }));
  const e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    const o = i + 1;
    Yp.test(s.name) ? e.has(s.name) ? t.push(l("Blind {n}: the name {name} is used twice.", { n: o, name: s.name })) : e.add(s.name) : t.push(l("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n: o })), (!Number.isInteger(s.window) || s.window < 0) && t.push(l("Blind {n}: window must be a whole number from 0.", { n: o }));
  }), t;
}
function Gv(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    (!Yp.test(s.name) || e.has(s.name)) && t.add(i), e.add(s.name);
  }), t;
}
function qv(n) {
  if (n.length >= Qi) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "blind";
  for (let s = 2; t.has(e); s++) e = `blind${s}`;
  return [...n, { name: e, window: 1, door: !1 }];
}
function Xv(n, t) {
  return n.length > 1 ? n.filter((e, s) => s !== t) : n;
}
function Kd(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Ti(n, t, e) {
  return n.map((s, i) => {
    if (i !== t) return s;
    const o = { ...s, ...e };
    return (!o.override || !Object.keys(o.override).length) && delete o.override, o;
  });
}
const Jv = ["south_window", "roof_window", "patio_door", "awning"];
function Qp(n) {
  return n ? Jv.filter((t) => t in n.presets).map((t) => ({ name: t, title: n.texts.presets[t] ?? t })) : [];
}
function Yv(n, t, e) {
  const s = t == null ? void 0 : t.presets[e];
  return s ? { ...n, override: { ...n.override ?? {}, ...s } } : n;
}
function Gd(n, t) {
  var s;
  const e = n.override;
  return !e || !t ? "" : ((s = Qp(t).find(({ name: i }) => Object.entries(t.presets[i]).every(([o, a]) => e[o] === a))) == null ? void 0 : s.name) ?? "";
}
function Zv(n) {
  const t = n.trim();
  if (!t) return { ok: !0, value: void 0 };
  const e = us(t);
  return e.ok && Qs(e.value) ? { ok: !0, value: Object.keys(e.value).length ? e.value : void 0 } : { ok: !1 };
}
function Qv(n) {
  const t = n.trim();
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const to = 8, qd = 720;
function tf(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = us(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Qs(i)) return { ok: !1 };
    s.push({
      name: typeof i.name == "string" ? i.name : "",
      max_h: typeof i.max_h == "number" ? i.max_h : 0,
      set: Qs(i.set) ? i.set : {}
    });
  }
  return { ok: !0, rows: s };
}
function tx(n) {
  return n.map((t) => ({ name: t.name, max_h: t.max_h, set: t.set }));
}
function ef(n, t, e) {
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
function sf(n, t) {
  const e = [];
  n.length > to && e.push(l("At most {n} profiles.", { n: to }));
  const s = /* @__PURE__ */ new Set();
  return n.forEach((i, o) => {
    const a = o + 1;
    !i.name.trim() || i.name.length > 30 ? e.push(l("Profile {n}: a name of 1 to 30 characters.", { n: a })) : s.has(i.name) ? e.push(l("Profile {n}: the name {name} is used twice.", { n: a, name: i.name })) : s.add(i.name), (!Number.isFinite(i.max_h) || i.max_h < 0 || i.max_h > qd) && e.push(l("Profile {n}: max_h from 0 to {max} hours (0 = unlimited).", { n: a, max: qd }));
    for (const [r, c] of Object.entries(i.set)) {
      const d = ef(t, r, c);
      d && e.push(l("Profile {n}: {problem}", { n: a, problem: d }));
    }
  }), e;
}
function ex(n) {
  if (n.length >= to) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "profile1";
  for (let s = 2; t.has(e); s++) e = `profile${s}`;
  return [...n, { name: e, max_h: 0, set: {} }];
}
function sx(n, t) {
  return n.filter((e, s) => s !== t);
}
function Xd(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Ci(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
function nx(n, t) {
  var o;
  const s = Object.keys((t == null ? void 0 : t.fields) ?? {}).find((a) => !(a in n.set)) ?? "";
  if (!s) return n;
  const i = (o = t == null ? void 0 : t.fields[s]) == null ? void 0 : o.default;
  return { ...n, set: { ...n.set, [s]: i ?? 0 } };
}
function ix(n, t) {
  const e = { ...n.set };
  return delete e[t], { ...n, set: e };
}
function ox(n, t, e) {
  const s = e.key ?? t;
  if (s !== t && s in n.set) return n;
  const i = {};
  for (const [o, a] of Object.entries(n.set))
    o === t ? i[s] = e.value !== void 0 ? e.value : a : i[o] = a;
  return { ...n, set: i };
}
function ax(n, t, e) {
  var a;
  const s = n == null ? void 0 : n.fields[t], i = e.trim();
  if ((a = s == null ? void 0 : s.options) != null && a.length || typeof (s == null ? void 0 : s.default) == "string") return { ok: !0, value: e };
  if (i === "true" || i === "false") return { ok: !0, value: i === "true" };
  if (i === "null" || i === "") return { ok: !0, value: null };
  const o = Number(i);
  return Number.isFinite(o) ? { ok: !0, value: o } : { ok: !1 };
}
const xa = [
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
function nf(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = us(t);
  if (!e.ok || !Qs(e.value)) return { ok: !1 };
  const s = [];
  for (const [i, o] of Object.entries(e.value)) {
    if (typeof o != "string") return { ok: !1 };
    s.push({ key: i, value: o });
  }
  return { ok: !0, rows: s };
}
function rx(n) {
  return Object.fromEntries(n.map((t) => [t.key, t.value]));
}
function of(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  for (const s of n)
    xa.includes(s.key) ? e.has(s.key) && t.push(l("The text key {key} is used twice.", { key: s.key })) : t.push(l("Unknown text key {key}.", { key: s.key || "?" })), e.add(s.key);
  return t;
}
function lx(n) {
  const t = new Set(n.map((e) => e.key));
  return [...n, { key: xa.find((e) => !t.has(e)) ?? "", value: "" }];
}
function cx(n, t) {
  return n.filter((e, s) => s !== t);
}
function Jd(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
const Yd = 64;
function dx(n, t) {
  if (!Qs(t)) return [];
  const e = [];
  if (Array.isArray(n))
    for (const i of n) Qs(i) && typeof i.name == "string" && e.push(i.name);
  else e.push("blind");
  const s = [];
  for (const i of e) {
    const o = t[`why_${i}`];
    typeof o == "string" && o && s.push({ name: i, why: o });
  }
  return s;
}
function hx(n, t) {
  const e = t ? `${n.name}: ${n.why}` : n.why;
  return e.length > Yd ? `${e.slice(0, Yd - 1)}…` : e;
}
const oi = (n, t) => `${n}.${t}`;
function Bi(n) {
  const t = Math.max(0, Math.ceil(n));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${i}` : `${s}:${i}`;
}
class qa {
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
    return this.values.get(oi(t, e));
  }
  forced(t, e) {
    return this.forces.has(oi(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(oi(t, e)) && !this.forced(t, e);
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
function Xe(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(s)));
  }
  return rf(typeof n == "string" ? `"${n}"` : JSON.stringify(n), af);
}
const af = 24;
function rf(n, t) {
  return n.length > t ? `${n.slice(0, t - 1)}…` : n;
}
function Oo(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function Zd(n, t) {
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
function ux(n, t) {
  const e = typeof n == "boolean" ? Number(n) : typeof n == "number" ? n : Number(n);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function px(n, t, e = []) {
  const s = `${t}/`, i = new qa(), o = (r, c) => {
    for (const [d, h] of r) d.startsWith(s) && c.set(d.slice(s.length), h);
  };
  o(n.values, i.values), o(n.blocks, i.blocks), o(n.forces, i.forces), o(n.hands, i.hands), o(n.timers, i.timers), o(n.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const h of r.outputs)
      for (const u of [i.values, i.forces, i.hands]) {
        const p = u.get(oi(`${r.id}/${h}`, "OUT"));
        p !== void 0 && !u.has(oi(r.id, h)) && u.set(oi(r.id, h), p);
      }
    let c;
    for (const [h, u] of i.blocks)
      !h.startsWith(`${r.id}/`) || !a.includes(u) || (!c || a.indexOf(u) < a.indexOf(c)) && (c = u);
    c && !i.blocks.has(r.id) && i.blocks.set(r.id, c);
    const d = [...i.errors].find(([h]) => h.startsWith(`${r.id}/`));
    d && !i.errors.has(r.id) && i.errors.set(r.id, d[1]);
  }
  return i.skew = n.skew, i.frozenNow = n.frozenNow, i.status = n.status, i.error = n.error, i.load = n.load, i.version = n.version, i;
}
const fx = 1e5;
function mx(n, t, e = fx) {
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
function Qd(n, t) {
  return n == null || t !== "TEXT" && t !== "DATA" || typeof n == "boolean" || typeof n == "number" ? !1 : (typeof n == "string" ? n.length + 2 : (JSON.stringify(n) ?? "").length) > af;
}
const yx = {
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
  return D`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${yx[n] ?? ""}></path></svg>`;
}
const th = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], lf = [5, 20, 60, 180], gx = 20;
function bx(n) {
  const t = Number(n);
  return lf.includes(t) ? t : gx;
}
function vx(n, t) {
  let e = 0, s = n.length - 1, i = -1;
  for (; e <= s; ) {
    const o = e + s >> 1;
    n[o][0] <= t ? (i = o, e = o + 1) : s = o - 1;
  }
  return i;
}
function xx(n, t) {
  if (!n) return;
  const e = vx(n, t);
  return e < 0 ? void 0 : n[e][1];
}
function eh(n, t) {
  const e = new qa();
  for (const [s, i] of Object.entries(n.series)) {
    const o = xx(i, t);
    o !== void 0 && e.values.set(s, o);
  }
  for (const [s, i] of Object.entries(n.status)) e.blocks.set(s, i);
  return e.status = n.error && n.error_t !== null && t >= n.error_t ? "error" : "running", e.error = e.status === "error" ? n.error : null, e.version = Math.round(t), e;
}
function cf(n) {
  return !!(n != null && n.length) && n.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function $x(n) {
  return !!(n != null && n.some(([, t]) => typeof t == "boolean")) && n.every(([, t]) => t === null || typeof t == "boolean");
}
const Xl = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, wx = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, kx = 6;
function Mx(n, t) {
  const e = [];
  for (const s of n.blocks)
    if (Xl.test(s.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${s.id}.`) && e.push(i);
  for (const s of n.blocks) wx.test(s.type) && e.push(`${s.id}.IN`);
  return e.filter((s) => cf(t.series[s])).slice(0, kx);
}
function Sx(n, t, e, s) {
  if (s === "in") {
    const i = n.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function _x(n, t) {
  return n.includes(t) ? n.filter((e) => e !== t) : [...n, t];
}
function Ex(n, t) {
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
  return { x: s, ys: i, bool: t.map((o) => $x(n.series[o])) };
}
function df(n, t, e) {
  const s = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? n.map((a) => o.format(s(a))) : n.map((a, r) => {
    const c = s(a), d = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || d ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function Ox(n, t) {
  var e, s;
  return ((e = n.write_counts) == null ? void 0 : e[t]) ?? ((s = n.writes[t]) == null ? void 0 : s.length) ?? 0;
}
const Tx = ["constant", "step", "ramp", "sine", "pulse"], Cx = ["constant", "step", "pulse"], hf = 86400, ai = 31 * hf, gr = 1e-6, Sn = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: hf, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Jl = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function Ax(n) {
  return Jl.has(n) ? "" : n === "phase" ? "°" : "s";
}
function uf(n) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[n] ?? n;
}
function Nx(n) {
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
function Xa(n) {
  return n === "BOOL" ? Cx : n === "REAL" || n === "INT" ? Tx : [];
}
function Px(n, t, e) {
  const s = { kind: n };
  for (const [i, o] of Object.entries(Sn[n])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? s[i] = a : s[i] = t === "BOOL" && Jl.has(i) ? o !== 0 : o;
  }
  return s;
}
function Lx(n, t) {
  var s;
  const e = [];
  for (const i of n.blocks) {
    if (!Xl.test(i.type)) continue;
    const o = (s = t.get(i.type)) == null ? void 0 : s.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !Xa(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function ll(n) {
  var t;
  return ((t = n.sim) == null ? void 0 : t.signals) ?? {};
}
const Yl = (n, t) => {
  var s;
  const e = n[t] ?? ((s = Sn[n.kind]) == null ? void 0 : s[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function Ix(n, t, e = "REAL") {
  const s = (o) => Yl(n, o);
  let i;
  switch (n.kind) {
    case "step":
      i = t >= s("at") - gr ? s("to") : s("from");
      break;
    case "ramp": {
      const o = s("start"), a = s("duration");
      a <= 0 ? i = t >= o - gr ? s("to") : s("from") : t <= o ? i = s("from") : t >= o + a ? i = s("to") : i = s("from") + (s("to") - s("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = s("offset") + s("amplitude") * Math.sin(2 * Math.PI * t / s("period") + s("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = s("period");
      i = ((t + gr) % o + o) % o < s("width") ? s("high") : s("low");
      break;
    }
    default:
      i = s("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function Rx(n, t, e, s = 120) {
  const i = [];
  for (let o = 0; o <= s; o++) {
    const a = e * o / s, r = Ix(n, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function br(n) {
  const t = (s) => Yl(n, s);
  let e = 3600;
  return n.kind === "sine" || n.kind === "pulse" ? e = 2 * t("period") : n.kind === "step" ? e = 2 * Math.max(t("at"), 1) : n.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(ai, Math.max(60, e || 3600));
}
function jx(n, t, e) {
  if (!n.length) return "";
  const s = n.map((u) => u[0]), i = n.map((u) => u[1]), o = Math.min(...s), a = Math.max(...s) - o || 1, r = Math.min(...i), c = Math.max(...i), d = 2, h = (u) => c === r ? e / 2 : d + (c - u) / (c - r) * (e - 2 * d);
  return n.map((u, p) => `${p ? "L" : "M"}${((u[0] - o) / a * t).toFixed(1)},${h(u[1]).toFixed(1)}`).join("");
}
function pf(n, t, e) {
  const s = { kind: n }, i = {};
  for (const o of Object.keys(Sn[n])) {
    const a = e[o];
    if (typeof a == "boolean") {
      s[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = se(a ?? "");
    r === null ? i[o] = l("A number is needed") : s[o] = r;
  }
  return { spec: s, errors: { ...Dx(s, t), ...i } };
}
function Dx(n, t) {
  const e = {};
  Xa(t).includes(n.kind) || (e.kind = l("Not available for this input"));
  const s = (i) => Yl(n, i);
  (n.kind === "sine" || n.kind === "pulse") && (s("period") >= 2 && s("period") <= ai || (e.period = l("Between 2 s and 31 days"))), n.kind === "pulse" && !(s("width") >= 0 && s("width") <= s("period")) && (e.width = l("Between 0 and the period")), n.kind === "ramp" && !(s("duration") >= 0 && s("duration") <= ai) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in Sn[n.kind] && !(Math.abs(s(i)) <= ai) && (e[i] = l("At most 31 days"));
  return e;
}
function ff(n) {
  const t = {};
  for (const e of Object.keys(Sn[n.kind])) {
    const s = n[e] ?? Sn[n.kind][e];
    t[e] = typeof s == "boolean" ? s : String(s);
  }
  return t;
}
function zx(n) {
  const t = (e) => {
    var s;
    return String(n[e] ?? ((s = Sn[n.kind]) == null ? void 0 : s[e]) ?? "");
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
function Bx(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    JSON.stringify(n[s] ?? null) !== JSON.stringify(t[s] ?? null) && (e[s] = t[s] ?? null);
  return e;
}
class Fx {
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
function sh(n) {
  return n.startsWith("signal:") ? l("test signal ({kind})", { kind: uf(n.slice(7)) }) : n.startsWith("ref:") ? l("replayed from plan {id}", { id: n.slice(4) }) : n === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : n === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : n;
}
function vr(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function Hx(n) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(n)) return null;
  const t = new Date(n).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function Wx(n, t) {
  return n === null ? l("Choose a date and time") : n >= t ? l("The start must be in the past") : n < t - ai ? l("The start can be at most 31 days back") : "";
}
function Ux(n, t) {
  const e = {};
  for (const s of n) {
    const i = t[s.id];
    e[s.id] = i && Xa(s.type).includes(i.kind) ? { kind: i.kind, raw: ff(i) } : { kind: "", raw: {} };
  }
  return e;
}
function Vx(n, t, e) {
  if (!t) return { kind: "", raw: {} };
  const s = { kind: t };
  for (const [i, o] of Object.entries(n.raw)) {
    if (!Jl.has(i)) continue;
    const a = typeof o == "boolean" ? o : se(o);
    a !== null && (s[i] = a);
  }
  return { kind: t, raw: ff(Px(t, e, s)) };
}
function nh(n, t) {
  const e = {}, s = {};
  for (const i of n) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = pf(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (s[i.id] = a.errors);
  }
  return { signals: e, errors: s };
}
const Kx = [1, 10, 60, 600], Gx = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function qx(n) {
  return n.target === null || n.target <= n.now ? "" : `+${vn(n.target - n.now)}`;
}
function Xx(n) {
  return !n.done && (n.target ?? n.now) < n.t1;
}
function Zl(n) {
  return l("Block {block} failed at {time}: {text}", { block: n.block, time: dl(n.t), text: n.text });
}
function Jx(n) {
  var s;
  const t = (s = n.block_errors) == null ? void 0 : s[0];
  if (!t) return null;
  const e = n.block_error_count ?? n.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${Zl(t)}`;
}
function Yx(n) {
  const t = n.block_errors ?? 0;
  return !t || !n.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: Zl(n.last_block_error) };
}
const Zx = 6e4;
function Qx(n, t) {
  return !!n && n.session !== "" && n.ended === null && t;
}
function t$(n) {
  const t = Object.entries(n.writes).map(([e, s]) => `${e}: ${s}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), n.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: n.fed_back ?? 0 })), n.write_back && n.write_back_from != null && n.now < n.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function $a(n) {
  return !!n && Xl.test(n);
}
const ih = { YES: "yes", NO: "no", ALT: "alt" };
function e$(n, t, e, s) {
  return n === "ASK" && s === !0 && ih[e] ? { action: "answer", block_id: t, value: ih[e] } : $a(n) && e === "OUT" && s !== null ? { action: "set_input", block_id: t, value: s } : s === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: s };
}
class cl {
  constructor() {
    this.live = new qa(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${vn(this.info.now - this.info.t0)}` : "";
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
function vn(n) {
  const t = Math.max(0, Math.floor(n)), e = Math.floor(t / 86400), s = t % 86400;
  if (!e) return Bi(s);
  const i = Math.floor(s / 3600), o = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), a = String(s % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function dl(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function s$(n) {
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
function n$(n, t) {
  return n.from === "now" && n.states === "live" && t ? "live" : "fresh";
}
function i$(n, t) {
  if (n.from === "now") return { start: "now" };
  const e = Hx(n.at), s = Wx(e, t);
  return s ? { error: s } : { start: { at: e } };
}
const o$ = 1180, a$ = 900, r$ = 600, l$ = 500;
function oh(n, t) {
  return { size: n <= r$ ? "phone" : n <= o$ ? "compact" : "full", short: t > 0 && t <= l$, drawers: n <= a$ };
}
const c$ = "Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them", d$ = "Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)", h$ = "Debug: timeline of every block, also across restarts (24 h)";
function mf(n) {
  const t = !n.editor || n.typeEdit;
  return [
    { action: "simulation", label: n.simStarting ? "Starting…" : "Simulation", disabled: t || !!n.simStarting, active: !!n.sim, title: d$ },
    { action: "backtest", label: "Backtest", disabled: t, active: !!n.backtest, title: c$ }
  ];
}
function ah(n, t) {
  return n && !t ? "stop" : "start";
}
function rh(n) {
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
    ...mf(n),
    { action: "debug", label: "Debug", title: h$ },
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
const u$ = 0.55;
function p$(n, t) {
  return Math.min(n, t) < 600 ? u$ : 0;
}
function f$(n, t) {
  if (!t) return 0;
  const e = Math.round(n - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function m$(n, t, e) {
  return n === "1" ? !0 : n === "0" ? !1 : t && !e;
}
function y$(n) {
  return n.live && !n.drill && !n.backtest && !n.revision && !n.locked;
}
const g$ = 10, yf = 500, b$ = 400, v$ = 30, x$ = 26, $$ = 14;
function wa(n, t, e = g$) {
  return Math.hypot(t.x - n.x, t.y - n.y) > e;
}
function w$(n, t, e, s) {
  const i = { x: (n.x + t.x) / 2, y: (n.y + t.y) / 2 }, o = { x: (e.x + s.x) / 2, y: (e.y + s.y) / 2 }, a = Math.hypot(t.x - n.x, t.y - n.y), r = Math.hypot(s.x - e.x, s.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class k$ {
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
    return this.pts.set(t, e), w$(a, r, this.pts.get(i), this.pts.get(o));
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
class M$ {
  constructor() {
    this.last = null;
  }
  hit(t, e, s) {
    const i = this.last;
    return i && i.key === t && s - i.t < b$ && !wa(i.p, e, v$) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: s }, !1);
  }
  reset() {
    this.last = null;
  }
}
function S$(n, t, e) {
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
var _$ = Object.defineProperty, Zt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && _$(t, e, i), i;
};
const E$ = () => {
  var n;
  return !!((n = window.matchMedia) != null && n.call(window, "(pointer: coarse)").matches);
}, hl = "application/x-yaac-block", ul = "application/x-yaac-snippet", uc = class uc extends Dt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.viewer = null, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new k$(), this.press = null, this.dblTap = new M$(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.hoverJump = "", this.onPointerDown = (t) => {
      var r, c, d, h, u;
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
      if (t.button === 0 && s.kind === "block" && t.composedPath().some((p) => p instanceof SVGGElement && !!p.dataset.central)) {
        this.pointerId = null, this.dispatchEvent(new CustomEvent("yaac-central-jump", { detail: { id: s.id }, bubbles: !0, composed: !0 }));
        return;
      }
      this.editor.tapWiring = e, this.editor.snapPx = e ? x$ : $$;
      const i = this.local(t);
      if (this.startPress(t, s, i, e), e && s.kind === "canvas" && !this.marqueeNext && this.dblTap.hit("canvas", i, performance.now())) {
        this.pointerId = null, this.endPress(), this.editor.zoomBy(2, i);
        return;
      }
      if (s.kind === "collapse" && t.button === 0 && !this.live) {
        this.pointerId = null, this.editor.toggleCollapse(s.id);
        return;
      }
      if (s.kind === "scenes" && t.button === 0) {
        this.pointerId = null, this.endPress(), this.dispatchEvent(new CustomEvent("yaac-edit-scenes", { detail: { id: s.id }, bubbles: !0, composed: !0 }));
        return;
      }
      if (s.kind === "refjump" && t.button === 0) {
        this.pointerId = null;
        const p = { id: s.id, x: t.clientX, y: t.clientY };
        this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: p, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live || this.locked) {
        if (this.forceEdit = null, (r = this.viewer) != null && r.edit && (this.viewer = null), this.pick && s.kind === "port" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null;
          const p = { id: s.id, port: s.port, dir: s.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: p, bubbles: !0, composed: !0 }));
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
          const p = `b:${s.id}`, m = performance.now();
          if (((c = this.lastPortClick) == null ? void 0 : c.key) === p && m - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && ue(((d = this.editor.model.block(s.id)) == null ? void 0 : d.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: s.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(s.id);
            return;
          }
          this.lastPortClick = { key: p, t: m };
          const x = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && $a((h = this.editor.model.block(s.id)) == null ? void 0 : h.type)) {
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
        const p = o, m = performance.now();
        if (((u = this.lastPortClick) == null ? void 0 : u.key) === p && m - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.endPress(), s.kind === "port" ? this.editor.toggleNegation(s.id, s.port) : s.kind === "junction" || s.kind === "busgrip" ? this.editor.resetBus(s.net) : s.kind === "lanegrip" ? this.editor.resetLane(s.key) : s.kind === "sidegrip" ? this.editor.resetSide(s.key, s.side) : s.kind === "block" ? this.requestEdit(s.id) : s.kind === "wire" && this.editor.deleteWire(s.key);
          return;
        }
        this.lastPortClick = { key: p, t: m };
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
        if (s.touch && !wa(s.start, e)) return;
        s.moved = wa(s.start, e, 3), s.moved && clearTimeout(s.timer);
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
      const e = this.targetOf(t), s = e.kind === "block" || e.kind === "port" || e.kind === "refjump" ? e.id : "", i = s && Zs(((a = (o = this.editor) == null ? void 0 : o.model.block(s)) == null ? void 0 : a.type) ?? "") ? s : "";
      i !== this.hoverJump && (this.hoverJump = i);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new Uv(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(hl) || (s = t.dataTransfer) != null && s.types.includes(ul)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(ul);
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
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(hl);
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
    }, this.wireGeo = new Dv();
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
    let e = null, s = null, i = null, o = !1, a = !1;
    for (const r of t.composedPath()) {
      if (r instanceof SVGGElement && r.dataset.scenes && (a = !0), r instanceof SVGGElement && r.dataset.inputs && (i = Number(r.dataset.inputs)), r instanceof SVGGElement && r.dataset.const && (s = r.dataset.const), r instanceof SVGGElement && r.dataset.refjump && (o = !0), r instanceof SVGGElement && r.dataset.port && (e = { port: r.dataset.port, dir: r.dataset.dir }), r instanceof SVGGElement && r.dataset.wire) return { kind: "wire", key: r.dataset.wire };
      if (r instanceof SVGGElement && r.dataset.junction) return { kind: "junction", net: r.dataset.junction };
      if (r instanceof SVGGElement && r.dataset.busgrip) return { kind: "busgrip", net: r.dataset.busgrip };
      if (r instanceof SVGGElement && r.dataset.lanegrip) return { kind: "lanegrip", key: r.dataset.lanegrip };
      if (r instanceof SVGGElement && r.dataset.sidegrip)
        return { kind: "sidegrip", key: r.dataset.sidegrip, side: r.dataset.side === "a" ? "a" : "b" };
      if (r instanceof SVGGElement && r.dataset.frameresize) return { kind: "frameresize", id: r.dataset.frameresize };
      if (r instanceof SVGGElement && r.dataset.collapse) return { kind: "collapse", id: r.dataset.collapse };
      if (r instanceof SVGGElement && r.dataset.id)
        return s ? { kind: "const", id: r.dataset.id, port: s } : o ? { kind: "refjump", id: r.dataset.id } : a ? { kind: "scenes", id: r.dataset.id } : i !== null ? { kind: "inputs", id: r.dataset.id, n: i } : e ? { kind: "port", id: r.dataset.id, ...e } : { kind: "block", id: r.dataset.id };
      if (r === this) break;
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
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), yf)), this.press = o;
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
    var u, p;
    const i = this.editor;
    if (!i) return !1;
    let o = t;
    (o.kind === "const" || o.kind === "inputs" || o.kind === "refjump" || o.kind === "scenes" || o.kind === "frameresize") && (o = { kind: "block", id: o.id });
    const a = o.kind === "block" && Zs(((u = i.model.block(o.id)) == null ? void 0 : u.type) ?? ""), r = o.kind === "block" ? { kind: "block", selected: i.selection.has(o.id), jump: a, blinds: ((p = i.model.block(o.id)) == null ? void 0 : p.type) === "BLINDS" } : o.kind === "wire" ? { kind: "wire" } : o.kind === "port" ? { kind: "port", dir: o.dir, bool: o.dir === "out" || ds(i.model, ...this.real(o), "in") === "BOOL" } : o.kind === "canvas" ? { kind: "canvas" } : null;
    if (!r) return !1;
    const c = S$(r, i.selection.size, !!this.memo), d = Math.max(8, Math.min(e.x, this.clientWidth - 216)), h = Math.max(8, Math.min(e.y, this.clientHeight - c.length * 42 - 16));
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
    return f`<div class="cm-back" @pointerdown=${(s) => {
      s.stopPropagation(), this.menu = null;
    }}></div>
      <div class="cmenu" role="menu" style="left:${t.x}px;top:${t.y}px" @pointerdown=${e}>
        ${t.items.map((s) => f`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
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
        return D`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return D`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const s = t.busHandle();
    if (!s) return "";
    const i = Math.max(14, Math.min(36, s.len - 8));
    return D`<g class="bus-grip" data-busgrip=${s.net} transform="translate(${s.x} ${s.y})">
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
    const s = this.editor, i = Eb(s.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        s.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      if (i.type === "TEXT" || i.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: wt(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = se(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && Bt(s, et(e.model.catalog, s)).find((u) => u.dir === "in" && u.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((h = s.neg) != null && h.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(E$() ? 16 : 11, 10 * o)}px`;
    return f`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${d}
      title=${l("Constant {port}: empty = default, Enter applies, Esc cancels", { port: t.port })} .value=${t.text}
      @input=${(u) => this.constEdit = { ...t, text: u.target.value, error: !1 }}
      @keydown=${(u) => {
      u.stopPropagation(), u.key === "Enter" ? this.commitConst() : u.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(u) => u.stopPropagation()} />`;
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
    const e = (s = this.editor) == null ? void 0 : s.fit(t.width, t.height, this.fitWhole ? 0 : p$(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, d;
    const s = this.editor.model.block(t), i = s && ((r = et(this.editor.model.catalog, s)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((d = this.live) == null ? void 0 : d.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : Xe(o, i);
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
    return D`${t.shownBlocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!s.length) return "";
      const { w: i } = ie(et(t.model.catalog, e), e.params), o = l("MANUAL");
      return D`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = Zd(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, s = e && t.model.block(e.id), i = s && et(t.model.catalog, s), o = i && Bt(s, i).find((y) => y.dir === "out" && y.name === e.port), a = i == null ? void 0 : i.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var y;
      return (y = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : y.focus();
    }));
    const c = Bv([...t.model.catalog.values()], a, this.qaText), d = Math.min(this.qaIndex, c.length - 1), h = (y) => {
      var b;
      y && (t.addAfter(y.type), t.quickAdd ? (b = this.renderRoot.querySelector(".quick-add input")) == null || b.focus() : this.focus());
    }, u = () => {
      t.closeQuickAdd(), this.focus();
    }, p = t.viewport.toScreen(o), m = Math.max(4, Math.min(p.x + 12, this.clientWidth - 256)), x = Math.max(4, Math.min(p.y + 10, this.clientHeight - 270));
    return f`<div class="quick-add" style="left:${m}px;top:${x}px" @pointerdown=${(y) => y.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(y) => {
      this.qaText = y.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && u()}
        @keydown=${(y) => {
      if (y.stopPropagation(), y.key === "Escape") u();
      else if (y.key === "Enter") h(c[d]);
      else if (y.key === "ArrowDown") this.qaIndex = Math.min(d + 1, c.length - 1);
      else if (y.key === "ArrowUp") this.qaIndex = Math.max(d - 1, 0);
      else return;
      y.preventDefault();
    }} />
      ${c.length ? c.map((y, b) => f`<div class="qa-item ${b === d ? "sel" : ""}" @pointerdown=${(g) => g.preventDefault()}
              @click=${() => h(y)} @pointerenter=${() => this.qaIndex = b}>
              <b style="background:${y.color}">${Ap(y)}</b><span>${y.title}</span><small>${y.type}</small></div>`) : f`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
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
    const i = mx(e, t.type), o = t.edit ? s.text : i.text, a = () => {
      var h;
      (h = navigator.clipboard) == null || h.writeText(o).then(() => {
        this.viewer && (this.viewer = { ...this.viewer, copied: !0 });
      }, () => {
      });
    }, r = (d = this.live) == null ? void 0 : d.forced(t.id, t.port);
    return f`<div class="viewer" @pointerdown=${(h) => h.stopPropagation()}
      @keydown=${(h) => {
      h.stopPropagation(), h.key === "Escape" && this.closeViewer();
    }}>
      <div class="bar">
        <span class="t">${t.id}.${t.port}${t.edit ? ` · ${l("Edit and force")}` : t.paused ? ` · ${l("Frozen")}` : ""}</span>
        ${t.edit ? "" : f`<button class=${t.paused ? "on" : ""} title=${l("Freeze the view so you can read it")}
              @click=${() => {
      var h;
      return this.viewer = { ...t, paused: !t.paused, frozen: (h = this.live) == null ? void 0 : h.value(t.id, t.port) };
    }}>${t.paused ? l("Resume") : l("Pause")}</button>`}
        <button title=${l("Copy the value to the clipboard")} @click=${a}>${t.copied ? l("Copied") : l("Copy")}</button>
        ${t.edit ? f`<button class="f" @click=${() => this.applyForceText()}>${l("Force")}</button>
              ${r ? f`<button @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}` : ""}
        <button title=${l("Close")} aria-label=${l("Close")} @click=${() => this.closeViewer()}>${lt("close", 14)}</button>
      </div>
      ${t.edit ? f`<textarea class=${s.error ? "error" : ""} spellcheck="false" .value=${s.text}
            @input=${(h) => this.forceEdit = { ...s, text: h.target.value, error: !1 }}></textarea>` : f`<pre class=${t.type === "TEXT" ? "wrap" : ""}>${i.text}</pre>`}
      ${i.cut && !t.edit ? f`<div class="note">${l("Value cut: too large to show in full")}</div>` : ""}
    </div>`;
  }
  renderForcePop() {
    var p, m, x;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && Bt(s, et(e.model.catalog, s)).find((y) => y.dir === "out" && y.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (p = this.live) == null ? void 0 : p.forced(t.id, t.port), r = (m = s.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && $a(s.type), d = c ? l("Set") : l("Force"), h = `${t.id}.${t.port} = ${Xe((x = this.live) == null ? void 0 : x.value(t.id, t.port), t.type)}`, u = () => {
      const y = Zd(t.text, t.type);
      y === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: y });
    };
    return f`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(y) => y.stopPropagation()}
      @keydown=${(y) => {
      y.stopPropagation(), y.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${h}</span>
      ${t.type === "TEXT" || t.type === "DATA" ? f`<button title=${l("Show the full value")} aria-label=${l("Show the full value")} @click=${() => this.openViewer(t.id, t.port, t.type, !0)}>${lt("maximize", 14)}</button>` : ""}
      ${t.type === "BOOL" ? f`<button class="f" title=${c ? l("Set the input to 1 (true)") : l("Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${c ? l("Set the input to 0 (false)") : l("Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : f`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(y) => this.forceEdit = { ...t, text: y.target.value, error: !1 }}
              @keydown=${(y) => y.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${c ? l("Set the input to this value") : l("Force this value")} @click=${() => this.applyForceText()}>${d}</button>`}
      ${a ? f`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : f`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? f`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : f`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${u}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? f`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((a) => [a.id, a])), i = new Map(e.wires.map((a) => [`${a.to[0]}.${a.to[1]}`, a.from])), o = new Set(e.wires.map((a) => `${a.from[0]}.${a.from[1]}`));
    return D`${e.shownBlocks.map((a) => {
      const r = et(e.model.catalog, a);
      if (!r) return "";
      const { w: c, h: d } = ie(r, a.params), h = t.blockStatus(a.id), p = Object.keys(r.outputs).some((b) => t.forced(a.id, b)) ? "forced" : h === "invalid" || h === "error" ? h : "", m = t.errors.get(a.id), x = m ? rf(ce(m), 60) : "", y = p === "forced" ? l("Output forced") : p === "invalid" ? l("Invalid: input or output without a valid value") : p === "error" ? m ? ce(m) : l("Error in block") : "";
      return D`<g class="live">
        ${p ? D`<rect class="bstat ${p}" x=${a.x - 3} y=${a.y - 3} width=${c + 6} height=${d + 6} rx="10"><title>${y}</title></rect>` : ""}
        ${m ? D`<g class="block-err" transform="translate(${a.x} ${a.y - 34})"><title>${ce(m)}</title>
            <rect width=${x.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${x}</text></g>` : ""}
        ${a.type === rl ? this.renderBlindWhys(a, t, m ? 17 : 0) : ""}
        ${Bt(a, r).filter((b) => b.dir === "out").map((b) => {
        const g = r.outputs[b.name], v = t.value(a.id, b.name), $ = t.forced(a.id, b.name), C = t.hand(a.id, b.name), w = `${$ ? "F " : C ? "H " : ""}${Xe(v, g)}`, M = w.length * 5.8 + 8, O = `${g} ${g === "BOOL" ? Oo(v) : ""} ${v == null ? "invalid" : ""} ${$ ? "forced" : C ? "hand" : ""}`, k = o.has(`${a.id}.${b.name}`) ? 0 : 10.5, E = Qd(v, g);
        return D`<g class="live-val ${O} ${E ? "clipped" : ""}" pointer-events=${E ? "all" : "none"}
            @pointerdown=${E ? (z) => z.stopPropagation() : _} @click=${E ? () => this.openViewer(a.id, b.name, g, !1) : _}>
            ${E ? D`<title>${l("Show the full value")}</title>` : ""}
            <rect x=${b.x + 6} y=${b.y - 17 + k} width=${M} height="13" rx="4"></rect>
            <text x=${b.x + 10} y=${b.y - 7.5 + k}>${w}</text></g>`;
      })}
        ${a.type === "SEL" || a.type === "SEL_DATA" ? this.renderSelLive(a, r, t, i) : ""}
        ${Ks(a.type) ? this.renderColorLive(a, r, t, Ks(a.type)) : ""}
        ${Bt(a, r).filter((b) => b.dir === "in").map((b) => {
        var z;
        const g = i.get(`${a.id}.${b.name}`);
        if (!g) return "";
        const v = r.inputs[b.name] ?? "REAL";
        let $ = t.value(g[0], g[1]);
        v === "BOOL" && ((z = a.neg) != null && z.includes(b.name)) && typeof $ == "boolean" && ($ = !$);
        const C = Xe($, v), w = C.length * 5.8 + 8, M = s.get(g[0]), O = M && Bt(M, et(e.model.catalog, M)).find((B) => B.dir === "out" && B.name === g[1]);
        if (O && Math.abs(O.y - b.y) < 1 && b.x - O.x < w + 70) return "";
        const k = `in ${v} ${v === "BOOL" ? Oo($) : ""} ${$ == null ? "invalid" : ""}`, E = Qd($, v);
        return D`<g class="live-val ${k} ${E ? "clipped" : ""}" pointer-events=${E ? "all" : "none"}
            @pointerdown=${E ? (B) => B.stopPropagation() : _} @click=${E ? () => this.openViewer(g[0], g[1], v, !1) : _}>
            ${E ? D`<title>${l("Show the full value")}</title>` : ""}
            <rect x=${b.x - 6 - w} y=${b.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${b.x - 2 - w} y=${b.y - 7.5}>${C}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  renderBlindWhys(t, e, s) {
    const i = dx(t.params.blinds ?? [{ name: "blind" }], e.value(t.id, "status"));
    return D`${i.map((o, a) => {
      const r = hx(o, i.length > 1), c = t.y - 17 - s - 15 * (i.length - 1 - a);
      return D`<g class="blind-why" pointer-events="none" transform="translate(${t.x} ${c})">
        <title>${o.name}: ${o.why}</title>
        <rect width=${r.length * 5.4 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${r}</text></g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, s = Date.now();
    return D`${e.shownBlocks.map((i) => {
      const o = t.timer(i.id, s), a = et(e.model.catalog, i);
      if (!o || !a) return "";
      const { w: r, h: c } = ie(a, i.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, h = Bi(o.left), u = h.length * 5.8 + 20;
      return D`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: Bi(o.left), pt: Bi(o.pt) })}</title>
        <rect class="track" x=${i.x + 3} y=${i.y + c - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${i.x + 3} y=${i.y + c - 4} width=${(r - 6) * d} height="2.5" rx="1.25"></rect>
        <g transform="translate(${i.x + r - u} ${i.y - 17})">
          <rect width=${u} height="13" rx="4"></rect>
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
    const o = kv((r) => s.value(t.id, r), i), a = Ga(o, i);
    return D`<g class="color-live" pointer-events="none">
      ${Gp(Vp(e), a, "", !a, t.x, t.y, Gl(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, i) {
    const o = Bt(t, e).filter((x) => x.dir === "in" && /^IN\d+$/.test(x.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = ux(r, o.length), d = o[c], h = Nl(e), u = t.x + h.x - Us * h.scale / 2, p = t.y + h.y - si * h.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return D`<g class="sel-live" pointer-events="none">
      <text x=${d.x + 8} y=${d.y + 3.5}>${d.name}</text>
      <circle cx=${d.x} cy=${d.y} r="4"></circle>
      <g transform="translate(${u} ${p}) scale(${h.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / h.scale}></path>
        <path class="lever" style="d: path('M1 ${m}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(h.scale)}></path>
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
    return c.sort((d, h) => Number(d.flow) - Number(h.flow)), D`${_o(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: h, flow: u }) => {
        const p = i[h], m = e.wireSelection.has(d.key), x = !!d.wire.delay, y = s && d.type === "BOOL" ? Oo(s.value(d.wire.from[0], d.wire.from[1])) : "", b = this.staleWire(d.wire) ? "stale" : "";
        return D`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${m ? "selected" : ""} ${u ? "flow" : ""} ${x ? "delay" : ""} ${y} ${b}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${x ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${a}></path>${_o(o, ({ l: d }) => d.key, ({ l: d, d: h }) => {
      const u = s && d.type === "BOOL" ? Oo(s.value(d.wire.from[0], d.wire.from[1])) : "", p = e.wireSelection.has(d.key);
      return D`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${p ? "selected" : ""} ${r(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${u}" data-bridge=${d.key}><path class="wire bridge" d=${h}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (d) => D`<g class="junction ${d.type ?? ""} ${d.bundle ? "bundle" : ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? ap(t.a, t.b) : [t.a, t.b];
    return D`
      <g class="targets">
        ${t.targets.map(
      (i) => D`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${up(s)}></path>`;
  }
  render() {
    var y, b;
    const t = this.editor;
    if (!t) return f``;
    const e = this.pinchFrom ?? t.viewport, s = t.dragOffset, i = t.marquee, o = pt * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), d = t.layout(), h = t.wirePreview, u = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), p = new Map(Gu(t.refs, t.model.plan)), m = iv(t.model.plan, [...t.selection.list(), this.hoverJump]);
    for (const [g, v] of sv(t.model.plan)) p.set(g, { label: v.label, ok: v.ok, hot: m.has(g) });
    const x = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(ke(et(t.model.catalog, g), g.params)).filter((v) => !u.has(`${g.id}.${v}`) && !this.fed.has(`${g.id}.${v}`)));
    return f`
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
        ${a >= 40 ? D`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${Hn([t.model, t.model.version, r, t.sheet, (y = t.frameResize) == null ? void 0 : y.w, (b = t.frameResize) == null ? void 0 : b.h], () => {
      const g = t.frameResize;
      return _o(
        t.shownBlocks.filter((v) => v.type === Lt),
        (v) => v.id,
        (v) => qp(v, t.selection.has(v.id), g && g.id === v.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Hn([d, c, r, this.live, this.liveVersion], () => this.renderWires(d))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${Hn(
      [t.model, t.model.version, r, t.sheet, t.serverRefs, t.centralLinks, this.hoverJump],
      () => _o(
        t.shownBlocks.filter((g) => g.type !== Lt),
        (g) => g.id,
        (g) => Ud(g, t.entryOf(g), t.selection.has(g.id), x(g), p.get(g.id), t.centralLinks[g.id])
      )
    )}
          </g>
          ${Hn([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Hn([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Hn([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? D`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => s.ids.has(g.id)).map((g) => Ud(g, t.entryOf(g), !0, x(g)))}
              </g>` : ""}
          ${h ? this.renderPreview(h, e.scale) : ""}
          ${t.armed ? D`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${i ? D`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : f`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? f`<div class="hint">${t.hint}</div>` : t.armed && !this.live ? f`<div class="info">${t.armed.dir === "out" ? l("Tap an input to connect · tap the output again: next block") : l("Tap an output to connect")}</div>` : this.marqueeNext ? f`<div class="info">${l("Drag over the blocks to select them")}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.live ? this.renderViewer() : ""}
      ${this.renderMenu()}
      ${this.tip ? f`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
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
uc.styles = It`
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
    .block .scn-btn { cursor: pointer; }
    .block .scn-btn rect { fill: color-mix(in srgb, #fff 30%, transparent); stroke: color-mix(in srgb, #fff 60%, transparent); }
    .block .scn-btn path { stroke: #fff; stroke-width: 1.3; stroke-linecap: round; }
    .block .scn-btn:hover rect { fill: color-mix(in srgb, #fff 55%, transparent); }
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
let Vt = uc;
Zt([
  R({ attribute: !1 })
], Vt.prototype, "editor");
Zt([
  R({ attribute: !1 })
], Vt.prototype, "live");
Zt([
  R({ type: Number })
], Vt.prototype, "liveVersion");
Zt([
  R({ type: Boolean })
], Vt.prototype, "readonly");
Zt([
  R({ type: Boolean })
], Vt.prototype, "pick");
Zt([
  R({ type: Boolean })
], Vt.prototype, "sim");
Zt([
  R({ attribute: !1 })
], Vt.prototype, "fed");
Zt([
  R({ type: Boolean })
], Vt.prototype, "locked");
Zt([
  R({ type: Boolean })
], Vt.prototype, "movable");
Zt([
  P()
], Vt.prototype, "viewer");
Zt([
  P()
], Vt.prototype, "qaText");
Zt([
  P()
], Vt.prototype, "qaIndex");
Zt([
  P()
], Vt.prototype, "forceEdit");
Zt([
  P()
], Vt.prototype, "menu");
Zt([
  P()
], Vt.prototype, "tip");
Zt([
  P()
], Vt.prototype, "marqueeNext");
Zt([
  P()
], Vt.prototype, "constEdit");
Zt([
  P()
], Vt.prototype, "timerTick");
Zt([
  P()
], Vt.prototype, "hoverJump");
$t("yaac-canvas", Vt);
const gf = 60, O$ = 60, ka = (n) => String(n).padStart(2, "0");
function Je(n) {
  return `${n.getFullYear()}-${ka(n.getMonth() + 1)}-${ka(n.getDate())}`;
}
function xn(n) {
  return `${ka(n.getHours())}:${ka(n.getMinutes())}`;
}
function Ma(n, t = "00:00") {
  const e = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n), s = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!e || !s) return null;
  const [i, o, a, r, c] = [+e[1], +e[2], +e[3], +s[1], +s[2]], d = new Date(i, o - 1, a, r, c, 0, 0);
  return d.getFullYear() === i && d.getMonth() === o - 1 && d.getDate() === a && r < 24 && c < 60 ? d : null;
}
function Ql(n, t) {
  const e = Ma(n);
  return e ? (e.setDate(e.getDate() + t), Je(e)) : n;
}
function T$(n, t = gf) {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + t, 0, 0, 0, 0), s = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, 0, 0, 0);
  return { start: `${Je(s)}T00:00:00`, end: `${Je(e)}T00:00:00` };
}
function C$(n, t = "") {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours() + 1, 0, 0, 0), s = new Date(e.getTime() + O$ * 6e4);
  return { uid: null, summary: t, allDay: !1, startDate: Je(e), startTime: xn(e), endDate: Je(s), endTime: xn(s), description: "" };
}
function A$(n) {
  if (n.all_day) {
    const s = Ql(n.end.slice(0, 10), -1), i = n.start.slice(0, 10);
    return { uid: n.uid, summary: n.summary, allDay: !0, startDate: i, startTime: "00:00", endDate: s < i ? i : s, endTime: "23:59", description: n.description };
  }
  const t = new Date(n.start), e = new Date(n.end);
  return { uid: n.uid, summary: n.summary, allDay: !1, startDate: Je(t), startTime: xn(t), endDate: Je(e), endTime: xn(e), description: n.description };
}
function N$(n, t) {
  return t === n.allDay ? n : t ? { ...n, allDay: t, startTime: "00:00", endTime: "23:59" } : { ...n, allDay: t, startTime: "08:00", endTime: "09:00", endDate: n.startDate };
}
function P$(n) {
  const t = [];
  n.summary.trim() || t.push(l("The title is empty."));
  const e = Ma(n.startDate, n.allDay ? "00:00" : n.startTime), s = Ma(n.endDate, n.allDay ? "00:00" : n.endTime);
  return !e || !s ? t.push(l("Start or end is not a valid date.")) : (n.allDay ? s < e : s <= e) && t.push(l("The end must be after the start.")), t;
}
function lh(n) {
  const t = n.allDay ? { summary: n.summary.trim(), start: n.startDate, end: Ql(n.endDate, 1) } : { summary: n.summary.trim(), start: `${n.startDate}T${n.startTime}:00`, end: `${n.endDate}T${n.endTime}:00` };
  return t.description = n.description, t;
}
function L$(n, t) {
  return n.recurring ? l("Recurring events are changed in Home Assistant.") : n.uid ? !t.update && !t.delete ? l("This calendar is read-only.") : null : l("This event has no id and cannot be changed.");
}
function Ai(n) {
  return n.all_day ? n.start.slice(0, 10) : Je(new Date(n.start));
}
function I$(n) {
  const t = [...n].sort((s, i) => Ai(s) === Ai(i) ? Number(i.all_day) - Number(s.all_day) || s.start.localeCompare(i.start) : Ai(s).localeCompare(Ai(i))), e = [];
  for (const s of t) {
    const i = Ai(s), o = e[e.length - 1];
    (o == null ? void 0 : o.day) === i ? o.events.push(s) : e.push({ day: i, events: [s] });
  }
  return e;
}
function pl(n) {
  const t = Ma(n);
  return t ? t.toLocaleDateString(pe() === "de" ? "de-DE" : "en-GB", { weekday: "short", day: "numeric", month: "short" }) : n;
}
function R$(n) {
  if (n.all_day) {
    const i = Ql(n.end.slice(0, 10), -1);
    return i > n.start.slice(0, 10) ? l("all day until {day}", { day: pl(i) }) : l("all day");
  }
  const t = new Date(n.start), e = new Date(n.end), s = Je(t) === Je(e) ? xn(e) : `${pl(Je(e))} ${xn(e)}`;
  return `${xn(t)}–${s}`;
}
function j$(n, t = pe()) {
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
    const r = String(o[`label_${t}`] ?? "") || D$[t][a] || a;
    s.includes(r) || s.push(r);
  }
  return s;
}
const D$ = {
  en: { away: "Away", away_far: "Away (far)", vacation: "Vacation", guests: "Guests" },
  de: { away: "Abwesend", away_far: "Abwesend (weit)", vacation: "Urlaub", guests: "Gäste" }
};
function z$(n) {
  const t = n == null ? void 0 : n.blocks.find((i) => i.type === "HOUSE_MODE"), e = t == null ? void 0 : t.params.modes;
  return j$(e ?? [{ id: "away" }, { id: "vacation" }, { id: "guests" }]);
}
const B$ = "/yaac_doc";
function Fi(n) {
  return !ue(n);
}
function bf(n, t = pe()) {
  return Fi(n) ? `${B$}/${t}/${encodeURIComponent(n)}` : null;
}
function vf(n, t = (e, s, i) => window.open(e, s, i)) {
  const e = bf(n);
  return e ? (t(e, "_blank", "noopener"), !0) : !1;
}
var F$ = Object.defineProperty, fi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && F$(t, e, i), i;
};
const fl = {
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
function H$(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(fl)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(fl[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const W$ = ["math_adv", "templates"];
function U$(n, t) {
  const e = t.trim().toLowerCase(), s = n.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: s.filter((o) => o.builtin).sort(i), own: s.filter((o) => !o.builtin) };
}
function xr(n, t, e) {
  return !e.trim() && t.has(n);
}
const pc = class pc extends Dt {
  constructor() {
    super(...arguments), this.collapsed = new Set(W$), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
    return f`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${t.name}
${t.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(ul, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : f`<span class="del" title=${l("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed && !this.drawer)
      return f`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const t = H$(this.catalog, this.filter), { templates: e, own: s } = U$(this.snippets, this.filter), i = xr("templates", this.collapsed, this.filter);
    return f`
      <div class="top"><label class="search">
        ${lt("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? f`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : f`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? f`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${i ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(i ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${s.length ? f`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || s.length || e.length ? "" : f`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, a]) => f`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${xr(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(fl[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(xr(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => f`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${ue(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => ue(r.type) && this.emit("yaac-type-open", { id: r.type.slice(on.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(hl, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${Va(r.type) ? rv(r.type) : Ap(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                  ${Fi(r.type) ? f`<button class="doc" title=${l("Documentation of this block (opens a new tab)")} aria-label=${l("Documentation of this block (opens a new tab)")}
                        draggable="false" @click=${(c) => {
          c.stopPropagation(), vf(r.type);
        }}>?</button>` : ""}
                </div>`
      )}`
    )}
      </div>`;
  }
};
pc.styles = It`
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
let Es = pc;
fi([
  P()
], Es.prototype, "collapsed");
fi([
  R({ attribute: !1 })
], Es.prototype, "catalog");
fi([
  R({ attribute: !1 })
], Es.prototype, "snippets");
fi([
  P()
], Es.prototype, "filter");
fi([
  R({ type: Boolean, reflect: !0 })
], Es.prototype, "closed");
fi([
  R({ type: Boolean, reflect: !0 })
], Es.prototype, "drawer");
$t("yaac-library", Es);
const V$ = ["number", "input_number"], K$ = [...V$, "climate", "light", "cover"], G$ = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], q$ = [...G$, "cover"], X$ = /* @__PURE__ */ new Set([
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
]), J$ = [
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
], Y$ = ["sensor", "number", "input_number", "counter"], Z$ = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function Q$(n) {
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
function xf(n, t, e = "") {
  if (n.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Z$).some((i) => Q$(s[i]));
}
function t0(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !xf(e, s, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function e0(n, t = "entity_id") {
  var o, a;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = n.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function s0(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return xf(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? q$ : K$).includes(s);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? J$.includes(s) || X$.has(i) : s === "cover" ? "current_position" in (t.attributes ?? {}) || o : Y$.includes(s) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function n0(n, t, e = "", s = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const d of Object.keys(n).sort()) {
    const h = n[d];
    if (t && !s && !s0(d, h, t)) continue;
    const u = String(((r = h.attributes) == null ? void 0 : r.friendly_name) ?? ""), p = `${d} ${u}`.toLowerCase();
    if (o.every((m) => p.includes(m)) && (a.push({ id: d, name: u, state: h.state, unit: String(((c = h.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function i0(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const an = It`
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
`, ch = "yaac-dialog-ghost";
var o0 = Object.defineProperty, tc = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && o0(t, e, i), i;
};
class ts extends Dt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(ch) === "1", this.drag = null, this.onHostDown = (t) => {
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
    return f`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(ch, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
tc([
  P()
], ts.prototype, "dx");
tc([
  P()
], ts.prototype, "dy");
tc([
  P()
], ts.prototype, "ghost");
var a0 = Object.defineProperty, mi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && a0(t, e, i), i;
};
const fc = class fc extends Dt {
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
    return n0(this.states, this.entityRole, t, this.all, 100);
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
    return f`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : f`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? f`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, i) => f`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : f`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? f`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
fc.styles = It`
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
let Os = fc;
mi([
  R()
], Os.prototype, "value");
mi([
  R({ attribute: !1 })
], Os.prototype, "states");
mi([
  R({ attribute: !1 })
], Os.prototype, "entityRole");
mi([
  P()
], Os.prototype, "open");
mi([
  P()
], Os.prototype, "all");
mi([
  P()
], Os.prototype, "active");
$t("yaac-entity-picker", Os);
function r0(n, t, e) {
  const s = [...new Set(n.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return s;
  const o = [], a = [];
  for (const r of s) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var l0 = Object.defineProperty, yi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && l0(t, e, i), i;
};
const mc = class mc extends Dt {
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
    return r0(this.options, this.value, this.typed);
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
    return s < 0 ? t : f`${t.slice(0, s)}<b>${t.slice(s, s + e.length)}</b>${t.slice(s + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return f`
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
      ${this.open ? f`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, s) => f`<div class="opt ${s === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : f`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
mc.styles = It`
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
let Ts = mc;
yi([
  R()
], Ts.prototype, "value");
yi([
  R({ attribute: !1 })
], Ts.prototype, "options");
yi([
  R()
], Ts.prototype, "placeholder");
yi([
  R()
], Ts.prototype, "inputClass");
yi([
  P()
], Ts.prototype, "open");
yi([
  P()
], Ts.prototype, "active");
$t("yaac-combo", Ts);
var c0 = Object.defineProperty, ec = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && c0(t, e, i), i;
};
const is = 460, bs = 230, Ne = 44, js = 12, un = 10, pn = 26, yc = class yc extends Dt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return f`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = lv(t, this.live), s = (p) => Ne + (p - e.xmin) / (e.xmax - e.xmin) * (is - Ne - js), i = (p) => un + (1 - (p - e.ymin) / (e.ymax - e.ymin)) * (bs - un - pn), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((p) => `${s(p)},${i(Jo(t, p))}`).join(" "), r = (p) => Xe(p, "REAL"), c = (p, m, x) => {
      const y = x.length * 6.2 + 10, b = Math.min(Math.max(p + 8, Ne), is - js - y), g = Math.max(m - 22, un);
      return D`<g class="lbl"><rect x=${b} y=${g} width=${y} height="17" rx="5"></rect><text x=${b + 5} y=${g + 12.5}>${x}</text></g>`;
    }, d = this.hoverX, h = d === null ? null : Jo(t, d), u = this.live === void 0 ? null : Jo(t, this.live);
    return f`<svg viewBox="0 0 ${is} ${bs}"
      @pointermove=${(p) => {
      const m = p.currentTarget.getBoundingClientRect(), x = (p.clientX - m.left) / m.width * is;
      this.hoverX = x < Ne || x > is - js ? null : e.xmin + (x - Ne) / (is - Ne - js) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Xi(e.xmin, e.xmax, 6).map((p) => D`<line class="grid" x1=${s(p)} x2=${s(p)} y1=${un} y2=${bs - pn}></line>
        <text class="tick" x=${s(p)} y=${bs - pn + 14} text-anchor="middle">${r(p)}</text>`)}
      ${Xi(e.ymin, e.ymax, 5).map((p) => D`<line class="grid" x1=${Ne} x2=${is - js} y1=${i(p)} y2=${i(p)}></line>
        <text class="tick" x=${Ne - 5} y=${i(p) + 3.5} text-anchor="end">${r(p)}</text>`)}
      <line class="axis" x1=${Ne} x2=${is - js} y1=${bs - pn} y2=${bs - pn}></line>
      <line class="axis" x1=${Ne} x2=${Ne} y1=${un} y2=${bs - pn}></line>
      <text class="tick" x=${is - js} y=${bs - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${un + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${u !== null && this.live !== void 0 ? D`<circle class="live" cx=${s(this.live)} cy=${i(u)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(s(this.live), i(u), `IN ${r(this.live)} → ${r(u)}`) : ""}` : ""}
      ${d !== null && h !== null ? D`<line class="cross" x1=${s(d)} x2=${s(d)} y1=${un} y2=${bs - pn}></line>
            <line class="cross" x1=${Ne} x2=${is - js} y1=${i(h)} y2=${i(h)}></line>
            <circle class="hit" cx=${s(d)} cy=${i(h)} r="3.5"></circle>
            ${c(s(d), i(h), `${r(d)} → ${r(h)}`)}` : ""}
    </svg>`;
  }
};
yc.styles = It`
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
let hi = yc;
ec([
  R({ attribute: !1 })
], hi.prototype, "cfg");
ec([
  R({ attribute: !1 })
], hi.prototype, "live");
ec([
  P()
], hi.prototype, "hoverX");
$t("yaac-scale-chart", hi);
var d0 = Object.defineProperty, ys = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && d0(t, e, i), i;
};
const rt = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, gc = class gc extends Dt {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.pull = !0, this.snap = !0, this.drag = null, this.picked = null, this.editing = !1, this.shownActive = null, this.shownPick = null;
  }
  /** Set a new value and tell the parent (the dialog keeps the undo history, see model/dialog-history.ts). */
  emit(t) {
    const e = Dp(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  /** A drag / text edit starts or ends: the dialog records the whole edit as one undo step. */
  edit(t) {
    !t && !this.editing || (this.editing = t, this.dispatchEvent(new CustomEvent(t ? "edit-begin" : "edit-end", { bubbles: !0, composed: !0 })));
  }
  rows() {
    return Ul(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const s = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - s.left) / s.width * rt.w, sy: (t.clientY - s.top) / s.height * rt.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? Rd(t, this.outside === "extrapolate", this.live, this.yRange);
  }
  onDown(t, e, s) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    Pe(i).unsorted && this.emit(yn(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.edit(!0), this.drag = { i: e, view: s, start: Pe(i).points ?? [] }, this.picked = e;
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), s = Pe(e).points;
    if (!s) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = zd(s, this.drag.i, Dd(a, rt, i, o), Eo(a, this.ySnap), this.snap);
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
    if (s < rt.left || s > rt.w - rt.right || i < rt.top || i > rt.h - rt.bottom) return;
    const o = Dd(e, rt, s, i), a = Eo(e, this.ySnap), r = this.snap ? 1 : 0.01, c = uv(this.rows(), { x: Hs(o.x, a.x * r), y: Hs(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, s, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.picked = null, this.emit(Fd(yn(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = Eo(i, this.ySnap), c = t.shiftKey ? 5 : 1, d = { x: s[e].x + a[0] * r.x * c, y: s[e].y + a[1] * r.y * c };
    this.emit(this.moved(yn(this.rows()), e, zd(s, e, d, r, !0), s));
  }
  /** Rows with point ``i`` moved to ``p``; with ``follow`` on, the neighbours of ``start`` pulled along. */
  moved(t, e, s, i) {
    return !this.follow || !this.pull || i.length !== t.length ? Bd(t, e, s) : dv(i, e, s, this.follow).reduce((o, a, r) => r === e || a.y !== i[r].y ? Bd(o, r, a) : o, t);
  }
  renderPlot(t) {
    const e = this.view(t), s = this.outside === "extrapolate", i = (g) => cv(e, rt, g), o = (g) => Xe(g, "REAL"), a = (g) => i({ x: g, y: Yi(t, g, s) }), r = (g) => g.map((v) => `${v.x},${v.y}`).join(" "), c = t[0], d = t[t.length - 1], h = (g, v, $) => {
      const C = $.length * 6.2 + 10, w = Math.min(Math.max(g + 8, rt.left), rt.w - rt.right - C), M = Math.max(v - 24, rt.top);
      return D`<g class="lbl" pointer-events="none"><rect x=${w} y=${M} width=${C} height="17" rx="5"></rect><text x=${w + 5} y=${M + 12.5}>${$}</text></g>`;
    }, u = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, p = u === null ? null : Yi(t, u, s), m = this.drag, x = this.active(t), y = new Set(this.liveRows(t)), b = [...y].sort((g, v) => g - v).map((g) => i(t[g]));
    return f`<svg viewBox="0 0 ${rt.w} ${rt.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(g) => this.onMove(g)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(g) => this.onDbl(g, e)}>
      ${Xi(e.xmin, e.xmax, 6).map((g) => {
      const v = i({ x: g, y: e.ymin });
      return D`<line class="grid" x1=${v.x} x2=${v.x} y1=${rt.top} y2=${rt.h - rt.bottom}></line>
          <text class="tick" x=${v.x} y=${rt.h - rt.bottom + 14} text-anchor="middle">${o(g)}</text>`;
    })}
      ${Xi(e.ymin, e.ymax, 5).map((g) => {
      const v = i({ x: e.xmin, y: g });
      return D`<line class="grid" x1=${rt.left} x2=${rt.w - rt.right} y1=${v.y} y2=${v.y}></line>
          <text class="tick" x=${rt.left - 5} y=${v.y + 3.5} text-anchor="end">${o(g)}</text>`;
    })}
      <line class="axis" x1=${rt.left} x2=${rt.w - rt.right} y1=${rt.h - rt.bottom} y2=${rt.h - rt.bottom}></line>
      <line class="axis" x1=${rt.left} x2=${rt.left} y1=${rt.top} y2=${rt.h - rt.bottom}></line>
      <text class="tick" x=${rt.w - rt.right - 2} y=${rt.h - rt.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${rt.top + 8}>OUT</text>
      ${u !== null && p !== null ? D`<line class="cross" x1=${a(u).x} x2=${a(u).x} y1=${rt.top} y2=${rt.h - rt.bottom} pointer-events="none"></line>
            <line class="cross" x1=${rt.left} x2=${rt.w - rt.right} y1=${a(u).y} y2=${a(u).y} pointer-events="none"></line>` : ""}
      ${b.length === 2 ? D`<polyline class="seg" points=${r(b)} pointer-events="none"></polyline>` : ""}
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(d), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((g, v) => {
      const $ = i(g);
      return D`<g class="pt ${(m == null ? void 0 : m.i) === v ? "on" : ""} ${x === v ? "act" : ""} ${y.has(v) ? "lv" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: v + 1 })}
            aria-valuetext=${`${o(g.x)} → ${o(g.y)}`}
            @pointerdown=${(C) => this.onDown(C, v, e)} @keydown=${(C) => this.onKey(C, v, t, e)}
            @focus=${() => this.picked = v}>
          <circle class="hit" cx=${$.x} cy=${$.y} r="13"></circle>
          <circle class="dot" cx=${$.x} cy=${$.y} r=${x === v || y.has(v) ? 6 : 4.5}></circle>
          <title>${o(g.x)} → ${o(g.y)}</title></g>`;
    })}
      ${u !== null && p !== null ? D`<circle class="live" cx=${a(u).x} cy=${a(u).y} r="5.5" pointer-events="none"></circle>
            ${m ? "" : h(a(u).x, a(u).y, `IN ${o(u)} → ${o(p)}`)}` : ""}
      ${m && t[m.i] ? h(i(t[m.i]).x, i(t[m.i]).y, `${o(t[m.i].x)} → ${o(t[m.i].y)}`) : ""}
    </svg>`;
  }
  /** Index of the picked point in the sorted points (null while the rows are unsorted). */
  active(t) {
    return Pe(this.rows()).unsorted || this.picked === null || this.picked < 0 || this.picked >= t.length ? null : this.picked;
  }
  /** Points that make the output at the current input (none while the rows are unsorted). */
  liveRows(t) {
    return Pe(this.rows()).unsorted ? [] : fv(t, this.live);
  }
  updated(t) {
    super.updated(t);
    const e = Pe(this.rows()).points, s = e ? this.active(e) : null, i = s ?? (e ? this.liveRows(e)[0] ?? null : null);
    if (s !== this.shownPick && (this.shownPick = s, this.dispatchEvent(new CustomEvent("active", { detail: { index: s, x: s === null || !e ? null : e[s].x } }))), i === this.shownActive) return;
    this.shownActive = i;
    const o = this.renderRoot.querySelector(".rows"), a = (o == null ? void 0 : o.querySelector(".prow.act")) ?? (o == null ? void 0 : o.querySelector(".prow.lv"));
    if (!o || !a) return;
    const r = a.offsetTop - o.offsetTop;
    r < o.scrollTop ? o.scrollTop = r : r + a.offsetHeight > o.scrollTop + o.clientHeight && (o.scrollTop = r + a.offsetHeight - o.clientHeight);
  }
  renderTable(t, e) {
    const s = (h, u, p) => {
      this.edit(!0), this.emit(t.map((m, x) => x === h ? { ...m, [u]: p } : m));
    }, i = () => {
      this.emit(yn(this.rows())), this.edit(!1);
    }, o = (h, u) => {
      const p = e.get(h) === u || e.get(h) === "dup" && u === "x";
      return f`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${p ? "bad" : ""}
        aria-label=${`${u} ${h + 1}`} .value=${t[h][u]} @focus=${() => this.picked = h}
        @input=${(m) => s(h, u, m.target.value)}
        @change=${i} />`;
    }, a = hv(t, this.stepsFor(t)), r = Pe(t).points, c = r ? this.active(r) : null, d = new Set(r ? this.liveRows(r) : []);
    return f`<div class="table">
      <div class="head" title=${l("Green: the points that make the current output; accent: the picked point")}><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (h, u) => f`<div class="prow ${c === u ? "act" : ""} ${d.has(u) ? "lv" : ""}">
            <span class="n">${u + 1}</span>${o(u, "x")}${o(u, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= ba}
              @click=${() => {
        this.picked = null, this.emit(Fd(t, u));
      }}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!a} @click=${() => a && this.emit(a)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${Ji}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(h) => this.snap = h.target.checked} />${l("Snap")}</label>
        ${this.follow ? f`<label title=${this.follow === "left" ? l("Raising a point lifts the points left of it, lowering drops the points right of it") : l("Raising a point lifts the points right of it, lowering drops the points left of it")}><input type="checkbox" .checked=${this.pull} @change=${(h) => this.pull = h.target.checked} />${l("Pull neighbours along")}</label>` : ""}
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = Pe(t).points;
    return e ? Eo(Rd(e, this.outside === "extrapolate", void 0, this.yRange), this.ySnap) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = Pe(t);
    return f`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : f`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? f`<div class="err">${e.error}</div>` : _}`;
  }
};
gc.styles = It`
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
let Te = gc;
ys([
  R()
], Te.prototype, "value");
ys([
  R()
], Te.prototype, "outside");
ys([
  R({ attribute: !1 })
], Te.prototype, "live");
ys([
  R({ attribute: !1 })
], Te.prototype, "yRange");
ys([
  R({ attribute: !1 })
], Te.prototype, "ySnap");
ys([
  R()
], Te.prototype, "follow");
ys([
  P()
], Te.prototype, "pull");
ys([
  P()
], Te.prototype, "snap");
ys([
  P()
], Te.prototype, "drag");
ys([
  R({ attribute: !1 })
], Te.prototype, "picked");
$t("yaac-curve-editor", Te);
function dh() {
  return { past: [], future: [] };
}
function h0(n, t, e) {
  return t === e ? n : { past: [...n.past, t].slice(-100), future: [] };
}
const $f = (n) => n.past.length > 0, wf = (n) => n.future.length > 0;
function u0(n, t) {
  if (!$f(n)) return { history: n, value: null };
  const e = n.past[n.past.length - 1];
  return { history: { past: n.past.slice(0, -1), future: [...n.future, t].slice(-100) }, value: e };
}
function p0(n, t) {
  if (!wf(n)) return { history: n, value: null };
  const e = n.future[n.future.length - 1];
  return { history: { past: [...n.past, t].slice(-100), future: n.future.slice(0, -1) }, value: e };
}
function f0(n) {
  if (!(n.ctrlKey || n.metaKey) || n.altKey) return null;
  const t = n.key.toLowerCase();
  return t === "z" ? n.shiftKey ? "redo" : "undo" : t === "y" && !n.shiftKey ? "redo" : null;
}
class m0 {
  constructor(t) {
    this.history = dh(), this.editing = !1, this.committed = t;
  }
  /** Start over with ``snapshot`` as the base (dialog opened). */
  reset(t) {
    this.history = dh(), this.committed = t, this.editing = !1;
  }
  /** A running edit starts: changes are held back until ``end``. */
  begin() {
    this.editing = !0;
  }
  /** The state is now ``snapshot``; recorded as one step unless an edit is running. */
  change(t) {
    this.editing || t === this.committed || (this.history = h0(this.history, this.committed, t), this.committed = t);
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
    const e = u0(this.history, t);
    return e.value === null ? null : (this.history = e.history, this.committed = e.value, e.value);
  }
  redo(t) {
    this.end(t);
    const e = p0(this.history, t);
    return e.value === null ? null : (this.history = e.history, this.committed = e.value, e.value);
  }
}
var y0 = Object.defineProperty, gi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && y0(t, e, i), i;
};
const bc = class bc extends Dt {
  constructor() {
    super(...arguments), this.blinds = "", this.texts = "", this.profiles = "", this.drafts = {};
  }
  rows() {
    const t = va(this.blinds);
    if (!t.ok) return null;
    if (t.rows.length || this.blinds.trim()) return t.rows;
    const e = va(JSON.stringify(this.fallback ?? []));
    return e.ok ? e.rows : [];
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent("change", { detail: { key: t, value: JSON.stringify(e) }, bubbles: !0, composed: !0 }));
  }
  putBlinds(t) {
    this.emit("blinds", Kv(t));
  }
  putTexts(t) {
    this.emit("texts", rx(t));
  }
  onOverride(t, e, s) {
    const i = Zv(s), o = { ...this.drafts };
    i.ok ? (delete o[e], this.drafts = o, this.putBlinds(Ti(t, e, { override: i.value }))) : (o[e] = s, this.drafts = o);
  }
  renderBlinds(t) {
    const e = Gv(t), s = Zp(t), i = (o) => o.target.value;
    return f`<div class="grid">
        <span></span><span class="head">${l("Name")}</span><span class="head">${l("Window")}</span><span class="head">${l("Door")}</span><span class="head" title=${l("Fills the own settings with the values of a window type")}>${l("Window type")}</span><span class="head">${l("Own settings (JSON)")}</span><span></span>
        ${t.map((o, a) => {
      const r = this.drafts[a], c = Number.isInteger(o.window) && o.window >= 0;
      return f`<span class="n">${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e.has(a) ? "bad" : ""} .value=${o.name} aria-label=${l("Name")}
              @change=${(d) => this.putBlinds(Ti(t, a, { name: i(d).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "" : "bad"} .value=${String(o.window)} aria-label=${l("Window")}
              title=${l("Window number in the facade block, 0 = no glass geometry")}
              @change=${(d) => {
        const h = Qv(i(d));
        this.putBlinds(Ti(t, a, { window: Number.isNaN(h) ? -1 : h }));
      }} />
            <input type="checkbox" .checked=${o.door} aria-label=${l("Door")} title=${l("The door input blocks this blind")}
              @change=${(d) => this.putBlinds(Ti(t, a, { door: d.target.checked }))} />
            <select aria-label=${l("Window type")} title=${l("Fills the own settings with the values of a window type")}
              @change=${(d) => {
        const h = d.target.value;
        h && this.putBlinds(Ti(t, a, { override: Yv(o, this.schema, h).override }));
      }}>
              <option value="" ?selected=${Gd(o, this.schema) === ""}>${l("Choose…")}</option>
              ${Qp(this.schema).map(({ name: d, title: h }) => f`<option value=${d} ?selected=${Gd(o, this.schema) === d}>${h}</option>`)}
            </select>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class=${r !== void 0 ? "bad" : ""} placeholder='{"pos_shade": 20}'
              .value=${r ?? (o.override ? JSON.stringify(o.override) : "")} aria-label=${l("Own settings (JSON)")}
              @input=${(d) => this.onOverride(t, a, i(d))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putBlinds(Kd(t, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === t.length - 1} @click=${() => this.putBlinds(Kd(t, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} ?disabled=${t.length <= 1} @click=${() => this.putBlinds(Xv(t, a))}>✕</button>
            </span>`;
    })}
      </div>
      ${Object.keys(this.drafts).length ? f`<div class="err">${l("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : _}
      ${s.map((o) => f`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${t.length >= Qi} @click=${() => this.putBlinds(qv(t))}>+ ${l("Blind")}</button>
        <span>${t.length} / ${Qi}</span></div>`;
  }
  putProfiles(t) {
    this.emit("profiles", tx(t));
  }
  renderSetting(t, e, s) {
    var h, u;
    const i = t[e], o = i.set[s], a = (h = this.schema) == null ? void 0 : h.fields[s], r = ef(this.schema, s, o) !== void 0, c = (p) => this.putProfiles(Ci(t, e, { set: ox(i, s, p).set })), d = typeof (a == null ? void 0 : a.default) == "boolean" ? f`<input type="checkbox" .checked=${o === !0} aria-label=${l("Value")} @change=${(p) => c({ value: p.target.checked })} />` : (u = a == null ? void 0 : a.options) != null && u.length ? f`<select class=${r ? "bad" : ""} aria-label=${l("Value")} @change=${(p) => c({ value: p.target.value })}>
              ${a.options.map((p) => f`<option value=${p} ?selected=${p === o}>${p}</option>`)}
            </select>` : f`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""} .value=${o === null ? "" : String(o)} aria-label=${l("Value")}
              title=${(a == null ? void 0 : a.unit) ?? ""}
              @change=${(p) => {
      const m = ax(this.schema, s, p.target.value);
      m.ok && c({ value: m.value });
    }} />`;
    return f`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${a || !this.schema ? "" : "bad"} .value=${s} aria-label=${l("Setting")}
        @change=${(p) => c({ key: p.target.value.trim() })} />
      ${d}
      <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Ci(t, e, ix(i, s)))}>✕</button>
    </div>`;
  }
  renderProfiles() {
    var i;
    const t = tf(this.profiles);
    if (!t.ok) return f`<div class="err">${l("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const e = t.rows, s = sf(e, this.schema);
    return f`${e.length ? _ : f`<div class="none">${l("No profiles: only the base settings apply.")}</div>`}
      ${e.map(
      (o, a) => f`<div class="prof">
          <div class="phead">
            <span class="n" title=${l("Profile index (input profile)")}>${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${o.name} aria-label=${l("Name")}
              @change=${(r) => this.putProfiles(Ci(e, a, { name: r.target.value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(o.max_h)} aria-label=${l("Max. hours")}
              title=${l("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(r) => this.putProfiles(Ci(e, a, { max_h: Number(r.target.value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putProfiles(Xd(e, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === e.length - 1} @click=${() => this.putProfiles(Xd(e, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(sx(e, a))}>✕</button>
            </span>
          </div>
          ${Object.keys(o.set).map((r) => this.renderSetting(e, a, r))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(Ci(e, a, nx(o, this.schema)))}>+ ${l("Setting")}</button></div>
        </div>`
    )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(((i = this.schema) == null ? void 0 : i.fields) ?? {}).map((o) => f`<option value=${o}></option>`)}</datalist>
      ${s.map((o) => f`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${e.length >= to} @click=${() => this.putProfiles(ex(e))}>+ ${l("Profile")}</button>
        <span>${e.length} / ${to}</span></div>`;
  }
  renderTexts() {
    const t = nf(this.texts);
    if (!t.ok) return f`<div class="none">${l("The texts are not valid; fix them in the field below.")}</div>`;
    const e = t.rows, s = of(e);
    return f`${e.length ? _ : f`<div class="none">${l("No own texts: the built-in texts of the language are used.")}</div>`}
      ${e.map(
      (i, o) => f`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${xa.includes(i.key) ? "" : "bad"} .value=${i.key}
            @change=${(a) => this.putTexts(Jd(e, o, { key: a.target.value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${i.value} placeholder=${l("Text (placeholders in curly braces are filled in)")}
            @change=${(a) => this.putTexts(Jd(e, o, { value: a.target.value }))} />
          <button type="button" title=${l("Delete row")} @click=${() => this.putTexts(cx(e, o))}>✕</button>
        </div>`
    )}
      <datalist id="yaac-blind-text-keys">${xa.map((i) => f`<option value=${i}></option>`)}</datalist>
      ${s.map((i) => f`<div class="err">${i}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(lx(e))}>+ ${l("Text")}</button></div>`;
  }
  render() {
    const t = this.rows();
    return f`${t ? this.renderBlinds(t) : f`<div class="err">${l("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${l("Profiles")}</h4>${this.renderProfiles()}
      <h4>${l("Own texts")}</h4>${this.renderTexts()}`;
  }
};
bc.styles = It`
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
let Cs = bc;
gi([
  R()
], Cs.prototype, "blinds");
gi([
  R()
], Cs.prototype, "texts");
gi([
  R()
], Cs.prototype, "profiles");
gi([
  R({ attribute: !1 })
], Cs.prototype, "schema");
gi([
  R({ attribute: !1 })
], Cs.prototype, "fallback");
gi([
  P()
], Cs.prototype, "drafts");
$t("yaac-blinds-editor", Cs);
var g0 = Object.defineProperty, es = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && g0(t, e, i), i;
};
const vc = class vc extends Dt {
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
        const t = T$(/* @__PURE__ */ new Date()), e = await this.api.calendarEvents(this.entityId, t.start, t.end);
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
    if (!t || !this.api || (this.problems = P$(t), this.problems.length)) return;
    this.saving = !0;
    const e = this.api, s = await this.run(() => t.uid ? e.calendarUpdate(this.entityId, t.uid, lh(t)) : e.calendarCreate(this.entityId, lh(t)));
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
    return this.entityId ? f`<div class="bar">
        <span class="grow">${l("Next {n} days", { n: gf })}</span>
        <button type="button" @click=${() => void this.reload()} ?disabled=${this.loading}>${l("Refresh")}</button>
        <button type="button" class="primary" ?disabled=${!this.features.create || this.form !== null} title=${this.features.create ? "" : l("This calendar cannot create events.")}
          @click=${() => {
      this.form = C$(/* @__PURE__ */ new Date()), this.problems = [];
    }}>${l("Add event")}</button>
      </div>
      ${this.error ? f`<div class="err">${this.error}</div>` : _}
      ${this.renderList()} ${this.form ? this.renderForm(this.form) : _}` : f`<div class="muted">${l("Choose a calendar first.")}</div>`;
  }
  renderList() {
    return this.loading && !this.events.length ? f`<div class="muted">${l("Loading…")}</div>` : this.events.length ? f`<div class="list">
      ${I$(this.events).map(
      (t) => f`<div class="day">${pl(t.day)}</div>
          ${t.events.map((e) => this.renderEvent(e))}`
    )}
    </div>` : f`<div class="muted">${this.error ? "" : l("No events in this period.")}</div>`;
  }
  renderEvent(t) {
    const e = L$(t, this.features), s = e === null && this.features.update, i = e === null && this.features.delete;
    return f`<div class="ev">
      <span class="span">${R$(t)}</span>
      <span class="title" title=${t.description || t.summary}>${t.summary}</span>
      ${e ? f`<span class="ro">${e}</span>` : _}
      ${this.deleting === t.uid && t.uid ? f`<button type="button" class="danger" @click=${() => void this.removeEvent(t)}>${l("Delete?")}</button>
            <button type="button" @click=${() => this.deleting = null}>${l("Cancel")}</button>` : f`<button type="button" ?disabled=${!s} @click=${() => {
      this.form = A$(t), this.problems = [];
    }}>${l("Edit")}</button>
            <button type="button" class="danger" ?disabled=${!i} @click=${() => this.deleting = t.uid}>${l("Delete")}</button>`}
    </div>`;
  }
  renderForm(t) {
    return f`<div class="form">
      <label>${l("Title")}</label>
      <input type="text" .value=${t.summary} @input=${(e) => this.edit({ summary: e.target.value })} />
      ${this.quick.length ? f`<span></span>
            <div class="picks">${this.quick.map((e) => f`<button type="button" @click=${() => this.edit({ summary: e })}>${e}</button>`)}</div>` : _}
      <label>${l("All day")}</label>
      <input type="checkbox" .checked=${t.allDay} @change=${(e) => {
      this.form = N$(t, e.target.checked);
    }} />
      <label>${l("Start")}</label>
      <div class="row">
        <input type="date" .value=${t.startDate} @input=${(e) => this.edit({ startDate: e.target.value })} />
        ${t.allDay ? _ : f`<input type="time" .value=${t.startTime} @input=${(e) => this.edit({ startTime: e.target.value })} />`}
      </div>
      <label>${t.allDay ? l("Last day") : l("End")}</label>
      <div class="row">
        <input type="date" .value=${t.endDate} @input=${(e) => this.edit({ endDate: e.target.value })} />
        ${t.allDay ? _ : f`<input type="time" .value=${t.endTime} @input=${(e) => this.edit({ endTime: e.target.value })} />`}
      </div>
      <label>${l("Description")}</label>
      <textarea .value=${t.description} @input=${(e) => this.edit({ description: e.target.value })}></textarea>
      ${this.problems.map((e) => f`<div class="err full">${e}</div>`)}
      <div class="row full">
        <button type="button" class="primary" ?disabled=${this.saving} @click=${() => void this.save()}>${t.uid ? l("Save event") : l("Create event")}</button>
        <button type="button" @click=${() => this.form = null}>${l("Cancel")}</button>
      </div>
    </div>`;
  }
};
vc.styles = It`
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
let $e = vc;
es([
  R()
], $e.prototype, "entityId");
es([
  R({ attribute: !1 })
], $e.prototype, "api");
es([
  R({ attribute: !1 })
], $e.prototype, "quick");
es([
  P()
], $e.prototype, "events");
es([
  P()
], $e.prototype, "features");
es([
  P()
], $e.prototype, "loading");
es([
  P()
], $e.prototype, "error");
es([
  P()
], $e.prototype, "form");
es([
  P()
], $e.prototype, "problems");
es([
  P()
], $e.prototype, "saving");
es([
  P()
], $e.prototype, "deleting");
$t("yaac-calendar-editor", $e);
var b0 = Object.defineProperty, gs = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && b0(t, e, i), i;
};
const xc = class xc extends Dt {
  constructor() {
    super(...arguments), this.value = "", this.domain = "shading", this.planId = "", this.blockId = "", this.cands = [], this.error = "", this.loading = !1, this.filter = { ...xm }, this.sort = { key: "room", desc: !1 }, this.initial = "";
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
    this.dispatchEvent(new CustomEvent("change", { detail: { value: Mm(t) }, bubbles: !0, composed: !0 }));
  }
  jump(t) {
    const e = qc(vo(this.initial) ?? [], vo(this.value) ?? []);
    (e.added.length || e.removed.length) && !confirm(l("The target changes are not saved and will be lost. Jump anyway?")) || this.dispatchEvent(new CustomEvent("jump", { detail: { plan: t.plan, sheet: t.sheet, block: t.block }, bubbles: !0, composed: !0 }));
  }
  head(t, e) {
    const s = this.sort.key === t;
    return f`<th @click=${() => this.sort = { key: t, desc: s ? !this.sort.desc : !1 }} title=${l("Sort by this column")}>${e}${s ? this.sort.desc ? " ▼" : " ▲" : ""}</th>`;
  }
  render() {
    const t = vo(this.value);
    if (t === null) return f`<div class="err">${l("The targets are not a valid list; fix them in the field below.")}</div>`;
    const e = Sm(this.cands, t), s = Em(_m(e, this.filter), this.sort.key, this.sort.desc), i = new Set(t.map(xe)), o = $m[this.domain] ?? [], a = Om(e, i, o), r = e.filter((h) => h.missing).length, c = qc(vo(this.initial) ?? [], t), d = Nm(e);
    return f`
      <div class="bar">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" placeholder=${l("Filter: name, room, plan, sheet, type")} .value=${this.filter.text}
          @input=${(h) => this.filter = { ...this.filter, text: h.target.value }} />
        ${d.length > 1 ? f`<select @change=${(h) => this.filter = { ...this.filter, group: h.target.value }} title=${l("Plan group")}>
              <option value="">${l("All groups")}</option>
              ${d.map((h) => f`<option value=${h} ?selected=${this.filter.group === h}>${h}</option>`)}
            </select>` : _}
        <select @change=${(h) => this.filter = { ...this.filter, feature: h.target.value }} title=${l("Function")}>
          <option value="">${l("All functions")}</option>
          ${o.map((h) => f`<option value=${h} ?selected=${this.filter.feature === h}>${bo(h)}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${this.filter.onlyFree} @change=${(h) => this.filter = { ...this.filter, onlyFree: h.target.checked }} />${l("Not linked yet")}</label>
        <label><input type="checkbox" .checked=${this.filter.onlyRunning} @change=${(h) => this.filter = { ...this.filter, onlyRunning: h.target.checked }} />${l("Running plans only")}</label>
      </div>
      <div class="bar">
        <button type="button" @click=${() => this.emit(Gc(t, s, !0))}>${l("All")}</button>
        <button type="button" @click=${() => this.emit(Gc(t, s, !1))}>${l("None")}</button>
        <button type="button" @click=${() => this.emit(Cm(t, s))}>${l("Invert")}</button>
        ${r ? f`<button type="button" @click=${() => this.emit(Am(t, e))}>${l("Remove missing links")}</button>` : _}
        <button type="button" @click=${() => void this.reload()}>${l("Reload")}</button>
        <span class="muted">${this.loading ? l("Loading…") : l("{n} of {total} selected", { n: i.size, total: e.filter((h) => !h.missing).length })}</span>
      </div>
      <div class="cov" title=${l("How many of the selected blocks support each function")}>
        ${a.map((h) => f`<span class=${h.total === 0 ? "" : h.have === 0 ? "none" : h.have < h.total ? "part" : ""}>${bo(h.feature)} ${h.have}/${h.total}</span>`)}
      </div>
      ${this.error ? f`<div class="err">${this.error}</div>` : _}
      <div class="wrap"><table>
        <thead><tr><th></th>${this.head("name", l("Name"))}${this.head("room", l("Room"))}${this.head("plan", l("Plan"))}${this.head("sheet", l("Sheet"))}${this.head("type", l("Type"))}<th>${l("Functions")}</th>${this.head("state", l("Status"))}<th>${l("Also in")}</th><th></th></tr></thead>
        <tbody>
          ${s.map(
      (h) => f`<tr class=${h.missing ? "missing" : h.state === "ok" ? "" : "off"}>
              <td><input type="checkbox" .checked=${i.has(h.key)} ?disabled=${h.missing} @change=${() => this.emit(Tm(t, h))} /></td>
              <td class="name" title=${h.name}><span>${h.name}</span></td><td>${h.missing ? "" : _l(h)}</td><td>${h.missing ? h.plan : h.plan_name}</td><td>${h.sheet_name}</td><td>${h.type}</td>
              <td><span class="feat">${h.features.map((u) => f`<b title=${bo(u)}>${bo(u).slice(0, 3)}</b>`)}</span></td>
              <td class="state ${h.state}">${km(h.state)}</td>
              <td class="muted">${h.also_in.map((u) => u.name).join(", ")}</td>
              <td class="go">${h.missing ? _ : f`<button type="button" title=${l("Jump to block")} aria-label=${l("Jump to block")} @click=${() => this.jump(h)}>→</button>`}</td>
            </tr>`
    )}
          ${s.length ? _ : f`<tr><td colspan="10" class="muted">${this.loading ? l("Loading…") : l("No compatible blocks found.")}</td></tr>`}
        </tbody>
      </table></div>
      ${c.added.length || c.removed.length ? f`<div class="sum">${l("Not saved yet: {added} added, {removed} removed.", { added: c.added.length, removed: c.removed.length })}</div>` : _}`;
  }
};
xc.styles = It`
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
let Ce = xc;
gs([
  R()
], Ce.prototype, "value");
gs([
  R()
], Ce.prototype, "domain");
gs([
  R()
], Ce.prototype, "planId");
gs([
  R()
], Ce.prototype, "blockId");
gs([
  R({ attribute: !1 })
], Ce.prototype, "load");
gs([
  P()
], Ce.prototype, "cands");
gs([
  P()
], Ce.prototype, "error");
gs([
  P()
], Ce.prototype, "loading");
gs([
  P()
], Ce.prototype, "filter");
gs([
  P()
], Ce.prototype, "sort");
$t("yaac-central-targets", Ce);
var v0 = Object.defineProperty, Re = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && v0(t, e, i), i;
};
const x0 = {
  base: () => l("Base (no claim)"),
  auto: () => l("Automatic"),
  manual: () => l("Manual"),
  time: () => l("Time")
}, $0 = {
  present: () => l("Present"),
  sleep: () => l("Sleeping"),
  guests: () => l("Guests"),
  away: () => l("Away"),
  vacation: () => l("Vacation")
}, $c = class $c extends Dt {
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
    const t = ca(this.targets) ?? [], e = [...new Set(t.map((i) => i.plan))].filter((i) => !(i in this.plans));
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
    return Tu(this.scenes, this.auto);
  }
  emit(t) {
    const e = Wr(t);
    e !== Wr(this.set() ?? { scenes: [] }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "scenes", value: e }, bubbles: !0, composed: !0 }));
    const s = Ur(t);
    s !== Ur(this.set() ?? { auto_scene: {} }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "auto_scene", value: s }, bubbles: !0, composed: !0 }));
  }
  lampList(t) {
    const e = ca(this.targets) ?? [];
    return Bu(zu(this.plans, e), t);
  }
  render() {
    const t = this.set();
    if (!t) return f`<div class="err">${l("The scenes are not a valid list; fix them in the field below.")}</div>`;
    if (this.asJson)
      return f`<div class="bar"><button type="button" @click=${() => this.asJson = !1}>${l("Back to the editor")}</button>
        <span class="muted">${l("Edit the scenes in the fields below.")}</span></div>`;
    const e = this.lampList(t), s = Fu(this.status), i = Kr(t), o = this.sel && t.scenes.some((a) => a.id === this.sel.id) ? this.sel : null;
    return f`
      <div class="bar">
        <button type="button" @click=${() => this.emit(Au(t))}>+ ${l("Scene")}</button>
        <button type="button" @click=${() => this.asJson = !0} title=${l("Edit the scenes as JSON or YAML text")}>${l("Edit as text")}</button>
        ${this.clearLearned && Object.keys(s).length ? f`<button type="button" @click=${() => this.reset()} title=${l("Drop all learned levels of this block")}>${l("Reset all learned")}</button>` : _}
        <span class="muted">${l("{n} scenes, {m} lamps", { n: t.scenes.length, m: e.length })}</span>
      </div>
      ${this.error ? f`<div class="err">${this.error}</div>` : _}
      ${e.length === 0 ? f`<div class="muted">${l("No LAMP blocks among the targets yet; link them above.")}</div>` : _}
      <div class="wrap">
        <table>
          <thead>
            <tr>
              <th>${l("Scene")}</th>
              ${e.map((a) => f`<th class=${a.known ? "" : "unknown"} title=${a.known ? `${a.lamp} · ${a.entity}` : l("This lamp is not among the targets")}>${a.name}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${t.scenes.map((a, r) => this.renderRow(t, a, r, e, s, o))}
          </tbody>
        </table>
      </div>
      ${i.length ? f`<div class="err">${i.map((a) => f`<div>${a}</div>`)}</div>` : _}
      ${o ? this.renderDetail(t, o, e, s) : f`<div class="muted" style="margin-top:6px;font-size:12px">${l("Click a cell to edit the level of the lamp in that scene.")}</div>`}
      ${this.renderAuto(t)}
    `;
  }
  renderRow(t, e, s, i, o, a) {
    const r = e.prio ?? aa[e.kind];
    return f`<tr>
      <td class="scene">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${e.name ?? ""} aria-label=${l("Scene name")}
          @change=${(c) => this.emit(Pu(t, e.id, c.target.value))} />
        <select aria-label=${l("Kind")} @change=${(c) => this.emit(Lu(t, e.id, c.target.value))}>
          ${Tl.map((c) => f`<option value=${c} ?selected=${e.kind === c}>${x0[c]()}</option>`)}
        </select>
        ${e.kind !== "base" ? f`<input type="number" step="1" .value=${r === void 0 ? "" : String(r)} title=${l("Priority (empty: default of the kind)")} aria-label=${l("Priority")}
              @change=${(c) => {
      const d = c.target.value.trim();
      this.emit(Iu(t, e.id, d === "" ? null : Number(d)));
    }} />` : _}
        <span class="ctl">
          <button type="button" class="icon" title=${l("Move up")} aria-label=${l("Move up")} ?disabled=${s === 0} @click=${() => this.emit(la(t, s, -1))}>↑</button>
          <button type="button" class="icon" title=${l("Move down")} aria-label=${l("Move down")} ?disabled=${s === t.scenes.length - 1} @click=${() => this.emit(la(t, s, 1))}>↓</button>
          <button type="button" class="icon" title=${l("Remove scene")} aria-label=${l("Remove scene")} @click=${() => this.emit(Nu(t, e.id))}>✕</button>
        </span>
        <span class="muted"> #${e.id}</span>
      </td>
      ${i.map((c) => {
      const d = nd(e, c.lamp), h = e.lamps[c.lamp], u = Vo(h), p = (a == null ? void 0 : a.id) === e.id && a.lamp === c.lamp;
      return f`<td class="cell ${d === "none" ? "none" : d === "off" ? "off" : ""} ${p ? "sel" : ""}" tabindex="0"
          @click=${() => this.sel = { id: e.id, lamp: c.lamp }}
          @keydown=${(m) => m.key === "Enter" && (this.sel = { id: e.id, lamp: c.lamp })}>
          ${d === "none" ? "–" : d === "off" ? l("Off") : f`${u ? f`<span class="sw" style="background:${u}"></span>` : _}${Uo(h)}`}
          ${da(o, e.id, c.lamp) ? f`<span class="badge" title=${l("Learned from a change at the lamp")}>${l("learned")}</span>` : _}
        </td>`;
    })}
    </tr>`;
  }
  renderDetail(t, e, s, i) {
    var x, y;
    const o = t.scenes.find((b) => b.id === e.id), a = s.find((b) => b.lamp === e.lamp), r = nd(o, e.lamp), c = o.lamps[e.lamp], d = c && !gt(c) ? c : null, h = a != null && a.entity ? Hu(this.states[a.entity]) : null, u = (b) => this.emit(Vr(t, o.id, e.lamp, b)), p = (x = i[String(o.id)]) == null ? void 0 : x[e.lamp], m = o.kind === "base";
    return f`<div class="detail">
      <h4>${o.name} · ${(a == null ? void 0 : a.name) ?? e.lamp}</h4>
      ${m ? f`<div class="muted">${l("A base scene sends no claims; its lamp entries are ignored.")}</div>` : _}
      <div class="line">
        <span class="seg">
          <button type="button" class=${r === "none" ? "on" : ""} @click=${() => u("none")}>${l("Not in scene")}</button>
          <button type="button" class=${r === "off" ? "on" : ""} @click=${() => u("off")}>${l("Off")}</button>
          <button type="button" class=${r === "level" || r === "curve" ? "on" : ""} @click=${() => u(o.kind === "time" ? "curve" : "level")}>${o.kind === "time" ? l("Curve") : l("Level")}</button>
        </span>
        <button type="button" ?disabled=${!h} title=${h ? l("Take the lamp's current state into this cell") : l("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => h && this.emit(vy(t, o.id, e.lamp, h))}>${l("Apply current lamp state")}</button>
        ${da(i, o.id, e.lamp) ? f`<span class="badge" title=${Uo(p)}>${l("learned")}: ${Uo(p)}</span>
              ${this.clearLearned ? f`<button type="button" class="reset" title=${l("Drop the learned level; the scene's own level is used again")} @click=${() => this.reset(o.id, e.lamp)}>${l("Reset learned")}</button>` : _}` : _}
      </div>
      ${r === "none" ? f`<div class="muted">${l("The lamp is not touched by this scene.")}</div>` : _}
      ${r === "off" ? f`<div class="muted">${l("The scene switches the lamp off.")}</div>` : _}
      ${o.kind === "manual" && d && (r === "level" || r === "off") ? f`<div class="line"><label title=${l("An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.")}>
            <input type="checkbox" .checked=${d.yield === !0} @change=${(b) => this.emit(cy(t, o.id, e.lamp, b.target.checked))} /> ${l("Automation may override")}</label></div>` : _}
      ${d && r === "level" ? this.renderLevel(t, o, e.lamp, d) : _}
      ${c && gt(c) ? this.renderCurve(t, o, e.lamp, (y = c.curve[0]) == null ? void 0 : y.ct) : _}
    </div>`;
  }
  renderLevel(t, e, s, i) {
    var c, d;
    const o = ay(i), a = (h) => Number(h.target.value), r = (h, u) => f`<label>${u}
      <input type="number" min="0" step="any" placeholder=${l("lamp default")} .value=${i[h] === void 0 ? "" : String(i[h])}
        @change=${(p) => {
      const m = p.target.value.trim();
      this.emit(ly(t, e.id, s, h, m === "" ? null : Number(m)));
    }} /> s</label>`;
    return f`
      <div class="line"><label>${l("Brightness")}
        <input type="range" min="0" max="100" .value=${String(i.bri)} @input=${(h) => this.emit(id(t, e.id, s, a(h)))} />
        <input type="number" min="0" max="100" step="1" .value=${String(i.bri)} @change=${(h) => this.emit(id(t, e.id, s, a(h)))} /> %</label></div>
      <div class="line"><label>${l("Colour")}
        <select @change=${(h) => this.emit(ry(t, e.id, s, h.target.value))}>
          <option value="none" ?selected=${o === "none"}>${l("None (lamp colour)")}</option>
          <option value="ct" ?selected=${o === "ct"}>${l("White (colour temperature)")}</option>
          <option value="hs" ?selected=${o === "hs"}>${l("Hue / saturation")}</option>
          <option value="rgb" ?selected=${o === "rgb"}>RGB</option>
        </select></label>
        ${o === "ct" ? f`<span class="sw" style="background:${ls(i.ct ?? 2700)}"></span>
              <input type="range" min="1500" max="6500" step="50" .value=${String(i.ct ?? 2700)} @input=${(h) => this.emit(_i(t, e.id, s, { ct: a(h) }))} />
              <input type="number" min="1000" max="20000" step="50" .value=${String(i.ct ?? 2700)} @change=${(h) => this.emit(_i(t, e.id, s, { ct: a(h) }))} /> K` : _}
        ${o === "hs" ? f`<label>${l("Hue")}<input type="number" min="0" max="360" .value=${String(((c = i.hs) == null ? void 0 : c[0]) ?? 0)} @change=${(h) => {
      var u;
      return this.emit(_i(t, e.id, s, { hs: [a(h), ((u = i.hs) == null ? void 0 : u[1]) ?? 100] }));
    }} />°</label>
              <label>${l("Saturation")}<input type="number" min="0" max="100" .value=${String(((d = i.hs) == null ? void 0 : d[1]) ?? 0)} @change=${(h) => {
      var u;
      return this.emit(_i(t, e.id, s, { hs: [((u = i.hs) == null ? void 0 : u[0]) ?? 0, a(h)] }));
    }} />%</label>
              <span class="sw" style="background:${Vo(i) ?? "none"}"></span>` : _}
        ${o === "rgb" ? f`<input type="color" .value=${ps(i.rgb ?? [255, 255, 255])} @input=${(h) => {
      const u = h.target.value;
      this.emit(_i(t, e.id, s, { rgb: [parseInt(u.slice(1, 3), 16), parseInt(u.slice(3, 5), 16), parseInt(u.slice(5, 7), 16)] }));
    }} />` : _}
      </div>
      <div class="line">${r("up_s", l("Fade up"))}${r("down_s", l("Fade down"))}</div>`;
  }
  renderCurve(t, e, s, i) {
    const o = e.lamps[s];
    return gt(o) ? f`
      <div class="muted">${l("x: minutes after the start, y: brightness in %. Linear between the points.")}</div>
      <yaac-curve-editor .value=${dy(o)} .outside=${"hold"} .picked=${this.curveAct.pick}
        @active=${(a) => this.curveAct = { x: a.detail.x, pick: a.detail.index }}
        @change=${(a) => this.emit(uy(t, e.id, s, a.detail.value))}></yaac-curve-editor>
      ${this.renderPoints(t, e, s, o)}
      <div class="line"><label>${l("Colour temperature of all points")}
        <input type="number" min="1000" max="20000" step="50" placeholder=${l("none")} .value=${i === void 0 ? "" : String(i)}
          @change=${(a) => {
      const r = a.target.value.trim();
      this.emit(py(t, e.id, s, r === "" ? null : Number(r)));
    }} /> K</label></div>` : _;
  }
  /** The points of a curve as a list: minutes, brightness, colour mode and value per point. */
  renderPoints(t, e, s, i) {
    const o = (a) => Number(a.target.value);
    return f`<div class="points">
      <div class="muted">${l("Points: minutes, brightness and colour of each curve point")}</div>
      ${i.curve.map((a, r) => {
      var h, u;
      const c = fy(a), d = i.curve.filter((p) => p.t < a.t).length;
      return f`<div class="line ${this.curveAct.x === a.t ? "act" : ""}" @focusin=${() => this.curveAct = { x: a.t, pick: d }}>
          <label>${l("Minutes")}<input type="number" step="any" .value=${String(a.t)} @change=${(p) => this.emit(od(t, e.id, s, r, { t: o(p) }))} /></label>
          <label>${l("Brightness")}<input type="number" min="0" max="100" step="1" ?disabled=${a.bri === null} .value=${a.bri === null ? "" : String(a.bri)} @change=${(p) => this.emit(od(t, e.id, s, r, { bri: o(p) }))} /> %</label>
          ${r === 0 ? f`<label><input type="checkbox" .checked=${a.bri === null} @change=${(p) => this.emit(my(t, e.id, s, p.target.checked))} /> ${l("Start from the current level")}</label>` : _}
          <select aria-label=${l("Colour")} @change=${(p) => this.emit(yy(t, e.id, s, r, p.target.value))}>
            <option value="none" ?selected=${c === "none"}>${l("None (lamp colour)")}</option>
            <option value="ct" ?selected=${c === "ct"}>${l("White (colour temperature)")}</option>
            <option value="hs" ?selected=${c === "hs"}>${l("Hue / saturation")}</option>
            <option value="rgb" ?selected=${c === "rgb"}>RGB</option>
          </select>
          ${c === "ct" ? f`<span class="sw" style="background:${ls(a.ct ?? 2700)}"></span><input type="number" min="1000" max="20000" step="50" .value=${String(a.ct ?? 2700)} @change=${(p) => this.emit(xo(t, e.id, s, r, { ct: o(p) }))} /> K` : _}
          ${c === "hs" ? f`<input type="number" min="0" max="360" aria-label=${l("Hue")} .value=${String(((h = a.hs) == null ? void 0 : h[0]) ?? 0)} @change=${(p) => {
        var m;
        return this.emit(xo(t, e.id, s, r, { hs: [o(p), ((m = a.hs) == null ? void 0 : m[1]) ?? 100] }));
      }} />°
              <input type="number" min="0" max="100" aria-label=${l("Saturation")} .value=${String(((u = a.hs) == null ? void 0 : u[1]) ?? 0)} @change=${(p) => {
        var m;
        return this.emit(xo(t, e.id, s, r, { hs: [((m = a.hs) == null ? void 0 : m[0]) ?? 0, o(p)] }));
      }} />%
              <span class="sw" style="background:${Vo({ bri: a.bri ?? 0, hs: a.hs }) ?? "none"}"></span>` : _}
          ${c === "rgb" ? f`<input type="color" .value=${ps(a.rgb ?? [255, 255, 255])} @input=${(p) => {
        const m = p.target.value;
        this.emit(xo(t, e.id, s, r, { rgb: [parseInt(m.slice(1, 3), 16), parseInt(m.slice(3, 5), 16), parseInt(m.slice(5, 7), 16)] }));
      }} />` : _}
        </div>`;
    })}
    </div>`;
  }
  renderAuto(t) {
    const e = ju(t);
    return f`<div class="auto">
      <h4>${l("Automatic scene per house mode")}</h4>
      <div class="grid">
        ${Cl.map(
      (s) => f`<label>${$0[s]()}
            <select @change=${(i) => this.emit(Ru(t, s, Number(i.target.value)))}>
              <option value="0" ?selected=${(t.auto_scene[s] ?? 0) === 0}>${l("none")}</option>
              ${e.map((i) => f`<option value=${i.id} ?selected=${t.auto_scene[s] === i.id}>${i.name || `#${i.id}`}</option>`)}
            </select></label>`
    )}
      </div>
    </div>`;
  }
};
$c.styles = It`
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
let fe = $c;
Re([
  R()
], fe.prototype, "scenes");
Re([
  R()
], fe.prototype, "auto");
Re([
  R()
], fe.prototype, "targets");
Re([
  R({ attribute: !1 })
], fe.prototype, "loadPlan");
Re([
  R({ attribute: !1 })
], fe.prototype, "states");
Re([
  R({ attribute: !1 })
], fe.prototype, "status");
Re([
  R({ attribute: !1 })
], fe.prototype, "clearLearned");
Re([
  P()
], fe.prototype, "plans");
Re([
  P()
], fe.prototype, "error");
Re([
  P()
], fe.prototype, "sel");
Re([
  P()
], fe.prototype, "curveAct");
Re([
  P()
], fe.prototype, "asJson");
$t("yaac-scene-editor", fe);
var w0 = Object.defineProperty, Yt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && w0(t, e, i), i;
};
const To = {
  base: () => l("Base (no claim)"),
  auto: () => l("Automatic"),
  manual: () => l("Manual"),
  time: () => l("Time")
}, k0 = {
  present: () => l("Present"),
  sleep: () => l("Sleeping"),
  guests: () => l("Guests"),
  away: () => l("Away"),
  vacation: () => l("Vacation")
}, M0 = (n) => n ? "ct" in n ? "ct" : "hs" in n ? "hs" : "rgb" : "none", Ni = 640, Wn = 180, ae = { l: 34, r: 12, t: 10, b: 24 }, wc = class wc extends Dt {
  constructor() {
    super(...arguments), this.scenes = "", this.auto = "", this.targets = "", this.states = {}, this.live = !1, this.draft = null, this.bad = !1, this.selId = 0, this.active = "", this.pick = null, this.livePreview = !1, this.plans = {}, this.favs = {}, this.error = "", this.previewError = "", this.loadedFor = "", this.opened = !1, this.throttles = /* @__PURE__ */ new Map(), this.timer = null, this.drag = null, this.onBackdrop = (t) => {
      t.composedPath()[0] === this && this.dispatchEvent(new CustomEvent("close"));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.timer = setInterval(() => {
      var t;
      return (t = this.throttles.get(this.active)) == null ? void 0 : t.refresh();
    }, Gy), this.addEventListener("pointerdown", this.onBackdrop), this.ensurePlans();
  }
  disconnectedCallback() {
    this.timer !== null && clearInterval(this.timer), this.timer = null, this.removeEventListener("pointerdown", this.onBackdrop), this.releaseAll(), super.disconnectedCallback();
  }
  willUpdate() {
    var e, s;
    if (this.opened) return;
    this.opened = !0;
    const t = Tu(this.scenes, this.auto);
    this.bad = t === null, this.draft = t ? Fy(t) : null, this.selId = ((s = (e = this.draft) == null ? void 0 : e.scenes[0]) == null ? void 0 : s.id) ?? 0, this.livePreview = this.live && !!this.preview;
  }
  updated() {
    this.loadedFor !== this.targets && this.ensurePlans();
  }
  async ensurePlans() {
    this.loadedFor = this.targets;
    const t = ca(this.targets) ?? [], e = [...new Set(t.map((i) => i.plan))].filter((i) => !(i in this.plans));
    if (!e.length || !this.loadPlan) return;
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
    for (const i of this.lamps()) this.loadFavs(i);
  }
  async loadFavs(t) {
    if (!(!t.entity || !this.regGet || t.entity in this.favs)) {
      this.favs = { ...this.favs, [t.entity]: [] };
      try {
        const e = await this.regGet(t.entity);
        this.favs = { ...this.favs, [t.entity]: Sy(e) };
      } catch {
      }
    }
  }
  lamps() {
    const t = ca(this.targets) ?? [];
    return Bu(zu(this.plans, t), this.draft ?? { scenes: [] });
  }
  edit(t, e, s) {
    this.draft = t, e && this.show(e, s);
  }
  // -- preview ---------------------------------------------------------------------------------------------
  /** Show ``level`` at ``lamp`` (null: release it); the previously previewed lamp is released. */
  show(t, e) {
    if (e === void 0) return;
    this.active = t;
    const s = this.lamps().find((o) => o.lamp === t);
    if (!this.livePreview || !this.preview || !(s != null && s.known)) return;
    for (const [o, a] of this.throttles) o !== t && a.release();
    let i = this.throttles.get(t);
    i || (i = new Yy((o) => {
      this.preview(s.plan, s.block, o).then(
        () => this.previewError = "",
        (a) => this.previewError = a instanceof Error ? a.message : String(a)
      );
    }), this.throttles.set(t, i)), i.push(e);
  }
  releaseAll() {
    for (const t of this.throttles.values()) t.release();
    this.throttles.clear();
  }
  togglePreview(t) {
    this.livePreview = t, t || this.releaseAll();
  }
  selectScene(t) {
    this.releaseAll(), this.active = "", this.pick = null, this.selId = t;
  }
  // -- list ------------------------------------------------------------------------------------------------
  renderList(t) {
    return f`<div class="row">
        <button type="button" @click=${() => this.addNew(t)}>+ ${l("Scene")}</button>
        <span class="muted">${l("{n} scenes, {m} lamps", { n: t.scenes.length, m: this.lamps().length })}</span>
      </div>
      <div class="slist">
        ${t.scenes.map((e, s) => {
      var a;
      const i = Ry(e), o = e.prio ?? aa[e.kind];
      return f`<div class="sitem ${e.id === this.selId ? "sel" : ""}" tabindex="0" @click=${() => this.selectScene(e.id)}
              @keydown=${(r) => r.key === "Enter" && this.selectScene(e.id)}>
            <div class="t"><span class="name">${e.name || `#${e.id}`}</span><span class="tag">${((a = To[e.kind]) == null ? void 0 : a.call(To)) ?? e.kind}</span></div>
            <div class="sub">${l("{n} lamps", { n: i.lamps })}${o !== void 0 ? ` · ${l("priority")} ${o}` : ""}${i.yields ? ` · ${l("{n} may be overridden", { n: i.yields })}` : ""}</div>
            ${e.id === this.selId ? f`<div class="row" style="margin-top:6px" @click=${(r) => r.stopPropagation()}>
                  <button type="button" class="icon" title=${l("Move up")} aria-label=${l("Move up")} ?disabled=${s === 0} @click=${() => this.edit(la(t, s, -1))}>↑</button>
                  <button type="button" class="icon" title=${l("Move down")} aria-label=${l("Move down")} ?disabled=${s === t.scenes.length - 1} @click=${() => this.edit(la(t, s, 1))}>↓</button>
                  <button type="button" title=${l("Duplicate scene")} @click=${() => this.duplicate(t, e.id)}>${l("Duplicate")}</button>
                  <button type="button" title=${l("Remove scene")} @click=${() => this.dropScene(t, e.id)}>${l("Delete")}</button>
                </div>` : _}
          </div>`;
    })}
      </div>
      ${this.renderAuto(t)}`;
  }
  addNew(t) {
    const e = Au(t);
    this.edit(e), this.selectScene(e.scenes[e.scenes.length - 1].id);
  }
  duplicate(t, e) {
    var o;
    const s = Iy(t, e), i = s.scenes.findIndex((a) => a.id === e);
    this.edit(s), this.selectScene(((o = s.scenes[i + 1]) == null ? void 0 : o.id) ?? e);
  }
  dropScene(t, e) {
    var i;
    const s = Nu(t, e);
    this.edit(s), this.selectScene(((i = s.scenes[0]) == null ? void 0 : i.id) ?? 0);
  }
  renderAuto(t) {
    const e = ju(t);
    return f`<div class="auto"><h3>${l("Automatic scene per house mode")}</h3>
      ${Cl.map(
      (s) => f`<label>${k0[s]()}
          <select @change=${(i) => this.edit(Ru(t, s, Number(i.target.value)))}>
            <option value="0" ?selected=${(t.auto_scene[s] ?? 0) === 0}>${l("none")}</option>
            ${e.map((i) => f`<option value=${i.id} ?selected=${t.auto_scene[s] === i.id}>${i.name || `#${i.id}`}</option>`)}
          </select></label>`
    )}</div>`;
  }
  // -- selected scene --------------------------------------------------------------------------------------
  renderScene(t, e, s, i) {
    const o = e.prio ?? aa[e.kind];
    return f`
      <div class="row">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" style="min-width:10em;flex:1 1 10em" aria-label=${l("Scene name")} .value=${e.name ?? ""}
          @change=${(a) => this.edit(Pu(t, e.id, a.target.value))} />
        <select aria-label=${l("Kind")} @change=${(a) => {
      this.releaseAll(), this.edit(Lu(t, e.id, a.target.value));
    }}>
          ${Tl.map((a) => f`<option value=${a} ?selected=${e.kind === a}>${To[a]()}</option>`)}
        </select>
        ${e.kind !== "base" ? f`<label>${l("Priority")}<input type="number" step="1" .value=${o === void 0 ? "" : String(o)} title=${l("Priority (empty: default of the kind)")}
              @change=${(a) => {
      const r = a.target.value.trim();
      this.edit(Iu(t, e.id, r === "" ? null : Number(r)));
    }} /></label>` : _}
        <span class="muted">#${e.id}</span>
      </div>
      ${e.kind === "time" ? this.renderTimeHead(t, e) : _}
      ${e.kind === "base" ? f`<div class="muted">${l("A base scene sends no claims; its lamp entries are ignored.")}</div>` : _}
      ${s.length === 0 ? f`<div class="muted">${l("No LAMP blocks among the targets yet; link them above.")}</div>` : _}
      <div class="cards">${s.map((a) => this.renderCard(t, e, a, i))}</div>`;
  }
  renderTimeHead(t, e) {
    const s = Gi(e);
    return f`<div class="row">
      <label>${l("Time axis")}
        <select @change=${(i) => this.edit(Dy(t, e.id, i.target.value))}>
          ${jy.map((i) => f`<option value=${i} ?selected=${s === i}>${i === "clock" ? l("Clock time") : l("Relative to sunset")}</option>`)}
        </select></label>
      <label>${l("Days")}<input type="text" placeholder="Mo-Fr" style="width:7em" .value=${typeof e.days == "string" ? e.days : ""}
        @change=${(i) => this.edit(rd(t, e.id, "days", i.target.value.trim()))} /></label>
      <label><input type="checkbox" .checked=${e.active !== !1} @change=${(i) => this.edit(rd(t, e.id, "active", i.target.checked))} /> ${l("Active")}</label>
    </div>`;
  }
  renderCard(t, e, s, i) {
    var p;
    const o = e.lamps[s.lamp], a = e.kind === "time", r = ad(a && gt(o) ? void 0 : o), c = o ? gt(o) ? "level" : r.state : "none", d = s.entity ? Hu(this.states[s.entity]) : null, h = Vo(o), u = (m) => {
      var x;
      if (a)
        this.edit(Vr(t, e.id, s.lamp, m === "level" ? "curve" : m), s.lamp, m === "off" ? { bri: 0 } : null), this.pick = null;
      else {
        const y = Vr(t, e.id, s.lamp, m);
        this.edit(y, s.lamp, or((x = y.scenes.find((b) => b.id === e.id)) == null ? void 0 : x.lamps[s.lamp]));
      }
    };
    return f`<div class="card ${this.active === s.lamp ? "act" : ""}" @pointerdown=${() => this.activate(e, s.lamp)} @focusin=${() => this.activate(e, s.lamp)}>
      <h4>${h ? f`<span class="sw" style="background:${h}"></span>` : _}${s.name}
        ${s.known ? _ : f`<span class="err">${l("This lamp is not among the targets")}</span>`}
        ${da(i, e.id, s.lamp) ? f`<span class="badge" title=${Uo((p = i[String(e.id)]) == null ? void 0 : p[s.lamp])}>${l("learned")}</span>` : _}
        ${da(i, e.id, s.lamp) && this.clearLearned ? f`<button type="button" @click=${() => void this.clearLearned(e.id, s.lamp)}>${l("Reset learned")}</button>` : _}</h4>
      <div class="row">
        <span class="seg">
          <button type="button" class=${c === "none" ? "on" : ""} @click=${() => u("none")}>${l("Not in scene")}</button>
          <button type="button" class=${c === "off" ? "on" : ""} @click=${() => u("off")}>${l("Off")}</button>
          <button type="button" class=${c === "level" ? "on" : ""} @click=${() => u("level")}>${a ? l("Curve") : l("Level")}</button>
        </span>
        ${e.kind === "base" ? _ : f`<button type="button" ?disabled=${!d} title=${d ? l("Take the lamp's current brightness and colour") : l("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => d && this.likeNow(t, e, s.lamp, d)}>${l("Like now")}</button>`}
      </div>
      ${c === "off" ? f`<div class="muted">${l("The scene switches the lamp off.")}</div>` : _}
      ${c === "none" ? f`<div class="muted">${l("The lamp is not touched by this scene.")}</div>` : _}
      ${a && o && gt(o) ? this.renderCurve(t, e, s, d) : _}
      ${!a && c === "level" ? this.renderLevel(t, e, s, r) : _}
      ${!a && (c === "off" || c === "level") && e.kind === "manual" ? f`<div class="row"><label title=${l("An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.")}>
            <input type="checkbox" .checked=${r.yield} @change=${(m) => this.setCardOf(t, e, s.lamp, ws(r, { yield: m.target.checked }))} /> ${l("Automation may override")}</label></div>` : _}
    </div>`;
  }
  /** The card of a lamp was touched: it is the one that is previewed. */
  activate(t, e) {
    var i;
    if (this.active === e) return;
    const s = t.lamps[e];
    this.active = e, t.kind === "time" ? this.show(e, ((i = this.pick) == null ? void 0 : i.lamp) === e ? Rn(gt(s) ? s.curve[this.pick.i] : void 0) : null) : this.show(e, or(s));
  }
  setCardOf(t, e, s, i) {
    this.edit(Ey(t, e.id, s, i), s, or(i));
  }
  likeNow(t, e, s, i) {
    if (e.kind === "time") {
      const r = e.lamps[s];
      if (!gt(r) || !this.pick || this.pick.lamp !== s) return;
      const c = r.curve[this.pick.i];
      if (!c) return;
      let d = wo(t, e.id, s, this.pick.i, null, c.bri === null ? null : i.bri);
      d = ld(d, e.id, s, this.pick.i, cs(i)), this.edit(d, s, Rn(ko(d, e.id, s, this.pick.i)));
      return;
    }
    const o = ad(e.lamps[s]), a = ws(o, { state: i.bri === 0 ? "off" : "level", bri: i.bri || o.bri, colour: i.bri === 0 ? o.colour : cs(i) });
    this.setCardOf(t, e, s, a);
  }
  // -- level card ------------------------------------------------------------------------------------------
  renderLevel(t, e, s, i) {
    const o = (d) => Number(d.target.value), a = (d) => this.setCardOf(t, e, s.lamp, ws(i, d)), r = (d, h) => f`<label>${h}
      <input type="number" min="0" step="any" placeholder=${l("lamp default")} .value=${i[d] === void 0 ? "" : String(i[d])}
        @change=${(u) => {
      const p = u.target.value.trim();
      a({ [d]: p === "" || !Number.isFinite(Number(p)) ? void 0 : Math.max(0, Number(p)) });
    }} /> s</label>`, c = this.favs[s.entity] ?? [];
    return f`
      <div class="row"><label style="flex:1 1 100%">${l("Brightness")}
        <input type="range" min="0" max="100" .value=${String(i.bri)} @input=${(d) => a({ bri: o(d) })} />
        <input type="number" min="1" max="100" step="1" .value=${String(i.bri)} @change=${(d) => a({ bri: Math.max(1, o(d)) })} /> %</label></div>
      ${i.cycle ? _ : this.renderColour(i.colour, (d) => a({ colour: d }), !0, c)}
      <div class="row"><label><input type="checkbox" .checked=${!!i.cycle}
        @change=${(d) => this.setCardOf(t, e, s.lamp, d.target.checked ? Cy(i) : ws(i, { cycle: null }))} /> ${l("Colour cycle")}</label></div>
      ${i.cycle ? this.renderCycle(i, a, c) : _}
      <div class="row">${r("up_s", l("Fade up"))}${r("down_s", l("Fade down"))}</div>`;
  }
  renderCycle(t, e, s) {
    const i = t.cycle ?? [], o = (a) => {
      const r = a(t);
      e({ cycle: r.cycle, period_s: r.period_s });
    };
    return f`<div class="cyc">
      ${i.map(
      (a, r) => f`<div class="item">
          <div style="flex:1">${this.renderColour(a.colour, (c) => c && o((d) => Ny(d, r, c)), !1, s, 100)}</div>
          <button type="button" class="icon" title=${l("Remove colour")} aria-label=${l("Remove colour")} ?disabled=${i.length <= 2} @click=${() => o((c) => Py(c, r))}>✕</button>
        </div>`
    )}
      <div class="row">
        <button type="button" @click=${() => o((a) => Ay(a, { hs: [Math.round(Math.random() * 360), 80] }))}>+ ${l("Colour")}</button>
        <label>${l("Seconds per colour")}<input type="number" min="5" step="1" .value=${String(t.period_s ?? 30)}
          @change=${(a) => o((r) => Ly(r, Number(a.target.value)))} /></label>
      </div>
    </div>`;
  }
  // -- colour editor ---------------------------------------------------------------------------------------
  /** Mode buttons, wheel / temperature slider / rgb and the recent colours of one colour. */
  renderColour(t, e, s, i, o = 140) {
    const a = M0(t), r = (c) => {
      c !== a && e(c === "none" ? null : c === "ct" ? { ct: 2700 } : c === "hs" ? t && "rgb" in t ? { hs: $y(t.rgb) } : { hs: [30, 80] } : t && "hs" in t ? { rgb: qr(t.hs[0], t.hs[1]) } : { rgb: [255, 255, 255] });
    };
    return f`<div style="display:flex;flex-direction:column;gap:6px">
      <span class="seg">
        ${s ? f`<button type="button" class=${a === "none" ? "on" : ""} @click=${() => r("none")}>${l("Lamp colour")}</button>` : _}
        <button type="button" class=${a === "ct" ? "on" : ""} @click=${() => r("ct")}>${l("White")}</button>
        <button type="button" class=${a === "hs" ? "on" : ""} @click=${() => r("hs")}>${l("Colour wheel")}</button>
        <button type="button" class=${a === "rgb" ? "on" : ""} @click=${() => r("rgb")}>RGB</button>
      </span>
      ${t && "ct" in t ? f`<div class="row"><input type="range" class="ct" min="1500" max="6500" step="50" style="--ct0:${ls(1500)};--ct1:${ls(6500)}" .value=${String(t.ct)}
              @input=${(c) => e({ ct: Number(c.target.value) })} />
            <input type="number" min="1000" max="20000" step="50" .value=${String(t.ct)} @change=${(c) => e({ ct: Number(c.target.value) })} /> K</div>` : _}
      ${t && "hs" in t ? this.renderWheel(t.hs, (c) => e({ hs: c }), o) : _}
      ${t && "rgb" in t ? f`<div class="row"><input type="color" .value=${ps(t.rgb)} @input=${(c) => {
      const d = c.target.value;
      e({ rgb: [parseInt(d.slice(1, 3), 16), parseInt(d.slice(3, 5), 16), parseInt(d.slice(5, 7), 16)] });
    }} /><span class="muted">${ps(t.rgb)}</span></div>` : _}
      ${i.length ? f`<div class="favs" title=${l("Recent colours of this lamp")}><span class="muted">${l("Recent")}</span>
            ${i.map((c) => f`<button type="button" class="sw ${xy(c, t) ? "cur" : ""}" style="background:${ir(c, ls)}" aria-label=${l("Use this colour")}
              title=${l("Use this colour")} @click=${() => e(c)}></button>`)}</div>` : _}
    </div>`;
  }
  renderWheel(t, e, s) {
    const i = s / 2, o = ky(t, i), a = (r) => {
      const c = r.currentTarget.getBoundingClientRect();
      e(wy(r.clientX - (c.left + c.width / 2), r.clientY - (c.top + c.height / 2), c.width / 2));
    };
    return f`<div class="wheelrow">
      <div class="wheel" style="--sz:${s}px" role="slider" aria-label=${l("Colour wheel")} aria-valuetext=${`${Math.round(t[0])}° / ${Math.round(t[1])} %`}
        @pointerdown=${(r) => {
      r.currentTarget.setPointerCapture(r.pointerId), a(r);
    }}
        @pointermove=${(r) => {
      r.currentTarget.hasPointerCapture(r.pointerId) && a(r);
    }}>
        <span class="mk" style="left:${i + o.x}px;top:${i + o.y}px;background:${ps(qr(t[0], t[1]))}"></span>
      </div>
      <div class="row" style="flex-direction:column;align-items:flex-start">
        <label>${l("Hue")}<input type="number" min="0" max="360" .value=${String(Math.round(t[0]))} @change=${(r) => e([Number(r.target.value), t[1]])} />°</label>
        <label>${l("Saturation")}<input type="number" min="0" max="100" .value=${String(Math.round(t[1]))} @change=${(r) => e([t[0], Number(r.target.value)])} />%</label>
      </div>
    </div>`;
  }
  // -- time curve ------------------------------------------------------------------------------------------
  renderCurve(t, e, s, i) {
    var w;
    const o = e.lamps[s.lamp];
    if (!gt(o)) return _;
    const a = Gi(e), [r, c] = Vy(o.curve, a), d = Ni - ae.l - ae.r, h = Wn - ae.t - ae.b, u = (M) => ae.l + (M - r) / (c - r) * d, p = (M) => ae.t + h - M / 100 * h, m = (M) => r + (M - ae.l) / d * (c - r), x = c - r > 720 ? 180 : c - r > 240 ? 60 : c - r > 90 ? 30 : 10, y = [];
    for (let M = Math.ceil(r / x) * x; M <= c; M += x) y.push(M);
    const b = ((w = this.pick) == null ? void 0 : w.lamp) === s.lamp ? this.pick.i : -1, g = (M) => {
      const k = M.currentTarget.closest("svg").getBoundingClientRect();
      return { x: (M.clientX - k.left) / k.width * Ni, y: (M.clientY - k.top) / k.height * Wn };
    }, v = (M, O) => {
      const k = g(O), E = wo(t, e.id, s.lamp, M, m(k.x), 100 - (k.y - ae.t) / h * 100);
      this.edit(E, s.lamp, Rn(ko(E, e.id, s.lamp, M)));
    }, $ = (M) => {
      const k = M.currentTarget.getBoundingClientRect(), E = (M.clientX - k.left) / k.width * Ni, z = (M.clientY - k.top) / k.height * Wn, B = Hy(t, e.id, s.lamp, m(E), 100 - (z - ae.t) / h * 100);
      B && (this.pick = { lamp: s.lamp, i: B.index }, this.edit(B.set, s.lamp, Rn(ko(B.set, e.id, s.lamp, B.index))));
    }, C = b >= 0 ? o.curve[b] : void 0;
    return f`
      <svg class="plot" viewBox="0 0 ${Ni} ${Wn}" @dblclick=${$} role="img" aria-label=${l("Curve of the lamp over the time axis")}>
        ${[0, 50, 100].map((M) => D`<line class="axis" x1=${ae.l} x2=${Ni - ae.r} y1=${p(M)} y2=${p(M)}></line><text x=${ae.l - 4} y=${p(M) + 3} text-anchor="end">${M}</text>`)}
        ${y.map((M) => D`<line class="axis" x1=${u(M)} x2=${u(M)} y1=${ae.t} y2=${Wn - ae.b}></line><text x=${u(M)} y=${Wn - 8} text-anchor="middle">${Ei(M, a)}</text>`)}
        <path class="line" transform="translate(${ae.l} ${ae.t})" d=${Uy(o.curve, r, c, d, h)}></path>
        ${o.curve.map((M, O) => {
      var k;
      return D`<circle class="pt ${O === b ? "sel" : ""}" cx=${u(M.t)} cy=${p(M.bri ?? ((k = o.curve[O + 1]) == null ? void 0 : k.bri) ?? 50)} r="9"
          fill=${M.bri === null ? "none" : ir(cs(M), ls) === "transparent" ? "var(--yaac-surface)" : ir(cs(M), ls)}
          stroke-dasharray=${M.bri === null ? "3 2" : ""}
          @dblclick=${(E) => E.stopPropagation()}
          @pointerdown=${(E) => {
        E.stopPropagation(), E.currentTarget.setPointerCapture(E.pointerId), this.drag = { lamp: s.lamp, i: O, pid: E.pointerId }, this.pick = { lamp: s.lamp, i: O }, this.active = s.lamp, this.show(s.lamp, Rn(M));
      }}
          @pointermove=${(E) => {
        this.drag && this.drag.pid === E.pointerId && this.drag.i === O && v(O, E);
      }}
          @pointerup=${() => this.drag = null}></circle>`;
    })}
      </svg>
      <div class="muted">${l("Drag a point; double-click the plot to add one.")}</div>
      ${C ? this.renderPoint(t, e, s, b, a, i) : f`<div class="muted">${l("Select a point to edit its time, brightness and colour.")}</div>`}`;
  }
  renderPoint(t, e, s, i, o, a) {
    const r = e.lamps[s.lamp];
    if (!gt(r)) return _;
    const c = r.curve[i], [d, h] = ao[o], u = this.favs[s.entity] ?? [], p = (m, x) => Rn(ko(m, e.id, s.lamp, x));
    return f`<div style="display:flex;flex-direction:column;gap:8px">
      <div class="row">
        <label>${o === "clock" ? l("Time") : l("Minutes from sunset")}
          <input type="text" style="width:7em" .value=${Ei(c.t, o)} title=${`${Ei(d, o)} .. ${Ei(h, o)}`}
            @change=${(m) => {
      const x = zy(m.target.value, o);
      if (x !== null) {
        const y = wo(t, e.id, s.lamp, i, x, null);
        this.edit(y, s.lamp, p(y, i));
      } else m.target.value = Ei(c.t, o);
    }} /></label>
        <label>${l("Brightness")}<input type="number" min="0" max="100" step="1" ?disabled=${c.bri === null} .value=${c.bri === null ? "" : String(c.bri)}
          @change=${(m) => {
      const x = wo(t, e.id, s.lamp, i, null, Number(m.target.value));
      this.edit(x, s.lamp, p(x, i));
    }} /> %</label>
        ${i === 0 ? f`<label><input type="checkbox" .checked=${c.bri === null} @change=${(m) => {
      const x = m.target.checked, y = structuredClone(t), b = y.scenes.find((g) => g.id === e.id).lamps[s.lamp].curve[0];
      x ? (b.bri = null, delete b.ct, delete b.hs, delete b.rgb) : b.bri === null && (b.bri = 50), this.edit(y, s.lamp, p(y, 0));
    }} /> ${l("Start from the current level")}</label>` : _}
        <button type="button" ?disabled=${r.curve.length <= 2} @click=${() => {
      this.pick = null, this.edit(Wy(t, e.id, s.lamp, i), s.lamp, null);
    }}>${l("Remove point")}</button>
      </div>
      ${c.bri === null ? _ : this.renderColour(cs(c), (m) => {
      const x = ld(t, e.id, s.lamp, i, m);
      this.edit(x, s.lamp, p(x, i));
    }, !0, u, 120)}
    </div>`;
  }
  // -- main ------------------------------------------------------------------------------------------------
  save(t) {
    this.releaseAll(), this.dispatchEvent(new CustomEvent("save", { detail: { scenes: Wr(t), auto_scene: Ur(t) } }));
  }
  close() {
    this.releaseAll(), this.dispatchEvent(new CustomEvent("close"));
  }
  render() {
    const t = this.draft;
    return f`<div class="win" role="dialog" aria-label=${l("Scene editor")} @pointerdown=${(e) => e.stopPropagation()}
        @keydown=${(e) => e.key === "Escape" && this.close()}>
      <header>
        <h2>${l("Scene editor")}</h2>
        <button type="button" class="icon" aria-label=${l("Close")} @click=${() => this.close()}>✕</button>
      </header>
      ${t ? this.renderMain(t) : f`<div class="right"><div class="err">${l("The scenes are not a valid list; fix them in the field below.")}</div></div>`}
      <footer>
        ${this.preview ? f`<label class="row" title=${l("The lamp shows the level you are editing, until you close this window")}>
              <input type="checkbox" .checked=${this.livePreview} @change=${(e) => this.togglePreview(e.target.checked)} /> ${l("Live preview")}</label>` : _}
        ${this.previewError ? f`<span class="err" title=${this.previewError}>${l("Preview failed: the lamp is not running")}</span>` : _}
        <span class="grow"></span>
        ${t ? this.renderProblems(t) : _}
        <button type="button" @click=${() => this.close()}>${l("Cancel")}</button>
        <button type="button" class="primary" ?disabled=${!t || Kr(t).length > 0} @click=${() => t && this.save(t)}>${l("Save")}</button>
      </footer>
    </div>`;
  }
  renderProblems(t) {
    const e = Kr(t);
    return e.length ? f`<div class="err probs">${e.map((s) => f`<div>${s}</div>`)}</div>` : _;
  }
  renderMain(t) {
    const e = t.scenes.find((o) => o.id === this.selId), s = this.lamps(), i = Fu(this.status);
    return f`<div class="main">
      <div class="left">${this.renderList(t)}</div>
      <div class="right">
        ${this.error ? f`<div class="err">${this.error}</div>` : _}
        ${e ? this.renderScene(t, e, s, i) : f`<div class="muted">${l("Add a scene to start.")}</div>`}
      </div>
    </div>`;
  }
};
wc.styles = It`
    :host { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center;
      background: color-mix(in srgb, #000 40%, transparent); font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .win { display: flex; flex-direction: column; width: calc(100% - 24px); height: calc(100% - 24px - var(--yaac-sab, 0px)); border-radius: 14px;
      background: var(--yaac-surface); box-shadow: 0 24px 64px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); overflow: hidden; }
    header { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--yaac-border); }
    header h2 { margin: 0; font-size: 16px; font-weight: 650; flex: 1; }
    .main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(250px, 320px) 1fr; }
    .left { border-right: 1px solid var(--yaac-border); overflow: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; min-height: 0; }
    .right { overflow: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 12px; min-height: 0; }
    footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 14px calc(10px + var(--yaac-sab, 0px)); border-top: 1px solid var(--yaac-border); }
    footer .grow { flex: 1; min-width: 0; }
    input[type="text"], input[type="number"], select { box-sizing: border-box; height: 30px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); min-width: 0; }
    input[type="number"] { width: 5.5em; }
    input[type="color"] { width: 42px; height: 30px; padding: 0; border: 1px solid var(--yaac-border); border-radius: 6px; background: none; }
    input[type="range"] { accent-color: var(--yaac-accent); flex: 1 1 8em; min-width: 6em; height: 28px; }
    input[type="range"].ct { background: linear-gradient(90deg, var(--ct0), var(--ct1)); border-radius: 8px; height: 14px; appearance: none; }
    input[type="range"].ct::-webkit-slider-thumb { appearance: none; width: 18px; height: 22px; border-radius: 6px; background: var(--yaac-surface); border: 2px solid var(--yaac-accent); }
    input[type="range"].ct::-moz-range-thumb { width: 14px; height: 18px; border-radius: 6px; background: var(--yaac-surface); border: 2px solid var(--yaac-accent); }
    button { height: 30px; padding: 0 10px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    button.on, button.primary { background: var(--yaac-accent); color: #fff; border-color: var(--yaac-accent); }
    button.icon { padding: 0; width: 30px; }
    .seg { display: inline-flex; }
    .seg button { border-radius: 0; margin-left: -1px; }
    .seg button:first-child { border-radius: 6px 0 0 6px; margin-left: 0; }
    .seg button:last-child { border-radius: 0 6px 6px 0; }
    .muted { color: var(--yaac-muted); font-size: 12px; }
    .err { color: var(--yaac-error); font-size: 12px; }
    .row { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; font-size: 12px; }
    .row > label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
    .slist { display: flex; flex-direction: column; gap: 4px; }
    .sitem { border: 1px solid var(--yaac-border); border-radius: 8px; padding: 6px 8px; cursor: pointer; background: var(--yaac-surface); }
    .sitem.sel { border-color: var(--yaac-accent); box-shadow: 0 0 0 1px var(--yaac-accent); }
    .sitem .t { display: flex; gap: 6px; align-items: center; }
    .sitem .name { flex: 1; font-weight: 600; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tag { font-size: 10px; padding: 0 6px; border-radius: 8px; background: color-mix(in srgb, var(--yaac-accent) 22%, transparent); }
    .sitem .sub { color: var(--yaac-muted); font-size: 11px; margin-top: 2px; }
    .card { border: 1px solid var(--yaac-border); border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; background: var(--yaac-surface); }
    .card.act { border-color: var(--yaac-accent); box-shadow: 0 0 0 1px var(--yaac-accent); }
    .card h4 { margin: 0; font-size: 14px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 12px; align-items: start; }
    .sw { display: inline-block; width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--yaac-border); flex: none; }
    button.sw { padding: 0; height: 22px; width: 22px; }
    button.sw.cur { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
    .favs { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .wheelrow { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .wheel { position: relative; width: var(--sz, 140px); height: var(--sz, 140px); border-radius: 50%; touch-action: none; cursor: crosshair; flex: none;
      background: radial-gradient(circle closest-side, #fff, rgba(255,255,255,0)), conic-gradient(from 90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
    .wheel .mk { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px #000, inset 0 0 0 1px #000; pointer-events: none; }
    .cyc { display: flex; flex-direction: column; gap: 6px; padding-left: 8px; border-left: 3px solid var(--yaac-border); }
    .cyc .item { display: flex; gap: 6px; align-items: flex-start; }
    .plot { width: 100%; max-height: 260px; touch-action: none; user-select: none; background: var(--yaac-surface-2); border-radius: 8px; }
    .plot .axis { stroke: var(--yaac-border); stroke-width: 1; }
    .plot text { fill: var(--yaac-muted); font-size: 10px; }
    .plot .line { fill: none; stroke: var(--yaac-accent); stroke-width: 2; }
    .plot .pt { stroke: var(--yaac-text); stroke-width: 1.5; cursor: grab; }
    .plot .pt.sel { stroke: var(--yaac-accent); stroke-width: 3; }
    .auto { display: flex; flex-direction: column; gap: 4px; }
    .auto label { display: flex; gap: 6px; align-items: center; justify-content: space-between; font-size: 12px; color: var(--yaac-muted); }
    h3 { margin: 4px 0 0; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--yaac-muted); }
    .badge { display: inline-block; padding: 0 6px; border-radius: 8px; font-size: 10px; background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); }
    .probs { max-height: 60px; overflow: auto; flex: 1 1 100%; }
    @media (max-width: 800px) {
      .win { width: 100%; height: 100%; border-radius: 0; }
      .main { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
      .left { border-right: 0; border-bottom: 1px solid var(--yaac-border); max-height: 38vh; }
      .cards { grid-template-columns: 1fr; }
    }
    @media (pointer: coarse) {
      input[type="text"], input[type="number"], select { font-size: 16px; height: 40px; }
      button { min-height: 38px; }
      button.sw { min-height: 30px; width: 30px; height: 30px; }
    }
  `;
let Ut = wc;
Yt([
  R()
], Ut.prototype, "scenes");
Yt([
  R()
], Ut.prototype, "auto");
Yt([
  R()
], Ut.prototype, "targets");
Yt([
  R({ attribute: !1 })
], Ut.prototype, "loadPlan");
Yt([
  R({ attribute: !1 })
], Ut.prototype, "states");
Yt([
  R({ attribute: !1 })
], Ut.prototype, "status");
Yt([
  R({ attribute: !1 })
], Ut.prototype, "clearLearned");
Yt([
  R({ attribute: !1 })
], Ut.prototype, "preview");
Yt([
  R({ attribute: !1 })
], Ut.prototype, "regGet");
Yt([
  R({ type: Boolean })
], Ut.prototype, "live");
Yt([
  P()
], Ut.prototype, "draft");
Yt([
  P()
], Ut.prototype, "bad");
Yt([
  P()
], Ut.prototype, "selId");
Yt([
  P()
], Ut.prototype, "active");
Yt([
  P()
], Ut.prototype, "pick");
Yt([
  P()
], Ut.prototype, "livePreview");
Yt([
  P()
], Ut.prototype, "plans");
Yt([
  P()
], Ut.prototype, "favs");
Yt([
  P()
], Ut.prototype, "error");
Yt([
  P()
], Ut.prototype, "previewError");
$t("yaac-scene-window", Ut);
const kf = "SETPOINT_LEARN", S0 = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" }
];
function Yo(n) {
  var e;
  const t = n.type === kf ? "" : (e = n.learn) == null ? void 0 : e.prefix;
  return t === void 0 ? [] : S0.filter((s) => t === "" || `${t}${s.key}` in n.params).map((s) => {
    var i;
    return {
      key: `${t}${s.key}`,
      output: t === "" ? s.output : (i = n.learn) == null ? void 0 : i.outputs[s.output],
      ofs: `${t}${s.ofs}`,
      grid: { min: `${t}at_min`, max: `${t}at_max`, step: `${t}at_step` }
    };
  });
}
function _0(n) {
  var t;
  return n.type === kf ? "AT" : (t = n.learn) == null ? void 0 : t.at;
}
function hh(n, t) {
  return Yo(n).some((e) => e.key === t);
}
function E0(n, t) {
  return n.trim() ? zp(n, t) : { ok: !0, value: t === "" ? void 0 : "" };
}
function Co(n, t) {
  const e = typeof n == "number" ? n : typeof n == "string" && n.trim() ? Number(n.replace(",", ".")) : NaN;
  return Number.isFinite(e) ? e : t;
}
function O0(n, t, e, s) {
  let i = Co(n, -16), o = Co(t, 32), a = Co(e, 4);
  (!(o > i) || !(a > 0) || Math.floor((o - i) / a + 1e-6) + 1 > 20) && ([i, o, a] = [-16, 32, 4]);
  const r = wt(Co(s, 0)), c = [], d = Math.floor((o - i) / a + 1e-6);
  for (let h = 0; h <= d; h++) c.push(Number((i + h * a).toFixed(6)));
  return o - c[c.length - 1] > 1e-6 && c.push(o), c.map((h) => `${wt(h)}:${r}`).join("; ");
}
function T0(n) {
  return n.touched ? n.param : typeof n.live == "string" && n.live.trim() ? n.live : n.param.trim() ? n.param : n.flat;
}
function C0(n) {
  return n.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: s.trim() };
  });
}
function $r(n) {
  return n.filter((t) => t.time.trim()).map((t) => ({ ...t, key: A0(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function A0(n) {
  const [t, e = "0"] = n.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
function Sa(n) {
  return n === "BOOL" || n === "REAL" || n === "INT";
}
function N0(n, t, e, s) {
  var y;
  const i = n.block(t), o = i && n.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = ma(o, e.params), r = (b, g) => g in s[b] ? s[b][g] : g, c = [], d = [];
  for (const b of n.plan.wires) {
    if (b.to[0] !== t && b.from[0] !== t) continue;
    const g = b.to[0] === t ? r("in", b.to[1]) : b.to[1], v = b.from[0] === t ? r("out", b.from[1]) : b.from[1], $ = b.from[0] === t ? v === null ? void 0 : a.outputs[v] : ds(n, b.from[0], b.from[1], "out"), C = b.to[0] === t ? g === null ? void 0 : a.inputs[g] : ds(n, b.to[0], b.to[1], "in");
    g === null || v === null || !$ || !C || !Bl($, C) ? c.push(b) : (g !== b.to[1] || v !== b.from[1]) && (c.push(b), d.push({ ...structuredClone(b), from: [b.from[0], v], to: [b.to[0], g] }));
  }
  const h = { ...e }, u = (e.neg ?? i.neg ?? []).flatMap((b) => {
    const g = r("in", b);
    return g !== null && a.inputs[g] === "BOOL" ? [g] : [];
  });
  (u.length || (y = i.neg) != null && y.length) && (h.neg = u);
  const p = (b, g) => {
    if (!b) return;
    const v = {};
    for (const [$, C] of Object.entries(b)) {
      const w = r("out", $), M = w === null ? void 0 : a.outputs[w], O = M && g(M, C);
      w !== null && O && (v[w] = O);
    }
    return v;
  }, m = p(e.expose ?? i.expose, (b, g) => Sa(b) ? g : null);
  m && (h.expose = m);
  const x = p(e.hand ?? i.hand, (b, g) => Sa(b) ? g : g.on ? { ...g, ha: !1 } : null);
  return x && (h.hand = x), { patch: h, remove: c, add: d };
}
var P0 = Object.defineProperty, Ja = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && P0(t, e, i), i;
};
const kc = class kc extends Dt {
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
    return this.failed ? f`<textarea spellcheck="false" .value=${this.value} @input=${(t) => this.emit(t.target.value)}
        @keydown=${(t) => {
      if (t.key !== "Tab") return;
      t.preventDefault();
      const e = t.target;
      e.setRangeText("    ", e.selectionStart, e.selectionEnd, "end"), this.emit(e.value);
    }}></textarea>` : f`<div class="host"></div>${this.loaded ? "" : f`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
kc.styles = It`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let _n = kc;
Ja([
  R()
], _n.prototype, "value");
Ja([
  R({ attribute: !1 })
], _n.prototype, "errors");
Ja([
  P()
], _n.prototype, "loaded");
Ja([
  P()
], _n.prototype, "failed");
$t("yaac-code-editor", _n);
function L0(n) {
  const t = Math.max(n.inputs.length, n.outputs.length);
  return Array.from({ length: t }, (e, s) => [n.inputs[s] ?? null, n.outputs[s] ?? null]);
}
function I0(n, t = {}, e = /* @__PURE__ */ new Set()) {
  const s = Xo(n, t), i = new Map(s.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(ke(n, t)).map(([c, d]) => {
    const h = i.get(c), u = (h == null ? void 0 : h.default) ?? null, p = c in t ? t[c] : u, m = e.has(c);
    return {
      name: c,
      label: de(n, c),
      type: d,
      bundle: Fs(n, "in", c),
      desc: n.port_desc[c] ?? "",
      value: m ? "" : wt(p),
      changed: !m && c in t && wt(t[c]) !== wt(u),
      wired: m
    };
  }), a = Object.entries(n.outputs).map(([c, d]) => ({
    name: c,
    label: de(n, c),
    type: d,
    bundle: Fs(n, "out", c),
    desc: n.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = s.filter((c) => !c.input && Ep(c, t)).map((c) => {
    const d = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: wt(d),
      def: wt(c.default),
      unit: c.meta.unit ?? "",
      changed: wt(d) !== wt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const R0 = It`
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
`, Kn = "FACADE", _a = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], ml = ["win_x", "win_w", "win_bottom", "win_top"], Pi = 16, ho = 180, ve = (n) => n * Math.PI / 180, uh = (n) => n * 180 / Math.PI, Gn = (n, t) => (n % t + t) % t;
function Mf(n, t, e) {
  const s = n / 864e5 + 24405875e-1 - 2451545, i = ve(Gn(357.529 + 0.98560028 * s, 360)), o = Gn(280.459 + 0.98564736 * s, 360), a = ve(Gn(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = ve(23.439 - 36e-8 * s), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), d = Math.asin(Math.sin(r) * Math.sin(a)), h = Gn(18.697374558 + 24.06570982441908 * s, 24), u = ve(h * 15 + e) - c, p = ve(t), m = Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(u), x = uh(Math.asin(Math.max(-1, Math.min(1, m)))), y = Math.atan2(-Math.sin(u), Math.tan(d) * Math.cos(p) - Math.sin(p) * Math.cos(u));
  return { elev: x, az: Gn(uh(y), 360) };
}
function ui(n, t) {
  return Gn(n - t + 180, 360) - 180;
}
function Ea(n, t = ho) {
  const e = n.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function Sf(n) {
  const t = n.tilt_deg;
  return typeof t == "number" && Number.isFinite(t) ? t : 90;
}
const _f = (n) => Math.abs(Sf(n) - 90) > 1e-9;
function j0(n, t, e, s) {
  const i = ve(s), o = ve(t - e), a = ve(n);
  return Math.sin(i) * Math.cos(a) * Math.cos(o) + Math.cos(i) * Math.sin(a);
}
const D0 = Math.cos(ve(89.5));
function Ef(n, t, e, s = ho) {
  if (t <= 0) return !1;
  const i = Ea(n, s);
  return _f(n) ? j0(t, e, i, Sf(n)) > D0 : Math.abs(ui(e, i)) < 89.5;
}
function Of(n, t, e, s, i = ho) {
  const o = (M) => {
    const O = n[M];
    return typeof O == "number" && Number.isFinite(O) ? O : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: d } = t, h = (M, O) => Array.from({ length: Pi }, (k, E) => {
    const z = a + (E + 0.5) / Pi * r;
    return { x0: a + E / Pi * r, x1: a + (E + 1) / Pi * r, bot: M(z), top: O };
  }), u = ui(s, Ea(n, i));
  if (_f(n)) {
    const M = Ef(n, e, s, i);
    return M && d > c ? { lit: 1, strips: h(() => c, d) } : { lit: M ? 1 : 0, strips: h(() => c, c) };
  }
  if (e <= 0 || Math.abs(u) >= 89.5) return { lit: 0, strips: h(() => c, c) };
  if (!Object.keys(n).length || d <= c) return { lit: 1, strips: d > c ? h(() => c, d) : [] };
  const p = Math.tan(ve(e));
  let m = d;
  o("ovh_depth") > 0 && (m = Math.min(m, (o("ovh_height") || d) - o("ovh_depth") * p / Math.cos(ve(u))));
  const x = u < 0 ? "l" : "r", y = o(`wall_${x}_depth`), b = o(`wall_${x}_height`), g = o("wall_r_x"), v = Math.sin(ve(Math.abs(u))), C = h((M) => {
    const O = u < 0 ? M : g - M;
    let k = c;
    return y > 0 && (u < 0 || g > 0) && v > 0.01 && O < y * v / Math.cos(ve(u)) && (k = Math.max(k, (b || 1 / 0) - Math.max(O, 0) * p / v)), k;
  }, m), w = C.reduce((M, O) => M + Math.max(0, O.top - O.bot), 0);
  return { lit: Math.min(w / Pi / (d - c), 1), strips: C };
}
function z0(n, t, e, s, i = ho) {
  return Of(n, t, e, s, i).lit;
}
const ji = (n) => typeof n == "number" && Number.isFinite(n) ? n : 0;
function Tf(n) {
  return Array.isArray(n) ? n.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: ji(t.win_x), win_w: ji(t.win_w), win_bottom: ji(t.win_bottom), win_top: ji(t.win_top) })) : [];
}
function ph(n) {
  const t = n.trim();
  if (!t) return [];
  const e = us(t);
  return e.ok && Array.isArray(e.value) ? Tf(e.value) : null;
}
function B0(n) {
  return JSON.stringify(n);
}
function F0(n) {
  const t = {};
  for (const s of _a) t[s] = se(String(n[s] ?? "")) ?? 0;
  const e = se(String(n.facade_az ?? ""));
  return t.facade_az = e, t.tilt_deg = se(String(n.tilt_deg ?? "")), t;
}
function Zo(n, t) {
  const e = n.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function H0(n, t) {
  const e = n[n.length - 1];
  return e ? { name: t, win_x: W0(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const W0 = (n) => Math.round(n * 1e3) / 1e3;
function fh(n) {
  const t = ml.filter((e) => !(n[e] >= 0));
  return n.win_top <= n.win_bottom && t.push("top"), t;
}
function wr(n, t) {
  const e = (c) => Math.max(0, ji(n[c])), s = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...s), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function mh(n, t) {
  const e = ve(n - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function Cf(n, t) {
  const [e, s, i] = n.split("-").map(Number);
  return new Date(e, (s || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function Af(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${n.getFullYear()}-${t(n.getMonth() + 1)}-${t(n.getDate())}`;
}
function U0(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(n / 60))}:${t(n % 60)}`;
}
var V0 = Object.defineProperty, Cn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && V0(t, e, i), i;
};
const os = 360, _e = 26, ge = 0.14, Ao = 0.55, Ue = (n) => (Math.round(n * 10) / 10).toFixed(1), yh = (n) => `${Math.round(n * 100)} %`, gh = { lat: 48.14, lon: 11.58 }, Mc = class Mc extends Dt {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = Af(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? gh.lat, e = this.lon ?? gh.lon, { elev: s, az: i } = Mf(Cf(this.date, this.minutes), t, e), o = ui(i, Ea(this.geo));
    return { elev: s, az: i, g: o, on: Ef(this.geo, s, i) };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => Of(this.geo, o, t.elev, t.az)), s = [
      ["front", l("Inside"), l("View from inside")],
      ["top", l("Top"), l("Top view (outside up)")],
      ["side", l("Side"), l("Side cut (outside right)")]
    ], i = this.view === "top" ? this.topView(t, e) : this.view === "side" ? this.sideView(t) : this.frontView(e);
    return f`<div class="bar"><div class="tabs" role="tablist" aria-label=${l("Drawing")}>
        ${s.map(
      ([o, a, r]) => f`<button type="button" role="tab" title=${r} aria-selected=${this.view === o ? "true" : "false"}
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
    return f`<div class="preview">
      <div class="when">
        <input id="fd" type="date" aria-label=${l("Date")} .value=${this.date} @change=${(o) => this.date = o.target.value || this.date} />
        <label for="ft" class="time">${U0(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => f`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${Zo(o, a)} <b>${yh(e[a].lit)}</b></span>`
    ) : f`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: Ue(t.elev), az: Ue(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${s}` : l("not on the facade")}
        ${i ? f` · ${l("facade azimuth empty: preview with {az}°", { az: ho })}` : _}
        ${this.lat === null ? f` · ${l("location unknown: preview for Munich")}` : _}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const s = this.geo, i = wr(s, this.windows), o = i.x0 - ge - 0.3, a = i.x1 + ge + 0.3, r = (os - 2 * _e) / (a - o), c = i.depth + 0.4, d = _e + 26, h = Math.round((c + Ao) * r + d + _e), u = (k) => _e + (k - o) * r, p = (k) => d + (c - k) * r, m = (k) => Math.max(0, Number(s[k]) || 0), x = m("wall_r_x") || i.x1, y = Ea(s), b = (k, E, z, B) => E > 0 ? D`<rect class="wall ${z > 0 ? "low" : ""}" x=${u(k)} y=${p(E)} width=${ge * r} height=${E * r} />
          <text class="lbl mid" x=${u(k + ge / 2)} y=${p(E) - 4}>${B} ${Ue(E)} m</text>` : _, g = os - 12, v = 6, $ = mh(0, y), C = mh(t.az, y), w = { x: u((i.x0 + x) / 2), y: p(i.depth / 2) }, M = Math.min(os, h) / 2 - 16, O = { x: w.x + C.dx * M, y: w.y + C.dy * M };
    return D`<svg viewBox="0 0 ${os} ${h}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${u(o)} y=${p(0)} width=${(a - o) * r} height=${Ao * r} />
      <text class="lbl" x=${u(o) + 4} y=${p(-Ao) - 4}>${l("inside")}</text>
      ${m("ovh_depth") > 0 ? D`<rect class="ceil" x=${u(Math.min(0, i.x0))} y=${p(m("ovh_depth"))} width=${(x - Math.min(0, i.x0)) * r} height=${m("ovh_depth") * r} />
          <text class="lbl end" x=${u(x) - 6} y=${p(m("ovh_depth")) + 12}>${l("ceiling")} ${Ue(m("ovh_depth"))} m</text>` : _}
      ${t.on ? this.windows.map((k) => {
      const E = u(k.win_x + k.win_w / 2);
      return D`<line class="ray" x1=${E} y1=${p(0)} x2=${E + C.dx * 2 * M} y2=${p(0) + C.dy * 2 * M} />`;
    }) : _}
      ${b(-ge, m("wall_l_depth"), m("wall_l_height"), l("left"))}
      ${m("wall_r_x") > 0 ? b(m("wall_r_x"), m("wall_r_depth"), m("wall_r_height"), l("right")) : _}
      <line class="glassline" x1=${u(o)} y1=${p(0)} x2=${u(a)} y2=${p(0)} />
      ${this.windows.map((k, E) => {
      const z = u(k.win_x), B = u(k.win_x + k.win_w);
      return D`<line class="glass-top" x1=${z + 1} y1=${p(0)} x2=${B - 1} y2=${p(0)} />
          ${e[E].lit > 0 ? D`<line class="glass-top" style="stroke:#facc15" x1=${z + 1} y1=${p(0)} x2=${z + 1 + (B - z - 2) * e[E].lit} y2=${p(0)} />` : _}
          <text class="lbl mid" x=${(z + B) / 2} y=${p(0) + 14}>${Zo(k, E)}</text>`;
    })}
      <circle cx=${u(0)} cy=${p(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${g - 10} cy=${v + 10} r="14" />
        <line class="needle" x1=${g - 10} y1=${v + 10} x2=${g - 10 + $.dx * 11} y2=${v + 10 + $.dy * 11} />
        <text class="lbl strong mid" x=${g - 10 + $.dx * 22} y=${v + 13 + $.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(y)}°</text>
      ${t.elev > 0 ? D`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(os - 8, Math.max(8, O.x))} cy=${Math.min(h - 8, Math.max(8, O.y))} r="7" />` : _}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, s = wr(e, this.windows), i = s.x0 - ge - 0.3, o = s.x1 + ge + 0.3, a = (os - 2 * _e) / (o - i), r = s.height + 0.35, c = Math.round(r * a + 2 * _e), d = (y) => _e + (y - i) * a, h = (y) => _e + (r - y) * a, u = (y) => Math.max(0, Number(e[y]) || 0), p = u("wall_r_x") || s.x1, m = (y, b, g) => b > 0 ? D`<rect class="wall ${g > 0 ? "low" : ""}" x=${d(y)} y=${h(g || r)} width=${ge * a} height=${(g || r) * a} />` : _, x = u("ovh_depth") > 0 ? u("ovh_height") || Math.max(0, ...this.windows.map((y) => y.win_top)) : 0;
    return D`<svg viewBox="0 0 ${os} ${c}" role="img" aria-label=${l("View from inside")}>
      ${x > 0 ? D`<rect class="slab" x=${d(Math.min(0, s.x0))} y=${h(x + ge)} width=${(p - Math.min(0, s.x0)) * a} height=${ge * a} />
          <text class="lbl" x=${d(Math.min(0, s.x0)) + 4} y=${h(x + ge) - 4}>${l("ceiling")} ${Ue(x)} m</text>` : _}
      ${m(-ge, u("wall_l_depth"), u("wall_l_height"))}
      ${u("wall_r_x") > 0 ? m(u("wall_r_x"), u("wall_r_depth"), u("wall_r_height")) : _}
      ${u("wall_l_depth") > 0 && u("wall_l_height") > 0 ? D`<text class="lbl" x=${d(0) + 3} y=${h(u("wall_l_height")) - 3}>${Ue(u("wall_l_height"))} m</text>` : _}
      ${u("wall_r_x") > 0 && u("wall_r_depth") > 0 && u("wall_r_height") > 0 ? D`<text class="lbl end" x=${d(u("wall_r_x")) - 3} y=${h(u("wall_r_height")) - 3}>${Ue(u("wall_r_height"))} m</text>` : _}
      ${this.windows.map((y, b) => y.win_top > y.win_bottom && y.win_w > 0 ? D`<rect class="glass" x=${d(y.win_x)} y=${h(y.win_top)} width=${y.win_w * a} height=${(y.win_top - y.win_bottom) * a} />
          ${t[b].strips.map((v) => {
      const $ = Math.max(v.bot, y.win_bottom), C = Math.min(v.top, y.win_top);
      return C > $ ? D`<rect class="lit" x=${d(v.x0)} y=${h(C)} width=${(v.x1 - v.x0) * a + 0.4} height=${(C - $) * a} />` : _;
    })}
          <text class="lbl strong mid" x=${d(y.win_x + y.win_w / 2)} y=${h(y.win_top) + 12}>${Zo(y, b)}</text>
          <text class="lbl strong mid" x=${d(y.win_x + y.win_w / 2)} y=${h(y.win_bottom) - 6}>${yh(t[b].lit)}</text>` : _)}
      <line class="floor" x1=${d(i)} y1=${h(0)} x2=${d(o)} y2=${h(0)} />
      <circle cx=${d(0)} cy=${h(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${d(0) + 5} y=${h(0) + 13}>x = 0</text>
      ${u("wall_r_x") > 0 ? D`<text class="lbl end" x=${d(u("wall_r_x"))} y=${h(0) + 13}>${Ue(u("wall_r_x"))} m</text>` : _}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, s = wr(e, this.windows), i = ($) => Math.max(0, Number(e[$]) || 0), o = s.depth + 0.6, a = -Ao, r = s.height + 0.35, c = Math.min((os - 2 * _e) / (o - a), 150 / r), d = Math.round(r * c + 2 * _e), h = ($) => _e + ($ - a) * c + (os - 2 * _e - (o - a) * c) / 2, u = ($) => _e + (r - $) * c, p = Math.max(0, ...this.windows.map(($) => $.win_top)), m = this.windows.length ? Math.min(...this.windows.map(($) => $.win_bottom)) : 0, x = i("ovh_depth"), y = x > 0 ? i("ovh_height") || p : 0, b = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, g = x > 0 && t.on ? y - x * b : p, v = Math.min(p, g);
    return D`<svg viewBox="0 0 ${os} ${d}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${h(a)} y=${u(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${h(a) + 4} y=${u(r) + 12}>${l("inside")}</text>
      ${x > 0 ? D`<rect class="slab" x=${h(0)} y=${u(y + ge)} width=${x * c} height=${ge * c} />
          <text class="lbl end" x=${h(x)} y=${u(y) + 12}>${Ue(x)} m · ${Ue(y)} m</text>` : _}
      ${p > m ? D`<rect class="glass" x=${h(0) - 3} y=${u(p)} width="6" height=${(p - m) * c} />` : _}
      ${t.on && v > m ? D`<rect class="lit" x=${h(0) - 3} y=${u(v)} width="6" height=${(v - m) * c} />` : _}
      ${t.on ? D`<line class="ray" x1=${h(0)} y1=${u(Math.max(m, v))} x2=${h(o)} y2=${u(Math.max(m, v) + (o - 0) * b)} />` : _}
      <line class="floor" x1=${h(a)} y1=${u(0)} x2=${h(o)} y2=${u(0)} />
      ${t.on ? D`<text class="lbl end" x=${h(o) - 2} y=${u(0) - 4}>${l("profile angle {p}°", { p: Ue(Math.atan(b) * 180 / Math.PI) })}</text>` : _}
    </svg>`;
  }
};
Mc.styles = It`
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
let fs = Mc;
Cn([
  R({ attribute: !1 })
], fs.prototype, "geo");
Cn([
  R({ attribute: !1 })
], fs.prototype, "windows");
Cn([
  R({ attribute: !1 })
], fs.prototype, "lat");
Cn([
  R({ attribute: !1 })
], fs.prototype, "lon");
Cn([
  P()
], fs.prototype, "date");
Cn([
  P()
], fs.prototype, "minutes");
Cn([
  P()
], fs.prototype, "view");
$t("yaac-facade-view", fs);
const K0 = "simple", Nf = (n) => (n == null ? void 0 : n.advanced) === !0;
function G0(n, t) {
  var e;
  return t === K0 && ((e = n == null ? void 0 : n.simple) != null && e.length) ? n.simple : null;
}
function Qo(n, t, e) {
  return e.showAdvanced ? n : n.filter((s) => (e.simple ? e.simple.includes(s) : !Nf(t[s])) || e.isSet(s));
}
function kr(n, t, e) {
  return n.length - Qo(n, t, { ...e, showAdvanced: !1 }).length;
}
let Pf = !1;
const q0 = () => Pf, X0 = (n) => {
  Pf = n;
};
var J0 = Object.defineProperty, dt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && J0(t, e, i), i;
};
const Un = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, Mr = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, Sr = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, Sc = class Sc extends ts {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.liveOutputs = {}, this.typeActions = !1, this.typeSheet = !1, this.codePolicy = null, this.site = null, this.planId = "", this.liveMode = !1, this.openScenes = !1, this.sceneWin = !1, this.quickTitles = [], this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.touchedCurves = /* @__PURE__ */ new Set(), this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.tp = {}, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.showAdvanced = q0(), this.fields = [], this.tracker = new m0(""), this.tick = 0, this.onFieldInput = (t) => {
      const e = t.target;
      (e instanceof HTMLTextAreaElement || e instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(e.type)) && this.tracker.begin();
    }, this.onEditBegin = () => this.tracker.begin(), this.onEditEnd = () => {
      this.tracker.end(this.snapshot()), this.tick++;
    }, this.onKey = (t) => {
      t.stopPropagation();
      const e = f0(t);
      if (e && !this.isTextField(t.composedPath()[0])) {
        t.preventDefault(), this.doHistory(e);
        return;
      }
      t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Xo(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const s = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Qm().then(() => {
      const o = { ...this.raw };
      for (const r of s) o[r.key] === JSON.stringify(t[r.key]) && (o[r.key] = Si(t[r.key]));
      const a = this.snapshot();
      this.raw = o, this.tracker.adopt(a, this.snapshot());
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.tp = { ...this.block.tparams ?? {} };
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = sb("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = ub(vp(i, t.limits), this.ports, this.code);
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
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "json" ? e[s.key] = i ? Si(o) : "" : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : wt(o) : s.kind === "number" ? e[s.key] = i ? wt(o) : "" : e[s.key] = String(o ?? "");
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
    if (this.entry.type === zs) {
      const e = String(this.raw[ks] ?? "");
      return this.fields.map((s) => s.meta.group ? { ...s, default: Xg(this.entry, e, s.key) } : s);
    }
    if (!this.entry.code) return this.fields;
    const t = ma(this.entry, { ports: Fn(this.ports) });
    return Xo(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : wt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: hh(this.entry, t.key) ? E0(String(this.rawOf(t)), String(t.default ?? "")) : this.isCurve(t) ? zp(String(this.rawOf(t)), String(t.default)) : this.checkBlinds(t, Od(t, this.rawOf(t))) }));
  }
  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  checkBlinds(t, e) {
    if (this.entry.type !== rl || !e.ok || e.value === void 0) return e;
    const s = t.key === "blinds" ? (() => {
      const i = va(JSON.stringify(e.value));
      return i.ok ? Zp(i.rows) : [l("Not valid JSON or YAML")];
    })() : t.key === "profiles" ? (() => {
      const i = tf(JSON.stringify(e.value));
      return i.ok ? sf(i.rows, this.cfgSchema) : [l("Not valid JSON or YAML")];
    })() : t.key === "texts" ? (() => {
      const i = nf(JSON.stringify(e.value));
      return i.ok ? of(i.rows) : [l("Not valid JSON or YAML")];
    })() : [];
    return s.length ? { ok: !1, error: s.join(" ") } : e;
  }
  /** The POINTS text of the characteristic curve (checked like the engine, sorted by x on apply). */
  isCurve(t) {
    return this.entry.type === "INTERP" && t.key === "POINTS";
  }
  apply(t = !1) {
    var h, u;
    const e = this.parsed();
    if (e.some(({ r: p }) => !p.ok) || this.idProblem() || this.codeProblems()) return;
    const s = this.entry.code, i = s ? this.limitValues() : {};
    if (s && !t && pb(s, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = bn in this.block.params ? { [bn]: this.block.params[bn] } : {};
    s && (o.code = this.code, o.ports = Fn(this.ports), o.limits = qo(s, i));
    const a = this.wiredNow();
    for (const { f: p, r: m } of e)
      p.input && a.has(p.key) ? p.key in this.block.params && (o[p.key] = this.block.params[p.key]) : m.ok && m.value !== void 0 && (o[p.key] = m.value);
    const r = {};
    for (const [p, m] of Object.entries(this.expose)) {
      const x = {};
      (h = m.name) != null && h.trim() && (x.name = m.name.trim()), (u = m.unit) != null && u.trim() && (x.unit = m.unit.trim()), r[p] = x;
    }
    const c = {};
    for (const [p, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[p] = { on: m.on, value: m.value, ha: !!m.ha });
    const d = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (d.retain = this.retain), this.typeSheet && (d.tparams = this.tparamsNow()), s && (d.portMap = cb(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return f`${this.block.id}`;
    const t = this.idProblem();
    return f`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${t ?? l("Block id (click to rename)")} aria-label=${l("Block id (click to rename)")}
      @pointerdown=${(e) => e.stopPropagation()} @input=${(e) => this.blockId = e.target.value} />`;
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e }, hh(this.entry, t) && (this.touchedCurves = /* @__PURE__ */ new Set([...this.touchedCurves, t]));
  }
  /** On commit, a duration like "15m" in a time-unit number field becomes the number in the field's unit. */
  commitDuration(t, e) {
    if (t.kind !== "number" && t.kind !== "optional") return;
    const s = e.target;
    if (se(s.value) !== null) return;
    const i = Mp(s.value, t.meta.unit);
    i !== null && (s.value = wt(i), this.set(t.key, s.value));
  }
  renderInput(t, e) {
    var d;
    const s = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), a = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return f`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${e0(this.entry, t.key)}
        @change=${(h) => this.set(t.key, h.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return f`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${i}
        @change=${(h) => this.set(t.key, h.target.checked)} />${s ? l("1 (on)") : l("0 (off)")}</label>`;
    if (t.kind === "choice")
      return f`<select .value=${String(s)} @change=${o}>
        ${t.meta.options.map((h) => f`<option value=${h} ?selected=${h === String(s)}>${h}</option>`)}</select>`;
    const r = this.entry.cfg && t.meta.group ? this.cfgPlaceholder(t) : null;
    if (t.kind === "optional" && t.type === "BOOL")
      return f`<select .value=${String(s)} @change=${o}>
        <option value="" ?selected=${s === ""}>${r ?? l("empty: hold last value")}</option>
        <option value="false" ?selected=${s === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${s === "true"}>${l("1 (on)")}</option></select>`;
    if ((this.entry.category === "ref" || this.entry.category === "jump") && t.key === "name")
      return f`<yaac-combo placeholder=${this.entry.category === "jump" ? l("e.g. sun_shading") : l("e.g. setpoint_living")} .value=${String(s)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((d = t.meta.suggest) != null && d.length))
      return f`<yaac-combo .value=${String(s)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const h = C0(String(s)), u = (m, x, y) => this.set(t.key, $r(h.map((b, g) => g === m ? { ...b, [x]: y } : b))), p = (m, x, y, b) => f`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${b}" placeholder=${y} .value=${h[m][x]} @change=${(g) => u(m, x, g.target.value)} />`;
      return f`<div class="program">
        ${h.map(
        (m, x) => f`<div class="prow">
            ${p(x, "days", l("daily"), "7em")} ${p(x, "time", "06:00", "4.5em")} = ${p(x, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, $r(h.filter((y, b) => b !== x)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, $r([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? f`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : _}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return f`<yaac-combo .value=${String(s)} placeholder=${l("empty = state")} .options=${i0(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: wt(t.default) }) : "");
    return t.kind === "json" ? f`<textarea rows=${Math.min(10, Math.max(2, String(s).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(s)} placeholder=${i ? l("wired") : c}
        ?disabled=${i} @input=${o}></textarea>` : f`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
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
    return f`<div class="tparam">
      <label class="check"><input type="checkbox" .checked=${e}
        @change=${(i) => s(i.target.checked ? "" : null)} />${l("Type parameter")}</label>
      ${e ? f`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.tp[t.key]}
            placeholder=${l("Label on the block (empty = {name})", { name: t.key })} @input=${(i) => s(i.target.value)} />` : _}
    </div>`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? f` <span class="unit">[${t.meta.unit}]</span>` : _;
    return f`<div class="row">
      <label title=${t.key}>${de(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? f`<div class="err">${e}</div>` : _}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? f`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : _}
        ${this.entry.type === qi && t.key === "webhook_id" ? this.renderWebhookUrl() : _}
        ${this.typeSheet && !t.input ? this.renderTypeParam(t) : _}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return f`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = Hb(t, this.baseUrl || location.origin), s = () => {
      var i;
      return void ((i = navigator.clipboard) == null ? void 0 : i.writeText(e).then(() => this.copied = !0).catch(() => {
      }));
    };
    return f`<div class="webhook-url">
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
    const t = Object.entries(this.entry.outputs).filter(([, s]) => Sa(s));
    if (!t.length || this.entry.type.startsWith("OUT_")) return _;
    const e = (s, i, o) => {
      var a;
      return f`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[s]) == null ? void 0 : a[i]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(s, { ...this.expose[s], [i]: r.target.value })} />`;
    };
    return f`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([s, i]) => {
      const o = s in this.expose;
      return f`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${de(this.entry, s)}</label>
          <div>
            ${o ? f`${e(s, "name", l("Name (empty = plan, block, output)"))}
                  ${i === "BOOL" ? _ : e(s, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${i === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : f`<div class="help">${i}</div>`}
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
    return this.entry.retain ? f`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : _;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Sa(e));
    return t.length ? f`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, s]) => {
      const i = this.hand[e], o = s === "BOOL" ? f`<label class="check"><input type="checkbox" .checked=${!!(i != null && i.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${l("Manual value 1")}</label>` : f`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(i == null ? void 0 : i.value) === null || (i == null ? void 0 : i.value) === void 0 ? "" : String(i.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return f`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(i != null && i.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${de(this.entry, e)}</label>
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
      const i = this.fields.find((r) => r.key === e), o = i ? Od(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return f`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /** BLINDS: table of the blinds and the own texts, synced with the two JSON fields below. */
  renderBlinds() {
    const t = this.fields.find((e) => e.key === "blinds");
    return f`<h3>${l("Blinds")}</h3>
      <yaac-blinds-editor .blinds=${String(this.raw.blinds ?? "")} .profiles=${String(this.raw.profiles ?? "")} .schema=${this.cfgSchema} .texts=${String(this.raw.texts ?? "")} .fallback=${t == null ? void 0 : t.default}
        @change=${(e) => {
      const { key: s, value: i } = e.detail, o = us(i);
      this.set(s, o.ok ? Si(o.value) : i);
    }}></yaac-blinds-editor>
      <div class="help">${l("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: this.block.id } }))}>${l("Blinds demo…")}</button>
        <span class="help">${l("Runs this block on a simulated day (the plan as saved in the editor; apply changes first).")}</span></div>`;
  }
  /** LIGHT_SCENE_MGR: scene matrix (scenes x lamps), synced with the `scenes` and `auto_scene` fields below. */
  renderScenes() {
    return f`<h3>${l("Scenes")}</h3>
      <yaac-scene-editor .scenes=${String(this.raw.scenes ?? "")} .auto=${String(this.raw.auto_scene ?? "")} .targets=${String(this.raw.targets ?? "")}
        .loadPlan=${this.planLoad} .states=${this.states} .status=${this.liveOutputs.STATUS} .clearLearned=${this.sceneClearLearned}
        @change=${(t) => {
      const { key: e, value: s } = t.detail, i = us(s);
      this.set(e, i.ok ? Si(i.value) : s);
    }}></yaac-scene-editor>
      <div class="help">${l("A lamp that is not in a scene is left as it is; Off switches it off. A change at a lamp is learned into the active scene (badge “learned”).")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.sceneWin = !0}>${l("Scenes…")}</button>
        <span class="help">${l("Large editor with colour wheel, time curves and live preview at the lamp.")}</span></div>`;
  }
  /** The scene editor window (over the dialog); Save writes the two params like the matrix editor, from the canvas button it also applies. */
  renderSceneWindow() {
    return f`<yaac-scene-window .scenes=${String(this.raw.scenes ?? "")} .auto=${String(this.raw.auto_scene ?? "")} .targets=${String(this.raw.targets ?? "")}
      .loadPlan=${this.planLoad} .states=${this.states} .status=${this.liveOutputs.STATUS} .clearLearned=${this.sceneClearLearned}
      .preview=${this.scenePreview} .regGet=${this.regGet} ?live=${this.liveMode}
      @close=${() => {
      this.sceneWin = !1, this.openScenes && this.close();
    }}
      @save=${(t) => {
      for (const [e, s] of [["scenes", t.detail.scenes], ["auto_scene", t.detail.auto_scene]]) {
        const i = us(s);
        this.set(e, i.ok ? Si(i.value) : s);
      }
      this.sceneWin = !1, this.openScenes && this.apply();
    }}></yaac-scene-window>`;
  }
  /** CALENDAR: the events of the chosen calendar (list, add, edit, delete). */
  renderCalendar() {
    const t = String(this.raw.entity_id ?? "");
    return f`<h3>${l("Events")}</h3>
      <yaac-calendar-editor .entityId=${t} .api=${this.calendarApi} .quick=${this.quickTitles}></yaac-calendar-editor>
      <div class="help">${l("Changes are written to the calendar at once. A local calendar (Home Assistant integration Local Calendar) can be edited here; calendars that do not support writing are read-only.")}</div>`;
  }
  /** CENTRAL_*: the target selection (all compatible blocks of all plans), synced with the `targets` field. */
  renderCentral() {
    return f`<h3>${l("Targets")}</h3>
      <yaac-central-targets .value=${String(this.raw.targets ?? "")} domain=${wm(this.entry.bus_domain)} .planId=${this.planId} .blockId=${this.block.id} .load=${this.centralLoad}
        @change=${(t) => this.set("targets", t.detail.value)}
        @jump=${(t) => this.dispatchEvent(new CustomEvent("central-jump", { detail: t.detail }))}></yaac-central-targets>
      <div class="help">${l("The plans of the targets are not changed; only this plan is saved. Commands run once in every running target, states reach a target again whenever its plan starts.")}</div>`;
  }
  /** INTERP: graphical editor of the points (table + plot), synced with the POINTS text field. */
  renderCurve() {
    const t = this.liveInputs.IN;
    return f`<h3>${l("Characteristic")}</h3>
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
    const t = _0(this.entry), e = t ? this.liveInputs[t] : void 0, s = Yo(this.entry), i = (d) => String(this.raw[d] ?? "").trim() !== "" ? this.raw[d] : this.entry.params[d], o = ((c = s[0]) == null ? void 0 : c.ofs.replace(/ofs_heat$/, "unit")) ?? "unit", a = ["K", "°C", "°K", ""].includes(String(this.raw[o] ?? this.entry.params[o] ?? "K").trim()), r = s.some((d) => d.output !== void 0 && typeof this.liveOutputs[d.output] == "string");
    return f`${s.map((d) => {
      const h = T0({
        param: String(this.raw[d.key] ?? ""),
        touched: this.touchedCurves.has(d.key),
        live: d.output === void 0 ? void 0 : this.liveOutputs[d.output],
        flat: O0(i(d.grid.min), i(d.grid.max), i(d.grid.step), i(d.ofs))
      });
      return f`<h3>${d.key.endsWith("curve_cool") ? l("Cooling offset curve") : l("Heating offset curve")}</h3>
          <yaac-curve-editor .value=${h} .outside=${"hold"} .live=${typeof e == "number" ? e : void 0}
            .yRange=${[-3, 3]} .ySnap=${a ? 0.1 : void 0} .follow=${d.key.endsWith("curve_cool") ? "right" : "left"}
            @change=${(u) => this.set(d.key, u.detail.value)}></yaac-curve-editor>`;
    })}
      <div class="help">${r ? l("Shows the learned curves (x: outdoor temperature °C, y: offset K). An edit replaces the learned curve when applied.") : l("Shows the curve params; the learned curves are shown in online mode. An edit replaces the learned curve when applied.")}
        ${typeof e == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const s = this.wiredNow(), i = this.entry.input_defaults, o = Sv(this.raw, s, this.liveInputs, i, e), a = Ga(o, e), r = Gl(o, e), c = di(o.slice(0, 3).map((y) => y ?? 0)), d = e.channels.every((y) => s.has(y)), h = Vl.every((y) => s.has(y)), u = this.hexDraft ?? Wp(o) ?? "", p = this.hexDraft !== null && !Kl(this.hexDraft), m = (y, b = null) => {
      this.hexDraft = b, y && (this.raw = y);
    }, x = (y, b) => {
      const g = s.has(y), v = o[b], $ = g ? void 0 : t.get(y);
      return f`<div class="mix-row">
        <label for="mix-${y}" title=${y}>${de(this.entry, y)}</label>
        <input id="mix-${y}" type="range" min="0" max=${co(y, e)} step="1" class="ch-${y}" .value=${String(v ?? 0)} ?disabled=${g}
          aria-label=${de(this.entry, y)} @input=${(C) => m(ql(this.raw, s, y, Number(C.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${$ ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${de(this.entry, y)} ?disabled=${g}
          .value=${g ? v === null ? "" : String(v) : String(this.raw[y] ?? "")}
          placeholder=${g ? "–" : wt(i[y])} title=${g ? l("wired") : l("Default {value}", { value: wt(i[y]) })}
          @input=${(C) => m(_v(this.raw, s, y, C.target.value, e))} />
        <span class="help">${g ? v === null ? l("wired") : `${l("wired")} · ${l("live")}` : _}</span>
        ${$ ? f`<div class="err">${$}</div>` : _}
      </div>`;
    };
    return f`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${Up(a)}` : ""}
            title=${e.type === Zi ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${h} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(y) => m(Hd(this.raw, s, y.target.value))} />
          <input type="text" class="hex ${p ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${u} ?disabled=${h}
            @input=${(y) => {
      const b = y.target.value;
      m(Hd(this.raw, s, b), b);
    }}
            @change=${() => {
      p || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(x)}</div>
        <div class="help">${d ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((y) => s.has(y)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === Zi ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return ph(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", B0(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, s, i) {
    const o = t.map((a) => ({ ...a }));
    if (s === "name") o[e].name = i;
    else {
      const a = se(i);
      a !== null && (o[e][s] = a);
    }
    this.setWindows(o, s === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${s}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => se(t) === null || se(t) < 0) ? !0 : this.facadeWindows().some((t) => fh(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var m, x;
    const e = this.facadeWindows(), s = ph(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((y) => [y.key, y])), o = (y) => {
      const b = i.get(y);
      if (!b) return _;
      const g = t.get(y);
      return f`<div class="fac-field">
        <label title=${b.desc}>${y}${b.meta.unit ? f` <span class="unit">[${b.meta.unit}]</span>` : _}</label>
        ${this.renderInput(b, g)}
        ${g ? f`<div class="err">${g}</div>` : _}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = i.get("tilt_deg"), d = F0(this.raw), h = (y) => Number(d[y]) || 0, u = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${wt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${wt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${wt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), p = _a.some((y) => t.get(y));
    return f`<h3>${l("Balcony / facade")}</h3>
      ${a ? f`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(y) => this.set("facade_az", y.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? f`<div class="err">${r}</div>` : _}
          </div>` : _}
      ${c ? f`<div class="fac-az">
            <label for="fac-tilt">tilt_deg <span class="unit">[°]</span></label>
            <input id="fac-tilt" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${t.get("tilt_deg") ? "bad" : ""}
              .value=${String(this.raw.tilt_deg ?? "")} placeholder=${l("empty = vertical wall (90)")} @input=${(y) => this.set("tilt_deg", y.target.value)} />
            <div class="help">${c.desc}</div>
            ${t.get("tilt_deg") ? f`<div class="err">${t.get("tilt_deg")}</div>` : _}
          </div>` : _}
      <yaac-facade-view .geo=${d} .windows=${e} .lat=${((m = this.site) == null ? void 0 : m.lat) ?? null} .lon=${((x = this.site) == null ? void 0 : x.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${p}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${u.length ? u.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${_a.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, s)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const s = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (se(r) === null || se(r) < 0);
      return f`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${Zo(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(d) => this.typeWindowCell(t, i, a, d.target.value)} />`;
    };
    return f`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${ml.map((i) => f`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = fh(i);
      return f`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${ml.map((r) => s(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? f`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : _}`;
    })}
      </div>
      ${e ? f`<div class="err">${l("Not valid JSON or YAML")}</div>` : _}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, H0(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Basic / advanced -----------------------------------------------------------------
  /** The parameters: the basic ones (and those with a value), all of them with the Advanced switch on. */
  renderParams(t, e) {
    const s = t.map((r) => r.key), i = { isSet: this.setKeys() }, o = new Set(Qo(s, this.entry.meta, { ...i, showAdvanced: this.showAdvanced })), a = kr(s, this.entry.meta, i);
    return f`<h3>${l("Parameters")} ${this.renderAdvancedSwitch(s, a)}</h3>${t.filter((r) => o.has(r.key)).map((r) => this.renderField(r, e.get(r.key)))}`;
  }
  /** Keys that have a value of their own: stored in the plan or typed here (they show without the switch). */
  setKeys() {
    const t = this.rawFrom({});
    return (e) => Object.prototype.hasOwnProperty.call(this.block.params, e) || this.raw[e] !== void 0 && this.raw[e] !== t[e];
  }
  /** The switch between the basic and all parameters; nothing when none of ``keys`` is advanced. */
  renderAdvancedSwitch(t, e) {
    if (!t.some((i) => Nf(this.entry.meta[i]))) return _;
    const s = () => {
      this.showAdvanced = !this.showAdvanced, X0(this.showAdvanced);
    };
    return f`<button type="button" class="link adv-switch" aria-pressed=${this.showAdvanced ? "true" : "false"}
      title=${l("Advanced parameters are rarely needed; one with a value always shows.")} @click=${s}>${this.showAdvanced ? l("Basic only") : l("Advanced ({n})", { n: e })}</button>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[be] && (this.entry = mp(this.entry, { [be]: t }), this.fields = Xo(this.entry, { [be]: t }), this.raw = this.rawFrom({ [be]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = Yg(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const s = typeof e == "boolean" ? e ? l("1 (on)") : l("0 (off)") : wt(e);
    return l("from CFG / default: {value}", { value: s });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((a) => [a.key, a])), s = (a) => this.raw[a] !== "" && this.raw[a] !== void 0, i = sl(this.entry), o = { isSet: s };
    return f`<h3>${l("Settings (override)")} ${this.renderAdvancedSwitch(i, kr(i, this.entry.meta, o))}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${Jg(this.entry, this.cfgSchema).map(({ title: a, keys: r }) => {
      const c = Qo(r, this.entry.meta, { ...o, showAdvanced: this.showAdvanced });
      if (!c.length) return _;
      const d = c.filter(s);
      return f`<details class="grp cfg-group" ?open=${d.length > 0 || c.some((h) => t.get(h))}>
          <summary>${a || l("Settings")}${d.length ? f`<span class="dev-badge">${l("{n} changed", { n: d.length })}</span>` : _}
            <span class="sum">${d.join(", ")}</span></summary>
          ${c.map((h) => e.get(h)).filter((h) => !!h).map((h) => this.renderField(h, t.get(h.key)))}
        </details>`;
    })}`;
  }
  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  renderCfg(t) {
    var u, p;
    const e = this.entry, s = this.currentParams(), i = String(this.raw[ks] ?? ""), o = String(this.raw[be] ?? ""), a = new Map(this.currentFields().map((m) => [m.key, m])), r = ((u = e.meta[be]) == null ? void 0 : u.options) ?? [], c = ((p = e.meta[ks]) == null ? void 0 : p.options) ?? [""], d = Rl(e, { [be]: o }), h = G0(d, i);
    return f`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(be) ? "bad" : ""} @change=${(m) => this.changeKind(m.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((m) => f`<option value=${m} ?selected=${m === o}>${qg(e, m)}</option>`)}
        </select>
      </div>
      ${d ? f`<div class="help">${d.texts.text}</div>` : f`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? f`<div class="cfg-preset">
            <label for="cfg-preset">${(d == null ? void 0 : d.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(m) => this.set(ks, m.target.value)}>
              ${c.map((m) => f`<option value=${m} ?selected=${m === i}>${Gg(e, m)}</option>`)}
            </select>
          </div>` : _}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${this.renderCfgSwitch(e, s, h)}
      ${xd(e).map(({ title: m, keys: x }) => {
      const y = Qo(x, e.meta, { showAdvanced: this.showAdvanced, simple: h, isSet: (g) => Go(e, s, g) === "set" });
      if (!y.length) return _;
      const b = Zg(e, s, x);
      return f`<details class="grp cfg-group" ?open=${y.some((g) => t.get(g))}>
          <summary>${m}${b.length ? f`<span class="dev-badge">${l("{n} changed", { n: b.length })}</span>` : _}
            <span class="sum">${b.join(", ")}</span></summary>
          <div class="cfg-grid">${y.map((g) => this.renderCfgField(a.get(g), t.get(g), Go(e, s, g)))}</div>
        </details>`;
    })}`;
  }
  /** The Advanced switch of a Settings block (all keys of all groups; simple mode narrows the basic list). */
  renderCfgSwitch(t, e, s) {
    const i = xd(t).flatMap((r) => r.keys), o = kr(i, t.meta, { simple: s, isSet: (r) => Go(t, e, r) === "set" }), a = s ? f`<span class="help">${l("Simple mode: only the essential settings show.")}</span> ` : _;
    return o > 0 || this.showAdvanced ? f`<div class="cfg-preset">${a}${this.renderAdvancedSwitch(i, o)}</div>` : _;
  }
  renderCfgField(t, e, s) {
    const i = t.meta.unit ? f` <span class="unit">[${t.meta.unit}]</span>` : _, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? f`<input id=${o} type="checkbox" .checked=${!!a} @change=${(d) => this.set(t.key, d.target.checked)} />` : f`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : wt(t.default)}
            @input=${(d) => this.set(t.key, d.target.value)} @change=${(d) => this.commitDuration(t, d)} />`, c = s === "set" ? l("Changed here") : s === "preset" ? l("Changed by the preset") : l("Default");
    return f`<div class="cfg-field ${s ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? f`<div class="err">${e}</div>` : _}
      ${t.desc ? f`<div class="help">${t.desc}</div>` : _}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? t0(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: h, r: u }) => [h.key, u.ok ? void 0 : u.error])), i = new Set(sl(t)), o = this.fields.filter((h) => !h.input && !i.has(h.key) && Ep(h, this.raw)), a = this.fields.filter((h) => h.input), r = this.idProblem(), c = this.wiredNow(), d = !!r || this.codeProblems() || t.type === Kn && this.facadeProblems() || e.some(({ f: h, r: u }) => !u.ok && !(h.input && c.has(h.key)));
    return f`
      <div class="card ${t.code || t.type === Kn || t.type === zs || t.type === "INTERP" || Yo(t).length ? "wide" : ""} ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? "xwide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          ${Fi(t.type) ? f`<button class="ghost-btn" title=${l("Documentation of this block (opens a new tab)")} @click=${() => vf(t.type)}>?</button>` : _}
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>${Fi(t.type) ? "ⓘ" : "?"}</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : f`<div class="body">
          ${t.desc ? (t.type === Kn || t.type === zs) && !this.descOpen ? f`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : f`<p class="desc">${t.desc}</p>` : _}
          ${r ? f`<p class="err">${r}</p>` : _}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? f`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : _}
          ${this.warning() ? f`<p class="warn">${this.warning()}</p>` : _}
          ${t.code ? this.renderCode() : _}
          ${t.type === "INTERP" ? this.renderCurve() : _}
          ${t.type === "CALENDAR" ? this.renderCalendar() : _}
          ${t.type === rl ? this.renderBlinds() : _}
          ${t.type === td ? this.renderScenes() : _}
          ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? this.renderCentral() : _}
          ${Yo(t).length ? this.renderLearnCurves() : _}
          ${o.length && t.type !== Kn && t.type !== zs ? this.renderParams(o, s) : _}
          ${t.type === Kn ? this.renderFacade(s) : _}
          ${t.type === zs ? this.renderCfg(s) : _}
          ${i.size ? this.renderSettings(s) : _}
          ${Ks(t.type) ? this.renderMixer(s, Ks(t.type)) : _}
          ${a.length && !Ks(t.type) ? f`<h3>${l("Constants at inputs")}</h3>${a.map((h) => this.renderField(h, s.get(h.key)))}` : _}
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
            <button type="button" title=${l("Undo (Ctrl+Z)")} aria-label=${l("Undo (Ctrl+Z)")} ?disabled=${!$f(this.tracker.history)} @click=${() => this.doHistory("undo")}>↶</button>
            <button type="button" title=${l("Redo (Ctrl+Y)")} aria-label=${l("Redo (Ctrl+Y)")} ?disabled=${!wf(this.tracker.history)} @click=${() => this.doHistory("redo")}>↷</button>
          </span>
          ${this.typeActions && t.type === "FRAME" ? f`<button @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : _}
          ${this.typeActions && ue(t.type) ? f`<button @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : _}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${d} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : _}
      </div>
      ${this.sceneWin ? this.renderSceneWindow() : _}`;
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
    if (!t) return f`<div class="bh-txt ${e}"></div>`;
    const s = e === "in" ? this.liveInputs[t.name] : void 0;
    return f`<div class="bh-txt ${e}">
      <div class="bh-name"><span class="bh-dir">${e === "in" ? l("Input") : l("Output")}</span><b>${t.label}</b> <span class="bh-type t-${t.type} ${t.bundle ? "bundle" : ""}">${t.bundle ? l("DATA bundle") : t.type}</span>
        ${t.wired ? f`<span class="bh-val">${l("wired")}${typeof s == "number" ? ` · ${wt(s)}` : ""}</span>` : e === "in" ? f`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : _}</div>
      ${t.desc ? f`<div class="help">${t.desc}</div>` : _}</div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), s = t.code ? ma(t, { ports: Fn(this.ports) }) : t, i = I0(s, e, this.wiredNow()), o = L0(i), a = o.length, r = [...i.inputs, ...i.outputs].some((c) => c.label.length > 14);
    return f`<div class="body bh ${r ? "bh-list" : ""}">
      ${t.desc ? f`<p class="desc">${t.desc}</p>` : _}
      ${a ? f`<div class="bh-cols"><h3 class="in">${i.inputs.length ? l("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${i.outputs.length ? l("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${t.color}">
            ${o.map(([c, d], h) => f`
              ${this.renderHelpPort(c, "in")}
              <div class="bh-pin in ${c ? `t-${c.type}` : "none"} ${c != null && c.bundle ? "bundle" : ""} ${c != null && c.wired ? "wired" : ""}"></div>
              <div class="bh-body ${h === 0 ? "top" : ""} ${h === a - 1 ? "bottom" : ""}">
                <span class="pn">${(c == null ? void 0 : c.label) ?? ""}</span>
                ${h === 0 ? f`<span class="bh-sym" style="background:${t.color}">${t.symbol}</span>` : f`<span></span>`}
                <span class="pn r">${(d == null ? void 0 : d.label) ?? ""}</span></div>
              <div class="bh-pin out ${d ? `t-${d.type}` : "none"} ${d != null && d.bundle ? "bundle" : ""}"></div>
              ${this.renderHelpPort(d, "out")}`)}
          </div>` : _}
      ${i.params.length ? f`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${i.params.map((c) => f`<div class="bh-param">
              <div class="bh-name"><b>${c.key}</b>${c.unit ? f` <span class="unit">[${c.unit}]</span>` : _}</div>
              <div><span class="bh-val ${c.changed ? "set" : ""}">= ${c.value || "—"}</span>
                ${c.changed ? f`<span class="help"> · ${l("Default {value}", { value: c.def || "—" })}</span>` : _}
                <div class="help">${c.desc || l("No description")}</div></div></div>`)}
          </div>` : _}
      <p class="help">${l("Highlighted values differ from the default. Inputs without a wire use their constant.")}</p>
      ${Fi(t.type) ? f`<p class="help"><a href=${bf(t.type) ?? ""} target="_blank" rel="noopener">${l("Full documentation of this block")} ↗</a></p>` : _}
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
    return Md(t, e).size || pr(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : ol(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = wp(this.code, Fn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const s = ib(this.ports, t, e);
    s !== this.ports && (this.ports = s, this.code = vb(this.code, Fn(s), t, s[t][s[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const s = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !s || !i || s === i || pr(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = yb(this.code, s, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, s) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (s.name !== void 0 && s.name !== i.name || s.type && s.type !== i.type)) {
      const o = { ...this.raw };
      (!s.type || s.type === i.type) && (o[s.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(ab(this.ports, t, e, s));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: Fn(this.ports), limits: qo(this.entry.code, this.limitValues()) };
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
    const o = this.entry.code, a = this.ports[t], r = (u) => this.changePort(t, s, u), c = t === "in" && e.invalid === "default", d = (u) => {
      const p = db(e.type, u);
      r({ default: p.ok ? p.value : u });
    };
    return f`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(u) => r({ name: u.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, s)} />
      <select aria-label=${l("Type")} .value=${fr(e)} @change=${(u) => r(lb(u.target.value))}>
        ${o.types.map((u) => f`<option value=${u} ?selected=${u === fr(e)}>${u}</option>`)}
        ${o.types.includes("DATA") ? f`<option value=${ya} ?selected=${fr(e) === ya} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : _}
      </select>
      ${t === "in" ? f`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(u) => r({ invalid: u.target.value })}>
            ${o.invalid.map((u) => {
      var p;
      return f`<option value=${u} ?selected=${u === (e.invalid ?? "skip")}>${((p = Mr[u]) == null ? void 0 : p.call(Mr)) ?? u}</option>`;
    })}
          </select>` : _}
      ${c ? f`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${hb(e.type, e.default)}
            @change=${(u) => d(u.target.value)} />` : _}
      <button type="button" title=${l("Move up")} ?disabled=${s === 0} @click=${() => this.setPorts(kd(this.ports, t, s, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${s === a.length - 1} @click=${() => this.setPorts(kd(this.ports, t, s, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(ob(this.ports, t, s))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(u) => r({ desc: u.target.value })} />
      ${i ? f`<div class="err">${((h = Sr[i]) == null ? void 0 : h.call(Sr)) ?? i}</div>` : _}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, s = this.limitValues().ports || e.limits.ports, i = pr(this.ports, e.reserved), o = this.ports[t];
    return f`<h3>${t === "in" ? l("Inputs") : l("Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > s ? f`<div class="err">${l("At most {n}", { n: s })}</div>` : _}
      <button type="button" class="port-add" ?disabled=${o.length >= s} @click=${() => this.addPortTo(t, s)}>
        + ${t === "in" ? l("Input") : l("Output")}</button>
      ${o.length === s ? f`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n: s })}</div>` : _}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), s = Md(t, e), i = Object.keys(qo(t, e)).length;
    return f`<details class="limits" ?open=${i > 0 || s.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = s.get(o);
      return f`<div class="row">
          <label>${((r = Un[o]) == null ? void 0 : r.call(Un)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? f`<div class="err">${this.limitProblemText(o, a)}</div>` : _}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${jl(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, s = this.limitValues(), i = ol(this.code), o = fb(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return f`
      ${e && !e.code ? f`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : _}
      ${e != null && e.imports ? f`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : _}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${i > (s.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: i, max: s.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? f`<span class="ok">${l("No problems found")}</span>` : _}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? f`<ul class="code-errors">${o.map(
      (r) => f`<li class="err">${r.line ? f`<a href="#" @click=${(c) => {
        var d;
        c.preventDefault(), (d = a()) == null || d.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${ce(r.text)}` : ce(r.text)}</li>`
    )}</ul>` : _}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = il(t, this.limitValues()), s = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = Un[i]) == null ? void 0 : a.call(Un)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
    });
    return f`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${s.map((i) => f`<li>${i}</li>`)}</ul>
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
    (t = this.renderRoot.querySelector(".card")) == null || t.focus(), this.openScenes && this.entry.type === td && (this.sceneWin = !0);
  }
};
Sc.styles = [an, R0];
let at = Sc;
dt([
  R({ attribute: !1 })
], at.prototype, "block");
dt([
  R({ attribute: !1 })
], at.prototype, "entry");
dt([
  R({ attribute: !1 })
], at.prototype, "wired");
dt([
  R({ attribute: !1 })
], at.prototype, "refNames");
dt([
  R({ attribute: !1 })
], at.prototype, "states");
dt([
  R({ attribute: !1 })
], at.prototype, "baseUrl");
dt([
  R({ attribute: !1 })
], at.prototype, "idError");
dt([
  R({ attribute: !1 })
], at.prototype, "liveInputs");
dt([
  R({ attribute: !1 })
], at.prototype, "liveOutputs");
dt([
  R({ type: Boolean })
], at.prototype, "typeActions");
dt([
  R({ type: Boolean })
], at.prototype, "typeSheet");
dt([
  R({ attribute: !1 })
], at.prototype, "codePolicy");
dt([
  R({ attribute: !1 })
], at.prototype, "codeCheck");
dt([
  R({ attribute: !1 })
], at.prototype, "site");
dt([
  R({ attribute: !1 })
], at.prototype, "cfgSchema");
dt([
  R()
], at.prototype, "planId");
dt([
  R({ attribute: !1 })
], at.prototype, "centralLoad");
dt([
  R({ attribute: !1 })
], at.prototype, "planLoad");
dt([
  R({ attribute: !1 })
], at.prototype, "sceneClearLearned");
dt([
  R({ attribute: !1 })
], at.prototype, "scenePreview");
dt([
  R({ attribute: !1 })
], at.prototype, "regGet");
dt([
  R({ type: Boolean })
], at.prototype, "liveMode");
dt([
  R({ type: Boolean })
], at.prototype, "openScenes");
dt([
  P()
], at.prototype, "sceneWin");
dt([
  R({ attribute: !1 })
], at.prototype, "calendarApi");
dt([
  R({ attribute: !1 })
], at.prototype, "quickTitles");
dt([
  P()
], at.prototype, "code");
dt([
  P()
], at.prototype, "ports");
dt([
  P()
], at.prototype, "limits");
dt([
  P()
], at.prototype, "checkErrors");
dt([
  P()
], at.prototype, "checking");
dt([
  P()
], at.prototype, "confirmLimits");
dt([
  P()
], at.prototype, "raw");
dt([
  P()
], at.prototype, "touchedCurves");
dt([
  P()
], at.prototype, "comment");
dt([
  P()
], at.prototype, "blockId");
dt([
  P()
], at.prototype, "expose");
dt([
  P()
], at.prototype, "hand");
dt([
  P()
], at.prototype, "retain");
dt([
  P()
], at.prototype, "tp");
dt([
  P()
], at.prototype, "hexDraft");
dt([
  P()
], at.prototype, "copied");
dt([
  P()
], at.prototype, "help");
dt([
  P()
], at.prototype, "winDraft");
dt([
  P()
], at.prototype, "descOpen");
dt([
  P()
], at.prototype, "showAdvanced");
dt([
  P()
], at.prototype, "tick");
$t("yaac-block-dialog", at);
var Y0 = Object.defineProperty, Ls = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Y0(t, e, i), i;
};
const _c = class _c extends ts {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(he(this.plan).map((t) => [t.id, xs(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: se(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Cd(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Cd(this.values), e = (s) => (i) => s(i.target.value);
    return f`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? f`<div class="err">${t.name}</div>` : _}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(Ss)} .value=${this.group} .options=${this.groups}
              @change=${(s) => this.group = s.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? f`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? f`<div class="err">${t.cycle_ms}</div>` : _}</div></div>` : _}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${he(this.plan).map(
      (s) => f`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[s.id] !== !1}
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
_c.styles = an;
let Le = _c;
Ls([
  R({ attribute: !1 })
], Le.prototype, "plan");
Ls([
  R({ type: Boolean })
], Le.prototype, "saved");
Ls([
  P()
], Le.prototype, "name");
Ls([
  P()
], Le.prototype, "mode");
Ls([
  P()
], Le.prototype, "cycle");
Ls([
  P()
], Le.prototype, "enabled");
Ls([
  P()
], Le.prototype, "group");
Ls([
  P()
], Le.prototype, "sheetsOn");
Ls([
  R({ attribute: !1 })
], Le.prototype, "groups");
$t("yaac-plan-dialog", Le);
var Z0 = Object.defineProperty, uo = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Z0(t, e, i), i;
};
const Ec = class Ec extends ts {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Li)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(Li(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(Li(t)) : s.delete(Li(t)), this.picked = s;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return f`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => f`<label class="check"><input type="checkbox" .checked=${this.picked.has(Li(t))}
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
Ec.styles = an;
let tn = Ec;
uo([
  R()
], tn.prototype, "from");
uo([
  R()
], tn.prototype, "to");
uo([
  R()
], tn.prototype, "planId");
uo([
  R({ attribute: !1 })
], tn.prototype, "links");
uo([
  P()
], tn.prototype, "picked");
const Li = (n) => `${n.plan_id}/${n.block_id}`;
$t("yaac-ref-rename-dialog", tn);
var Q0 = Object.defineProperty, Ya = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Q0(t, e, i), i;
};
const No = 140, Po = 30, Oc = class Oc extends ts {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = Ux(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = nh(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, s = e.kind ? pf(e.kind, t.type, e.raw) : null, i = (s == null ? void 0 : s.errors) ?? {}, o = s && !Object.keys(i).length ? Rx(s.spec, t.type, br(s.spec)) : null;
    return f`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? f`<svg width=${No} height=${Po} viewBox="0 0 ${No} ${Po}" role="img"
              aria-label=${l("Preview over {span}", { span: vn(br(s.spec)) })}>
              <title>${l("Preview over {span}", { span: vn(br(s.spec)) })}</title>
              ${D`<rect width=${No} height=${Po} rx="4"></rect><path d=${jx(o, No, Po)}></path>`}</svg>` : _}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, Vx(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${Xa(t.type).map((a) => f`<option value=${a} ?selected=${e.kind === a}>${uf(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? f`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = Ax(a), d = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return f`<label class="field">
                <span>${Nx(a)}${c ? f` <span class="hint">[${c}]</span>` : _}</span>
                ${typeof r == "boolean" ? f`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(h) => this.setField(t.id, a, h.target.checked)} />${r ? l("on") : l("off")}</span>` : f`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(h) => this.setField(t.id, a, h.target.value)} />`}
                ${i[a] ? f`<span class="err">${i[a]}</span>` : f`<span class="hint">${Number.isFinite(d) && d >= 60 ? vn(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : _}
    </div>`;
  }
  render() {
    const t = Object.keys(nh(this.inputs, this.rows).errors).length > 0;
    return f`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((e) => this.renderInput(e)) : f`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${t} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
Oc.styles = [
  an,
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
let En = Oc;
Ya([
  R({ attribute: !1 })
], En.prototype, "inputs");
Ya([
  R({ attribute: !1 })
], En.prototype, "signals");
Ya([
  R()
], En.prototype, "mode");
Ya([
  P()
], En.prototype, "rows");
$t("yaac-signal-dialog", En);
const bh = 50;
function qn(n) {
  var e;
  const t = (e = n.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((s) => s && typeof s.name == "string") : [];
}
function tw(n, t, e) {
  const s = { name: t, overrides: structuredClone(e) }, i = n.findIndex((o) => o.name === t);
  return i < 0 ? [...n, s] : n.map((o, a) => a === i ? s : o);
}
function ew(n, t) {
  return n.filter((e) => e.name !== t);
}
function sw(n) {
  const t = new Set(n.map((s) => s.name));
  let e = n.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function vh(n, t) {
  return t.trim() ? !n.some((e) => e.name === t) && n.length >= bh ? l("At most {n} scenarios per plan", { n: bh }) : "" : l("Enter a name");
}
function Lf(n) {
  const t = n.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...n.overrides.map((s) => Number(s.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: vn(e) });
}
function nw(n) {
  return n.overrides.map((t) => `+${vn(t.dt)}  ${xh[t.kind] ? l(xh[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const xh = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function _r(n, t) {
  return t && qn(n).some((e) => e.name === t) ? t : "";
}
class iw {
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
var ow = Object.defineProperty, sc = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && ow(t, e, i), i;
};
const Tc = class Tc extends ts {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = sw(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || vh(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = vh(this.scenarios, t), s = this.scenarios.some((i) => i.name === t);
    return f`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(i) => i.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? f`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(i) => this.name = i.target.value}
                    @keydown=${(i) => {
      i.key === "Enter" && (i.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${s ? l("Replace") : l("Save")}</button>
                </div>
                ${e ? f`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : f`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (i) => f`<div class="item" title=${nw(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${Lf(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : f`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Tc.styles = [
  an,
  It`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let pi = Tc;
sc([
  R({ attribute: !1 })
], pi.prototype, "scenarios");
sc([
  R({ type: Boolean })
], pi.prototype, "canSave");
sc([
  P()
], pi.prototype, "name");
$t("yaac-scenario-dialog", pi);
function rs(n) {
  return Array.isArray(n) ? `[${n.map(rs).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${rs(n[t])}`).join(",")}}` : JSON.stringify(n);
}
const $h = /* @__PURE__ */ new Set(["x", "y", "sheet"]), aw = ["name", "group", "mode", "cycle_ms", "sheets"];
function wh(n, t) {
  return Object.fromEntries(Object.entries(n).filter(([e]) => !t.has(e)));
}
const kh = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}${n.delay ? "~" : ""}`;
function rw(n, t) {
  const e = new Map(n.blocks.map((b) => [b.id, b])), s = new Map(t.blocks.map((b) => [b.id, b])), i = [...s.keys()].filter((b) => !e.has(b)), o = [...e.keys()].filter((b) => !s.has(b)), a = [], r = [];
  for (const [b, g] of e) {
    const v = s.get(b);
    v && (rs(wh(g, $h)) !== rs(wh(v, $h)) ? a.push(b) : rs(g) !== rs(v) && r.push(b));
  }
  const c = new Map(n.wires.map((b) => [kh(b), b])), d = new Map(t.wires.map((b) => [kh(b), b])), h = [...d.keys()].filter((b) => !c.has(b)).length, u = [...c.keys()].filter((b) => !d.has(b)).length, p = [...c].filter(([b, g]) => d.has(b) && rs(g) !== rs(d.get(b))).length, m = aw.filter((b) => rs(n[b] ?? (b === "group" ? "" : null)) !== rs(t[b] ?? (b === "group" ? "" : null))), x = i.length + o.length + a.length + h + u + m.length, y = r.length + p;
  return {
    blocksAdded: i,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: h,
    wiresRemoved: u,
    wiresRerouted: p,
    settings: m,
    layoutOnly: !x && y > 0,
    same: !x && !y
  };
}
function lw(n) {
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
function cw(n) {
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
function dw(n) {
  return n < 1e3 ? `${n} B` : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)} kB` : `${(n / 1e6).toFixed(1)} MB`;
}
var hw = Object.defineProperty, bi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && hw(t, e, i), i;
};
function Oa(n) {
  return n ? new Date(n * 1e3).toLocaleString(ym(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const Cc = class Cc extends ts {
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
    const e = cw(t.kind);
    return f`${e || "—"}${t.restored_from !== void 0 ? f` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : _}
      ${t.note ? f`<div class="note">${t.note}</div>` : _}`;
  }
  row(t) {
    return f`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Oa(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${dw(t.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", t.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", t.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const t = this.data, e = t == null ? void 0 : t.current;
    return f`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? f`<div class="err">${this.error}</div>` : t ? f`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${e ? f`<tr class="cur"><td class="num">${e.rev}</td><td>${Oa(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : _}
                    ${t.revisions.map((s) => this.row(s))}
                  </tbody>
                </table>
                ${t.revisions.length ? _ : f`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : f`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Cc.styles = [
  an,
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
let As = Cc;
bi([
  R({ attribute: !1 })
], As.prototype, "api");
bi([
  R()
], As.prototype, "planId");
bi([
  R()
], As.prototype, "planName");
bi([
  R({ type: Number })
], As.prototype, "viewing");
bi([
  P()
], As.prototype, "data");
bi([
  P()
], As.prototype, "error");
$t("yaac-history-dialog", As);
function Za(n, t) {
  const e = n.filter((i) => i.type === Lt).map((i) => ({ id: i.id, r: ne(i, et(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), s = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = ne(i, et(t, i)), a = e.find((r) => r.id !== i.id && Pl(r.r, o));
    a && s.set(i.id, a.id);
  }
  return s;
}
function ri(n, t, e) {
  const s = [...e].map((o) => n.find((a) => a.id === o && a.type === Lt)).filter((o) => !!o).map((o) => ({ id: o.id, r: ne(o, et(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of n) {
    const a = ne(o, et(t, o));
    s.some((r) => r.id !== o.id && Pl(r.r, a)) && i.add(o.id);
  }
  return i;
}
const Di = (n) => n.type === Lt && n.params.collapsed === !0;
function If(n, t, e, s) {
  return {
    type: `${Lt}:${n.id}`,
    category: "area",
    symbol: "",
    color: uw,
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
const uw = "#78909c", Mh = (n) => (n.comment ?? "").split(/\r?\n/)[0].trim();
function Sh(n, t, e, s) {
  return t.filter((i) => s.test(i.type) && e.get(i.id) === n.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const Xn = (n, t, e) => `${n}|${t}|${e}`;
function pw(n, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = n.filter(Di);
  if (!s.length) return e;
  e.hidden = ri(n, t, s.map((o) => o.id));
  const i = Za(n, t);
  for (const o of s) {
    if (e.hidden.has(o.id)) continue;
    const a = Sh(o, n, i, Xs), r = Sh(o, n, i, Js), c = (v) => String(v.params.name ?? "") || v.id, d = (v) => Math.max(0, ...v.map(($) => c($).length)), h = ni(o.params), u = Math.max(h.w, Xr + 40, Et((d(a) + d(r)) * 7 + 40, L), Et(Mh(o).length * 7 + 50, L)), p = Oe + Math.max(a.length, r.length, 1) * Wt, m = (v) => Oe + v * Wt + Wt / 2, x = [
      ...a.map((v, $) => ({ name: v.id, dir: "in", x: 0, y: m($) })),
      ...r.map((v, $) => ({ name: v.id, dir: "out", x: u, y: m($) }))
    ], y = Object.fromEntries([...a, ...r].map((v) => [v.id, c(v)])), b = (v) => {
      var $;
      return (($ = et(t, v)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, g = If(
      o,
      a.map((v) => ({ name: v.id, type: b(v) })),
      r.map((v) => ({ name: v.id, type: b(v) })),
      { w: u, h: p, ports: x, labels: y, collapsed: !0, area: h }
    );
    g.symbol = Mh(o), e.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const v of a)
      e.shown.set(Xn(v.id, "IN", "in"), { id: o.id, port: v.id }), e.real.set(Xn(o.id, v.id, "in"), { id: v.id, port: "IN" });
    for (const v of r)
      e.shown.set(Xn(v.id, "OUT", "out"), { id: o.id, port: v.id }), e.real.set(Xn(o.id, v.id, "out"), { id: v.id, port: "OUT" });
  }
  return e;
}
function fw(n, t, e, s) {
  const i = (c, d) => e.filter((h) => c.test(h.type)).flatMap((h) => {
    const u = Bt(h, et(s, h)).find((p) => p.dir === d);
    return u ? [{ name: h.id, dir: d, x: d === "in" ? 0 : t.width, y: u.y - n.y, type: et(s, h).inputs.IN }] : [];
  }).sort((h, u) => h.y - u.y), o = i(Xs, "in"), a = i(Js, "out"), r = If(n, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: d, x: h, y: u }) => ({ name: c, dir: d, x: h, y: u }))
  });
  return { block: { id: n.id, type: r.type, x: n.x, y: n.y, params: {} }, entry: r };
}
const mw = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/, Rf = /^[A-Za-z0-9_]+$/, _h = 2 * L, jf = (n) => Xs.test(n.type) || Js.test(n.type), yl = (n, t) => n.y - t.y || n.x - t.x;
function Eh(n, t) {
  const e = n.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let i = 2;
  for (; s.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function Df(n, t, e, s) {
  const i = [];
  for (const o of n)
    mw.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !s.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !s.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, d) => c && a.indexOf(c) !== d))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function Oh(n, t, e) {
  const s = structuredClone(n);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function yw(n, t, e) {
  const s = structuredClone(n);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function Th(n, t, e) {
  var v;
  const s = n.block(t);
  if ((s == null ? void 0 : s.type) !== Lt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = n.plan.blocks, o = ri(i, n.catalog, [t]), a = Za(i, n.catalog), r = i.filter(($) => a.get($.id) === t && jf($)), c = r.filter(($) => Xs.test($.type)).sort(yl), d = r.filter(($) => Js.test($.type)).sort(yl), h = new Set(r.map(($) => $.id)), u = i.filter(($) => o.has($.id)), p = Df(u, c, d, h), m = new Set(c.map(($) => $.id)), x = new Set(d.map(($) => $.id));
  for (const $ of n.plan.wires) {
    const C = o.has($.from[0]), w = o.has($.to[0]);
    C !== w && (w && !(m.has($.to[0]) && $.to[1] === "IN") && p.push(l("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), C && !(x.has($.from[0]) && $.from[1] === "OUT") && p.push(l("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || p.push(l("Name missing")), Rf.test(e.id) || p.push(l("Id: only letters, digits and _"));
  const y = _h - Math.round(s.x / L) * L, b = _h - Math.round(s.y / L) * L;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((v = e.desc) == null ? void 0 : v.trim()) ?? "",
    rev: 0,
    inputs: c.map(($) => $.id),
    outputs: d.map(($) => $.id),
    blocks: [Oh(s, y, b), ...u.map(($) => Oh($, y, b))],
    wires: n.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => yw($, y, b))
  }, problems: p };
}
function gw(n, t, e) {
  var m, x, y, b;
  const s = n.block(t), i = ri(n.plan.blocks, n.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = n.newId(Ys(e.id)), r = { id: a, type: Ys(e.id), x: s.x, y: s.y, params: {} }, c = [];
  for (const g of e.inputs) (x = (m = n.block(g)) == null ? void 0 : m.neg) != null && x.includes("IN") && c.push(g);
  c.length && (r.neg = c);
  for (const g of e.outputs) {
    const v = n.block(g);
    (y = v == null ? void 0 : v.expose) != null && y.OUT && ((r.expose ?? (r.expose = {}))[g] = structuredClone(v.expose.OUT)), (b = v == null ? void 0 : v.hand) != null && b.OUT && ((r.hand ?? (r.hand = {}))[g] = structuredClone(v.hand.OUT));
  }
  s.sheet && (r.sheet = s.sheet);
  const d = new Set(e.inputs), h = new Set(e.outputs), u = [];
  for (const g of n.plan.wires) {
    const v = o.has(g.from[0]), $ = o.has(g.to[0]);
    v !== $ && ($ && d.has(g.to[0]) && u.push({ from: g.from, to: [a, g.to[0]], ...g.delay ? { delay: !0 } : {} }), v && h.has(g.from[0]) && u.push({ from: [a, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const p = n.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new qe([new Hl(p), new ci([r], u)], l("Replace area with block")), id: a };
}
const bw = (n) => `${on}${n}`;
function zf(n) {
  const t = qu(bw(n.id), n.name);
  return t.rev = n.rev, t.blocks = structuredClone(n.blocks), t.wires = structuredClone(n.wires), t;
}
function vw(n, t, e) {
  const s = zf(n), i = /* @__PURE__ */ new Set();
  for (const o of s.blocks)
    n.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: s, fed: i };
}
function xw(n, t, e) {
  const s = n.blocks.map((x) => {
    const y = structuredClone(x);
    return delete y.sheet, y;
  }), i = Za(s, t), o = s.filter((x) => x.type === Lt && !i.has(x.id)), a = o.length === 1 ? o[0].id : void 0, r = s.filter((x) => jf(x) && (!i.has(x.id) || i.get(x.id) === a)), c = (x, y) => {
    const b = new Set(y.map((v) => v.id)), g = x.filter((v) => b.has(v));
    return [...g, ...y.filter((v) => !g.includes(v.id)).sort(yl).map((v) => v.id)];
  }, d = r.filter((x) => Xs.test(x.type)), h = r.filter((x) => Js.test(x.type)), u = new Set(r.map((x) => x.id)), p = Df(s, d, h, u);
  s.some((x) => x.type === Ys(e.id)) && p.push(l("A block type cannot contain itself"));
  for (const x of s)
    u.has(x.id) && (delete x.expose, delete x.hand);
  return { type: {
    id: e.id,
    name: n.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, d),
    outputs: c(e.outputs, h),
    blocks: s,
    wires: structuredClone(n.wires)
  }, problems: p };
}
function $w(n, t) {
  return [
    ...Object.entries(n.plans).map(([s, i]) => `• ${l("Plan")} ${t(s)}: ${i[0] ?? ""}`),
    ...Object.entries(n.types).map(([s, i]) => `• ${l("Block type")} ${s}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var ww = Object.defineProperty, ss = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && ww(t, e, i), i;
};
const Ac = class Ac extends ts {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Eh(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Rf.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    return f`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${i} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${i}</h2>${s ? _ : f`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Eh(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${s ? f`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? f`<div class="err">${t}</div>` : f`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : _}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${s ? f`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? f`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : _}
          ${e.length ? f`<div class="err">${e.map((o) => f`<div>• ${o}</div>`)}</div>` : _}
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
Ac.styles = an;
let we = Ac;
ss([
  R()
], we.prototype, "mode");
ss([
  R()
], we.prototype, "typeId");
ss([
  R()
], we.prototype, "typeName");
ss([
  R()
], we.prototype, "desc");
ss([
  R({ attribute: !1 })
], we.prototype, "taken");
ss([
  R({ attribute: !1 })
], we.prototype, "problems");
ss([
  R({ attribute: !1 })
], we.prototype, "usedBy");
ss([
  P()
], we.prototype, "name");
ss([
  P()
], we.prototype, "newId");
ss([
  P()
], we.prototype, "text");
ss([
  P()
], we.prototype, "replace");
$t("yaac-type-dialog", we);
function Bf(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function kw(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Dl(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Ch(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(gp).filter((d) => n.catalog.has(d.type)).map((d) => {
    const h = n.newId(d.type, i);
    return i.add(h), o.set(d.id, h), { ...structuredClone(d), id: h, x: d.x + e, y: d.y + s };
  }), r = t.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] }));
  Wb(a);
  const c = new ci(a, r);
  return c.label = l("Paste"), c;
}
function Mw(n, t, e, s) {
  const i = Bf(n, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function Sw(n, t) {
  const e = `snip_${n.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let i = e;
  for (let o = 2; s.has(i); o++) i = `${e}_${o}`;
  return i;
}
function _w(n) {
  const t = n.length;
  return t >= 4 && n[t - 2].x === n[t - 3].x && n[t - 2].y !== n[t - 3].y ? n[t - 3].y : n[t - 1].y;
}
function nc(n, t = {}) {
  if (!(n != null && n.commutative)) return [];
  const e = ke(n, t), s = n.commutative.filter((i) => i in e);
  return s.length >= 2 ? s : [];
}
function Ah(n, t, e, s) {
  var a, r;
  const i = new Map(n.map((c) => [c.id, Bt({ ...c, ...s == null ? void 0 : s.get(c.id) }, et(e.catalog, c))])), o = [];
  for (const c of t) {
    const d = (a = i.get(c.from[0])) == null ? void 0 : a.find((u) => u.dir === "out" && u.name === c.from[1]), h = (r = i.get(c.to[0])) == null ? void 0 : r.find((u) => u.dir === "in" && u.name === c.to[1]);
    d && h && o.push({ to: c.to, a: d, b: h });
  }
  return o;
}
function Ta(n, t, e, s = "source") {
  const i = /* @__PURE__ */ new Map();
  for (const a of e) (i.get(a.to[0]) ?? i.set(a.to[0], []).get(a.to[0])).push(a);
  const o = [];
  for (const a of n) {
    const r = i.get(a.id);
    if (!r || r.length < 2) continue;
    const c = nc(et(t.catalog, a), a.params);
    if (!c.length || c.some((p) => a.tparams && p in a.tparams)) continue;
    const d = [];
    for (const p of c) {
      const m = r.filter((x) => x.to[1] === p);
      m.length === 1 && Qr(m[0].a, m[0].b) && d.push({ port: p, y: s === "approach" ? m[0].via ?? m[0].a.y : m[0].a.y, s: m[0].a.y, i: d.length });
    }
    const h = [...d].sort((p, m) => p.y - m.y || p.s - m.s || p.i - m.i), u = {};
    h.forEach((p, m) => {
      p.port !== d[m].port && (u[p.port] = d[m].port);
    }), Object.keys(u).length && o.push({ id: a.id, map: u });
  }
  return o;
}
function Ew(n, t) {
  const e = new Map(t.map((s) => [s.id, s.map]));
  return n.map((s) => {
    var i;
    return { ...s, to: [s.to[0], ((i = e.get(s.to[0])) == null ? void 0 : i[s.to[1]]) ?? s.to[1]] };
  });
}
function Nh(n, t) {
  const e = new Map(n.map((o) => [o.id, o.map])), s = new Map(t.map((o) => [o.id, o.map])), i = [];
  for (const o of /* @__PURE__ */ new Set([...e.keys(), ...s.keys()])) {
    const a = e.get(o) ?? {}, r = s.get(o) ?? {}, c = {};
    for (const d of /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(r)])) {
      const h = a[d] ?? d, u = r[h] ?? h;
      u !== d && (c[d] = u);
    }
    Object.keys(c).length && i.push({ id: o, map: c });
  }
  return i;
}
function Ow(n) {
  return n.map((t) => ({ id: t.id, map: Object.fromEntries(Object.entries(t.map).map(([e, s]) => [s, e])) }));
}
function Tw(n, t, e) {
  const s = new Set(nc(et(n.catalog, t), t.params)), i = Object.keys(e), o = new Set(Object.values(e));
  return i.every((a) => s.has(a) && o.has(a)) && o.size === i.length;
}
class Lo {
  constructor(t, e = l("Untangle inputs")) {
    this.swaps = t, this.label = e, this.prev = [], this.prevTo = /* @__PURE__ */ new Map();
  }
  do(t) {
    var e;
    this.prev = [], this.prevTo.clear();
    for (const { id: s, map: i } of this.swaps) {
      const o = t.block(s);
      if (!o || !Tw(t, o, i)) continue;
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
function Io(n) {
  const t = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map();
  for (const { net: o, pts: a } of n)
    for (let r = 0; r < a.length - 1; r++) {
      const [c, d] = [a[r], a[r + 1]], h = c.y === d.y, u = h ? { net: o, c: c.y, lo: Math.min(c.x, d.x), hi: Math.max(c.x, d.x) } : { net: o, c: c.x, lo: Math.min(c.y, d.y), hi: Math.max(c.y, d.y) };
      u.hi - u.lo >= 0.5 && (h ? t : e).set(`${o}|${u.c}|${u.lo}|${u.hi}`, u);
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
function Cw(n, t) {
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
const Ph = 1.3, Lh = 1600, Aw = [
  { name: "Signal flow, rows", gap: 120, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 120, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 200, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 80, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 120, vgap: 60, skipControl: !1 }
], Nw = 2, Ih = L, Pw = 2 * L, Er = 4, Rh = 6.5 * L, Lw = 2, Iw = [1, 3 / 4, 9 / 16], Rw = 1.25, jw = 3, Dw = 6, zw = 3 * L, Bw = 26, Fw = 4, Hw = 4 * L, Ww = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), gl = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;
function Uw(n, t, e) {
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
function jh(n, t, e, s, i = /* @__PURE__ */ new Set(), o = Ih) {
  var Be, ye, nt;
  const a = new Map(n.map((S) => [S.id, S])), r = (S) => {
    const A = a.get(S);
    return ie(et(e.catalog, A), A.params, A.comment);
  }, c = new Map(n.map((S) => [S.id, op(S, r(S.id).w)])), d = (S) => c.get(S).ext, h = (S) => Object.keys(ke(et(e.catalog, a.get(S)), a.get(S).params)), u = new Map(
    n.map((S) => {
      const A = new Set(h(S.id).filter((V) => !i.has(`${S.id}.${V}`)));
      return [S.id, Ob(S, et(e.catalog, S), A)];
    })
  ), p = (S) => Math.max(d(S), u.get(S)), m = new Map(n.map((S) => [S.id, []])), x = new Map(n.map((S) => [S.id, []]));
  for (const S of t)
    S.from[0] !== S.to[0] && ((Be = m.get(S.to[0])) == null || Be.push(S), (ye = x.get(S.from[0])) == null || ye.push(S));
  for (const [S, A] of m) {
    const V = h(S);
    A.sort((G, U) => V.indexOf(G.to[1]) - V.indexOf(U.to[1]));
  }
  const y = (S) => !m.get(S).length, b = (S) => new Set(m.get(S).filter((A) => y(A.from[0])).map((A) => A.from[0])), g = (S) => new Set(x.get(S).map((A) => A.to[0])), v = (S, A) => {
    const V = /* @__PURE__ */ new Set([S]), G = [S];
    for (; G.length; )
      for (const U of g(G.pop())) {
        if (U === A) return !0;
        V.has(U) || V.add(U) && G.push(U);
      }
    return !1;
  }, $ = new Set(n.filter((S) => b(S.id).size >= Er).map((S) => S.id)), C = (S, A) => S !== A && $.has(A) && !v(S, A) && !v(A, S), w = new Set([...$].filter((S) => [...b(S)].some((A) => [...g(A)].some((V) => C(S, V))))), M = (S) => {
    const A = new Set(m.get(S).map((V) => V.from[0]));
    return A.size === 1 ? [...A][0] : void 0;
  }, O = (S) => {
    var F;
    const A = a.get(M(S)), V = Object.keys(((F = et(e.catalog, A)) == null ? void 0 : F.outputs) ?? {}), G = Bt({ ...A, x: 0, y: 0 }, et(e.catalog, A)).filter((q) => q.dir === "out"), U = (q) => {
      var it;
      return ((it = G.find((J) => J.name === q)) == null ? void 0 : it.y) ?? V.indexOf(q);
    };
    return Math.min(...m.get(S).map((q) => U(q.from[1])));
  }, k = (S) => gl.test(a.get(S).type) && !y(S), E = (S) => {
    var A;
    return k(S) || !y(S) && !x.get(S).length && ((A = et(e.catalog, a.get(S))) == null ? void 0 : A.category) === "io" && !$.has(S);
  }, z = new Map(n.map((S) => [S.id, []])), B = /* @__PURE__ */ new Map(), X = (S) => {
    B.set(S, 1);
    for (const A of x.get(S)) {
      const V = A.to[0];
      B.get(V) !== 1 && (z.get(S).includes(V) || z.get(S).push(V), B.has(V) || X(V));
    }
    B.set(S, 2);
  }, Y = [...n].sort((S, A) => S.y - A.y || S.x - A.x);
  Y.forEach((S) => y(S.id) && !B.has(S.id) && X(S.id)), Y.forEach((S) => !B.has(S.id) && X(S.id));
  const Z = new Map(n.map((S) => [S.id, /* @__PURE__ */ new Set()]));
  for (const [S, A] of z) for (const V of A) Z.get(V).add(S);
  const ot = /* @__PURE__ */ new Map(), Ft = /* @__PURE__ */ new Map(), De = /* @__PURE__ */ new Map();
  let zt = 0;
  const Me = (S, A) => {
    ot.set(S, A);
    let V = m.get(S).filter((q) => Z.get(S).has(q.from[0]));
    const G = V.filter((q) => !ot.has(q.from[0]) && !(w.has(S) && y(q.from[0]))), U = (q) => !(s.skipControl && Ww.has(q.to[1]));
    let F = G.find((q) => U(q) && !y(q.from[0])) ?? G.find(U) ?? G.find((q) => !y(q.from[0]));
    F && new Set(G.slice(0, G.indexOf(F)).map((q) => q.from[0])).size >= Nw && (F = G.find(U) ?? F), F && (Ft.set(S, F), Me(F.from[0], A)), w.has(S) && (V = [...V.filter((q) => g(q.from[0]).size < 2), ...V.filter((q) => g(q.from[0]).size >= 2)]);
    for (const q of V)
      ot.has(q.from[0]) || (De.set(q.from[0], S), Me(q.from[0], zt++));
  }, Pn = Uw(
    Y.filter((S) => gl.test(S.type) || !x.get(S.id).length && !y(S.id)).map((S) => S.id),
    (S) => x.get(S).length ? void 0 : M(S),
    O
  ).map((S) => a.get(S));
  for (const S of Pn) ot.has(S.id) || Me(S.id, zt++);
  for (const S of Y) ot.has(S.id) || Me(S.id, zt++);
  const mo = (S) => new Set(m.get(S).filter((A) => A.from[0] !== S && !Z.get(S).has(A.from[0])).map((A) => A.from.join("."))).size, Ae = (S) => new Set(m.get(S).filter((A) => y(A.from[0])).map((A) => A.from.join("."))).size, rn = [], Rs = /* @__PURE__ */ new Set(), ns = (S) => {
    Rs.add(S), z.get(S).forEach((A) => !Rs.has(A) && ns(A)), rn.push(S);
  };
  Y.forEach((S) => !Rs.has(S.id) && ns(S.id)), rn.reverse();
  const ze = /* @__PURE__ */ new Map();
  if ((s.fold ?? 1) > 1) {
    for (const S of [...De.keys()].filter(y).sort((A, V) => ot.get(A) - ot.get(V))) {
      const A = De.get(S);
      ze.set(A, [...ze.get(A) ?? [], S]);
    }
    for (const [S, A] of ze) (A.length < Er || w.has(S)) && ze.delete(S);
  }
  const Ln = /* @__PURE__ */ new Map();
  if (s.centre)
    for (let S = 0; S < zt; S++) {
      const A = rn.find((V) => ot.get(V) === S && !y(V));
      A && Ae(A) >= Er && !ze.has(A) && !w.has(A) && Ln.set(S, A);
    }
  const I = new Set(Ln.values()), N = (S) => {
    const A = Ae(S), V = I.has(S) ? Math.ceil((A - 1) / 2) : A - 1;
    return V >= 3 ? (V - 1 + mo(S)) * L + Rh : 0;
  }, T = (S, A) => Math.ceil((r(S).w + Math.max(s.gap, d(S) + p(A) + 30, N(A) + (ze.has(A) ? d(S) : 0))) / L) * L, j = [], K = /* @__PURE__ */ new Map(), tt = (S) => {
    const A = K.get(S);
    return A.run.get(S).back + A.col.get(S) * A.run.get(S).cs;
  }, ft = /* @__PURE__ */ new Map();
  for (const [S, A] of ze) {
    const V = (nt = Ft.get(S)) == null ? void 0 : nt.from[0], G = V !== void 0 && y(V) && ot.get(V) === ot.get(S) ? [V] : [], U = [...G, ...A], F = [], q = (W) => `${r(W).w}x${r(W).h}`;
    for (const W of s.runs ? U : [])
      F.length && q(F[F.length - 1][0]) === q(W) ? F[F.length - 1].push(W) : F.push([W]);
    for (let W = 0; W < F.length && F.length > 1; )
      F[W].length >= jw ? W++ : W ? F.splice(W - 1, 2, [...F[W - 1], ...F[W]]) : F.splice(0, 2, [...F[0], ...F[1]]);
    F.length || F.push(U);
    const it = { to: S, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    j.push(it);
    let J = 0;
    for (const W of F) {
      const st = Math.min(s.fold, Math.max(F.length > 1 ? Math.min(2, W.length) : 1, Math.floor(W.length / 2))), jt = Math.max(...W.map(p)) + Math.max(...W.map((yt) => r(yt).w + d(yt))), Xt = (yt) => Math.max(s.gap, d(yt) + p(S) + 30, Math.max(Rh, N(S) - J * L) + d(yt)), Rt = { cs: Math.ceil((jt + zw) / L) * L, back: Math.ceil(Math.max(...W.map((yt) => r(yt).w + Xt(yt))) / L) * L, right: 0 }, Mt = W.filter((yt) => !G.includes(yt));
      for (const yt of W) {
        const vt = Mt.indexOf(yt);
        it.col.set(yt, vt < 0 ? 0 : s.farFirst ? st - 1 - vt % st : (vt + W.length - Mt.length) % st), it.run.set(yt, Rt), K.set(yt, it);
      }
      J += W.length;
    }
    ft.set(S, Math.ceil(Math.max(...U.map((W) => tt(W) + p(W))) / L) * L);
  }
  const mt = (S, A) => {
    var V;
    return ((V = K.get(S)) == null ? void 0 : V.to) === A ? tt(S) : T(S, A);
  }, Tt = (S) => {
    const A = new Map(n.map((U) => [U.id, 0]));
    for (const U of j) {
      const F = Math.max(...[...U.col.keys()].map(tt));
      for (const q of U.col.keys()) A.set(q, F - tt(q));
    }
    const V = () => {
      for (const U of rn)
        for (const F of z.get(U))
          S.has(`${U}>${F}`) || A.set(F, Math.max(A.get(F), A.get(U) + Math.max(mt(U, F), y(U) ? 0 : ft.get(F) ?? 0)));
    };
    V();
    for (let U = 0; !s.ragged && U < 8; U++) {
      const F = [...new Set(A.values())].sort((it, J) => it - J), q = /* @__PURE__ */ new Map();
      for (let it = F.length - 1; it >= 0; it--) q.set(F[it], it + 1 < F.length && F[it + 1] - F[it] <= Pw ? q.get(F[it + 1]) : F[it]);
      if (F.every((it) => q.get(it) === it)) break;
      for (const [it, J] of A) A.set(it, q.get(J));
      V();
    }
    const G = Math.ceil(Math.max(0, ...n.filter((U) => !E(U.id)).map((U) => A.get(U.id) + r(U.id).w + s.gap)) / L) * L;
    for (const U of n) E(U.id) && A.set(U.id, Math.max(A.get(U.id), G));
    return { x: A, width: Math.max(0, ...n.map((U) => A.get(U.id) + r(U.id).w)) };
  };
  let Ct = Tt(/* @__PURE__ */ new Set());
  if (s.wrap && !ze.size && Ct.width > Lh) {
    const S = (G, U) => {
      for (const F of Z.get(G)) U.has(F) || (U.add(F), S(F, U));
      return U;
    }, A = /* @__PURE__ */ new Map();
    for (let G = 0; G < zt; G++) {
      const U = /* @__PURE__ */ new Set();
      for (const it of n) ot.get(it.id) === G && S(it.id, U);
      const F = /* @__PURE__ */ new Set([G, ...[...U].filter((it) => !y(it)).map((it) => ot.get(it))]), q = [];
      for (const [it, J] of z) for (const W of J) F.has(ot.get(it)) && !F.has(ot.get(W)) && q.push(`${it}>${W}`);
      q.length && A.set([...F].sort().join(","), q);
    }
    const V = /* @__PURE__ */ new Set();
    for (let G = 0; G < 6 && Ct.width > Lh; G++) {
      let U = null;
      for (const F of A.values()) {
        if (F.every((J) => V.has(J))) continue;
        const q = /* @__PURE__ */ new Set([...V, ...F]);
        if (n.some((J) => Z.get(J.id).size && [...Z.get(J.id)].every((W) => q.has(`${W}>${J.id}`)))) continue;
        const it = Tt(q);
        (!U || it.width < U.c.width) && (U = { links: F, c: it });
      }
      if (!U || U.c.width > Ct.width * 0.9) break;
      U.links.forEach((F) => V.add(F)), Ct = U.c;
    }
  }
  const bt = Ct.x;
  for (const S of j) {
    const A = [...S.col.keys()], V = (G) => bt.get(S.to) - tt(G);
    if (A.every((G) => V(G) >= bt.get(G) && z.get(G).every((U) => V(G) + mt(G, U) <= bt.get(U)))) for (const G of A) bt.set(G, V(G));
    for (const G of A) {
      const U = S.run.get(G);
      U.right = Math.max(U.right, bt.get(G) + r(G).w + d(G));
    }
    S.right = Math.max(...A.map((G) => S.run.get(G).right));
  }
  const kt = (S, A, V) => {
    var G;
    return ((G = Bt({ ...a.get(S), x: 0, y: 0 }, et(e.catalog, a.get(S))).find((U) => U.dir === A && U.name === V)) == null ? void 0 : G.y) ?? 0;
  }, At = (S) => {
    const A = new Set(x.get(S).map((V) => V.from[1]));
    return Bt({ ...a.get(S), x: 0, y: 0 }, et(e.catalog, a.get(S))).filter((V) => V.dir === "out" && A.has(V.name)).map((V) => V.y).sort((V, G) => V - G);
  }, _t = (S) => {
    var A;
    return ((A = Bt({ ...a.get(S), x: 0, y: 0 }, et(e.catalog, a.get(S)))[0]) == null ? void 0 : A.y) ?? 0;
  }, ee = (S) => {
    const A = /* @__PURE__ */ new Map(), V = [], G = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Map(), F = (J, W) => {
      const st = Ft.get(J), jt = h(J), Xt = Math.min(...m.get(J).filter((Rt) => Rt.from[0] === W).map((Rt) => jt.indexOf(Rt.to[1])));
      return st && A.has(J) && Xt > jt.indexOf(st.to[1]) ? A.get(J).y + kt(J, "in", st.to[1]) : -1 / 0;
    };
    let q = 0, it = -1 / 0;
    for (let J = 0; J < zt; J++) {
      const W = rn.filter((H) => ot.get(H) === J);
      if (!W.length) continue;
      const st = /* @__PURE__ */ new Map();
      for (const H of W) {
        const Q = Ft.get(H);
        st.set(H, Q && st.has(Q.from[0]) ? st.get(Q.from[0]) + kt(Q.from[0], "out", Q.from[1]) - kt(H, "in", Q.to[1]) : 0);
      }
      for (const H of W) {
        let Q = 0;
        for (const te of m.get(H)) {
          const oe = te.from[0];
          if (te === Ft.get(H) || !st.has(oe) || oe === H) continue;
          const yo = bt.get(oe) + r(oe).w, go = bt.get(H), ki = W.filter((We) => We !== oe && We !== H && bt.get(We) < go && bt.get(We) + r(We).w > yo);
          if (!ki.length) continue;
          const tr = st.get(H) + kt(H, "in", te.to[1]), fm = ki.map((We) => st.get(We) - 16), Uc = ki.map((We) => st.get(We) + r(We).h + c.get(We).h);
          tr > Math.min(...fm) && tr < Math.max(...Uc) && (Q = Math.max(Q, Math.max(...Uc) + pt - tr));
        }
        if (!Q) continue;
        Q = Math.ceil(Q / L) * L;
        const ht = /* @__PURE__ */ new Set([H]);
        for (const te of W) {
          const oe = Ft.get(te);
          oe && ht.has(oe.from[0]) && ht.add(te);
        }
        for (const te of ht) st.set(te, st.get(te) + Q);
      }
      const jt = S.get(J) ?? 0;
      if (jt)
        for (const H of W) y(H) || st.set(H, st.get(H) + jt);
      const Xt = Math.min(...st.values()), Rt = Xt - qw(pt - (st.get(W[0]) - Xt + _t(W[0])), L), Mt = W.map((H) => {
        const Q = r(H);
        return { id: H, x: bt.get(H) - p(H), dy: st.get(H) - Rt, w: Q.w + p(H) + d(H), h: Q.h + c.get(H).h };
      });
      for (const H of W) {
        const Q = Ft.get(H);
        if (!Q || !st.has(Q.from[0])) continue;
        const ht = bt.get(Q.from[0]) + r(Q.from[0]).w;
        bt.get(H) > ht && Mt.push({ id: "", x: ht, dy: st.get(H) - Rt + kt(H, "in", Q.to[1]), w: bt.get(H) - ht, h: 0, row: !0 });
      }
      const yt = W.length === 1 && y(W[0]) ? W : [], vt = yt.length ? K.get(W[0]) : void 0, Jt = vt ? At(W[0]) : [];
      if (vt && Jt.length) {
        const H = bt.get(W[0]) + r(W[0]).w, Q = vt.right;
        Q > H && Mt.push({ id: "", x: H, dy: Mt[0].dy + Jt[0], w: Q - H, h: Jt[Jt.length - 1] - Jt[0] });
      }
      if (!vt)
        for (const H of W)
          for (const Q of x.get(H)) {
            const ht = j.find((oe) => oe.to === Q.to[0]), te = bt.get(H) + r(H).w;
            ht && ot.get(ht.to) !== J && ht.right > te && Mt.push({ id: "", x: te, dy: st.get(H) - Rt + kt(H, "out", Q.from[1]), w: ht.right - te, h: 0 });
          }
      const Fe = (H, Q) => H.src && (yt.length || Q.id && y(Q.id)) || H.out && (Qt || Q.id && E(Q.id)) ? Math.min(H.lines && o === Ih ? pt : o, s.vgap) : s.vgap, Pt = (H, Q, ht) => H.row ? ht.wire ? Q > ht.y - L && Q < ht.y + ht.h + L : Q > ht.y - pt && Q < ht.y + ht.h + pt + 2 : !H.id && ht.wire ? Q < ht.y + ht.h + L && ht.y < Q + H.h + L : H.id ? ht.wire ? Q - 16 - pt < ht.y + ht.h && ht.y < Q + H.h + L : Q < ht.y + ht.h + Math.max(Fe(ht, H), vt && ht.src ? Bw : 0) && ht.y < Q + H.h : Q < ht.y + ht.h + Fe(ht, H) && ht.y - pt < Q + H.h, Kt = (H) => Mt.some((Q) => V.some((ht) => Q.x < ht.x + ht.w + 30 && ht.x < Q.x + Q.w + 30 && Pt(Q, H + Q.dy, ht))), ln = vt ? Math.max(U.get(vt) ?? -1 / 0, F(vt.to, W[0])) : 0, He = vt && Math.max(G.get(ot.get(vt.to)) ?? 0, Jt.length ? Math.ceil((ln + L - Jt[0] - Mt[0].dy) / L) * L : 0), Qt = W.length === 1 && E(W[0]) ? m.get(W[0])[0] : void 0, $i = W.some((H) => w.has(H)) ? Math.min(q, Math.max(0, it)) : Qt && A.has(Qt.from[0]) ? Math.min(q, A.get(Qt.from[0]).y) : q, In = Qt ? [...g(Qt.from[0])].filter((H) => H !== W[0] && A.has(H) && E(H)).map((H) => A.get(H).y) : [];
      let Se = He ?? Math.floor(Math.max($i, ...In) / L) * L;
      const pm = (H, Q) => A.get(Q).x - (bt.get(H) + r(H).w) <= T(H, Q), cn = (vt || yt.some((H) => [...g(H)].some((Q) => w.has(Q))) ? [] : yt).flatMap((H) => x.get(H).filter((Q) => A.has(Q.to[0]) && !I.has(Q.to[0]) && pm(H, Q.to[0])).map((Q) => ({ id: H, w: Q })))[0], wi = cn ? A.get(cn.w.to[0]).y + kt(cn.w.to[0], "in", cn.w.to[1]) - kt(cn.id, "out", cn.w.from[1]) - (st.get(cn.id) - Rt) : (
        // (an output: level with the output feeding it)
        Qt && A.has(Qt.from[0]) && A.get(Qt.from[0]).y + kt(Qt.from[0], "out", Qt.from[1]) - kt(W[0], "in", Qt.to[1]) - Mt[0].dy
      );
      if (wi !== void 0 && wi !== !1 && wi >= Se && !Kt(wi)) Se = wi;
      else for (; Kt(Se); ) Se += L;
      for (const H of Mt) {
        if (!H.id) {
          H.row || V.push({ x: H.x, y: Se + H.dy, w: H.w, h: H.h, src: !0, wire: !0 });
          continue;
        }
        A.set(H.id, { x: H.x + p(H.id), y: Se + H.dy }), V.push({ x: H.x, y: Se + H.dy - 16, w: H.w, h: H.h + 16, src: y(H.id), out: E(H.id), lines: c.get(H.id).h > 21 });
        const Q = K.get(H.id), ht = Q ? At(H.id) : [];
        Q && ht.length && U.set(Q, Math.max(U.get(Q) ?? -1 / 0, Se + H.dy + ht[ht.length - 1]));
        const te = ze.has(H.id) ? Ft.get(H.id) : void 0;
        if (te && st.has(te.from[0])) {
          const oe = te.from[0], yo = bt.get(oe) + r(oe).w, go = Se + H.dy + kt(H.id, "in", te.to[1]), ki = Se + st.get(oe) - Rt + r(oe).h + c.get(oe).h;
          V.push({ x: yo, y: go, w: bt.get(H.id) - yo, h: Math.max(0, ki - go), src: !0, wire: !0 });
        }
      }
      G.set(J, Se), W.some((H) => w.has(H)) && (it = Se), q = Math.max(q, Se);
    }
    return A;
  };
  let Nt = ee(/* @__PURE__ */ new Map());
  const xt = /* @__PURE__ */ new Map();
  for (const [S, A] of Ln) {
    const V = Nt.get(A), G = m.get(A).filter((F) => y(F.from[0]) && Nt.has(F.from[0])).map((F) => Nt.get(F.from[0]).y + kt(F.from[0], "out", F.from[1]) - V.y - kt(A, "in", F.to[1])).sort((F, q) => F - q), U = Math.round(G[G.length >> 1] / L) * L;
    U >= L && xt.set(S, U);
  }
  return xt.size && (Nt = ee(xt)), Nt;
}
function Dh(n, t, e) {
  const s = t.flatMap((i) => {
    const o = n.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = et(e.catalog, i);
    return [ne(a, r), ...nn(a, r)].filter((c) => !!c);
  });
  return s.length ? {
    w: Math.max(...s.map((i) => i.x + i.w)) - Math.min(...s.map((i) => i.x)),
    h: Math.max(...s.map((i) => i.y + i.h)) - Math.min(...s.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function Ro(n, t, e, s, i, o) {
  const a = (p) => {
    const { w: m, h: x } = Dh(p, n, e);
    return x / Math.max(m / Ph, 1);
  }, r = (p) => Math.min(...Iw.map((m) => Math.max(p / m, m / p))), c = jh(n, t, e, s, i, o);
  if (a(c) <= Lw) return c;
  const d = (p) => {
    const { w: m, h: x } = Dh(p, n, e);
    return (ta(n, t, e, p) + m * x / 1e3) * (1 + (r(x / Math.max(m / Ph, 1)) - 1) / 4);
  };
  let h = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const u = /* @__PURE__ */ new Set();
  for (let p = 2; p <= Dw; p++)
    for (const m of [!0, !1])
      for (const x of [!1, !0]) {
        const y = jh(n, t, e, { ...s, fold: p, farFirst: x, runs: m }, i, o), b = ic(y);
        if (u.has(b)) continue;
        u.add(b);
        const g = { pos: y, off: Math.max(r(a(y)), Rw), cost: d(y) };
        (g.off < h.off - 1e-6 || g.off < h.off + 1e-6 && g.cost < h.cost) && (h = g);
      }
  return h.pos;
}
const zh = (n) => n.slice(1, -1).filter((t, e) => n[e].x === t.x != (t.x === n[e + 2].x)).length;
function Vw(n, t, e, s, i) {
  const o = new Map(t.map((d) => [d.id, d])), a = /* @__PURE__ */ new Map();
  for (const d of e) for (const h of /* @__PURE__ */ new Set([d.from[0], d.to[0]])) a.set(h, (a.get(h) ?? 0) + 1);
  const r = (d, h) => {
    const u = { ...o.get(d), ...n.get(d) }, p = et(s.catalog, u);
    return [ne(u, p), ...nn(u, p)].filter((m) => !!m).map((m) => ({ x: m.x - h, y: m.y - h, w: m.w + 2 * h, h: m.h + 2 * h }));
  };
  let c = Ca(n, t, e, s);
  for (let d = 0; d < c.routes.length; d++) {
    const h = c.routes[d], u = zh(h);
    if (!u) continue;
    let p = { y: h[0].y, len: -1 };
    for (let y = 1; y < h.length; y++) h[y].y === h[y - 1].y && Math.abs(h[y].x - h[y - 1].x) > p.len && (p = { y: h[y].y, len: Math.abs(h[y].x - h[y - 1].x) });
    const [m, x] = c.ends[d];
    for (const [y, b] of [[m, p.y - h[0].y], [x, p.y - h[h.length - 1].y]]) {
      if (a.get(y) !== 1 || !b || Math.abs(b) > Hw) continue;
      const g = n.get(y);
      g.y += b;
      const v = r(y, Fw), C = !t.some((M) => M.id !== y && r(M.id, 0).some((O) => v.some((k) => Ll(k, O)))) ? Ca(n, t, e, s) : void 0, w = C && zh(C.routes[d]) < u ? Jn(Ws(n, t, e, s)) : 1 / 0;
      if (w <= i) {
        i = w, c = C;
        break;
      }
      g.y -= b;
    }
  }
  return i;
}
function ta(n, t, e, s) {
  const i = new Map(n.map((h) => [h.id, { ...h, ...s.get(h.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const h of t) {
    const u = i.get(h.from[0]), p = i.get(h.to[0]);
    if (!u || !p) continue;
    const m = Bt(u, et(e.catalog, u)).find((y) => y.dir === "out" && y.name === h.from[1]), x = Bt(p, et(e.catalog, p)).find((y) => y.dir === "in" && y.name === h.to[1]);
    !m || !x || (o.push({ x1: m.x, y1: m.y, x2: x.x, y2: x.y }), a += Math.abs(x.x - m.x) + Math.abs(x.y - m.y), Math.abs(x.y - m.y) > 1 && r++, x.x < m.x && c++);
  }
  let d = 0;
  for (let h = 0; h < o.length; h++)
    for (let u = h + 1; u < o.length; u++) {
      const p = o[h], m = o[u];
      Math.min(p.x2, m.x2) - Math.max(p.x1, m.x1) > 0 && (p.y1 - m.y1) * (p.y2 - m.y2) < 0 && d++;
    }
  return d * 1e3 + c * 500 + r * 40 + a / 10;
}
const Bh = 2 * pt, Kw = 6;
function Gw(n, t, e, s, i, o, a, r) {
  const c = t.map((k) => ie(et(i.catalog, k), k.params, k.comment)), d = Math.max(...c.map((k) => k.w)), h = c.reduce((k, E) => k + E.h, 0) + (t.length - 1) * Bh, u = [], p = [];
  for (const k of e) {
    const E = { ...k, ...n.get(k.id) }, z = et(i.catalog, E), B = nn(E, z).filter((Z) => !!Z), X = new Set(Object.keys(ke(z, E.params)).filter((Z) => !o.has(`${k.id}.${Z}`))), Y = Fl(E, z, X).map((Z) => ({ x: E.x + Z.x, y: E.y + Z.y, w: Z.w, h: Z.h }));
    u.push(ne(E, z), ...B), p.push(...[ne(E, z), ...Y].map((Z) => ({ r: Z, gap: L })), ...B.map((Z) => ({ r: Z, gap: 0 })));
  }
  for (const k of Ca(n, e, s, i).routes)
    for (let E = 1; E < k.length; E++) {
      const [z, B] = [k[E - 1], k[E]];
      p.push({ r: { x: Math.min(z.x, B.x), y: Math.min(z.y, B.y), w: Math.abs(B.x - z.x), h: Math.abs(B.y - z.y) }, gap: L });
    }
  const m = {
    x: Math.min(...u.map((k) => k.x)),
    y: Math.min(...u.map((k) => k.y)),
    r: Math.max(...u.map((k) => k.x + k.w)),
    b: Math.max(...u.map((k) => k.y + k.h))
  }, x = (k) => {
    const E = p.filter(({ r: z }) => z.x < k + d + L && z.x + z.w > k - L);
    return Math.floor(((E.length ? Math.min(...E.map(({ r: z, gap: B }) => z.y - B)) : m.y) - h) / L) * L;
  }, y = /* @__PURE__ */ new Map();
  for (const k of s) k.from[0] !== k.to[0] && y.set(k.to[0], (y.get(k.to[0]) ?? /* @__PURE__ */ new Set()).add(k.to[1]));
  const b = e.filter((k) => y.has(k.id) && !gl.test(k.type)).map((k) => ({ id: k.id, ...n.get(k.id) })).sort((k, E) => y.get(E.id).size - y.get(k.id).size || k.x - E.x || k.y - E.y)[0], g = Et(a.x, L), v = [];
  if (b) {
    const k = Math.max(g, Math.floor((m.r - d) / L) * L);
    for (let E = Et(b.x, L); !v.length || E >= k; E -= L) v.push(E);
  }
  const $ = [.../* @__PURE__ */ new Set([...v, g])].map((k, E) => {
    const z = x(k);
    return { x: k, y: z, i: E, area: (Math.max(m.r, k + d) - Math.min(m.x, k)) * (m.b - Math.min(m.y, z)) };
  }).sort((k, E) => k.area - E.area || k.i - E.i), C = $.slice(0, Kw - 1);
  C.some((k) => k.x === g) || C.push($.find((k) => k.x === g));
  const w = (k, E) => {
    let z = E;
    return t.map((B, X) => {
      const Y = { ...B, x: k, y: z };
      return z += c[X].h + Bh, Y;
    });
  };
  let M;
  for (const k of C) {
    const E = w(k.x, k.y), z = Jn(Ws(n, e, s, i, E));
    if ((!M || z < M.left) && (M = { y: k.y, placed: E, left: z }), z <= r) break;
  }
  const O = Math.max(0, Et(a.y, L) - M.y);
  if (O) for (const k of n.values()) k.y += O;
  for (const k of M.placed) n.set(k.id, { x: k.x, y: k.y + O });
  return M.left;
}
function Fh(n, t, e, s = [], i) {
  const o = n.filter((g) => g.type !== _s);
  if (o.length < 2) return [];
  const a = new Set(o.map((g) => g.id)), r = new Map(o.map((g) => [g.id, g])), c = t.filter((g) => a.has(g.from[0]) && a.has(g.to[0])).map((g) => ({ ...g, to: [...g.to] })), d = (i == null ? void 0 : i.x) ?? Math.min(...n.map((g) => g.x)), h = n.filter((g) => g.type === _s).sort((g, v) => g.y - v.y || g.x - v.x), u = (i == null ? void 0 : i.y) ?? Math.min(...n.map((g) => g.y)), p = Math.ceil((u - pt) / L) * L + pt, m = new Set(t.map((g) => `${g.to[0]}.${g.to[1]}`)), x = /* @__PURE__ */ new Set(), y = [], b = (g) => new Map([...g].map(([v, $]) => [v, ea(r.get(v), $.x + d, $.y + p, e)]));
  for (const g of Aw) {
    let v = Ro(o, c, e, g, m), $ = c;
    const C = Ta(o, e, Ah(o, c, e, v));
    if (C.length) {
      $ = Ew(c, C);
      const k = Ro(o, $, e, g, m);
      !Ta(o, e, Ah(o, $, e, k)).length && ta(o, $, e, k) <= ta(o, $, e, v) && (v = k);
    }
    let w = b(v);
    const M = ic(w) + (C.length ? JSON.stringify(C) : "");
    if (x.has(M)) continue;
    x.add(M);
    let O;
    y.push({
      name: g.name,
      result: () => {
        if (!O) {
          let k = Or(w, o, $, e);
          if (k) {
            const E = b(Ro(o, $, e, g, m, g.vgap)), z = Or(E, o, $, e);
            z < k && ([w, k] = [E, z]);
          }
          if (k) {
            const E = b(Ro(o, $, e, { ...g, ragged: !0 }, m)), z = Or(E, o, $, e);
            z < k && ([w, k] = [E, z]);
          }
          k = Vw(w, o, $, e, k), h.length && (k = Gw(w, h, o, $, e, m, { x: d, y: u }, k)), s.length && Yw(w, n, s, e), O = { name: g.name, pos: w, score: ta(o, $, e, w), left: k, swaps: C };
        }
        return O;
      }
    });
  }
  return y;
}
function Hh(n, t) {
  if (!n.length || !n[0].result().left) return n;
  const e = n.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let s = e[0];
  for (const i of e)
    if (i.result().left < s.result().left && (s = i), !s.result().left) break;
  return [s, ...n.filter((i) => i !== s)];
}
const qw = (n, t) => (n % t + t) % t, ic = (n) => [...n].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), gn = 2 * L;
function Xw(n) {
  return { x: Math.ceil((n.x + gn) / L) * L, y: n.y + Ju + L };
}
function Jw(n, t, e, s) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const d = { ...r, ...c }, h = et(s.catalog, r);
    return [ne(d, h), ...nn(d, h)].filter((u) => !!u);
  });
  if (!i.length) return { width: n.params.width, height: n.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + gn, a = Math.max(...i.map((r) => r.y + r.h)) + gn;
  return {
    width: Math.max(80, Math.ceil((o - n.x) / L) * L),
    height: Math.max(60, Math.ceil((a - n.y) / L) * L)
  };
}
function Yw(n, t, e, s) {
  const i = (c) => {
    const d = et(s.catalog, c);
    return [ne(c, d), ...nn(c, d)].filter((h) => !!h);
  }, o = t.flatMap((c) => n.has(c.id) ? i({ ...c, ...n.get(c.id) }) : []).map((c) => ({ x: c.x - gn, y: c.y - gn, w: c.w + 2 * gn, h: c.h + 2 * gn })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, d) => !o.some((h) => a.some((u) => Ll({ ...h, x: h.x + c, y: h.y + d }, u)));
  for (let c = 0; c < 400; c++) {
    let d = null;
    for (let h = -c; h <= c; h++)
      for (const [u, p] of [[h, -c], [h, c], [-c, h], [c, h]])
        d && Math.hypot(u, p) >= Math.hypot(...d) || r(u * L, p * L) && (d = [u, p]);
    if (d) {
      for (const h of n.values())
        h.x += d[0] * L, h.y += d[1] * L;
      return;
    }
  }
}
function ea(n, t, e, s) {
  const i = Bt({ ...n, x: 0, y: 0 }, et(s.catalog, n))[0], o = i ? (i.y % L + L) % L : 0;
  return { x: Et(t, L), y: Et(e + o, L) - o };
}
function Ca(n, t, e, s, i = []) {
  const o = new Map([...i, ...t].map((u) => [u.id, { ...u, ...n.get(u.id) }])), a = [], r = [];
  for (const u of e) {
    const p = o.get(u.from[0]), m = o.get(u.to[0]), x = p && Bt(p, et(s.catalog, p)).find((b) => b.dir === "out" && b.name === u.from[1]), y = m && Bt(m, et(s.catalog, m)).find((b) => b.dir === "in" && b.name === u.to[1]);
    x && y && (a.push({ a: x, b: y, net: `${u.from[0]}.${u.from[1]}` }), r.push([u.from[0], u.to[0]]));
  }
  const c = [...o.values()].flatMap((u) => cp(u, et(s.catalog, u))), d = [...o.values()].map((u) => ({ id: u.id, r: { x: u.x, y: u.y, ...ie(et(s.catalog, u), u.params, u.comment) } })), h = [...o.values()].flatMap(
    (u) => nn(u, et(s.catalog, u)).flatMap((p) => p ? [{ id: u.id, r: p }] : [])
  );
  return { routes: hp(a, void 0, c).routes, nets: a.map((u) => u.net), ends: r, bodies: d, texts: h };
}
function Ws(n, t, e, s, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: d } = Ca(n, t, e, s, i), h = new Map(c.map((y) => [y.id, y.r])), u = [], p = (y) => {
    const b = o[y.n], [g, v] = r[y.n], $ = b[0].y === y.c ? g : b[b.length - 1].y === y.c ? v : void 0;
    return $ === void 0 ? void 0 : h.get($);
  }, m = (y, b, g, v) => {
    if (y.dir === "v") {
      const [M, O] = [b.x + 0.5, Math.min(y.c, b.x) - 0.5];
      return { axis: "x", at: y.c, from: g ? M : O, why: v, alt: { axis: "x", at: y.c, from: g ? O : M, why: v } };
    }
    const $ = p(y), C = Math.min(y.c, b.y), w = (M) => {
      const O = $.x > b.x === M, k = b.x + (O === M ? 0.5 : -0.5);
      return O ? [k, 1 / 0] : [-1 / 0, k];
    };
    return g ? !$ || $.y > b.y + 0.5 ? { axis: "y", at: y.c, from: b.y + 0.5, why: v } : $.y < b.y - 0.5 ? { axis: "y", at: y.c, from: b.y - 0.5, why: v } : { axis: "y", at: y.c, from: $.y - 0.5, xr: w(!0), why: v } : !$ || $.y < C - 0.5 ? { axis: "y", at: y.c, from: C - 0.5, why: v } : $.y > b.y + 0.5 ? { axis: "y", at: y.c, from: b.y + 0.5, why: v } : { axis: "y", at: y.c, from: b.y - 0.5, xr: w(!1), why: v };
  }, x = (y, b) => y.dir === "h" ? y.c > b.y + b.h / 2 : y.c > b.x + b.w / 2;
  for (const y of Cg(o, a, r, c, L)) u.push(m(y, y.r, x(y, y.r), `near ${y.id}`));
  for (const y of Ag(o, d)) {
    const b = h.get(y.id);
    u.push(m(y, b, y.dir === "h" ? y.r.y >= b.y + b.h - 0.5 : x(y, b), `text ${y.id}`));
  }
  u.push(...Zw(o, a)), o.forEach((y) => {
    const b = y[y.length - 1];
    for (let g = y.length - 2; g >= 0; g--)
      if (!(y[g].x !== y[g + 1].x || y[g].y === y[g + 1].y)) {
        b.x - y[g].x < Ko && u.push({ axis: "x", at: y[g].x, from: y[g].x + 0.5, why: "pin" });
        break;
      }
  });
  for (const y of Ng(o)) u.push({ axis: y.dir === "h" ? "y" : "x", at: y.c, from: y.c - 0.5, why: "off raster" });
  if (!u.length)
    for (const y of Lg(o, a)) {
      const b = Math.min(y.corner, y.x) - 0.5;
      u.push({ axis: "x", at: b, from: b, cosmetic: !0, why: "tight" });
    }
  return u;
}
function Zw(n, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, s = new Set(tl(n, t).map(e));
  return tl(n, t, L).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: s.has(e(i)) || void 0 };
  });
}
const Jn = (n) => n.length + 1e3 * n.filter((t) => t.hard).length, Qw = 60, tk = 10;
function Or(n, t, e, s, i = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), d = (m) => new Map([...m].map(([x, y]) => [x, { ...y }])), h = /* @__PURE__ */ new Set();
  let u = { n: 1 / 0, pos: d(n), first: "", kind: "" }, p = 0;
  for (let m = 0; m < Qw; m++) {
    const x = (w) => [...n.values()].some((M) => M[w.axis] > w.from && (!w.xr || M.x > w.xr[0] && M.x < w.xr[1])), y = Ws(n, t, e, s, i).filter((w) => !h.has(a(w)) && (x(w) || w.alt && x(w.alt))), b = y.filter((w) => w.axis === "y").sort((w, M) => w.at - M.at), g = y.filter((w) => w.axis === "x").sort((w, M) => w.at - M.at), v = y.filter((w) => w.hard).sort((w, M) => w.at - M.at)[0] ?? b[0] ?? g[0];
    if (!v) return h.size ? Jn(Ws(n, t, e, s, i)) : 0;
    const $ = y.length + 1e3 * y.filter((w) => w.hard).length;
    if (v.cosmetic && o-- <= 0) {
      if (u.n >= $) return Jn(y);
      for (const [w, M] of u.pos) n.set(w, M);
      return Jn(Ws(n, t, e, s, i));
    }
    const C = v.alt && c.has(r(v)) ? v.alt : v;
    if ($ < u.n)
      u = { n: $, pos: d(n), first: a(v), kind: v.alt && !c.has(r(v)) ? r(v) : "" }, p = 0;
    else if (++p >= tk) {
      for (const [w, M] of u.pos) n.set(w, { ...M });
      u.kind ? c.add(u.kind) : h.add(u.first), u = { n: 1 / 0, pos: d(n), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const w of n.values()) w[C.axis] > C.from && (!C.xr || w.x > C.xr[0] && w.x < C.xr[1]) && (w[C.axis] += L);
  }
  if (u.n < 1 / 0) for (const [m, x] of u.pos) n.set(m, x);
  return Jn(Ws(n, t, e, s, i));
}
const jo = ["x", "y", "xa", "xb"];
class Wh {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && jo.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(jo.map((s) => [s, e[s]])));
        for (const s of jo) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, s);
    }
    for (const [e, s] of this.prevWires) for (const i of jo) s[i] !== void 0 && (e[i] = s[i]);
  }
}
function ek(n) {
  const t = n.filter((i) => i.type !== _s), e = /* @__PURE__ */ new Map();
  for (const i of t) e.set(`${i.x},${i.y}`, (e.get(`${i.x},${i.y}`) ?? 0) + 1);
  const s = Math.max(0, ...e.values());
  return t.length >= 2 && (s === t.length || s >= 3);
}
class Uh {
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
function sk(n) {
  const t = new Map(n.blocks.map((e) => [e.id, Ht(n, e)]));
  return n.wires.filter((e) => {
    const s = t.get(e.from[0]), i = t.get(e.to[0]);
    return s !== void 0 && i !== void 0 && s !== i;
  });
}
function nk(n) {
  var g;
  const t = sk(n.plan);
  if (!t.length) return null;
  const e = n.plan, s = he(e), i = (v) => {
    var $;
    return (($ = s.find((C) => C.id === v)) == null ? void 0 : $.name) || v;
  }, o = new Map(e.blocks.map((v) => [v.id, Ht(e, v)])), a = [], r = [], c = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), h = (v) => o.get(v.id) ?? Ht(e, v), u = /* @__PURE__ */ new Map();
  for (const v of e.blocks) {
    const $ = h(v);
    u.has($) || u.set($, []), u.get($).push(ne(v, et(n.catalog, v)));
  }
  const p = (v, $, C) => {
    const w = u.get(v) ?? [], M = () => {
      const O = ne($, et(n.catalog, $));
      return w.some((k) => O.x < k.x + k.w + pt && k.x < O.x + O.w + pt && O.y < k.y + k.h && k.y < O.y + O.h);
    };
    for (let O = 0; O < 200 && M(); O++) $.x += C * L;
    w.push(ne($, et(n.catalog, $))), u.set(v, w);
  }, m = (v, $, C) => {
    const w = n.block(v);
    return w && Bt(w, et(n.catalog, w)).find((M) => M.name === $ && M.dir === C);
  }, x = /* @__PURE__ */ new Map();
  for (const v of e.wires) {
    const $ = n.block(v.to[0]), C = n.block(v.from[0]);
    $ && C && Qe($.type) && Ot($) && h($) === h(C) && x.set(`${v.from[0]}.${v.from[1]}`, { name: Ot($), src: v.from[0], port: v.from[1] });
  }
  const y = /* @__PURE__ */ new Map();
  for (const v of e.blocks) wn(v.type) && Ot(v) && y.set(`${Ot(v)}\0${h(v)}`, v.id);
  const b = /* @__PURE__ */ new Map();
  for (const v of t) {
    const $ = n.block(v.from[0]), C = n.block(v.to[0]), w = h($), M = h(C), O = `${v.from[0]}.${v.from[1]}`, k = Lp((g = et(n.catalog, $)) == null ? void 0 : g.outputs[v.from[1]]);
    let E = x.get(O);
    if (!E) {
      const X = Rp(e, `${v.from[0]}_${v.from[1]}`, d);
      d.add(X);
      const Y = n.createBlock(`JUMP_OUT_${k}`, 0, 0, c);
      c.add(Y.id), Y.params = { name: X };
      const Z = m(v.from[0], v.from[1], "out");
      Y.x = Math.ceil((((Z == null ? void 0 : Z.x) ?? 0) + 2 * L) / L) * L, Y.y = ((Z == null ? void 0 : Z.y) ?? Wt) - Wt, Y.sheet = w, p(w, Y, 1), a.push(Y), o.set(Y.id, w), r.push({ from: [v.from[0], v.from[1]], to: [Y.id, "IN"] }), E = { name: X, src: v.from[0], port: v.from[1], block: Y }, x.set(O, E), b.set(Y.id, /* @__PURE__ */ new Set());
    }
    E.block && b.get(E.block.id).add(i(M));
    const z = `${E.name}\0${M}`;
    let B = y.get(z);
    if (!B) {
      const X = n.createBlock(`JUMP_IN_${k}`, 0, 0, c);
      c.add(X.id), X.params = { name: E.name };
      const Y = m(v.to[0], v.to[1], "in"), Z = ne(X, et(n.catalog, X)).w;
      X.x = Math.floor((((Y == null ? void 0 : Y.x) ?? 0) - Z - 2 * L) / L) * L, X.y = ((Y == null ? void 0 : Y.y) ?? Wt) - Wt, X.sheet = M, X.comment = l("{src}.{port} from sheet {sheet}", { src: v.from[0], port: v.from[1], sheet: i(w) }), p(M, X, -1), a.push(X), o.set(X.id, M), y.set(z, X.id), B = X.id;
    }
    r.push({ from: [B, "OUT"], to: [v.to[0], v.to[1]], ...v.delay ? { delay: !0 } : {} });
  }
  for (const v of x.values())
    v.block && (v.block.comment = l("{src}.{port} → sheet {sheet}", { src: v.src, port: v.port, sheet: [...b.get(v.block.id)].join(", ") }));
  return new qe([new Ge(t, []), new ci(a, r)], l("Replace cross-sheet wires by jump marks"));
}
const Vh = 0.2, Tr = 4;
class ik {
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
    this.scale = Math.min(Tr, Math.max(Vh, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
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
    this.scale = Math.min(Tr, Math.max(Vh, Math.min(h, 1.5)));
    const u = (p, m, x) => x * this.scale <= p - 2 * i || !d ? (p - x * this.scale) / 2 - m * this.scale : i - m * this.scale;
    return this.x = u(e, t.x, t.w), this.y = u(s, t.y, t.h), d && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > s - 2 * i + 0.5);
  }
  /** Centre a world rectangle in a screen area; the zoom stays (at least ``minScale``, so a far-out view zooms in). */
  centerOn(t, e, s, i = 0.6) {
    this.scale = Math.min(Tr, Math.max(this.scale, i)), this.x = e / 2 - (t.x + t.w / 2) * this.scale, this.y = s / 2 - (t.y + t.h / 2) * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const ok = 14, ak = 2 * pt;
class Ds {
  constructor(t, e) {
    this.selection = new Uh(), this.wireSelection = new Uh(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = ok, this.viewport = new ik(), this.serverRefs = [], this.centralLinks = {}, this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.staticKey = "", this.staticLayout = null, this.staticEnds = /* @__PURE__ */ new Map(), this.fullRoutes = 0, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Vb(t, e), this.history = new Jb(this.model), this.history.fixup = nk, this.sheet = he(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), he(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = he(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(Ee)), this.emit();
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
    return gd(e.x, e.y, s.x, s.y);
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
    return t.blocks.filter((e) => Ht(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = pw(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? et(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, s) {
    return this.view.real.get(Xn(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, i) {
    var d;
    const o = this.view, a = o.shown.get(Xn(t, e, s)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((d = o.stand.get(a.id)) == null ? void 0 : d.block) ?? this.model.block(a.id);
    if (!r) return null;
    i != null && i.ids.has(a.id) && (r = { ...r, x: r.x + i.dx, y: r.y + i.dy });
    const c = Bt(r, this.entryOf(r)).find((h) => h.dir === s && h.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const s of this.shownBlocks)
      for (const i of Bt(s, this.entryOf(s))) {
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
      if (!ue(e)) continue;
      const i = s.stale ? this.typeBase.get(e) ?? s : s;
      this.typeBase.set(e, i);
      const o = Fb(i, this.model.plan, t);
      (o.stale ?? []).join() !== (s.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== Lt) return;
    const s = { ...e.params, collapsed: !Di(e) }, i = new zi(t, { params: s });
    i.label = Di(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Ku(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return he(this.model.plan);
  }
  /**
   * The current sheet has no layout (blocks stacked on identical coordinates): arrange it, unsaved
   * (the change is on the undo stack and marks the plan dirty). True when it arranged.
   */
  arrangeIfMissing() {
    return ek(this.blocks) ? (this.selection.clear(), this.wireSelection.clear(), this.arrange() !== null) : !1;
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit(), this.onLayoutMissing && this.arrangeIfMissing() && this.onLayoutMissing());
  }
  /** Which wire ends where: variants are made for the wires of the moment. */
  wireSig() {
    return this.wires.map(Ee).join(";");
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === Lt ? `,${s.params.width}x${s.params.height}${Di(s) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((y) => y.type !== Lt && this.selection.has(y.id)), e = this.blocks.filter((y) => y.type === Lt && this.selection.has(y.id)), s = Za(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const y = this.blocks.filter((b) => b.type !== Lt && !this.selection.has(b.id));
      i = t.map((b) => b.id), o = () => this.groupVariants(t, y);
    } else e.length ? (i = [...e.map((y) => y.id), ...ri(this.blocks, this.model.catalog, e.map((y) => y.id))], o = () => this.areasArranged(e, s)) : (i = this.blocks.map((y) => y.id), o = () => this.areasArranged([void 0], s));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(i) + this.wireSig()) {
      const y = o();
      if (!y.length) return null;
      a = { key: "", variants: y, i: -1, shown: /* @__PURE__ */ new Map(), applied: [] };
    }
    const r = (y, b) => (a.shown.get(b) ?? y) !== y;
    let c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, d.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(d.key, c);
    const h = l("Arrange ({name})", { name: l(d.name) }), u = [];
    for (const [y, b] of d.sizes) {
      const g = this.model.block(y);
      g && (g.params.width !== b.width || g.params.height !== b.height) && u.push(new zi(y, { params: { ...g.params, ...b } }));
    }
    const p = new Wh(d.pos, h), m = Nh(Ow(a.applied), d.swaps), x = [p, ...u, ...m.length ? [new Lo(m, h)] : []];
    return this.history.run(x.length > 1 ? new qe(x, h) : p), m.length && this.wireSelection.clear(), a.applied = d.swaps, a.key = this.posKey(i) + this.wireSig(), this.arrangeState = a, { name: d.name, i: a.i, n: a.variants.length, swapped: d.swaps.length };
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
    const t = this.view.hidden, e = this.blocks.filter((k) => !t.has(k.id)), s = this.selection.size ? e.filter((k) => this.selection.has(k.id)) : e, i = (k) => tl(k.map((E) => E.pts), k.map((E) => E.net), L).length, o = () => (this.layoutKey = "", this.layout().lines), a = () => new Map(e.map((k) => [k.id, { x: k.x, y: k.y }])), r = () => Ws(a(), e, this.wires, this.model).filter((k) => k.why.startsWith("near") || k.why.startsWith("text")).length, c = (k, E) => {
      if (t.size) return;
      const z = e.filter((Y) => Y.type === Lt), B = a(), X = () => B.forEach((Y, Z) => Object.assign(this.model.block(Z), Y));
      try {
        for (let Y = 0; Y < ck; Y++) {
          const ot = Ws(a(), e, this.wires, this.model).filter((zt) => zt.why === "overlap").sort((zt, Me) => +!!Me.hard - +!!zt.hard || zt.at - Me.at)[0];
          if (!ot || z.some((zt) => {
            const { w: Me, h: Pn } = ni(zt.params);
            return ot.axis === "x" ? zt.x <= ot.from && zt.x + Me > ot.from : zt.y <= ot.from && zt.y + Pn > ot.from;
          })) return;
          for (const zt of e) zt[ot.axis] > ot.from && (zt[ot.axis] += L);
          const De = o();
          if (i(De) <= k) return r() <= E ? { pos: a(), n: Io(De) } : void 0;
        }
        return;
      } finally {
        X();
      }
    };
    let d = this.layout().lines, h = i(d), u = Io(d), p = 0;
    const m = (k) => {
      const E = new Lo(k);
      E.do(this.model);
      const z = o(), B = Io(z);
      let X = { n: B };
      if (i(z) > h)
        if (B >= u) X = { n: 1 / 0 };
        else {
          const Y = c(h, p);
          X = Y ? { n: Y.n, pos: Y.pos } : { n: 1 / 0 };
        }
      return E.undo(), o(), X;
    }, x = [];
    let y = [], b = /* @__PURE__ */ new Set();
    const g = (k, E) => {
      const z = [new Lo(k), new Wh(E)];
      for (const B of z) B.do(this.model);
      x.push(...z);
      for (const B of k) b.add(B.id);
      y = [], d = o(), h = i(d), u = Io(d), p = r();
    };
    p = r();
    const v = () => d.map((k) => ({ to: k.wire.to, a: k.from, b: k.pts.at(-1), via: _w(k.pts) })), $ = Ta(s, this.model, v());
    if ($.length) {
      const k = m($);
      if (k.pos) g($, k.pos);
      else if (k.n <= u) [y, u] = [$, k.n];
      else
        for (const E of $) {
          const z = m([...y, E]);
          z.pos ? g([...y, E], z.pos) : z.n <= u && ([y, u] = [[...y, E], z.n]);
        }
    }
    const C = Ta(s, this.model, v(), "approach");
    if (C.length && JSON.stringify(C) !== JSON.stringify($)) {
      const k = m(C);
      k.pos ? g(C, k.pos) : k.n < u && ([y, u] = [C, k.n]);
    }
    let w = rk;
    for (let k = !0; k && u > 0 && w > 0; ) {
      k = !1;
      const E = /* @__PURE__ */ new Map();
      for (const z of d) (E.get(z.wire.to[0]) ?? E.set(z.wire.to[0], /* @__PURE__ */ new Set()).get(z.wire.to[0])).add(z.wire.to[1]);
      for (const z of [!1, !0]) {
        for (const B of s) {
          const X = nc(et(this.model.catalog, B), B.params).filter((Z) => {
            var ot;
            return (ot = E.get(B.id)) == null ? void 0 : ot.has(Z);
          });
          if (X.some((Z) => B.tparams && Z in B.tparams)) continue;
          const Y = [];
          if (z) X.length >= 3 && X.length <= lk && Y.push(...Cw(B.id, X).map((Z) => Z.map).filter((Z) => Object.keys(Z).length > 2));
          else for (let Z = 0; Z < X.length; Z++) for (let ot = Z + 1; ot < X.length; ot++) Y.push({ [X[Z]]: X[ot], [X[ot]]: X[Z] });
          for (const Z of Y) {
            if (u <= 0 || w <= 0) break;
            w--;
            const ot = Nh(y, [{ id: B.id, map: Z }]), Ft = m(ot);
            Ft.pos ? (g(ot, Ft.pos), k = !0) : Ft.n < u && ([y, u, k] = [ot, Ft.n, !0]);
          }
        }
        if (k) break;
      }
    }
    const M = /* @__PURE__ */ new Set([...b, ...y.map((k) => k.id)]);
    if (!M.size) return 0;
    for (const k of [...x].reverse()) k.undo(this.model);
    o();
    const O = [...x, ...y.length ? [new Lo(y)] : []];
    return this.history.run(O.length > 1 ? new qe(O, l("Untangle inputs")) : O[0]), this.wireSelection.clear(), M.size;
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Hh(Fh(t, this.wires, this.model, e), t.length).map((s) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const { pos: o, swaps: a } = s.result();
            i = { name: s.name, pos: o, sizes: /* @__PURE__ */ new Map(), swaps: a, key: Kh(o, /* @__PURE__ */ new Map(), a) };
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
            for (const u of s) {
              const p = u[a % u.length].result();
              p.pos.forEach((m, x) => c.set(x, m)), p.sizes.forEach((m, x) => d.set(x, m)), h.push(...p.swaps);
            }
            r = { name: s[0][a % s[0].length].name, pos: c, sizes: d, swaps: h, key: Kh(c, d, h) };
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
    const s = this.model.catalog, i = (v) => e.get(v.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((v) => v.type !== Lt && i(v)), a = this.blocks.filter((v) => v.type === Lt && i(v)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), d = [];
    for (const v of a) {
      if (Di(v)) {
        const { w: C, h: w } = ni(v.params);
        c.set(v.id, { width: C, height: w });
        continue;
      }
      const $ = this.areaVariants(v, e)[0].result();
      $.pos.forEach((C, w) => r.set(w, C)), $.sizes.forEach((C, w) => c.set(w, C)), d.push(...$.swaps);
    }
    const h = /* @__PURE__ */ new Map();
    for (const v of a) for (const $ of ri(this.blocks, s, [v.id])) h.set($, v.id);
    const u = new Map(s), p = a.map((v) => {
      const $ = this.blocks.filter((M) => e.get(M.id) === v.id && (Xs.test(M.type) || Js.test(M.type))).map((M) => ({ ...M, ...r.get(M.id) })), C = this.view.stand.get(v.id), w = C ? { ...C, entry: { ...C.entry, box: { ...C.entry.box, h: Math.max(C.entry.box.h, c.get(v.id).height) } } } : fw(v, c.get(v.id), $, s);
      return u.set(w.entry.type, w.entry), w.block;
    }), m = (v, $) => {
      var C;
      return $.test(((C = this.model.block(v)) == null ? void 0 : C.type) ?? "") && e.get(v) === h.get(v) ? v : "";
    }, x = [];
    for (const v of this.wires) {
      const $ = h.get(v.from[0]), C = h.get(v.to[0]);
      $ && $ === C || x.push({ ...v, from: $ ? [$, m(v.from[0], Js)] : v.from, to: C ? [C, m(v.to[0], Xs)] : v.to });
    }
    const y = (v, $ = []) => {
      const C = /* @__PURE__ */ new Map();
      for (const M of o) {
        const O = (v == null ? void 0 : v.get(M.id)) ?? M;
        C.set(M.id, { x: O.x, y: O.y });
      }
      for (const M of a) {
        const O = (v == null ? void 0 : v.get(M.id)) ?? M, k = O.x - M.x, E = O.y - M.y;
        C.set(M.id, { x: M.x + k, y: M.y + E });
        for (const [z, B] of h) {
          if (B !== M.id) continue;
          const X = r.get(z) ?? this.model.block(z);
          C.set(z, { x: X.x + k, y: X.y + E });
        }
      }
      const w = new Map(c);
      if (t) {
        const M = a.map((O) => ({ ...O, params: { ...O.params, ...c.get(O.id) } }));
        w.set(t.id, Jw(t, [...o, ...M], C, this.model));
      }
      return { pos: C, sizes: w, swaps: [...d, ...$] };
    }, b = [...o, ...p], g = Hh(Fh(b, x, { catalog: u }, [], t && Xw(t)), b.length);
    return g.length ? g.map((v) => {
      let $;
      return { name: v.name, result: () => $ ?? ($ = y(v.result().pos, v.result().swaps)) };
    }) : [{ name: "Signal flow", result: () => y() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== Ht(t, i));
    (s = t.sheets) != null && s.length || this.history.run(new jn(this.sheets)), e.length && this.history.run(new dd(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = ig(this.model.plan), s = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new jn(s, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const s = e.trim();
    return !s || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === s ? !1 : (this.history.run(new jn(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Ht(e, o) === t)) return l("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new jn(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? s), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const s = e.filter((o) => o.id in t && xs(o) !== t[o.id]);
    if (!s.length) return !1;
    for (const o of s) e = sg(e, o.id, t[o.id]);
    const i = s.length > 1 ? l("Switch sheets on/off") : t[s[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new jn(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], i = s.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= s.length || ([s[i], s[o]] = [s[o], s[i]], this.pinSheets(), this.history.run(new jn(s, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(t) {
    return cd(this.model.plan, new Set(this.selection.list()), t).length;
  }
  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(t, e = !1) {
    const s = new Set(this.selection.list());
    if (!s.size || t === this.sheet) return null;
    const i = cd(this.model.plan, s, t);
    if (i.length && !e)
      return l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: i.length });
    this.pinSheets();
    const o = this.model.plan, a = Ld(this.model, i, (c) => s.has(c) ? t : Ht(o, this.model.block(c))), r = new dd([...s], t);
    return this.history.run(a ? new qe([a, r], l("Move to other sheet")) : r), this.setSheet(t), this.selection.set([...s]), this.emit(), null;
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      s ? Ee(s) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|"), c = `${e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : ""}|${r}`;
    if (c === this.layoutKey) return this.layoutCache;
    const d = ($) => e != null && e.ids.has($.id) ? { ...$, x: $.x + e.dx, y: $.y + e.dy } : $, h = [];
    for (const $ of this.wires) {
      if (s && Vs($, s)) continue;
      const C = this.shownPort($.from[0], $.from[1], "out", e), w = this.shownPort($.to[0], $.to[1], "in", e);
      if (!C || !w) continue;
      const M = ii($.from);
      h.push({
        wire: $,
        key: Ee($),
        net: M,
        type: ds(this.model, $.from[0], $.from[1], "out"),
        bundle: mr(this.model, $.from[0], $.from[1], "out"),
        from: C,
        a: C,
        b: w,
        x: i && i.net === M ? i.x : $.x,
        y: o && o.key === Ee($) ? o.y : $.y,
        xa: a && a.side === "a" && a.key === Ee($) ? a.x : $.xa,
        xb: a && a.side === "b" && a.key === Ee($) ? a.x : $.xb
      });
    }
    const u = this.shownBlocks.flatMap(($) => cp(d($), this.entryOf($)));
    let p, m;
    const x = this.staticLayout;
    if (e && x && this.staticKey === r) {
      const $ = new Map(x.lines.map((w) => [w.key, w])), C = /* @__PURE__ */ new Set();
      for (const w of h) {
        const M = this.staticEnds.get(w.key);
        (!M || M[0].x !== w.a.x || M[0].y !== w.a.y || M[1].x !== w.b.x || M[1].y !== w.b.y) && C.add(w.net);
      }
      C.size < h.length && (m = h.map((w) => C.has(w.net) ? void 0 : $.get(w.key)), p = m.map((w) => w == null ? void 0 : w.pts));
    }
    p || this.fullRoutes++;
    const { routes: y, junctions: b } = hp(h, void 0, u, p, !!p), g = new Map(h.map(($) => [$.net, $.type])), v = new Set(h.filter(($) => $.bundle).map(($) => $.net));
    return this.layoutKey = c, this.layoutCache = {
      lines: h.map(({ wire: $, key: C, net: w, type: M, bundle: O, from: k }, E) => {
        const z = m == null ? void 0 : m[E];
        return z && z.wire === $ && z.from.x === k.x && z.from.y === k.y && z.type === M && z.bundle === O ? z : { wire: $, key: C, net: w, type: M, bundle: O, from: k, pts: y[E] };
      }),
      junctions: b.map(($) => ({ ...$, type: g.get($.net), bundle: v.has($.net) }))
    }, e || (this.staticKey = r, this.staticLayout = this.layoutCache, this.staticEnds = new Map(h.map(($) => [$.key, [$.a, $.b]]))), this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = ds(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: mr(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const s = this.wireTarget(t), i = s ? So(this.model, t.fixed, s.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (s == null ? void 0 : s.at) ?? this.viewport.toWorld(t.cursor),
      type: ds(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: mr(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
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
      const { d: h, q: u } = yd(s, d.pts);
      h <= c && (c = h, r = { port: d.from, at: u });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.shownPorts(e)) s.push({ ...i, ok: So(this.model, t.fixed, i, t.detached).ok });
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
    const s = this.selection.list(), i = [...ri(this.blocks, this.model.catalog, s)].filter((o) => !this.selection.has(o));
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
        const { w: a, h: r } = ni(o.params);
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
    const s = this.gesture, i = e.alt ? pt : L;
    if (s.kind === "pan")
      this.viewport.pan(t.x - s.last.x, t.y - s.last.y), s.last = t;
    else if (s.kind === "move") {
      const o = (t.x - s.start.x) / this.viewport.scale, a = (t.y - s.start.y) / this.viewport.scale, r = this.model.block(s.grab), c = r && !e.alt ? ea(r, r.x + o, r.y + a, this.model) : null;
      s.dx = c ? c.x - r.x : Et(o), s.dy = c ? c.y - r.y : Et(a);
    } else if (s.kind === "marquee")
      s.end = t;
    else if (s.kind === "resize")
      s.w = Math.max(80, Et(s.w0 + (t.x - s.start.x) / this.viewport.scale)), s.h = Math.max(60, Et(s.h0 + (t.y - s.start.y) / this.viewport.scale));
    else if (s.kind === "wire")
      s.cursor = t, s.moved || (s.moved = Math.hypot(t.x - s.start.x, t.y - s.start.y) > 3);
    else if (s.kind === "wirePress") {
      if (Math.hypot(t.x - s.start.x, t.y - s.start.y) <= 3) return;
      this.dragFromWire(s, t);
    } else if (s.kind === "bus")
      s.x = Et(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else if (s.kind === "lane")
      s.y = Et(s.y0 + (t.y - s.start.y) / this.viewport.scale, i);
    else if (s.kind === "side")
      s.x = Et(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new yr(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Oi(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Oi(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new ga(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = gd(e.x, e.y, s.x, s.y);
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
    const a = s === "in" ? _p(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = Et(o + (e.x - t.start.x) / this.viewport.scale, L));
      return;
    }
    this.wireSelection.clear();
    const i = yd(this.viewport.toWorld(t.start), s.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new yr(e.net, Et(e.x + t, Math.abs(t) < L ? pt : L))), !0);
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
    return !e || !t ? !1 : (this.history.run(new Oi(e.key, "y", Et(e.y + t, Math.abs(t) < L ? pt : L))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => Ee(e) === t && e.y !== void 0) && this.history.run(new Oi(t, "y", void 0));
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
    this.model.plan.wires.some((i) => Ee(i) === t && i[s] !== void 0) && this.history.run(new Oi(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => ii(e.from) === t && e.x !== void 0) && this.history.run(new yr(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Ge([t.detached], [], l("Delete wire")));
      return;
    }
    const s = So(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new Ge(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    const s = So(this.model, e, t);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    this.history.run(new Ge(s.replaces ? [s.replaces] : [], [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    return ds(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new kb(t, e)), !0);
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
    const s = e && this.model.block(e.id), i = this.model.catalog.get(t), o = s && Bt(s, et(this.model.catalog, s)).find((p) => p.dir === "out" && p.name === e.port), a = s && ds(this.model, s.id, e.port, "out"), r = i && a && Jp(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), d = this.blocks.filter((p) => p.type !== Lt).flatMap((p) => [ne(p, et(this.model.catalog, p)), ...nn(p, et(this.model.catalog, p))]).filter((p) => !!p);
    Object.assign(c, Fv(c, i, r, o, ie(i, c.params), d)), this.placeOnSheet([c]);
    const h = { from: [s.id, e.port], to: [c.id, r] }, u = Sp(this.model, ii(h.from));
    return u !== void 0 && (h.x = u), this.history.run(new qe([new ci([c]), new Ge([], [h])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(i, ea(i, s.x, s.y, this.model)), this.placeOnSheet([i]), this.history.run(new ci([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), s = e && Object.keys(((i = et(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(Ee(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new Ge(e, [], l("Delete wires"))), this.selection.size && s.push(new Hl(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new qe(s, l("Delete"))), this.wireSelection.clear();
  }
  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(t) {
    var r;
    const e = this.wireSelection.ids.has(t) ? this.wireSelection.ids : /* @__PURE__ */ new Set([t]), s = this.model.plan, i = s.wires.filter((c) => e.has(Ee(c))), o = !!((r = s.sheets) != null && r.length), a = Ld(this.model, i, (c) => o ? Ht(s, this.model.block(c)) : void 0);
    a && (this.history.run(a), this.wireSelection.clear());
  }
  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(t) {
    const e = ev(this.model, t);
    return typeof e == "string" ? e : (this.history.run(e), this.selection.clear(), null);
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => Ee(s) === t);
    e.length && (this.history.run(new Ge(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? N0(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && Pp(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.tparams === void 0 || JSON.stringify(e.tparams) === JSON.stringify(o.tparams ?? {})) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new zi(t, e)), a && (a.remove.length || a.add.length) && d.push(new Ge(a.remove, a.add)), r !== void 0 && d.push(new qb(t, r)), s.length && d.push(new cg(s)), !d.length) return !1;
    const h = r !== void 0 && this.selection.has(t);
    return this.history.run(d.length === 1 ? d[0] : new qe(d, s.length ? l("Rename reference") : l("Properties"))), h && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const o = Tb(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = Cb(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(qn(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new iw(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = Bx(ll(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new Fx(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(s).length ? (this.history.run(new Ab(s)), !0) : !1;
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
    this.selection.size && this.history.run(new ga(this.selection.list(), t * pt, e * pt));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Bf(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = Ch(this.model, { blocks: t.blocks, wires: t.wires }, Et(s.x), Et(s.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== Lt && c.type !== _s) ?? i.blocks[0], a = ea(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? kw(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = ak * this.pasteCount, i = Ch(this.model, e, s, s);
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
const rk = 300, lk = 4, ck = 3, Kh = (n, t, e) => ic(n) + [...t].map(([s, i]) => `;${s}=${i.width}x${i.height}`).join("") + (e.length ? JSON.stringify(e) : ""), dk = 5, hk = 20, uk = 1e4;
function bl(n) {
  return n >= 1 ? n.toFixed(1) : n >= 0.01 ? n.toFixed(3) : n > 0 ? "<0.01" : "0";
}
function pk(n) {
  return n >= hk ? "alarm" : n >= dk ? "warn" : "ok";
}
function fk(n, t, e, s) {
  if (!n) return null;
  let i = null;
  if (e && t) {
    const o = s ?? n.plans[t];
    i = o ? bl(o.cpu_pct) : "–";
  }
  return { plan: i, total: bl(n.total.cpu_pct), level: pk(n.total.cpu_pct) };
}
function Gh(n, t, e, s, i, o) {
  const a = [n, l("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs: t, ms: e, pct: bl(s) })];
  return i !== void 0 && o !== void 0 && a.push(l("Avg {avg} ms, max {max} ms per run", { avg: i, max: o })), a;
}
function mk(n, t, e, s) {
  const i = [l("Compute load, last minute")];
  if (e && t) {
    const a = s ?? n.plans[t];
    a ? i.push("", ...Gh(l("This plan"), a.runs_per_min, a.ms_per_min, a.cpu_pct, a.avg_ms, a.max_ms)) : i.push("", l("This plan"), l("Not running"));
  }
  const o = n.total;
  return i.push("", ...Gh(l("All plans"), o.runs_per_min, o.ms_per_min, o.cpu_pct)), i.join(`
`);
}
class yk {
  constructor(t, e, s = uk) {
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
let qh = null;
function Aa() {
  return qh ?? (qh = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([n, t]) => ({
    uPlot: n.default ?? n,
    css: t.default
  }))), qh;
}
const Yn = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"];
var gk = Object.defineProperty, vi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && gk(t, e, i), i;
};
const bk = 0.8, Nc = class Nc extends Dt {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), Aa().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    const { uPlot: i, css: o } = await Aa();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const a = Ex(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const d = a.bool.map((g) => g ? c++ : -1), h = [a.x, ...a.ys.map((g, v) => a.bool[v] ? g.map(($) => $ === null ? null : $ * bk + d[v]) : g)], u = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", p = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: u, grid: { stroke: p, width: 1 }, ticks: { stroke: p, width: 1 } }, x = a.bool.some((g) => !g), y = {
      ...this.size(s),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (g, v) => df(v, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), pe()) },
        { ...m, scale: "y", show: x, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, v) => v === null ? "" : new Date(v * 1e3).toLocaleString(pe()) },
        ...this.keys.map((g, v) => ({
          label: this.labels[g] ?? g,
          scale: a.bool[v] ? "b" : "y",
          stroke: Yn[v % Yn.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: ($, C, w, M) => M === null ? "–" : Xe(a.bool[v] ? a.ys[v][M] === null ? null : a.ys[v][M] === 1 : a.ys[v][M])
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
    this.plot = new i(y, h, s), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? f`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? f`<div class="box"></div>` : f`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Nc.styles = It`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let Ns = Nc;
vi([
  R({ attribute: !1 })
], Ns.prototype, "result");
vi([
  R({ attribute: !1 })
], Ns.prototype, "keys");
vi([
  R({ attribute: !1 })
], Ns.prototype, "labels");
vi([
  R({ type: Number })
], Ns.prototype, "cursor");
vi([
  P()
], Ns.prototype, "loaded");
vi([
  P()
], Ns.prototype, "failed");
$t("yaac-trend", Ns);
const Ff = {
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
}, Hf = {
  win: "Wins",
  lost: "Loses",
  suppressed: "Suppressed",
  release: "Release only",
  overridden: "Overridden"
}, oc = {
  manual: "Manual scene",
  auto: "Automatic scene",
  time: "Time",
  central: "Central"
}, Wf = {
  hand: "Hand",
  protect: "Protection",
  privacy_hand: "Privacy (by hand)",
  privacy: "Privacy",
  cinema: "Cinema",
  shade: "Shade",
  lit: "Light on (lit)",
  auto: "Automatic"
}, vl = {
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
}, Uf = {
  auto: "Automatic",
  deviating: "Deviation",
  paused: "Hand pause",
  frozen: "Frozen",
  off: "Off"
}, vk = [
  ...Object.values(Ff),
  ...Object.values(Hf),
  ...Object.values(oc),
  ...Object.values(Wf),
  ...Object.values(vl),
  ...Object.values(Uf)
], li = (n, t) => t in n ? l(n[t]) : t;
function Na(n) {
  var e;
  if (!n) return "–";
  const t = [`${Math.round(n.bri)} %`];
  return n.ct !== void 0 ? t.push(`${Math.round(n.ct)} K`) : n.hs ? t.push(`H ${Math.round(n.hs[0])} S ${Math.round(n.hs[1])}`) : n.rgb && t.push(`rgb(${n.rgb.map((s) => Math.round(s)).join(", ")})`), (e = n.cycle) != null && e.length && t.push(`⟳ ${n.cycle.length}`), t.join(" · ");
}
function $n(n) {
  return n ? n.rgb ? `rgb(${n.rgb.map((t) => Math.round(t)).join(",")})` : n.hs ? `hsl(${Math.round(n.hs[0])} ${Math.round(n.hs[1])}% 50%)` : n.ct !== void 0 ? ls(n.ct) : null : null;
}
const Xh = { win: 0 };
function xk(n) {
  return ((n == null ? void 0 : n.claims) ?? []).map((e, s) => ({ c: e, i: s })).sort((e, s) => (Xh[e.c.state] ?? 1) - (Xh[s.c.state] ?? 1) || s.c.prio - e.c.prio || e.i - s.i).map(({ c: e, i: s }) => ({
    key: `${e.src}|${e.scene ?? ""}|${s}`,
    source: e.kind === "central" ? l("Central") : e.source ?? e.src,
    scene: e.scene === null || e.scene === void 0 ? "" : String(e.scene),
    kind: e.kind,
    kindLabel: li(oc, e.kind),
    prio: e.prio,
    state: e.state,
    stateLabel: li(Hf, e.state),
    reasons: (e.reasons ?? []).map((i) => li(Ff, i)),
    levelText: e.state === "release" ? "–" : Na(e.level),
    css: $n(e.level)
  }));
}
function $k(n, t) {
  var h, u, p, m;
  const e = n ?? {}, s = e.scene !== null && e.scene !== void 0 ? (h = e.scenes) == null ? void 0 : h[String(e.scene)] : void 0, i = (x) => {
    var y, b;
    return ((b = (y = e.scenes) == null ? void 0 : y[x]) == null ? void 0 : b.name) ?? x;
  }, o = (x) => x && typeof x == "object" && !Array.isArray(x) ? x : {}, a = [];
  for (const [x, y] of Object.entries(o(e.learned)))
    for (const [b, g] of Object.entries(o(y))) {
      const v = g;
      a.push({ scene: i(x), lamp: b, levelText: Na(v), css: $n(v) });
    }
  const r = [], c = [];
  for (const [x, y] of Object.entries(o(e.time_adapt)))
    for (const [b, g] of Object.entries(o(y))) {
      const v = o(g);
      typeof v.scale == "number" && (r.push({ scene: i(x), lamp: b, scale: v.scale, col: v.col !== null && v.col !== void 0, learned: !!v.learned }), c.push(`${i(x)} / ${b}: ${l("Scale {pct} %", { pct: Math.round(v.scale * 100) })}`));
    }
  const d = (u = t == null ? void 0 : t.claims) == null ? void 0 : u.find((x) => x.state === "win");
  return {
    sceneName: e.scene_name || (s == null ? void 0 : s.name) || "–",
    kindLabel: s ? li(oc, s.kind) : "",
    manual: e.manual === null || e.manual === void 0 || e.manual === "" ? null : ((m = (p = e.scenes) == null ? void 0 : p[String(e.manual)]) == null ? void 0 : m.name) ?? String(e.manual),
    auto: !!e.auto,
    present: !!e.present,
    why: e.why_text ?? e.why ?? "",
    learned: a.length,
    learnedRows: a,
    adaptRows: r,
    scales: c,
    lamp: t ? { owner: String(t.owner ?? "–"), levelText: Na((d == null ? void 0 : d.level) ?? null), css: $n((d == null ? void 0 : d.level) ?? null) } : null
  };
}
function wk(n) {
  return Object.entries((n == null ? void 0 : n.covers) ?? {}).map(([t, e]) => ({
    cover: t,
    pos: e.pos ?? null,
    tilt: e.tilt ?? null,
    layer: e.layer ?? "",
    layerLabel: e.layer ? li(Wf, e.layer) : "–",
    flags: Object.entries(e.flags ?? {}).filter(([s, i]) => i && s in vl).map(([s]) => l(vl[s])),
    why: e.why_text ?? e.why ?? ""
  }));
}
function kk(n, t = Date.now() / 1e3) {
  const e = (n == null ? void 0 : n.phase) ?? "off", s = (n == null ? void 0 : n.until) ?? null;
  return {
    phase: e,
    phaseLabel: li(Uf, e),
    since: (n == null ? void 0 : n.since) ?? null,
    until: s,
    remainMin: s === null ? null : Math.max(0, Math.round((s - t) / 60))
  };
}
const Mk = [1, 3, 6, 12, 24], Vf = 6;
function Do(n, t, e) {
  if (!t.length) return;
  let s = n.t.length;
  for (; s > 0 && n.t[s - 1] >= t[0]; ) s--;
  n.t.length = s, n.v.length = s;
  for (let i = 0; i < t.length; i++)
    n.t.push(t[i]), n.v.push(e[i]);
}
function Cr(n, t) {
  let e = 0;
  for (; e + 1 < n.t.length && n.t[e + 1] <= t; ) e++;
  e > 0 && (n.t.splice(0, e), n.v.splice(0, e));
}
const Jh = (n) => `${n[0]}|${n[1]}|${JSON.stringify(n[2])}`;
function Yh(n, t) {
  if (!(t != null && t.length)) return;
  const e = new Set(n.slice(-200).map(Jh));
  for (const s of t) e.has(Jh(s)) || n.push(s);
}
function Sk(n, t, e = 86400, s = e / 1e3) {
  var c, d, h, u, p, m, x, y, b, g, v;
  if (t.deleted) return { ...n, deleted: !0 };
  const i = { ...n, now: t.now, seq: t.seq, blocks: n.blocks.slice(), events: n.events }, o = t.now - e;
  let a = !1;
  const r = new Map(n.blocks.map(($, C) => [`${$.plan}/${$.block}`, C]));
  for (const $ of t.blocks) {
    const C = r.get(`${$.plan}/${$.block}`);
    if (C === void 0) continue;
    const w = !!((c = $.ports) != null && c.some((k) => k.t.length) || (d = $.status) != null && d.t.length || (h = $.errors) != null && h.t.length || (p = (u = $.adapter) == null ? void 0 : u.fields) != null && p.some((k) => k.t.length) || (x = (m = $.adapter) == null ? void 0 : m.state) != null && x.t.length || (b = (y = $.adapter) == null ? void 0 : y.events) != null && b.length);
    if (!w && ((g = $.adapter) == null ? void 0 : g.current) === void 0) continue;
    w && (a = !0);
    let M = n.blocks[C];
    M = { ...M, ports: M.ports.slice(), status: { t: M.status.t.slice(), v: M.status.v.slice() }, errors: { t: M.errors.t.slice(), v: M.errors.v.slice() } };
    const O = (k, E) => {
      const z = new Map(k.map((B, X) => [B.key, X]));
      for (const B of E ?? []) {
        const X = z.get(B.key);
        if (X === void 0) continue;
        const Y = { ...k[X], t: k[X].t.slice(), v: k[X].v.slice() };
        Do(Y, B.t, B.v), Cr(Y, o), k[X] = Y;
      }
    };
    if (O(M.ports, $.ports), $.status && Do(M.status, $.status.t, $.status.v), $.errors && Do(M.errors, $.errors.t, $.errors.v), M.adapter && $.adapter) {
      const k = M.adapter.fields.slice();
      O(k, $.adapter.fields);
      const E = { t: M.adapter.state.t.slice(), v: M.adapter.state.v.slice() };
      $.adapter.state && Do(E, $.adapter.state.t, $.adapter.state.v);
      const z = M.adapter.events.slice();
      Yh(z, $.adapter.events), M = { ...M, adapter: { ...M.adapter, fields: k, state: E, events: z, current: $.adapter.current !== void 0 ? $.adapter.current : M.adapter.current } };
    }
    Cr(M.status, o), Cr(M.errors, o), i.blocks[C] = M;
  }
  return (v = t.events) != null && v.length && (i.events = n.events.slice(), Yh(i.events, t.events), a = !0), (a || t.now - n.end >= s) && (i.end = Math.max(n.end, t.now)), i;
}
function Kf(n) {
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
function Gf(n) {
  return n ? Array.isArray(n) ? n[0] === "ct" ? ls(n[1]) : n[0] === "hs" ? `hsl(${Math.round(n[1])} ${Math.round(n[2])}% 50%)` : n[0] === "rgb" ? di([n[1], n[2], n[3]]) : Fp([n[1], n[2], n[3], n[4], n[5], 100]) : $n(n) : null;
}
function Pa(n, t, e, s, i) {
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
function ac(n, t, e) {
  let s = 0, i = n.length - 1, o = -1;
  for (; s <= i; ) {
    const a = s + i >> 1;
    n[a] <= e ? (o = a, s = a + 1) : i = a - 1;
  }
  return o < 0 ? void 0 : t[o];
}
function _k(n, t, e, s, i) {
  const o = n.v.map((p) => Gf(Kf(p))), a = Pa(n.t, o, e, s, i);
  if (!t) return a;
  const r = t.t, c = t.v, d = [], h = (p) => {
    const m = d[d.length - 1];
    m && m.t1 === p.t0 && m.value === p.value ? m.t1 = p.t1 : d.push(p);
  };
  let u = 0;
  for (const p of a) {
    for (; u < r.length && r[u] <= p.t0; ) u++;
    let m = u > 0 ? c[u - 1] : void 0, x = p.t0, y = u;
    const b = (g) => g != null && g <= 0;
    for (; y < r.length && r[y] < p.t1; )
      h({ t0: x, t1: r[y], value: b(m) ? null : p.value }), x = r[y], m = c[y], y++;
    h({ t0: x, t1: p.t1, value: b(m) ? null : p.value });
  }
  return d;
}
function Ek(n, t) {
  const e = [];
  for (const [s, i, o] of n.events) {
    if (i !== "stop" && i !== "restart") continue;
    (o && typeof o.plan == "string" ? o.plan : t) === t && e.push(s);
  }
  return e.sort((s, i) => s - i);
}
function xi(n) {
  const t = n.key.indexOf("#~");
  return t >= 0 ? n.key.slice(t + 2) : n.port;
}
const Ok = {
  rgb_color: ["Red", "Green", "Blue"],
  rgb: ["Red", "Green", "Blue"],
  rgbw_color: ["Red", "Green", "Blue", "White"],
  rgbw: ["Red", "Green", "Blue", "White"],
  rgbww_color: ["Red", "Green", "Blue", "Cold white", "Warm white"],
  rgbww: ["Red", "Green", "Blue", "Cold white", "Warm white"],
  hs_color: ["Hue", "Saturation"],
  hs: ["Hue", "Saturation"],
  xy_color: ["x", "y"],
  xy: ["x", "y"]
}, Zh = {
  brightness_pct: "Brightness",
  bri: "Brightness",
  brightness: "Brightness",
  color_temp_kelvin: "Colour temperature",
  ct: "Colour temperature",
  effect: "Effect",
  on: "On",
  mode: "Mode",
  prio: "Priority",
  claims: "Claims",
  active: "Active claims",
  owned: "Owned",
  owner: "Owner",
  hand: "Hand pause",
  lock: "Locked",
  fading: "Fading"
}, Qh = { BRI: "BRI (brightness output)" };
function Tk(n) {
  return n === "Set" && pe() === "de" ? "Gesetzt" : l(n);
}
const Ck = (n) => !!n.path && (n.path === "#len" || n.path.endsWith(".#len"));
function La(n) {
  var s;
  if (n === "#len") return l("(number of values)");
  if (n.endsWith(".#len")) return l("{name} (number of values)", { name: La(n.slice(0, -5)) });
  if (n.startsWith("base.")) return l("Base · {name}", { name: La(n.slice(5)) });
  const t = /^(\w+)\.(\d+)$/.exec(n), e = t ? (s = Ok[t[1]]) == null ? void 0 : s[Number(t[2])] : void 0;
  return e ? l(e) : Zh[n] ? l(Zh[n]) : n;
}
function xl(n) {
  return n.meta ? qf(n) : n.path ? La(n.path) : Qh[n.port] ? l(Qh[n.port]) : n.port;
}
function eo(n) {
  return n.meta ? xi(n) : n.path ? `${n.port}.${n.path}` : n.port;
}
function qf(n) {
  if (n.meta) {
    const t = xi(n), e = t.indexOf("."), s = Tk(n.meta.label);
    return e > 0 ? `${t.slice(0, e)} ${s}` : s;
  }
  return n.path ? `${n.port} · ${La(n.path)}` : xl(n);
}
const Ia = qf;
function rc(n) {
  var t;
  return [...n.ports, ...((t = n.adapter) == null ? void 0 : t.fields) ?? []];
}
const tu = /* @__PURE__ */ new WeakMap();
function en(n) {
  var e;
  let t = tu.get(n);
  if (!t) {
    const s = rc(n);
    t = { all: s, byKey: /* @__PURE__ */ new Map(), order: /* @__PURE__ */ new Map(), byField: /* @__PURE__ */ new Map() }, s.forEach((i, o) => {
      t.byKey.set(i.key, i), t.order.set(i.key, o);
    });
    for (const i of ((e = n.adapter) == null ? void 0 : e.fields) ?? []) t.byField.set(xi(i), i);
    tu.set(n, t);
  }
  return t;
}
function Xf(n, t) {
  return en(n).byField.get(xi(t).replace("col", "bri")) ?? null;
}
function Jf(n, t) {
  return n.neg && n.type === "BOOL" && typeof t == "number" && !Number.isNaN(t) ? t ? 0 : 1 : t;
}
function lc(n) {
  const t = n.v;
  return n.neg && n.type === "BOOL" ? t.map((e) => Jf(n, e)) : t;
}
const Yf = (n) => n.meta ? n.meta.kind === "line" : n.enc === "num" && n.type !== "BOOL", Ak = (n) => {
  var t;
  return ((t = n.meta) == null ? void 0 : t.kind) === "colour";
}, Nk = (n) => n.meta ? n.meta.kind === "lane" : !Yf(n), Pk = /(^|\.)(rgb_color|rgb|rgbw_color|rgbw|rgbww_color|rgbww|hs_color|hs)\.\d$/, Lk = /(^|\.)(hs_color|hs)\.[01]$/, Ik = (n) => !n.meta && !!n.path && Pk.test(n.path), Rk = (n) => !!n.path && Lk.test(n.path);
function jk(n) {
  if (Ik(n)) return "col";
  let t = 0;
  for (const e of lc(n)) typeof e == "number" && Number.isFinite(e) && (t = Math.max(t, Math.abs(e)));
  return t <= 10 ? "cnt" : t <= 100 ? "pct" : t <= 400 ? "col" : "big";
}
function eu(n, t, e, s = null) {
  if (e === "lanes") return l("States (lanes)");
  if (!n) return "";
  const i = n.unit ? ` (${n.unit})` : "";
  if (n.id.startsWith("g:")) {
    if (n.id === "g:bri" && n.series.length > 1) return l("Brightness: set vs. read back (%)");
    const c = [...new Set(n.series.map((d) => d.label))];
    return `${c.length > 2 ? `${c.slice(0, 2).join(" / ")} …` : c.join(" / ")}${i}`;
  }
  const o = n.id.startsWith("u::") ? n.id.slice(3) : "";
  if (s === "lamp" && o)
    return l(o === "cnt" ? "Status numbers (priority, claims)" : o === "pct" ? "Brightness %" : o === "col" ? "Colour channels (RGB / HS)" : "Values");
  const a = new Set(t.filter((c) => n.series.some((d) => d.key === c.key)).map((c) => c.dir));
  return `${a.has("hidden") && a.size === 1 ? l("Internal state") : a.has("in") && a.has("out") ? `${l("Inputs")} / ${l("Outputs")}` : a.has("in") ? l("Inputs") : a.has("out") ? l("Outputs") : l("Internal state")}${i}`;
}
function Dk(n, t, e) {
  if (n.length < 2 || n[1] - n[0] >= 60 || t > 2 * 86400) return df(n, t, e);
  const s = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }), i = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return n.map((o, a) => {
    const r = new Date(o * 1e3), c = r.getHours() === 0 && r.getMinutes() === 0 && r.getSeconds() === 0;
    return a === 0 || c ? `${s.format(r)}
${i.format(r)}` : s.format(r);
  });
}
function zk(n, t, e) {
  return n !== null ? l("State at cursor · {time}", { time: new Date(n * 1e3).toLocaleTimeString(e, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }) }) : t ? l("Current state · now") : l("State at end of range");
}
const Bk = 5;
function su(n, t, e, s) {
  const [i, o] = n ?? t, a = t[1] - t[0], r = Math.min(a, Math.max(Bk, (o - i) * s));
  if (r >= a - 1e-6) return null;
  const c = Math.min(o, Math.max(i, e)), d = o > i ? (c - i) / (o - i) : 0.5;
  let h = c - d * r;
  return h = Math.min(Math.max(h, t[0]), t[1] - r), [h, h + r];
}
function Ar(n, t, e) {
  if (!n) return null;
  const s = n[1] - n[0], i = Math.min(Math.max(n[0] + e, t[0]), t[1] - s);
  return [i, i + s];
}
function Zf(n, t) {
  var a, r;
  const e = /* @__PURE__ */ new Map(), s = [], i = [];
  for (const c of en(n).all)
    if (t.has(c.key))
      if (Ak(c)) i.push(c.key);
      else if (Yf(c)) {
        const d = c.meta ? `g:${c.meta.group}` : c.unit ? `u:${c.unit}` : `u::${jk(c)}`;
        let h = e.get(d);
        h || e.set(d, h = { id: d, unit: ((a = c.meta) == null ? void 0 : a.unit) ?? c.unit ?? "", series: [] }), h.series.push({ key: c.key, label: Ia(c), raw: eo(c), ...(r = c.meta) != null && r.dashed || /^act|^read/.test(xi(c)) && c.meta ? { dashed: !0 } : {}, ...c.agg_t0 !== void 0 ? { agg_t0: c.agg_t0 } : {} });
      } else Nk(c) && s.push(c.key);
  const o = e.get("u::col");
  if (o) {
    const c = o.series.filter((d) => {
      const h = en(n).byKey.get(d.key);
      return !!h && Rk(h);
    });
    if (c.length && c.length < o.series.length) for (const d of c) d.scale = "y2";
  }
  return { charts: [...e.values()], lanes: s, colours: i };
}
function Fk(n, t, e, s, i = []) {
  const o = en(n).byKey, a = /* @__PURE__ */ new Set([e, s]), r = t.series.map((h) => o.get(h.key));
  for (const h of r) for (const u of (h == null ? void 0 : h.t) ?? []) u > e && u < s && a.add(u);
  for (const h of i) h > e && h < s && a.add(h);
  const c = [...a].sort((h, u) => h - u), d = [c];
  for (const h of r) {
    const u = [];
    let p = -1;
    const m = (h == null ? void 0 : h.t) ?? [], x = (h == null ? void 0 : h.v) ?? [];
    for (const y of c) {
      for (; p + 1 < m.length && m[p + 1] <= y; ) p++;
      let b = p >= 0 ? x[p] : null;
      b !== null && i.some((g) => g > m[p] && g <= y) && (b = null), u.push(b === void 0 || Number.isNaN(b) ? null : b);
    }
    d.push(u);
  }
  return d;
}
function Hk(n) {
  return n[0] === "ct" ? `${Math.round(n[1])} K` : `${n[0]} ${n.slice(1).map((t) => Math.round(t)).join(",")}`;
}
function Wk(n, t, e, s) {
  var d;
  const i = Zf(n, t), o = en(n).byKey, a = (h, u = h.v) => {
    let p = 0, m = h.t.length - 1, x = -1;
    for (; p <= m; ) {
      const y = p + m >> 1;
      h.t[y] <= e ? (x = y, p = y + 1) : m = y - 1;
    }
    return x < 0 || s.some((y) => y > h.t[x] && y <= e) ? null : u[x];
  }, r = [], c = "–";
  for (const h of i.charts)
    for (const u of h.series) {
      const p = o.get(u.key), m = p ? a(p) : null, x = typeof m == "number" && !Number.isNaN(m);
      r.push({ key: u.key, label: u.label, raw: u.raw ?? u.key, group: h.id, kind: "num", text: x ? `${Xe(m)}${h.unit ? ` ${h.unit}` : ""}` : c, css: null });
    }
  for (const h of i.colours) {
    const u = o.get(h);
    if (!u) continue;
    const p = Xf(n, u), m = a(u), x = typeof m == "string" ? Kf(m) : null, y = p ? a(p) : null, b = typeof y == "number" && y <= 0;
    r.push({ key: h, label: Ia(u), raw: eo(u), group: "colour", kind: "colour", text: x ? Hk(x) : c, css: x && !b ? Gf(x) : null });
  }
  for (const h of i.lanes) {
    const u = o.get(h);
    if (!u) continue;
    const p = a(u, lc(u));
    let m = c;
    typeof p == "string" ? m = p === "" ? c : p : typeof p == "number" && (m = u.type === "BOOL" || ((d = u.meta) == null ? void 0 : d.kind) === "lane" && (p === 0 || p === 1) ? l(p ? "on" : "off") : Xe(p)), r.push({ key: h, label: Ia(u), raw: eo(u), group: "lane", kind: "lane", text: m, css: null });
  }
  return r;
}
const Qf = (n) => n.t.length <= 1, Uk = (n) => n.v.every((t) => t == null || typeof t == "number" && Number.isNaN(t)), Nr = (n) => Qf(n) || Uk(n) || Ck(n);
function $l(n) {
  var s;
  const t = /* @__PURE__ */ new Set();
  if (n.adapter) {
    for (const i of n.adapter.fields) ((s = i.meta) == null ? void 0 : s.kind) !== "marker" && !Nr(i) && t.add(i.key);
    for (const i of n.ports) i.dir === "out" && !Nr(i) && t.add(i.key);
    return t;
  }
  let e = 0;
  for (const i of n.ports)
    Nr(i) || (i.dir === "out" || i.dir === "in" && e++ < 8) && t.add(i.key);
  return t;
}
function Vk(n, t, e) {
  const s = new Set(rc(e).map((a) => a.key));
  if (!n || !t) return { visible: $l(e), known: s };
  const i = $l(e), o = /* @__PURE__ */ new Set();
  for (const a of s) (t.has(a) ? n.has(a) : i.has(a)) && o.add(a);
  return { visible: o, known: s };
}
function Kk(n) {
  const t = { in: 0, out: 1, hidden: 2 }, e = [], s = /* @__PURE__ */ new Map();
  for (const i of n.ports) {
    const o = `${i.dir}\0${i.port}`, a = s.get(o);
    if (a) a.keys.push(i.key);
    else {
      const r = { dir: i.dir, port: i.port, keys: [i.key] };
      s.set(o, r), e.push(r);
    }
  }
  return e.sort((i, o) => t[i.dir] - t[o.dir]);
}
function nu(n, t, e) {
  return t === null ? e ?? n.v[n.v.length - 1] ?? null : ac(n.t, n.v, t) ?? null;
}
const cc = { ok: "OK", invalid: "Invalid", error: "Error" }, tm = {
  start: "Plan started",
  stop: "Plan stopped",
  save: "Plan saved",
  restart: "Restart",
  force: "Forced",
  hand: "Manual value",
  write: "Written by YAAC",
  write_blocked: "Write blocked",
  write_failed: "Write failed",
  error: "Block error",
  tune: "Block tuned",
  fired: "Fired again",
  ctx: "Origin: {origin}",
  learn: "Learned: {scene}",
  learned: "Learned: {scene}",
  hand_on: "Hand change",
  hand_off: "Hand pause ended",
  origin: "Origin: {origin}"
}, em = {
  yaac: "YAAC",
  user: "User",
  automation: "Automation",
  other: "Other"
};
function Gk(n, t) {
  switch (n) {
    case "write":
      return { glyph: "▼", colour: "#4e79a7" };
    case "fired":
      return { glyph: "◇", colour: "#59a14f" };
    case "tune":
      return { glyph: "■", colour: "#f28e2b" };
    case "hand_on":
    case "hand_off":
      return { glyph: "◆", colour: "#f28e2b" };
    case "error":
    case "denied":
    case "write_blocked":
    case "write_failed":
      return { glyph: "✕", colour: "#e15759" };
    case "ctx":
    case "origin": {
      const e = String((t == null ? void 0 : t.origin) ?? "");
      return { glyph: "●", colour: e === "user" ? "#e15759" : e === "automation" ? "#b07aa1" : e === "yaac" ? "#76b7b2" : "#9c755f" };
    }
    default:
      return { glyph: "◆", colour: "" };
  }
}
const Vn = (n) => n == null ? "–" : typeof n == "object" ? JSON.stringify(n) : String(n);
function qk(n, t = "") {
  if (!n) return "";
  if (t === "write" && n.entity !== void 0) {
    const e = n.trigger !== void 0 && n.trigger !== null && n.trigger !== "" ? ` (${Vn(n.trigger)})` : "";
    return `${Vn(n.entity)} → ${Vn(n.new)}${e}`;
  }
  return t === "tune" && n.param !== void 0 ? `${Vn(n.param)}: ${Vn(n.old)} → ${Vn(n.new)}` : Object.entries(n).filter(([, e]) => e != null && typeof e != "object").map(([e, s]) => `${e}: ${s}`).join(", ");
}
function Xk(n, t, e, s) {
  var a;
  const i = [], o = (r, c, d) => {
    if (r < e || r > s || d && typeof d.plan == "string" && d.plan !== t.plan && c !== "write") return;
    const h = tm[c], u = (d == null ? void 0 : d.scene) ?? (d == null ? void 0 : d.name) ?? "", p = String((d == null ? void 0 : d.origin) ?? ""), m = p ? l(em[p] ?? p) : "";
    i.push({ t: r, kind: c, label: h ? l(h, { scene: String(u), origin: m }) : c, detail: qk(d, c), ...Gk(c, d) });
  };
  for (const [r, c, d] of n.events) o(r, c, d);
  for (const [r, c, d] of ((a = t.adapter) == null ? void 0 : a.events) ?? []) o(r, c, d);
  return i.sort((r, c) => r.t - c.t);
}
function iu(n, t, e, s) {
  var o;
  const i = (o = n.adapter) == null ? void 0 : o.fields.find((a) => xi(a) === "hand");
  return i ? Pa(i.t, i.v, t, e, s).filter((a) => !!a.value).map((a) => ({ t0: a.t0, t1: a.t1 })) : [];
}
function ou(n, t, e) {
  const s = [], i = (a, r) => {
    const c = Math.max(a, t), d = Math.min(r, e);
    d > c && s.push({ t0: c, t1: d });
  };
  let o = -1 / 0;
  for (const [a, r] of n)
    a !== null && i(o, a), r !== null && (o = r);
  return o > -1 / 0 && i(o, e), s;
}
const Pr = (n) => n.kind === "block" ? `block:${n.plan}/${n.block}` : n.kind === "entity" ? `entity:${n.entity}` : `blocks:${n.items.map((t) => `${t.plan}/${t.block}`).join(",")}`;
function Jk(n) {
  const t = n;
  if (!t || typeof t != "object") return null;
  const e = (s) => typeof s == "string" && s !== "";
  if (t.kind === "block") return e(t.plan) && e(t.block) ? { kind: "block", plan: t.plan, block: t.block } : null;
  if (t.kind === "entity") return e(t.entity) ? { kind: "entity", entity: t.entity } : null;
  if (t.kind === "blocks" && Array.isArray(t.items)) {
    const s = t.items.filter((i) => i && e(i.plan) && e(i.block)).slice(0, Vf).map((i) => ({ plan: i.plan, block: i.block }));
    return s.length ? { kind: "blocks", items: s } : null;
  }
  return null;
}
function Yk(n, t, e) {
  const s = n.kind === "blocks" ? n.items.slice() : t.slice();
  return !s.some((i) => i.plan === e.plan && i.block === e.block) && s.length < Vf && s.push({ plan: e.plan, block: e.block }), s.length === 1 ? { kind: "block", ...s[0] } : { kind: "blocks", items: s };
}
function Zk(n, t) {
  if (n.kind !== "blocks") return n;
  const e = n.items.filter((s) => !(s.plan === t.plan && s.block === t.block));
  return e.length ? e.length === 1 ? { kind: "block", ...e[0] } : { kind: "blocks", items: e } : null;
}
function Qk(n, t) {
  const e = t.trim().toLowerCase(), s = (...c) => !e || c.some((d) => d && d.toLowerCase().includes(e)), i = [], o = new Set(n.plans.map((c) => c.plan));
  for (const c of n.plans) {
    const d = c.blocks.filter((h) => s(c.name, h.title, h.type, h.block, h.entity, c.plan)).map((h) => {
      const u = { kind: "block", plan: c.plan, block: h.block };
      return { key: Pr(u), label: h.title || h.block, detail: [h.type, h.entity].filter(Boolean).join(" · "), subject: u };
    });
    d.length && i.push({ group: c.name || c.plan, items: d });
  }
  const a = /* @__PURE__ */ new Map();
  for (const c of n.recorded_only) {
    if (!s(c.plan, c.title, c.type, c.block)) continue;
    const d = { kind: "block", plan: c.plan, block: c.block }, h = o.has(c.plan) ? c.plan : `${c.plan} ${l("(deleted)")}`;
    a.has(h) || a.set(h, []), a.get(h).push({ key: Pr(d), label: c.title || c.block, detail: c.type, subject: d });
  }
  for (const [c, d] of a) {
    const h = i.find((u) => u.group === c);
    h ? h.items.push(...d) : i.push({ group: c, items: d });
  }
  const r = Object.entries(n.entities).filter(([c]) => s(c)).map(([c, d]) => {
    const h = { kind: "entity", entity: c };
    return { key: Pr(h), label: c, detail: d.map((u) => u.type).join(", "), subject: h };
  }).sort((c, d) => c.label.localeCompare(d.label));
  return r.length && i.push({ group: l("Entity"), items: r }), i;
}
const zo = (n) => n.replace(/[^\w.-]+/g, "_");
function t1(n, t) {
  var o;
  const e = (a) => String(a).padStart(2, "0"), s = `${t.getFullYear()}${e(t.getMonth() + 1)}${e(t.getDate())}-${e(t.getHours())}${e(t.getMinutes())}`;
  return `yaac-debug-${n.kind === "block" ? `${zo(n.plan)}-${zo(n.block)}` : n.kind === "entity" ? `entity-${zo(n.entity)}` : `${n.items.length}blocks-${zo(((o = n.items[0]) == null ? void 0 : o.block) ?? "")}`}-${s}.json`;
}
const e1 = [
  "Brightness",
  "Set",
  "Read back",
  "Colour (set)",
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
  "Sun",
  "States (lanes)",
  "Brightness: set vs. read back (%)",
  "Status numbers (priority, claims)",
  "Brightness %",
  "Colour channels (RGB / HS)",
  "Values",
  "Hue",
  "Saturation",
  "Red",
  "Green",
  "Blue",
  "White",
  "Cold white",
  "Warm white",
  "Colour temperature",
  "Effect",
  "x",
  "y",
  "On",
  "Mode",
  "Priority",
  "Claims",
  "Active claims",
  "Owned",
  "Base · {name}",
  "{name} (number of values)",
  "(number of values)",
  "BRI (brightness output)",
  "Internal state",
  "Inputs",
  "Outputs",
  "Current state · now",
  "State at end of range"
];
[
  .../* @__PURE__ */ new Set([...Object.values(cc), ...Object.values(tm), ...Object.values(em), ...e1, ...vk])
];
var s1 = Object.defineProperty, An = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && s1(t, e, i), i;
};
const po = It`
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
`, au = (n) => n === null ? "–" : new Date(n * 1e3).toLocaleTimeString(pe(), { hour: "2-digit", minute: "2-digit" }), Hi = (n) => n ? "●" : "○", Pc = class Pc extends Dt {
  constructor() {
    super(...arguments), this.data = null;
  }
  render() {
    var s;
    const t = this.data;
    if (!t) return f`<div class="muted">${l("No data recorded yet")}</div>`;
    const e = xk(t);
    return f`
      <div class="kv">
        <span><span class="k">${l("Owner")}</span>${t.owner ?? l("Not driven")}</span>
        <span><span class="k">${l("Hand pause")}</span>${Hi(t.hand)}</span>
        <span><span class="k">${l("Locked")}</span>${Hi(t.lock)}</span>
        <span><span class="k">${l("Fading")}</span>${Hi(t.fading)}</span>
      </div>
      ${t.why_text ?? t.why ? f`<div class="kv"><span><span class="k">${l("Why")}</span>${t.why_text ?? t.why}</span></div>` : ""}
      <h4>${l("Claims")} · ${e.length === 0 ? l("No claims") : e.length === 1 ? l("1 claim") : l("{n} claims", { n: e.length })}</h4>
      ${e.length ? f`<table>
            <tr><th>${l("Source")}</th><th>${l("Scene")}</th><th>${l("Kind")}</th><th>${l("Priority")}</th><th>${l("Level")}</th><th>${l("State")}</th><th>${l("Why")}</th></tr>
            ${e.map(
      (i) => f`<tr class=${i.state}>
                <td>${i.source}</td><td>${i.scene}</td><td>${i.kindLabel}</td><td>${i.prio}</td>
                <td>${i.css ? f`<span class="sw" style="background:${i.css}"></span>` : ""}${i.levelText}</td>
                <td>${i.stateLabel}</td><td class="reasons">${i.reasons.join("; ")}</td></tr>`
    )}</table>` : ""}
      ${t.base !== void 0 ? f`<div class="kv" style="margin-top:6px"><span><span class="k">${l("Base (state before the first claim)")}</span>
            ${((s = t.base) == null ? void 0 : s.bri) === 0 && !$n(t.base) ? l("Off") : f`${$n(t.base) ? f`<span class="sw" style="background:${$n(t.base)}"></span>` : ""}${Na(t.base)}`}</span></div>` : ""}`;
  }
};
Pc.styles = po;
let Ra = Pc;
An([
  R({ attribute: !1 })
], Ra.prototype, "data");
const Lc = class Lc extends Dt {
  constructor() {
    super(...arguments), this.data = null, this.lamp = null;
  }
  render() {
    if (!this.data) return f`<div class="muted">${l("No data recorded yet")}</div>`;
    const t = $k(this.data, this.lamp);
    return f`
      <div class="kv">
        <span><span class="k">${l("Active scene")}</span>${t.sceneName}${t.kindLabel ? f` <span class="muted">(${t.kindLabel})</span>` : ""}</span>
        <span><span class="k">${l("Manual scene")}</span>${t.manual ?? l("None")}</span>
        <span><span class="k">${l("Automation on")}</span>${Hi(t.auto)}</span>
        <span><span class="k">${l("Present")}</span>${Hi(t.present)}</span>
      </div>
      ${t.why ? f`<div class="kv"><span><span class="k">${l("Why")}</span>${t.why}</span></div>` : ""}
      ${t.lamp ? f`<div class="kv"><span><span class="k">${l("Owner")}</span>${t.lamp.owner}</span>
            <span>${t.lamp.css ? f`<span class="sw" style="background:${t.lamp.css}"></span>` : ""}${t.lamp.levelText}</span></div>` : ""}
      <div class="kv"><span><span class="k">${l("Learned levels")}</span>${t.learned}</span></div>
      ${t.learnedRows.length ? f`<table>${t.learnedRows.map(
      (e) => f`<tr><td>${e.scene}</td><td>${e.lamp}</td><td>${e.css ? f`<span class="sw" style="background:${e.css}"></span>` : ""}${e.levelText}</td></tr>`
    )}</table>` : ""}
      ${t.adaptRows.length ? f`<h4>${l("Time curve adaptation")}</h4><table>${t.adaptRows.map(
      (e) => f`<tr><td>${e.scene}</td><td>${e.lamp}</td><td>${l("Scale {pct} %", { pct: Math.round(e.scale * 100) })}</td>
              <td class="reasons">${e.col ? f`${l("Colour taken from the hand change")}<br>` : ""}${e.learned ? l("permanent (learned)") : l("this time window only")}</td></tr>`
    )}</table>` : ""}`;
  }
};
Lc.styles = po;
let so = Lc;
An([
  R({ attribute: !1 })
], so.prototype, "data");
An([
  R({ attribute: !1 })
], so.prototype, "lamp");
const Ic = class Ic extends Dt {
  constructor() {
    super(...arguments), this.data = null;
  }
  render() {
    if (!this.data) return f`<div class="muted">${l("No data recorded yet")}</div>`;
    const t = wk(this.data);
    return f`
      ${this.data.profile ? f`<div class="kv"><span><span class="k">${l("Profile")}</span>${this.data.profile}</span></div>` : ""}
      <h4>${l("Covers")}</h4>
      <table>
        <tr><th></th><th>${l("Position")}</th><th>${l("Tilt")}</th><th>${l("Layer")}</th><th>${l("Why")}</th></tr>
        ${t.map(
      (e) => f`<tr><td>${e.cover}</td><td>${e.pos ?? "–"}${e.pos === null ? "" : " %"}</td><td>${e.tilt ?? "–"}${e.tilt === null ? "" : " %"}</td>
            <td>${e.layerLabel}${e.flags.map((s) => f` <span class="chip">${s}</span>`)}</td><td class="reasons">${e.why}</td></tr>`
    )}
      </table>`;
  }
};
Ic.styles = po;
let ja = Ic;
An([
  R({ attribute: !1 })
], ja.prototype, "data");
const Rc = class Rc extends Dt {
  constructor() {
    super(...arguments), this.data = null, this.now = 0;
  }
  render() {
    if (!this.data) return f`<div class="muted">${l("No data recorded yet")}</div>`;
    const t = kk(this.data, this.now || void 0);
    return f`<div class="kv">
      <span>${t.phaseLabel}</span>
      ${t.phase === "deviating" && t.since !== null ? f`<span>${l("Deviating since {time}", { time: au(t.since) })}</span>` : ""}
      ${t.phase === "paused" && t.until !== null ? f`<span>${l("Paused until {time}", { time: au(t.until) })}</span><span><span class="k">${l("Remaining")}</span>${t.remainMin} min</span>` : ""}
    </div>`;
  }
};
Rc.styles = po;
let no = Rc;
An([
  R({ attribute: !1 })
], no.prototype, "data");
An([
  R({ type: Number })
], no.prototype, "now");
const jc = class jc extends Dt {
  constructor() {
    super(...arguments), this.data = null;
  }
  render() {
    return f`<pre>${this.data === null ? l("No data recorded yet") : JSON.stringify(this.data, null, 2)}</pre>`;
  }
};
jc.styles = po;
let Da = jc;
An([
  R({ attribute: !1 })
], Da.prototype, "data");
$t("yaac-debug-lamp", Ra);
$t("yaac-debug-scenemgr", so);
$t("yaac-debug-blinds", ja);
$t("yaac-debug-hand", no);
$t("yaac-debug-json", Da);
var n1 = Object.defineProperty, i1 = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && n1(t, e, i), i;
};
const Dc = class Dc extends Dt {
  open(t, e) {
    const s = { kind: "block", plan: t, block: e };
    this.dispatchEvent(new CustomEvent("yaac-debug-open", { detail: { subject: s }, bubbles: !0, composed: !0 }));
  }
  add(t, e) {
    this.dispatchEvent(new CustomEvent("yaac-debug-add", { detail: { item: { plan: t, block: e } }, bubbles: !0, composed: !0 }));
  }
  /** A neighbour chip: the main button opens the block, the small ``+`` adds it to the view (shared time axis). */
  chipOf(t, e, s, i, o) {
    return f`<span class="chip"><button title=${o ?? s} @click=${() => this.open(t, e)}>${i}</button><button class="add"
      title=${l("Add to view")} @click=${() => this.add(t, e)}>+</button></span>`;
  }
  chip(t, e) {
    return this.chipOf(t.plan, t.block, t.title, f`${t.title || t.block} <span class="port">${e}${t.port ? ` ${t.port}` : ""}</span>`, `${t.type} · ${t.plan}/${t.block}`);
  }
  render() {
    var o;
    const t = (o = this.block) == null ? void 0 : o.neighbours;
    if (!t) return "";
    const e = t.in.filter((a) => a.from), s = t.in.filter((a) => !a.from && a.const !== void 0), i = t.out.flatMap((a) => a.to.map((r) => ({ port: a.port, to: r })));
    return f`
      ${e.length || s.length ? f`<h4>${l("Upstream")}</h4><div class="chips">
            ${e.map((a) => this.chip(a.from, `${a.port} ←`))}
            ${s.map((a) => f`<span class="const">${a.port}: ${l("Constant: {value}", { value: String(a.const) })}</span>`)}</div>` : ""}
      ${i.length ? f`<h4>${l("Downstream")}</h4><div class="chips">${i.map((a) => this.chip(a.to, `${a.port} →`))}</div>` : ""}
      ${t.links.length ? f`<h4>${l("Linked")}</h4><div class="chips">${t.links.map(
      (a) => this.chipOf(a.plan, a.block, a.title, f`${a.title || a.block} <span class="tag">${a.domain}</span>`)
    )}</div>` : ""}
      ${t.refs.length ? f`<h4>${l("References")}</h4><div class="chips">${t.refs.map(
      (a) => this.chipOf(a.plan, a.block, a.name, f`${a.name} <span class="tag">${a.dir}</span>`)
    )}</div>` : ""}`;
  }
};
Dc.styles = It`
    :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    h4 { margin: 8px 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; }
    button { all: unset; box-sizing: border-box; cursor: pointer; padding: 2px 8px; border-radius: 10px; background: var(--yaac-surface-2); color: var(--yaac-text); }
    button:hover { background: var(--yaac-surface-hover); }
    button .port, .tag { color: var(--yaac-muted); font-size: 10.5px; }
    .chip { display: inline-flex; border-radius: 10px; background: var(--yaac-surface-2); }
    .chip button { background: transparent; }
    .chip button:hover { background: var(--yaac-surface-hover); }
    .chip button:first-child { border-radius: 10px 0 0 10px; }
    .chip button.add { padding: 2px 6px; border-radius: 0 10px 10px 0; color: var(--yaac-accent); font-weight: 600; }
    .const { color: var(--yaac-muted); }
  `;
let za = Dc;
i1([
  R({ attribute: !1 })
], za.prototype, "block");
$t("yaac-debug-neighbours", za);
var o1 = Object.defineProperty, fo = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && o1(t, e, i), i;
};
const a1 = { in: "Inputs", out: "Outputs", hidden: "Hidden inputs" }, zc = class zc extends Dt {
  constructor() {
    super(...arguments), this.visible = /* @__PURE__ */ new Set(), this.cursor = null, this.now = 0, this.showConst = !1;
  }
  toggle(t, e) {
    const s = new Set(this.visible);
    for (const i of t) e ? s.add(i) : s.delete(i);
    this.dispatchEvent(new CustomEvent("yaac-debug-visible", { detail: { visible: s }, bubbles: !0, composed: !0 }));
  }
  valueText(t) {
    if (t.const !== void 0 && !t.t.length) return l("Constant: {value}", { value: String(t.const) });
    if (t.dir === "in" && !t.source && !t.t.length) return l("Not wired");
    const e = this.cursor ?? this.now, s = ac(t.t, t.v, e || 1 / 0), i = Jf(t, s);
    return i === void 0 ? "–" : i === null ? "?" : t.enc === "text" ? String(i) : Xe(i, t.type === "INT" ? "INT" : void 0);
  }
  row(t, e) {
    return f`<div class="port">
      <input type="checkbox" .checked=${this.visible.has(t.key)} @change=${(s) => this.toggle([t.key], s.target.checked)} />
      <span class="name" title=${eo(t)}>${e}${t.unit ? f` <span class="muted">${t.unit}</span>` : ""}${t.neg ? f` <span class="neg" title=${l("Negated: shows the value after the inversion")}>¬</span>` : ""}</span>
      <span class="val">${this.valueText(t)}</span>
    </div>
    ${t.agg_t0 !== void 0 ? f`<div class="note sub">${l("Aggregated (min/max per minute)")}</div>` : ""}
    ${t.coarse ? f`<div class="note sub">${l("Recorded coarsely")}</div>` : ""}
    ${t.dropped ? f`<div class="note sub">${l("{n} values dropped (too fast)", { n: t.dropped })}</div>` : ""}`;
  }
  entry(t, e) {
    return t.keys.length === 1 && !e.get(t.keys[0]).path ? this.row(e.get(t.keys[0]), xl(e.get(t.keys[0]))) : f`<div class="port"><span class="name">${t.port}</span></div>
          <div class="sub">${t.keys.map((s) => this.row(e.get(s), xl(e.get(s))))}</div>`;
  }
  render() {
    const t = this.block;
    if (!t) return "";
    const e = en(t), s = e.byKey, i = Kk(t), o = (r) => r.keys.every((c) => Qf(s.get(c))), a = i.filter(o);
    return f`<div>
      ${["in", "out", "hidden"].map((r) => {
      const c = i.filter((d) => d.dir === r && !o(d));
      return c.length ? f`<h4>${l(a1[r])}</h4>${c.map((d) => this.entry(d, s))}` : "";
    })}
      ${a.length ? f`<button class="grp" @click=${() => this.showConst = !this.showConst}>${this.showConst ? "▾" : "▸"} ${l("Constant ({n})", { n: a.length })}</button>
          ${this.showConst ? a.map((r) => this.entry(r, s)) : ""}` : ""}
      <button @click=${() => this.toggle(e.all.map((r) => r.key), !0)}>${l("Show all ports")}</button>
    </div>`;
  }
};
zc.styles = It`
    :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    h4 { margin: 8px 0 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .port { display: flex; align-items: center; gap: 6px; padding: 2px 0; }
    .port .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .port .val { font-variant-numeric: tabular-nums; color: var(--yaac-muted); max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sub { padding-left: 18px; }
    .note { font-size: 10.5px; color: var(--yaac-warn); }
    .muted { color: var(--yaac-muted); }
    .neg { display: inline-block; padding: 0 4px; border-radius: 6px; font-size: 10.5px; line-height: 15px; background: var(--yaac-surface-2); color: var(--yaac-accent); }
    button.grp { display: flex; align-items: center; gap: 4px; margin: 8px 0 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    input { margin: 0; accent-color: var(--yaac-accent); }
    button { all: unset; cursor: pointer; color: var(--yaac-accent); font-size: 11px; margin-top: 6px; }
  `;
let sn = zc;
fo([
  R({ attribute: !1 })
], sn.prototype, "block");
fo([
  R({ attribute: !1 })
], sn.prototype, "visible");
fo([
  R({ attribute: !1 })
], sn.prototype, "cursor");
fo([
  R({ type: Number })
], sn.prototype, "now");
fo([
  P()
], sn.prototype, "showConst");
$t("yaac-debug-ports", sn);
var r1 = Object.defineProperty, Nn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && r1(t, e, i), i;
};
const Gt = 120, as = 44, vs = 20, ru = 150, l1 = { ok: "#59a14f", invalid: "#f28e2b", error: "#e15759" }, c1 = (n) => [...n].reduce((t, e) => t * 31 + e.charCodeAt(0) >>> 0, 7), Bc = class Bc extends Dt {
  constructor() {
    super(...arguments), this.visible = /* @__PURE__ */ new Set(), this.cursor = null, this.loaded = !1, this.tipAt = null, this.zoom = null, this.plots = /* @__PURE__ */ new Map(), this.curCanvas = /* @__PURE__ */ new Map(), this.built = "", this.hovering = !1, this.frame = 0, this.dragFrom = null, this.panning = null, this.onWheel = (t) => {
      if (!t.shiftKey && !t.ctrlKey && Math.abs(t.deltaX) > Math.abs(t.deltaY) && this.zoom) {
        t.preventDefault();
        const [i, o] = this.view();
        this.setZoom(Ar(this.zoom, this.win(), t.deltaX / 400 * (o - i)));
        return;
      }
      if (!t.shiftKey && !t.ctrlKey) return;
      t.preventDefault();
      const s = t.deltaY || t.deltaX;
      s && this.setZoom(su(this.zoom, this.win(), this.timeAt(t.clientX), Math.exp(Math.max(-200, Math.min(200, s)) * 4e-3)));
    }, this.onPanDown = (t) => {
      if (t.button !== 1 && !(t.button === 0 && t.altKey) || !this.zoom) return;
      t.preventDefault(), t.stopPropagation(), this.panning = { x: t.clientX, view: [...this.zoom] };
      const e = (i) => {
        const o = this.panning;
        if (!o) return;
        const a = this.getBoundingClientRect(), r = o.view[1] - o.view[0], c = -(i.clientX - o.x) / Math.max(1, a.width - Gt - as) * r;
        this.setZoom(Ar(o.view, this.win(), c));
      }, s = () => {
        window.removeEventListener("pointermove", e), window.removeEventListener("pointerup", s), setTimeout(() => this.panning = null, 0);
      };
      window.addEventListener("pointermove", e), window.addEventListener("pointerup", s);
    }, this.onMouseDown = (t) => {
      (this.panning || t.button === 1) && (t.preventDefault(), t.stopPropagation());
    }, this.onKey = (t) => {
      if (t.ctrlKey || t.metaKey || t.altKey) return;
      const [e, s] = this.view();
      if (t.key === "ArrowLeft" || t.key === "ArrowRight") {
        if (!this.zoom) return;
        this.setZoom(Ar(this.zoom, this.win(), (t.key === "ArrowLeft" ? -0.1 : 0.1) * (s - e)));
      } else if (t.key === "+" || t.key === "=" || t.key === "-" || t.key === "_")
        this.setZoom(su(this.zoom, this.win(), this.cursor !== null && this.cursor >= e && this.cursor <= s ? this.cursor : (e + s) / 2, t.key === "+" || t.key === "=" ? 0.5 : 2));
      else if (t.key === "0" || t.key === "Escape")
        this.setZoom(null);
      else return;
      t.preventDefault();
    };
  }
  connectedCallback() {
    super.connectedCallback(), Aa().then(() => this.loaded = !0).catch(() => {
    }), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this), this.tabIndex = 0, this.addEventListener("wheel", this.onWheel, { passive: !1 }), this.addEventListener("pointerdown", this.onPanDown, !0), this.addEventListener("mousedown", this.onMouseDown, !0), this.addEventListener("keydown", this.onKey);
  }
  /** Time under a client x position (clamped to the plot area). */
  timeAt(t) {
    const e = this.getBoundingClientRect(), [s, i] = this.view(), o = Math.max(1, e.width - Gt - as);
    return s + Math.min(1, Math.max(0, (t - e.left - Gt) / o)) * (i - s);
  }
  setZoom(t) {
    this.dispatchEvent(new CustomEvent("yaac-zoom", { detail: { range: t }, bubbles: !0, composed: !0 }));
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.resize) == null || t.disconnect(), this.removeEventListener("wheel", this.onWheel), this.removeEventListener("pointerdown", this.onPanDown, !0), this.removeEventListener("mousedown", this.onMouseDown, !0), this.removeEventListener("keydown", this.onKey);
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
    var e;
    const t = this.block;
    return t ? ((((e = this.memoGroups) == null ? void 0 : e.b) !== t || this.memoGroups.vis !== this.visible) && (this.memoGroups = { b: t, vis: this.visible, out: Zf(t, this.visible) }), this.memoGroups.out) : { charts: [], lanes: [], colours: [] };
  }
  colourOf(t) {
    const e = this.block ? en(this.block).order.get(t) ?? 0 : 0;
    return Yn[e % Yn.length];
  }
  gaps() {
    var s;
    const t = this.payload, e = this.block;
    return !t || !e ? [] : ((((s = this.memoGaps) == null ? void 0 : s.events) !== t.events || this.memoGaps.plan !== e.plan) && (this.memoGaps = { events: t.events, plan: e.plan, out: Ek(t, e.plan) }), this.memoGaps.out);
  }
  /** All markers of the block (cached per payload events and block); callers filter by time. */
  marks() {
    var s;
    const t = this.payload, e = this.block;
    return !t || !e ? [] : ((((s = this.memoMarks) == null ? void 0 : s.events) !== t.events || this.memoMarks.b !== e) && (this.memoMarks = { events: t.events, b: e, out: Xk(t, e, -1 / 0, 1 / 0) }), this.memoMarks.out);
  }
  track(t) {
    return this.block ? en(this.block).byKey.get(t) : void 0;
  }
  rows() {
    const t = this.groups(), e = (i) => this.track(i) ? Ia(this.track(i)) : i, s = (i) => this.track(i) ? eo(this.track(i)) : i;
    return [
      ...t.colours.map((i) => ({ kind: "colour", key: i, label: e(i), raw: s(i) })),
      ...t.lanes.map((i) => ({ kind: "lane", key: i, label: e(i), raw: s(i) })),
      { kind: "status", key: "status", label: l("Status") },
      { kind: "events", key: "events", label: "◆" }
    ];
  }
  updated(t) {
    var o, a, r;
    const e = JSON.stringify([(o = this.block) == null ? void 0 : o.plan, (a = this.block) == null ? void 0 : a.block, this.groups().charts.map((c) => [c.id, c.series.map((d) => d.key)]), this.loaded]), s = this.payload, i = this.block;
    e !== this.built ? (this.built = e, this.dataSig = s && i ? { b: i, events: s.events, start: s.start, end: s.end } : void 0, this.build()) : s && i && (((r = this.dataSig) == null ? void 0 : r.b) !== i || this.dataSig.events !== s.events || this.dataSig.start !== s.start || this.dataSig.end !== s.end) && (this.dataSig = { b: i, events: s.events, start: s.start, end: s.end }, this.refresh()), t.has("zoom") && this.applyZoom(), this.drawRows(), t.has("cursor") && this.drawCursor(), this.clampTip();
  }
  /** Keep the tooltip inside the viewport: flip to the left of / above the pointer when it would overflow. */
  clampTip() {
    const t = this.renderRoot.querySelector(".tip"), e = this.tipAt;
    if (!t || !e) return;
    const s = this.getBoundingClientRect(), i = t.offsetWidth, o = t.offsetHeight, a = document.documentElement.clientWidth || innerWidth, r = innerHeight;
    let c = e.cx + 14;
    c + i > a - 8 && (c = e.cx - 14 - i), c = Math.max(8, Math.min(c, a - i - 8));
    let d = e.cy - 10;
    d + o > r - 8 && (d = e.cy + 10 - o), d = Math.max(8, Math.min(d, r - o - 8)), t.style.left = `${c - s.left}px`, t.style.top = `${d - s.top}px`, t.style.right = "auto";
  }
  async build() {
    for (const s of this.plots.values()) s.destroy();
    if (this.plots.clear(), this.curCanvas.clear(), this.accent = void 0, !this.loaded || !this.block || !this.payload) return;
    const { uPlot: t, css: e } = await Aa();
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
      const a = document.createElement("canvas");
      a.className = "cur", o.over.appendChild(a), this.curCanvas.set(s.id, a);
      const r = o.over, c = (d) => {
        const h = r.getBoundingClientRect();
        this.showTip(d.clientX, d.clientY, o.posToVal(d.clientX - h.left, "x"));
      };
      r.addEventListener("pointermove", c), r.addEventListener("pointerdown", c), r.addEventListener("pointerleave", (d) => {
        d.pointerType !== "touch" && (this.tipAt = null);
      });
    }
    this.drawCursor();
  }
  options(t, e, s) {
    const i = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", o = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", a = { stroke: i, grid: { stroke: o, width: 1 }, ticks: { stroke: o, width: 1 } }, r = e.series.some((d) => d.scale === "y2"), c = (d, h, u) => h === null || u === null || !Number.isFinite(h) || !Number.isFinite(u) ? [0, 1] : t.rangeNum(h, u, 0.1, !0);
    return {
      width: Math.max(200, s.clientWidth),
      height: ru,
      padding: [8, r ? 0 : as, 0, 0],
      scales: { x: { time: !0, range: () => this.view() }, y: { range: c }, ...r ? { y2: { range: c } } : {} },
      axes: [
        { ...a, values: (d, h) => Dk(h, (d.scales.x.max ?? 0) - (d.scales.x.min ?? 0), pe()) },
        { ...a, size: Gt, scale: "y" },
        ...r ? [{ ...a, size: as, scale: "y2", side: 1, grid: { show: !1 } }] : []
      ],
      series: [
        {},
        ...e.series.map((d) => ({
          label: d.label,
          scale: d.scale ?? "y",
          stroke: this.colourOf(d.key),
          width: 1.6,
          dash: d.dashed ? [6, 4] : void 0,
          paths: t.paths.stepped({ align: 1 }),
          points: { show: !1 }
        }))
      ],
      cursor: { sync: { key: "yaac-debug" }, drag: { x: !0, y: !1, setScale: !1 }, points: { size: 6 } },
      legend: { show: !1 },
      hooks: {
        drawClear: [(d) => this.bands(d)],
        draw: [(d) => {
          this.overlay(d, e), this.drawCursor();
        }],
        setSelect: [
          (d) => {
            if (d.select.width < 6) return;
            const h = d.posToVal(d.select.left, "x"), u = d.posToVal(d.select.left + d.select.width, "x");
            d.setSelect({ left: 0, top: 0, width: 0, height: 0 }, !1), this.zoomTo(h, u);
          }
        ],
        setCursor: [
          (d) => {
            const h = d.cursor.left ?? -1, u = this.hovering;
            if (this.hovering = h >= 0, u !== this.hovering && this.drawCursor(), h < 0) return;
            const p = d.posToVal(h, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(() => this.emit(p));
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
    for (const a of ou(this.payload.sun, e, s)) o(a.t0, a.t1, "rgba(120,130,160,0.14)");
    for (const a of iu(this.block, e, s, this.gaps())) o(a.t0, a.t1, "rgba(242,142,43,0.20)");
    i.restore();
  }
  /** Hatching where the rows are aggregated, and the cursor line. */
  overlay(t, e) {
    const s = t.ctx;
    s.save();
    const i = Math.max(0, ...e.series.map((o) => o.agg_t0 ?? 0));
    if (i > 0) {
      const o = Math.min(t.bbox.left + t.bbox.width, t.valToPos(i, "x", !0));
      if (o > t.bbox.left) {
        s.beginPath(), s.rect(t.bbox.left, t.bbox.top, o - t.bbox.left, t.bbox.height), s.clip(), s.strokeStyle = "rgba(128,128,128,0.25)", s.lineWidth = devicePixelRatio;
        for (let a = t.bbox.left - t.bbox.height; a < o; a += 10 * devicePixelRatio)
          s.beginPath(), s.moveTo(a, t.bbox.top + t.bbox.height), s.lineTo(a + t.bbox.height, t.bbox.top), s.stroke();
      }
    }
    s.restore();
  }
  /** The cursor line on the overlay canvases (charts and lanes); the rest is not redrawn. */
  drawCursor() {
    const t = devicePixelRatio || 1, e = this.accent ?? (this.accent = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63"), s = (a, r, c, d) => {
      const h = Math.round(r * t), u = Math.round(c * t);
      (a.width !== h || a.height !== u) && (a.width = h, a.height = u), a.style.width = `${r}px`, a.style.height = `${c}px`;
      const p = a.getContext("2d");
      p && (p.clearRect(0, 0, h, u), d !== null && (p.strokeStyle = e, p.setLineDash([4 * t, 3 * t]), p.lineWidth = 1.2 * t, p.beginPath(), p.moveTo(d * t, 0), p.lineTo(d * t, u), p.stroke()));
    };
    for (const [a, r] of this.plots) {
      const c = this.curCanvas.get(a);
      if (!c) continue;
      const d = r.over.clientWidth, h = r.over.clientHeight;
      let u = null;
      if (!this.hovering && this.cursor !== null) {
        const p = r.valToPos(this.cursor, "x");
        p >= 0 && p <= d && (u = p);
      }
      s(c, d, h, u);
    }
    const i = this.renderRoot.querySelector("canvas.cur.rows-cur"), o = this.renderRoot.querySelector("canvas.rows");
    if (i && o) {
      const [a, r] = this.view(), c = Math.max(200, this.clientWidth), d = Math.max(1, c - Gt - as), h = this.cursor;
      s(i, c, o.clientHeight || parseFloat(o.style.height) || 0, h !== null && h >= a && h <= r ? Gt + (h - a) / (r - a) * d : null);
    }
  }
  emit(t) {
    this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t }, bubbles: !0, composed: !0 }));
  }
  zoomTo(t, e) {
    const [s, i] = t < e ? [t, e] : [e, t];
    i - s < 5 || this.dispatchEvent(new CustomEvent("yaac-zoom", { detail: { range: [s, i] }, bubbles: !0, composed: !0 }));
  }
  resetZoom() {
    this.dispatchEvent(new CustomEvent("yaac-zoom", { detail: { range: null }, bubbles: !0, composed: !0 }));
  }
  /** The shared zoom changed: move the charts (the lanes redraw because their view range differs). */
  applyZoom() {
    const [t, e] = this.view();
    for (const s of this.plots.values()) s.setScale("x", { min: t, max: e });
  }
  /** New rows arrived: set the data of the charts again (the structure is unchanged). */
  refresh() {
    var t;
    for (const e of this.groups().charts) (t = this.plots.get(e.id)) == null || t.setData(this.data(e), !this.zoom);
  }
  fit() {
    for (const t of this.plots.values()) t.setSize({ width: Math.max(200, this.clientWidth), height: ru });
    this.drawRows(), this.drawCursor();
  }
  /* ---- lanes canvas ---- */
  drawRows() {
    const t = this.renderRoot.querySelector("canvas.rows"), e = this.block, s = this.payload;
    if (!t || !e || !s) return;
    const i = this.rows(), o = Math.max(200, this.clientWidth), a = i.length * vs + 4, r = devicePixelRatio || 1, [c, d] = this.view(), h = this.rowsDrawn;
    if (h && h.ev === s.events && h.sun === s.sun && h.b === e && h.vis === this.visible && h.v0 === c && h.v1 === d && h.w === o && h.dpr === r) return;
    this.rowsDrawn = { ev: s.events, sun: s.sun, b: e, vis: this.visible, v0: c, v1: d, w: o, dpr: r }, (t.width !== Math.round(o * r) || t.height !== Math.round(a * r)) && (t.width = Math.round(o * r), t.height = Math.round(a * r), t.style.height = `${a}px`);
    const u = t.getContext("2d");
    if (!u) return;
    const p = getComputedStyle(this), m = p.getPropertyValue("--yaac-muted").trim() || "#888", x = p.getPropertyValue("--yaac-accent").trim() || "#e91e63";
    u.setTransform(r, 0, 0, r, 0, 0), u.clearRect(0, 0, o, a);
    const [y, b] = this.view(), g = Math.max(1, o - Gt - as), v = (w) => Gt + (w - y) / (b - y) * g, $ = (w, M) => [Math.max(Gt, v(w)), Math.min(Gt + g, v(M))], C = this.gaps();
    u.fillStyle = "rgba(120,130,160,0.14)";
    for (const w of ou(s.sun, y, b)) {
      const [M, O] = $(w.t0, w.t1);
      O > M && u.fillRect(M, 0, O - M, a);
    }
    u.fillStyle = "rgba(242,142,43,0.20)";
    for (const w of iu(e, y, b, C)) {
      const [M, O] = $(w.t0, w.t1);
      O > M && u.fillRect(M, 0, O - M, a);
    }
    u.font = "10.5px system-ui, sans-serif", u.textBaseline = "middle", i.forEach((w, M) => {
      const O = M * vs + 2;
      u.fillStyle = m, u.textAlign = "right", u.fillText(h1(u, w.label, Gt - 10), Gt - 6, O + vs / 2);
      const k = (E, z, B, X, Y = !1) => {
        const [Z, ot] = $(E, z);
        ot - Z < 0.5 || (u.fillStyle = B, u.fillRect(Z, O + 3, ot - Z, vs - 6), Y && (u.strokeStyle = m, u.strokeRect(Z + 0.5, O + 3.5, ot - Z - 1, vs - 7)), X && ot - Z > 28 && (u.fillStyle = "#fff", u.textAlign = "left", u.fillText(d1(X, Math.floor((ot - Z - 6) / 6)), Z + 3, O + vs / 2)));
      };
      if (w.kind === "status")
        for (const E of Pa(e.status.t, e.status.v, y, b, C)) E.value && k(E.t0, E.t1, l1[E.value] ?? m, l(cc[E.value] ?? E.value));
      else if (w.kind === "colour") {
        const E = this.track(w.key), z = E ? Xf(e, E) : null;
        if (E) for (const B of _k(E, z, y, b, C)) k(B.t0, B.t1, B.value ?? "rgba(128,128,128,0.15)", void 0, B.value === null);
      } else if (w.kind === "lane") {
        const E = this.track(w.key);
        if (E) {
          const z = this.colourOf(w.key);
          for (const B of Pa(E.t, lc(E), y, b, C))
            if (!(B.value === null || B.value === ""))
              if (typeof B.value == "string") k(B.t0, B.t1, Yn[c1(B.value) % Yn.length], B.value);
              else if (B.value) k(B.t0, B.t1, z);
              else {
                const [X, Y] = $(B.t0, B.t1);
                u.fillStyle = m, u.globalAlpha = 0.5, u.fillRect(X, O + vs - 5, Y - X, 1), u.globalAlpha = 1;
              }
        }
      } else {
        u.fillStyle = x, u.textAlign = "center";
        for (const E of this.marks())
          E.t < y || E.t > b || (u.fillStyle = E.colour || x, u.fillText(E.glyph, v(E.t), O + vs / 2));
      }
    }), this.drawCursor();
  }
  showTip(t, e, s) {
    const i = this.getBoundingClientRect();
    this.tipAt = { x: t - i.left, y: e - i.top, cx: t, cy: e, t: s };
  }
  rowsPointer(t) {
    const e = t.currentTarget, s = e.getBoundingClientRect(), [i, o] = this.view(), a = Math.max(1, s.width - Gt - as), r = t.clientX - s.left, c = this.rows()[Math.floor((t.clientY - s.top - 2) / vs)];
    if (e.title = r < Gt && c ? c.raw && c.raw !== c.label ? `${c.label} (${c.raw})` : c.label : "", r < Gt || r > s.width - as) {
      t.pointerType !== "touch" && (this.tipAt = null);
      return;
    }
    const d = i + (r - Gt) / a * (o - i);
    this.hovering = !1, this.emit(d), this.showTip(t.clientX, t.clientY, d);
  }
  fmtTime(t) {
    const e = new Date(t * 1e3), s = e.toLocaleTimeString(pe(), { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? s : `${e.toLocaleDateString(pe())} ${s}`;
  }
  renderTip() {
    const t = this.tipAt, e = this.block;
    if (!t || !e || !this.payload) return "";
    const [s, i] = this.view(), a = 6 / Math.max(1, this.clientWidth - Gt - as) * (i - s), r = Wk(e, this.visible, t.t, this.gaps()), c = this.marks().filter((u) => u.t >= t.t - a && u.t <= t.t + a), d = `left:${t.x + 14}px;top:${Math.max(0, t.y - 10)}px`;
    let h = "";
    return f`<div class="tip" style=${d}>
      <div class="tt">${this.fmtTime(t.t)}</div>
      ${r.map((u) => {
      const p = h !== "" && h !== u.group;
      return h = u.group, f`<div class="tr ${p ? "tg" : ""}"><span class="k">${u.kind === "num" ? f`<span class="sw" style="background:${this.colourOf(u.key)}"></span>` : ""}${u.label}${u.raw !== u.label ? f` <span class="raw">${u.raw}</span>` : ""}</span>
          <span class="v">${u.kind === "colour" ? f`<span class="sw" style="background:${u.css ?? "transparent"}"></span>` : ""}${u.text}</span></div>`;
    })}
      ${c.map((u) => f`<div class="tr ev ${r.length ? "tg" : ""}"><span style=${u.colour ? `color:${u.colour}` : ""}>${u.glyph}</span> ${u.label}${u.detail ? ` (${u.detail})` : ""}</div>`)}
    </div>`;
  }
  render() {
    const t = this.block;
    if (!t || !this.payload) return f`<div class="empty">${l("No data recorded yet")}</div>`;
    const e = this.groups();
    return f`
      ${e.charts.map(
      (s) => {
        var i;
        return f`<div class="chart">
          <div class="title">${eu(s, rc(t), "chart", ((i = t.adapter) == null ? void 0 : i.kind) ?? null)}</div>
          <div class="head">
            ${s.series.map(
          (o) => f`<span title=${o.raw ?? o.key}><span class="sw" style="background:${this.colourOf(o.key)}"></span>${o.label}
                <span class="val">${this.valueAt(o.key)}</span></span>`
        )}
            ${s.unit ? f`<span class="unit">${s.unit}</span>` : ""}
          </div>
          <div data-plot=${s.id}></div>
        </div>`;
      }
    )}
      <div class="title">${eu(null, [], "lanes")}</div>
      <div class="rowsbox">
        <canvas class="rows" @pointermove=${(s) => this.rowsPointer(s)}
          @pointerdown=${(s) => this.dragFrom = this.panning ? null : s.clientX}
          @pointerup=${(s) => this.rowsUp(s)}
          @pointerleave=${(s) => {
      s.pointerType !== "touch" && (this.tipAt = null);
    }}
          @dblclick=${() => this.resetZoom()}></canvas>
        <canvas class="cur rows-cur"></canvas>
      </div>
      <div class="hint">${l("Drag to zoom · Shift+wheel zoom · Alt+drag pan · Double-click: whole range")}${this.zoom ? f`<button @click=${() => this.resetZoom()}>${l("Whole range")}</button>` : ""}</div>
      ${this.renderTip()}`;
  }
  rowsUp(t) {
    const e = this.dragFrom;
    if (this.dragFrom = null, e === null || Math.abs(t.clientX - e) < 6) return;
    const s = t.currentTarget.getBoundingClientRect(), [i, o] = this.view(), a = Math.max(1, s.width - Gt - as), r = (c) => i + (c - s.left - Gt) / a * (o - i);
    this.zoomTo(r(e), r(t.clientX));
  }
  data(t) {
    const e = this.payload;
    return Fk(this.block, t, e.start, e.end, this.gaps());
  }
  valueAt(t) {
    var o;
    const e = this.track(t);
    if (!e) return "";
    const s = this.cursor ?? ((o = this.payload) == null ? void 0 : o.now) ?? 0, i = ac(e.t, e.v, s);
    return i == null ? "–" : Xe(i);
  }
};
Bc.styles = It`
    :host { display: block; position: relative; outline: none; }
    .title { padding: 4px 4px 0 4px; font: 600 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .chart { margin-bottom: 4px; }
    .head { display: flex; flex-wrap: wrap; gap: 4px 12px; padding: 2px 4px 2px ${Gt}px; font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .head .sw { display: inline-block; width: 10px; height: 3px; margin-right: 4px; vertical-align: middle; border-radius: 2px; }
    .head .val { color: var(--yaac-muted); font-variant-numeric: tabular-nums; }
    .head .unit { color: var(--yaac-muted); }
    canvas { display: block; width: 100%; cursor: crosshair; }
    .rowsbox { position: relative; }
    canvas.cur { position: absolute; left: 0; top: 0; pointer-events: none; cursor: default; }
    .hint { padding: 2px 4px 0 ${Gt}px; font-size: 11px; color: var(--yaac-muted); display: flex; gap: 8px; }
    .hint button { all: unset; cursor: pointer; color: var(--yaac-accent); }
    .tip { position: absolute; z-index: 5; padding: 6px 8px; font: 11px var(--yaac-font, system-ui, sans-serif); border-radius: 6px; pointer-events: none;
      background: var(--yaac-surface-2); color: var(--yaac-text); box-shadow: 0 2px 8px var(--yaac-shadow); max-width: 70%; max-height: calc(100vh - 16px); overflow: hidden; }
    .tip .tt { font-weight: 600; margin-bottom: 3px; font-variant-numeric: tabular-nums; }
    .tip .tr { display: flex; gap: 8px; align-items: baseline; white-space: nowrap; }
    .tip .tr .k { color: var(--yaac-muted); flex: 1; }
    .tip .tr .raw { opacity: 0.6; font-size: 10px; }
    .tip .tr .v { font-variant-numeric: tabular-nums; }
    .tip .tg { margin-top: 3px; border-top: 1px solid var(--yaac-border); padding-top: 3px; }
    .tip .sw { display: inline-block; width: 9px; height: 9px; margin-right: 4px; border-radius: 2px; vertical-align: -1px; border: 1px solid var(--yaac-border); }
    .tip .ev { color: var(--yaac-accent); }
    .u-legend { display: none; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
  `;
let ms = Bc;
Nn([
  R({ attribute: !1 })
], ms.prototype, "payload");
Nn([
  R({ attribute: !1 })
], ms.prototype, "block");
Nn([
  R({ attribute: !1 })
], ms.prototype, "visible");
Nn([
  R({ attribute: !1 })
], ms.prototype, "cursor");
Nn([
  P()
], ms.prototype, "loaded");
Nn([
  P()
], ms.prototype, "tipAt");
Nn([
  R({ attribute: !1 })
], ms.prototype, "zoom");
function d1(n, t) {
  return n.length > t ? `${n.slice(0, Math.max(1, t - 1))}…` : n;
}
function h1(n, t, e) {
  if (n.measureText(t).width <= e) return t;
  let s = t.length;
  for (; s > 1 && n.measureText(`${t.slice(0, s)}…`).width > e; ) s--;
  return `${t.slice(0, s)}…`;
}
$t("yaac-debug-timeline", ms);
var u1 = Object.defineProperty, je = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && u1(t, e, i), i;
};
const wl = "yaac-debug-subject", lu = "yaac-debug-range", cu = 300;
function p1() {
  try {
    return Jk(JSON.parse(localStorage.getItem(wl) ?? "null"));
  } catch {
    return null;
  }
}
const Fc = class Fc extends Dt {
  constructor() {
    super(...arguments), this.index = null, this.subject = p1(), this.payload = null, this.rangeH = Number(localStorage.getItem(lu)) || 24, this.cursor = null, this.filter = "", this.pick = !1, this.live = !1, this.error = "", this.visibleBy = /* @__PURE__ */ new Map(), this.zoom = null, this.knownBy = /* @__PURE__ */ new Map(), this.token = 0, this.onVisible = () => {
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
  setSubject(t, e = !1) {
    this.subject = t, this.pick = !1, this.filter = "", e || (this.cursor = null, this.visibleBy = /* @__PURE__ */ new Map(), this.knownBy = /* @__PURE__ */ new Map(), this.zoom = null), this.payload = null, t ? localStorage.setItem(wl, JSON.stringify(t)) : localStorage.removeItem(wl), this.subscribe();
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
      this.payload = t, this.reconcile(t);
      return;
    }
    if (t.meta) return void this.reload();
    this.payload && (this.payload = Sk(this.payload, t));
  }
  /** Keep the user's track selection, give new tracks their default visibility. */
  reconcile(t) {
    const e = new Map(this.visibleBy);
    for (const s of t.blocks) {
      const i = `${s.plan}/${s.block}`, o = Vk(e.get(i), this.knownBy.get(i), s);
      e.set(i, o.visible), this.knownBy.set(i, o.known);
    }
    this.visibleBy = e;
  }
  /** The wiring changed: load the payload again. */
  async reload() {
    const t = this.subject;
    if (!(!t || !this.api))
      try {
        const e = await this.api.debugGet(t);
        t === this.subject && (this.payload = e, this.reconcile(e));
      } catch (e) {
        this.error = String(e.message ?? e);
      }
  }
  setRange(t) {
    this.rangeH = t, localStorage.setItem(lu, String(t));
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
    s.href = e, s.download = t1(this.subject, /* @__PURE__ */ new Date()), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  async clear() {
    !this.api || !confirm(`${l("Clear recording")}?`) || (await this.api.debugClear(this.subject ?? void 0), this.reload());
  }
  label(t) {
    var s;
    if (!t) return "";
    if (t.kind === "entity") return t.entity;
    if (t.kind === "blocks") return l("{n} blocks", { n: t.items.length });
    const e = (s = this.payload) == null ? void 0 : s.blocks.find((i) => i.plan === t.plan && i.block === t.block);
    return e ? `${e.plan_name || e.plan} · ${e.title || e.block}` : `${t.plan} · ${t.block}`;
  }
  renderPicker() {
    const t = this.pick && this.index ? Qk(this.index, this.filter) : [];
    let e = 0;
    return f`<div class="picker">
      <input type="search" .value=${this.pick ? this.filter : this.label(this.subject)} placeholder=${l("Search block or entity")}
        @focus=${(s) => {
      this.pick = !0, s.target.select();
    }}
        @input=${(s) => this.filter = s.target.value}
        @blur=${() => setTimeout(() => this.pick = !1, 150)}
        @keydown=${(s) => s.key === "Escape" && (this.pick = !1)} />
      ${this.pick ? f`<div class="list">${t.map(
      (s) => e >= cu ? "" : f`<div class="grp">${s.group}</div>${s.items.slice(0, Math.max(0, cu - e)).map((i) => (e++, f`<button class="item" @pointerdown=${(o) => o.preventDefault()} @click=${() => this.setSubject(i.subject)}>
                    <span>${i.label}</span><span class="detail">${i.detail}</span></button>`))}`
    )}</div>` : _}
    </div>`;
  }
  addBlock(t) {
    var s;
    if (!this.subject) return this.setSubject({ kind: "block", ...t });
    const e = (((s = this.payload) == null ? void 0 : s.blocks) ?? []).map((i) => ({ plan: i.plan, block: i.block }));
    this.setSubject(Yk(this.subject, e, t), !0);
  }
  removeBlock(t) {
    this.subject && this.setSubject(Zk(this.subject, t), !0);
  }
  renderBlock(t, e) {
    var r;
    const s = `${t.plan}/${t.block}`, i = this.visibleBy.get(s) ?? $l(t), o = t.status.v[t.status.v.length - 1] ?? null, a = t.adapter;
    return f`<section class="blk">
      <header>
        <h3>${t.title || t.block}</h3>
        <span class="sub">${t.type} · ${t.plan_name || t.plan}${t.sheet ? ` · ${t.sheet}` : ""}</span>
        ${o ? f`<span class="st ${o}">${l(cc[o] ?? o)}</span>` : _}
        ${((r = this.subject) == null ? void 0 : r.kind) === "blocks" ? f`<button class="rm" title=${l("Remove from view")} @click=${() => this.removeBlock({ plan: t.plan, block: t.block })}>${lt("close", 14)}</button>` : _}
      </header>
      <div class="grid">
        <div class="main">
          <yaac-debug-timeline .payload=${e} .block=${t} .visible=${i} .cursor=${this.cursor} .zoom=${this.zoom}></yaac-debug-timeline>
          ${a ? f`<div class="adapter"><h4 class="when">${zk(this.cursor, this.live, pe())}</h4>${this.renderAdapter(t, e)}</div>` : _}
        </div>
        <div class="side"
          @yaac-debug-visible=${(c) => {
      this.visibleBy = new Map(this.visibleBy).set(s, c.detail.visible);
    }}>
          <yaac-debug-ports .block=${t} .visible=${i} .cursor=${this.cursor} .now=${e.now}></yaac-debug-ports>
          <yaac-debug-neighbours .block=${t}></yaac-debug-neighbours>
        </div>
      </div>
    </section>`;
  }
  renderAdapter(t, e) {
    const s = t.adapter, i = nu(s.state, this.cursor, s.current);
    if (s.kind === "lamp") return f`<yaac-debug-lamp .data=${i}></yaac-debug-lamp>`;
    if (s.kind === "scene_mgr") {
      const o = e.blocks.find((r) => {
        var c;
        return ((c = r.adapter) == null ? void 0 : c.kind) === "lamp";
      }), a = o != null && o.adapter ? nu(o.adapter.state, this.cursor, o.adapter.current) : null;
      return f`<yaac-debug-scenemgr .data=${i} .lamp=${a}></yaac-debug-scenemgr>`;
    }
    return s.kind === "blinds" ? f`<yaac-debug-blinds .data=${i}></yaac-debug-blinds>` : s.kind === "hand_override" ? f`<yaac-debug-hand .data=${i} .now=${this.cursor ?? e.now}></yaac-debug-hand>` : f`<yaac-debug-json .data=${i}></yaac-debug-json>`;
  }
  render() {
    var s;
    const t = this.view(), e = !!(t != null && t.blocks.some((i) => {
      var o;
      return i.ports.some((a) => a.t.length) || ((o = i.adapter) == null ? void 0 : o.fields.some((a) => a.t.length));
    }));
    return f`
      <div class="bar" @yaac-debug-open=${(i) => this.setSubject(i.detail.subject)}>
        <h2>${l("Debug")}</h2>
        ${this.renderPicker()}
        <div class="ranges">${Mk.map((i) => f`<button class=${i === this.rangeH ? "on" : ""} @click=${() => this.setRange(i)}>${l("Last {n} h", { n: i })}</button>`)}</div>
        <span class="live ${this.live ? "on" : ""}" style="display:inline-flex;align-items:center;gap:5px"><span class="dot"></span>${l("Live")}</span>
        ${this.cursor !== null ? f`<button @click=${() => this.cursor = null}>${l("At {time}", { time: new Date(this.cursor * 1e3).toLocaleTimeString(pe()) })} · ${l("Now")}</button>` : _}
        <span class="spacer"></span>
        <button ?disabled=${!this.subject} @click=${() => void this.export()}>${lt("download", 16)}${l("Export JSON")}</button>
        <button ?disabled=${!this.subject} @click=${() => void this.clear()}>${lt("trash", 16)}<span>${l("Clear recording")}</span></button>
        <button title=${l("Close")} @click=${() => this.dispatchEvent(new CustomEvent("yaac-debug-close", { bubbles: !0, composed: !0 }))}>${lt("close", 16)}</button>
      </div>
      ${this.error ? f`<div class="err">${this.error}</div>` : _}
      <div class="body ${((s = this.subject) == null ? void 0 : s.kind) === "block" ? "single" : ""}" @yaac-cursor=${(i) => this.cursor = i.detail.t}
        @yaac-zoom=${(i) => this.zoom = i.detail.range}
        @yaac-debug-add=${(i) => this.addBlock(i.detail.item)}>
        ${this.subject ? t ? t.deleted ? f`<div class="empty">${l("(deleted)")}</div>` : f`${this.subject.kind === "entity" ? f`<h4 class="entity">${l("Blocks using this entity")}: ${this.subject.entity}</h4>` : _}
                ${e ? _ : f`<div class="empty">${l("No data recorded yet")}</div>`}
                ${t.blocks.map((i) => this.renderBlock(i, t))}` : f`<div class="empty">${this.live ? l("No data recorded yet") : ""}</div>` : f`<div class="empty">${l("Timeline of every block, also across restarts (24 h)")}</div>`}
      </div>`;
  }
};
Fc.styles = It`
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
    button.rm { height: 22px; min-width: 22px; padding: 0 4px; }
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
    .main { min-width: 0; }
    .adapter h4.when { margin: 0 0 6px; font: 600 12px var(--yaac-font, system-ui, sans-serif); text-transform: none; letter-spacing: 0; color: var(--yaac-text); }
    /* one block: the main column and the ports column scroll independently inside the body */
    .body.single { overflow: hidden; display: flex; flex-direction: column; }
    .body.single > section.blk { flex: 1; min-height: 0; margin-bottom: 0; display: flex; flex-direction: column; }
    .body.single .grid { flex: 1; min-height: 0; align-items: stretch; }
    .body.single .main, .body.single .side { min-height: 0; overflow: auto; overscroll-behavior: contain; }
    .body.single .side { padding-bottom: calc(8px + var(--yaac-sab, 0px)); }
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
      .body.single { overflow: auto; display: block; }
      .body.single .grid { display: grid; }
      .body.single .main, .body.single .side { overflow: visible; }
      .bar { padding: 6px 8px; }
      .picker { max-width: none; flex-basis: 100%; }
    }
  `;
let me = Fc;
je([
  R({ attribute: !1 })
], me.prototype, "api");
je([
  P()
], me.prototype, "index");
je([
  P()
], me.prototype, "subject");
je([
  P()
], me.prototype, "payload");
je([
  P()
], me.prototype, "rangeH");
je([
  P()
], me.prototype, "cursor");
je([
  P()
], me.prototype, "filter");
je([
  P()
], me.prototype, "pick");
je([
  P()
], me.prototype, "live");
je([
  P()
], me.prototype, "error");
je([
  P()
], me.prototype, "visibleBy");
je([
  P()
], me.prototype, "zoom");
$t("yaac-debug-view", me);
const Ms = (n) => n * Math.PI / 180, sm = (n) => n * 180 / Math.PI, Gs = (n, t, e) => Math.min(e, Math.max(t, n));
function f1(n = /* @__PURE__ */ new Date()) {
  return Af(new Date(n.getFullYear(), 5, 21));
}
function m1(n = /* @__PURE__ */ new Date()) {
  return { date: f1(n), weather: "sunny", presence: !0 };
}
function On(n) {
  return Cf(n, 0) / 1e3;
}
function y1(n, t) {
  return On(n) + t * 60;
}
function g1(n, t) {
  return (t - On(n)) / 60;
}
const nm = 86400;
function du(n) {
  const t = Math.max(0, Math.min(1440, Math.floor(n)));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
const hu = { lat: 48.14, lon: 11.58 };
function Wi(n, t, e) {
  return Mf(y1(n, t) * 1e3, e.lat, e.lon);
}
function b1(n, t, e = 10) {
  const s = [];
  for (let i = 0; i <= 1440; i += e) s.push({ minutes: i, ...Wi(n, i, t) });
  return s;
}
function im(n, t, e) {
  const s = Math.cos(Ms(t - e));
  return n <= 0 || s <= 0.01 ? null : sm(Math.atan(Math.tan(Ms(n)) / s));
}
const v1 = {
  slat_ratio: 0.9,
  slat_deg_closed: 80,
  slat_deg_open: -80,
  tilt_max: 50,
  tilt_min: 0,
  tilt_margin: 5,
  facade_az: 180
};
function x1(n) {
  const t = { ...v1 };
  for (const e of Object.keys(t)) {
    const s = n[e];
    typeof s == "number" && Number.isFinite(s) && (t[e] = s);
  }
  return t;
}
function om(n, t) {
  return t.slat_deg_closed + (t.slat_deg_open - t.slat_deg_closed) * Gs(n, 0, 100) / 100;
}
function am(n, t) {
  const e = t.slat_ratio * Math.cos(Ms(n));
  return e >= 1 ? t.slat_deg_closed : sm(Math.asin(e)) - n;
}
function $1(n, t, e) {
  return om(t, e) >= am(n, e) - 1e-9;
}
const kl = 0.1, w1 = (n) => kl * n.slat_ratio * 1.7;
function k1(n, t, e, s, i, o, a, r, c = 1 / 0) {
  const d = typeof n.facade_az == "number" ? n.facade_az : a.facade_az, h = Math.max(t.win_top - t.win_bottom, 0.1), u = (1 - Gs(i, 0, 100) / 100) * h, p = -0.12, m = u > 5e-3 ? { top: t.win_top, bottom: t.win_top - u } : null, x = om(o, a), y = [];
  if (m) {
    const w = w1(a), M = Ms(x);
    for (let O = m.top - kl / 2; O > m.bottom; O -= kl)
      y.push({ x0: p - w / 2 * Math.cos(M), y0: O - w / 2 * Math.sin(M), x1: p + w / 2 * Math.cos(M), y1: O + w / 2 * Math.sin(M) });
  }
  const b = im(e, s, d);
  let g = null, v = !1;
  if (b !== null) {
    const w = m ? (m.top + m.bottom) / 2 : t.win_bottom + h / 2, M = m ? p : 0, O = Math.max(0.9, Math.min(2.4, (c - w) / Math.sin(Ms(b))));
    g = { x0: M - O * Math.cos(Ms(b)), y0: w + O * Math.sin(Ms(b)), x1: M, y1: w }, v = m !== null && $1(b, o, a);
  }
  const $ = (w) => {
    const M = n[w];
    return typeof M == "number" && Number.isFinite(M) ? M : 0;
  }, C = ui(s, d) < 0 ? "wall_l" : "wall_r";
  return {
    glass: { bottom: t.win_bottom, top: t.win_top },
    blindX: p,
    blind: m,
    slats: y,
    slatAngle: x,
    ceiling: $("ovh_depth") > 0 ? { depth: $("ovh_depth"), height: $("ovh_height") || t.win_top } : null,
    wall: $(`${C}_depth`) > 0 ? { depth: $(`${C}_depth`), height: $(`${C}_height`) } : null,
    ray: g,
    profile: b,
    blocked: v,
    lit: r
  };
}
function M1(n) {
  return n > 0 ? 1e3 * Math.sin(Ms(n)) ** 1.2 : 0;
}
const S1 = {
  sunny: { t_max: 30, cloud: 1, room: 22.5, roomSun: 3.5, gust: 12 },
  cloudy: { t_max: 17, cloud: 0.2, room: 21.5, roomSun: 1, gust: 25 }
};
function _1(n, t) {
  const e = S1[n], s = M1(t);
  return {
    t_max: e.t_max,
    sun: Math.round(s * e.cloud),
    t_room: Math.round((e.room + e.roomSun * s / 1e3) * 10) / 10,
    gust: e.gust
  };
}
function E1(n, t, e) {
  const s = Wi(n.date, t, e);
  return { ..._1(n.weather, s.elev), elev: uu(s.elev, 2), az: uu(s.az, 1), presence: n.presence, home: n.presence ? 1 : 0 };
}
const uu = (n, t) => Math.round(n * 10 ** t) / 10 ** t, Ba = [1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720], O1 = [1, 10, 60, 720], rm = 60;
function T1(n) {
  let t = 0;
  return Ba.forEach((e, s) => {
    Math.abs(Math.log(e / n)) < Math.abs(Math.log(Ba[t] / n)) && (t = s);
  }), t;
}
function pu(n) {
  return Ba[Gs(Math.round(n), 0, Ba.length - 1)];
}
function C1(n) {
  const t = nm / n;
  return t < 90 ? `${Math.round(t)} s` : t < 5400 ? `${Math.round(t / 60)} min` : `${Math.round(t / 3600 * 10) / 10} h`;
}
const Qn = class Qn {
  constructor() {
    this.base = 0, this.wall = 0, this.speed = 1, this.playing = !1, this.samples = [];
  }
  update(t, e, s, i, o = !1) {
    if (!s || o || e !== this.speed || t < this.base) this.samples = [];
    else
      for (this.samples.push([i, t]); this.samples.length > 2 && i - this.samples[0][0] > Qn.WINDOW_MS; ) this.samples.shift();
    this.base = t, this.wall = i, this.speed = e, this.playing = s;
  }
  /** Simulated seconds per wall second the server achieves while playing (undefined: not enough messages yet). */
  achieved() {
    const t = this.samples[0], e = this.samples[this.samples.length - 1];
    if (!(!this.playing || !t || !e || e[0] - t[0] < 1500))
      return (e[1] - t[1]) / ((e[0] - t[0]) / 1e3);
  }
  estimate(t) {
    return this.playing ? this.base + Math.min(Math.max(t - this.wall, 0), Qn.MAX_AHEAD_MS) / 1e3 * this.speed : this.base;
  }
};
Qn.MAX_AHEAD_MS = 600, Qn.WINDOW_MS = 3e3;
let Ml = Qn;
function A1(n, t, e) {
  const s = Gs(e, 0, 1440) * 60, i = t - On(n);
  return Math.abs(s - i) < 1 ? { kind: "none" } : s > i ? { kind: "jump", seconds: s - i } : { kind: "restart", seconds: s };
}
function fu(n, t) {
  return t - On(n) >= nm - 1;
}
const N1 = 30, P1 = 4;
class L1 {
  constructor(t = 100, e = 50, s = N1, i = P1) {
    this.travel = s, this.tiltTravel = i, this.pos = t, this.tilt = e, this.axis = { pos: { from: t, to: t, t0: 0 }, tilt: { from: e, to: e, t0: 0 } };
  }
  /** New targets (null = unchanged) given at simulated time ``now`` (seconds); the blind continues from where it is. */
  command(t, e, s) {
    this.step(t), e !== null && e !== this.axis.pos.to && (this.axis.pos = { from: this.pos, to: Gs(e, 0, 100), t0: t }), s !== null && s !== this.axis.tilt.to && (this.axis.tilt = { from: this.tilt, to: Gs(s, 0, 100), t0: t });
  }
  /** Position and slats at simulated time ``now`` (never earlier than the last command). */
  step(t) {
    const e = (s, i) => {
      const o = Math.abs(s.to - s.from) / 100 * Math.max(i, 0), a = o <= 0 ? 1 : Gs((t - s.t0) / o, 0, 1);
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
function I1(n) {
  const t = n.saved ? !n.hasTilt && !n.hasPos ? l("No cover entity found behind the status of this blind") : "" : l("Save the plan first: real devices are driven through its outputs"), e = t ? { enabled: !1, reason: t } : n.hasTilt ? { enabled: !0, reason: "" } : { enabled: !1, reason: l("No slats output (OUT_REAL, cover: tilt) found") }, s = t ? { enabled: !1, reason: t } : n.hasPos ? n.speed > rm ? { enabled: !1, reason: l("Only up to 60×: the motor cannot follow faster") } : { enabled: !0, reason: "" } : { enabled: !1, reason: l("No position output (OUT_REAL on a cover) found") };
  return { slats: e, height: s };
}
const ti = class ti {
  constructor() {
    this.slats = !1, this.height = !1, this.lastTilt = null, this.lastPos = null;
  }
  /** ``tilt`` = the tilt as animated now, ``pos`` = the position the logic commands. */
  next(t, e, s) {
    const i = [];
    if (this.slats) {
      const o = this.lastTilt;
      (!o || Math.abs(e - o.value) >= ti.TILT_STEP && t - o.wall >= ti.MIN_WALL_MS) && (i.push({ kind: "tilt", value: Math.round(e) }), this.lastTilt = { value: e, wall: t });
    }
    return this.height && (this.lastPos === null || Math.abs(s - this.lastPos) >= 1) && (i.push({ kind: "position", value: Math.round(s) }), this.lastPos = s), i;
  }
  /** The option was switched on or off (a fresh start sends the current values at once). */
  set(t, e) {
    t !== this.slats && (this.lastTilt = null), e !== this.height && (this.lastPos = null), this.slats = t, this.height = e;
  }
};
ti.TILT_STEP = 2, ti.MIN_WALL_MS = 5e3;
let Sl = ti;
const mu = 70;
function Lr(n, t, e, s = 14) {
  const i = (t % 360 + 360) % 360, o = Gs(e, -18, mu);
  return { x: n.x + i / 360 * n.w, y: n.y - (o >= 0 ? o / mu * n.h : o / 18 * s) };
}
function R1(n, t, e = 90) {
  const s = ((t - e) % 360 + 360) % 360, i = s + 2 * e, o = (a) => n.x + a / 360 * n.w;
  return i <= 360 ? [[o(s), o(i)]] : [[o(s), o(360)], [o(0), o(i - 360)]];
}
function Bo(n, t, e, s) {
  const i = Ms(s);
  return { x: n + e * Math.sin(i), y: t - e * Math.cos(i) };
}
function yu(n) {
  const t = Math.round(Math.abs(n));
  return n < 0 ? l("{n}° from the left", { n: t }) : l("{n}° from the right", { n: t });
}
const Fa = (n) => typeof n == "string" ? n : "";
function j1(n, t) {
  const e = Fa(n.keys).split(",").map((i) => i.trim()), s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function Ir(n) {
  return n.blocks.filter((t) => t.type === "BLINDS");
}
function D1(n, t) {
  var a, r;
  const e = {}, s = t.get(zs), i = (a = s == null ? void 0 : s.schemas) == null ? void 0 : a.blind;
  if (i) for (const [c, d] of Object.entries(i.fields)) e[c] = d.default;
  if (!n) return e;
  const o = n.params ?? {};
  if (s && Il(s, o) === "blind") {
    const c = Fa(o.preset);
    Object.assign(e, ((r = i == null ? void 0 : i.presets) == null ? void 0 : r[c]) ?? {});
    for (const [d, h] of Object.entries(o)) d !== "kind" && d !== "preset" && (e[d] = h);
  }
  return e;
}
function z1(n) {
  if (!n || n.type !== Kn) return { geometry: {}, windows: [] };
  const t = {};
  for (const s of _a) {
    const i = n.params[s];
    typeof i == "number" && i > 0 && (t[s] = i);
  }
  const e = n.params.facade_az;
  return typeof e == "number" && (t.facade_az = e), { geometry: t, windows: Tf(n.params.windows) };
}
function gu(n, t) {
  return n.type === "SEL" ? /^IN\d+$/.test(t) ? "OUT" : void 0 : ["ROUND", "LIMIT", "B2R"].includes(n.type) && t === "IN" ? "OUT" : void 0;
}
function B1(n, t) {
  const e = Fa(n.block.params.entity_id).trim();
  if (!e.startsWith("cover.")) return;
  if (n.block.type === "COVER")
    return n.port !== (t === "tilt" ? "TILT" : "POS") ? void 0 : { block: `${n.block.id}/${t === "tilt" ? "set_tilt" : "set_pos"}`, entity: e };
  if (!(n.block.type !== "OUT_REAL" || n.port !== "IN" || (Fa(n.block.params.cover) || "position") !== (t === "tilt" ? "tilt" : "position")))
    return { block: n.block.id, entity: e };
}
function F1(n, t, e) {
  var $, C;
  const i = new Map(n.blocks.map((w) => [w.id, w])).get(t);
  if (!i || i.type !== "BLINDS") return null;
  const o = va(JSON.stringify(i.params.blinds ?? [])), a = o.ok ? o.rows : [], r = (w, M) => Ip(n, w, M), c = (w) => r(t, w), d = c("env");
  let h = { kind: "none" }, u = !1;
  const p = {};
  if (d != null && d.block && d.block.type === "PACK") {
    const w = d.block, M = typeof w.params.n_inputs == "number" ? w.params.n_inputs : 0, O = Math.max(M, ...n.wires.filter((B) => B.to[0] === w.id).map((B) => {
      var X;
      return Number(((X = /^IN(\d+)$/.exec(B.to[1])) == null ? void 0 : X[1]) ?? 0);
    })), k = j1(w.params, O), E = [], z = {};
    k.forEach((B, X) => {
      var Ft;
      const Y = `IN${X + 1}`, Z = r(w.id, Y), ot = Z == null ? void 0 : Z.block;
      Z && ot ? (E.push({ key: B, block: ot.id, port: Z.port, type: ot.type, ptype: ((Ft = e.get(ot.type)) == null ? void 0 : Ft.outputs[Z.port]) ?? "" }), ot.type === "SUN" && (B === "elev" || B === "az") && (u = !0)) : z[B] = Y;
    }), h = { kind: "pack", pack: w.id, params: w.params, sources: E, consts: z };
    for (const B of a) p[B.name] = E.find((X) => X.key === `pos_${B.name}`);
  }
  const m = c("facade"), { geometry: x, windows: y } = z1(m == null ? void 0 : m.block), b = D1(($ = c("cfg")) == null ? void 0 : $.block, e), g = {}, v = /* @__PURE__ */ new Set();
  for (const w of Nd(n, t, "status", gu)) {
    if (w.block.type !== "UNPACK" || w.port !== "IN") continue;
    const M = w.block;
    for (const O of new Set(n.wires.filter((k) => k.from[0] === M.id).map((k) => k.from[1]))) {
      const k = /^(pos|tilt)_(.+)$/.exec(O);
      if (!k) continue;
      const E = k[1], z = Nd(n, M.id, O, gu).map((X) => B1(X, E)).filter((X) => !!X), B = [...new Map(z.map((X) => [X.block, X])).values()];
      B.length > 1 ? v.add(k[2]) : B.length === 1 && ((g[C = k[2]] ?? (g[C] = {}))[E] = B[0]);
    }
  }
  for (const w of v) delete g[w];
  return { block: t, blinds: a, env: h, geometry: x, windows: y, settings: b, covers: g, unclear: [...v], sunBlock: u, posIn: p };
}
function H1(n, t) {
  const e = { ...n.settings, ...(t == null ? void 0 : t.override) ?? {} };
  return typeof n.geometry.facade_az == "number" && (e.facade_az = n.geometry.facade_az), x1(e);
}
function W1(n, t) {
  const e = (t == null ? void 0 : t.window) ?? 0;
  return n.windows[e - 1] ?? { name: "", win_x: 0, win_w: 1.2, win_bottom: 0, win_top: 2.2 };
}
const Qa = (n) => $a(n) || n === "FORECAST";
function lm(n, t) {
  const e = On(n.date), s = { sun: 5, t_room: 5, elev: 2, az: 2 }, i = ["elev", "az", "t_max", "sun", "t_room", "presence", "home", "gust", "heating", "wind_ok", "door", "anyone", "ankunft", "dark"], o = {};
  for (const a of i) {
    const r = s[a] ?? 1440, c = [];
    for (let d = 0; d <= 1440; d += r) {
      const h = E1(n, d, t), p = { ...h, heating: 0, wind_ok: 1, door: !1, anyone: h.presence, ankunft: !1, dark: h.elev < -3 }[a];
      (!c.length || c[c.length - 1][1] !== p) && c.push([e + d * 60, p]);
    }
    o[a] = c;
  }
  return o;
}
function sa(n, t) {
  return n[t] ?? (t.startsWith("door_") ? n.door : void 0);
}
function U1(n, t) {
  const e = {};
  if (n.env.kind !== "pack") return e;
  for (const s of n.env.sources) {
    const i = sa(t, s.key);
    if (!i || s.port !== "OUT" || !Qa(s.type) || e[s.block]) continue;
    const o = s.ptype === "BOOL" || s.type === "IN_BOOL";
    e[s.block] = i.map(([a, r]) => [a, o ? r === !0 || typeof r == "number" && r !== 0 : typeof r == "boolean" ? r ? 1 : 0 : r]);
  }
  return e;
}
function V1(n) {
  return n.env.kind !== "pack" ? [] : n.env.sources.filter((t) => ["elev", "az", "sun", "t_room"].includes(t.key) && t.port !== "VALID" && t.type !== "SUN" && !Qa(t.type)).map((t) => t.key);
}
function K1(n, t, e) {
  if (n.env.kind !== "pack") return [];
  const s = lm(t, e), i = [], o = { ...n.env.params };
  let a = 0;
  for (const [c, d] of Object.entries(n.env.consts))
    sa(s, c) && (o[d] = sa(s, c)[0][1], a++);
  a && i.push({ action: "set_params", block_id: n.env.pack, params: o });
  const r = /* @__PURE__ */ new Set();
  for (const c of n.env.sources) {
    const d = sa(s, c.key);
    if (!d || Qa(c.type) || c.type === "SUN" || c.port === "VALID" || r.has(`${c.block}.${c.port}`)) continue;
    r.add(`${c.block}.${c.port}`);
    const h = d[0][1], u = c.ptype === "BOOL" ? h === !0 || h === 1 : typeof h == "boolean" ? h ? 1 : 0 : h;
    i.push({ action: "force", block_id: c.block, port: c.port, value: u });
  }
  return i;
}
function G1(n, t) {
  const e = [];
  for (const [s, i] of Object.entries(t)) {
    const o = n.posIn[s];
    o && o.port === "OUT" && Qa(o.type) && e.push({ action: "set_input", block_id: o.block, value: Math.round(i) });
  }
  return e;
}
const q1 = 1e3, Rr = (n) => typeof n == "number" && Number.isFinite(n) ? n : null, Fo = (n) => (n == null ? void 0 : n.message) ?? String(n);
class X1 {
  constructor(t, e, s, i, o, a, r = () => Date.now()) {
    this.api = t, this.plan = e, this.site = o, this.saved = a, this.wallNow = r, this.setup = m1(), this.selected = 0, this.speed = 10, this.sim = new cl(), this.clock = new Ml(), this.motion = /* @__PURE__ */ new Map(), this.travel = 30, this.busy = !1, this.error = "", this.slats = !1, this.height = !1, this.realEnded = "", this.demoId = "", this.realRemaining = null, this.driver = new Sl(), this.realBlind = "", this.unsub = null, this.unsubDemo = null, this.token = 0, this.lastFeed = 0, this.sentPos = /* @__PURE__ */ new Map(), this.closed = !1, this.onChange = () => {
    };
    const c = F1(e, s, i);
    if (!c) throw new Error(`${s} is not a BLINDS block`);
    this.wiring = c, this.resetMotion();
  }
  resetMotion() {
    for (const t of this.wiring.blinds) this.motion.set(t.name, new L1(100, 50, this.travel));
  }
  // -- derived --------------------------------------------------------------------------------
  get blind() {
    return this.wiring.blinds[this.selected];
  }
  get slat() {
    return H1(this.wiring, this.blind);
  }
  get window() {
    return W1(this.wiring, this.blind);
  }
  /** Simulated time now (epoch seconds), smooth between the server's messages. */
  now() {
    return this.sim.info ? this.clock.estimate(this.wallNow()) : On(this.setup.date);
  }
  /** Minutes after midnight of the demo day. */
  minutes() {
    return g1(this.setup.date, this.now());
  }
  get playing() {
    var t;
    return !!((t = this.sim.info) != null && t.playing);
  }
  /** Status values of a blind from the logic's ``status`` bundle. */
  status(t) {
    const e = this.sim.live.value(this.wiring.block, "status"), s = e && typeof e == "object" && !Array.isArray(e) ? e : {}, i = (r) => s[`${r}_${t}`] === !0, o = s[`why_${t}`], a = this.sim.live.value(this.wiring.block, "why");
    return {
      pos: Rr(s[`pos_${t}`]),
      tilt: Rr(s[`tilt_${t}`]),
      shade: i("shade"),
      privacy: i("privacy"),
      wind: i("wind"),
      hand: i("hand"),
      lit: Rr(s[`lit_${t}`]),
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
    const t = this.wiring.covers[((s = this.blind) == null ? void 0 : s.name) ?? ""] ?? {}, e = I1({ speed: this.speed, hasTilt: !!t.tilt, hasPos: !!t.pos, saved: this.saved });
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
    this.busy = !0, this.error = "", this.stopSim(), this.sentPos.clear(), this.sim = new cl(), this.resetMotion(), this.onChange();
    try {
      const s = await this.api.subscribeSim(
        {
          plan: this.plan,
          start: "hand",
          t0: On(this.setup.date),
          series: U1(this.wiring, lm(this.setup, this.site)),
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
      for (const i of K1(this.wiring, this.setup, this.site)) await this.api.simSet(this.sim.session, i);
      t > 0 && await this.control({ action: "jump", seconds: t * 60 }), this.token === e && await this.control({ action: "play" });
    } catch (s) {
      this.token === e && (this.error = Fo(s));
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
    t.playing && fu(this.setup.date, t.now) && this.control({ action: "pause" });
    const s = this.wallNow();
    this.feedPos(s, e), this.drive(s);
  }
  /** The positions of the animated blinds back into the logic (like a cover reporting its position). */
  async feedPos(t, e) {
    var a;
    if (t - this.lastFeed < q1 || !this.sim.session || this.sim.ended) return;
    const s = {};
    for (const r of this.wiring.blinds) {
      const c = Math.round(((a = this.motion.get(r.name)) == null ? void 0 : a.step(e).pos) ?? 100);
      this.sentPos.get(r.name) !== c && (s[r.name] = c);
    }
    const i = G1(this.wiring, s);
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
        this.error = Fo(e);
      }
      this.onChange();
    }
  }
  // -- controls -----------------------------------------------------------------------------------
  play() {
    return this.sim.info && fu(this.setup.date, this.sim.info.now) ? this.start(0) : this.control({ action: "play" });
  }
  pause() {
    return this.control({ action: "pause" });
  }
  /** The height of real devices goes off when the speed gets too fast for the motor. */
  async setSpeed(t) {
    this.speed = t, this.height && t > rm && await this.setReal(this.slats, !1), await this.control({ action: "speed", speed: t });
  }
  /** Date, weather or presence changed: the day starts again from midnight and runs to where it was. */
  async reconfigure(t) {
    const e = Math.max(0, this.minutes()), s = t.date !== void 0 && t.date !== this.setup.date;
    this.setup = { ...this.setup, ...t }, await this.start(s ? 0 : e);
  }
  /** Go to ``minutes`` of the day: ahead by a jump of the running session, back by starting the day again (the
   * simulation cannot go back; the logic then has run through the morning like on a real day). */
  async seek(t) {
    const e = A1(this.setup.date, this.now(), t);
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
      const c = ((i = this.blind) == null ? void 0 : i.name) ?? "", d = this.wiring.covers[c] ?? {}, h = [(o = d.pos) == null ? void 0 : o.block, (a = d.tilt) == null ? void 0 : a.block].filter((u) => !!u);
      this.realBlind = c;
      try {
        this.unsubDemo = await this.api.demoStart({ plan_id: this.plan.id, blocks: h }, (u) => this.onDemo(u));
        for (let u = 0; u < 100 && !this.demoId; u++) await new Promise((p) => setTimeout(p, 20));
        if (!this.demoId) throw new Error("the demo session did not start");
      } catch (u) {
        this.error = Fo(u), (r = this.unsubDemo) == null || r.call(this), this.unsubDemo = null, this.slats = this.height = !1, this.driver.set(!1, !1), this.onChange();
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
        this.error = Fo(d), this.onChange();
      });
    }
  }
  /** Leave: end the simulation and give real covers back. */
  async close() {
    this.closed = !0, this.token++, this.stopSim(), await this.endReal();
  }
}
var J1 = Object.defineProperty, Is = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && J1(t, e, i), i;
};
const fn = (n) => (Math.round(n * 10) / 10).toFixed(1), St = { x: 24, y: 150, w: 472, h: 118 }, Hc = class Hc extends ts {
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
      this.demo = new X1(this.api, this.plan, this.blindsId, this.catalog, this.site ?? hu, this.saved), this.demo.onChange = () => this.requestUpdate(), this.demo.wiring.env.kind === "pack" && this.demo.start(0);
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
    return this.site ?? hu;
  }
  dayPath() {
    const t = this.demo, e = `${t.setup.date}|${this.loc.lat}|${this.loc.lon}`;
    return e !== this.pathKey && (this.pathKey = e, this.path = b1(t.setup.date, this.loc, 10)), this.path;
  }
  // -- drawings ---------------------------------------------------------------------------------------
  skyView(t, e) {
    const s = this.demo, i = Wi(s.setup.date, t, this.loc), o = this.dayPath().filter((h) => h.elev >= -1).map((h) => Lr(St, h.az, h.elev)), a = this.dayPath().filter((h) => h.minutes % 180 === 0 && h.elev > 1), r = Lr(St, i.az, i.elev), c = i.elev > 0, d = [[0, "N"], [90, "E"], [180, "S"], [270, "W"], [360, "N"]];
    return D`<svg viewBox="0 0 520 188" role="img" aria-label=${l("Sun on the sky arc")}>
      <rect class="sky" x=${St.x} y=${St.y - St.h - 4} width=${St.w} height=${St.h + 4} />
      <rect class="night" x=${St.x} y=${St.y} width=${St.w} height="28" />
      ${R1(St, e).map(([h, u]) => D`<rect class="band" x=${h} y=${St.y - St.h - 4} width=${u - h} height=${St.h + 4} />`)}
      <line class="horizon" x1=${St.x} y1=${St.y} x2=${St.x + St.w} y2=${St.y} />
      <polyline class="path" points=${o.map((h) => `${fn(h.x)},${fn(h.y)}`).join(" ")} />
      ${a.map((h) => {
      const u = Lr(St, h.az, h.elev);
      return D`<circle cx=${u.x} cy=${u.y} r="2.2" fill="#eab308" /><text class="lbl mid" x=${u.x} y=${u.y - 6}>${du(h.minutes).slice(0, 2)}</text>`;
    })}
      ${d.map(([h, u]) => D`<text class="lbl strong mid" x=${St.x + h / 360 * St.w} y=${St.y + 14}>${u}</text>`)}
      <path d=${`M${St.x + e / 360 * St.w} ${St.y + 2}l-5 8h10z`} fill="var(--yaac-accent)" />
      <text class="lbl mid" style="fill:var(--yaac-accent)" x=${St.x + e / 360 * St.w} y=${St.y + 24}>${l("facade {az}°", { az: Math.round(e) })}</text>
      ${c ? D`<g>${Array.from({ length: 8 }, (h, u) => {
      const p = u * Math.PI / 4;
      return D`<line class="glow" x1=${r.x + Math.cos(p) * 12} y1=${r.y + Math.sin(p) * 12} x2=${r.x + Math.cos(p) * 17} y2=${r.y + Math.sin(p) * 17} />`;
    })}</g>` : _}
      <circle class="sun ${c ? "" : "off"}" cx=${r.x} cy=${r.y} r=${c ? 9 : 6} />
    </svg>`;
  }
  compassView(t, e) {
    const s = this.demo, i = Wi(s.setup.date, t, this.loc), o = ui(i.az, e), a = i.elev > 0 && Math.abs(o) < 90, r = 100, c = 66, d = Bo(r, r, c, i.az), h = Bo(r, r, 30, e), u = Bo(r, r, 30, i.az), p = o >= 0 ? 1 : 0;
    return D`<svg viewBox="0 0 200 200" role="img" aria-label=${l("Compass with facade and sun")}>
      <circle class="ring" cx=${r} cy=${r} r=${c} />
      ${[0, 90, 180, 270].map((m) => {
      const x = Bo(r, r, c + 13, m);
      return D`<text class="lbl strong mid" x=${x.x} y=${x.y + 3.5}>${["N", "E", "S", "W"][m / 90]}</text>`;
    })}
      <g transform=${`rotate(${e} ${r} ${r})`}>
        <rect class="facade" x=${r - 32} y=${r - c - 4} width="64" height="8" rx="2" />
        <path class="normal" d=${`M${r} ${r - c + 6}V${r - c - 26}M${r - 5} ${r - c - 20}L${r} ${r - c - 27}L${r + 5} ${r - c - 20}`} />
      </g>
      ${i.elev > 0 ? D`<line class="ray" x1=${r} y1=${r} x2=${d.x} y2=${d.y} />
          <path class="arc" d=${`M${h.x} ${h.y}A30 30 0 ${Math.abs(o) > 180 ? 1 : 0} ${p} ${u.x} ${u.y}`} />
          <circle class="sun ${a ? "" : "off"}" cx=${d.x} cy=${d.y} r="7" />` : _}
      <circle cx=${r} cy=${r} r="3" fill="var(--yaac-muted)" />
      <text class="lbl strong mid" x=${r} y="196">${i.elev > 0 ? yu(o) : l("below the horizon")}</text>
    </svg>`;
  }
  sideView(t, e) {
    const { top: a, d0: r, d1: c } = e, d = Math.min(332 / (c - r), 230 / a), h = Math.round(a * d + 32), u = ($) => 14 + (-$ - r) * d, p = ($) => 16 + (a - $) * d, m = this.demo.window, x = 0.14, y = t.ray ? { x: u(t.ray.x0), y: p(t.ray.y0) } : null, b = t.ray, g = b ? (b.y0 - b.y1) / (b.x1 - b.x0 || 1) : 0, v = b && !t.blocked ? { x: b.x1 + (b.x1 - b.x0) * 0.5, y: b.y1 - g * (b.x1 - b.x0) * 0.5 } : null;
    return D`<svg viewBox="0 0 ${360} ${h}" role="img" aria-label=${l("Side section with blind and sun ray")}>
      <rect class="room" x=${14} y=${p(a)} width=${-r * d} height=${a * d} />
      <rect class="wall" x=${u(0) - x * d} y=${p(t.glass.bottom)} width=${x * d} height=${t.glass.bottom * d} />
      <rect class="wall" x=${u(0) - x * d} y=${p(a)} width=${x * d} height=${(a - t.glass.top) * d} />
      <rect class="glass" x=${u(0) - 3} y=${p(t.glass.top)} width="6" height=${(t.glass.top - t.glass.bottom) * d} />
      ${t.wall ? D`<rect class="sidewall" x=${u(0)} y=${p(t.wall.height || a)} width=${t.wall.depth * d} height=${(t.wall.height || a) * d} />` : _}
      ${t.ceiling ? D`<rect class="slab" x=${u(0)} y=${p(t.ceiling.height + x)} width=${t.ceiling.depth * d} height=${x * d} />
          <text class="lbl" x=${u(0) + 4} y=${p(t.ceiling.height + x) - 4}>${l("ceiling")} ${fn(t.ceiling.depth)} m</text>` : _}
      <line class="floor" x1=${14} y1=${p(0)} x2=${u(-c)} y2=${p(0)} />
      <rect class="rail" x=${u(t.blindX) - 6} y=${p(m.win_top + 0.1)} width="12" height=${0.1 * d} rx="1" />
      ${t.blind ? D`<line stroke="var(--yaac-muted)" stroke-width="0.8" x1=${u(t.blindX)} y1=${p(t.blind.top)} x2=${u(t.blindX)} y2=${p(t.blind.bottom)} />
          ${t.slats.map(($) => D`<line class="slat" x1=${u($.x0)} y1=${p($.y0)} x2=${u($.x1)} y2=${p($.y1)} />`)}
          <rect class="rail" x=${u(t.blindX) - 5} y=${p(t.blind.bottom) - 1} width="10" height="3" rx="1" />` : _}
      ${b ? D`<line class="ray" x1=${u(b.x0)} y1=${p(b.y0)} x2=${u(b.x1)} y2=${p(b.y1)} />
          ${v ? D`<line class="ray through" x1=${u(b.x1)} y1=${p(b.y1)} x2=${u(v.x)} y2=${p(v.y)} />` : _}
          <circle class="sun" cx=${y.x} cy=${y.y} r="8" />` : _}
      <text class="lbl" x=${18} y=${p(a) + 12}>${l("inside")}</text>
      <text class="lbl end" x=${354} y=${p(0) - 5}>${l("outside")}</text>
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
    return f`<div class="panel real">
      <h3>${l("Real devices")}</h3>
      <label class="check"><input type="checkbox" .checked=${t.slats} ?disabled=${!e.slats.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o, o && t.height);
    }} />
        <span>${l("Drive real slats")}</span></label>
      ${e.slats.enabled ? _ : f`<p class="why-off">${e.slats.reason}</p>`}
      <label class="check"><input type="checkbox" .checked=${t.height} ?disabled=${!e.height.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o || t.slats, o);
    }} />
        <span>${l("Drive real height too")}</span></label>
      ${e.height.enabled ? _ : f`<p class="why-off">${e.height.reason}</p>`}
      ${s ? f`<p class="note warn">${l("The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.")}
            ${t.realRemaining !== null ? f` ${l("Time left: {time}", { time: Bi(t.realRemaining) })}` : _}</p>` : f`<p class="note">${l("Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.")}</p>`}
      ${t.realEnded ? f`<p class="note err">${l("The demo of the real devices ended: {reason}. The covers were set back.", { reason: this.realText(t.realEnded) })}</p>` : _}
    </div>`;
  }
  render() {
    var M, O;
    if (this.failure || !this.demo)
      return f`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")}>
        <header><div><h2>${l("Blinds demo")}</h2></div></header>
        <div class="body"><p class="note err">${this.failure || l("No blinds block")}</p></div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
    const t = this.demo, e = t.sim.info, s = this.scrub ?? t.minutes(), i = Math.max(0, Math.min(1440, s)), o = t.blind, a = (o == null ? void 0 : o.name) ?? "", r = Wi(t.setup.date, i, this.loc), c = t.slat, d = typeof t.wiring.geometry.facade_az == "number" ? t.wiring.geometry.facade_az : c.facade_az, h = t.blindNow(a), u = t.status(a), p = t.window, m = z0(t.wiring.geometry, p, r.elev, r.az, d), x = u.lit ?? m, y = Math.max(2.6, p.win_top + 0.5, (t.wiring.geometry.ovh_height ?? 0) + 0.4), b = k1(t.wiring.geometry, p, r.elev, r.az, h.pos, h.tilt, c, x, y - 0.15), g = im(r.elev, r.az, d), v = {
      top: y,
      d0: -0.9,
      d1: Math.max(2.8, (((M = b.ceiling) == null ? void 0 : M.depth) ?? 0) + 1, (((O = b.wall) == null ? void 0 : O.depth) ?? 0) + 0.6)
    }, $ = this.speedPreview ?? t.speed, C = V1(t.wiring), w = ui(r.az, d);
    return f`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")} @pointerdown=${(k) => k.stopPropagation()}>
      <header @pointerdown=${this.onHeaderDown}>
        <div><h2>${l("Blinds demo")}</h2>
          <div class="sub">${l("The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).")}</div></div>
        <span class="grow"></span>${this.ghostButton()}
      </header>
      <div class="body">
        ${t.wiring.env.kind !== "pack" ? f`<p class="note err">${l("The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.")}</p>` : _}
        ${t.error ? f`<p class="note err">${t.error}</p>` : _}
        ${C.length ? f`<p class="note warn">${l("These values come from blocks the demo cannot change over the day: {keys}", { keys: C.join(", ") })}</p>` : _}
        ${this.site === null ? f`<p class="note">${l("Location unknown: the sun is calculated for Munich.")}</p>` : _}
        <div class="grid ${t.busy ? "busy" : ""}">
          <div class="col">
            <div class="panel">
              <h3>${l("Sun")}</h3>
              ${this.skyView(i, d)}
              <div class="readout">${l("Elevation")} <b>${fn(r.elev)}°</b> · ${l("Azimuth")} <b>${fn(r.az)}°</b>
                · ${r.elev <= 0 ? l("below the horizon") : Math.abs(w) < 90 ? l("on the facade: {side}", { side: yu(w) }) : l("not on the facade")}</div>
            </div>
            <div class="pair">
              <div class="panel"><h3>${l("From above")}</h3>${this.compassView(i, d)}</div>
              <div class="panel"><h3>${l("Side section")}</h3>${this.sideView(b, v)}
                <div class="readout">${g === null ? l("No direct sun on the facade") : f`${l("Profile angle")} <b>${fn(g)}°</b>${b.blind ? f` · ${l("Slats")} <b>${Math.round(b.slatAngle)}°</b> (${l("cut-off")} ${fn(am(g, c))}°) · ${b.blocked ? l("sun blocked") : l("sun passes")}` : _}`}
                  · ${l("sunlit glass")} <b>${Math.round(x * 100)} %</b></div>
              </div>
            </div>
          </div>
          <div class="col">
            <div class="panel">
              <h3>${l("Day")}</h3>
              <div class="controls">
                <input type="date" aria-label=${l("Date")} .value=${t.setup.date} @change=${(k) => {
      const E = k.target.value;
      E && t.reconfigure({ date: E });
    }} />
                <span class="seg" role="group" aria-label=${l("Weather")}>
                  ${["sunny", "cloudy"].map(
      (k) => f`<button class=${t.setup.weather === k ? "on" : ""} @click=${() => void t.reconfigure({ weather: k })}>${k === "sunny" ? l("Sunny, hot") : l("Cloudy")}</button>`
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
                ${t.playing ? f`<button title=${l("Pause")} @click=${() => void t.pause()}>${lt("pause", 16)}</button>` : f`<button title=${l("Play")} @click=${() => void t.play()}>${lt("play", 16)}</button>`}
                <span class="clock">${du(i)}</span>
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
                  ${O1.map((k) => f`<button class=${t.speed === k ? "on" : ""} @click=${() => void t.setSpeed(k)}>${k}×</button>`)}
                </span>
                <b>${$}×</b><span class="readout" style="margin:0">${l("a day in {time}", { time: C1($) })}</span>
                ${t.lagging !== null ? f`<span class="readout" style="margin:0;color:var(--warning-color,#d98e04)">${l("runs at {speed}×", { speed: t.lagging })}</span>` : _}
              </div>
              <input type="range" min="0" max="11" step="1" aria-label=${l("Speed")} .value=${String(T1($))}
                @input=${(k) => this.speedPreview = pu(Number(k.target.value))}
                @change=${(k) => {
      const E = pu(Number(k.target.value));
      this.speedPreview = null, t.setSpeed(E);
    }} />
            </div>
            <div class="panel">
              <h3>${l("Blind")}${t.wiring.blinds.length > 1 ? f` <select aria-label=${l("Blind")} @change=${(k) => t.setBlind(Number(k.target.value))}>
                    ${t.wiring.blinds.map((k, E) => f`<option value=${E} ?selected=${E === t.selected}>${k.name}</option>`)}</select>` : f` <span class="readout">${a}</span>`}</h3>
              <div class="why">${u.why || "–"}</div>
              <div class="chips">
                <span class="chip ${u.shade ? "on" : ""}">${l("Shading")}</span>
                <span class="chip ${u.privacy ? "on" : ""}">${l("Privacy")}</span>
                <span class="chip ${u.wind ? "on" : ""}">${l("Wind guard")}</span>
                <span class="chip ${u.hand ? "on" : ""}">${l("Manual")}</span>
              </div>
              <div class="readout">${l("Height")} <b>${Math.round(h.pos)} %</b> · ${l("Slats")} <b>${Math.round(h.tilt)} %</b>
                ${h.moving ? f` · ${l("moving")}` : _}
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
Hc.styles = [
  an,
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
let Ie = Hc;
Is([
  R({ attribute: !1 })
], Ie.prototype, "api");
Is([
  R({ attribute: !1 })
], Ie.prototype, "plan");
Is([
  R({ attribute: !1 })
], Ie.prototype, "blindsId");
Is([
  R({ attribute: !1 })
], Ie.prototype, "catalog");
Is([
  R({ attribute: !1 })
], Ie.prototype, "site");
Is([
  R({ type: Boolean })
], Ie.prototype, "saved");
Is([
  P()
], Ie.prototype, "scrub");
Is([
  P()
], Ie.prototype, "speedPreview");
Is([
  P()
], Ie.prototype, "goTime");
$t("yaac-blind-demo", Ie);
function Y1(n, t) {
  const e = new Map(n.blocks.map((s) => [s.id, s]));
  return t.map((s) => {
    const i = /^([^\s:]+): /.exec(s);
    let o = (i == null ? void 0 : i[1]) ?? "";
    o && !e.has(o) && o.includes(".") && (o = o.slice(0, o.indexOf(".")));
    const a = e.get(o);
    return { text: s, block: a ? a.id : null, sheet: a ? Ht(n, a) : null };
  });
}
function cm(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function dc(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}_${s}`)) return `${n}_${s}`;
}
function bu(n, t) {
  const e = structuredClone(n);
  return e.id = dc(`${n.id}_copy`, t), e.name = l("{name} (copy)", { name: n.name || n.id }), e.rev = 0, e.enabled = !1, e;
}
const hc = "yaac-plan";
function Z1(n, t) {
  const e = new Map(t.map((a) => [a.id, a])), s = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!ue(r.type)) continue;
      const c = r.type.slice(on.length), d = e.get(c);
      !d || i.has(c) || (i.add(c), o(d.blocks), s.push(d));
    }
  };
  return o(n), s;
}
function Q1(n, t = []) {
  const { rev: e, enabled: s, ...i } = structuredClone(n);
  i.blocks = Ed(i.blocks);
  const o = Z1(n.blocks, t).map(({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: u, wires: p }) => ({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: Ed(u), wires: p }));
  return JSON.stringify({ kind: hc, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function tM(n) {
  try {
    const t = JSON.parse(n);
    return (t == null ? void 0 : t.kind) !== hc || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Dl(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function vu(n, t) {
  const e = (s) => JSON.stringify([s.inputs, s.outputs, s.blocks, s.wires]);
  return e(n) === e(t);
}
function eM(n, t, e) {
  const s = (i) => {
    for (const o of i) {
      if (!ue(o.type)) continue;
      const a = e.get(o.type.slice(on.length));
      a && (o.type = Ys(a));
    }
  };
  s(n.blocks);
  for (const i of t)
    s(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function sM(n) {
  return `yaac_${cm(n.id)}.json`;
}
function nM(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const s = e, i = s && typeof s == "object" && s.kind === hc ? s.plan : s;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = cm(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: Dl(i.blocks).map(gp),
    id: dc(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function iM(n) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of n) {
    const i = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(s.id);
  }
  return t;
}
const oM = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function dm(n) {
  return [...n.message ?? [], n.exception ?? ""].join(`
`);
}
function aM(n, t) {
  const e = iM(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${oM(o)}(?![\\w])`)]), i = [];
  for (const o of n) {
    const a = dm(o), r = s.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function rM(n, t) {
  return n.filter((e) => e.entry.timestamp > t).length;
}
function lM(n) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of n) {
    const i = s.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const cM = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error", "shelly"], hm = 2e3;
function Ho(n, t, e = hm) {
  if (!t.length) return n;
  const s = /* @__PURE__ */ new Map();
  for (const o of n) s.set(o.seq, o);
  for (const o of t) s.set(o.seq, o);
  const i = [...s.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const dM = { plan: "", entity: "", kinds: [] };
function hM(n, t) {
  const e = new Set(t.kinds), s = [];
  for (let i = n.length - 1; i >= 0; i--) {
    const o = n[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || s.push(o);
  }
  return s;
}
function uM(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const s of n)
    s.plan && t.add(s.plan), s.entity && e.add(s.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class pM {
  constructor(t = hm) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = Ho([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = Ho(this.held, t.entries, this.max) : this.entries = Ho(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = Ho(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function fM(n) {
  return n.kind === "write_failed" || n.kind === "block_error" || n.kind === "plan" && n.text.startsWith("error") ? "error" : n.kind === "write_blocked" || n.kind === "shelly" && n.text.includes("fallback since") || n.kind === "plan" && n.text.startsWith("fallback") ? "warning" : "";
}
function Ve(n) {
  return n == null ? "–" : typeof n == "boolean" ? n ? l("on") : l("off") : String(typeof n == "number" ? Math.round(n * 1e3) / 1e3 : n);
}
function mM(n) {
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
function xu(n) {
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
function $u(n) {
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
function yM(n) {
  const t = `${Ve(n.old)} → ${Ve(n.new)}`, e = n.block ? n.port ? `${n.block}.${n.port}` : n.block : "";
  switch (n.kind) {
    case "write":
      return n.text === "restore" ? l("{entity}: {change} (set back after the blinds demo)", { entity: n.entity, change: t }) : l("{entity}: {change}", { entity: n.entity, change: t });
    case "write_blocked":
      return n.text === "demo" ? l("{entity}: {value} not written (a blinds demo drives the cover)", { entity: n.entity, value: Ve(n.new) }) : l("{entity}: {value} not written (write protection)", { entity: n.entity, value: Ve(n.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: n.entity, value: Ve(n.new), error: n.text });
    case "hand":
      return n.new === null || n.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: Ve(n.new) });
    case "force":
      return n.new === null || n.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: Ve(n.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: n.text, rev: Ve(n.new) });
    case "plan":
      return n.new !== null && n.new !== void 0 ? `${$u(n.text)} (rev ${Ve(n.new)})` : $u(n.text);
    case "save":
      return n.text === "type" ? l("block type {id} saved (rev {rev})", { id: n.block, rev: Ve(n.new) }) : l("saved (rev {rev})", { rev: Ve(n.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: n.text });
    default:
      return n.text;
  }
}
function wu(n) {
  return n.plan ? { plan: n.plan, block: n.block ? n.block.split("/")[0] : "" } : null;
}
function na(n) {
  const t = n.trim();
  return t === Ss ? "" : t;
}
function Ha(n) {
  var t;
  return ((t = n.group) == null ? void 0 : t.trim()) || Ss;
}
function ku(n, t) {
  return Ha(n) === (t.trim() || Ss) ? null : na(t);
}
function gM(n, t, e) {
  return !e.trim() || Ha({ group: e }) === t ? [] : n.filter((s) => Ha(s) === t).map((s) => s.id);
}
function Mu(n) {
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
    { action: "rename-group", label: "Rename group", disabled: n.group === Ss }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
function Zn(n) {
  return n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}
function bM(n, t, e, s = (i) => i.name || i.id) {
  const i = Zn(t.trim()), o = /* @__PURE__ */ new Map();
  if (!i) return { tree: n, sheets: o };
  const a = [];
  for (const r of n) {
    const c = Zn(r.group).includes(i), d = [];
    for (const h of r.plans) {
      if (c || Zn(s(h)).includes(i)) {
        d.push(h), o.set(h.id, null);
        continue;
      }
      const u = e(h).filter((p) => Zn(p.name).includes(i));
      u.length && (d.push(h), o.set(h.id, new Set(u.map((p) => p.id))));
    }
    d.length && a.push({ group: r.group, plans: d });
  }
  return { tree: a, sheets: o };
}
const ia = ["auto", "light", "dark"], um = "yaac-theme";
function vM(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function xM(n) {
  return ia[(ia.indexOf(n) + 1) % ia.length];
}
function $M() {
  try {
    const n = localStorage.getItem(um);
    return ia.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function wM(n) {
  try {
    localStorage.setItem(um, n);
  } catch {
  }
}
const kM = It`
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
`, MM = "0.28.0", jr = "yaac-last-plan";
function SM(n, t) {
  return JSON.stringify({ plan: n, sheet: t });
}
function _M(n, t) {
  if (!t.length) return null;
  try {
    const e = JSON.parse(n ?? "null");
    if (e && typeof e.plan == "string" && t.includes(e.plan)) return { plan: e.plan, sheet: typeof e.sheet == "string" ? e.sheet : "" };
  } catch {
  }
  return { plan: t[0], sheet: "" };
}
function EM(n, t, e, s) {
  var h;
  const i = Ip(n, t, e);
  if (!i || i.block.type !== "IN_REAL" || i.port !== "OUT") return;
  const o = String(i.block.params.entity_id ?? "").trim(), a = o ? s[o] : void 0;
  if (!a) return;
  const r = String(i.block.params.attribute ?? "").trim(), c = r ? (h = a.attributes) == null ? void 0 : h[r] : a.state, d = typeof c == "number" ? c : typeof c == "string" && c.trim() !== "" ? Number(c) : NaN;
  return Number.isFinite(d) ? d : void 0;
}
var OM = Object.defineProperty, ut = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && OM(t, e, i), i;
};
const Dr = (n) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, n).matches);
};
function Su(n) {
  var s, i;
  const t = (s = n == null ? void 0 : n.config) == null ? void 0 : s.latitude, e = (i = n == null ? void 0 : n.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const Ii = "\0new", TM = /* @__PURE__ */ new Set(), zr = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Wo(n) {
  return n ? n.status === "fallback" && n.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: n.fallback_rev })}
${ce(n.error ?? "")}` : ce(n.error ?? "") : "";
}
const _u = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Wc = class Wc extends Dt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = $M(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = s$(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = bx(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.view = localStorage.getItem("yaac-view") === "debug" ? "debug" : "plans", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = oh(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.navFilter = "", this.libDrawer = !1, this.toolMenu = null, this.locked = m$(localStorage.getItem("yaac-lock"), Dr("(pointer: coarse)"), Dr("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${f$(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.warnCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = dM, this.evVersion = 0, this.tail = new pM(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.loadPoller = new yk(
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
      }, yf), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const s = this.navPress;
      s && !s.fired && wa({ x: s.x, y: s.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(s.timer), this.navPress = null);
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
    const t = oh(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), document.removeEventListener("visibilitychange", this.syncLoad), this.loadPoller.stop(), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, s, i, o;
    this.hass && gm(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Zy(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.api && !this.loadPoller.running && this.syncLoad(), this.setAttribute("theme", vM(this.themeMode, (i = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Dr("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return y$({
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
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? f`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : f`<button class="hamenu" title=${l("Menu")}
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
      blinds: t ? Ir(t.model.plan).length : 0,
      theme: _u[this.themeMode],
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
    return [...mf(t), ...rh(t).filter((e) => (e == null ? void 0 : e.action) === "blindsDemo")];
  }
  renderToolMenu() {
    const t = this.toolMenu;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.toolMenu = null;
    };
    return f`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${(t.brand ? this.brandItems() : rh(this.toolState())).map(
      (s) => s ? f`<button role="menuitem" class="${s.danger ? "danger" : ""} ${s.active ? "on" : ""}" ?disabled=${s.disabled}
                title=${s.title ? l(s.title) : ""} aria-checked=${s.active ? "true" : "false"}
                @click=${() => this.toolAction(s.action)}>${l(s.label)}</button>` : f`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = Vc(this.catalog);
    for (const s of this.catalog) (t = this.editor) == null || t.model.catalog.set(s.type, s);
    (e = this.editor) == null || e.syncStale(), this.snippets = er(this.snippets);
  }
  toggleTheme() {
    this.themeMode = xM(this.themeMode), wM(this.themeMode);
  }
  async init() {
    var t;
    try {
      this.catalog = Vc(await this.api.catalog()), this.loadCodePolicy(), await this.refresh();
      const e = _M(localStorage.getItem(jr), this.plans.map((s) => s.id));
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
      this.snippets = er(await this.api.snippets());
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
    this.catalog = Bb(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) ue(s) && t.delete(s);
      for (const s of this.catalog) ue(s.type) && t.set(s.type, s);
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
    const o = Mw(t.model, e, s, (i == null ? void 0 : i.id) ?? Sw(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = er(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: s }));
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
    const i = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), o = Nb(i, s.model.catalog);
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
    const i = this.editor, o = i == null ? void 0 : i.model.block(t), a = i ? o && Zs(o.type) ? nv(i.model.plan, t, i.sheet) : rg(i.refs, i.model.plan, t) : [];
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
    const e = this.editor, s = e ? Lm(e.centralLinks[t] ?? []) : null;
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
    return f`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" aria-label=${l("Jump to")} style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        <div class="ctxhead">${l("Jump to")}</div>
        ${t.entries.map(
      (s) => f`<button role="menuitem" class=${s.current ? "cur" : ""} @click=${() => void this.jumpTo(s)}>${s.label}</button>`
    )}
      </div>`;
  }
  /** Warnings of the open plan (server list, saved plans only) assigned to their blocks. */
  planWarnings() {
    const t = this.editor, e = t && !this.typeEdit ? this.plans.find((s) => s.id === t.model.plan.id) : void 0;
    return t && e ? Y1(t.model.plan, e.warnings ?? []) : [];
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
    return f`<div class="ctxback" @pointerdown=${s} @contextmenu=${s}></div>
      <div class="ctxmenu warnmenu" role="menu" aria-label=${l("Warnings of this plan")} style="left:${i}px;top:${t.y}px"
        @keydown=${(o) => o.key === "Escape" && s(o)}>
        <div class="ctxhead">${l("Warnings of this plan")}</div>
        ${e.map(
      (o) => f`<button role="menuitem" ?disabled=${!o.block} @click=${() => this.showWarning(o)}>${ce(o.text)}</button>`
    )}
      </div>`;
  }
  setEditor(t) {
    var s;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (s = this.unsub) == null || s.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new Um(t.model.plan.id, localStorage));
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
    this.setEditor(new Ds(e, hn(this.catalog))), this.warnCtx = null, this.notify(""), this.api.listPlans().then((o) => this.plans = o).catch(() => {
    }), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new Ds(t, hn(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(bu(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Q1(t, this.blockTypes)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = sM(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const i = await e.text(), o = nM(i, this.plans.map((h) => h.id)), a = tM(i), r = await this.importTypes(o, a), c = Sd(o.blocks, a), d = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
      const c = s.get(r.id), d = this.blockTypes.find((h) => h.id.startsWith(`${r.id}_`) && /^\d+$/.test(h.id.slice(r.id.length + 1)) && vu(h, r));
      if (!c) a.push(r);
      else {
        if (vu(c, r)) continue;
        if (d) o.set(r.id, d.id);
        else {
          const h = dc(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: h })
          ) && (i.add(h), o.set(r.id, h), a.push(r));
        }
      }
    }
    eM(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, s = qu(e, l("New plan"));
    t && (s.group = t), this.setEditor(new Ds(s, hn(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), s = await this.api.savePlan(e, e.rev, Gb(t.model.renameLog));
        t.model.renameLog = [], t.model.plan.rev = s.rev, t.model.plan.enabled = s.enabled, Ub(t.model.plan, s.plan), t.history.markSaved();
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
        const i = new Ds(s.plan, hn(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: s, editor: i, changes: rw(s.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new Ds(o.plan, hn(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (s = this.editor) == null || s.history.markSaved(), await this.refresh(), this.setEditor(new Ds(i.plan, hn(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
      } catch (i) {
        this.fail(i);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return f`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${Oa(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${lw(t.changes)}</span>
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
    this.setEditor(new Ds(zf(e), hn(this.catalog))), this.typeEdit = e;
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
    const { type: s, problems: i } = xw(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(s, e.rev);
      } catch (c) {
        if (!(c instanceof ei) || c.code !== "type_impact" || !c.impact) throw c;
        const d = $w(c.impact, (u) => this.planName(u)), h = `${l("This change breaks:")}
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
    const { type: i, problems: o } = Th(s.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = gw(s.model, t, i);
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
      const i = await this.api.getPlan(s), o = dg(i, t.filter((a) => a.plan_id === s));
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
    const s = new qa(), i = {};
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
    const t = i$(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var h, u;
    const s = new cl(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? n$(this.simStart, this.planRunning(t)) : "fresh", r = _r(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, d = (p) => {
      var b, g, v, $;
      const m = (b = s.info) == null ? void 0 : b.error, x = ((g = s.info) == null ? void 0 : g.block_errors) ?? 0;
      if (s.apply(p), this.sim !== s) return;
      this.liveVersion = s.version, this.requestUpdate();
      const y = (v = s.info) == null ? void 0 : v.last_block_error;
      p.ended ? (this.stopLive(), this.notify(p.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : ($ = s.info) != null && $.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${ce(s.info.error)}`, "error") : !x && y && this.notify(Zl(y), "error");
    };
    try {
      let p;
      try {
        p = await this.api.subscribeSim(c, d);
      } catch (x) {
        if (!(x instanceof ei && x.code === "too_many_sessions" && o && this.sim === o)) throw x;
        if ((h = this.simUnsub) == null || h.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        p = await this.api.subscribeSim(c, d);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || m) return p();
      (u = this.simUnsub) == null || u.call(this), this.simUnsub = p, this.sim = s, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const x = this.sim;
        x && Qx(x, document.visibilityState === "visible") && this.api.simControl(x.session, { action: "keepalive" }).catch(() => {
        });
      }, Zx), this.live = s.live, this.drill = [], this.liveVersion = s.version, s.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: s.missing.join(", ") }), "error");
    } catch (p) {
      this.simPending === i && this.fail(p);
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
    const i = this.editor, o = i ? qn(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? _r(i.model.plan, t) : "";
    return f`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${s}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => f`<option value=${r.name} title=${Lf(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, s = this.sim;
    if (!(!e || !(s != null && s.session)))
      try {
        const i = await this.api.simScenario(s.session);
        if (this.editor !== e) return;
        e.setScenarios(tw(qn(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(ew(qn(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(ll(t.model.plan)), s = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${zx(a)}`)];
    return f`<button class=${s ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${s ? ` (${s})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), s = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...s.map(([o, a]) => `${o}: ${sh(a)}`)].join(`
`);
    return f`${e.length ? f`<span class="chip warn" title=${l("Click an input to set its value")}>${lt("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${s.length ? f`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: s.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? f`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: dl(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), s = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), i = e && this.simStart.states === "live";
    return f`<select title=${e ? s : `${s}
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
    return f`<div class="sim-bar">
      ${e.playing ? f`<button title=${l("Pause")} ?disabled=${s} @click=${() => this.simControl({ action: "pause" })}>${lt("pause", 14)}</button>` : f`<button title=${l("Play")} ?disabled=${s} @click=${() => this.simControl({ action: "play" })}>${lt("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${s} @click=${() => this.simControl({ action: "step" })}>${lt("step", 14)}</button>
      <span class="sep"></span>
      ${Kx.map(
      (i) => f`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${Gx.map(
      (i) => f`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${s || !Xx(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${dl(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? f`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${qx(e)}</span>` : ""}
      ${e.slow ? f`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? f`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? f`<span class="chip warn" title=${ce(e.error)}>${lt("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? f`<span class="chip warn" title=${i.title}>${lt("warning", 12)} ${i.label}</span>` : "")(Yx(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? f`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: vr(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? f`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${vr(Date.now() / 1e3 - ai)} max=${vr(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? f`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${t$(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${lt("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const s = this.editor;
    if (!s) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = th.find((d) => d.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const d = s.model.plan, h = _r(d, this.btScenario), u = await this.api.replay({ plan: d, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...h ? { scenario: h } : {} });
      if (this.backtest !== r || this.editor !== s) return;
      const p = r.keys.length ? r.keys.filter((x) => x in u.series) : Mx(d, u);
      this.backtest = { ...r, loading: !1, result: u, keys: p, live: eh(u, o) }, this.liveVersion++;
      const m = Jx(u);
      u.error ? this.notify(`${l("Backtest stopped with an error")}: ${ce(u.error)}`, "error") : u.truncated && u.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(u.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (d) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(d);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: eh(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, s) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = Sx(o.model.plan, t, e, s);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!cf(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: _x(i.keys, a) };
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
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) s.push(`${a}: ${sh(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${Ox(e, a)}`).join(" · ");
    return f`<div class="trend">
      <div class="trend-bar">
        ${th.map(
      (a) => f`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${lt("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${lf.map((a) => f`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? f`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? f`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${s.length ? f`<span class="chip warn" title=${s.join(`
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
    if (!this.live || !e || !s || !ue(s.type)) return;
    const i = this.blockTypes.find((u) => Ys(u.id) === s.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: s.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((u) => u.to[0] === t).map((u) => u.to[1])), { plan: r, fed: c } = vw(i, s, a), d = new Ds(r, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: i.name, editor: d, fed: c }], this.updateComplete.then(() => {
      var u;
      return (u = this.canvas) == null ? void 0 : u.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const t = this.drill.at(-1), e = this.live;
    if (!t || !e) return e;
    const s = this.scoped;
    if (s && s.live === e && s.prefix === t.id && s.version === e.version) return s.view;
    const i = t.editor.model.plan.blocks.filter((a) => ue(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => Ys(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = px(e, t.id, i);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return f`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, s) => f`<span>›</span>${s === this.drill.length - 1 ? f`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : f`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, s + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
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
          const d = await this.api.simSet(a.session, e$((o = i.model.block(t)) == null ? void 0 : o.type, t, e, s));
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
  editBlock(t, e = !1) {
    var s, i;
    if (this.live && !this.sim && ((s = this.editor) != null && s.history.dirty))
      return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
    t && ((i = this.editor) != null && i.model.block(t)) && (this.dialog = e ? { kind: "block", id: t, scenes: !0 } : { kind: "block", id: t });
  }
  /** Blinds demo of a BLINDS block (``id``; null: the selected one, else the first of the plan). */
  openBlindsDemo(t) {
    const e = this.editor;
    if (!e || this.typeEdit) return;
    const s = Ir(e.model.plan), i = s.find((a) => a.id === t) ?? s.find((a) => a.id === e.singleBlock) ?? s[0];
    if (!i) return this.notify(l("This plan has no BLINDS block"), "error");
    const o = this.plans.some((a) => a.id === e.model.plan.id) && !e.history.dirty;
    this.dialog = { kind: "blindsDemo", id: i.id, plan: structuredClone(e.model.plan), saved: o };
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var c, d, h, u, p, m, x, y, b;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return f`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((c = this.revView) == null ? void 0 : c.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(g) => void this.showRevision(g.detail.rev)}
        @restore=${(g) => void this.restoreRevision(g.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "blindsDemo")
      return f`<yaac-blind-demo .api=${this.api} .plan=${e.plan} .blindsId=${e.id} .catalog=${t.model.catalog}
        .site=${Su(this.hass)} ?saved=${e.saved} @close=${() => this.closeDialog()}></yaac-blind-demo>`;
    if (e.kind === "refRename")
      return f`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const v = g.detail.map(($) => ({ plan_id: $.plan_id, block_id: $.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, v), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return f`<yaac-signal-dialog .inputs=${Lx(t.model.plan, t.model.catalog)} .signals=${ll(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.applySignals(g.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return f`<yaac-scenario-dialog .scenarios=${qn(t.model.plan)} ?canSave=${!!((d = this.sim) != null && d.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(g) => void this.saveScenario(g.detail.name)}
        @delete=${(g) => this.deleteScenario(g.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return f`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((g) => g.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((g) => g.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const { sheetsOn: v, ...$ } = g.detail;
        t.setPlanSettings($), t.setSheetsOn(v), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const g = t.model.block(e.frame), v = ((g == null ? void 0 : g.comment) ?? "").split(/\r?\n/)[0].trim();
      return f`<yaac-type-dialog mode="area" .typeName=${v} .taken=${this.blockTypes.map(($) => $.id)}
        .problems=${($) => Th(t.model, e.frame, $).problems}
        @close=${() => this.closeDialog()}
        @apply=${($) => this.saveAreaAsType(e.frame, $.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const g = this.blockTypes.find((v) => v.id === e.id);
      return g ? f`<yaac-type-dialog mode="edit" .typeId=${g.id} .typeName=${g.name} .desc=${g.desc ?? ""}
        .usedBy=${[...(((h = g.used_by) == null ? void 0 : h.plans) ?? []).map((v) => this.planName(v)), ...((u = g.used_by) == null ? void 0 : u.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(v) => this.setTypeMeta(g.id, v.detail)}></yaac-type-dialog>` : "";
    }
    const s = t.model.block(e.id), i = s && et(t.model.catalog, s);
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
        const v = EM(t.model.plan, s.id, g, this.hass.states);
        v !== void 0 && (a[g] = v);
      }
    return f`<yaac-block-dialog .block=${s} .planId=${t.model.plan.id} .centralLoad=${(g, v, $) => this.api.centralCandidates(g, v, $)} .calendarApi=${this.api} .planLoad=${(g) => this.api.getPlan(g)} .scenePreview=${this.api ? (g, v, $) => this.api.lampPreview(g, v, $) : void 0} .regGet=${this.hass ? (g) => this.hass.callWS({ type: "config/entity_registry/get", entity_id: g }) : void 0} ?liveMode=${!!this.live} ?openScenes=${!!e.scenes}
      .sceneClearLearned=${this.live ? (g, v) => this.api.sceneClearLearned(t.model.plan.id, s.id, g, v) : void 0} .quickTitles=${z$(t.model.plan)} .refNames=${i.category === "jump" ? Zb(t.model.plan) : hg(t.refs)} .entry=${i} .wired=${o} .states=${((p = this.hass) == null ? void 0 : p.states) ?? {}} .baseUrl=${((x = (m = this.hass) == null ? void 0 : m.hassUrl) == null ? void 0 : x.call(m, "")) ?? ""} .liveInputs=${a} .liveOutputs=${r} .site=${Su(this.hass)} .cfgSchema=${i.cfg ? (b = (y = t.model.catalog.get("CFG")) == null ? void 0 : y.schemas) == null ? void 0 : b[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(g) => this.api.codeCheck(g)}
      .idError=${this.live ? void 0 : (g) => Pp(t.model, s.id, g)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @central-jump=${(g) => void this.jumpCentralTarget(g.detail)}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(on.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(g) => {
      var M;
      const v = String(s.params.name ?? ""), $ = String(((M = g.detail.params) == null ? void 0 : M.name) ?? v), C = $ !== v ? lg(t.refs, t.model.plan, s.id, v) : [];
      if (C.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: g.detail, from: v, to: $, links: C };
        return;
      }
      const w = t.updateBlock(s.id, g.detail, [], g.detail.portMap);
      this.closeDialog(), w && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, s = e == null ? void 0 : e.model.plan.id, i = [...this.plans];
    if (e && !this.typeEdit && !i.some((m) => m.id === s) && i.push({ id: s, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return f`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = !!this.navFilter.trim(), r = bM(og(i), this.navFilter, he, (m) => (m.id === s ? e.model.plan.name : m.name) || m.id), c = (m) => !a || Zn(m).includes(Zn(this.navFilter.trim())), d = this.blockTypes.filter((m) => c(m.name || m.id)), h = this.deleted.filter((m) => c(m.name)), u = i.find((m) => m.id === this.dragPlan), p = (m) => ({
      kind: "plan",
      plan: m,
      current: m.id === s,
      saved: this.plans.some((x) => x.id === m.id),
      online: o
    });
    return f`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(m) => this.openNavMenu(m, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? f`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : f`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${lt("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        type="search" placeholder=${l("Search plans")} .value=${this.navFilter}
        @input=${(m) => this.navFilter = m.target.value}
        @keydown=${(m) => {
      m.key === "Escape" && this.navFilter && (m.stopPropagation(), this.navFilter = "");
    }} /></label>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${a && !r.tree.length && !d.length && !h.length ? f`<div class="navnone">${l("No plans found")}</div>` : ""}
      ${r.tree.map(
      (m) => {
        var x;
        return Xm(a, f`<details open class=${this.dropGroup === m.group ? "drop" : ""}
            @dragover=${(y) => {
          !u || ku(u, m.group) === null || (y.preventDefault(), y.dataTransfer.dropEffect = "move", this.dropGroup = m.group);
        }}
            @dragleave=${(y) => {
          !y.currentTarget.contains(y.relatedTarget) && this.dropGroup === m.group && (this.dropGroup = "");
        }}
            @drop=${(y) => {
          y.preventDefault(), this.dropOnGroup(m.group);
        }}>
          <summary @contextmenu=${(y) => this.openNavMenu(y, { kind: "group", group: m.group })}>${((x = this.renaming) == null ? void 0 : x.kind) === "group" && this.renaming.key === m.group ? this.renameInput(m.group, (y) => this.renameGroup(m.group, y)) : l(m.group)}</summary>
          ${m.plans.map((y) => {
          var w;
          const b = y.id === s, g = r.sheets.get(y.id), v = (b ? e.sheets : he(y)).filter((M) => !g || g.has(M.id)), $ = (b ? e.model.plan.name : y.name) || y.id, C = ((w = this.renaming) == null ? void 0 : w.kind) === "plan" && this.renaming.key === y.id;
          return f`<div class="plan ${b ? "on" : ""} ${this.dragPlan === y.id ? "dragging" : ""}" title=${Wo(y) || l(zr[y.status] ?? y.status)}
                draggable=${C || t ? "false" : "true"}
                @dragstart=${(M) => {
            M.dataTransfer.setData("application/x-yaac-plan", y.id), M.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = y.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !b && !C && this.open(y.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: y.id }}
                @contextmenu=${(M) => this.openNavMenu(M, p(y))}>
                <span class="led ${y.status}"></span>${C ? this.renameInput($, (M) => this.renamePlan(y.id, M)) : $}</div>
              ${v.length > 1 || b || g ? v.map(
            (M) => f`<div class="sheet ${b && e.sheet === M.id ? "on" : ""} ${xs(M) ? "" : "off"}"
                      title=${xs(M) ? M.name : `${M.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(O) => this.openNavMenu(O, b ? this.sheetTarget(e, M) : p(y))}
                      @click=${() => this.gotoSheet(y.id, M.id)}>${M.name}${xs(M) ? "" : f`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`);
      }
    )}
      ${d.length ? f`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${d.map((m) => {
      var b, g;
      const x = ((b = this.typeEdit) == null ? void 0 : b.id) === m.id, y = ((g = m.used_by) == null ? void 0 : g.plans.length) ?? 0;
      return f`<div class="plan ${x ? "on" : ""}" title=${`${m.desc || m.id}
${y === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: y })}`}
                @click=${() => !x && this.openType(m.id)}
                @contextmenu=${(v) => this.openNavMenu(v, { kind: "type", type: m, current: x })}>
                <span class="led type"></span>${m.name || m.id}</div>`;
    })}</details>` : ""}
      ${h.length ? f`<details class="deleted">
            <summary>${l("Deleted plans")} (${h.length})</summary>
            ${h.map(
      (m) => f`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: m.rev, time: Oa(m.archived) })}${m.by ? ` (${m.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(m)}><span class="led"></span>${m.name}</div>`
    )}</details>` : ""}
      ${u ? f`<div class="newgroup ${this.dropGroup === Ii ? "drop" : ""}"
            @dragover=${(m) => {
      m.preventDefault(), this.dropGroup = Ii;
    }}
            @dragleave=${() => this.dropGroup === Ii && (this.dropGroup = "")}
            @drop=${(m) => {
      m.preventDefault(), this.dropOnGroup(Ii);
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
    return f`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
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
    const s = Mu(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + s > this.viewBottom() - 8 ? Math.max(8, t.clientY - s) : t.clientY;
    this.navCtx = { x: i, y: o, target: e };
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.navCtx = null;
    };
    return f`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${Mu(t.target).map(
      (s) => s ? f`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${l(s.label)}</button>` : f`<hr />`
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
      t === "new" ? this.newPlan(e.kind === "group" ? na(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(bu(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const s = gM(this.plans, t, e), i = this.editor;
    try {
      for (const o of s) await this.setMeta(o, { group: na(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && Ha(i.model.plan) === t && i.setPlanSettings({ group: na(e) }), await this.refresh();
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
    if (t === Ii) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = ku(s, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: s.name || e, group: l(i || Ss) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? aM(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, s = t.model.plan.id, i = this.logSeen[s] ?? 0, o = rM(e, i), a = lM(o ? e.filter((d) => d.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return f`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${lt(o ? "warning" : "list")}
        ${o ? f`<span class="n"><span>${o}</span></span>` : e.length ? f`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? f`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? f`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : f`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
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
    const t = this.evFilter, e = this.tail.entries, { plans: s, entities: i } = uM(e), o = new Map(this.plans.map((u) => [u.id, u.name || u.id])), a = (u) => o.get(u) ?? u, r = hM(e, t), c = 300, d = (u) => this.evFilter = { ...t, ...u }, h = (u) => u.target.value;
    return f`<div class="evfilter">
        <select title=${l("Plan")} @change=${(u) => d({ plan: h(u) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${s.map((u) => f`<option value=${u} ?selected=${t.plan === u}>${a(u)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(u) => d({ entity: h(u) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${i.map((u) => f`<option value=${u} ?selected=${t.entity === u}>${u}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(u) => d({ kinds: h(u) ? [h(u)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${cM.map((u) => f`<option value=${u} ?selected=${t.kinds[0] === u}>${xu(u)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((u) => this.renderEvent(u, a))}
      ${r.length > c ? f`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const s = fM(t), i = wu(t);
    return f`<div class="logitem ${s}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${s}">${xu(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? f`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${yM(t)}${t.trigger ? f`<span class="trg"> ← ${mM(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const s = (i) => {
      const o = [];
      let a = dm(i.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const d of i.entities) {
          const h = a.indexOf(d);
          h >= 0 && (r < 0 || h < r) && ([r, c] = [h, d]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), f`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
    };
    return f`${t.map(
      (i) => f`<div class="logitem ${i.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(i)}>
          <div class="meta"><span class="lvl ${i.entry.level.toUpperCase()}">${i.entry.level}</span>
            <span>${this.when(i.entry.timestamp)}</span>${(i.entry.count ?? 1) > 1 ? f`<span>${l("{n}×", { n: i.entry.count ?? 1 })}</span>` : ""}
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
    const e = wu(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const s = this.editor, i = e.block && (s == null ? void 0 : s.model.plan.id) === e.plan ? s.model.block(e.block) : void 0;
    !s || !i || (s.setSheet(Ht(s.model.plan, i)), s.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const i = Ht(e.model.plan, s);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Ht(e.model.plan, r) === i;
    })), (o = this.canvas) == null || o.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  /** Store the open plan and sheet (saved plans only) for the next page load. */
  rememberPlan() {
    const t = this.editor;
    if (!t || !this.plans.some((s) => s.id === t.model.plan.id)) return;
    const e = SM(t.model.plan.id, t.sheet);
    localStorage.getItem(jr) !== e && localStorage.setItem(jr, e);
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
    for (const a of t.model.plan.blocks) s.set(Ht(t.model.plan, a), (s.get(Ht(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return f`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = ng(t.model.plan, a.id, t.sheet === a.id, i), d = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return f`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${xs(a) ? "" : "off"}"
          title=${xs(a) ? d : `${d}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(h) => o && this.openNavMenu(h, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${xs(a) ? "" : f`<span class="offb">${l("off")}</span>`}<span class="n">${s.get(a.id) ?? 0}</span>
          ${c.move ? f`<span class="tb" title=${l("Move left")} @click=${(h) => this.sheetOp(h, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(h) => this.sheetOp(h, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? f`<span class="tb del" title=${l("Delete empty sheet")} @click=${(h) => this.sheetOp(h, () => {
        const u = t.removeSheet(a.id);
        u && this.notify(u, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${i ? f`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${i && t.selection.size && t.sheets.length > 1 ? f`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r ? t.crossingCount(r) : 0;
      if (c && !confirm(l("{n} wire(s) would connect sheets. Replace them with jump marks?", { n: c }))) return;
      const d = r && t.moveSelectionToSheet(r, c > 0);
      d && this.notify(d, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => f`<option value=${a.id}>${a.name}</option>`)}
          </select>` : ""}
      ${this.renderLoad(t)}
    </div>`;
  }
  /** Compute load of the open plan and of all plans, right-aligned in the tab bar. */
  renderLoad(t) {
    var r;
    const e = t.model.plan.id, s = t === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim, i = ((r = this.live) == null ? void 0 : r.load) ?? null, o = this.loadPoller.report, a = fk(o, e, s, i);
    return !a || !o ? "" : f`<span class="loadbar ${a.level}" title=${mk(o, e, s, i)}>
      ${a.plan === null ? "" : f`<span class="lp"><span class="lbl">${l("Plan")}</span> ${a.plan}</span>`}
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
      empty: !s.blocks.some((i) => Ht(s, i) === e.id),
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
    return !e || xs(e) ? "" : f`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof ei)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.code === "empty_plan" ? l("Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.") : t.errors.length && t.message !== t.errors.join("; ") ? `${ce(t.message)}: ${t.errors.map(ce).join("; ")}` : t.errors.length === 1 ? ce(t.errors[0]) : ce(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, x, y, b, g, v, $, C;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((w) => w.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((x = this.live) == null ? void 0 : x.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([w, M]) => `${w} = ${M}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", d = this.layout.size === "phone", h = this.layout.size !== "full", u = this.layout.drawers, p = f`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${lt("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? f`<span class="dirty"></span>` : ""}
        </button>`;
    return f`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${u ? f`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${lt("list", 20)}</button>` : ""}
        <button class="brand ${(y = this.toolMenu) != null && y.brand ? "on" : ""}" title=${l("Simulation and backtest")} aria-haspopup="menu" @click=${(w) => this.openBrandMenu(w)}><span class="logo">${lt("logo", 18)}</span><span>YAAC<span class="version">${MM}</span></span></button>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(w) => this.open(w.target.value)}>
            ${this.plans.map(
      (w) => f`<option value=${w.id} ?selected=${w.id === e}>${(w.id === e ? t.model.plan.name : w.name) || w.id}</option>`
    )}
            ${t && !s ? f`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${h ? f`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(w) => this.openToolMenu(w)}>${lt("more", 20)}</button>` : f`<div class="group">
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
          ${t && !this.typeEdit && Ir(t.model.plan).length ? f`<button title=${l("Blinds demo: a simulated day of the blind automation")} ?disabled=${o}
                @click=${() => this.openBlindsDemo(null)}>${lt("sun")}<span class="label">${l("Blinds demo")}</span></button>` : ""}
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${lt("trash")}
          </button>
        </div>`}
        ${d ? f`${p}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${lt("edit")}<span class="label">Edit</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" aria-pressed=${this.live && !this.sim ? "true" : "false"} ?disabled=${!t || !s}
            title=${s ? ah(!!this.live, !!this.sim) === "stop" ? l("Back to edit mode") : l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => {
      ah(!!this.live, !!this.sim) === "stop" ? (this.closeRevision(), this.stopLive()) : this.goOnline();
    }}>${lt("play")}<span class="label">Online</span></button>
        </div>
        ${s && !this.typeEdit ? f`<button title=${s.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? f`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? f`${this.typeEdit ? f`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((b = this.typeEdit.used_by) == null ? void 0 : b.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((g = this.typeEdit.used_by) == null ? void 0 : g.plans.length) ?? 0 })}</span>` : f`<span class="chip status ${i}" title=${Wo(s)}
                    @click=${() => d && this.notify(`${l(zr[i] ?? i)}${Wo(s) ? ` – ${Wo(s)}` : ""}`)}><span class="led"></span><span class="txt">${l(zr[i] ?? i)}</span></span>`}
              ${this.planWarnings().length ? f`<button class="chip warncount ${this.warnCtx ? "on" : ""}" aria-haspopup="menu"
                    title=${l("Plan warnings: click to show the block")}
                    aria-label=${this.planWarnings().length === 1 ? l("1 warning") : l("{n} warnings", { n: this.planWarnings().length })}
                    @click=${(w) => this.openWarnings(w)}>${lt("warning", 14)}<span>${this.planWarnings().length}</span></button>` : ""}
              ${this.codePolicy && !this.codePolicy.code && Sd(t.model.plan.blocks).length ? f`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? f`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${lt(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${u && !o ? f`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${lt("blocks", 20)}</button>` : ""}
        <button class=${this.view === "debug" ? "on" : ""} title=${l("Debug")} aria-pressed=${this.view === "debug" ? "true" : "false"}
          @click=${() => this.setView(this.view === "debug" ? "plans" : "debug")}>${lt("bug", 18)}</button>
        ${h ? "" : f`<button title=${l(_u[this.themeMode])} @click=${() => this.toggleTheme()}>${lt(c)}</button>
          <span class="divider"></span>`}
        ${d ? "" : p}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(w) => this.pickPort(w.detail.id, w.detail.port, w.detail.dir)} @yaac-force=${(w) => this.setForce(w.detail.id, w.detail.port, w.detail.value)}
        @yaac-blinds-demo=${(w) => this.openBlindsDemo(w.detail.id)}
        @yaac-edit-scenes=${(w) => this.editBlock(w.detail.id, !0)}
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
        ${this.view === "debug" ? f`<yaac-debug-view .api=${this.api} @yaac-debug-close=${() => this.setView("plans")}></yaac-debug-view>` : f`${u ? "" : this.renderNav()}
        ${o || u && !this.libDrawer ? "" : f`<yaac-library class=${u ? "drawer" : ""} .drawer=${u} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(w) => {
      var M;
      this.libDrawer = !1, (M = this.canvas) == null || M.insertAtCenter(w.detail.type);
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
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((C = this.drill.at(-1)) == null ? void 0 : C.fed) ?? TM}
            @yaac-snippet-inserted=${(w) => this.snippetInserted(w.detail.name, w.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>`}
        ${u && (this.navDrawer || this.libDrawer && !o) ? f`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${u && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderWarnings()}${this.renderToolMenu()}
        ${this.message ? f`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Wc.styles = [
  kM,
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
let ct = Wc;
ut([
  R({ attribute: !1 })
], ct.prototype, "hass");
ut([
  R({ type: Boolean, reflect: !0 })
], ct.prototype, "narrow");
ut([
  R({ attribute: !1 })
], ct.prototype, "api");
ut([
  P()
], ct.prototype, "catalog");
ut([
  P()
], ct.prototype, "codePolicy");
ut([
  P()
], ct.prototype, "plans");
ut([
  P()
], ct.prototype, "editor");
ut([
  P()
], ct.prototype, "message");
ut([
  P()
], ct.prototype, "messageKind");
ut([
  P()
], ct.prototype, "dialog");
ut([
  P()
], ct.prototype, "revView");
ut([
  P()
], ct.prototype, "deleted");
ut([
  R({ attribute: !1 })
], ct.prototype, "themeMode");
ut([
  P()
], ct.prototype, "live");
ut([
  P()
], ct.prototype, "liveVersion");
ut([
  P()
], ct.prototype, "backtest");
ut([
  P()
], ct.prototype, "sim");
ut([
  P()
], ct.prototype, "simStart");
ut([
  P()
], ct.prototype, "starting");
ut([
  P()
], ct.prototype, "btLimit");
ut([
  P()
], ct.prototype, "btScenario");
ut([
  P()
], ct.prototype, "view");
ut([
  P()
], ct.prototype, "navOpen");
ut([
  P()
], ct.prototype, "layout");
ut([
  P()
], ct.prototype, "navDrawer");
ut([
  P()
], ct.prototype, "navFilter");
ut([
  P()
], ct.prototype, "libDrawer");
ut([
  P()
], ct.prototype, "toolMenu");
ut([
  P()
], ct.prototype, "locked");
ut([
  P()
], ct.prototype, "dropSheet");
ut([
  P()
], ct.prototype, "navCtx");
ut([
  P()
], ct.prototype, "warnCtx");
ut([
  P()
], ct.prototype, "refCtx");
ut([
  P()
], ct.prototype, "renaming");
ut([
  P()
], ct.prototype, "dragPlan");
ut([
  P()
], ct.prototype, "haLog");
ut([
  P()
], ct.prototype, "logOpen");
ut([
  P()
], ct.prototype, "logTab");
ut([
  P()
], ct.prototype, "evFilter");
ut([
  P()
], ct.prototype, "evVersion");
ut([
  P()
], ct.prototype, "logSeen");
ut([
  P()
], ct.prototype, "dropGroup");
ut([
  P()
], ct.prototype, "snippets");
ut([
  P()
], ct.prototype, "typeEdit");
ut([
  P()
], ct.prototype, "drill");
ut([
  vm("yaac-canvas")
], ct.prototype, "canvas");
$t("yaac-panel", ct);
export {
  ct as YaacPanel
};
