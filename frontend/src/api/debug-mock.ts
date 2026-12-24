/** Synthetic 24 h recordings for the debug view (mock backend / dev page): LAMP, scene manager, BLINDS, HAND_OVERRIDE, PID and an input. */
import type { AdapterTrace, BlockTrace, DebugDelta, DebugIndex, DebugPayload, DeltaBlock, DeltaPort, FieldMeta, PortTrace, Subject } from "../model/debug";

type Val = number | string | null;
type Fn = (t: number) => Val;
interface TrackDef {
  key: string;
  port: string;
  dir: "in" | "out" | "hidden";
  type: PortTrace["type"];
  fn: Fn;
  unit?: string;
  meta?: FieldMeta;
  source?: PortTrace["source"];
  const?: unknown;
  neg?: boolean;
  /** Writes a repeated row in the middle of the window (as a plan restart does): the value does not change. */
  restart?: boolean;
  /** Leaf path of a flattened DATA port. */
  path?: string;
}
interface BlockDef {
  id: string;
  type: string;
  title: string;
  entity?: string;
  adapter?: string;
  ports: TrackDef[];
  fields: TrackDef[];
  state?: (t: number) => Record<string, unknown>;
  ins?: { port: string; from: { block: string; port: string } | null; const?: unknown }[];
  outs?: { port: string; to: { block: string; port: string }[] }[];
}

const PLAN = "demo";
const STEP = 120;
const hod = (t: number) => {
  const d = new Date(t * 1000);
  return d.getHours() + d.getMinutes() / 60;
};
const day = (t: number) => Math.max(0, Math.sin(((hod(t) - 6) / 12) * Math.PI));
const rnd = (x: number, n = 1) => Math.round(x * 10 ** n) / 10 ** n;

const num = (key: string, port: string, fn: Fn, extra: Partial<TrackDef> = {}): TrackDef => ({ key, port, dir: "out", type: "REAL", fn, ...extra });
const field = (blk: string, name: string, kind: FieldMeta["kind"], group: string, label: string, fn: Fn, unit?: string): TrackDef => ({
  key: `${PLAN}/${blk}#~${name}`,
  port: name,
  dir: "out",
  type: kind === "lane" || kind === "colour" ? "TEXT" : "REAL",
  fn,
  meta: { kind, group, label, ...(unit ? { unit } : {}) },
});
const colJson = (c: unknown[] | null) => (c ? JSON.stringify(c) : null);

