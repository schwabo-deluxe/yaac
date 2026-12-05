/**
 * Blinds demo: what a BLINDS block of a plan is wired to. The demo runs the plan's own BLINDS logic in the
 * simulation; this finds the places the demo feeds its inputs into (the sources of the ``env`` bundle), the
 * geometry (FACADE) and settings (CFG) the drawings need, and the OUT_REAL blocks that move the real covers.
 * Pure, no DOM, no API.
 */

import { kindOf, CFG } from "./cfg";
import { blindRows, type BlindRow } from "./blinds";
import { FACADE, GEOMETRY, toWindows, type FacadeWindow, type Geometry } from "./facade";
import { isSimInput, type SimSet } from "./sim";
import { dayStart, envAt, slatCfg, type DemoSetup, type Site, type SlatCfg } from "./blind-demo";
import type { BlockData, CatalogEntry, PlanData, Value } from "./types";

/** Where one value of the ``env`` bundle comes from. */
export interface EnvSource {
  /** Key in the bundle (``elev``, ``sun`` ...). */
  key: string;
  /** The block (and output port) that delivers it, or the PACK block's own constant input. */
  block: string;
  port: string;
  type: string;
  /** Type of the output port (``BOOL``, ``REAL`` ...), empty when unknown. */
  ptype: string;
}

/** How the demo feeds the environment of the logic: ``env`` has to come from a PACK block (as in the blind
 * template); each key is then set at the block that delivers it. */
export type EnvFeed = { kind: "pack"; pack: string; params: Record<string, Value>; sources: EnvSource[]; consts: Record<string, string> } | { kind: "none" };

/** A real cover behind the status of a blind. */
export interface CoverOut {
  block: string;
  entity: string;
}

export interface BlindWiring {
  /** The BLINDS block. */
  block: string;
  blinds: BlindRow[];
  env: EnvFeed;
  geometry: Geometry;
  windows: FacadeWindow[];
  /** Resolved blind settings (defaults, preset, the CFG block). */
  settings: Record<string, Value>;
  /** Per blind name: the OUT_REAL blocks moving its height and its slats. */
  covers: Record<string, { pos?: CoverOut; tilt?: CoverOut }>;
  /** The SUN block makes elevation and azimuth itself (nothing to feed). */
  sunBlock: boolean;
  /** Per blind name: the IN block that reports the blind's position back (``pos_<name>`` of the bundle), if any. */
  posIn: Record<string, EnvSource | undefined>;
}

const str = (v: Value | undefined) => (typeof v === "string" ? v : "");

/** The ``keys`` of a PACK block in input order (``IN1``.. when a name is missing or invalid), like blocks/bundle.py keys_of. */
export function packKeys(params: Record<string, Value>, count: number): string[] {
  const names = str(params.keys).split(",").map((s) => s.trim());
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const k = names[i] ?? "";
    out.push(/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(k) && !out.includes(k) ? k : `IN${i + 1}`);
  }
  return out;
}

/** The blocks of a plan with a BLINDS block (ids), in plan order. */
export function blindsBlocks(plan: PlanData): BlockData[] {
  return plan.blocks.filter((b) => b.type === "BLINDS");
}

/** Resolved settings of the blind kind: schema defaults, the CFG block's preset and its own values. */
function resolveSettings(cfg: BlockData | undefined, catalog: Map<string, CatalogEntry>): Record<string, Value> {
  const out: Record<string, Value> = {};
  const entry = catalog.get(CFG);
  const schema = entry?.schemas?.blind;
  if (schema) for (const [k, f] of Object.entries(schema.fields)) out[k] = f.default;
  if (!cfg) return out;
  const p = cfg.params ?? {};
  if (entry && kindOf(entry, p) === "blind") {
    const preset = str(p.preset);
    Object.assign(out, schema?.presets?.[preset] ?? {});
    for (const [k, v] of Object.entries(p)) if (k !== "kind" && k !== "preset") out[k] = v;
  }
  return out;
}

/** Geometry (FACADE block) the drawings use. */
function facadeGeometry(b: BlockData | undefined): { geometry: Geometry; windows: FacadeWindow[] } {
  if (!b || b.type !== FACADE) return { geometry: {}, windows: [] };
  const geometry: Geometry = {};
  for (const k of GEOMETRY) {
    const v = b.params[k];
    if (typeof v === "number" && v > 0) geometry[k] = v;
  }
  const az = b.params.facade_az;
  if (typeof az === "number") geometry.facade_az = az;
  return { geometry, windows: toWindows(b.params.windows) };
}

