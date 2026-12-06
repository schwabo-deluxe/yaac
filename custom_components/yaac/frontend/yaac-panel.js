import { t as l, j as Ph, A as L, E as Vo, w as R, i as ye, a as Bt, b as y, c as oe, n as U, r as D, d as zt, e as qo, l as Lh, s as Ih, f as xr, g as yo } from "./yaac-i18n-DnQ7Q7J3.js";
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Rh = (n, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(n, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Dh(n, t) {
  return (e, s, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(n)) ?? null;
    };
    return Rh(e, s, { get() {
      return o(this);
    } });
  };
}
const jh = { text: "", group: "", feature: "", onlyFree: !1, onlyRunning: !1 }, zh = {
  shading: ["move", "position", "auto", "shade_now", "shade_off", "lock", "wind", "frost", "rain"]
};
function ci(n) {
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
    default:
      return n;
  }
}
function Bh(n) {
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
const re = (n) => `${n.plan}/${n.block}`;
function $r(n) {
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
    const r = re(a);
    i.has(r) || (i.add(r), s.push({ plan: a.plan, block: a.block }));
  }
  return s;
}
function Fh(n) {
  return JSON.stringify(n.map((t) => ({ plan: t.plan, block: t.block })));
}
function Uh(n, t) {
  const e = n.map((i) => ({ ...i, key: re(i), missing: !1 })), s = new Set(e.map((i) => i.key));
  for (const i of t) {
    const o = re(i);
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
const xa = (n) => n.room || n.plan_name;
function Hh(n, t) {
  const e = t.text.toLowerCase().split(/\s+/).filter(Boolean);
  return n.filter((s) => {
    if (s.missing) return !0;
    const i = [s.name, xa(s), s.plan_name, s.sheet_name, s.type, s.block].join(" ").toLowerCase();
    return !(!e.every((o) => i.includes(o)) || t.group && s.group !== t.group || t.feature && !s.features.includes(t.feature) || t.onlyFree && s.also_in.length || t.onlyRunning && s.state !== "ok");
  });
}
const wr = (n, t) => {
  switch (t) {
    case "room":
      return xa(n);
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
function Wh(n, t, e = !1) {
  const s = (i, o) => i.localeCompare(o, void 0, { numeric: !0, sensitivity: "base" });
  return [...n].sort((i, o) => i.missing !== o.missing ? i.missing ? -1 : 1 : s(wr(i, t), wr(o, t)) * (e ? -1 : 1) || s(i.name, o.name) || s(i.key, o.key));
}
function Vh(n, t, e) {
  const s = n.filter((i) => t.has(i.key) && !i.missing);
  return e.map((i) => ({
    feature: i,
    have: s.filter((o) => o.features.includes(i)).length,
    total: s.length
  }));
}
function kr(n, t, e) {
  const s = new Set(t.filter((o) => !o.missing).map((o) => o.key)), i = n.filter((o) => !s.has(re(o)));
  return e ? [...i, ...t.filter((o) => !o.missing).map((o) => ({ plan: o.plan, block: o.block }))] : i;
}
function qh(n, t) {
  return n.some((s) => re(s) === t.key) ? n.filter((s) => re(s) !== t.key) : [...n, { plan: t.plan, block: t.block }];
}
function Kh(n, t) {
  const e = new Set(n.map(re)), s = t.filter((a) => !a.missing), i = s.filter((a) => !e.has(a.key)), o = new Set(s.filter((a) => e.has(a.key)).map((a) => a.key));
  return [...n.filter((a) => !o.has(re(a))), ...i.map((a) => ({ plan: a.plan, block: a.block }))];
}
function Gh(n, t) {
  const e = new Set(t.filter((s) => s.missing).map((s) => s.key));
  return n.filter((s) => !e.has(re(s)));
}
function Xh(n, t) {
  const e = new Set(n.map(re)), s = new Set(t.map(re));
  return { added: t.filter((i) => !e.has(re(i))), removed: n.filter((i) => !s.has(re(i))) };
}
function Jh(n) {
  return [...new Set(n.map((t) => t.group).filter(Boolean))].sort((t, e) => t.localeCompare(e));
}
function Yh(n) {
  return n.map((t) => {
    const e = Object.entries(t.states).filter(([, i]) => i).map(([i]) => tp(i)), s = t.running ? e.length ? e.join(", ") : l("no state active") : l("not running");
    return `${t.name}: ${s}`;
  });
}
function Zh(n) {
  const t = n.find((e) => e.running) ?? n[0];
  return t ? { plan: t.plan, block: t.block, sheet: t.sheet, name: t.name } : null;
}
const Qh = (n) => n.some((t) => t.running && Object.values(t.states).some(Boolean));
function tp(n) {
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
    default:
      return n;
  }
}
const Mr = "yaac-undo:", ep = 720 * 3600 * 1e3, sp = 6e5, np = 20, ip = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Di = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
function Wn(n) {
  return Array.isArray(n) ? `[${n.map(Wn).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Wn(n[t])}`).join(",")}}` : JSON.stringify(n);
}
function op(n) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < n.length; s++) {
    const i = n.charCodeAt(s);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function Ko(n) {
  return Object.fromEntries(Object.entries(n).filter(([t]) => !ip.has(t)));
}
function Oc(n) {
  const t = Object.fromEntries(n.blocks.map((s) => [s.id, s])), e = Object.fromEntries(n.wires.map((s) => [Di(s), s]));
  return op(Wn({ f: Ko(n), b: t, w: e }));
}
function go(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)])) {
    const i = n[s] === void 0 ? null : n[s], o = t[s] === void 0 ? null : t[s];
    Wn(i) !== Wn(o) && (e[s] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function ap(n, t) {
  const e = {}, s = go(Object.fromEntries(n.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = go(Object.fromEntries(n.wires.map((a) => [Di(a), a])), Object.fromEntries(t.wires.map((a) => [Di(a), a]))), o = go(Ko(n), Ko(t));
  return s && (e.b = s), i && (e.w = i), o && (e.f = o), e;
}
function Sr(n, t, e) {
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
  s(n.blocks, (o) => o.id, t.b), s(n.wires, Di, t.w);
  const i = n;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class rp {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Sr(t.plan, this.step.d, 1);
  }
  undo(t) {
    Sr(t.plan, this.step.d, 0);
  }
}
class lp {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Mr + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((i) => i.h).lastIndexOf(Oc(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let i = t.filter((r) => s - r.t < ep).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > sp; ) {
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
  prune(t = np) {
    var s;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(Mr)) || o === this.key))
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
const cp = { CHILD: 2 }, $a = (n) => (...t) => ({ _$litDirective$: n, values: t });
let wa = class {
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
const { I: dp } = Ph, _r = (n) => n, Or = () => document.createComment(""), Cn = (n, t, e) => {
  var o;
  const s = n._$AA.parentNode, i = t === void 0 ? n._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(Or(), i), r = s.insertBefore(Or(), i);
    e = new dp(a, r, n, n.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== n;
    if (c) {
      let d;
      (o = e._$AQ) == null || o.call(e, n), e._$AM = n, e._$AP !== void 0 && (d = n._$AU) !== r._$AU && e._$AP(d);
    }
    if (a !== i || c) {
      let d = e._$AA;
      for (; d !== a; ) {
        const h = _r(d).nextSibling;
        _r(s).insertBefore(d, i), d = h;
      }
    }
  }
  return e;
}, Es = (n, t, e = n) => (n._$AI(t, e), n), hp = {}, Ec = (n, t = hp) => n._$AH = t, pp = (n) => n._$AH, vo = (n) => {
  n._$AR(), n._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const up = $a(class extends wa {
  constructor() {
    super(...arguments), this.key = L;
  }
  render(n, t) {
    return this.key = n, t;
  }
  update(n, [t, e]) {
    return t !== this.key && (Ec(n), this.key = t), e;
  }
});
class dn extends Error {
  constructor(t, e, s = [], i) {
    super(e), this.code = t, this.errors = s, this.impact = i;
  }
}
class fp {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new dn(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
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
  centralLinks() {
    return this.ws({ type: "yaac/central/links" });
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
    if (!this.hass.connection) throw new dn("unsupported", "no websocket connection");
    try {
      const s = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const i = s;
      throw new dn(i.code ?? "unknown", i.message ?? String(s));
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
const mp = { id: "1", name: "Sheet 1" }, Ge = "General", yp = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Tc = (n) => yp.includes(n), Ac = (n) => n.startsWith("REF_OUT_"), gp = (n) => Tc(n) && /_(TEXT|DATA)$/.test(n);
function Qt(n) {
  var t;
  return (t = n.sheets) != null && t.length ? n.sheets : [mp];
}
function Rt(n, t) {
  const e = Qt(n);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
const Ve = (n) => n.enabled !== !1;
function vp(n, t, e) {
  return n.map((s) => {
    if (s.id !== t) return s;
    const { enabled: i, ...o } = s;
    return e ? o : { ...o, enabled: !1 };
  });
}
function bp(n, t, e, s) {
  const i = s && e && Qt(n).length > 1;
  return { move: i, remove: i && !n.blocks.some((o) => Rt(n, o) === t) };
}
function xp(n) {
  const t = new Set(Qt(n).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function Er(n, t, e) {
  const s = new Map(n.blocks.map((i) => [i.id, t.has(i.id) ? e : Rt(n, i)]));
  return n.wires.filter((i) => s.get(i.from[0]) !== s.get(i.to[0]));
}
function $p(n) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = ((s = i.group) == null ? void 0 : s.trim()) || Ge;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === Ge ? -1 : o === Ge ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class Xs {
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
class Tr {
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
function wp(n) {
  const t = Qt(n);
  return n.blocks.filter((e) => Tc(e.type)).map((e) => {
    var i;
    const s = Rt(n, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Ac(e.type) ? "out" : "in",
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
function Cc(n, t) {
  return [...n.filter((e) => e.plan_id !== t.id), ...wp(t)];
}
function Nc(n, t) {
  const e = /* @__PURE__ */ new Map(), s = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of n) {
    if (i.plan_id !== t.id) continue;
    const o = n.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${s(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function kp(n, t, e) {
  const s = Nc(n, t).get(e);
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
function Mp(n, t, e, s) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !Ac(i.type) || gp(i.type) || !s ? [] : Cc(n, t).filter((o) => o.dir === "in" && o.name === s);
}
class Sp {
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
function _p(n, t) {
  let e = 0;
  for (const s of t) {
    const i = n.blocks.find((o) => o.id === s.block_id && o.params.name === s.from);
    i && (i.params = { ...i.params, name: s.to }, e++);
  }
  return e;
}
function Op(n) {
  const t = n.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...n.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
const us = 24, hn = 16, Ep = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Tp = {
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
function oo(n) {
  return Tp[n];
}
const Ds = "n_inputs";
function Pc(n, t = "") {
  return { id: n, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const pt = 10, T = 2 * pt, fe = 20, Pt = 20, Go = 80;
function wt(n, t = pt) {
  return Math.round(n / t) * t;
}
function ji(n, t = {}) {
  const e = n.variadic;
  if (!e) return Object.keys(n.inputs).length;
  const s = t[Ds];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function ce(n, t = {}) {
  return n ? n.variadic ? Object.fromEntries(Object.entries(n.inputs).slice(0, ji(n, t))) : n.inputs : {};
}
function Zt(n, t) {
  var e;
  return ((e = n == null ? void 0 : n.labels) == null ? void 0 : e[t]) ?? t;
}
function Ar(n, t, e) {
  var i;
  const s = (i = n == null ? void 0 : n.port_desc) == null ? void 0 : i[t];
  return `${Zt(n, t)} (${e})${s ? `: ${s}` : ""}`;
}
const Lc = 14, Xe = "NOTE", St = "FRAME", Ic = 36;
function pn(n) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: wt(Math.min(4e3, Math.max(80, t(n.width, 400))), pt),
    h: wt(Math.min(4e3, Math.max(60, t(n.height, 240))), pt)
  };
}
const zi = 10, Ap = 14, Cp = 6.4;
function Np(n) {
  const t = typeof n.width == "number" ? n.width : 200;
  return wt(Math.min(800, Math.max(80, t)), pt);
}
function Rc(n = {}) {
  const t = typeof n.font_size == "number" ? n.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function Dc(n = 12) {
  return Math.round(Ap * n / 12);
}
function jc(n = 12) {
  return zi + Math.round(n * 0.85);
}
function zc(n, t, e = 12) {
  return Bc(n, Math.max(4, Math.floor((t - 2 * zi) / (Cp * e / 12))));
}
function Bc(n, t) {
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
function Fc(n, t) {
  const e = Np(n), s = Rc(n), i = t ? zc(t, e, s).length : 1;
  return { w: e, h: wt(i * Dc(s) + 2 * zi + (jc(s) - zi - 10), pt) };
}
function Vt(n, t = {}, e) {
  if (!n) return { w: Go, h: fe + Pt };
  if (n.box) return { w: n.box.w, h: n.box.h };
  if (n.type === Xe) return Fc(t, e);
  if (n.type === St) return pn(t);
  if (n.category === "ref" || n.category === "jump") return { w: 6 * pt, h: 2 * Pt };
  const s = ce(n, t), i = Math.max(Object.keys(s).length, Object.keys(n.outputs).length, 1), o = (h) => Zt(n, h).length, a = Math.max(0, ...Object.keys(s).map(o)) + Math.max(0, ...Object.keys(n.outputs).map(o)), r = oo(n.type) ? us + 8 : 0, c = n.labels ? n.symbol.length * 7 + 24 : 0;
  return { w: Math.max(Go, wt(Math.max(a * 7 + 30 + r, c), pt * 2)), h: fe + i * Pt + (n.variadic ? Lc : 0) };
}
function ka(n) {
  const { w: t, h: e } = Vt(n), s = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = s(Object.keys(n.inputs).map((r) => Zt(n, r))), o = t - s(Object.keys(n.outputs).map((r) => Zt(n, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / us, (e - fe - 8) / hn));
  return { x: (i + o) / 2, y: (fe + e) / 2, scale: a };
}
const gs = /^AREA_IN_/, vs = /^AREA_OUT_/;
function Uc(n) {
  if (gs.test(n.type) || vs.test(n.type)) return String(n.params.name ?? "");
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
const Cr = 34, bo = 6;
function Hc(n) {
  if (!n) return [];
  const t = Bc(n, Cr);
  if (t.length <= bo) return t;
  const e = t[bo - 1].slice(0, Cr - 2);
  return [...t.slice(0, bo - 1), `${e} …`];
}
function Wc(n, t) {
  const e = Uc(n), s = Hc(n.comment), i = Math.max(e.length, ...s.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function Wt(n, t) {
  const { w: e, h: s } = Vt(t, n.params, n.comment);
  return { x: n.x, y: n.y, w: e, h: s };
}
function At(n, t) {
  if (!t) return [];
  const { w: e } = Vt(t, n.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: n.x + i.x, y: n.y + i.y }));
  const s = [];
  if (t.category === "ref" || t.category === "jump") {
    const i = n.y + Pt;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: n.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: n.x + e, y: i, dir: "out" });
    return s;
  }
  return Object.keys(ce(t, n.params)).forEach(
    (i, o) => s.push({ name: i, x: n.x, y: n.y + fe + o * Pt + Pt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => s.push({ name: i, x: n.x + e, y: n.y + fe + o * Pt + Pt / 2, dir: "out" })
  ), s;
}
function Vc(n, t, e = 15) {
  if (t.x >= n.x + 2 * e) {
    const i = wt((n.x + t.x) / 2);
    return [n, { x: i, y: n.y }, { x: i, y: t.y }, t];
  }
  const s = Math.round((n.y + t.y) / 2);
  return [n, { x: n.x + e, y: n.y }, { x: n.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function Js(n, t) {
  const e = Math.round(t.c);
  (n.get(e) ?? n.set(e, []).get(e)).push(t);
}
const Bi = Math.ceil(pt / 2) - 1;
function qc(n, t, e, s, i) {
  const o = Math.round(t);
  for (let a = -Bi; a <= Bi; a++) {
    const r = n.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < s - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Ys(n, t, e, s, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -Bi; r <= Bi; r++) {
    const c = n.get(o + r);
    if (c)
      for (const d of c) {
        const h = Math.min(s, d.hi) - Math.max(e, d.lo);
        d.net !== i && h > -0.5 && (a += Xo + Math.max(h, 0));
      }
  }
  return a;
}
function xo(n, t, e, s, i) {
  return qc(n, t, Math.min(e, s), Math.max(e, s), i) ? Xc : 0;
}
const Kc = 300, Fi = 120, Pp = 60;
function Gc(n, t) {
  if (n.type === St) return [];
  const { w: e, h: s } = Vt(t, n.params, n.comment), [i, o] = Ms(n, t), a = [{ x: n.x, y: n.y, w: e, h: s, hit: Kc }];
  return i && a.push({ ...i, hit: Fi }), o && a.push({ ...o, hit: Fi / 2 }), a;
}
const Lp = pt;
function Ms(n, t) {
  if (n.type === St || n.type === Xe) return [void 0, void 0];
  const { w: e, h: s } = Vt(t, n.params, n.comment), i = Wc(n, e), o = Lp;
  return [i.h > 8 ? { x: n.x - i.ext - o, y: n.y + s, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: n.x - o, y: n.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const $e = 100;
class Ip {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((s) => s.hit === Kc).map((s) => ({ x: s.x - T, y: s.y - T, w: s.w + 2 * T, h: s.h + 2 * T, hit: Pp }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const s of this.list)
      for (let i = Math.floor(s.x / $e); i <= Math.floor((s.x + s.w) / $e); i++)
        for (let o = Math.floor(s.y / $e); o <= Math.floor((s.y + s.h) / $e); o++) {
          const a = i * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(s);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, s) {
    if (!this.list.length) return 0;
    const [i, o] = e < s ? [e, s] : [s, e], a = Math.floor(t / $e), r = Math.floor(i / $e);
    let c = 0;
    for (let d = r; d <= Math.floor(o / $e); d++)
      for (const h of this.cells.get(d * 100003 + a) ?? [])
        Math.max(Math.floor(h.x / $e), r) === d && h.y + 0.5 < t && t < h.y + h.h - 0.5 && h.x + 0.5 < o && i < h.x + h.w - 0.5 && (!this.halos.has(h) || Math.min(o, h.x + h.w) - Math.max(i, h.x) > T + 0.5) && (c += h.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, s) {
    if (!this.list.length) return 0;
    const [i, o] = e < s ? [e, s] : [s, e], a = Math.floor(t / $e), r = Math.floor(i / $e);
    let c = 0;
    for (let d = r; d <= Math.floor(o / $e); d++)
      for (const h of this.cells.get(a * 100003 + d) ?? [])
        Math.max(Math.floor(h.y / $e), r) === d && h.x + 0.5 < t && t < h.x + h.w - 0.5 && h.y + 0.5 < o && i < h.y + h.h - 0.5 && (!this.halos.has(h) || Math.min(o, h.y + h.h) - Math.max(i, h.y) > T + 0.5) && (c += h.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, s, i) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(s, i) - 200, Math.max(s, i) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / T) * T - T), o.add(Math.ceil((c.y + c.h) / T) * T + T));
    return [...o].sort((c, d) => Math.abs(c - (s + i) / 2) - Math.abs(d - (s + i) / 2)).slice(0, 12);
  }
}
const Rp = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => n * T), Xc = 1e3, Nr = [...Rp, ...[1, -1, 3, -3, 5, -5, 7, -7].map((n) => n * pt)], Xo = 100, Dp = 30, jp = 50, zp = 25, Pr = 80, di = 40, Bp = 10, Fp = 1, Up = 1500, Hp = 4, Wp = 12, Vp = 40, Ae = (n) => Math.abs(n % T) > 0.5 ? 1 : 0;
function $o(n, t, e) {
  const s = [];
  for (let i = Math.ceil(n / pt) * pt; i <= t; i += pt) s.push(i);
  return s.sort((i, o) => Ae(i) - Ae(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function Jo(n, t, e = 15) {
  return t.x >= n.x + 2 * e;
}
function qp(n, t, e, s = []) {
  const i = [];
  for (const [p, u] of t) {
    const m = u.filter((w) => n[w].y === void 0 && n[w].xa === void 0 && n[w].xb === void 0);
    if (!m.length) continue;
    const b = n[m[0]].a, f = m.map((w) => n[w].b.y), [x, g] = [Math.min(b.y, ...f), Math.max(b.y, ...f)];
    if (g - x < 0.5) continue;
    const v = m.map((w) => n[w].x).find((w) => w !== void 0), $ = Math.max(...m.map((w) => n[w].b.x)) - e / 2, S = Math.min(...m.map((w) => n[w].b.x)) - e / 2, k = b.x + e / 2, _ = Math.max(k, ...s.filter((w) => w.hit >= Fi && w.y < g && x < w.y + w.h && w.x + w.w > k && w.x + w.w < S).map((w) => w.x + w.w)), N = S - _ >= 2 * T ? _ : k;
    i.push({ net: p, lo: x, hi: g, minX: N, maxX: S, src: b.y, dst: f, manual: v !== void 0 && v <= $ ? v : void 0 });
  }
  const o = i.map((p, u) => u), a = (p) => o[p] === p ? p : o[p] = a(o[p]);
  for (let p = 0; p < i.length; p++)
    for (let u = p + 1; u < i.length; u++) {
      const [m, b] = [i[p], i[u]];
      m.minX < b.maxX && b.minX < m.maxX && m.lo < b.hi && b.lo < m.hi && (o[a(p)] = a(u));
    }
  const r = /* @__PURE__ */ new Map();
  i.forEach((p, u) => (r.get(a(u)) ?? r.set(a(u), []).get(a(u))).push(p));
  const c = (p, u) => p > u.lo + 0.5 && p < u.hi - 0.5, d = (p, u) => p.dst.filter((m) => c(m, u)).length + (c(u.src, p) ? 1 : 0), h = /* @__PURE__ */ new Map();
  for (const p of r.values()) {
    if (p.length < 2) continue;
    p.sort((N, w) => Math.min(...N.dst) - Math.min(...w.dst));
    const u = [];
    for (const N of p) {
      let w = 0, P = 1 / 0;
      for (let F = 0; F <= u.length; F++) {
        const G = u.slice(0, F).reduce((X, st) => X + d(st, N), 0) + u.slice(F).reduce((X, st) => X + d(N, st), 0);
        G < P && ([w, P] = [F, G]);
      }
      u.splice(w, 0, N);
    }
    const m = Math.min(...u.map((N) => N.maxX));
    let b = Math.min(...u.map((N) => N.minX));
    const [f, x] = [Math.min(...u.map((N) => N.lo)), Math.max(...u.map((N) => N.hi))], g = s.filter((N) => N.hit >= Fi && N.y < x && f < N.y + N.h && N.x + N.w > b && N.x + N.w < m).map((N) => N.x + N.w), v = Math.max(b, ...g);
    m - v >= (u.length + 1) * T && (b = v);
    const [$, S] = [Math.ceil(b / T) * T, Math.floor(m / T) * T], k = $, _ = [{ k: -1, x: $ - T }];
    u.forEach((N, w) => N.manual !== void 0 && _.push({ k: w, x: N.manual })), _.push({ k: u.length, x: S + T });
    for (let N = 0; N < _.length - 1; N++) {
      const [w, P] = [_[N], _[N + 1]], [F, G] = [Math.floor(w.x / T + 1 + 1e-6) * T, Math.ceil(P.x / T - 1 - 1e-6) * T], X = F + (P.k - w.k - 2) * T <= G;
      for (let st = w.k + 1; st < P.k; st++) {
        const et = k + st * T;
        h.set(u[st].net, X ? Math.min(Math.max(et, F + (st - w.k - 1) * T), G - (P.k - st - 1) * T) : et);
      }
    }
    if (_.length === 2) {
      const N = [];
      u.forEach((w, P) => N.push(Math.max(h.get(w.net), w.minX > b ? (Math.floor(w.minX / T + 1e-6) + 1) * T : -1 / 0, P ? N[P - 1] + T : -1 / 0))), N[N.length - 1] <= S && u.forEach((w, P) => h.set(w.net, N[P]));
    }
  }
  return h;
}
function Jc(n, t = 15, e = [], s) {
  const i = new Ip(e), o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), r = new Array(n.length), c = /* @__PURE__ */ new Map();
  n.forEach((A, E) => {
    !(s != null && s[E]) && Jo(A.a, A.b, t) && (c.get(A.net) ?? c.set(A.net, []).get(A.net)).push(E);
  });
  const d = /* @__PURE__ */ new Map(), h = wn + $n - 1, p = (A, E, O) => A > E + 1 && A < O - 1, u = (A, E) => {
    let O = 0;
    for (let I = 1; I < E.length - 1; I++) {
      const V = E[I];
      for (const Y of [E[I - 1], E[I + 1]]) {
        if (Y.y !== V.y || Y.x === V.x) continue;
        const ut = Math.sign(Y.x - V.x);
        for (let ft = 1; ft <= h; ft++)
          for (const Ot of o.get(Math.round(V.x) + ut * ft) ?? []) Ot.net !== A && p(V.y, Ot.lo, Ot.hi) && O++;
      }
    }
    for (let I = 0; I < E.length - 1; I++) {
      const [V, Y] = [E[I], E[I + 1]];
      if (V.x !== Y.x) continue;
      const [ut, ft] = [Math.min(V.y, Y.y), Math.max(V.y, Y.y)];
      for (let Ot = -h; Ot <= h; Ot++)
        for (const Ct of d.get(Math.round(V.x) + Ot) ?? [])
          Ct.net !== A && Ct.s === Math.sign(V.x - Ct.x) && p(Ct.y, ut, ft) && O++;
    }
    return O * zp;
  }, m = (A, E) => {
    let O = 0;
    for (let I = 0; I < E.length - 1; I++) {
      const [V, Y] = [E[I], E[I + 1]], ut = V.y === Y.y, [ft, Ot, Ct] = ut ? [V.y, Math.min(V.x, Y.x), Math.max(V.x, Y.x)] : [V.x, Math.min(V.y, Y.y), Math.max(V.y, Y.y)];
      for (const [$t, gt] of ut ? o : a) {
        if (!p($t, Ot, Ct)) continue;
        let vt, _t;
        for (const It of gt)
          It.net === A || It.net === vt || !p(ft, It.lo, It.hi) || _t != null && _t.has(It.net) || (vt === void 0 ? vt = It.net : (_t ?? (_t = /* @__PURE__ */ new Set())).add(It.net), O++);
      }
    }
    return O;
  }, b = (A, E, O) => {
    for (let I = 1; I < A.length - 1; I++) {
      const V = A[I];
      for (const Y of [A[I - 1], A[I + 1]])
        if (Y.y === V.y && Y.x !== V.x) {
          const ut = Math.round(V.x);
          (d.get(ut) ?? d.set(ut, []).get(ut)).push({ x: V.x, y: V.y, s: Math.sign(Y.x - V.x), net: E, w: O });
        }
    }
    for (let I = 0; I < A.length - 1; I++) {
      const [V, Y] = [A[I], A[I + 1]];
      V.x === Y.x ? Js(o, { c: V.x, lo: Math.min(V.y, Y.y), hi: Math.max(V.y, Y.y), net: E, w: O }) : Js(a, { c: V.y, lo: Math.min(V.x, Y.x), hi: Math.max(V.x, Y.x), net: E, w: O });
    }
  }, f = (A) => {
    for (const E of [o, a]) for (const [O, I] of E) I.some((V) => V.w === A) && E.set(O, I.filter((V) => V.w !== A));
    for (const [E, O] of d) O.some((I) => I.w === A) && d.set(E, O.filter((I) => I.w !== A));
  }, x = (A) => {
    for (const E of n)
      A !== void 0 && E.net !== A || (Js(a, { c: E.a.y, lo: E.a.x, hi: E.a.x + t / 2, net: E.net }), Js(a, { c: E.b.y, lo: E.b.x - t / 2, hi: E.b.x, net: E.net }));
  };
  x(), s == null || s.forEach((A, E) => {
    A && (r[E] = A, b(A, n[E].net));
  });
  const g = (A) => {
    for (const E of [o, a]) for (const [O, I] of E) E.set(O, I.filter((V) => V.net !== A));
    for (const [E, O] of d) d.set(E, O.filter((I) => I.net !== A));
    x(A);
  }, v = [], $ = [], S = (A, E) => {
    const [O, I] = [A.x, E.x];
    if (I < A.lo || I > A.hi || O < E.lo || O > E.hi) return !1;
    const V = A.crossings() + E.crossings();
    g(E.net);
    let Y = !1;
    return A.fits(I) && (A.place(I), E.fits(O) && (E.place(O), Y = A.crossings() + E.crossings() < V)), Y || (A.place(O), E.place(I)), Y;
  }, k = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Set();
  for (const [A, E] of c) {
    const O = n[E[0]].a;
    Js(k, { c: O.y, lo: O.x, hi: Math.min(...E.map((I) => n[I].b.x)), net: A });
    for (const I of E) Js(k, { c: n[I].b.y, lo: O.x, hi: n[I].b.x, net: A });
  }
  const N = (A, E, O, I) => {
    const [V, Y] = O < I ? [O, I] : [I, O];
    let ut = 0;
    for (const ft of k.get(Math.round(E)) ?? []) ft.net !== A && !_.has(ft.net) && ft.lo < Y - 0.5 && V < ft.hi - 0.5 && ut++;
    return ut * jp;
  }, w = (A) => Math.min(...A.map((E) => n[E].b.x)) - n[A[0]].a.x, P = /* @__PURE__ */ new Map();
  for (const [A, E] of c) {
    const O = n[E[0]].a, I = E.map((ft) => n[ft].b.y), [V, Y] = [Math.min(O.y, ...I), Math.max(O.y, ...I)];
    let ut = 0;
    if (Y - V > 0.5)
      for (let ft = Math.ceil((O.x + t / 2 + 0.5) / T) * T; ft <= w(E) + O.x - t / 2 - 0.5; ft += T)
        i.v(ft, V, Y) + i.h(O.y, O.x, ft) + E.reduce((Ot, Ct) => Ot + i.h(n[Ct].b.y, ft, n[Ct].b.x), 0) === 0 && ut++;
    P.set(A, Y - V > 0.5 ? ut : 1 / 0);
  }
  const F = [...c].sort(([A, E], [O, I]) => w(E) - w(I) || P.get(A) - P.get(O)), G = qp(n, c, t, e), X = /* @__PURE__ */ new Map();
  for (const [A, E] of n.entries()) {
    if (Jo(E.a, E.b, t) || E.xb !== void 0 || s != null && s[A]) continue;
    const O = X.get(E.b.x) ?? X.set(E.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(E.b.x);
    [O.n, O.lo, O.hi] = [O.n + 1, Math.min(O.lo, E.a.y, E.b.y), Math.max(O.hi, E.a.y, E.b.y)];
  }
  const st = (A, E, O) => [...X].some(([I, V]) => A < I && A > (Math.floor((I - t) / T) - Math.min(V.n, Hp)) * T + pt / 2 && V.lo < O && E < V.hi), et = (A, E, O, I) => xo(o, E, O, I, A) + i.v(E, O, I), at = (A, E, O, I) => Ys(a, E, Math.min(O, I), Math.max(O, I), A) + i.h(E, O, I) + N(A, E, O, I), Lt = (A, E, O, I, V, Y, ut, ft) => {
    const Ot = I.map(($t) => at(O, A.y, A.x, $t)), Ct = V.map(($t) => at(O, E.y, $t, E.x));
    for (const $t of Y) {
      const gt = I.map((_t, It) => Dp + Ot[It] + et(O, _t, A.y, $t)), vt = V.map((_t, It) => Ct[It] + et(O, _t, $t, E.y));
      I.forEach(
        (_t, It) => V.forEach((de, Nt) => {
          if (de <= _t || gt[It] + vt[Nt] >= ut.cost) return;
          let qt = gt[It] + vt[Nt] + at(O, $t, _t, de) + Pr * (Ae($t) + Ae(_t) + Ae(de));
          if (qt >= ut.cost) return;
          const Kt = [A, { x: _t, y: A.y }, { x: _t, y: $t }, { x: de, y: $t }, { x: de, y: E.y }, E];
          qt += u(O, Kt), ft && qt < ut.cost && (qt += ft(Kt)), qt < ut.cost && (ut = { cost: qt, pts: Kt });
        })
      );
    }
    return ut;
  }, Re = (A) => {
    const E = (O) => A.slice().sort((I, V) => Ae(I) - Ae(V) || O * (I - V)).slice(0, 6);
    return [E(1), E(-1)];
  }, Et = (A, E) => {
    const O = Math.round((A.y + E.y) / 2 / T) * T;
    return [...Nr.map((I) => O + I), ...i.around(A.x, E.x, A.y, E.y)];
  };
  for (const [A, E] of F) {
    _.add(A);
    const O = n[E[0]].a, I = O.x + t / 2, V = E.filter((nt) => n[nt].y !== void 0 || n[nt].xa !== void 0 || n[nt].xb !== void 0);
    for (const nt of V) {
      const { b: ot, y: M, xa: C, xb: j } = n[nt], [q, H] = Re($o(I + 0.5, ot.x - t / 2 - 0.5, O.x)), W = C !== void 0 ? [Math.max(C, I)] : q, Z = j !== void 0 ? [Math.min(j, ot.x - t / 2)] : H, it = wt((O.x + ot.x) / 2), K = { cost: 1 / 0, pts: [O, { x: it, y: O.y }, { x: it, y: ot.y }, ot] };
      r[nt] = rs(Lt(O, ot, A, W, Z, M !== void 0 ? [M] : Et(O, ot), K).pts), b(r[nt], A);
    }
    const Y = E.filter((nt) => !V.includes(nt));
    if (!Y.length) continue;
    const ut = Math.min(...Y.map((nt) => n[nt].b.x)), ft = Y.map((nt) => n[nt].b.y), Ot = Math.min(O.y, ...ft), Ct = Math.max(O.y, ...ft), $t = ut - t / 2, gt = Y.map((nt) => n[nt].x).find((nt) => nt !== void 0), vt = (nt) => Y.map((ot) => {
      const M = (j) => Math.floor((n[ot].b.x - t / 2) / j) * j, C = nt <= n[ot].b.x - t / 2 ? nt : Math.max(I, M(T) >= I ? M(T) : M(pt));
      return rs([O, { x: C, y: O.y }, { x: C, y: n[ot].b.y }, n[ot].b]);
    }), _t = (nt) => {
      vt(nt).forEach((ot, M) => {
        r[Y[M]] = ot, b(ot, A);
      });
    }, It = Math.max(...Y.map((nt) => n[nt].b.x)) - t / 2;
    if (gt !== void 0 && gt <= It) {
      _t(Math.max(gt, I));
      continue;
    }
    const de = wt((O.x + ut) / 2), Nt = (nt) => (qc(o, nt, Ot, Ct, A) ? Xc : 0) + Ys(a, O.y, O.x, nt, A) + i.h(O.y, O.x, nt) + i.v(nt, Ot, Ct) + Y.reduce((ot, M) => ot + Ys(a, n[M].b.y, nt, n[M].b.x, A) + i.h(n[M].b.y, nt, n[M].b.x), 0), qt = () => {
      const nt = gt !== void 0 ? $t : G.get(A) ?? de, ot = $o(I + 0.5, $t - 0.5, nt).filter((j) => Nt(j) === 0), M = ot.filter((j) => vt(j).every((q) => u(A, q) === 0)), C = (j) => vt(j).reduce((q, H) => q + 1e3 * m(A, H), 0) + Y.reduce((q, H) => q + N(A, n[H].b.y, j, n[H].b.x), 0) + N(A, O.y, O.x, j) + (st(j, Ot, Ct) ? Up : 0);
      return M.length ? M.reduce((j, q) => C(q) < C(j) ? q : j) : ot[0];
    }, Kt = qt();
    if (Kt !== void 0) {
      _t(Kt);
      const nt = {
        net: A,
        x: Kt,
        lo: I,
        hi: $t,
        crossings: () => Y.reduce((ot, M) => ot + m(A, r[M]), 0),
        fits: (ot) => Nt(ot) === 0 && vt(ot).every((M) => u(A, M) === 0),
        place: (ot) => {
          g(A), _t(ot), nt.x = ot;
        },
        again: () => {
          const ot = nt.crossings();
          if (!ot) return !1;
          const M = qt();
          return M === void 0 || vt(M).reduce((C, j) => C + m(A, j), 0) >= ot ? !1 : (nt.place(M), !0);
        }
      };
      v.push(nt);
      continue;
    }
    for (const nt of Y) {
      const ot = n[nt].b, M = wt((O.x + ot.x) / 2), C = $o(I + 0.5, ot.x - t / 2 - 0.5, M);
      let j = { cost: 1 / 0, pts: [O, { x: M, y: O.y }, { x: M, y: ot.y }, ot] };
      for (const q of C) {
        let H = at(A, O.y, O.x, q) + et(A, q, O.y, ot.y) + at(A, ot.y, q, ot.x);
        const W = [O, { x: q, y: O.y }, { x: q, y: ot.y }, ot];
        if (H < j.cost && (H += u(A, W)), H < j.cost && (j = { cost: H, pts: W }), H === 0) break;
      }
      if (j.cost > 0) {
        const [q, H] = Re(C);
        if (j = Lt(O, ot, A, q, H, Et(O, ot), j), j.cost >= Xo) {
          const W = [];
          for (let it = Math.ceil(Math.min(O.y, ot.y) / T) * T; it <= Math.max(O.y, ot.y); it += T) W.push(it);
          const Z = C.filter((it) => !Ae(it));
          j = Lt(O, ot, A, Z, Z, W, j);
        }
      }
      if (r[nt] = rs(j.pts), b(r[nt], A, nt), j.pts.length === 6) {
        const [q, H] = Re(C);
        $.push(() => {
          const W = r[nt], Z = m(A, W);
          if (!Z) return !1;
          f(nt);
          const it = (tt) => m(A, tt), K = Lt(O, ot, A, q, H, Et(O, ot), { cost: 1 / 0, pts: W }, (tt) => di * it(tt)), z = K.cost < 1 / 0 ? it(K.pts) : Z;
          return z < Z && K.cost - di * z < Xo ? (r[nt] = rs(K.pts), b(r[nt], A, nt), !0) : (b(W, A, nt), !1);
        });
      }
    }
  }
  for (let A = Vp, E = 0, O = !0; E < 2 && O; E++) {
    O = !1;
    for (const I of $) A > 0 && (A--, O = I() || O);
  }
  let ge = 300;
  for (let A = 0; A < 3; A++) {
    let E = !1;
    for (const O of v) E = O.again() || E;
    for (const O of v)
      for (const I of v)
        O !== I && ge > 0 && O.crossings() > 0 && I.crossings() > 0 && (ge--, S(O, I) && (E = !0));
    if (!E) break;
  }
  const Gs = [0, 1, 2, 3], Se = [];
  let oi = Wp;
  const De = (A) => {
    const { a: E, b: O, net: I, y: V, xa: Y, xb: ut } = n[A], ft = Vc(E, O, t), Ot = Math.ceil(ft[1].x / T) * T, Ct = Math.floor(ft[3].x / T) * T, $t = Math.round(ft[2].y / T) * T, gt = /* @__PURE__ */ new Set();
    n.forEach((K, z) => {
      const tt = r[z];
      z !== A && tt && K.net === I && tt.length > 3 && tt[1].y === E.y && tt[2].x === tt[1].x && tt[1].x >= E.x + t / 2 && gt.add(tt[1].x);
    });
    const vt = Y !== void 0 ? [Math.max(Y, E.x + t / 2)] : [.../* @__PURE__ */ new Set([...Gs.map((K) => Ot + K * T), ...gt])], _t = ut !== void 0 ? [Math.min(ut, O.x - t / 2)] : Gs.map((K) => Ct - K * T), It = V !== void 0 ? [V] : [...Nr.map((K) => $t + K), ...i.around(Math.min(E.x, O.x) - t, Math.max(E.x, O.x) + t, E.y, O.y)], de = (K, z, tt) => [E, { x: K, y: E.y }, { x: K, y: tt }, { x: z, y: tt }, { x: z, y: O.y }, O];
    let Nt = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: vt[0], x2: _t[0], y: It[0] };
    const qt = /* @__PURE__ */ new Map(), Kt = (K, z) => {
      let tt = qt.get(K);
      return tt === void 0 && qt.set(K, tt = z()), tt;
    }, nt = (K) => Kt(`h${K}`, () => Ys(a, E.y, E.x, K, I) + i.h(E.y, E.x, K)), ot = (K) => Kt(`t${K}`, () => Ys(a, O.y, K, O.x, I) + i.h(O.y, K, O.x)), M = (K, z) => Kt(`u${K}|${z}`, () => xo(o, K, E.y, z, I) + i.v(K, E.y, z)), C = (K, z) => Kt(`d${K}|${z}`, () => xo(o, K, z, O.y, I) + i.v(K, z, O.y)), j = (K, z) => Kt(`c${K.x}|${K.y}|${z.x}|${z.y}`, () => m(I, [K, z])), [q, H] = [Math.min(...vt, ..._t), Math.max(...vt, ..._t)], W = /* @__PURE__ */ new Map(), Z = (K, z, tt) => {
      let Tt = W.get(K);
      if (!Tt) {
        W.set(K, Tt = []);
        for (const [Mt, jt] of o) {
          if (!p(Mt, q, H)) continue;
          const se = /* @__PURE__ */ new Set();
          for (const be of jt)
            be.net !== I && !se.has(be.net) && p(K, be.lo, be.hi) && (se.add(be.net), Tt.push(Mt));
        }
      }
      const [ee, Gt] = [Math.min(z, tt), Math.max(z, tt)];
      let Xt = 0;
      for (const Mt of Tt) p(Mt, ee, Gt) && Xt++;
      return Xt;
    }, it = (K) => {
      for (const z of K)
        for (const tt of vt)
          for (const Tt of _t) {
            const ee = nt(tt) + M(tt, z) + Ys(a, z, Math.min(tt, Tt), Math.max(tt, Tt), I) + i.h(z, tt, Tt) + C(Tt, z) + ot(Tt) + Pr * Ae(z);
            if (ee > Nt.cost) continue;
            const [Gt, Xt, Mt, jt] = [{ x: tt, y: E.y }, { x: tt, y: z }, { x: Tt, y: z }, { x: Tt, y: O.y }], se = j(E, Gt) + j(Gt, Xt) + Z(z, tt, Tt) + j(Mt, jt) + j(jt, O);
            if (ee === Nt.cost && di * se >= Nt.rank) continue;
            const be = di * se + u(I, de(tt, Tt, z)) + (gt.size && !gt.has(tt) ? Bp : 0) + (Tt === Ct ? Fp : 0);
            if ((ee < Nt.cost || be < Nt.rank) && (Nt = { cost: ee, rank: be, n: se, x1: tt, x2: Tt, y: z }), ee === 0 && be === 0) return !0;
          }
      return !1;
    };
    if (!it(It) && V === void 0 && Nt.n > 0 && oi-- > 0) {
      const K = [];
      for (let z = Math.ceil((Math.min(E.y, O.y) + T) / T) * T; z <= Math.max(E.y, O.y) - T; z += T) It.includes(z) || K.push(z);
      it(K.sort((z, tt) => Math.abs(z - $t) - Math.abs(tt - $t)));
    }
    return r[A] = rs(de(Nt.x1, Nt.x2, Nt.y)), b(r[A], I, A), Se[A] = Nt;
  }, _e = [];
  n.forEach((A, E) => {
    r[E] || De(E).n > 0 && A.y === void 0 && A.xa === void 0 && A.xb === void 0 && _e.push(E);
  });
  for (let A = 0, E = _e.length > 0; A < 2 && E; A++) {
    E = !1;
    for (const O of _e) {
      const I = r[O];
      f(O), De(O), E || (E = I.length !== r[O].length || I.some((V, Y) => V.x !== r[O][Y].x || V.y !== r[O][Y].y));
    }
  }
  const ai = (A, E) => {
    for (let O = 0; O < A.length - 1; O++)
      for (let I = 0; I < E.length - 1; I++) {
        const [V, Y, ut, ft] = A[O].y === A[O + 1].y ? [A[O], A[O + 1], E[I], E[I + 1]] : [E[I], E[I + 1], A[O], A[O + 1]];
        if (!(V.y !== Y.y || ut.x !== ft.x) && p(ut.x, Math.min(V.x, Y.x), Math.max(V.x, Y.x)) && p(V.y, Math.min(ut.y, ft.y), Math.max(ut.y, ft.y)))
          return !0;
      }
    return !1;
  };
  let ve = 6;
  for (let A = 0; A < _e.length; A++)
    for (let E = A + 1; E < _e.length && ve > 0; E++) {
      const [O, I] = [_e[A], _e[E]];
      if (n[O].net === n[I].net || !ai(r[O], r[I])) continue;
      ve--;
      const V = () => m(n[O].net, r[O]) + m(n[I].net, r[I]), [Y, ut, ft, Ot, Ct, $t] = [V(), Se[O].cost + Se[I].cost, r[O], r[I], Se[O], Se[I]];
      f(O), f(I), De(I), De(O), !(V() < Y && Se[O].cost + Se[I].cost <= ut) && ([Se[O], Se[I]] = [Ct, $t], f(O), f(I), r[O] = ft, r[I] = Ot, b(ft, n[O].net, O), b(Ot, n[I].net, I));
    }
  return { routes: r, junctions: Jp(n.map((A) => A.net), r) };
}
function Yo(n, t, e = pt / 2) {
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
function Kp(n, t, e, s, i = pt) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, d) => {
    const h = `${c}|${e[d][1]}`;
    (o.get(h) ?? o.set(h, []).get(h)).push(d);
  });
  const a = (c, d, h, p, u, m) => (o.get(`${c}|${d}`) ?? []).some((b) => {
    const f = n[b];
    for (let x = 0; x < f.length - 1; x++) {
      const [g, v] = [f[x], f[x + 1]];
      if (h ? g.y !== v.y || Math.abs(g.y - p) > 0.5 : g.x !== v.x || Math.abs(g.x - p) > 0.5) continue;
      const [$, S] = h ? [Math.min(g.x, v.x), Math.max(g.x, v.x)] : [Math.min(g.y, v.y), Math.max(g.y, v.y)];
      if ($ <= u + 0.5 && m - 0.5 <= S) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < n.length; c++) {
    const d = n[c];
    for (let h = 0; h < d.length - 1; h++) {
      const [p, u] = [d[h], d[h + 1]], m = p.y === u.y;
      for (const { id: b, r: f } of s) {
        if (b === e[c][0] || b === e[c][1]) continue;
        const [x, g, v, $] = [f.x - i, f.x + f.w + i, f.y - i, f.y + f.h + i], [S, k] = m ? [Math.max(Math.min(p.x, u.x), x), Math.min(Math.max(p.x, u.x), g)] : [Math.max(Math.min(p.y, u.y), v), Math.min(Math.max(p.y, u.y), $)];
        (m ? v + 0.5 < p.y && p.y < $ - 0.5 : x + 0.5 < p.x && p.x < g - 0.5) && k - S > i + 0.5 && !a(t[c], b, m, m ? p.y : p.x, S, k) && r.push({ dir: m ? "h" : "v", c: m ? p.y : p.x, r: f, id: b, n: c });
      }
    }
  }
  return r;
}
function Gp(n, t) {
  const e = [];
  return n.forEach((s, i) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [a, r] = [s[o], s[o + 1]], c = a.y === r.y;
      for (const { id: d, r: h } of t)
        (c ? h.y + 0.5 < a.y && a.y < h.y + h.h - 0.5 && Math.max(a.x, r.x) > h.x + 0.5 && Math.min(a.x, r.x) < h.x + h.w - 0.5 : h.x + 0.5 < a.x && a.x < h.x + h.w - 0.5 && Math.max(a.y, r.y) > h.y + 0.5 && Math.min(a.y, r.y) < h.y + h.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: h, id: d, n: i });
    }
  }), e;
}
function Xp(n) {
  const t = [];
  for (const e of n)
    for (let s = 0; s < e.length - 1; s++) {
      const [i, o] = [e[s], e[s + 1]];
      i.y === o.y && i.x !== o.x && Ae(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && Ae(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function Jp(n, t) {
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
            const b = Math.min(u.y, m.y), f = Math.max(u.y, m.y);
            d.y >= b - 0.5 && d.y <= f + 0.5 && (b < d.y - 0.5 && p.add("u"), f > d.y + 0.5 && p.add("d"));
          } else if (u.y === m.y && Math.abs(u.y - d.y) < 0.5) {
            const b = Math.min(u.x, m.x), f = Math.max(u.x, m.x);
            d.x >= b - 0.5 && d.x <= f + 0.5 && (b < d.x - 0.5 && p.add("l"), f > d.x + 0.5 && p.add("r"));
          }
        p.size >= 3 && s.push({ x: d.x, y: d.y, net: i });
      }
  }
  return s;
}
function Lr(n, t) {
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
function rs(n) {
  return n.filter((t, e) => e === 0 || t.x !== n[e - 1].x || t.y !== n[e - 1].y);
}
const $n = 5, wn = 6;
function Yc(n, t = $n, e = wn) {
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
      const [u, m] = [o[d], o[p + 1]], b = (S) => S > 0 && S < o.length - 1 ? Zp : e + t, [f, x] = h > 0 ? [d, p + 1] : [p + 1, d], g = Math.min(u.x, m.x) + b(f), v = Math.max(u.x, m.x) - b(x), $ = [];
      for (let S = i(g); S < s.length && s[S].x < v; S++) {
        const k = s[S];
        k.net !== a && u.y > k.y1 + 1 && u.y < k.y2 - 1 && $.push(k.x);
      }
      $.sort((S, k) => h * (S - k));
      for (const [S, k] of $.entries()) {
        if (S > 0 && Math.abs(k - $[S - 1]) <= 2 * t) continue;
        let _ = d;
        for (; _ < p && h * (k - o[_ + 1].x) > 0; ) _++;
        r[_].push(k);
      }
      d = p + 1;
    }
    return r;
  });
}
function Yp(n, t, e = $n, s = wn) {
  const i = n.map((r, c) => ({ pts: r, net: t[c] })), o = Yc(i, e, s), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((d, h) => {
      const [p, u] = [r[h], r[h + 1]];
      for (const m of d)
        h > 0 && r[h - 1].x === p.x && Math.abs(m - p.x) < s + e ? a.push({ corner: p.x, x: m }) : h + 1 < r.length - 1 && r[h + 2].x === u.x && Math.abs(u.x - m) < s + e && a.push({ corner: u.x, x: m });
    })
  ), a;
}
function Zc(n, t = wn, e, s = $n, i) {
  const o = rs(n);
  if (o.length < 2) return "";
  const a = Ma(o, e, t, s);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (h) => {
    for (const p of a.segs[h] ?? []) r += p.lead + p.arc;
  };
  for (let h = 1; h < o.length - 1; h++) {
    c(h - 1);
    const [p, u, m] = [o[h - 1], o[h], o[h + 1]], b = Math.hypot(u.x - p.x, u.y - p.y), f = Math.hypot(m.x - u.x, m.y - u.y), x = Math.min(t, b / 2, f / 2);
    if (p.x === u.x && u.x === m.x || p.y === u.y && u.y === m.y) continue;
    if (x <= 0 || i != null && i.has(`${u.x},${u.y}`) || a.merged.has(h)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const g = u.x - Math.sign(u.x - p.x) * x, v = u.y - Math.sign(u.y - p.y) * x, $ = u.x + Math.sign(m.x - u.x) * x, S = u.y + Math.sign(m.y - u.y) * x;
    r += `L${g} ${v}Q${u.x} ${u.y} ${$} ${S}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${r}L${d.x} ${d.y}`;
}
const Zp = 3;
function Ma(n, t, e, s) {
  const i = /* @__PURE__ */ new Set();
  return { segs: n.slice(0, -1).map((a, r) => {
    const c = n[r + 1], d = t == null ? void 0 : t[r];
    if (!(d != null && d.length) || a.y !== c.y) return [];
    const h = Math.sign(c.x - a.x), p = (m) => h > 0 === m ? 1 : 0, u = [];
    return d.forEach((m, b) => {
      const f = b === 0 && r > 0 && n[r - 1].x === a.x && Math.abs(m - a.x) < e + s, x = !f && b === d.length - 1 && r + 1 < n.length - 1 && n[r + 2].x === c.x && Math.abs(c.x - m) < e + s;
      if (f) {
        const g = n[r - 1].y > a.y, v = m + h * s;
        i.add(r);
        const $ = Math.abs(v - a.x) / 2;
        u.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${v} ${a.y}` });
      } else if (x) {
        const g = n[r + 2].y < c.y, v = { x: m - h * s, y: a.y };
        i.add(r + 1);
        const $ = Math.abs(c.x - v.x) / 2;
        u.push({ x: m, lead: `L${v.x} ${v.y}`, from: v, rx: $, ry: $, sweep: p(g), arc: `A${$} ${$} 0 0 ${p(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: m - h * s, y: a.y };
        u.push({ x: m, lead: `L${g.x} ${g.y}`, from: g, rx: s, ry: s, sweep: p(!0), arc: `A${s} ${s} 0 0 ${p(!0)} ${m + h * s} ${a.y}` });
      }
    }), u;
  }), merged: i };
}
function Qp(n, t, e = $n, s = wn) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const i = rs(n);
  return Ma(i, t, s, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function tu(n, t, e = $n, s = 50, i = wn) {
  if (!(t != null && t.some((d) => d == null ? void 0 : d.length))) return "";
  const o = rs(n), a = e * Math.cos(s * Math.PI / 180), r = (d) => +d.toFixed(2);
  let c = "";
  for (const d of Ma(o, t, i, e).segs.flat()) {
    const h = d.sweep === 1 ? 1 : -1, p = Math.sign(d.x - d.from.x) || 1, u = d.from.x + p * d.rx, m = p > 0 == h > 0, b = (g) => {
      const v = Math.max(-1, Math.min(1, (g - u) / d.rx));
      return { x: g, y: d.from.y + (m ? -1 : 1) * d.ry * Math.sqrt(1 - v * v) };
    }, f = b(d.x - p * a), x = b(d.x + p * a);
    c += `M${r(f.x)} ${r(f.y)}A${d.rx} ${d.ry} 0 0 ${d.sweep} ${r(x.x)} ${r(x.y)}`;
  }
  return c;
}
function Ir(n, t, e, s) {
  return { x: Math.min(n, e), y: Math.min(t, s), w: Math.abs(e - n), h: Math.abs(s - t) };
}
function Sa(n, t) {
  return t.x >= n.x && t.y >= n.y && t.x + t.w <= n.x + n.w && t.y + t.h <= n.y + n.h;
}
function _a(n, t) {
  return n.x < t.x + t.w && t.x < n.x + n.w && n.y < t.y + t.h && t.y < n.y + n.h;
}
const eu = "PACK", Qc = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function su(n, t) {
  const e = typeof n == "string" ? n.split(",").map((i) => i.trim()) : [], s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(Qc.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function ds(n, t, e) {
  var i, o;
  return n ? (t === "in" ? n.inputs[e] : n.outputs[e]) === "DATA" && !!((o = (i = n.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function Rr(n, t, e) {
  return ds(n, t, e) ? "bundle" : "";
}
function nu(n, t) {
  var o;
  const e = ((o = n.variadic) == null ? void 0 : o.max) ?? Object.keys(n.inputs).length, s = su(t.keys, e), i = { ...n.labels ?? {} };
  return s.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...n, labels: i } : n;
}
const iu = "UNPACK", ou = ["REAL", "BOOL", "INT", "TEXT"], au = 16;
function ru(n) {
  if (typeof n != "string") return [];
  const t = [];
  for (const e of n.split(",")) {
    const [s, i = ""] = e.trim().split(":", 2).map((a) => a.trim()), o = i.toUpperCase() || "REAL";
    Qc.test(s) && ou.includes(o) && !t.some(([a]) => a === s) && t.push([s, o]);
  }
  return t.slice(0, au);
}
const Dr = /* @__PURE__ */ new WeakMap();
function lu(n, t) {
  const e = ru(t.keys), s = e.map(([a, r]) => `${a}:${r}`).join(",");
  let i = Dr.get(n);
  i || Dr.set(n, i = /* @__PURE__ */ new Map());
  let o = i.get(s);
  return o || i.set(s, o = { ...n, outputs: Object.fromEntries(e) }), o;
}
const ls = "CFG", ie = "kind", qe = "preset", cu = "BLIND_CFG";
function Oa(n, t) {
  const e = t == null ? void 0 : t[ie];
  return typeof e == "string" && e ? e : String(n.params[ie] ?? "blind");
}
function Ea(n, t) {
  var e;
  return (e = n.schemas) == null ? void 0 : e[Oa(n, t ?? n.params)];
}
function td(n, t) {
  var a;
  const e = Oa(n, t), s = (a = n.schemas) == null ? void 0 : a[e];
  if (!s) return n;
  const i = {}, o = { [ie]: n.meta[ie] ?? {} };
  o[qe] = { options: ["", ...Object.keys(s.presets)], presets: s.presets };
  for (const [r, c] of Object.entries(s.fields)) {
    const { default: d, ...h } = c;
    i[r] = d, o[r] = h;
  }
  return {
    ...n,
    cfgKind: e,
    params: { [ie]: e, [qe]: "", ...i },
    meta: o,
    port_desc: { ...n.port_desc, ...s.texts.preset ? { [qe]: s.texts.preset } : {}, ...s.texts.fields }
  };
}
function jr(n) {
  const t = Ea(n);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(n.params).filter((s) => {
      var i;
      return ((i = n.meta[s]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function du(n, t) {
  var e;
  return ((e = Ea(n)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function hu(n, t) {
  var e, s;
  return ((s = (e = n.schemas) == null ? void 0 : e[t]) == null ? void 0 : s.texts.title) ?? t;
}
function ed(n, t) {
  var e, s;
  return ((s = (e = n.meta[qe]) == null ? void 0 : e.presets) == null ? void 0 : s[t]) ?? {};
}
function pu(n, t, e) {
  const s = ed(n, t);
  return e in s ? s[e] : n.params[e];
}
function _i(n, t, e) {
  const s = n.params[e], i = ed(n, String(t[qe] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== s || e in i ? "set" : null : e in i && i[e] !== s ? "preset" : null;
}
function Zo(n) {
  return n.cfg ? Object.keys(n.params).filter((t) => {
    var e;
    return (e = n.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function uu(n, t) {
  const e = Zo(n);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const s = [...new Set(e.map((i) => String(n.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...s].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => n.meta[o].group === i) })).filter((i) => i.keys.length);
}
function fu(n, t) {
  var e;
  return (e = n == null ? void 0 : n.fields[t]) == null ? void 0 : e.default;
}
function mu(n, t, e) {
  return e.filter((s) => _i(n, t, s) !== null);
}
function sd(n) {
  return n.type !== cu ? n : { ...n, type: ls, params: { [ie]: "blind", ...n.params ?? {} } };
}
const yu = ["BOOL", "REAL", "INT", "TEXT", "DATA"], gu = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function nd(n, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(n) && !gu.has(n) && !t.includes(n);
}
function Qo(n, t, e = []) {
  const s = n == null ? void 0 : n.ports, i = s && typeof s == "object" && !Array.isArray(s) ? s[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, d = r.type ?? "REAL";
    typeof c != "string" || !nd(c, e) || o.has(c) || !yu.includes(d) || (o.add(c), a.push({ ...r, type: d }));
  }
  return a;
}
const zr = /* @__PURE__ */ new WeakMap();
function Ui(n, t) {
  var u;
  const e = t && "ports" in t ? t : n.params, s = e == null ? void 0 : e.ports, i = s && typeof s == "object" ? zr.get(s) : void 0;
  if (i && i.base === n) return i.entry;
  const o = ((u = n.code) == null ? void 0 : u.reserved) ?? [], a = { in: Qo(e, "in", o), out: Qo(e, "out", o) }, r = (m) => Object.fromEntries(a[m].map((b) => [b.name, b.type])), c = {};
  for (const m of [...a.in, ...a.out]) typeof m.desc == "string" && m.desc.trim() && (c[m.name] = m.desc.trim());
  const d = (m) => a[m].filter((b) => b.type === "DATA" && b.bundle === !0).map((b) => b.name), h = { in: d("in"), out: d("out") }, p = { ...n, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: h };
  return s && typeof s == "object" && zr.set(s, { base: n, entry: p }), p;
}
const Br = /* @__PURE__ */ new WeakMap();
function vu(n, t = {}) {
  const e = n.optional_outputs;
  if (!e) return n;
  const s = (r) => {
    const c = t[e[r]] ?? n.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => s(r) ? "1" : "0").join("");
  let o = Br.get(n);
  o || Br.set(n, o = /* @__PURE__ */ new Map());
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
  return (e == null ? void 0 : e.type) === eu ? nu(e, t.params) : (e == null ? void 0 : e.type) === iu ? lu(e, t.params) : (e == null ? void 0 : e.type) === ls ? td(e, t.params) : e != null && e.optional_outputs ? vu(e, t.params) : e != null && e.code ? Ui(e, t.params) : e;
}
function bu(n, t) {
  const e = (s) => Qo(n, s, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function xu(n, t) {
  const e = new Set([...n.in, ...n.out].map((i) => i.name)), s = t === "in" ? "x" : "y";
  if (!e.has(s)) return s;
  for (let i = 2; ; i++) if (!e.has(`${s}${i}`)) return `${s}${i}`;
}
function $u(n, t, e) {
  return n[t].length >= e ? n : { ...n, [t]: [...n[t], { name: xu(n, t), type: "REAL" }] };
}
function wu(n, t, e) {
  return { ...n, [t]: n[t].filter((s, i) => i !== e) };
}
function Fr(n, t, e, s) {
  const i = [...n[t]], o = e + s;
  return o < 0 || o >= i.length ? n : ([i[e], i[o]] = [i[o], i[e]], { ...n, [t]: i });
}
function ku(n, t, e, s) {
  return { ...n, [t]: n[t].map((i, o) => o === e ? { ...i, ...s } : i) };
}
function wo(n, t) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const i of [...n.in, ...n.out]) s.set(i.name, (s.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    n[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      nd(o.name, t) ? (s.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Mu(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function Mu(n, t) {
  return n === "BOOL" ? typeof t == "boolean" || typeof t == "number" : n === "REAL" || n === "INT" ? typeof t == "number" || typeof t == "boolean" : n === "TEXT" ? typeof t == "string" : !0;
}
function Zs(n) {
  const t = (e, s) => {
    const i = { name: e.name, type: e.type };
    s && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), s && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: n.in.map((e) => t(e, !0)), out: n.out.map((e) => t(e, !1)) };
}
const Hi = "BUNDLE";
function ko(n) {
  return n.type === "DATA" && n.bundle === !0 ? Hi : n.type;
}
function Su(n) {
  return n === Hi ? { type: "DATA", bundle: !0 } : { type: n, bundle: void 0 };
}
function _u(n, t) {
  const e = (s) => {
    const i = {};
    for (const o of t[s]) i[o.name] = null;
    for (const o of n[s]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function Ou(n, t) {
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
function Eu(n, t) {
  return t == null ? "" : n === "TEXT" && typeof t == "string" ? t : n === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Ta(n, t) {
  return n.max[t] === void 0;
}
function id(n, t) {
  const e = { ...n.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [s, i] of Object.entries(t))
      s in e && typeof i == "number" && (e[s] = Math.round(Math.min(Math.max(i, n.min[s]), n.max[s] ?? 1 / 0)));
  return e;
}
function Tu(n, t, e) {
  const s = { ...n }, i = Math.max(t.in.length, t.out.length);
  "ports" in s && i > s.ports && (s.ports = i);
  const o = ea(e);
  return "chars" in s && o > s.chars && (s.chars = o), s;
}
function Oi(n, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, s]) => e in n.limits && s !== n.limits[e]));
}
function Ur(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [s, i] of Object.entries(t)) {
    const o = n.max[s] ?? 1 / 0;
    (!Number.isInteger(i) || i < n.min[s] || i > o) && e.set(s, Ta(n, s) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function ta(n, t) {
  return Object.fromEntries(Object.entries(Oi(n, t)).filter(([e]) => !Ta(n, e)));
}
function Au(n, t, e) {
  const s = ta(n, id(n, t)), i = ta(n, e);
  return Object.entries(i).some(([o, a]) => s[o] !== a);
}
function Cu(n) {
  return n.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function ea(n) {
  return [...n].length;
}
function Hr(n, t = []) {
  return [
    ...n.filter((e) => e.type === Wr).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((s) => s.type === Wr).map((s) => `${e.id}/${s.id}`))
  ];
}
const Wr = "PY";
function Vr(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Aa(n) {
  return n.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const Nu = /^(r|u|f|b|br|rb|fr|rf)$/i;
function od(n, t) {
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
      if ((n[d] === '"' || n[d] === "'") && Nu.test(h))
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
      /f/i.test(r) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, b) => b === void 0 ? m : `{${o(b)}}`)), e += u, i = "a", s = p;
      continue;
    }
    e += a, /\s/.test(a) || (i = a), s++;
  }
  return e;
}
function ad(n) {
  const t = /* @__PURE__ */ new Set();
  return od(n, (e) => (t.add(e), e)), t;
}
function Pu(n, t, e) {
  return !t || t === e || ad(n).has(e) ? n : od(n, (s) => s === t ? e : s);
}
const sa = "# inputs:", Ca = "# outputs:";
function Lu(n) {
  const t = (s) => s.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${sa} ${t(n.in)}   outputs: ${t(n.out)}`;
  return e.length <= 88 ? [e] : [`${sa} ${t(n.in)}`, `${Ca} ${t(n.out)}`];
}
function rd(n, t, e = !1) {
  var o, a;
  const s = n.split(`
`);
  let i = 0;
  if ((o = s[0]) != null && o.startsWith(sa)) i = (a = s[1]) != null && a.startsWith(Ca) ? 2 : 1;
  else if (!e) return n;
  return [...Lu(t), ...s.slice(i)].join(`
`);
}
const Iu = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Ru(n, t, e, s) {
  var c;
  const i = rd(n, t, !0);
  if (e === "in") return i;
  const o = t.out.find((d) => d.name === s);
  if (!o || ad(n).has(s)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(Ca) ? 2 : 1;
  return a.splice(r, 0, `${s} = ${Iu[o.type]}`), a.join(`
`);
}
const ld = { s: 1, min: 60, h: 3600, d: 86400, w: 604800 }, Du = { s: 1, sec: 1, m: 60, min: 60, h: 3600, d: 86400, w: 604800 };
function ju(n) {
  return !!n && n.trim() in ld;
}
function cd(n, t) {
  if (!ju(t)) return null;
  const e = n.trim().toLowerCase().replace(/,/g, ".");
  if (!e) return null;
  const s = /(\d+\.?\d*|\.\d+)\s*(sec|min|s|m|h|d|w)(?![a-z])/y;
  let i = 0, o = 0;
  for (; o < e.length; ) {
    for (; e[o] === " "; ) o++;
    s.lastIndex = o;
    const a = s.exec(e);
    if (!a) return null;
    i += Number(a[1]) * Du[a[2]], o = s.lastIndex;
  }
  return Number.isFinite(i) ? Number((i / ld[t.trim()]).toPrecision(10)) : null;
}
let Vn = null, qn = null, qr = null;
const zu = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Bu = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Fu(n) {
  const t = new n.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && zu.test(e),
    construct: (e) => Bu.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return n.CORE_SCHEMA.extend({ implicit: [t] });
}
function Uu() {
  return qr ?? (qr = import("./yaac-js-yaml-D_GngZ8w.js").then((n) => Hu(n.default ?? n))), qr;
}
function Hu(n) {
  Vn = n, qn = n && Fu(n);
}
function na(n) {
  return typeof n == "number" ? Number.isFinite(n) : Array.isArray(n) ? n.every(na) : n && typeof n == "object" ? Object.values(n).every(na) : !0;
}
function qs(n) {
  const t = n.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Vn || !qn) return { ok: !1 };
  }
  try {
    const e = Vn.load(t, { schema: qn });
    return e !== null && typeof e == "object" && na(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Mo(n) {
  return Vn && qn && n && typeof n == "object" && !Array.isArray(n) && Object.keys(n).length ? Vn.dump(n, { flowLevel: 1, lineWidth: -1, schema: qn }).trimEnd() : JSON.stringify(n);
}
function Na(n, t) {
  return n === t || (n === "INT" || n === "BOOL") && t === "REAL";
}
function Fe(n, t, e, s) {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "in" ? i && ce(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function So(n, t, e, s) {
  const i = n.block(t);
  return ds(i && Q(n.catalog, i), s, e);
}
function ue(n) {
  return `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}`;
}
function un(n) {
  return `${n[0]}.${n[1]}`;
}
function dd(n, t) {
  var e;
  return (e = n.plan.wires.find((s) => un(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function hd(n, t, e) {
  return n.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function Wu(n, t, e, s) {
  const i = /* @__PURE__ */ new Map();
  for (const r of n.plan.wires)
    r.delay || s && fs(r, s) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  for (const [r, c] of $f(n.plan)) (i.get(r) ?? i.set(r, []).get(r)).push(c);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function hi(n, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = Fe(n, i.id, i.name, "out"), r = Fe(n, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var b, f, x;
    return !!((x = (f = n.catalog.get(((b = n.block(m.id)) == null ? void 0 : b.type) ?? "")) == null ? void 0 : f.stale) != null && x.includes(m.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Na(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const d = { from: [i.id, i.name], to: [o.id, o.name] }, h = hd(n, o.id, o.name), p = h && !(s && fs(h, s)) ? h : void 0;
  if (p && fs(p, d)) return { ok: !1, reason: l("Already connected") };
  Wu(n, i.id, o.id, p ?? s) && (d.delay = !0);
  const u = dd(n, un(d.from));
  return u !== void 0 && (d.x = u), { ok: !0, wire: d, replaces: p };
}
class Ce {
  constructor(t, e, s = l("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((i) => fs(i, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => fs(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => fs(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class _o {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => un(e.from) === this.net);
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
class Nn {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => ue(e) === this.key);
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
class Vu {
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
class Ne {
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
const qu = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function ao(n) {
  return n === "TEXT" ? "" : n === "DATA" ? {} : n === "BOOL" ? !1 : 0;
}
function Ku(n) {
  return n === "BOOL" ? "bool" : n === "TEXT" ? "text" : n === "DATA" ? "json" : "number";
}
function Gu(n, t, e) {
  var s;
  return e.kind === "entity" || n === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function pd(n, t) {
  const e = n.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function Ei(n, t = {}) {
  const e = Object.values(n.inputs)[0] ?? "REAL", s = Object.entries(n.params).filter(([i]) => {
    var o;
    return !qu.has(((o = n.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = n.meta[i] ?? {}, r = Gu(i, o, a);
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
  for (const [i, o] of Object.entries(ce(n, t)))
    s.push({
      key: i,
      kind: Ku(o),
      type: o,
      default: n.input_defaults[i] ?? ao(o),
      meta: n.meta[i] ?? {},
      desc: n.port_desc[i] ?? "",
      input: !0
    });
  return s;
}
function Ht(n) {
  const t = n.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Kr(n, t) {
  let e;
  if (n.kind === "bool") e = !!t;
  else if (n.kind === "entity" || n.kind === "text" && n.type !== "TEXT") e = String(t).trim();
  else if (n.kind === "text") e = String(t);
  else if (n.kind === "json") {
    const s = String(t).trim();
    if (!s) return { ok: !0, value: void 0 };
    const i = qs(s);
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
      const i = Ht(s) ?? cd(s, n.meta.unit);
      if (i === null) return { ok: !1, error: l("Not a number") };
      if (n.meta.min !== void 0 && i < n.meta.min) return { ok: !1, error: l("At least {n}", { n: n.meta.min }) };
      if (n.meta.max !== void 0 && i > n.meta.max) return { ok: !1, error: l("At most {n}", { n: n.meta.max }) };
      e = i;
    }
  }
  return { ok: !0, value: e === n.default ? void 0 : e };
}
function bt(n) {
  return n == null ? "" : typeof n == "boolean" ? n ? "1" : "0" : typeof n == "number" ? String(Number(n.toPrecision(6))) : typeof n == "string" ? n : JSON.stringify(n);
}
function Xu(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = s && ce(i, s.params)[e];
  if (!s || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : i.input_defaults[e] ?? ao(o), explicit: a, type: o };
}
const Gr = 16;
function Pa(n, t, e) {
  if (!t || t.box || t.category === "ref" || t.category === "jump" || n.type === Xe || n.type === St) return [];
  const s = [];
  return Object.entries(ce(t, n.params)).forEach(([i, o], a) => {
    var m;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(n.params, i), c = r ? n.params[i] : t.input_defaults[i] ?? ao(o), d = o === "TEXT" ? JSON.stringify(c) : bt(c), h = d.length > Gr ? `${d.slice(0, Gr - 1)}…` : d, p = (m = n.neg) != null && m.includes(i) ? -11 : -7, u = h.length * 6 + 6;
    s.push({ name: i, type: o, explicit: r, full: d, text: h, x: p - u, y: fe + a * Pt + Pt / 2 - 7, w: u, h: 14 });
  }), s;
}
function Ju(n, t, e) {
  return Math.max(0, ...Pa(n, t, e).map((s) => -s.x));
}
class Bn {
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
function Yu(n, t, e, s) {
  const i = n.block(t);
  if (!i) return null;
  const o = { ...i.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const a = new Bn(t, { params: o });
  return a.label = l("Constant"), a;
}
function Zu(n, t, e) {
  const s = n.block(t), i = s && Q(n.catalog, s), o = i == null ? void 0 : i.variadic;
  if (!s || !i || !o || e < o.min || e > o.max || e === ji(i, s.params)) return null;
  const a = new Set(Object.keys(ce(i, { [Ds]: e }))), r = (p) => p in i.inputs && !a.has(p), c = Object.fromEntries(Object.entries(s.params).filter(([p]) => !r(p)));
  e === o.min ? delete c[Ds] : c[Ds] = e;
  const d = [], h = n.plan.wires.filter((p) => p.to[0] === t && r(p.to[1]));
  return h.length && d.push(new Ce(h, [])), d.push(new Bn(t, { params: c, neg: (s.neg ?? []).filter((p) => !r(p)) })), new Ne(d, e > ji(i, s.params) ? l("Add input") : l("Remove input"));
}
class Qu {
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
function Xr(n) {
  const t = {};
  return n.name.trim() || (t.name = l("Name missing")), n.mode !== "event" && n.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(n.cycle_ms) || n.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function ud(n, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (fd(t)) return !String(n.params.service ?? "").includes(".");
  const e = n.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function fd(n) {
  return !!n && n.inputs.IN === "DATA" && "service" in n.params && "entity_id" in n.params;
}
function tf(n, t) {
  return n.filter((e) => ud(e, Q(t, e))).length;
}
const Ss = "USER:", ef = "user", sf = "#5c6bc0";
function te(n) {
  return n.startsWith(Ss);
}
function bs(n) {
  return Ss + n;
}
function nf(n) {
  if (n.ports) return n.ports;
  const t = new Map(n.blocks.map((s) => [s.id, s])), e = (s) => {
    const i = t.get(s), o = i == null ? void 0 : i.type.slice(i.type.lastIndexOf("_") + 1), a = o === "BOOL" || o === "TEXT" || o === "DATA" ? o : "REAL";
    return { id: s, label: String((i == null ? void 0 : i.params.name) ?? s), type: a };
  };
  return { inputs: n.inputs.map(e), outputs: n.outputs.map(e) };
}
const of = "@";
function af(n) {
  return n.blocks.flatMap(
    (t) => Object.entries(t.tparams ?? {}).map(([e, s]) => ({ id: `${of}${t.id}.${e}`, block: t.id, param: e, label: s.trim() || e }))
  );
}
function rf(n, t) {
  const e = { params: {}, meta: {}, port_desc: {}, labels: {} }, s = new Map(n.blocks.map((i) => [i.id, i]));
  for (const i of af(n)) {
    const o = s.get(i.block), a = o && (t == null ? void 0 : t.get(o.type)), r = o == null ? void 0 : o.params[i.param];
    e.params[i.id] = r !== void 0 ? r : (a == null ? void 0 : a.params[i.param]) ?? null, e.labels[i.id] = i.label;
    const c = a == null ? void 0 : a.meta[i.param];
    c && (e.meta[i.id] = { ...c });
    const d = a == null ? void 0 : a.port_desc[i.param];
    d && (e.port_desc[i.id] = d);
  }
  return e;
}
function Jr(n, t) {
  const { inputs: e, outputs: s } = nf(n), i = t ? lf(n, e, s, t) : void 0, o = new Map(n.blocks.map((d) => [d.id, d])), a = (d) => {
    var p;
    const h = (p = o.get(d.id)) == null ? void 0 : p.params.IN;
    return h ?? ao(d.type);
  }, r = rf(n, t), c = { ...Object.fromEntries([...e, ...s].map((d) => [d.id, d.label])), ...r.labels };
  return {
    type: bs(n.id),
    category: ef,
    symbol: n.name || n.id,
    color: sf,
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
function lf(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = (c, d, h) => {
    var u, m, b;
    const p = i.get(c);
    return !!(p && ((b = (m = (u = s.get(p.type)) == null ? void 0 : u.bundles) == null ? void 0 : m[d]) != null && b.includes(h)));
  }, a = t.filter((c) => c.type === "DATA" && n.wires.some((d) => d.from[0] === c.id && o(d.to[0], "in", d.to[1]))).map((c) => c.id), r = e.filter((c) => c.type === "DATA" && n.wires.some((d) => d.to[0] === c.id && o(d.from[0], "out", d.from[1]))).map((c) => c.id);
  if (!(!a.length && !r.length))
    return { ...a.length ? { in: a } : {}, ...r.length ? { out: r } : {} };
}
function cf(n, t) {
  const e = new Map(n.map((s) => [s.type, s]));
  for (const s of t) e.set(bs(s.id), Jr(s, e));
  return [...n.filter((s) => !te(s.type)), ...t.map((s) => Jr(s, e))];
}
function md(n) {
  if (!te(n.type)) return n.symbol;
  const t = n.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? n.symbol).slice(0, 3).toUpperCase();
}
function df(n, t, e) {
  var c, d;
  const s = new Set(t.blocks.filter((h) => h.type === n.type).map((h) => h.id));
  if (!s.size) return n;
  const i = (h, p, u) => {
    const m = Q(e, t.blocks.find((b) => b.id === h));
    return (u === "in" ? m == null ? void 0 : m.inputs[p] : m == null ? void 0 : m.outputs[p]) ?? "REAL";
  }, o = {}, a = {};
  for (const h of t.wires)
    s.has(h.to[0]) && !(h.to[1] in n.inputs) && (o[c = h.to[1]] ?? (o[c] = i(h.from[0], h.from[1], "out"))), s.has(h.from[0]) && !(h.from[1] in n.outputs) && (a[d = h.from[1]] ?? (a[d] = i(h.to[0], h.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...n, inputs: { ...n.inputs, ...o }, outputs: { ...n.outputs, ...a }, stale: r } : n;
}
const Kn = "NET_WEBHOOK";
function yd(n = (t) => crypto.getRandomValues(t)) {
  return Array.from(n(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function hf(n, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(n)}`;
}
function pf(n, t = yd) {
  for (const e of n) e.type === Kn && (e.params = { ...e.params, webhook_id: t() });
}
function uf(n, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === Kn).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let s = 0;
  for (const o of n.blocks) {
    const a = e.get(o.id);
    o.type !== Kn || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, s++);
  }
  return s;
}
function Ts(n) {
  return new Map(n.map((t) => [t.type, t]));
}
class ff {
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
    const s = te(t) ? t.slice(Ss.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === Kn && (a.webhook_id = yd()), { id: this.newId(t, i), type: t, x: e, y: s, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const s = Wt(e, Q(this.catalog, e));
      return e.type === St ? Sa(t, s) : _a(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = Wt(r, Q(this.catalog, r));
      s = Math.min(s, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: s, y: i, w: o - s, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const mf = /^[A-Za-z0-9_]+$/;
function gd(n, t, e) {
  return mf.test(e) ? e !== t && n.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class yf {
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
class gn {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((i) => fs(i, s)));
  }
}
class La {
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
class Wi {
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
function fs(n, t) {
  return n.from[0] === t.from[0] && n.from[1] === t.from[1] && n.to[0] === t.to[0] && n.to[1] === t.to[1];
}
class gf {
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
class vf {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new rp(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    var i;
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model);
    const s = (i = this.fixup) == null ? void 0 : i.call(this, this.model);
    s && (s.do(this.model), t = new gf([t, s], t.label)), e && this.steps.set(t, { label: t.label, d: ap(e, this.model.plan), h: Oc(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    return this.done.at(-1) instanceof Wi;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof Wi;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
const bf = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/, xs = (n) => bf.test(n), Pe = (n) => n.startsWith("JUMP_OUT_"), zs = (n) => n.startsWith("JUMP_IN_"), kt = (n) => String(n.params.name ?? "").trim();
function vd(n) {
  return n === "BOOL" || n === "TEXT" || n === "DATA" ? n : "REAL";
}
function xf(n) {
  const t = n.blocks.filter((s) => Pe(s.type)).map(kt), e = n.blocks.filter((s) => xs(s.type)).map(kt);
  return [.../* @__PURE__ */ new Set([...t.sort((s, i) => s.localeCompare(i)), ...e])].filter(Boolean);
}
function Ia(n, t) {
  const e = n.blocks.find((i) => i.id === t);
  if (!e || !xs(e.type) || !kt(e)) return [];
  const s = Pe(e.type) ? zs : Pe;
  return n.blocks.filter((i) => i.id !== t && s(i.type) && kt(i) === kt(e));
}
function $f(n) {
  const t = /* @__PURE__ */ new Map();
  for (const e of n.blocks) Pe(e.type) && kt(e) && !t.has(kt(e)) && t.set(kt(e), e.id);
  return n.blocks.filter((e) => zs(e.type) && t.has(kt(e))).map((e) => [t.get(kt(e)), e.id]);
}
function wf(n, t, e) {
  const s = new Map(n.blocks.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set();
  let o = n.wires.find((a) => a.to[0] === t && a.to[1] === e);
  for (; o; ) {
    const a = s.get(o.from[0]);
    if (!a) return;
    if (!zs(a.type)) return { block: a, port: o.from[1] };
    if (i.has(a.id) || !kt(a)) return;
    i.add(a.id);
    const c = n.blocks.filter((d) => Pe(d.type) && kt(d) === kt(a)).find((d) => n.wires.some((h) => h.to[0] === d.id && h.to[1] === "IN"));
    if (!c) return;
    o = n.wires.find((d) => d.to[0] === c.id && d.to[1] === "IN");
  }
}
function Yr(n, t, e, s) {
  const i = new Map(n.blocks.map((c) => [c.id, c])), o = [], a = /* @__PURE__ */ new Set(), r = [[t, e]];
  for (; r.length; ) {
    const [c, d] = r.shift();
    if (!a.has(`${c}.${d}`)) {
      a.add(`${c}.${d}`);
      for (const h of n.wires) {
        if (h.from[0] !== c || h.from[1] !== d) continue;
        const p = i.get(h.to[0]);
        if (!p) continue;
        if (Pe(p.type)) {
          for (const m of n.blocks) zs(m.type) && kt(m) === kt(p) && kt(p) && r.push([m.id, "OUT"]);
          continue;
        }
        const u = s == null ? void 0 : s(p, h.to[1]);
        u ? r.push([p.id, u]) : o.push({ block: p, port: h.to[1] });
      }
    }
  }
  return o;
}
function bd(n, t, e = /* @__PURE__ */ new Set()) {
  const s = /* @__PURE__ */ new Set([...n.blocks.filter((a) => xs(a.type)).map(kt), ...e]), i = t.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!s.has(i)) return i;
  let o = 2;
  for (; s.has(`${i}_${o}`); ) o++;
  return `${i}_${o}`;
}
const Zr = (n, t, e, s) => {
  const i = n.block(t);
  return i && At(i, Q(n.catalog, i)).find((o) => o.name === e && o.dir === s);
}, kf = (n, t, e, s) => {
  const i = n.block(t), o = i && Q(n.catalog, i);
  return s === "out" ? o == null ? void 0 : o.outputs[e] : o == null ? void 0 : o.inputs[e];
};
function Qr(n, t, e) {
  if (!t.length) return null;
  const s = [], i = [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
  for (const c of n.plan.wires) {
    const d = n.block(c.to[0]);
    d && Pe(d.type) && kt(d) && r.set(`${c.from[0]}.${c.from[1]}`, kt(d));
  }
  for (const c of t) {
    const d = vd(kf(n, c.from[0], c.from[1], "out")), h = `${c.from[0]}.${c.from[1]}`;
    let p = r.get(h);
    if (!p) {
      p = bd(n.plan, `${c.from[0]}_${c.from[1]}`, a), a.add(p), r.set(h, p);
      const x = Zr(n, c.from[0], c.from[1], "out"), g = n.createBlock(`JUMP_OUT_${d}`, 0, 0, o);
      o.add(g.id), g.params = { name: p }, g.x = ((x == null ? void 0 : x.x) ?? 0) + 2 * T, g.y = ((x == null ? void 0 : x.y) ?? Pt) - Pt;
      const v = e(c.from[0]);
      v && (g.sheet = v), s.push(g), i.push({ from: [c.from[0], c.from[1]], to: [g.id, "IN"] });
    }
    const u = Zr(n, c.to[0], c.to[1], "in"), m = n.createBlock(`JUMP_IN_${d}`, 0, 0, o);
    o.add(m.id), m.params = { name: p };
    const b = n.catalog.get(m.type);
    m.x = ((u == null ? void 0 : u.x) ?? 0) - (b ? Vt(b).w : 60) - 2 * T, m.y = ((u == null ? void 0 : u.y) ?? Pt) - Pt;
    const f = e(c.to[0]);
    f && (m.sheet = f), s.push(m), i.push({ from: [m.id, "OUT"], to: [c.to[0], c.to[1]], ...c.delay ? { delay: !0 } : {} });
  }
  return new Ne([new Ce(t, []), new gn(s, i)], l("Replace with jump mark"));
}
function Mf(n, t) {
  const e = (f) => Rt(n.plan, f), s = n.block(t);
  if (!s || !xs(s.type)) return l("Not a jump mark");
  const i = kt(s), o = Pe(s.type) ? s : n.plan.blocks.find((f) => Pe(f.type) && kt(f) === i), a = o && n.plan.wires.find((f) => f.to[0] === o.id && f.to[1] === "IN");
  if (!o || !a) return l("The jump mark has no wired source");
  const r = n.block(a.from[0]), c = e(r ?? o), d = n.plan.blocks.filter((f) => zs(f.type) && kt(f) === i), h = d.filter((f) => e(f) === c), p = zs(s.type) ? h.filter((f) => f.id === s.id) : h;
  if (!p.length) return l("The targets are on other sheets: move them to the sheet of the source first");
  const u = new Set(p.map((f) => f.id)), m = n.plan.wires.filter((f) => u.has(f.from[0])).map((f) => ({ from: [a.from[0], a.from[1]], to: [f.to[0], f.to[1]], ...f.delay || a.delay ? { delay: !0 } : {} })), b = [...u];
  return d.length === p.length && b.push(o.id), new Ne([new La(b), new Ce([], m)], l("Wire jump mark"));
}
function Sf(n) {
  const t = /* @__PURE__ */ new Map(), e = Qt(n), s = (i) => {
    var a;
    const o = Rt(n, i);
    return ((a = e.find((r) => r.id === o)) == null ? void 0 : a.name) || o;
  };
  for (const i of n.blocks) {
    if (!xs(i.type)) continue;
    const o = Ia(n, i.id), a = Pe(i.type), r = a ? "→" : "←", c = (h) => Rt(n, h) === Rt(n, i);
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
function _f(n, t, e) {
  const s = Qt(n);
  return Ia(n, t).map((i) => {
    var a;
    const o = Rt(n, i);
    return { label: `${((a = s.find((r) => r.id === o)) == null ? void 0 : a.name) || o} / ${i.id}`, plan_id: n.id, sheet: o, block_id: i.id, current: o === e };
  }).sort((i, o) => Number(o.current) - Number(i.current) || i.label.localeCompare(o.label, void 0, { numeric: !0 }));
}
function Of(n, t) {
  const e = /* @__PURE__ */ new Set();
  for (const s of t) for (const i of Ia(n, s)) e.add(i.id);
  return e;
}
function Ef(n) {
  let t = 0;
  for (const e of n) t = (t * 31 + e.charCodeAt(0)) % 360;
  return t;
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Tf = {}, Qs = $a(class extends wa {
  constructor() {
    super(...arguments), this.ot = Tf;
  }
  render(n, t) {
    return t();
  }
  update(n, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, i) => s === this.ot[i])) return Vo;
    } else if (this.ot === t) return Vo;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const tl = (n, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) s.set(n[i], i);
  return s;
}, Oo = $a(class extends wa {
  constructor(n) {
    if (super(n), n.type !== cp.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = pp(n), { values: o, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let d, h, p = 0, u = i.length - 1, m = 0, b = o.length - 1;
    for (; p <= u && m <= b; ) if (i[p] === null) p++;
    else if (i[u] === null) u--;
    else if (r[p] === a[m]) c[m] = Es(i[p], o[m]), p++, m++;
    else if (r[u] === a[b]) c[b] = Es(i[u], o[b]), u--, b--;
    else if (r[p] === a[b]) c[b] = Es(i[p], o[b]), Cn(n, c[b + 1], i[p]), p++, b--;
    else if (r[u] === a[m]) c[m] = Es(i[u], o[m]), Cn(n, i[p], i[u]), u--, m++;
    else if (d === void 0 && (d = tl(a, m, b), h = tl(r, p, u)), d.has(r[p])) if (d.has(r[u])) {
      const f = h.get(a[m]), x = f !== void 0 ? i[f] : null;
      if (x === null) {
        const g = Cn(n, i[p]);
        Es(g, o[m]), c[m] = g;
      } else c[m] = Es(x, o[m]), Cn(n, i[p], x), i[f] = null;
      m++;
    } else vo(i[u]), u--;
    else vo(i[p]), p++;
    for (; m <= b; ) {
      const f = Cn(n, c[b + 1]);
      Es(f, o[m]), c[m++] = f;
    }
    for (; p <= u; ) {
      const f = i[p++];
      f !== null && vo(f);
    }
    return this.ut = a, Ec(n, c), Vo;
  }
});
function xd(n, t, e, s, i = 1, o = oo(n)) {
  if (!o) return "";
  const a = t - us * i / 2, r = e - hn * i / 2;
  return R`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? R`<path class="axes" d=${Ep} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? R`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function Af(n, t = 26) {
  if (!oo(n)) return "";
  const e = t * hn / us;
  return R`<svg width=${t} height=${e} viewBox="-1 -1 ${us + 2} ${hn + 2}" aria-hidden="true">
    ${xd(n, us / 2, hn / 2, "currentColor")}</svg>`;
}
function Ti(n, t) {
  if (n.x0 === n.x1) return null;
  let e = n.y0 + (t - n.x0) * (n.y1 - n.y0) / (n.x1 - n.x0);
  return n.clamp && (e = Math.min(Math.max(e, Math.min(n.y0, n.y1)), Math.max(n.y0, n.y1))), e;
}
function Cf(n, t) {
  let e = Math.min(n.x0, n.x1), s = Math.max(n.x0, n.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const i = s - e || Math.abs(e) || 1, o = e - i * 0.25, a = s + i * 0.25, r = [o, a, n.x0, n.x1].map((p) => Ti(n, p)).filter((p) => p !== null);
  let c = Math.min(...r, n.y0, n.y1), d = Math.max(...r, n.y0, n.y1);
  const h = d - c || Math.abs(c) || 1;
  return c -= h * 0.1, d += h * 0.1, { xmin: o, xmax: a, ymin: c, ymax: d };
}
function Gn(n, t, e = 5) {
  const s = (t - n) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [n];
  const i = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= s), a = [];
  for (let r = Math.ceil(n / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const Vi = 2, Xn = 20;
function Ra(n) {
  return n.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function $d(n) {
  return n.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function cs(n) {
  return Ht(n);
}
function Ps(n) {
  const t = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    cs(r.x) === null ? t.set(c, "x") : cs(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  n.forEach((r, c) => {
    const d = cs(r.x);
    d === null || t.has(c) || (e.has(d) ? (t.set(c, "dup"), t.has(e.get(d)) || t.set(e.get(d), "dup")) : e.set(d, c));
  });
  let s = null;
  n.length < Vi ? s = l("At least {n} points", { n: Vi }) : n.length > Xn ? s = l("At most {n} points", { n: Xn }) : [...t.values()].some((r) => r === "x" || r === "y") ? s = l("Not a number") : t.size && (s = l("Each x value only once"));
  const i = n.map((r) => ({ x: cs(r.x) ?? NaN, y: cs(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: s ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: s, unsorted: o };
}
function Ls(n) {
  const t = (e) => cs(e.x) ?? 1 / 0;
  return n.map((e, s) => ({ r: e, i: s })).sort((e, s) => t(e.r) - t(s.r) || e.i - s.i).map((e) => e.r);
}
function wd(n, t) {
  const e = Ra(n), s = Ps(e);
  if (s.error) return { ok: !1, error: s.error };
  const i = s.unsorted ? $d(Ls(e)) : n.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function Jn(n, t, e = !1) {
  const s = n.length;
  if (!e && t <= n[0].x) return n[0].y;
  if (!e && t >= n[s - 1].x) return n[s - 1].y;
  let i = 1;
  for (; i < s - 1 && t > n[i].x; ) i++;
  const o = n[i - 1], a = n[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function el(n, t = !1, e) {
  let s = Math.min(...n.map((u) => u.x)), i = Math.max(...n.map((u) => u.x));
  e !== void 0 && Number.isFinite(e) && (s = Math.min(s, e), i = Math.max(i, e));
  const o = i - s || Math.abs(s) || 1, a = s - o * 0.08, r = i + o * 0.08, c = [...n.map((u) => u.y), Jn(n, a, t), Jn(n, r, t)];
  let d = Math.min(...c), h = Math.max(...c);
  const p = h - d || Math.abs(d) || 1;
  return d -= p * 0.1, h += p * 0.1, { xmin: a, xmax: r, ymin: d, ymax: h };
}
function sl(n, t, e) {
  const s = Gn(n, t, e);
  return s.length > 1 ? s[1] - s[0] : Math.abs(t - n) / e || 1;
}
function Nf(n, t, e) {
  return {
    x: t.left + (e.x - n.xmin) / (n.xmax - n.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - n.ymin) / (n.ymax - n.ymin)) * (t.h - t.top - t.bottom)
  };
}
function nl(n, t, e, s) {
  return {
    x: n.xmin + (e - t.left) / (t.w - t.left - t.right) * (n.xmax - n.xmin),
    y: n.ymin + (1 - (s - t.top) / (t.h - t.top - t.bottom)) * (n.ymax - n.ymin)
  };
}
function pi(n) {
  return { x: sl(n.xmin, n.xmax, 6) / 5, y: sl(n.ymin, n.ymax, 5) / 5 };
}
function hs(n, t) {
  if (!(t > 0)) return n;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(n / t) * t).toFixed(Math.min(e, 10)));
}
function il(n, t, e, s, i) {
  var h, p;
  const o = i ? s.x : s.x / 100, a = i ? s.y : s.y / 100;
  let r = hs(e.x, o);
  const c = (h = n[t - 1]) == null ? void 0 : h.x, d = (p = n[t + 1]) == null ? void 0 : p.x;
  return c !== void 0 && r <= c && (r = hs(c + o, o)), d !== void 0 && r >= d && (r = hs(d - o, o)), (c !== void 0 && r <= c || d !== void 0 && r >= d) && (r = n[t].x), { x: r, y: hs(e.y, a) };
}
function ol(n, t, e) {
  return n.map((s, i) => i === t ? { x: bt(e.x), y: bt(e.y) } : s);
}
function Pf(n, t = { x: 1, y: 1 }) {
  if (n.length >= Xn) return null;
  const s = Ps(n).points;
  if (!s) {
    const r = n.map((d) => cs(d.x)).filter((d) => d !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...n, { x: bt(c), y: n.length && n[n.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < s.length; r++) s[r].x - s[r - 1].x > s[i].x - s[i - 1].x && (i = r);
  const o = hs((s[i].x + s[i - 1].x) / 2, t.x / 100), a = hs(Jn(s, o), t.y / 100);
  return Ls([...n, { x: bt(o), y: bt(a) }]);
}
function Lf(n, t) {
  return n.length >= Xn || n.some((e) => cs(e.x) === t.x) ? null : Ls([...n, { x: bt(t.x), y: bt(t.y) }]);
}
function al(n, t) {
  return n.length <= Vi ? n : n.filter((e, s) => s !== t);
}
function If(n) {
  const t = Ps(Ra(n)).points;
  if (!t) return null;
  const e = t[0].x, s = t[t.length - 1].x, i = t.map((h) => h.y), o = Math.min(...i), a = Math.max(...i), r = (h) => 4 + (h - e) / (s - e) * 18, c = (h) => a === o ? 8 : 13 - (h - o) / (a - o) * 10, d = (h) => Math.round(h * 10) / 10;
  return t.map((h, p) => `${p ? "L" : "M"}${d(r(h.x))} ${d(c(h.y))}`).join("");
}
const kd = "COLOR", Yn = "RGBWW", Da = ["R", "G", "B"], Rf = { R: "RO", G: "GO", B: "BO" }, Df = 255, jf = [207, 227, 255], zf = [255, 217, 160];
function Bf(n) {
  const [t, e, s, i, o, a] = n, r = [t, e, s].map((c, d) => Math.min(255, c + i * jf[d] / 255 + o * zf[d] / 255) * (a / 100));
  return Zn(r);
}
const ss = {
  type: kd,
  channels: Da,
  outputs: Rf,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (n) => Zn(n),
  label: (n) => Zn(n)
}, Ff = {
  type: Yn,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: Bf,
  label: (n) => `${n[5]} %`
}, Uf = { [kd]: ss, [Yn]: Ff };
function ms(n) {
  return Uf[n];
}
function Hf(n) {
  return Bs(n, 255);
}
function Bs(n, t) {
  return typeof n != "number" || Number.isNaN(n) ? null : Math.round(Math.min(t, Math.max(0, n)));
}
function ei(n, t = ss) {
  return t.max[n] ?? 255;
}
function Zn(n) {
  return `#${n.map((t) => (Hf(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function ja(n) {
  let t = n.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function Wf(n, t, e = /* @__PURE__ */ new Set(), s = ss) {
  return s.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in n.params ? n.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? s.defaults[i];
    return Bs(o, ei(i, s));
  });
}
function Vf(n, t = ss) {
  return t.channels.map((e) => Bs(n(t.outputs[e]), ei(e, t)));
}
function Md(n, t) {
  return n.length === t.channels.length && n.every((e) => e !== null);
}
function ro(n, t = ss) {
  return Md(n, t) ? t.swatch(n) : null;
}
function za(n, t = ss) {
  return Md(n, t) ? t.label(n) : null;
}
function Sd(n) {
  const t = n.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? Zn(t) : null;
}
function _d(n) {
  const t = ja(n);
  if (!t) return "#000";
  const [e, s, i] = t;
  return 0.299 * e + 0.587 * s + 0.114 * i > 150 ? "#000" : "#fff";
}
function Od(n) {
  const { h: t } = Vt(n), e = ka(n), s = Math.round(us * e.scale), i = Math.min(s, t - fe - 12);
  return { x: Math.round(e.x - s / 2), y: Math.round(e.y - i / 2), w: s, h: i };
}
function qf(n, t = Df, e = 255) {
  const s = typeof n == "string" ? n.trim() : "";
  if (!s) return Bs(t, e);
  const i = Ht(s);
  return i === null ? null : Bs(i, e);
}
function Kf(n, t, e = {}, s = {}, i = ss) {
  return i.channels.map((o) => {
    const a = ei(o, i);
    if (t.has(o)) return Bs(e[o], a);
    const r = s[o];
    return qf(n[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function Ba(n, t, e, s, i = ss) {
  if (t.has(e)) return n;
  const o = Bs(s, ei(e, i));
  return o === null ? n : { ...n, [e]: String(o) };
}
function Gf(n, t, e, s, i = ss) {
  if (t.has(e)) return n;
  const o = Ht(s);
  return o === null ? { ...n, [e]: s } : Ba(n, t, e, o, i);
}
function rl(n, t, e) {
  const s = ja(e);
  if (!s) return null;
  let i = n;
  return Da.forEach((o, a) => i = Ba(i, t, o, s[a])), i;
}
const Yt = 8, Fs = 3.5;
function Xf(n, t) {
  const e = If(String(n.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function Ed(n) {
  return `M0 ${fe}V${Yt}a${Yt} ${Yt} 0 0 1 ${Yt} -${Yt}H${n - Yt}a${Yt} ${Yt} 0 0 1 ${Yt} ${Yt}V${fe}Z`;
}
function Jf(n, t, e) {
  const s = e - Lc + 2, i = (o, a, r, c) => R`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${s})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return R`${t < n.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: n.max })) : ""}${t > n.min ? i(t < n.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Td(n, t, e, s = !1, i = 0, o = 0, a = t) {
  const r = i + n.x, c = o + n.y;
  return R`<g class="swatch ${t ? "" : s ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${n.w} height=${n.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? R`<text x=${r + n.w / 2} y=${c + n.h - 4} style="fill:${_d(t)}">${a ?? t}</text>` : s ? R`<path d="M${r + 4} ${c + 4}L${r + n.w - 4} ${c + n.h - 4}M${r + n.w - 4} ${c + 4}L${r + 4} ${c + n.h - 4}"></path>` : R`<text class="q" x=${r + n.w / 2} y=${c + n.h / 2 + 4}>?</text>`}
  </g>`;
}
function Yf(n, t) {
  return t.type !== Yn ? l("Color {hex}", { hex: ro(n, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: Sd(n) ?? "",
    cw: n[3] ?? "",
    ww: n[4] ?? "",
    bri: n[5] ?? ""
  });
}
function Zf(n, t, e, s) {
  const i = new Set(s.channels.filter((c) => !e.has(c))), o = Wf(n, t, i, s), a = ro(o, s), r = a ? Yf(o, s) : l("Color from wired inputs (shown online)");
  return Td(Od(t), a, r, !1, 0, 0, za(o, s));
}
function Qf(n, t) {
  const { w: e, h: s } = Fc(n.params, n.comment), i = Rc(n.params), o = n.comment ? zc(n.comment, e, i) : [l("Note – double-click to edit")], a = Dc(i), r = jc(i);
  return R`
    <g class="block note ${t ? "selected" : ""} ${n.comment ? "" : "empty-note"}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      ${t ? R`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, d) => R`<tspan x="10" y=${r + d * a}>${c}</tspan>`)}</text>
    </g>`;
}
function Ad(n, t, e) {
  const { w: s, h: i } = e ?? pn(n.params), o = (n.comment ?? "").split(/\r?\n/)[0].trim();
  return R`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${n.id} data-type=${St}
       transform="translate(${n.x} ${n.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${Ic} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Cd(n.id, 10, 10, !1)}
      ${t ? R`<g class="frame-grip" data-frameresize=${n.id}><title>${l("Drag: resize")}</title>
            <rect x=${s - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${i - 2} L${s - 2} ${i - 10} M${s - 5} ${i - 2} L${s - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function Cd(n, t, e, s) {
  return R`<g class="collapse-btn" data-collapse=${n} transform="translate(${t} ${e})">
    <title>${s ? l("Expand area") : l("Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function tm(n, t, e) {
  const s = t.box, { w: i, h: o } = s, a = t.symbol || l("Area"), r = (c) => {
    var u;
    const d = (c.dir === "in" ? t.inputs : t.outputs)[c.name], h = ((u = s.labels) == null ? void 0 : u[c.name]) ?? c.name, p = c.dir === "out";
    return R`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${h} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Fs}></circle>
        <text x=${p ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${p ? "end" : "start"}>${h}</text>
      </g>`;
  };
  return R`
    <g class="block area ${e ? "selected" : ""}" data-id=${n.id} data-type=${St} transform="translate(${n.x} ${n.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${s.area ? R`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? R`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${Yt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${Yt}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${Yt}></rect>
      <path class="header" d=${Ed(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${Cd(n.id, 2, 2, !0)}
      ${s.ports.map(r)}
    </g>`;
}
function em(n, t, e, s) {
  const { w: i, h: o } = Vt(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, d = a ? i - c - 4 : 4, h = `M${d} ${r - 9} L${d + c} ${r} L${d} ${r + 9} Z`, p = a ? `M0 ${r} H${d}` : `M${d + c} ${r} H${i}`, u = `M${d} ${r - 11} V${r + 11}`, [m, b] = Object.entries(a ? t.inputs : t.outputs)[0], f = a ? 0 : i, x = String(n.params.name ?? "") || "?";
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
      <g class="port ${a ? "in" : "out"} ${b}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${b})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${Fs}></circle>
      </g>
    </g>`;
}
function sm(n, t, e, s) {
  const { w: i, h: o } = Vt(t, n.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = String(n.params.name ?? "").trim(), d = c ? `hsl(${Ef(c)} 55% 45%)` : t.color, h = 8, p = i - 8, u = 9, m = a ? `M${h} ${r - u} H${p - 8} L${p} ${r} L${p - 8} ${r + u} H${h} Z` : `M${h} ${r - u} H${p} V${r + u} H${h} L${h + 8} ${r} Z`, b = a ? `M0 ${r} H${h}` : `M${p} ${r} H${i}`, [f, x] = Object.entries(a ? t.inputs : t.outputs)[0], g = a ? 0 : i, v = c.length > 9 ? `${c.slice(0, 8)}…` : c || "?";
  return R`
    <g class="block ref jump ${e ? "selected" : ""} ${s != null && s.hot ? "hot" : ""}" data-id=${n.id} transform="translate(${n.x} ${n.y})">
      <title>${t.title} (${n.type}) – ${n.id}: ${c || "?"}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e || s != null && s.hot ? R`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${b} style="stroke:${d}"></path>
      <path class="body ref-body jump-body" d=${m} style="stroke:${d};fill:${d}"></path>
      <text class="jump-name" x=${(h + p) / 2 + (a ? -3 : 3)} y=${r + 4} style="text-anchor:middle;fill:#fff;font-size:10px">${v}</text>
      ${s ? R`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${x}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${x})</title>
        <circle class="hit" cx=${g} cy=${r} r="8"></circle>
        <circle class="dot" cx=${g} cy=${r} r=${Fs}></circle>
      </g>
    </g>`;
}
function ll(n, t, e) {
  const s = Fs * 1.8;
  return e ? R`<rect class="dot" x=${n - s / 2} y=${t - s / 2} width=${s} height=${s} rx="1.5"></rect>` : R`<circle class="dot" cx=${n} cy=${t} r=${Fs}></circle>`;
}
function nm(n, t) {
  const e = Qh(n), s = e ? "#e65100" : "#5c6bc0";
  return R`<g class="central ${e ? "on" : ""}" transform="translate(${t - 9} -9)" data-central="1">
    <title>${l("Central control")}\n${Yh(n).join(`
`)}\n${l("Click: open the central block")}</title>
    <circle r="8" cx="0" cy="0" fill="#fff" stroke=${s} stroke-width="1.2"></circle>
    <path d="M0 3 V-2 M-3 -3 A4 4 0 0 1 3 -3 M-5 -5 A7 7 0 0 1 5 -5" fill="none" stroke=${s} stroke-width="1.3" stroke-linecap="round"></path>
    <circle r="1.3" cx="0" cy="-2" fill=${s}></circle>
  </g>`;
}
function cl(n, t, e, s = /* @__PURE__ */ new Set(), i, o) {
  var S;
  if (n.type === Xe) return Qf(n, e);
  if (n.type === St) return Ad(n, e);
  if ((t == null ? void 0 : t.category) === "ref") return em(n, t, e, i);
  if ((t == null ? void 0 : t.category) === "jump") return sm(n, t, e, i);
  if ((S = t == null ? void 0 : t.box) != null && S.collapsed) return tm(n, t, e);
  const { w: a, h: r } = Vt(t, n.params), c = (t == null ? void 0 : t.color) ?? "#9e9e9e", d = Object.entries(ce(t, n.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(n.neg ?? []), u = ud(n, t), m = fd(t), b = u ? m ? l("no action") : l("no entity") : Uc(n), f = m ? l("No action set yet – double-click to set one") : l("No entity chosen yet – double-click to pick one"), x = t ? `${t.title} (${n.type})
${t.desc}${u ? `
${f}` : ""}` : l("Unknown type {type}", { type: n.type }), g = (k) => fe + k * Pt + Pt / 2, v = Hc(n.comment), $ = r + (b ? 26 : 13);
  return R`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${u ? "noentity" : ""}" data-id=${n.id} data-type=${n.type}
       transform="translate(${n.x} ${n.y})">
      <title>${x}</title>
      ${e ? R`<rect class="halo" x="-4" y="-4" width=${a + 8} height=${r + 8} rx=${Yt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${a} height=${r} rx=${Yt}></rect>
      <rect class="body" width=${a} height=${r} rx=${Yt}></rect>
      <path class="header" d=${Ed(a)} fill=${c}></path>
      <text class="symbol" x=${a / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? n.type}</text>
      ${t && ms(n.type) ? Zf(n, t, s, ms(n.type)) : ""}
      ${t && !ms(n.type) ? (() => {
    const k = ka(t);
    return xd(n.type, k.x, k.y, c, k.scale, n.type === "INTERP" ? Xf(n, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${n.id}</text>
      ${o != null && o.length ? nm(o, a) : ""}
      ${t != null && t.variadic ? Jf(t.variadic, ji(t, n.params), r) : ""}
      ${b ? R`<text class="sub" x=${a / 2} y=${r + 13}>${b}</text>` : ""}
      ${v.length ? R`<text class="comment" x=${a / 2} y=${$}>${v.map(
    (k, _) => R`<tspan x=${a / 2} dy=${_ ? 12 : 0}>${k}</tspan>`
  )}</text>` : ""}
      ${Pa(n, t, s).map(
    (k) => R`<g class="const ${k.type} ${k.explicit ? "explicit" : ""}" data-const=${k.name}>
            <title>${l("Constant {name} = {value}", { name: Zt(t, k.name), value: k.full })}${k.explicit ? "" : ` (${l("default")})`}
${k.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${k.x} y=${k.y} width=${k.w} height=${k.h} rx="4"></rect>
            <text x=${k.x + k.w - 3} y=${k.y + 10.5} text-anchor="end">${k.text}</text>
          </g>`
  )}
      ${d.map(
    ([k, _], N) => {
      var w, P;
      return R`
          <g class="port in ${_} ${Rr(t, "in", k)} ${(w = t == null ? void 0 : t.stale) != null && w.includes(k) ? "stale" : ""}" data-port=${k} data-dir="in">
            <title>${(P = t == null ? void 0 : t.stale) != null && P.includes(k) ? `${k}: ${l("no longer in the block type – remove the wire")}` : `${Ar(t, k, ds(t, "in", k) ? l("DATA bundle") : _)}${_ === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(N)} r="8"></circle>
            ${p.has(k) ? R`<circle class="neg" cx=${-Fs - 1} cy=${g(N)} r=${Fs + 0.5}></circle>` : ll(0, g(N), ds(t, "in", k))}
            <text x="8" y=${g(N) + 3.5}>${Zt(t, k)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([k, _], N) => {
      var w, P;
      return R`
          <g class="port out ${_} ${Rr(t, "out", k)} ${(w = t == null ? void 0 : t.stale) != null && w.includes(k) ? "stale" : ""}" data-port=${k} data-dir="out">
            <title>${(P = t == null ? void 0 : t.stale) != null && P.includes(k) ? `${k}: ${l("no longer in the block type – remove the wire")}` : Ar(t, k, ds(t, "out", k) ? l("DATA bundle") : _)}</title>
            <circle class="hit" cx=${a} cy=${g(N)} r="8"></circle>
            ${ll(a, g(N), ds(t, "out", k))}
            <text x=${a - 8} y=${g(N) + 3.5} text-anchor="end">${Zt(t, k)}</text>
          </g>`;
    }
  )}
    </g>`;
}
class im {
  constructor() {
    this.last = null, this.paths = /* @__PURE__ */ new WeakMap();
  }
  of(t) {
    var r;
    if (((r = this.last) == null ? void 0 : r.layout) === t) return this.last.geo;
    const e = Yc(t.lines), s = t.lines.map((c, d) => ({ l: c, d: Qp(c.pts, e[d]), gap: tu(c.pts, e[d]) })).filter((c) => c.d), i = new Set(t.junctions.map((c) => `${c.x},${c.y}`)), a = { paths: t.lines.map((c, d) => {
      const h = `${JSON.stringify(e[d])}|${c.pts.filter((m) => i.has(`${m.x},${m.y}`)).map((m) => `${m.x},${m.y}`).join(";")}`, p = this.paths.get(c.pts);
      if (p && p.sig === h) return p.d;
      const u = Zc(c.pts, void 0, e[d], void 0, i);
      return this.paths.set(c.pts, { sig: h, d: u }), u;
    }), bridges: s, gap: s.map((c) => c.gap).join("") };
    return this.last = { layout: t, geo: a }, a;
  }
}
const om = 8;
function Nd(n, t, e) {
  var s;
  return (s = Object.entries(ce(n, t)).find(([, i]) => Na(e, i))) == null ? void 0 : s[0];
}
function am(n, t, e) {
  const s = e.trim().toLowerCase(), i = (o) => !s || o.type.toLowerCase().startsWith(s) || o.symbol.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return n.filter((o) => o.type !== Xe && o.type !== St && Nd(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, om).map((o) => o.e);
}
function rm(n, t, e, s, i, o) {
  const a = At({ ...n, x: 0, y: 0 }, t).find((h) => h.dir === "in" && h.name === e), r = Math.ceil((s.x + 3 * T) / T) * T;
  let c = s.y - a.y;
  const d = (h) => !o.some((p) => r < p.x + p.w + pt && p.x < r + i.w + pt && h < p.y + p.h + 2 * pt && p.y < h + i.h + 2 * pt);
  for (let h = 0; h < 50 && !d(c); h++) c += T;
  return { x: r, y: c };
}
const lm = 250, cm = 30;
class dm {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * cm : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > lm;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(s || i), dy: 0 } : (o && (this.mouse = hm(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -s, dy: -i });
  }
}
function hm(n) {
  if (n.deltaMode !== 0) return !0;
  if (n.deltaX !== 0) return !1;
  const t = n.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(n.deltaY) && Math.abs(n.deltaY) >= 50;
}
const ia = "BLINDS", Qn = 8, Pd = /^[A-Za-z][A-Za-z0-9]{0,19}$/, $s = (n) => n !== null && typeof n == "object" && !Array.isArray(n);
function qi(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = qs(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!$s(i)) return { ok: !1 };
    const o = {
      name: typeof i.name == "string" ? i.name : "",
      window: typeof i.window == "number" ? i.window : 0,
      door: i.door === !0
    };
    $s(i.override) && Object.keys(i.override).length && (o.override = i.override), s.push(o);
  }
  return { ok: !0, rows: s };
}
function pm(n) {
  return n.map((t) => {
    const e = { name: t.name, window: t.window, door: t.door };
    return t.override && Object.keys(t.override).length && (e.override = t.override), e;
  });
}
function Ld(n) {
  if (!n.length) return [l("At least one blind is needed.")];
  const t = [];
  n.length > Qn && t.push(l("At most {n} blinds.", { n: Qn }));
  const e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    const o = i + 1;
    Pd.test(s.name) ? e.has(s.name) ? t.push(l("Blind {n}: the name {name} is used twice.", { n: o, name: s.name })) : e.add(s.name) : t.push(l("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n: o })), (!Number.isInteger(s.window) || s.window < 0) && t.push(l("Blind {n}: window must be a whole number from 0.", { n: o }));
  }), t;
}
function um(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  return n.forEach((s, i) => {
    (!Pd.test(s.name) || e.has(s.name)) && t.add(i), e.add(s.name);
  }), t;
}
function fm(n) {
  if (n.length >= Qn) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "blind";
  for (let s = 2; t.has(e); s++) e = `blind${s}`;
  return [...n, { name: e, window: 1, door: !1 }];
}
function mm(n, t) {
  return n.length > 1 ? n.filter((e, s) => s !== t) : n;
}
function dl(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Pn(n, t, e) {
  return n.map((s, i) => {
    if (i !== t) return s;
    const o = { ...s, ...e };
    return (!o.override || !Object.keys(o.override).length) && delete o.override, o;
  });
}
const ym = ["south_window", "roof_window", "patio_door", "awning"];
function Id(n) {
  return n ? ym.filter((t) => t in n.presets).map((t) => ({ name: t, title: n.texts.presets[t] ?? t })) : [];
}
function gm(n, t, e) {
  const s = t == null ? void 0 : t.presets[e];
  return s ? { ...n, override: { ...n.override ?? {}, ...s } } : n;
}
function hl(n, t) {
  var s;
  const e = n.override;
  return !e || !t ? "" : ((s = Id(t).find(({ name: i }) => Object.entries(t.presets[i]).every(([o, a]) => e[o] === a))) == null ? void 0 : s.name) ?? "";
}
function vm(n) {
  const t = n.trim();
  if (!t) return { ok: !0, value: void 0 };
  const e = qs(t);
  return e.ok && $s(e.value) ? { ok: !0, value: Object.keys(e.value).length ? e.value : void 0 } : { ok: !1 };
}
function bm(n) {
  const t = n.trim();
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const ti = 8, pl = 720;
function Rd(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = qs(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const s = [];
  for (const i of e.value) {
    if (!$s(i)) return { ok: !1 };
    s.push({
      name: typeof i.name == "string" ? i.name : "",
      max_h: typeof i.max_h == "number" ? i.max_h : 0,
      set: $s(i.set) ? i.set : {}
    });
  }
  return { ok: !0, rows: s };
}
function xm(n) {
  return n.map((t) => ({ name: t.name, max_h: t.max_h, set: t.set }));
}
function Dd(n, t, e) {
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
function jd(n, t) {
  const e = [];
  n.length > ti && e.push(l("At most {n} profiles.", { n: ti }));
  const s = /* @__PURE__ */ new Set();
  return n.forEach((i, o) => {
    const a = o + 1;
    !i.name.trim() || i.name.length > 30 ? e.push(l("Profile {n}: a name of 1 to 30 characters.", { n: a })) : s.has(i.name) ? e.push(l("Profile {n}: the name {name} is used twice.", { n: a, name: i.name })) : s.add(i.name), (!Number.isFinite(i.max_h) || i.max_h < 0 || i.max_h > pl) && e.push(l("Profile {n}: max_h from 0 to {max} hours (0 = unlimited).", { n: a, max: pl }));
    for (const [r, c] of Object.entries(i.set)) {
      const d = Dd(t, r, c);
      d && e.push(l("Profile {n}: {problem}", { n: a, problem: d }));
    }
  }), e;
}
function $m(n) {
  if (n.length >= ti) return n;
  const t = new Set(n.map((s) => s.name));
  let e = "profile1";
  for (let s = 2; t.has(e); s++) e = `profile${s}`;
  return [...n, { name: e, max_h: 0, set: {} }];
}
function wm(n, t) {
  return n.filter((e, s) => s !== t);
}
function ul(n, t, e) {
  const s = t + e;
  if (t < 0 || t >= n.length || s < 0 || s >= n.length) return n;
  const i = [...n];
  return [i[t], i[s]] = [i[s], i[t]], i;
}
function Ln(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
function km(n, t) {
  var o;
  const s = Object.keys((t == null ? void 0 : t.fields) ?? {}).find((a) => !(a in n.set)) ?? "";
  if (!s) return n;
  const i = (o = t == null ? void 0 : t.fields[s]) == null ? void 0 : o.default;
  return { ...n, set: { ...n.set, [s]: i ?? 0 } };
}
function Mm(n, t) {
  const e = { ...n.set };
  return delete e[t], { ...n, set: e };
}
function Sm(n, t, e) {
  const s = e.key ?? t;
  if (s !== t && s in n.set) return n;
  const i = {};
  for (const [o, a] of Object.entries(n.set))
    o === t ? i[s] = e.value !== void 0 ? e.value : a : i[o] = a;
  return { ...n, set: i };
}
function _m(n, t, e) {
  var a;
  const s = n == null ? void 0 : n.fields[t], i = e.trim();
  if ((a = s == null ? void 0 : s.options) != null && a.length || typeof (s == null ? void 0 : s.default) == "string") return { ok: !0, value: e };
  if (i === "true" || i === "false") return { ok: !0, value: i === "true" };
  if (i === "null" || i === "") return { ok: !0, value: null };
  const o = Number(i);
  return Number.isFinite(o) ? { ok: !0, value: o } : { ok: !1 };
}
const Ki = [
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
function zd(n) {
  const t = n.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = qs(t);
  if (!e.ok || !$s(e.value)) return { ok: !1 };
  const s = [];
  for (const [i, o] of Object.entries(e.value)) {
    if (typeof o != "string") return { ok: !1 };
    s.push({ key: i, value: o });
  }
  return { ok: !0, rows: s };
}
function Om(n) {
  return Object.fromEntries(n.map((t) => [t.key, t.value]));
}
function Bd(n) {
  const t = [], e = /* @__PURE__ */ new Set();
  for (const s of n)
    Ki.includes(s.key) ? e.has(s.key) && t.push(l("The text key {key} is used twice.", { key: s.key })) : t.push(l("Unknown text key {key}.", { key: s.key || "?" })), e.add(s.key);
  return t;
}
function Em(n) {
  const t = new Set(n.map((e) => e.key));
  return [...n, { key: Ki.find((e) => !t.has(e)) ?? "", value: "" }];
}
function Tm(n, t) {
  return n.filter((e, s) => s !== t);
}
function fl(n, t, e) {
  return n.map((s, i) => i === t ? { ...s, ...e } : s);
}
const ml = 64;
function Am(n, t) {
  if (!$s(t)) return [];
  const e = [];
  if (Array.isArray(n))
    for (const i of n) $s(i) && typeof i.name == "string" && e.push(i.name);
  else e.push("blind");
  const s = [];
  for (const i of e) {
    const o = t[`why_${i}`];
    typeof o == "string" && o && s.push({ name: i, why: o });
  }
  return s;
}
function Cm(n, t) {
  const e = t ? `${n.name}: ${n.why}` : n.why;
  return e.length > ml ? `${e.slice(0, ml - 1)}…` : e;
}
const fn = (n, t) => `${n}.${t}`;
function Fn(n) {
  const t = Math.max(0, Math.ceil(n));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${i}` : `${s}:${i}`;
}
class lo {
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
    return this.values.get(fn(t, e));
  }
  forced(t, e) {
    return this.forces.has(fn(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(fn(t, e)) && !this.forced(t, e);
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
function Is(n, t) {
  if (n == null) return "?";
  if (typeof n == "boolean") return n ? "1" : "0";
  if (typeof n == "number") {
    if (!Number.isFinite(n) || t === "INT" || Number.isInteger(n)) return String(n);
    const e = Math.abs(n), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(n.toFixed(s)));
  }
  return Fd(typeof n == "string" ? `"${n}"` : JSON.stringify(n), Nm);
}
const Nm = 24;
function Fd(n, t) {
  return n.length > t ? `${n.slice(0, t - 1)}…` : n;
}
function ui(n) {
  return n === !0 ? "on" : n === !1 ? "off" : "";
}
function yl(n, t) {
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
function Pm(n, t) {
  const e = typeof n == "boolean" ? Number(n) : typeof n == "number" ? n : Number(n);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Lm(n, t, e = []) {
  const s = `${t}/`, i = new lo(), o = (r, c) => {
    for (const [d, h] of r) d.startsWith(s) && c.set(d.slice(s.length), h);
  };
  o(n.values, i.values), o(n.blocks, i.blocks), o(n.forces, i.forces), o(n.hands, i.hands), o(n.timers, i.timers), o(n.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const h of r.outputs)
      for (const p of [i.values, i.forces, i.hands]) {
        const u = p.get(fn(`${r.id}/${h}`, "OUT"));
        u !== void 0 && !p.has(fn(r.id, h)) && p.set(fn(r.id, h), u);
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
const Im = {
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
function ht(n, t = 18) {
  return R`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Im[n] ?? ""}></path></svg>`;
}
const gl = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], Ud = [5, 20, 60, 180], Rm = 20;
function Dm(n) {
  const t = Number(n);
  return Ud.includes(t) ? t : Rm;
}
function jm(n, t) {
  let e = 0, s = n.length - 1, i = -1;
  for (; e <= s; ) {
    const o = e + s >> 1;
    n[o][0] <= t ? (i = o, e = o + 1) : s = o - 1;
  }
  return i;
}
function zm(n, t) {
  if (!n) return;
  const e = jm(n, t);
  return e < 0 ? void 0 : n[e][1];
}
function vl(n, t) {
  const e = new lo();
  for (const [s, i] of Object.entries(n.series)) {
    const o = zm(i, t);
    o !== void 0 && e.values.set(s, o);
  }
  for (const [s, i] of Object.entries(n.status)) e.blocks.set(s, i);
  return e.status = n.error && n.error_t !== null && t >= n.error_t ? "error" : "running", e.error = e.status === "error" ? n.error : null, e.version = Math.round(t), e;
}
function Hd(n) {
  return !!(n != null && n.length) && n.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Bm(n) {
  return !!(n != null && n.some(([, t]) => typeof t == "boolean")) && n.every(([, t]) => t === null || typeof t == "boolean");
}
const Fa = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, Fm = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, Um = 6;
function Hm(n, t) {
  const e = [];
  for (const s of n.blocks)
    if (Fa.test(s.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${s.id}.`) && e.push(i);
  for (const s of n.blocks) Fm.test(s.type) && e.push(`${s.id}.IN`);
  return e.filter((s) => Hd(t.series[s])).slice(0, Um);
}
function Wm(n, t, e, s) {
  if (s === "in") {
    const i = n.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function Vm(n, t) {
  return n.includes(t) ? n.filter((e) => e !== t) : [...n, t];
}
function qm(n, t) {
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
  return { x: s, ys: i, bool: t.map((o) => Bm(n.series[o])) };
}
function Km(n, t, e) {
  const s = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? n.map((a) => o.format(s(a))) : n.map((a, r) => {
    const c = s(a), d = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || d ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function Gm(n, t) {
  var e, s;
  return ((e = n.write_counts) == null ? void 0 : e[t]) ?? ((s = n.writes[t]) == null ? void 0 : s.length) ?? 0;
}
const Xm = ["constant", "step", "ramp", "sine", "pulse"], Jm = ["constant", "step", "pulse"], Wd = 86400, mn = 31 * Wd, Eo = 1e-6, Us = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: Wd, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Ua = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function Ym(n) {
  return Ua.has(n) ? "" : n === "phase" ? "°" : "s";
}
function Vd(n) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[n] ?? n;
}
function Zm(n) {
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
function co(n) {
  return n === "BOOL" ? Jm : n === "REAL" || n === "INT" ? Xm : [];
}
function Qm(n, t, e) {
  const s = { kind: n };
  for (const [i, o] of Object.entries(Us[n])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? s[i] = a : s[i] = t === "BOOL" && Ua.has(i) ? o !== 0 : o;
  }
  return s;
}
function ty(n, t) {
  var s;
  const e = [];
  for (const i of n.blocks) {
    if (!Fa.test(i.type)) continue;
    const o = (s = t.get(i.type)) == null ? void 0 : s.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !co(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function oa(n) {
  var t;
  return ((t = n.sim) == null ? void 0 : t.signals) ?? {};
}
const Ha = (n, t) => {
  var s;
  const e = n[t] ?? ((s = Us[n.kind]) == null ? void 0 : s[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function ey(n, t, e = "REAL") {
  const s = (o) => Ha(n, o);
  let i;
  switch (n.kind) {
    case "step":
      i = t >= s("at") - Eo ? s("to") : s("from");
      break;
    case "ramp": {
      const o = s("start"), a = s("duration");
      a <= 0 ? i = t >= o - Eo ? s("to") : s("from") : t <= o ? i = s("from") : t >= o + a ? i = s("to") : i = s("from") + (s("to") - s("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = s("offset") + s("amplitude") * Math.sin(2 * Math.PI * t / s("period") + s("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = s("period");
      i = ((t + Eo) % o + o) % o < s("width") ? s("high") : s("low");
      break;
    }
    default:
      i = s("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function sy(n, t, e, s = 120) {
  const i = [];
  for (let o = 0; o <= s; o++) {
    const a = e * o / s, r = ey(n, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function To(n) {
  const t = (s) => Ha(n, s);
  let e = 3600;
  return n.kind === "sine" || n.kind === "pulse" ? e = 2 * t("period") : n.kind === "step" ? e = 2 * Math.max(t("at"), 1) : n.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(mn, Math.max(60, e || 3600));
}
function ny(n, t, e) {
  if (!n.length) return "";
  const s = n.map((p) => p[0]), i = n.map((p) => p[1]), o = Math.min(...s), a = Math.max(...s) - o || 1, r = Math.min(...i), c = Math.max(...i), d = 2, h = (p) => c === r ? e / 2 : d + (c - p) / (c - r) * (e - 2 * d);
  return n.map((p, u) => `${u ? "L" : "M"}${((p[0] - o) / a * t).toFixed(1)},${h(p[1]).toFixed(1)}`).join("");
}
function qd(n, t, e) {
  const s = { kind: n }, i = {};
  for (const o of Object.keys(Us[n])) {
    const a = e[o];
    if (typeof a == "boolean") {
      s[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Ht(a ?? "");
    r === null ? i[o] = l("A number is needed") : s[o] = r;
  }
  return { spec: s, errors: { ...iy(s, t), ...i } };
}
function iy(n, t) {
  const e = {};
  co(t).includes(n.kind) || (e.kind = l("Not available for this input"));
  const s = (i) => Ha(n, i);
  (n.kind === "sine" || n.kind === "pulse") && (s("period") >= 2 && s("period") <= mn || (e.period = l("Between 2 s and 31 days"))), n.kind === "pulse" && !(s("width") >= 0 && s("width") <= s("period")) && (e.width = l("Between 0 and the period")), n.kind === "ramp" && !(s("duration") >= 0 && s("duration") <= mn) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in Us[n.kind] && !(Math.abs(s(i)) <= mn) && (e[i] = l("At most 31 days"));
  return e;
}
function Kd(n) {
  const t = {};
  for (const e of Object.keys(Us[n.kind])) {
    const s = n[e] ?? Us[n.kind][e];
    t[e] = typeof s == "boolean" ? s : String(s);
  }
  return t;
}
function oy(n) {
  const t = (e) => {
    var s;
    return String(n[e] ?? ((s = Us[n.kind]) == null ? void 0 : s[e]) ?? "");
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
function ay(n, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(n), ...Object.keys(t)]))
    JSON.stringify(n[s] ?? null) !== JSON.stringify(t[s] ?? null) && (e[s] = t[s] ?? null);
  return e;
}
class ry {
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
function bl(n) {
  return n.startsWith("signal:") ? l("test signal ({kind})", { kind: Vd(n.slice(7)) }) : n.startsWith("ref:") ? l("replayed from plan {id}", { id: n.slice(4) }) : n === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : n === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : n;
}
function Ao(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function ly(n) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(n)) return null;
  const t = new Date(n).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function cy(n, t) {
  return n === null ? l("Choose a date and time") : n >= t ? l("The start must be in the past") : n < t - mn ? l("The start can be at most 31 days back") : "";
}
function dy(n, t) {
  const e = {};
  for (const s of n) {
    const i = t[s.id];
    e[s.id] = i && co(s.type).includes(i.kind) ? { kind: i.kind, raw: Kd(i) } : { kind: "", raw: {} };
  }
  return e;
}
function hy(n, t, e) {
  if (!t) return { kind: "", raw: {} };
  const s = { kind: t };
  for (const [i, o] of Object.entries(n.raw)) {
    if (!Ua.has(i)) continue;
    const a = typeof o == "boolean" ? o : Ht(o);
    a !== null && (s[i] = a);
  }
  return { kind: t, raw: Kd(Qm(t, e, s)) };
}
function xl(n, t) {
  const e = {}, s = {};
  for (const i of n) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = qd(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (s[i.id] = a.errors);
  }
  return { signals: e, errors: s };
}
const py = [1, 10, 60, 600], uy = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function fy(n) {
  return n.target === null || n.target <= n.now ? "" : `+${js(n.target - n.now)}`;
}
function my(n) {
  return !n.done && (n.target ?? n.now) < n.t1;
}
function Wa(n) {
  return l("Block {block} failed at {time}: {text}", { block: n.block, time: ra(n.t), text: n.text });
}
function yy(n) {
  var s;
  const t = (s = n.block_errors) == null ? void 0 : s[0];
  if (!t) return null;
  const e = n.block_error_count ?? n.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${Wa(t)}`;
}
function gy(n) {
  const t = n.block_errors ?? 0;
  return !t || !n.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: Wa(n.last_block_error) };
}
const vy = 6e4;
function by(n, t) {
  return !!n && n.session !== "" && n.ended === null && t;
}
function xy(n) {
  const t = Object.entries(n.writes).map(([e, s]) => `${e}: ${s}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), n.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: n.fed_back ?? 0 })), n.write_back && n.write_back_from != null && n.now < n.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function Gi(n) {
  return !!n && Fa.test(n);
}
const $l = { YES: "yes", NO: "no", ALT: "alt" };
function $y(n, t, e, s) {
  return n === "ASK" && s === !0 && $l[e] ? { action: "answer", block_id: t, value: $l[e] } : Gi(n) && e === "OUT" && s !== null ? { action: "set_input", block_id: t, value: s } : s === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: s };
}
class aa {
  constructor() {
    this.live = new lo(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${js(this.info.now - this.info.t0)}` : "";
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
function js(n) {
  const t = Math.max(0, Math.floor(n)), e = Math.floor(t / 86400), s = t % 86400;
  if (!e) return Fn(s);
  const i = Math.floor(s / 3600), o = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), a = String(s % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function ra(n) {
  const t = new Date(n * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function wy(n) {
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
function ky(n, t) {
  return n.from === "now" && n.states === "live" && t ? "live" : "fresh";
}
function My(n, t) {
  if (n.from === "now") return { start: "now" };
  const e = ly(n.at), s = cy(e, t);
  return s ? { error: s } : { start: { at: e } };
}
const Sy = 1180, _y = 900, Oy = 600, Ey = 500;
function wl(n, t) {
  return { size: n <= Oy ? "phone" : n <= Sy ? "compact" : "full", short: t > 0 && t <= Ey, drawers: n <= _y };
}
function Ty(n) {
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
const Ay = 0.55;
function Cy(n, t) {
  return Math.min(n, t) < 600 ? Ay : 0;
}
function Ny(n, t) {
  if (!t) return 0;
  const e = Math.round(n - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Py(n, t, e) {
  return n === "1" ? !0 : n === "0" ? !1 : t && !e;
}
function Ly(n) {
  return n.live && !n.drill && !n.backtest && !n.revision && !n.locked;
}
const Iy = 10, Gd = 500, Ry = 400, Dy = 30, jy = 26, zy = 14;
function Xi(n, t, e = Iy) {
  return Math.hypot(t.x - n.x, t.y - n.y) > e;
}
function By(n, t, e, s) {
  const i = { x: (n.x + t.x) / 2, y: (n.y + t.y) / 2 }, o = { x: (e.x + s.x) / 2, y: (e.y + s.y) / 2 }, a = Math.hypot(t.x - n.x, t.y - n.y), r = Math.hypot(s.x - e.x, s.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class Fy {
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
    return this.pts.set(t, e), By(a, r, this.pts.get(i), this.pts.get(o));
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
class Uy {
  constructor() {
    this.last = null;
  }
  hit(t, e, s) {
    const i = this.last;
    return i && i.key === t && s - i.t < Ry && !Xi(i.p, e, Dy) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: s }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Hy(n, t, e) {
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
var Wy = Object.defineProperty, Ut = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Wy(t, e, i), i;
};
const Vy = () => {
  var n;
  return !!((n = window.matchMedia) != null && n.call(window, "(pointer: coarse)").matches);
}, la = "application/x-yaac-block", ca = "application/x-yaac-snippet", Za = class Za extends ye {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Fy(), this.press = null, this.dblTap = new Uy(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.hoverJump = "", this.onPointerDown = (t) => {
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? jy : zy;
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
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && te(((c = this.editor.model.block(s.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: s.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(s.id);
            return;
          }
          this.lastPortClick = { key: p, t: u };
          const m = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && Gi((d = this.editor.model.block(s.id)) == null ? void 0 : d.type)) {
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
        if (s.touch && !Xi(s.start, e)) return;
        s.moved = Xi(s.start, e, 3), s.moved && clearTimeout(s.timer);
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
      const e = this.targetOf(t), s = e.kind === "block" || e.kind === "port" || e.kind === "refjump" ? e.id : "", i = s && xs(((a = (o = this.editor) == null ? void 0 : o.model.block(s)) == null ? void 0 : a.type) ?? "") ? s : "";
      i !== this.hoverJump && (this.hoverJump = i);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new dm(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(la) || (s = t.dataTransfer) != null && s.types.includes(ca)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(ca);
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
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(la);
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
    }, this.wireGeo = new im();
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
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), Gd)), this.press = o;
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
    const a = o.kind === "block" && xs(((p = i.model.block(o.id)) == null ? void 0 : p.type) ?? ""), r = o.kind === "block" ? { kind: "block", selected: i.selection.has(o.id), jump: a, blinds: ((u = i.model.block(o.id)) == null ? void 0 : u.type) === "BLINDS" } : o.kind === "wire" ? { kind: "wire" } : o.kind === "port" ? { kind: "port", dir: o.dir, bool: o.dir === "out" || Fe(i.model, ...this.real(o), "in") === "BOOL" } : o.kind === "canvas" ? { kind: "canvas" } : null;
    if (!r) return !1;
    const c = Hy(r, i.selection.size, !!this.memo), d = Math.max(8, Math.min(e.x, this.clientWidth - 216)), h = Math.max(8, Math.min(e.y, this.clientHeight - c.length * 42 - 16));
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
    const s = this.editor, i = Xu(s.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        s.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      if (i.type === "TEXT" || i.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: bt(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = Ht(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && At(s, Q(e.model.catalog, s)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((h = s.neg) != null && h.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(Vy() ? 16 : 11, 10 * o)}px`;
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
    const e = (s = this.editor) == null ? void 0 : s.fit(t.width, t.height, this.fitWhole ? 0 : Cy(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, d;
    const s = this.editor.model.block(t), i = s && ((r = Q(this.editor.model.catalog, s)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((d = this.live) == null ? void 0 : d.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : Is(o, i);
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
      const { w: i } = Vt(Q(t.model.catalog, e), e.params), o = l("MANUAL");
      return R`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = yl(t.text, t.type);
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
    const c = am([...t.model.catalog.values()], a, this.qaText), d = Math.min(this.qaIndex, c.length - 1), h = (f) => {
      var x;
      f && (t.addAfter(f.type), t.quickAdd ? (x = this.renderRoot.querySelector(".quick-add input")) == null || x.focus() : this.focus());
    }, p = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), m = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), b = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return y`<div class="quick-add" style="left:${m}px;top:${b}px" @pointerdown=${(f) => f.stopPropagation()}>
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
              <b style="background:${f.color}">${md(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : y`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var u, m, b;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), i = s && At(s, Q(e.model.catalog, s)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), r = (m = s.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && Gi(s.type), d = c ? l("Set") : l("Force"), h = `${t.id}.${t.port} = ${Is((b = this.live) == null ? void 0 : b.value(t.id, t.port), t.type)}`, p = () => {
      const f = yl(t.text, t.type);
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
      const { w: r, h: c } = Vt(a, o.params), d = t.blockStatus(o.id), p = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : d === "invalid" || d === "error" ? d : "", u = t.errors.get(o.id), m = u ? Fd(oe(u), 60) : "", b = p === "forced" ? l("Output forced") : p === "invalid" ? l("Invalid: input or output without a valid value") : p === "error" ? u ? oe(u) : l("Error in block") : "";
      return R`<g class="live">
        ${p ? R`<rect class="bstat ${p}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${b}</title></rect>` : ""}
        ${u ? R`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${oe(u)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${o.type === ia ? this.renderBlindWhys(o, t, u ? 17 : 0) : ""}
        ${At(o, a).filter((f) => f.dir === "out").map((f) => {
        const x = a.outputs[f.name], g = t.value(o.id, f.name), v = t.forced(o.id, f.name), $ = t.hand(o.id, f.name), S = `${v ? "F " : $ ? "H " : ""}${Is(g, x)}`, k = S.length * 5.8 + 8, _ = `${x} ${x === "BOOL" ? ui(g) : ""} ${g == null ? "invalid" : ""} ${v ? "forced" : $ ? "hand" : ""}`;
        return R`<g class="live-val ${_}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${k} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${S}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, t, i) : ""}
        ${ms(o.type) ? this.renderColorLive(o, a, t, ms(o.type)) : ""}
        ${At(o, a).filter((f) => f.dir === "in").map((f) => {
        var w;
        const x = i.get(`${o.id}.${f.name}`);
        if (!x) return "";
        const g = a.inputs[f.name] ?? "REAL";
        let v = t.value(x[0], x[1]);
        g === "BOOL" && ((w = o.neg) != null && w.includes(f.name)) && typeof v == "boolean" && (v = !v);
        const $ = Is(v, g), S = $.length * 5.8 + 8, k = s.get(x[0]), _ = k && At(k, Q(e.model.catalog, k)).find((P) => P.dir === "out" && P.name === x[1]);
        if (_ && Math.abs(_.y - f.y) < 1 && f.x - _.x < S + 70) return "";
        const N = `in ${g} ${g === "BOOL" ? ui(v) : ""} ${v == null ? "invalid" : ""}`;
        return R`<g class="live-val ${N}" pointer-events="none">
            <rect x=${f.x - 6 - S} y=${f.y - 17} width=${S} height="13" rx="4"></rect>
            <text x=${f.x - 2 - S} y=${f.y - 7.5}>${$}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  renderBlindWhys(t, e, s) {
    const i = Am(t.params.blinds ?? [{ name: "blind" }], e.value(t.id, "status"));
    return R`${i.map((o, a) => {
      const r = Cm(o, i.length > 1), c = t.y - 17 - s - 15 * (i.length - 1 - a);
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
      const { w: r, h: c } = Vt(a, i.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, h = Fn(o.left), p = h.length * 5.8 + 20;
      return R`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: Fn(o.left), pt: Fn(o.pt) })}</title>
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
    const o = Vf((r) => s.value(t.id, r), i), a = ro(o, i);
    return R`<g class="color-live" pointer-events="none">
      ${Td(Od(e), a, "", !a, t.x, t.y, za(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, i) {
    const o = At(t, e).filter((b) => b.dir === "in" && /^IN\d+$/.test(b.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = Pm(r, o.length), d = o[c], h = ka(e), p = t.x + h.x - us * h.scale / 2, u = t.y + h.y - hn * h.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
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
    return c.sort((d, h) => Number(d.flow) - Number(h.flow)), R`${Oo(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: h, flow: p }) => {
        const u = i[h], m = e.wireSelection.has(d.key), b = !!d.wire.delay, f = s && d.type === "BOOL" ? ui(s.value(d.wire.from[0], d.wire.from[1])) : "", x = this.staleWire(d.wire) ? "stale" : "";
        return R`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${m ? "selected" : ""} ${p ? "flow" : ""} ${b ? "delay" : ""} ${f} ${x}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${b ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${a}></path>${o.map(({ l: d, d: h }) => {
      const p = s && d.type === "BOOL" ? ui(s.value(d.wire.from[0], d.wire.from[1])) : "", u = e.wireSelection.has(d.key);
      return R`<g class="wire-g ${d.type ?? ""} ${d.bundle ? "bundle" : ""} ${u ? "selected" : ""} ${r(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${p}" data-bridge=${d.key}><path class="wire bridge" d=${h}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (d) => R`<g class="junction ${d.type ?? ""} ${d.bundle ? "bundle" : ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? Vc(t.a, t.b) : [t.a, t.b];
    return R`
      <g class="targets">
        ${t.targets.map(
      (i) => R`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${Zc(s)}></path>`;
  }
  render() {
    var f, x;
    const t = this.editor;
    if (!t) return y``;
    const e = this.pinchFrom ?? t.viewport, s = t.dragOffset, i = t.marquee, o = pt * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), d = t.layout(), h = t.wirePreview, p = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), u = new Map(Nc(t.refs, t.model.plan)), m = Of(t.model.plan, [...t.selection.list(), this.hoverJump]);
    for (const [g, v] of Sf(t.model.plan)) u.set(g, { label: v.label, ok: v.ok, hot: m.has(g) });
    const b = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(ce(Q(t.model.catalog, g), g.params)).filter((v) => !p.has(`${g.id}.${v}`) && !this.fed.has(`${g.id}.${v}`)));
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
            ${Qs([t.model, t.model.version, r, t.sheet, (f = t.frameResize) == null ? void 0 : f.w, (x = t.frameResize) == null ? void 0 : x.h], () => {
      const g = t.frameResize;
      return Oo(
        t.shownBlocks.filter((v) => v.type === St),
        (v) => v.id,
        (v) => Ad(v, t.selection.has(v.id), g && g.id === v.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Qs([d, c, r, this.live, this.liveVersion], () => this.renderWires(d))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${Qs(
      [t.model, t.model.version, r, t.sheet, t.serverRefs, t.centralLinks, this.hoverJump],
      () => Oo(
        t.shownBlocks.filter((g) => g.type !== St),
        (g) => g.id,
        (g) => cl(g, t.entryOf(g), t.selection.has(g.id), b(g), u.get(g.id), t.centralLinks[g.id])
      )
    )}
          </g>
          ${Qs([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Qs([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Qs([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? R`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => s.ids.has(g.id)).map((g) => cl(g, t.entryOf(g), !0, b(g)))}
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
Za.styles = Bt`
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
let Dt = Za;
Ut([
  U({ attribute: !1 })
], Dt.prototype, "editor");
Ut([
  U({ attribute: !1 })
], Dt.prototype, "live");
Ut([
  U({ type: Number })
], Dt.prototype, "liveVersion");
Ut([
  U({ type: Boolean })
], Dt.prototype, "readonly");
Ut([
  U({ type: Boolean })
], Dt.prototype, "pick");
Ut([
  U({ type: Boolean })
], Dt.prototype, "sim");
Ut([
  U({ attribute: !1 })
], Dt.prototype, "fed");
Ut([
  U({ type: Boolean })
], Dt.prototype, "locked");
Ut([
  U({ type: Boolean })
], Dt.prototype, "movable");
Ut([
  D()
], Dt.prototype, "qaText");
Ut([
  D()
], Dt.prototype, "qaIndex");
Ut([
  D()
], Dt.prototype, "forceEdit");
Ut([
  D()
], Dt.prototype, "menu");
Ut([
  D()
], Dt.prototype, "tip");
Ut([
  D()
], Dt.prototype, "marqueeNext");
Ut([
  D()
], Dt.prototype, "constEdit");
Ut([
  D()
], Dt.prototype, "timerTick");
Ut([
  D()
], Dt.prototype, "hoverJump");
zt("yaac-canvas", Dt);
const qy = "/yaac_doc";
function Un(n) {
  return !te(n);
}
function Xd(n, t = qo()) {
  return Un(n) ? `${qy}/${t}/${encodeURIComponent(n)}` : null;
}
function Jd(n, t = (e, s, i) => window.open(e, s, i)) {
  const e = Xd(n);
  return e ? (t(e, "_blank", "noopener"), !0) : !1;
}
var Ky = Object.defineProperty, kn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ky(t, e, i), i;
};
const da = {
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
function Gy(n, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const i of Object.keys(da)) s.set(i, []);
  for (const i of n) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(da[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (s.has(i.category) || s.set(i.category, []), s.get(i.category).push(i));
  }
  return [...s].filter(([, i]) => i.length);
}
const Xy = ["math_adv", "templates"];
function Jy(n, t) {
  const e = t.trim().toLowerCase(), s = n.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: s.filter((o) => o.builtin).sort(i), own: s.filter((o) => !o.builtin) };
}
function Co(n, t, e) {
  return !e.trim() && t.has(n);
}
const Qa = class Qa extends ye {
  constructor() {
    super(...arguments), this.collapsed = new Set(Xy), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
      e.dataTransfer.setData(ca, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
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
    const t = Gy(this.catalog, this.filter), { templates: e, own: s } = Jy(this.snippets, this.filter), i = Co("templates", this.collapsed, this.filter);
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
              <span class="caret ${Co(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(da[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(Co(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => y`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${te(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => te(r.type) && this.emit("yaac-type-open", { id: r.type.slice(Ss.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(la, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${oo(r.type) ? Af(r.type) : md(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                  ${Un(r.type) ? y`<button class="doc" title=${l("Documentation of this block (opens a new tab)")} aria-label=${l("Documentation of this block (opens a new tab)")}
                        draggable="false" @click=${(c) => {
          c.stopPropagation(), Jd(r.type);
        }}>?</button>` : ""}
                </div>`
      )}`
    )}
      </div>`;
  }
};
Qa.styles = Bt`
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
let Je = Qa;
kn([
  D()
], Je.prototype, "collapsed");
kn([
  U({ attribute: !1 })
], Je.prototype, "catalog");
kn([
  U({ attribute: !1 })
], Je.prototype, "snippets");
kn([
  D()
], Je.prototype, "filter");
kn([
  U({ type: Boolean, reflect: !0 })
], Je.prototype, "closed");
kn([
  U({ type: Boolean, reflect: !0 })
], Je.prototype, "drawer");
zt("yaac-library", Je);
const Yy = ["number", "input_number"], Zy = [...Yy, "climate", "light", "cover"], Qy = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], tg = [...Qy, "cover"], eg = /* @__PURE__ */ new Set([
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
]), sg = [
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
], ng = ["sensor", "number", "input_number", "counter"], ig = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function og(n) {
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
function Yd(n, t, e = "") {
  if (n.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : ig).some((i) => og(s[i]));
}
function ag(n, t) {
  const e = String(t.entity_id ?? ""), s = n[e];
  if (!e) return null;
  if (s && !Yd(e, s, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function rg(n, t = "entity_id") {
  var o, a;
  if (!(t in n.params)) return null;
  if (((o = n.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = n.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(n.outputs), i = Object.values(n.inputs);
  return !i.length && s.length ? { dir: "in", type: s[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function lg(n, t, e) {
  const s = n.split(".")[0];
  if (e.forecast) return Yd(n, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? tg : Zy).includes(s);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? sg.includes(s) || eg.has(i) : s === "cover" ? "current_position" in (t.attributes ?? {}) || o : ng.includes(s) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function cg(n, t, e = "", s = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const d of Object.keys(n).sort()) {
    const h = n[d];
    if (t && !s && !lg(d, h, t)) continue;
    const p = String(((r = h.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${d} ${p}`.toLowerCase();
    if (o.every((m) => u.includes(m)) && (a.push({ id: d, name: p, state: h.state, unit: String(((c = h.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function dg(n, t) {
  var e;
  return Object.keys(((e = n[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const _s = Bt`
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
`, kl = "yaac-dialog-ghost";
var hg = Object.defineProperty, Va = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && hg(t, e, i), i;
};
class Le extends ye {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(kl) === "1", this.drag = null, this.onHostDown = (t) => {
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
      this.ghost = !this.ghost, localStorage.setItem(kl, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Va([
  D()
], Le.prototype, "dx");
Va([
  D()
], Le.prototype, "dy");
Va([
  D()
], Le.prototype, "ghost");
var pg = Object.defineProperty, Mn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && pg(t, e, i), i;
};
const tr = class tr extends ye {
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
    return cg(this.states, this.entityRole, t, this.all, 100);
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
tr.styles = Bt`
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
let Ye = tr;
Mn([
  U()
], Ye.prototype, "value");
Mn([
  U({ attribute: !1 })
], Ye.prototype, "states");
Mn([
  U({ attribute: !1 })
], Ye.prototype, "entityRole");
Mn([
  D()
], Ye.prototype, "open");
Mn([
  D()
], Ye.prototype, "all");
Mn([
  D()
], Ye.prototype, "active");
zt("yaac-entity-picker", Ye);
function ug(n, t, e) {
  const s = [...new Set(n.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return s;
  const o = [], a = [];
  for (const r of s) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var fg = Object.defineProperty, Sn = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && fg(t, e, i), i;
};
const er = class er extends ye {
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
    return ug(this.options, this.value, this.typed);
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
er.styles = Bt`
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
let Ze = er;
Sn([
  U()
], Ze.prototype, "value");
Sn([
  U({ attribute: !1 })
], Ze.prototype, "options");
Sn([
  U()
], Ze.prototype, "placeholder");
Sn([
  U()
], Ze.prototype, "inputClass");
Sn([
  D()
], Ze.prototype, "open");
Sn([
  D()
], Ze.prototype, "active");
zt("yaac-combo", Ze);
var mg = Object.defineProperty, qa = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && mg(t, e, i), i;
};
const je = 460, We = 230, we = 44, os = 12, As = 10, Cs = 26, sr = class sr extends ye {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return y`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = Cf(t, this.live), s = (u) => we + (u - e.xmin) / (e.xmax - e.xmin) * (je - we - os), i = (u) => As + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (We - As - Cs), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${s(u)},${i(Ti(t, u))}`).join(" "), r = (u) => Is(u, "REAL"), c = (u, m, b) => {
      const f = b.length * 6.2 + 10, x = Math.min(Math.max(u + 8, we), je - os - f), g = Math.max(m - 22, As);
      return R`<g class="lbl"><rect x=${x} y=${g} width=${f} height="17" rx="5"></rect><text x=${x + 5} y=${g + 12.5}>${b}</text></g>`;
    }, d = this.hoverX, h = d === null ? null : Ti(t, d), p = this.live === void 0 ? null : Ti(t, this.live);
    return y`<svg viewBox="0 0 ${je} ${We}"
      @pointermove=${(u) => {
      const m = u.currentTarget.getBoundingClientRect(), b = (u.clientX - m.left) / m.width * je;
      this.hoverX = b < we || b > je - os ? null : e.xmin + (b - we) / (je - we - os) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Gn(e.xmin, e.xmax, 6).map((u) => R`<line class="grid" x1=${s(u)} x2=${s(u)} y1=${As} y2=${We - Cs}></line>
        <text class="tick" x=${s(u)} y=${We - Cs + 14} text-anchor="middle">${r(u)}</text>`)}
      ${Gn(e.ymin, e.ymax, 5).map((u) => R`<line class="grid" x1=${we} x2=${je - os} y1=${i(u)} y2=${i(u)}></line>
        <text class="tick" x=${we - 5} y=${i(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${we} x2=${je - os} y1=${We - Cs} y2=${We - Cs}></line>
      <line class="axis" x1=${we} x2=${we} y1=${As} y2=${We - Cs}></line>
      <text class="tick" x=${je - os} y=${We - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${As + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? R`<circle class="live" cx=${s(this.live)} cy=${i(p)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(s(this.live), i(p), `IN ${r(this.live)} → ${r(p)}`) : ""}` : ""}
      ${d !== null && h !== null ? R`<line class="cross" x1=${s(d)} x2=${s(d)} y1=${As} y2=${We - Cs}></line>
            <line class="cross" x1=${we} x2=${je - os} y1=${i(h)} y2=${i(h)}></line>
            <circle class="hit" cx=${s(d)} cy=${i(h)} r="3.5"></circle>
            ${c(s(d), i(h), `${r(d)} → ${r(h)}`)}` : ""}
    </svg>`;
  }
};
sr.styles = Bt`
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
let vn = sr;
qa([
  U({ attribute: !1 })
], vn.prototype, "cfg");
qa([
  U({ attribute: !1 })
], vn.prototype, "live");
qa([
  D()
], vn.prototype, "hoverX");
zt("yaac-scale-chart", vn);
var yg = Object.defineProperty, si = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && yg(t, e, i), i;
};
const dt = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, nr = class nr extends ye {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.snap = !0, this.drag = null;
  }
  emit(t) {
    const e = $d(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  rows() {
    return Ra(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const s = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - s.left) / s.width * dt.w, sy: (t.clientY - s.top) / s.height * dt.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? el(t, this.outside === "extrapolate", this.live);
  }
  onDown(t, e, s) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    Ps(i).unsorted && this.emit(Ls(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.drag = { i: e, view: s };
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), s = Ps(e).points;
    if (!s) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = il(s, this.drag.i, nl(a, dt, i, o), pi(a), this.snap);
    this.emit(ol(e, this.drag.i, r));
  }
  onUp() {
    this.drag = null;
  }
  /** Double click on the plot: new point there (on the snap raster). */
  onDbl(t, e) {
    if (t.target.closest(".pt")) return;
    const { sx: s, sy: i } = this.local(t);
    if (s < dt.left || s > dt.w - dt.right || i < dt.top || i > dt.h - dt.bottom) return;
    const o = nl(e, dt, s, i), a = pi(e), r = this.snap ? 1 : 0.01, c = Lf(this.rows(), { x: hs(o.x, a.x * r), y: hs(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, s, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.emit(al(Ls(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = pi(i), c = t.shiftKey ? 5 : 1, d = { x: s[e].x + a[0] * r.x * c, y: s[e].y + a[1] * r.y * c };
    this.emit(ol(Ls(this.rows()), e, il(s, e, d, r, !0)));
  }
  renderPlot(t) {
    const e = this.view(t), s = this.outside === "extrapolate", i = (b) => Nf(e, dt, b), o = (b) => Is(b, "REAL"), a = (b) => i({ x: b, y: Jn(t, b, s) }), r = (b) => b.map((f) => `${f.x},${f.y}`).join(" "), c = t[0], d = t[t.length - 1], h = (b, f, x) => {
      const g = x.length * 6.2 + 10, v = Math.min(Math.max(b + 8, dt.left), dt.w - dt.right - g), $ = Math.max(f - 24, dt.top);
      return R`<g class="lbl" pointer-events="none"><rect x=${v} y=${$} width=${g} height="17" rx="5"></rect><text x=${v + 5} y=${$ + 12.5}>${x}</text></g>`;
    }, p = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, u = p === null ? null : Jn(t, p, s), m = this.drag;
    return y`<svg viewBox="0 0 ${dt.w} ${dt.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(b) => this.onMove(b)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(b) => this.onDbl(b, e)}>
      ${Gn(e.xmin, e.xmax, 6).map((b) => {
      const f = i({ x: b, y: e.ymin });
      return R`<line class="grid" x1=${f.x} x2=${f.x} y1=${dt.top} y2=${dt.h - dt.bottom}></line>
          <text class="tick" x=${f.x} y=${dt.h - dt.bottom + 14} text-anchor="middle">${o(b)}</text>`;
    })}
      ${Gn(e.ymin, e.ymax, 5).map((b) => {
      const f = i({ x: e.xmin, y: b });
      return R`<line class="grid" x1=${dt.left} x2=${dt.w - dt.right} y1=${f.y} y2=${f.y}></line>
          <text class="tick" x=${dt.left - 5} y=${f.y + 3.5} text-anchor="end">${o(b)}</text>`;
    })}
      <line class="axis" x1=${dt.left} x2=${dt.w - dt.right} y1=${dt.h - dt.bottom} y2=${dt.h - dt.bottom}></line>
      <line class="axis" x1=${dt.left} x2=${dt.left} y1=${dt.top} y2=${dt.h - dt.bottom}></line>
      <text class="tick" x=${dt.w - dt.right - 2} y=${dt.h - dt.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${dt.top + 8}>OUT</text>
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(d), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((b, f) => {
      const x = i(b);
      return R`<g class="pt ${(m == null ? void 0 : m.i) === f ? "on" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: f + 1 })}
            aria-valuetext=${`${o(b.x)} → ${o(b.y)}`}
            @pointerdown=${(g) => this.onDown(g, f, e)} @keydown=${(g) => this.onKey(g, f, t, e)}>
          <circle class="hit" cx=${x.x} cy=${x.y} r="13"></circle>
          <circle class="dot" cx=${x.x} cy=${x.y} r="4.5"></circle>
          <title>${o(b.x)} → ${o(b.y)}</title></g>`;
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
        @change=${() => this.emit(Ls(this.rows()))} />`;
    }, o = Pf(t, this.stepsFor(t));
    return y`<div class="table">
      <div class="head"><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (a, r) => y`<div class="prow">
            <span class="n">${r + 1}</span>${i(r, "x")}${i(r, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= Vi}
              @click=${() => this.emit(al(t, r))}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!o} @click=${() => o && this.emit(o)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${Xn}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(a) => this.snap = a.target.checked} />${l("Snap")}</label>
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = Ps(t).points;
    return e ? pi(el(e, this.outside === "extrapolate")) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = Ps(t);
    return y`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : y`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? y`<div class="err">${e.error}</div>` : L}`;
  }
};
nr.styles = Bt`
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
let ws = nr;
si([
  U()
], ws.prototype, "value");
si([
  U()
], ws.prototype, "outside");
si([
  U({ attribute: !1 })
], ws.prototype, "live");
si([
  D()
], ws.prototype, "snap");
si([
  D()
], ws.prototype, "drag");
zt("yaac-curve-editor", ws);
var gg = Object.defineProperty, _n = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && gg(t, e, i), i;
};
const ir = class ir extends ye {
  constructor() {
    super(...arguments), this.blinds = "", this.texts = "", this.profiles = "", this.drafts = {};
  }
  rows() {
    const t = qi(this.blinds);
    if (!t.ok) return null;
    if (t.rows.length || this.blinds.trim()) return t.rows;
    const e = qi(JSON.stringify(this.fallback ?? []));
    return e.ok ? e.rows : [];
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent("change", { detail: { key: t, value: JSON.stringify(e) }, bubbles: !0, composed: !0 }));
  }
  putBlinds(t) {
    this.emit("blinds", pm(t));
  }
  putTexts(t) {
    this.emit("texts", Om(t));
  }
  onOverride(t, e, s) {
    const i = vm(s), o = { ...this.drafts };
    i.ok ? (delete o[e], this.drafts = o, this.putBlinds(Pn(t, e, { override: i.value }))) : (o[e] = s, this.drafts = o);
  }
  renderBlinds(t) {
    const e = um(t), s = Ld(t), i = (o) => o.target.value;
    return y`<div class="grid">
        <span></span><span class="head">${l("Name")}</span><span class="head">${l("Window")}</span><span class="head">${l("Door")}</span><span class="head" title=${l("Fills the own settings with the values of a window type")}>${l("Window type")}</span><span class="head">${l("Own settings (JSON)")}</span><span></span>
        ${t.map((o, a) => {
      const r = this.drafts[a], c = Number.isInteger(o.window) && o.window >= 0;
      return y`<span class="n">${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e.has(a) ? "bad" : ""} .value=${o.name} aria-label=${l("Name")}
              @change=${(d) => this.putBlinds(Pn(t, a, { name: i(d).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "" : "bad"} .value=${String(o.window)} aria-label=${l("Window")}
              title=${l("Window number in the facade block, 0 = no glass geometry")}
              @change=${(d) => {
        const h = bm(i(d));
        this.putBlinds(Pn(t, a, { window: Number.isNaN(h) ? -1 : h }));
      }} />
            <input type="checkbox" .checked=${o.door} aria-label=${l("Door")} title=${l("The door input blocks this blind")}
              @change=${(d) => this.putBlinds(Pn(t, a, { door: d.target.checked }))} />
            <select aria-label=${l("Window type")} title=${l("Fills the own settings with the values of a window type")}
              @change=${(d) => {
        const h = d.target.value;
        h && this.putBlinds(Pn(t, a, { override: gm(o, this.schema, h).override }));
      }}>
              <option value="" ?selected=${hl(o, this.schema) === ""}>${l("Choose…")}</option>
              ${Id(this.schema).map(({ name: d, title: h }) => y`<option value=${d} ?selected=${hl(o, this.schema) === d}>${h}</option>`)}
            </select>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class=${r !== void 0 ? "bad" : ""} placeholder='{"pos_shade": 20}'
              .value=${r ?? (o.override ? JSON.stringify(o.override) : "")} aria-label=${l("Own settings (JSON)")}
              @input=${(d) => this.onOverride(t, a, i(d))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putBlinds(dl(t, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === t.length - 1} @click=${() => this.putBlinds(dl(t, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} ?disabled=${t.length <= 1} @click=${() => this.putBlinds(mm(t, a))}>✕</button>
            </span>`;
    })}
      </div>
      ${Object.keys(this.drafts).length ? y`<div class="err">${l("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : L}
      ${s.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${t.length >= Qn} @click=${() => this.putBlinds(fm(t))}>+ ${l("Blind")}</button>
        <span>${t.length} / ${Qn}</span></div>`;
  }
  putProfiles(t) {
    this.emit("profiles", xm(t));
  }
  renderSetting(t, e, s) {
    var h, p;
    const i = t[e], o = i.set[s], a = (h = this.schema) == null ? void 0 : h.fields[s], r = Dd(this.schema, s, o) !== void 0, c = (u) => this.putProfiles(Ln(t, e, { set: Sm(i, s, u).set })), d = typeof (a == null ? void 0 : a.default) == "boolean" ? y`<input type="checkbox" .checked=${o === !0} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.checked })} />` : (p = a == null ? void 0 : a.options) != null && p.length ? y`<select class=${r ? "bad" : ""} aria-label=${l("Value")} @change=${(u) => c({ value: u.target.value })}>
              ${a.options.map((u) => y`<option value=${u} ?selected=${u === o}>${u}</option>`)}
            </select>` : y`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""} .value=${o === null ? "" : String(o)} aria-label=${l("Value")}
              title=${(a == null ? void 0 : a.unit) ?? ""}
              @change=${(u) => {
      const m = _m(this.schema, s, u.target.value);
      m.ok && c({ value: m.value });
    }} />`;
    return y`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${a || !this.schema ? "" : "bad"} .value=${s} aria-label=${l("Setting")}
        @change=${(u) => c({ key: u.target.value.trim() })} />
      ${d}
      <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Ln(t, e, Mm(i, s)))}>✕</button>
    </div>`;
  }
  renderProfiles() {
    var i;
    const t = Rd(this.profiles);
    if (!t.ok) return y`<div class="err">${l("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const e = t.rows, s = jd(e, this.schema);
    return y`${e.length ? L : y`<div class="none">${l("No profiles: only the base settings apply.")}</div>`}
      ${e.map(
      (o, a) => y`<div class="prof">
          <div class="phead">
            <span class="n" title=${l("Profile index (input profile)")}>${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${o.name} aria-label=${l("Name")}
              @change=${(r) => this.putProfiles(Ln(e, a, { name: r.target.value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(o.max_h)} aria-label=${l("Max. hours")}
              title=${l("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(r) => this.putProfiles(Ln(e, a, { max_h: Number(r.target.value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putProfiles(ul(e, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === e.length - 1} @click=${() => this.putProfiles(ul(e, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(wm(e, a))}>✕</button>
            </span>
          </div>
          ${Object.keys(o.set).map((r) => this.renderSetting(e, a, r))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(Ln(e, a, km(o, this.schema)))}>+ ${l("Setting")}</button></div>
        </div>`
    )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(((i = this.schema) == null ? void 0 : i.fields) ?? {}).map((o) => y`<option value=${o}></option>`)}</datalist>
      ${s.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${e.length >= ti} @click=${() => this.putProfiles($m(e))}>+ ${l("Profile")}</button>
        <span>${e.length} / ${ti}</span></div>`;
  }
  renderTexts() {
    const t = zd(this.texts);
    if (!t.ok) return y`<div class="none">${l("The texts are not valid; fix them in the field below.")}</div>`;
    const e = t.rows, s = Bd(e);
    return y`${e.length ? L : y`<div class="none">${l("No own texts: the built-in texts of the language are used.")}</div>`}
      ${e.map(
      (i, o) => y`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${Ki.includes(i.key) ? "" : "bad"} .value=${i.key}
            @change=${(a) => this.putTexts(fl(e, o, { key: a.target.value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${i.value} placeholder=${l("Text (placeholders in curly braces are filled in)")}
            @change=${(a) => this.putTexts(fl(e, o, { value: a.target.value }))} />
          <button type="button" title=${l("Delete row")} @click=${() => this.putTexts(Tm(e, o))}>✕</button>
        </div>`
    )}
      <datalist id="yaac-blind-text-keys">${Ki.map((i) => y`<option value=${i}></option>`)}</datalist>
      ${s.map((i) => y`<div class="err">${i}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(Em(e))}>+ ${l("Text")}</button></div>`;
  }
  render() {
    const t = this.rows();
    return y`${t ? this.renderBlinds(t) : y`<div class="err">${l("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${l("Profiles")}</h4>${this.renderProfiles()}
      <h4>${l("Own texts")}</h4>${this.renderTexts()}`;
  }
};
ir.styles = Bt`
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
let Qe = ir;
_n([
  U()
], Qe.prototype, "blinds");
_n([
  U()
], Qe.prototype, "texts");
_n([
  U()
], Qe.prototype, "profiles");
_n([
  U({ attribute: !1 })
], Qe.prototype, "schema");
_n([
  U({ attribute: !1 })
], Qe.prototype, "fallback");
_n([
  D()
], Qe.prototype, "drafts");
zt("yaac-blinds-editor", Qe);
var vg = Object.defineProperty, He = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && vg(t, e, i), i;
};
const or = class or extends ye {
  constructor() {
    super(...arguments), this.value = "", this.domain = "shading", this.planId = "", this.blockId = "", this.cands = [], this.error = "", this.loading = !1, this.filter = { ...jh }, this.sort = { key: "room", desc: !1 }, this.initial = "";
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
    this.dispatchEvent(new CustomEvent("change", { detail: { value: Fh(t) }, bubbles: !0, composed: !0 }));
  }
  head(t, e) {
    const s = this.sort.key === t;
    return y`<th @click=${() => this.sort = { key: t, desc: s ? !this.sort.desc : !1 }} title=${l("Sort by this column")}>${e}${s ? this.sort.desc ? " ▼" : " ▲" : ""}</th>`;
  }
  render() {
    const t = $r(this.value);
    if (t === null) return y`<div class="err">${l("The targets are not a valid list; fix them in the field below.")}</div>`;
    const e = Uh(this.cands, t), s = Wh(Hh(e, this.filter), this.sort.key, this.sort.desc), i = new Set(t.map(re)), o = zh[this.domain] ?? [], a = Vh(e, i, o), r = e.filter((h) => h.missing).length, c = Xh($r(this.initial) ?? [], t), d = Jh(e);
    return y`
      <div class="bar">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" placeholder=${l("Filter: name, room, plan, sheet, type")} .value=${this.filter.text}
          @input=${(h) => this.filter = { ...this.filter, text: h.target.value }} />
        ${d.length > 1 ? y`<select @change=${(h) => this.filter = { ...this.filter, group: h.target.value }} title=${l("Plan group")}>
              <option value="">${l("All groups")}</option>
              ${d.map((h) => y`<option value=${h} ?selected=${this.filter.group === h}>${h}</option>`)}
            </select>` : L}
        <select @change=${(h) => this.filter = { ...this.filter, feature: h.target.value }} title=${l("Function")}>
          <option value="">${l("All functions")}</option>
          ${o.map((h) => y`<option value=${h} ?selected=${this.filter.feature === h}>${ci(h)}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${this.filter.onlyFree} @change=${(h) => this.filter = { ...this.filter, onlyFree: h.target.checked }} />${l("Not linked yet")}</label>
        <label><input type="checkbox" .checked=${this.filter.onlyRunning} @change=${(h) => this.filter = { ...this.filter, onlyRunning: h.target.checked }} />${l("Running plans only")}</label>
      </div>
      <div class="bar">
        <button type="button" @click=${() => this.emit(kr(t, s, !0))}>${l("All")}</button>
        <button type="button" @click=${() => this.emit(kr(t, s, !1))}>${l("None")}</button>
        <button type="button" @click=${() => this.emit(Kh(t, s))}>${l("Invert")}</button>
        ${r ? y`<button type="button" @click=${() => this.emit(Gh(t, e))}>${l("Remove missing links")}</button>` : L}
        <button type="button" @click=${() => void this.reload()}>${l("Reload")}</button>
        <span class="muted">${this.loading ? l("Loading…") : l("{n} of {total} selected", { n: i.size, total: e.filter((h) => !h.missing).length })}</span>
      </div>
      <div class="cov" title=${l("How many of the selected blocks support each function")}>
        ${a.map((h) => y`<span class=${h.total === 0 ? "" : h.have === 0 ? "none" : h.have < h.total ? "part" : ""}>${ci(h.feature)} ${h.have}/${h.total}</span>`)}
      </div>
      ${this.error ? y`<div class="err">${this.error}</div>` : L}
      <div class="wrap"><table>
        <thead><tr><th></th>${this.head("name", l("Name"))}${this.head("room", l("Room"))}${this.head("plan", l("Plan"))}${this.head("sheet", l("Sheet"))}${this.head("type", l("Type"))}<th>${l("Functions")}</th>${this.head("state", l("Status"))}<th>${l("Also in")}</th></tr></thead>
        <tbody>
          ${s.map(
      (h) => y`<tr class=${h.missing ? "missing" : h.state === "ok" ? "" : "off"}>
              <td><input type="checkbox" .checked=${i.has(h.key)} ?disabled=${h.missing} @change=${() => this.emit(qh(t, h))} /></td>
              <td title=${h.key}>${h.name}</td><td>${h.missing ? "" : xa(h)}</td><td>${h.missing ? h.plan : h.plan_name}</td><td>${h.sheet_name}</td><td>${h.type}</td>
              <td><span class="feat">${h.features.map((p) => y`<b title=${ci(p)}>${ci(p).slice(0, 3)}</b>`)}</span></td>
              <td class="state ${h.state}">${Bh(h.state)}</td>
              <td class="muted">${h.also_in.map((p) => p.name).join(", ")}</td>
            </tr>`
    )}
          ${s.length ? L : y`<tr><td colspan="9" class="muted">${this.loading ? l("Loading…") : l("No compatible blocks found.")}</td></tr>`}
        </tbody>
      </table></div>
      ${c.added.length || c.removed.length ? y`<div class="sum">${l("Not saved yet: {added} added, {removed} removed.", { added: c.added.length, removed: c.removed.length })}</div>` : L}`;
  }
};
or.styles = Bt`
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
let me = or;
He([
  U()
], me.prototype, "value");
He([
  U()
], me.prototype, "domain");
He([
  U()
], me.prototype, "planId");
He([
  U()
], me.prototype, "blockId");
He([
  U({ attribute: !1 })
], me.prototype, "load");
He([
  D()
], me.prototype, "cands");
He([
  D()
], me.prototype, "error");
He([
  D()
], me.prototype, "loading");
He([
  D()
], me.prototype, "filter");
He([
  D()
], me.prototype, "sort");
zt("yaac-central-targets", me);
const ha = "SETPOINT_LEARN", pa = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" }
];
function Ml(n, t) {
  return n === ha && pa.some((e) => e.key === t);
}
function bg(n, t) {
  return n.trim() ? wd(n, t) : { ok: !0, value: t === "" ? void 0 : "" };
}
function fi(n, t) {
  const e = typeof n == "number" ? n : typeof n == "string" && n.trim() ? Number(n.replace(",", ".")) : NaN;
  return Number.isFinite(e) ? e : t;
}
function xg(n, t, e, s) {
  let i = fi(n, -15), o = fi(t, 25), a = fi(e, 5);
  (!(o > i) || !(a > 0) || Math.floor((o - i) / a + 1e-6) + 1 > 20) && ([i, o, a] = [-15, 25, 5]);
  const r = bt(fi(s, 0)), c = [], d = Math.floor((o - i) / a + 1e-6);
  for (let h = 0; h <= d; h++) c.push(Number((i + h * a).toFixed(6)));
  return o - c[c.length - 1] > 1e-6 && c.push(o), c.map((h) => `${bt(h)}:${r}`).join("; ");
}
function $g(n) {
  return n.touched ? n.param : typeof n.live == "string" && n.live.trim() ? n.live : n.param.trim() ? n.param : n.flat;
}
function wg(n) {
  return n.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: s.trim() };
  });
}
function No(n) {
  return n.filter((t) => t.time.trim()).map((t) => ({ ...t, key: kg(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function kg(n) {
  const [t, e = "0"] = n.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
function Ji(n) {
  return n === "BOOL" || n === "REAL" || n === "INT";
}
function Mg(n, t, e, s) {
  var f;
  const i = n.block(t), o = i && n.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = Ui(o, e.params), r = (x, g) => g in s[x] ? s[x][g] : g, c = [], d = [];
  for (const x of n.plan.wires) {
    if (x.to[0] !== t && x.from[0] !== t) continue;
    const g = x.to[0] === t ? r("in", x.to[1]) : x.to[1], v = x.from[0] === t ? r("out", x.from[1]) : x.from[1], $ = x.from[0] === t ? v === null ? void 0 : a.outputs[v] : Fe(n, x.from[0], x.from[1], "out"), S = x.to[0] === t ? g === null ? void 0 : a.inputs[g] : Fe(n, x.to[0], x.to[1], "in");
    g === null || v === null || !$ || !S || !Na($, S) ? c.push(x) : (g !== x.to[1] || v !== x.from[1]) && (c.push(x), d.push({ ...structuredClone(x), from: [x.from[0], v], to: [x.to[0], g] }));
  }
  const h = { ...e }, p = (e.neg ?? i.neg ?? []).flatMap((x) => {
    const g = r("in", x);
    return g !== null && a.inputs[g] === "BOOL" ? [g] : [];
  });
  (p.length || (f = i.neg) != null && f.length) && (h.neg = p);
  const u = (x, g) => {
    if (!x) return;
    const v = {};
    for (const [$, S] of Object.entries(x)) {
      const k = r("out", $), _ = k === null ? void 0 : a.outputs[k], N = _ && g(_, S);
      k !== null && N && (v[k] = N);
    }
    return v;
  }, m = u(e.expose ?? i.expose, (x, g) => Ji(x) ? g : null);
  m && (h.expose = m);
  const b = u(e.hand ?? i.hand, (x, g) => Ji(x) ? g : g.on ? { ...g, ha: !1 } : null);
  return b && (h.hand = b), { patch: h, remove: c, add: d };
}
var Sg = Object.defineProperty, ho = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Sg(t, e, i), i;
};
const ar = class ar extends ye {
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
ar.styles = Bt`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let Hs = ar;
ho([
  U()
], Hs.prototype, "value");
ho([
  U({ attribute: !1 })
], Hs.prototype, "errors");
ho([
  D()
], Hs.prototype, "loaded");
ho([
  D()
], Hs.prototype, "failed");
zt("yaac-code-editor", Hs);
function _g(n) {
  const t = Math.max(n.inputs.length, n.outputs.length);
  return Array.from({ length: t }, (e, s) => [n.inputs[s] ?? null, n.outputs[s] ?? null]);
}
function Og(n, t = {}, e = /* @__PURE__ */ new Set()) {
  const s = Ei(n, t), i = new Map(s.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(ce(n, t)).map(([c, d]) => {
    const h = i.get(c), p = (h == null ? void 0 : h.default) ?? null, u = c in t ? t[c] : p, m = e.has(c);
    return {
      name: c,
      label: Zt(n, c),
      type: d,
      bundle: ds(n, "in", c),
      desc: n.port_desc[c] ?? "",
      value: m ? "" : bt(u),
      changed: !m && c in t && bt(t[c]) !== bt(p),
      wired: m
    };
  }), a = Object.entries(n.outputs).map(([c, d]) => ({
    name: c,
    label: Zt(n, c),
    type: d,
    bundle: ds(n, "out", c),
    desc: n.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = s.filter((c) => !c.input && pd(c, t)).map((c) => {
    const d = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: bt(d),
      def: bt(c.default),
      unit: c.meta.unit ?? "",
      changed: bt(d) !== bt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const Eg = Bt`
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
`, en = "FACADE", Yi = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], ua = ["win_x", "win_w", "win_bottom", "win_top"], In = 16, ni = 180, ae = (n) => n * Math.PI / 180, Sl = (n) => n * 180 / Math.PI, sn = (n, t) => (n % t + t) % t;
function Zd(n, t, e) {
  const s = n / 864e5 + 24405875e-1 - 2451545, i = ae(sn(357.529 + 0.98560028 * s, 360)), o = sn(280.459 + 0.98564736 * s, 360), a = ae(sn(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = ae(23.439 - 36e-8 * s), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), d = Math.asin(Math.sin(r) * Math.sin(a)), h = sn(18.697374558 + 24.06570982441908 * s, 24), p = ae(h * 15 + e) - c, u = ae(t), m = Math.sin(u) * Math.sin(d) + Math.cos(u) * Math.cos(d) * Math.cos(p), b = Sl(Math.asin(Math.max(-1, Math.min(1, m)))), f = Math.atan2(-Math.sin(p), Math.tan(d) * Math.cos(u) - Math.sin(u) * Math.cos(p));
  return { elev: b, az: sn(Sl(f), 360) };
}
function bn(n, t) {
  return sn(n - t + 180, 360) - 180;
}
function Zi(n, t = ni) {
  const e = n.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function Qd(n) {
  const t = n.tilt_deg;
  return typeof t == "number" && Number.isFinite(t) ? t : 90;
}
const th = (n) => Math.abs(Qd(n) - 90) > 1e-9;
function Tg(n, t, e, s) {
  const i = ae(s), o = ae(t - e), a = ae(n);
  return Math.sin(i) * Math.cos(a) * Math.cos(o) + Math.cos(i) * Math.sin(a);
}
const Ag = Math.cos(ae(89.5));
function eh(n, t, e, s = ni) {
  if (t <= 0) return !1;
  const i = Zi(n, s);
  return th(n) ? Tg(t, e, i, Qd(n)) > Ag : Math.abs(bn(e, i)) < 89.5;
}
function sh(n, t, e, s, i = ni) {
  const o = (_) => {
    const N = n[_];
    return typeof N == "number" && Number.isFinite(N) ? N : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: d } = t, h = (_, N) => Array.from({ length: In }, (w, P) => {
    const F = a + (P + 0.5) / In * r;
    return { x0: a + P / In * r, x1: a + (P + 1) / In * r, bot: _(F), top: N };
  }), p = bn(s, Zi(n, i));
  if (th(n)) {
    const _ = eh(n, e, s, i);
    return _ && d > c ? { lit: 1, strips: h(() => c, d) } : { lit: _ ? 1 : 0, strips: h(() => c, c) };
  }
  if (e <= 0 || Math.abs(p) >= 89.5) return { lit: 0, strips: h(() => c, c) };
  if (!Object.keys(n).length || d <= c) return { lit: 1, strips: d > c ? h(() => c, d) : [] };
  const u = Math.tan(ae(e));
  let m = d;
  o("ovh_depth") > 0 && (m = Math.min(m, (o("ovh_height") || d) - o("ovh_depth") * u / Math.cos(ae(p))));
  const b = p < 0 ? "l" : "r", f = o(`wall_${b}_depth`), x = o(`wall_${b}_height`), g = o("wall_r_x"), v = Math.sin(ae(Math.abs(p))), S = h((_) => {
    const N = p < 0 ? _ : g - _;
    let w = c;
    return f > 0 && (p < 0 || g > 0) && v > 0.01 && N < f * v / Math.cos(ae(p)) && (w = Math.max(w, (x || 1 / 0) - Math.max(N, 0) * u / v)), w;
  }, m), k = S.reduce((_, N) => _ + Math.max(0, N.top - N.bot), 0);
  return { lit: Math.min(k / In / (d - c), 1), strips: S };
}
function Cg(n, t, e, s, i = ni) {
  return sh(n, t, e, s, i).lit;
}
const jn = (n) => typeof n == "number" && Number.isFinite(n) ? n : 0;
function nh(n) {
  return Array.isArray(n) ? n.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: jn(t.win_x), win_w: jn(t.win_w), win_bottom: jn(t.win_bottom), win_top: jn(t.win_top) })) : [];
}
function _l(n) {
  const t = n.trim();
  if (!t) return [];
  const e = qs(t);
  return e.ok && Array.isArray(e.value) ? nh(e.value) : null;
}
function Ng(n) {
  return JSON.stringify(n);
}
function Pg(n) {
  const t = {};
  for (const s of Yi) t[s] = Ht(String(n[s] ?? "")) ?? 0;
  const e = Ht(String(n.facade_az ?? ""));
  return t.facade_az = e, t.tilt_deg = Ht(String(n.tilt_deg ?? "")), t;
}
function Ai(n, t) {
  const e = n.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function Lg(n, t) {
  const e = n[n.length - 1];
  return e ? { name: t, win_x: Ig(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const Ig = (n) => Math.round(n * 1e3) / 1e3;
function Ol(n) {
  const t = ua.filter((e) => !(n[e] >= 0));
  return n.win_top <= n.win_bottom && t.push("top"), t;
}
function Po(n, t) {
  const e = (c) => Math.max(0, jn(n[c])), s = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...s), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function El(n, t) {
  const e = ae(n - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function ih(n, t) {
  const [e, s, i] = n.split("-").map(Number);
  return new Date(e, (s || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function oh(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${n.getFullYear()}-${t(n.getMonth() + 1)}-${t(n.getDate())}`;
}
function Rg(n) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(n / 60))}:${t(n % 60)}`;
}
var Dg = Object.defineProperty, Ks = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Dg(t, e, i), i;
};
const ze = 360, pe = 26, ne = 0.14, mi = 0.55, Ee = (n) => (Math.round(n * 10) / 10).toFixed(1), Tl = (n) => `${Math.round(n * 100)} %`, Al = { lat: 48.14, lon: 11.58 }, rr = class rr extends ye {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = oh(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? Al.lat, e = this.lon ?? Al.lon, { elev: s, az: i } = Zd(ih(this.date, this.minutes), t, e), o = bn(i, Zi(this.geo));
    return { elev: s, az: i, g: o, on: eh(this.geo, s, i) };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => sh(this.geo, o, t.elev, t.az)), s = [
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
        <label for="ft" class="time">${Rg(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => y`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${Ai(o, a)} <b>${Tl(e[a].lit)}</b></span>`
    ) : y`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: Ee(t.elev), az: Ee(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${s}` : l("not on the facade")}
        ${i ? y` · ${l("facade azimuth empty: preview with {az}°", { az: ni })}` : L}
        ${this.lat === null ? y` · ${l("location unknown: preview for Munich")}` : L}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const s = this.geo, i = Po(s, this.windows), o = i.x0 - ne - 0.3, a = i.x1 + ne + 0.3, r = (ze - 2 * pe) / (a - o), c = i.depth + 0.4, d = pe + 26, h = Math.round((c + mi) * r + d + pe), p = (w) => pe + (w - o) * r, u = (w) => d + (c - w) * r, m = (w) => Math.max(0, Number(s[w]) || 0), b = m("wall_r_x") || i.x1, f = Zi(s), x = (w, P, F, G) => P > 0 ? R`<rect class="wall ${F > 0 ? "low" : ""}" x=${p(w)} y=${u(P)} width=${ne * r} height=${P * r} />
          <text class="lbl mid" x=${p(w + ne / 2)} y=${u(P) - 4}>${G} ${Ee(P)} m</text>` : L, g = ze - 12, v = 6, $ = El(0, f), S = El(t.az, f), k = { x: p((i.x0 + b) / 2), y: u(i.depth / 2) }, _ = Math.min(ze, h) / 2 - 16, N = { x: k.x + S.dx * _, y: k.y + S.dy * _ };
    return R`<svg viewBox="0 0 ${ze} ${h}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${p(o)} y=${u(0)} width=${(a - o) * r} height=${mi * r} />
      <text class="lbl" x=${p(o) + 4} y=${u(-mi) - 4}>${l("inside")}</text>
      ${m("ovh_depth") > 0 ? R`<rect class="ceil" x=${p(Math.min(0, i.x0))} y=${u(m("ovh_depth"))} width=${(b - Math.min(0, i.x0)) * r} height=${m("ovh_depth") * r} />
          <text class="lbl end" x=${p(b) - 6} y=${u(m("ovh_depth")) + 12}>${l("ceiling")} ${Ee(m("ovh_depth"))} m</text>` : L}
      ${t.on ? this.windows.map((w) => {
      const P = p(w.win_x + w.win_w / 2);
      return R`<line class="ray" x1=${P} y1=${u(0)} x2=${P + S.dx * 2 * _} y2=${u(0) + S.dy * 2 * _} />`;
    }) : L}
      ${x(-ne, m("wall_l_depth"), m("wall_l_height"), l("left"))}
      ${m("wall_r_x") > 0 ? x(m("wall_r_x"), m("wall_r_depth"), m("wall_r_height"), l("right")) : L}
      <line class="glassline" x1=${p(o)} y1=${u(0)} x2=${p(a)} y2=${u(0)} />
      ${this.windows.map((w, P) => {
      const F = p(w.win_x), G = p(w.win_x + w.win_w);
      return R`<line class="glass-top" x1=${F + 1} y1=${u(0)} x2=${G - 1} y2=${u(0)} />
          ${e[P].lit > 0 ? R`<line class="glass-top" style="stroke:#facc15" x1=${F + 1} y1=${u(0)} x2=${F + 1 + (G - F - 2) * e[P].lit} y2=${u(0)} />` : L}
          <text class="lbl mid" x=${(F + G) / 2} y=${u(0) + 14}>${Ai(w, P)}</text>`;
    })}
      <circle cx=${p(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${g - 10} cy=${v + 10} r="14" />
        <line class="needle" x1=${g - 10} y1=${v + 10} x2=${g - 10 + $.dx * 11} y2=${v + 10 + $.dy * 11} />
        <text class="lbl strong mid" x=${g - 10 + $.dx * 22} y=${v + 13 + $.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(f)}°</text>
      ${t.elev > 0 ? R`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(ze - 8, Math.max(8, N.x))} cy=${Math.min(h - 8, Math.max(8, N.y))} r="7" />` : L}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, s = Po(e, this.windows), i = s.x0 - ne - 0.3, o = s.x1 + ne + 0.3, a = (ze - 2 * pe) / (o - i), r = s.height + 0.35, c = Math.round(r * a + 2 * pe), d = (f) => pe + (f - i) * a, h = (f) => pe + (r - f) * a, p = (f) => Math.max(0, Number(e[f]) || 0), u = p("wall_r_x") || s.x1, m = (f, x, g) => x > 0 ? R`<rect class="wall ${g > 0 ? "low" : ""}" x=${d(f)} y=${h(g || r)} width=${ne * a} height=${(g || r) * a} />` : L, b = p("ovh_depth") > 0 ? p("ovh_height") || Math.max(0, ...this.windows.map((f) => f.win_top)) : 0;
    return R`<svg viewBox="0 0 ${ze} ${c}" role="img" aria-label=${l("View from inside")}>
      ${b > 0 ? R`<rect class="slab" x=${d(Math.min(0, s.x0))} y=${h(b + ne)} width=${(u - Math.min(0, s.x0)) * a} height=${ne * a} />
          <text class="lbl" x=${d(Math.min(0, s.x0)) + 4} y=${h(b + ne) - 4}>${l("ceiling")} ${Ee(b)} m</text>` : L}
      ${m(-ne, p("wall_l_depth"), p("wall_l_height"))}
      ${p("wall_r_x") > 0 ? m(p("wall_r_x"), p("wall_r_depth"), p("wall_r_height")) : L}
      ${p("wall_l_depth") > 0 && p("wall_l_height") > 0 ? R`<text class="lbl" x=${d(0) + 3} y=${h(p("wall_l_height")) - 3}>${Ee(p("wall_l_height"))} m</text>` : L}
      ${p("wall_r_x") > 0 && p("wall_r_depth") > 0 && p("wall_r_height") > 0 ? R`<text class="lbl end" x=${d(p("wall_r_x")) - 3} y=${h(p("wall_r_height")) - 3}>${Ee(p("wall_r_height"))} m</text>` : L}
      ${this.windows.map((f, x) => f.win_top > f.win_bottom && f.win_w > 0 ? R`<rect class="glass" x=${d(f.win_x)} y=${h(f.win_top)} width=${f.win_w * a} height=${(f.win_top - f.win_bottom) * a} />
          ${t[x].strips.map((v) => {
      const $ = Math.max(v.bot, f.win_bottom), S = Math.min(v.top, f.win_top);
      return S > $ ? R`<rect class="lit" x=${d(v.x0)} y=${h(S)} width=${(v.x1 - v.x0) * a + 0.4} height=${(S - $) * a} />` : L;
    })}
          <text class="lbl strong mid" x=${d(f.win_x + f.win_w / 2)} y=${h(f.win_top) + 12}>${Ai(f, x)}</text>
          <text class="lbl strong mid" x=${d(f.win_x + f.win_w / 2)} y=${h(f.win_bottom) - 6}>${Tl(t[x].lit)}</text>` : L)}
      <line class="floor" x1=${d(i)} y1=${h(0)} x2=${d(o)} y2=${h(0)} />
      <circle cx=${d(0)} cy=${h(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${d(0) + 5} y=${h(0) + 13}>x = 0</text>
      ${p("wall_r_x") > 0 ? R`<text class="lbl end" x=${d(p("wall_r_x"))} y=${h(0) + 13}>${Ee(p("wall_r_x"))} m</text>` : L}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, s = Po(e, this.windows), i = ($) => Math.max(0, Number(e[$]) || 0), o = s.depth + 0.6, a = -mi, r = s.height + 0.35, c = Math.min((ze - 2 * pe) / (o - a), 150 / r), d = Math.round(r * c + 2 * pe), h = ($) => pe + ($ - a) * c + (ze - 2 * pe - (o - a) * c) / 2, p = ($) => pe + (r - $) * c, u = Math.max(0, ...this.windows.map(($) => $.win_top)), m = this.windows.length ? Math.min(...this.windows.map(($) => $.win_bottom)) : 0, b = i("ovh_depth"), f = b > 0 ? i("ovh_height") || u : 0, x = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, g = b > 0 && t.on ? f - b * x : u, v = Math.min(u, g);
    return R`<svg viewBox="0 0 ${ze} ${d}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${h(a)} y=${p(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${h(a) + 4} y=${p(r) + 12}>${l("inside")}</text>
      ${b > 0 ? R`<rect class="slab" x=${h(0)} y=${p(f + ne)} width=${b * c} height=${ne * c} />
          <text class="lbl end" x=${h(b)} y=${p(f) + 12}>${Ee(b)} m · ${Ee(f)} m</text>` : L}
      ${u > m ? R`<rect class="glass" x=${h(0) - 3} y=${p(u)} width="6" height=${(u - m) * c} />` : L}
      ${t.on && v > m ? R`<rect class="lit" x=${h(0) - 3} y=${p(v)} width="6" height=${(v - m) * c} />` : L}
      ${t.on ? R`<line class="ray" x1=${h(0)} y1=${p(Math.max(m, v))} x2=${h(o)} y2=${p(Math.max(m, v) + (o - 0) * x)} />` : L}
      <line class="floor" x1=${h(a)} y1=${p(0)} x2=${h(o)} y2=${p(0)} />
      ${t.on ? R`<text class="lbl end" x=${h(o) - 2} y=${p(0) - 4}>${l("profile angle {p}°", { p: Ee(Math.atan(x) * 180 / Math.PI) })}</text>` : L}
    </svg>`;
  }
};
rr.styles = Bt`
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
let Ue = rr;
Ks([
  U({ attribute: !1 })
], Ue.prototype, "geo");
Ks([
  U({ attribute: !1 })
], Ue.prototype, "windows");
Ks([
  U({ attribute: !1 })
], Ue.prototype, "lat");
Ks([
  U({ attribute: !1 })
], Ue.prototype, "lon");
Ks([
  D()
], Ue.prototype, "date");
Ks([
  D()
], Ue.prototype, "minutes");
Ks([
  D()
], Ue.prototype, "view");
zt("yaac-facade-view", Ue);
const jg = "simple", ah = (n) => (n == null ? void 0 : n.advanced) === !0;
function zg(n, t) {
  var e;
  return t === jg && ((e = n == null ? void 0 : n.simple) != null && e.length) ? n.simple : null;
}
function Ci(n, t, e) {
  return e.showAdvanced ? n : n.filter((s) => (e.simple ? e.simple.includes(s) : !ah(t[s])) || e.isSet(s));
}
function Lo(n, t, e) {
  return n.length - Ci(n, t, { ...e, showAdvanced: !1 }).length;
}
let rh = !1;
const Bg = () => rh, Fg = (n) => {
  rh = n;
};
var Ug = Object.defineProperty, yt = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Ug(t, e, i), i;
};
const tn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, Io = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, Ro = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, lr = class lr extends Le {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.liveOutputs = {}, this.typeActions = !1, this.typeSheet = !1, this.codePolicy = null, this.site = null, this.planId = "", this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.touchedCurves = /* @__PURE__ */ new Set(), this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.tp = {}, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.showAdvanced = Bg(), this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Ei(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const s = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Uu().then(() => {
      const o = { ...this.raw };
      for (const a of s) o[a.key] === JSON.stringify(t[a.key]) && (o[a.key] = Mo(t[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.tp = { ...this.block.tparams ?? {} };
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = bu("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = Tu(id(i, t.limits), this.ports, this.code);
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
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "json" ? e[s.key] = i ? Mo(o) : "" : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : bt(o) : s.kind === "number" ? e[s.key] = i ? bt(o) : "" : e[s.key] = String(o ?? "");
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
    if (this.entry.type === ls) {
      const e = String(this.raw[qe] ?? "");
      return this.fields.map((s) => s.meta.group ? { ...s, default: pu(this.entry, e, s.key) } : s);
    }
    if (!this.entry.code) return this.fields;
    const t = Ui(this.entry, { ports: Zs(this.ports) });
    return Ei(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : bt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: Ml(this.entry.type, t.key) ? bg(String(this.rawOf(t)), String(t.default ?? "")) : this.isCurve(t) ? wd(String(this.rawOf(t)), String(t.default)) : this.checkBlinds(t, Kr(t, this.rawOf(t))) }));
  }
  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  checkBlinds(t, e) {
    if (this.entry.type !== ia || !e.ok || e.value === void 0) return e;
    const s = t.key === "blinds" ? (() => {
      const i = qi(JSON.stringify(e.value));
      return i.ok ? Ld(i.rows) : [l("Not valid JSON or YAML")];
    })() : t.key === "profiles" ? (() => {
      const i = Rd(JSON.stringify(e.value));
      return i.ok ? jd(i.rows, this.cfgSchema) : [l("Not valid JSON or YAML")];
    })() : t.key === "texts" ? (() => {
      const i = zd(JSON.stringify(e.value));
      return i.ok ? Bd(i.rows) : [l("Not valid JSON or YAML")];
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
    if (s && !t && Au(s, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Ds in this.block.params ? { [Ds]: this.block.params[Ds] } : {};
    s && (o.code = this.code, o.ports = Zs(this.ports), o.limits = Oi(s, i));
    const a = this.wiredNow();
    for (const { f: u, r: m } of e)
      u.input && a.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : m.ok && m.value !== void 0 && (o[u.key] = m.value);
    const r = {};
    for (const [u, m] of Object.entries(this.expose)) {
      const b = {};
      (h = m.name) != null && h.trim() && (b.name = m.name.trim()), (p = m.unit) != null && p.trim() && (b.unit = m.unit.trim()), r[u] = b;
    }
    const c = {};
    for (const [u, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[u] = { on: m.on, value: m.value, ha: !!m.ha });
    const d = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (d.retain = this.retain), this.typeSheet && (d.tparams = this.tparamsNow()), s && (d.portMap = _u(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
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
    this.raw = { ...this.raw, [t]: e }, Ml(this.entry.type, t) && (this.touchedCurves = /* @__PURE__ */ new Set([...this.touchedCurves, t]));
  }
  /** On commit, a duration like "15m" in a time-unit number field becomes the number in the field's unit. */
  commitDuration(t, e) {
    if (t.kind !== "number" && t.kind !== "optional") return;
    const s = e.target;
    if (Ht(s.value) !== null) return;
    const i = cd(s.value, t.meta.unit);
    i !== null && (s.value = bt(i), this.set(t.key, s.value));
  }
  renderInput(t, e) {
    var d;
    const s = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), a = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return y`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${rg(this.entry, t.key)}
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
      const h = wg(String(s)), p = (m, b, f) => this.set(t.key, No(h.map((x, g) => g === m ? { ...x, [b]: f } : x))), u = (m, b, f, x) => y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${x}" placeholder=${f} .value=${h[m][b]} @change=${(g) => p(m, b, g.target.value)} />`;
      return y`<div class="program">
        ${h.map(
        (m, b) => y`<div class="prow">
            ${u(b, "days", l("daily"), "7em")} ${u(b, "time", "06:00", "4.5em")} = ${u(b, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, No(h.filter((f, x) => x !== b)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, No([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? y`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : L}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return y`<yaac-combo .value=${String(s)} placeholder=${l("empty = state")} .options=${dg(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: bt(t.default) }) : "");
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
            placeholder=${l("Label on the block (empty = {name})", { name: t.key })} @input=${(i) => s(i.target.value)} />` : L}
    </div>`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : L;
    return y`<div class="row">
      <label title=${t.key}>${Zt(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? y`<div class="err">${e}</div>` : L}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? y`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : L}
        ${this.entry.type === Kn && t.key === "webhook_id" ? this.renderWebhookUrl() : L}
        ${this.typeSheet && !t.input ? this.renderTypeParam(t) : L}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return y`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = hf(t, this.baseUrl || location.origin), s = () => {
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
    const t = Object.entries(this.entry.outputs).filter(([, s]) => Ji(s));
    if (!t.length || this.entry.type.startsWith("OUT_")) return L;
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
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${Zt(this.entry, s)}</label>
          <div>
            ${o ? y`${e(s, "name", l("Name (empty = plan, block, output)"))}
                  ${i === "BOOL" ? L : e(s, "unit", l("Unit, e.g. °C"))}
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
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : L;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Ji(e));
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
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${Zt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${i != null && i.on ? l("Output is at the manual value") : l("Automatic")}${i != null && i.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: s === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : L;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const i = this.fields.find((r) => r.key === e), o = i ? Kr(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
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
      const { key: s, value: i } = e.detail, o = qs(i);
      this.set(s, o.ok ? Mo(o.value) : i);
    }}></yaac-blinds-editor>
      <div class="help">${l("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: this.block.id } }))}>${l("Blinds demo…")}</button>
        <span class="help">${l("Runs this block on a simulated day (the plan as saved in the editor; apply changes first).")}</span></div>`;
  }
  /** CENTRAL_*: the target selection (all compatible blocks of all plans), synced with the `targets` field. */
  renderCentral() {
    return y`<h3>${l("Targets")}</h3>
      <yaac-central-targets .value=${String(this.raw.targets ?? "")} domain="shading" .planId=${this.planId} .blockId=${this.block.id} .load=${this.centralLoad}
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
    const t = this.liveInputs.AT, e = { curve_heat: l("Heating offset curve"), curve_cool: l("Cooling offset curve") }, s = pa.some((i) => typeof this.liveOutputs[i.output] == "string");
    return y`${pa.map((i) => {
      const o = $g({
        param: String(this.raw[i.key] ?? ""),
        touched: this.touchedCurves.has(i.key),
        live: this.liveOutputs[i.output],
        flat: xg(this.raw.at_min, this.raw.at_max, this.raw.at_step, this.raw[i.ofs])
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
    const s = this.wiredNow(), i = this.entry.input_defaults, o = Kf(this.raw, s, this.liveInputs, i, e), a = ro(o, e), r = za(o, e), c = Zn(o.slice(0, 3).map((f) => f ?? 0)), d = e.channels.every((f) => s.has(f)), h = Da.every((f) => s.has(f)), p = this.hexDraft ?? Sd(o) ?? "", u = this.hexDraft !== null && !ja(this.hexDraft), m = (f, x = null) => {
      this.hexDraft = x, f && (this.raw = f);
    }, b = (f, x) => {
      const g = s.has(f), v = o[x], $ = g ? void 0 : t.get(f);
      return y`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Zt(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${ei(f, e)} step="1" class="ch-${f}" .value=${String(v ?? 0)} ?disabled=${g}
          aria-label=${Zt(this.entry, f)} @input=${(S) => m(Ba(this.raw, s, f, Number(S.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${$ ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Zt(this.entry, f)} ?disabled=${g}
          .value=${g ? v === null ? "" : String(v) : String(this.raw[f] ?? "")}
          placeholder=${g ? "–" : bt(i[f])} title=${g ? l("wired") : l("Default {value}", { value: bt(i[f]) })}
          @input=${(S) => m(Gf(this.raw, s, f, S.target.value, e))} />
        <span class="help">${g ? v === null ? l("wired") : `${l("wired")} · ${l("live")}` : L}</span>
        ${$ ? y`<div class="err">${$}</div>` : L}
      </div>`;
    };
    return y`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${_d(a)}` : ""}
            title=${e.type === Yn ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${h} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(rl(this.raw, s, f.target.value))} />
          <input type="text" class="hex ${u ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${p} ?disabled=${h}
            @input=${(f) => {
      const x = f.target.value;
      m(rl(this.raw, s, x), x);
    }}
            @change=${() => {
      u || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(b)}</div>
        <div class="help">${d ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => s.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === Yn ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return _l(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", Ng(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, s, i) {
    const o = t.map((a) => ({ ...a }));
    if (s === "name") o[e].name = i;
    else {
      const a = Ht(i);
      a !== null && (o[e][s] = a);
    }
    this.setWindows(o, s === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${s}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Ht(t) === null || Ht(t) < 0) ? !0 : this.facadeWindows().some((t) => Ol(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var m, b;
    const e = this.facadeWindows(), s = _l(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((f) => [f.key, f])), o = (f) => {
      const x = i.get(f);
      if (!x) return L;
      const g = t.get(f);
      return y`<div class="fac-field">
        <label title=${x.desc}>${f}${x.meta.unit ? y` <span class="unit">[${x.meta.unit}]</span>` : L}</label>
        ${this.renderInput(x, g)}
        ${g ? y`<div class="err">${g}</div>` : L}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = i.get("tilt_deg"), d = Pg(this.raw), h = (f) => Number(d[f]) || 0, p = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${bt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${bt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${bt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), u = Yi.some((f) => t.get(f));
    return y`<h3>${l("Balcony / facade")}</h3>
      ${a ? y`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(f) => this.set("facade_az", f.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? y`<div class="err">${r}</div>` : L}
          </div>` : L}
      ${c ? y`<div class="fac-az">
            <label for="fac-tilt">tilt_deg <span class="unit">[°]</span></label>
            <input id="fac-tilt" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${t.get("tilt_deg") ? "bad" : ""}
              .value=${String(this.raw.tilt_deg ?? "")} placeholder=${l("empty = vertical wall (90)")} @input=${(f) => this.set("tilt_deg", f.target.value)} />
            <div class="help">${c.desc}</div>
            ${t.get("tilt_deg") ? y`<div class="err">${t.get("tilt_deg")}</div>` : L}
          </div>` : L}
      <yaac-facade-view .geo=${d} .windows=${e} .lat=${((m = this.site) == null ? void 0 : m.lat) ?? null} .lon=${((b = this.site) == null ? void 0 : b.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${u}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${p.length ? p.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${Yi.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, s)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const s = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (Ht(r) === null || Ht(r) < 0);
      return y`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${Ai(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(d) => this.typeWindowCell(t, i, a, d.target.value)} />`;
    };
    return y`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${ua.map((i) => y`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = Ol(i);
      return y`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${ua.map((r) => s(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? y`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : L}`;
    })}
      </div>
      ${e ? y`<div class="err">${l("Not valid JSON or YAML")}</div>` : L}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, Lg(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Basic / advanced -----------------------------------------------------------------
  /** The parameters: the basic ones (and those with a value), all of them with the Advanced switch on. */
  renderParams(t, e) {
    const s = t.map((r) => r.key), i = { isSet: this.setKeys() }, o = new Set(Ci(s, this.entry.meta, { ...i, showAdvanced: this.showAdvanced })), a = Lo(s, this.entry.meta, i);
    return y`<h3>${l("Parameters")} ${this.renderAdvancedSwitch(s, a)}</h3>${t.filter((r) => o.has(r.key)).map((r) => this.renderField(r, e.get(r.key)))}`;
  }
  /** Keys that have a value of their own: stored in the plan or typed here (they show without the switch). */
  setKeys() {
    const t = this.rawFrom({});
    return (e) => Object.prototype.hasOwnProperty.call(this.block.params, e) || this.raw[e] !== void 0 && this.raw[e] !== t[e];
  }
  /** The switch between the basic and all parameters; nothing when none of ``keys`` is advanced. */
  renderAdvancedSwitch(t, e) {
    if (!t.some((i) => ah(this.entry.meta[i]))) return L;
    const s = () => {
      this.showAdvanced = !this.showAdvanced, Fg(this.showAdvanced);
    };
    return y`<button type="button" class="link adv-switch" aria-pressed=${this.showAdvanced ? "true" : "false"}
      title=${l("Advanced parameters are rarely needed; one with a value always shows.")} @click=${s}>${this.showAdvanced ? l("Basic only") : l("Advanced ({n})", { n: e })}</button>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[ie] && (this.entry = td(this.entry, { [ie]: t }), this.fields = Ei(this.entry, { [ie]: t }), this.raw = this.rawFrom({ [ie]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = fu(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const s = typeof e == "boolean" ? e ? l("1 (on)") : l("0 (off)") : bt(e);
    return l("from CFG / default: {value}", { value: s });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((a) => [a.key, a])), s = (a) => this.raw[a] !== "" && this.raw[a] !== void 0, i = Zo(this.entry), o = { isSet: s };
    return y`<h3>${l("Settings (override)")} ${this.renderAdvancedSwitch(i, Lo(i, this.entry.meta, o))}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${uu(this.entry, this.cfgSchema).map(({ title: a, keys: r }) => {
      const c = Ci(r, this.entry.meta, { ...o, showAdvanced: this.showAdvanced });
      if (!c.length) return L;
      const d = c.filter(s);
      return y`<details class="grp cfg-group" ?open=${d.length > 0 || c.some((h) => t.get(h))}>
          <summary>${a || l("Settings")}${d.length ? y`<span class="dev-badge">${l("{n} changed", { n: d.length })}</span>` : L}
            <span class="sum">${d.join(", ")}</span></summary>
          ${c.map((h) => e.get(h)).filter((h) => !!h).map((h) => this.renderField(h, t.get(h.key)))}
        </details>`;
    })}`;
  }
  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  renderCfg(t) {
    var p, u;
    const e = this.entry, s = this.currentParams(), i = String(this.raw[qe] ?? ""), o = String(this.raw[ie] ?? ""), a = new Map(this.currentFields().map((m) => [m.key, m])), r = ((p = e.meta[ie]) == null ? void 0 : p.options) ?? [], c = ((u = e.meta[qe]) == null ? void 0 : u.options) ?? [""], d = Ea(e, { [ie]: o }), h = zg(d, i);
    return y`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(ie) ? "bad" : ""} @change=${(m) => this.changeKind(m.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((m) => y`<option value=${m} ?selected=${m === o}>${hu(e, m)}</option>`)}
        </select>
      </div>
      ${d ? y`<div class="help">${d.texts.text}</div>` : y`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? y`<div class="cfg-preset">
            <label for="cfg-preset">${(d == null ? void 0 : d.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(m) => this.set(qe, m.target.value)}>
              ${c.map((m) => y`<option value=${m} ?selected=${m === i}>${du(e, m)}</option>`)}
            </select>
          </div>` : L}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${this.renderCfgSwitch(e, s, h)}
      ${jr(e).map(({ title: m, keys: b }) => {
      const f = Ci(b, e.meta, { showAdvanced: this.showAdvanced, simple: h, isSet: (g) => _i(e, s, g) === "set" });
      if (!f.length) return L;
      const x = mu(e, s, b);
      return y`<details class="grp cfg-group" ?open=${f.some((g) => t.get(g))}>
          <summary>${m}${x.length ? y`<span class="dev-badge">${l("{n} changed", { n: x.length })}</span>` : L}
            <span class="sum">${x.join(", ")}</span></summary>
          <div class="cfg-grid">${f.map((g) => this.renderCfgField(a.get(g), t.get(g), _i(e, s, g)))}</div>
        </details>`;
    })}`;
  }
  /** The Advanced switch of a Settings block (all keys of all groups; simple mode narrows the basic list). */
  renderCfgSwitch(t, e, s) {
    const i = jr(t).flatMap((r) => r.keys), o = Lo(i, t.meta, { simple: s, isSet: (r) => _i(t, e, r) === "set" }), a = s ? y`<span class="help">${l("Simple mode: only the essential settings show.")}</span> ` : L;
    return o > 0 || this.showAdvanced ? y`<div class="cfg-preset">${a}${this.renderAdvancedSwitch(i, o)}</div>` : L;
  }
  renderCfgField(t, e, s) {
    const i = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : L, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? y`<input id=${o} type="checkbox" .checked=${!!a} @change=${(d) => this.set(t.key, d.target.checked)} />` : y`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : bt(t.default)}
            @input=${(d) => this.set(t.key, d.target.value)} @change=${(d) => this.commitDuration(t, d)} />`, c = s === "set" ? l("Changed here") : s === "preset" ? l("Changed by the preset") : l("Default");
    return y`<div class="cfg-field ${s ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? y`<div class="err">${e}</div>` : L}
      ${t.desc ? y`<div class="help">${t.desc}</div>` : L}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? ag(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: h, r: p }) => [h.key, p.ok ? void 0 : p.error])), i = new Set(Zo(t)), o = this.fields.filter((h) => !h.input && !i.has(h.key) && pd(h, this.raw)), a = this.fields.filter((h) => h.input), r = this.idProblem(), c = this.wiredNow(), d = !!r || this.codeProblems() || t.type === en && this.facadeProblems() || e.some(({ f: h, r: p }) => !p.ok && !(h.input && c.has(h.key)));
    return y`
      <div class="card ${t.code || t.type === en || t.type === ls || t.type === "INTERP" || t.type === ha ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          ${Un(t.type) ? y`<button class="ghost-btn" title=${l("Documentation of this block (opens a new tab)")} @click=${() => Jd(t.type)}>?</button>` : L}
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>${Un(t.type) ? "ⓘ" : "?"}</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : y`<div class="body">
          ${t.desc ? (t.type === en || t.type === ls) && !this.descOpen ? y`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : y`<p class="desc">${t.desc}</p>` : L}
          ${r ? y`<p class="err">${r}</p>` : L}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? y`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : L}
          ${this.warning() ? y`<p class="warn">${this.warning()}</p>` : L}
          ${t.code ? this.renderCode() : L}
          ${t.type === "INTERP" ? this.renderCurve() : L}
          ${t.type === ia ? this.renderBlinds() : L}
          ${t.central === void 0 && t.type.startsWith("CENTRAL_") ? this.renderCentral() : L}
          ${t.type === ha ? this.renderLearnCurves() : L}
          ${o.length && t.type !== en && t.type !== ls ? this.renderParams(o, s) : L}
          ${t.type === en ? this.renderFacade(s) : L}
          ${t.type === ls ? this.renderCfg(s) : L}
          ${i.size ? this.renderSettings(s) : L}
          ${ms(t.type) ? this.renderMixer(s, ms(t.type)) : L}
          ${a.length && !ms(t.type) ? y`<h3>${l("Constants at inputs")}</h3>${a.map((h) => this.renderField(h, s.get(h.key)))}` : L}
          ${t.type === "SCALE" ? this.renderScale() : L}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(h) => this.comment = h.target.value}></textarea>
        </div>`}
        <footer>
          ${this.typeActions && t.type === "FRAME" ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : L}
          ${this.typeActions && te(t.type) ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : L}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${d} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : L}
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
        ${t.wired ? y`<span class="bh-val">${l("wired")}${typeof s == "number" ? ` · ${bt(s)}` : ""}</span>` : e === "in" ? y`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : L}</div>
      ${t.desc ? y`<div class="help">${t.desc}</div>` : L}</div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), s = t.code ? Ui(t, { ports: Zs(this.ports) }) : t, i = Og(s, e, this.wiredNow()), o = _g(i), a = o.length, r = [...i.inputs, ...i.outputs].some((c) => c.label.length > 14);
    return y`<div class="body bh ${r ? "bh-list" : ""}">
      ${t.desc ? y`<p class="desc">${t.desc}</p>` : L}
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
          </div>` : L}
      ${i.params.length ? y`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${i.params.map((c) => y`<div class="bh-param">
              <div class="bh-name"><b>${c.key}</b>${c.unit ? y` <span class="unit">[${c.unit}]</span>` : L}</div>
              <div><span class="bh-val ${c.changed ? "set" : ""}">= ${c.value || "—"}</span>
                ${c.changed ? y`<span class="help"> · ${l("Default {value}", { value: c.def || "—" })}</span>` : L}
                <div class="help">${c.desc || l("No description")}</div></div></div>`)}
          </div>` : L}
      <p class="help">${l("Highlighted values differ from the default. Inputs without a wire use their constant.")}</p>
      ${Un(t.type) ? y`<p class="help"><a href=${Xd(t.type) ?? ""} target="_blank" rel="noopener">${l("Full documentation of this block")} ↗</a></p>` : L}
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
    return Ur(t, e).size || wo(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : ea(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = rd(this.code, Zs(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const s = $u(this.ports, t, e);
    s !== this.ports && (this.ports = s, this.code = Ru(this.code, Zs(s), t, s[t][s[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const s = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !s || !i || s === i || wo(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = Pu(this.code, s, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, s) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (s.name !== void 0 && s.name !== i.name || s.type && s.type !== i.type)) {
      const o = { ...this.raw };
      (!s.type || s.type === i.type) && (o[s.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(ku(this.ports, t, e, s));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: Zs(this.ports), limits: Oi(this.entry.code, this.limitValues()) };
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
      const u = Ou(e.type, p);
      r({ default: u.ok ? u.value : p });
    };
    return y`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(p) => r({ name: p.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, s)} />
      <select aria-label=${l("Type")} .value=${ko(e)} @change=${(p) => r(Su(p.target.value))}>
        ${o.types.map((p) => y`<option value=${p} ?selected=${p === ko(e)}>${p}</option>`)}
        ${o.types.includes("DATA") ? y`<option value=${Hi} ?selected=${ko(e) === Hi} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : L}
      </select>
      ${t === "in" ? y`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(p) => r({ invalid: p.target.value })}>
            ${o.invalid.map((p) => {
      var u;
      return y`<option value=${p} ?selected=${p === (e.invalid ?? "skip")}>${((u = Io[p]) == null ? void 0 : u.call(Io)) ?? p}</option>`;
    })}
          </select>` : L}
      ${c ? y`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${Eu(e.type, e.default)}
            @change=${(p) => d(p.target.value)} />` : L}
      <button type="button" title=${l("Move up")} ?disabled=${s === 0} @click=${() => this.setPorts(Fr(this.ports, t, s, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${s === a.length - 1} @click=${() => this.setPorts(Fr(this.ports, t, s, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(wu(this.ports, t, s))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(p) => r({ desc: p.target.value })} />
      ${i ? y`<div class="err">${((h = Ro[i]) == null ? void 0 : h.call(Ro)) ?? i}</div>` : L}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, s = this.limitValues().ports || e.limits.ports, i = wo(this.ports, e.reserved), o = this.ports[t];
    return y`<h3>${t === "in" ? l("Inputs") : l("Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > s ? y`<div class="err">${l("At most {n}", { n: s })}</div>` : L}
      <button type="button" class="port-add" ?disabled=${o.length >= s} @click=${() => this.addPortTo(t, s)}>
        + ${t === "in" ? l("Input") : l("Output")}</button>
      ${o.length === s ? y`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n: s })}</div>` : L}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), s = Ur(t, e), i = Object.keys(Oi(t, e)).length;
    return y`<details class="limits" ?open=${i > 0 || s.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = s.get(o);
      return y`<div class="row">
          <label>${((r = tn[o]) == null ? void 0 : r.call(tn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? y`<div class="err">${this.limitProblemText(o, a)}</div>` : L}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Ta(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, s = this.limitValues(), i = ea(this.code), o = Cu(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return y`
      ${e && !e.code ? y`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : L}
      ${e != null && e.imports ? y`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : L}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${i > (s.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: i, max: s.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? y`<span class="ok">${l("No problems found")}</span>` : L}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? y`<ul class="code-errors">${o.map(
      (r) => y`<li class="err">${r.line ? y`<a href="#" @click=${(c) => {
        var d;
        c.preventDefault(), (d = a()) == null || d.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${oe(r.text)}` : oe(r.text)}</li>`
    )}</ul>` : L}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = ta(t, this.limitValues()), s = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = tn[i]) == null ? void 0 : a.call(tn)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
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
lr.styles = [_s, Eg];
let mt = lr;
yt([
  U({ attribute: !1 })
], mt.prototype, "block");
yt([
  U({ attribute: !1 })
], mt.prototype, "entry");
yt([
  U({ attribute: !1 })
], mt.prototype, "wired");
yt([
  U({ attribute: !1 })
], mt.prototype, "refNames");
yt([
  U({ attribute: !1 })
], mt.prototype, "states");
yt([
  U({ attribute: !1 })
], mt.prototype, "baseUrl");
yt([
  U({ attribute: !1 })
], mt.prototype, "idError");
yt([
  U({ attribute: !1 })
], mt.prototype, "liveInputs");
yt([
  U({ attribute: !1 })
], mt.prototype, "liveOutputs");
yt([
  U({ type: Boolean })
], mt.prototype, "typeActions");
yt([
  U({ type: Boolean })
], mt.prototype, "typeSheet");
yt([
  U({ attribute: !1 })
], mt.prototype, "codePolicy");
yt([
  U({ attribute: !1 })
], mt.prototype, "codeCheck");
yt([
  U({ attribute: !1 })
], mt.prototype, "site");
yt([
  U({ attribute: !1 })
], mt.prototype, "cfgSchema");
yt([
  U()
], mt.prototype, "planId");
yt([
  U({ attribute: !1 })
], mt.prototype, "centralLoad");
yt([
  D()
], mt.prototype, "code");
yt([
  D()
], mt.prototype, "ports");
yt([
  D()
], mt.prototype, "limits");
yt([
  D()
], mt.prototype, "checkErrors");
yt([
  D()
], mt.prototype, "checking");
yt([
  D()
], mt.prototype, "confirmLimits");
yt([
  D()
], mt.prototype, "raw");
yt([
  D()
], mt.prototype, "touchedCurves");
yt([
  D()
], mt.prototype, "comment");
yt([
  D()
], mt.prototype, "blockId");
yt([
  D()
], mt.prototype, "expose");
yt([
  D()
], mt.prototype, "hand");
yt([
  D()
], mt.prototype, "retain");
yt([
  D()
], mt.prototype, "tp");
yt([
  D()
], mt.prototype, "hexDraft");
yt([
  D()
], mt.prototype, "copied");
yt([
  D()
], mt.prototype, "help");
yt([
  D()
], mt.prototype, "winDraft");
yt([
  D()
], mt.prototype, "descOpen");
yt([
  D()
], mt.prototype, "showAdvanced");
zt("yaac-block-dialog", mt);
var Hg = Object.defineProperty, ns = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Hg(t, e, i), i;
};
const cr = class cr extends Le {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(Qt(this.plan).map((t) => [t.id, Ve(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Ht(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Xr(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Xr(this.values), e = (s) => (i) => s(i.target.value);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? y`<div class="err">${t.name}</div>` : L}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(Ge)} .value=${this.group} .options=${this.groups}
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
                ${t.cycle_ms ? y`<div class="err">${t.cycle_ms}</div>` : L}</div></div>` : L}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${Qt(this.plan).map(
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
cr.styles = _s;
let ke = cr;
ns([
  U({ attribute: !1 })
], ke.prototype, "plan");
ns([
  U({ type: Boolean })
], ke.prototype, "saved");
ns([
  D()
], ke.prototype, "name");
ns([
  D()
], ke.prototype, "mode");
ns([
  D()
], ke.prototype, "cycle");
ns([
  D()
], ke.prototype, "enabled");
ns([
  D()
], ke.prototype, "group");
ns([
  D()
], ke.prototype, "sheetsOn");
ns([
  U({ attribute: !1 })
], ke.prototype, "groups");
zt("yaac-plan-dialog", ke);
var Wg = Object.defineProperty, ii = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Wg(t, e, i), i;
};
const dr = class dr extends Le {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Rn)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(Rn(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(Rn(t)) : s.delete(Rn(t)), this.picked = s;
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
      (t) => y`<label class="check"><input type="checkbox" .checked=${this.picked.has(Rn(t))}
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
dr.styles = _s;
let ks = dr;
ii([
  U()
], ks.prototype, "from");
ii([
  U()
], ks.prototype, "to");
ii([
  U()
], ks.prototype, "planId");
ii([
  U({ attribute: !1 })
], ks.prototype, "links");
ii([
  D()
], ks.prototype, "picked");
const Rn = (n) => `${n.plan_id}/${n.block_id}`;
zt("yaac-ref-rename-dialog", ks);
var Vg = Object.defineProperty, po = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Vg(t, e, i), i;
};
const yi = 140, gi = 30, hr = class hr extends Le {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = dy(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = xl(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, s = e.kind ? qd(e.kind, t.type, e.raw) : null, i = (s == null ? void 0 : s.errors) ?? {}, o = s && !Object.keys(i).length ? sy(s.spec, t.type, To(s.spec)) : null;
    return y`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? y`<svg width=${yi} height=${gi} viewBox="0 0 ${yi} ${gi}" role="img"
              aria-label=${l("Preview over {span}", { span: js(To(s.spec)) })}>
              <title>${l("Preview over {span}", { span: js(To(s.spec)) })}</title>
              ${R`<rect width=${yi} height=${gi} rx="4"></rect><path d=${ny(o, yi, gi)}></path>`}</svg>` : L}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, hy(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${co(t.type).map((a) => y`<option value=${a} ?selected=${e.kind === a}>${Vd(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? y`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = Ym(a), d = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return y`<label class="field">
                <span>${Zm(a)}${c ? y` <span class="hint">[${c}]</span>` : L}</span>
                ${typeof r == "boolean" ? y`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(h) => this.setField(t.id, a, h.target.checked)} />${r ? l("on") : l("off")}</span>` : y`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(h) => this.setField(t.id, a, h.target.value)} />`}
                ${i[a] ? y`<span class="err">${i[a]}</span>` : y`<span class="hint">${Number.isFinite(d) && d >= 60 ? js(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : L}
    </div>`;
  }
  render() {
    const t = Object.keys(xl(this.inputs, this.rows).errors).length > 0;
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
hr.styles = [
  _s,
  Bt`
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
let Ws = hr;
po([
  U({ attribute: !1 })
], Ws.prototype, "inputs");
po([
  U({ attribute: !1 })
], Ws.prototype, "signals");
po([
  U()
], Ws.prototype, "mode");
po([
  D()
], Ws.prototype, "rows");
zt("yaac-signal-dialog", Ws);
const Cl = 50;
function nn(n) {
  var e;
  const t = (e = n.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((s) => s && typeof s.name == "string") : [];
}
function qg(n, t, e) {
  const s = { name: t, overrides: structuredClone(e) }, i = n.findIndex((o) => o.name === t);
  return i < 0 ? [...n, s] : n.map((o, a) => a === i ? s : o);
}
function Kg(n, t) {
  return n.filter((e) => e.name !== t);
}
function Gg(n) {
  const t = new Set(n.map((s) => s.name));
  let e = n.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function Nl(n, t) {
  return t.trim() ? !n.some((e) => e.name === t) && n.length >= Cl ? l("At most {n} scenarios per plan", { n: Cl }) : "" : l("Enter a name");
}
function lh(n) {
  const t = n.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...n.overrides.map((s) => Number(s.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: js(e) });
}
function Xg(n) {
  return n.overrides.map((t) => `+${js(t.dt)}  ${Pl[t.kind] ? l(Pl[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const Pl = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function Do(n, t) {
  return t && nn(n).some((e) => e.name === t) ? t : "";
}
class Jg {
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
var Yg = Object.defineProperty, Ka = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Yg(t, e, i), i;
};
const pr = class pr extends Le {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = Gg(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || Nl(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = Nl(this.scenarios, t), s = this.scenarios.some((i) => i.name === t);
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
      (i) => y`<div class="item" title=${Xg(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${lh(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : y`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
pr.styles = [
  _s,
  Bt`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let xn = pr;
Ka([
  U({ attribute: !1 })
], xn.prototype, "scenarios");
Ka([
  U({ type: Boolean })
], xn.prototype, "canSave");
Ka([
  D()
], xn.prototype, "name");
zt("yaac-scenario-dialog", xn);
function Be(n) {
  return Array.isArray(n) ? `[${n.map(Be).join(",")}]` : n && typeof n == "object" ? `{${Object.keys(n).filter((t) => n[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Be(n[t])}`).join(",")}}` : JSON.stringify(n);
}
const Ll = /* @__PURE__ */ new Set(["x", "y", "sheet"]), Zg = ["name", "group", "mode", "cycle_ms", "sheets"];
function Il(n, t) {
  return Object.fromEntries(Object.entries(n).filter(([e]) => !t.has(e)));
}
const Rl = (n) => `${n.from[0]}.${n.from[1]}>${n.to[0]}.${n.to[1]}${n.delay ? "~" : ""}`;
function Qg(n, t) {
  const e = new Map(n.blocks.map((x) => [x.id, x])), s = new Map(t.blocks.map((x) => [x.id, x])), i = [...s.keys()].filter((x) => !e.has(x)), o = [...e.keys()].filter((x) => !s.has(x)), a = [], r = [];
  for (const [x, g] of e) {
    const v = s.get(x);
    v && (Be(Il(g, Ll)) !== Be(Il(v, Ll)) ? a.push(x) : Be(g) !== Be(v) && r.push(x));
  }
  const c = new Map(n.wires.map((x) => [Rl(x), x])), d = new Map(t.wires.map((x) => [Rl(x), x])), h = [...d.keys()].filter((x) => !c.has(x)).length, p = [...c.keys()].filter((x) => !d.has(x)).length, u = [...c].filter(([x, g]) => d.has(x) && Be(g) !== Be(d.get(x))).length, m = Zg.filter((x) => Be(n[x] ?? (x === "group" ? "" : null)) !== Be(t[x] ?? (x === "group" ? "" : null))), b = i.length + o.length + a.length + h + p + m.length, f = r.length + u;
  return {
    blocksAdded: i,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: h,
    wiresRemoved: p,
    wiresRerouted: u,
    settings: m,
    layoutOnly: !b && f > 0,
    same: !b && !f
  };
}
function tv(n) {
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
function ev(n) {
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
function sv(n) {
  return n < 1e3 ? `${n} B` : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)} kB` : `${(n / 1e6).toFixed(1)} MB`;
}
var nv = Object.defineProperty, On = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && nv(t, e, i), i;
};
function Qi(n) {
  return n ? new Date(n * 1e3).toLocaleString(Lh(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const ur = class ur extends Le {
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
    const e = ev(t.kind);
    return y`${e || "—"}${t.restored_from !== void 0 ? y` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : L}
      ${t.note ? y`<div class="note">${t.note}</div>` : L}`;
  }
  row(t) {
    return y`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Qi(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${sv(t.size)}</td>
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
                    ${e ? y`<tr class="cur"><td class="num">${e.rev}</td><td>${Qi(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : L}
                    ${t.revisions.map((s) => this.row(s))}
                  </tbody>
                </table>
                ${t.revisions.length ? L : y`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : y`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
ur.styles = [
  _s,
  Bt`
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
let ts = ur;
On([
  U({ attribute: !1 })
], ts.prototype, "api");
On([
  U()
], ts.prototype, "planId");
On([
  U()
], ts.prototype, "planName");
On([
  U({ type: Number })
], ts.prototype, "viewing");
On([
  D()
], ts.prototype, "data");
On([
  D()
], ts.prototype, "error");
zt("yaac-history-dialog", ts);
function uo(n, t) {
  const e = n.filter((i) => i.type === St).map((i) => ({ id: i.id, r: Wt(i, Q(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), s = /* @__PURE__ */ new Map();
  for (const i of n) {
    const o = Wt(i, Q(t, i)), a = e.find((r) => r.id !== i.id && Sa(r.r, o));
    a && s.set(i.id, a.id);
  }
  return s;
}
function yn(n, t, e) {
  const s = [...e].map((o) => n.find((a) => a.id === o && a.type === St)).filter((o) => !!o).map((o) => ({ id: o.id, r: Wt(o, Q(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of n) {
    const a = Wt(o, Q(t, o));
    s.some((r) => r.id !== o.id && Sa(r.r, a)) && i.add(o.id);
  }
  return i;
}
const zn = (n) => n.type === St && n.params.collapsed === !0;
function ch(n, t, e, s) {
  return {
    type: `${St}:${n.id}`,
    category: "area",
    symbol: "",
    color: iv,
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
const iv = "#78909c", Dl = (n) => (n.comment ?? "").split(/\r?\n/)[0].trim();
function jl(n, t, e, s) {
  return t.filter((i) => s.test(i.type) && e.get(i.id) === n.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const on = (n, t, e) => `${n}|${t}|${e}`;
function ov(n, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = n.filter(zn);
  if (!s.length) return e;
  e.hidden = yn(n, t, s.map((o) => o.id));
  const i = uo(n, t);
  for (const o of s) {
    if (e.hidden.has(o.id)) continue;
    const a = jl(o, n, i, gs), r = jl(o, n, i, vs), c = (v) => String(v.params.name ?? "") || v.id, d = (v) => Math.max(0, ...v.map(($) => c($).length)), h = pn(o.params), p = Math.max(h.w, Go + 40, wt((d(a) + d(r)) * 7 + 40, T), wt(Dl(o).length * 7 + 50, T)), u = fe + Math.max(a.length, r.length, 1) * Pt, m = (v) => fe + v * Pt + Pt / 2, b = [
      ...a.map((v, $) => ({ name: v.id, dir: "in", x: 0, y: m($) })),
      ...r.map((v, $) => ({ name: v.id, dir: "out", x: p, y: m($) }))
    ], f = Object.fromEntries([...a, ...r].map((v) => [v.id, c(v)])), x = (v) => {
      var $;
      return (($ = Q(t, v)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, g = ch(
      o,
      a.map((v) => ({ name: v.id, type: x(v) })),
      r.map((v) => ({ name: v.id, type: x(v) })),
      { w: p, h: u, ports: b, labels: f, collapsed: !0, area: h }
    );
    g.symbol = Dl(o), e.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const v of a)
      e.shown.set(on(v.id, "IN", "in"), { id: o.id, port: v.id }), e.real.set(on(o.id, v.id, "in"), { id: v.id, port: "IN" });
    for (const v of r)
      e.shown.set(on(v.id, "OUT", "out"), { id: o.id, port: v.id }), e.real.set(on(o.id, v.id, "out"), { id: v.id, port: "OUT" });
  }
  return e;
}
function av(n, t, e, s) {
  const i = (c, d) => e.filter((h) => c.test(h.type)).flatMap((h) => {
    const p = At(h, Q(s, h)).find((u) => u.dir === d);
    return p ? [{ name: h.id, dir: d, x: d === "in" ? 0 : t.width, y: p.y - n.y, type: Q(s, h).inputs.IN }] : [];
  }).sort((h, p) => h.y - p.y), o = i(gs, "in"), a = i(vs, "out"), r = ch(n, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: d, x: h, y: p }) => ({ name: c, dir: d, x: h, y: p }))
  });
  return { block: { id: n.id, type: r.type, x: n.x, y: n.y, params: {} }, entry: r };
}
const rv = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/, dh = /^[A-Za-z0-9_]+$/, zl = 2 * T, hh = (n) => gs.test(n.type) || vs.test(n.type), fa = (n, t) => n.y - t.y || n.x - t.x;
function Bl(n, t) {
  const e = n.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let i = 2;
  for (; s.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function ph(n, t, e, s) {
  const i = [];
  for (const o of n)
    rv.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !s.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !s.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, d) => c && a.indexOf(c) !== d))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function Fl(n, t, e) {
  const s = structuredClone(n);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function lv(n, t, e) {
  const s = structuredClone(n);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function Ul(n, t, e) {
  var v;
  const s = n.block(t);
  if ((s == null ? void 0 : s.type) !== St) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = n.plan.blocks, o = yn(i, n.catalog, [t]), a = uo(i, n.catalog), r = i.filter(($) => a.get($.id) === t && hh($)), c = r.filter(($) => gs.test($.type)).sort(fa), d = r.filter(($) => vs.test($.type)).sort(fa), h = new Set(r.map(($) => $.id)), p = i.filter(($) => o.has($.id)), u = ph(p, c, d, h), m = new Set(c.map(($) => $.id)), b = new Set(d.map(($) => $.id));
  for (const $ of n.plan.wires) {
    const S = o.has($.from[0]), k = o.has($.to[0]);
    S !== k && (k && !(m.has($.to[0]) && $.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), S && !(b.has($.from[0]) && $.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), dh.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const f = zl - Math.round(s.x / T) * T, x = zl - Math.round(s.y / T) * T;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((v = e.desc) == null ? void 0 : v.trim()) ?? "",
    rev: 0,
    inputs: c.map(($) => $.id),
    outputs: d.map(($) => $.id),
    blocks: [Fl(s, f, x), ...p.map(($) => Fl($, f, x))],
    wires: n.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => lv($, f, x))
  }, problems: u };
}
function cv(n, t, e) {
  var m, b, f, x;
  const s = n.block(t), i = yn(n.plan.blocks, n.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = n.newId(bs(e.id)), r = { id: a, type: bs(e.id), x: s.x, y: s.y, params: {} }, c = [];
  for (const g of e.inputs) (b = (m = n.block(g)) == null ? void 0 : m.neg) != null && b.includes("IN") && c.push(g);
  c.length && (r.neg = c);
  for (const g of e.outputs) {
    const v = n.block(g);
    (f = v == null ? void 0 : v.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[g] = structuredClone(v.expose.OUT)), (x = v == null ? void 0 : v.hand) != null && x.OUT && ((r.hand ?? (r.hand = {}))[g] = structuredClone(v.hand.OUT));
  }
  s.sheet && (r.sheet = s.sheet);
  const d = new Set(e.inputs), h = new Set(e.outputs), p = [];
  for (const g of n.plan.wires) {
    const v = o.has(g.from[0]), $ = o.has(g.to[0]);
    v !== $ && ($ && d.has(g.to[0]) && p.push({ from: g.from, to: [a, g.to[0]], ...g.delay ? { delay: !0 } : {} }), v && h.has(g.from[0]) && p.push({ from: [a, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const u = n.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new Ne([new La(u), new gn([r], p)], l("Replace area with block")), id: a };
}
const dv = (n) => `${Ss}${n}`;
function uh(n) {
  const t = Pc(dv(n.id), n.name);
  return t.rev = n.rev, t.blocks = structuredClone(n.blocks), t.wires = structuredClone(n.wires), t;
}
function hv(n, t, e) {
  const s = uh(n), i = /* @__PURE__ */ new Set();
  for (const o of s.blocks)
    n.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: s, fed: i };
}
function pv(n, t, e) {
  const s = n.blocks.map((b) => {
    const f = structuredClone(b);
    return delete f.sheet, f;
  }), i = uo(s, t), o = s.filter((b) => b.type === St && !i.has(b.id)), a = o.length === 1 ? o[0].id : void 0, r = s.filter((b) => hh(b) && (!i.has(b.id) || i.get(b.id) === a)), c = (b, f) => {
    const x = new Set(f.map((v) => v.id)), g = b.filter((v) => x.has(v));
    return [...g, ...f.filter((v) => !g.includes(v.id)).sort(fa).map((v) => v.id)];
  }, d = r.filter((b) => gs.test(b.type)), h = r.filter((b) => vs.test(b.type)), p = new Set(r.map((b) => b.id)), u = ph(s, d, h, p);
  s.some((b) => b.type === bs(e.id)) && u.push(l("A block type cannot contain itself"));
  for (const b of s)
    p.has(b.id) && (delete b.expose, delete b.hand);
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
function uv(n, t) {
  return [
    ...Object.entries(n.plans).map(([s, i]) => `• ${l("Plan")} ${t(s)}: ${i[0] ?? ""}`),
    ...Object.entries(n.types).map(([s, i]) => `• ${l("Block type")} ${s}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var fv = Object.defineProperty, Ie = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && fv(t, e, i), i;
};
const fr = class fr extends Le {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Bl(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : dh.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
        <header @pointerdown=${this.onHeaderDown}><div><h2>${i}</h2>${s ? L : y`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Bl(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${s ? y`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? y`<div class="err">${t}</div>` : y`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : L}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${s ? y`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? y`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : L}
          ${e.length ? y`<div class="err">${e.map((o) => y`<div>• ${o}</div>`)}</div>` : L}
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
fr.styles = _s;
let le = fr;
Ie([
  U()
], le.prototype, "mode");
Ie([
  U()
], le.prototype, "typeId");
Ie([
  U()
], le.prototype, "typeName");
Ie([
  U()
], le.prototype, "desc");
Ie([
  U({ attribute: !1 })
], le.prototype, "taken");
Ie([
  U({ attribute: !1 })
], le.prototype, "problems");
Ie([
  U({ attribute: !1 })
], le.prototype, "usedBy");
Ie([
  D()
], le.prototype, "name");
Ie([
  D()
], le.prototype, "newId");
Ie([
  D()
], le.prototype, "text");
Ie([
  D()
], le.prototype, "replace");
zt("yaac-type-dialog", le);
function fh(n, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(n.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(n.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function mv(n) {
  try {
    const t = JSON.parse(n);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Aa(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Hl(n, t, e, s) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(sd).filter((d) => n.catalog.has(d.type)).map((d) => {
    const h = n.newId(d.type, i);
    return i.add(h), o.set(d.id, h), { ...structuredClone(d), id: h, x: d.x + e, y: d.y + s };
  }), r = t.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] }));
  pf(a);
  const c = new gn(a, r);
  return c.label = l("Paste"), c;
}
function yv(n, t, e, s) {
  const i = fh(n, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function gv(n, t) {
  const e = `snip_${n.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let i = e;
  for (let o = 2; s.has(i); o++) i = `${e}_${o}`;
  return i;
}
function vv(n) {
  const t = n.length;
  return t >= 4 && n[t - 2].x === n[t - 3].x && n[t - 2].y !== n[t - 3].y ? n[t - 3].y : n[t - 1].y;
}
function Ga(n, t = {}) {
  if (!(n != null && n.commutative)) return [];
  const e = ce(n, t), s = n.commutative.filter((i) => i in e);
  return s.length >= 2 ? s : [];
}
function Wl(n, t, e, s) {
  var a, r;
  const i = new Map(n.map((c) => [c.id, At({ ...c, ...s == null ? void 0 : s.get(c.id) }, Q(e.catalog, c))])), o = [];
  for (const c of t) {
    const d = (a = i.get(c.from[0])) == null ? void 0 : a.find((p) => p.dir === "out" && p.name === c.from[1]), h = (r = i.get(c.to[0])) == null ? void 0 : r.find((p) => p.dir === "in" && p.name === c.to[1]);
    d && h && o.push({ to: c.to, a: d, b: h });
  }
  return o;
}
function to(n, t, e, s = "source") {
  const i = /* @__PURE__ */ new Map();
  for (const a of e) (i.get(a.to[0]) ?? i.set(a.to[0], []).get(a.to[0])).push(a);
  const o = [];
  for (const a of n) {
    const r = i.get(a.id);
    if (!r || r.length < 2) continue;
    const c = Ga(Q(t.catalog, a), a.params);
    if (!c.length || c.some((u) => a.tparams && u in a.tparams)) continue;
    const d = [];
    for (const u of c) {
      const m = r.filter((b) => b.to[1] === u);
      m.length === 1 && Jo(m[0].a, m[0].b) && d.push({ port: u, y: s === "approach" ? m[0].via ?? m[0].a.y : m[0].a.y, s: m[0].a.y, i: d.length });
    }
    const h = [...d].sort((u, m) => u.y - m.y || u.s - m.s || u.i - m.i), p = {};
    h.forEach((u, m) => {
      u.port !== d[m].port && (p[u.port] = d[m].port);
    }), Object.keys(p).length && o.push({ id: a.id, map: p });
  }
  return o;
}
function bv(n, t) {
  const e = new Map(t.map((s) => [s.id, s.map]));
  return n.map((s) => {
    var i;
    return { ...s, to: [s.to[0], ((i = e.get(s.to[0])) == null ? void 0 : i[s.to[1]]) ?? s.to[1]] };
  });
}
function Vl(n, t) {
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
function xv(n) {
  return n.map((t) => ({ id: t.id, map: Object.fromEntries(Object.entries(t.map).map(([e, s]) => [s, e])) }));
}
function $v(n, t, e) {
  const s = new Set(Ga(Q(n.catalog, t), t.params)), i = Object.keys(e), o = new Set(Object.values(e));
  return i.every((a) => s.has(a) && o.has(a)) && o.size === i.length;
}
class vi {
  constructor(t, e = l("Untangle inputs")) {
    this.swaps = t, this.label = e, this.prev = [], this.prevTo = /* @__PURE__ */ new Map();
  }
  do(t) {
    var e;
    this.prev = [], this.prevTo.clear();
    for (const { id: s, map: i } of this.swaps) {
      const o = t.block(s);
      if (!o || !$v(t, o, i)) continue;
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
function bi(n) {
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
function wv(n, t) {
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
const ql = 1600, kv = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], Mv = 2, Kl = T, Sv = 2 * T, jo = 4, Gl = 5 * T, _v = 2, Ov = [1, 3 / 4, 9 / 16], Ev = 1.25, Tv = 3, Av = 6, Cv = 2 * T, Nv = 26, Pv = 4, Lv = 4 * T, Iv = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), ma = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;
function Rv(n, t, e) {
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
function Xl(n, t, e, s, i = /* @__PURE__ */ new Set(), o = Kl) {
  var Kt, nt, ot;
  const a = new Map(n.map((M) => [M.id, M])), r = (M) => {
    const C = a.get(M);
    return Vt(Q(e.catalog, C), C.params, C.comment);
  }, c = new Map(n.map((M) => [M.id, Wc(M, r(M.id).w)])), d = (M) => c.get(M).ext, h = (M) => Object.keys(ce(Q(e.catalog, a.get(M)), a.get(M).params)), p = new Map(
    n.map((M) => {
      const C = new Set(h(M.id).filter((j) => !i.has(`${M.id}.${j}`)));
      return [M.id, Ju(M, Q(e.catalog, M), C)];
    })
  ), u = (M) => Math.max(d(M), p.get(M)), m = new Map(n.map((M) => [M.id, []])), b = new Map(n.map((M) => [M.id, []]));
  for (const M of t)
    M.from[0] !== M.to[0] && ((Kt = m.get(M.to[0])) == null || Kt.push(M), (nt = b.get(M.from[0])) == null || nt.push(M));
  for (const [M, C] of m) {
    const j = h(M);
    C.sort((q, H) => j.indexOf(q.to[1]) - j.indexOf(H.to[1]));
  }
  const f = (M) => !m.get(M).length, x = (M) => new Set(m.get(M).filter((C) => f(C.from[0])).map((C) => C.from[0])), g = (M) => new Set(b.get(M).map((C) => C.to[0])), v = (M, C) => {
    const j = /* @__PURE__ */ new Set([M]), q = [M];
    for (; q.length; )
      for (const H of g(q.pop())) {
        if (H === C) return !0;
        j.has(H) || j.add(H) && q.push(H);
      }
    return !1;
  }, $ = new Set(n.filter((M) => x(M.id).size >= jo).map((M) => M.id)), S = (M, C) => M !== C && $.has(C) && !v(M, C) && !v(C, M), k = new Set([...$].filter((M) => [...x(M)].some((C) => [...g(C)].some((j) => S(M, j))))), _ = (M) => {
    const C = new Set(m.get(M).map((j) => j.from[0]));
    return C.size === 1 ? [...C][0] : void 0;
  }, N = (M) => {
    var W;
    const C = a.get(_(M)), j = Object.keys(((W = Q(e.catalog, C)) == null ? void 0 : W.outputs) ?? {}), q = At({ ...C, x: 0, y: 0 }, Q(e.catalog, C)).filter((Z) => Z.dir === "out"), H = (Z) => {
      var it;
      return ((it = q.find((K) => K.name === Z)) == null ? void 0 : it.y) ?? j.indexOf(Z);
    };
    return Math.min(...m.get(M).map((Z) => H(Z.from[1])));
  }, w = (M) => ma.test(a.get(M).type) && !f(M), P = (M) => {
    var C;
    return w(M) || !f(M) && !b.get(M).length && ((C = Q(e.catalog, a.get(M))) == null ? void 0 : C.category) === "io" && !$.has(M);
  }, F = new Map(n.map((M) => [M.id, []])), G = /* @__PURE__ */ new Map(), X = (M) => {
    G.set(M, 1);
    for (const C of b.get(M)) {
      const j = C.to[0];
      G.get(j) !== 1 && (F.get(M).includes(j) || F.get(M).push(j), G.has(j) || X(j));
    }
    G.set(M, 2);
  }, st = [...n].sort((M, C) => M.y - C.y || M.x - C.x);
  st.forEach((M) => f(M.id) && !G.has(M.id) && X(M.id)), st.forEach((M) => !G.has(M.id) && X(M.id));
  const et = new Map(n.map((M) => [M.id, /* @__PURE__ */ new Set()]));
  for (const [M, C] of F) for (const j of C) et.get(j).add(M);
  const at = /* @__PURE__ */ new Map(), Lt = /* @__PURE__ */ new Map(), Re = /* @__PURE__ */ new Map();
  let Et = 0;
  const ge = (M, C) => {
    at.set(M, C);
    let j = m.get(M).filter((Z) => et.get(M).has(Z.from[0]));
    const q = j.filter((Z) => !at.has(Z.from[0]) && !(k.has(M) && f(Z.from[0]))), H = (Z) => !(s.skipControl && Iv.has(Z.to[1]));
    let W = q.find((Z) => H(Z) && !f(Z.from[0])) ?? q.find(H) ?? q.find((Z) => !f(Z.from[0]));
    W && new Set(q.slice(0, q.indexOf(W)).map((Z) => Z.from[0])).size >= Mv && (W = q.find(H) ?? W), W && (Lt.set(M, W), ge(W.from[0], C)), k.has(M) && (j = [...j.filter((Z) => g(Z.from[0]).size < 2), ...j.filter((Z) => g(Z.from[0]).size >= 2)]);
    for (const Z of j)
      at.has(Z.from[0]) || (Re.set(Z.from[0], M), ge(Z.from[0], Et++));
  }, Gs = Rv(
    st.filter((M) => ma.test(M.type) || !b.get(M.id).length && !f(M.id)).map((M) => M.id),
    (M) => b.get(M).length ? void 0 : _(M),
    N
  ).map((M) => a.get(M));
  for (const M of Gs) at.has(M.id) || ge(M.id, Et++);
  for (const M of st) at.has(M.id) || ge(M.id, Et++);
  const Se = (M) => new Set(m.get(M).filter((C) => C.from[0] !== M && !et.get(M).has(C.from[0])).map((C) => C.from.join("."))).size, oi = (M) => new Set(m.get(M).filter((C) => f(C.from[0])).map((C) => C.from.join("."))).size, De = [], _e = /* @__PURE__ */ new Set(), ai = (M) => {
    _e.add(M), F.get(M).forEach((C) => !_e.has(C) && ai(C)), De.push(M);
  };
  st.forEach((M) => !_e.has(M.id) && ai(M.id)), De.reverse();
  const ve = /* @__PURE__ */ new Map();
  if ((s.fold ?? 1) > 1) {
    for (const M of [...Re.keys()].filter(f).sort((C, j) => at.get(C) - at.get(j))) {
      const C = Re.get(M);
      ve.set(C, [...ve.get(C) ?? [], M]);
    }
    for (const [M, C] of ve) (C.length < jo || k.has(M)) && ve.delete(M);
  }
  const A = /* @__PURE__ */ new Map();
  if (s.centre)
    for (let M = 0; M < Et; M++) {
      const C = De.find((j) => at.get(j) === M && !f(j));
      C && oi(C) >= jo && !ve.has(C) && !k.has(C) && A.set(M, C);
    }
  const E = new Set(A.values()), O = (M) => {
    const C = oi(M), j = E.has(M) ? Math.ceil((C - 1) / 2) : C - 1;
    return j >= 3 ? (j - 1 + Se(M)) * T + Gl : 0;
  }, I = (M, C) => Math.ceil((r(M).w + Math.max(s.gap, d(M) + u(C) + 30, O(C) + (ve.has(C) ? d(M) : 0))) / T) * T, V = [], Y = /* @__PURE__ */ new Map(), ut = (M) => {
    const C = Y.get(M);
    return C.run.get(M).back + C.col.get(M) * C.run.get(M).cs;
  }, ft = /* @__PURE__ */ new Map();
  for (const [M, C] of ve) {
    const j = (ot = Lt.get(M)) == null ? void 0 : ot.from[0], q = j !== void 0 && f(j) && at.get(j) === at.get(M) ? [j] : [], H = [...q, ...C], W = [], Z = (z) => `${r(z).w}x${r(z).h}`;
    for (const z of s.runs ? H : [])
      W.length && Z(W[W.length - 1][0]) === Z(z) ? W[W.length - 1].push(z) : W.push([z]);
    for (let z = 0; z < W.length && W.length > 1; )
      W[z].length >= Tv ? z++ : z ? W.splice(z - 1, 2, [...W[z - 1], ...W[z]]) : W.splice(0, 2, [...W[0], ...W[1]]);
    W.length || W.push(H);
    const it = { to: M, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    V.push(it);
    let K = 0;
    for (const z of W) {
      const tt = Math.min(s.fold, Math.max(W.length > 1 ? Math.min(2, z.length) : 1, Math.floor(z.length / 2))), Tt = Math.max(...z.map(u)) + Math.max(...z.map((Mt) => r(Mt).w + d(Mt))), ee = (Mt) => Math.max(s.gap, d(Mt) + u(M) + 30, Math.max(Gl, O(M) - K * T) + d(Mt)), Gt = { cs: Math.ceil((Tt + Cv) / T) * T, back: Math.ceil(Math.max(...z.map((Mt) => r(Mt).w + ee(Mt))) / T) * T, right: 0 }, Xt = z.filter((Mt) => !q.includes(Mt));
      for (const Mt of z) {
        const jt = Xt.indexOf(Mt);
        it.col.set(Mt, jt < 0 ? 0 : s.farFirst ? tt - 1 - jt % tt : (jt + z.length - Xt.length) % tt), it.run.set(Mt, Gt), Y.set(Mt, it);
      }
      K += z.length;
    }
    ft.set(M, Math.ceil(Math.max(...H.map((z) => ut(z) + u(z))) / T) * T);
  }
  const Ot = (M, C) => {
    var j;
    return ((j = Y.get(M)) == null ? void 0 : j.to) === C ? ut(M) : I(M, C);
  }, Ct = (M) => {
    const C = new Map(n.map((H) => [H.id, 0]));
    for (const H of V) {
      const W = Math.max(...[...H.col.keys()].map(ut));
      for (const Z of H.col.keys()) C.set(Z, W - ut(Z));
    }
    const j = () => {
      for (const H of De)
        for (const W of F.get(H))
          M.has(`${H}>${W}`) || C.set(W, Math.max(C.get(W), C.get(H) + Math.max(Ot(H, W), f(H) ? 0 : ft.get(W) ?? 0)));
    };
    j();
    for (let H = 0; !s.ragged && H < 8; H++) {
      const W = [...new Set(C.values())].sort((it, K) => it - K), Z = /* @__PURE__ */ new Map();
      for (let it = W.length - 1; it >= 0; it--) Z.set(W[it], it + 1 < W.length && W[it + 1] - W[it] <= Sv ? Z.get(W[it + 1]) : W[it]);
      if (W.every((it) => Z.get(it) === it)) break;
      for (const [it, K] of C) C.set(it, Z.get(K));
      j();
    }
    const q = Math.ceil(Math.max(0, ...n.filter((H) => !P(H.id)).map((H) => C.get(H.id) + r(H.id).w + s.gap)) / T) * T;
    for (const H of n) P(H.id) && C.set(H.id, Math.max(C.get(H.id), q));
    return { x: C, width: Math.max(0, ...n.map((H) => C.get(H.id) + r(H.id).w)) };
  };
  let $t = Ct(/* @__PURE__ */ new Set());
  if (s.wrap && !ve.size && $t.width > ql) {
    const M = (q, H) => {
      for (const W of et.get(q)) H.has(W) || (H.add(W), M(W, H));
      return H;
    }, C = /* @__PURE__ */ new Map();
    for (let q = 0; q < Et; q++) {
      const H = /* @__PURE__ */ new Set();
      for (const it of n) at.get(it.id) === q && M(it.id, H);
      const W = /* @__PURE__ */ new Set([q, ...[...H].filter((it) => !f(it)).map((it) => at.get(it))]), Z = [];
      for (const [it, K] of F) for (const z of K) W.has(at.get(it)) && !W.has(at.get(z)) && Z.push(`${it}>${z}`);
      Z.length && C.set([...W].sort().join(","), Z);
    }
    const j = /* @__PURE__ */ new Set();
    for (let q = 0; q < 6 && $t.width > ql; q++) {
      let H = null;
      for (const W of C.values()) {
        if (W.every((K) => j.has(K))) continue;
        const Z = /* @__PURE__ */ new Set([...j, ...W]);
        if (n.some((K) => et.get(K.id).size && [...et.get(K.id)].every((z) => Z.has(`${z}>${K.id}`)))) continue;
        const it = Ct(Z);
        (!H || it.width < H.c.width) && (H = { links: W, c: it });
      }
      if (!H || H.c.width > $t.width * 0.9) break;
      H.links.forEach((W) => j.add(W)), $t = H.c;
    }
  }
  const gt = $t.x;
  for (const M of V) {
    const C = [...M.col.keys()], j = (q) => gt.get(M.to) - ut(q);
    if (C.every((q) => j(q) >= gt.get(q) && F.get(q).every((H) => j(q) + Ot(q, H) <= gt.get(H)))) for (const q of C) gt.set(q, j(q));
    for (const q of C) {
      const H = M.run.get(q);
      H.right = Math.max(H.right, gt.get(q) + r(q).w + d(q));
    }
    M.right = Math.max(...C.map((q) => M.run.get(q).right));
  }
  const vt = (M, C, j) => {
    var q;
    return ((q = At({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).find((H) => H.dir === C && H.name === j)) == null ? void 0 : q.y) ?? 0;
  }, _t = (M) => {
    const C = new Set(b.get(M).map((j) => j.from[1]));
    return At({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M))).filter((j) => j.dir === "out" && C.has(j.name)).map((j) => j.y).sort((j, q) => j - q);
  }, It = (M) => {
    var C;
    return ((C = At({ ...a.get(M), x: 0, y: 0 }, Q(e.catalog, a.get(M)))[0]) == null ? void 0 : C.y) ?? 0;
  }, de = (M) => {
    const C = /* @__PURE__ */ new Map(), j = [], q = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), W = (K, z) => {
      const tt = Lt.get(K), Tt = h(K), ee = Math.min(...m.get(K).filter((Gt) => Gt.from[0] === z).map((Gt) => Tt.indexOf(Gt.to[1])));
      return tt && C.has(K) && ee > Tt.indexOf(tt.to[1]) ? C.get(K).y + vt(K, "in", tt.to[1]) : -1 / 0;
    };
    let Z = 0, it = -1 / 0;
    for (let K = 0; K < Et; K++) {
      const z = De.filter((B) => at.get(B) === K);
      if (!z.length) continue;
      const tt = /* @__PURE__ */ new Map();
      for (const B of z) {
        const J = Lt.get(B);
        tt.set(B, J && tt.has(J.from[0]) ? tt.get(J.from[0]) + vt(J.from[0], "out", J.from[1]) - vt(B, "in", J.to[1]) : 0);
      }
      for (const B of z) {
        let J = 0;
        for (const Ft of m.get(B)) {
          const Jt = Ft.from[0];
          if (Ft === Lt.get(B) || !tt.has(Jt) || Jt === B) continue;
          const ri = gt.get(Jt) + r(Jt).w, li = gt.get(B), An = z.filter((Oe) => Oe !== Jt && Oe !== B && gt.get(Oe) < li && gt.get(Oe) + r(Oe).w > ri);
          if (!An.length) continue;
          const mo = tt.get(B) + vt(B, "in", Ft.to[1]), Nh = An.map((Oe) => tt.get(Oe) - 16), br = An.map((Oe) => tt.get(Oe) + r(Oe).h + c.get(Oe).h);
          mo > Math.min(...Nh) && mo < Math.max(...br) && (J = Math.max(J, Math.max(...br) + pt - mo));
        }
        if (!J) continue;
        J = Math.ceil(J / T) * T;
        const lt = /* @__PURE__ */ new Set([B]);
        for (const Ft of z) {
          const Jt = Lt.get(Ft);
          Jt && lt.has(Jt.from[0]) && lt.add(Ft);
        }
        for (const Ft of lt) tt.set(Ft, tt.get(Ft) + J);
      }
      const Tt = M.get(K) ?? 0;
      if (Tt)
        for (const B of z) f(B) || tt.set(B, tt.get(B) + Tt);
      const ee = Math.min(...tt.values()), Gt = ee - Bv(pt - (tt.get(z[0]) - ee + It(z[0])), T), Xt = z.map((B) => {
        const J = r(B);
        return { id: B, x: gt.get(B) - u(B), dy: tt.get(B) - Gt, w: J.w + u(B) + d(B), h: J.h + c.get(B).h };
      });
      for (const B of z) {
        const J = Lt.get(B);
        if (!J || !tt.has(J.from[0])) continue;
        const lt = gt.get(J.from[0]) + r(J.from[0]).w;
        gt.get(B) > lt && Xt.push({ id: "", x: lt, dy: tt.get(B) - Gt + vt(B, "in", J.to[1]), w: gt.get(B) - lt, h: 0, row: !0 });
      }
      const Mt = z.length === 1 && f(z[0]) ? z : [], jt = Mt.length ? Y.get(z[0]) : void 0, se = jt ? _t(z[0]) : [];
      if (jt && se.length) {
        const B = gt.get(z[0]) + r(z[0]).w, J = jt.right;
        J > B && Xt.push({ id: "", x: B, dy: Xt[0].dy + se[0], w: J - B, h: se[se.length - 1] - se[0] });
      }
      if (!jt)
        for (const B of z)
          for (const J of b.get(B)) {
            const lt = V.find((Jt) => Jt.to === J.to[0]), Ft = gt.get(B) + r(B).w;
            lt && at.get(lt.to) !== K && lt.right > Ft && Xt.push({ id: "", x: Ft, dy: tt.get(B) - Gt + vt(B, "out", J.from[1]), w: lt.right - Ft, h: 0 });
          }
      const be = (B, J) => B.src && (Mt.length || J.id && f(J.id)) || B.out && (xe || J.id && P(J.id)) ? Math.min(B.lines && o === Kl ? pt : o, s.vgap) : s.vgap, _h = (B, J, lt) => B.row ? lt.wire ? J > lt.y - T && J < lt.y + lt.h + T : J > lt.y - pt && J < lt.y + lt.h + pt + 2 : !B.id && lt.wire ? J < lt.y + lt.h + T && lt.y < J + B.h + T : B.id ? lt.wire ? J - 16 - pt < lt.y + lt.h && lt.y < J + B.h + T : J < lt.y + lt.h + Math.max(be(lt, B), jt && lt.src ? Nv : 0) && lt.y < J + B.h : J < lt.y + lt.h + be(lt, B) && lt.y - pt < J + B.h, vr = (B) => Xt.some((J) => j.some((lt) => J.x < lt.x + lt.w + 30 && lt.x < J.x + J.w + 30 && _h(J, B + J.dy, lt))), Oh = jt ? Math.max(H.get(jt) ?? -1 / 0, W(jt.to, z[0])) : 0, Eh = jt && Math.max(q.get(at.get(jt.to)) ?? 0, se.length ? Math.ceil((Oh + T - se[0] - Xt[0].dy) / T) * T : 0), xe = z.length === 1 && P(z[0]) ? m.get(z[0])[0] : void 0, Th = z.some((B) => k.has(B)) ? Math.min(Z, Math.max(0, it)) : xe && C.has(xe.from[0]) ? Math.min(Z, C.get(xe.from[0]).y) : Z, Ah = xe ? [...g(xe.from[0])].filter((B) => B !== z[0] && C.has(B) && P(B)).map((B) => C.get(B).y) : [];
      let he = Eh ?? Math.floor(Math.max(Th, ...Ah) / T) * T;
      const Ch = (B, J) => C.get(J).x - (gt.get(B) + r(B).w) <= I(B, J), Os = (jt || Mt.some((B) => [...g(B)].some((J) => k.has(J))) ? [] : Mt).flatMap((B) => b.get(B).filter((J) => C.has(J.to[0]) && !E.has(J.to[0]) && Ch(B, J.to[0])).map((J) => ({ id: B, w: J })))[0], Tn = Os ? C.get(Os.w.to[0]).y + vt(Os.w.to[0], "in", Os.w.to[1]) - vt(Os.id, "out", Os.w.from[1]) - (tt.get(Os.id) - Gt) : (
        // (an output: level with the output feeding it)
        xe && C.has(xe.from[0]) && C.get(xe.from[0]).y + vt(xe.from[0], "out", xe.from[1]) - vt(z[0], "in", xe.to[1]) - Xt[0].dy
      );
      if (Tn !== void 0 && Tn !== !1 && Tn >= he && !vr(Tn)) he = Tn;
      else for (; vr(he); ) he += T;
      for (const B of Xt) {
        if (!B.id) {
          B.row || j.push({ x: B.x, y: he + B.dy, w: B.w, h: B.h, src: !0, wire: !0 });
          continue;
        }
        C.set(B.id, { x: B.x + u(B.id), y: he + B.dy }), j.push({ x: B.x, y: he + B.dy - 16, w: B.w, h: B.h + 16, src: f(B.id), out: P(B.id), lines: c.get(B.id).h > 21 });
        const J = Y.get(B.id), lt = J ? _t(B.id) : [];
        J && lt.length && H.set(J, Math.max(H.get(J) ?? -1 / 0, he + B.dy + lt[lt.length - 1]));
        const Ft = ve.has(B.id) ? Lt.get(B.id) : void 0;
        if (Ft && tt.has(Ft.from[0])) {
          const Jt = Ft.from[0], ri = gt.get(Jt) + r(Jt).w, li = he + B.dy + vt(B.id, "in", Ft.to[1]), An = he + tt.get(Jt) - Gt + r(Jt).h + c.get(Jt).h;
          j.push({ x: ri, y: li, w: gt.get(B.id) - ri, h: Math.max(0, An - li), src: !0, wire: !0 });
        }
      }
      q.set(K, he), z.some((B) => k.has(B)) && (it = he), Z = Math.max(Z, he);
    }
    return C;
  };
  let Nt = de(/* @__PURE__ */ new Map());
  const qt = /* @__PURE__ */ new Map();
  for (const [M, C] of A) {
    const j = Nt.get(C), q = m.get(C).filter((W) => f(W.from[0]) && Nt.has(W.from[0])).map((W) => Nt.get(W.from[0]).y + vt(W.from[0], "out", W.from[1]) - j.y - vt(C, "in", W.to[1])).sort((W, Z) => W - Z), H = Math.round(q[q.length >> 1] / T) * T;
    H >= T && qt.set(M, H);
  }
  return qt.size && (Nt = de(qt)), Nt;
}
function Jl(n, t, e) {
  const s = t.flatMap((i) => {
    const o = n.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = Q(e.catalog, i);
    return [Wt(a, r), ...Ms(a, r)].filter((c) => !!c);
  });
  return s.length ? {
    w: Math.max(...s.map((i) => i.x + i.w)) - Math.min(...s.map((i) => i.x)),
    h: Math.max(...s.map((i) => i.y + i.h)) - Math.min(...s.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function xi(n, t, e, s, i, o) {
  const a = (u) => {
    const { w: m, h: b } = Jl(u, n, e);
    return b / Math.max(m, 1);
  }, r = (u) => Math.min(...Ov.map((m) => Math.max(u / m, m / u))), c = Xl(n, t, e, s, i, o);
  if (a(c) <= _v) return c;
  const d = (u) => {
    const { w: m, h: b } = Jl(u, n, e);
    return (Ni(n, t, e, u) + m * b / 1e3) * (1 + (r(b / Math.max(m, 1)) - 1) / 4);
  };
  let h = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const p = /* @__PURE__ */ new Set();
  for (let u = 2; u <= Av; u++)
    for (const m of [!0, !1])
      for (const b of [!1, !0]) {
        const f = Xl(n, t, e, { ...s, fold: u, farFirst: b, runs: m }, i, o), x = Xa(f);
        if (p.has(x)) continue;
        p.add(x);
        const g = { pos: f, off: Math.max(r(a(f)), Ev), cost: d(f) };
        (g.off < h.off - 1e-6 || g.off < h.off + 1e-6 && g.cost < h.cost) && (h = g);
      }
  return h.pos;
}
const Yl = (n) => n.slice(1, -1).filter((t, e) => n[e].x === t.x != (t.x === n[e + 2].x)).length;
function Dv(n, t, e, s, i) {
  const o = new Map(t.map((d) => [d.id, d])), a = /* @__PURE__ */ new Map();
  for (const d of e) for (const h of /* @__PURE__ */ new Set([d.from[0], d.to[0]])) a.set(h, (a.get(h) ?? 0) + 1);
  const r = (d, h) => {
    const p = { ...o.get(d), ...n.get(d) }, u = Q(s.catalog, p);
    return [Wt(p, u), ...Ms(p, u)].filter((m) => !!m).map((m) => ({ x: m.x - h, y: m.y - h, w: m.w + 2 * h, h: m.h + 2 * h }));
  };
  let c = eo(n, t, e, s);
  for (let d = 0; d < c.routes.length; d++) {
    const h = c.routes[d], p = Yl(h);
    if (!p) continue;
    let u = { y: h[0].y, len: -1 };
    for (let f = 1; f < h.length; f++) h[f].y === h[f - 1].y && Math.abs(h[f].x - h[f - 1].x) > u.len && (u = { y: h[f].y, len: Math.abs(h[f].x - h[f - 1].x) });
    const [m, b] = c.ends[d];
    for (const [f, x] of [[m, u.y - h[0].y], [b, u.y - h[h.length - 1].y]]) {
      if (a.get(f) !== 1 || !x || Math.abs(x) > Lv) continue;
      const g = n.get(f);
      g.y += x;
      const v = r(f, Pv), S = !t.some((_) => _.id !== f && r(_.id, 0).some((N) => v.some((w) => _a(w, N)))) ? eo(n, t, e, s) : void 0, k = S && Yl(S.routes[d]) < p ? an(ps(n, t, e, s)) : 1 / 0;
      if (k <= i) {
        i = k, c = S;
        break;
      }
      g.y -= x;
    }
  }
  return i;
}
function Ni(n, t, e, s) {
  const i = new Map(n.map((h) => [h.id, { ...h, ...s.get(h.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const h of t) {
    const p = i.get(h.from[0]), u = i.get(h.to[0]);
    if (!p || !u) continue;
    const m = At(p, Q(e.catalog, p)).find((f) => f.dir === "out" && f.name === h.from[1]), b = At(u, Q(e.catalog, u)).find((f) => f.dir === "in" && f.name === h.to[1]);
    !m || !b || (o.push({ x1: m.x, y1: m.y, x2: b.x, y2: b.y }), a += Math.abs(b.x - m.x) + Math.abs(b.y - m.y), Math.abs(b.y - m.y) > 1 && r++, b.x < m.x && c++);
  }
  let d = 0;
  for (let h = 0; h < o.length; h++)
    for (let p = h + 1; p < o.length; p++) {
      const u = o[h], m = o[p];
      Math.min(u.x2, m.x2) - Math.max(u.x1, m.x1) > 0 && (u.y1 - m.y1) * (u.y2 - m.y2) < 0 && d++;
    }
  return d * 1e3 + c * 500 + r * 40 + a / 10;
}
const Zl = 2 * pt, jv = 6;
function zv(n, t, e, s, i, o, a, r) {
  const c = t.map((w) => Vt(Q(i.catalog, w), w.params, w.comment)), d = Math.max(...c.map((w) => w.w)), h = c.reduce((w, P) => w + P.h, 0) + (t.length - 1) * Zl, p = [], u = [];
  for (const w of e) {
    const P = { ...w, ...n.get(w.id) }, F = Q(i.catalog, P), G = Ms(P, F).filter((et) => !!et), X = new Set(Object.keys(ce(F, P.params)).filter((et) => !o.has(`${w.id}.${et}`))), st = Pa(P, F, X).map((et) => ({ x: P.x + et.x, y: P.y + et.y, w: et.w, h: et.h }));
    p.push(Wt(P, F), ...G), u.push(...[Wt(P, F), ...st].map((et) => ({ r: et, gap: T })), ...G.map((et) => ({ r: et, gap: 0 })));
  }
  for (const w of eo(n, e, s, i).routes)
    for (let P = 1; P < w.length; P++) {
      const [F, G] = [w[P - 1], w[P]];
      u.push({ r: { x: Math.min(F.x, G.x), y: Math.min(F.y, G.y), w: Math.abs(G.x - F.x), h: Math.abs(G.y - F.y) }, gap: T });
    }
  const m = {
    x: Math.min(...p.map((w) => w.x)),
    y: Math.min(...p.map((w) => w.y)),
    r: Math.max(...p.map((w) => w.x + w.w)),
    b: Math.max(...p.map((w) => w.y + w.h))
  }, b = (w) => {
    const P = u.filter(({ r: F }) => F.x < w + d + T && F.x + F.w > w - T);
    return Math.floor(((P.length ? Math.min(...P.map(({ r: F, gap: G }) => F.y - G)) : m.y) - h) / T) * T;
  }, f = /* @__PURE__ */ new Map();
  for (const w of s) w.from[0] !== w.to[0] && f.set(w.to[0], (f.get(w.to[0]) ?? /* @__PURE__ */ new Set()).add(w.to[1]));
  const x = e.filter((w) => f.has(w.id) && !ma.test(w.type)).map((w) => ({ id: w.id, ...n.get(w.id) })).sort((w, P) => f.get(P.id).size - f.get(w.id).size || w.x - P.x || w.y - P.y)[0], g = wt(a.x, T), v = [];
  if (x) {
    const w = Math.max(g, Math.floor((m.r - d) / T) * T);
    for (let P = wt(x.x, T); !v.length || P >= w; P -= T) v.push(P);
  }
  const $ = [.../* @__PURE__ */ new Set([...v, g])].map((w, P) => {
    const F = b(w);
    return { x: w, y: F, i: P, area: (Math.max(m.r, w + d) - Math.min(m.x, w)) * (m.b - Math.min(m.y, F)) };
  }).sort((w, P) => w.area - P.area || w.i - P.i), S = $.slice(0, jv - 1);
  S.some((w) => w.x === g) || S.push($.find((w) => w.x === g));
  const k = (w, P) => {
    let F = P;
    return t.map((G, X) => {
      const st = { ...G, x: w, y: F };
      return F += c[X].h + Zl, st;
    });
  };
  let _;
  for (const w of S) {
    const P = k(w.x, w.y), F = an(ps(n, e, s, i, P));
    if ((!_ || F < _.left) && (_ = { y: w.y, placed: P, left: F }), F <= r) break;
  }
  const N = Math.max(0, wt(a.y, T) - _.y);
  if (N) for (const w of n.values()) w.y += N;
  for (const w of _.placed) n.set(w.id, { x: w.x, y: w.y + N });
  return _.left;
}
function Ql(n, t, e, s = [], i) {
  const o = n.filter((g) => g.type !== Xe);
  if (o.length < 2) return [];
  const a = new Set(o.map((g) => g.id)), r = new Map(o.map((g) => [g.id, g])), c = t.filter((g) => a.has(g.from[0]) && a.has(g.to[0])).map((g) => ({ ...g, to: [...g.to] })), d = (i == null ? void 0 : i.x) ?? Math.min(...n.map((g) => g.x)), h = n.filter((g) => g.type === Xe).sort((g, v) => g.y - v.y || g.x - v.x), p = (i == null ? void 0 : i.y) ?? Math.min(...n.map((g) => g.y)), u = Math.ceil((p - pt) / T) * T + pt, m = new Set(t.map((g) => `${g.to[0]}.${g.to[1]}`)), b = /* @__PURE__ */ new Set(), f = [], x = (g) => new Map([...g].map(([v, $]) => [v, Pi(r.get(v), $.x + d, $.y + u, e)]));
  for (const g of kv) {
    let v = xi(o, c, e, g, m), $ = c;
    const S = to(o, e, Wl(o, c, e, v));
    if (S.length) {
      $ = bv(c, S);
      const w = xi(o, $, e, g, m);
      !to(o, e, Wl(o, $, e, w)).length && Ni(o, $, e, w) <= Ni(o, $, e, v) && (v = w);
    }
    let k = x(v);
    const _ = Xa(k) + (S.length ? JSON.stringify(S) : "");
    if (b.has(_)) continue;
    b.add(_);
    let N;
    f.push({
      name: g.name,
      result: () => {
        if (!N) {
          let w = zo(k, o, $, e);
          if (w) {
            const P = x(xi(o, $, e, g, m, g.vgap)), F = zo(P, o, $, e);
            F < w && ([k, w] = [P, F]);
          }
          if (w) {
            const P = x(xi(o, $, e, { ...g, ragged: !0 }, m)), F = zo(P, o, $, e);
            F < w && ([k, w] = [P, F]);
          }
          w = Dv(k, o, $, e, w), h.length && (w = zv(k, h, o, $, e, m, { x: d, y: p }, w)), s.length && Hv(k, n, s, e), N = { name: g.name, pos: k, score: Ni(o, $, e, k), left: w, swaps: S };
        }
        return N;
      }
    });
  }
  return f;
}
function tc(n, t) {
  if (!n.length || !n[0].result().left) return n;
  const e = n.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let s = e[0];
  for (const i of e)
    if (i.result().left < s.result().left && (s = i), !s.result().left) break;
  return [s, ...n.filter((i) => i !== s)];
}
const Bv = (n, t) => (n % t + t) % t, Xa = (n) => [...n].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), Rs = 2 * T;
function Fv(n) {
  return { x: Math.ceil((n.x + Rs) / T) * T, y: n.y + Ic + T };
}
function Uv(n, t, e, s) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const d = { ...r, ...c }, h = Q(s.catalog, r);
    return [Wt(d, h), ...Ms(d, h)].filter((p) => !!p);
  });
  if (!i.length) return { width: n.params.width, height: n.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + Rs, a = Math.max(...i.map((r) => r.y + r.h)) + Rs;
  return {
    width: Math.max(80, Math.ceil((o - n.x) / T) * T),
    height: Math.max(60, Math.ceil((a - n.y) / T) * T)
  };
}
function Hv(n, t, e, s) {
  const i = (c) => {
    const d = Q(s.catalog, c);
    return [Wt(c, d), ...Ms(c, d)].filter((h) => !!h);
  }, o = t.flatMap((c) => n.has(c.id) ? i({ ...c, ...n.get(c.id) }) : []).map((c) => ({ x: c.x - Rs, y: c.y - Rs, w: c.w + 2 * Rs, h: c.h + 2 * Rs })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, d) => !o.some((h) => a.some((p) => _a({ ...h, x: h.x + c, y: h.y + d }, p)));
  for (let c = 0; c < 400; c++) {
    let d = null;
    for (let h = -c; h <= c; h++)
      for (const [p, u] of [[h, -c], [h, c], [-c, h], [c, h]])
        d && Math.hypot(p, u) >= Math.hypot(...d) || r(p * T, u * T) && (d = [p, u]);
    if (d) {
      for (const h of n.values())
        h.x += d[0] * T, h.y += d[1] * T;
      return;
    }
  }
}
function Pi(n, t, e, s) {
  const i = At({ ...n, x: 0, y: 0 }, Q(s.catalog, n))[0], o = i ? (i.y % T + T) % T : 0;
  return { x: wt(t, T), y: wt(e + o, T) - o };
}
function eo(n, t, e, s, i = []) {
  const o = new Map([...i, ...t].map((p) => [p.id, { ...p, ...n.get(p.id) }])), a = [], r = [];
  for (const p of e) {
    const u = o.get(p.from[0]), m = o.get(p.to[0]), b = u && At(u, Q(s.catalog, u)).find((x) => x.dir === "out" && x.name === p.from[1]), f = m && At(m, Q(s.catalog, m)).find((x) => x.dir === "in" && x.name === p.to[1]);
    b && f && (a.push({ a: b, b: f, net: `${p.from[0]}.${p.from[1]}` }), r.push([p.from[0], p.to[0]]));
  }
  const c = [...o.values()].flatMap((p) => Gc(p, Q(s.catalog, p))), d = [...o.values()].map((p) => ({ id: p.id, r: { x: p.x, y: p.y, ...Vt(Q(s.catalog, p), p.params, p.comment) } })), h = [...o.values()].flatMap(
    (p) => Ms(p, Q(s.catalog, p)).flatMap((u) => u ? [{ id: p.id, r: u }] : [])
  );
  return { routes: Jc(a, void 0, c).routes, nets: a.map((p) => p.net), ends: r, bodies: d, texts: h };
}
function ps(n, t, e, s, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: d } = eo(n, t, e, s, i), h = new Map(c.map((f) => [f.id, f.r])), p = [], u = (f) => {
    const x = o[f.n], [g, v] = r[f.n], $ = x[0].y === f.c ? g : x[x.length - 1].y === f.c ? v : void 0;
    return $ === void 0 ? void 0 : h.get($);
  }, m = (f, x, g, v) => {
    if (f.dir === "v") {
      const [_, N] = [x.x + 0.5, Math.min(f.c, x.x) - 0.5];
      return { axis: "x", at: f.c, from: g ? _ : N, why: v, alt: { axis: "x", at: f.c, from: g ? N : _, why: v } };
    }
    const $ = u(f), S = Math.min(f.c, x.y), k = (_) => {
      const N = $.x > x.x === _, w = x.x + (N === _ ? 0.5 : -0.5);
      return N ? [w, 1 / 0] : [-1 / 0, w];
    };
    return g ? !$ || $.y > x.y + 0.5 ? { axis: "y", at: f.c, from: x.y + 0.5, why: v } : $.y < x.y - 0.5 ? { axis: "y", at: f.c, from: x.y - 0.5, why: v } : { axis: "y", at: f.c, from: $.y - 0.5, xr: k(!0), why: v } : !$ || $.y < S - 0.5 ? { axis: "y", at: f.c, from: S - 0.5, why: v } : $.y > x.y + 0.5 ? { axis: "y", at: f.c, from: x.y + 0.5, why: v } : { axis: "y", at: f.c, from: x.y - 0.5, xr: k(!1), why: v };
  }, b = (f, x) => f.dir === "h" ? f.c > x.y + x.h / 2 : f.c > x.x + x.w / 2;
  for (const f of Kp(o, a, r, c, T)) p.push(m(f, f.r, b(f, f.r), `near ${f.id}`));
  for (const f of Gp(o, d)) {
    const x = h.get(f.id);
    p.push(m(f, x, f.dir === "h" ? f.r.y >= x.y + x.h - 0.5 : b(f, x), `text ${f.id}`));
  }
  p.push(...Wv(o, a));
  for (const f of Xp(o)) p.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!p.length)
    for (const f of Yp(o, a)) {
      const x = Math.min(f.corner, f.x) - 0.5;
      p.push({ axis: "x", at: x, from: x, cosmetic: !0, why: "tight" });
    }
  return p;
}
function Wv(n, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, s = new Set(Yo(n, t).map(e));
  return Yo(n, t, T).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: s.has(e(i)) || void 0 };
  });
}
const an = (n) => n.length + 1e3 * n.filter((t) => t.hard).length, Vv = 60, qv = 10;
function zo(n, t, e, s, i = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), d = (m) => new Map([...m].map(([b, f]) => [b, { ...f }])), h = /* @__PURE__ */ new Set();
  let p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
  for (let m = 0; m < Vv; m++) {
    const b = (k) => [...n.values()].some((_) => _[k.axis] > k.from && (!k.xr || _.x > k.xr[0] && _.x < k.xr[1])), f = ps(n, t, e, s, i).filter((k) => !h.has(a(k)) && (b(k) || k.alt && b(k.alt))), x = f.filter((k) => k.axis === "y").sort((k, _) => k.at - _.at), g = f.filter((k) => k.axis === "x").sort((k, _) => k.at - _.at), v = f.filter((k) => k.hard).sort((k, _) => k.at - _.at)[0] ?? x[0] ?? g[0];
    if (!v) return h.size ? an(ps(n, t, e, s, i)) : 0;
    const $ = f.length + 1e3 * f.filter((k) => k.hard).length;
    if (v.cosmetic && o-- <= 0) {
      if (p.n >= $) return an(f);
      for (const [k, _] of p.pos) n.set(k, _);
      return an(ps(n, t, e, s, i));
    }
    const S = v.alt && c.has(r(v)) ? v.alt : v;
    if ($ < p.n)
      p = { n: $, pos: d(n), first: a(v), kind: v.alt && !c.has(r(v)) ? r(v) : "" }, u = 0;
    else if (++u >= qv) {
      for (const [k, _] of p.pos) n.set(k, { ..._ });
      p.kind ? c.add(p.kind) : h.add(p.first), p = { n: 1 / 0, pos: d(n), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const k of n.values()) k[S.axis] > S.from && (!S.xr || k.x > S.xr[0] && k.x < S.xr[1]) && (k[S.axis] += T);
  }
  if (p.n < 1 / 0) for (const [m, b] of p.pos) n.set(m, b);
  return an(ps(n, t, e, s, i));
}
const $i = ["x", "y", "xa", "xb"];
class ec {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && $i.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries($i.map((s) => [s, e[s]])));
        for (const s of $i) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, s);
    }
    for (const [e, s] of this.prevWires) for (const i of $i) s[i] !== void 0 && (e[i] = s[i]);
  }
}
function Kv(n) {
  const t = n.filter((i) => i.type !== Xe), e = /* @__PURE__ */ new Map();
  for (const i of t) e.set(`${i.x},${i.y}`, (e.get(`${i.x},${i.y}`) ?? 0) + 1);
  const s = Math.max(0, ...e.values());
  return t.length >= 2 && (s === t.length || s >= 3);
}
class sc {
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
function Gv(n) {
  const t = new Map(n.blocks.map((e) => [e.id, Rt(n, e)]));
  return n.wires.filter((e) => {
    const s = t.get(e.from[0]), i = t.get(e.to[0]);
    return s !== void 0 && i !== void 0 && s !== i;
  });
}
function Xv(n) {
  var g;
  const t = Gv(n.plan);
  if (!t.length) return null;
  const e = n.plan, s = Qt(e), i = (v) => {
    var $;
    return (($ = s.find((S) => S.id === v)) == null ? void 0 : $.name) || v;
  }, o = new Map(e.blocks.map((v) => [v.id, Rt(e, v)])), a = [], r = [], c = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), h = (v) => o.get(v.id) ?? Rt(e, v), p = /* @__PURE__ */ new Map();
  for (const v of e.blocks) {
    const $ = h(v);
    p.has($) || p.set($, []), p.get($).push(Wt(v, Q(n.catalog, v)));
  }
  const u = (v, $, S) => {
    const k = p.get(v) ?? [], _ = () => {
      const N = Wt($, Q(n.catalog, $));
      return k.some((w) => N.x < w.x + w.w + pt && w.x < N.x + N.w + pt && N.y < w.y + w.h && w.y < N.y + N.h);
    };
    for (let N = 0; N < 200 && _(); N++) $.x += S * T;
    k.push(Wt($, Q(n.catalog, $))), p.set(v, k);
  }, m = (v, $, S) => {
    const k = n.block(v);
    return k && At(k, Q(n.catalog, k)).find((_) => _.name === $ && _.dir === S);
  }, b = /* @__PURE__ */ new Map();
  for (const v of e.wires) {
    const $ = n.block(v.to[0]), S = n.block(v.from[0]);
    $ && S && Pe($.type) && kt($) && h($) === h(S) && b.set(`${v.from[0]}.${v.from[1]}`, { name: kt($), src: v.from[0], port: v.from[1] });
  }
  const f = /* @__PURE__ */ new Map();
  for (const v of e.blocks) zs(v.type) && kt(v) && f.set(`${kt(v)}\0${h(v)}`, v.id);
  const x = /* @__PURE__ */ new Map();
  for (const v of t) {
    const $ = n.block(v.from[0]), S = n.block(v.to[0]), k = h($), _ = h(S), N = `${v.from[0]}.${v.from[1]}`, w = vd((g = Q(n.catalog, $)) == null ? void 0 : g.outputs[v.from[1]]);
    let P = b.get(N);
    if (!P) {
      const X = bd(e, `${v.from[0]}_${v.from[1]}`, d);
      d.add(X);
      const st = n.createBlock(`JUMP_OUT_${w}`, 0, 0, c);
      c.add(st.id), st.params = { name: X };
      const et = m(v.from[0], v.from[1], "out");
      st.x = Math.ceil((((et == null ? void 0 : et.x) ?? 0) + 2 * T) / T) * T, st.y = ((et == null ? void 0 : et.y) ?? Pt) - Pt, st.sheet = k, u(k, st, 1), a.push(st), o.set(st.id, k), r.push({ from: [v.from[0], v.from[1]], to: [st.id, "IN"] }), P = { name: X, src: v.from[0], port: v.from[1], block: st }, b.set(N, P), x.set(st.id, /* @__PURE__ */ new Set());
    }
    P.block && x.get(P.block.id).add(i(_));
    const F = `${P.name}\0${_}`;
    let G = f.get(F);
    if (!G) {
      const X = n.createBlock(`JUMP_IN_${w}`, 0, 0, c);
      c.add(X.id), X.params = { name: P.name };
      const st = m(v.to[0], v.to[1], "in"), et = Wt(X, Q(n.catalog, X)).w;
      X.x = Math.floor((((st == null ? void 0 : st.x) ?? 0) - et - 2 * T) / T) * T, X.y = ((st == null ? void 0 : st.y) ?? Pt) - Pt, X.sheet = _, X.comment = l("{src}.{port} from sheet {sheet}", { src: v.from[0], port: v.from[1], sheet: i(k) }), u(_, X, -1), a.push(X), o.set(X.id, _), f.set(F, X.id), G = X.id;
    }
    r.push({ from: [G, "OUT"], to: [v.to[0], v.to[1]], ...v.delay ? { delay: !0 } : {} });
  }
  for (const v of b.values())
    v.block && (v.block.comment = l("{src}.{port} → sheet {sheet}", { src: v.src, port: v.port, sheet: [...x.get(v.block.id)].join(", ") }));
  return new Ne([new Ce(t, []), new gn(a, r)], l("Replace cross-sheet wires by jump marks"));
}
const nc = 0.2, ic = 4;
class Jv {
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
    this.scale = Math.min(ic, Math.max(nc, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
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
    this.scale = Math.min(ic, Math.max(nc, Math.min(h, 1.5)));
    const p = (u, m, b) => b * this.scale <= u - 2 * i || !d ? (u - b * this.scale) / 2 - m * this.scale : i - m * this.scale;
    return this.x = p(e, t.x, t.w), this.y = p(s, t.y, t.h), d && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > s - 2 * i + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Yv = 14, Zv = 2 * pt;
class as {
  constructor(t, e) {
    this.selection = new sc(), this.wireSelection = new sc(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = Yv, this.viewport = new Jv(), this.serverRefs = [], this.centralLinks = {}, this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.staticKey = "", this.staticLayout = null, this.staticEnds = /* @__PURE__ */ new Map(), this.fullRoutes = 0, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new ff(t, e), this.history = new vf(this.model), this.history.fixup = Xv, this.sheet = Qt(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Qt(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = Qt(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(ue)), this.emit();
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
    return Ir(e.x, e.y, s.x, s.y);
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
    return t.blocks.filter((e) => Rt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = ov(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return this.view.real.get(on(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, i) {
    var d;
    const o = this.view, a = o.shown.get(on(t, e, s)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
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
      if (!te(e)) continue;
      const i = s.stale ? this.typeBase.get(e) ?? s : s;
      this.typeBase.set(e, i);
      const o = df(i, this.model.plan, t);
      (o.stale ?? []).join() !== (s.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== St) return;
    const s = { ...e.params, collapsed: !zn(e) }, i = new Bn(t, { params: s });
    i.label = zn(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Cc(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Qt(this.model.plan);
  }
  /**
   * The current sheet has no layout (blocks stacked on identical coordinates): arrange it, unsaved
   * (the change is on the undo stack and marks the plan dirty). True when it arranged.
   */
  arrangeIfMissing() {
    return Kv(this.blocks) ? (this.selection.clear(), this.wireSelection.clear(), this.arrange() !== null) : !1;
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit(), this.onLayoutMissing && this.arrangeIfMissing() && this.onLayoutMissing());
  }
  /** Which wire ends where: variants are made for the wires of the moment. */
  wireSig() {
    return this.wires.map(ue).join(";");
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === St ? `,${s.params.width}x${s.params.height}${zn(s) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((f) => f.type !== St && this.selection.has(f.id)), e = this.blocks.filter((f) => f.type === St && this.selection.has(f.id)), s = uo(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const f = this.blocks.filter((x) => x.type !== St && !this.selection.has(x.id));
      i = t.map((x) => x.id), o = () => this.groupVariants(t, f);
    } else e.length ? (i = [...e.map((f) => f.id), ...yn(this.blocks, this.model.catalog, e.map((f) => f.id))], o = () => this.areasArranged(e, s)) : (i = this.blocks.map((f) => f.id), o = () => this.areasArranged([void 0], s));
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
      g && (g.params.width !== x.width || g.params.height !== x.height) && p.push(new Bn(f, { params: { ...g.params, ...x } }));
    }
    const u = new ec(d.pos, h), m = Vl(xv(a.applied), d.swaps), b = [u, ...p, ...m.length ? [new vi(m, h)] : []];
    return this.history.run(b.length > 1 ? new Ne(b, h) : u), m.length && this.wireSelection.clear(), a.applied = d.swaps, a.key = this.posKey(i) + this.wireSig(), this.arrangeState = a, { name: d.name, i: a.i, n: a.variants.length, swapped: d.swaps.length };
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
    const t = this.view.hidden, e = this.blocks.filter((w) => !t.has(w.id)), s = this.selection.size ? e.filter((w) => this.selection.has(w.id)) : e, i = (w) => Yo(w.map((P) => P.pts), w.map((P) => P.net), T).length, o = () => (this.layoutKey = "", this.layout().lines), a = () => new Map(e.map((w) => [w.id, { x: w.x, y: w.y }])), r = () => ps(a(), e, this.wires, this.model).filter((w) => w.why.startsWith("near") || w.why.startsWith("text")).length, c = (w, P) => {
      if (t.size) return;
      const F = e.filter((st) => st.type === St), G = a(), X = () => G.forEach((st, et) => Object.assign(this.model.block(et), st));
      try {
        for (let st = 0; st < eb; st++) {
          const at = ps(a(), e, this.wires, this.model).filter((Et) => Et.why === "overlap").sort((Et, ge) => +!!ge.hard - +!!Et.hard || Et.at - ge.at)[0];
          if (!at || F.some((Et) => {
            const { w: ge, h: Gs } = pn(Et.params);
            return at.axis === "x" ? Et.x <= at.from && Et.x + ge > at.from : Et.y <= at.from && Et.y + Gs > at.from;
          })) return;
          for (const Et of e) Et[at.axis] > at.from && (Et[at.axis] += T);
          const Re = o();
          if (i(Re) <= w) return r() <= P ? { pos: a(), n: bi(Re) } : void 0;
        }
        return;
      } finally {
        X();
      }
    };
    let d = this.layout().lines, h = i(d), p = bi(d), u = 0;
    const m = (w) => {
      const P = new vi(w);
      P.do(this.model);
      const F = o(), G = bi(F);
      let X = { n: G };
      if (i(F) > h)
        if (G >= p) X = { n: 1 / 0 };
        else {
          const st = c(h, u);
          X = st ? { n: st.n, pos: st.pos } : { n: 1 / 0 };
        }
      return P.undo(), o(), X;
    }, b = [];
    let f = [], x = /* @__PURE__ */ new Set();
    const g = (w, P) => {
      const F = [new vi(w), new ec(P)];
      for (const G of F) G.do(this.model);
      b.push(...F);
      for (const G of w) x.add(G.id);
      f = [], d = o(), h = i(d), p = bi(d), u = r();
    };
    u = r();
    const v = () => d.map((w) => ({ to: w.wire.to, a: w.from, b: w.pts.at(-1), via: vv(w.pts) })), $ = to(s, this.model, v());
    if ($.length) {
      const w = m($);
      if (w.pos) g($, w.pos);
      else if (w.n <= p) [f, p] = [$, w.n];
      else
        for (const P of $) {
          const F = m([...f, P]);
          F.pos ? g([...f, P], F.pos) : F.n <= p && ([f, p] = [[...f, P], F.n]);
        }
    }
    const S = to(s, this.model, v(), "approach");
    if (S.length && JSON.stringify(S) !== JSON.stringify($)) {
      const w = m(S);
      w.pos ? g(S, w.pos) : w.n < p && ([f, p] = [S, w.n]);
    }
    let k = Qv;
    for (let w = !0; w && p > 0 && k > 0; ) {
      w = !1;
      const P = /* @__PURE__ */ new Map();
      for (const F of d) (P.get(F.wire.to[0]) ?? P.set(F.wire.to[0], /* @__PURE__ */ new Set()).get(F.wire.to[0])).add(F.wire.to[1]);
      for (const F of [!1, !0]) {
        for (const G of s) {
          const X = Ga(Q(this.model.catalog, G), G.params).filter((et) => {
            var at;
            return (at = P.get(G.id)) == null ? void 0 : at.has(et);
          });
          if (X.some((et) => G.tparams && et in G.tparams)) continue;
          const st = [];
          if (F) X.length >= 3 && X.length <= tb && st.push(...wv(G.id, X).map((et) => et.map).filter((et) => Object.keys(et).length > 2));
          else for (let et = 0; et < X.length; et++) for (let at = et + 1; at < X.length; at++) st.push({ [X[et]]: X[at], [X[at]]: X[et] });
          for (const et of st) {
            if (p <= 0 || k <= 0) break;
            k--;
            const at = Vl(f, [{ id: G.id, map: et }]), Lt = m(at);
            Lt.pos ? (g(at, Lt.pos), w = !0) : Lt.n < p && ([f, p, w] = [at, Lt.n, !0]);
          }
        }
        if (w) break;
      }
    }
    const _ = /* @__PURE__ */ new Set([...x, ...f.map((w) => w.id)]);
    if (!_.size) return 0;
    for (const w of [...b].reverse()) w.undo(this.model);
    o();
    const N = [...b, ...f.length ? [new vi(f)] : []];
    return this.history.run(N.length > 1 ? new Ne(N, l("Untangle inputs")) : N[0]), this.wireSelection.clear(), _.size;
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return tc(Ql(t, this.wires, this.model, e), t.length).map((s) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const { pos: o, swaps: a } = s.result();
            i = { name: s.name, pos: o, sizes: /* @__PURE__ */ new Map(), swaps: a, key: oc(o, /* @__PURE__ */ new Map(), a) };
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
              u.pos.forEach((m, b) => c.set(b, m)), u.sizes.forEach((m, b) => d.set(b, m)), h.push(...u.swaps);
            }
            r = { name: s[0][a % s[0].length].name, pos: c, sizes: d, swaps: h, key: oc(c, d, h) };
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
    const s = this.model.catalog, i = (v) => e.get(v.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((v) => v.type !== St && i(v)), a = this.blocks.filter((v) => v.type === St && i(v)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), d = [];
    for (const v of a) {
      if (zn(v)) {
        const { w: S, h: k } = pn(v.params);
        c.set(v.id, { width: S, height: k });
        continue;
      }
      const $ = this.areaVariants(v, e)[0].result();
      $.pos.forEach((S, k) => r.set(k, S)), $.sizes.forEach((S, k) => c.set(k, S)), d.push(...$.swaps);
    }
    const h = /* @__PURE__ */ new Map();
    for (const v of a) for (const $ of yn(this.blocks, s, [v.id])) h.set($, v.id);
    const p = new Map(s), u = a.map((v) => {
      const $ = this.blocks.filter((_) => e.get(_.id) === v.id && (gs.test(_.type) || vs.test(_.type))).map((_) => ({ ..._, ...r.get(_.id) })), S = this.view.stand.get(v.id), k = S ? { ...S, entry: { ...S.entry, box: { ...S.entry.box, h: Math.max(S.entry.box.h, c.get(v.id).height) } } } : av(v, c.get(v.id), $, s);
      return p.set(k.entry.type, k.entry), k.block;
    }), m = (v, $) => {
      var S;
      return $.test(((S = this.model.block(v)) == null ? void 0 : S.type) ?? "") && e.get(v) === h.get(v) ? v : "";
    }, b = [];
    for (const v of this.wires) {
      const $ = h.get(v.from[0]), S = h.get(v.to[0]);
      $ && $ === S || b.push({ ...v, from: $ ? [$, m(v.from[0], vs)] : v.from, to: S ? [S, m(v.to[0], gs)] : v.to });
    }
    const f = (v, $ = []) => {
      const S = /* @__PURE__ */ new Map();
      for (const _ of o) {
        const N = (v == null ? void 0 : v.get(_.id)) ?? _;
        S.set(_.id, { x: N.x, y: N.y });
      }
      for (const _ of a) {
        const N = (v == null ? void 0 : v.get(_.id)) ?? _, w = N.x - _.x, P = N.y - _.y;
        S.set(_.id, { x: _.x + w, y: _.y + P });
        for (const [F, G] of h) {
          if (G !== _.id) continue;
          const X = r.get(F) ?? this.model.block(F);
          S.set(F, { x: X.x + w, y: X.y + P });
        }
      }
      const k = new Map(c);
      if (t) {
        const _ = a.map((N) => ({ ...N, params: { ...N.params, ...c.get(N.id) } }));
        k.set(t.id, Uv(t, [...o, ..._], S, this.model));
      }
      return { pos: S, sizes: k, swaps: [...d, ...$] };
    }, x = [...o, ...u], g = tc(Ql(x, b, { catalog: p }, [], t && Fv(t)), x.length);
    return g.length ? g.map((v) => {
      let $;
      return { name: v.name, result: () => $ ?? ($ = f(v.result().pos, v.result().swaps)) };
    }) : [{ name: "Signal flow", result: () => f() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== Rt(t, i));
    (s = t.sheets) != null && s.length || this.history.run(new Xs(this.sheets)), e.length && this.history.run(new Tr(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = xp(this.model.plan), s = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new Xs(s, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const s = e.trim();
    return !s || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === s ? !1 : (this.history.run(new Xs(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Rt(e, o) === t)) return l("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new Xs(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? s), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const s = e.filter((o) => o.id in t && Ve(o) !== t[o.id]);
    if (!s.length) return !1;
    for (const o of s) e = vp(e, o.id, t[o.id]);
    const i = s.length > 1 ? l("Switch sheets on/off") : t[s[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new Xs(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], i = s.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= s.length || ([s[i], s[o]] = [s[o], s[i]], this.pinSheets(), this.history.run(new Xs(s, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(t) {
    return Er(this.model.plan, new Set(this.selection.list()), t).length;
  }
  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(t, e = !1) {
    const s = new Set(this.selection.list());
    if (!s.size || t === this.sheet) return null;
    const i = Er(this.model.plan, s, t);
    if (i.length && !e)
      return l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: i.length });
    this.pinSheets();
    const o = this.model.plan, a = Qr(this.model, i, (c) => s.has(c) ? t : Rt(o, this.model.block(c))), r = new Tr([...s], t);
    return this.history.run(a ? new Ne([a, r], l("Move to other sheet")) : r), this.setSheet(t), this.selection.set([...s]), this.emit(), null;
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      s ? ue(s) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|"), c = `${e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : ""}|${r}`;
    if (c === this.layoutKey) return this.layoutCache;
    const d = ($) => e != null && e.ids.has($.id) ? { ...$, x: $.x + e.dx, y: $.y + e.dy } : $, h = [];
    for (const $ of this.wires) {
      if (s && fs($, s)) continue;
      const S = this.shownPort($.from[0], $.from[1], "out", e), k = this.shownPort($.to[0], $.to[1], "in", e);
      if (!S || !k) continue;
      const _ = un($.from);
      h.push({
        wire: $,
        key: ue($),
        net: _,
        type: Fe(this.model, $.from[0], $.from[1], "out"),
        bundle: So(this.model, $.from[0], $.from[1], "out"),
        from: S,
        a: S,
        b: k,
        x: i && i.net === _ ? i.x : $.x,
        y: o && o.key === ue($) ? o.y : $.y,
        xa: a && a.side === "a" && a.key === ue($) ? a.x : $.xa,
        xb: a && a.side === "b" && a.key === ue($) ? a.x : $.xb
      });
    }
    const p = this.shownBlocks.flatMap(($) => Gc(d($), this.entryOf($)));
    let u, m;
    const b = this.staticLayout;
    if (e && b && this.staticKey === r) {
      const $ = new Map(b.lines.map((k) => [k.key, k])), S = /* @__PURE__ */ new Set();
      for (const k of h) {
        const _ = this.staticEnds.get(k.key);
        (!_ || _[0].x !== k.a.x || _[0].y !== k.a.y || _[1].x !== k.b.x || _[1].y !== k.b.y) && S.add(k.net);
      }
      S.size < h.length && (m = h.map((k) => S.has(k.net) ? void 0 : $.get(k.key)), u = m.map((k) => k == null ? void 0 : k.pts));
    }
    u || this.fullRoutes++;
    const { routes: f, junctions: x } = Jc(h, void 0, p, u), g = new Map(h.map(($) => [$.net, $.type])), v = new Set(h.filter(($) => $.bundle).map(($) => $.net));
    return this.layoutKey = c, this.layoutCache = {
      lines: h.map(({ wire: $, key: S, net: k, type: _, bundle: N, from: w }, P) => {
        const F = m == null ? void 0 : m[P];
        return F && F.wire === $ && F.from.x === w.x && F.from.y === w.y && F.type === _ && F.bundle === N ? F : { wire: $, key: S, net: k, type: _, bundle: N, from: w, pts: f[P] };
      }),
      junctions: x.map(($) => ({ ...$, type: g.get($.net), bundle: v.has($.net) }))
    }, e || (this.staticKey = r, this.staticLayout = this.layoutCache, this.staticEnds = new Map(h.map(($) => [$.key, [$.a, $.b]]))), this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = Fe(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: So(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const s = this.wireTarget(t), i = s ? hi(this.model, t.fixed, s.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (s == null ? void 0 : s.at) ?? this.viewport.toWorld(t.cursor),
      type: Fe(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: So(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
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
      const { d: h, q: p } = Lr(s, d.pts);
      h <= c && (c = h, r = { port: d.from, at: p });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const i of this.shownPorts(e)) s.push({ ...i, ok: hi(this.model, t.fixed, i, t.detached).ok });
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
    const s = this.selection.list(), i = [...yn(this.blocks, this.model.catalog, s)].filter((o) => !this.selection.has(o));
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
        const { w: a, h: r } = pn(o.params);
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
    const s = this.gesture, i = e.alt ? pt : T;
    if (s.kind === "pan")
      this.viewport.pan(t.x - s.last.x, t.y - s.last.y), s.last = t;
    else if (s.kind === "move") {
      const o = (t.x - s.start.x) / this.viewport.scale, a = (t.y - s.start.y) / this.viewport.scale, r = this.model.block(s.grab), c = r && !e.alt ? Pi(r, r.x + o, r.y + a, this.model) : null;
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
      t.x !== t.x0 && this.history.run(new _o(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Nn(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Nn(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Wi(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), i = Ir(e.x, e.y, s.x, s.y);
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
    const a = s === "in" ? hd(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = wt(o + (e.x - t.start.x) / this.viewport.scale, T));
      return;
    }
    this.wireSelection.clear();
    const i = Lr(this.viewport.toWorld(t.start), s.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new _o(e.net, wt(e.x + t, Math.abs(t) < T ? pt : T))), !0);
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
    return !e || !t ? !1 : (this.history.run(new Nn(e.key, "y", wt(e.y + t, Math.abs(t) < T ? pt : T))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => ue(e) === t && e.y !== void 0) && this.history.run(new Nn(t, "y", void 0));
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
    this.model.plan.wires.some((i) => ue(i) === t && i[s] !== void 0) && this.history.run(new Nn(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => un(e.from) === t && e.x !== void 0) && this.history.run(new _o(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Ce([t.detached], [], l("Delete wire")));
      return;
    }
    const s = hi(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const i = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new Ce(i, [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    const s = hi(this.model, e, t);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    this.history.run(new Ce(s.replaces ? [s.replaces] : [], [s.wire], "Verbinden")), this.wireSelection.set([]);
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
    return Fe(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Vu(t, e)), !0);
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
    const s = e && this.model.block(e.id), i = this.model.catalog.get(t), o = s && At(s, Q(this.model.catalog, s)).find((u) => u.dir === "out" && u.name === e.port), a = s && Fe(this.model, s.id, e.port, "out"), r = i && a && Nd(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), d = this.blocks.filter((u) => u.type !== St).flatMap((u) => [Wt(u, Q(this.model.catalog, u)), ...Ms(u, Q(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, rm(c, i, r, o, Vt(i, c.params), d)), this.placeOnSheet([c]);
    const h = { from: [s.id, e.port], to: [c.id, r] }, p = dd(this.model, un(h.from));
    return p !== void 0 && (h.x = p), this.history.run(new Ne([new gn([c]), new Ce([], [h])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(i, Pi(i, s.x, s.y, this.model)), this.placeOnSheet([i]), this.history.run(new gn([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), s = e && Object.keys(((i = Q(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(ue(i)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new Ce(e, [], l("Delete wires"))), this.selection.size && s.push(new La(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new Ne(s, l("Delete"))), this.wireSelection.clear();
  }
  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(t) {
    var r;
    const e = this.wireSelection.ids.has(t) ? this.wireSelection.ids : /* @__PURE__ */ new Set([t]), s = this.model.plan, i = s.wires.filter((c) => e.has(ue(c))), o = !!((r = s.sheets) != null && r.length), a = Qr(this.model, i, (c) => o ? Rt(s, this.model.block(c)) : void 0);
    a && (this.history.run(a), this.wireSelection.clear());
  }
  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(t) {
    const e = Mf(this.model, t);
    return typeof e == "string" ? e : (this.history.run(e), this.selection.clear(), null);
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => ue(s) === t);
    e.length && (this.history.run(new Ce(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? Mg(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && gd(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.tparams === void 0 || JSON.stringify(e.tparams) === JSON.stringify(o.tparams ?? {})) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new Bn(t, e)), a && (a.remove.length || a.add.length) && d.push(new Ce(a.remove, a.add)), r !== void 0 && d.push(new yf(t, r)), s.length && d.push(new Sp(s)), !d.length) return !1;
    const h = r !== void 0 && this.selection.has(t);
    return this.history.run(d.length === 1 ? d[0] : new Ne(d, s.length ? l("Rename reference") : l("Properties"))), h && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const i = this.model.block(t);
    if (!i || (s === void 0 ? !(e in i.params) : i.params[e] === s)) return !1;
    const o = Yu(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = Zu(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(nn(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new Jg(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = ay(oa(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new ry(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(s).length ? (this.history.run(new Qu(s)), !0) : !1;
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
    this.selection.size && this.history.run(new Wi(this.selection.list(), t * pt, e * pt));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, fh(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = Hl(this.model, { blocks: t.blocks, wires: t.wires }, wt(s.x), wt(s.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== St && c.type !== Xe) ?? i.blocks[0], a = Pi(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? mv(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = Zv * this.pasteCount, i = Hl(this.model, e, s, s);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, s = 0) {
    const i = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, s);
    return this.emit(), i;
  }
}
const Qv = 300, tb = 4, eb = 3, oc = (n, t, e) => Xa(n) + [...t].map(([s, i]) => `;${s}=${i.width}x${i.height}`).join("") + (e.length ? JSON.stringify(e) : ""), sb = 5, nb = 20, ib = 1e4;
function ya(n) {
  return n >= 1 ? n.toFixed(1) : n >= 0.01 ? n.toFixed(3) : n > 0 ? "<0.01" : "0";
}
function ob(n) {
  return n >= nb ? "alarm" : n >= sb ? "warn" : "ok";
}
function ab(n, t, e, s) {
  if (!n) return null;
  let i = null;
  if (e && t) {
    const o = s ?? n.plans[t];
    i = o ? ya(o.cpu_pct) : "–";
  }
  return { plan: i, total: ya(n.total.cpu_pct), level: ob(n.total.cpu_pct) };
}
function ac(n, t, e, s, i, o) {
  const a = [n, l("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs: t, ms: e, pct: ya(s) })];
  return i !== void 0 && o !== void 0 && a.push(l("Avg {avg} ms, max {max} ms per run", { avg: i, max: o })), a;
}
function rb(n, t, e, s) {
  const i = [l("Compute load, last minute")];
  if (e && t) {
    const a = s ?? n.plans[t];
    a ? i.push("", ...ac(l("This plan"), a.runs_per_min, a.ms_per_min, a.cpu_pct, a.avg_ms, a.max_ms)) : i.push("", l("This plan"), l("Not running"));
  }
  const o = n.total;
  return i.push("", ...ac(l("All plans"), o.runs_per_min, o.ms_per_min, o.cpu_pct)), i.join(`
`);
}
class lb {
  constructor(t, e, s = ib) {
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
var cb = Object.defineProperty, En = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && cb(t, e, i), i;
};
let rc = null;
function lc() {
  return rc ?? (rc = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([n, t]) => ({
    uPlot: n.default ?? n,
    css: t.default
  }))), rc;
}
const cc = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], db = 0.8, mr = class mr extends ye {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), lc().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    const { uPlot: i, css: o } = await lc();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const a = qm(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const d = a.bool.map((g) => g ? c++ : -1), h = [a.x, ...a.ys.map((g, v) => a.bool[v] ? g.map(($) => $ === null ? null : $ * db + d[v]) : g)], p = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: p, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, b = a.bool.some((g) => !g), f = {
      ...this.size(s),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (g, v) => Km(v, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), qo()) },
        { ...m, scale: "y", show: b, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, v) => v === null ? "" : new Date(v * 1e3).toLocaleString(qo()) },
        ...this.keys.map((g, v) => ({
          label: this.labels[g] ?? g,
          scale: a.bool[v] ? "b" : "y",
          stroke: cc[v % cc.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: ($, S, k, _) => _ === null ? "–" : Is(a.bool[v] ? a.ys[v][_] === null ? null : a.ys[v][_] === 1 : a.ys[v][_])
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
    this.plot = new i(f, h, s), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? y`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? y`<div class="box"></div>` : y`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
mr.styles = Bt`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let es = mr;
En([
  U({ attribute: !1 })
], es.prototype, "result");
En([
  U({ attribute: !1 })
], es.prototype, "keys");
En([
  U({ attribute: !1 })
], es.prototype, "labels");
En([
  U({ type: Number })
], es.prototype, "cursor");
En([
  D()
], es.prototype, "loaded");
En([
  D()
], es.prototype, "failed");
zt("yaac-trend", es);
const Ke = (n) => n * Math.PI / 180, mh = (n) => n * 180 / Math.PI, ys = (n, t, e) => Math.min(e, Math.max(t, n));
function hb(n = /* @__PURE__ */ new Date()) {
  return oh(new Date(n.getFullYear(), 5, 21));
}
function pb(n = /* @__PURE__ */ new Date()) {
  return { date: hb(n), weather: "sunny", presence: !0 };
}
function Vs(n) {
  return ih(n, 0) / 1e3;
}
function ub(n, t) {
  return Vs(n) + t * 60;
}
function fb(n, t) {
  return (t - Vs(n)) / 60;
}
const yh = 86400;
function dc(n) {
  const t = Math.max(0, Math.min(1440, Math.floor(n)));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
const hc = { lat: 48.14, lon: 11.58 };
function Hn(n, t, e) {
  return Zd(ub(n, t) * 1e3, e.lat, e.lon);
}
function mb(n, t, e = 10) {
  const s = [];
  for (let i = 0; i <= 1440; i += e) s.push({ minutes: i, ...Hn(n, i, t) });
  return s;
}
function gh(n, t, e) {
  const s = Math.cos(Ke(t - e));
  return n <= 0 || s <= 0.01 ? null : mh(Math.atan(Math.tan(Ke(n)) / s));
}
const yb = {
  slat_ratio: 0.9,
  slat_deg_closed: 80,
  slat_deg_open: -80,
  tilt_max: 50,
  tilt_min: 0,
  tilt_margin: 5,
  facade_az: 180
};
function gb(n) {
  const t = { ...yb };
  for (const e of Object.keys(t)) {
    const s = n[e];
    typeof s == "number" && Number.isFinite(s) && (t[e] = s);
  }
  return t;
}
function vh(n, t) {
  return t.slat_deg_closed + (t.slat_deg_open - t.slat_deg_closed) * ys(n, 0, 100) / 100;
}
function bh(n, t) {
  const e = t.slat_ratio * Math.cos(Ke(n));
  return e >= 1 ? t.slat_deg_closed : mh(Math.asin(e)) - n;
}
function vb(n, t, e) {
  return vh(t, e) >= bh(n, e) - 1e-9;
}
const ga = 0.1, bb = (n) => ga * n.slat_ratio * 1.7;
function xb(n, t, e, s, i, o, a, r, c = 1 / 0) {
  const d = typeof n.facade_az == "number" ? n.facade_az : a.facade_az, h = Math.max(t.win_top - t.win_bottom, 0.1), p = (1 - ys(i, 0, 100) / 100) * h, u = -0.12, m = p > 5e-3 ? { top: t.win_top, bottom: t.win_top - p } : null, b = vh(o, a), f = [];
  if (m) {
    const k = bb(a), _ = Ke(b);
    for (let N = m.top - ga / 2; N > m.bottom; N -= ga)
      f.push({ x0: u - k / 2 * Math.cos(_), y0: N - k / 2 * Math.sin(_), x1: u + k / 2 * Math.cos(_), y1: N + k / 2 * Math.sin(_) });
  }
  const x = gh(e, s, d);
  let g = null, v = !1;
  if (x !== null) {
    const k = m ? (m.top + m.bottom) / 2 : t.win_bottom + h / 2, _ = m ? u : 0, N = Math.max(0.9, Math.min(2.4, (c - k) / Math.sin(Ke(x))));
    g = { x0: _ - N * Math.cos(Ke(x)), y0: k + N * Math.sin(Ke(x)), x1: _, y1: k }, v = m !== null && vb(x, o, a);
  }
  const $ = (k) => {
    const _ = n[k];
    return typeof _ == "number" && Number.isFinite(_) ? _ : 0;
  }, S = bn(s, d) < 0 ? "wall_l" : "wall_r";
  return {
    glass: { bottom: t.win_bottom, top: t.win_top },
    blindX: u,
    blind: m,
    slats: f,
    slatAngle: b,
    ceiling: $("ovh_depth") > 0 ? { depth: $("ovh_depth"), height: $("ovh_height") || t.win_top } : null,
    wall: $(`${S}_depth`) > 0 ? { depth: $(`${S}_depth`), height: $(`${S}_height`) } : null,
    ray: g,
    profile: x,
    blocked: v,
    lit: r
  };
}
function $b(n) {
  return n > 0 ? 1e3 * Math.sin(Ke(n)) ** 1.2 : 0;
}
const wb = {
  sunny: { t_max: 30, cloud: 1, room: 22.5, roomSun: 3.5, gust: 12 },
  cloudy: { t_max: 17, cloud: 0.2, room: 21.5, roomSun: 1, gust: 25 }
};
function kb(n, t) {
  const e = wb[n], s = $b(t);
  return {
    t_max: e.t_max,
    sun: Math.round(s * e.cloud),
    t_room: Math.round((e.room + e.roomSun * s / 1e3) * 10) / 10,
    gust: e.gust
  };
}
function Mb(n, t, e) {
  const s = Hn(n.date, t, e);
  return { ...kb(n.weather, s.elev), elev: pc(s.elev, 2), az: pc(s.az, 1), presence: n.presence, home: n.presence ? 1 : 0 };
}
const pc = (n, t) => Math.round(n * 10 ** t) / 10 ** t, so = [1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720], Sb = [1, 10, 60, 720], xh = 60;
function _b(n) {
  let t = 0;
  return so.forEach((e, s) => {
    Math.abs(Math.log(e / n)) < Math.abs(Math.log(so[t] / n)) && (t = s);
  }), t;
}
function uc(n) {
  return so[ys(Math.round(n), 0, so.length - 1)];
}
function Ob(n) {
  const t = yh / n;
  return t < 90 ? `${Math.round(t)} s` : t < 5400 ? `${Math.round(t / 60)} min` : `${Math.round(t / 3600 * 10) / 10} h`;
}
const ln = class ln {
  constructor() {
    this.base = 0, this.wall = 0, this.speed = 1, this.playing = !1, this.samples = [];
  }
  update(t, e, s, i, o = !1) {
    if (!s || o || e !== this.speed || t < this.base) this.samples = [];
    else
      for (this.samples.push([i, t]); this.samples.length > 2 && i - this.samples[0][0] > ln.WINDOW_MS; ) this.samples.shift();
    this.base = t, this.wall = i, this.speed = e, this.playing = s;
  }
  /** Simulated seconds per wall second the server achieves while playing (undefined: not enough messages yet). */
  achieved() {
    const t = this.samples[0], e = this.samples[this.samples.length - 1];
    if (!(!this.playing || !t || !e || e[0] - t[0] < 1500))
      return (e[1] - t[1]) / ((e[0] - t[0]) / 1e3);
  }
  estimate(t) {
    return this.playing ? this.base + Math.min(Math.max(t - this.wall, 0), ln.MAX_AHEAD_MS) / 1e3 * this.speed : this.base;
  }
};
ln.MAX_AHEAD_MS = 600, ln.WINDOW_MS = 3e3;
let va = ln;
function Eb(n, t, e) {
  const s = ys(e, 0, 1440) * 60, i = t - Vs(n);
  return Math.abs(s - i) < 1 ? { kind: "none" } : s > i ? { kind: "jump", seconds: s - i } : { kind: "restart", seconds: s };
}
function fc(n, t) {
  return t - Vs(n) >= yh - 1;
}
const Tb = 30, Ab = 4;
class Cb {
  constructor(t = 100, e = 50, s = Tb, i = Ab) {
    this.travel = s, this.tiltTravel = i, this.pos = t, this.tilt = e, this.axis = { pos: { from: t, to: t, t0: 0 }, tilt: { from: e, to: e, t0: 0 } };
  }
  /** New targets (null = unchanged) given at simulated time ``now`` (seconds); the blind continues from where it is. */
  command(t, e, s) {
    this.step(t), e !== null && e !== this.axis.pos.to && (this.axis.pos = { from: this.pos, to: ys(e, 0, 100), t0: t }), s !== null && s !== this.axis.tilt.to && (this.axis.tilt = { from: this.tilt, to: ys(s, 0, 100), t0: t });
  }
  /** Position and slats at simulated time ``now`` (never earlier than the last command). */
  step(t) {
    const e = (s, i) => {
      const o = Math.abs(s.to - s.from) / 100 * Math.max(i, 0), a = o <= 0 ? 1 : ys((t - s.t0) / o, 0, 1);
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
function Nb(n) {
  const t = n.saved ? !n.hasTilt && !n.hasPos ? l("No cover entity found behind the status of this blind") : "" : l("Save the plan first: real devices are driven through its outputs"), e = t ? { enabled: !1, reason: t } : n.hasTilt ? { enabled: !0, reason: "" } : { enabled: !1, reason: l("No slats output (OUT_REAL, cover: tilt) found") }, s = t ? { enabled: !1, reason: t } : n.hasPos ? n.speed > xh ? { enabled: !1, reason: l("Only up to 60×: the motor cannot follow faster") } : { enabled: !0, reason: "" } : { enabled: !1, reason: l("No position output (OUT_REAL on a cover) found") };
  return { slats: e, height: s };
}
const cn = class cn {
  constructor() {
    this.slats = !1, this.height = !1, this.lastTilt = null, this.lastPos = null;
  }
  /** ``tilt`` = the tilt as animated now, ``pos`` = the position the logic commands. */
  next(t, e, s) {
    const i = [];
    if (this.slats) {
      const o = this.lastTilt;
      (!o || Math.abs(e - o.value) >= cn.TILT_STEP && t - o.wall >= cn.MIN_WALL_MS) && (i.push({ kind: "tilt", value: Math.round(e) }), this.lastTilt = { value: e, wall: t });
    }
    return this.height && (this.lastPos === null || Math.abs(s - this.lastPos) >= 1) && (i.push({ kind: "position", value: Math.round(s) }), this.lastPos = s), i;
  }
  /** The option was switched on or off (a fresh start sends the current values at once). */
  set(t, e) {
    t !== this.slats && (this.lastTilt = null), e !== this.height && (this.lastPos = null), this.slats = t, this.height = e;
  }
};
cn.TILT_STEP = 2, cn.MIN_WALL_MS = 5e3;
let ba = cn;
const mc = 70;
function Bo(n, t, e, s = 14) {
  const i = (t % 360 + 360) % 360, o = ys(e, -18, mc);
  return { x: n.x + i / 360 * n.w, y: n.y - (o >= 0 ? o / mc * n.h : o / 18 * s) };
}
function Pb(n, t, e = 90) {
  const s = ((t - e) % 360 + 360) % 360, i = s + 2 * e, o = (a) => n.x + a / 360 * n.w;
  return i <= 360 ? [[o(s), o(i)]] : [[o(s), o(360)], [o(0), o(i - 360)]];
}
function wi(n, t, e, s) {
  const i = Ke(s);
  return { x: n + e * Math.sin(i), y: t - e * Math.cos(i) };
}
function yc(n) {
  const t = Math.round(Math.abs(n));
  return n < 0 ? l("{n}° from the left", { n: t }) : l("{n}° from the right", { n: t });
}
const no = (n) => typeof n == "string" ? n : "";
function Lb(n, t) {
  const e = no(n.keys).split(",").map((i) => i.trim()), s = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    s.push(/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(o) && !s.includes(o) ? o : `IN${i + 1}`);
  }
  return s;
}
function Fo(n) {
  return n.blocks.filter((t) => t.type === "BLINDS");
}
function Ib(n, t) {
  var a, r;
  const e = {}, s = t.get(ls), i = (a = s == null ? void 0 : s.schemas) == null ? void 0 : a.blind;
  if (i) for (const [c, d] of Object.entries(i.fields)) e[c] = d.default;
  if (!n) return e;
  const o = n.params ?? {};
  if (s && Oa(s, o) === "blind") {
    const c = no(o.preset);
    Object.assign(e, ((r = i == null ? void 0 : i.presets) == null ? void 0 : r[c]) ?? {});
    for (const [d, h] of Object.entries(o)) d !== "kind" && d !== "preset" && (e[d] = h);
  }
  return e;
}
function Rb(n) {
  if (!n || n.type !== en) return { geometry: {}, windows: [] };
  const t = {};
  for (const s of Yi) {
    const i = n.params[s];
    typeof i == "number" && i > 0 && (t[s] = i);
  }
  const e = n.params.facade_az;
  return typeof e == "number" && (t.facade_az = e), { geometry: t, windows: nh(n.params.windows) };
}
function gc(n, t) {
  return n.type === "SEL" ? /^IN\d+$/.test(t) ? "OUT" : void 0 : ["ROUND", "LIMIT", "B2R"].includes(n.type) && t === "IN" ? "OUT" : void 0;
}
function Db(n, t) {
  const e = no(n.block.params.entity_id).trim();
  if (!e.startsWith("cover.")) return;
  if (n.block.type === "COVER")
    return n.port !== (t === "tilt" ? "TILT" : "POS") ? void 0 : { block: `${n.block.id}/${t === "tilt" ? "set_tilt" : "set_pos"}`, entity: e };
  if (!(n.block.type !== "OUT_REAL" || n.port !== "IN" || (no(n.block.params.cover) || "position") !== (t === "tilt" ? "tilt" : "position")))
    return { block: n.block.id, entity: e };
}
function jb(n, t, e) {
  var $, S;
  const i = new Map(n.blocks.map((k) => [k.id, k])).get(t);
  if (!i || i.type !== "BLINDS") return null;
  const o = qi(JSON.stringify(i.params.blinds ?? [])), a = o.ok ? o.rows : [], r = (k, _) => wf(n, k, _), c = (k) => r(t, k), d = c("env");
  let h = { kind: "none" }, p = !1;
  const u = {};
  if (d != null && d.block && d.block.type === "PACK") {
    const k = d.block, _ = typeof k.params.n_inputs == "number" ? k.params.n_inputs : 0, N = Math.max(_, ...n.wires.filter((G) => G.to[0] === k.id).map((G) => {
      var X;
      return Number(((X = /^IN(\d+)$/.exec(G.to[1])) == null ? void 0 : X[1]) ?? 0);
    })), w = Lb(k.params, N), P = [], F = {};
    w.forEach((G, X) => {
      var Lt;
      const st = `IN${X + 1}`, et = r(k.id, st), at = et == null ? void 0 : et.block;
      et && at ? (P.push({ key: G, block: at.id, port: et.port, type: at.type, ptype: ((Lt = e.get(at.type)) == null ? void 0 : Lt.outputs[et.port]) ?? "" }), at.type === "SUN" && (G === "elev" || G === "az") && (p = !0)) : F[G] = st;
    }), h = { kind: "pack", pack: k.id, params: k.params, sources: P, consts: F };
    for (const G of a) u[G.name] = P.find((X) => X.key === `pos_${G.name}`);
  }
  const m = c("facade"), { geometry: b, windows: f } = Rb(m == null ? void 0 : m.block), x = Ib(($ = c("cfg")) == null ? void 0 : $.block, e), g = {}, v = /* @__PURE__ */ new Set();
  for (const k of Yr(n, t, "status", gc)) {
    if (k.block.type !== "UNPACK" || k.port !== "IN") continue;
    const _ = k.block;
    for (const N of new Set(n.wires.filter((w) => w.from[0] === _.id).map((w) => w.from[1]))) {
      const w = /^(pos|tilt)_(.+)$/.exec(N);
      if (!w) continue;
      const P = w[1], F = Yr(n, _.id, N, gc).map((X) => Db(X, P)).filter((X) => !!X), G = [...new Map(F.map((X) => [X.block, X])).values()];
      G.length > 1 ? v.add(w[2]) : G.length === 1 && ((g[S = w[2]] ?? (g[S] = {}))[P] = G[0]);
    }
  }
  for (const k of v) delete g[k];
  return { block: t, blinds: a, env: h, geometry: b, windows: f, settings: x, covers: g, unclear: [...v], sunBlock: p, posIn: u };
}
function zb(n, t) {
  const e = { ...n.settings, ...(t == null ? void 0 : t.override) ?? {} };
  return typeof n.geometry.facade_az == "number" && (e.facade_az = n.geometry.facade_az), gb(e);
}
function Bb(n, t) {
  const e = (t == null ? void 0 : t.window) ?? 0;
  return n.windows[e - 1] ?? { name: "", win_x: 0, win_w: 1.2, win_bottom: 0, win_top: 2.2 };
}
const fo = (n) => Gi(n) || n === "FORECAST";
function $h(n, t) {
  const e = Vs(n.date), s = { sun: 5, t_room: 5, elev: 2, az: 2 }, i = ["elev", "az", "t_max", "sun", "t_room", "presence", "home", "gust", "heating", "wind_ok", "door", "anyone", "ankunft", "dark"], o = {};
  for (const a of i) {
    const r = s[a] ?? 1440, c = [];
    for (let d = 0; d <= 1440; d += r) {
      const h = Mb(n, d, t), u = { ...h, heating: 0, wind_ok: 1, door: !1, anyone: h.presence, ankunft: !1, dark: h.elev < -3 }[a];
      (!c.length || c[c.length - 1][1] !== u) && c.push([e + d * 60, u]);
    }
    o[a] = c;
  }
  return o;
}
function Li(n, t) {
  return n[t] ?? (t.startsWith("door_") ? n.door : void 0);
}
function Fb(n, t) {
  const e = {};
  if (n.env.kind !== "pack") return e;
  for (const s of n.env.sources) {
    const i = Li(t, s.key);
    if (!i || s.port !== "OUT" || !fo(s.type) || e[s.block]) continue;
    const o = s.ptype === "BOOL" || s.type === "IN_BOOL";
    e[s.block] = i.map(([a, r]) => [a, o ? r === !0 || typeof r == "number" && r !== 0 : typeof r == "boolean" ? r ? 1 : 0 : r]);
  }
  return e;
}
function Ub(n) {
  return n.env.kind !== "pack" ? [] : n.env.sources.filter((t) => ["elev", "az", "sun", "t_room"].includes(t.key) && t.port !== "VALID" && t.type !== "SUN" && !fo(t.type)).map((t) => t.key);
}
function Hb(n, t, e) {
  if (n.env.kind !== "pack") return [];
  const s = $h(t, e), i = [], o = { ...n.env.params };
  let a = 0;
  for (const [c, d] of Object.entries(n.env.consts))
    Li(s, c) && (o[d] = Li(s, c)[0][1], a++);
  a && i.push({ action: "set_params", block_id: n.env.pack, params: o });
  const r = /* @__PURE__ */ new Set();
  for (const c of n.env.sources) {
    const d = Li(s, c.key);
    if (!d || fo(c.type) || c.type === "SUN" || c.port === "VALID" || r.has(`${c.block}.${c.port}`)) continue;
    r.add(`${c.block}.${c.port}`);
    const h = d[0][1], p = c.ptype === "BOOL" ? h === !0 || h === 1 : typeof h == "boolean" ? h ? 1 : 0 : h;
    i.push({ action: "force", block_id: c.block, port: c.port, value: p });
  }
  return i;
}
function Wb(n, t) {
  const e = [];
  for (const [s, i] of Object.entries(t)) {
    const o = n.posIn[s];
    o && o.port === "OUT" && fo(o.type) && e.push({ action: "set_input", block_id: o.block, value: Math.round(i) });
  }
  return e;
}
const Vb = 1e3, Uo = (n) => typeof n == "number" && Number.isFinite(n) ? n : null, ki = (n) => (n == null ? void 0 : n.message) ?? String(n);
class qb {
  constructor(t, e, s, i, o, a, r = () => Date.now()) {
    this.api = t, this.plan = e, this.site = o, this.saved = a, this.wallNow = r, this.setup = pb(), this.selected = 0, this.speed = 10, this.sim = new aa(), this.clock = new va(), this.motion = /* @__PURE__ */ new Map(), this.travel = 30, this.busy = !1, this.error = "", this.slats = !1, this.height = !1, this.realEnded = "", this.demoId = "", this.realRemaining = null, this.driver = new ba(), this.realBlind = "", this.unsub = null, this.unsubDemo = null, this.token = 0, this.lastFeed = 0, this.sentPos = /* @__PURE__ */ new Map(), this.closed = !1, this.onChange = () => {
    };
    const c = jb(e, s, i);
    if (!c) throw new Error(`${s} is not a BLINDS block`);
    this.wiring = c, this.resetMotion();
  }
  resetMotion() {
    for (const t of this.wiring.blinds) this.motion.set(t.name, new Cb(100, 50, this.travel));
  }
  // -- derived --------------------------------------------------------------------------------
  get blind() {
    return this.wiring.blinds[this.selected];
  }
  get slat() {
    return zb(this.wiring, this.blind);
  }
  get window() {
    return Bb(this.wiring, this.blind);
  }
  /** Simulated time now (epoch seconds), smooth between the server's messages. */
  now() {
    return this.sim.info ? this.clock.estimate(this.wallNow()) : Vs(this.setup.date);
  }
  /** Minutes after midnight of the demo day. */
  minutes() {
    return fb(this.setup.date, this.now());
  }
  get playing() {
    var t;
    return !!((t = this.sim.info) != null && t.playing);
  }
  /** Status values of a blind from the logic's ``status`` bundle. */
  status(t) {
    const e = this.sim.live.value(this.wiring.block, "status"), s = e && typeof e == "object" && !Array.isArray(e) ? e : {}, i = (r) => s[`${r}_${t}`] === !0, o = s[`why_${t}`], a = this.sim.live.value(this.wiring.block, "why");
    return {
      pos: Uo(s[`pos_${t}`]),
      tilt: Uo(s[`tilt_${t}`]),
      shade: i("shade"),
      privacy: i("privacy"),
      wind: i("wind"),
      hand: i("hand"),
      lit: Uo(s[`lit_${t}`]),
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
    const t = this.wiring.covers[((s = this.blind) == null ? void 0 : s.name) ?? ""] ?? {}, e = Nb({ speed: this.speed, hasTilt: !!t.tilt, hasPos: !!t.pos, saved: this.saved });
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
    this.busy = !0, this.error = "", this.stopSim(), this.sentPos.clear(), this.sim = new aa(), this.resetMotion(), this.onChange();
    try {
      const s = await this.api.subscribeSim(
        {
          plan: this.plan,
          start: "hand",
          t0: Vs(this.setup.date),
          series: Fb(this.wiring, $h(this.setup, this.site)),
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
      for (const i of Hb(this.wiring, this.setup, this.site)) await this.api.simSet(this.sim.session, i);
      t > 0 && await this.control({ action: "jump", seconds: t * 60 }), this.token === e && await this.control({ action: "play" });
    } catch (s) {
      this.token === e && (this.error = ki(s));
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
    t.playing && fc(this.setup.date, t.now) && this.control({ action: "pause" });
    const s = this.wallNow();
    this.feedPos(s, e), this.drive(s);
  }
  /** The positions of the animated blinds back into the logic (like a cover reporting its position). */
  async feedPos(t, e) {
    var a;
    if (t - this.lastFeed < Vb || !this.sim.session || this.sim.ended) return;
    const s = {};
    for (const r of this.wiring.blinds) {
      const c = Math.round(((a = this.motion.get(r.name)) == null ? void 0 : a.step(e).pos) ?? 100);
      this.sentPos.get(r.name) !== c && (s[r.name] = c);
    }
    const i = Wb(this.wiring, s);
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
        this.error = ki(e);
      }
      this.onChange();
    }
  }
  // -- controls -----------------------------------------------------------------------------------
  play() {
    return this.sim.info && fc(this.setup.date, this.sim.info.now) ? this.start(0) : this.control({ action: "play" });
  }
  pause() {
    return this.control({ action: "pause" });
  }
  /** The height of real devices goes off when the speed gets too fast for the motor. */
  async setSpeed(t) {
    this.speed = t, this.height && t > xh && await this.setReal(this.slats, !1), await this.control({ action: "speed", speed: t });
  }
  /** Date, weather or presence changed: the day starts again from midnight and runs to where it was. */
  async reconfigure(t) {
    const e = Math.max(0, this.minutes()), s = t.date !== void 0 && t.date !== this.setup.date;
    this.setup = { ...this.setup, ...t }, await this.start(s ? 0 : e);
  }
  /** Go to ``minutes`` of the day: ahead by a jump of the running session, back by starting the day again (the
   * simulation cannot go back; the logic then has run through the morning like on a real day). */
  async seek(t) {
    const e = Eb(this.setup.date, this.now(), t);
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
        this.error = ki(p), (r = this.unsubDemo) == null || r.call(this), this.unsubDemo = null, this.slats = this.height = !1, this.driver.set(!1, !1), this.onChange();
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
        this.error = ki(d), this.onChange();
      });
    }
  }
  /** Leave: end the simulation and give real covers back. */
  async close() {
    this.closed = !0, this.token++, this.stopSim(), await this.endReal();
  }
}
var Kb = Object.defineProperty, is = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && Kb(t, e, i), i;
};
const Ns = (n) => (Math.round(n * 10) / 10).toFixed(1), xt = { x: 24, y: 150, w: 472, h: 118 }, yr = class yr extends Le {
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
      this.demo = new qb(this.api, this.plan, this.blindsId, this.catalog, this.site ?? hc, this.saved), this.demo.onChange = () => this.requestUpdate(), this.demo.wiring.env.kind === "pack" && this.demo.start(0);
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
    return this.site ?? hc;
  }
  dayPath() {
    const t = this.demo, e = `${t.setup.date}|${this.loc.lat}|${this.loc.lon}`;
    return e !== this.pathKey && (this.pathKey = e, this.path = mb(t.setup.date, this.loc, 10)), this.path;
  }
  // -- drawings ---------------------------------------------------------------------------------------
  skyView(t, e) {
    const s = this.demo, i = Hn(s.setup.date, t, this.loc), o = this.dayPath().filter((h) => h.elev >= -1).map((h) => Bo(xt, h.az, h.elev)), a = this.dayPath().filter((h) => h.minutes % 180 === 0 && h.elev > 1), r = Bo(xt, i.az, i.elev), c = i.elev > 0, d = [[0, "N"], [90, "E"], [180, "S"], [270, "W"], [360, "N"]];
    return R`<svg viewBox="0 0 520 188" role="img" aria-label=${l("Sun on the sky arc")}>
      <rect class="sky" x=${xt.x} y=${xt.y - xt.h - 4} width=${xt.w} height=${xt.h + 4} />
      <rect class="night" x=${xt.x} y=${xt.y} width=${xt.w} height="28" />
      ${Pb(xt, e).map(([h, p]) => R`<rect class="band" x=${h} y=${xt.y - xt.h - 4} width=${p - h} height=${xt.h + 4} />`)}
      <line class="horizon" x1=${xt.x} y1=${xt.y} x2=${xt.x + xt.w} y2=${xt.y} />
      <polyline class="path" points=${o.map((h) => `${Ns(h.x)},${Ns(h.y)}`).join(" ")} />
      ${a.map((h) => {
      const p = Bo(xt, h.az, h.elev);
      return R`<circle cx=${p.x} cy=${p.y} r="2.2" fill="#eab308" /><text class="lbl mid" x=${p.x} y=${p.y - 6}>${dc(h.minutes).slice(0, 2)}</text>`;
    })}
      ${d.map(([h, p]) => R`<text class="lbl strong mid" x=${xt.x + h / 360 * xt.w} y=${xt.y + 14}>${p}</text>`)}
      <path d=${`M${xt.x + e / 360 * xt.w} ${xt.y + 2}l-5 8h10z`} fill="var(--yaac-accent)" />
      <text class="lbl mid" style="fill:var(--yaac-accent)" x=${xt.x + e / 360 * xt.w} y=${xt.y + 24}>${l("facade {az}°", { az: Math.round(e) })}</text>
      ${c ? R`<g>${Array.from({ length: 8 }, (h, p) => {
      const u = p * Math.PI / 4;
      return R`<line class="glow" x1=${r.x + Math.cos(u) * 12} y1=${r.y + Math.sin(u) * 12} x2=${r.x + Math.cos(u) * 17} y2=${r.y + Math.sin(u) * 17} />`;
    })}</g>` : L}
      <circle class="sun ${c ? "" : "off"}" cx=${r.x} cy=${r.y} r=${c ? 9 : 6} />
    </svg>`;
  }
  compassView(t, e) {
    const s = this.demo, i = Hn(s.setup.date, t, this.loc), o = bn(i.az, e), a = i.elev > 0 && Math.abs(o) < 90, r = 100, c = 66, d = wi(r, r, c, i.az), h = wi(r, r, 30, e), p = wi(r, r, 30, i.az), u = o >= 0 ? 1 : 0;
    return R`<svg viewBox="0 0 200 200" role="img" aria-label=${l("Compass with facade and sun")}>
      <circle class="ring" cx=${r} cy=${r} r=${c} />
      ${[0, 90, 180, 270].map((m) => {
      const b = wi(r, r, c + 13, m);
      return R`<text class="lbl strong mid" x=${b.x} y=${b.y + 3.5}>${["N", "E", "S", "W"][m / 90]}</text>`;
    })}
      <g transform=${`rotate(${e} ${r} ${r})`}>
        <rect class="facade" x=${r - 32} y=${r - c - 4} width="64" height="8" rx="2" />
        <path class="normal" d=${`M${r} ${r - c + 6}V${r - c - 26}M${r - 5} ${r - c - 20}L${r} ${r - c - 27}L${r + 5} ${r - c - 20}`} />
      </g>
      ${i.elev > 0 ? R`<line class="ray" x1=${r} y1=${r} x2=${d.x} y2=${d.y} />
          <path class="arc" d=${`M${h.x} ${h.y}A30 30 0 ${Math.abs(o) > 180 ? 1 : 0} ${u} ${p.x} ${p.y}`} />
          <circle class="sun ${a ? "" : "off"}" cx=${d.x} cy=${d.y} r="7" />` : L}
      <circle cx=${r} cy=${r} r="3" fill="var(--yaac-muted)" />
      <text class="lbl strong mid" x=${r} y="196">${i.elev > 0 ? yc(o) : l("below the horizon")}</text>
    </svg>`;
  }
  sideView(t, e) {
    const { top: a, d0: r, d1: c } = e, d = Math.min(332 / (c - r), 230 / a), h = Math.round(a * d + 32), p = ($) => 14 + (-$ - r) * d, u = ($) => 16 + (a - $) * d, m = this.demo.window, b = 0.14, f = t.ray ? { x: p(t.ray.x0), y: u(t.ray.y0) } : null, x = t.ray, g = x ? (x.y0 - x.y1) / (x.x1 - x.x0 || 1) : 0, v = x && !t.blocked ? { x: x.x1 + (x.x1 - x.x0) * 0.5, y: x.y1 - g * (x.x1 - x.x0) * 0.5 } : null;
    return R`<svg viewBox="0 0 ${360} ${h}" role="img" aria-label=${l("Side section with blind and sun ray")}>
      <rect class="room" x=${14} y=${u(a)} width=${-r * d} height=${a * d} />
      <rect class="wall" x=${p(0) - b * d} y=${u(t.glass.bottom)} width=${b * d} height=${t.glass.bottom * d} />
      <rect class="wall" x=${p(0) - b * d} y=${u(a)} width=${b * d} height=${(a - t.glass.top) * d} />
      <rect class="glass" x=${p(0) - 3} y=${u(t.glass.top)} width="6" height=${(t.glass.top - t.glass.bottom) * d} />
      ${t.wall ? R`<rect class="sidewall" x=${p(0)} y=${u(t.wall.height || a)} width=${t.wall.depth * d} height=${(t.wall.height || a) * d} />` : L}
      ${t.ceiling ? R`<rect class="slab" x=${p(0)} y=${u(t.ceiling.height + b)} width=${t.ceiling.depth * d} height=${b * d} />
          <text class="lbl" x=${p(0) + 4} y=${u(t.ceiling.height + b) - 4}>${l("ceiling")} ${Ns(t.ceiling.depth)} m</text>` : L}
      <line class="floor" x1=${14} y1=${u(0)} x2=${p(-c)} y2=${u(0)} />
      <rect class="rail" x=${p(t.blindX) - 6} y=${u(m.win_top + 0.1)} width="12" height=${0.1 * d} rx="1" />
      ${t.blind ? R`<line stroke="var(--yaac-muted)" stroke-width="0.8" x1=${p(t.blindX)} y1=${u(t.blind.top)} x2=${p(t.blindX)} y2=${u(t.blind.bottom)} />
          ${t.slats.map(($) => R`<line class="slat" x1=${p($.x0)} y1=${u($.y0)} x2=${p($.x1)} y2=${u($.y1)} />`)}
          <rect class="rail" x=${p(t.blindX) - 5} y=${u(t.blind.bottom) - 1} width="10" height="3" rx="1" />` : L}
      ${x ? R`<line class="ray" x1=${p(x.x0)} y1=${u(x.y0)} x2=${p(x.x1)} y2=${u(x.y1)} />
          ${v ? R`<line class="ray through" x1=${p(x.x1)} y1=${u(x.y1)} x2=${p(v.x)} y2=${u(v.y)} />` : L}
          <circle class="sun" cx=${f.x} cy=${f.y} r="8" />` : L}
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
      ${e.slats.enabled ? L : y`<p class="why-off">${e.slats.reason}</p>`}
      <label class="check"><input type="checkbox" .checked=${t.height} ?disabled=${!e.height.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o || t.slats, o);
    }} />
        <span>${l("Drive real height too")}</span></label>
      ${e.height.enabled ? L : y`<p class="why-off">${e.height.reason}</p>`}
      ${s ? y`<p class="note warn">${l("The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.")}
            ${t.realRemaining !== null ? y` ${l("Time left: {time}", { time: Fn(t.realRemaining) })}` : L}</p>` : y`<p class="note">${l("Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.")}</p>`}
      ${t.realEnded ? y`<p class="note err">${l("The demo of the real devices ended: {reason}. The covers were set back.", { reason: this.realText(t.realEnded) })}</p>` : L}
    </div>`;
  }
  render() {
    var _, N;
    if (this.failure || !this.demo)
      return y`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")}>
        <header><div><h2>${l("Blinds demo")}</h2></div></header>
        <div class="body"><p class="note err">${this.failure || l("No blinds block")}</p></div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
    const t = this.demo, e = t.sim.info, s = this.scrub ?? t.minutes(), i = Math.max(0, Math.min(1440, s)), o = t.blind, a = (o == null ? void 0 : o.name) ?? "", r = Hn(t.setup.date, i, this.loc), c = t.slat, d = typeof t.wiring.geometry.facade_az == "number" ? t.wiring.geometry.facade_az : c.facade_az, h = t.blindNow(a), p = t.status(a), u = t.window, m = Cg(t.wiring.geometry, u, r.elev, r.az, d), b = p.lit ?? m, f = Math.max(2.6, u.win_top + 0.5, (t.wiring.geometry.ovh_height ?? 0) + 0.4), x = xb(t.wiring.geometry, u, r.elev, r.az, h.pos, h.tilt, c, b, f - 0.15), g = gh(r.elev, r.az, d), v = {
      top: f,
      d0: -0.9,
      d1: Math.max(2.8, (((_ = x.ceiling) == null ? void 0 : _.depth) ?? 0) + 1, (((N = x.wall) == null ? void 0 : N.depth) ?? 0) + 0.6)
    }, $ = this.speedPreview ?? t.speed, S = Ub(t.wiring), k = bn(r.az, d);
    return y`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")} @pointerdown=${(w) => w.stopPropagation()}>
      <header @pointerdown=${this.onHeaderDown}>
        <div><h2>${l("Blinds demo")}</h2>
          <div class="sub">${l("The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).")}</div></div>
        <span class="grow"></span>${this.ghostButton()}
      </header>
      <div class="body">
        ${t.wiring.env.kind !== "pack" ? y`<p class="note err">${l("The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.")}</p>` : L}
        ${t.error ? y`<p class="note err">${t.error}</p>` : L}
        ${S.length ? y`<p class="note warn">${l("These values come from blocks the demo cannot change over the day: {keys}", { keys: S.join(", ") })}</p>` : L}
        ${this.site === null ? y`<p class="note">${l("Location unknown: the sun is calculated for Munich.")}</p>` : L}
        <div class="grid ${t.busy ? "busy" : ""}">
          <div class="col">
            <div class="panel">
              <h3>${l("Sun")}</h3>
              ${this.skyView(i, d)}
              <div class="readout">${l("Elevation")} <b>${Ns(r.elev)}°</b> · ${l("Azimuth")} <b>${Ns(r.az)}°</b>
                · ${r.elev <= 0 ? l("below the horizon") : Math.abs(k) < 90 ? l("on the facade: {side}", { side: yc(k) }) : l("not on the facade")}</div>
            </div>
            <div class="pair">
              <div class="panel"><h3>${l("From above")}</h3>${this.compassView(i, d)}</div>
              <div class="panel"><h3>${l("Side section")}</h3>${this.sideView(x, v)}
                <div class="readout">${g === null ? l("No direct sun on the facade") : y`${l("Profile angle")} <b>${Ns(g)}°</b>${x.blind ? y` · ${l("Slats")} <b>${Math.round(x.slatAngle)}°</b> (${l("cut-off")} ${Ns(bh(g, c))}°) · ${x.blocked ? l("sun blocked") : l("sun passes")}` : L}`}
                  · ${l("sunlit glass")} <b>${Math.round(b * 100)} %</b></div>
              </div>
            </div>
          </div>
          <div class="col">
            <div class="panel">
              <h3>${l("Day")}</h3>
              <div class="controls">
                <input type="date" aria-label=${l("Date")} .value=${t.setup.date} @change=${(w) => {
      const P = w.target.value;
      P && t.reconfigure({ date: P });
    }} />
                <span class="seg" role="group" aria-label=${l("Weather")}>
                  ${["sunny", "cloudy"].map(
      (w) => y`<button class=${t.setup.weather === w ? "on" : ""} @click=${() => void t.reconfigure({ weather: w })}>${w === "sunny" ? l("Sunny, hot") : l("Cloudy")}</button>`
    )}
                </span>
                <label class="check" style="height:30px"><input type="checkbox" .checked=${t.setup.presence}
                  @change=${(w) => void t.reconfigure({ presence: w.target.checked })} />${l("Someone at home")}</label>
              </div>
              <div class="readout">${t.setup.weather === "sunny" ? l("30 °C maximum, clear sky") : l("17 °C maximum, a fifth of the sunshine")}</div>
            </div>
            <div class="panel">
              <h3>${l("Time")}</h3>
              <div class="controls">
                ${t.playing ? y`<button title=${l("Pause")} @click=${() => void t.pause()}>${ht("pause", 16)}</button>` : y`<button title=${l("Play")} @click=${() => void t.play()}>${ht("play", 16)}</button>`}
                <span class="clock">${dc(i)}</span>
                <span class="readout" style="margin:0">${e != null && e.target ? l("Running…") : ""} ${t.busy ? l("Starting…") : ""}</span>
                <span style="flex:1"></span>
                <input type="time" aria-label=${l("Time of day")} .value=${this.goTime} @input=${(w) => this.goTime = w.target.value} />
                <button @click=${this.goToTime}>${l("Go to")}</button>
              </div>
              <input type="range" min="0" max="1440" step="1" aria-label=${l("Timeline")} .value=${String(Math.round(i))}
                @input=${(w) => this.scrub = Number(w.target.value)} @change=${this.seekFromSlider} />
              <div class="controls">
                <span class="readout" style="margin:0">${l("Speed")}</span>
                <span class="seg" role="group" aria-label=${l("Speed")}>
                  ${Sb.map((w) => y`<button class=${t.speed === w ? "on" : ""} @click=${() => void t.setSpeed(w)}>${w}×</button>`)}
                </span>
                <b>${$}×</b><span class="readout" style="margin:0">${l("a day in {time}", { time: Ob($) })}</span>
                ${t.lagging !== null ? y`<span class="readout" style="margin:0;color:var(--warning-color,#d98e04)">${l("runs at {speed}×", { speed: t.lagging })}</span>` : L}
              </div>
              <input type="range" min="0" max="11" step="1" aria-label=${l("Speed")} .value=${String(_b($))}
                @input=${(w) => this.speedPreview = uc(Number(w.target.value))}
                @change=${(w) => {
      const P = uc(Number(w.target.value));
      this.speedPreview = null, t.setSpeed(P);
    }} />
            </div>
            <div class="panel">
              <h3>${l("Blind")}${t.wiring.blinds.length > 1 ? y` <select aria-label=${l("Blind")} @change=${(w) => t.setBlind(Number(w.target.value))}>
                    ${t.wiring.blinds.map((w, P) => y`<option value=${P} ?selected=${P === t.selected}>${w.name}</option>`)}</select>` : y` <span class="readout">${a}</span>`}</h3>
              <div class="why">${p.why || "–"}</div>
              <div class="chips">
                <span class="chip ${p.shade ? "on" : ""}">${l("Shading")}</span>
                <span class="chip ${p.privacy ? "on" : ""}">${l("Privacy")}</span>
                <span class="chip ${p.wind ? "on" : ""}">${l("Wind guard")}</span>
                <span class="chip ${p.hand ? "on" : ""}">${l("Manual")}</span>
              </div>
              <div class="readout">${l("Height")} <b>${Math.round(h.pos)} %</b> · ${l("Slats")} <b>${Math.round(h.tilt)} %</b>
                ${h.moving ? y` · ${l("moving")}` : L}
                · ${l("Travel time")} <input type="number" min="1" max="300" step="1" .value=${String(t.travel)} aria-label=${l("Travel time (s)")}
                  @change=${(w) => t.setTravel(Number(w.target.value))} /> s</div>
            </div>
            ${this.renderReal(t)}
          </div>
        </div>
      </div>
      <footer><button class="primary" @click=${() => this.requestClose()}>${l("Close")}</button></footer>
    </div>`;
  }
};
yr.styles = [
  _s,
  Bt`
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
let Me = yr;
is([
  U({ attribute: !1 })
], Me.prototype, "api");
is([
  U({ attribute: !1 })
], Me.prototype, "plan");
is([
  U({ attribute: !1 })
], Me.prototype, "blindsId");
is([
  U({ attribute: !1 })
], Me.prototype, "catalog");
is([
  U({ attribute: !1 })
], Me.prototype, "site");
is([
  U({ type: Boolean })
], Me.prototype, "saved");
is([
  D()
], Me.prototype, "scrub");
is([
  D()
], Me.prototype, "speedPreview");
is([
  D()
], Me.prototype, "goTime");
zt("yaac-blind-demo", Me);
function wh(n) {
  return n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function Ja(n, t) {
  const e = new Set(t);
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}_${s}`)) return `${n}_${s}`;
}
function vc(n, t) {
  const e = structuredClone(n);
  return e.id = Ja(`${n.id}_copy`, t), e.name = l("{name} (copy)", { name: n.name || n.id }), e.rev = 0, e.enabled = !1, e;
}
const Ya = "yaac-plan";
function Gb(n, t) {
  const e = new Map(t.map((a) => [a.id, a])), s = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!te(r.type)) continue;
      const c = r.type.slice(Ss.length), d = e.get(c);
      !d || i.has(c) || (i.add(c), o(d.blocks), s.push(d));
    }
  };
  return o(n), s;
}
function Xb(n, t = []) {
  const { rev: e, enabled: s, ...i } = structuredClone(n);
  i.blocks = Vr(i.blocks);
  const o = Gb(n.blocks, t).map(({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: p, wires: u }) => ({ id: a, name: r, desc: c, inputs: d, outputs: h, blocks: Vr(p), wires: u }));
  return JSON.stringify({ kind: Ya, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function Jb(n) {
  try {
    const t = JSON.parse(n);
    return (t == null ? void 0 : t.kind) !== Ya || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Aa(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function bc(n, t) {
  const e = (s) => JSON.stringify([s.inputs, s.outputs, s.blocks, s.wires]);
  return e(n) === e(t);
}
function Yb(n, t, e) {
  const s = (i) => {
    for (const o of i) {
      if (!te(o.type)) continue;
      const a = e.get(o.type.slice(Ss.length));
      a && (o.type = bs(a));
    }
  };
  s(n.blocks);
  for (const i of t)
    s(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function Zb(n) {
  return `yaac_${wh(n.id)}.json`;
}
function Qb(n, t) {
  let e;
  try {
    e = JSON.parse(n);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const s = e, i = s && typeof s == "object" && s.kind === Ya ? s.plan : s;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = wh(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: Aa(i.blocks).map(sd),
    id: Ja(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function tx(n) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of n) {
    const i = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(s.id);
  }
  return t;
}
const ex = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function kh(n) {
  return [...n.message ?? [], n.exception ?? ""].join(`
`);
}
function sx(n, t) {
  const e = tx(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${ex(o)}(?![\\w])`)]), i = [];
  for (const o of n) {
    const a = kh(o), r = s.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function nx(n, t) {
  return n.filter((e) => e.entry.timestamp > t).length;
}
function ix(n) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of n) {
    const i = s.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const ox = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error", "shelly"], Mh = 2e3;
function Mi(n, t, e = Mh) {
  if (!t.length) return n;
  const s = /* @__PURE__ */ new Map();
  for (const o of n) s.set(o.seq, o);
  for (const o of t) s.set(o.seq, o);
  const i = [...s.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const ax = { plan: "", entity: "", kinds: [] };
function rx(n, t) {
  const e = new Set(t.kinds), s = [];
  for (let i = n.length - 1; i >= 0; i--) {
    const o = n[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || s.push(o);
  }
  return s;
}
function lx(n) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const s of n)
    s.plan && t.add(s.plan), s.entity && e.add(s.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class cx {
  constructor(t = Mh) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = Mi([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = Mi(this.held, t.entries, this.max) : this.entries = Mi(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = Mi(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function dx(n) {
  return n.kind === "write_failed" || n.kind === "block_error" || n.kind === "plan" && n.text.startsWith("error") ? "error" : n.kind === "write_blocked" || n.kind === "shelly" && n.text.includes("fallback since") || n.kind === "plan" && n.text.startsWith("fallback") ? "warning" : "";
}
function Te(n) {
  return n == null ? "–" : typeof n == "boolean" ? n ? l("on") : l("off") : String(typeof n == "number" ? Math.round(n * 1e3) / 1e3 : n);
}
function hx(n) {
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
function xc(n) {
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
function $c(n) {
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
function px(n) {
  const t = `${Te(n.old)} → ${Te(n.new)}`, e = n.block ? n.port ? `${n.block}.${n.port}` : n.block : "";
  switch (n.kind) {
    case "write":
      return n.text === "restore" ? l("{entity}: {change} (set back after the blinds demo)", { entity: n.entity, change: t }) : l("{entity}: {change}", { entity: n.entity, change: t });
    case "write_blocked":
      return n.text === "demo" ? l("{entity}: {value} not written (a blinds demo drives the cover)", { entity: n.entity, value: Te(n.new) }) : l("{entity}: {value} not written (write protection)", { entity: n.entity, value: Te(n.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: n.entity, value: Te(n.new), error: n.text });
    case "hand":
      return n.new === null || n.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: Te(n.new) });
    case "force":
      return n.new === null || n.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: Te(n.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: n.text, rev: Te(n.new) });
    case "plan":
      return n.new !== null && n.new !== void 0 ? `${$c(n.text)} (rev ${Te(n.new)})` : $c(n.text);
    case "save":
      return n.text === "type" ? l("block type {id} saved (rev {rev})", { id: n.block, rev: Te(n.new) }) : l("saved (rev {rev})", { rev: Te(n.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: n.text });
    default:
      return n.text;
  }
}
function wc(n) {
  return n.plan ? { plan: n.plan, block: n.block ? n.block.split("/")[0] : "" } : null;
}
function Ii(n) {
  const t = n.trim();
  return t === Ge ? "" : t;
}
function io(n) {
  var t;
  return ((t = n.group) == null ? void 0 : t.trim()) || Ge;
}
function kc(n, t) {
  return io(n) === (t.trim() || Ge) ? null : Ii(t);
}
function ux(n, t, e) {
  return !e.trim() || io({ group: e }) === t ? [] : n.filter((s) => io(s) === t).map((s) => s.id);
}
function Mc(n) {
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
    { action: "rename-group", label: "Rename group", disabled: n.group === Ge }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
function rn(n) {
  return n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}
function fx(n, t, e, s = (i) => i.name || i.id) {
  const i = rn(t.trim()), o = /* @__PURE__ */ new Map();
  if (!i) return { tree: n, sheets: o };
  const a = [];
  for (const r of n) {
    const c = rn(r.group).includes(i), d = [];
    for (const h of r.plans) {
      if (c || rn(s(h)).includes(i)) {
        d.push(h), o.set(h.id, null);
        continue;
      }
      const p = e(h).filter((u) => rn(u.name).includes(i));
      p.length && (d.push(h), o.set(h.id, new Set(p.map((u) => u.id))));
    }
    d.length && a.push({ group: r.group, plans: d });
  }
  return { tree: a, sheets: o };
}
const Ri = ["auto", "light", "dark"], Sh = "yaac-theme";
function mx(n, t, e) {
  return n !== "auto" ? n : t ?? e ? "dark" : "light";
}
function yx(n) {
  return Ri[(Ri.indexOf(n) + 1) % Ri.length];
}
function gx() {
  try {
    const n = localStorage.getItem(Sh);
    return Ri.includes(n) ? n : "auto";
  } catch {
    return "auto";
  }
}
function vx(n) {
  try {
    localStorage.setItem(Sh, n);
  } catch {
  }
}
const bx = Bt`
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
`, xx = "0.24.0";
var $x = Object.defineProperty, ct = (n, t, e, s) => {
  for (var i = void 0, o = n.length - 1, a; o >= 0; o--)
    (a = n[o]) && (i = a(t, e, i) || i);
  return i && $x(t, e, i), i;
};
const Ho = (n) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, n).matches);
};
function Sc(n) {
  var s, i;
  const t = (s = n == null ? void 0 : n.config) == null ? void 0 : s.latitude, e = (i = n == null ? void 0 : n.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const Dn = "\0new", wx = /* @__PURE__ */ new Set(), Wo = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Si(n) {
  return n ? n.status === "fallback" && n.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: n.fallback_rev })}
${oe(n.error ?? "")}` : oe(n.error ?? "") : "";
}
const _c = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, gr = class gr extends ye {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = gx(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = wy(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Dm(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = wl(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.navFilter = "", this.libDrawer = !1, this.toolMenu = null, this.locked = Py(localStorage.getItem("yaac-lock"), Ho("(pointer: coarse)"), Ho("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Ny(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = ax, this.evVersion = 0, this.tail = new cx(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.loadPoller = new lb(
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
      }, Gd), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const s = this.navPress;
      s && !s.fired && Xi({ x: s.x, y: s.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(s.timer), this.navPress = null);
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
    const t = wl(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), document.removeEventListener("visibilitychange", this.syncLoad), this.loadPoller.stop(), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, s, i, o;
    this.hass && Ih(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new fp(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.api && !this.loadPoller.running && this.syncLoad(), this.setAttribute("theme", mx(this.themeMode, (i = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Ho("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return Ly({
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
      blinds: t ? Fo(t.model.plan).length : 0,
      theme: _c[this.themeMode]
    };
  }
  openToolMenu(t) {
    const e = t.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(e.right - 230, window.innerWidth - 238)), y: e.bottom + 4 };
  }
  toolAction(t) {
    const e = this.editor;
    this.toolMenu = null, t === "new" ? this.newPlan() : t === "duplicate" ? this.duplicate() : t === "export" ? this.exportCurrent() : t === "import" ? this.importFile() : t === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : t === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : t === "versions" ? this.dialog = { kind: "history" } : t === "undo" ? this.undoRedo(!1) : t === "redo" ? this.undoRedo(!0) : t === "properties" ? this.editBlock((e == null ? void 0 : e.singleBlock) ?? null) : t === "blindsDemo" ? this.openBlindsDemo(null) : t === "arrange" ? this.arrange() : t === "untangle" ? this.untangle() : t === "snippet" ? this.saveSnippet() : t === "deleteSelection" ? e == null || e.deleteSelection() : t === "theme" && this.toggleTheme();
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
        ${Ty(this.toolState()).map(
      (s) => s ? y`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => this.toolAction(s.action)}>${l(s.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = xr(this.catalog);
    for (const s of this.catalog) (t = this.editor) == null || t.model.catalog.set(s.type, s);
    (e = this.editor) == null || e.syncStale(), this.snippets = yo(this.snippets);
  }
  toggleTheme() {
    this.themeMode = yx(this.themeMode), vx(this.themeMode);
  }
  async init() {
    try {
      this.catalog = xr(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = yo(await this.api.snippets());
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
    this.catalog = cf(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) te(s) && t.delete(s);
      for (const s of this.catalog) te(s.type) && t.set(s.type, s);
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
    const o = yv(t.model, e, s, (i == null ? void 0 : i.id) ?? gv(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = yo(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: s }));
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
    const i = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), o = tf(i, s.model.catalog);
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
    const i = this.editor, o = i == null ? void 0 : i.model.block(t), a = i ? o && xs(o.type) ? _f(i.model.plan, t, i.sheet) : kp(i.refs, i.model.plan, t) : [];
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
    const e = this.editor, s = e ? Zh(e.centralLinks[t] ?? []) : null;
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
      t.history.persist(new lp(t.model.plan.id, localStorage));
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
    this.setEditor(new as(e, Ts(this.catalog))), this.notify(""), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new as(t, Ts(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(vc(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Xb(t, this.blockTypes)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = Zb(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const i = await e.text(), o = Qb(i, this.plans.map((h) => h.id)), a = Jb(i), r = await this.importTypes(o, a), c = Hr(o.blocks, a), d = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
      const c = s.get(r.id), d = this.blockTypes.find((h) => h.id.startsWith(`${r.id}_`) && /^\d+$/.test(h.id.slice(r.id.length + 1)) && bc(h, r));
      if (!c) a.push(r);
      else {
        if (bc(c, r)) continue;
        if (d) o.set(r.id, d.id);
        else {
          const h = Ja(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: h })
          ) && (i.add(h), o.set(r.id, h), a.push(r));
        }
      }
    }
    Yb(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, s = Pc(e, l("New plan"));
    t && (s.group = t), this.setEditor(new as(s, Ts(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), s = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = s.rev, t.model.plan.enabled = s.enabled, uf(t.model.plan, s.plan), t.history.markSaved();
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
        const i = new as(s.plan, Ts(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: s, editor: i, changes: Qg(s.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new as(o.plan, Ts(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (s = this.editor) == null || s.history.markSaved(), await this.refresh(), this.setEditor(new as(i.plan, Ts(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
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
      <span class="ro">${Qi(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${tv(t.changes)}</span>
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
    this.setEditor(new as(uh(e), Ts(this.catalog))), this.typeEdit = e;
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
    const { type: s, problems: i } = pv(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(s, e.rev);
      } catch (c) {
        if (!(c instanceof dn) || c.code !== "type_impact" || !c.impact) throw c;
        const d = uv(c.impact, (p) => this.planName(p)), h = `${l("This change breaks:")}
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
    const { type: i, problems: o } = Ul(s.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = cv(s.model, t, i);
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
      const i = await this.api.getPlan(s), o = _p(i, t.filter((a) => a.plan_id === s));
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
    const s = new lo(), i = {};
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
    const t = My(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var h, p;
    const s = new aa(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? ky(this.simStart, this.planRunning(t)) : "fresh", r = Do(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, d = (u) => {
      var x, g, v, $;
      const m = (x = s.info) == null ? void 0 : x.error, b = ((g = s.info) == null ? void 0 : g.block_errors) ?? 0;
      if (s.apply(u), this.sim !== s) return;
      this.liveVersion = s.version, this.requestUpdate();
      const f = (v = s.info) == null ? void 0 : v.last_block_error;
      u.ended ? (this.stopLive(), this.notify(u.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : ($ = s.info) != null && $.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${oe(s.info.error)}`, "error") : !b && f && this.notify(Wa(f), "error");
    };
    try {
      let u;
      try {
        u = await this.api.subscribeSim(c, d);
      } catch (b) {
        if (!(b instanceof dn && b.code === "too_many_sessions" && o && this.sim === o)) throw b;
        if ((h = this.simUnsub) == null || h.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        u = await this.api.subscribeSim(c, d);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || m) return u();
      (p = this.simUnsub) == null || p.call(this), this.simUnsub = u, this.sim = s, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const b = this.sim;
        b && by(b, document.visibilityState === "visible") && this.api.simControl(b.session, { action: "keepalive" }).catch(() => {
        });
      }, vy), this.live = s.live, this.drill = [], this.liveVersion = s.version, s.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: s.missing.join(", ") }), "error");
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
    const i = this.editor, o = i ? nn(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? Do(i.model.plan, t) : "";
    return y`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${s}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => y`<option value=${r.name} title=${lh(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, s = this.sim;
    if (!(!e || !(s != null && s.session)))
      try {
        const i = await this.api.simScenario(s.session);
        if (this.editor !== e) return;
        e.setScenarios(qg(nn(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(Kg(nn(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(oa(t.model.plan)), s = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${oy(a)}`)];
    return y`<button class=${s ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${s ? ` (${s})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), s = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...s.map(([o, a]) => `${o}: ${bl(a)}`)].join(`
`);
    return y`${e.length ? y`<span class="chip warn" title=${l("Click an input to set its value")}>${ht("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${s.length ? y`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: s.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? y`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: ra(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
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
      ${py.map(
      (i) => y`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${uy.map(
      (i) => y`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${s || !my(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${ra(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? y`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${fy(e)}</span>` : ""}
      ${e.slow ? y`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? y`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? y`<span class="chip warn" title=${oe(e.error)}>${ht("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? y`<span class="chip warn" title=${i.title}>${ht("warning", 12)} ${i.label}</span>` : "")(gy(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? y`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Ao(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? y`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Ao(Date.now() / 1e3 - mn)} max=${Ao(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? y`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${xy(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${ht("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const s = this.editor;
    if (!s) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = gl.find((d) => d.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const d = s.model.plan, h = Do(d, this.btScenario), p = await this.api.replay({ plan: d, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...h ? { scenario: h } : {} });
      if (this.backtest !== r || this.editor !== s) return;
      const u = r.keys.length ? r.keys.filter((b) => b in p.series) : Hm(d, p);
      this.backtest = { ...r, loading: !1, result: p, keys: u, live: vl(p, o) }, this.liveVersion++;
      const m = yy(p);
      p.error ? this.notify(`${l("Backtest stopped with an error")}: ${oe(p.error)}`, "error") : p.truncated && p.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(p.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (d) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(d);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: vl(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, s) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = Wm(o.model.plan, t, e, s);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!Hd(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: Vm(i.keys, a) };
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
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) s.push(`${a}: ${bl(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${Gm(e, a)}`).join(" · ");
    return y`<div class="trend">
      <div class="trend-bar">
        ${gl.map(
      (a) => y`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${ht("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${Ud.map((a) => y`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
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
    if (!this.live || !e || !s || !te(s.type)) return;
    const i = this.blockTypes.find((p) => bs(p.id) === s.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: s.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((p) => p.to[0] === t).map((p) => p.to[1])), { plan: r, fed: c } = hv(i, s, a), d = new as(r, new Map(this.editor.model.catalog));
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
    const i = t.editor.model.plan.blocks.filter((a) => te(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => bs(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = Lm(e, t.id, i);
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
          const d = await this.api.simSet(a.session, $y((o = i.model.block(t)) == null ? void 0 : o.type, t, e, s));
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
    const s = Fo(e.model.plan), i = s.find((a) => a.id === t) ?? s.find((a) => a.id === e.singleBlock) ?? s[0];
    if (!i) return this.notify(l("This plan has no BLINDS block"), "error");
    const o = this.plans.some((a) => a.id === e.model.plan.id) && !e.history.dirty;
    this.dialog = { kind: "blindsDemo", id: i.id, plan: structuredClone(e.model.plan), saved: o };
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var c, d, h, p, u, m, b, f, x;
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
        .site=${Sc(this.hass)} ?saved=${e.saved} @close=${() => this.closeDialog()}></yaac-blind-demo>`;
    if (e.kind === "refRename")
      return y`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const v = g.detail.map(($) => ({ plan_id: $.plan_id, block_id: $.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, v), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return y`<yaac-signal-dialog .inputs=${ty(t.model.plan, t.model.catalog)} .signals=${oa(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.applySignals(g.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return y`<yaac-scenario-dialog .scenarios=${nn(t.model.plan)} ?canSave=${!!((d = this.sim) != null && d.session) && !this.sim.ended}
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
        .problems=${($) => Ul(t.model, e.frame, $).problems}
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
    }
    return y`<yaac-block-dialog .block=${s} .planId=${t.model.plan.id} .centralLoad=${(g, v, $) => this.api.centralCandidates(g, v, $)} .refNames=${i.category === "jump" ? xf(t.model.plan) : Op(t.refs)} .entry=${i} .wired=${o} .states=${((u = this.hass) == null ? void 0 : u.states) ?? {}} .baseUrl=${((b = (m = this.hass) == null ? void 0 : m.hassUrl) == null ? void 0 : b.call(m, "")) ?? ""} .liveInputs=${a} .liveOutputs=${r} .site=${Sc(this.hass)} .cfgSchema=${i.cfg ? (x = (f = t.model.catalog.get("CFG")) == null ? void 0 : f.schemas) == null ? void 0 : x[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(g) => this.api.codeCheck(g)}
      .idError=${this.live ? void 0 : (g) => gd(t.model, s.id, g)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(Ss.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(g) => {
      var _;
      const v = String(s.params.name ?? ""), $ = String(((_ = g.detail.params) == null ? void 0 : _.name) ?? v), S = $ !== v ? Mp(t.refs, t.model.plan, s.id, v) : [];
      if (S.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: g.detail, from: v, to: $, links: S };
        return;
      }
      const k = t.updateBlock(s.id, g.detail, [], g.detail.portMap);
      this.closeDialog(), k && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, s = e == null ? void 0 : e.model.plan.id, i = [...this.plans];
    if (e && !this.typeEdit && !i.some((m) => m.id === s) && i.push({ id: s, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return y`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = !!this.navFilter.trim(), r = fx($p(i), this.navFilter, Qt, (m) => (m.id === s ? e.model.plan.name : m.name) || m.id), c = (m) => !a || rn(m).includes(rn(this.navFilter.trim())), d = this.blockTypes.filter((m) => c(m.name || m.id)), h = this.deleted.filter((m) => c(m.name)), p = i.find((m) => m.id === this.dragPlan), u = (m) => ({
      kind: "plan",
      plan: m,
      current: m.id === s,
      saved: this.plans.some((b) => b.id === m.id),
      online: o
    });
    return y`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(m) => this.openNavMenu(m, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? y`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : y`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${ht("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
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
        var b;
        return up(a, y`<details open class=${this.dropGroup === m.group ? "drop" : ""}
            @dragover=${(f) => {
          !p || kc(p, m.group) === null || (f.preventDefault(), f.dataTransfer.dropEffect = "move", this.dropGroup = m.group);
        }}
            @dragleave=${(f) => {
          !f.currentTarget.contains(f.relatedTarget) && this.dropGroup === m.group && (this.dropGroup = "");
        }}
            @drop=${(f) => {
          f.preventDefault(), this.dropOnGroup(m.group);
        }}>
          <summary @contextmenu=${(f) => this.openNavMenu(f, { kind: "group", group: m.group })}>${((b = this.renaming) == null ? void 0 : b.kind) === "group" && this.renaming.key === m.group ? this.renameInput(m.group, (f) => this.renameGroup(m.group, f)) : l(m.group)}</summary>
          ${m.plans.map((f) => {
          var k;
          const x = f.id === s, g = r.sheets.get(f.id), v = (x ? e.sheets : Qt(f)).filter((_) => !g || g.has(_.id)), $ = (x ? e.model.plan.name : f.name) || f.id, S = ((k = this.renaming) == null ? void 0 : k.kind) === "plan" && this.renaming.key === f.id;
          return y`<div class="plan ${x ? "on" : ""} ${this.dragPlan === f.id ? "dragging" : ""}" title=${Si(f) || l(Wo[f.status] ?? f.status)}
                draggable=${S || t ? "false" : "true"}
                @dragstart=${(_) => {
            _.dataTransfer.setData("application/x-yaac-plan", f.id), _.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = f.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !x && !S && this.open(f.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: f.id }}
                @contextmenu=${(_) => this.openNavMenu(_, u(f))}>
                <span class="led ${f.status}"></span>${S ? this.renameInput($, (_) => this.renamePlan(f.id, _)) : $}</div>
              ${v.length > 1 || x || g ? v.map(
            (_) => y`<div class="sheet ${x && e.sheet === _.id ? "on" : ""} ${Ve(_) ? "" : "off"}"
                      title=${Ve(_) ? _.name : `${_.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(N) => this.openNavMenu(N, x ? this.sheetTarget(e, _) : u(f))}
                      @click=${() => this.gotoSheet(f.id, _.id)}>${_.name}${Ve(_) ? "" : y`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`);
      }
    )}
      ${d.length ? y`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${d.map((m) => {
      var x, g;
      const b = ((x = this.typeEdit) == null ? void 0 : x.id) === m.id, f = ((g = m.used_by) == null ? void 0 : g.plans.length) ?? 0;
      return y`<div class="plan ${b ? "on" : ""}" title=${`${m.desc || m.id}
${f === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: f })}`}
                @click=${() => !b && this.openType(m.id)}
                @contextmenu=${(v) => this.openNavMenu(v, { kind: "type", type: m, current: b })}>
                <span class="led type"></span>${m.name || m.id}</div>`;
    })}</details>` : ""}
      ${h.length ? y`<details class="deleted">
            <summary>${l("Deleted plans")} (${h.length})</summary>
            ${h.map(
      (m) => y`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: m.rev, time: Qi(m.archived) })}${m.by ? ` (${m.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(m)}><span class="led"></span>${m.name}</div>`
    )}</details>` : ""}
      ${p ? y`<div class="newgroup ${this.dropGroup === Dn ? "drop" : ""}"
            @dragover=${(m) => {
      m.preventDefault(), this.dropGroup = Dn;
    }}
            @dragleave=${() => this.dropGroup === Dn && (this.dropGroup = "")}
            @drop=${(m) => {
      m.preventDefault(), this.dropOnGroup(Dn);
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
    const s = Mc(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + s > this.viewBottom() - 8 ? Math.max(8, t.clientY - s) : t.clientY;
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
        ${Mc(t.target).map(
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
      t === "new" ? this.newPlan(e.kind === "group" ? Ii(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(vc(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const s = ux(this.plans, t, e), i = this.editor;
    try {
      for (const o of s) await this.setMeta(o, { group: Ii(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && io(i.model.plan) === t && i.setPlanSettings({ group: Ii(e) }), await this.refresh();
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
    if (t === Dn) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = kc(s, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: s.name || e, group: l(i || Ge) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? sx(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, s = t.model.plan.id, i = this.logSeen[s] ?? 0, o = nx(e, i), a = ix(o ? e.filter((d) => d.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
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
    const t = this.evFilter, e = this.tail.entries, { plans: s, entities: i } = lx(e), o = new Map(this.plans.map((p) => [p.id, p.name || p.id])), a = (p) => o.get(p) ?? p, r = rx(e, t), c = 300, d = (p) => this.evFilter = { ...t, ...p }, h = (p) => p.target.value;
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
          ${ox.map((p) => y`<option value=${p} ?selected=${t.kinds[0] === p}>${xc(p)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((p) => this.renderEvent(p, a))}
      ${r.length > c ? y`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const s = dx(t), i = wc(t);
    return y`<div class="logitem ${s}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${s}">${xc(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? y`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${px(t)}${t.trigger ? y`<span class="trg"> ← ${hx(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const s = (i) => {
      const o = [];
      let a = kh(i.entry).trim();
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
    const e = wc(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const s = this.editor, i = e.block && (s == null ? void 0 : s.model.plan.id) === e.plan ? s.model.block(e.block) : void 0;
    !s || !i || (s.setSheet(Rt(s.model.plan, i)), s.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const i = Rt(e.model.plan, s);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Rt(e.model.plan, r) === i;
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
    for (const a of t.model.plan.blocks) s.set(Rt(t.model.plan, a), (s.get(Rt(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return y`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = bp(t.model.plan, a.id, t.sheet === a.id, i), d = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return y`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${Ve(a) ? "" : "off"}"
          title=${Ve(a) ? d : `${d}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(h) => o && this.openNavMenu(h, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${Ve(a) ? "" : y`<span class="offb">${l("off")}</span>`}<span class="n">${s.get(a.id) ?? 0}</span>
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
    const e = t.model.plan.id, s = t === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim, i = ((r = this.live) == null ? void 0 : r.load) ?? null, o = this.loadPoller.report, a = ab(o, e, s, i);
    return !a || !o ? "" : y`<span class="loadbar ${a.level}" title=${rb(o, e, s, i)}>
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
      empty: !s.blocks.some((i) => Rt(s, i) === e.id),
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
    return !e || Ve(e) ? "" : y`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof dn)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.code === "empty_plan" ? l("Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.") : t.errors.length && t.message !== t.errors.join("; ") ? `${oe(t.message)}: ${t.errors.map(oe).join("; ")}` : t.errors.length === 1 ? oe(t.errors[0]) : oe(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, b, f, x, g, v, $;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((S) => S.id === e), i = (s == null ? void 0 : s.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((b = this.live) == null ? void 0 : b.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([S, k]) => `${S} = ${k}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", d = this.layout.size === "phone", h = this.layout.size !== "full", p = this.layout.drawers, u = y`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${ht("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? y`<span class="dirty"></span>` : ""}
        </button>`;
    return y`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${p ? y`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${ht("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${ht("logo", 18)}</span><span>YAAC<span class="version">${xx}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(S) => this.open(S.target.value)}>
            ${this.plans.map(
      (S) => y`<option value=${S.id} ?selected=${S.id === e}>${(S.id === e ? t.model.plan.name : S.name) || S.id}</option>`
    )}
            ${t && !s ? y`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${h ? y`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(S) => this.openToolMenu(S)}>${ht("more", 20)}</button>` : y`<div class="group">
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
          ${t && !this.typeEdit && Fo(t.model.plan).length ? y`<button title=${l("Blinds demo: a simulated day of the blind automation")} ?disabled=${o}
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
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${ht("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${ht("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !s}
            title=${s ? l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${ht("play")}<span class="label">Online</span></button>
        </div>
        ${s && !this.typeEdit ? y`<button title=${s.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? y`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? y`${this.typeEdit ? y`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((x = this.typeEdit.used_by) == null ? void 0 : x.plans.length) ?? 0 })}</span>` : y`<span class="chip status ${i}" title=${Si(s)}
                    @click=${() => d && this.notify(`${l(Wo[i] ?? i)}${Si(s) ? ` – ${Si(s)}` : ""}`)}><span class="led"></span><span class="txt">${l(Wo[i] ?? i)}</span></span>`}
              ${this.codePolicy && !this.codePolicy.code && Hr(t.model.plan.blocks).length ? y`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? y`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${ht(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${p && !o ? y`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${ht("blocks", 20)}</button>` : ""}
        ${h ? "" : y`<button title=${l(_c[this.themeMode])} @click=${() => this.toggleTheme()}>${ht(c)}</button>
          <span class="divider"></span>`}
        ${d ? "" : u}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(S) => this.pickPort(S.detail.id, S.detail.port, S.detail.dir)} @yaac-force=${(S) => this.setForce(S.detail.id, S.detail.port, S.detail.value)}
        @yaac-blinds-demo=${(S) => this.openBlindsDemo(S.detail.id)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-untangle=${() => this.untangle()}
        @yaac-ref-jump=${(S) => this.jumpRef(S.detail.id, S.detail.x, S.detail.y)}
        @yaac-central-jump=${(S) => void this.jumpCentral(S.detail.id)}
        @yaac-tune=${(S) => this.tuneBlock(S.detail.id)}
        @yaac-hand=${(S) => this.setHand(S.detail.id, S.detail.port, S.detail.change)} @yaac-edit-block=${(S) => this.editBlock(S.detail.id)}
        @keydown=${(S) => {
      (S.ctrlKey || S.metaKey) && S.key.toLowerCase() === "s" && !this.revView && (S.preventDefault(), this.save()), S.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : S.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(S) => this.drillInto(S.detail.id)}>
        ${p ? "" : this.renderNav()}
        ${o || p && !this.libDrawer ? "" : y`<yaac-library class=${p ? "drawer" : ""} .drawer=${p} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(S) => {
      var k;
      this.libDrawer = !1, (k = this.canvas) == null || k.insertAtCenter(S.detail.type);
    }}
          @yaac-snippet-insert=${(S) => {
      this.libDrawer = !1, this.insertSnippet(S.detail.id);
    }}
          @yaac-snippet-delete=${(S) => this.deleteSnippet(S.detail.id)}
          @yaac-type-open=${(S) => this.openType(S.detail.id)}></yaac-library>`}
        <div class="sab-probe" aria-hidden="true"></div>
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}${this.renderSheetOff()}
          <yaac-canvas .editor=${((g = this.revView) == null ? void 0 : g.editor) ?? ((v = this.drill.at(-1)) == null ? void 0 : v.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${(($ = this.drill.at(-1)) == null ? void 0 : $.fed) ?? wx}
            @yaac-snippet-inserted=${(S) => this.snippetInserted(S.detail.name, S.detail.ids)}></yaac-canvas>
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
gr.styles = [
  bx,
  Bt`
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
      .brand { display: flex; align-items: center; gap: 10px; padding-right: 6px; font-weight: 650; letter-spacing: 0.02em; }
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
let rt = gr;
ct([
  U({ attribute: !1 })
], rt.prototype, "hass");
ct([
  U({ type: Boolean, reflect: !0 })
], rt.prototype, "narrow");
ct([
  U({ attribute: !1 })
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
  U({ attribute: !1 })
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
  Dh("yaac-canvas")
], rt.prototype, "canvas");
zt("yaac-panel", rt);
export {
  rt as YaacPanel
};