/** Hand pause window of the lamp, relative to the mock start. */
export function buildWorld(ref: number): BlockDef[] {
  const handOn = (t: number) => t >= ref - 3 * 3600 && t < ref - 3 * 3600 + 25 * 60;
  const lampLevel = (t: number): { scene: string; bri: number; col: unknown[] | null; owner: string } => {
    const h = hod(t);
    if (handOn(t)) return { scene: "Hand", bri: 85, col: ["ct", 3500], owner: "hand" };
    if (h >= 6 && h < 8) return { scene: "Morning", bri: 70, col: ["ct", 4000], owner: "scene" };
    if (h >= 17 && h < 22) return { scene: "Evening", bri: 60, col: ["ct", 2700], owner: "scene" };
    if (h >= 22 || h < 6) return { scene: "Night", bri: 5, col: ["rgb", 255, 90, 40], owner: "scene" };
    return { scene: "", bri: 0, col: null, owner: "" };
  };
  const lampState = (t: number) => {
    const l = lampLevel(t);
    const level = l.col ? { bri: l.bri, ...(l.col[0] === "ct" ? { ct: l.col[1] } : { rgb: l.col.slice(1) }) } : null;
    return {
      owner: l.owner || null,
      why: l.owner ? "claim" : "idle",
      why_text: l.owner ? `${l.scene} (priority 50)` : "No claim: the lamp is not driven",
      hand: handOn(t),
      lock: false,
      owned: !!l.owner,
      base: { bri: 0 },
      claims: [
        ...(l.owner ? [{ src: "mgr", source: "Scene manager", scene: l.scene, kind: l.owner === "hand" ? "manual" : "auto", prio: l.owner === "hand" ? 90 : 50, level, ts: t, state: "win", reasons: l.owner === "hand" ? ["hand_open"] : [], follow: false }] : []),
        { src: "time", source: "Time curve", scene: "Day", kind: "time", prio: 10, level: { bri: 30, ct: 3000 }, ts: t, state: l.owner ? "lost" : "suppressed", reasons: l.owner ? ["lower_prio"] : ["room_empty"], follow: false },
        { src: "central", source: "Central", scene: null, kind: "central", prio: 100, level: null, ts: t, state: "overridden", reasons: ["central_on"], follow: false },
      ],
    };
  };
  const lamp: BlockDef = {
    id: "lamp", type: "LAMP", title: "Kitchen lamp", entity: "light.kitchen", adapter: "lamp",
    ports: [
      num(`${PLAN}/lamp#BRI`, "BRI", (t) => lampLevel(t).bri, { unit: "%" }),
      ...[["hs_color.0", (t: number) => (lampLevel(t).owner ? 30 + (t % 7200) / 240 : null)], ["hs_color.1", (t: number) => (lampLevel(t).owner ? 40 : null)], ["rgb_color.0", (t: number) => (lampLevel(t).owner ? Math.round(lampLevel(t).bri * 2.55) : null)], ["rgb_color.1", () => null], ["hs_color.#len", () => 2]].map(
        ([path, fn]): TrackDef => ({ key: `${PLAN}/lamp#OUT.${path as string}`, port: "OUT", path: path as string, dir: "out", type: "REAL", fn: fn as Fn }),
      ),
      { key: `${PLAN}/lamp#STATUS.prio`, port: "STATUS", path: "prio", dir: "out", type: "REAL", fn: (t) => (lampLevel(t).owner ? 50 : 0) },
      { key: `${PLAN}/lamp#HAND`, port: "HAND", dir: "out", type: "BOOL", fn: (t) => (handOn(t) ? 1 : 0) },
      { key: `${PLAN}/lamp#WHY`, port: "WHY", dir: "out", type: "TEXT", fn: (t) => lampState(t).why_text },
      { key: `${PLAN}/lamp#EN`, port: "EN", dir: "in", type: "BOOL", fn: (t) => (hod(t) > 6 && hod(t) < 23 ? 1 : 0), neg: true, source: { plan: PLAN, block: "lsm", port: "SCENE" } },
      { key: `${PLAN}/lamp#SCENE`, port: "SCENE", dir: "in", type: "REAL", fn: (t) => (lampLevel(t).owner ? 1 : 0), source: { plan: PLAN, block: "lsm", port: "SCENE" } },
    ],
    fields: [
      field("lamp", "cmd_bri", "line", "bri", "Set", (t) => lampLevel(t).bri, "%"),
      field("lamp", "act_bri", "line", "bri", "Read back", (t) => lampLevel(t - 6).bri, "%"),
      field("lamp", "cmd_col", "colour", "col", "Colour (set)", (t) => colJson(lampLevel(t).col)),
      field("lamp", "act_col", "colour", "col", "Colour (read back)", (t) => colJson(lampLevel(t - 6).col)),
      field("lamp", "owner", "lane", "owner", "Owner", (t) => lampLevel(t).owner || null),
      field("lamp", "hand", "lane", "hand", "Hand pause", (t) => (handOn(t) ? 1 : 0)),
      field("lamp", "lock", "lane", "lock", "Locked", () => 0),
    ],
    state: lampState,
    ins: [{ port: "SCENE", from: { block: "lsm", port: "SCENE" } }],
    outs: [],
  };
  const scene = (t: number) => lampLevel(t).scene;
  const lsm: BlockDef = {
    id: "lsm", type: "LIGHT_SCENE_MGR", title: "Scene manager", adapter: "scene_mgr",
    ports: [num(`${PLAN}/lsm#SCENE`, "SCENE", (t) => (scene(t) ? 1 + (scene(t).length % 4) : 0))],
    fields: [
      field("lsm", "pres", "lane", "pres", "Presence", (t) => (hod(t) > 6 ? 1 : 0)),
      field("lsm", "mot", "lane", "mot", "Motion", (t) => (Math.floor(t / 900) % 5 === 0 ? 1 : 0)),
      field("lsm", "en", "lane", "en", "Automation on", () => 1),
      field("lsm", "house", "lane", "house", "House mode", () => "home"),
      field("lsm", "lux", "line", "lux", "Lux", (t) => rnd(day(t) * 900, 0), "lx"),
      field("lsm", "scene", "lane", "scene", "Scene", (t) => scene(t) || null),
    ],
    state: (t) => ({ scene: scene(t) ? 1 : 0, scene_name: scene(t), manual: null, auto: true, present: hod(t) > 6, why: "auto", why_text: "Automatic scene by time", learned: { "1": { "light.kitchen": { bri: 70 } } }, time_adapt: { "1": { "light.kitchen": { scale: 0.9, col: null, learned: true } } }, scenes: { "1": { name: "Evening", kind: "auto", prio: 50 } } }),
    ins: [], outs: [{ port: "SCENE", to: [{ block: "lamp", port: "SCENE" }] }],
  };
  const cover = (n: string) => (t: number) => {
    const h = hod(t);
    const layer = h >= 22 || h < 6 ? "privacy" : day(t) > (n === "wz2" ? 0.55 : 0.7) ? "shade" : "auto";
    return { layer, pos: layer === "privacy" ? 0 : layer === "shade" ? 40 : 100, tilt: layer === "shade" ? 50 : 0, n };
  };
  const handCover = (t: number) => (t >= ref - 5 * 3600 && t < ref - 5 * 3600 + 40 * 60 ? 1 : 0);
  const why = (n: string) => (t: number) => `Sun low: ${cover(n)(t).layer}`;
  const bFields = ["wz1", "wz2"].flatMap((n) => {
    const c = cover(n);
    return [
      field("blinds", `${n}.pos`, "line", `${n}`, "Position", (t) => c(t).pos, "%"),
      field("blinds", `${n}.tilt`, "line", `${n}`, "Tilt", (t) => c(t).tilt, "%"),
      field("blinds", `${n}.layer`, "lane", `${n}l`, "Layer", (t) => c(t).layer),
      field("blinds", `${n}.shade`, "lane", `${n}s`, "Shade", (t) => (c(t).layer === "shade" ? 1 : 0)),
      field("blinds", `${n}.hand`, "lane", `${n}h`, "Hand", (t) => handCover(t)),
      field("blinds", `${n}.protect`, "lane", `${n}p`, "Protection", () => 0),
    ];
  });
  /** The same signals as plain outputs and as status leaves, the way the real block reports them (duplicates of the adapter fields). */
  const bOut = (name: string, fnOf: (n: string) => Fn, type: PortTrace["type"] = "BOOL", extra: Partial<TrackDef> = {}): TrackDef[] => [
    { key: `${PLAN}/blinds#${name}`, port: name, dir: "out", type, fn: fnOf("wz1"), ...extra },
    ...["wz1", "wz2", ""].map((n): TrackDef => ({ key: `${PLAN}/blinds#status.${name}${n ? `_${n}` : ""}`, port: "status", path: `${name}${n ? `_${n}` : ""}`, dir: "out", type, fn: fnOf(n || "wz1"), ...extra })),
  ];
  const blinds: BlockDef = {
    id: "blinds", type: "BLINDS", title: "Living room blinds", adapter: "blinds",
    ports: [
      num(`${PLAN}/blinds#POS`, "POS", (t) => cover("wz1")(t).pos, { unit: "%" }),
      ...bOut("hand", () => handCover),
      ...bOut("shade", (n) => (t) => (cover(n)(t).layer === "shade" ? 1 : 0)),
      ...bOut("wind", () => () => 0, "BOOL", { restart: true }),
      ...bOut("frost", () => () => 0),
      ...bOut("cinema", () => () => 0, "BOOL", { restart: true }),
      ...bOut("why", why, "TEXT"),
      { key: `${PLAN}/blinds#status.dark`, port: "status", path: "dark", dir: "out", type: "BOOL", fn: (t) => (day(t) > 0.05 ? 0 : 1) },
      { key: `${PLAN}/blinds#status.open`, port: "status", path: "open", dir: "out", type: "BOOL", fn: (t) => (cover("wz1")(t).pos > 20 ? 1 : 0) },
      { key: `${PLAN}/blinds#status.#rest`, port: "status", path: "#rest", dir: "out", type: "INT", fn: () => 5 },
    ],
    fields: [...bFields, field("blinds", "profile", "lane", "profile", "Profile", () => "summer")],
    state: (t) => ({ covers: Object.fromEntries(["wz1", "wz2"].map((n) => { const c = cover(n)(t); return [n, { pos: c.pos, tilt: c.tilt, layer: c.layer, why_text: c.layer, flags: { shade: c.layer === "shade", privacy: c.layer === "privacy" } }]; })), profile: "summer", profile_end: null }),
    ins: [], outs: [],
  };
  const auto = (t: number) => rnd(20 + 2 * Math.sin(t / 7200), 1);
  const act = (t: number) => (handOn(t + 7200) ? 23 : auto(t));
  const hoPhase = (t: number) => (t >= ref - 2 * 3600 && t < ref - 3600 ? "paused" : "auto");
  const ho: BlockDef = {
    id: "ho", type: "HAND_OVERRIDE", title: "Hand override", adapter: "hand_override",
    ports: [num(`${PLAN}/ho#OUT`, "OUT", auto, { unit: "°C" })],
    fields: [
      field("ho", "auto", "line", "t", "Automatic value", auto, "°C"),
      field("ho", "act", "line", "t", "Actual value", (t) => (hoPhase(t) === "paused" ? 23 : auto(t)), "°C"),
      field("ho", "out", "line", "t", "Automatic value", auto, "°C"),
      field("ho", "hand", "lane", "hand", "Hand", (t) => (hoPhase(t) === "paused" ? 1 : 0)),
      field("ho", "phase", "lane", "phase", "Frozen", hoPhase),
    ],
    state: (t) => ({ phase: hoPhase(t), since: ref - 2 * 3600, until: ref - 3600, tol: 0.5, t_stable_s: 60, t_pause_s: 3600, reason: "" }),
    ins: [{ port: "AUTO", from: { block: "pid", port: "OUT" } }], outs: [],
  };
  const pid: BlockDef = {
    id: "pid", type: "PID", title: "Room PID", entity: "climate.living",
    ports: [
      { key: `${PLAN}/pid#PV`, port: "PV", dir: "in", type: "REAL", fn: (t) => rnd(20.5 + Math.sin(t / 5400), 2), unit: "°C", source: { plan: PLAN, block: "in_temp", port: "OUT" } },
      { key: `${PLAN}/pid#SP`, port: "SP", dir: "in", type: "REAL", fn: () => 21, unit: "°C", const: 21 },
      num(`${PLAN}/pid#OUT`, "OUT", (t) => rnd(40 + 25 * Math.sin(t / 5400 + 1), 1), { unit: "%" }),
      { key: `${PLAN}/pid#KP`, port: "KP", dir: "hidden", type: "REAL", fn: () => 2, const: 2 },
    ],
    fields: [], ins: [{ port: "PV", from: { block: "in_temp", port: "OUT" } }, { port: "SP", from: null, const: 21 }],
    outs: [{ port: "OUT", to: [{ block: "ho", port: "AUTO" }] }],
  };
  const inTemp: BlockDef = {
    id: "in_temp", type: "IN_REAL", title: "Room temperature", entity: "sensor.temp",
    ports: [num(`${PLAN}/in_temp#OUT`, "OUT", (t) => rnd(20.5 + Math.sin(t / 5400), 2), { unit: "°C" })],
    fields: [], ins: [], outs: [{ port: "OUT", to: [{ block: "pid", port: "PV" }] }],
  };
  return [lamp, lsm, blinds, ho, pid, inTemp];
}

