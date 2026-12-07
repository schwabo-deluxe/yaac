import { t as l, j as kp, A as E, E as pa, w as R, i as ne, a as zt, b as y, c as le, n as z, r as D, d as Rt, e as ni, l as Mp, s as Sp, f as Wr, g as Ro } from "./yaac-i18n-CkQCx7D8.js";
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _p = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Op(n, t) {
  return (e, s, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(n)) ?? null;
    };
    return _p(e, s, { get() {
      return o(this);
    } });
  };
}
const Ep = { text: "", group: "", feature: "", onlyFree: !1, onlyRunning: !1 }, Tp = {
  shading: ["move", "position", "auto", "shade_now", "shade_off", "lock", "wind", "frost", "rain"],
  heating: ["offset", "force", "reset"]
}, Ap = (n) => n || "shading";
function ki(n) {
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
function Cp(n) {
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
const de = (n) => `${n.plan}/${n.block}`;
function Vr(n) {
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
    const r = de(a);
    i.has(r) || (i.add(r), s.push({ plan: a.plan, block: a.block }));
  }
  return s;
}
function Np(n) {
  return JSON.stringify(n.map((t) => ({ plan: t.plan, block: t.block })));
}
function Pp(n, t) {
  const e = n.map((i) => ({ ...i, key: de(i), missing: !1 })), s = new Set(e.map((i) => i.key));
  for (const i of t) {
    const o = de(i);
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
const Fa = (n) => n.room || n.plan_name;
function Lp(n, t) {
  const e = t.text.toLowerCase().split(/\s+/).filter(Boolean);
  return n.filter((s) => {
    if (s.missing) return !0;
    const i = [s.name, Fa(s), s.plan_name, s.sheet_name, s.type, s.block].join(" ").toLowerCase();
    return !(!e.every((o) => i.includes(o)) || t.group && s.group !== t.group || t.feature && !s.features.includes(t.feature) || t.onlyFree && s.also_in.length || t.onlyRunning && s.state !== "ok");
  });
}
const qr = (n, t) => {
  switch (t) {
    case "room":
      return Fa(n);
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
function Ip(n, t, e = !1) {
  const s = (i, o) => i.localeCompare(o, void 0, { numeric: !0, sensitivity: "base" });
  return [...n].sort((i, o) => i.missing !== o.missing ? i.missing ? -1 : 1 : s(qr(i, t), qr(o, t)) * (e ? -1 : 1) || s(i.name, o.name) || s(i.key, o.key));
}
function Dp(n, t, e) {
  const s = n.filter((i) => t.has(i.key) && !i.missing);
  return e.map((i) => ({
    feature: i,
    have: s.filter((o) => o.features.includes(i)).length,
    total: s.length
  }));
}
function Kr(n, t, e) {
  const s = new Set(t.filter((o) => !o.missing).map((o) => o.key)), i = n.filter((o) => !s.has(de(o)));
  return e ? [...i, ...t.filter((o) => !o.missing).map((o) => ({ plan: o.plan, block: o.block }))] : i;
}
function Rp(n, t) {
  return n.some((s) => de(s) === t.key) ? n.filter((s) => de(s) !== t.key) : [...n, { plan: t.plan, block: t.block }];
}
function jp(n, t) {
  const e = new Set(n.map(de)), s = t.filter((a) => !a.missing), i = s.filter((a) => !e.has(a.key)), o = new Set(s.filter((a) => e.has(a.key)).map((a) => a.key));
  return [...n.filter((a) => !o.has(de(a))), ...i.map((a) => ({ plan: a.plan, block: a.block }))];
}
function zp(n, t) {
  const e = new Set(t.filter((s) => s.missing).map((s) => s.key));
  return n.filter((s) => !e.has(de(s)));
}
function Bp(n, t) {
  const e = new Set(n.map(de)), s = new Set(t.map(de));
  return { added: t.filter((i) => !e.has(de(i))), removed: n.filter((i) => !s.has(de(i))) };
}
function Fp(n) {
  return [...new Set(n.map((t) => t.group).filter(Boolean))].sort((t, e) => t.localeCompare(e));
}
function Up(n) {
  return n.map((t) => {
    const e = Object.entries(t.states).filter(([, i]) => i).map(([i]) => Vp(i)), s = t.running ? e.length ? e.join(", ") : l("no state active") : l("not running");
    return `${t.name}: ${s}`;
  });
}
function Hp(n) {
  const t = n.find((e) => e.running) ?? n[0];
  return t ? { plan: t.plan, block: t.block, sheet: t.sheet, name: t.name } : null;
}
const Wp = (n) => n.some((t) => t.running && Object.values(t.states).some(Boolean));
function Vp(n) {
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
const Gr = "yaac-undo:", qp = 720 * 3600 * 1e3, Kp = 6e5, Gp = 20, Xp = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Zi = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
function ii(n) {
  return Array.isArray(n) ? `[${n.map(ii).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${ii(n[t])}`).join(",")}}` : JSON.stringify(n);
}
function Jp(n) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < n.length; s++) {
    const i = n.charCodeAt(s);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function ua(n) {
  return Object.fromEntries(Object.entries(n).filter(([t]) => !Xp.has(t)));
}
function cd(n) {
  const t = Object.fromEntries(n.blocks.map((s) => [s.id, s])), e = Object.fromEntries(n.wires.map((s) => [Zi(s), s]));
  return Jp(ii({ f: ua(n), b: t, w: e }));
}
function jo(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)])) {
    const i = n[s] === void 0 ? null : n[s], o = t[s] === void 0 ? null : t[s];
    ii(i) !== ii(o) && (e[s] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Yp(n, t) {
  const e = {}, s = jo(Object.fromEntries(n.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = jo(Object.fromEntries(n.wires.map((a) => [Zi(a), a])), Object.fromEntries(t.wires.map((a) => [Zi(a), a]))), o = jo(ua(n), ua(t));
  return s && (e.b = s), i && (e.w = i), o && (e.f = o), e;
}
function Xr(n, t, e) {
  const s = (o, a, r) => {
    for (const [c, d] of Object.entries(r ?? {})) {
      const h = d[e], p = o.findIndex((u) => a(u) === c);
      if (!h)
        p >= 0 && o.splice(p, 1);
      else if (p >= 0) {
        const u = o[p];
        for (const m of Object.keys(u)) delete u[m];
        Object.assign(u, structuredClone(h));
      } else o.push(structuredClone(h));
    }
  };
  s(n.blocks, (o) => o.id, t.b), s(n.wires, Zi, t.w);
  const i = n;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class Zp {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Xr(t.plan, this.step.d, 1);
  }
  undo(t) {
    Xr(t.plan, this.step.d, 0);
  }
}
class Qp {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Gr + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((i) => i.h).lastIndexOf(cd(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let i = t.filter((r) => s - r.t < qp).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > Kp; ) {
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
  prune(t = Gp) {
    var s;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(Gr)) || o === this.key))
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
const tu = { CHILD: 2 }, Ua = (n) => (...t) => ({ _$litDirective$: n, values: t });
let Ha = class {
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
const { I: eu } = kp, Jr = (n) => n, Yr = () => document.createComment(""), Un = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(Yr(), i), r = s.insertBefore(Yr(), i);
    e = new eu(a, r, n, n.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== n;
    if (c) {
      let d;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (d = n._$AU) !== r._$AU && e._$AP(d);
    }
    if (a !== i || c) {
      let d = e._$AA;
      for (; d !== a; ) {
        const h = Jr(d).nextSibling;
        Jr(s).insertBefore(d, i), d = h;
      }
    }
  }
  return e;
}, zs = (n, t, e = n) => (n._$AI(t, e), n), su = {}, dd = (n, t = su) => n._$AH = t, nu = (n) => n._$AH, zo = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const iu = Ua(class extends Ha {
  constructor() {
    super(...arguments), this.key = E;
  }
  render(n, t) {
    return this.key = n, t;
  }
  update(n, [t, e]) {
    return t !== this.key && (dd(n), this.key = t), e;
  }
});
class $n extends Error {
  constructor(t, e, s = [], i) {
    super(e), this.code = t, this.errors = s, this.impact = i;
  }
}
class ou {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new $n(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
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
    if (!this.hass.connection) throw new $n("unsupported", "no websocket connection");
    try {
      const s = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const i = s;
      throw new $n(i.code ?? "unknown", i.message ?? String(s));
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
const au = { id: "1", name: "Sheet 1" }, ns = "General", ru = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], hd = (n) => ru.includes(n), pd = (n) => n.startsWith("REF_OUT_"), lu = (n) => hd(n) && /_(TEXT|DATA)$/.test(n);
function ee(n) {
  var t;
  return (t = n.sheets) != null && t.length ? n.sheets : [au];
}
function Dt(n, t) {
  const e = ee(n);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
const Qe = (n) => n.enabled !== !1;
function cu(n, t, e) {
  return n.map((s) => {
    if (s.id !== t) return s;
    const { enabled: i, ...o } = s;
    return e ? o : { ...o, enabled: !1 };
  });
}
function du(n, t, e, s) {
  const i = s && e && ee(n).length > 1;
  return { move: i, remove: i && !n.blocks.some((o) => Dt(n, o) === t) };
}
function hu(n) {
  const t = new Set(ee(n).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function Zr(n, t, e) {
  const s = new Map(n.blocks.map((i) => [i.id, t.has(i.id) ? e : Dt(n, i)]));
  return n.wires.filter((i) => s.get(i.from[0]) !== s.get(i.to[0]));
}
function pu(n) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = ((s = i.group) == null ? void 0 : s.trim()) || ns;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === ns ? -1 : o === ns ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class rn {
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
class Qr {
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
function uu(n) {
  const t = ee(n);
  return n.blocks.filter((e) => hd(e.type)).map((e) => {
    var i;
    const s = Dt(n, e);
    return {
      name: String(e.params.name ?? ""),
      dir: pd(e.type) ? "out" : "in",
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
function ud(n, t) {
  return [...n.filter((e) => e.plan_id !== t.id), ...uu(t)];
}
function fd(n, t) {
  const e = /* @__PURE__ */ new Map(), s = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of n) {
    if (i.plan_id !== t.id) continue;
    const o = n.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${s(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function fu(n, t, e) {
  const s = fd(n, t).get(e);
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
function mu(n, t, e, s) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !pd(i.type) || lu(i.type) || !s ? [] : ud(n, t).filter((o) => o.dir === "in" && o.name === s);
}
class yu {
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
function gu(n, t) {
  let e = 0;
  for (const s of t) {
    const i = n.blocks.find((o) => o.id === s.block_id && o.params.name === s.from);
    i && (i.params = { ...i.params, name: s.to }, e++);
  }
  return e;
}
function bu(n) {
  const t = n.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...n.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
const ws = 24, wn = 16, vu = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", xu = {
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
function Mo(n) {
  return xu[n];
}
const Gs = "n_inputs";
function md(n, t = "") {
  return { id: n, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const ht = 10, A = 2 * ht, be = 20, Pt = 20, fa = 80;
function wt(n, t = ht) {
  return Math.round(n / t) * t;
}
function Qi(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[Gs];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function ue(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, Qi(n, t))) : n.inputs : {};
}
function te(n, t) {
  var e;
  return ((e = n == null ? void 0 : n.labels) == null ? void 0 : e[t]) ?? t;
}
function tl(n, t, e) {
  var i;
  const s = (i = n == null ? void 0 : n.port_desc) == null ? void 0 : i[t];
  return `${te(n, t)} (${e})${s ? `: ${s}` : ""}`;
}
const yd = 14, is = "NOTE", St = "FRAME", gd = 36;
function kn(n) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: wt(Math.min(4e3, Math.max(80, t(n.width, 400))), ht),
    h: wt(Math.min(4e3, Math.max(60, t(n.height, 240))), ht)
  };
}
const to = 10, $u = 14, wu = 6.4;
function ku(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return wt(Math.min(800, Math.max(80, t)), ht);
}
function bd(n = {}) {
  const t = typeof n.font_size == "number" ? n.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function vd(n = 12) {
  return Math.round($u * n / 12);
}
function xd(n = 12) {
  return to + Math.round(n * 0.85);
}
function $d(n, t, e = 12) {
  return wd(n, Math.max(4, Math.floor((t - 2 * to) / (wu * e / 12))));
}
function wd(n, t) {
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
function kd(n, t) {
  const e = ku(n), s = bd(n), i = t ? $d(t, e, s).length : 1;
  return { w: e, h: wt(i * vd(s) + 2 * to + (xd(s) - to - 10), ht) };
}
function Kt(n, t = {}, e) {
  if (!n) return { w: fa, h: be + Pt };
  if (n.box) return { w: n.box.w, h: n.box.h };
  if (n.type === is) return kd(t, e);
  if (n.type === St) return kn(t);
  if (n.category === "ref" || n.category === "jump") return { w: 6 * ht, h: 2 * Pt };
  const s = ue(n, t), i = Math.max(Object.keys(s).length, Object.keys(n.outputs).length, 1), o = (h) => te(n, h).length, a = Math.max(0, ...Object.keys(s).map(o)) + Math.max(0, ...Object.keys(n.outputs).map(o)), r = Mo(n.type) ? ws + 8 : 0, c = n.labels ? n.symbol.length * 7 + 24 : 0;
  return { w: Math.max(fa, wt(Math.max(a * 7 + 30 + r, c), ht * 2)), h: be + i * Pt + (n.variadic ? yd : 0) };
}
function Wa(n) {
  const { w: t, h: e } = Kt(n), s = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs).map((r) => te(n, r))), o = t - s(Object.keys(n.outputs).map((r) => te(n, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / ws, (e - be - 8) / wn));
  return { x: (i + o) / 2, y: (be + e) / 2, scale: a };
}
const _s = /^AREA_IN_/, Os = /^AREA_OUT_/;
function Md(n) {
  if (_s.test(n.type) || Os.test(n.type)) return String(n.params.name ?? "");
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
const el = 34, Bo = 6;
function Sd(n) {
  if (!n) return [];
  const t = wd(n, el);
  if (t.length <= Bo) return t;
  const e = t[Bo - 1].slice(0, el - 2);
  return [...t.slice(0, Bo - 1), `${e} …`];
}
function _d(n, t) {
  const e = Md(n), s = Sd(n.comment), i = Math.max(e.length, ...s.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function qt(n, t) {
  const { w: e, h: s } = Kt(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: s };
}
function At(n, t) {
  if (!t) return [];
  const { w: e } = Kt(t, n.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: n.x + i.x, y: n.y + i.y }));
  const s = [];
  if (t.category === "ref" || t.category === "jump") {
    const i = n.y + Pt;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: n.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: n.x + e, y: i, dir: "out" });
    return s;
  }
  return Object.keys(ue(t, n.params)).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + be + o * Pt + Pt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + be + o * Pt + Pt / 2, dir: "out" })
  ), s;
}
function Od(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = wt((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function ln(n, t) {
  const e = Math.round(t.c);
  (n.get(e) ?? n.set(e, []).get(e)).push(t);
}
const eo = Math.ceil(ht / 2) - 1;
function Ed(n, t, e, s, i) {
  const o = Math.round(t);
  for (let a = -eo; a <= eo; a++) {
    const r = n.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < s - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function cn(n, t, e, s, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -eo; r <= eo; r++) {
    const c = n.get(o + r);
    if (c)
      for (const d of c) {
        const h = Math.min(s, d.hi) - Math.max(e, d.lo);
        d.net !== i && h > -0.5 && (a += ma + Math.max(h, 0));
      }
  }
  return a;
}
function Fo(n, t, e, s, i) {
  return Ed(n, t, Math.min(e, s), Math.max(e, s), i) ? Cd : 0;
}
const Td = 300, so = 120, Mu = 60;
function Ad(n, t) {
  if (n.type === St) return [];
  const { w: e, h: s } = Kt(t, n.params, n.comment), [i, o] = Is(n, t), a = [{ x: n.x, y: n.y, w: e, h: s, hit: Td }];
  return i && a.push({ ...i, hit: so }), o && a.push({ ...o, hit: so / 2 }), a;
}
const Su = ht;
function Is(n, t) {
  if (n.type === St || n.type === is) return [void 0, void 0];
  const { w: e, h: s } = Kt(t, n.params, n.comment), i = _d(n, e), o = Su;
  return [i.h > 8 ? { x: n.x - i.ext - o, y: n.y + s, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: n.x - o, y: n.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const Se = 100;
class _u {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((s) => s.hit === Td).map((s) => ({ x: s.x - A, y: s.y - A, w: s.w + 2 * A, h: s.h + 2 * A, hit: Mu }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const s of this.list)
      for (let i = Math.floor(s.x / Se); i <= Math.floor((s.x + s.w) / Se); i++)
        for (let o = Math.floor(s.y / Se); o <= Math.floor((s.y + s.h) / Se); o++) {
          const a = i * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(s);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, s) {
    if (!this.list.length) return 0;
    const [i, o] = e < s ? [e, s] : [s, e], a = Math.floor(t / Se), r = Math.floor(i / Se);
    let c = 0;
    for (let d = r; d <= Math.floor(o / Se); d++)
      for (const h of this.cells.get(d * 100003 + a) ?? [])
        Math.max(Math.floor(h.x / Se), r) === d && h.y + 0.5 < t && t < h.y + h.h - 0.5 && h.x + 0.5 < o && i < h.x + h.w - 0.5 && (!this.halos.has(h) || Math.min(o, h.x + h.w) - Math.max(i, h.x) > A + 0.5) && (c += h.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, s) {
    if (!this.list.length) return 0;
    const [i, o] = e < s ? [e, s] : [s, e], a = Math.floor(t / Se), r = Math.floor(i / Se);
    let c = 0;
    for (let d = r; d <= Math.floor(o / Se); d++)
      for (const h of this.cells.get(a * 100003 + d) ?? [])
        Math.max(Math.floor(h.y / Se), r) === d && h.x + 0.5 < t && t < h.x + h.w - 0.5 && h.y + 0.5 < o && i < h.y + h.h - 0.5 && (!this.halos.has(h) || Math.min(o, h.y + h.h) - Math.max(i, h.y) > A + 0.5) && (c += h.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, s, i) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(s, i) - 200, Math.max(s, i) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / A) * A - A), o.add(Math.ceil((c.y + c.h) / A) * A + A));
    return [...o].sort((c, d) => Math.abs(c - (s + i) / 2) - Math.abs(d - (s + i) / 2)).slice(0, 12);
  }
}
const Ou = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => n * A), Cd = 1e3, sl = [...Ou, ...[1, -1, 3, -3, 5, -5, 7, -7].map((n) => n * ht)], ma = 100, Eu = 30, Tu = 50, Au = 25, nl = 80, Mi = 40, Cu = 10, Nu = 1, Pu = 1500, Lu = 4, Iu = 12, Du = 40, Le = (n) => Math.abs(n % A) > 0.5 ? 1 : 0;
function Uo(n, t, e) {
  const s = [];
  for (let i = Math.ceil(n / ht) * ht; i <= t; i += ht) s.push(i);
  return s.sort((i, o) => Le(i) - Le(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function ya(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function Ru(n, t, e, s = []) {
  const i = [];
  for (const [p, u] of t) {
    const m = u.filter((k) => n[k].y === void 0 && n[k].xa === void 0 && n[k].xb === void 0);
    if (!m.length) continue;
    const v = n[m[0]].a, f = m.map((k) => n[k].b.y), [x, g] = [Math.min(v.y, ...f), Math.max(v.y, ...f)];
    if (g - x < 0.5) continue;
    const b = m.map((k) => n[k].x).find((k) => k !== void 0), $ = Math.max(...m.map((k) => n[k].b.x)) - e / 2, O = Math.min(...m.map((k) => n[k].b.x)) - e / 2, w = v.x + e / 2, S = Math.max(w, ...s.filter((k) => k.hit >= so && k.y < g && x < k.y + k.h && k.x + k.w > w && k.x + k.w < O).map((k) => k.x + k.w)), P = O - S >= 2 * A ? S : w;
    i.push({ net: p, lo: x, hi: g, minX: P, maxX: O, src: v.y, dst: f, manual: b !== void 0 && b <= $ ? b : void 0 });
  }
  const o = i.map((p, u) => u), a = (p) => o[p] === p ? p : o[p] = a(o[p]);
  for (let p = 0; p < i.length; p++)
    for (let u = p + 1; u < i.length; u++) {
      const [m, v] = [i[p], i[u]];
      m.minX < v.maxX && v.minX < m.maxX && m.lo < v.hi && v.lo < m.hi && (o[a(p)] = a(u));
    }
  const r = /* @__PURE__ */ new Map();
  i.forEach((p, u) => (r.get(a(u)) ?? r.set(a(u), []).get(a(u))).push(p));
  const c = (p, u) => p > u.lo + 0.5 && p < u.hi - 0.5, d = (p, u) => p.dst.filter((m) => c(m, u)).length + (c(u.src, p) ? 1 : 0), h = /* @__PURE__ */ new Map();
  for (const p of r.values()) {
    if (p.length < 2) continue;
    p.sort((P, k) => Math.min(...P.dst) - Math.min(...k.dst));
    const u = [];
    for (const P of p) {
      let k = 0, L = 1 / 0;
      for (let U = 0; U <= u.length; U++) {
        const G = u.slice(0, U).reduce((X, st) => X + d(st, P), 0) + u.slice(U).reduce((X, st) => X + d(P, st), 0);
        G < L && ([k, L] = [U, G]);
      }
      u.splice(k, 0, P);
    }
    const m = Math.min(...u.map((P) => P.maxX));
    let v = Math.min(...u.map((P) => P.minX));
    const [f, x] = [Math.min(...u.map((P) => P.lo)), Math.max(...u.map((P) => P.hi))], g = s.filter((P) => P.hit >= so && P.y < x && f < P.y + P.h && P.x + P.w > v && P.x + P.w < m).map((P) => P.x + P.w), b = Math.max(v, ...g);
    m - b >= (u.length + 1) * A && (v = b);
    const [$, O] = [Math.ceil(v / A) * A, Math.floor(m / A) * A], w = $, S = [{ k: -1, x: $ - A }];
    u.forEach((P, k) => P.manual !== void 0 && S.push({ k, x: P.manual })), S.push({ k: u.length, x: O + A });
    for (let P = 0; P < S.length - 1; P++) {
      const [k, L] = [S[P], S[P + 1]], [U, G] = [Math.floor(k.x / A + 1 + 1e-6) * A, Math.ceil(L.x / A - 1 - 1e-6) * A], X = U + (L.k - k.k - 2) * A <= G;
      for (let st = k.k + 1; st < L.k; st++) {
        const et = w + st * A;
        h.set(u[st].net, X ? Math.min(Math.max(et, U + (st - k.k - 1) * A), G - (L.k - st - 1) * A) : et);
      }
    }
    if (S.length === 2) {
      const P = [];
      u.forEach((k, L) => P.push(Math.max(h.get(k.net), k.minX > v ? (Math.floor(k.minX / A + 1e-6) + 1) * A : -1 / 0, L ? P[L - 1] + A : -1 / 0))), P[P.length - 1] <= O && u.forEach((k, L) => h.set(k.net, P[L]));
    }
  }
  return h;
}
function Nd(n, t = 15, e = [], s) {
  const i = new _u(e), o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), r = new Array(n.length), c = /* @__PURE__ */ new Map();
  n.forEach((C, T) => {
    !(s != null && s[T]) && ya(C.a, C.b, t) && (c.get(C.net) ?? c.set(C.net, []).get(C.net)).push(T);
  });
  const d = /* @__PURE__ */ new Map(), h = Pn + Nn - 1, p = (C, T, _) => C > T + 1 && C < _ - 1, u = (C, T) => {
    let _ = 0;
    for (let I = 1; I < T.length - 1; I++) {
      const V = T[I];
      for (const Y of [T[I - 1], T[I + 1]]) {
        if (Y.y !== V.y || Y.x === V.x) continue;
        const ut = Math.sign(Y.x - V.x);
        for (let mt = 1; mt <= h; mt++)
          for (const Ot of o.get(Math.round(V.x) + ut * mt) ?? []) Ot.net !== C && p(V.y, Ot.lo, Ot.hi) && _++;
      }
    }
    for (let I = 0; I < T.length - 1; I++) {
      const [V, Y] = [T[I], T[I + 1]];
      if (V.x !== Y.x) continue;
      const [ut, mt] = [Math.min(V.y, Y.y), Math.max(V.y, Y.y)];
      for (let Ot = -h; Ot <= h; Ot++)
        for (const Ct of d.get(Math.round(V.x) + Ot) ?? [])
          Ct.net !== C && Ct.s === Math.sign(V.x - Ct.x) && p(Ct.y, ut, mt) && _++;
    }
    return _ * Au;
  }, m = (C, T) => {
    let _ = 0;
    for (let I = 0; I < T.length - 1; I++) {
      const [V, Y] = [T[I], T[I + 1]], ut = V.y === Y.y, [mt, Ot, Ct] = ut ? [V.y, Math.min(V.x, Y.x), Math.max(V.x, Y.x)] : [V.x, Math.min(V.y, Y.y), Math.max(V.y, Y.y)];
      for (const [$t, gt] of ut ? o : a) {
        if (!p($t, Ot, Ct)) continue;
        let bt, _t;
        for (const It of gt)
          It.net === C || It.net === bt || !p(mt, It.lo, It.hi) || _t != null && _t.has(It.net) || (bt === void 0 ? bt = It.net : (_t ?? (_t = /* @__PURE__ */ new Set())).add(It.net), _++);
      }
    }
    return _;
  }, v = (C, T, _) => {
    for (let I = 1; I < C.length - 1; I++) {
      const V = C[I];
      for (const Y of [C[I - 1], C[I + 1]])
        if (Y.y === V.y && Y.x !== V.x) {
          const ut = Math.round(V.x);
          (d.get(ut) ?? d.set(ut, []).get(ut)).push({ x: V.x, y: V.y, s: Math.sign(Y.x - V.x), net: T, w: _ });
        }
    }
    for (let I = 0; I < C.length - 1; I++) {
      const [V, Y] = [C[I], C[I + 1]];
      V.x === Y.x ? ln(o, { c: V.x, lo: Math.min(V.y, Y.y), hi: Math.max(V.y, Y.y), net: T, w: _ }) : ln(a, { c: V.y, lo: Math.min(V.x, Y.x), hi: Math.max(V.x, Y.x), net: T, w: _ });
    }
  }, f = (C) => {
    for (const T of [o, a]) for (const [_, I] of T) I.some((V) => V.w === C) && T.set(_, I.filter((V) => V.w !== C));
    for (const [T, _] of d) _.some((I) => I.w === C) && d.set(T, _.filter((I) => I.w !== C));
  }, x = (C) => {
    for (const T of n)
      C !== void 0 && T.net !== C || (ln(a, { c: T.a.y, lo: T.a.x, hi: T.a.x + t / 2, net: T.net }), ln(a, { c: T.b.y, lo: T.b.x - t / 2, hi: T.b.x, net: T.net }));
  };
  x(), s == null || s.forEach((C, T) => {
    C && (r[T] = C, v(C, n[T].net));
  });
  const g = (C) => {
    for (const T of [o, a]) for (const [_, I] of T) T.set(_, I.filter((V) => V.net !== C));
    for (const [T, _] of d) d.set(T, _.filter((I) => I.net !== C));
    x(C);
  }, b = [], $ = [], O = (C, T) => {
    const [_, I] = [C.x, T.x];
    if (I < C.lo || I > C.hi || _ < T.lo || _ > T.hi) return !1;
    const V = C.crossings() + T.crossings();
    g(T.net);
    let Y = !1;
    return C.fits(I) && (C.place(I), T.fits(_) && (T.place(_), Y = C.crossings() + T.crossings() < V)), Y || (C.place(_), T.place(I)), Y;
  }, w = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Set();
  for (const [C, T] of c) {
    const _ = n[T[0]].a;
    ln(w, { c: _.y, lo: _.x, hi: Math.min(...T.map((I) => n[I].b.x)), net: C });
    for (const I of T) ln(w, { c: n[I].b.y, lo: _.x, hi: n[I].b.x, net: C });
  }
  const P = (C, T, _, I) => {
    const [V, Y] = _ < I ? [_, I] : [I, _];
    let ut = 0;
    for (const mt of w.get(Math.round(T)) ?? []) mt.net !== C && !S.has(mt.net) && mt.lo < Y - 0.5 && V < mt.hi - 0.5 && ut++;
    return ut * Tu;
  }, k = (C) => Math.min(...C.map((T) => n[T].b.x)) - n[C[0]].a.x, L = /* @__PURE__ */ new Map();
  for (const [C, T] of c) {
    const _ = n[T[0]].a, I = T.map((mt) => n[mt].b.y), [V, Y] = [Math.min(_.y, ...I), Math.max(_.y, ...I)];
    let ut = 0;
    if (Y - V > 0.5)
      for (let mt = Math.ceil((_.x + t / 2 + 0.5) / A) * A; mt <= k(T) + _.x - t / 2 - 0.5; mt += A)
        i.v(mt, V, Y) + i.h(_.y, _.x, mt) + T.reduce((Ot, Ct) => Ot + i.h(n[Ct].b.y, mt, n[Ct].b.x), 0) === 0 && ut++;
    L.set(C, Y - V > 0.5 ? ut : 1 / 0);
  }
  const U = [...c].sort(([C, T], [_, I]) => k(T) - k(I) || L.get(C) - L.get(_)), G = Ru(n, c, t, e), X = /* @__PURE__ */ new Map();
  for (const [C, T] of n.entries()) {
    if (ya(T.a, T.b, t) || T.xb !== void 0 || s != null && s[C]) continue;
    const _ = X.get(T.b.x) ?? X.set(T.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(T.b.x);
    [_.n, _.lo, _.hi] = [_.n + 1, Math.min(_.lo, T.a.y, T.b.y), Math.max(_.hi, T.a.y, T.b.y)];
  }
  const st = (C, T, _) => [...X].some(([I, V]) => C < I && C > (Math.floor((I - t) / A) - Math.min(V.n, Lu)) * A + ht / 2 && V.lo < _ && T < V.hi), et = (C, T, _, I) => Fo(o, T, _, I, C) + i.v(T, _, I), at = (C, T, _, I) => cn(a, T, Math.min(_, I), Math.max(_, I), C) + i.h(T, _, I) + P(C, T, _, I), Lt = (C, T, _, I, V, Y, ut, mt) => {
    const Ot = I.map(($t) => at(_, C.y, C.x, $t)), Ct = V.map(($t) => at(_, T.y, $t, T.x));
    for (const $t of Y) {
      const gt = I.map((_t, It) => Eu + Ot[It] + et(_, _t, C.y, $t)), bt = V.map((_t, It) => Ct[It] + et(_, _t, $t, T.y));
      I.forEach(
        (_t, It) => V.forEach((fe, Nt) => {
          if (fe <= _t || gt[It] + bt[Nt] >= ut.cost) return;
          let Gt = gt[It] + bt[Nt] + at(_, $t, _t, fe) + nl * (Le($t) + Le(_t) + Le(fe));
          if (Gt >= ut.cost) return;
          const Xt = [C, { x: _t, y: C.y }, { x: _t, y: $t }, { x: fe, y: $t }, { x: fe, y: T.y }, T];
          Gt += u(_, Xt), mt && Gt < ut.cost && (Gt += mt(Xt)), Gt < ut.cost && (ut = { cost: Gt, pts: Xt });
        })
      );
    }
    return ut;
  }, He = (C) => {
    const T = (_) => C.slice().sort((I, V) => Le(I) - Le(V) || _ * (I - V)).slice(0, 6);
    return [T(1), T(-1)];
  }, Et = (C, T) => {
    const _ = Math.round((C.y + T.y) / 2 / A) * A;
    return [...sl.map((I) => _ + I), ...i.around(C.x, T.x, C.y, T.y)];
  };
  for (const [C, T] of U) {
    S.add(C);
    const _ = n[T[0]].a, I = _.x + t / 2, V = T.filter((nt) => n[nt].y !== void 0 || n[nt].xa !== void 0 || n[nt].xb !== void 0);
    for (const nt of V) {
      const { b: ot, y: M, xa: N, xb: j } = n[nt], [q, H] = He(Uo(I + 0.5, ot.x - t / 2 - 0.5, _.x)), W = N !== void 0 ? [Math.max(N, I)] : q, Z = j !== void 0 ? [Math.min(j, ot.x - t / 2)] : H, it = wt((_.x + ot.x) / 2), K = { cost: 1 / 0, pts: [_, { x: it, y: _.y }, { x: it, y: ot.y }, ot] };
      r[nt] = ys(Lt(_, ot, C, W, Z, M !== void 0 ? [M] : Et(_, ot), K).pts), v(r[nt], C);
    }
    const Y = T.filter((nt) => !V.includes(nt));
    if (!Y.length) continue;
    const ut = Math.min(...Y.map((nt) => n[nt].b.x)), mt = Y.map((nt) => n[nt].b.y), Ot = Math.min(_.y, ...mt), Ct = Math.max(_.y, ...mt), $t = ut - t / 2, gt = Y.map((nt) => n[nt].x).find((nt) => nt !== void 0), bt = (nt) => Y.map((ot) => {
      const M = (j) => Math.floor((n[ot].b.x - t / 2) / j) * j, N = nt <= n[ot].b.x - t / 2 ? nt : Math.max(I, M(A) >= I ? M(A) : M(ht));
      return ys([_, { x: N, y: _.y }, { x: N, y: n[ot].b.y }, n[ot].b]);
    }), _t = (nt) => {
      bt(nt).forEach((ot, M) => {
        r[Y[M]] = ot, v(ot, C);
      });
    }, It = Math.max(...Y.map((nt) => n[nt].b.x)) - t / 2;
    if (gt !== void 0 && gt <= It) {
      _t(Math.max(gt, I));
      continue;
    }
    const fe = wt((_.x + ut) / 2), Nt = (nt) => (Ed(o, nt, Ot, Ct, C) ? Cd : 0) + cn(a, _.y, _.x, nt, C) + i.h(_.y, _.x, nt) + i.v(nt, Ot, Ct) + Y.reduce((ot, M) => ot + cn(a, n[M].b.y, nt, n[M].b.x, C) + i.h(n[M].b.y, nt, n[M].b.x), 0), Gt = () => {
      const nt = gt !== void 0 ? $t : G.get(C) ?? fe, ot = Uo(I + 0.5, $t - 0.5, nt).filter((j) => Nt(j) === 0), M = ot.filter((j) => bt(j).every((q) => u(C, q) === 0)), N = (j) => bt(j).reduce((q, H) => q + 1e3 * m(C, H), 0) + Y.reduce((q, H) => q + P(C, n[H].b.y, j, n[H].b.x), 0) + P(C, _.y, _.x, j) + (st(j, Ot, Ct) ? Pu : 0);
      return M.length ? M.reduce((j, q) => N(q) < N(j) ? q : j) : ot[0];
    }, Xt = Gt();
    if (Xt !== void 0) {
      _t(Xt);
      const nt = {
        net: C,
        x: Xt,
        lo: I,
        hi: $t,
        crossings: () => Y.reduce((ot, M) => ot + m(C, r[M]), 0),
        fits: (ot) => Nt(ot) === 0 && bt(ot).every((M) => u(C, M) === 0),
        place: (ot) => {
          g(C), _t(ot), nt.x = ot;
        },
        again: () => {
          const ot = nt.crossings();
          if (!ot) return !1;
          const M = Gt();
          return M === void 0 || bt(M).reduce((N, j) => N + m(C, j), 0) >= ot ? !1 : (nt.place(M), !0);
        }
      };
      b.push(nt);
      continue;
    }
    for (const nt of Y) {
      const ot = n[nt].b, M = wt((_.x + ot.x) / 2), N = Uo(I + 0.5, ot.x - t / 2 - 0.5, M);
      let j = { cost: 1 / 0, pts: [_, { x: M, y: _.y }, { x: M, y: ot.y }, ot] };
      for (const q of N) {
        let H = at(C, _.y, _.x, q) + et(C, q, _.y, ot.y) + at(C, ot.y, q, ot.x);
        const W = [_, { x: q, y: _.y }, { x: q, y: ot.y }, ot];
        if (H < j.cost && (H += u(C, W)), H < j.cost && (j = { cost: H, pts: W }), H === 0) break;
      }
      if (j.cost > 0) {
        const [q, H] = He(N);
        if (j = Lt(_, ot, C, q, H, Et(_, ot), j), j.cost >= ma) {
          const W = [];
          for (let it = Math.ceil(Math.min(_.y, ot.y) / A) * A; it <= Math.max(_.y, ot.y); it += A) W.push(it);
          const Z = N.filter((it) => !Le(it));
          j = Lt(_, ot, C, Z, Z, W, j);
        }
      }
      if (r[nt] = ys(j.pts), v(r[nt], C, nt), j.pts.length === 6) {
        const [q, H] = He(N);
        $.push(() => {
          const W = r[nt], Z = m(C, W);
          if (!Z) return !1;
          f(nt);
          const it = (tt) => m(C, tt), K = Lt(_, ot, C, q, H, Et(_, ot), { cost: 1 / 0, pts: W }, (tt) => Mi * it(tt)), B = K.cost < 1 / 0 ? it(K.pts) : Z;
          return B < Z && K.cost - Mi * B < ma ? (r[nt] = ys(K.pts), v(r[nt], C, nt), !0) : (v(W, C, nt), !1);
        });
      }
    }
  }
  for (let C = Du, T = 0, _ = !0; T < 2 && _; T++) {
    _ = !1;
    for (const I of $) C > 0 && (C--, _ = I() || _);
  }
  let $e = 300;
  for (let C = 0; C < 3; C++) {
    let T = !1;
    for (const _ of b) T = _.again() || T;
    for (const _ of b)
      for (const I of b)
        _ !== I && $e > 0 && _.crossings() > 0 && I.crossings() > 0 && ($e--, O(_, I) && (T = !0));
    if (!T) break;
  }
  const an = [0, 1, 2, 3], Te = [];
  let vi = Iu;
  const We = (C) => {
    const { a: T, b: _, net: I, y: V, xa: Y, xb: ut } = n[C], mt = Od(T, _, t), Ot = Math.ceil(mt[1].x / A) * A, Ct = Math.floor(mt[3].x / A) * A, $t = Math.round(mt[2].y / A) * A, gt = /* @__PURE__ */ new Set();
    n.forEach((K, B) => {
      const tt = r[B];
      B !== C && tt && K.net === I && tt.length > 3 && tt[1].y === T.y && tt[2].x === tt[1].x && tt[1].x >= T.x + t / 2 && gt.add(tt[1].x);
    });
    const bt = Y !== void 0 ? [Math.max(Y, T.x + t / 2)] : [.../* @__PURE__ */ new Set([...an.map((K) => Ot + K * A), ...gt])], _t = ut !== void 0 ? [Math.min(ut, _.x - t / 2)] : an.map((K) => Ct - K * A), It = V !== void 0 ? [V] : [...sl.map((K) => $t + K), ...i.around(Math.min(T.x, _.x) - t, Math.max(T.x, _.x) + t, T.y, _.y)], fe = (K, B, tt) => [T, { x: K, y: T.y }, { x: K, y: tt }, { x: B, y: tt }, { x: B, y: _.y }, _];
    let Nt = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: bt[0], x2: _t[0], y: It[0] };
    const Gt = /* @__PURE__ */ new Map(), Xt = (K, B) => {
      let tt = Gt.get(K);
      return tt === void 0 && Gt.set(K, tt = B()), tt;
    }, nt = (K) => Xt(`h${K}`, () => cn(a, T.y, T.x, K, I) + i.h(T.y, T.x, K)), ot = (K) => Xt(`t${K}`, () => cn(a, _.y, K, _.x, I) + i.h(_.y, K, _.x)), M = (K, B) => Xt(`u${K}|${B}`, () => Fo(o, K, T.y, B, I) + i.v(K, T.y, B)), N = (K, B) => Xt(`d${K}|${B}`, () => Fo(o, K, B, _.y, I) + i.v(K, B, _.y)), j = (K, B) => Xt(`c${K.x}|${K.y}|${B.x}|${B.y}`, () => m(I, [K, B])), [q, H] = [Math.min(...bt, ..._t), Math.max(...bt, ..._t)], W = /* @__PURE__ */ new Map(), Z = (K, B, tt) => {
      let Tt = W.get(K);
      if (!Tt) {
        W.set(K, Tt = []);
        for (const [Mt, Bt] of o) {
          if (!p(Mt, q, H)) continue;
          const oe = /* @__PURE__ */ new Set();
          for (const ke of Bt)
            ke.net !== I && !oe.has(ke.net) && p(K, ke.lo, ke.hi) && (oe.add(ke.net), Tt.push(Mt));
        }
      }
      const [ie, Jt] = [Math.min(B, tt), Math.max(B, tt)];
      let Yt = 0;
      for (const Mt of Tt) p(Mt, ie, Jt) && Yt++;
      return Yt;
    }, it = (K) => {
      for (const B of K)
        for (const tt of bt)
          for (const Tt of _t) {
            const ie = nt(tt) + M(tt, B) + cn(a, B, Math.min(tt, Tt), Math.max(tt, Tt), I) + i.h(B, tt, Tt) + N(Tt, B) + ot(Tt) + nl * Le(B);
            if (ie > Nt.cost) continue;
            const [Jt, Yt, Mt, Bt] = [{ x: tt, y: T.y }, { x: tt, y: B }, { x: Tt, y: B }, { x: Tt, y: _.y }], oe = j(T, Jt) + j(Jt, Yt) + Z(B, tt, Tt) + j(Mt, Bt) + j(Bt, _);
            if (ie === Nt.cost && Mi * oe >= Nt.rank) continue;
            const ke = Mi * oe + u(I, fe(tt, Tt, B)) + (gt.size && !gt.has(tt) ? Cu : 0) + (Tt === Ct ? Nu : 0);
            if ((ie < Nt.cost || ke < Nt.rank) && (Nt = { cost: ie, rank: ke, n: oe, x1: tt, x2: Tt, y: B }), ie === 0 && ke === 0) return !0;
          }
      return !1;
    };
    if (!it(It) && V === void 0 && Nt.n > 0 && vi-- > 0) {
      const K = [];
      for (let B = Math.ceil((Math.min(T.y, _.y) + A) / A) * A; B <= Math.max(T.y, _.y) - A; B += A) It.includes(B) || K.push(B);
      it(K.sort((B, tt) => Math.abs(B - $t) - Math.abs(tt - $t)));
    }
    return r[C] = ys(fe(Nt.x1, Nt.x2, Nt.y)), v(r[C], I, C), Te[C] = Nt;
  }, Ae = [];
  n.forEach((C, T) => {
    r[T] || We(T).n > 0 && C.y === void 0 && C.xa === void 0 && C.xb === void 0 && Ae.push(T);
  });
  for (let C = 0, T = Ae.length > 0; C < 2 && T; C++) {
    T = !1;
    for (const _ of Ae) {
      const I = r[_];
      f(_), We(_), T || (T = I.length !== r[_].length || I.some((V, Y) => V.x !== r[_][Y].x || V.y !== r[_][Y].y));
    }
  }
  const xi = (C, T) => {
    for (let _ = 0; _ < C.length - 1; _++)
      for (let I = 0; I < T.length - 1; I++) {
        const [V, Y, ut, mt] = C[_].y === C[_ + 1].y ? [C[_], C[_ + 1], T[I], T[I + 1]] : [T[I], T[I + 1], C[_], C[_ + 1]];
        if (!(V.y !== Y.y || ut.x !== mt.x) && p(ut.x, Math.min(V.x, Y.x), Math.max(V.x, Y.x)) && p(V.y, Math.min(ut.y, mt.y), Math.max(ut.y, mt.y)))
          return !0;
      }
    return !1;
  };
  let we = 6;
  for (let C = 0; C < Ae.length; C++)
    for (let T = C + 1; T < Ae.length && we > 0; T++) {
      const [_, I] = [Ae[C], Ae[T]];
      if (n[_].net === n[I].net || !xi(r[_], r[I])) continue;
      we--;
      const V = () => m(n[_].net, r[_]) + m(n[I].net, r[I]), [Y, ut, mt, Ot, Ct, $t] = [V(), Te[_].cost + Te[I].cost, r[_], r[I], Te[_], Te[I]];
      f(_), f(I), We(I), We(_), !(V() < Y && Te[_].cost + Te[I].cost <= ut) && ([Te[_], Te[I]] = [Ct, $t], f(_), f(I), r[_] = mt, r[I] = Ot, v(mt, n[_].net, _), v(Ot, n[I].net, I));
    }
  return { routes: r, junctions: Fu(n.map((C) => C.net), r) };
}
function ga(n, t, e = ht / 2) {
  const s = n.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: t[a], p: o[c], q: r }))), i = [];
  for (let o = 0; o < s.length; o++)
    for (let a = o + 1; a < s.length; a++) {
      const [r, c] = [s[o], s[a]];
      if (r.net === c.net) continue;
      const d = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < e, h = !d && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < e;
      if (!d && !h) continue;
      const p = d ? "x" : "y", u = Math.max(Math.min(r.p[p], r.q[p]), Math.min(c.p[p], c.q[p])), m = Math.min(Math.max(r.p[p], r.q[p]), Math.max(c.p[p], c.q[p]));
      m - u > 0.5 && i.push({ dir: d ? "h" : "v", c: d ? r.p.y : r.p.x, lo: u, hi: m });
    }
  return i;
}
function ju(n, t, e, s, i = ht) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, d) => {
    const h = `${c}|${e[d][1]}`;
    (o.get(h) ?? o.set(h, []).get(h)).push(d);
  });
  const a = (c, d, h, p, u, m) => (o.get(`${c}|${d}`) ?? []).some((v) => {
    const f = n[v];
    for (let x = 0; x < f.length - 1; x++) {
      const [g, b] = [f[x], f[x + 1]];
      if (h ? g.y !== b.y || Math.abs(g.y - p) > 0.5 : g.x !== b.x || Math.abs(g.x - p) > 0.5) continue;
      const [$, O] = h ? [Math.min(g.x, b.x), Math.max(g.x, b.x)] : [Math.min(g.y, b.y), Math.max(g.y, b.y)];
      if ($ <= u + 0.5 && m - 0.5 <= O) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < n.length; c++) {
    const d = n[c];
    for (let h = 0; h < d.length - 1; h++) {
      const [p, u] = [d[h], d[h + 1]], m = p.y === u.y;
      for (const { id: v, r: f } of s) {
        if (v === e[c][0] || v === e[c][1]) continue;
        const [x, g, b, $] = [f.x - i, f.x + f.w + i, f.y - i, f.y + f.h + i], [O, w] = m ? [Math.max(Math.min(p.x, u.x), x), Math.min(Math.max(p.x, u.x), g)] : [Math.max(Math.min(p.y, u.y), b), Math.min(Math.max(p.y, u.y), $)];
        (m ? b + 0.5 < p.y && p.y < $ - 0.5 : x + 0.5 < p.x && p.x < g - 0.5) && w - O > i + 0.5 && !a(t[c], v, m, m ? p.y : p.x, O, w) && r.push({ dir: m ? "h" : "v", c: m ? p.y : p.x, r: f, id: v, n: c });
      }
    }
  }
  return r;
}
function zu(n, t) {
  const e = [];
  return n.forEach((s, i) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [a, r] = [s[o], s[o + 1]], c = a.y === r.y;
      for (const { id: d, r: h } of t)
        (c ? h.y + 0.5 < a.y && a.y < h.y + h.h - 0.5 && Math.max(a.x, r.x) > h.x + 0.5 && Math.min(a.x, r.x) < h.x + h.w - 0.5 : h.x + 0.5 < a.x && a.x < h.x + h.w - 0.5 && Math.max(a.y, r.y) > h.y + 0.5 && Math.min(a.y, r.y) < h.y + h.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: h, id: d, n: i });
    }
  }), e;
}
function Bu(n) {
  const t = [];
  for (const e of n)
    for (let s = 0; s < e.length - 1; s++) {
      const [i, o] = [e[s], e[s + 1]];
      i.y === o.y && i.x !== o.x && Le(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && Le(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function Fu(n, t) {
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
        for (const [u, m] of a)
          if (u.x === m.x && Math.abs(u.x - d.x) < 0.5) {
            const v = Math.min(u.y, m.y), f = Math.max(u.y, m.y);
            d.y >= v - 0.5 && d.y <= f + 0.5 && (v < d.y - 0.5 && p.add("u"), f > d.y + 0.5 && p.add("d"));
          } else if (u.y === m.y && Math.abs(u.y - d.y) < 0.5) {
            const v = Math.min(u.x, m.x), f = Math.max(u.x, m.x);
            d.x >= v - 0.5 && d.x <= f + 0.5 && (v < d.x - 0.5 && p.add("l"), f > d.x + 0.5 && p.add("r"));
          }
        p.size >= 3 && s.push({ x: d.x, y: d.y, net: i });
      }
  }
  return s;
}
function il(n, t) {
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
function ys(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const Nn = 5, Pn = 6;
function Pd(n, t = Nn, e = Pn) {
  const s = [], i = (o) => {
    let a = 0, r = s.length;
    for (; a < r; ) {
      const c = a + r >> 1;
      s[c].x <= o ? a = c + 1 : r = c;
    }
    return a;
  };
  for (const { pts: o, net: a } of n)
    for (let r = 0; r < o.length - 1; r++) {
      const [c, d] = [o[r], o[r + 1]];
      c.x === d.x && s.push({ x: c.x, y1: Math.min(c.y, d.y), y2: Math.max(c.y, d.y), net: a });
    }
  return s.sort((o, a) => o.x - a.x), n.map(({ pts: o, net: a }) => {
    const r = o.slice(0, -1).map(() => []), c = (d) => o[d].y === o[d + 1].y ? Math.sign(o[d + 1].x - o[d].x) : 0;
    for (let d = 0; d < o.length - 1; ) {
      const h = c(d);
      let p = d;
      for (; h && p + 1 < o.length - 1 && c(p + 1) === h; ) p++;
      if (!h) {
        d++;
        continue;
      }
      const [u, m] = [o[d], o[p + 1]], v = (O) => O > 0 && O < o.length - 1 ? Hu : e + t, [f, x] = h > 0 ? [d, p + 1] : [p + 1, d], g = Math.min(u.x, m.x) + v(f), b = Math.max(u.x, m.x) - v(x), $ = [];
      for (let O = i(g); O < s.length && s[O].x < b; O++) {
        const w = s[O];
        w.net !== a && u.y > w.y1 + 1 && u.y < w.y2 - 1 && $.push(w.x);
      }
      $.sort((O, w) => h * (O - w));
      for (const [O, w] of $.entries()) {
        if (O > 0 && Math.abs(w - $[O - 1]) <= 2 * t) continue;
        let S = d;
        for (; S < p && h * (w - o[S + 1].x) > 0; ) S++;
        r[S].push(w);
      }
      d = p + 1;
    }
    return r;
  });
}
function Uu(n, t, e = Nn, s = Pn) {
  const i = n.map((r, c) => ({ pts: r, net: t[c] })), o = Pd(i, e, s), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((d, h) => {
      const [p, u] = [r[h], r[h + 1]];
      for (const m of d)
        h > 0 && r[h - 1].x === p.x && Math.abs(m - p.x) < s + e ? a.push({ corner: p.x, x: m }) : h + 1 < r.length - 1 && r[h + 2].x === u.x && Math.abs(u.x - m) < s + e && a.push({ corner: u.x, x: m });
    })
  ), a;
}
function Ld(n, t = Pn, e, s = Nn, i) {
  const o = ys(n);
  if (o.length < 2) return "";
  const a = Va(o, e, t, s);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (h) => {
    for (const p of a.segs[h] ?? []) r += p.lead + p.arc;
  };
  for (let h = 1; h < o.length - 1; h++) {
    c(h - 1);
    const [p, u, m] = [o[h - 1], o[h], o[h + 1]], v = Math.hypot(u.x - p.x, u.y - p.y), f = Math.hypot(m.x - u.x, m.y - u.y), x = Math.min(t, v / 2, f / 2);
    if (p.x === u.x && u.x === m.x || p.y === u.y && u.y === m.y) continue;
    if (x <= 0 || i != null && i.has(`${u.x},${u.y}`) || a.merged.has(h)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const g = u.x - Math.sign(u.x - p.x) * x, b = u.y - Math.sign(u.y - p.y) * x, $ = u.x + Math.sign(m.x - u.x) * x, O = u.y + Math.sign(m.y - u.y) * x;
    r += `L${g} ${b}Q${u.x} ${u.y} ${$} ${O}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${r}L${d.x} ${d.y}`;
}
const Hu = 3;
function Va(n, t, e, s) {
  const i = /* @__PURE__ */ new Set();
  return { segs: n.slice(0, -1).map((a, r) => {
    const c = n[r + 1], d = t == null ? void 0 : t[r];
    if (!(d != null && d.length) || a.y !== c.y) return [];
    const h = Math.sign(c.x - a.x), p = (m) => h > 0 === m ? 1 : 0, u = [];
    return d.forEach((m, v) => {
      const f = v === 0 && r > 0 && n[r - 1].x === a.x && Math.abs(m - a.x) < e + s, x = !f && v === d.length - 1 && r + 1 < n.length - 1 && n[r + 2].x === c.x && Math.abs(c.x - m) < e + s;
      if (f) {
        const g = n[r - 1].y > a.y, b = m + h * s;
        i.add(r);
        const $ = Math.abs(b - a.x) / 2;
        u.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${b} ${a.y}` });
      } else if (x) {
        const g = n[r + 2].y < c.y, b = { x: m - h * s, y: a.y };
        i.add(r + 1);
        const $ = Math.abs(c.x - b.x) / 2;
        u.push({ x: m, lead: `L${b.x} ${b.y}`, from: b, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: m - h * s, y: a.y };
        u.push({ x: m, lead: `L${g.x} ${g.y}`, from: g, rx: s, ry: s, sweep: p(!0), arc: `A${s} ${s} 0 0 ${p(!0)} ${m + h * s} ${a.y}` });
      }
    }), u;
  }), merged: i };
}
function Wu(n, t, e = Nn, s = Pn) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const i = ys(n);
  return Va(i, t, s, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function Vu(n, t, e = Nn, s = 50, i = Pn) {
  if (!(t != null && t.some((d) => d == null ? void 0 : d.length))) return "";
  const o = ys(n), a = e * Math.cos(s * Math.PI / 180), r = (d) => +d.toFixed(2);
  let c = "";
  for (const d of Va(o, t, i, e).segs.flat()) {
    const h = d.sweep === 1 ? 1 : -1, p = Math.sign(d.x - d.from.x) || 1, u = d.from.x + p * d.rx, m = p > 0 == h > 0, v = (g) => {
      const b = Math.max(-1, Math.min(1, (g - u) / d.rx));
      return { x: g, y: d.from.y + (m ? -1 : 1) * d.ry * Math.sqrt(1 - b * b) };
    }, f = v(d.x - p * a), x = v(d.x + p * a);
    c += `M${r(f.x)} ${r(f.y)}A${d.rx} ${d.ry} 0 0 ${d.sweep} ${r(x.x)} ${r(x.y)}`;
  }
  return c;
}
function ol(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function qa(n, t) {
  return t.x >= n.x && t.y >= n.y && t.x + t.w <= n.x + n.w && t.y + t.h <= n.y + n.h;
}
function Ka(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
const qu = "PACK", Id = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function Ku(n, t) {
  const e = typeof n == "string" ? n.split(",").map((i) => i.trim()) : [], s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(Id.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function vs(n, t, e) {
  var i, o;
  return n ? (t === "in" ? n.inputs[e] : n.outputs[e]) === "DATA" && !!((o = (i = n.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function al(n, t, e) {
  return vs(n, t, e) ? "bundle" : "";
}
function Gu(n, t) {
  var o;
  const e = ((o = n.variadic) == null ? void 0 : o.max) ?? Object.keys(n.inputs).length, s = Ku(t.keys, e), i = { ...n.labels ?? {} };
  return s.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...n, labels: i } : n;
}
const Xu = "UNPACK", Ju = ["REAL", "BOOL", "INT", "TEXT"], Yu = 16;
function Zu(n) {
  if (typeof n != "string") return [];
  const t = [];
  for (const e of n.split(",")) {
    const [s, i = ""] = e.trim().split(":", 2).map((a) => a.trim()), o = i.toUpperCase() || "REAL";
    Id.test(s) && Ju.includes(o) && !t.some(([a]) => a === s) && t.push([s, o]);
  }
  return t.slice(0, Yu);
}
const rl = /* @__PURE__ */ new WeakMap();
function Qu(n, t) {
  const e = Zu(t.keys), s = e.map(([a, r]) => `${a}:${r}`).join(",");
  let i = rl.get(n);
  i || rl.set(n, i = /* @__PURE__ */ new Map());
  let o = i.get(s);
  return o || i.set(s, o = { ...n, outputs: Object.fromEntries(e) }), o;
}
const gs = "CFG", re = "kind", ts = "preset", tf = "BLIND_CFG";
function Ga(n, t) {
  const e = t == null ? void 0 : t[re];
  return typeof e == "string" && e ? e : String(n.params[re] ?? "blind");
}
function Xa(n, t) {
  var e;
  return (e = n.schemas) == null ? void 0 : e[Ga(n, t ?? n.params)];
}
function Dd(n, t) {
  var a;
  const e = Ga(n, t), s = (a = n.schemas) == null ? void 0 : a[e];
  if (!s) return n;
  const i = {}, o = { [re]: n.meta[re] ?? {} };
  o[ts] = { options: ["", ...Object.keys(s.presets)], presets: s.presets };
  for (const [r, c] of Object.entries(s.fields)) {
    const { default: d, ...h } = c;
    i[r] = d, o[r] = h;
  }
  return {
    ...n,
    cfgKind: e,
    params: { [re]: e, [ts]: "", ...i },
    meta: o,
    port_desc: { ...n.port_desc, ...s.texts.preset ? { [ts]: s.texts.preset } : {}, ...s.texts.fields }
  };
}
function ll(n) {
  const t = Xa(n);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(n.params).filter((s) => {
      var i;
      return ((i = n.meta[s]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function ef(n, t) {
  var e;
  return ((e = Xa(n)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function sf(n, t) {
  var e, s;
  return ((s = (e = n.schemas) == null ? void 0 : e[t]) == null ? void 0 : s.texts.title) ?? t;
}
function Rd(n, t) {
  var e, s;
  return ((s = (e = n.meta[ts]) == null ? void 0 : e.presets) == null ? void 0 : s[t]) ?? {};
}
function nf(n, t, e) {
  const s = Rd(n, t);
  return e in s ? s[e] : n.params[e];
}
function Fi(n, t, e) {
  const s = n.params[e], i = Rd(n, String(t[ts] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== s || e in i ? "set" : null : e in i && i[e] !== s ? "preset" : null;
}
function ba(n) {
  return n.cfg ? Object.keys(n.params).filter((t) => {
    var e;
    return (e = n.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function of(n, t) {
  const e = ba(n);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const s = [...new Set(e.map((i) => String(n.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...s].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => n.meta[o].group === i) })).filter((i) => i.keys.length);
}
function af(n, t) {
  var e;
  return (e = n == null ? void 0 : n.fields[t]) == null ? void 0 : e.default;
}
function rf(n, t, e) {
  return e.filter((s) => Fi(n, t, s) !== null);
}
function jd(n) {
  return n.type !== tf ? n : { ...n, type: gs, params: { [re]: "blind", ...n.params ?? {} } };
}
const lf = ["BOOL", "REAL", "INT", "TEXT", "DATA"], cf = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function zd(n, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(n) && !cf.has(n) && !t.includes(n);
}
function va(n, t, e = []) {
  const s = n == null ? void 0 : n.ports, i = s && typeof s == "object" && !Array.isArray(s) ? s[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, d = r.type ?? "REAL";
    typeof c != "string" || !zd(c, e) || o.has(c) || !lf.includes(d) || (o.add(c), a.push({ ...r, type: d }));
  }
  return a;
}
const cl = /* @__PURE__ */ new WeakMap();
function no(n, t) {
  var u;
  const e = t && "ports" in t ? t : n.params, s = e == null ? void 0 : e.ports, i = s && typeof s == "object" ? cl.get(s) : void 0;
  if (i && i.base === n) return i.entry;
  const o = ((u = n.code) == null ? void 0 : u.reserved) ?? [], a = { in: va(e, "in", o), out: va(e, "out", o) }, r = (m) => Object.fromEntries(a[m].map((v) => [v.name, v.type])), c = {};
  for (const m of [...a.in, ...a.out]) typeof m.desc == "string" && m.desc.trim() && (c[m.name] = m.desc.trim());
  const d = (m) => a[m].filter((v) => v.type === "DATA" && v.bundle === !0).map((v) => v.name), h = { in: d("in"), out: d("out") }, p = { ...n, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: h };
  return s && typeof s == "object" && cl.set(s, { base: n, entry: p }), p;
}
const dl = /* @__PURE__ */ new WeakMap();
function df(n, t = {}) {
  const e = n.optional_outputs;
  if (!e) return n;
  const s = (r) => {
    const c = t[e[r]] ?? n.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => s(r) ? "1" : "0").join("");
  let o = dl.get(n);
  o || dl.set(n, o = /* @__PURE__ */ new Map());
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
  return (e == null ? void 0 : e.type) === qu ? Gu(e, t.params) : (e == null ? void 0 : e.type) === Xu ? Qu(e, t.params) : (e == null ? void 0 : e.type) === gs ? Dd(e, t.params) : e != null && e.optional_outputs ? df(e, t.params) : e != null && e.code ? no(e, t.params) : e;
}
function hf(n, t) {
  const e = (s) => va(n, s, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function pf(n, t) {
  const e = new Set([...n.in, ...n.out].map((i) => i.name)), s = t === "in" ? "x" : "y";
  if (!e.has(s)) return s;
  for (let i = 2; ; i++) if (!e.has(`${s}${i}`)) return `${s}${i}`;
}
function uf(n, t, e) {
  return n[t].length >= e ? n : { ...n, [t]: [...n[t], { name: pf(n, t), type: "REAL" }] };
}
function ff(n, t, e) {
  return { ...n, [t]: n[t].filter((s, i) => i !== e) };
}
function hl(n, t, e, s) {
  const i = [...n[t]], o = e + s;
  return o < 0 || o >= i.length ? n : ([i[e], i[o]] = [i[o], i[e]], { ...n, [t]: i });
}
function mf(n, t, e, s) {
  return { ...n, [t]: n[t].map((i, o) => o === e ? { ...i, ...s } : i) };
}
function Ho(n, t) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const i of [...n.in, ...n.out]) s.set(i.name, (s.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    n[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      zd(o.name, t) ? (s.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !yf(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function yf(n, t) {
  return n === "BOOL" ? typeof t == "boolean" || typeof t == "number" : n === "REAL" || n === "INT" ? typeof t == "number" || typeof t == "boolean" : n === "TEXT" ? typeof t == "string" : !0;
}
function dn(n) {
  const t = (e, s) => {
    const i = { name: e.name, type: e.type };
    s && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), s && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: n.in.map((e) => t(e, !0)), out: n.out.map((e) => t(e, !1)) };
}
const io = "BUNDLE";
function Wo(n) {
  return n.type === "DATA" && n.bundle === !0 ? io : n.type;
}
function gf(n) {
  return n === io ? { type: "DATA", bundle: !0 } : { type: n, bundle: void 0 };
}
function bf(n, t) {
  const e = (s) => {
    const i = {};
    for (const o of t[s]) i[o.name] = null;
    for (const o of n[s]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function vf(n, t) {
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
function xf(n, t) {
  return t == null ? "" : n === "TEXT" && typeof t == "string" ? t : n === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Ja(n, t) {
  return n.max[t] === void 0;
}
function Bd(n, t) {
  const e = { ...n.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [s, i] of Object.entries(t))
      s in e && typeof i == "number" && (e[s] = Math.round(Math.min(Math.max(i, n.min[s]), n.max[s] ?? 1 / 0)));
  return e;
}
function $f(n, t, e) {
  const s = { ...n }, i = Math.max(t.in.length, t.out.length);
  "ports" in s && i > s.ports && (s.ports = i);
  const o = $a(e);
  return "chars" in s && o > s.chars && (s.chars = o), s;
}
function Ui(n, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, s]) => e in n.limits && s !== n.limits[e]));
}
function pl(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [s, i] of Object.entries(t)) {
    const o = n.max[s] ?? 1 / 0;
    (!Number.isInteger(i) || i < n.min[s] || i > o) && e.set(s, Ja(n, s) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function xa(n, t) {
  return Object.fromEntries(Object.entries(Ui(n, t)).filter(([e]) => !Ja(n, e)));
}
function wf(n, t, e) {
  const s = xa(n, Bd(n, t)), i = xa(n, e);
  return Object.entries(i).some(([o, a]) => s[o] !== a);
}
function kf(n) {
  return n.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function $a(n) {
  return [...n].length;
}
function ul(n, t = []) {
  return [
    ...n.filter((e) => e.type === fl).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((s) => s.type === fl).map((s) => `${e.id}/${s.id}`))
  ];
}
const fl = "PY";
function ml(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Ya(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const Mf = /^(r|u|f|b|br|rb|fr|rf)$/i;
function Fd(n, t) {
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
      if ((n[d] === '"' || n[d] === "'") && Mf.test(h))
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
      /f/i.test(r) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, v) => v === void 0 ? m : `{${o(v)}}`)), e += u, i = "a", s = p;
      continue;
    }
    e += a, /\s/.test(a) || (i = a), s++;
  }
  return e;
}
function Ud(n) {
  const t = /* @__PURE__ */ new Set();
  return Fd(n, (e) => (t.add(e), e)), t;
}
function Sf(n, t, e) {
  return !t || t === e || Ud(n).has(e) ? n : Fd(n, (s) => s === t ? e : s);
}
const wa = "# inputs:", Za = "# outputs:";
function _f(n) {
  const t = (s) => s.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${wa} ${t(n.in)}   outputs: ${t(n.out)}`;
  return e.length <= 88 ? [e] : [`${wa} ${t(n.in)}`, `${Za} ${t(n.out)}`];
}
function Hd(n, t, e = !1) {
  var o, a;
  const s = n.split(`
`);
  let i = 0;
  if ((o = s[0]) != null && o.startsWith(wa)) i = (a = s[1]) != null && a.startsWith(Za) ? 2 : 1;
  else if (!e) return n;
  return [..._f(t), ...s.slice(i)].join(`
`);
}
const Of = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Ef(n, t, e, s) {
  var c;
  const i = Hd(n, t, !0);
  if (e === "in") return i;
  const o = t.out.find((d) => d.name === s);
  if (!o || Ud(n).has(s)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(Za) ? 2 : 1;
  return a.splice(r, 0, `${s} = ${Of[o.type]}`), a.join(`
`);
}
const Wd = { s: 1, min: 60, h: 3600, d: 86400, w: 604800 }, Tf = { s: 1, sec: 1, m: 60, min: 60, h: 3600, d: 86400, w: 604800 };
function Af(n) {
  return !!n && n.trim() in Wd;
}
function Vd(n, t) {
  if (!Af(t)) return null;
  const e = n.trim().toLowerCase().replace(/,/g, ".");
  if (!e) return null;
  const s = /(\d+\.?\d*|\.\d+)\s*(sec|min|s|m|h|d|w)(?![a-z])/y;
  let i = 0, o = 0;
  for (; o < e.length; ) {
    for (; e[o] === " "; ) o++;
    s.lastIndex = o;
    const a = s.exec(e);
    if (!a) return null;
    i += Number(a[1]) * Tf[a[2]], o = s.lastIndex;
  }
  return Number.isFinite(i) ? Number((i / Wd[t.trim()]).toPrecision(10)) : null;
}
let oi = null, ai = null, yl = null;
const Cf = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Nf = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Pf(n) {
  const t = new n.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Cf.test(e),
    construct: (e) => Nf.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return n.CORE_SCHEMA.extend({ implicit: [t] });
}
function Lf() {
  return yl ?? (yl = import("./yaac-js-yaml-D_GngZ8w.js").then((n) => If(n.default ?? n))), yl;
}
function If(n) {
  oi = n, ai = n && Pf(n);
}
function ka(n) {
  return typeof n == "number" ? Number.isFinite(n) : Array.isArray(n) ? n.every(ka) : n && typeof n == "object" ? Object.values(n).every(ka) : !0;
}
function Es(n) {
  const t = n.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!oi || !ai) return { ok: !1 };
  }
  try {
    const e = oi.load(t, { schema: ai });
    return e !== null && typeof e == "object" && ka(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Si(n) {
  return oi && ai && n && typeof n == "object" && !Array.isArray(n) && Object.keys(n).length ? oi.dump(n, { flowLevel: 1, lineWidth: -1, schema: ai }).trimEnd() : JSON.stringify(n);
}
function Qa(n, t) {
  return n === t || (n === "INT" || n === "BOOL") && t === "REAL";
}
function Ge(n, t, e, s) {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "in" ? i && ue(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function Vo(n, t, e, s) {
  const i = n.block(t);
  return vs(i && Q(n.catalog, i), s, e);
}
function ge(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function Mn(n) {
  return `${n[0]}.${n[1]}`;
}
function qd(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => Mn(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function Kd(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function Df(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const r of n.plan.wires)
    r.delay || s && ks(r, s) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  for (const [r, c] of pm(n.plan)) (i.get(r) ?? i.set(r, []).get(r)).push(c);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function _i(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = Ge(n, i.id, i.name, "out"), r = Ge(n, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var v, f, x;
    return !!((x = (f = n.catalog.get(((v = n.block(m.id)) == null ? void 0 : v.type) ?? "")) == null ? void 0 : f.stale) != null && x.includes(m.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Qa(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const d = { from: [i.id, i.name], to: [o.id, o.name] }, h = Kd(n, o.id, o.name), p = h && !(s && ks(h, s)) ? h : void 0;
  if (p && ks(p, d)) return { ok: !1, reason: l("Already connected") };
  Df(n, i.id, o.id, p ?? s) && (d.delay = !0);
  const u = qd(n, Mn(d.from));
  return u !== void 0 && (d.x = u), { ok: !0, wire: d, replaces: p };
}
class Ie {
  constructor(t, e, s = l("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => ks(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => ks(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => ks(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class qo {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Mn(e.from) === this.net);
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
class Hn {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => ge(e) === this.key);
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
class Rf {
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
class De {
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
const jf = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function So(n) {
  return n === "TEXT" ? "" : n === "DATA" ? {} : n === "BOOL" ? !1 : 0;
}
function zf(n) {
  return n === "BOOL" ? "bool" : n === "TEXT" ? "text" : n === "DATA" ? "json" : "number";
}
function Bf(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Gd(n, t) {
  const e = n.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function Hi(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).filter(([i]) => {
    var o;
    return !jf.has(((o = n.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = n.meta[i] ?? {}, r = Bf(i, o, a);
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
  for (const [i, o] of Object.entries(ue(n, t)))
    s.push({
      key: i,
      kind: zf(o),
      type: o,
      default: n.input_defaults[i] ?? So(o),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function Wt(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function gl(n, t) {
  let e;
  if (n.kind === "bool") e = !!t;
  else if (n.kind === "entity" || n.kind === "text" && n.type !== "TEXT") e = String(t).trim();
  else if (n.kind === "text") e = String(t);
  else if (n.kind === "json") {
    const s = String(t).trim();
    if (!s) return { ok: !0, value: void 0 };
    const i = Es(s);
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
      const i = Wt(s) ?? Vd(s, n.meta.unit);
      if (i === null) return { ok: !1, error: l("Not a number") };
      if (n.meta.min !== void 0 && i < n.meta.min) return { ok: !1, error: l("At least {n}", { n: n.meta.min }) };
      if (n.meta.max !== void 0 && i > n.meta.max) return { ok: !1, error: l("At most {n}", { n: n.meta.max }) };
      e = i;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function vt(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : typeof n == "string" ? n : JSON.stringify(n);
}
function Ff(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = s && ue(i, s.params)[e];
  if (!s || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : i.input_defaults[e] ?? So(o), explicit: a, type: o };
}
const bl = 16;
function tr(n, t, e) {
  if (!t || t.box || t.category === "ref" || t.category === "jump" || n.type === is || n.type === St) return [];
  const s = [];
  return Object.entries(ue(t, n.params)).forEach(([i, o], a) => {
    var m;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(n.params, i), c = r ? n.params[i] : t.input_defaults[i] ?? So(o), d = o === "TEXT" ? JSON.stringify(c) : vt(c), h = d.length > bl ? `${d.slice(0, bl - 1)}…` : d, p = (m = n.neg) != null && m.includes(i) ? -11 : -7, u = h.length * 6 + 6;
    s.push({ name: i, type: o, explicit: r, full: d, text: h, x: p - u, y: be + a * Pt + Pt / 2 - 7, w: u, h: 14 });
  }), s;
}
function Uf(n, t, e) {
  return Math.max(0, ...tr(n, t, e).map((s) => -s.x));
}
class Qn {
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
function Hf(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const o = { ...i.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const a = new Qn(t, { params: o });
  return a.label = l("Constant"), a;
}
function Wf(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = i == null ? void 0 : i.variadic;
  if (!s || !i || !o || e < o.min || e > o.max || e === Qi(i, s.params)) return null;
  const a = new Set(Object.keys(ue(i, { [Gs]: e }))), r = (p) => p in i.inputs && !a.has(p), c = Object.fromEntries(Object.entries(s.params).filter(([p]) => !r(p)));
  e === o.min ? delete c[Gs] : c[Gs] = e;
  const d = [], h = n.plan.wires.filter((p) => p.to[0] === t && r(p.to[1]));
  return h.length && d.push(new Ie(h, [])), d.push(new Qn(t, { params: c, neg: (s.neg ?? []).filter((p) => !r(p)) })), new De(d, e > Qi(i, s.params) ? l("Add input") : l("Remove input"));
}
class Vf {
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
function vl(n) {
  const t = {};
  return n.name.trim() || (t.name = l("Name missing")), n.mode !== "event" && n.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Xd(n, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (Jd(t)) return !String(n.params.service ?? "").includes(".");
  const e = n.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Jd(n) {
  return !!n && n.inputs.IN === "DATA" && "service" in n.params && "entity_id" in n.params;
}
function qf(n, t) {
  return n.filter((e) => Xd(e, Q(t, e))).length;
}
const Ds = "USER:", Kf = "user", Gf = "#5c6bc0";
function se(n) {
  return n.startsWith(Ds);
}
function Ts(n) {
  return Ds + n;
}
function Xf(n) {
  if (n.ports) return n.ports;
  const t = new Map(n.blocks.map((s) => [s.id, s])), e = (s) => {
    const i = t.get(s), o = i == null ? void 0 : i.type.slice(i.type.lastIndexOf("_") + 1), a = o === "BOOL" || o === "TEXT" || o === "DATA" ? o : "REAL";
    return { id: s, label: String((i == null ? void 0 : i.params.name) ?? s), type: a };
  };
  return { inputs: n.inputs.map(e), outputs: n.outputs.map(e) };
}
const Jf = "@";
function Yf(n) {
  return n.blocks.flatMap(
    (t) => Object.entries(t.tparams ?? {}).map(([e, s]) => ({ id: `${Jf}${t.id}.${e}`, block: t.id, param: e, label: s.trim() || e }))
  );
}
function Zf(n, t) {
  const e = { params: {}, meta: {}, port_desc: {}, labels: {} }, s = new Map(n.blocks.map((i) => [i.id, i]));
  for (const i of Yf(n)) {
    const o = s.get(i.block), a = o && (t == null ? void 0 : t.get(o.type)), r = o == null ? void 0 : o.params[i.param];
    e.params[i.id] = r !== void 0 ? r : (a == null ? void 0 : a.params[i.param]) ?? null, e.labels[i.id] = i.label;
    const c = a == null ? void 0 : a.meta[i.param];
    c && (e.meta[i.id] = { ...c });
    const d = a == null ? void 0 : a.port_desc[i.param];
    d && (e.port_desc[i.id] = d);
  }
  return e;
}
function xl(n, t) {
  const { inputs: e, outputs: s } = Xf(n), i = t ? Qf(n, e, s, t) : void 0, o = new Map(n.blocks.map((d) => [d.id, d])), a = (d) => {
    var p;
    const h = (p = o.get(d.id)) == null ? void 0 : p.params.IN;
    return h ?? So(d.type);
  }, r = Zf(n, t), c = { ...Object.fromEntries([...e, ...s].map((d) => [d.id, d.label])), ...r.labels };
  return {
    type: Ts(n.id),
    category: Kf,
    symbol: n.name || n.id,
    color: Gf,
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
    ...i ? { bundles: i } : {}
  };
}
function Qf(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = (c, d, h) => {
    var u, m, v;
    const p = i.get(c);
    return !!(p && ((v = (m = (u = s.get(p.type)) == null ? void 0 : u.bundles) == null ? void 0 : m[d]) != null && v.includes(h)));
  }, a = t.filter((c) => c.type === "DATA" && n.wires.some((d) => d.from[0] === c.id && o(d.to[0], "in", d.to[1]))).map((c) => c.id), r = e.filter((c) => c.type === "DATA" && n.wires.some((d) => d.to[0] === c.id && o(d.from[0], "out", d.from[1]))).map((c) => c.id);
  if (!(!a.length && !r.length))
    return { ...a.length ? { in: a } : {}, ...r.length ? { out: r } : {} };
}
function tm(n, t) {
  const e = new Map(n.map((s) => [s.type, s]));
  for (const s of t) e.set(Ts(s.id), xl(s, e));
  return [...n.filter((s) => !se(s.type)), ...t.map((s) => xl(s, e))];
}
function Yd(n) {
  if (!se(n.type)) return n.symbol;
  const t = n.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? n.symbol).slice(0, 3).toUpperCase();
}
function em(n, t, e) {
  var c, d;
  const s = new Set(t.blocks.filter((h) => h.type === n.type).map((h) => h.id));
  if (!s.size) return n;
  const i = (h, p, u) => {
    const m = Q(e, t.blocks.find((v) => v.id === h));
    return (u === "in" ? m == null ? void 0 : m.inputs[p] : m == null ? void 0 : m.outputs[p]) ?? "REAL";
  }, o = {}, a = {};
  for (const h of t.wires)
    s.has(h.to[0]) && !(h.to[1] in n.inputs) && (o[c = h.to[1]] ?? (o[c] = i(h.from[0], h.from[1], "out"))), s.has(h.from[0]) && !(h.from[1] in n.outputs) && (a[d = h.from[1]] ?? (a[d] = i(h.to[0], h.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...n, inputs: { ...n.inputs, ...o }, outputs: { ...n.outputs, ...a }, stale: r } : n;
}
const ri = "NET_WEBHOOK";
function Zd(n = (t) => crypto.getRandomValues(t)) {
  return Array.from(n(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function sm(n, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(n)}`;
}
function nm(n, t = Zd) {
  for (const e of n) e.type === ri && (e.params = { ...e.params, webhook_id: t() });
}
function im(n, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === ri).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let s = 0;
  for (const o of n.blocks) {
    const a = e.get(o.id);
    o.type !== ri || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, s++);
  }
  return s;
}
function Bs(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class om {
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
    const s = se(t) ? t.slice(Ds.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === ri && (a.webhook_id = Zd()), { id: this.newId(t, i), type: t, x: e, y: s, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const s = qt(e, Q(this.catalog, e));
      return e.type === St ? qa(t, s) : Ka(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = qt(r, Q(this.catalog, r));
      s = Math.min(s, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: s, y: i, w: o - s, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const am = /^[A-Za-z0-9_]+$/;
function Qd(n, t, e) {
  return am.test(e) ? e !== t && n.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class rm {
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
class En {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => ks(i, s)));
  }
}
class er {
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
class oo {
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
function ks(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class lm {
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
class cm {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new Zp(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    var i;
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model);
    const s = (i = this.fixup) == null ? void 0 : i.call(this, this.model);
    s && (s.do(this.model), t = new lm([t, s], t.label)), e && this.steps.set(t, { label: t.label, d: Yp(e, this.model.plan), h: cd(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    return this.done.at(-1) instanceof oo;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof oo;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
const dm = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/, As = (n) => dm.test(n), je = (n) => n.startsWith("JUMP_OUT_"), Ys = (n) => n.startsWith("JUMP_IN_"), kt = (n) => String(n.params.name ?? "").trim();
function th(n) {
  return n === "BOOL" || n === "TEXT" || n === "DATA" ? n : "REAL";
}
function hm(n) {
  const t = n.blocks.filter((s) => je(s.type)).map(kt), e = n.blocks.filter((s) => As(s.type)).map(kt);
  return [.../* @__PURE__ */ new Set([...t.sort((s, i) => s.localeCompare(i)), ...e])].filter(Boolean);
}
function sr(n, t) {
  const e = n.blocks.find((i) => i.id === t);
  if (!e || !As(e.type) || !kt(e)) return [];
  const s = je(e.type) ? Ys : je;
  return n.blocks.filter((i) => i.id !== t && s(i.type) && kt(i) === kt(e));
}
function pm(n) {
  const t = /* @__PURE__ */ new Map();
  for (const e of n.blocks) je(e.type) && kt(e) && !t.has(kt(e)) && t.set(kt(e), e.id);
  return n.blocks.filter((e) => Ys(e.type) && t.has(kt(e))).map((e) => [t.get(kt(e)), e.id]);
}
function um(n, t, e) {
  const s = new Map(n.blocks.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set();
  let o = n.wires.find((a) => a.to[0] === t && a.to[1] === e);
  for (; o; ) {
    const a = s.get(o.from[0]);
    if (!a) return;
    if (!Ys(a.type)) return { block: a, port: o.from[1] };
    if (i.has(a.id) || !kt(a)) return;
    i.add(a.id);
    const c = n.blocks.filter((d) => je(d.type) && kt(d) === kt(a)).find((d) => n.wires.some((h) => h.to[0] === d.id && h.to[1] === "IN"));
    if (!c) return;
    o = n.wires.find((d) => d.to[0] === c.id && d.to[1] === "IN");
  }
}
function $l(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = [], a = /* @__PURE__ */ new Set(), r = [[t, e]];
  for (; r.length; ) {
    const [c, d] = r.shift();
    if (!a.has(`${c}.${d}`)) {
      a.add(`${c}.${d}`);
      for (const h of n.wires) {
        if (h.from[0] !== c || h.from[1] !== d) continue;
        const p = i.get(h.to[0]);
        if (!p) continue;
        if (je(p.type)) {
          for (const m of n.blocks) Ys(m.type) && kt(m) === kt(p) && kt(p) && r.push([m.id, "OUT"]);
          continue;
        }
        const u = s == null ? void 0 : s(p, h.to[1]);
        u ? r.push([p.id, u]) : o.push({ block: p, port: h.to[1] });
      }
    }
  }
  return o;
}
function eh(n, t, e = /* @__PURE__ */ new Set()) {
  const s = /* @__PURE__ */ new Set([...n.blocks.filter((a) => As(a.type)).map(kt), ...e]), i = t.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!s.has(i)) return i;
  let o = 2;
  for (; s.has(`${i}_${o}`); ) o++;
  return `${i}_${o}`;
}
const wl = (n, t, e, s) => {
  const i = n.block(t);
  return i && At(i, Q(n.catalog, i)).find((o) => o.name === e && o.dir === s);
}, fm = (n, t, e, s) => {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "out" ? o == null ? void 0 : o.outputs[e] : o == null ? void 0 : o.inputs[e];
};
function kl(n, t, e) {
  if (!t.length) return null;
  const s = [], i = [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
  for (const c of n.plan.wires) {
    const d = n.block(c.to[0]);
    d && je(d.type) && kt(d) && r.set(`${c.from[0]}.${c.from[1]}`, kt(d));
  }
  for (const c of t) {
    const d = th(fm(n, c.from[0], c.from[1], "out")), h = `${c.from[0]}.${c.from[1]}`;
    let p = r.get(h);
    if (!p) {
      p = eh(n.plan, `${c.from[0]}_${c.from[1]}`, a), a.add(p), r.set(h, p);
      const x = wl(n, c.from[0], c.from[1], "out"), g = n.createBlock(`JUMP_OUT_${d}`, 0, 0, o);
      o.add(g.id), g.params = { name: p }, g.x = ((x == null ? void 0 : x.x) ?? 0) + 2 * A, g.y = ((x == null ? void 0 : x.y) ?? Pt) - Pt;
      const b = e(c.from[0]);
      b && (g.sheet = b), s.push(g), i.push({ from: [c.from[0], c.from[1]], to: [g.id, "IN"] });
    }
    const u = wl(n, c.to[0], c.to[1], "in"), m = n.createBlock(`JUMP_IN_${d}`, 0, 0, o);
    o.add(m.id), m.params = { name: p };
    const v = n.catalog.get(m.type);
    m.x = ((u == null ? void 0 : u.x) ?? 0) - (v ? Kt(v).w : 60) - 2 * A, m.y = ((u == null ? void 0 : u.y) ?? Pt) - Pt;
    const f = e(c.to[0]);
    f && (m.sheet = f), s.push(m), i.push({ from: [m.id, "OUT"], to: [c.to[0], c.to[1]], ...c.delay ? { delay: !0 } : {} });
  }
  return new De([new Ie(t, []), new En(s, i)], l("Replace with jump mark"));
}
function mm(n, t) {
  const e = (f) => Dt(n.plan, f), s = n.block(t);
  if (!s || !As(s.type)) return l("Not a jump mark");
  const i = kt(s), o = je(s.type) ? s : n.plan.blocks.find((f) => je(f.type) && kt(f) === i), a = o && n.plan.wires.find((f) => f.to[0] === o.id && f.to[1] === "IN");
  if (!o || !a) return l("The jump mark has no wired source");
  const r = n.block(a.from[0]), c = e(r ?? o), d = n.plan.blocks.filter((f) => Ys(f.type) && kt(f) === i), h = d.filter((f) => e(f) === c), p = Ys(s.type) ? h.filter((f) => f.id === s.id) : h;
  if (!p.length) return l("The targets are on other sheets: move them to the sheet of the source first");
  const u = new Set(p.map((f) => f.id)), m = n.plan.wires.filter((f) => u.has(f.from[0])).map((f) => ({ from: [a.from[0], a.from[1]], to: [f.to[0], f.to[1]], ...f.delay || a.delay ? { delay: !0 } : {} })), v = [...u];
  return d.length === p.length && v.push(o.id), new De([new er(v), new Ie([], m)], l("Wire jump mark"));
}
function ym(n) {
  const t = /* @__PURE__ */ new Map(), e = ee(n), s = (i) => {
    var a;
    const o = Dt(n, i);
    return ((a = e.find((r) => r.id === o)) == null ? void 0 : a.name) || o;
  };
  for (const i of n.blocks) {
    if (!As(i.type)) continue;
    const o = sr(n, i.id), a = je(i.type), r = a ? "→" : "←", c = (h) => Dt(n, h) === Dt(n, i);
    let d;
    if (!kt(i)) d = l("no name");
    else if (!o.length) d = a ? l("→ (unused)") : l("← no source!");
    else if (a && o.length > 1) d = l("{arrow} {n} targets", { arrow: r, n: o.length });
    else if (!a && o.length > 1) d = l("← {n} senders", { n: o.length });
    else if (!c(o[0])) d = `${r} ${s(o[0])}`;
    else if (a) d = `${r} ${o[0].id}`;
    else {
      const h = n.wires.find((p) => p.to[0] === o[0].id && p.to[1] === "IN");
      d = `${r} ${h ? h.from[0] : o[0].id}`;
    }
    t.set(i.id, { label: d, ok: !!kt(i) && (a || o.length === 1), targets: o });
  }
  return t;
}
function gm(n, t, e) {
  const s = ee(n);
  return sr(n, t).map((i) => {
    var a;
    const o = Dt(n, i);
    return { label: `${((a = s.find((r) => r.id === o)) == null ? void 0 : a.name) || o} / ${i.id}`, plan_id: n.id, sheet: o, block_id: i.id, current: o === e };
  }).sort((i, o) => Number(o.current) - Number(i.current) || i.label.localeCompare(o.label, void 0, { numeric: !0 }));
}
function bm(n, t) {
  const e = /* @__PURE__ */ new Set();
  for (const s of t) for (const i of sr(n, s)) e.add(i.id);
  return e;
}
function vm(n) {
  let t = 0;
  for (const e of n) t = (t * 31 + e.charCodeAt(0)) % 360;
  return t;
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xm = {}, hn = Ua(class extends Ha {
  constructor() {
    super(...arguments), this.ot = xm;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return pa;
    } else if (this.ot === t) return pa;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ml = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, Ko = Ua(class extends Ha {
  constructor(n) {
    if (super(n), n.type !== tu.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = nu(n), { values: o, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let d, h, p = 0, u = i.length - 1, m = 0, v = o.length - 1;
    for (; p <= u && m <= v; ) if (i[p] === null) p++;
    else if (i[u] === null) u--;
    else if (r[p] === a[m]) c[m] = zs(i[p], o[m]), p++, m++;
    else if (r[u] === a[v]) c[v] = zs(i[u], o[v]), u--, v--;
    else if (r[p] === a[v]) c[v] = zs(i[p], o[v]), Un(n, c[v + 1], i[p]), p++, v--;
    else if (r[u] === a[m]) c[m] = zs(i[u], o[m]), Un(n, i[p], i[u]), u--, m++;
    else if (d === void 0 && (d = Ml(a, m, v), h = Ml(r, p, u)), d.has(r[p])) if (d.has(r[u])) {
      const f = h.get(a[m]), x = f !== void 0 ? i[f] : null;
      if (x === null) {
        const g = Un(n, i[p]);
        zs(g, o[m]), c[m] = g;
      } else c[m] = zs(x, o[m]), Un(n, i[p], x), i[f] = null;
      m++;
    } else zo(i[u]), u--;
    else zo(i[p]), p++;
    for (; m <= v; ) {
      const f = Un(n, c[v + 1]);
      zs(f, o[m]), c[m++] = f;
    }
    for (; p <= u; ) {
      const f = i[p++];
      f !== null && zo(f);
    }
    return this.ut = a, dd(n, c), pa;
  }
});
function sh(n, t, e, s, i = 1, o = Mo(n)) {
  if (!o) return "";
  const a = t - ws * i / 2, r = e - wn * i / 2;
  return R`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? R`<path class="axes" d=${vu} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? R`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function $m(n, t = 26) {
  if (!Mo(n)) return "";
  const e = t * wn / ws;
  return R`<svg width=${t} height=${e} viewBox="-1 -1 ${ws + 2} ${wn + 2}" aria-hidden="true">
    ${sh(n, ws / 2, wn / 2, "currentColor")}</svg>`;
}
function Wi(n, t) {
  if (n.x0 === n.x1) return null;
  let e = n.y0 + (t - n.x0) * (n.y1 - n.y0) / (n.x1 - n.x0);
  return n.clamp && (e = Math.min(Math.max(e, Math.min(n.y0, n.y1)), Math.max(n.y0, n.y1))), e;
}
function wm(n, t) {
  let e = Math.min(n.x0, n.x1), s = Math.max(n.x0, n.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const i = s - e || Math.abs(e) || 1, o = e - i * 0.25, a = s + i * 0.25, r = [o, a, n.x0, n.x1].map((p) => Wi(n, p)).filter((p) => p !== null);
  let c = Math.min(...r, n.y0, n.y1), d = Math.max(...r, n.y0, n.y1);
  const h = d - c || Math.abs(c) || 1;
  return c -= h * 0.1, d += h * 0.1, { xmin: o, xmax: a, ymin: c, ymax: d };
}
function li(n, t, e = 5) {
  const s = (t - n) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [n];
  const i = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= s), a = [];
  for (let r = Math.ceil(n / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const ao = 2, ci = 20;
function nr(n) {
  return n.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function nh(n) {
  return n.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function bs(n) {
  return Wt(n);
}
function Ws(n) {
  const t = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    bs(r.x) === null ? t.set(c, "x") : bs(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    const d = bs(r.x);
    d === null || t.has(c) || (e.has(d) ? (t.set(c, "dup"), t.has(e.get(d)) || t.set(e.get(d), "dup")) : e.set(d, c));
  });
  let s = null;
  n.length < ao ? s = l("At least {n} points", { n: ao }) : n.length > ci ? s = l("At most {n} points", { n: ci }) : [...t.values()].some((r) => r === "x" || r === "y") ? s = l("Not a number") : t.size && (s = l("Each x value only once"));
  const i = n.map((r) => ({ x: bs(r.x) ?? NaN, y: bs(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: s ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: s, unsorted: o };
}
function Vs(n) {
  const t = (e) => bs(e.x) ?? 1 / 0;
  return n.map((e, s) => ({ r: e, i: s })).sort((e, s) => t(e.r) - t(s.r) || e.i - s.i).map((e) => e.r);
}
function ih(n, t) {
  const e = nr(n), s = Ws(e);
  if (s.error) return { ok: !1, error: s.error };
  const i = s.unsorted ? nh(Vs(e)) : n.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function di(n, t, e = !1) {
  const s = n.length;
  if (!e && t <= n[0].x) return n[0].y;
  if (!e && t >= n[s - 1].x) return n[s - 1].y;
  let i = 1;
  for (; i < s - 1 && t > n[i].x; ) i++;
  const o = n[i - 1], a = n[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function Sl(n, t = !1, e) {
  let s = Math.min(...n.map((u) => u.x)), i = Math.max(...n.map((u) => u.x));
  e !== void 0 && Number.isFinite(e) && (s = Math.min(s, e), i = Math.max(i, e));
  const o = i - s || Math.abs(s) || 1, a = s - o * 0.08, r = i + o * 0.08, c = [...n.map((u) => u.y), di(n, a, t), di(n, r, t)];
  let d = Math.min(...c), h = Math.max(...c);
  const p = h - d || Math.abs(d) || 1;
  return d -= p * 0.1, h += p * 0.1, { xmin: a, xmax: r, ymin: d, ymax: h };
}
function _l(n, t, e) {
  const s = li(n, t, e);
  return s.length > 1 ? s[1] - s[0] : Math.abs(t - n) / e || 1;
}
function km(n, t, e) {
  return {
    x: t.left + (e.x - n.xmin) / (n.xmax - n.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - n.ymin) / (n.ymax - n.ymin)) * (t.h - t.top - t.bottom)
  };
}
function Ol(n, t, e, s) {
  return {
    x: n.xmin + (e - t.left) / (t.w - t.left - t.right) * (n.xmax - n.xmin),
    y: n.ymin + (1 - (s - t.top) / (t.h - t.top - t.bottom)) * (n.ymax - n.ymin)
  };
}
function Oi(n) {
  return { x: _l(n.xmin, n.xmax, 6) / 5, y: _l(n.ymin, n.ymax, 5) / 5 };
}
function xs(n, t) {
  if (!(t > 0)) return n;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(n / t) * t).toFixed(Math.min(e, 10)));
}
function El(n, t, e, s, i) {
  var h, p;
  const o = i ? s.x : s.x / 100, a = i ? s.y : s.y / 100;
  let r = xs(e.x, o);
  const c = (h = n[t - 1]) == null ? void 0 : h.x, d = (p = n[t + 1]) == null ? void 0 : p.x;
  return c !== void 0 && r <= c && (r = xs(c + o, o)), d !== void 0 && r >= d && (r = xs(d - o, o)), (c !== void 0 && r <= c || d !== void 0 && r >= d) && (r = n[t].x), { x: r, y: xs(e.y, a) };
}
function Tl(n, t, e) {
  return n.map((s, i) => i === t ? { x: vt(e.x), y: vt(e.y) } : s);
}
function Mm(n, t = { x: 1, y: 1 }) {
  if (n.length >= ci) return null;
  const s = Ws(n).points;
  if (!s) {
    const r = n.map((d) => bs(d.x)).filter((d) => d !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...n, { x: vt(c), y: n.length && n[n.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < s.length; r++) s[r].x - s[r - 1].x > s[i].x - s[i - 1].x && (i = r);
  const o = xs((s[i].x + s[i - 1].x) / 2, t.x / 100), a = xs(di(s, o), t.y / 100);
  return Vs([...n, { x: vt(o), y: vt(a) }]);
}
function Sm(n, t) {
  return n.length >= ci || n.some((e) => bs(e.x) === t.x) ? null : Vs([...n, { x: vt(t.x), y: vt(t.y) }]);
}
function Al(n, t) {
  return n.length <= ao ? n : n.filter((e, s) => s !== t);
}
function _m(n) {
  const t = Ws(nr(n)).points;
  if (!t) return null;
  const e = t[0].x, s = t[t.length - 1].x, i = t.map((h) => h.y), o = Math.min(...i), a = Math.max(...i), r = (h) => 4 + (h - e) / (s - e) * 18, c = (h) => a === o ? 8 : 13 - (h - o) / (a - o) * 10, d = (h) => Math.round(h * 10) / 10;
  return t.map((h, p) => `${p ? "L" : "M"}${d(r(h.x))} ${d(c(h.y))}`).join("");
}
const oh = "COLOR", hi = "RGBWW", ir = ["R", "G", "B"], Om = { R: "RO", G: "GO", B: "BO" }, Em = 255, Tm = [207, 227, 255], Am = [255, 217, 160];
function Cm(n) {
  const [t, e, s, i, o, a] = n, r = [t, e, s].map((c, d) => Math.min(255, c + i * Tm[d] / 255 + o * Am[d] / 255) * (a / 100));
  return pi(r);
}
const hs = {
  type: oh,
  channels: ir,
  outputs: Om,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (n) => pi(n),
  label: (n) => pi(n)
}, Nm = {
  type: hi,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: Cm,
  label: (n) => `${n[5]} %`
}, Pm = { [oh]: hs, [hi]: Nm };
function Ms(n) {
  return Pm[n];
}
function Lm(n) {
  return Zs(n, 255);
}
function Zs(n, t) {
  return typeof n != "number" || Number.isNaN(n) ? null : Math.round(Math.min(t, Math.max(0, n)));
}
function mi(n, t = hs) {
  return t.max[n] ?? 255;
}
function pi(n) {
  return `#${n.map((t) => (Lm(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function or(n) {
  let t = n.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function Im(n, t, e = /* @__PURE__ */ new Set(), s = hs) {
  return s.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in n.params ? n.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? s.defaults[i];
    return Zs(o, mi(i, s));
  });
}
function Dm(n, t = hs) {
  return t.channels.map((e) => Zs(n(t.outputs[e]), mi(e, t)));
}
function ah(n, t) {
  return n.length === t.channels.length && n.every((e) => e !== null);
}
function _o(n, t = hs) {
  return ah(n, t) ? t.swatch(n) : null;
}
function ar(n, t = hs) {
  return ah(n, t) ? t.label(n) : null;
}
function rh(n) {
  const t = n.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? pi(t) : null;
}
function lh(n) {
  const t = or(n);
  if (!t) return "#000";
  const [e, s, i] = t;
  return 0.299 * e + 0.587 * s + 0.114 * i > 150 ? "#000" : "#fff";
}
function ch(n) {
  const { h: t } = Kt(n), e = Wa(n), s = Math.round(ws * e.scale), i = Math.min(s, t - be - 12);
  return { x: Math.round(e.x - s / 2), y: Math.round(e.y - i / 2), w: s, h: i };
}
function Rm(n, t = Em, e = 255) {
  const s = typeof n == "string" ? n.trim() : "";
  if (!s) return Zs(t, e);
  const i = Wt(s);
  return i === null ? null : Zs(i, e);
}
function jm(n, t, e = {}, s = {}, i = hs) {
  return i.channels.map((o) => {
    const a = mi(o, i);
    if (t.has(o)) return Zs(e[o], a);
    const r = s[o];
    return Rm(n[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function rr(n, t, e, s, i = hs) {
  if (t.has(e)) return n;
  const o = Zs(s, mi(e, i));
  return o === null ? n : { ...n, [e]: String(o) };
}
function zm(n, t, e, s, i = hs) {
  if (t.has(e)) return n;
  const o = Wt(s);
  return o === null ? { ...n, [e]: s } : rr(n, t, e, o, i);
}
function Cl(n, t, e) {
  const s = or(e);
  if (!s) return null;
  let i = n;
  return ir.forEach((o, a) => i = rr(i, t, o, s[a])), i;
}
const Qt = 8, Qs = 3.5;
function Bm(n, t) {
  const e = _m(String(n.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function dh(n) {
  return `M0 ${be}V${Qt}a${Qt} ${Qt} 0 0 1 ${Qt} -${Qt}H${n - Qt}a${Qt} ${Qt} 0 0 1 ${Qt} ${Qt}V${be}Z`;
}
function Fm(n, t, e) {
  const s = e - yd + 2, i = (o, a, r, c) => R`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${s})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return R`${t < n.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: n.max })) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function hh(n, t, e, s = !1, i = 0, o = 0, a = t) {
  const r = i + n.x, c = o + n.y;
  return R`<g class="swatch ${t ? "" : s ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${n.w} height=${n.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? R`<text x=${r + n.w / 2} y=${c + n.h - 4} style="fill:${lh(t)}">${a ?? t}</text>` : s ? R`<path d="M${r + 4} ${c + 4}L${r + n.w - 4} ${c + n.h - 4}M${r + n.w - 4} ${c + 4}L${r + 4} ${c + n.h - 4}"></path>` : R`<text class="q" x=${r + n.w / 2} y=${c + n.h / 2 + 4}>?</text>`}
  </g>`;
}
function Um(n, t) {
  return t.type !== hi ? l("Color {hex}", { hex: _o(n, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: rh(n) ?? "",
    cw: n[3] ?? "",
    ww: n[4] ?? "",
    bri: n[5] ?? ""
  });
}
function Hm(n, t, e, s) {
  const i = new Set(s.channels.filter((c) => !e.has(c))), o = Im(n, t, i, s), a = _o(o, s), r = a ? Um(o, s) : l("Color from wired inputs (shown online)");
  return hh(ch(t), a, r, !1, 0, 0, ar(o, s));
}
function Wm(n, t) {
  const { w: e, h: s } = kd(n.params, n.comment), i = bd(n.params), o = n.comment ? $d(n.comment, e, i) : [l("Note – double-click to edit")], a = vd(i), r = xd(i);
  return R`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? R`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, d) => R`<tspan x="10" y=${r + d * a}>${c}</tspan>`)}</text>
    </g>`;
}
function ph(n, t, e) {
  const { w: s, h: i } = e ?? kn(n.params), o = (n.comment ?? "").split(/\r?\n/)[0].trim();
  return R`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${n.id} data-type=${St}
       transform="translate(${n.x} ${n.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${gd} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${uh(n.id, 10, 10, !1)}
      ${t ? R`<g class="frame-grip" data-frameresize=${n.id}><title>${l("Drag: resize")}</title>
            <rect x=${s - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${i - 2} L${s - 2} ${i - 10} M${s - 5} ${i - 2} L${s - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function uh(n, t, e, s) {
  return R`<g class="collapse-btn" data-collapse=${n} transform="translate(${t} ${e})">
    <title>${s ? l("Expand area") : l("Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Vm(n, t, e) {
  const s = t.box, { w: i, h: o } = s, a = t.symbol || l("Area"), r = (c) => {
    var u;
    const d = (c.dir === "in" ? t.inputs : t.outputs)[c.name], h = ((u = s.labels) == null ? void 0 : u[c.name]) ?? c.name, p = c.dir === "out";
    return R`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${h} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Qs}></circle>
        <text x=${p ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${p ? "end" : "start"}>${h}</text>
      </g>`;
  };
  return R`
    <g class="block area ${e ? "selected" : ""}" data-id=${n.id} data-type=${St} transform="translate(${n.x} ${n.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${s.area ? R`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? R`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${Qt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${Qt}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${Qt}></rect>
      <path class="header" d=${dh(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${uh(n.id, 2, 2, !0)}
      ${s.ports.map(r)}
    </g>`;
}
function qm(n, t, e, s) {
  const { w: i, h: o } = Kt(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, d = a ? i - c - 4 : 4, h = `M${d} ${r - 9} L${d + c} ${r} L${d} ${r + 9} Z`, p = a ? `M0 ${r} H${d}` : `M${d + c} ${r} H${i}`, u = `M${d} ${r - 11} V${r + 11}`, [m, v] = Object.entries(a ? t.inputs : t.outputs)[0], f = a ? 0 : i, x = String(n.params.name ?? "") || "?";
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
      <text class="ref-name" x=${a ? 0 : i} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${x}</text>
      ${s ? R`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${v}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${v})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${Qs}></circle>
      </g>
    </g>`;
}
function Km(n, t, e, s) {
  const { w: i, h: o } = Kt(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = String(n.params.name ?? "").trim(), d = c ? `hsl(${vm(c)} 55% 45%)` : t.color, h = 8, p = i - 8, u = 9, m = a ? `M${h} ${r - u} H${p - 8} L${p} ${r} L${p - 8} ${r + u} H${h} Z` : `M${h} ${r - u} H${p} V${r + u} H${h} L${h + 8} ${r} Z`, v = a ? `M0 ${r} H${h}` : `M${p} ${r} H${i}`, [f, x] = Object.entries(a ? t.inputs : t.outputs)[0], g = a ? 0 : i, b = c.length > 9 ? `${c.slice(0, 8)}…` : c || "?";
  return R`
    <g class="block ref jump ${e ? "selected" : ""} ${s != null && s.hot ? "hot" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}: ${c || "?"}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e || s != null && s.hot ? R`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${v} style="stroke:${d}"></path>
      <path class="body ref-body jump-body" d=${m} style="stroke:${d};fill:${d}"></path>
      <text class="jump-name" x=${(h + p) / 2 + (a ? -3 : 3)} y=${r + 4} style="text-anchor:middle;fill:#fff;font-size:10px">${b}</text>
      ${s ? R`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${x}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${x})</title>
        <circle class="hit" cx=${g} cy=${r} r="8"></circle>
        <circle class="dot" cx=${g} cy=${r} r=${Qs}></circle>
      </g>
    </g>`;
}
function Nl(n, t, e) {
  const s = Qs * 1.8;
  return e ? R`<rect class="dot" x=${n - s / 2} y=${t - s / 2} width=${s} height=${s} rx="1.5"></rect>` : R`<circle class="dot" cx=${n} cy=${t} r=${Qs}></circle>`;
}
function Gm(n, t) {
  const e = Wp(n), s = e ? "#e65100" : "#5c6bc0";
  return R`<g class="central ${e ? "on" : ""}" transform="translate(${t - 9} -9)" data-central="1">
    <title>${l("Central control")}\n${Up(n).join(`
`)}\n${l("Click: open the central block")}</title>
    <circle r="8" cx="0" cy="0" fill="#fff" stroke=${s} stroke-width="1.2"></circle>
    <path d="M0 3 V-2 M-3 -3 A4 4 0 0 1 3 -3 M-5 -5 A7 7 0 0 1 5 -5" fill="none" stroke=${s} stroke-width="1.3" stroke-linecap="round"></path>
    <circle r="1.3" cx="0" cy="-2" fill=${s}></circle>
  </g>`;
}
function Pl(n, t, e, s = /* @__PURE__ */ new Set(), i, o) {
  var O;
  if (n.type === is) return Wm(n, e);
  if (n.type === St) return ph(n, e);
  if ((t == null ? void 0 : t.category) === "ref") return qm(n, t, e, i);
  if ((t == null ? void 0 : t.category) === "jump") return Km(n, t, e, i);
  if ((O = t == null ? void 0 : t.box) != null && O.collapsed) return Vm(n, t, e);
  const { w: a, h: r } = Kt(t, n.params), c = (t == null ? void 0 : t.color) ?? "#9e9e9e", d = Object.entries(ue(t, n.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(n.neg ?? []), u = Xd(n, t), m = Jd(t), v = u ? m ? l("no action") : l("no entity") : Md(n), f = m ? l("No action set yet – double-click to set one") : l("No entity chosen yet – double-click to pick one"), x = t ? `${t.title} (${n.type})
${t.desc}${u ? `
${f}` : ""}` : l("Unknown type {type}", { type: n.type }), g = (w) => be + w * Pt + Pt / 2, b = Sd(n.comment), $ = r + (v ? 26 : 13);
  return R`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${u ? "noentity" : ""}" data-id=${n.id} data-type=${n.type}
       transform="translate(${n.x} ${n.y})">
      <title>${x}</title>
      ${e ? R`<rect class="halo" x="-4" y="-4" width=${a + 8} height=${r + 8} rx=${Qt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${a} height=${r} rx=${Qt}></rect>
      <rect class="body" width=${a} height=${r} rx=${Qt}></rect>
      <path class="header" d=${dh(a)} fill=${c}></path>
      <text class="symbol" x=${a / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t && Ms(n.type) ? Hm(n, t, s, Ms(n.type)) : ""}
      ${t && !Ms(n.type) ? (() => {
    const w = Wa(t);
    return sh(n.type, w.x, w.y, c, w.scale, n.type === "INTERP" ? Bm(n, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${o != null && o.length ? Gm(o, a) : ""}
      ${t != null && t.variadic ? Fm(t.variadic, Qi(t, n.params), r) : ""}
      ${v ? R`<text class="sub" x=${a / 2} y=${r + 13}>${v}</text>` : ""}
      ${b.length ? R`<text class="comment" x=${a / 2} y=${$}>${b.map(
    (w, S) => R`<tspan x=${a / 2} dy=${S ? 12 : 0}>${w}</tspan>`
  )}</text>` : ""}
      ${tr(n, t, s).map(
    (w) => R`<g class="const ${w.type} ${w.explicit ? "explicit" : ""}" data-const=${w.name}>
            <title>${l("Constant {name} = {value}", { name: te(t, w.name), value: w.full })}${w.explicit ? "" : ` (${l("default")})`}
${w.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${w.x} y=${w.y} width=${w.w} height=${w.h} rx="4"></rect>
            <text x=${w.x + w.w - 3} y=${w.y + 10.5} text-anchor="end">${w.text}</text>
          </g>`
  )}
      ${d.map(
    ([w, S], P) => {
      var k, L;
      return R`
          <g class="port in ${S} ${al(t, "in", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="in">
            <title>${(L = t == null ? void 0 : t.stale) != null && L.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : `${tl(t, w, vs(t, "in", w) ? l("DATA bundle") : S)}${S === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(P)} r="8"></circle>
            ${p.has(w) ? R`<circle class="neg" cx=${-Qs - 1} cy=${g(P)} r=${Qs + 0.5}></circle>` : Nl(0, g(P), vs(t, "in", w))}
            <text x="8" y=${g(P) + 3.5}>${te(t, w)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([w, S], P) => {
      var k, L;
      return R`
          <g class="port out ${S} ${al(t, "out", w)} ${(k = t == null ? void 0 : t.stale) != null && k.includes(w) ? "stale" : ""}" data-port=${w} data-dir="out">
            <title>${(L = t == null ? void 0 : t.stale) != null && L.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : tl(t, w, vs(t, "out", w) ? l("DATA bundle") : S)}</title>
            <circle class="hit" cx=${a} cy=${g(P)} r="8"></circle>
            ${Nl(a, g(P), vs(t, "out", w))}
            <text x=${a - 8} y=${g(P) + 3.5} text-anchor="end">${te(t, w)}</text>
          </g>`;
    }
  )}
    </g>`;
}
class Xm {
  constructor() {
    this.last = null, this.paths = /* @__PURE__ */ new WeakMap();
  }
  of(t) {
    var r;
    if (((r = this.last) == null ? void 0 : r.layout) === t) return this.last.geo;
    const e = Pd(t.lines), s = t.lines.map((c, d) => ({ l: c, d: Wu(c.pts, e[d]), gap: Vu(c.pts, e[d]) })).filter((c) => c.d), i = new Set(t.junctions.map((c) => `${c.x},${c.y}`)), a = { paths: t.lines.map((c, d) => {
      const h = `${JSON.stringify(e[d])}|${c.pts.filter((m) => i.has(`${m.x},${m.y}`)).map((m) => `${m.x},${m.y}`).join(";")}`, p = this.paths.get(c.pts);
      if (p && p.sig === h) return p.d;
      const u = Ld(c.pts, void 0, e[d], void 0, i);
      return this.paths.set(c.pts, { sig: h, d: u }), u;
    }), bridges: s, gap: s.map((c) => c.gap).join("") };
    return this.last = { layout: t, geo: a }, a;
  }
}
const Jm = 8;
function fh(n, t, e) {
  var s;
  return (s = Object.entries(ue(n, t)).find(([, i]) => Qa(e, i))) == null ? void 0 : s[0];
}
function Ym(n, t, e) {
  const s = e.trim().toLowerCase(), i = (o) => !s || o.type.toLowerCase().startsWith(s) || o.symbol.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return n.filter((o) => o.type !== is && o.type !== St && fh(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, Jm).map((o) => o.e);
}
function Zm(n, t, e, s, i, o) {
  const a = At({ ...n, x: 0, y: 0 }, t).find((h) => h.dir === "in" && h.name === e), r = Math.ceil((s.x + 3 * A) / A) * A;
  let c = s.y - a.y;
  const d = (h) => !o.some((p) => r < p.x + p.w + ht && p.x < r + i.w + ht && h < p.y + p.h + 2 * ht && p.y < h + i.h + 2 * ht);
  for (let h = 0; h < 50 && !d(c); h++) c += A;
  return { x: r, y: c };
}
const Qm = 250, ty = 30;
class ey {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * ty : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > Qm;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(s || i), dy: 0 } : (o && (this.mouse = sy(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -s, dy: -i });
  }
}
function sy(n) {
  if (n.deltaMode !== 0) return !0;
  if (n.deltaX !== 0) return !1;
  const t = n.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(n.deltaY) && Math.abs(n.deltaY) >= 50;
}
const Ma = "BLINDS", ui = 8, mh = /^[A-Za-z][A-Za-z0-9]{0,19}$/, Cs = (n) => n !== null && typeof n == "object" && !Array.isArray(n);
function ro(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Es(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Cs(i)) return { ok: !1 };
    const o = {
      name: typeof i.name == "string" ? i.name : "",
      window: typeof i.window == "number" ? i.window : 0,
      door: i.door === !0
    };
    Cs(i.override) && Object.keys(i.override).length && (o.override = i.override), s.push(o);
  }
  return { ok: !0, rows: s };
}
function ny(n) {
  return n.map((t) => {
    const e = { name: t.name, window: t.window, door: t.door };
    return t.override && Object.keys(t.override).length && (e.override = t.override), e;
  });
}
function yh(n) {
  if (!n.length) return [l("At least one blind is needed.")];
  const t = [];
  n.length > ui && t.push(l("At most {n} blinds.", { n: ui }));
  const e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    const o = i + 1;
    mh.test(s.name) ? e.has(s.name) ? t.push(l("Blind {n}: the name {name} is used twice.", { n: o, name: s.name })) : e.add(s.name) : t.push(l("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n: o })), (!Number.isInteger(s.window) || s.window < 0) && t.push(l("Blind {n}: window must be a whole number from 0.", { n: o }));
  }), t;
}
function iy(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    (!mh.test(s.name) || e.has(s.name)) && t.add(i), e.add(s.name);
  }), t;
}
function oy(n) {
  if (n.length >= ui) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "blind";
  for (let s = 2; t.has(e); s++) e = `blind${s}`;
  return [...n, { name: e, window: 1, door: !1 }];
}
function ay(n, t) {
  return n.length > 1 ? n.filter((e, s) => s !== t) : n;
}
function Ll(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Wn(n, t, e) {
  return n.map((s, i) => {
    if (i !== t) return s;
    const o = { ...s, ...e };
    return (!o.override || !Object.keys(o.override).length) && delete o.override, o;
  });
}
const ry = ["south_window", "roof_window", "patio_door", "awning"];
function gh(n) {
  return n ? ry.filter((t) => t in n.presets).map((t) => ({ name: t, title: n.texts.presets[t] ?? t })) : [];
}
function ly(n, t, e) {
  const s = t == null ? void 0 : t.presets[e];
  return s ? { ...n, override: { ...n.override ?? {}, ...s } } : n;
}
function Il(n, t) {
  var s;
  const e = n.override;
  return !e || !t ? "" : ((s = gh(t).find(({ name: i }) => Object.entries(t.presets[i]).every(([o, a]) => e[o] === a))) == null ? void 0 : s.name) ?? "";
}
function cy(n) {
  const t = n.trim();
  if (!t) return { ok: !0, value: void 0 };
  const e = Es(t);
  return e.ok && Cs(e.value) ? { ok: !0, value: Object.keys(e.value).length ? e.value : void 0 } : { ok: !1 };
}
function dy(n) {
  const t = n.trim();
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const fi = 8, Dl = 720;
function bh(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Es(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!Cs(i)) return { ok: !1 };
    s.push({
      name: typeof i.name == "string" ? i.name : "",
      max_h: typeof i.max_h == "number" ? i.max_h : 0,
      set: Cs(i.set) ? i.set : {}
    });
  }
  return { ok: !0, rows: s };
}
function hy(n) {
  return n.map((t) => ({ name: t.name, max_h: t.max_h, set: t.set }));
}
function vh(n, t, e) {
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
function xh(n, t) {
  const e = [];
  n.length > fi && e.push(l("At most {n} profiles.", { n: fi }));
  const s = /* @__PURE__ */ new Set();
  return n.forEach((i, o) => {
    const a = o + 1;
    !i.name.trim() || i.name.length > 30 ? e.push(l("Profile {n}: a name of 1 to 30 characters.", { n: a })) : s.has(i.name) ? e.push(l("Profile {n}: the name {name} is used twice.", { n: a, name: i.name })) : s.add(i.name), (!Number.isFinite(i.max_h) || i.max_h < 0 || i.max_h > Dl) && e.push(l("Profile {n}: max_h from 0 to {max} hours (0 = unlimited).", { n: a, max: Dl }));
    for (const [r, c] of Object.entries(i.set)) {
      const d = vh(t, r, c);
      d && e.push(l("Profile {n}: {problem}", { n: a, problem: d }));
    }
  }), e;
}
function py(n) {
  if (n.length >= fi) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "profile1";
  for (let s = 2; t.has(e); s++) e = `profile${s}`;
  return [...n, { name: e, max_h: 0, set: {} }];
}
function uy(n, t) {
  return n.filter((e, s) => s !== t);
}
function Rl(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Vn(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
function fy(n, t) {
  var o;
  const s = Object.keys((t == null ? void 0 : t.fields) ?? {}).find((a) => !(a in n.set)) ?? "";
  if (!s) return n;
  const i = (o = t == null ? void 0 : t.fields[s]) == null ? void 0 : o.default;
  return { ...n, set: { ...n.set, [s]: i ?? 0 } };
}
function my(n, t) {
  const e = { ...n.set };
  return delete e[t], { ...n, set: e };
}
function yy(n, t, e) {
  const s = e.key ?? t;
  if (s !== t && s in n.set) return n;
  const i = {};
  for (const [o, a] of Object.entries(n.set))
    o === t ? i[s] = e.value !== void 0 ? e.value : a : i[o] = a;
  return { ...n, set: i };
}
function gy(n, t, e) {
  var a;
  const s = n == null ? void 0 : n.fields[t], i = e.trim();
  if ((a = s == null ? void 0 : s.options) != null && a.length || typeof (s == null ? void 0 : s.default) == "string") return { ok: !0, value: e };
  if (i === "true" || i === "false") return { ok: !0, value: i === "true" };
  if (i === "null" || i === "") return { ok: !0, value: null };
  const o = Number(i);
  return Number.isFinite(o) ? { ok: !0, value: o } : { ok: !1 };
}
const lo = [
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
function $h(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Es(t);
  if (!e.ok || !Cs(e.value)) return { ok: !1 };
  const s = [];
  for (const [i, o] of Object.entries(e.value)) {
    if (typeof o != "string") return { ok: !1 };
    s.push({ key: i, value: o });
  }
  return { ok: !0, rows: s };
}
function by(n) {
  return Object.fromEntries(n.map((t) => [t.key, t.value]));
}
function wh(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  for (const s of n)
    lo.includes(s.key) ? e.has(s.key) && t.push(l("The text key {key} is used twice.", { key: s.key })) : t.push(l("Unknown text key {key}.", { key: s.key || "?" })), e.add(s.key);
  return t;
}
function vy(n) {
  const t = new Set(n.map((e) => e.key));
  return [...n, { key: lo.find((e) => !t.has(e)) ?? "", value: "" }];
}
function xy(n, t) {
  return n.filter((e, s) => s !== t);
}
function jl(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
const zl = 64;
function $y(n, t) {
  if (!Cs(t)) return [];
  const e = [];
  if (Array.isArray(n))
    for (const i of n) Cs(i) && typeof i.name == "string" && e.push(i.name);
  else e.push("blind");
  const s = [];
  for (const i of e) {
    const o = t[`why_${i}`];
    typeof o == "string" && o && s.push({ name: i, why: o });
  }
  return s;
}
function wy(n, t) {
  const e = t ? `${n.name}: ${n.why}` : n.why;
  return e.length > zl ? `${e.slice(0, zl - 1)}…` : e;
}
const Sn = (n, t) => `${n}.${t}`;
function ti(n) {
  const t = Math.max(0, Math.ceil(n));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${i}` : `${s}:${i}`;
}
class Oo {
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
    return this.values.get(Sn(t, e));
  }
  forced(t, e) {
    return this.forces.has(Sn(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Sn(t, e)) && !this.forced(t, e);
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
function qs(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(s)));
  }
  return kh(typeof n == "string" ? `"${n}"` : JSON.stringify(n), ky);
}
const ky = 24;
function kh(n, t) {
  return n.length > t ? `${n.slice(0, t - 1)}…` : n;
}
function Ei(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function Bl(n, t) {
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
function My(n, t) {
  const e = typeof n == "boolean" ? Number(n) : typeof n == "number" ? n : Number(n);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Sy(n, t, e = []) {
  const s = `${t}/`, i = new Oo(), o = (r, c) => {
    for (const [d, h] of r) d.startsWith(s) && c.set(d.slice(s.length), h);
  };
  o(n.values, i.values), o(n.blocks, i.blocks), o(n.forces, i.forces), o(n.hands, i.hands), o(n.timers, i.timers), o(n.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const h of r.outputs)
      for (const p of [i.values, i.forces, i.hands]) {
        const u = p.get(Sn(`${r.id}/${h}`, "OUT"));
        u !== void 0 && !p.has(Sn(r.id, h)) && p.set(Sn(r.id, h), u);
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
const _y = {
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
function ft(n, t = 18) {
  return R`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${_y[n] ?? ""}></path></svg>`;
}
const Fl = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], Mh = [5, 20, 60, 180], Oy = 20;
function Ey(n) {
  const t = Number(n);
  return Mh.includes(t) ? t : Oy;
}
function Ty(n, t) {
  let e = 0, s = n.length - 1, i = -1;
  for (; e <= s; ) {
    const o = e + s >> 1;
    n[o][0] <= t ? (i = o, e = o + 1) : s = o - 1;
  }
  return i;
}
function Ay(n, t) {
  if (!n) return;
  const e = Ty(n, t);
  return e < 0 ? void 0 : n[e][1];
}
function Ul(n, t) {
  const e = new Oo();
  for (const [s, i] of Object.entries(n.series)) {
    const o = Ay(i, t);
    o !== void 0 && e.values.set(s, o);
  }
  for (const [s, i] of Object.entries(n.status)) e.blocks.set(s, i);
  return e.status = n.error && n.error_t !== null && t >= n.error_t ? "error" : "running", e.error = e.status === "error" ? n.error : null, e.version = Math.round(t), e;
}
function Sh(n) {
  return !!(n != null && n.length) && n.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Cy(n) {
  return !!(n != null && n.some(([, t]) => typeof t == "boolean")) && n.every(([, t]) => t === null || typeof t == "boolean");
}
const lr = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, Ny = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, Py = 6;
function Ly(n, t) {
  const e = [];
  for (const s of n.blocks)
    if (lr.test(s.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${s.id}.`) && e.push(i);
  for (const s of n.blocks) Ny.test(s.type) && e.push(`${s.id}.IN`);
  return e.filter((s) => Sh(t.series[s])).slice(0, Py);
}
function Iy(n, t, e, s) {
  if (s === "in") {
    const i = n.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function Dy(n, t) {
  return n.includes(t) ? n.filter((e) => e !== t) : [...n, t];
}
function Ry(n, t) {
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
  return { x: s, ys: i, bool: t.map((o) => Cy(n.series[o])) };
}
function jy(n, t, e) {
  const s = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? n.map((a) => o.format(s(a))) : n.map((a, r) => {
    const c = s(a), d = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || d ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function zy(n, t) {
  var e, s;
  return ((e = n.write_counts) == null ? void 0 : e[t]) ?? ((s = n.writes[t]) == null ? void 0 : s.length) ?? 0;
}
const By = ["constant", "step", "ramp", "sine", "pulse"], Fy = ["constant", "step", "pulse"], _h = 86400, _n = 31 * _h, Go = 1e-6, tn = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: _h, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, cr = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function Uy(n) {
  return cr.has(n) ? "" : n === "phase" ? "°" : "s";
}
function Oh(n) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[n] ?? n;
}
function Hy(n) {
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
function Eo(n) {
  return n === "BOOL" ? Fy : n === "REAL" || n === "INT" ? By : [];
}
function Wy(n, t, e) {
  const s = { kind: n };
  for (const [i, o] of Object.entries(tn[n])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? s[i] = a : s[i] = t === "BOOL" && cr.has(i) ? o !== 0 : o;
  }
  return s;
}
function Vy(n, t) {
  var s;
  const e = [];
  for (const i of n.blocks) {
    if (!lr.test(i.type)) continue;
    const o = (s = t.get(i.type)) == null ? void 0 : s.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !Eo(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function Sa(n) {
  var t;
  return ((t = n.sim) == null ? void 0 : t.signals) ?? {};
}
const dr = (n, t) => {
  var s;
  const e = n[t] ?? ((s = tn[n.kind]) == null ? void 0 : s[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function qy(n, t, e = "REAL") {
  const s = (o) => dr(n, o);
  let i;
  switch (n.kind) {
    case "step":
      i = t >= s("at") - Go ? s("to") : s("from");
      break;
    case "ramp": {
      const o = s("start"), a = s("duration");
      a <= 0 ? i = t >= o - Go ? s("to") : s("from") : t <= o ? i = s("from") : t >= o + a ? i = s("to") : i = s("from") + (s("to") - s("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = s("offset") + s("amplitude") * Math.sin(2 * Math.PI * t / s("period") + s("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = s("period");
      i = ((t + Go) % o + o) % o < s("width") ? s("high") : s("low");
      break;
    }
    default:
      i = s("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function Ky(n, t, e, s = 120) {
  const i = [];
  for (let o = 0; o <= s; o++) {
    const a = e * o / s, r = qy(n, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function Xo(n) {
  const t = (s) => dr(n, s);
  let e = 3600;
  return n.kind === "sine" || n.kind === "pulse" ? e = 2 * t("period") : n.kind === "step" ? e = 2 * Math.max(t("at"), 1) : n.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(_n, Math.max(60, e || 3600));
}
function Gy(n, t, e) {
  if (!n.length) return "";
  const s = n.map((p) => p[0]), i = n.map((p) => p[1]), o = Math.min(...s), a = Math.max(...s) - o || 1, r = Math.min(...i), c = Math.max(...i), d = 2, h = (p) => c === r ? e / 2 : d + (c - p) / (c - r) * (e - 2 * d);
  return n.map((p, u) => `${u ? "L" : "M"}${((p[0] - o) / a * t).toFixed(1)},${h(p[1]).toFixed(1)}`).join("");
}
function Eh(n, t, e) {
  const s = { kind: n }, i = {};
  for (const o of Object.keys(tn[n])) {
    const a = e[o];
    if (typeof a == "boolean") {
      s[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Wt(a ?? "");
    r === null ? i[o] = l("A number is needed") : s[o] = r;
  }
  return { spec: s, errors: { ...Xy(s, t), ...i } };
}
function Xy(n, t) {
  const e = {};
  Eo(t).includes(n.kind) || (e.kind = l("Not available for this input"));
  const s = (i) => dr(n, i);
  (n.kind === "sine" || n.kind === "pulse") && (s("period") >= 2 && s("period") <= _n || (e.period = l("Between 2 s and 31 days"))), n.kind === "pulse" && !(s("width") >= 0 && s("width") <= s("period")) && (e.width = l("Between 0 and the period")), n.kind === "ramp" && !(s("duration") >= 0 && s("duration") <= _n) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in tn[n.kind] && !(Math.abs(s(i)) <= _n) && (e[i] = l("At most 31 days"));
  return e;
}
function Th(n) {
  const t = {};
  for (const e of Object.keys(tn[n.kind])) {
    const s = n[e] ?? tn[n.kind][e];
    t[e] = typeof s == "boolean" ? s : String(s);
  }
  return t;
}
function Jy(n) {
  const t = (e) => {
    var s;
    return String(n[e] ?? ((s = tn[n.kind]) == null ? void 0 : s[e]) ?? "");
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
function Yy(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    JSON.stringify(n[s] ?? null) !== JSON.stringify(t[s] ?? null) && (e[s] = t[s] ?? null);
  return e;
}
class Zy {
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
function Hl(n) {
  return n.startsWith("signal:") ? l("test signal ({kind})", { kind: Oh(n.slice(7)) }) : n.startsWith("ref:") ? l("replayed from plan {id}", { id: n.slice(4) }) : n === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : n === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : n;
}
function Jo(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function Qy(n) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(n)) return null;
  const t = new Date(n).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function tg(n, t) {
  return n === null ? l("Choose a date and time") : n >= t ? l("The start must be in the past") : n < t - _n ? l("The start can be at most 31 days back") : "";
}
function eg(n, t) {
  const e = {};
  for (const s of n) {
    const i = t[s.id];
    e[s.id] = i && Eo(s.type).includes(i.kind) ? { kind: i.kind, raw: Th(i) } : { kind: "", raw: {} };
  }
  return e;
}
function sg(n, t, e) {
  if (!t) return { kind: "", raw: {} };
  const s = { kind: t };
  for (const [i, o] of Object.entries(n.raw)) {
    if (!cr.has(i)) continue;
    const a = typeof o == "boolean" ? o : Wt(o);
    a !== null && (s[i] = a);
  }
  return { kind: t, raw: Th(Wy(t, e, s)) };
}
function Wl(n, t) {
  const e = {}, s = {};
  for (const i of n) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = Eh(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (s[i.id] = a.errors);
  }
  return { signals: e, errors: s };
}
const ng = [1, 10, 60, 600], ig = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function og(n) {
  return n.target === null || n.target <= n.now ? "" : `+${Xs(n.target - n.now)}`;
}
function ag(n) {
  return !n.done && (n.target ?? n.now) < n.t1;
}
function hr(n) {
  return l("Block {block} failed at {time}: {text}", { block: n.block, time: Oa(n.t), text: n.text });
}
function rg(n) {
  var s;
  const t = (s = n.block_errors) == null ? void 0 : s[0];
  if (!t) return null;
  const e = n.block_error_count ?? n.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${hr(t)}`;
}
function lg(n) {
  const t = n.block_errors ?? 0;
  return !t || !n.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: hr(n.last_block_error) };
}
const cg = 6e4;
function dg(n, t) {
  return !!n && n.session !== "" && n.ended === null && t;
}
function hg(n) {
  const t = Object.entries(n.writes).map(([e, s]) => `${e}: ${s}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), n.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: n.fed_back ?? 0 })), n.write_back && n.write_back_from != null && n.now < n.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function co(n) {
  return !!n && lr.test(n);
}
const Vl = { YES: "yes", NO: "no", ALT: "alt" };
function pg(n, t, e, s) {
  return n === "ASK" && s === !0 && Vl[e] ? { action: "answer", block_id: t, value: Vl[e] } : co(n) && e === "OUT" && s !== null ? { action: "set_input", block_id: t, value: s } : s === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: s };
}
class _a {
  constructor() {
    this.live = new Oo(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${Xs(this.info.now - this.info.t0)}` : "";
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
function Xs(n) {
  const t = Math.max(0, Math.floor(n)), e = Math.floor(t / 86400), s = t % 86400;
  if (!e) return ti(s);
  const i = Math.floor(s / 3600), o = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), a = String(s % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function Oa(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function ug(n) {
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
function fg(n, t) {
  return n.from === "now" && n.states === "live" && t ? "live" : "fresh";
}
function mg(n, t) {
  if (n.from === "now") return { start: "now" };
  const e = Qy(n.at), s = tg(e, t);
  return s ? { error: s } : { start: { at: e } };
}
const yg = 1180, gg = 900, bg = 600, vg = 500;
function ql(n, t) {
  return { size: n <= bg ? "phone" : n <= yg ? "compact" : "full", short: t > 0 && t <= vg, drawers: n <= gg };
}
const xg = "Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them", $g = "Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)";
function Ah(n) {
  const t = !n.editor || n.typeEdit;
  return [
    { action: "simulation", label: n.simStarting ? "Starting…" : "Simulation", disabled: t || !!n.simStarting, active: !!n.sim, title: $g },
    { action: "backtest", label: "Backtest", disabled: t, active: !!n.backtest, title: xg }
  ];
}
function Kl(n, t) {
  return n && !t ? "stop" : "start";
}
function Gl(n) {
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
    ...Ah(n),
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
const wg = 0.55;
function kg(n, t) {
  return Math.min(n, t) < 600 ? wg : 0;
}
function Mg(n, t) {
  if (!t) return 0;
  const e = Math.round(n - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Sg(n, t, e) {
  return n === "1" ? !0 : n === "0" ? !1 : t && !e;
}
function _g(n) {
  return n.live && !n.drill && !n.backtest && !n.revision && !n.locked;
}
const Og = 10, Ch = 500, Eg = 400, Tg = 30, Ag = 26, Cg = 14;
function ho(n, t, e = Og) {
  return Math.hypot(t.x - n.x, t.y - n.y) > e;
}
function Ng(n, t, e, s) {
  const i = { x: (n.x + t.x) / 2, y: (n.y + t.y) / 2 }, o = { x: (e.x + s.x) / 2, y: (e.y + s.y) / 2 }, a = Math.hypot(t.x - n.x, t.y - n.y), r = Math.hypot(s.x - e.x, s.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class Pg {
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
    return this.pts.set(t, e), Ng(a, r, this.pts.get(i), this.pts.get(o));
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
class Lg {
  constructor() {
    this.last = null;
  }
  hit(t, e, s) {
    const i = this.last;
    return i && i.key === t && s - i.t < Eg && !ho(i.p, e, Tg) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: s }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Ig(n, t, e) {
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
var Dg = Object.defineProperty, Ht = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Dg(t, e, i), i;
};
const Rg = () => {
  var n;
  return !!((n = window.matchMedia) != null && n.call(window, "(pointer: coarse)").matches);
}, Ea = "application/x-yaac-block", Ta = "application/x-yaac-snippet", xr = class xr extends ne {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Pg(), this.press = null, this.dblTap = new Lg(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.hoverJump = "", this.onPointerDown = (t) => {
      var r, c, d, h;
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? Ag : Cg;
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
        const p = { id: s.id, x: t.clientX, y: t.clientY };
        this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: p, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live || this.locked) {
        if (this.forceEdit = null, this.pick && s.kind === "port" && t.button === 0 && !this.spaceDown) {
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
          const p = `b:${s.id}`, u = performance.now();
          if (((r = this.lastPortClick) == null ? void 0 : r.key) === p && u - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && se(((c = this.editor.model.block(s.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: s.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(s.id);
            return;
          }
          this.lastPortClick = { key: p, t: u };
          const m = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && co((d = this.editor.model.block(s.id)) == null ? void 0 : d.type)) {
            this.editor.viewSelect(s.id, m), this.pointerId = null, this.endPress(), this.openForce(s.id, "OUT");
            return;
          }
          if (this.movable && !this.spaceDown) {
            this.editor.viewPress(s.id, this.local(t), m);
            return;
          }
          this.editor.viewSelect(s.id, m);
        } else s.kind === "canvas" && t.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const o = s.kind === "port" && s.dir === "in" ? `p:${s.id}.${s.port}` : s.kind === "junction" || s.kind === "busgrip" ? `j:${s.net}` : s.kind === "lanegrip" ? `l:${s.key}` : s.kind === "sidegrip" ? `s:${s.side}:${s.key}` : s.kind === "block" ? `b:${s.id}` : s.kind === "wire" ? `w:${s.key}` : null;
      if (o && t.button === 0) {
        const p = o, u = performance.now();
        if (((h = this.lastPortClick) == null ? void 0 : h.key) === p && u - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.endPress(), s.kind === "port" ? this.editor.toggleNegation(s.id, s.port) : s.kind === "junction" || s.kind === "busgrip" ? this.editor.resetBus(s.net) : s.kind === "lanegrip" ? this.editor.resetLane(s.key) : s.kind === "sidegrip" ? this.editor.resetSide(s.key, s.side) : s.kind === "block" ? this.requestEdit(s.id) : s.kind === "wire" && this.editor.deleteWire(s.key);
          return;
        }
        this.lastPortClick = { key: p, t: u };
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
        if (s.touch && !ho(s.start, e)) return;
        s.moved = ho(s.start, e, 3), s.moved && clearTimeout(s.timer);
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
      const e = this.targetOf(t), s = e.kind === "block" || e.kind === "port" || e.kind === "refjump" ? e.id : "", i = s && As(((a = (o = this.editor) == null ? void 0 : o.model.block(s)) == null ? void 0 : a.type) ?? "") ? s : "";
      i !== this.hoverJump && (this.hoverJump = i);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new ey(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Ea) || (s = t.dataTransfer) != null && s.types.includes(Ta)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(Ta);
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
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(Ea);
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
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * ht * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !s && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * ht * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !s) {
          const a = t.shiftKey ? 5 : 1, r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(r[0] * a, r[1] * a);
        } else i === "f" && !s ? this.fit(!0) : i === "a" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : i === "u" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
        o && t.preventDefault();
      }
    }, this.memo = null, this.onKeyUp = (t) => {
      t.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    }, this.wireGeo = new Xm();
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
    this.setTicking(!!this.live && this.live.timers.size > 0), t.has("movable") && this.classList.toggle("movable", this.movable), t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((s = this.unsub) == null || s.call(this), this.unsub = (i = this.editor) == null ? void 0 : i.onChange(() => this.schedule()));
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
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), Ch)), this.press = o;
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
    const a = o.kind === "block" && As(((p = i.model.block(o.id)) == null ? void 0 : p.type) ?? ""), r = o.kind === "block" ? { kind: "block", selected: i.selection.has(o.id), jump: a, blinds: ((u = i.model.block(o.id)) == null ? void 0 : u.type) === "BLINDS" } : o.kind === "wire" ? { kind: "wire" } : o.kind === "port" ? { kind: "port", dir: o.dir, bool: o.dir === "out" || Ge(i.model, ...this.real(o), "in") === "BOOL" } : o.kind === "canvas" ? { kind: "canvas" } : null;
    if (!r) return !1;
    const c = Ig(r, i.selection.size, !!this.memo), d = Math.max(8, Math.min(e.x, this.clientWidth - 216)), h = Math.max(8, Math.min(e.y, this.clientHeight - c.length * 42 - 16));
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
    const s = this.editor, i = Ff(s.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        s.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      if (i.type === "TEXT" || i.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: vt(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = Wt(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && At(s, Q(e.model.catalog, s)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((h = s.neg) != null && h.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(Rg() ? 16 : 11, 10 * o)}px`;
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
  fitNow() {
    var s;
    const t = this.getBoundingClientRect();
    if (t.width < 50 || t.height < 50) return;
    const e = (s = this.editor) == null ? void 0 : s.fit(t.width, t.height, this.fitWhole ? 0 : kg(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, d;
    const s = this.editor.model.block(t), i = s && ((r = Q(this.editor.model.catalog, s)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((d = this.live) == null ? void 0 : d.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : qs(o, i);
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
      const { w: i } = Kt(Q(t.model.catalog, e), e.params), o = l("MANUAL");
      return R`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = Bl(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, s = e && t.model.block(e.id), i = s && Q(t.model.catalog, s), o = i && At(s, i).find((f) => f.dir === "out" && f.name === e.port), a = i == null ? void 0 : i.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = Ym([...t.model.catalog.values()], a, this.qaText), d = Math.min(this.qaIndex, c.length - 1), h = (f) => {
      var x;
      f && (t.addAfter(f.type), t.quickAdd ? (x = this.renderRoot.querySelector(".quick-add input")) == null || x.focus() : this.focus());
    }, p = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), m = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), v = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return y`<div class="quick-add" style="left:${m}px;top:${v}px" @pointerdown=${(f) => f.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(f) => {
      this.qaText = f.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && p()}
        @keydown=${(f) => {
      if (f.stopPropagation(), f.key === "Escape") p();
      else if (f.key === "Enter") h(c[d]);
      else if (f.key === "ArrowDown") this.qaIndex = Math.min(d + 1, c.length - 1);
      else if (f.key === "ArrowUp") this.qaIndex = Math.max(d - 1, 0);
      else return;
      f.preventDefault();
    }} />
      ${c.length ? c.map((f, x) => y`<div class="qa-item ${x === d ? "sel" : ""}" @pointerdown=${(g) => g.preventDefault()}
              @click=${() => h(f)} @pointerenter=${() => this.qaIndex = x}>
              <b style="background:${f.color}">${Yd(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : y`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var u, m, v;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && At(s, Q(e.model.catalog, s)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), r = (m = s.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && co(s.type), d = c ? l("Set") : l("Force"), h = `${t.id}.${t.port} = ${qs((v = this.live) == null ? void 0 : v.value(t.id, t.port), t.type)}`, p = () => {
      const f = Bl(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return y`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${h}</span>
      ${t.type === "BOOL" ? y`<button class="f" title=${c ? l("Set the input to 1 (true)") : l("Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${c ? l("Set the input to 0 (false)") : l("Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : y`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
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
    const e = this.editor, s = new Map(e.blocks.map((o) => [o.id, o])), i = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return R`${e.shownBlocks.map((o) => {
      const a = Q(e.model.catalog, o);
      if (!a) return "";
      const { w: r, h: c } = Kt(a, o.params), d = t.blockStatus(o.id), p = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : d === "invalid" || d === "error" ? d : "", u = t.errors.get(o.id), m = u ? kh(le(u), 60) : "", v = p === "forced" ? l("Output forced") : p === "invalid" ? l("Invalid: input or output without a valid value") : p === "error" ? u ? le(u) : l("Error in block") : "";
      return R`<g class="live">
        ${p ? R`<rect class="bstat ${p}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${v}</title></rect>` : ""}
        ${u ? R`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${le(u)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${o.type === Ma ? this.renderBlindWhys(o, t, u ? 17 : 0) : ""}
        ${At(o, a).filter((f) => f.dir === "out").map((f) => {
        const x = a.outputs[f.name], g = t.value(o.id, f.name), b = t.forced(o.id, f.name), $ = t.hand(o.id, f.name), O = `${b ? "F " : $ ? "H " : ""}${qs(g, x)}`, w = O.length * 5.8 + 8, S = `${x} ${x === "BOOL" ? Ei(g) : ""} ${g == null ? "invalid" : ""} ${b ? "forced" : $ ? "hand" : ""}`;
        return R`<g class="live-val ${S}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${O}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, t, i) : ""}
        ${Ms(o.type) ? this.renderColorLive(o, a, t, Ms(o.type)) : ""}
        ${At(o, a).filter((f) => f.dir === "in").map((f) => {
        var k;
        const x = i.get(`${o.id}.${f.name}`);
        if (!x) return "";
        const g = a.inputs[f.name] ?? "REAL";
        let b = t.value(x[0], x[1]);
        g === "BOOL" && ((k = o.neg) != null && k.includes(f.name)) && typeof b == "boolean" && (b = !b);
        const $ = qs(b, g), O = $.length * 5.8 + 8, w = s.get(x[0]), S = w && At(w, Q(e.model.catalog, w)).find((L) => L.dir === "out" && L.name === x[1]);
        if (S && Math.abs(S.y - f.y) < 1 && f.x - S.x < O + 70) return "";
        const P = `in ${g} ${g === "BOOL" ? Ei(b) : ""} ${b == null ? "invalid" : ""}`;
        return R`<g class="live-val ${P}" pointer-events="none">
            <rect x=${f.x - 6 - O} y=${f.y - 17} width=${O} height="13" rx="4"></rect>
            <text x=${f.x - 2 - O} y=${f.y - 7.5}>${$}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  renderBlindWhys(t, e, s) {
    const i = $y(t.params.blinds ?? [{ name: "blind" }], e.value(t.id, "status"));
    return R`${i.map((o, a) => {
      const r = wy(o, i.length > 1), c = t.y - 17 - s - 15 * (i.length - 1 - a);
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
      const { w: r, h: c } = Kt(a, i.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, h = ti(o.left), p = h.length * 5.8 + 20;
      return R`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: ti(o.left), pt: ti(o.pt) })}</title>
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
    const o = Dm((r) => s.value(t.id, r), i), a = _o(o, i);
    return R`<g class="color-live" pointer-events="none">
      ${hh(ch(e), a, "", !a, t.x, t.y, ar(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, i) {
    const o = At(t, e).filter((v) => v.dir === "in" && /^IN\d+$/.test(v.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = My(r, o.length), d = o[c], h = Wa(e), p = t.x + h.x - ws * h.scale / 2, u = t.y + h.y - wn * h.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return R`<g class="sel-live" pointer-events="none">
      <text x=${d.x + 8} y=${d.y + 3.5}>${d.name}</text>
      <circle cx=${d.x} cy=${d.y} r="4"></circle>
      <g transform="translate(${p} ${u}) scale(${h.scale})">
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
    return c.sort((d, h) => Number(d.flow) - Number(h.flow)), R`${Ko(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: h, flow: p }) => {
        const u = i[h], m = e.wireSelection.has(d.key), v = !!d.wire.delay, f = s && d.type === "BOOL" ? Ei(s.value(d.wire.from[0], d.wire.from[1])) : "", x = this.staleWire(d.wire) ? "stale" : "";
        return R`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${m ? "selected" : ""} ${p ? "flow" : ""} ${v ? "delay" : ""} ${f} ${x}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${v ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${a}></path>${o.map(({ l: d, d: h }) => {
      const p = s && d.type === "BOOL" ? Ei(s.value(d.wire.from[0], d.wire.from[1])) : "", u = e.wireSelection.has(d.key);
      return R`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${u ? "selected" : ""} ${r(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${p}" data-bridge=${d.key}><path class="wire bridge" d=${h}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (d) => R`<g class="junction ${d.type ?? ""} ${d.bundle ? "bundle" : ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? Od(t.a, t.b) : [t.a, t.b];
    return R`
      <g class="targets">
        ${t.targets.map(
      (i) => R`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${Ld(s)}></path>`;
  }
  render() {
    var f, x;
    const t = this.editor;
    if (!t) return y``;
    const e = this.pinchFrom ?? t.viewport, s = t.dragOffset, i = t.marquee, o = ht * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), d = t.layout(), h = t.wirePreview, p = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), u = new Map(fd(t.refs, t.model.plan)), m = bm(t.model.plan, [...t.selection.list(), this.hoverJump]);
    for (const [g, b] of ym(t.model.plan)) u.set(g, { label: b.label, ok: b.ok, hot: m.has(g) });
    const v = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(ue(Q(t.model.catalog, g), g.params)).filter((b) => !p.has(`${g.id}.${b}`) && !this.fed.has(`${g.id}.${b}`)));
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
            ${hn([t.model, t.model.version, r, t.sheet, (f = t.frameResize) == null ? void 0 : f.w, (x = t.frameResize) == null ? void 0 : x.h], () => {
      const g = t.frameResize;
      return Ko(
        t.shownBlocks.filter((b) => b.type === St),
        (b) => b.id,
        (b) => ph(b, t.selection.has(b.id), g && g.id === b.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${hn([d, c, r, this.live, this.liveVersion], () => this.renderWires(d))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${hn(
      [t.model, t.model.version, r, t.sheet, t.serverRefs, t.centralLinks, this.hoverJump],
      () => Ko(
        t.shownBlocks.filter((g) => g.type !== St),
        (g) => g.id,
        (g) => Pl(g, t.entryOf(g), t.selection.has(g.id), v(g), u.get(g.id), t.centralLinks[g.id])
      )
    )}
          </g>
          ${hn([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${hn([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${hn([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? R`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => s.ids.has(g.id)).map((g) => Pl(g, t.entryOf(g), !0, v(g)))}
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
      ${this.renderMenu()}
      ${this.tip ? y`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${ft("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${ft("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${ft("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
xr.styles = zt`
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
      .force-pop input, .quick-add input { font-size: 16px; }
      .force-pop button { padding: 8px 12px; }
      .qa-item { padding: 9px 6px; }
      .quick-add { width: min(280px, calc(100% - 16px)); }
    }
  `;
let jt = xr;
Ht([
  z({ attribute: !1 })
], jt.prototype, "editor");
Ht([
  z({ attribute: !1 })
], jt.prototype, "live");
Ht([
  z({ type: Number })
], jt.prototype, "liveVersion");
Ht([
  z({ type: Boolean })
], jt.prototype, "readonly");
Ht([
  z({ type: Boolean })
], jt.prototype, "pick");
Ht([
  z({ type: Boolean })
], jt.prototype, "sim");
Ht([
  z({ attribute: !1 })
], jt.prototype, "fed");
Ht([
  z({ type: Boolean })
], jt.prototype, "locked");
Ht([
  z({ type: Boolean })
], jt.prototype, "movable");
Ht([
  D()
], jt.prototype, "qaText");
Ht([
  D()
], jt.prototype, "qaIndex");
Ht([
  D()
], jt.prototype, "forceEdit");
Ht([
  D()
], jt.prototype, "menu");
Ht([
  D()
], jt.prototype, "tip");
Ht([
  D()
], jt.prototype, "marqueeNext");
Ht([
  D()
], jt.prototype, "constEdit");
Ht([
  D()
], jt.prototype, "timerTick");
Ht([
  D()
], jt.prototype, "hoverJump");
Rt("yaac-canvas", jt);
const Nh = 60, jg = 60, po = (n) => String(n).padStart(2, "0");
function Re(n) {
  return `${n.getFullYear()}-${po(n.getMonth() + 1)}-${po(n.getDate())}`;
}
function Js(n) {
  return `${po(n.getHours())}:${po(n.getMinutes())}`;
}
function uo(n, t = "00:00") {
  const e = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n), s = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!e || !s) return null;
  const [i, o, a, r, c] = [+e[1], +e[2], +e[3], +s[1], +s[2]], d = new Date(i, o - 1, a, r, c, 0, 0);
  return d.getFullYear() === i && d.getMonth() === o - 1 && d.getDate() === a && r < 24 && c < 60 ? d : null;
}
function pr(n, t) {
  const e = uo(n);
  return e ? (e.setDate(e.getDate() + t), Re(e)) : n;
}
function zg(n, t = Nh) {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + t, 0, 0, 0, 0), s = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, 0, 0, 0);
  return { start: `${Re(s)}T00:00:00`, end: `${Re(e)}T00:00:00` };
}
function Bg(n, t = "") {
  const e = new Date(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours() + 1, 0, 0, 0), s = new Date(e.getTime() + jg * 6e4);
  return { uid: null, summary: t, allDay: !1, startDate: Re(e), startTime: Js(e), endDate: Re(s), endTime: Js(s), description: "" };
}
function Fg(n) {
  if (n.all_day) {
    const s = pr(n.end.slice(0, 10), -1), i = n.start.slice(0, 10);
    return { uid: n.uid, summary: n.summary, allDay: !0, startDate: i, startTime: "00:00", endDate: s < i ? i : s, endTime: "23:59", description: n.description };
  }
  const t = new Date(n.start), e = new Date(n.end);
  return { uid: n.uid, summary: n.summary, allDay: !1, startDate: Re(t), startTime: Js(t), endDate: Re(e), endTime: Js(e), description: n.description };
}
function Ug(n, t) {
  return t === n.allDay ? n : t ? { ...n, allDay: t, startTime: "00:00", endTime: "23:59" } : { ...n, allDay: t, startTime: "08:00", endTime: "09:00", endDate: n.startDate };
}
function Hg(n) {
  const t = [];
  n.summary.trim() || t.push(l("The title is empty."));
  const e = uo(n.startDate, n.allDay ? "00:00" : n.startTime), s = uo(n.endDate, n.allDay ? "00:00" : n.endTime);
  return !e || !s ? t.push(l("Start or end is not a valid date.")) : (n.allDay ? s < e : s <= e) && t.push(l("The end must be after the start.")), t;
}
function Xl(n) {
  const t = n.allDay ? { summary: n.summary.trim(), start: n.startDate, end: pr(n.endDate, 1) } : { summary: n.summary.trim(), start: `${n.startDate}T${n.startTime}:00`, end: `${n.endDate}T${n.endTime}:00` };
  return t.description = n.description, t;
}
function Wg(n, t) {
  return n.recurring ? l("Recurring events are changed in Home Assistant.") : n.uid ? !t.update && !t.delete ? l("This calendar is read-only.") : null : l("This event has no id and cannot be changed.");
}
function qn(n) {
  return n.all_day ? n.start.slice(0, 10) : Re(new Date(n.start));
}
function Vg(n) {
  const t = [...n].sort((s, i) => qn(s) === qn(i) ? Number(i.all_day) - Number(s.all_day) || s.start.localeCompare(i.start) : qn(s).localeCompare(qn(i))), e = [];
  for (const s of t) {
    const i = qn(s), o = e[e.length - 1];
    (o == null ? void 0 : o.day) === i ? o.events.push(s) : e.push({ day: i, events: [s] });
  }
  return e;
}
function Aa(n) {
  const t = uo(n);
  return t ? t.toLocaleDateString(ni() === "de" ? "de-DE" : "en-GB", { weekday: "short", day: "numeric", month: "short" }) : n;
}
function qg(n) {
  if (n.all_day) {
    const i = pr(n.end.slice(0, 10), -1);
    return i > n.start.slice(0, 10) ? l("all day until {day}", { day: Aa(i) }) : l("all day");
  }
  const t = new Date(n.start), e = new Date(n.end), s = Re(t) === Re(e) ? Js(e) : `${Aa(Re(e))} ${Js(e)}`;
  return `${Js(t)}–${s}`;
}
function Kg(n, t = ni()) {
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
    const r = String(o[`label_${t}`] ?? "") || Gg[t][a] || a;
    s.includes(r) || s.push(r);
  }
  return s;
}
const Gg = {
  en: { away: "Away", away_far: "Away (far)", vacation: "Vacation", guests: "Guests" },
  de: { away: "Abwesend", away_far: "Abwesend (weit)", vacation: "Urlaub", guests: "Gäste" }
};
function Xg(n) {
  const t = n == null ? void 0 : n.blocks.find((i) => i.type === "HOUSE_MODE"), e = t == null ? void 0 : t.params.modes;
  return Kg(e ?? [{ id: "away" }, { id: "vacation" }, { id: "guests" }]);
}
const Jg = "/yaac_doc";
function ei(n) {
  return !se(n);
}
function Ph(n, t = ni()) {
  return ei(n) ? `${Jg}/${t}/${encodeURIComponent(n)}` : null;
}
function Lh(n, t = (e, s, i) => window.open(e, s, i)) {
  const e = Ph(n);
  return e ? (t(e, "_blank", "noopener"), !0) : !1;
}
var Yg = Object.defineProperty, Ln = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Yg(t, e, i), i;
};
const Ca = {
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
function Zg(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(Ca)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(Ca[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const Qg = ["math_adv", "templates"];
function tb(n, t) {
  const e = t.trim().toLowerCase(), s = n.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: s.filter((o) => o.builtin).sort(i), own: s.filter((o) => !o.builtin) };
}
function Yo(n, t, e) {
  return !e.trim() && t.has(n);
}
const $r = class $r extends ne {
  constructor() {
    super(...arguments), this.collapsed = new Set(Qg), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
      e.dataTransfer.setData(Ta, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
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
    const t = Zg(this.catalog, this.filter), { templates: e, own: s } = tb(this.snippets, this.filter), i = Yo("templates", this.collapsed, this.filter);
    return y`
      <div class="top"><label class="search">
        ${ft("search", 16)}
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
              <span class="caret ${Yo(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Ca[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(Yo(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => y`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${se(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => se(r.type) && this.emit("yaac-type-open", { id: r.type.slice(Ds.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(Ea, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${Mo(r.type) ? $m(r.type) : Yd(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                  ${ei(r.type) ? y`<button class="doc" title=${l("Documentation of this block (opens a new tab)")} aria-label=${l("Documentation of this block (opens a new tab)")}
                        draggable="false" @click=${(c) => {
          c.stopPropagation(), Lh(r.type);
        }}>?</button>` : ""}
                </div>`
      )}`
    )}
      </div>`;
  }
};
$r.styles = zt`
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
let os = $r;
Ln([
  D()
], os.prototype, "collapsed");
Ln([
  z({ attribute: !1 })
], os.prototype, "catalog");
Ln([
  z({ attribute: !1 })
], os.prototype, "snippets");
Ln([
  D()
], os.prototype, "filter");
Ln([
  z({ type: Boolean, reflect: !0 })
], os.prototype, "closed");
Ln([
  z({ type: Boolean, reflect: !0 })
], os.prototype, "drawer");
Rt("yaac-library", os);
const eb = ["number", "input_number"], sb = [...eb, "climate", "light", "cover"], nb = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], ib = [...nb, "cover"], ob = /* @__PURE__ */ new Set([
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
]), ab = [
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
], rb = ["sensor", "number", "input_number", "counter"], lb = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function cb(n) {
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
function Ih(n, t, e = "") {
  if (n.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : lb).some((i) => cb(s[i]));
}
function db(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !Ih(e, s, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function hb(n, t = "entity_id") {
  var o, a;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = n.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function pb(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return Ih(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? ib : sb).includes(s);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? ab.includes(s) || ob.has(i) : s === "cover" ? "current_position" in (t.attributes ?? {}) || o : rb.includes(s) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function ub(n, t, e = "", s = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const d of Object.keys(n).sort()) {
    const h = n[d];
    if (t && !s && !pb(d, h, t)) continue;
    const p = String(((r = h.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${d} ${p}`.toLowerCase();
    if (o.every((m) => u.includes(m)) && (a.push({ id: d, name: p, state: h.state, unit: String(((c = h.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function fb(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Rs = zt`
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
`, Jl = "yaac-dialog-ghost";
var mb = Object.defineProperty, ur = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && mb(t, e, i), i;
};
class ze extends ne {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Jl) === "1", this.drag = null, this.onHostDown = (t) => {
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
      this.ghost = !this.ghost, localStorage.setItem(Jl, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
ur([
  D()
], ze.prototype, "dx");
ur([
  D()
], ze.prototype, "dy");
ur([
  D()
], ze.prototype, "ghost");
var yb = Object.defineProperty, In = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && yb(t, e, i), i;
};
const wr = class wr extends ne {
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
    return ub(this.states, this.entityRole, t, this.all, 100);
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
wr.styles = zt`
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
let as = wr;
In([
  z()
], as.prototype, "value");
In([
  z({ attribute: !1 })
], as.prototype, "states");
In([
  z({ attribute: !1 })
], as.prototype, "entityRole");
In([
  D()
], as.prototype, "open");
In([
  D()
], as.prototype, "all");
In([
  D()
], as.prototype, "active");
Rt("yaac-entity-picker", as);
function gb(n, t, e) {
  const s = [...new Set(n.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return s;
  const o = [], a = [];
  for (const r of s) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var bb = Object.defineProperty, Dn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && bb(t, e, i), i;
};
const kr = class kr extends ne {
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
    return gb(this.options, this.value, this.typed);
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
kr.styles = zt`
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
let rs = kr;
Dn([
  z()
], rs.prototype, "value");
Dn([
  z({ attribute: !1 })
], rs.prototype, "options");
Dn([
  z()
], rs.prototype, "placeholder");
Dn([
  z()
], rs.prototype, "inputClass");
Dn([
  D()
], rs.prototype, "open");
Dn([
  D()
], rs.prototype, "active");
Rt("yaac-combo", rs);
var vb = Object.defineProperty, fr = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && vb(t, e, i), i;
};
const Ve = 460, Ze = 230, _e = 44, fs = 12, Fs = 10, Us = 26, Mr = class Mr extends ne {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return y`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = wm(t, this.live), s = (u) => _e + (u - e.xmin) / (e.xmax - e.xmin) * (Ve - _e - fs), i = (u) => Fs + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (Ze - Fs - Us), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${s(u)},${i(Wi(t, u))}`).join(" "), r = (u) => qs(u, "REAL"), c = (u, m, v) => {
      const f = v.length * 6.2 + 10, x = Math.min(Math.max(u + 8, _e), Ve - fs - f), g = Math.max(m - 22, Fs);
      return R`<g class="lbl"><rect x=${x} y=${g} width=${f} height="17" rx="5"></rect><text x=${x + 5} y=${g + 12.5}>${v}</text></g>`;
    }, d = this.hoverX, h = d === null ? null : Wi(t, d), p = this.live === void 0 ? null : Wi(t, this.live);
    return y`<svg viewBox="0 0 ${Ve} ${Ze}"
      @pointermove=${(u) => {
      const m = u.currentTarget.getBoundingClientRect(), v = (u.clientX - m.left) / m.width * Ve;
      this.hoverX = v < _e || v > Ve - fs ? null : e.xmin + (v - _e) / (Ve - _e - fs) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${li(e.xmin, e.xmax, 6).map((u) => R`<line class="grid" x1=${s(u)} x2=${s(u)} y1=${Fs} y2=${Ze - Us}></line>
        <text class="tick" x=${s(u)} y=${Ze - Us + 14} text-anchor="middle">${r(u)}</text>`)}
      ${li(e.ymin, e.ymax, 5).map((u) => R`<line class="grid" x1=${_e} x2=${Ve - fs} y1=${i(u)} y2=${i(u)}></line>
        <text class="tick" x=${_e - 5} y=${i(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${_e} x2=${Ve - fs} y1=${Ze - Us} y2=${Ze - Us}></line>
      <line class="axis" x1=${_e} x2=${_e} y1=${Fs} y2=${Ze - Us}></line>
      <text class="tick" x=${Ve - fs} y=${Ze - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Fs + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? R`<circle class="live" cx=${s(this.live)} cy=${i(p)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(s(this.live), i(p), `IN ${r(this.live)} → ${r(p)}`) : ""}` : ""}
      ${d !== null && h !== null ? R`<line class="cross" x1=${s(d)} x2=${s(d)} y1=${Fs} y2=${Ze - Us}></line>
            <line class="cross" x1=${_e} x2=${Ve - fs} y1=${i(h)} y2=${i(h)}></line>
            <circle class="hit" cx=${s(d)} cy=${i(h)} r="3.5"></circle>
            ${c(s(d), i(h), `${r(d)} → ${r(h)}`)}` : ""}
    </svg>`;
  }
};
Mr.styles = zt`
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
let Tn = Mr;
fr([
  z({ attribute: !1 })
], Tn.prototype, "cfg");
fr([
  z({ attribute: !1 })
], Tn.prototype, "live");
fr([
  D()
], Tn.prototype, "hoverX");
Rt("yaac-scale-chart", Tn);
var xb = Object.defineProperty, yi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && xb(t, e, i), i;
};
const dt = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, Sr = class Sr extends ne {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.snap = !0, this.drag = null;
  }
  emit(t) {
    const e = nh(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  rows() {
    return nr(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const s = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - s.left) / s.width * dt.w, sy: (t.clientY - s.top) / s.height * dt.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? Sl(t, this.outside === "extrapolate", this.live);
  }
  onDown(t, e, s) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    Ws(i).unsorted && this.emit(Vs(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.drag = { i: e, view: s };
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), s = Ws(e).points;
    if (!s) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = El(s, this.drag.i, Ol(a, dt, i, o), Oi(a), this.snap);
    this.emit(Tl(e, this.drag.i, r));
  }
  onUp() {
    this.drag = null;
  }
  /** Double click on the plot: new point there (on the snap raster). */
  onDbl(t, e) {
    if (t.target.closest(".pt")) return;
    const { sx: s, sy: i } = this.local(t);
    if (s < dt.left || s > dt.w - dt.right || i < dt.top || i > dt.h - dt.bottom) return;
    const o = Ol(e, dt, s, i), a = Oi(e), r = this.snap ? 1 : 0.01, c = Sm(this.rows(), { x: xs(o.x, a.x * r), y: xs(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, s, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.emit(Al(Vs(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = Oi(i), c = t.shiftKey ? 5 : 1, d = { x: s[e].x + a[0] * r.x * c, y: s[e].y + a[1] * r.y * c };
    this.emit(Tl(Vs(this.rows()), e, El(s, e, d, r, !0)));
  }
  renderPlot(t) {
    const e = this.view(t), s = this.outside === "extrapolate", i = (v) => km(e, dt, v), o = (v) => qs(v, "REAL"), a = (v) => i({ x: v, y: di(t, v, s) }), r = (v) => v.map((f) => `${f.x},${f.y}`).join(" "), c = t[0], d = t[t.length - 1], h = (v, f, x) => {
      const g = x.length * 6.2 + 10, b = Math.min(Math.max(v + 8, dt.left), dt.w - dt.right - g), $ = Math.max(f - 24, dt.top);
      return R`<g class="lbl" pointer-events="none"><rect x=${b} y=${$} width=${g} height="17" rx="5"></rect><text x=${b + 5} y=${$ + 12.5}>${x}</text></g>`;
    }, p = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, u = p === null ? null : di(t, p, s), m = this.drag;
    return y`<svg viewBox="0 0 ${dt.w} ${dt.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(v) => this.onMove(v)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(v) => this.onDbl(v, e)}>
      ${li(e.xmin, e.xmax, 6).map((v) => {
      const f = i({ x: v, y: e.ymin });
      return R`<line class="grid" x1=${f.x} x2=${f.x} y1=${dt.top} y2=${dt.h - dt.bottom}></line>
          <text class="tick" x=${f.x} y=${dt.h - dt.bottom + 14} text-anchor="middle">${o(v)}</text>`;
    })}
      ${li(e.ymin, e.ymax, 5).map((v) => {
      const f = i({ x: e.xmin, y: v });
      return R`<line class="grid" x1=${dt.left} x2=${dt.w - dt.right} y1=${f.y} y2=${f.y}></line>
          <text class="tick" x=${dt.left - 5} y=${f.y + 3.5} text-anchor="end">${o(v)}</text>`;
    })}
      <line class="axis" x1=${dt.left} x2=${dt.w - dt.right} y1=${dt.h - dt.bottom} y2=${dt.h - dt.bottom}></line>
      <line class="axis" x1=${dt.left} x2=${dt.left} y1=${dt.top} y2=${dt.h - dt.bottom}></line>
      <text class="tick" x=${dt.w - dt.right - 2} y=${dt.h - dt.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${dt.top + 8}>OUT</text>
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(d), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((v, f) => {
      const x = i(v);
      return R`<g class="pt ${(m == null ? void 0 : m.i) === f ? "on" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: f + 1 })}
            aria-valuetext=${`${o(v.x)} → ${o(v.y)}`}
            @pointerdown=${(g) => this.onDown(g, f, e)} @keydown=${(g) => this.onKey(g, f, t, e)}>
          <circle class="hit" cx=${x.x} cy=${x.y} r="13"></circle>
          <circle class="dot" cx=${x.x} cy=${x.y} r="4.5"></circle>
          <title>${o(v.x)} → ${o(v.y)}</title></g>`;
    })}
      ${p !== null && u !== null ? R`<circle class="live" cx=${a(p).x} cy=${a(p).y} r="5.5" pointer-events="none"></circle>
            ${m ? "" : h(a(p).x, a(p).y, `IN ${o(p)} → ${o(u)}`)}` : ""}
      ${m && t[m.i] ? h(i(t[m.i]).x, i(t[m.i]).y, `${o(t[m.i].x)} → ${o(t[m.i].y)}`) : ""}
    </svg>`;
  }
  renderTable(t, e) {
    const s = (a, r, c) => this.emit(t.map((d, h) => h === a ? { ...d, [r]: c } : d)), i = (a, r) => {
      const c = e.get(a) === r || e.get(a) === "dup" && r === "x";
      return y`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label=${`${r} ${a + 1}`} .value=${t[a][r]}
        @input=${(d) => s(a, r, d.target.value)}
        @change=${() => this.emit(Vs(this.rows()))} />`;
    }, o = Mm(t, this.stepsFor(t));
    return y`<div class="table">
      <div class="head"><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (a, r) => y`<div class="prow">
            <span class="n">${r + 1}</span>${i(r, "x")}${i(r, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= ao}
              @click=${() => this.emit(Al(t, r))}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!o} @click=${() => o && this.emit(o)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${ci}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(a) => this.snap = a.target.checked} />${l("Snap")}</label>
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = Ws(t).points;
    return e ? Oi(Sl(e, this.outside === "extrapolate")) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = Ws(t);
    return y`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : y`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? y`<div class="err">${e.error}</div>` : E}`;
  }
};
Sr.styles = zt`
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
let Ns = Sr;
yi([
  z()
], Ns.prototype, "value");
yi([
  z()
], Ns.prototype, "outside");
yi([
  z({ attribute: !1 })
], Ns.prototype, "live");
yi([
  D()
], Ns.prototype, "snap");
yi([
  D()
], Ns.prototype, "drag");
Rt("yaac-curve-editor", Ns);
var $b = Object.defineProperty, Rn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && $b(t, e, i), i;
};
const _r = class _r extends ne {
  constructor() {
    super(...arguments), this.blinds = "", this.texts = "", this.profiles = "", this.drafts = {};
  }
  rows() {
    const t = ro(this.blinds);
    if (!t.ok) return null;
    if (t.rows.length || this.blinds.trim()) return t.rows;
    const e = ro(JSON.stringify(this.fallback ?? []));
    return e.ok ? e.rows : [];
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent("change", { detail: { key: t, value: JSON.stringify(e) }, bubbles: !0, composed: !0 }));
  }
  putBlinds(t) {
    this.emit("blinds", ny(t));
  }
  putTexts(t) {
    this.emit("texts", by(t));
  }
  onOverride(t, e, s) {
    const i = cy(s), o = { ...this.drafts };
    i.ok ? (delete o[e], this.drafts = o, this.putBlinds(Wn(t, e, { override: i.value }))) : (o[e] = s, this.drafts = o);
  }
  renderBlinds(t) {
    const e = iy(t), s = yh(t), i = (o) => o.target.value;
    return y`<div class="grid">
        <span></span><span class="head">${l("Name")}</span><span class="head">${l("Window")}</span><span class="head">${l("Door")}</span><span class="head" title=${l("Fills the own settings with the values of a window type")}>${l("Window type")}</span><span class="head">${l("Own settings (JSON)")}</span><span></span>
        ${t.map((o, a) => {
      const r = this.drafts[a], c = Number.isInteger(o.window) && o.window >= 0;
      return y`<span class="n">${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e.has(a) ? "bad" : ""} .value=${o.name} aria-label=${l("Name")}
              @change=${(d) => this.putBlinds(Wn(t, a, { name: i(d).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "" : "bad"} .value=${String(o.window)} aria-label=${l("Window")}
              title=${l("Window number in the facade block, 0 = no glass geometry")}
              @change=${(d) => {
        const h = dy(i(d));
        this.putBlinds(Wn(t, a, { window: Number.isNaN(h) ? -1 : h }));
      }} />
            <input type="checkbox" .checked=${o.door} aria-label=${l("Door")} title=${l("The door input blocks this blind")}
              @change=${(d) => this.putBlinds(Wn(t, a, { door: d.target.checked }))} />
            <select aria-label=${l("Window type")} title=${l("Fills the own settings with the values of a window type")}
              @change=${(d) => {
        const h = d.target.value;
        h && this.putBlinds(Wn(t, a, { override: ly(o, this.schema, h).override }));
      }}>
              <option value="" ?selected=${Il(o, this.schema) === ""}>${l("Choose…")}</option>
              ${gh(this.schema).map(({ name: d, title: h }) => y`<option value=${d} ?selected=${Il(o, this.schema) === d}>${h}</option>`)}
            </select>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class=${r !== void 0 ? "bad" : ""} placeholder='{"pos_shade": 20}'
              .value=${r ?? (o.override ? JSON.stringify(o.override) : "")} aria-label=${l("Own settings (JSON)")}
              @input=${(d) => this.onOverride(t, a, i(d))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putBlinds(Ll(t, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === t.length - 1} @click=${() => this.putBlinds(Ll(t, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} ?disabled=${t.length <= 1} @click=${() => this.putBlinds(ay(t, a))}>✕</button>
            </span>`;
    })}
      </div>
      ${Object.keys(this.drafts).length ? y`<div class="err">${l("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : E}
      ${s.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${t.length >= ui} @click=${() => this.putBlinds(oy(t))}>+ ${l("Blind")}</button>
        <span>${t.length} / ${ui}</span></div>`;
  }
  putProfiles(t) {
    this.emit("profiles", hy(t));
  }
  renderSetting(t, e, s) {
    var h, p;
    const i = t[e], o = i.set[s], a = (h = this.schema) == null ? void 0 : h.fields[s], r = vh(this.schema, s, o) !== void 0, c = (u) => this.putProfiles(Vn(t, e, { set: yy(i, s, u).set })), d = typeof (a == null ? void 0 : a.default) == "boolean" ? y`<input type="checkbox" .checked=${o === !0} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.checked })} />` : (p = a == null ? void 0 : a.options) != null && p.length ? y`<select class=${r ? "bad" : ""} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.value })}>
              ${a.options.map((u) => y`<option value=${u} ?selected=${u === o}>${u}</option>`)}
            </select>` : y`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""} .value=${o === null ? "" : String(o)} aria-label=${l("Value")}
              title=${(a == null ? void 0 : a.unit) ?? ""}
              @change=${(u) => {
      const m = gy(this.schema, s, u.target.value);
      m.ok && c({ value: m.value });
    }} />`;
    return y`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${a || !this.schema ? "" : "bad"} .value=${s} aria-label=${l("Setting")}
        @change=${(u) => c({ key: u.target.value.trim() })} />
      ${d}
      <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Vn(t, e, my(i, s)))}>✕</button>
    </div>`;
  }
  renderProfiles() {
    var i;
    const t = bh(this.profiles);
    if (!t.ok) return y`<div class="err">${l("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const e = t.rows, s = xh(e, this.schema);
    return y`${e.length ? E : y`<div class="none">${l("No profiles: only the base settings apply.")}</div>`}
      ${e.map(
      (o, a) => y`<div class="prof">
          <div class="phead">
            <span class="n" title=${l("Profile index (input profile)")}>${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${o.name} aria-label=${l("Name")}
              @change=${(r) => this.putProfiles(Vn(e, a, { name: r.target.value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(o.max_h)} aria-label=${l("Max. hours")}
              title=${l("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(r) => this.putProfiles(Vn(e, a, { max_h: Number(r.target.value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putProfiles(Rl(e, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === e.length - 1} @click=${() => this.putProfiles(Rl(e, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(uy(e, a))}>✕</button>
            </span>
          </div>
          ${Object.keys(o.set).map((r) => this.renderSetting(e, a, r))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(Vn(e, a, fy(o, this.schema)))}>+ ${l("Setting")}</button></div>
        </div>`
    )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(((i = this.schema) == null ? void 0 : i.fields) ?? {}).map((o) => y`<option value=${o}></option>`)}</datalist>
      ${s.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${e.length >= fi} @click=${() => this.putProfiles(py(e))}>+ ${l("Profile")}</button>
        <span>${e.length} / ${fi}</span></div>`;
  }
  renderTexts() {
    const t = $h(this.texts);
    if (!t.ok) return y`<div class="none">${l("The texts are not valid; fix them in the field below.")}</div>`;
    const e = t.rows, s = wh(e);
    return y`${e.length ? E : y`<div class="none">${l("No own texts: the built-in texts of the language are used.")}</div>`}
      ${e.map(
      (i, o) => y`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${lo.includes(i.key) ? "" : "bad"} .value=${i.key}
            @change=${(a) => this.putTexts(jl(e, o, { key: a.target.value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${i.value} placeholder=${l("Text (placeholders in curly braces are filled in)")}
            @change=${(a) => this.putTexts(jl(e, o, { value: a.target.value }))} />
          <button type="button" title=${l("Delete row")} @click=${() => this.putTexts(xy(e, o))}>✕</button>
        </div>`
    )}
      <datalist id="yaac-blind-text-keys">${lo.map((i) => y`<option value=${i}></option>`)}</datalist>
      ${s.map((i) => y`<div class="err">${i}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(vy(e))}>+ ${l("Text")}</button></div>`;
  }
  render() {
    const t = this.rows();
    return y`${t ? this.renderBlinds(t) : y`<div class="err">${l("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${l("Profiles")}</h4>${this.renderProfiles()}
      <h4>${l("Own texts")}</h4>${this.renderTexts()}`;
  }
};
_r.styles = zt`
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
let ls = _r;
Rn([
  z()
], ls.prototype, "blinds");
Rn([
  z()
], ls.prototype, "texts");
Rn([
  z()
], ls.prototype, "profiles");
Rn([
  z({ attribute: !1 })
], ls.prototype, "schema");
Rn([
  z({ attribute: !1 })
], ls.prototype, "fallback");
Rn([
  D()
], ls.prototype, "drafts");
Rt("yaac-blinds-editor", ls);
var wb = Object.defineProperty, Be = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && wb(t, e, i), i;
};
const Or = class Or extends ne {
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
        const t = zg(/* @__PURE__ */ new Date()), e = await this.api.calendarEvents(this.entityId, t.start, t.end);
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
    if (!t || !this.api || (this.problems = Hg(t), this.problems.length)) return;
    this.saving = !0;
    const e = this.api, s = await this.run(() => t.uid ? e.calendarUpdate(this.entityId, t.uid, Xl(t)) : e.calendarCreate(this.entityId, Xl(t)));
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
        <span class="grow">${l("Next {n} days", { n: Nh })}</span>
        <button type="button" @click=${() => void this.reload()} ?disabled=${this.loading}>${l("Refresh")}</button>
        <button type="button" class="primary" ?disabled=${!this.features.create || this.form !== null} title=${this.features.create ? "" : l("This calendar cannot create events.")}
          @click=${() => {
      this.form = Bg(/* @__PURE__ */ new Date()), this.problems = [];
    }}>${l("Add event")}</button>
      </div>
      ${this.error ? y`<div class="err">${this.error}</div>` : E}
      ${this.renderList()} ${this.form ? this.renderForm(this.form) : E}` : y`<div class="muted">${l("Choose a calendar first.")}</div>`;
  }
  renderList() {
    return this.loading && !this.events.length ? y`<div class="muted">${l("Loading…")}</div>` : this.events.length ? y`<div class="list">
      ${Vg(this.events).map(
      (t) => y`<div class="day">${Aa(t.day)}</div>
          ${t.events.map((e) => this.renderEvent(e))}`
    )}
    </div>` : y`<div class="muted">${this.error ? "" : l("No events in this period.")}</div>`;
  }
  renderEvent(t) {
    const e = Wg(t, this.features), s = e === null && this.features.update, i = e === null && this.features.delete;
    return y`<div class="ev">
      <span class="span">${qg(t)}</span>
      <span class="title" title=${t.description || t.summary}>${t.summary}</span>
      ${e ? y`<span class="ro">${e}</span>` : E}
      ${this.deleting === t.uid && t.uid ? y`<button type="button" class="danger" @click=${() => void this.removeEvent(t)}>${l("Delete?")}</button>
            <button type="button" @click=${() => this.deleting = null}>${l("Cancel")}</button>` : y`<button type="button" ?disabled=${!s} @click=${() => {
      this.form = Fg(t), this.problems = [];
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
      this.form = Ug(t, e.target.checked);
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
Or.styles = zt`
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
let he = Or;
Be([
  z()
], he.prototype, "entityId");
Be([
  z({ attribute: !1 })
], he.prototype, "api");
Be([
  z({ attribute: !1 })
], he.prototype, "quick");
Be([
  D()
], he.prototype, "events");
Be([
  D()
], he.prototype, "features");
Be([
  D()
], he.prototype, "loading");
Be([
  D()
], he.prototype, "error");
Be([
  D()
], he.prototype, "form");
Be([
  D()
], he.prototype, "problems");
Be([
  D()
], he.prototype, "saving");
Be([
  D()
], he.prototype, "deleting");
Rt("yaac-calendar-editor", he);
var kb = Object.defineProperty, Je = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && kb(t, e, i), i;
};
const Er = class Er extends ne {
  constructor() {
    super(...arguments), this.value = "", this.domain = "shading", this.planId = "", this.blockId = "", this.cands = [], this.error = "", this.loading = !1, this.filter = { ...Ep }, this.sort = { key: "room", desc: !1 }, this.initial = "";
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
    this.dispatchEvent(new CustomEvent("change", { detail: { value: Np(t) }, bubbles: !0, composed: !0 }));
  }
  head(t, e) {
    const s = this.sort.key === t;
    return y`<th @click=${() => this.sort = { key: t, desc: s ? !this.sort.desc : !1 }} title=${l("Sort by this column")}>${e}${s ? this.sort.desc ? " ▼" : " ▲" : ""}</th>`;
  }
  render() {
    const t = Vr(this.value);
    if (t === null) return y`<div class="err">${l("The targets are not a valid list; fix them in the field below.")}</div>`;
    const e = Pp(this.cands, t), s = Ip(Lp(e, this.filter), this.sort.key, this.sort.desc), i = new Set(t.map(de)), o = Tp[this.domain] ?? [], a = Dp(e, i, o), r = e.filter((h) => h.missing).length, c = Bp(Vr(this.initial) ?? [], t), d = Fp(e);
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
          ${o.map((h) => y`<option value=${h} ?selected=${this.filter.feature === h}>${ki(h)}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${this.filter.onlyFree} @change=${(h) => this.filter = { ...this.filter, onlyFree: h.target.checked }} />${l("Not linked yet")}</label>
        <label><input type="checkbox" .checked=${this.filter.onlyRunning} @change=${(h) => this.filter = { ...this.filter, onlyRunning: h.target.checked }} />${l("Running plans only")}</label>
      </div>
      <div class="bar">
        <button type="button" @click=${() => this.emit(Kr(t, s, !0))}>${l("All")}</button>
        <button type="button" @click=${() => this.emit(Kr(t, s, !1))}>${l("None")}</button>
        <button type="button" @click=${() => this.emit(jp(t, s))}>${l("Invert")}</button>
        ${r ? y`<button type="button" @click=${() => this.emit(zp(t, e))}>${l("Remove missing links")}</button>` : E}
        <button type="button" @click=${() => void this.reload()}>${l("Reload")}</button>
        <span class="muted">${this.loading ? l("Loading…") : l("{n} of {total} selected", { n: i.size, total: e.filter((h) => !h.missing).length })}</span>
      </div>
      <div class="cov" title=${l("How many of the selected blocks support each function")}>
        ${a.map((h) => y`<span class=${h.total === 0 ? "" : h.have === 0 ? "none" : h.have < h.total ? "part" : ""}>${ki(h.feature)} ${h.have}/${h.total}</span>`)}
      </div>
      ${this.error ? y`<div class="err">${this.error}</div>` : E}
      <div class="wrap"><table>
        <thead><tr><th></th>${this.head("name", l("Name"))}${this.head("room", l("Room"))}${this.head("plan", l("Plan"))}${this.head("sheet", l("Sheet"))}${this.head("type", l("Type"))}<th>${l("Functions")}</th>${this.head("state", l("Status"))}<th>${l("Also in")}</th></tr></thead>
        <tbody>
          ${s.map(
      (h) => y`<tr class=${h.missing ? "missing" : h.state === "ok" ? "" : "off"}>
              <td><input type="checkbox" .checked=${i.has(h.key)} ?disabled=${h.missing} @change=${() => this.emit(Rp(t, h))} /></td>
              <td title=${h.key}>${h.name}</td><td>${h.missing ? "" : Fa(h)}</td><td>${h.missing ? h.plan : h.plan_name}</td><td>${h.sheet_name}</td><td>${h.type}</td>
              <td><span class="feat">${h.features.map((p) => y`<b title=${ki(p)}>${ki(p).slice(0, 3)}</b>`)}</span></td>
              <td class="state ${h.state}">${Cp(h.state)}</td>
              <td class="muted">${h.also_in.map((p) => p.name).join(", ")}</td>
            </tr>`
    )}
          ${s.length ? E : y`<tr><td colspan="9" class="muted">${this.loading ? l("Loading…") : l("No compatible blocks found.")}</td></tr>`}
        </tbody>
      </table></div>
      ${c.added.length || c.removed.length ? y`<div class="sum">${l("Not saved yet: {added} added, {removed} removed.", { added: c.added.length, removed: c.removed.length })}</div>` : E}`;
  }
};
Er.styles = zt`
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
    td { padding: 3px 6px; border-top: 1px solid var(--yaac-border); vertical-align: middle; }
    tr.missing td { background: color-mix(in srgb, var(--yaac-error) 14%, transparent); }
    tr.off td.state { color: var(--yaac-muted); }
    td.state.error, td.state.missing { color: var(--yaac-error); }
    .feat { display: inline-flex; gap: 2px; flex-wrap: wrap; }
    .feat b { font-size: 10px; font-weight: 600; padding: 0 4px; border-radius: 8px; background: var(--yaac-surface-2); }
    .muted { color: var(--yaac-muted); }
    .err { color: var(--yaac-error); font-size: 12px; margin: 4px 0; }
    .sum { font-size: 12px; color: var(--yaac-muted); margin-top: 6px; }
  `;
let ve = Er;
Je([
  z()
], ve.prototype, "value");
Je([
  z()
], ve.prototype, "domain");
Je([
  z()
], ve.prototype, "planId");
Je([
  z()
], ve.prototype, "blockId");
Je([
  z({ attribute: !1 })
], ve.prototype, "load");
Je([
  D()
], ve.prototype, "cands");
Je([
  D()
], ve.prototype, "error");
Je([
  D()
], ve.prototype, "loading");
Je([
  D()
], ve.prototype, "filter");
Je([
  D()
], ve.prototype, "sort");
Rt("yaac-central-targets", ve);
const Mb = "LIGHT_SCENE_MGR", Dh = ["base", "auto", "manual", "time"], Rh = ["present", "sleep", "guests", "away", "vacation"], jh = { manual: 50, auto: 20, time: 10 }, Sb = 1e3, _b = 12e3, zh = 20, Ob = Object.fromEntries(Rh.map((n) => [n, 0])), es = (n) => typeof n == "object" && n !== null && !Array.isArray(n), Vt = (n) => typeof n == "number" && Number.isFinite(n), Ps = (n) => structuredClone(n), Ft = (n) => !!n && Array.isArray(n.curve);
function Eb(n, t) {
  const e = typeof n == "string" ? fo(n) : n, s = typeof t == "string" ? fo(t) : t;
  return e === void 0 || e === "" || typeof n == "string" && !n.trim() ? { scenes: [], auto_scene: Yl(s) } : !Array.isArray(e) || !e.every(es) || s !== void 0 && s !== "" && !es(s) ? null : { scenes: e.map((o) => {
    const a = Ps(o);
    return es(a.lamps) || (a.lamps = {}), a;
  }), auto_scene: Yl(s) };
}
function Yl(n) {
  const t = { ...Ob };
  if (es(n))
    for (const [e, s] of Object.entries(n)) typeof s == "number" && Number.isInteger(s) && (t[e] = s);
  return t;
}
function fo(n) {
  try {
    return n.trim() ? JSON.parse(n) : void 0;
  } catch {
    return null;
  }
}
function Zl(n) {
  return JSON.stringify(n.scenes);
}
function Ql(n) {
  return JSON.stringify(n.auto_scene);
}
function tc(n, t) {
  const e = n.lamps[t];
  return e ? Ft(e) ? "curve" : e.bri === 0 ? "off" : "level" : "none";
}
const Tb = { bri: 60, ct: 2700 }, Ab = [
  { t: 0, bri: 60, ct: 2700 },
  { t: 60, bri: 10, ct: 2e3 }
], Fe = (n, t, e) => {
  const s = Ps(n), i = s.scenes.find((o) => o.id === t);
  return i && e(i), s;
};
function Cb(n, t, e, s) {
  return Fe(n, t, (i) => {
    const o = i.lamps[e];
    if (s === "none")
      delete i.lamps[e];
    else if (s === "off") {
      const a = o && !Ft(o) ? o.down_s : void 0;
      i.lamps[e] = a === void 0 ? { bri: 0 } : { bri: 0, down_s: a };
    } else if (i.kind === "time" || s === "curve")
      i.lamps[e] = Ft(o) ? o : { curve: Ps(Ab) };
    else if (o && !Ft(o) && o.bri > 0)
      i.lamps[e] = o;
    else {
      const a = { ...Ps(Tb) };
      o && !Ft(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s)), i.lamps[e] = a;
    }
  });
}
const To = (n, t) => {
  const e = n.lamps[t];
  return e && !Ft(e) ? e : null;
}, Ao = (n, t, e) => Math.min(e, Math.max(t, n));
function ec(n, t, e, s) {
  return Fe(n, t, (i) => {
    const o = To(i, e);
    o && Vt(s) && (o.bri = Math.round(Ao(s, 0, 100)));
  });
}
function Nb(n) {
  if (!n) return "none";
  const t = Ft(n) ? n.curve[0] ?? {} : n;
  return t.ct !== void 0 ? "ct" : t.hs !== void 0 ? "hs" : !Ft(n) && n.rgb !== void 0 ? "rgb" : "none";
}
function Pb(n, t, e, s) {
  return Fe(n, t, (i) => {
    const o = To(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, s === "ct" ? o.ct = 2700 : s === "hs" ? o.hs = [30, 60] : s === "rgb" && (o.rgb = [255, 255, 255]));
  });
}
function Kn(n, t, e, s) {
  return Fe(n, t, (i) => {
    const o = To(i, e);
    o && (delete o.ct, delete o.hs, delete o.rgb, Object.assign(o, s));
  });
}
function Lb(n, t, e, s, i) {
  return Fe(n, t, (o) => {
    const a = To(o, e);
    a && (i === null || !Number.isFinite(i) ? delete a[s] : a[s] = Math.max(0, i));
  });
}
function Ib(n) {
  return n.curve.map((t) => `${t.t}:${t.bri}`).join("; ");
}
function Db(n, t) {
  const e = [];
  for (const s of t.split(";").map((i) => i.trim()).filter(Boolean)) {
    const i = s.indexOf(":"), o = Number(s.slice(0, i).trim().replace(",", ".")), a = Number(s.slice(i + 1).trim().replace(",", "."));
    if (i < 0 || !Number.isFinite(o) || !Number.isFinite(a)) return n;
    e.push({ t: o, bri: Math.round(Ao(a, 0, 100)) });
  }
  return e.length < 2 || e.length > zh ? n : (e.sort((s, i) => s.t - i.t), e.forEach((s, i) => {
    const o = n.curve.find((a) => a.t === s.t) ?? n.curve[i];
    (o == null ? void 0 : o.ct) !== void 0 ? s.ct = o.ct : (o == null ? void 0 : o.hs) !== void 0 && (s.hs = [...o.hs]);
  }), { curve: e });
}
function Rb(n, t, e, s) {
  return Fe(n, t, (i) => {
    const o = i.lamps[e];
    Ft(o) && (i.lamps[e] = Db(o, s));
  });
}
function jb(n, t, e, s) {
  return Fe(n, t, (i) => {
    const o = i.lamps[e];
    if (Ft(o))
      for (const a of o.curve)
        delete a.ct, delete a.hs, s !== null && Number.isFinite(s) && (a.ct = s);
  });
}
function zb(n) {
  return n.scenes.reduce((t, e) => Vt(e.id) ? Math.max(t, e.id) : t, 0) + 1;
}
function Bb(n, t = "manual", e = "") {
  const s = Ps(n), i = zb(n);
  return s.scenes.push({ id: i, name: e || l("Scene {n}", { n: i }), kind: t, lamps: {} }), s;
}
function Fb(n, t) {
  const e = Ps(n);
  e.scenes = e.scenes.filter((s) => s.id !== t);
  for (const s of Object.keys(e.auto_scene)) e.auto_scene[s] === t && (e.auto_scene[s] = 0);
  return e;
}
function Ub(n, t, e) {
  return Fe(n, t, (s) => {
    s.name = e;
  });
}
function sc(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.scenes.length || s < 0 || s >= n.scenes.length) return n;
  const i = Ps(n);
  return [i.scenes[t], i.scenes[s]] = [i.scenes[s], i.scenes[t]], i;
}
function Hb(n, t, e) {
  const s = Fe(n, t, (i) => {
    const o = i.kind;
    if (i.kind = e, e === "time" && o !== "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (Ft(r)) continue;
        const { bri: c, ct: d, hs: h } = r, p = { t: 0, bri: c };
        d !== void 0 ? p.ct = d : h !== void 0 && (p.hs = h), i.lamps[a] = { curve: [p, { ...p, t: 60 }] };
      }
    else if (e !== "time" && o === "time")
      for (const [a, r] of Object.entries(i.lamps)) {
        if (!Ft(r)) continue;
        const c = r.curve[0] ?? { bri: 60 }, d = { bri: c.bri };
        c.ct !== void 0 ? d.ct = c.ct : c.hs !== void 0 && (d.hs = c.hs), i.lamps[a] = d;
      }
  });
  if (e !== "auto")
    for (const i of Object.keys(s.auto_scene)) s.auto_scene[i] === t && (s.auto_scene[i] = 0);
  return s;
}
function Wb(n, t, e) {
  return Fe(n, t, (s) => {
    e === null || !Number.isFinite(e) || e === jh[s.kind] ? delete s.prio : s.prio = e;
  });
}
function Vb(n, t, e) {
  const s = Ps(n);
  return s.auto_scene[t] = e, s;
}
const qb = (n) => n.scenes.filter((t) => t.kind === "auto");
function Kb(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  n.scenes.forEach((s, i) => {
    const o = l("Scene {n}", { n: i + 1 });
    if (!Number.isInteger(s.id) || s.id < 1 ? t.push(l("{where}: the id must be a whole number >= 1", { where: o })) : e.has(s.id) ? t.push(l("{where}: id {id} is used twice", { where: o, id: s.id })) : e.add(s.id), Dh.includes(s.kind) || t.push(l("{where}: unknown kind", { where: o })), s.prio !== void 0 && !Vt(s.prio) && t.push(l("{where}: the priority must be a number", { where: o })), s.kind !== "base")
      for (const [a, r] of Object.entries(s.lamps)) {
        const c = `${o} / ${a}`;
        Ft(r) ? t.push(...Xb(c, r.curve)) : t.push(...Gb(c, r));
      }
  });
  for (const [s, i] of Object.entries(n.auto_scene)) {
    const o = n.scenes.find((a) => a.id === i);
    (!Number.isInteger(i) || i !== 0 && (!o || o.kind !== "auto")) && t.push(l("House mode {mode}: 0 or an automatic scene", { mode: s }));
  }
  return t;
}
const Bh = (n) => Vt(n) && n >= 0 && n <= 100;
function Gb(n, t) {
  const e = [];
  Bh(t.bri) || e.push(l("{where}: brightness must be 0..100", { where: n })), ["ct", "hs", "rgb"].filter((i) => t[i] !== void 0).length > 1 && e.push(l("{where}: one colour only", { where: n })), t.ct !== void 0 && !(Vt(t.ct) && t.ct >= Sb && t.ct <= _b) && e.push(l("{where}: colour temperature must be 1000..12000 K", { where: n })), t.hs !== void 0 && !(Array.isArray(t.hs) && t.hs.length === 2 && Vt(t.hs[0]) && Vt(t.hs[1]) && t.hs[0] >= 0 && t.hs[0] <= 360 && t.hs[1] >= 0 && t.hs[1] <= 100) && e.push(l("{where}: hue 0..360 and saturation 0..100 expected", { where: n })), t.rgb !== void 0 && !(Array.isArray(t.rgb) && t.rgb.length === 3 && t.rgb.every((i) => Vt(i) && i >= 0 && i <= 255)) && e.push(l("{where}: red, green, blue 0..255 expected", { where: n }));
  for (const i of ["up_s", "down_s"]) t[i] !== void 0 && !(Vt(t[i]) && t[i] >= 0) && e.push(l("{where}: fade times must be >= 0", { where: n }));
  return e;
}
function Xb(n, t) {
  const e = [];
  return (t.length < 2 || t.length > zh) && e.push(l("{where}: a curve needs 2..20 points", { where: n })), t.forEach((s, i) => {
    (!Vt(s.t) || s.t < 0 || i > 0 && Vt(t[i - 1].t) && s.t <= t[i - 1].t) && e.push(l("{where}: curve minutes must rise from 0", { where: n })), Bh(s.bri) || e.push(l("{where}: brightness must be 0..100", { where: n })), s.ct !== void 0 && s.hs !== void 0 && e.push(l("{where}: one colour only", { where: n }));
  }), [...new Set(e)];
}
function Jb(n, t) {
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
function Yb(n, t) {
  const e = [...n];
  for (const s of t.scenes)
    for (const i of Object.keys(s.lamps))
      e.some((o) => o.lamp === i) || e.push({ plan: "", block: "", lamp: i, entity: "", name: i, known: !1 });
  return e;
}
function nc(n) {
  const t = typeof n == "string" ? fo(n) : n;
  if (t === void 0 || t === "") return [];
  if (!Array.isArray(t)) return null;
  const e = [];
  for (const s of t) {
    if (!es(s) || typeof s.plan != "string" || typeof s.block != "string") return null;
    e.push({ plan: s.plan, block: s.block });
  }
  return e;
}
function Zb(n) {
  const t = typeof n == "string" ? fo(n) : n, e = es(t) && es(t.learned) ? t.learned : {}, s = {};
  for (const [i, o] of Object.entries(e))
    if (es(o))
      for (const [a, r] of Object.entries(o)) es(r) && Vt(r.bri) && ((s[i] ?? (s[i] = {}))[a] = r);
  return s;
}
function ic(n, t, e) {
  var s;
  return ((s = n[String(t)]) == null ? void 0 : s[e]) !== void 0;
}
function Zo(n) {
  if (!n) return "";
  if (Ft(n)) return l("Curve, {n} points", { n: n.curve.length });
  const t = `${Math.round(n.bri)} %`;
  return n.ct !== void 0 ? `${t} · ${Math.round(n.ct)} K` : n.hs !== void 0 ? `${t} · ${Math.round(n.hs[0])}°/${Math.round(n.hs[1])} %` : n.rgb !== void 0 ? `${t} · ${Co(n.rgb)}` : t;
}
function Co(n) {
  return "#" + n.map((t) => Math.round(Ao(t, 0, 255)).toString(16).padStart(2, "0")).join("");
}
function oc(n) {
  if (!n) return null;
  const t = Ft(n) ? { ...n.curve[0] ?? { bri: 0 } } : n;
  return t.rgb ? Co(t.rgb) : t.hs ? `hsl(${Math.round(t.hs[0])} ${Math.round(t.hs[1])}% 50%)` : t.ct !== void 0 ? Fh(t.ct) : null;
}
function Fh(n) {
  const t = Ao(n, 1e3, 12e3) / 100, e = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332), s = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755), i = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return Co([e, s, i]);
}
function Qb(n) {
  if (!n || n.state === "unavailable" || n.state === "unknown") return null;
  if (n.state === "off") return { bri: 0 };
  const t = n.attributes ?? {}, e = t.brightness, s = { bri: Vt(e) ? Math.max(1, Math.round(e / 255 * 100)) : 100 }, i = t.color_mode, o = t.color_temp_kelvin, a = t.hs_color, r = t.rgb_color;
  return i === "color_temp" && Vt(o) ? s.ct = Math.round(o) : (i === "hs" || i === "xy") && Array.isArray(a) && a.length === 2 && a.every(Vt) ? s.hs = [Math.round(a[0] * 10) / 10, Math.round(a[1] * 10) / 10] : Array.isArray(r) && r.length === 3 && r.every(Vt) ? s.rgb = [Math.round(r[0]), Math.round(r[1]), Math.round(r[2])] : Vt(o) && (s.ct = Math.round(o)), s;
}
function tv(n, t, e, s) {
  return Fe(n, t, (i) => {
    const o = i.lamps[e], a = {};
    if (o && !Ft(o) && (o.up_s !== void 0 && (a.up_s = o.up_s), o.down_s !== void 0 && (a.down_s = o.down_s)), i.kind === "time") {
      const r = { t: 0, bri: s.bri };
      s.ct !== void 0 ? r.ct = s.ct : s.hs !== void 0 && (r.hs = s.hs), i.lamps[e] = { curve: [r, { ...r, t: 60 }] };
    } else {
      const r = { bri: s.bri };
      s.ct !== void 0 && (r.ct = s.ct), s.hs !== void 0 && (r.hs = s.hs), s.rgb !== void 0 && (r.rgb = s.rgb), i.lamps[e] = { ...r, ...a };
    }
  });
}
var ev = Object.defineProperty, Ye = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && ev(t, e, i), i;
};
const sv = {
  base: () => l("Base (no claim)"),
  auto: () => l("Automatic"),
  manual: () => l("Manual"),
  time: () => l("Time")
}, nv = {
  present: () => l("Present"),
  sleep: () => l("Sleeping"),
  guests: () => l("Guests"),
  away: () => l("Away"),
  vacation: () => l("Vacation")
}, Tr = class Tr extends ne {
  constructor() {
    super(...arguments), this.scenes = "", this.auto = "", this.targets = "", this.states = {}, this.plans = {}, this.error = "", this.sel = null, this.asJson = !1, this.loadedFor = "";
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
    const t = nc(this.targets) ?? [], e = [...new Set(t.map((i) => i.plan))].filter((i) => !(i in this.plans));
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
    return Eb(this.scenes, this.auto);
  }
  emit(t) {
    const e = Zl(t);
    e !== Zl(this.set() ?? { scenes: [] }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "scenes", value: e }, bubbles: !0, composed: !0 }));
    const s = Ql(t);
    s !== Ql(this.set() ?? { auto_scene: {} }) && this.dispatchEvent(new CustomEvent("change", { detail: { key: "auto_scene", value: s }, bubbles: !0, composed: !0 }));
  }
  lampList(t) {
    const e = nc(this.targets) ?? [];
    return Yb(Jb(this.plans, e), t);
  }
  render() {
    const t = this.set();
    if (!t) return y`<div class="err">${l("The scenes are not a valid list; fix them in the field below.")}</div>`;
    if (this.asJson)
      return y`<div class="bar"><button type="button" @click=${() => this.asJson = !1}>${l("Back to the editor")}</button>
        <span class="muted">${l("Edit the scenes in the fields below.")}</span></div>`;
    const e = this.lampList(t), s = Zb(this.status), i = Kb(t), o = this.sel && t.scenes.some((a) => a.id === this.sel.id) ? this.sel : null;
    return y`
      <div class="bar">
        <button type="button" @click=${() => this.emit(Bb(t))}>+ ${l("Scene")}</button>
        <button type="button" @click=${() => this.asJson = !0} title=${l("Edit the scenes as JSON or YAML text")}>${l("Edit as text")}</button>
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
    const r = e.prio ?? jh[e.kind];
    return y`<tr>
      <td class="scene">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${e.name ?? ""} aria-label=${l("Scene name")}
          @change=${(c) => this.emit(Ub(t, e.id, c.target.value))} />
        <select aria-label=${l("Kind")} @change=${(c) => this.emit(Hb(t, e.id, c.target.value))}>
          ${Dh.map((c) => y`<option value=${c} ?selected=${e.kind === c}>${sv[c]()}</option>`)}
        </select>
        ${e.kind !== "base" ? y`<input type="number" step="1" .value=${r === void 0 ? "" : String(r)} title=${l("Priority (empty: default of the kind)")} aria-label=${l("Priority")}
              @change=${(c) => {
      const d = c.target.value.trim();
      this.emit(Wb(t, e.id, d === "" ? null : Number(d)));
    }} />` : E}
        <span class="ctl">
          <button type="button" class="icon" title=${l("Move up")} aria-label=${l("Move up")} ?disabled=${s === 0} @click=${() => this.emit(sc(t, s, -1))}>↑</button>
          <button type="button" class="icon" title=${l("Move down")} aria-label=${l("Move down")} ?disabled=${s === t.scenes.length - 1} @click=${() => this.emit(sc(t, s, 1))}>↓</button>
          <button type="button" class="icon" title=${l("Remove scene")} aria-label=${l("Remove scene")} @click=${() => this.emit(Fb(t, e.id))}>✕</button>
        </span>
        <span class="muted"> #${e.id}</span>
      </td>
      ${i.map((c) => {
      const d = tc(e, c.lamp), h = e.lamps[c.lamp], p = oc(h), u = (a == null ? void 0 : a.id) === e.id && a.lamp === c.lamp;
      return y`<td class="cell ${d === "none" ? "none" : d === "off" ? "off" : ""} ${u ? "sel" : ""}" tabindex="0"
          @click=${() => this.sel = { id: e.id, lamp: c.lamp }}
          @keydown=${(m) => m.key === "Enter" && (this.sel = { id: e.id, lamp: c.lamp })}>
          ${d === "none" ? "–" : d === "off" ? l("Off") : y`${p ? y`<span class="sw" style="background:${p}"></span>` : E}${Zo(h)}`}
          ${ic(o, e.id, c.lamp) ? y`<span class="badge" title=${l("Learned from a change at the lamp")}>${l("learned")}</span>` : E}
        </td>`;
    })}
    </tr>`;
  }
  renderDetail(t, e, s, i) {
    var v, f;
    const o = t.scenes.find((x) => x.id === e.id), a = s.find((x) => x.lamp === e.lamp), r = tc(o, e.lamp), c = o.lamps[e.lamp], d = c && !Ft(c) ? c : null, h = a != null && a.entity ? Qb(this.states[a.entity]) : null, p = (x) => this.emit(Cb(t, o.id, e.lamp, x)), u = (v = i[String(o.id)]) == null ? void 0 : v[e.lamp], m = o.kind === "base";
    return y`<div class="detail">
      <h4>${o.name} · ${(a == null ? void 0 : a.name) ?? e.lamp}</h4>
      ${m ? y`<div class="muted">${l("A base scene sends no claims; its lamp entries are ignored.")}</div>` : E}
      <div class="line">
        <span class="seg">
          <button type="button" class=${r === "none" ? "on" : ""} @click=${() => p("none")}>${l("Not in scene")}</button>
          <button type="button" class=${r === "off" ? "on" : ""} @click=${() => p("off")}>${l("Off")}</button>
          <button type="button" class=${r === "level" || r === "curve" ? "on" : ""} @click=${() => p(o.kind === "time" ? "curve" : "level")}>${o.kind === "time" ? l("Curve") : l("Level")}</button>
        </span>
        <button type="button" ?disabled=${!h} title=${h ? l("Take the lamp's current state into this cell") : l("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => h && this.emit(tv(t, o.id, e.lamp, h))}>${l("Apply current lamp state")}</button>
        ${ic(i, o.id, e.lamp) ? y`<span class="badge" title=${Zo(u)}>${l("learned")}: ${Zo(u)}</span>` : E}
      </div>
      ${r === "none" ? y`<div class="muted">${l("The lamp is not touched by this scene.")}</div>` : E}
      ${r === "off" ? y`<div class="muted">${l("The scene switches the lamp off.")}</div>` : E}
      ${d && r === "level" ? this.renderLevel(t, o, e.lamp, d) : E}
      ${c && Ft(c) ? this.renderCurve(t, o, e.lamp, (f = c.curve[0]) == null ? void 0 : f.ct) : E}
    </div>`;
  }
  renderLevel(t, e, s, i) {
    var c, d;
    const o = Nb(i), a = (h) => Number(h.target.value), r = (h, p) => y`<label>${p}
      <input type="number" min="0" step="any" placeholder=${l("lamp default")} .value=${i[h] === void 0 ? "" : String(i[h])}
        @change=${(u) => {
      const m = u.target.value.trim();
      this.emit(Lb(t, e.id, s, h, m === "" ? null : Number(m)));
    }} /> s</label>`;
    return y`
      <div class="line"><label>${l("Brightness")}
        <input type="range" min="0" max="100" .value=${String(i.bri)} @input=${(h) => this.emit(ec(t, e.id, s, a(h)))} />
        <input type="number" min="0" max="100" step="1" .value=${String(i.bri)} @change=${(h) => this.emit(ec(t, e.id, s, a(h)))} /> %</label></div>
      <div class="line"><label>${l("Colour")}
        <select @change=${(h) => this.emit(Pb(t, e.id, s, h.target.value))}>
          <option value="none" ?selected=${o === "none"}>${l("None (lamp colour)")}</option>
          <option value="ct" ?selected=${o === "ct"}>${l("White (colour temperature)")}</option>
          <option value="hs" ?selected=${o === "hs"}>${l("Hue / saturation")}</option>
          <option value="rgb" ?selected=${o === "rgb"}>RGB</option>
        </select></label>
        ${o === "ct" ? y`<span class="sw" style="background:${Fh(i.ct ?? 2700)}"></span>
              <input type="range" min="1500" max="6500" step="50" .value=${String(i.ct ?? 2700)} @input=${(h) => this.emit(Kn(t, e.id, s, { ct: a(h) }))} />
              <input type="number" min="1000" max="12000" step="50" .value=${String(i.ct ?? 2700)} @change=${(h) => this.emit(Kn(t, e.id, s, { ct: a(h) }))} /> K` : E}
        ${o === "hs" ? y`<label>${l("Hue")}<input type="number" min="0" max="360" .value=${String(((c = i.hs) == null ? void 0 : c[0]) ?? 0)} @change=${(h) => {
      var p;
      return this.emit(Kn(t, e.id, s, { hs: [a(h), ((p = i.hs) == null ? void 0 : p[1]) ?? 100] }));
    }} />°</label>
              <label>${l("Saturation")}<input type="number" min="0" max="100" .value=${String(((d = i.hs) == null ? void 0 : d[1]) ?? 0)} @change=${(h) => {
      var p;
      return this.emit(Kn(t, e.id, s, { hs: [((p = i.hs) == null ? void 0 : p[0]) ?? 0, a(h)] }));
    }} />%</label>
              <span class="sw" style="background:${oc(i) ?? "none"}"></span>` : E}
        ${o === "rgb" ? y`<input type="color" .value=${Co(i.rgb ?? [255, 255, 255])} @input=${(h) => {
      const p = h.target.value;
      this.emit(Kn(t, e.id, s, { rgb: [parseInt(p.slice(1, 3), 16), parseInt(p.slice(3, 5), 16), parseInt(p.slice(5, 7), 16)] }));
    }} />` : E}
      </div>
      <div class="line">${r("up_s", l("Fade up"))}${r("down_s", l("Fade down"))}</div>`;
  }
  renderCurve(t, e, s, i) {
    const o = e.lamps[s];
    return Ft(o) ? y`
      <div class="muted">${l("x: minutes after the start, y: brightness in %. Linear between the points.")}</div>
      <yaac-curve-editor .value=${Ib(o)} .outside=${"hold"} @change=${(a) => this.emit(Rb(t, e.id, s, a.detail.value))}></yaac-curve-editor>
      <div class="line"><label>${l("Colour temperature of all points")}
        <input type="number" min="1000" max="12000" step="50" placeholder=${l("none")} .value=${i === void 0 ? "" : String(i)}
          @change=${(a) => {
      const r = a.target.value.trim();
      this.emit(jb(t, e.id, s, r === "" ? null : Number(r)));
    }} /> K</label></div>` : E;
  }
  renderAuto(t) {
    const e = qb(t);
    return y`<div class="auto">
      <h4>${l("Automatic scene per house mode")}</h4>
      <div class="grid">
        ${Rh.map(
      (s) => y`<label>${nv[s]()}
            <select @change=${(i) => this.emit(Vb(t, s, Number(i.target.value)))}>
              <option value="0" ?selected=${(t.auto_scene[s] ?? 0) === 0}>${l("none")}</option>
              ${e.map((i) => y`<option value=${i.id} ?selected=${t.auto_scene[s] === i.id}>${i.name || `#${i.id}`}</option>`)}
            </select></label>`
    )}
      </div>
    </div>`;
  }
};
Tr.styles = zt`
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
let xe = Tr;
Ye([
  z()
], xe.prototype, "scenes");
Ye([
  z()
], xe.prototype, "auto");
Ye([
  z()
], xe.prototype, "targets");
Ye([
  z({ attribute: !1 })
], xe.prototype, "loadPlan");
Ye([
  z({ attribute: !1 })
], xe.prototype, "states");
Ye([
  z({ attribute: !1 })
], xe.prototype, "status");
Ye([
  D()
], xe.prototype, "plans");
Ye([
  D()
], xe.prototype, "error");
Ye([
  D()
], xe.prototype, "sel");
Ye([
  D()
], xe.prototype, "asJson");
Rt("yaac-scene-editor", xe);
const Na = "SETPOINT_LEARN", Pa = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" }
];
function ac(n, t) {
  return n === Na && Pa.some((e) => e.key === t);
}
function iv(n, t) {
  return n.trim() ? ih(n, t) : { ok: !0, value: t === "" ? void 0 : "" };
}
function Ti(n, t) {
  const e = typeof n == "number" ? n : typeof n == "string" && n.trim() ? Number(n.replace(",", ".")) : NaN;
  return Number.isFinite(e) ? e : t;
}
function ov(n, t, e, s) {
  let i = Ti(n, -15), o = Ti(t, 25), a = Ti(e, 5);
  (!(o > i) || !(a > 0) || Math.floor((o - i) / a + 1e-6) + 1 > 20) && ([i, o, a] = [-15, 25, 5]);
  const r = vt(Ti(s, 0)), c = [], d = Math.floor((o - i) / a + 1e-6);
  for (let h = 0; h <= d; h++) c.push(Number((i + h * a).toFixed(6)));
  return o - c[c.length - 1] > 1e-6 && c.push(o), c.map((h) => `${vt(h)}:${r}`).join("; ");
}
function av(n) {
  return n.touched ? n.param : typeof n.live == "string" && n.live.trim() ? n.live : n.param.trim() ? n.param : n.flat;
}
function rv(n) {
  return n.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: s.trim() };
  });
}
function Qo(n) {
  return n.filter((t) => t.time.trim()).map((t) => ({ ...t, key: lv(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function lv(n) {
  const [t, e = "0"] = n.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
function mo(n) {
  return n === "BOOL" || n === "REAL" || n === "INT";
}
function cv(n, t, e, s) {
  var f;
  const i = n.block(t), o = i && n.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = no(o, e.params), r = (x, g) => g in s[x] ? s[x][g] : g, c = [], d = [];
  for (const x of n.plan.wires) {
    if (x.to[0] !== t && x.from[0] !== t) continue;
    const g = x.to[0] === t ? r("in", x.to[1]) : x.to[1], b = x.from[0] === t ? r("out", x.from[1]) : x.from[1], $ = x.from[0] === t ? b === null ? void 0 : a.outputs[b] : Ge(n, x.from[0], x.from[1], "out"), O = x.to[0] === t ? g === null ? void 0 : a.inputs[g] : Ge(n, x.to[0], x.to[1], "in");
    g === null || b === null || !$ || !O || !Qa($, O) ? c.push(x) : (g !== x.to[1] || b !== x.from[1]) && (c.push(x), d.push({ ...structuredClone(x), from: [x.from[0], b], to: [x.to[0], g] }));
  }
  const h = { ...e }, p = (e.neg ?? i.neg ?? []).flatMap((x) => {
    const g = r("in", x);
    return g !== null && a.inputs[g] === "BOOL" ? [g] : [];
  });
  (p.length || (f = i.neg) != null && f.length) && (h.neg = p);
  const u = (x, g) => {
    if (!x) return;
    const b = {};
    for (const [$, O] of Object.entries(x)) {
      const w = r("out", $), S = w === null ? void 0 : a.outputs[w], P = S && g(S, O);
      w !== null && P && (b[w] = P);
    }
    return b;
  }, m = u(e.expose ?? i.expose, (x, g) => mo(x) ? g : null);
  m && (h.expose = m);
  const v = u(e.hand ?? i.hand, (x, g) => mo(x) ? g : g.on ? { ...g, ha: !1 } : null);
  return v && (h.hand = v), { patch: h, remove: c, add: d };
}
var dv = Object.defineProperty, No = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && dv(t, e, i), i;
};
const Ar = class Ar extends ne {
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
Ar.styles = zt`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let en = Ar;
No([
  z()
], en.prototype, "value");
No([
  z({ attribute: !1 })
], en.prototype, "errors");
No([
  D()
], en.prototype, "loaded");
No([
  D()
], en.prototype, "failed");
Rt("yaac-code-editor", en);
function hv(n) {
  const t = Math.max(n.inputs.length, n.outputs.length);
  return Array.from({ length: t }, (e, s) => [n.inputs[s] ?? null, n.outputs[s] ?? null]);
}
function pv(n, t = {}, e = /* @__PURE__ */ new Set()) {
  const s = Hi(n, t), i = new Map(s.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(ue(n, t)).map(([c, d]) => {
    const h = i.get(c), p = (h == null ? void 0 : h.default) ?? null, u = c in t ? t[c] : p, m = e.has(c);
    return {
      name: c,
      label: te(n, c),
      type: d,
      bundle: vs(n, "in", c),
      desc: n.port_desc[c] ?? "",
      value: m ? "" : vt(u),
      changed: !m && c in t && vt(t[c]) !== vt(p),
      wired: m
    };
  }), a = Object.entries(n.outputs).map(([c, d]) => ({
    name: c,
    label: te(n, c),
    type: d,
    bundle: vs(n, "out", c),
    desc: n.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = s.filter((c) => !c.input && Gd(c, t)).map((c) => {
    const d = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: vt(d),
      def: vt(c.default),
      unit: c.meta.unit ?? "",
      changed: vt(d) !== vt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const uv = zt`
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
`, un = "FACADE", yo = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], La = ["win_x", "win_w", "win_bottom", "win_top"], Gn = 16, gi = 180, ce = (n) => n * Math.PI / 180, rc = (n) => n * 180 / Math.PI, fn = (n, t) => (n % t + t) % t;
function Uh(n, t, e) {
  const s = n / 864e5 + 24405875e-1 - 2451545, i = ce(fn(357.529 + 0.98560028 * s, 360)), o = fn(280.459 + 0.98564736 * s, 360), a = ce(fn(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = ce(23.439 - 36e-8 * s), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), d = Math.asin(Math.sin(r) * Math.sin(a)), h = fn(18.697374558 + 24.06570982441908 * s, 24), p = ce(h * 15 + e) - c, u = ce(t), m = Math.sin(u) * Math.sin(d) + Math.cos(u) * Math.cos(d) * Math.cos(p), v = rc(Math.asin(Math.max(-1, Math.min(1, m)))), f = Math.atan2(-Math.sin(p), Math.tan(d) * Math.cos(u) - Math.sin(u) * Math.cos(p));
  return { elev: v, az: fn(rc(f), 360) };
}
function An(n, t) {
  return fn(n - t + 180, 360) - 180;
}
function go(n, t = gi) {
  const e = n.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function Hh(n) {
  const t = n.tilt_deg;
  return typeof t == "number" && Number.isFinite(t) ? t : 90;
}
const Wh = (n) => Math.abs(Hh(n) - 90) > 1e-9;
function fv(n, t, e, s) {
  const i = ce(s), o = ce(t - e), a = ce(n);
  return Math.sin(i) * Math.cos(a) * Math.cos(o) + Math.cos(i) * Math.sin(a);
}
const mv = Math.cos(ce(89.5));
function Vh(n, t, e, s = gi) {
  if (t <= 0) return !1;
  const i = go(n, s);
  return Wh(n) ? fv(t, e, i, Hh(n)) > mv : Math.abs(An(e, i)) < 89.5;
}
function qh(n, t, e, s, i = gi) {
  const o = (S) => {
    const P = n[S];
    return typeof P == "number" && Number.isFinite(P) ? P : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: d } = t, h = (S, P) => Array.from({ length: Gn }, (k, L) => {
    const U = a + (L + 0.5) / Gn * r;
    return { x0: a + L / Gn * r, x1: a + (L + 1) / Gn * r, bot: S(U), top: P };
  }), p = An(s, go(n, i));
  if (Wh(n)) {
    const S = Vh(n, e, s, i);
    return S && d > c ? { lit: 1, strips: h(() => c, d) } : { lit: S ? 1 : 0, strips: h(() => c, c) };
  }
  if (e <= 0 || Math.abs(p) >= 89.5) return { lit: 0, strips: h(() => c, c) };
  if (!Object.keys(n).length || d <= c) return { lit: 1, strips: d > c ? h(() => c, d) : [] };
  const u = Math.tan(ce(e));
  let m = d;
  o("ovh_depth") > 0 && (m = Math.min(m, (o("ovh_height") || d) - o("ovh_depth") * u / Math.cos(ce(p))));
  const v = p < 0 ? "l" : "r", f = o(`wall_${v}_depth`), x = o(`wall_${v}_height`), g = o("wall_r_x"), b = Math.sin(ce(Math.abs(p))), O = h((S) => {
    const P = p < 0 ? S : g - S;
    let k = c;
    return f > 0 && (p < 0 || g > 0) && b > 0.01 && P < f * b / Math.cos(ce(p)) && (k = Math.max(k, (x || 1 / 0) - Math.max(P, 0) * u / b)), k;
  }, m), w = O.reduce((S, P) => S + Math.max(0, P.top - P.bot), 0);
  return { lit: Math.min(w / Gn / (d - c), 1), strips: O };
}
function yv(n, t, e, s, i = gi) {
  return qh(n, t, e, s, i).lit;
}
const Yn = (n) => typeof n == "number" && Number.isFinite(n) ? n : 0;
function Kh(n) {
  return Array.isArray(n) ? n.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: Yn(t.win_x), win_w: Yn(t.win_w), win_bottom: Yn(t.win_bottom), win_top: Yn(t.win_top) })) : [];
}
function lc(n) {
  const t = n.trim();
  if (!t) return [];
  const e = Es(t);
  return e.ok && Array.isArray(e.value) ? Kh(e.value) : null;
}
function gv(n) {
  return JSON.stringify(n);
}
function bv(n) {
  const t = {};
  for (const s of yo) t[s] = Wt(String(n[s] ?? "")) ?? 0;
  const e = Wt(String(n.facade_az ?? ""));
  return t.facade_az = e, t.tilt_deg = Wt(String(n.tilt_deg ?? "")), t;
}
function Vi(n, t) {
  const e = n.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function vv(n, t) {
  const e = n[n.length - 1];
  return e ? { name: t, win_x: xv(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const xv = (n) => Math.round(n * 1e3) / 1e3;
function cc(n) {
  const t = La.filter((e) => !(n[e] >= 0));
  return n.win_top <= n.win_bottom && t.push("top"), t;
}
function ta(n, t) {
  const e = (c) => Math.max(0, Yn(n[c])), s = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...s), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function dc(n, t) {
  const e = ce(n - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function Gh(n, t) {
  const [e, s, i] = n.split("-").map(Number);
  return new Date(e, (s || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function Xh(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${n.getFullYear()}-${t(n.getMonth() + 1)}-${t(n.getDate())}`;
}
function $v(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(n / 60))}:${t(n % 60)}`;
}
var wv = Object.defineProperty, on = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && wv(t, e, i), i;
};
const qe = 360, ye = 26, ae = 0.14, Ai = 0.55, Ne = (n) => (Math.round(n * 10) / 10).toFixed(1), hc = (n) => `${Math.round(n * 100)} %`, pc = { lat: 48.14, lon: 11.58 }, Cr = class Cr extends ne {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = Xh(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? pc.lat, e = this.lon ?? pc.lon, { elev: s, az: i } = Uh(Gh(this.date, this.minutes), t, e), o = An(i, go(this.geo));
    return { elev: s, az: i, g: o, on: Vh(this.geo, s, i) };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => qh(this.geo, o, t.elev, t.az)), s = [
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
        <label for="ft" class="time">${$v(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => y`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${Vi(o, a)} <b>${hc(e[a].lit)}</b></span>`
    ) : y`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: Ne(t.elev), az: Ne(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${s}` : l("not on the facade")}
        ${i ? y` · ${l("facade azimuth empty: preview with {az}°", { az: gi })}` : E}
        ${this.lat === null ? y` · ${l("location unknown: preview for Munich")}` : E}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const s = this.geo, i = ta(s, this.windows), o = i.x0 - ae - 0.3, a = i.x1 + ae + 0.3, r = (qe - 2 * ye) / (a - o), c = i.depth + 0.4, d = ye + 26, h = Math.round((c + Ai) * r + d + ye), p = (k) => ye + (k - o) * r, u = (k) => d + (c - k) * r, m = (k) => Math.max(0, Number(s[k]) || 0), v = m("wall_r_x") || i.x1, f = go(s), x = (k, L, U, G) => L > 0 ? R`<rect class="wall ${U > 0 ? "low" : ""}" x=${p(k)} y=${u(L)} width=${ae * r} height=${L * r} />
          <text class="lbl mid" x=${p(k + ae / 2)} y=${u(L) - 4}>${G} ${Ne(L)} m</text>` : E, g = qe - 12, b = 6, $ = dc(0, f), O = dc(t.az, f), w = { x: p((i.x0 + v) / 2), y: u(i.depth / 2) }, S = Math.min(qe, h) / 2 - 16, P = { x: w.x + O.dx * S, y: w.y + O.dy * S };
    return R`<svg viewBox="0 0 ${qe} ${h}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${p(o)} y=${u(0)} width=${(a - o) * r} height=${Ai * r} />
      <text class="lbl" x=${p(o) + 4} y=${u(-Ai) - 4}>${l("inside")}</text>
      ${m("ovh_depth") > 0 ? R`<rect class="ceil" x=${p(Math.min(0, i.x0))} y=${u(m("ovh_depth"))} width=${(v - Math.min(0, i.x0)) * r} height=${m("ovh_depth") * r} />
          <text class="lbl end" x=${p(v) - 6} y=${u(m("ovh_depth")) + 12}>${l("ceiling")} ${Ne(m("ovh_depth"))} m</text>` : E}
      ${t.on ? this.windows.map((k) => {
      const L = p(k.win_x + k.win_w / 2);
      return R`<line class="ray" x1=${L} y1=${u(0)} x2=${L + O.dx * 2 * S} y2=${u(0) + O.dy * 2 * S} />`;
    }) : E}
      ${x(-ae, m("wall_l_depth"), m("wall_l_height"), l("left"))}
      ${m("wall_r_x") > 0 ? x(m("wall_r_x"), m("wall_r_depth"), m("wall_r_height"), l("right")) : E}
      <line class="glassline" x1=${p(o)} y1=${u(0)} x2=${p(a)} y2=${u(0)} />
      ${this.windows.map((k, L) => {
      const U = p(k.win_x), G = p(k.win_x + k.win_w);
      return R`<line class="glass-top" x1=${U + 1} y1=${u(0)} x2=${G - 1} y2=${u(0)} />
          ${e[L].lit > 0 ? R`<line class="glass-top" style="stroke:#facc15" x1=${U + 1} y1=${u(0)} x2=${U + 1 + (G - U - 2) * e[L].lit} y2=${u(0)} />` : E}
          <text class="lbl mid" x=${(U + G) / 2} y=${u(0) + 14}>${Vi(k, L)}</text>`;
    })}
      <circle cx=${p(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${g - 10} cy=${b + 10} r="14" />
        <line class="needle" x1=${g - 10} y1=${b + 10} x2=${g - 10 + $.dx * 11} y2=${b + 10 + $.dy * 11} />
        <text class="lbl strong mid" x=${g - 10 + $.dx * 22} y=${b + 13 + $.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(f)}°</text>
      ${t.elev > 0 ? R`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(qe - 8, Math.max(8, P.x))} cy=${Math.min(h - 8, Math.max(8, P.y))} r="7" />` : E}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, s = ta(e, this.windows), i = s.x0 - ae - 0.3, o = s.x1 + ae + 0.3, a = (qe - 2 * ye) / (o - i), r = s.height + 0.35, c = Math.round(r * a + 2 * ye), d = (f) => ye + (f - i) * a, h = (f) => ye + (r - f) * a, p = (f) => Math.max(0, Number(e[f]) || 0), u = p("wall_r_x") || s.x1, m = (f, x, g) => x > 0 ? R`<rect class="wall ${g > 0 ? "low" : ""}" x=${d(f)} y=${h(g || r)} width=${ae * a} height=${(g || r) * a} />` : E, v = p("ovh_depth") > 0 ? p("ovh_height") || Math.max(0, ...this.windows.map((f) => f.win_top)) : 0;
    return R`<svg viewBox="0 0 ${qe} ${c}" role="img" aria-label=${l("View from inside")}>
      ${v > 0 ? R`<rect class="slab" x=${d(Math.min(0, s.x0))} y=${h(v + ae)} width=${(u - Math.min(0, s.x0)) * a} height=${ae * a} />
          <text class="lbl" x=${d(Math.min(0, s.x0)) + 4} y=${h(v + ae) - 4}>${l("ceiling")} ${Ne(v)} m</text>` : E}
      ${m(-ae, p("wall_l_depth"), p("wall_l_height"))}
      ${p("wall_r_x") > 0 ? m(p("wall_r_x"), p("wall_r_depth"), p("wall_r_height")) : E}
      ${p("wall_l_depth") > 0 && p("wall_l_height") > 0 ? R`<text class="lbl" x=${d(0) + 3} y=${h(p("wall_l_height")) - 3}>${Ne(p("wall_l_height"))} m</text>` : E}
      ${p("wall_r_x") > 0 && p("wall_r_depth") > 0 && p("wall_r_height") > 0 ? R`<text class="lbl end" x=${d(p("wall_r_x")) - 3} y=${h(p("wall_r_height")) - 3}>${Ne(p("wall_r_height"))} m</text>` : E}
      ${this.windows.map((f, x) => f.win_top > f.win_bottom && f.win_w > 0 ? R`<rect class="glass" x=${d(f.win_x)} y=${h(f.win_top)} width=${f.win_w * a} height=${(f.win_top - f.win_bottom) * a} />
          ${t[x].strips.map((b) => {
      const $ = Math.max(b.bot, f.win_bottom), O = Math.min(b.top, f.win_top);
      return O > $ ? R`<rect class="lit" x=${d(b.x0)} y=${h(O)} width=${(b.x1 - b.x0) * a + 0.4} height=${(O - $) * a} />` : E;
    })}
          <text class="lbl strong mid" x=${d(f.win_x + f.win_w / 2)} y=${h(f.win_top) + 12}>${Vi(f, x)}</text>
          <text class="lbl strong mid" x=${d(f.win_x + f.win_w / 2)} y=${h(f.win_bottom) - 6}>${hc(t[x].lit)}</text>` : E)}
      <line class="floor" x1=${d(i)} y1=${h(0)} x2=${d(o)} y2=${h(0)} />
      <circle cx=${d(0)} cy=${h(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${d(0) + 5} y=${h(0) + 13}>x = 0</text>
      ${p("wall_r_x") > 0 ? R`<text class="lbl end" x=${d(p("wall_r_x"))} y=${h(0) + 13}>${Ne(p("wall_r_x"))} m</text>` : E}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, s = ta(e, this.windows), i = ($) => Math.max(0, Number(e[$]) || 0), o = s.depth + 0.6, a = -Ai, r = s.height + 0.35, c = Math.min((qe - 2 * ye) / (o - a), 150 / r), d = Math.round(r * c + 2 * ye), h = ($) => ye + ($ - a) * c + (qe - 2 * ye - (o - a) * c) / 2, p = ($) => ye + (r - $) * c, u = Math.max(0, ...this.windows.map(($) => $.win_top)), m = this.windows.length ? Math.min(...this.windows.map(($) => $.win_bottom)) : 0, v = i("ovh_depth"), f = v > 0 ? i("ovh_height") || u : 0, x = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, g = v > 0 && t.on ? f - v * x : u, b = Math.min(u, g);
    return R`<svg viewBox="0 0 ${qe} ${d}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${h(a)} y=${p(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${h(a) + 4} y=${p(r) + 12}>${l("inside")}</text>
      ${v > 0 ? R`<rect class="slab" x=${h(0)} y=${p(f + ae)} width=${v * c} height=${ae * c} />
          <text class="lbl end" x=${h(v)} y=${p(f) + 12}>${Ne(v)} m · ${Ne(f)} m</text>` : E}
      ${u > m ? R`<rect class="glass" x=${h(0) - 3} y=${p(u)} width="6" height=${(u - m) * c} />` : E}
      ${t.on && b > m ? R`<rect class="lit" x=${h(0) - 3} y=${p(b)} width="6" height=${(b - m) * c} />` : E}
      ${t.on ? R`<line class="ray" x1=${h(0)} y1=${p(Math.max(m, b))} x2=${h(o)} y2=${p(Math.max(m, b) + (o - 0) * x)} />` : E}
      <line class="floor" x1=${h(a)} y1=${p(0)} x2=${h(o)} y2=${p(0)} />
      ${t.on ? R`<text class="lbl end" x=${h(o) - 2} y=${p(0) - 4}>${l("profile angle {p}°", { p: Ne(Math.atan(x) * 180 / Math.PI) })}</text>` : E}
    </svg>`;
  }
};
Cr.styles = zt`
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
let Xe = Cr;
on([
  z({ attribute: !1 })
], Xe.prototype, "geo");
on([
  z({ attribute: !1 })
], Xe.prototype, "windows");
on([
  z({ attribute: !1 })
], Xe.prototype, "lat");
on([
  z({ attribute: !1 })
], Xe.prototype, "lon");
on([
  D()
], Xe.prototype, "date");
on([
  D()
], Xe.prototype, "minutes");
on([
  D()
], Xe.prototype, "view");
Rt("yaac-facade-view", Xe);
const kv = "simple", Jh = (n) => (n == null ? void 0 : n.advanced) === !0;
function Mv(n, t) {
  var e;
  return t === kv && ((e = n == null ? void 0 : n.simple) != null && e.length) ? n.simple : null;
}
function qi(n, t, e) {
  return e.showAdvanced ? n : n.filter((s) => (e.simple ? e.simple.includes(s) : !Jh(t[s])) || e.isSet(s));
}
function ea(n, t, e) {
  return n.length - qi(n, t, { ...e, showAdvanced: !1 }).length;
}
let Yh = !1;
const Sv = () => Yh, _v = (n) => {
  Yh = n;
};
var Ov = Object.defineProperty, yt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ov(t, e, i), i;
};
const pn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, sa = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, na = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, Nr = class Nr extends ze {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.liveOutputs = {}, this.typeActions = !1, this.typeSheet = !1, this.codePolicy = null, this.site = null, this.planId = "", this.quickTitles = [], this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.touchedCurves = /* @__PURE__ */ new Set(), this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.tp = {}, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.showAdvanced = Sv(), this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Hi(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const s = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Lf().then(() => {
      const o = { ...this.raw };
      for (const a of s) o[a.key] === JSON.stringify(t[a.key]) && (o[a.key] = Si(t[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.tp = { ...this.block.tparams ?? {} };
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = hf("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = $f(Bd(i, t.limits), this.ports, this.code);
      this.limits = Object.fromEntries(Object.entries(o).map(([a, r]) => [a, String(r)]));
      for (const a of this.portsBefore.in) a.name in t && (e[a.name] = this.rawConst(a, t[a.name]));
      this.raw = e;
    }
    this.addEventListener("keydown", this.onKey);
  }
  /** Dialog texts of the param fields for stored params (missing ones show the default). */
  rawFrom(t) {
    const e = {};
    for (const s of this.fields) {
      const i = Object.prototype.hasOwnProperty.call(t, s.key), o = i ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "json" ? e[s.key] = i ? Si(o) : "" : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : vt(o) : s.kind === "number" ? e[s.key] = i ? vt(o) : "" : e[s.key] = String(o ?? "");
    }
    return e;
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  /** Enter inserts a line break here instead of applying (text areas, the code editor). */
  multiline(t) {
    return t instanceof HTMLTextAreaElement || t instanceof HTMLElement && t.isContentEditable;
  }
  /** Fields shown now: for code blocks the constants of the edited inputs. */
  currentFields() {
    if (this.entry.type === gs) {
      const e = String(this.raw[ts] ?? "");
      return this.fields.map((s) => s.meta.group ? { ...s, default: nf(this.entry, e, s.key) } : s);
    }
    if (!this.entry.code) return this.fields;
    const t = no(this.entry, { ports: dn(this.ports) });
    return Hi(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : vt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: ac(this.entry.type, t.key) ? iv(String(this.rawOf(t)), String(t.default ?? "")) : this.isCurve(t) ? ih(String(this.rawOf(t)), String(t.default)) : this.checkBlinds(t, gl(t, this.rawOf(t))) }));
  }
  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  checkBlinds(t, e) {
    if (this.entry.type !== Ma || !e.ok || e.value === void 0) return e;
    const s = t.key === "blinds" ? (() => {
      const i = ro(JSON.stringify(e.value));
      return i.ok ? yh(i.rows) : [l("Not valid JSON or YAML")];
    })() : t.key === "profiles" ? (() => {
      const i = bh(JSON.stringify(e.value));
      return i.ok ? xh(i.rows, this.cfgSchema) : [l("Not valid JSON or YAML")];
    })() : t.key === "texts" ? (() => {
      const i = $h(JSON.stringify(e.value));
      return i.ok ? wh(i.rows) : [l("Not valid JSON or YAML")];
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
    if (s && !t && wf(s, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Gs in this.block.params ? { [Gs]: this.block.params[Gs] } : {};
    s && (o.code = this.code, o.ports = dn(this.ports), o.limits = Ui(s, i));
    const a = this.wiredNow();
    for (const { f: u, r: m } of e)
      u.input && a.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : m.ok && m.value !== void 0 && (o[u.key] = m.value);
    const r = {};
    for (const [u, m] of Object.entries(this.expose)) {
      const v = {};
      (h = m.name) != null && h.trim() && (v.name = m.name.trim()), (p = m.unit) != null && p.trim() && (v.unit = m.unit.trim()), r[u] = v;
    }
    const c = {};
    for (const [u, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[u] = { on: m.on, value: m.value, ha: !!m.ha });
    const d = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (d.retain = this.retain), this.typeSheet && (d.tparams = this.tparamsNow()), s && (d.portMap = bf(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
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
    this.raw = { ...this.raw, [t]: e }, ac(this.entry.type, t) && (this.touchedCurves = /* @__PURE__ */ new Set([...this.touchedCurves, t]));
  }
  /** On commit, a duration like "15m" in a time-unit number field becomes the number in the field's unit. */
  commitDuration(t, e) {
    if (t.kind !== "number" && t.kind !== "optional") return;
    const s = e.target;
    if (Wt(s.value) !== null) return;
    const i = Vd(s.value, t.meta.unit);
    i !== null && (s.value = vt(i), this.set(t.key, s.value));
  }
  renderInput(t, e) {
    var d;
    const s = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), a = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return y`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${hb(this.entry, t.key)}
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
      const h = rv(String(s)), p = (m, v, f) => this.set(t.key, Qo(h.map((x, g) => g === m ? { ...x, [v]: f } : x))), u = (m, v, f, x) => y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${x}" placeholder=${f} .value=${h[m][v]} @change=${(g) => p(m, v, g.target.value)} />`;
      return y`<div class="program">
        ${h.map(
        (m, v) => y`<div class="prow">
            ${u(v, "days", l("daily"), "7em")} ${u(v, "time", "06:00", "4.5em")} = ${u(v, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, Qo(h.filter((f, x) => x !== v)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, Qo([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? y`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : E}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return y`<yaac-combo .value=${String(s)} placeholder=${l("empty = state")} .options=${fb(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: vt(t.default) }) : "");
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
      <label title=${t.key}>${te(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? y`<div class="err">${e}</div>` : E}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? y`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : E}
        ${this.entry.type === ri && t.key === "webhook_id" ? this.renderWebhookUrl() : E}
        ${this.typeSheet && !t.input ? this.renderTypeParam(t) : E}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return y`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = sm(t, this.baseUrl || location.origin), s = () => {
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
    const t = Object.entries(this.entry.outputs).filter(([, s]) => mo(s));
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
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${te(this.entry, s)}</label>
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
    const t = Object.entries(this.entry.outputs).filter(([, e]) => mo(e));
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
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${te(this.entry, e)}</label>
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
      const i = this.fields.find((r) => r.key === e), o = i ? gl(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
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
      const { key: s, value: i } = e.detail, o = Es(i);
      this.set(s, o.ok ? Si(o.value) : i);
    }}></yaac-blinds-editor>
      <div class="help">${l("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: this.block.id } }))}>${l("Blinds demo…")}</button>
        <span class="help">${l("Runs this block on a simulated day (the plan as saved in the editor; apply changes first).")}</span></div>`;
  }
  /** LIGHT_SCENE_MGR: scene matrix (scenes x lamps), synced with the `scenes` and `auto_scene` fields below. */
  renderScenes() {
    return y`<h3>${l("Scenes")}</h3>
      <yaac-scene-editor .scenes=${String(this.raw.scenes ?? "")} .auto=${String(this.raw.auto_scene ?? "")} .targets=${String(this.raw.targets ?? "")}
        .loadPlan=${this.planLoad} .states=${this.states} .status=${this.liveOutputs.STATUS}
        @change=${(t) => {
      const { key: e, value: s } = t.detail, i = Es(s);
      this.set(e, i.ok ? Si(i.value) : s);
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
      <yaac-central-targets .value=${String(this.raw.targets ?? "")} domain=${Ap(this.entry.bus_domain)} .planId=${this.planId} .blockId=${this.block.id} .load=${this.centralLoad}
        @change=${(t) => this.set("targets", t.detail.value)}></yaac-central-targets>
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
    const t = this.liveInputs.AT, e = { curve_heat: l("Heating offset curve"), curve_cool: l("Cooling offset curve") }, s = Pa.some((i) => typeof this.liveOutputs[i.output] == "string");
    return y`${Pa.map((i) => {
      const o = av({
        param: String(this.raw[i.key] ?? ""),
        touched: this.touchedCurves.has(i.key),
        live: this.liveOutputs[i.output],
        flat: ov(this.raw.at_min, this.raw.at_max, this.raw.at_step, this.raw[i.ofs])
      });
      return y`<h3>${e[i.key]}</h3>
          <yaac-curve-editor .value=${o} .outside=${"hold"} .live=${typeof t == "number" ? t : void 0}
            @change=${(a) => this.set(i.key, a.detail.value)}></yaac-curve-editor>`;
    })}
      <div class="help">${s ? l("Shows the learned curves (x: outdoor temperature °C, y: offset K). An edit replaces the learned curve when applied.") : l("Shows the curve params; the learned curves are shown in online mode. An edit replaces the learned curve when applied.")}
        ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const s = this.wiredNow(), i = this.entry.input_defaults, o = jm(this.raw, s, this.liveInputs, i, e), a = _o(o, e), r = ar(o, e), c = pi(o.slice(0, 3).map((f) => f ?? 0)), d = e.channels.every((f) => s.has(f)), h = ir.every((f) => s.has(f)), p = this.hexDraft ?? rh(o) ?? "", u = this.hexDraft !== null && !or(this.hexDraft), m = (f, x = null) => {
      this.hexDraft = x, f && (this.raw = f);
    }, v = (f, x) => {
      const g = s.has(f), b = o[x], $ = g ? void 0 : t.get(f);
      return y`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${te(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${mi(f, e)} step="1" class="ch-${f}" .value=${String(b ?? 0)} ?disabled=${g}
          aria-label=${te(this.entry, f)} @input=${(O) => m(rr(this.raw, s, f, Number(O.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${$ ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${te(this.entry, f)} ?disabled=${g}
          .value=${g ? b === null ? "" : String(b) : String(this.raw[f] ?? "")}
          placeholder=${g ? "–" : vt(i[f])} title=${g ? l("wired") : l("Default {value}", { value: vt(i[f]) })}
          @input=${(O) => m(zm(this.raw, s, f, O.target.value, e))} />
        <span class="help">${g ? b === null ? l("wired") : `${l("wired")} · ${l("live")}` : E}</span>
        ${$ ? y`<div class="err">${$}</div>` : E}
      </div>`;
    };
    return y`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${lh(a)}` : ""}
            title=${e.type === hi ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${h} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(Cl(this.raw, s, f.target.value))} />
          <input type="text" class="hex ${u ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${p} ?disabled=${h}
            @input=${(f) => {
      const x = f.target.value;
      m(Cl(this.raw, s, x), x);
    }}
            @change=${() => {
      u || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(v)}</div>
        <div class="help">${d ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => s.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === hi ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return lc(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", gv(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, s, i) {
    const o = t.map((a) => ({ ...a }));
    if (s === "name") o[e].name = i;
    else {
      const a = Wt(i);
      a !== null && (o[e][s] = a);
    }
    this.setWindows(o, s === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${s}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Wt(t) === null || Wt(t) < 0) ? !0 : this.facadeWindows().some((t) => cc(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var m, v;
    const e = this.facadeWindows(), s = lc(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((f) => [f.key, f])), o = (f) => {
      const x = i.get(f);
      if (!x) return E;
      const g = t.get(f);
      return y`<div class="fac-field">
        <label title=${x.desc}>${f}${x.meta.unit ? y` <span class="unit">[${x.meta.unit}]</span>` : E}</label>
        ${this.renderInput(x, g)}
        ${g ? y`<div class="err">${g}</div>` : E}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = i.get("tilt_deg"), d = bv(this.raw), h = (f) => Number(d[f]) || 0, p = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${vt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${vt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${vt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), u = yo.some((f) => t.get(f));
    return y`<h3>${l("Balcony / facade")}</h3>
      ${a ? y`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(f) => this.set("facade_az", f.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? y`<div class="err">${r}</div>` : E}
          </div>` : E}
      ${c ? y`<div class="fac-az">
            <label for="fac-tilt">tilt_deg <span class="unit">[°]</span></label>
            <input id="fac-tilt" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${t.get("tilt_deg") ? "bad" : ""}
              .value=${String(this.raw.tilt_deg ?? "")} placeholder=${l("empty = vertical wall (90)")} @input=${(f) => this.set("tilt_deg", f.target.value)} />
            <div class="help">${c.desc}</div>
            ${t.get("tilt_deg") ? y`<div class="err">${t.get("tilt_deg")}</div>` : E}
          </div>` : E}
      <yaac-facade-view .geo=${d} .windows=${e} .lat=${((m = this.site) == null ? void 0 : m.lat) ?? null} .lon=${((v = this.site) == null ? void 0 : v.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${u}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${p.length ? p.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${yo.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, s)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const s = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (Wt(r) === null || Wt(r) < 0);
      return y`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${Vi(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(d) => this.typeWindowCell(t, i, a, d.target.value)} />`;
    };
    return y`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${La.map((i) => y`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = cc(i);
      return y`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${La.map((r) => s(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? y`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : E}`;
    })}
      </div>
      ${e ? y`<div class="err">${l("Not valid JSON or YAML")}</div>` : E}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, vv(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Basic / advanced -----------------------------------------------------------------
  /** The parameters: the basic ones (and those with a value), all of them with the Advanced switch on. */
  renderParams(t, e) {
    const s = t.map((r) => r.key), i = { isSet: this.setKeys() }, o = new Set(qi(s, this.entry.meta, { ...i, showAdvanced: this.showAdvanced })), a = ea(s, this.entry.meta, i);
    return y`<h3>${l("Parameters")} ${this.renderAdvancedSwitch(s, a)}</h3>${t.filter((r) => o.has(r.key)).map((r) => this.renderField(r, e.get(r.key)))}`;
  }
  /** Keys that have a value of their own: stored in the plan or typed here (they show without the switch). */
  setKeys() {
    const t = this.rawFrom({});
    return (e) => Object.prototype.hasOwnProperty.call(this.block.params, e) || this.raw[e] !== void 0 && this.raw[e] !== t[e];
  }
  /** The switch between the basic and all parameters; nothing when none of ``keys`` is advanced. */
  renderAdvancedSwitch(t, e) {
    if (!t.some((i) => Jh(this.entry.meta[i]))) return E;
    const s = () => {
      this.showAdvanced = !this.showAdvanced, _v(this.showAdvanced);
    };
    return y`<button type="button" class="link adv-switch" aria-pressed=${this.showAdvanced ? "true" : "false"}
      title=${l("Advanced parameters are rarely needed; one with a value always shows.")} @click=${s}>${this.showAdvanced ? l("Basic only") : l("Advanced ({n})", { n: e })}</button>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[re] && (this.entry = Dd(this.entry, { [re]: t }), this.fields = Hi(this.entry, { [re]: t }), this.raw = this.rawFrom({ [re]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = af(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const s = typeof e == "boolean" ? e ? l("1 (on)") : l("0 (off)") : vt(e);
    return l("from CFG / default: {value}", { value: s });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((a) => [a.key, a])), s = (a) => this.raw[a] !== "" && this.raw[a] !== void 0, i = ba(this.entry), o = { isSet: s };
    return y`<h3>${l("Settings (override)")} ${this.renderAdvancedSwitch(i, ea(i, this.entry.meta, o))}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${of(this.entry, this.cfgSchema).map(({ title: a, keys: r }) => {
      const c = qi(r, this.entry.meta, { ...o, showAdvanced: this.showAdvanced });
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
    const e = this.entry, s = this.currentParams(), i = String(this.raw[ts] ?? ""), o = String(this.raw[re] ?? ""), a = new Map(this.currentFields().map((m) => [m.key, m])), r = ((p = e.meta[re]) == null ? void 0 : p.options) ?? [], c = ((u = e.meta[ts]) == null ? void 0 : u.options) ?? [""], d = Xa(e, { [re]: o }), h = Mv(d, i);
    return y`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(re) ? "bad" : ""} @change=${(m) => this.changeKind(m.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((m) => y`<option value=${m} ?selected=${m === o}>${sf(e, m)}</option>`)}
        </select>
      </div>
      ${d ? y`<div class="help">${d.texts.text}</div>` : y`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? y`<div class="cfg-preset">
            <label for="cfg-preset">${(d == null ? void 0 : d.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(m) => this.set(ts, m.target.value)}>
              ${c.map((m) => y`<option value=${m} ?selected=${m === i}>${ef(e, m)}</option>`)}
            </select>
          </div>` : E}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${this.renderCfgSwitch(e, s, h)}
      ${ll(e).map(({ title: m, keys: v }) => {
      const f = qi(v, e.meta, { showAdvanced: this.showAdvanced, simple: h, isSet: (g) => Fi(e, s, g) === "set" });
      if (!f.length) return E;
      const x = rf(e, s, v);
      return y`<details class="grp cfg-group" ?open=${f.some((g) => t.get(g))}>
          <summary>${m}${x.length ? y`<span class="dev-badge">${l("{n} changed", { n: x.length })}</span>` : E}
            <span class="sum">${x.join(", ")}</span></summary>
          <div class="cfg-grid">${f.map((g) => this.renderCfgField(a.get(g), t.get(g), Fi(e, s, g)))}</div>
        </details>`;
    })}`;
  }
  /** The Advanced switch of a Settings block (all keys of all groups; simple mode narrows the basic list). */
  renderCfgSwitch(t, e, s) {
    const i = ll(t).flatMap((r) => r.keys), o = ea(i, t.meta, { simple: s, isSet: (r) => Fi(t, e, r) === "set" }), a = s ? y`<span class="help">${l("Simple mode: only the essential settings show.")}</span> ` : E;
    return o > 0 || this.showAdvanced ? y`<div class="cfg-preset">${a}${this.renderAdvancedSwitch(i, o)}</div>` : E;
  }
  renderCfgField(t, e, s) {
    const i = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : E, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? y`<input id=${o} type="checkbox" .checked=${!!a} @change=${(d) => this.set(t.key, d.target.checked)} />` : y`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : vt(t.default)}
            @input=${(d) => this.set(t.key, d.target.value)} @change=${(d) => this.commitDuration(t, d)} />`, c = s === "set" ? l("Changed here") : s === "preset" ? l("Changed by the preset") : l("Default");
    return y`<div class="cfg-field ${s ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? y`<div class="err">${e}</div>` : E}
      ${t.desc ? y`<div class="help">${t.desc}</div>` : E}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? db(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: h, r: p }) => [h.key, p.ok ? void 0 : p.error])), i = new Set(ba(t)), o = this.fields.filter((h) => !h.input && !i.has(h.key) && Gd(h, this.raw)), a = this.fields.filter((h) => h.input), r = this.idProblem(), c = this.wiredNow(), d = !!r || this.codeProblems() || t.type === un && this.facadeProblems() || e.some(({ f: h, r: p }) => !p.ok && !(h.input && c.has(h.key)));
    return y`
      <div class="card ${t.code || t.type === un || t.type === gs || t.type === "INTERP" || t.type === Na ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          ${ei(t.type) ? y`<button class="ghost-btn" title=${l("Documentation of this block (opens a new tab)")} @click=${() => Lh(t.type)}>?</button>` : E}
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>${ei(t.type) ? "ⓘ" : "?"}</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : y`<div class="body">
          ${t.desc ? (t.type === un || t.type === gs) && !this.descOpen ? y`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : y`<p class="desc">${t.desc}</p>` : E}
          ${r ? y`<p class="err">${r}</p>` : E}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? y`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : E}
          ${this.warning() ? y`<p class="warn">${this.warning()}</p>` : E}
          ${t.code ? this.renderCode() : E}
          ${t.type === "INTERP" ? this.renderCurve() : E}
          ${t.type === "CALENDAR" ? this.renderCalendar() : E}
          ${t.type === Ma ? this.renderBlinds() : E}
          ${t.type === Mb ? this.renderScenes() : E}
          ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? this.renderCentral() : E}
          ${t.type === Na ? this.renderLearnCurves() : E}
          ${o.length && t.type !== un && t.type !== gs ? this.renderParams(o, s) : E}
          ${t.type === un ? this.renderFacade(s) : E}
          ${t.type === gs ? this.renderCfg(s) : E}
          ${i.size ? this.renderSettings(s) : E}
          ${Ms(t.type) ? this.renderMixer(s, Ms(t.type)) : E}
          ${a.length && !Ms(t.type) ? y`<h3>${l("Constants at inputs")}</h3>${a.map((h) => this.renderField(h, s.get(h.key)))}` : E}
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
          ${this.typeActions && t.type === "FRAME" ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : E}
          ${this.typeActions && se(t.type) ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : E}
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
        ${t.wired ? y`<span class="bh-val">${l("wired")}${typeof s == "number" ? ` · ${vt(s)}` : ""}</span>` : e === "in" ? y`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : E}</div>
      ${t.desc ? y`<div class="help">${t.desc}</div>` : E}</div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), s = t.code ? no(t, { ports: dn(this.ports) }) : t, i = pv(s, e, this.wiredNow()), o = hv(i), a = o.length, r = [...i.inputs, ...i.outputs].some((c) => c.label.length > 14);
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
      ${ei(t.type) ? y`<p class="help"><a href=${Ph(t.type) ?? ""} target="_blank" rel="noopener">${l("Full documentation of this block")} ↗</a></p>` : E}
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
    return pl(t, e).size || Ho(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : $a(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = Hd(this.code, dn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const s = uf(this.ports, t, e);
    s !== this.ports && (this.ports = s, this.code = Ef(this.code, dn(s), t, s[t][s[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const s = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !s || !i || s === i || Ho(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = Sf(this.code, s, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, s) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (s.name !== void 0 && s.name !== i.name || s.type && s.type !== i.type)) {
      const o = { ...this.raw };
      (!s.type || s.type === i.type) && (o[s.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(mf(this.ports, t, e, s));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: dn(this.ports), limits: Ui(this.entry.code, this.limitValues()) };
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
      const u = vf(e.type, p);
      r({ default: u.ok ? u.value : p });
    };
    return y`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(p) => r({ name: p.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, s)} />
      <select aria-label=${l("Type")} .value=${Wo(e)} @change=${(p) => r(gf(p.target.value))}>
        ${o.types.map((p) => y`<option value=${p} ?selected=${p === Wo(e)}>${p}</option>`)}
        ${o.types.includes("DATA") ? y`<option value=${io} ?selected=${Wo(e) === io} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : E}
      </select>
      ${t === "in" ? y`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(p) => r({ invalid: p.target.value })}>
            ${o.invalid.map((p) => {
      var u;
      return y`<option value=${p} ?selected=${p === (e.invalid ?? "skip")}>${((u = sa[p]) == null ? void 0 : u.call(sa)) ?? p}</option>`;
    })}
          </select>` : E}
      ${c ? y`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${xf(e.type, e.default)}
            @change=${(p) => d(p.target.value)} />` : E}
      <button type="button" title=${l("Move up")} ?disabled=${s === 0} @click=${() => this.setPorts(hl(this.ports, t, s, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${s === a.length - 1} @click=${() => this.setPorts(hl(this.ports, t, s, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(ff(this.ports, t, s))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(p) => r({ desc: p.target.value })} />
      ${i ? y`<div class="err">${((h = na[i]) == null ? void 0 : h.call(na)) ?? i}</div>` : E}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, s = this.limitValues().ports || e.limits.ports, i = Ho(this.ports, e.reserved), o = this.ports[t];
    return y`<h3>${t === "in" ? l("Inputs") : l("Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > s ? y`<div class="err">${l("At most {n}", { n: s })}</div>` : E}
      <button type="button" class="port-add" ?disabled=${o.length >= s} @click=${() => this.addPortTo(t, s)}>
        + ${t === "in" ? l("Input") : l("Output")}</button>
      ${o.length === s ? y`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n: s })}</div>` : E}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), s = pl(t, e), i = Object.keys(Ui(t, e)).length;
    return y`<details class="limits" ?open=${i > 0 || s.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = s.get(o);
      return y`<div class="row">
          <label>${((r = pn[o]) == null ? void 0 : r.call(pn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? y`<div class="err">${this.limitProblemText(o, a)}</div>` : E}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Ja(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, s = this.limitValues(), i = $a(this.code), o = kf(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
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
      }}>${l("line {n}", { n: r.line })}</a>: ${le(r.text)}` : le(r.text)}</li>`
    )}</ul>` : E}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = xa(t, this.limitValues()), s = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = pn[i]) == null ? void 0 : a.call(pn)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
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
Nr.styles = [Rs, uv];
let pt = Nr;
yt([
  z({ attribute: !1 })
], pt.prototype, "block");
yt([
  z({ attribute: !1 })
], pt.prototype, "entry");
yt([
  z({ attribute: !1 })
], pt.prototype, "wired");
yt([
  z({ attribute: !1 })
], pt.prototype, "refNames");
yt([
  z({ attribute: !1 })
], pt.prototype, "states");
yt([
  z({ attribute: !1 })
], pt.prototype, "baseUrl");
yt([
  z({ attribute: !1 })
], pt.prototype, "idError");
yt([
  z({ attribute: !1 })
], pt.prototype, "liveInputs");
yt([
  z({ attribute: !1 })
], pt.prototype, "liveOutputs");
yt([
  z({ type: Boolean })
], pt.prototype, "typeActions");
yt([
  z({ type: Boolean })
], pt.prototype, "typeSheet");
yt([
  z({ attribute: !1 })
], pt.prototype, "codePolicy");
yt([
  z({ attribute: !1 })
], pt.prototype, "codeCheck");
yt([
  z({ attribute: !1 })
], pt.prototype, "site");
yt([
  z({ attribute: !1 })
], pt.prototype, "cfgSchema");
yt([
  z()
], pt.prototype, "planId");
yt([
  z({ attribute: !1 })
], pt.prototype, "centralLoad");
yt([
  z({ attribute: !1 })
], pt.prototype, "planLoad");
yt([
  z({ attribute: !1 })
], pt.prototype, "calendarApi");
yt([
  z({ attribute: !1 })
], pt.prototype, "quickTitles");
yt([
  D()
], pt.prototype, "code");
yt([
  D()
], pt.prototype, "ports");
yt([
  D()
], pt.prototype, "limits");
yt([
  D()
], pt.prototype, "checkErrors");
yt([
  D()
], pt.prototype, "checking");
yt([
  D()
], pt.prototype, "confirmLimits");
yt([
  D()
], pt.prototype, "raw");
yt([
  D()
], pt.prototype, "touchedCurves");
yt([
  D()
], pt.prototype, "comment");
yt([
  D()
], pt.prototype, "blockId");
yt([
  D()
], pt.prototype, "expose");
yt([
  D()
], pt.prototype, "hand");
yt([
  D()
], pt.prototype, "retain");
yt([
  D()
], pt.prototype, "tp");
yt([
  D()
], pt.prototype, "hexDraft");
yt([
  D()
], pt.prototype, "copied");
yt([
  D()
], pt.prototype, "help");
yt([
  D()
], pt.prototype, "winDraft");
yt([
  D()
], pt.prototype, "descOpen");
yt([
  D()
], pt.prototype, "showAdvanced");
Rt("yaac-block-dialog", pt);
var Ev = Object.defineProperty, ps = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ev(t, e, i), i;
};
const Pr = class Pr extends ze {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(ee(this.plan).map((t) => [t.id, Qe(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Wt(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(vl(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = vl(this.values), e = (s) => (i) => s(i.target.value);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? y`<div class="err">${t.name}</div>` : E}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(ns)} .value=${this.group} .options=${this.groups}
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
            ${ee(this.plan).map(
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
Pr.styles = Rs;
let Oe = Pr;
ps([
  z({ attribute: !1 })
], Oe.prototype, "plan");
ps([
  z({ type: Boolean })
], Oe.prototype, "saved");
ps([
  D()
], Oe.prototype, "name");
ps([
  D()
], Oe.prototype, "mode");
ps([
  D()
], Oe.prototype, "cycle");
ps([
  D()
], Oe.prototype, "enabled");
ps([
  D()
], Oe.prototype, "group");
ps([
  D()
], Oe.prototype, "sheetsOn");
ps([
  z({ attribute: !1 })
], Oe.prototype, "groups");
Rt("yaac-plan-dialog", Oe);
var Tv = Object.defineProperty, bi = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Tv(t, e, i), i;
};
const Lr = class Lr extends ze {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Xn)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(Xn(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(Xn(t)) : s.delete(Xn(t)), this.picked = s;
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
      (t) => y`<label class="check"><input type="checkbox" .checked=${this.picked.has(Xn(t))}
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
Lr.styles = Rs;
let Ls = Lr;
bi([
  z()
], Ls.prototype, "from");
bi([
  z()
], Ls.prototype, "to");
bi([
  z()
], Ls.prototype, "planId");
bi([
  z({ attribute: !1 })
], Ls.prototype, "links");
bi([
  D()
], Ls.prototype, "picked");
const Xn = (n) => `${n.plan_id}/${n.block_id}`;
Rt("yaac-ref-rename-dialog", Ls);
var Av = Object.defineProperty, Po = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Av(t, e, i), i;
};
const Ci = 140, Ni = 30, Ir = class Ir extends ze {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = eg(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = Wl(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, s = e.kind ? Eh(e.kind, t.type, e.raw) : null, i = (s == null ? void 0 : s.errors) ?? {}, o = s && !Object.keys(i).length ? Ky(s.spec, t.type, Xo(s.spec)) : null;
    return y`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? y`<svg width=${Ci} height=${Ni} viewBox="0 0 ${Ci} ${Ni}" role="img"
              aria-label=${l("Preview over {span}", { span: Xs(Xo(s.spec)) })}>
              <title>${l("Preview over {span}", { span: Xs(Xo(s.spec)) })}</title>
              ${R`<rect width=${Ci} height=${Ni} rx="4"></rect><path d=${Gy(o, Ci, Ni)}></path>`}</svg>` : E}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, sg(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${Eo(t.type).map((a) => y`<option value=${a} ?selected=${e.kind === a}>${Oh(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? y`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = Uy(a), d = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return y`<label class="field">
                <span>${Hy(a)}${c ? y` <span class="hint">[${c}]</span>` : E}</span>
                ${typeof r == "boolean" ? y`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(h) => this.setField(t.id, a, h.target.checked)} />${r ? l("on") : l("off")}</span>` : y`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(h) => this.setField(t.id, a, h.target.value)} />`}
                ${i[a] ? y`<span class="err">${i[a]}</span>` : y`<span class="hint">${Number.isFinite(d) && d >= 60 ? Xs(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : E}
    </div>`;
  }
  render() {
    const t = Object.keys(Wl(this.inputs, this.rows).errors).length > 0;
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
Ir.styles = [
  Rs,
  zt`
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
let sn = Ir;
Po([
  z({ attribute: !1 })
], sn.prototype, "inputs");
Po([
  z({ attribute: !1 })
], sn.prototype, "signals");
Po([
  z()
], sn.prototype, "mode");
Po([
  D()
], sn.prototype, "rows");
Rt("yaac-signal-dialog", sn);
const uc = 50;
function mn(n) {
  var e;
  const t = (e = n.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((s) => s && typeof s.name == "string") : [];
}
function Cv(n, t, e) {
  const s = { name: t, overrides: structuredClone(e) }, i = n.findIndex((o) => o.name === t);
  return i < 0 ? [...n, s] : n.map((o, a) => a === i ? s : o);
}
function Nv(n, t) {
  return n.filter((e) => e.name !== t);
}
function Pv(n) {
  const t = new Set(n.map((s) => s.name));
  let e = n.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function fc(n, t) {
  return t.trim() ? !n.some((e) => e.name === t) && n.length >= uc ? l("At most {n} scenarios per plan", { n: uc }) : "" : l("Enter a name");
}
function Zh(n) {
  const t = n.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...n.overrides.map((s) => Number(s.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: Xs(e) });
}
function Lv(n) {
  return n.overrides.map((t) => `+${Xs(t.dt)}  ${mc[t.kind] ? l(mc[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const mc = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function ia(n, t) {
  return t && mn(n).some((e) => e.name === t) ? t : "";
}
class Iv {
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
var Dv = Object.defineProperty, mr = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Dv(t, e, i), i;
};
const Dr = class Dr extends ze {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = Pv(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || fc(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = fc(this.scenarios, t), s = this.scenarios.some((i) => i.name === t);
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
      (i) => y`<div class="item" title=${Lv(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${Zh(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : y`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Dr.styles = [
  Rs,
  zt`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let Cn = Dr;
mr([
  z({ attribute: !1 })
], Cn.prototype, "scenarios");
mr([
  z({ type: Boolean })
], Cn.prototype, "canSave");
mr([
  D()
], Cn.prototype, "name");
Rt("yaac-scenario-dialog", Cn);
function Ke(n) {
  return Array.isArray(n) ? `[${n.map(Ke).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Ke(n[t])}`).join(",")}}` : JSON.stringify(n);
}
const yc = /* @__PURE__ */ new Set(["x", "y", "sheet"]), Rv = ["name", "group", "mode", "cycle_ms", "sheets"];
function gc(n, t) {
  return Object.fromEntries(Object.entries(n).filter(([e]) => !t.has(e)));
}
const bc = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}${n.delay ? "~" : ""}`;
function jv(n, t) {
  const e = new Map(n.blocks.map((x) => [x.id, x])), s = new Map(t.blocks.map((x) => [x.id, x])), i = [...s.keys()].filter((x) => !e.has(x)), o = [...e.keys()].filter((x) => !s.has(x)), a = [], r = [];
  for (const [x, g] of e) {
    const b = s.get(x);
    b && (Ke(gc(g, yc)) !== Ke(gc(b, yc)) ? a.push(x) : Ke(g) !== Ke(b) && r.push(x));
  }
  const c = new Map(n.wires.map((x) => [bc(x), x])), d = new Map(t.wires.map((x) => [bc(x), x])), h = [...d.keys()].filter((x) => !c.has(x)).length, p = [...c.keys()].filter((x) => !d.has(x)).length, u = [...c].filter(([x, g]) => d.has(x) && Ke(g) !== Ke(d.get(x))).length, m = Rv.filter((x) => Ke(n[x] ?? (x === "group" ? "" : null)) !== Ke(t[x] ?? (x === "group" ? "" : null))), v = i.length + o.length + a.length + h + p + m.length, f = r.length + u;
  return {
    blocksAdded: i,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: h,
    wiresRemoved: p,
    wiresRerouted: u,
    settings: m,
    layoutOnly: !v && f > 0,
    same: !v && !f
  };
}
function zv(n) {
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
function Bv(n) {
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
function Fv(n) {
  return n < 1e3 ? `${n} B` : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)} kB` : `${(n / 1e6).toFixed(1)} MB`;
}
var Uv = Object.defineProperty, jn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Uv(t, e, i), i;
};
function bo(n) {
  return n ? new Date(n * 1e3).toLocaleString(Mp(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const Rr = class Rr extends ze {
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
    const e = Bv(t.kind);
    return y`${e || "—"}${t.restored_from !== void 0 ? y` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : E}
      ${t.note ? y`<div class="note">${t.note}</div>` : E}`;
  }
  row(t) {
    return y`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${bo(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${Fv(t.size)}</td>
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
                    ${e ? y`<tr class="cur"><td class="num">${e.rev}</td><td>${bo(e.ts)}</td><td>${e.user ?? "—"}</td>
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
Rr.styles = [
  Rs,
  zt`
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
let cs = Rr;
jn([
  z({ attribute: !1 })
], cs.prototype, "api");
jn([
  z()
], cs.prototype, "planId");
jn([
  z()
], cs.prototype, "planName");
jn([
  z({ type: Number })
], cs.prototype, "viewing");
jn([
  D()
], cs.prototype, "data");
jn([
  D()
], cs.prototype, "error");
Rt("yaac-history-dialog", cs);
function Lo(n, t) {
  const e = n.filter((i) => i.type === St).map((i) => ({ id: i.id, r: qt(i, Q(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), s = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = qt(i, Q(t, i)), a = e.find((r) => r.id !== i.id && qa(r.r, o));
    a && s.set(i.id, a.id);
  }
  return s;
}
function On(n, t, e) {
  const s = [...e].map((o) => n.find((a) => a.id === o && a.type === St)).filter((o) => !!o).map((o) => ({ id: o.id, r: qt(o, Q(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of n) {
    const a = qt(o, Q(t, o));
    s.some((r) => r.id !== o.id && qa(r.r, a)) && i.add(o.id);
  }
  return i;
}
const Zn = (n) => n.type === St && n.params.collapsed === !0;
function Qh(n, t, e, s) {
  return {
    type: `${St}:${n.id}`,
    category: "area",
    symbol: "",
    color: Hv,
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
const Hv = "#78909c", vc = (n) => (n.comment ?? "").split(/\r?\n/)[0].trim();
function xc(n, t, e, s) {
  return t.filter((i) => s.test(i.type) && e.get(i.id) === n.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const yn = (n, t, e) => `${n}|${t}|${e}`;
function Wv(n, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = n.filter(Zn);
  if (!s.length) return e;
  e.hidden = On(n, t, s.map((o) => o.id));
  const i = Lo(n, t);
  for (const o of s) {
    if (e.hidden.has(o.id)) continue;
    const a = xc(o, n, i, _s), r = xc(o, n, i, Os), c = (b) => String(b.params.name ?? "") || b.id, d = (b) => Math.max(0, ...b.map(($) => c($).length)), h = kn(o.params), p = Math.max(h.w, fa + 40, wt((d(a) + d(r)) * 7 + 40, A), wt(vc(o).length * 7 + 50, A)), u = be + Math.max(a.length, r.length, 1) * Pt, m = (b) => be + b * Pt + Pt / 2, v = [
      ...a.map((b, $) => ({ name: b.id, dir: "in", x: 0, y: m($) })),
      ...r.map((b, $) => ({ name: b.id, dir: "out", x: p, y: m($) }))
    ], f = Object.fromEntries([...a, ...r].map((b) => [b.id, c(b)])), x = (b) => {
      var $;
      return (($ = Q(t, b)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, g = Qh(
      o,
      a.map((b) => ({ name: b.id, type: x(b) })),
      r.map((b) => ({ name: b.id, type: x(b) })),
      { w: p, h: u, ports: v, labels: f, collapsed: !0, area: h }
    );
    g.symbol = vc(o), e.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const b of a)
      e.shown.set(yn(b.id, "IN", "in"), { id: o.id, port: b.id }), e.real.set(yn(o.id, b.id, "in"), { id: b.id, port: "IN" });
    for (const b of r)
      e.shown.set(yn(b.id, "OUT", "out"), { id: o.id, port: b.id }), e.real.set(yn(o.id, b.id, "out"), { id: b.id, port: "OUT" });
  }
  return e;
}
function Vv(n, t, e, s) {
  const i = (c, d) => e.filter((h) => c.test(h.type)).flatMap((h) => {
    const p = At(h, Q(s, h)).find((u) => u.dir === d);
    return p ? [{ name: h.id, dir: d, x: d === "in" ? 0 : t.width, y: p.y - n.y, type: Q(s, h).inputs.IN }] : [];
  }).sort((h, p) => h.y - p.y), o = i(_s, "in"), a = i(Os, "out"), r = Qh(n, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: d, x: h, y: p }) => ({ name: c, dir: d, x: h, y: p }))
  });
  return { block: { id: n.id, type: r.type, x: n.x, y: n.y, params: {} }, entry: r };
}
const qv = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/, tp = /^[A-Za-z0-9_]+$/, $c = 2 * A, ep = (n) => _s.test(n.type) || Os.test(n.type), Ia = (n, t) => n.y - t.y || n.x - t.x;
function wc(n, t) {
  const e = n.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let i = 2;
  for (; s.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function sp(n, t, e, s) {
  const i = [];
  for (const o of n)
    qv.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !s.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !s.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, d) => c && a.indexOf(c) !== d))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function kc(n, t, e) {
  const s = structuredClone(n);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function Kv(n, t, e) {
  const s = structuredClone(n);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function Mc(n, t, e) {
  var b;
  const s = n.block(t);
  if ((s == null ? void 0 : s.type) !== St) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = n.plan.blocks, o = On(i, n.catalog, [t]), a = Lo(i, n.catalog), r = i.filter(($) => a.get($.id) === t && ep($)), c = r.filter(($) => _s.test($.type)).sort(Ia), d = r.filter(($) => Os.test($.type)).sort(Ia), h = new Set(r.map(($) => $.id)), p = i.filter(($) => o.has($.id)), u = sp(p, c, d, h), m = new Set(c.map(($) => $.id)), v = new Set(d.map(($) => $.id));
  for (const $ of n.plan.wires) {
    const O = o.has($.from[0]), w = o.has($.to[0]);
    O !== w && (w && !(m.has($.to[0]) && $.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), O && !(v.has($.from[0]) && $.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), tp.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const f = $c - Math.round(s.x / A) * A, x = $c - Math.round(s.y / A) * A;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((b = e.desc) == null ? void 0 : b.trim()) ?? "",
    rev: 0,
    inputs: c.map(($) => $.id),
    outputs: d.map(($) => $.id),
    blocks: [kc(s, f, x), ...p.map(($) => kc($, f, x))],
    wires: n.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => Kv($, f, x))
  }, problems: u };
}
function Gv(n, t, e) {
  var m, v, f, x;
  const s = n.block(t), i = On(n.plan.blocks, n.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = n.newId(Ts(e.id)), r = { id: a, type: Ts(e.id), x: s.x, y: s.y, params: {} }, c = [];
  for (const g of e.inputs) (v = (m = n.block(g)) == null ? void 0 : m.neg) != null && v.includes("IN") && c.push(g);
  c.length && (r.neg = c);
  for (const g of e.outputs) {
    const b = n.block(g);
    (f = b == null ? void 0 : b.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[g] = structuredClone(b.expose.OUT)), (x = b == null ? void 0 : b.hand) != null && x.OUT && ((r.hand ?? (r.hand = {}))[g] = structuredClone(b.hand.OUT));
  }
  s.sheet && (r.sheet = s.sheet);
  const d = new Set(e.inputs), h = new Set(e.outputs), p = [];
  for (const g of n.plan.wires) {
    const b = o.has(g.from[0]), $ = o.has(g.to[0]);
    b !== $ && ($ && d.has(g.to[0]) && p.push({ from: g.from, to: [a, g.to[0]], ...g.delay ? { delay: !0 } : {} }), b && h.has(g.from[0]) && p.push({ from: [a, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const u = n.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new De([new er(u), new En([r], p)], l("Replace area with block")), id: a };
}
const Xv = (n) => `${Ds}${n}`;
function np(n) {
  const t = md(Xv(n.id), n.name);
  return t.rev = n.rev, t.blocks = structuredClone(n.blocks), t.wires = structuredClone(n.wires), t;
}
function Jv(n, t, e) {
  const s = np(n), i = /* @__PURE__ */ new Set();
  for (const o of s.blocks)
    n.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: s, fed: i };
}
function Yv(n, t, e) {
  const s = n.blocks.map((v) => {
    const f = structuredClone(v);
    return delete f.sheet, f;
  }), i = Lo(s, t), o = s.filter((v) => v.type === St && !i.has(v.id)), a = o.length === 1 ? o[0].id : void 0, r = s.filter((v) => ep(v) && (!i.has(v.id) || i.get(v.id) === a)), c = (v, f) => {
    const x = new Set(f.map((b) => b.id)), g = v.filter((b) => x.has(b));
    return [...g, ...f.filter((b) => !g.includes(b.id)).sort(Ia).map((b) => b.id)];
  }, d = r.filter((v) => _s.test(v.type)), h = r.filter((v) => Os.test(v.type)), p = new Set(r.map((v) => v.id)), u = sp(s, d, h, p);
  s.some((v) => v.type === Ts(e.id)) && u.push(l("A block type cannot contain itself"));
  for (const v of s)
    p.has(v.id) && (delete v.expose, delete v.hand);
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
function Zv(n, t) {
  return [
    ...Object.entries(n.plans).map(([s, i]) => `• ${l("Plan")} ${t(s)}: ${i[0] ?? ""}`),
    ...Object.entries(n.types).map(([s, i]) => `• ${l("Block type")} ${s}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var Qv = Object.defineProperty, Ue = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Qv(t, e, i), i;
};
const jr = class jr extends ze {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || wc(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : tp.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
      this.name = o.target.value, this.idTouched || (this.newId = wc(this.name, this.taken));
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
jr.styles = Rs;
let pe = jr;
Ue([
  z()
], pe.prototype, "mode");
Ue([
  z()
], pe.prototype, "typeId");
Ue([
  z()
], pe.prototype, "typeName");
Ue([
  z()
], pe.prototype, "desc");
Ue([
  z({ attribute: !1 })
], pe.prototype, "taken");
Ue([
  z({ attribute: !1 })
], pe.prototype, "problems");
Ue([
  z({ attribute: !1 })
], pe.prototype, "usedBy");
Ue([
  D()
], pe.prototype, "name");
Ue([
  D()
], pe.prototype, "newId");
Ue([
  D()
], pe.prototype, "text");
Ue([
  D()
], pe.prototype, "replace");
Rt("yaac-type-dialog", pe);
function ip(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function tx(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Ya(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Sc(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(jd).filter((d) => n.catalog.has(d.type)).map((d) => {
    const h = n.newId(d.type, i);
    return i.add(h), o.set(d.id, h), { ...structuredClone(d), id: h, x: d.x + e, y: d.y + s };
  }), r = t.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] }));
  nm(a);
  const c = new En(a, r);
  return c.label = l("Paste"), c;
}
function ex(n, t, e, s) {
  const i = ip(n, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function sx(n, t) {
  const e = `snip_${n.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let i = e;
  for (let o = 2; s.has(i); o++) i = `${e}_${o}`;
  return i;
}
function nx(n) {
  const t = n.length;
  return t >= 4 && n[t - 2].x === n[t - 3].x && n[t - 2].y !== n[t - 3].y ? n[t - 3].y : n[t - 1].y;
}
function yr(n, t = {}) {
  if (!(n != null && n.commutative)) return [];
  const e = ue(n, t), s = n.commutative.filter((i) => i in e);
  return s.length >= 2 ? s : [];
}
function _c(n, t, e, s) {
  var a, r;
  const i = new Map(n.map((c) => [c.id, At({ ...c, ...s == null ? void 0 : s.get(c.id) }, Q(e.catalog, c))])), o = [];
  for (const c of t) {
    const d = (a = i.get(c.from[0])) == null ? void 0 : a.find((p) => p.dir === "out" && p.name === c.from[1]), h = (r = i.get(c.to[0])) == null ? void 0 : r.find((p) => p.dir === "in" && p.name === c.to[1]);
    d && h && o.push({ to: c.to, a: d, b: h });
  }
  return o;
}
function vo(n, t, e, s = "source") {
  const i = /* @__PURE__ */ new Map();
  for (const a of e) (i.get(a.to[0]) ?? i.set(a.to[0], []).get(a.to[0])).push(a);
  const o = [];
  for (const a of n) {
    const r = i.get(a.id);
    if (!r || r.length < 2) continue;
    const c = yr(Q(t.catalog, a), a.params);
    if (!c.length || c.some((u) => a.tparams && u in a.tparams)) continue;
    const d = [];
    for (const u of c) {
      const m = r.filter((v) => v.to[1] === u);
      m.length === 1 && ya(m[0].a, m[0].b) && d.push({ port: u, y: s === "approach" ? m[0].via ?? m[0].a.y : m[0].a.y, s: m[0].a.y, i: d.length });
    }
    const h = [...d].sort((u, m) => u.y - m.y || u.s - m.s || u.i - m.i), p = {};
    h.forEach((u, m) => {
      u.port !== d[m].port && (p[u.port] = d[m].port);
    }), Object.keys(p).length && o.push({ id: a.id, map: p });
  }
  return o;
}
function ix(n, t) {
  const e = new Map(t.map((s) => [s.id, s.map]));
  return n.map((s) => {
    var i;
    return { ...s, to: [s.to[0], ((i = e.get(s.to[0])) == null ? void 0 : i[s.to[1]]) ?? s.to[1]] };
  });
}
function Oc(n, t) {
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
function ox(n) {
  return n.map((t) => ({ id: t.id, map: Object.fromEntries(Object.entries(t.map).map(([e, s]) => [s, e])) }));
}
function ax(n, t, e) {
  const s = new Set(yr(Q(n.catalog, t), t.params)), i = Object.keys(e), o = new Set(Object.values(e));
  return i.every((a) => s.has(a) && o.has(a)) && o.size === i.length;
}
class Pi {
  constructor(t, e = l("Untangle inputs")) {
    this.swaps = t, this.label = e, this.prev = [], this.prevTo = /* @__PURE__ */ new Map();
  }
  do(t) {
    var e;
    this.prev = [], this.prevTo.clear();
    for (const { id: s, map: i } of this.swaps) {
      const o = t.block(s);
      if (!o || !ax(t, o, i)) continue;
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
function Li(n) {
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
function rx(n, t) {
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
const Ec = 1600, lx = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], cx = 2, Tc = A, dx = 2 * A, oa = 4, Ac = 5 * A, hx = 2, px = [1, 3 / 4, 9 / 16], ux = 1.25, fx = 3, mx = 6, yx = 2 * A, gx = 26, bx = 4, vx = 4 * A, xx = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Da = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;
function $x(n, t, e) {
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
function Cc(n, t, e, s, i = /* @__PURE__ */ new Set(), o = Tc) {
  var Xt, nt, ot;
  const a = new Map(n.map((M) => [M.id, M])), r = (M) => {
    const N = a.get(M);
    return Kt(Q(e.catalog, N), N.params, N.comment);
  }, c = new Map(n.map((M) => [M.id, _d(M, r(M.id).w)])), d = (M) => c.get(M).ext, h = (M) => Object.keys(ue(Q(e.catalog, a.get(M)), a.get(M).params)), p = new Map(
    n.map((M) => {
      const N = new Set(h(M.id).filter((j) => !i.has(`${M.id}.${j}`)));
      return [M.id, Uf(M, Q(e.catalog, M), N)];
    })
  ), u = (M) => Math.max(d(M), p.get(M)), m = new Map(n.map((M) => [M.id, []])), v = new Map(n.map((M) => [M.id, []]));
  for (const M of t)
    M.from[0] !== M.to[0] && ((Xt = m.get(M.to[0])) == null || Xt.push(M), (nt = v.get(M.from[0])) == null || nt.push(M));
  for (const [M, N] of m) {
    const j = h(M);
    N.sort((q, H) => j.indexOf(q.to[1]) - j.indexOf(H.to[1]));
  }
  const f = (M) => !m.get(M).length, x = (M) => new Set(m.get(M).filter((N) => f(N.from[0])).map((N) => N.from[0])), g = (M) => new Set(v.get(M).map((N) => N.to[0])), b = (M, N) => {
    const j = /* @__PURE__ */ new Set([M]), q = [M];
    for (; q.length; )
      for (const H of g(q.pop())) {
        if (H === N) return !0;
        j.has(H) || j.add(H) && q.push(H);
      }
    return !1;
  }, $ = new Set(n.filter((M) => x(M.id).size >= oa).map((M) => M.id)), O = (M, N) => M !== N && $.has(N) && !b(M, N) && !b(N, M), w = new Set([...$].filter((M) => [...x(M)].some((N) => [...g(N)].some((j) => O(M, j))))), S = (M) => {
    const N = new Set(m.get(M).map((j) => j.from[0]));
    return N.size === 1 ? [...N][0] : void 0;
  }, P = (M) => {
    var W;
    const N = a.get(S(M)), j = Object.keys(((W = Q(e.catalog, N)) == null ? void 0 : W.outputs) ?? {}), q = At({ ...N, x: 0, y: 0 }, Q(e.catalog, N)).filter((Z) => Z.dir === "out"), H = (Z) => {
      var it;
      return ((it = q.find((K) => K.name === Z)) == null ? void 0 : it.y) ?? j.indexOf(Z);
    };
    return Math.min(...m.get(M).map((Z) => H(Z.from[1])));
  }, k = (M) => Da.test(a.get(M).type) && !f(M), L = (M) => {
    var N;
    return k(M) || !f(M) && !v.get(M).length && ((N = Q(e.catalog, a.get(M))) == null ? void 0 : N.category) === "io" && !$.has(M);
  }, U = new Map(n.map((M) => [M.id, []])), G = /* @__PURE__ */ new Map(), X = (M) => {
    G.set(M, 1);
    for (const N of v.get(M)) {
      const j = N.to[0];
      G.get(j) !== 1 && (U.get(M).includes(j) || U.get(M).push(j), G.has(j) || X(j));
    }
    G.set(M, 2);
  }, st = [...n].sort((M, N) => M.y - N.y || M.x - N.x);
  st.forEach((M) => f(M.id) && !G.has(M.id) && X(M.id)), st.forEach((M) => !G.has(M.id) && X(M.id));
  const et = new Map(n.map((M) => [M.id, /* @__PURE__ */ new Set()]));
  for (const [M, N] of U) for (const j of N) et.get(j).add(M);
  const at = /* @__PURE__ */ new Map(), Lt = /* @__PURE__ */ new Map(), He = /* @__PURE__ */ new Map();
  let Et = 0;
  const $e = (M, N) => {
    at.set(M, N);
    let j = m.get(M).filter((Z) => et.get(M).has(Z.from[0]));
    const q = j.filter((Z) => !at.has(Z.from[0]) && !(w.has(M) && f(Z.from[0]))), H = (Z) => !(s.skipControl && xx.has(Z.to[1]));
    let W = q.find((Z) => H(Z) && !f(Z.from[0])) ?? q.find(H) ?? q.find((Z) => !f(Z.from[0]));
    W && new Set(q.slice(0, q.indexOf(W)).map((Z) => Z.from[0])).size >= cx && (W = q.find(H) ?? W), W && (Lt.set(M, W), $e(W.from[0], N)), w.has(M) && (j = [...j.filter((Z) => g(Z.from[0]).size < 2), ...j.filter((Z) => g(Z.from[0]).size >= 2)]);
    for (const Z of j)
      at.has(Z.from[0]) || (He.set(Z.from[0], M), $e(Z.from[0], Et++));
  }, an = $x(
    st.filter((M) => Da.test(M.type) || !v.get(M.id).length && !f(M.id)).map((M) => M.id),
    (M) => v.get(M).length ? void 0 : S(M),
    P
  ).map((M) => a.get(M));
  for (const M of an) at.has(M.id) || $e(M.id, Et++);
  for (const M of st) at.has(M.id) || $e(M.id, Et++);
  const Te = (M) => new Set(m.get(M).filter((N) => N.from[0] !== M && !et.get(M).has(N.from[0])).map((N) => N.from.join("."))).size, vi = (M) => new Set(m.get(M).filter((N) => f(N.from[0])).map((N) => N.from.join("."))).size, We = [], Ae = /* @__PURE__ */ new Set(), xi = (M) => {
    Ae.add(M), U.get(M).forEach((N) => !Ae.has(N) && xi(N)), We.push(M);
  };
  st.forEach((M) => !Ae.has(M.id) && xi(M.id)), We.reverse();
  const we = /* @__PURE__ */ new Map();
  if ((s.fold ?? 1) > 1) {
    for (const M of [...He.keys()].filter(f).sort((N, j) => at.get(N) - at.get(j))) {
      const N = He.get(M);
      we.set(N, [...we.get(N) ?? [], M]);
    }
    for (const [M, N] of we) (N.length < oa || w.has(M)) && we.delete(M);
  }
  const C = /* @__PURE__ */ new Map();
  if (s.centre)
    for (let M = 0; M < Et; M++) {
      const N = We.find((j) => at.get(j) === M && !f(j));
      N && vi(N) >= oa && !we.has(N) && !w.has(N) && C.set(M, N);
    }
  const T = new Set(C.values()), _ = (M) => {
    const N = vi(M), j = T.has(M) ? Math.ceil((N - 1) / 2) : N - 1;
    return j >= 3 ? (j - 1 + Te(M)) * A + Ac : 0;
  }, I = (M, N) => Math.ceil((r(M).w + Math.max(s.gap, d(M) + u(N) + 30, _(N) + (we.has(N) ? d(M) : 0))) / A) * A, V = [], Y = /* @__PURE__ */ new Map(), ut = (M) => {
    const N = Y.get(M);
    return N.run.get(M).back + N.col.get(M) * N.run.get(M).cs;
  }, mt = /* @__PURE__ */ new Map();
  for (const [M, N] of we) {
    const j = (ot = Lt.get(M)) == null ? void 0 : ot.from[0], q = j !== void 0 && f(j) && at.get(j) === at.get(M) ? [j] : [], H = [...q, ...N], W = [], Z = (B) => `${r(B).w}x${r(B).h}`;
    for (const B of s.runs ? H : [])
      W.length && Z(W[W.length - 1][0]) === Z(B) ? W[W.length - 1].push(B) : W.push([B]);
    for (let B = 0; B < W.length && W.length > 1; )
      W[B].length >= fx ? B++ : B ? W.splice(B - 1, 2, [...W[B - 1], ...W[B]]) : W.splice(0, 2, [...W[0], ...W[1]]);
    W.length || W.push(H);
    const it = { to: M, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    V.push(it);
    let K = 0;
    for (const B of W) {
      const tt = Math.min(s.fold, Math.max(W.length > 1 ? Math.min(2, B.length) : 1, Math.floor(B.length / 2))), Tt = Math.max(...B.map(u)) + Math.max(...B.map((Mt) => r(Mt).w + d(Mt))), ie = (Mt) => Math.max(s.gap, d(Mt) + u(M) + 30, Math.max(Ac, _(M) - K * A) + d(Mt)), Jt = { cs: Math.ceil((Tt + yx) / A) * A, back: Math.ceil(Math.max(...B.map((Mt) => r(Mt).w + ie(Mt))) / A) * A, right: 0 }, Yt = B.filter((Mt) => !q.includes(Mt));
      for (const Mt of B) {
        const Bt = Yt.indexOf(Mt);
        it.col.set(Mt, Bt < 0 ? 0 : s.farFirst ? tt - 1 - Bt % tt : (Bt + B.length - Yt.length) % tt), it.run.set(Mt, Jt), Y.set(Mt, it);
      }
      K += B.length;
    }
    mt.set(M, Math.ceil(Math.max(...H.map((B) => ut(B) + u(B))) / A) * A);
  }
  const Ot = (M, N) => {
    var j;
    return ((j = Y.get(M)) == null ? void 0 : j.to) === N ? ut(M) : I(M, N);
  }, Ct = (M) => {
    const N = new Map(n.map((H) => [H.id, 0]));
    for (const H of V) {
      const W = Math.max(...[...H.col.keys()].map(ut));
      for (const Z of H.col.keys()) N.set(Z, W - ut(Z));
    }
    const j = () => {
      for (const H of We)
        for (const W of U.get(H))
          M.has(`${H}>${W}`) || N.set(W, Math.max(N.get(W), N.get(H) + Math.max(Ot(H, W), f(H) ? 0 : mt.get(W) ?? 0)));
    };
    j();
    for (let H = 0; !s.ragged && H < 8; H++) {
      const W = [...new Set(N.values())].sort((it, K) => it - K), Z = /* @__PURE__ */ new Map();
      for (let it = W.length - 1; it >= 0; it--) Z.set(W[it], it + 1 < W.length && W[it + 1] - W[it] <= dx ? Z.get(W[it + 1]) : W[it]);
      if (W.every((it) => Z.get(it) === it)) break;
      for (const [it, K] of N) N.set(it, Z.get(K));
      j();
    }
    const q = Math.ceil(Math.max(0, ...n.filter((H) => !L(H.id)).map((H) => N.get(H.id) + r(H.id).w + s.gap)) / A) * A;
    for (const H of n) L(H.id) && N.set(H.id, Math.max(N.get(H.id), q));
    return { x: N, width: Math.max(0, ...n.map((H) => N.get(H.id) + r(H.id).w)) };
  };
  let $t = Ct(/* @__PURE__ */ new Set());
  if (s.wrap && !we.size && $t.width > Ec) {
    const M = (q, H) => {
      for (const W of et.get(q)) H.has(W) || (H.add(W), M(W, H));
      return H;
    }, N = /* @__PURE__ */ new Map();
    for (let q = 0; q < Et; q++) {
      const H = /* @__PURE__ */ new Set();
      for (const it of n) at.get(it.id) === q && M(it.id, H);
      const W = /* @__PURE__ */ new Set([q, ...[...H].filter((it) => !f(it)).map((it) => at.get(it))]), Z = [];
      for (const [it, K] of U) for (const B of K) W.has(at.get(it)) && !W.has(at.get(B)) && Z.push(`${it}>${B}`);
      Z.length && N.set([...W].sort().join(","), Z);
    }
    const j = /* @__PURE__ */ new Set();
    for (let q = 0; q < 6 && $t.width > Ec; q++) {
      let H = null;
      for (const W of N.values()) {
        if (W.every((K) => j.has(K))) continue;
        const Z = /* @__PURE__ */ new Set([...j, ...W]);
        if (n.some((K) => et.get(K.id).size && [...et.get(K.id)].every((B) => Z.has(`${B}>${K.id}`)))) continue;
        const it = Ct(Z);
        (!H || it.width < H.c.width) && (H = { links: W, c: it });
      }
      if (!H || H.c.width > $t.width * 0.9) break;
      H.links.forEach((W) => j.add(W)), $t = H.c;
    }
  }
  const gt = $t.x;
  for (const M of V) {
    const N = [...M.col.keys()], j = (q) => gt.get(M.to) - ut(q);
    if (N.every((q) => j(q) >= gt.get(q) && U.get(q).every((H) => j(q) + Ot(q, H) <= gt.get(H)))) for (const q of N) gt.set(q, j(q));
    for (const q of N) {
      const H = M.run.get(q);
      H.right = Math.max(H.right, gt.get(q) + r(q).w + d(q));
    }
    M.right = Math.max(...N.map((q) => M.run.get(q).right));
  }
  const bt = (M, N, j) => {
    var q;
    return ((q = At({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).find((H) => H.dir === N && H.name === j)) == null ? void 0 : q.y) ?? 0;
  }, _t = (M) => {
    const N = new Set(v.get(M).map((j) => j.from[1]));
    return At({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).filter((j) => j.dir === "out" && N.has(j.name)).map((j) => j.y).sort((j, q) => j - q);
  }, It = (M) => {
    var N;
    return ((N = At({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M)))[0]) == null ? void 0 : N.y) ?? 0;
  }, fe = (M) => {
    const N = /* @__PURE__ */ new Map(), j = [], q = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), W = (K, B) => {
      const tt = Lt.get(K), Tt = h(K), ie = Math.min(...m.get(K).filter((Jt) => Jt.from[0] === B).map((Jt) => Tt.indexOf(Jt.to[1])));
      return tt && N.has(K) && ie > Tt.indexOf(tt.to[1]) ? N.get(K).y + bt(K, "in", tt.to[1]) : -1 / 0;
    };
    let Z = 0, it = -1 / 0;
    for (let K = 0; K < Et; K++) {
      const B = We.filter((F) => at.get(F) === K);
      if (!B.length) continue;
      const tt = /* @__PURE__ */ new Map();
      for (const F of B) {
        const J = Lt.get(F);
        tt.set(F, J && tt.has(J.from[0]) ? tt.get(J.from[0]) + bt(J.from[0], "out", J.from[1]) - bt(F, "in", J.to[1]) : 0);
      }
      for (const F of B) {
        let J = 0;
        for (const Ut of m.get(F)) {
          const Zt = Ut.from[0];
          if (Ut === Lt.get(F) || !tt.has(Zt) || Zt === F) continue;
          const $i = gt.get(Zt) + r(Zt).w, wi = gt.get(F), Fn = B.filter((Ce) => Ce !== Zt && Ce !== F && gt.get(Ce) < wi && gt.get(Ce) + r(Ce).w > $i);
          if (!Fn.length) continue;
          const Do = tt.get(F) + bt(F, "in", Ut.to[1]), wp = Fn.map((Ce) => tt.get(Ce) - 16), Hr = Fn.map((Ce) => tt.get(Ce) + r(Ce).h + c.get(Ce).h);
          Do > Math.min(...wp) && Do < Math.max(...Hr) && (J = Math.max(J, Math.max(...Hr) + ht - Do));
        }
        if (!J) continue;
        J = Math.ceil(J / A) * A;
        const lt = /* @__PURE__ */ new Set([F]);
        for (const Ut of B) {
          const Zt = Lt.get(Ut);
          Zt && lt.has(Zt.from[0]) && lt.add(Ut);
        }
        for (const Ut of lt) tt.set(Ut, tt.get(Ut) + J);
      }
      const Tt = M.get(K) ?? 0;
      if (Tt)
        for (const F of B) f(F) || tt.set(F, tt.get(F) + Tt);
      const ie = Math.min(...tt.values()), Jt = ie - Sx(ht - (tt.get(B[0]) - ie + It(B[0])), A), Yt = B.map((F) => {
        const J = r(F);
        return { id: F, x: gt.get(F) - u(F), dy: tt.get(F) - Jt, w: J.w + u(F) + d(F), h: J.h + c.get(F).h };
      });
      for (const F of B) {
        const J = Lt.get(F);
        if (!J || !tt.has(J.from[0])) continue;
        const lt = gt.get(J.from[0]) + r(J.from[0]).w;
        gt.get(F) > lt && Yt.push({ id: "", x: lt, dy: tt.get(F) - Jt + bt(F, "in", J.to[1]), w: gt.get(F) - lt, h: 0, row: !0 });
      }
      const Mt = B.length === 1 && f(B[0]) ? B : [], Bt = Mt.length ? Y.get(B[0]) : void 0, oe = Bt ? _t(B[0]) : [];
      if (Bt && oe.length) {
        const F = gt.get(B[0]) + r(B[0]).w, J = Bt.right;
        J > F && Yt.push({ id: "", x: F, dy: Yt[0].dy + oe[0], w: J - F, h: oe[oe.length - 1] - oe[0] });
      }
      if (!Bt)
        for (const F of B)
          for (const J of v.get(F)) {
            const lt = V.find((Zt) => Zt.to === J.to[0]), Ut = gt.get(F) + r(F).w;
            lt && at.get(lt.to) !== K && lt.right > Ut && Yt.push({ id: "", x: Ut, dy: tt.get(F) - Jt + bt(F, "out", J.from[1]), w: lt.right - Ut, h: 0 });
          }
      const ke = (F, J) => F.src && (Mt.length || J.id && f(J.id)) || F.out && (Me || J.id && L(J.id)) ? Math.min(F.lines && o === Tc ? ht : o, s.vgap) : s.vgap, yp = (F, J, lt) => F.row ? lt.wire ? J > lt.y - A && J < lt.y + lt.h + A : J > lt.y - ht && J < lt.y + lt.h + ht + 2 : !F.id && lt.wire ? J < lt.y + lt.h + A && lt.y < J + F.h + A : F.id ? lt.wire ? J - 16 - ht < lt.y + lt.h && lt.y < J + F.h + A : J < lt.y + lt.h + Math.max(ke(lt, F), Bt && lt.src ? gx : 0) && lt.y < J + F.h : J < lt.y + lt.h + ke(lt, F) && lt.y - ht < J + F.h, Ur = (F) => Yt.some((J) => j.some((lt) => J.x < lt.x + lt.w + 30 && lt.x < J.x + J.w + 30 && yp(J, F + J.dy, lt))), gp = Bt ? Math.max(H.get(Bt) ?? -1 / 0, W(Bt.to, B[0])) : 0, bp = Bt && Math.max(q.get(at.get(Bt.to)) ?? 0, oe.length ? Math.ceil((gp + A - oe[0] - Yt[0].dy) / A) * A : 0), Me = B.length === 1 && L(B[0]) ? m.get(B[0])[0] : void 0, vp = B.some((F) => w.has(F)) ? Math.min(Z, Math.max(0, it)) : Me && N.has(Me.from[0]) ? Math.min(Z, N.get(Me.from[0]).y) : Z, xp = Me ? [...g(Me.from[0])].filter((F) => F !== B[0] && N.has(F) && L(F)).map((F) => N.get(F).y) : [];
      let me = bp ?? Math.floor(Math.max(vp, ...xp) / A) * A;
      const $p = (F, J) => N.get(J).x - (gt.get(F) + r(F).w) <= I(F, J), js = (Bt || Mt.some((F) => [...g(F)].some((J) => w.has(J))) ? [] : Mt).flatMap((F) => v.get(F).filter((J) => N.has(J.to[0]) && !T.has(J.to[0]) && $p(F, J.to[0])).map((J) => ({ id: F, w: J })))[0], Bn = js ? N.get(js.w.to[0]).y + bt(js.w.to[0], "in", js.w.to[1]) - bt(js.id, "out", js.w.from[1]) - (tt.get(js.id) - Jt) : (
        // (an output: level with the output feeding it)
        Me && N.has(Me.from[0]) && N.get(Me.from[0]).y + bt(Me.from[0], "out", Me.from[1]) - bt(B[0], "in", Me.to[1]) - Yt[0].dy
      );
      if (Bn !== void 0 && Bn !== !1 && Bn >= me && !Ur(Bn)) me = Bn;
      else for (; Ur(me); ) me += A;
      for (const F of Yt) {
        if (!F.id) {
          F.row || j.push({ x: F.x, y: me + F.dy, w: F.w, h: F.h, src: !0, wire: !0 });
          continue;
        }
        N.set(F.id, { x: F.x + u(F.id), y: me + F.dy }), j.push({ x: F.x, y: me + F.dy - 16, w: F.w, h: F.h + 16, src: f(F.id), out: L(F.id), lines: c.get(F.id).h > 21 });
        const J = Y.get(F.id), lt = J ? _t(F.id) : [];
        J && lt.length && H.set(J, Math.max(H.get(J) ?? -1 / 0, me + F.dy + lt[lt.length - 1]));
        const Ut = we.has(F.id) ? Lt.get(F.id) : void 0;
        if (Ut && tt.has(Ut.from[0])) {
          const Zt = Ut.from[0], $i = gt.get(Zt) + r(Zt).w, wi = me + F.dy + bt(F.id, "in", Ut.to[1]), Fn = me + tt.get(Zt) - Jt + r(Zt).h + c.get(Zt).h;
          j.push({ x: $i, y: wi, w: gt.get(F.id) - $i, h: Math.max(0, Fn - wi), src: !0, wire: !0 });
        }
      }
      q.set(K, me), B.some((F) => w.has(F)) && (it = me), Z = Math.max(Z, me);
    }
    return N;
  };
  let Nt = fe(/* @__PURE__ */ new Map());
  const Gt = /* @__PURE__ */ new Map();
  for (const [M, N] of C) {
    const j = Nt.get(N), q = m.get(N).filter((W) => f(W.from[0]) && Nt.has(W.from[0])).map((W) => Nt.get(W.from[0]).y + bt(W.from[0], "out", W.from[1]) - j.y - bt(N, "in", W.to[1])).sort((W, Z) => W - Z), H = Math.round(q[q.length >> 1] / A) * A;
    H >= A && Gt.set(M, H);
  }
  return Gt.size && (Nt = fe(Gt)), Nt;
}
function Nc(n, t, e) {
  const s = t.flatMap((i) => {
    const o = n.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = Q(e.catalog, i);
    return [qt(a, r), ...Is(a, r)].filter((c) => !!c);
  });
  return s.length ? {
    w: Math.max(...s.map((i) => i.x + i.w)) - Math.min(...s.map((i) => i.x)),
    h: Math.max(...s.map((i) => i.y + i.h)) - Math.min(...s.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function Ii(n, t, e, s, i, o) {
  const a = (u) => {
    const { w: m, h: v } = Nc(u, n, e);
    return v / Math.max(m, 1);
  }, r = (u) => Math.min(...px.map((m) => Math.max(u / m, m / u))), c = Cc(n, t, e, s, i, o);
  if (a(c) <= hx) return c;
  const d = (u) => {
    const { w: m, h: v } = Nc(u, n, e);
    return (Ki(n, t, e, u) + m * v / 1e3) * (1 + (r(v / Math.max(m, 1)) - 1) / 4);
  };
  let h = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const p = /* @__PURE__ */ new Set();
  for (let u = 2; u <= mx; u++)
    for (const m of [!0, !1])
      for (const v of [!1, !0]) {
        const f = Cc(n, t, e, { ...s, fold: u, farFirst: v, runs: m }, i, o), x = gr(f);
        if (p.has(x)) continue;
        p.add(x);
        const g = { pos: f, off: Math.max(r(a(f)), ux), cost: d(f) };
        (g.off < h.off - 1e-6 || g.off < h.off + 1e-6 && g.cost < h.cost) && (h = g);
      }
  return h.pos;
}
const Pc = (n) => n.slice(1, -1).filter((t, e) => n[e].x === t.x != (t.x === n[e + 2].x)).length;
function wx(n, t, e, s, i) {
  const o = new Map(t.map((d) => [d.id, d])), a = /* @__PURE__ */ new Map();
  for (const d of e) for (const h of /* @__PURE__ */ new Set([d.from[0], d.to[0]])) a.set(h, (a.get(h) ?? 0) + 1);
  const r = (d, h) => {
    const p = { ...o.get(d), ...n.get(d) }, u = Q(s.catalog, p);
    return [qt(p, u), ...Is(p, u)].filter((m) => !!m).map((m) => ({ x: m.x - h, y: m.y - h, w: m.w + 2 * h, h: m.h + 2 * h }));
  };
  let c = xo(n, t, e, s);
  for (let d = 0; d < c.routes.length; d++) {
    const h = c.routes[d], p = Pc(h);
    if (!p) continue;
    let u = { y: h[0].y, len: -1 };
    for (let f = 1; f < h.length; f++) h[f].y === h[f - 1].y && Math.abs(h[f].x - h[f - 1].x) > u.len && (u = { y: h[f].y, len: Math.abs(h[f].x - h[f - 1].x) });
    const [m, v] = c.ends[d];
    for (const [f, x] of [[m, u.y - h[0].y], [v, u.y - h[h.length - 1].y]]) {
      if (a.get(f) !== 1 || !x || Math.abs(x) > vx) continue;
      const g = n.get(f);
      g.y += x;
      const b = r(f, bx), O = !t.some((S) => S.id !== f && r(S.id, 0).some((P) => b.some((k) => Ka(k, P)))) ? xo(n, t, e, s) : void 0, w = O && Pc(O.routes[d]) < p ? gn($s(n, t, e, s)) : 1 / 0;
      if (w <= i) {
        i = w, c = O;
        break;
      }
      g.y -= x;
    }
  }
  return i;
}
function Ki(n, t, e, s) {
  const i = new Map(n.map((h) => [h.id, { ...h, ...s.get(h.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const h of t) {
    const p = i.get(h.from[0]), u = i.get(h.to[0]);
    if (!p || !u) continue;
    const m = At(p, Q(e.catalog, p)).find((f) => f.dir === "out" && f.name === h.from[1]), v = At(u, Q(e.catalog, u)).find((f) => f.dir === "in" && f.name === h.to[1]);
    !m || !v || (o.push({ x1: m.x, y1: m.y, x2: v.x, y2: v.y }), a += Math.abs(v.x - m.x) + Math.abs(v.y - m.y), Math.abs(v.y - m.y) > 1 && r++, v.x < m.x && c++);
  }
  let d = 0;
  for (let h = 0; h < o.length; h++)
    for (let p = h + 1; p < o.length; p++) {
      const u = o[h], m = o[p];
      Math.min(u.x2, m.x2) - Math.max(u.x1, m.x1) > 0 && (u.y1 - m.y1) * (u.y2 - m.y2) < 0 && d++;
    }
  return d * 1e3 + c * 500 + r * 40 + a / 10;
}
const Lc = 2 * ht, kx = 6;
function Mx(n, t, e, s, i, o, a, r) {
  const c = t.map((k) => Kt(Q(i.catalog, k), k.params, k.comment)), d = Math.max(...c.map((k) => k.w)), h = c.reduce((k, L) => k + L.h, 0) + (t.length - 1) * Lc, p = [], u = [];
  for (const k of e) {
    const L = { ...k, ...n.get(k.id) }, U = Q(i.catalog, L), G = Is(L, U).filter((et) => !!et), X = new Set(Object.keys(ue(U, L.params)).filter((et) => !o.has(`${k.id}.${et}`))), st = tr(L, U, X).map((et) => ({ x: L.x + et.x, y: L.y + et.y, w: et.w, h: et.h }));
    p.push(qt(L, U), ...G), u.push(...[qt(L, U), ...st].map((et) => ({ r: et, gap: A })), ...G.map((et) => ({ r: et, gap: 0 })));
  }
  for (const k of xo(n, e, s, i).routes)
    for (let L = 1; L < k.length; L++) {
      const [U, G] = [k[L - 1], k[L]];
      u.push({ r: { x: Math.min(U.x, G.x), y: Math.min(U.y, G.y), w: Math.abs(G.x - U.x), h: Math.abs(G.y - U.y) }, gap: A });
    }
  const m = {
    x: Math.min(...p.map((k) => k.x)),
    y: Math.min(...p.map((k) => k.y)),
    r: Math.max(...p.map((k) => k.x + k.w)),
    b: Math.max(...p.map((k) => k.y + k.h))
  }, v = (k) => {
    const L = u.filter(({ r: U }) => U.x < k + d + A && U.x + U.w > k - A);
    return Math.floor(((L.length ? Math.min(...L.map(({ r: U, gap: G }) => U.y - G)) : m.y) - h) / A) * A;
  }, f = /* @__PURE__ */ new Map();
  for (const k of s) k.from[0] !== k.to[0] && f.set(k.to[0], (f.get(k.to[0]) ?? /* @__PURE__ */ new Set()).add(k.to[1]));
  const x = e.filter((k) => f.has(k.id) && !Da.test(k.type)).map((k) => ({ id: k.id, ...n.get(k.id) })).sort((k, L) => f.get(L.id).size - f.get(k.id).size || k.x - L.x || k.y - L.y)[0], g = wt(a.x, A), b = [];
  if (x) {
    const k = Math.max(g, Math.floor((m.r - d) / A) * A);
    for (let L = wt(x.x, A); !b.length || L >= k; L -= A) b.push(L);
  }
  const $ = [.../* @__PURE__ */ new Set([...b, g])].map((k, L) => {
    const U = v(k);
    return { x: k, y: U, i: L, area: (Math.max(m.r, k + d) - Math.min(m.x, k)) * (m.b - Math.min(m.y, U)) };
  }).sort((k, L) => k.area - L.area || k.i - L.i), O = $.slice(0, kx - 1);
  O.some((k) => k.x === g) || O.push($.find((k) => k.x === g));
  const w = (k, L) => {
    let U = L;
    return t.map((G, X) => {
      const st = { ...G, x: k, y: U };
      return U += c[X].h + Lc, st;
    });
  };
  let S;
  for (const k of O) {
    const L = w(k.x, k.y), U = gn($s(n, e, s, i, L));
    if ((!S || U < S.left) && (S = { y: k.y, placed: L, left: U }), U <= r) break;
  }
  const P = Math.max(0, wt(a.y, A) - S.y);
  if (P) for (const k of n.values()) k.y += P;
  for (const k of S.placed) n.set(k.id, { x: k.x, y: k.y + P });
  return S.left;
}
function Ic(n, t, e, s = [], i) {
  const o = n.filter((g) => g.type !== is);
  if (o.length < 2) return [];
  const a = new Set(o.map((g) => g.id)), r = new Map(o.map((g) => [g.id, g])), c = t.filter((g) => a.has(g.from[0]) && a.has(g.to[0])).map((g) => ({ ...g, to: [...g.to] })), d = (i == null ? void 0 : i.x) ?? Math.min(...n.map((g) => g.x)), h = n.filter((g) => g.type === is).sort((g, b) => g.y - b.y || g.x - b.x), p = (i == null ? void 0 : i.y) ?? Math.min(...n.map((g) => g.y)), u = Math.ceil((p - ht) / A) * A + ht, m = new Set(t.map((g) => `${g.to[0]}.${g.to[1]}`)), v = /* @__PURE__ */ new Set(), f = [], x = (g) => new Map([...g].map(([b, $]) => [b, Gi(r.get(b), $.x + d, $.y + u, e)]));
  for (const g of lx) {
    let b = Ii(o, c, e, g, m), $ = c;
    const O = vo(o, e, _c(o, c, e, b));
    if (O.length) {
      $ = ix(c, O);
      const k = Ii(o, $, e, g, m);
      !vo(o, e, _c(o, $, e, k)).length && Ki(o, $, e, k) <= Ki(o, $, e, b) && (b = k);
    }
    let w = x(b);
    const S = gr(w) + (O.length ? JSON.stringify(O) : "");
    if (v.has(S)) continue;
    v.add(S);
    let P;
    f.push({
      name: g.name,
      result: () => {
        if (!P) {
          let k = aa(w, o, $, e);
          if (k) {
            const L = x(Ii(o, $, e, g, m, g.vgap)), U = aa(L, o, $, e);
            U < k && ([w, k] = [L, U]);
          }
          if (k) {
            const L = x(Ii(o, $, e, { ...g, ragged: !0 }, m)), U = aa(L, o, $, e);
            U < k && ([w, k] = [L, U]);
          }
          k = wx(w, o, $, e, k), h.length && (k = Mx(w, h, o, $, e, m, { x: d, y: p }, k)), s.length && Ex(w, n, s, e), P = { name: g.name, pos: w, score: Ki(o, $, e, w), left: k, swaps: O };
        }
        return P;
      }
    });
  }
  return f;
}
function Dc(n, t) {
  if (!n.length || !n[0].result().left) return n;
  const e = n.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let s = e[0];
  for (const i of e)
    if (i.result().left < s.result().left && (s = i), !s.result().left) break;
  return [s, ...n.filter((i) => i !== s)];
}
const Sx = (n, t) => (n % t + t) % t, gr = (n) => [...n].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), Ks = 2 * A;
function _x(n) {
  return { x: Math.ceil((n.x + Ks) / A) * A, y: n.y + gd + A };
}
function Ox(n, t, e, s) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const d = { ...r, ...c }, h = Q(s.catalog, r);
    return [qt(d, h), ...Is(d, h)].filter((p) => !!p);
  });
  if (!i.length) return { width: n.params.width, height: n.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + Ks, a = Math.max(...i.map((r) => r.y + r.h)) + Ks;
  return {
    width: Math.max(80, Math.ceil((o - n.x) / A) * A),
    height: Math.max(60, Math.ceil((a - n.y) / A) * A)
  };
}
function Ex(n, t, e, s) {
  const i = (c) => {
    const d = Q(s.catalog, c);
    return [qt(c, d), ...Is(c, d)].filter((h) => !!h);
  }, o = t.flatMap((c) => n.has(c.id) ? i({ ...c, ...n.get(c.id) }) : []).map((c) => ({ x: c.x - Ks, y: c.y - Ks, w: c.w + 2 * Ks, h: c.h + 2 * Ks })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, d) => !o.some((h) => a.some((p) => Ka({ ...h, x: h.x + c, y: h.y + d }, p)));
  for (let c = 0; c < 400; c++) {
    let d = null;
    for (let h = -c; h <= c; h++)
      for (const [p, u] of [[h, -c], [h, c], [-c, h], [c, h]])
        d && Math.hypot(p, u) >= Math.hypot(...d) || r(p * A, u * A) && (d = [p, u]);
    if (d) {
      for (const h of n.values())
        h.x += d[0] * A, h.y += d[1] * A;
      return;
    }
  }
}
function Gi(n, t, e, s) {
  const i = At({ ...n, x: 0, y: 0 }, Q(s.catalog, n))[0], o = i ? (i.y % A + A) % A : 0;
  return { x: wt(t, A), y: wt(e + o, A) - o };
}
function xo(n, t, e, s, i = []) {
  const o = new Map([...i, ...t].map((p) => [p.id, { ...p, ...n.get(p.id) }])), a = [], r = [];
  for (const p of e) {
    const u = o.get(p.from[0]), m = o.get(p.to[0]), v = u && At(u, Q(s.catalog, u)).find((x) => x.dir === "out" && x.name === p.from[1]), f = m && At(m, Q(s.catalog, m)).find((x) => x.dir === "in" && x.name === p.to[1]);
    v && f && (a.push({ a: v, b: f, net: `${p.from[0]}.${p.from[1]}` }), r.push([p.from[0], p.to[0]]));
  }
  const c = [...o.values()].flatMap((p) => Ad(p, Q(s.catalog, p))), d = [...o.values()].map((p) => ({ id: p.id, r: { x: p.x, y: p.y, ...Kt(Q(s.catalog, p), p.params, p.comment) } })), h = [...o.values()].flatMap(
    (p) => Is(p, Q(s.catalog, p)).flatMap((u) => u ? [{ id: p.id, r: u }] : [])
  );
  return { routes: Nd(a, void 0, c).routes, nets: a.map((p) => p.net), ends: r, bodies: d, texts: h };
}
function $s(n, t, e, s, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: d } = xo(n, t, e, s, i), h = new Map(c.map((f) => [f.id, f.r])), p = [], u = (f) => {
    const x = o[f.n], [g, b] = r[f.n], $ = x[0].y === f.c ? g : x[x.length - 1].y === f.c ? b : void 0;
    return $ === void 0 ? void 0 : h.get($);
  }, m = (f, x, g, b) => {
    if (f.dir === "v") {
      const [S, P] = [x.x + 0.5, Math.min(f.c, x.x) - 0.5];
      return { axis: "x", at: f.c, from: g ? S : P, why: b, alt: { axis: "x", at: f.c, from: g ? P : S, why: b } };
    }
    const $ = u(f), O = Math.min(f.c, x.y), w = (S) => {
      const P = $.x > x.x === S, k = x.x + (P === S ? 0.5 : -0.5);
      return P ? [k, 1 / 0] : [-1 / 0, k];
    };
    return g ? !$ || $.y > x.y + 0.5 ? { axis: "y", at: f.c, from: x.y + 0.5, why: b } : $.y < x.y - 0.5 ? { axis: "y", at: f.c, from: x.y - 0.5, why: b } : { axis: "y", at: f.c, from: $.y - 0.5, xr: w(!0), why: b } : !$ || $.y < O - 0.5 ? { axis: "y", at: f.c, from: O - 0.5, why: b } : $.y > x.y + 0.5 ? { axis: "y", at: f.c, from: x.y + 0.5, why: b } : { axis: "y", at: f.c, from: x.y - 0.5, xr: w(!1), why: b };
  }, v = (f, x) => f.dir === "h" ? f.c > x.y + x.h / 2 : f.c > x.x + x.w / 2;
  for (const f of ju(o, a, r, c, A)) p.push(m(f, f.r, v(f, f.r), `near ${f.id}`));
  for (const f of zu(o, d)) {
    const x = h.get(f.id);
    p.push(m(f, x, f.dir === "h" ? f.r.y >= x.y + x.h - 0.5 : v(f, x), `text ${f.id}`));
  }
  p.push(...Tx(o, a));
  for (const f of Bu(o)) p.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!p.length)
    for (const f of Uu(o, a)) {
      const x = Math.min(f.corner, f.x) - 0.5;
      p.push({ axis: "x", at: x, from: x, cosmetic: !0, why: "tight" });
    }
  return p;
}
function Tx(n, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, s = new Set(ga(n, t).map(e));
  return ga(n, t, A).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: s.has(e(i)) || void 0 };
  });
}
const gn = (n) => n.length + 1e3 * n.filter((t) => t.hard).length, Ax = 60, Cx = 10;
function aa(n, t, e, s, i = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), d = (m) => new Map([...m].map(([v, f]) => [v, { ...f }])), h = /* @__PURE__ */ new Set();
  let p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
  for (let m = 0; m < Ax; m++) {
    const v = (w) => [...n.values()].some((S) => S[w.axis] > w.from && (!w.xr || S.x > w.xr[0] && S.x < w.xr[1])), f = $s(n, t, e, s, i).filter((w) => !h.has(a(w)) && (v(w) || w.alt && v(w.alt))), x = f.filter((w) => w.axis === "y").sort((w, S) => w.at - S.at), g = f.filter((w) => w.axis === "x").sort((w, S) => w.at - S.at), b = f.filter((w) => w.hard).sort((w, S) => w.at - S.at)[0] ?? x[0] ?? g[0];
    if (!b) return h.size ? gn($s(n, t, e, s, i)) : 0;
    const $ = f.length + 1e3 * f.filter((w) => w.hard).length;
    if (b.cosmetic && o-- <= 0) {
      if (p.n >= $) return gn(f);
      for (const [w, S] of p.pos) n.set(w, S);
      return gn($s(n, t, e, s, i));
    }
    const O = b.alt && c.has(r(b)) ? b.alt : b;
    if ($ < p.n)
      p = { n: $, pos: d(n), first: a(b), kind: b.alt && !c.has(r(b)) ? r(b) : "" }, u = 0;
    else if (++u >= Cx) {
      for (const [w, S] of p.pos) n.set(w, { ...S });
      p.kind ? c.add(p.kind) : h.add(p.first), p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const w of n.values()) w[O.axis] > O.from && (!O.xr || w.x > O.xr[0] && w.x < O.xr[1]) && (w[O.axis] += A);
  }
  if (p.n < 1 / 0) for (const [m, v] of p.pos) n.set(m, v);
  return gn($s(n, t, e, s, i));
}
const Di = ["x", "y", "xa", "xb"];
class Rc {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Di.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Di.map((s) => [s, e[s]])));
        for (const s of Di) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, s);
    }
    for (const [e, s] of this.prevWires) for (const i of Di) s[i] !== void 0 && (e[i] = s[i]);
  }
}
function Nx(n) {
  const t = n.filter((i) => i.type !== is), e = /* @__PURE__ */ new Map();
  for (const i of t) e.set(`${i.x},${i.y}`, (e.get(`${i.x},${i.y}`) ?? 0) + 1);
  const s = Math.max(0, ...e.values());
  return t.length >= 2 && (s === t.length || s >= 3);
}
class jc {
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
function Px(n) {
  const t = new Map(n.blocks.map((e) => [e.id, Dt(n, e)]));
  return n.wires.filter((e) => {
    const s = t.get(e.from[0]), i = t.get(e.to[0]);
    return s !== void 0 && i !== void 0 && s !== i;
  });
}
function Lx(n) {
  var g;
  const t = Px(n.plan);
  if (!t.length) return null;
  const e = n.plan, s = ee(e), i = (b) => {
    var $;
    return (($ = s.find((O) => O.id === b)) == null ? void 0 : $.name) || b;
  }, o = new Map(e.blocks.map((b) => [b.id, Dt(e, b)])), a = [], r = [], c = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), h = (b) => o.get(b.id) ?? Dt(e, b), p = /* @__PURE__ */ new Map();
  for (const b of e.blocks) {
    const $ = h(b);
    p.has($) || p.set($, []), p.get($).push(qt(b, Q(n.catalog, b)));
  }
  const u = (b, $, O) => {
    const w = p.get(b) ?? [], S = () => {
      const P = qt($, Q(n.catalog, $));
      return w.some((k) => P.x < k.x + k.w + ht && k.x < P.x + P.w + ht && P.y < k.y + k.h && k.y < P.y + P.h);
    };
    for (let P = 0; P < 200 && S(); P++) $.x += O * A;
    w.push(qt($, Q(n.catalog, $))), p.set(b, w);
  }, m = (b, $, O) => {
    const w = n.block(b);
    return w && At(w, Q(n.catalog, w)).find((S) => S.name === $ && S.dir === O);
  }, v = /* @__PURE__ */ new Map();
  for (const b of e.wires) {
    const $ = n.block(b.to[0]), O = n.block(b.from[0]);
    $ && O && je($.type) && kt($) && h($) === h(O) && v.set(`${b.from[0]}.${b.from[1]}`, { name: kt($), src: b.from[0], port: b.from[1] });
  }
  const f = /* @__PURE__ */ new Map();
  for (const b of e.blocks) Ys(b.type) && kt(b) && f.set(`${kt(b)}\0${h(b)}`, b.id);
  const x = /* @__PURE__ */ new Map();
  for (const b of t) {
    const $ = n.block(b.from[0]), O = n.block(b.to[0]), w = h($), S = h(O), P = `${b.from[0]}.${b.from[1]}`, k = th((g = Q(n.catalog, $)) == null ? void 0 : g.outputs[b.from[1]]);
    let L = v.get(P);
    if (!L) {
      const X = eh(e, `${b.from[0]}_${b.from[1]}`, d);
      d.add(X);
      const st = n.createBlock(`JUMP_OUT_${k}`, 0, 0, c);
      c.add(st.id), st.params = { name: X };
      const et = m(b.from[0], b.from[1], "out");
      st.x = Math.ceil((((et == null ? void 0 : et.x) ?? 0) + 2 * A) / A) * A, st.y = ((et == null ? void 0 : et.y) ?? Pt) - Pt, st.sheet = w, u(w, st, 1), a.push(st), o.set(st.id, w), r.push({ from: [b.from[0], b.from[1]], to: [st.id, "IN"] }), L = { name: X, src: b.from[0], port: b.from[1], block: st }, v.set(P, L), x.set(st.id, /* @__PURE__ */ new Set());
    }
    L.block && x.get(L.block.id).add(i(S));
    const U = `${L.name}\0${S}`;
    let G = f.get(U);
    if (!G) {
      const X = n.createBlock(`JUMP_IN_${k}`, 0, 0, c);
      c.add(X.id), X.params = { name: L.name };
      const st = m(b.to[0], b.to[1], "in"), et = qt(X, Q(n.catalog, X)).w;
      X.x = Math.floor((((st == null ? void 0 : st.x) ?? 0) - et - 2 * A) / A) * A, X.y = ((st == null ? void 0 : st.y) ?? Pt) - Pt, X.sheet = S, X.comment = l("{src}.{port} from sheet {sheet}", { src: b.from[0], port: b.from[1], sheet: i(w) }), u(S, X, -1), a.push(X), o.set(X.id, S), f.set(U, X.id), G = X.id;
    }
    r.push({ from: [G, "OUT"], to: [b.to[0], b.to[1]], ...b.delay ? { delay: !0 } : {} });
  }
  for (const b of v.values())
    b.block && (b.block.comment = l("{src}.{port} → sheet {sheet}", { src: b.src, port: b.port, sheet: [...x.get(b.block.id)].join(", ") }));
  return new De([new Ie(t, []), new En(a, r)], l("Replace cross-sheet wires by jump marks"));
}
const zc = 0.2, Bc = 4;
class Ix {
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
    this.scale = Math.min(Bc, Math.max(zc, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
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
    this.scale = Math.min(Bc, Math.max(zc, Math.min(h, 1.5)));
    const p = (u, m, v) => v * this.scale <= u - 2 * i || !d ? (u - v * this.scale) / 2 - m * this.scale : i - m * this.scale;
    return this.x = p(e, t.x, t.w), this.y = p(s, t.y, t.h), d && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > s - 2 * i + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Dx = 14, Rx = 2 * ht;
class ms {
  constructor(t, e) {
    this.selection = new jc(), this.wireSelection = new jc(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = Dx, this.viewport = new Ix(), this.serverRefs = [], this.centralLinks = {}, this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.staticKey = "", this.staticLayout = null, this.staticEnds = /* @__PURE__ */ new Map(), this.fullRoutes = 0, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new om(t, e), this.history = new cm(this.model), this.history.fixup = Lx, this.sheet = ee(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), ee(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = ee(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(ge)), this.emit();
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
    return ol(e.x, e.y, s.x, s.y);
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
    return t.blocks.filter((e) => Dt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = Wv(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return this.view.real.get(yn(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, i) {
    var d;
    const o = this.view, a = o.shown.get(yn(t, e, s)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((d = o.stand.get(a.id)) == null ? void 0 : d.block) ?? this.model.block(a.id);
    if (!r) return null;
    i != null && i.ids.has(a.id) && (r = { ...r, x: r.x + i.dx, y: r.y + i.dy });
    const c = At(r, this.entryOf(r)).find((h) => h.dir === s && h.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const s of this.shownBlocks)
      for (const i of At(s, this.entryOf(s))) {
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
      if (!se(e)) continue;
      const i = s.stale ? this.typeBase.get(e) ?? s : s;
      this.typeBase.set(e, i);
      const o = em(i, this.model.plan, t);
      (o.stale ?? []).join() !== (s.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== St) return;
    const s = { ...e.params, collapsed: !Zn(e) }, i = new Qn(t, { params: s });
    i.label = Zn(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return ud(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return ee(this.model.plan);
  }
  /**
   * The current sheet has no layout (blocks stacked on identical coordinates): arrange it, unsaved
   * (the change is on the undo stack and marks the plan dirty). True when it arranged.
   */
  arrangeIfMissing() {
    return Nx(this.blocks) ? (this.selection.clear(), this.wireSelection.clear(), this.arrange() !== null) : !1;
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit(), this.onLayoutMissing && this.arrangeIfMissing() && this.onLayoutMissing());
  }
  /** Which wire ends where: variants are made for the wires of the moment. */
  wireSig() {
    return this.wires.map(ge).join(";");
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === St ? `,${s.params.width}x${s.params.height}${Zn(s) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((f) => f.type !== St && this.selection.has(f.id)), e = this.blocks.filter((f) => f.type === St && this.selection.has(f.id)), s = Lo(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const f = this.blocks.filter((x) => x.type !== St && !this.selection.has(x.id));
      i = t.map((x) => x.id), o = () => this.groupVariants(t, f);
    } else e.length ? (i = [...e.map((f) => f.id), ...On(this.blocks, this.model.catalog, e.map((f) => f.id))], o = () => this.areasArranged(e, s)) : (i = this.blocks.map((f) => f.id), o = () => this.areasArranged([void 0], s));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(i) + this.wireSig()) {
      const f = o();
      if (!f.length) return null;
      a = { key: "", variants: f, i: -1, shown: /* @__PURE__ */ new Map(), applied: [] };
    }
    const r = (f, x) => (a.shown.get(x) ?? f) !== f;
    let c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, d.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], d = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(d.key, c);
    const h = l("Arrange ({name})", { name: l(d.name) }), p = [];
    for (const [f, x] of d.sizes) {
      const g = this.model.block(f);
      g && (g.params.width !== x.width || g.params.height !== x.height) && p.push(new Qn(f, { params: { ...g.params, ...x } }));
    }
    const u = new Rc(d.pos, h), m = Oc(ox(a.applied), d.swaps), v = [u, ...p, ...m.length ? [new Pi(m, h)] : []];
    return this.history.run(v.length > 1 ? new De(v, h) : u), m.length && this.wireSelection.clear(), a.applied = d.swaps, a.key = this.posKey(i) + this.wireSig(), this.arrangeState = a, { name: d.name, i: a.i, n: a.variants.length, swapped: d.swaps.length };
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
    const t = this.view.hidden, e = this.blocks.filter((k) => !t.has(k.id)), s = this.selection.size ? e.filter((k) => this.selection.has(k.id)) : e, i = (k) => ga(k.map((L) => L.pts), k.map((L) => L.net), A).length, o = () => (this.layoutKey = "", this.layout().lines), a = () => new Map(e.map((k) => [k.id, { x: k.x, y: k.y }])), r = () => $s(a(), e, this.wires, this.model).filter((k) => k.why.startsWith("near") || k.why.startsWith("text")).length, c = (k, L) => {
      if (t.size) return;
      const U = e.filter((st) => st.type === St), G = a(), X = () => G.forEach((st, et) => Object.assign(this.model.block(et), st));
      try {
        for (let st = 0; st < Bx; st++) {
          const at = $s(a(), e, this.wires, this.model).filter((Et) => Et.why === "overlap").sort((Et, $e) => +!!$e.hard - +!!Et.hard || Et.at - $e.at)[0];
          if (!at || U.some((Et) => {
            const { w: $e, h: an } = kn(Et.params);
            return at.axis === "x" ? Et.x <= at.from && Et.x + $e > at.from : Et.y <= at.from && Et.y + an > at.from;
          })) return;
          for (const Et of e) Et[at.axis] > at.from && (Et[at.axis] += A);
          const He = o();
          if (i(He) <= k) return r() <= L ? { pos: a(), n: Li(He) } : void 0;
        }
        return;
      } finally {
        X();
      }
    };
    let d = this.layout().lines, h = i(d), p = Li(d), u = 0;
    const m = (k) => {
      const L = new Pi(k);
      L.do(this.model);
      const U = o(), G = Li(U);
      let X = { n: G };
      if (i(U) > h)
        if (G >= p) X = { n: 1 / 0 };
        else {
          const st = c(h, u);
          X = st ? { n: st.n, pos: st.pos } : { n: 1 / 0 };
        }
      return L.undo(), o(), X;
    }, v = [];
    let f = [], x = /* @__PURE__ */ new Set();
    const g = (k, L) => {
      const U = [new Pi(k), new Rc(L)];
      for (const G of U) G.do(this.model);
      v.push(...U);
      for (const G of k) x.add(G.id);
      f = [], d = o(), h = i(d), p = Li(d), u = r();
    };
    u = r();
    const b = () => d.map((k) => ({ to: k.wire.to, a: k.from, b: k.pts.at(-1), via: nx(k.pts) })), $ = vo(s, this.model, b());
    if ($.length) {
      const k = m($);
      if (k.pos) g($, k.pos);
      else if (k.n <= p) [f, p] = [$, k.n];
      else
        for (const L of $) {
          const U = m([...f, L]);
          U.pos ? g([...f, L], U.pos) : U.n <= p && ([f, p] = [[...f, L], U.n]);
        }
    }
    const O = vo(s, this.model, b(), "approach");
    if (O.length && JSON.stringify(O) !== JSON.stringify($)) {
      const k = m(O);
      k.pos ? g(O, k.pos) : k.n < p && ([f, p] = [O, k.n]);
    }
    let w = jx;
    for (let k = !0; k && p > 0 && w > 0; ) {
      k = !1;
      const L = /* @__PURE__ */ new Map();
      for (const U of d) (L.get(U.wire.to[0]) ?? L.set(U.wire.to[0], /* @__PURE__ */ new Set()).get(U.wire.to[0])).add(U.wire.to[1]);
      for (const U of [!1, !0]) {
        for (const G of s) {
          const X = yr(Q(this.model.catalog, G), G.params).filter((et) => {
            var at;
            return (at = L.get(G.id)) == null ? void 0 : at.has(et);
          });
          if (X.some((et) => G.tparams && et in G.tparams)) continue;
          const st = [];
          if (U) X.length >= 3 && X.length <= zx && st.push(...rx(G.id, X).map((et) => et.map).filter((et) => Object.keys(et).length > 2));
          else for (let et = 0; et < X.length; et++) for (let at = et + 1; at < X.length; at++) st.push({ [X[et]]: X[at], [X[at]]: X[et] });
          for (const et of st) {
            if (p <= 0 || w <= 0) break;
            w--;
            const at = Oc(f, [{ id: G.id, map: et }]), Lt = m(at);
            Lt.pos ? (g(at, Lt.pos), k = !0) : Lt.n < p && ([f, p, k] = [at, Lt.n, !0]);
          }
        }
        if (k) break;
      }
    }
    const S = /* @__PURE__ */ new Set([...x, ...f.map((k) => k.id)]);
    if (!S.size) return 0;
    for (const k of [...v].reverse()) k.undo(this.model);
    o();
    const P = [...v, ...f.length ? [new Pi(f)] : []];
    return this.history.run(P.length > 1 ? new De(P, l("Untangle inputs")) : P[0]), this.wireSelection.clear(), S.size;
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Dc(Ic(t, this.wires, this.model, e), t.length).map((s) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const { pos: o, swaps: a } = s.result();
            i = { name: s.name, pos: o, sizes: /* @__PURE__ */ new Map(), swaps: a, key: Fc(o, /* @__PURE__ */ new Map(), a) };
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
              u.pos.forEach((m, v) => c.set(v, m)), u.sizes.forEach((m, v) => d.set(v, m)), h.push(...u.swaps);
            }
            r = { name: s[0][a % s[0].length].name, pos: c, sizes: d, swaps: h, key: Fc(c, d, h) };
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
    const s = this.model.catalog, i = (b) => e.get(b.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((b) => b.type !== St && i(b)), a = this.blocks.filter((b) => b.type === St && i(b)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), d = [];
    for (const b of a) {
      if (Zn(b)) {
        const { w: O, h: w } = kn(b.params);
        c.set(b.id, { width: O, height: w });
        continue;
      }
      const $ = this.areaVariants(b, e)[0].result();
      $.pos.forEach((O, w) => r.set(w, O)), $.sizes.forEach((O, w) => c.set(w, O)), d.push(...$.swaps);
    }
    const h = /* @__PURE__ */ new Map();
    for (const b of a) for (const $ of On(this.blocks, s, [b.id])) h.set($, b.id);
    const p = new Map(s), u = a.map((b) => {
      const $ = this.blocks.filter((S) => e.get(S.id) === b.id && (_s.test(S.type) || Os.test(S.type))).map((S) => ({ ...S, ...r.get(S.id) })), O = this.view.stand.get(b.id), w = O ? { ...O, entry: { ...O.entry, box: { ...O.entry.box, h: Math.max(O.entry.box.h, c.get(b.id).height) } } } : Vv(b, c.get(b.id), $, s);
      return p.set(w.entry.type, w.entry), w.block;
    }), m = (b, $) => {
      var O;
      return $.test(((O = this.model.block(b)) == null ? void 0 : O.type) ?? "") && e.get(b) === h.get(b) ? b : "";
    }, v = [];
    for (const b of this.wires) {
      const $ = h.get(b.from[0]), O = h.get(b.to[0]);
      $ && $ === O || v.push({ ...b, from: $ ? [$, m(b.from[0], Os)] : b.from, to: O ? [O, m(b.to[0], _s)] : b.to });
    }
    const f = (b, $ = []) => {
      const O = /* @__PURE__ */ new Map();
      for (const S of o) {
        const P = (b == null ? void 0 : b.get(S.id)) ?? S;
        O.set(S.id, { x: P.x, y: P.y });
      }
      for (const S of a) {
        const P = (b == null ? void 0 : b.get(S.id)) ?? S, k = P.x - S.x, L = P.y - S.y;
        O.set(S.id, { x: S.x + k, y: S.y + L });
        for (const [U, G] of h) {
          if (G !== S.id) continue;
          const X = r.get(U) ?? this.model.block(U);
          O.set(U, { x: X.x + k, y: X.y + L });
        }
      }
      const w = new Map(c);
      if (t) {
        const S = a.map((P) => ({ ...P, params: { ...P.params, ...c.get(P.id) } }));
        w.set(t.id, Ox(t, [...o, ...S], O, this.model));
      }
      return { pos: O, sizes: w, swaps: [...d, ...$] };
    }, x = [...o, ...u], g = Dc(Ic(x, v, { catalog: p }, [], t && _x(t)), x.length);
    return g.length ? g.map((b) => {
      let $;
      return { name: b.name, result: () => $ ?? ($ = f(b.result().pos, b.result().swaps)) };
    }) : [{ name: "Signal flow", result: () => f() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== Dt(t, i));
    (s = t.sheets) != null && s.length || this.history.run(new rn(this.sheets)), e.length && this.history.run(new Qr(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = hu(this.model.plan), s = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new rn(s, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const s = e.trim();
    return !s || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === s ? !1 : (this.history.run(new rn(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Dt(e, o) === t)) return l("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new rn(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? s), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const s = e.filter((o) => o.id in t && Qe(o) !== t[o.id]);
    if (!s.length) return !1;
    for (const o of s) e = cu(e, o.id, t[o.id]);
    const i = s.length > 1 ? l("Switch sheets on/off") : t[s[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new rn(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], i = s.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= s.length || ([s[i], s[o]] = [s[o], s[i]], this.pinSheets(), this.history.run(new rn(s, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(t) {
    return Zr(this.model.plan, new Set(this.selection.list()), t).length;
  }
  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(t, e = !1) {
    const s = new Set(this.selection.list());
    if (!s.size || t === this.sheet) return null;
    const i = Zr(this.model.plan, s, t);
    if (i.length && !e)
      return l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: i.length });
    this.pinSheets();
    const o = this.model.plan, a = kl(this.model, i, (c) => s.has(c) ? t : Dt(o, this.model.block(c))), r = new Qr([...s], t);
    return this.history.run(a ? new De([a, r], l("Move to other sheet")) : r), this.setSheet(t), this.selection.set([...s]), this.emit(), null;
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      s ? ge(s) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|"), c = `${e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : ""}|${r}`;
    if (c === this.layoutKey) return this.layoutCache;
    const d = ($) => e != null && e.ids.has($.id) ? { ...$, x: $.x + e.dx, y: $.y + e.dy } : $, h = [];
    for (const $ of this.wires) {
      if (s && ks($, s)) continue;
      const O = this.shownPort($.from[0], $.from[1], "out", e), w = this.shownPort($.to[0], $.to[1], "in", e);
      if (!O || !w) continue;
      const S = Mn($.from);
      h.push({
        wire: $,
        key: ge($),
        net: S,
        type: Ge(this.model, $.from[0], $.from[1], "out"),
        bundle: Vo(this.model, $.from[0], $.from[1], "out"),
        from: O,
        a: O,
        b: w,
        x: i && i.net === S ? i.x : $.x,
        y: o && o.key === ge($) ? o.y : $.y,
        xa: a && a.side === "a" && a.key === ge($) ? a.x : $.xa,
        xb: a && a.side === "b" && a.key === ge($) ? a.x : $.xb
      });
    }
    const p = this.shownBlocks.flatMap(($) => Ad(d($), this.entryOf($)));
    let u, m;
    const v = this.staticLayout;
    if (e && v && this.staticKey === r) {
      const $ = new Map(v.lines.map((w) => [w.key, w])), O = /* @__PURE__ */ new Set();
      for (const w of h) {
        const S = this.staticEnds.get(w.key);
        (!S || S[0].x !== w.a.x || S[0].y !== w.a.y || S[1].x !== w.b.x || S[1].y !== w.b.y) && O.add(w.net);
      }
      O.size < h.length && (m = h.map((w) => O.has(w.net) ? void 0 : $.get(w.key)), u = m.map((w) => w == null ? void 0 : w.pts));
    }
    u || this.fullRoutes++;
    const { routes: f, junctions: x } = Nd(h, void 0, p, u), g = new Map(h.map(($) => [$.net, $.type])), b = new Set(h.filter(($) => $.bundle).map(($) => $.net));
    return this.layoutKey = c, this.layoutCache = {
      lines: h.map(({ wire: $, key: O, net: w, type: S, bundle: P, from: k }, L) => {
        const U = m == null ? void 0 : m[L];
        return U && U.wire === $ && U.from.x === k.x && U.from.y === k.y && U.type === S && U.bundle === P ? U : { wire: $, key: O, net: w, type: S, bundle: P, from: k, pts: f[L] };
      }),
      junctions: x.map(($) => ({ ...$, type: g.get($.net), bundle: b.has($.net) }))
    }, e || (this.staticKey = r, this.staticLayout = this.layoutCache, this.staticEnds = new Map(h.map(($) => [$.key, [$.a, $.b]]))), this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = Ge(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: Vo(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const s = this.wireTarget(t), i = s ? _i(this.model, t.fixed, s.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (s == null ? void 0 : s.at) ?? this.viewport.toWorld(t.cursor),
      type: Ge(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: Vo(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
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
      const { d: h, q: p } = il(s, d.pts);
      h <= c && (c = h, r = { port: d.from, at: p });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.shownPorts(e)) s.push({ ...i, ok: _i(this.model, t.fixed, i, t.detached).ok });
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
    const s = this.selection.list(), i = [...On(this.blocks, this.model.catalog, s)].filter((o) => !this.selection.has(o));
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
        const { w: a, h: r } = kn(o.params);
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
    const s = this.gesture, i = e.alt ? ht : A;
    if (s.kind === "pan")
      this.viewport.pan(t.x - s.last.x, t.y - s.last.y), s.last = t;
    else if (s.kind === "move") {
      const o = (t.x - s.start.x) / this.viewport.scale, a = (t.y - s.start.y) / this.viewport.scale, r = this.model.block(s.grab), c = r && !e.alt ? Gi(r, r.x + o, r.y + a, this.model) : null;
      s.dx = c ? c.x - r.x : wt(o), s.dy = c ? c.y - r.y : wt(a);
    } else if (s.kind === "marquee")
      s.end = t;
    else if (s.kind === "resize")
      s.w = Math.max(80, wt(s.w0 + (t.x - s.start.x) / this.viewport.scale)), s.h = Math.max(60, wt(s.h0 + (t.y - s.start.y) / this.viewport.scale));
    else if (s.kind === "wire")
      s.cursor = t, s.moved || (s.moved = Math.hypot(t.x - s.start.x, t.y - s.start.y) > 3);
    else if (s.kind === "wirePress") {
      if (Math.hypot(t.x - s.start.x, t.y - s.start.y) <= 3) return;
      this.dragFromWire(s, t);
    } else if (s.kind === "bus")
      s.x = wt(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else if (s.kind === "lane")
      s.y = wt(s.y0 + (t.y - s.start.y) / this.viewport.scale, i);
    else if (s.kind === "side")
      s.x = wt(s.x0 + (t.x - s.start.x) / this.viewport.scale, i);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new qo(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Hn(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Hn(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new oo(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = ol(e.x, e.y, s.x, s.y);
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
    const a = s === "in" ? Kd(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = wt(o + (e.x - t.start.x) / this.viewport.scale, A));
      return;
    }
    this.wireSelection.clear();
    const i = il(this.viewport.toWorld(t.start), s.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new qo(e.net, wt(e.x + t, Math.abs(t) < A ? ht : A))), !0);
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
    return !e || !t ? !1 : (this.history.run(new Hn(e.key, "y", wt(e.y + t, Math.abs(t) < A ? ht : A))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => ge(e) === t && e.y !== void 0) && this.history.run(new Hn(t, "y", void 0));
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
    this.model.plan.wires.some((i) => ge(i) === t && i[s] !== void 0) && this.history.run(new Hn(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Mn(e.from) === t && e.x !== void 0) && this.history.run(new qo(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Ie([t.detached], [], l("Delete wire")));
      return;
    }
    const s = _i(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new Ie(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    const s = _i(this.model, e, t);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    this.history.run(new Ie(s.replaces ? [s.replaces] : [], [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    return Ge(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Rf(t, e)), !0);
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
    const s = e && this.model.block(e.id), i = this.model.catalog.get(t), o = s && At(s, Q(this.model.catalog, s)).find((u) => u.dir === "out" && u.name === e.port), a = s && Ge(this.model, s.id, e.port, "out"), r = i && a && fh(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), d = this.blocks.filter((u) => u.type !== St).flatMap((u) => [qt(u, Q(this.model.catalog, u)), ...Is(u, Q(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, Zm(c, i, r, o, Kt(i, c.params), d)), this.placeOnSheet([c]);
    const h = { from: [s.id, e.port], to: [c.id, r] }, p = qd(this.model, Mn(h.from));
    return p !== void 0 && (h.x = p), this.history.run(new De([new En([c]), new Ie([], [h])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(i, Gi(i, s.x, s.y, this.model)), this.placeOnSheet([i]), this.history.run(new En([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), s = e && Object.keys(((i = Q(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(ge(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new Ie(e, [], l("Delete wires"))), this.selection.size && s.push(new er(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new De(s, l("Delete"))), this.wireSelection.clear();
  }
  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(t) {
    var r;
    const e = this.wireSelection.ids.has(t) ? this.wireSelection.ids : /* @__PURE__ */ new Set([t]), s = this.model.plan, i = s.wires.filter((c) => e.has(ge(c))), o = !!((r = s.sheets) != null && r.length), a = kl(this.model, i, (c) => o ? Dt(s, this.model.block(c)) : void 0);
    a && (this.history.run(a), this.wireSelection.clear());
  }
  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(t) {
    const e = mm(this.model, t);
    return typeof e == "string" ? e : (this.history.run(e), this.selection.clear(), null);
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => ge(s) === t);
    e.length && (this.history.run(new Ie(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? cv(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && Qd(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.tparams === void 0 || JSON.stringify(e.tparams) === JSON.stringify(o.tparams ?? {})) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new Qn(t, e)), a && (a.remove.length || a.add.length) && d.push(new Ie(a.remove, a.add)), r !== void 0 && d.push(new rm(t, r)), s.length && d.push(new yu(s)), !d.length) return !1;
    const h = r !== void 0 && this.selection.has(t);
    return this.history.run(d.length === 1 ? d[0] : new De(d, s.length ? l("Rename reference") : l("Properties"))), h && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const o = Hf(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = Wf(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(mn(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new Iv(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = Yy(Sa(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new Zy(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(s).length ? (this.history.run(new Vf(s)), !0) : !1;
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
    this.selection.size && this.history.run(new oo(this.selection.list(), t * ht, e * ht));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, ip(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = Sc(this.model, { blocks: t.blocks, wires: t.wires }, wt(s.x), wt(s.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== St && c.type !== is) ?? i.blocks[0], a = Gi(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? tx(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = Rx * this.pasteCount, i = Sc(this.model, e, s, s);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, s = 0) {
    const i = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, s);
    return this.emit(), i;
  }
}
const jx = 300, zx = 4, Bx = 3, Fc = (n, t, e) => gr(n) + [...t].map(([s, i]) => `;${s}=${i.width}x${i.height}`).join("") + (e.length ? JSON.stringify(e) : ""), Fx = 5, Ux = 20, Hx = 1e4;
function Ra(n) {
  return n >= 1 ? n.toFixed(1) : n >= 0.01 ? n.toFixed(3) : n > 0 ? "<0.01" : "0";
}
function Wx(n) {
  return n >= Ux ? "alarm" : n >= Fx ? "warn" : "ok";
}
function Vx(n, t, e, s) {
  if (!n) return null;
  let i = null;
  if (e && t) {
    const o = s ?? n.plans[t];
    i = o ? Ra(o.cpu_pct) : "–";
  }
  return { plan: i, total: Ra(n.total.cpu_pct), level: Wx(n.total.cpu_pct) };
}
function Uc(n, t, e, s, i, o) {
  const a = [n, l("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs: t, ms: e, pct: Ra(s) })];
  return i !== void 0 && o !== void 0 && a.push(l("Avg {avg} ms, max {max} ms per run", { avg: i, max: o })), a;
}
function qx(n, t, e, s) {
  const i = [l("Compute load, last minute")];
  if (e && t) {
    const a = s ?? n.plans[t];
    a ? i.push("", ...Uc(l("This plan"), a.runs_per_min, a.ms_per_min, a.cpu_pct, a.avg_ms, a.max_ms)) : i.push("", l("This plan"), l("Not running"));
  }
  const o = n.total;
  return i.push("", ...Uc(l("All plans"), o.runs_per_min, o.ms_per_min, o.cpu_pct)), i.join(`
`);
}
class Kx {
  constructor(t, e, s = Hx) {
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
var Gx = Object.defineProperty, zn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Gx(t, e, i), i;
};
let Hc = null;
function Wc() {
  return Hc ?? (Hc = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([n, t]) => ({
    uPlot: n.default ?? n,
    css: t.default
  }))), Hc;
}
const Vc = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Xx = 0.8, zr = class zr extends ne {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), Wc().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    var x;
    const t = ++this.token;
    (x = this.plot) == null || x.destroy(), this.plot = void 0;
    const e = this.result, s = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !s || !this.loaded) return;
    const { uPlot: i, css: o } = await Wc();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const a = Ry(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const d = a.bool.map((g) => g ? c++ : -1), h = [a.x, ...a.ys.map((g, b) => a.bool[b] ? g.map(($) => $ === null ? null : $ * Xx + d[b]) : g)], p = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: p, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, v = a.bool.some((g) => !g), f = {
      ...this.size(s),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (g, b) => jy(b, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), ni()) },
        { ...m, scale: "y", show: v, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, b) => b === null ? "" : new Date(b * 1e3).toLocaleString(ni()) },
        ...this.keys.map((g, b) => ({
          label: this.labels[g] ?? g,
          scale: a.bool[b] ? "b" : "y",
          stroke: Vc[b % Vc.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: ($, O, w, S) => S === null ? "–" : qs(a.bool[b] ? a.ys[b][S] === null ? null : a.ys[b][S] === 1 : a.ys[b][S])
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
    this.plot = new i(f, h, s), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? y`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? y`<div class="box"></div>` : y`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
zr.styles = zt`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let ds = zr;
zn([
  z({ attribute: !1 })
], ds.prototype, "result");
zn([
  z({ attribute: !1 })
], ds.prototype, "keys");
zn([
  z({ attribute: !1 })
], ds.prototype, "labels");
zn([
  z({ type: Number })
], ds.prototype, "cursor");
zn([
  D()
], ds.prototype, "loaded");
zn([
  D()
], ds.prototype, "failed");
Rt("yaac-trend", ds);
const ss = (n) => n * Math.PI / 180, op = (n) => n * 180 / Math.PI, Ss = (n, t, e) => Math.min(e, Math.max(t, n));
function Jx(n = /* @__PURE__ */ new Date()) {
  return Xh(new Date(n.getFullYear(), 5, 21));
}
function Yx(n = /* @__PURE__ */ new Date()) {
  return { date: Jx(n), weather: "sunny", presence: !0 };
}
function nn(n) {
  return Gh(n, 0) / 1e3;
}
function Zx(n, t) {
  return nn(n) + t * 60;
}
function Qx(n, t) {
  return (t - nn(n)) / 60;
}
const ap = 86400;
function qc(n) {
  const t = Math.max(0, Math.min(1440, Math.floor(n)));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
const Kc = { lat: 48.14, lon: 11.58 };
function si(n, t, e) {
  return Uh(Zx(n, t) * 1e3, e.lat, e.lon);
}
function t$(n, t, e = 10) {
  const s = [];
  for (let i = 0; i <= 1440; i += e) s.push({ minutes: i, ...si(n, i, t) });
  return s;
}
function rp(n, t, e) {
  const s = Math.cos(ss(t - e));
  return n <= 0 || s <= 0.01 ? null : op(Math.atan(Math.tan(ss(n)) / s));
}
const e$ = {
  slat_ratio: 0.9,
  slat_deg_closed: 80,
  slat_deg_open: -80,
  tilt_max: 50,
  tilt_min: 0,
  tilt_margin: 5,
  facade_az: 180
};
function s$(n) {
  const t = { ...e$ };
  for (const e of Object.keys(t)) {
    const s = n[e];
    typeof s == "number" && Number.isFinite(s) && (t[e] = s);
  }
  return t;
}
function lp(n, t) {
  return t.slat_deg_closed + (t.slat_deg_open - t.slat_deg_closed) * Ss(n, 0, 100) / 100;
}
function cp(n, t) {
  const e = t.slat_ratio * Math.cos(ss(n));
  return e >= 1 ? t.slat_deg_closed : op(Math.asin(e)) - n;
}
function n$(n, t, e) {
  return lp(t, e) >= cp(n, e) - 1e-9;
}
const ja = 0.1, i$ = (n) => ja * n.slat_ratio * 1.7;
function o$(n, t, e, s, i, o, a, r, c = 1 / 0) {
  const d = typeof n.facade_az == "number" ? n.facade_az : a.facade_az, h = Math.max(t.win_top - t.win_bottom, 0.1), p = (1 - Ss(i, 0, 100) / 100) * h, u = -0.12, m = p > 5e-3 ? { top: t.win_top, bottom: t.win_top - p } : null, v = lp(o, a), f = [];
  if (m) {
    const w = i$(a), S = ss(v);
    for (let P = m.top - ja / 2; P > m.bottom; P -= ja)
      f.push({ x0: u - w / 2 * Math.cos(S), y0: P - w / 2 * Math.sin(S), x1: u + w / 2 * Math.cos(S), y1: P + w / 2 * Math.sin(S) });
  }
  const x = rp(e, s, d);
  let g = null, b = !1;
  if (x !== null) {
    const w = m ? (m.top + m.bottom) / 2 : t.win_bottom + h / 2, S = m ? u : 0, P = Math.max(0.9, Math.min(2.4, (c - w) / Math.sin(ss(x))));
    g = { x0: S - P * Math.cos(ss(x)), y0: w + P * Math.sin(ss(x)), x1: S, y1: w }, b = m !== null && n$(x, o, a);
  }
  const $ = (w) => {
    const S = n[w];
    return typeof S == "number" && Number.isFinite(S) ? S : 0;
  }, O = An(s, d) < 0 ? "wall_l" : "wall_r";
  return {
    glass: { bottom: t.win_bottom, top: t.win_top },
    blindX: u,
    blind: m,
    slats: f,
    slatAngle: v,
    ceiling: $("ovh_depth") > 0 ? { depth: $("ovh_depth"), height: $("ovh_height") || t.win_top } : null,
    wall: $(`${O}_depth`) > 0 ? { depth: $(`${O}_depth`), height: $(`${O}_height`) } : null,
    ray: g,
    profile: x,
    blocked: b,
    lit: r
  };
}
function a$(n) {
  return n > 0 ? 1e3 * Math.sin(ss(n)) ** 1.2 : 0;
}
const r$ = {
  sunny: { t_max: 30, cloud: 1, room: 22.5, roomSun: 3.5, gust: 12 },
  cloudy: { t_max: 17, cloud: 0.2, room: 21.5, roomSun: 1, gust: 25 }
};
function l$(n, t) {
  const e = r$[n], s = a$(t);
  return {
    t_max: e.t_max,
    sun: Math.round(s * e.cloud),
    t_room: Math.round((e.room + e.roomSun * s / 1e3) * 10) / 10,
    gust: e.gust
  };
}
function c$(n, t, e) {
  const s = si(n.date, t, e);
  return { ...l$(n.weather, s.elev), elev: Gc(s.elev, 2), az: Gc(s.az, 1), presence: n.presence, home: n.presence ? 1 : 0 };
}
const Gc = (n, t) => Math.round(n * 10 ** t) / 10 ** t, $o = [1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720], d$ = [1, 10, 60, 720], dp = 60;
function h$(n) {
  let t = 0;
  return $o.forEach((e, s) => {
    Math.abs(Math.log(e / n)) < Math.abs(Math.log($o[t] / n)) && (t = s);
  }), t;
}
function Xc(n) {
  return $o[Ss(Math.round(n), 0, $o.length - 1)];
}
function p$(n) {
  const t = ap / n;
  return t < 90 ? `${Math.round(t)} s` : t < 5400 ? `${Math.round(t / 60)} min` : `${Math.round(t / 3600 * 10) / 10} h`;
}
const vn = class vn {
  constructor() {
    this.base = 0, this.wall = 0, this.speed = 1, this.playing = !1, this.samples = [];
  }
  update(t, e, s, i, o = !1) {
    if (!s || o || e !== this.speed || t < this.base) this.samples = [];
    else
      for (this.samples.push([i, t]); this.samples.length > 2 && i - this.samples[0][0] > vn.WINDOW_MS; ) this.samples.shift();
    this.base = t, this.wall = i, this.speed = e, this.playing = s;
  }
  /** Simulated seconds per wall second the server achieves while playing (undefined: not enough messages yet). */
  achieved() {
    const t = this.samples[0], e = this.samples[this.samples.length - 1];
    if (!(!this.playing || !t || !e || e[0] - t[0] < 1500))
      return (e[1] - t[1]) / ((e[0] - t[0]) / 1e3);
  }
  estimate(t) {
    return this.playing ? this.base + Math.min(Math.max(t - this.wall, 0), vn.MAX_AHEAD_MS) / 1e3 * this.speed : this.base;
  }
};
vn.MAX_AHEAD_MS = 600, vn.WINDOW_MS = 3e3;
let za = vn;
function u$(n, t, e) {
  const s = Ss(e, 0, 1440) * 60, i = t - nn(n);
  return Math.abs(s - i) < 1 ? { kind: "none" } : s > i ? { kind: "jump", seconds: s - i } : { kind: "restart", seconds: s };
}
function Jc(n, t) {
  return t - nn(n) >= ap - 1;
}
const f$ = 30, m$ = 4;
class y$ {
  constructor(t = 100, e = 50, s = f$, i = m$) {
    this.travel = s, this.tiltTravel = i, this.pos = t, this.tilt = e, this.axis = { pos: { from: t, to: t, t0: 0 }, tilt: { from: e, to: e, t0: 0 } };
  }
  /** New targets (null = unchanged) given at simulated time ``now`` (seconds); the blind continues from where it is. */
  command(t, e, s) {
    this.step(t), e !== null && e !== this.axis.pos.to && (this.axis.pos = { from: this.pos, to: Ss(e, 0, 100), t0: t }), s !== null && s !== this.axis.tilt.to && (this.axis.tilt = { from: this.tilt, to: Ss(s, 0, 100), t0: t });
  }
  /** Position and slats at simulated time ``now`` (never earlier than the last command). */
  step(t) {
    const e = (s, i) => {
      const o = Math.abs(s.to - s.from) / 100 * Math.max(i, 0), a = o <= 0 ? 1 : Ss((t - s.t0) / o, 0, 1);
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
function g$(n) {
  const t = n.saved ? !n.hasTilt && !n.hasPos ? l("No cover entity found behind the status of this blind") : "" : l("Save the plan first: real devices are driven through its outputs"), e = t ? { enabled: !1, reason: t } : n.hasTilt ? { enabled: !0, reason: "" } : { enabled: !1, reason: l("No slats output (OUT_REAL, cover: tilt) found") }, s = t ? { enabled: !1, reason: t } : n.hasPos ? n.speed > dp ? { enabled: !1, reason: l("Only up to 60×: the motor cannot follow faster") } : { enabled: !0, reason: "" } : { enabled: !1, reason: l("No position output (OUT_REAL on a cover) found") };
  return { slats: e, height: s };
}
const xn = class xn {
  constructor() {
    this.slats = !1, this.height = !1, this.lastTilt = null, this.lastPos = null;
  }
  /** ``tilt`` = the tilt as animated now, ``pos`` = the position the logic commands. */
  next(t, e, s) {
    const i = [];
    if (this.slats) {
      const o = this.lastTilt;
      (!o || Math.abs(e - o.value) >= xn.TILT_STEP && t - o.wall >= xn.MIN_WALL_MS) && (i.push({ kind: "tilt", value: Math.round(e) }), this.lastTilt = { value: e, wall: t });
    }
    return this.height && (this.lastPos === null || Math.abs(s - this.lastPos) >= 1) && (i.push({ kind: "position", value: Math.round(s) }), this.lastPos = s), i;
  }
  /** The option was switched on or off (a fresh start sends the current values at once). */
  set(t, e) {
    t !== this.slats && (this.lastTilt = null), e !== this.height && (this.lastPos = null), this.slats = t, this.height = e;
  }
};
xn.TILT_STEP = 2, xn.MIN_WALL_MS = 5e3;
let Ba = xn;
const Yc = 70;
function ra(n, t, e, s = 14) {
  const i = (t % 360 + 360) % 360, o = Ss(e, -18, Yc);
  return { x: n.x + i / 360 * n.w, y: n.y - (o >= 0 ? o / Yc * n.h : o / 18 * s) };
}
function b$(n, t, e = 90) {
  const s = ((t - e) % 360 + 360) % 360, i = s + 2 * e, o = (a) => n.x + a / 360 * n.w;
  return i <= 360 ? [[o(s), o(i)]] : [[o(s), o(360)], [o(0), o(i - 360)]];
}
function Ri(n, t, e, s) {
  const i = ss(s);
  return { x: n + e * Math.sin(i), y: t - e * Math.cos(i) };
}
function Zc(n) {
  const t = Math.round(Math.abs(n));
  return n < 0 ? l("{n}° from the left", { n: t }) : l("{n}° from the right", { n: t });
}
const wo = (n) => typeof n == "string" ? n : "";
function v$(n, t) {
  const e = wo(n.keys).split(",").map((i) => i.trim()), s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function la(n) {
  return n.blocks.filter((t) => t.type === "BLINDS");
}
function x$(n, t) {
  var a, r;
  const e = {}, s = t.get(gs), i = (a = s == null ? void 0 : s.schemas) == null ? void 0 : a.blind;
  if (i) for (const [c, d] of Object.entries(i.fields)) e[c] = d.default;
  if (!n) return e;
  const o = n.params ?? {};
  if (s && Ga(s, o) === "blind") {
    const c = wo(o.preset);
    Object.assign(e, ((r = i == null ? void 0 : i.presets) == null ? void 0 : r[c]) ?? {});
    for (const [d, h] of Object.entries(o)) d !== "kind" && d !== "preset" && (e[d] = h);
  }
  return e;
}
function $$(n) {
  if (!n || n.type !== un) return { geometry: {}, windows: [] };
  const t = {};
  for (const s of yo) {
    const i = n.params[s];
    typeof i == "number" && i > 0 && (t[s] = i);
  }
  const e = n.params.facade_az;
  return typeof e == "number" && (t.facade_az = e), { geometry: t, windows: Kh(n.params.windows) };
}
function Qc(n, t) {
  return n.type === "SEL" ? /^IN\d+$/.test(t) ? "OUT" : void 0 : ["ROUND", "LIMIT", "B2R"].includes(n.type) && t === "IN" ? "OUT" : void 0;
}
function w$(n, t) {
  const e = wo(n.block.params.entity_id).trim();
  if (!e.startsWith("cover.")) return;
  if (n.block.type === "COVER")
    return n.port !== (t === "tilt" ? "TILT" : "POS") ? void 0 : { block: `${n.block.id}/${t === "tilt" ? "set_tilt" : "set_pos"}`, entity: e };
  if (!(n.block.type !== "OUT_REAL" || n.port !== "IN" || (wo(n.block.params.cover) || "position") !== (t === "tilt" ? "tilt" : "position")))
    return { block: n.block.id, entity: e };
}
function k$(n, t, e) {
  var $, O;
  const i = new Map(n.blocks.map((w) => [w.id, w])).get(t);
  if (!i || i.type !== "BLINDS") return null;
  const o = ro(JSON.stringify(i.params.blinds ?? [])), a = o.ok ? o.rows : [], r = (w, S) => um(n, w, S), c = (w) => r(t, w), d = c("env");
  let h = { kind: "none" }, p = !1;
  const u = {};
  if (d != null && d.block && d.block.type === "PACK") {
    const w = d.block, S = typeof w.params.n_inputs == "number" ? w.params.n_inputs : 0, P = Math.max(S, ...n.wires.filter((G) => G.to[0] === w.id).map((G) => {
      var X;
      return Number(((X = /^IN(\d+)$/.exec(G.to[1])) == null ? void 0 : X[1]) ?? 0);
    })), k = v$(w.params, P), L = [], U = {};
    k.forEach((G, X) => {
      var Lt;
      const st = `IN${X + 1}`, et = r(w.id, st), at = et == null ? void 0 : et.block;
      et && at ? (L.push({ key: G, block: at.id, port: et.port, type: at.type, ptype: ((Lt = e.get(at.type)) == null ? void 0 : Lt.outputs[et.port]) ?? "" }), at.type === "SUN" && (G === "elev" || G === "az") && (p = !0)) : U[G] = st;
    }), h = { kind: "pack", pack: w.id, params: w.params, sources: L, consts: U };
    for (const G of a) u[G.name] = L.find((X) => X.key === `pos_${G.name}`);
  }
  const m = c("facade"), { geometry: v, windows: f } = $$(m == null ? void 0 : m.block), x = x$(($ = c("cfg")) == null ? void 0 : $.block, e), g = {}, b = /* @__PURE__ */ new Set();
  for (const w of $l(n, t, "status", Qc)) {
    if (w.block.type !== "UNPACK" || w.port !== "IN") continue;
    const S = w.block;
    for (const P of new Set(n.wires.filter((k) => k.from[0] === S.id).map((k) => k.from[1]))) {
      const k = /^(pos|tilt)_(.+)$/.exec(P);
      if (!k) continue;
      const L = k[1], U = $l(n, S.id, P, Qc).map((X) => w$(X, L)).filter((X) => !!X), G = [...new Map(U.map((X) => [X.block, X])).values()];
      G.length > 1 ? b.add(k[2]) : G.length === 1 && ((g[O = k[2]] ?? (g[O] = {}))[L] = G[0]);
    }
  }
  for (const w of b) delete g[w];
  return { block: t, blinds: a, env: h, geometry: v, windows: f, settings: x, covers: g, unclear: [...b], sunBlock: p, posIn: u };
}
function M$(n, t) {
  const e = { ...n.settings, ...(t == null ? void 0 : t.override) ?? {} };
  return typeof n.geometry.facade_az == "number" && (e.facade_az = n.geometry.facade_az), s$(e);
}
function S$(n, t) {
  const e = (t == null ? void 0 : t.window) ?? 0;
  return n.windows[e - 1] ?? { name: "", win_x: 0, win_w: 1.2, win_bottom: 0, win_top: 2.2 };
}
const Io = (n) => co(n) || n === "FORECAST";
function hp(n, t) {
  const e = nn(n.date), s = { sun: 5, t_room: 5, elev: 2, az: 2 }, i = ["elev", "az", "t_max", "sun", "t_room", "presence", "home", "gust", "heating", "wind_ok", "door", "anyone", "ankunft", "dark"], o = {};
  for (const a of i) {
    const r = s[a] ?? 1440, c = [];
    for (let d = 0; d <= 1440; d += r) {
      const h = c$(n, d, t), u = { ...h, heating: 0, wind_ok: 1, door: !1, anyone: h.presence, ankunft: !1, dark: h.elev < -3 }[a];
      (!c.length || c[c.length - 1][1] !== u) && c.push([e + d * 60, u]);
    }
    o[a] = c;
  }
  return o;
}
function Xi(n, t) {
  return n[t] ?? (t.startsWith("door_") ? n.door : void 0);
}
function _$(n, t) {
  const e = {};
  if (n.env.kind !== "pack") return e;
  for (const s of n.env.sources) {
    const i = Xi(t, s.key);
    if (!i || s.port !== "OUT" || !Io(s.type) || e[s.block]) continue;
    const o = s.ptype === "BOOL" || s.type === "IN_BOOL";
    e[s.block] = i.map(([a, r]) => [a, o ? r === !0 || typeof r == "number" && r !== 0 : typeof r == "boolean" ? r ? 1 : 0 : r]);
  }
  return e;
}
function O$(n) {
  return n.env.kind !== "pack" ? [] : n.env.sources.filter((t) => ["elev", "az", "sun", "t_room"].includes(t.key) && t.port !== "VALID" && t.type !== "SUN" && !Io(t.type)).map((t) => t.key);
}
function E$(n, t, e) {
  if (n.env.kind !== "pack") return [];
  const s = hp(t, e), i = [], o = { ...n.env.params };
  let a = 0;
  for (const [c, d] of Object.entries(n.env.consts))
    Xi(s, c) && (o[d] = Xi(s, c)[0][1], a++);
  a && i.push({ action: "set_params", block_id: n.env.pack, params: o });
  const r = /* @__PURE__ */ new Set();
  for (const c of n.env.sources) {
    const d = Xi(s, c.key);
    if (!d || Io(c.type) || c.type === "SUN" || c.port === "VALID" || r.has(`${c.block}.${c.port}`)) continue;
    r.add(`${c.block}.${c.port}`);
    const h = d[0][1], p = c.ptype === "BOOL" ? h === !0 || h === 1 : typeof h == "boolean" ? h ? 1 : 0 : h;
    i.push({ action: "force", block_id: c.block, port: c.port, value: p });
  }
  return i;
}
function T$(n, t) {
  const e = [];
  for (const [s, i] of Object.entries(t)) {
    const o = n.posIn[s];
    o && o.port === "OUT" && Io(o.type) && e.push({ action: "set_input", block_id: o.block, value: Math.round(i) });
  }
  return e;
}
const A$ = 1e3, ca = (n) => typeof n == "number" && Number.isFinite(n) ? n : null, ji = (n) => (n == null ? void 0 : n.message) ?? String(n);
class C$ {
  constructor(t, e, s, i, o, a, r = () => Date.now()) {
    this.api = t, this.plan = e, this.site = o, this.saved = a, this.wallNow = r, this.setup = Yx(), this.selected = 0, this.speed = 10, this.sim = new _a(), this.clock = new za(), this.motion = /* @__PURE__ */ new Map(), this.travel = 30, this.busy = !1, this.error = "", this.slats = !1, this.height = !1, this.realEnded = "", this.demoId = "", this.realRemaining = null, this.driver = new Ba(), this.realBlind = "", this.unsub = null, this.unsubDemo = null, this.token = 0, this.lastFeed = 0, this.sentPos = /* @__PURE__ */ new Map(), this.closed = !1, this.onChange = () => {
    };
    const c = k$(e, s, i);
    if (!c) throw new Error(`${s} is not a BLINDS block`);
    this.wiring = c, this.resetMotion();
  }
  resetMotion() {
    for (const t of this.wiring.blinds) this.motion.set(t.name, new y$(100, 50, this.travel));
  }
  // -- derived --------------------------------------------------------------------------------
  get blind() {
    return this.wiring.blinds[this.selected];
  }
  get slat() {
    return M$(this.wiring, this.blind);
  }
  get window() {
    return S$(this.wiring, this.blind);
  }
  /** Simulated time now (epoch seconds), smooth between the server's messages. */
  now() {
    return this.sim.info ? this.clock.estimate(this.wallNow()) : nn(this.setup.date);
  }
  /** Minutes after midnight of the demo day. */
  minutes() {
    return Qx(this.setup.date, this.now());
  }
  get playing() {
    var t;
    return !!((t = this.sim.info) != null && t.playing);
  }
  /** Status values of a blind from the logic's ``status`` bundle. */
  status(t) {
    const e = this.sim.live.value(this.wiring.block, "status"), s = e && typeof e == "object" && !Array.isArray(e) ? e : {}, i = (r) => s[`${r}_${t}`] === !0, o = s[`why_${t}`], a = this.sim.live.value(this.wiring.block, "why");
    return {
      pos: ca(s[`pos_${t}`]),
      tilt: ca(s[`tilt_${t}`]),
      shade: i("shade"),
      privacy: i("privacy"),
      wind: i("wind"),
      hand: i("hand"),
      lit: ca(s[`lit_${t}`]),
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
    const t = this.wiring.covers[((s = this.blind) == null ? void 0 : s.name) ?? ""] ?? {}, e = g$({ speed: this.speed, hasTilt: !!t.tilt, hasPos: !!t.pos, saved: this.saved });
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
    this.busy = !0, this.error = "", this.stopSim(), this.sentPos.clear(), this.sim = new _a(), this.resetMotion(), this.onChange();
    try {
      const s = await this.api.subscribeSim(
        {
          plan: this.plan,
          start: "hand",
          t0: nn(this.setup.date),
          series: _$(this.wiring, hp(this.setup, this.site)),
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
      for (const i of E$(this.wiring, this.setup, this.site)) await this.api.simSet(this.sim.session, i);
      t > 0 && await this.control({ action: "jump", seconds: t * 60 }), this.token === e && await this.control({ action: "play" });
    } catch (s) {
      this.token === e && (this.error = ji(s));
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
    t.playing && Jc(this.setup.date, t.now) && this.control({ action: "pause" });
    const s = this.wallNow();
    this.feedPos(s, e), this.drive(s);
  }
  /** The positions of the animated blinds back into the logic (like a cover reporting its position). */
  async feedPos(t, e) {
    var a;
    if (t - this.lastFeed < A$ || !this.sim.session || this.sim.ended) return;
    const s = {};
    for (const r of this.wiring.blinds) {
      const c = Math.round(((a = this.motion.get(r.name)) == null ? void 0 : a.step(e).pos) ?? 100);
      this.sentPos.get(r.name) !== c && (s[r.name] = c);
    }
    const i = T$(this.wiring, s);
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
        this.error = ji(e);
      }
      this.onChange();
    }
  }
  // -- controls -----------------------------------------------------------------------------------
  play() {
    return this.sim.info && Jc(this.setup.date, this.sim.info.now) ? this.start(0) : this.control({ action: "play" });
  }
  pause() {
    return this.control({ action: "pause" });
  }
  /** The height of real devices goes off when the speed gets too fast for the motor. */
  async setSpeed(t) {
    this.speed = t, this.height && t > dp && await this.setReal(this.slats, !1), await this.control({ action: "speed", speed: t });
  }
  /** Date, weather or presence changed: the day starts again from midnight and runs to where it was. */
  async reconfigure(t) {
    const e = Math.max(0, this.minutes()), s = t.date !== void 0 && t.date !== this.setup.date;
    this.setup = { ...this.setup, ...t }, await this.start(s ? 0 : e);
  }
  /** Go to ``minutes`` of the day: ahead by a jump of the running session, back by starting the day again (the
   * simulation cannot go back; the logic then has run through the morning like on a real day). */
  async seek(t) {
    const e = u$(this.setup.date, this.now(), t);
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
        this.error = ji(p), (r = this.unsubDemo) == null || r.call(this), this.unsubDemo = null, this.slats = this.height = !1, this.driver.set(!1, !1), this.onChange();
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
        this.error = ji(d), this.onChange();
      });
    }
  }
  /** Leave: end the simulation and give real covers back. */
  async close() {
    this.closed = !0, this.token++, this.stopSim(), await this.endReal();
  }
}
var N$ = Object.defineProperty, us = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && N$(t, e, i), i;
};
const Hs = (n) => (Math.round(n * 10) / 10).toFixed(1), xt = { x: 24, y: 150, w: 472, h: 118 }, Br = class Br extends ze {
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
      this.demo = new C$(this.api, this.plan, this.blindsId, this.catalog, this.site ?? Kc, this.saved), this.demo.onChange = () => this.requestUpdate(), this.demo.wiring.env.kind === "pack" && this.demo.start(0);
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
    return this.site ?? Kc;
  }
  dayPath() {
    const t = this.demo, e = `${t.setup.date}|${this.loc.lat}|${this.loc.lon}`;
    return e !== this.pathKey && (this.pathKey = e, this.path = t$(t.setup.date, this.loc, 10)), this.path;
  }
  // -- drawings ---------------------------------------------------------------------------------------
  skyView(t, e) {
    const s = this.demo, i = si(s.setup.date, t, this.loc), o = this.dayPath().filter((h) => h.elev >= -1).map((h) => ra(xt, h.az, h.elev)), a = this.dayPath().filter((h) => h.minutes % 180 === 0 && h.elev > 1), r = ra(xt, i.az, i.elev), c = i.elev > 0, d = [[0, "N"], [90, "E"], [180, "S"], [270, "W"], [360, "N"]];
    return R`<svg viewBox="0 0 520 188" role="img" aria-label=${l("Sun on the sky arc")}>
      <rect class="sky" x=${xt.x} y=${xt.y - xt.h - 4} width=${xt.w} height=${xt.h + 4} />
      <rect class="night" x=${xt.x} y=${xt.y} width=${xt.w} height="28" />
      ${b$(xt, e).map(([h, p]) => R`<rect class="band" x=${h} y=${xt.y - xt.h - 4} width=${p - h} height=${xt.h + 4} />`)}
      <line class="horizon" x1=${xt.x} y1=${xt.y} x2=${xt.x + xt.w} y2=${xt.y} />
      <polyline class="path" points=${o.map((h) => `${Hs(h.x)},${Hs(h.y)}`).join(" ")} />
      ${a.map((h) => {
      const p = ra(xt, h.az, h.elev);
      return R`<circle cx=${p.x} cy=${p.y} r="2.2" fill="#eab308" /><text class="lbl mid" x=${p.x} y=${p.y - 6}>${qc(h.minutes).slice(0, 2)}</text>`;
    })}
      ${d.map(([h, p]) => R`<text class="lbl strong mid" x=${xt.x + h / 360 * xt.w} y=${xt.y + 14}>${p}</text>`)}
      <path d=${`M${xt.x + e / 360 * xt.w} ${xt.y + 2}l-5 8h10z`} fill="var(--yaac-accent)" />
      <text class="lbl mid" style="fill:var(--yaac-accent)" x=${xt.x + e / 360 * xt.w} y=${xt.y + 24}>${l("facade {az}°", { az: Math.round(e) })}</text>
      ${c ? R`<g>${Array.from({ length: 8 }, (h, p) => {
      const u = p * Math.PI / 4;
      return R`<line class="glow" x1=${r.x + Math.cos(u) * 12} y1=${r.y + Math.sin(u) * 12} x2=${r.x + Math.cos(u) * 17} y2=${r.y + Math.sin(u) * 17} />`;
    })}</g>` : E}
      <circle class="sun ${c ? "" : "off"}" cx=${r.x} cy=${r.y} r=${c ? 9 : 6} />
    </svg>`;
  }
  compassView(t, e) {
    const s = this.demo, i = si(s.setup.date, t, this.loc), o = An(i.az, e), a = i.elev > 0 && Math.abs(o) < 90, r = 100, c = 66, d = Ri(r, r, c, i.az), h = Ri(r, r, 30, e), p = Ri(r, r, 30, i.az), u = o >= 0 ? 1 : 0;
    return R`<svg viewBox="0 0 200 200" role="img" aria-label=${l("Compass with facade and sun")}>
      <circle class="ring" cx=${r} cy=${r} r=${c} />
      ${[0, 90, 180, 270].map((m) => {
      const v = Ri(r, r, c + 13, m);
      return R`<text class="lbl strong mid" x=${v.x} y=${v.y + 3.5}>${["N", "E", "S", "W"][m / 90]}</text>`;
    })}
      <g transform=${`rotate(${e} ${r} ${r})`}>
        <rect class="facade" x=${r - 32} y=${r - c - 4} width="64" height="8" rx="2" />
        <path class="normal" d=${`M${r} ${r - c + 6}V${r - c - 26}M${r - 5} ${r - c - 20}L${r} ${r - c - 27}L${r + 5} ${r - c - 20}`} />
      </g>
      ${i.elev > 0 ? R`<line class="ray" x1=${r} y1=${r} x2=${d.x} y2=${d.y} />
          <path class="arc" d=${`M${h.x} ${h.y}A30 30 0 ${Math.abs(o) > 180 ? 1 : 0} ${u} ${p.x} ${p.y}`} />
          <circle class="sun ${a ? "" : "off"}" cx=${d.x} cy=${d.y} r="7" />` : E}
      <circle cx=${r} cy=${r} r="3" fill="var(--yaac-muted)" />
      <text class="lbl strong mid" x=${r} y="196">${i.elev > 0 ? Zc(o) : l("below the horizon")}</text>
    </svg>`;
  }
  sideView(t, e) {
    const { top: a, d0: r, d1: c } = e, d = Math.min(332 / (c - r), 230 / a), h = Math.round(a * d + 32), p = ($) => 14 + (-$ - r) * d, u = ($) => 16 + (a - $) * d, m = this.demo.window, v = 0.14, f = t.ray ? { x: p(t.ray.x0), y: u(t.ray.y0) } : null, x = t.ray, g = x ? (x.y0 - x.y1) / (x.x1 - x.x0 || 1) : 0, b = x && !t.blocked ? { x: x.x1 + (x.x1 - x.x0) * 0.5, y: x.y1 - g * (x.x1 - x.x0) * 0.5 } : null;
    return R`<svg viewBox="0 0 ${360} ${h}" role="img" aria-label=${l("Side section with blind and sun ray")}>
      <rect class="room" x=${14} y=${u(a)} width=${-r * d} height=${a * d} />
      <rect class="wall" x=${p(0) - v * d} y=${u(t.glass.bottom)} width=${v * d} height=${t.glass.bottom * d} />
      <rect class="wall" x=${p(0) - v * d} y=${u(a)} width=${v * d} height=${(a - t.glass.top) * d} />
      <rect class="glass" x=${p(0) - 3} y=${u(t.glass.top)} width="6" height=${(t.glass.top - t.glass.bottom) * d} />
      ${t.wall ? R`<rect class="sidewall" x=${p(0)} y=${u(t.wall.height || a)} width=${t.wall.depth * d} height=${(t.wall.height || a) * d} />` : E}
      ${t.ceiling ? R`<rect class="slab" x=${p(0)} y=${u(t.ceiling.height + v)} width=${t.ceiling.depth * d} height=${v * d} />
          <text class="lbl" x=${p(0) + 4} y=${u(t.ceiling.height + v) - 4}>${l("ceiling")} ${Hs(t.ceiling.depth)} m</text>` : E}
      <line class="floor" x1=${14} y1=${u(0)} x2=${p(-c)} y2=${u(0)} />
      <rect class="rail" x=${p(t.blindX) - 6} y=${u(m.win_top + 0.1)} width="12" height=${0.1 * d} rx="1" />
      ${t.blind ? R`<line stroke="var(--yaac-muted)" stroke-width="0.8" x1=${p(t.blindX)} y1=${u(t.blind.top)} x2=${p(t.blindX)} y2=${u(t.blind.bottom)} />
          ${t.slats.map(($) => R`<line class="slat" x1=${p($.x0)} y1=${u($.y0)} x2=${p($.x1)} y2=${u($.y1)} />`)}
          <rect class="rail" x=${p(t.blindX) - 5} y=${u(t.blind.bottom) - 1} width="10" height="3" rx="1" />` : E}
      ${x ? R`<line class="ray" x1=${p(x.x0)} y1=${u(x.y0)} x2=${p(x.x1)} y2=${u(x.y1)} />
          ${b ? R`<line class="ray through" x1=${p(x.x1)} y1=${u(x.y1)} x2=${p(b.x)} y2=${u(b.y)} />` : E}
          <circle class="sun" cx=${f.x} cy=${f.y} r="8" />` : E}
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
            ${t.realRemaining !== null ? y` ${l("Time left: {time}", { time: ti(t.realRemaining) })}` : E}</p>` : y`<p class="note">${l("Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.")}</p>`}
      ${t.realEnded ? y`<p class="note err">${l("The demo of the real devices ended: {reason}. The covers were set back.", { reason: this.realText(t.realEnded) })}</p>` : E}
    </div>`;
  }
  render() {
    var S, P;
    if (this.failure || !this.demo)
      return y`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")}>
        <header><div><h2>${l("Blinds demo")}</h2></div></header>
        <div class="body"><p class="note err">${this.failure || l("No blinds block")}</p></div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
    const t = this.demo, e = t.sim.info, s = this.scrub ?? t.minutes(), i = Math.max(0, Math.min(1440, s)), o = t.blind, a = (o == null ? void 0 : o.name) ?? "", r = si(t.setup.date, i, this.loc), c = t.slat, d = typeof t.wiring.geometry.facade_az == "number" ? t.wiring.geometry.facade_az : c.facade_az, h = t.blindNow(a), p = t.status(a), u = t.window, m = yv(t.wiring.geometry, u, r.elev, r.az, d), v = p.lit ?? m, f = Math.max(2.6, u.win_top + 0.5, (t.wiring.geometry.ovh_height ?? 0) + 0.4), x = o$(t.wiring.geometry, u, r.elev, r.az, h.pos, h.tilt, c, v, f - 0.15), g = rp(r.elev, r.az, d), b = {
      top: f,
      d0: -0.9,
      d1: Math.max(2.8, (((S = x.ceiling) == null ? void 0 : S.depth) ?? 0) + 1, (((P = x.wall) == null ? void 0 : P.depth) ?? 0) + 0.6)
    }, $ = this.speedPreview ?? t.speed, O = O$(t.wiring), w = An(r.az, d);
    return y`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")} @pointerdown=${(k) => k.stopPropagation()}>
      <header @pointerdown=${this.onHeaderDown}>
        <div><h2>${l("Blinds demo")}</h2>
          <div class="sub">${l("The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).")}</div></div>
        <span class="grow"></span>${this.ghostButton()}
      </header>
      <div class="body">
        ${t.wiring.env.kind !== "pack" ? y`<p class="note err">${l("The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.")}</p>` : E}
        ${t.error ? y`<p class="note err">${t.error}</p>` : E}
        ${O.length ? y`<p class="note warn">${l("These values come from blocks the demo cannot change over the day: {keys}", { keys: O.join(", ") })}</p>` : E}
        ${this.site === null ? y`<p class="note">${l("Location unknown: the sun is calculated for Munich.")}</p>` : E}
        <div class="grid ${t.busy ? "busy" : ""}">
          <div class="col">
            <div class="panel">
              <h3>${l("Sun")}</h3>
              ${this.skyView(i, d)}
              <div class="readout">${l("Elevation")} <b>${Hs(r.elev)}°</b> · ${l("Azimuth")} <b>${Hs(r.az)}°</b>
                · ${r.elev <= 0 ? l("below the horizon") : Math.abs(w) < 90 ? l("on the facade: {side}", { side: Zc(w) }) : l("not on the facade")}</div>
            </div>
            <div class="pair">
              <div class="panel"><h3>${l("From above")}</h3>${this.compassView(i, d)}</div>
              <div class="panel"><h3>${l("Side section")}</h3>${this.sideView(x, b)}
                <div class="readout">${g === null ? l("No direct sun on the facade") : y`${l("Profile angle")} <b>${Hs(g)}°</b>${x.blind ? y` · ${l("Slats")} <b>${Math.round(x.slatAngle)}°</b> (${l("cut-off")} ${Hs(cp(g, c))}°) · ${x.blocked ? l("sun blocked") : l("sun passes")}` : E}`}
                  · ${l("sunlit glass")} <b>${Math.round(v * 100)} %</b></div>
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
                ${t.playing ? y`<button title=${l("Pause")} @click=${() => void t.pause()}>${ft("pause", 16)}</button>` : y`<button title=${l("Play")} @click=${() => void t.play()}>${ft("play", 16)}</button>`}
                <span class="clock">${qc(i)}</span>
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
                  ${d$.map((k) => y`<button class=${t.speed === k ? "on" : ""} @click=${() => void t.setSpeed(k)}>${k}×</button>`)}
                </span>
                <b>${$}×</b><span class="readout" style="margin:0">${l("a day in {time}", { time: p$($) })}</span>
                ${t.lagging !== null ? y`<span class="readout" style="margin:0;color:var(--warning-color,#d98e04)">${l("runs at {speed}×", { speed: t.lagging })}</span>` : E}
              </div>
              <input type="range" min="0" max="11" step="1" aria-label=${l("Speed")} .value=${String(h$($))}
                @input=${(k) => this.speedPreview = Xc(Number(k.target.value))}
                @change=${(k) => {
      const L = Xc(Number(k.target.value));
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
Br.styles = [
  Rs,
  zt`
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
let Ee = Br;
us([
  z({ attribute: !1 })
], Ee.prototype, "api");
us([
  z({ attribute: !1 })
], Ee.prototype, "plan");
us([
  z({ attribute: !1 })
], Ee.prototype, "blindsId");
us([
  z({ attribute: !1 })
], Ee.prototype, "catalog");
us([
  z({ attribute: !1 })
], Ee.prototype, "site");
us([
  z({ type: Boolean })
], Ee.prototype, "saved");
us([
  D()
], Ee.prototype, "scrub");
us([
  D()
], Ee.prototype, "speedPreview");
us([
  D()
], Ee.prototype, "goTime");
Rt("yaac-blind-demo", Ee);
function pp(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function br(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}_${s}`)) return `${n}_${s}`;
}
function td(n, t) {
  const e = structuredClone(n);
  return e.id = br(`${n.id}_copy`, t), e.name = l("{name} (copy)", { name: n.name || n.id }), e.rev = 0, e.enabled = !1, e;
}
const vr = "yaac-plan";
function P$(n, t) {
  const e = new Map(t.map((a) => [a.id, a])), s = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!se(r.type)) continue;
      const c = r.type.slice(Ds.length), d = e.get(c);
      !d || i.has(c) || (i.add(c), o(d.blocks), s.push(d));
    }
  };
  return o(n), s;
}
function L$(n, t = []) {
  const { rev: e, enabled: s, ...i } = structuredClone(n);
  i.blocks = ml(i.blocks);
  const o = P$(n.blocks, t).map(({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: p, wires: u }) => ({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: ml(p), wires: u }));
  return JSON.stringify({ kind: vr, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function I$(n) {
  try {
    const t = JSON.parse(n);
    return (t == null ? void 0 : t.kind) !== vr || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Ya(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function ed(n, t) {
  const e = (s) => JSON.stringify([s.inputs, s.outputs, s.blocks, s.wires]);
  return e(n) === e(t);
}
function D$(n, t, e) {
  const s = (i) => {
    for (const o of i) {
      if (!se(o.type)) continue;
      const a = e.get(o.type.slice(Ds.length));
      a && (o.type = Ts(a));
    }
  };
  s(n.blocks);
  for (const i of t)
    s(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function R$(n) {
  return `yaac_${pp(n.id)}.json`;
}
function j$(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const s = e, i = s && typeof s == "object" && s.kind === vr ? s.plan : s;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = pp(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: Ya(i.blocks).map(jd),
    id: br(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function z$(n) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of n) {
    const i = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(s.id);
  }
  return t;
}
const B$ = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function up(n) {
  return [...n.message ?? [], n.exception ?? ""].join(`
`);
}
function F$(n, t) {
  const e = z$(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${B$(o)}(?![\\w])`)]), i = [];
  for (const o of n) {
    const a = up(o), r = s.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function U$(n, t) {
  return n.filter((e) => e.entry.timestamp > t).length;
}
function H$(n) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of n) {
    const i = s.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const W$ = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error", "shelly"], fp = 2e3;
function zi(n, t, e = fp) {
  if (!t.length) return n;
  const s = /* @__PURE__ */ new Map();
  for (const o of n) s.set(o.seq, o);
  for (const o of t) s.set(o.seq, o);
  const i = [...s.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const V$ = { plan: "", entity: "", kinds: [] };
function q$(n, t) {
  const e = new Set(t.kinds), s = [];
  for (let i = n.length - 1; i >= 0; i--) {
    const o = n[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || s.push(o);
  }
  return s;
}
function K$(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const s of n)
    s.plan && t.add(s.plan), s.entity && e.add(s.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class G$ {
  constructor(t = fp) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = zi([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = zi(this.held, t.entries, this.max) : this.entries = zi(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = zi(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function X$(n) {
  return n.kind === "write_failed" || n.kind === "block_error" || n.kind === "plan" && n.text.startsWith("error") ? "error" : n.kind === "write_blocked" || n.kind === "shelly" && n.text.includes("fallback since") || n.kind === "plan" && n.text.startsWith("fallback") ? "warning" : "";
}
function Pe(n) {
  return n == null ? "–" : typeof n == "boolean" ? n ? l("on") : l("off") : String(typeof n == "number" ? Math.round(n * 1e3) / 1e3 : n);
}
function J$(n) {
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
function sd(n) {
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
function nd(n) {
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
function Y$(n) {
  const t = `${Pe(n.old)} → ${Pe(n.new)}`, e = n.block ? n.port ? `${n.block}.${n.port}` : n.block : "";
  switch (n.kind) {
    case "write":
      return n.text === "restore" ? l("{entity}: {change} (set back after the blinds demo)", { entity: n.entity, change: t }) : l("{entity}: {change}", { entity: n.entity, change: t });
    case "write_blocked":
      return n.text === "demo" ? l("{entity}: {value} not written (a blinds demo drives the cover)", { entity: n.entity, value: Pe(n.new) }) : l("{entity}: {value} not written (write protection)", { entity: n.entity, value: Pe(n.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: n.entity, value: Pe(n.new), error: n.text });
    case "hand":
      return n.new === null || n.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: Pe(n.new) });
    case "force":
      return n.new === null || n.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: Pe(n.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: n.text, rev: Pe(n.new) });
    case "plan":
      return n.new !== null && n.new !== void 0 ? `${nd(n.text)} (rev ${Pe(n.new)})` : nd(n.text);
    case "save":
      return n.text === "type" ? l("block type {id} saved (rev {rev})", { id: n.block, rev: Pe(n.new) }) : l("saved (rev {rev})", { rev: Pe(n.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: n.text });
    default:
      return n.text;
  }
}
function id(n) {
  return n.plan ? { plan: n.plan, block: n.block ? n.block.split("/")[0] : "" } : null;
}
function Ji(n) {
  const t = n.trim();
  return t === ns ? "" : t;
}
function ko(n) {
  var t;
  return ((t = n.group) == null ? void 0 : t.trim()) || ns;
}
function od(n, t) {
  return ko(n) === (t.trim() || ns) ? null : Ji(t);
}
function Z$(n, t, e) {
  return !e.trim() || ko({ group: e }) === t ? [] : n.filter((s) => ko(s) === t).map((s) => s.id);
}
function ad(n) {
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
    { action: "rename-group", label: "Rename group", disabled: n.group === ns }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
function bn(n) {
  return n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}
function Q$(n, t, e, s = (i) => i.name || i.id) {
  const i = bn(t.trim()), o = /* @__PURE__ */ new Map();
  if (!i) return { tree: n, sheets: o };
  const a = [];
  for (const r of n) {
    const c = bn(r.group).includes(i), d = [];
    for (const h of r.plans) {
      if (c || bn(s(h)).includes(i)) {
        d.push(h), o.set(h.id, null);
        continue;
      }
      const p = e(h).filter((u) => bn(u.name).includes(i));
      p.length && (d.push(h), o.set(h.id, new Set(p.map((u) => u.id))));
    }
    d.length && a.push({ group: r.group, plans: d });
  }
  return { tree: a, sheets: o };
}
const Yi = ["auto", "light", "dark"], mp = "yaac-theme";
function tw(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function ew(n) {
  return Yi[(Yi.indexOf(n) + 1) % Yi.length];
}
function sw() {
  try {
    const n = localStorage.getItem(mp);
    return Yi.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function nw(n) {
  try {
    localStorage.setItem(mp, n);
  } catch {
  }
}
const iw = zt`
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
`, ow = "0.26.0";
var aw = Object.defineProperty, ct = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && aw(t, e, i), i;
};
const da = (n) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, n).matches);
};
function rd(n) {
  var s, i;
  const t = (s = n == null ? void 0 : n.config) == null ? void 0 : s.latitude, e = (i = n == null ? void 0 : n.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const Jn = "\0new", rw = /* @__PURE__ */ new Set(), ha = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Bi(n) {
  return n ? n.status === "fallback" && n.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: n.fallback_rev })}
${le(n.error ?? "")}` : le(n.error ?? "") : "";
}
const ld = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Fr = class Fr extends ne {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = sw(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = ug(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Ey(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = ql(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.navFilter = "", this.libDrawer = !1, this.toolMenu = null, this.locked = Sg(localStorage.getItem("yaac-lock"), da("(pointer: coarse)"), da("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Mg(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = V$, this.evVersion = 0, this.tail = new G$(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.loadPoller = new Kx(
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
      }, Ch), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const s = this.navPress;
      s && !s.fired && ho({ x: s.x, y: s.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(s.timer), this.navPress = null);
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
    const t = ql(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), document.removeEventListener("visibilitychange", this.syncLoad), this.loadPoller.stop(), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, s, i, o;
    this.hass && Sp(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new ou(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.api && !this.loadPoller.running && this.syncLoad(), this.setAttribute("theme", tw(this.themeMode, (i = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || da("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return _g({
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
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${ft("menu", 20)}</button>`;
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
      blinds: t ? la(t.model.plan).length : 0,
      theme: ld[this.themeMode],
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
    return [...Ah(t), ...Gl(t).filter((e) => (e == null ? void 0 : e.action) === "blindsDemo")];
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
        ${(t.brand ? this.brandItems() : Gl(this.toolState())).map(
      (s) => s ? y`<button role="menuitem" class="${s.danger ? "danger" : ""} ${s.active ? "on" : ""}" ?disabled=${s.disabled}
                title=${s.title ? l(s.title) : ""} aria-checked=${s.active ? "true" : "false"}
                @click=${() => this.toolAction(s.action)}>${l(s.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = Wr(this.catalog);
    for (const s of this.catalog) (t = this.editor) == null || t.model.catalog.set(s.type, s);
    (e = this.editor) == null || e.syncStale(), this.snippets = Ro(this.snippets);
  }
  toggleTheme() {
    this.themeMode = ew(this.themeMode), nw(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Wr(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
    } catch (t) {
      this.fail(t);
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
      this.snippets = Ro(await this.api.snippets());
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
    this.catalog = tm(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) se(s) && t.delete(s);
      for (const s of this.catalog) se(s.type) && t.set(s.type, s);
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
    const o = ex(t.model, e, s, (i == null ? void 0 : i.id) ?? sx(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Ro(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: s }));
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
    const i = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), o = qf(i, s.model.catalog);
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
    const i = this.editor, o = i == null ? void 0 : i.model.block(t), a = i ? o && As(o.type) ? gm(i.model.plan, t, i.sheet) : fu(i.refs, i.model.plan, t) : [];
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
    const e = this.editor, s = e ? Hp(e.centralLinks[t] ?? []) : null;
    if (!(!e || !s)) {
      if (s.plan !== e.model.plan.id && e.history.dirty && !this.live) return this.notify(l("Unsaved changes: save first"), "error");
      await this.gotoSheet(s.plan, s.sheet, s.block);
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
  setEditor(t) {
    var s;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (s = this.unsub) == null || s.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new Qp(t.model.plan.id, localStorage));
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
    this.setEditor(new ms(e, Bs(this.catalog))), this.notify(""), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new ms(t, Bs(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(td(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([L$(t, this.blockTypes)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = R$(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const i = await e.text(), o = j$(i, this.plans.map((h) => h.id)), a = I$(i), r = await this.importTypes(o, a), c = ul(o.blocks, a), d = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
      const c = s.get(r.id), d = this.blockTypes.find((h) => h.id.startsWith(`${r.id}_`) && /^\d+$/.test(h.id.slice(r.id.length + 1)) && ed(h, r));
      if (!c) a.push(r);
      else {
        if (ed(c, r)) continue;
        if (d) o.set(r.id, d.id);
        else {
          const h = br(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: h })
          ) && (i.add(h), o.set(r.id, h), a.push(r));
        }
      }
    }
    D$(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, s = md(e, l("New plan"));
    t && (s.group = t), this.setEditor(new ms(s, Bs(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), s = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = s.rev, t.model.plan.enabled = s.enabled, im(t.model.plan, s.plan), t.history.markSaved();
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
        const i = new ms(s.plan, Bs(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: s, editor: i, changes: jv(s.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new ms(o.plan, Bs(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (s = this.editor) == null || s.history.markSaved(), await this.refresh(), this.setEditor(new ms(i.plan, Bs(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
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
      <span class="ro">${bo(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${zv(t.changes)}</span>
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
    this.setEditor(new ms(np(e), Bs(this.catalog))), this.typeEdit = e;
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
    const { type: s, problems: i } = Yv(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(s, e.rev);
      } catch (c) {
        if (!(c instanceof $n) || c.code !== "type_impact" || !c.impact) throw c;
        const d = Zv(c.impact, (p) => this.planName(p)), h = `${l("This change breaks:")}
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
    const { type: i, problems: o } = Mc(s.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = Gv(s.model, t, i);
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
      const i = await this.api.getPlan(s), o = gu(i, t.filter((a) => a.plan_id === s));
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
    const s = new Oo(), i = {};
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
    const t = mg(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var h, p;
    const s = new _a(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? fg(this.simStart, this.planRunning(t)) : "fresh", r = ia(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, d = (u) => {
      var x, g, b, $;
      const m = (x = s.info) == null ? void 0 : x.error, v = ((g = s.info) == null ? void 0 : g.block_errors) ?? 0;
      if (s.apply(u), this.sim !== s) return;
      this.liveVersion = s.version, this.requestUpdate();
      const f = (b = s.info) == null ? void 0 : b.last_block_error;
      u.ended ? (this.stopLive(), this.notify(u.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : ($ = s.info) != null && $.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${le(s.info.error)}`, "error") : !v && f && this.notify(hr(f), "error");
    };
    try {
      let u;
      try {
        u = await this.api.subscribeSim(c, d);
      } catch (v) {
        if (!(v instanceof $n && v.code === "too_many_sessions" && o && this.sim === o)) throw v;
        if ((h = this.simUnsub) == null || h.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        u = await this.api.subscribeSim(c, d);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || m) return u();
      (p = this.simUnsub) == null || p.call(this), this.simUnsub = u, this.sim = s, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const v = this.sim;
        v && dg(v, document.visibilityState === "visible") && this.api.simControl(v.session, { action: "keepalive" }).catch(() => {
        });
      }, cg), this.live = s.live, this.drill = [], this.liveVersion = s.version, s.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: s.missing.join(", ") }), "error");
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
    const i = this.editor, o = i ? mn(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? ia(i.model.plan, t) : "";
    return y`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${s}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => y`<option value=${r.name} title=${Zh(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, s = this.sim;
    if (!(!e || !(s != null && s.session)))
      try {
        const i = await this.api.simScenario(s.session);
        if (this.editor !== e) return;
        e.setScenarios(Cv(mn(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(Nv(mn(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(Sa(t.model.plan)), s = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${Jy(a)}`)];
    return y`<button class=${s ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${s ? ` (${s})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), s = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...s.map(([o, a]) => `${o}: ${Hl(a)}`)].join(`
`);
    return y`${e.length ? y`<span class="chip warn" title=${l("Click an input to set its value")}>${ft("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${s.length ? y`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: s.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? y`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: Oa(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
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
      ${e.playing ? y`<button title=${l("Pause")} ?disabled=${s} @click=${() => this.simControl({ action: "pause" })}>${ft("pause", 14)}</button>` : y`<button title=${l("Play")} ?disabled=${s} @click=${() => this.simControl({ action: "play" })}>${ft("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${s} @click=${() => this.simControl({ action: "step" })}>${ft("step", 14)}</button>
      <span class="sep"></span>
      ${ng.map(
      (i) => y`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${ig.map(
      (i) => y`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${s || !ag(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${Oa(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? y`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${og(e)}</span>` : ""}
      ${e.slow ? y`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? y`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? y`<span class="chip warn" title=${le(e.error)}>${ft("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? y`<span class="chip warn" title=${i.title}>${ft("warning", 12)} ${i.label}</span>` : "")(lg(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? y`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Jo(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? y`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Jo(Date.now() / 1e3 - _n)} max=${Jo(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? y`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${hg(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${ft("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const s = this.editor;
    if (!s) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = Fl.find((d) => d.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const d = s.model.plan, h = ia(d, this.btScenario), p = await this.api.replay({ plan: d, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...h ? { scenario: h } : {} });
      if (this.backtest !== r || this.editor !== s) return;
      const u = r.keys.length ? r.keys.filter((v) => v in p.series) : Ly(d, p);
      this.backtest = { ...r, loading: !1, result: p, keys: u, live: Ul(p, o) }, this.liveVersion++;
      const m = rg(p);
      p.error ? this.notify(`${l("Backtest stopped with an error")}: ${le(p.error)}`, "error") : p.truncated && p.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(p.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (d) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(d);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: Ul(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, s) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = Iy(o.model.plan, t, e, s);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!Sh(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: Dy(i.keys, a) };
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
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) s.push(`${a}: ${Hl(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${zy(e, a)}`).join(" · ");
    return y`<div class="trend">
      <div class="trend-bar">
        ${Fl.map(
      (a) => y`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${ft("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${Mh.map((a) => y`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? y`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? y`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${s.length ? y`<span class="chip warn" title=${s.join(`
`)}>${ft("warning", 12)} ${s.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(a) => this.setCursor(a.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var h;
    const e = ((h = this.drill.at(-1)) == null ? void 0 : h.editor) ?? this.editor, s = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !s || !se(s.type)) return;
    const i = this.blockTypes.find((p) => Ts(p.id) === s.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: s.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((p) => p.to[0] === t).map((p) => p.to[1])), { plan: r, fed: c } = Jv(i, s, a), d = new ms(r, new Map(this.editor.model.catalog));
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
    const i = t.editor.model.plan.blocks.filter((a) => se(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => Ts(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = Sy(e, t.id, i);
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
          const d = await this.api.simSet(a.session, pg((o = i.model.block(t)) == null ? void 0 : o.type, t, e, s));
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
    const s = la(e.model.plan), i = s.find((a) => a.id === t) ?? s.find((a) => a.id === e.singleBlock) ?? s[0];
    if (!i) return this.notify(l("This plan has no BLINDS block"), "error");
    const o = this.plans.some((a) => a.id === e.model.plan.id) && !e.history.dirty;
    this.dialog = { kind: "blindsDemo", id: i.id, plan: structuredClone(e.model.plan), saved: o };
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var c, d, h, p, u, m, v, f, x;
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
        .site=${rd(this.hass)} ?saved=${e.saved} @close=${() => this.closeDialog()}></yaac-blind-demo>`;
    if (e.kind === "refRename")
      return y`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const b = g.detail.map(($) => ({ plan_id: $.plan_id, block_id: $.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, b), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return y`<yaac-signal-dialog .inputs=${Vy(t.model.plan, t.model.catalog)} .signals=${Sa(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.applySignals(g.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return y`<yaac-scenario-dialog .scenarios=${mn(t.model.plan)} ?canSave=${!!((d = this.sim) != null && d.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(g) => void this.saveScenario(g.detail.name)}
        @delete=${(g) => this.deleteScenario(g.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return y`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((g) => g.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((g) => g.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const { sheetsOn: b, ...$ } = g.detail;
        t.setPlanSettings($), t.setSheetsOn(b), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const g = t.model.block(e.frame), b = ((g == null ? void 0 : g.comment) ?? "").split(/\r?\n/)[0].trim();
      return y`<yaac-type-dialog mode="area" .typeName=${b} .taken=${this.blockTypes.map(($) => $.id)}
        .problems=${($) => Mc(t.model, e.frame, $).problems}
        @close=${() => this.closeDialog()}
        @apply=${($) => this.saveAreaAsType(e.frame, $.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const g = this.blockTypes.find((b) => b.id === e.id);
      return g ? y`<yaac-type-dialog mode="edit" .typeId=${g.id} .typeName=${g.name} .desc=${g.desc ?? ""}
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
    }
    return y`<yaac-block-dialog .block=${s} .planId=${t.model.plan.id} .centralLoad=${(g, b, $) => this.api.centralCandidates(g, b, $)} .calendarApi=${this.api} .planLoad=${(g) => this.api.getPlan(g)} .quickTitles=${Xg(t.model.plan)} .refNames=${i.category === "jump" ? hm(t.model.plan) : bu(t.refs)} .entry=${i} .wired=${o} .states=${((u = this.hass) == null ? void 0 : u.states) ?? {}} .baseUrl=${((v = (m = this.hass) == null ? void 0 : m.hassUrl) == null ? void 0 : v.call(m, "")) ?? ""} .liveInputs=${a} .liveOutputs=${r} .site=${rd(this.hass)} .cfgSchema=${i.cfg ? (x = (f = t.model.catalog.get("CFG")) == null ? void 0 : f.schemas) == null ? void 0 : x[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(g) => this.api.codeCheck(g)}
      .idError=${this.live ? void 0 : (g) => Qd(t.model, s.id, g)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(Ds.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(g) => {
      var S;
      const b = String(s.params.name ?? ""), $ = String(((S = g.detail.params) == null ? void 0 : S.name) ?? b), O = $ !== b ? mu(t.refs, t.model.plan, s.id, b) : [];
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
    if (e && !this.typeEdit && !i.some((m) => m.id === s) && i.push({ id: s, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return y`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = !!this.navFilter.trim(), r = Q$(pu(i), this.navFilter, ee, (m) => (m.id === s ? e.model.plan.name : m.name) || m.id), c = (m) => !a || bn(m).includes(bn(this.navFilter.trim())), d = this.blockTypes.filter((m) => c(m.name || m.id)), h = this.deleted.filter((m) => c(m.name)), p = i.find((m) => m.id === this.dragPlan), u = (m) => ({
      kind: "plan",
      plan: m,
      current: m.id === s,
      saved: this.plans.some((v) => v.id === m.id),
      online: o
    });
    return y`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(m) => this.openNavMenu(m, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? y`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : y`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${ft("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        type="search" placeholder=${l("Search plans")} .value=${this.navFilter}
        @input=${(m) => this.navFilter = m.target.value}
        @keydown=${(m) => {
      m.key === "Escape" && this.navFilter && (m.stopPropagation(), this.navFilter = "");
    }} /></label>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${a && !r.tree.length && !d.length && !h.length ? y`<div class="navnone">${l("No plans found")}</div>` : ""}
      ${r.tree.map(
      (m) => {
        var v;
        return iu(a, y`<details open class=${this.dropGroup === m.group ? "drop" : ""}
            @dragover=${(f) => {
          !p || od(p, m.group) === null || (f.preventDefault(), f.dataTransfer.dropEffect = "move", this.dropGroup = m.group);
        }}
            @dragleave=${(f) => {
          !f.currentTarget.contains(f.relatedTarget) && this.dropGroup === m.group && (this.dropGroup = "");
        }}
            @drop=${(f) => {
          f.preventDefault(), this.dropOnGroup(m.group);
        }}>
          <summary @contextmenu=${(f) => this.openNavMenu(f, { kind: "group", group: m.group })}>${((v = this.renaming) == null ? void 0 : v.kind) === "group" && this.renaming.key === m.group ? this.renameInput(m.group, (f) => this.renameGroup(m.group, f)) : l(m.group)}</summary>
          ${m.plans.map((f) => {
          var w;
          const x = f.id === s, g = r.sheets.get(f.id), b = (x ? e.sheets : ee(f)).filter((S) => !g || g.has(S.id)), $ = (x ? e.model.plan.name : f.name) || f.id, O = ((w = this.renaming) == null ? void 0 : w.kind) === "plan" && this.renaming.key === f.id;
          return y`<div class="plan ${x ? "on" : ""} ${this.dragPlan === f.id ? "dragging" : ""}" title=${Bi(f) || l(ha[f.status] ?? f.status)}
                draggable=${O || t ? "false" : "true"}
                @dragstart=${(S) => {
            S.dataTransfer.setData("application/x-yaac-plan", f.id), S.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = f.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !x && !O && this.open(f.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: f.id }}
                @contextmenu=${(S) => this.openNavMenu(S, u(f))}>
                <span class="led ${f.status}"></span>${O ? this.renameInput($, (S) => this.renamePlan(f.id, S)) : $}</div>
              ${b.length > 1 || x || g ? b.map(
            (S) => y`<div class="sheet ${x && e.sheet === S.id ? "on" : ""} ${Qe(S) ? "" : "off"}"
                      title=${Qe(S) ? S.name : `${S.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(P) => this.openNavMenu(P, x ? this.sheetTarget(e, S) : u(f))}
                      @click=${() => this.gotoSheet(f.id, S.id)}>${S.name}${Qe(S) ? "" : y`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`);
      }
    )}
      ${d.length ? y`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${d.map((m) => {
      var x, g;
      const v = ((x = this.typeEdit) == null ? void 0 : x.id) === m.id, f = ((g = m.used_by) == null ? void 0 : g.plans.length) ?? 0;
      return y`<div class="plan ${v ? "on" : ""}" title=${`${m.desc || m.id}
${f === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: f })}`}
                @click=${() => !v && this.openType(m.id)}
                @contextmenu=${(b) => this.openNavMenu(b, { kind: "type", type: m, current: v })}>
                <span class="led type"></span>${m.name || m.id}</div>`;
    })}</details>` : ""}
      ${h.length ? y`<details class="deleted">
            <summary>${l("Deleted plans")} (${h.length})</summary>
            ${h.map(
      (m) => y`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: m.rev, time: bo(m.archived) })}${m.by ? ` (${m.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(m)}><span class="led"></span>${m.name}</div>`
    )}</details>` : ""}
      ${p ? y`<div class="newgroup ${this.dropGroup === Jn ? "drop" : ""}"
            @dragover=${(m) => {
      m.preventDefault(), this.dropGroup = Jn;
    }}
            @dragleave=${() => this.dropGroup === Jn && (this.dropGroup = "")}
            @drop=${(m) => {
      m.preventDefault(), this.dropOnGroup(Jn);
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
    const s = ad(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + s > this.viewBottom() - 8 ? Math.max(8, t.clientY - s) : t.clientY;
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
        ${ad(t.target).map(
      (s) => s ? y`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${l(s.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(t) {
    var r;
    if (t.has("renaming") && this.renaming) {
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
      t === "new" ? this.newPlan(e.kind === "group" ? Ji(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(td(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const s = Z$(this.plans, t, e), i = this.editor;
    try {
      for (const o of s) await this.setMeta(o, { group: Ji(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && ko(i.model.plan) === t && i.setPlanSettings({ group: Ji(e) }), await this.refresh();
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
    if (t === Jn) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = od(s, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: s.name || e, group: l(i || ns) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? F$(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, s = t.model.plan.id, i = this.logSeen[s] ?? 0, o = U$(e, i), a = H$(o ? e.filter((d) => d.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return y`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${ft(o ? "warning" : "list")}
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
    const t = this.evFilter, e = this.tail.entries, { plans: s, entities: i } = K$(e), o = new Map(this.plans.map((p) => [p.id, p.name || p.id])), a = (p) => o.get(p) ?? p, r = q$(e, t), c = 300, d = (p) => this.evFilter = { ...t, ...p }, h = (p) => p.target.value;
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
          ${W$.map((p) => y`<option value=${p} ?selected=${t.kinds[0] === p}>${sd(p)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((p) => this.renderEvent(p, a))}
      ${r.length > c ? y`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const s = X$(t), i = id(t);
    return y`<div class="logitem ${s}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${s}">${sd(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? y`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Y$(t)}${t.trigger ? y`<span class="trg"> ← ${J$(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const s = (i) => {
      const o = [];
      let a = up(i.entry).trim();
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
    const e = id(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const s = this.editor, i = e.block && (s == null ? void 0 : s.model.plan.id) === e.plan ? s.model.block(e.block) : void 0;
    !s || !i || (s.setSheet(Dt(s.model.plan, i)), s.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const i = Dt(e.model.plan, s);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Dt(e.model.plan, r) === i;
    })), (o = this.canvas) == null || o.focus();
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
    for (const a of t.model.plan.blocks) s.set(Dt(t.model.plan, a), (s.get(Dt(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return y`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = du(t.model.plan, a.id, t.sheet === a.id, i), d = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return y`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${Qe(a) ? "" : "off"}"
          title=${Qe(a) ? d : `${d}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(h) => o && this.openNavMenu(h, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${Qe(a) ? "" : y`<span class="offb">${l("off")}</span>`}<span class="n">${s.get(a.id) ?? 0}</span>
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
    const e = t.model.plan.id, s = t === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim, i = ((r = this.live) == null ? void 0 : r.load) ?? null, o = this.loadPoller.report, a = Vx(o, e, s, i);
    return !a || !o ? "" : y`<span class="loadbar ${a.level}" title=${qx(o, e, s, i)}>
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
      empty: !s.blocks.some((i) => Dt(s, i) === e.id),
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
    return !e || Qe(e) ? "" : y`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof $n)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.code === "empty_plan" ? l("Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.") : t.errors.length && t.message !== t.errors.join("; ") ? `${le(t.message)}: ${t.errors.map(le).join("; ")}` : t.errors.length === 1 ? le(t.errors[0]) : le(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, v, f, x, g, b, $, O;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((w) => w.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((v = this.live) == null ? void 0 : v.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([w, S]) => `${w} = ${S}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", d = this.layout.size === "phone", h = this.layout.size !== "full", p = this.layout.drawers, u = y`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${ft("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? y`<span class="dirty"></span>` : ""}
        </button>`;
    return y`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${p ? y`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${ft("list", 20)}</button>` : ""}
        <button class="brand ${(f = this.toolMenu) != null && f.brand ? "on" : ""}" title=${l("Simulation and backtest")} aria-haspopup="menu" @click=${(w) => this.openBrandMenu(w)}><span class="logo">${ft("logo", 18)}</span><span>YAAC<span class="version">${ow}</span></span></button>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(w) => this.open(w.target.value)}>
            ${this.plans.map(
      (w) => y`<option value=${w.id} ?selected=${w.id === e}>${(w.id === e ? t.model.plan.name : w.name) || w.id}</option>`
    )}
            ${t && !s ? y`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${h ? y`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(w) => this.openToolMenu(w)}>${ft("more", 20)}</button>` : y`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${ft("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${ft("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${ft("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${ft("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${ft("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${ft("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!s || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${ft("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${ft("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${ft("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${ft("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${ft("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${ft("snippet")}</button>
          ${t && !this.typeEdit && la(t.model.plan).length ? y`<button title=${l("Blinds demo: a simulated day of the blind automation")} ?disabled=${o}
                @click=${() => this.openBlindsDemo(null)}>${ft("sun")}<span class="label">${l("Blinds demo")}</span></button>` : ""}
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${ft("trash")}
          </button>
        </div>`}
        ${d ? y`${u}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${ft("edit")}<span class="label">Edit</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" aria-pressed=${this.live && !this.sim ? "true" : "false"} ?disabled=${!t || !s}
            title=${s ? Kl(!!this.live, !!this.sim) === "stop" ? l("Back to edit mode") : l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => {
      Kl(!!this.live, !!this.sim) === "stop" ? (this.closeRevision(), this.stopLive()) : this.goOnline();
    }}>${ft("play")}<span class="label">Online</span></button>
        </div>
        ${s && !this.typeEdit ? y`<button title=${s.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? y`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? y`${this.typeEdit ? y`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((x = this.typeEdit.used_by) == null ? void 0 : x.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((g = this.typeEdit.used_by) == null ? void 0 : g.plans.length) ?? 0 })}</span>` : y`<span class="chip status ${i}" title=${Bi(s)}
                    @click=${() => d && this.notify(`${l(ha[i] ?? i)}${Bi(s) ? ` – ${Bi(s)}` : ""}`)}><span class="led"></span><span class="txt">${l(ha[i] ?? i)}</span></span>`}
              ${this.codePolicy && !this.codePolicy.code && ul(t.model.plan.blocks).length ? y`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? y`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${ft(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${p && !o ? y`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${ft("blocks", 20)}</button>` : ""}
        ${h ? "" : y`<button title=${l(ld[this.themeMode])} @click=${() => this.toggleTheme()}>${ft(c)}</button>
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
          <yaac-canvas .editor=${((b = this.revView) == null ? void 0 : b.editor) ?? (($ = this.drill.at(-1)) == null ? void 0 : $.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((O = this.drill.at(-1)) == null ? void 0 : O.fed) ?? rw}
            @yaac-snippet-inserted=${(w) => this.snippetInserted(w.detail.name, w.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${p && (this.navDrawer || this.libDrawer && !o) ? y`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${p && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderToolMenu()}
        ${this.message ? y`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Fr.styles = [
  iw,
  zt`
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
let rt = Fr;
ct([
  z({ attribute: !1 })
], rt.prototype, "hass");
ct([
  z({ type: Boolean, reflect: !0 })
], rt.prototype, "narrow");
ct([
  z({ attribute: !1 })
], rt.prototype, "api");
ct([
  D()
], rt.prototype, "catalog");
ct([
  D()
], rt.prototype, "codePolicy");
ct([
  D()
], rt.prototype, "plans");
ct([
  D()
], rt.prototype, "editor");
ct([
  D()
], rt.prototype, "message");
ct([
  D()
], rt.prototype, "messageKind");
ct([
  D()
], rt.prototype, "dialog");
ct([
  D()
], rt.prototype, "revView");
ct([
  D()
], rt.prototype, "deleted");
ct([
  z({ attribute: !1 })
], rt.prototype, "themeMode");
ct([
  D()
], rt.prototype, "live");
ct([
  D()
], rt.prototype, "liveVersion");
ct([
  D()
], rt.prototype, "backtest");
ct([
  D()
], rt.prototype, "sim");
ct([
  D()
], rt.prototype, "simStart");
ct([
  D()
], rt.prototype, "starting");
ct([
  D()
], rt.prototype, "btLimit");
ct([
  D()
], rt.prototype, "btScenario");
ct([
  D()
], rt.prototype, "navOpen");
ct([
  D()
], rt.prototype, "layout");
ct([
  D()
], rt.prototype, "navDrawer");
ct([
  D()
], rt.prototype, "navFilter");
ct([
  D()
], rt.prototype, "libDrawer");
ct([
  D()
], rt.prototype, "toolMenu");
ct([
  D()
], rt.prototype, "locked");
ct([
  D()
], rt.prototype, "dropSheet");
ct([
  D()
], rt.prototype, "navCtx");
ct([
  D()
], rt.prototype, "refCtx");
ct([
  D()
], rt.prototype, "renaming");
ct([
  D()
], rt.prototype, "dragPlan");
ct([
  D()
], rt.prototype, "haLog");
ct([
  D()
], rt.prototype, "logOpen");
ct([
  D()
], rt.prototype, "logTab");
ct([
  D()
], rt.prototype, "evFilter");
ct([
  D()
], rt.prototype, "evVersion");
ct([
  D()
], rt.prototype, "logSeen");
ct([
  D()
], rt.prototype, "dropGroup");
ct([
  D()
], rt.prototype, "snippets");
ct([
  D()
], rt.prototype, "typeEdit");
ct([
  D()
], rt.prototype, "drill");
ct([
  Op("yaac-canvas")
], rt.prototype, "canvas");
Rt("yaac-panel", rt);
export {
  rt as YaacPanel
};