/** Everything the demo needs to know about the wiring of one BLINDS block. */
export function blindWiring(plan: PlanData, blindsId: string, catalog: Map<string, CatalogEntry>): BlindWiring | null {
  const blocks = new Map(plan.blocks.map((b) => [b.id, b]));
  const blinds = blocks.get(blindsId);
  if (!blinds || blinds.type !== "BLINDS") return null;
  const parsed = blindRows(JSON.stringify(blinds.params.blinds ?? []));
  const rows = parsed.ok ? parsed.rows : [];
  const into = (id: string, port: string) => plan.wires.find((w) => w.to[0] === id && w.to[1] === port);
  const from = (port: string) => {
    const w = into(blindsId, port);
    return w ? { block: blocks.get(w.from[0]), port: w.from[1] } : undefined;
  };

  // env
  const envSrc = from("env");
  let env: EnvFeed = { kind: "none" };
  let sunBlock = false;
  const posIn: Record<string, EnvSource | undefined> = {};
  if (envSrc?.block) {
    if (envSrc.block.type === "PACK") {
      const pack = envSrc.block;
      const n = typeof pack.params.n_inputs === "number" ? pack.params.n_inputs : 0;
      const count = Math.max(n, ...plan.wires.filter((w) => w.to[0] === pack.id).map((w) => Number(/^IN(\d+)$/.exec(w.to[1])?.[1] ?? 0)));
      const keys = packKeys(pack.params, count);
      const sources: EnvSource[] = [];
      const consts: Record<string, string> = {};
      keys.forEach((key, i) => {
        const port = `IN${i + 1}`;
        const w = into(pack.id, port);
        const src = w ? blocks.get(w.from[0]) : undefined;
        if (w && src) {
          sources.push({ key, block: src.id, port: w.from[1], type: src.type, ptype: catalog.get(src.type)?.outputs[w.from[1]] ?? "" });
          if (src.type === "SUN" && (key === "elev" || key === "az")) sunBlock = true;
        } else consts[key] = port;
      });
      env = { kind: "pack", pack: pack.id, params: pack.params, sources, consts };
      for (const r of rows) posIn[r.name] = sources.find((s) => s.key === `pos_${r.name}`);
    }
  }

  const fac = from("facade");
  const { geometry, windows } = facadeGeometry(fac?.block);
  const settings = resolveSettings(from("cfg")?.block, catalog);

  // covers: BLINDS.status -> UNPACK (pos_<name>, tilt_<name>) -> OUT_REAL on a cover
  const covers: BlindWiring["covers"] = {};
  for (const w of plan.wires.filter((x) => x.from[0] === blindsId && x.from[1] === "status")) {
    const un = blocks.get(w.to[0]);
    if (!un || un.type !== "UNPACK") continue;
    for (const o of plan.wires.filter((x) => x.from[0] === un.id)) {
      const m = /^(pos|tilt)_(.+)$/.exec(o.from[1]);
      const out = blocks.get(o.to[0]);
      const entity = out ? str(out.params.entity_id).trim() : "";
      if (!m || !out || out.type !== "OUT_REAL" || !entity.startsWith("cover.")) continue;
      const mode = str(out.params.cover) || "position";
      const kind = mode === "tilt" ? "tilt" : mode === "position" ? "pos" : null;
      if (kind === null || (m[1] === "tilt") !== (kind === "tilt")) continue;
      (covers[m[2]] ??= {})[kind] = { block: out.id, entity };
    }
  }
  return { block: blindsId, blinds: rows, env, geometry, windows, settings, covers, sunBlock, posIn };
}

/** Slat settings of a blind: its own overrides over the resolved settings, the facade azimuth of the geometry. */
export function slatsOf(w: BlindWiring, row: BlindRow | undefined): SlatCfg {
  const merged: Record<string, Value> = { ...w.settings, ...(row?.override ?? {}) };
  if (typeof w.geometry.facade_az === "number") merged.facade_az = w.geometry.facade_az;
  return slatCfg(merged);
}

/** Window of a blind (1 = first, 0 = none: a default pane). */
export function windowOf(w: BlindWiring, row: BlindRow | undefined): FacadeWindow {
  const i = row?.window ?? 0;
  return w.windows[i - 1] ?? { name: "", win_x: 0, win_w: 1.2, win_bottom: 0, win_top: 2.2 };
}

// -- feeding the environment ---------------------------------------------------------------------------------

/** Can the demo set the output of a block with ``set_input`` (an input block or a forecast)? */
const settable = (type: string) => isSimInput(type) || type === "FORECAST";