export function buildIndex(world: BlockDef[]): DebugIndex {
  const entities: DebugIndex["entities"] = {};
  for (const b of world) if (b.entity) (entities[b.entity] ??= []).push({ plan: PLAN, block: b.id, type: b.type, dir: b.type.startsWith("IN_") ? "in" : "out" });
  entities["climate.kueche_heizung"] = [{ plan: "kueche", block: "pid_k", type: "PID", dir: "out" }];
  entities["sensor.kueche_temp"] = [{ plan: "kueche", block: "in_k", type: "IN_REAL", dir: "in" }];
  return {
    plans: [
      { plan: PLAN, name: "Demo plan", running: true, blocks: world.map((b) => ({ block: b.id, type: b.type, title: b.title, sheet: null, entity: b.entity ?? null, adapter: b.adapter ?? null, status: "ok" as const })) },
      { plan: "kueche", name: "Küche", running: true, blocks: [
        ["Heizung", "pid_k", "PID", "Küche Regler", "climate.kueche_heizung"], ["Heizung", "in_k", "IN_REAL", "Küche Temperatur", "sensor.kueche_temp"],
        ["Heizung", "win_k", "OR", "Fenster offen", null], ["Licht", "lamp_k", "LAMP", "Arbeitslicht", "light.kueche_arbeitslicht"],
        ["Licht", "motion_k", "IN_BOOL", "Bewegung", "binary_sensor.kueche_bewegung"], ["Licht", "scene_k", "LIGHT_SCENE_MGR", "Szenen", null],
        ["Jalousie", "blinds_k", "BLINDS", "Küche Jalousie", "cover.kueche"], ["Jalousie", "sun_k", "AND", "Sonne auf Fassade", null],
      ].map(([sheet, block, type, title, entity]) => ({ block: block!, type: type!, title: title!, sheet, entity, adapter: null, status: null })) },
    ],
    entities,
    recorded_only: [{ plan: "old_plan", block: "x", type: "AND", title: "Removed block" }],
  };
}

function rows(def: TrackDef, start: number, end: number): { t: number[]; v: Val[] } {
  const t: number[] = [];
  const v: Val[] = [];
  const from = Math.floor(start / STEP) * STEP;
  for (let x = from; x <= end; x += STEP) {
    const val = def.fn(x);
    if (v.length && v[v.length - 1] === val) continue;
    t.push(x);
    v.push(val);
  }
  return { t, v };
}

/** A repeated row at the middle of the window (restart) plus a ``null`` row just before it (the value is unknown while the plan is down). */
function withRestart(r: { t: number[]; v: Val[] }, start: number, end: number): { t: number[]; v: Val[] } {
  const mid = Math.round((start + end) / 2);
  let i = r.t.findIndex((x) => x > mid);
  if (i < 0) i = r.t.length;
  const cur = i > 0 ? r.v[i - 1] : null;
  return { t: [...r.t.slice(0, i), mid - 1, mid, ...r.t.slice(i)], v: [...r.v.slice(0, i), null, cur, ...r.v.slice(i)] };
}

function trace(def: TrackDef, start: number, end: number): PortTrace {
  const r = def.restart ? withRestart(rows(def, start, end), start, end) : rows(def, start, end);
  const text = def.type === "TEXT" || def.meta?.kind === "colour" || r.v.some((x) => typeof x === "string");
  return {
    key: def.key, port: def.port, path: def.path ?? null, dir: def.dir, type: text ? "TEXT" : def.type, enc: text ? "text" : "num", t: r.t, v: r.v as PortTrace["v"],
    ...(def.unit ? { unit: def.unit } : {}), ...(def.source ? { source: def.source } : {}), ...(def.const !== undefined ? { const: def.const } : {}), ...(def.neg ? { neg: true } : {}), ...(def.meta ? { meta: def.meta } : {}),
  } as PortTrace;
}