/** A value series ``[epoch s, value]`` per env key. */
export type EnvSeries = Record<string, [number, number | boolean][]>;

/** The weather of the whole day per env key: the sun and the room temperature every 5 minutes, the elevation and
 * azimuth every 2 (used when no SUN block makes them), the rest constant. Only changes are kept. */
export function daySeries(setup: DemoSetup, site: Site): EnvSeries {
  const t0 = dayStart(setup.date);
  const grid: Record<string, number> = { sun: 5, t_room: 5, elev: 2, az: 2 };
  const keys = ["elev", "az", "t_max", "sun", "t_room", "presence", "home", "gust", "heating", "wind_ok", "door"];
  const out: EnvSeries = {};
  for (const key of keys) {
    const step = grid[key] ?? 1440;
    const pts: [number, number | boolean][] = [];
    for (let m = 0; m <= 1440; m += step) {
      const e = { ...envAt(setup, m, site), heating: 0, wind_ok: 1, door: false } as unknown as Record<string, number | boolean>;
      const v = e[key];
      if (!pts.length || pts[pts.length - 1][1] !== v) pts.push([t0 + m * 60, v]);
    }
    out[key] = pts;
  }
  return out;
}

/** The series per input block for ``yaac/sim/subscribe``: every env key whose source can be set; sources that
 * follow by themselves (a SUN block for the sun, the VALID output of a forecast) are left out. A flag goes as
 * true/false to a BOOL source and as 1/0 to a number. */
export function seriesFor(w: BlindWiring, day: EnvSeries): Record<string, [number, number | boolean][]> {
  const out: Record<string, [number, number | boolean][]> = {};
  if (w.env.kind !== "pack") return out;
  for (const s of w.env.sources) {
    const pts = day[s.key];
    if (!pts || s.port !== "OUT" || !settable(s.type) || out[s.block]) continue;
    const bool = s.ptype === "BOOL" || s.type === "IN_BOOL";
    out[s.block] = pts.map(([t, v]) => [t, bool ? v === true || (typeof v === "number" && v !== 0) : typeof v === "boolean" ? (v ? 1 : 0) : v] as [number, number | boolean]);
  }
  return out;
}

/** Env keys that change over the day but whose source is neither an input block nor a SUN block: the demo can only
 * set them once, so they stay as they are at midnight. For the notice in the dialog. */
export function staticKeys(w: BlindWiring): string[] {
  if (w.env.kind !== "pack") return [];
  return w.env.sources
    .filter((s) => ["elev", "az", "sun", "t_room"].includes(s.key) && s.port !== "VALID" && s.type !== "SUN" && !settable(s.type))
    .map((s) => s.key);
}

/** What cannot be a series: constants on the PACK block's own inputs and values on sources that are no input block
 * (set once, at the start of the day). */
export function startActions(w: BlindWiring, setup: DemoSetup, site: Site): SimSet[] {
  if (w.env.kind !== "pack") return [];
  const day = daySeries(setup, site);
  const out: SimSet[] = [];
  // set_params replaces the params of the block: all of them again, plus the constants
  const params: Record<string, Value> = { ...w.env.params };
  let consts = 0;
  for (const [key, port] of Object.entries(w.env.consts))
    if (day[key]) {
      params[port] = day[key][0][1];
      consts++;
    }
  if (consts) out.push({ action: "set_params", block_id: w.env.pack, params });
  const seen = new Set<string>();
  for (const s of w.env.sources) {
    const pts = day[s.key];
    if (!pts || settable(s.type) || s.type === "SUN" || s.port === "VALID" || seen.has(`${s.block}.${s.port}`)) continue;
    seen.add(`${s.block}.${s.port}`);
    const raw = pts[0][1];
    const value = s.ptype === "BOOL" ? raw === true || raw === 1 : typeof raw === "boolean" ? (raw ? 1 : 0) : raw;
    out.push({ action: "force", block_id: s.block, port: s.port, value });
  }
  return out;
}

/** ``set_input`` of the position a blind reports back (the key ``pos_<name>`` of the bundle), where its source can be set. */
export function posActions(w: BlindWiring, pos: Record<string, number>): SimSet[] {
  const out: SimSet[] = [];
  for (const [name, v] of Object.entries(pos)) {
    const s = w.posIn[name];
    if (s && s.port === "OUT" && settable(s.type)) out.push({ action: "set_input", block_id: s.block, value: Math.round(v) });
  }
  return out;
}