function blockTrace(b: BlockDef, world: BlockDef[], start: number, end: number): BlockTrace {
  const ref = (id: string, port?: string) => { const x = world.find((w) => w.id === id)!; return { plan: PLAN, block: id, ...(port ? { port } : {}), title: x.title, type: x.type }; };
  const st = rows({ key: "", port: "", dir: "out", type: "TEXT", fn: (x) => JSON.stringify(b.state?.(x) ?? null) }, start, end);
  const adapter: AdapterTrace | null = b.adapter
    ? { kind: b.adapter, v: 1, fields: b.fields.map((f) => trace(f, start, end)), state: { t: st.t, v: st.v.map((s) => JSON.parse(s as string)) }, events: [], current: b.state?.(end) ?? null }
    : null;
  return {
    plan: PLAN, plan_name: "Demo plan", block: b.id, type: b.type, title: b.title, sheet: null, running: true,
    ports: b.ports.map((p) => trace(p, start, end)),
    status: { t: [start], v: ["ok"] }, errors: { t: [], v: [] },
    neighbours: {
      in: (b.ins ?? []).map((i) => ({ port: i.port, from: i.from ? ref(i.from.block, i.from.port) : null, ...(i.const !== undefined ? { const: i.const } : {}) })),
      out: (b.outs ?? []).map((o) => ({ port: o.port, to: o.to.map((x) => ref(x.block, x.port)) })),
      links: b.entity ? [{ plan: PLAN, block: b.id, title: b.title, domain: "light", dir: "target" as const }].slice(0, b.type === "LAMP" ? 1 : 0) : [],
      refs: [],
    },
    adapter,
  };
}

/** The blocks of a subject, in the order of a ``blocks`` list. */
const subjectWorld = (world: BlockDef[], a: Subject): BlockDef[] =>
  a.kind === "blocks"
    ? a.items.filter((i) => i.plan === PLAN).map((i) => world.find((b) => b.id === i.block)).filter((b): b is BlockDef => !!b).slice(0, 6)
    : world.filter((b) => (a.kind === "block" ? a.plan === PLAN && a.block === b.id : b.entity === a.entity));

/** Full payload of a subject for [start, end] (default the last 24 h). */
export function debugPayload(world: BlockDef[], subject: Subject, now: number, start = now - 86400, end = now): DebugPayload {
  const blocks = subjectWorld(world, subject).map((b) => blockTrace(b, world, start, end));
  const lampOn = blocks.find((b) => b.block === "lamp");
  const events: DebugPayload["events"] = [[now - 3 * 3600 + 25 * 60, "learn", { scene: "Evening", plan: PLAN }], [now - 26 * 60, "save", { plan: PLAN }]];
  if (lampOn) {
    events.push([now - 5 * 3600, "write", { entity: "light.kitchen", plan: PLAN, block: "lamp", new: 70, trigger: "scene" }]);
    events.push([now - 4.5 * 3600, "fired", { plan: PLAN, block: "lamp", port: "SCENE" }]);
    events.push([now - 4 * 3600, "origin", { plan: PLAN, block: "lamp", origin: "user" }]);
    events.push([now - 2 * 3600, "tune", { plan: PLAN, block: "lamp", param: "FADE", old: 2, new: 4 }]);
  }
  const d0 = new Date(start * 1000);
  d0.setHours(0, 0, 0, 0);
  const sun: DebugPayload["sun"] = [];
  for (let d = d0.getTime() / 1000; d < end; d += 86400) sun.push([d + 6.5 * 3600, d + 20.5 * 3600]);
  return { format: "yaac-debug/1", now, start, end, seq: 1, subject, blocks, events, sun };
}

/** Delta with the values at ``now`` that differ from the last sent ones (``sent`` keeps them between calls). */
export function debugDelta(world: BlockDef[], subject: Subject, now: number, seq: number, sent: Map<string, Val>): DebugDelta {
  const pick = (defs: TrackDef[]): DeltaPort[] => {
    const out: DeltaPort[] = [];
    for (const d of defs) {
      const v = d.fn(now);
      if (sent.get(d.key) === v) continue;
      sent.set(d.key, v);
      out.push({ key: d.key, t: [now], v: [v] });
    }
    return out;
  };
  const blocks: DeltaBlock[] = subjectWorld(world, subject).map((b) => ({
    plan: PLAN, block: b.id, ports: pick(b.ports),
    adapter: b.adapter ? { fields: pick(b.fields), current: b.state?.(now) ?? null } : null,
  }));
  return { delta: true, seq, now, blocks };
}
