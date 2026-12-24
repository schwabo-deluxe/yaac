/**
 * Debug view model (pure): payload types of ``yaac/debug/*`` (see the debug-mode plan, section 5), merging of live deltas,
 * chart / lane / colour-band data for the timeline and the subject picker.
 */
import { lang, t } from "../i18n";
import { rgbToHex, lightColor } from "./color";
import { ctColor, type Level } from "./scenes";
import { ADAPTER_LABELS, levelCss } from "./debug-adapters";
import { axisText, dateTimeText, DASH, durationText, formatTrackValue, isFlagTrack, isTimeTrack, scaleOf, unitOf } from "./debug-values";
import { NEIGHBOUR_TEXTS } from "./debug-neighbour-texts";
import { GLOSSARY_TEXTS } from "./debug-glossary";
import { timeTicks } from "./trend";

export const RANGES_H = [1, 3, 6, 12, 24] as const;

export interface SubjectItem {
  plan: string;
  block: string;
}
export const MAX_SUBJECT_BLOCKS = 6;
export type Subject = { kind: "block"; plan: string; block: string } | { kind: "entity"; entity: string } | { kind: "blocks"; items: SubjectItem[] };
export type DebugColour = ["ct", number] | ["hs", number, number] | ["rgb", number, number, number] | ["rgbww", number, number, number, number, number];

export interface TextCols {
  t: number[];
  v: (string | null)[];
}
export interface BlockRef {
  plan: string;
  block: string;
  port?: string;
  title: string;
  type: string;
  /** Full name of ``port`` in the UI language (backend; missing in older payloads). */
  pname?: string;
  /** What a block without a title is: its jump / reference mark, else the type name in the UI language. */
  tname?: string;
}
export interface FieldMeta {
  kind: "line" | "lane" | "colour" | "marker";
  group: string;
  unit?: string;
  label: string;
  dashed?: boolean;
}
export interface PortTrace {
  key: string;
  port: string;
  path: string | null;
  dir: "in" | "out" | "hidden";
  type: "REAL" | "INT" | "BOOL" | "TEXT" | "DATA";
  unit?: string;
  source?: { plan: string; block: string; port: string };
  const?: unknown;
  enc: "num" | "text";
  /** Input port with the negate flag: the recorded value is the one before the inversion. */
  neg?: boolean;
  t: number[];
  v: (number | null)[] | (string | null)[];
  agg_t0?: number;
  coarse?: boolean;
  dropped?: number;
  meta?: FieldMeta;
  /** Backend display data (missing in older payloads and for user blocks): full name of the port, name of the leaf of a DATA port, the
   * unit of a leaf that is named ``<leaf>_<unit>`` (``links``), a special format (``ts``, ``clock``, ``frac``, ``dur_*``), labels of the text codes. */
  name?: string;
  lname?: string;
  lunit?: string;
  fmt?: string;
  vmap?: Record<string, string>;
  /** One-line explanation of the port (the block description), shown as a tooltip of its row. */
  desc?: string;
  /** An output that is empty on purpose in most setups: the block is invalid without it, but that is not a fault. */
  optional?: boolean;
  sources?: Record<string, { title: string; scenes?: Record<string, string> }>;
}
export type DebugEvent = [number, string, Record<string, unknown> | null];
export interface Neighbours {
  in: { port: string; pname?: string; from: BlockRef | null; const?: unknown }[];
  out: { port: string; pname?: string; to: BlockRef[] }[];
  links: { plan: string; block: string; title: string; domain: string; dir: "source" | "target" }[];
  refs: { name: string; plan: string; block: string; dir: "pub" | "sub" }[];
}
export interface AdapterTrace {
  kind: string;
  v: number;
  fields: PortTrace[];
  state: { t: number[]; v: Record<string, unknown>[] };
  events: DebugEvent[];
  current: Record<string, unknown> | null;
  /** Lamp: titles (and scene names) of the blocks that claim it, by ``plan/block``. */
  sources?: Record<string, { title: string; scenes?: Record<string, string> }>;
}
export interface BlockTrace {
  plan: string;
  plan_name: string;
  block: string;
  type: string;
  title: string;
  sheet: string | null;
  running: boolean;
  ports: PortTrace[];
  status: TextCols;
  errors: TextCols;
  neighbours: Neighbours;
  adapter: AdapterTrace | null;
}
export interface DebugPayload {
  format: string;
  now: number;
  start: number;
  end: number;
  seq: number;
  subject: Subject;
  blocks: BlockTrace[];
  events: DebugEvent[];
  sun: [number | null, number | null][];
  /** Set by ``mergeDelta`` when the server reports the recording gone. */
  deleted?: boolean;
}
export interface DeltaPort {
  key: string;
  t: number[];
  v: (number | string | null)[];
}
export interface DeltaBlock {
  plan: string;
  block: string;
  ports?: DeltaPort[];
  status?: TextCols;
  errors?: TextCols;
  adapter?: {
    fields?: DeltaPort[];
    state?: { t: number[]; v: Record<string, unknown>[] };
    events?: DebugEvent[];
    current?: Record<string, unknown> | null;
  } | null;
}
export interface DebugDelta {
  delta: true;
  seq: number;
  now: number;
  blocks: DeltaBlock[];
  events?: DebugEvent[];
  /** The wiring changed: the view loads the payload again. */
  meta?: boolean;
  deleted?: boolean;
}

export interface DebugIndex {
  plans: {
    plan: string;
    name: string;
    running: boolean;
    blocks: { block: string; type: string; title: string; sheet: string | null; entity: string | null; adapter: string | null; status: "ok" | "invalid" | "error" | null }[];
  }[];
  entities: Record<string, { plan: string; block: string; type: string; dir: "in" | "out" }[]>;
  recorded_only: { plan: string; block: string; type: string; title: string }[];
}
export interface DebugStats {
  bytes: number;
  rows: number;
  tracks: number;
  top: { key: string; rows: number; bytes: number }[];
  saved: number | null;
  warnings: string[];
}
export type DebugExport = DebugPayload & { exported: number; version: string; metas: Record<string, unknown>; };

/* ---------------------------------------------------------------- merging */

type Rows = { t: number[]; v: unknown[] };

/** Append rows; rows at or after the first new time are replaced (a pending value is re-sent with the same time). */
function appendRows(dst: Rows, t: number[], v: unknown[]): void {
  if (!t.length) return;
  let n = dst.t.length;
  while (n > 0 && dst.t[n - 1] >= t[0]) n--;
  dst.t.length = n;
  dst.v.length = n;
  for (let i = 0; i < t.length; i++) {
    dst.t.push(t[i]);
    dst.v.push(v[i]);
  }
}

/** Drop rows older than ``cut`` but keep one carry-in row. */
function prune(r: Rows, cut: number): void {
  let i = 0;
  while (i + 1 < r.t.length && r.t[i + 1] <= cut) i++;
  if (i > 0) {
    r.t.splice(0, i);
    r.v.splice(0, i);
  }
}

const evKey = (e: DebugEvent) => `${e[0]}|${e[1]}|${JSON.stringify(e[2])}`;

function mergeEvents(dst: DebugEvent[], add: DebugEvent[] | undefined): void {
  if (!add?.length) return;
  const seen = new Set(dst.slice(-200).map(evKey));
  for (const e of add) if (!seen.has(evKey(e))) dst.push(e);
}

/**
 * Apply a live delta to a payload (returns a new object; the rows of changed tracks are copied, untouched blocks keep their
 * identity). ``end`` only moves when rows arrived or at least ``pxS`` seconds (one pixel of the horizon) passed, so an idle
 * subscription does not make the charts redraw.
 */
export function mergeDelta(p: DebugPayload, d: DebugDelta, horizonS = 86400, pxS = horizonS / 1000): DebugPayload {
  if (d.deleted) return { ...p, deleted: true };
  const out: DebugPayload = { ...p, now: d.now, seq: d.seq, blocks: p.blocks.slice(), events: p.events };
  const cut = d.now - horizonS;
  let rows = false;
  const index = new Map(p.blocks.map((b, i) => [`${b.plan}/${b.block}`, i]));
  for (const db of d.blocks) {
    const i = index.get(`${db.plan}/${db.block}`);
    if (i === undefined) continue;
    const fresh = !!(db.ports?.some((r) => r.t.length) || db.status?.t.length || db.errors?.t.length ||
      db.adapter?.fields?.some((r) => r.t.length) || db.adapter?.state?.t.length || db.adapter?.events?.length);
    if (!fresh && db.adapter?.current === undefined) continue;
    if (fresh) rows = true;
    let b = p.blocks[i];
    b = { ...b, ports: b.ports.slice(), status: { t: b.status.t.slice(), v: b.status.v.slice() }, errors: { t: b.errors.t.slice(), v: b.errors.v.slice() } };
    const apply = (list: PortTrace[], rws: DeltaPort[] | undefined) => {
      const at = new Map(list.map((x, k) => [x.key, k]));
      for (const r of rws ?? []) {
        const k = at.get(r.key);
        if (k === undefined) continue;
        const port = { ...list[k], t: list[k].t.slice(), v: list[k].v.slice() } as PortTrace;
        appendRows(port as Rows, r.t, r.v);
        prune(port as Rows, cut);
        list[k] = port;
      }
    };
    apply(b.ports, db.ports);
    if (db.status) appendRows(b.status, db.status.t, db.status.v);
    if (db.errors) appendRows(b.errors, db.errors.t, db.errors.v);
    if (b.adapter && db.adapter) {
      const fields = b.adapter.fields.slice();
      apply(fields, db.adapter.fields);
      const state = { t: b.adapter.state.t.slice(), v: b.adapter.state.v.slice() };
      if (db.adapter.state) appendRows(state, db.adapter.state.t, db.adapter.state.v);
      const events = b.adapter.events.slice();
      mergeEvents(events, db.adapter.events);
      b = { ...b, adapter: { ...b.adapter, fields, state, events, current: db.adapter.current !== undefined ? db.adapter.current : b.adapter.current } };
    }
    prune(b.status, cut);
    prune(b.errors, cut);
    out.blocks[i] = b;
  }
  if (d.events?.length) {
    out.events = p.events.slice();
    mergeEvents(out.events, d.events);
    rows = true;
  }
  if (rows || d.now - p.end >= pxS) out.end = Math.max(p.end, d.now);
  return out;
}

/* ----------------------------------------------------------------- colours */

/** Compact colour JSON of a colour field (``["ct",2700]`` …) or ``null``. */
export function decodeColour(s: string | null): DebugColour | null {
  if (!s) return null;
  try {
    const a = JSON.parse(s) as unknown;
    if (!Array.isArray(a)) return null;
    const need: Record<string, number> = { ct: 2, hs: 3, rgb: 4, rgbww: 6 };
    if (typeof a[0] !== "string" || need[a[0]] !== a.length || !a.slice(1).every((x) => typeof x === "number")) return null;
    return a as DebugColour;
  } catch {
    return null;
  }
}

/** CSS colour of a colour value or lamp level (``null`` without colour). */
export function colourCss(c: DebugColour | Level | null | undefined): string | null {
  if (!c) return null;
  if (!Array.isArray(c)) return levelCss(c);
  if (c[0] === "ct") return ctColor(c[1]);
  if (c[0] === "hs") return `hsl(${Math.round(c[1])} ${Math.round(c[2])}% 50%)`;
  if (c[0] === "rgb") return rgbToHex([c[1], c[2], c[3]]);
  return lightColor([c[1], c[2], c[3], c[4], c[5], 100]);
}

/* ------------------------------------------------------------------- lanes */

export interface Seg<T> {
  t0: number;
  t1: number;
  value: T;
}

/** The value rows as constant segments clipped to [start, end]; a gap time (plan stopped) ends the segment, the next row starts a new one. */
export function laneSegments<T>(tt: number[], v: T[], start: number, end: number, gaps: number[]): Seg<T>[] {
  const out: Seg<T>[] = [];
  for (let i = 0; i < tt.length; i++) {
    const t0 = Math.max(tt[i], start);
    let t1 = i + 1 < tt.length ? Math.min(tt[i + 1], end) : end;
    for (const g of gaps) if (g > tt[i] && g < t1) t1 = g;
    if (t1 <= t0 || tt[i] >= end) continue;
    const last = out[out.length - 1];
    if (last && last.t1 === t0 && last.value === v[i]) last.t1 = t1;
    else out.push({ t0, t1, value: v[i] });
  }
  return out;
}

/** Value of a step series at ``x`` (``undefined`` before the first row). */
export function stepAt<T>(tt: number[], v: T[], x: number): T | undefined {
  let lo = 0;
  let hi = tt.length - 1;
  let at = -1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (tt[m] <= x) {
      at = m;
      lo = m + 1;
    } else hi = m - 1;
  }
  return at < 0 ? undefined : v[at];
}

/** Colour bands of a colour field; the lamp is dark (``null``) while the brightness field is 0. */
export function colourBands(field: PortTrace, briField: PortTrace | null, start: number, end: number, gaps: number[]): Seg<string | null>[] {
  const css = (field.v as (string | null)[]).map((s) => colourCss(decodeColour(s)));
  const base = laneSegments(field.t, css, start, end, gaps);
  if (!briField) return base;
  const bt = briField.t;
  const bv = briField.v as (number | null)[];
  const out: Seg<string | null>[] = [];
  const push = (s: Seg<string | null>) => {
    const last = out[out.length - 1];
    if (last && last.t1 === s.t0 && last.value === s.value) last.t1 = s.t1;
    else out.push(s);
  };
  let j = 0;
  for (const seg of base) {
    while (j < bt.length && bt[j] <= seg.t0) j++; // bt[j] is the first brightness row after the segment start
    let cur = j > 0 ? bv[j - 1] : undefined;
    let from = seg.t0;
    let k = j;
    const dark = (b: number | null | undefined) => b !== undefined && b !== null && b <= 0;
    while (k < bt.length && bt[k] < seg.t1) {
      push({ t0: from, t1: bt[k], value: dark(cur) ? null : seg.value });
      from = bt[k];
      cur = bv[k];
      k++;
    }
    push({ t0: from, t1: seg.t1, value: dark(cur) ? null : seg.value });
  }
  return out;
}

/** Times at which the plan was not running (stop, HA restart): lanes and lines break there. */
export function gapTimes(p: DebugPayload, plan: string): number[] {
  const out: number[] = [];
  for (const [tm, kind, data] of p.events) {
    if (kind !== "stop" && kind !== "restart") continue;
    const pl = data && typeof data.plan === "string" ? data.plan : plan;
    if (pl === plan) out.push(tm);
  }
  return out.sort((a, b) => a - b);
}

/* ------------------------------------------------------------------ charts */

export interface ChartGroup {
  id: string;
  unit: string;
  /** Special number format of the axis and the values (``clock``: decimal hours as hh:mm, ``dur_*``: durations). */
  fmt?: string;
  series: { key: string; label: string; raw?: string; dashed?: boolean; agg_t0?: number; /** factor between the recorded and the drawn number (a share 0..1 is drawn as percent) */ mul?: number; /** second (right) y axis */ scale?: "y2" }[];
}

export function fieldName(p: PortTrace): string {
  const i = p.key.indexOf("#~");
  return i >= 0 ? p.key.slice(i + 2) : p.port;
}

const COLOUR_PARTS: Record<string, string[]> = {
  rgb_color: ["Red", "Green", "Blue"],
  rgb: ["Red", "Green", "Blue"],
  rgbw_color: ["Red", "Green", "Blue", "White"],
  rgbw: ["Red", "Green", "Blue", "White"],
  rgbww_color: ["Red", "Green", "Blue", "Cold white", "Warm white"],
  rgbww: ["Red", "Green", "Blue", "Cold white", "Warm white"],
  hs_color: ["Hue", "Saturation"],
  hs: ["Hue", "Saturation"],
  xy_color: ["x", "y"],
  xy: ["x", "y"],
};
const FLAT_NAMES: Record<string, string> = {
  brightness_pct: "Brightness", bri: "Brightness", brightness: "Brightness",
  color_temp_kelvin: "Colour temperature", ct: "Colour temperature", effect: "Effect", on: "On", mode: "Mode",
  prio: "Priority", claims: "Requests", active: "Requests in effect", owned: "Owned", owner: "Controlled by", hand: "Hand pause", lock: "Locked", fading: "Fading",
};
const PORT_NAMES: Record<string, string> = { BRI: "BRI (brightness output)", ON: "On", OWNER: "Owner", WHY: "Reason", HAND: "Hand pause", STATE: "State", ACT: "Read back" };
/** Lower-case output / status names of the BLINDS block (and similar): known names get a translated label, the raw name stays in the tooltip. */
const BLOCK_NAMES: Record<string, string> = {
  pos: "Position", tilt: "Tilt", shade: "Shade", privacy: "Privacy", privacy_hand: "Privacy by hand", cinema: "Cinema", wind: "Wind", frost: "Frost",
  rain: "Rain", ice: "Ice", hand: "Hand pause", tilted: "Slats tilted", lit: "Sunlit share", why: "Reason", ask_auto: "Ask to resume auto", dark: "Dark",
  down: "Lowered", open: "Is open", protect: "Protection", layer: "Layer", profile: "Profile", profile_end: "Profile ended", move: "Moving",
};

/** Adapter field labels the backend sends in short form, said in full here (each says what it is: set value or read back, not just "Set"). */
const FIELD_RENAMES: Record<string, string> = {
  Set: "Brightness set",
  "Read back": "Brightness read back",
  "Colour (set)": "Colour set",
  "Colour (read back)": "Colour read back",
  Hand: "Hand pause",
  Owner: "Controlled by",
  Layer: "Decided by",
  Presence: "Presence",
};

/** Translated adapter field label. */
export function fieldLabel(label: string): string {
  return t(FIELD_RENAMES[label] ?? label);
}

/** A leaf that only holds the length of an array / object (``….#len``): structural, hidden by default. */
export const isStructural = (p: PortTrace): boolean => !!p.path && /(^|\.)#(len|hash|size)$/.test(p.path);

/** Fallback name of a leaf without a backend name (older payloads, user blocks): the generic parts, else the raw name. */
function leafName(path: string): string {
  if (path === "#len") return t("(number of values)");
  if (path === "#rest") return t("(further values)");
  if (path.endsWith(".#len")) return t("{name} (number of values)", { name: leafName(path.slice(0, -5)) });
  if (path.startsWith("base.")) return t("Base · {name}", { name: leafName(path.slice(5)) });
  const m = /^(\w+)\.(\d+)$/.exec(path);
  const part = m ? COLOUR_PARTS[m[1]]?.[Number(m[2])] : undefined;
  if (part) return t(part);
  if (BLOCK_NAMES[path]) return t(BLOCK_NAMES[path]);
  return FLAT_NAMES[path] ? t(FLAT_NAMES[path]) : path;
}

/** Name of the port of a track: the backend's full name, else the raw name (older payloads: the small built-in map for plain ports). */
export function portLabel(p: PortTrace): string {
  if (p.name) return p.name;
  if (!p.path) return PORT_NAMES[p.port] ? t(PORT_NAMES[p.port]) : BLOCK_NAMES[p.port] ? t(BLOCK_NAMES[p.port]) : p.port;
  return p.port;
}

/** Name of the leaf of a DATA port (the unit of a leaf such as ``pos_links`` in brackets). */
function leafLabel(p: PortTrace): string {
  const base = p.lname ?? leafName(p.path ?? "");
  return p.lunit ? `${base} (${p.lunit})` : base;
}

/** The track name without its port prefix (``Hue``); adapter fields by their translated label. */
export function trackLeaf(p: PortTrace): string {
  if (p.meta) return trackName(p);
  return p.path ? leafLabel(p) : portLabel(p);
}

/** Raw technical name of a track (``OUT.hs_color.0``, adapter field name): the tooltip for experts. */
export function trackRaw(p: PortTrace): string {
  return p.meta ? fieldName(p) : p.path ? `${p.port}.${p.path}` : p.port;
}

/** Human readable name of a track: ``OUT · Hue``, ``STATUS · Base · Hue``, adapter fields by their translated label. */
export function trackName(p: PortTrace): string {
  if (p.meta) {
    const name = fieldName(p);
    const dot = name.indexOf(".");
    const label = fieldLabel(p.meta.label);
    return dot > 0 ? `${label} (${name.slice(0, dot)})` : label;
  }
  return p.path ? `${portLabel(p)} · ${leafLabel(p)}` : trackLeaf(p);
}

/** Display name of a track (see ``trackName``). */
export const trackLabel = trackName;

export function allTracks(b: BlockTrace): PortTrace[] {
  return [...b.ports, ...(b.adapter?.fields ?? [])];
}

export interface TrackIndex {
  all: PortTrace[];
  byKey: Map<string, PortTrace>;
  /** Position of a track in ``allTracks`` (stable colour per track). */
  order: Map<string, number>;
  /** Adapter field by its short name (``bri`` …). */
  byField: Map<string, PortTrace>;
}
const trackIndexes = new WeakMap<BlockTrace, TrackIndex>();

/** Lookup maps of the tracks of a block (cached per block object, so a live update builds them once). */
export function trackIndex(b: BlockTrace): TrackIndex {
  let ix = trackIndexes.get(b);
  if (!ix) {
    const all = allTracks(b);
    ix = { all, byKey: new Map(), order: new Map(), byField: new Map() };
    all.forEach((p, i) => {
      ix!.byKey.set(p.key, p);
      ix!.order.set(p.key, i);
    });
    for (const p of b.adapter?.fields ?? []) ix.byField.set(fieldName(p), p);
    trackIndexes.set(b, ix);
  }
  return ix;
}

/** The brightness field belonging to a colour field (``cmd_col`` -> ``cmd_bri``), or ``null``. */
export function briFieldOf(b: BlockTrace, col: PortTrace): PortTrace | null {
  return trackIndex(b).byField.get(fieldName(col).replace("col", "bri")) ?? null;
}

/** One value of a track as shown: a negated BOOL input shows the value after the inversion (``null`` / text stay as they are). */
export function effectiveValue(p: PortTrace, raw: unknown): unknown {
  return p.neg && p.type === "BOOL" && typeof raw === "number" && !Number.isNaN(raw) ? (raw ? 0 : 1) : raw;
}

/** Values of a track as drawn. */
export function effectiveValues(p: PortTrace): unknown[] {
  const v = p.v as unknown[];
  return p.neg && p.type === "BOOL" ? v.map((x) => effectiveValue(p, x)) : v;
}

const isLine = (p: PortTrace) => (p.meta ? p.meta.kind === "line" : p.enc === "num" && p.type !== "BOOL" && !isTimeTrack(p) && !isFlagTrack(p));
const isColour = (p: PortTrace) => p.meta?.kind === "colour";
const isLane = (p: PortTrace) => (p.meta ? p.meta.kind === "lane" : !isLine(p));

const COLOUR_CHANNEL = /(^|\.)(rgb_color|rgb|rgbw_color|rgbw|rgbww_color|rgbww|hs_color|hs)\.\d$/;
const HUE_SAT = /(^|\.)(hs_color|hs)\.[01]$/;
/** A colour channel (RGB / RGBW / hue / saturation): belongs in the colour chart whatever its current values are. */
export const isColourChannel = (p: PortTrace): boolean => !p.meta && !!p.path && COLOUR_CHANNEL.test(p.path);
const isHueSat = (p: PortTrace): boolean => !!p.path && HUE_SAT.test(p.path);

/** Value range class of a unit-less numeric track: small counts, 0..100, 0..400 (RGB 255 / hue 360) or larger. */
export function rangeClass(p: PortTrace): "cnt" | "pct" | "col" | "big" {
  if (isColourChannel(p)) return "col";
  let m = 0;
  for (const x of effectiveValues(p)) if (typeof x === "number" && Number.isFinite(x)) m = Math.max(m, Math.abs(x));
  return m <= 10 ? "cnt" : m <= 100 ? "pct" : m <= 400 ? "col" : "big";
}

/**
 * Heading of a chart group or of the lanes section: what the chart shows (its series, with the unit), never just "Inputs" / "Outputs".
 * ``tracks`` are the tracks of the block, ``adapter`` the adapter kind (lamp blocks name their unit-less ranges by meaning).
 */
export function groupTitle(group: ChartGroup | null, tracks: PortTrace[], kind: "chart" | "lanes", adapter: string | null = null): string {
  if (kind === "lanes") return t("States over time");
  if (!group) return "";
  const unit = group.fmt === "clock" ? ` (${t("time of day")})` : group.unit ? ` (${group.unit})` : "";
  if (group.id === "g:bri" && group.series.length > 1) return t("Brightness: set vs. read back (%)");
  const cls = group.id.startsWith("u::") ? group.id.slice(3) : "";
  if (adapter === "lamp" && cls === "col") return t("Colour channels (RGB / HS)");
  // the names without the port prefix; different ports with the same name count once
  const names = [...new Set(group.series.map((s) => (s.label.includes(" · ") ? s.label.slice(s.label.indexOf(" · ") + 3) : s.label)))];
  const list = names.length > 3 ? t("{a}, {b} and {n} more", { a: names[0], b: names[1], n: names.length - 2 }) : names.join(" / ");
  void tracks;
  return list ? `${list}${unit}` : t("Values");
}

/** Time axis labels: seconds (HH:MM:SS) when the ticks are closer than a minute, else like ``timeTicks``. */
export function debugTicks(ticks: number[], span: number, locale: string): string[] {
  if (ticks.length < 2 || ticks[1] - ticks[0] >= 60 || span > 2 * 86400) return timeTicks(ticks, span, locale);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "numeric" });
  return ticks.map((s, i) => {
    const x = new Date(s * 1000);
    const midnight = x.getHours() === 0 && x.getMinutes() === 0 && x.getSeconds() === 0;
    return i === 0 || midnight ? `${time.format(x)}\n${date.format(x)}` : time.format(x);
  });
}

/** Heading of the adapter panel: which moment it shows. */
export function adapterHeading(cursor: number | null, live: boolean, locale: string): string {
  if (cursor !== null) return t("State at cursor · {time}", { time: new Date(cursor * 1000).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }) });
  return live ? t("Current state · now") : t("State at end of range");
}

export const MIN_ZOOM_S = 5;

/** Zoom ``view`` (or the whole ``win``) by ``factor`` (<1 = in) around ``anchor``; ``null`` = whole range. */
export function zoomAround(view: [number, number] | null, win: [number, number], anchor: number, factor: number): [number, number] | null {
  const [v0, v1] = view ?? win;
  const full = win[1] - win[0];
  const span = Math.min(full, Math.max(MIN_ZOOM_S, (v1 - v0) * factor));
  if (span >= full - 1e-6) return null;
  const a = Math.min(v1, Math.max(v0, anchor));
  const f = v1 > v0 ? (a - v0) / (v1 - v0) : 0.5;
  let lo = a - f * span;
  lo = Math.min(Math.max(lo, win[0]), win[1] - span);
  return [lo, lo + span];
}

/** Move ``view`` by ``delta`` seconds, clamped to ``win``. */
export function panRange(view: [number, number] | null, win: [number, number], delta: number): [number, number] | null {
  if (!view) return null;
  const span = view[1] - view[0];
  const lo = Math.min(Math.max(view[0] + delta, win[0]), win[1] - span);
  return [lo, lo + span];
}

/**
 * The shown range while two fingers spread (``scale`` > 1) or pinch (< 1): the time ``anchorT`` stays at the fraction ``anchorFrac``
 * (0..1) of the plot, the span is ``startSpan / scale``. ``null`` = whole window.
 */
export function pinchRange(win: [number, number], anchorT: number, anchorFrac: number, startSpan: number, scale: number): [number, number] | null {
  const full = win[1] - win[0];
  const span = Math.min(full, Math.max(MIN_ZOOM_S, startSpan / Math.max(1e-6, scale)));
  if (span >= full - 1e-6) return null;
  const lo = Math.min(Math.max(anchorT - Math.min(1, Math.max(0, anchorFrac)) * span, win[0]), win[1] - span);
  return [lo, lo + span];
}

/** Colours of on / off lanes: none of them is the green, orange or red of the status lane (OK / Invalid / Error). */
export const LANE_PALETTE = ["#4e79a7", "#76b7b2", "#b07aa1", "#6a6fb5", "#7d8aa0", "#5b8fa8", "#a78bd0", "#8c8fb8"];

export interface LaneSpan {
  t0: number;
  t1: number;
  /** The segment reaches the end of the window (it is still going on, or its end is not known). */
  ongoing: boolean;
  /** The segment starts at the start of the window (its real start is older). */
  clipped: boolean;
  /** A real other value, shorter than 2 minutes, lies inside the stretch. */
  interrupted?: boolean;
}

/** Pieces of one value closer together than this (a restart, a hole in the recording, a blink of another value) count as one stretch (s). */
export const MERGE_S = 120;

/** The stretch of equal value around ``tm`` of a lane (a restart or a hole under 2 minutes does not end it); ``null`` before the first row or in a gap. */
export function laneSpan(tt: number[], v: unknown[], tm: number, start: number, end: number, gaps: number[]): LaneSpan | null {
  const segs = laneSegments(tt, v, start, end, gaps);
  const at = segs.findIndex((s) => tm >= s.t0 && tm < s.t1);
  if (at < 0) return null;
  const value = segs[at].value;
  let lo = at;
  let hi = at;
  let interrupted = false;
  // join the neighbouring pieces of the same value; a different value between them only if it is short (then the text says so)
  for (;;) {
    const prev = segs[lo - 1];
    const prev2 = segs[lo - 2];
    if (prev && prev.value === value && segs[lo].t0 - prev.t1 < MERGE_S) lo -= 1;
    else if (prev && prev2 && prev2.value === value && prev.value !== value && prev.t1 - prev.t0 < MERGE_S && segs[lo].t0 - prev.t1 < MERGE_S && prev.t0 - prev2.t1 < MERGE_S) {
      lo -= 2;
      interrupted = true;
    } else break;
  }
  for (;;) {
    const next = segs[hi + 1];
    const next2 = segs[hi + 2];
    if (next && next.value === value && next.t0 - segs[hi].t1 < MERGE_S) hi += 1;
    else if (next && next2 && next2.value === value && next.value !== value && next.t1 - next.t0 < MERGE_S && next.t0 - segs[hi].t1 < MERGE_S && next2.t0 - next.t1 < MERGE_S) {
      hi += 2;
      interrupted = true;
    } else break;
  }
  const t0 = segs[lo].t0;
  const t1 = segs[hi].t1;
  return { t0, t1, ongoing: t1 >= end - 1e-6, clipped: t0 <= start + 1e-6 && tt[0] < start, ...(interrupted ? { interrupted } : {}) };
}

/** "since 12:41, until 14:36, 1 h 55 min" for a lane segment (English original, translated with ``t``). */
export function spanText(sp: LaneSpan): string {
  const hm = (x: number) => dateTimeText(x);
  const from = sp.clipped ? t("the start of the range") : hm(sp.t0);
  const dur = durationText(sp.t1 - sp.t0);
  const text = sp.ongoing ? t("since {from}, still going, {dur}", { from, dur }) : t("since {from}, until {to}, {dur}", { from, to: hm(sp.t1), dur });
  return sp.interrupted ? `${text} (${t("interrupted briefly")})` : text;
}

/** What to draw for the visible tracks: one chart per unit / adapter group, lanes for bool and text, colour bands. */
export function chartGroups(b: BlockTrace, visible: Set<string>): { charts: ChartGroup[]; lanes: string[]; colours: string[] } {
  const charts = new Map<string, ChartGroup>();
  const lanes: string[] = [];
  const colours: string[] = [];
  for (const p of trackIndex(b).all) {
    if (!visible.has(p.key)) continue;
    if (isColour(p)) colours.push(p.key);
    else if (isLine(p)) {
      const unit = unitOf(p);
      const special = p.fmt === "clock" || (p.fmt ?? "").startsWith("dur_") ? p.fmt : undefined;
      const id = p.meta ? `g:${p.meta.group}` : special ? `f:${special}` : unit ? `u:${unit}${p.fmt === "frac" ? ":share" : ""}` : `u::${rangeClass(p)}`;
      let g = charts.get(id);
      if (!g) charts.set(id, (g = { id, unit: special === "clock" ? "" : unit, ...(special ? { fmt: special } : {}), series: [] }));
      const fold = foldIndex(b).byKey.get(p.key);
      const rl = fold ? rowLabel(b, p, fold, visible) : null;
      const standsFor = rl?.stands.length ? rl : null;
      g.series.push({ key: p.key, label: standsFor?.merged ? standsFor.label : trackLabel(p), raw: standsFor ? `${trackRaw(p)} = ${standsFor.stands.map((m) => m.raw).join(", ")}` : trackRaw(p), ...(p.meta?.dashed || /^act|^read/.test(fieldName(p)) && p.meta ? { dashed: true } : {}), ...(p.agg_t0 !== undefined ? { agg_t0: p.agg_t0 } : {}), ...(scaleOf(p) !== 1 ? { mul: scaleOf(p) } : {}) });
    } else if (isLane(p)) lanes.push(p.key);
  }
  // a series is named without its port when that stays unique in the chart (``Status · Position`` -> ``Position``)
  for (const g of charts.values()) {
    const bare = g.series.map((s) => (s.label.includes(" · ") ? s.label.slice(s.label.indexOf(" · ") + 3) : s.label));
    g.series.forEach((s, i) => {
      if (bare[i] !== s.label && bare.filter((x) => x === bare[i]).length === 1) s.label = bare[i];
    });
  }
  // colour chart: RGB (0..255) on the left axis, hue / saturation (0..360 / %) on the right one
  const col = charts.get("u::col");
  if (col) {
    const hs = col.series.filter((s) => { const p = trackIndex(b).byKey.get(s.key); return !!p && isHueSat(p); });
    if (hs.length && hs.length < col.series.length) for (const s of hs) s.scale = "y2";
  }
  return { charts: [...charts.values()], lanes, colours };
}

/** Colour index of each charted series: its own by track order, but never the index of another series of the same chart. */
export function chartColourIndex(charts: ChartGroup[], order: Map<string, number>, size: number): Map<string, number> {
  const map = new Map<string, number>();
  for (const g of charts) {
    const used = new Set<number>();
    for (const s of g.series) {
      let i = (order.get(s.key) ?? 0) % size;
      for (let n = 0; n < size && used.has(i); n++) i = (i + 1) % size;
      used.add(i);
      map.set(s.key, i);
    }
  }
  return map;
}

/** uPlot data of one chart: x = every row time in [start, end] plus the borders, step-hold values, ``null`` before the first row and after a gap. */
export function alignedData(b: BlockTrace, g: ChartGroup, start: number, end: number, gaps: number[] = []): (number | null)[][] {
  const tracks = trackIndex(b).byKey;
  const set = new Set<number>([start, end]);
  const rows = g.series.map((s) => tracks.get(s.key));
  for (const p of rows) for (const x of p?.t ?? []) if (x > start && x < end) set.add(x);
  for (const x of gaps) if (x > start && x < end) set.add(x);
  const build = (xs: number[]): (number | null)[][] => {
    const data: (number | null)[][] = [xs];
    for (let si = 0; si < rows.length; si++) {
      const p = rows[si];
      const col: (number | null)[] = [];
      let k = -1;
      const t = p?.t ?? [];
      const v = (p?.v ?? []) as (number | null)[];
      const mul = g.series[si].mul ?? 1;
      for (const x of xs) {
        while (k + 1 < t.length && t[k + 1] <= x) k++;
        let val: number | null = k >= 0 ? v[k] : null;
        if (val !== null && gaps.some((gt) => gt > t[k] && gt <= x)) val = null;
        col.push(val === undefined || val === null || Number.isNaN(val) ? null : val * mul);
      }
      data.push(col);
    }
    return data;
  };
  let xs = [...set].sort((a, c) => a - c);
  let data = build(xs);
  // a held value is drawn up to the sample / gap that ends it: a stepped line does not reach a null point, so the last
  // value gets a point just before it (a real "no value" stays a gap from that moment on)
  const extra = new Set<number>();
  for (let c = 1; c < data.length; c++) for (let i = 1; i < xs.length; i++) if (data[c][i] === null && data[c][i - 1] !== null && xs[i] - HOLD_EPS > xs[i - 1]) extra.add(xs[i] - HOLD_EPS);
  if (extra.size) {
    xs = [...new Set([...xs, ...extra])].sort((a, c) => a - c);
    data = build(xs);
  }
  return data;
}

/** A held value ends this many seconds before the null that follows it (drawing only). */
const HOLD_EPS = 0.001;

export interface HoverValue {
  key: string;
  label: string;
  group: string;
  kind: "num" | "lane" | "colour";
  /** Raw technical name (small grey suffix in the tooltip). */
  raw: string;
  text: string;
  css: string | null;
}

/** Readable text of a colour value (``2700 K``, ``rgb 255,160,70`` …). */
export function colourText(c: DebugColour): string {
  if (c[0] === "ct") return `${Math.round(c[1])} K`;
  return `${c[0]} ${(c.slice(1) as number[]).map((x) => Math.round(x)).join(",")}`;
}

/** Text of one lane / colour value (``on`` / ``off``, text, number, colour; ``–`` without a value). */
export function laneText(p: PortTrace, v: unknown): string {
  if (typeof v === "string" && p.meta?.kind === "colour") {
    const c = decodeColour(v);
    if (c) return colourText(c);
  }
  return formatTrackValue(p, v);
}

/** Every visible value at time ``tm`` (step hold: last row at or before ``tm``; ``–`` before the first row and after a gap). ``keys``: only these tracks. */
export function valuesAt(b: BlockTrace, visible: Set<string>, tm: number, gaps: number[], keys?: string[]): HoverValue[] {
  const g = chartGroups(b, visible);
  const tracks = trackIndex(b).byKey;
  const at = (p: PortTrace, vals: unknown[] = p.v as unknown[]): unknown => {
    let lo = 0;
    let hi = p.t.length - 1;
    let k = -1;
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      if (p.t[m] <= tm) {
        k = m;
        lo = m + 1;
      } else hi = m - 1;
    }
    if (k < 0 || gaps.some((x) => x > p.t[k] && x <= tm)) return null;
    return vals[k];
  };
  const out: HoverValue[] = [];
  const dash = DASH;
  for (const c of g.charts) {
    for (const s of c.series) {
      const p = tracks.get(s.key);
      const v = p ? at(p) : null;
      const num = typeof v === "number" && !Number.isNaN(v);
      out.push({ key: s.key, label: s.label, raw: s.raw ?? s.key, group: c.id, kind: "num", text: num && p ? formatTrackValue(p, v) : dash, css: null });
    }
  }
  for (const k of g.colours) {
    const p = tracks.get(k);
    if (!p) continue;
    const bri = briFieldOf(b, p);
    const raw = at(p);
    const col = typeof raw === "string" ? decodeColour(raw) : null;
    const bv = bri ? at(bri) : null;
    const dark = typeof bv === "number" && bv <= 0;
    out.push({ key: k, label: trackLabel(p), raw: trackRaw(p), group: "colour", kind: "colour", text: col ? colourText(col) : dash, css: col && !dark ? colourCss(col) : null });
  }
  for (const k of g.lanes) {
    const p = tracks.get(k);
    if (!p) continue;
    const v = at(p, effectiveValues(p));
    out.push({ key: k, label: trackLabel(p), raw: trackRaw(p), group: "lane", kind: "lane", text: laneText(p, v), css: null });
  }
  return keys ? out.filter((v) => keys.includes(v.key)) : out;
}

/* ---------------------------------------------------------- constant / duplicate */

const nullish = (x: unknown): boolean => x === null || x === undefined || (typeof x === "number" && Number.isNaN(x));

/** The value changes of a track as shown: ``null`` rows dropped (unknown), repeated values merged (a plan restart writes a fresh row). */
export interface Signal {
  t: number[];
  v: unknown[];
}
const signals = new WeakMap<PortTrace, Signal>();
const foldSignals = new WeakMap<PortTrace, Signal>();
/** ``foldView``: an empty text counts as no value too (an output writes ``""`` where an adapter field has ``null``). */
export function signalOf(p: PortTrace, foldView = false): Signal {
  const cache = foldView ? foldSignals : signals;
  let s = cache.get(p);
  if (!s) {
    s = { t: [], v: [] };
    const v = effectiveValues(p);
    // a share in percent is compared in whole percent (a status output reports 99.6, the adapter field 100)
    const whole = foldView && unitOf(p) === "%";
    for (let i = 0; i < p.t.length; i++) {
      if (nullish(v[i]) || (foldView && v[i] === "")) continue;
      const x = whole && typeof v[i] === "number" ? Math.round(v[i] as number) : v[i];
      if (s.v.length && s.v[s.v.length - 1] === x) continue;
      s.t.push(p.t[i]);
      s.v.push(x);
    }
    cache.set(p, s);
  }
  return s;
}

/** Timing difference under which two change times count as the same moment (restart, rows written a tick apart). */
export const SAME_TIME_S = 2;

/** Same effective signal: the same sequence of values with change times within ``SAME_TIME_S`` (the time of the first row is the window start, not a change). */
export function sameSignal(a: PortTrace, b: PortTrace): boolean {
  const x = signalOf(a, true);
  const y = signalOf(b, true);
  if (!x.v.length || x.v.length !== y.v.length) return false;
  for (let i = 0; i < x.v.length; i++) {
    if (x.v[i] !== y.v[i]) return false;
    if (i > 0 && Math.abs(x.t[i] - y.t[i]) > SAME_TIME_S) return false;
  }
  return true;
}

/** A track with at most one distinct value (``null`` rows do not count) in the loaded window never changed: it is hidden at first and listed under "without change". */
export const isConstantTrack = (p: PortTrace): boolean => signalOf(p).v.length <= 1;

/** A track without any value in the loaded range (no rows, or only ``null``): hidden at first. */
export const isEmptyTrack = (p: PortTrace): boolean => signalOf(p).v.length === 0;

/** The one value of a constant track (``undefined`` without any value). */
export const constantValue = (p: PortTrace): unknown => signalOf(p).v[0];

const hiddenAtFirst = (p: PortTrace): boolean => isConstantTrack(p) || isStructural(p);

/** Sub-units of an adapter (``links`` of the field ``links.hand``): the same field of several units is one meaning. */
const unitCache = new WeakMap<BlockTrace, string[]>();
export function adapterUnits(b: BlockTrace): string[] {
  const hit = unitCache.get(b);
  if (hit) return hit;
  const out: string[] = [];
  unitCache.set(b, out);
  for (const f of b.adapter?.fields ?? []) {
    const n = fieldName(f);
    const dot = n.indexOf(".");
    if (dot > 0 && !out.includes(n.slice(0, dot))) out.push(n.slice(0, dot));
  }
  return out;
}

/** Name of a track without its unit: ``{ base: "hand", unit: "links" }`` for the field ``links.hand`` and for the status leaf ``hand_links``. */
export function splitUnit(p: PortTrace, units: string[]): { base: string; unit: string | null } {
  if (p.meta) {
    const n = fieldName(p);
    const dot = n.indexOf(".");
    return dot > 0 ? { base: n.slice(dot + 1), unit: n.slice(0, dot) } : { base: n, unit: null };
  }
  let name = p.path ?? p.port;
  const segs = name.split(".");
  if (segs.length > 1 && /^\d+$/.test(segs[segs.length - 1])) name = segs.slice(-2).join(".");
  else name = segs[segs.length - 1];
  if (!BLOCK_NAMES[name]) {
    for (const u of units) if (name.length > u.length + 1 && name.endsWith(`_${u}`)) return { base: name.slice(0, -u.length - 1), unit: u };
  }
  return { base: name, unit: null };
}

/** A set of tracks with the same meaning and the same signal; ``rep`` is the one that stays (adapter field, then output, then data leaf). */
export interface TrackFold {
  rep: PortTrace;
  /** The other tracks (without ``rep``), in track order. */
  others: PortTrace[];
  /** Distinct units over all members, ``rep`` first. */
  units: string[];
}

/** Seconds a track holds a value: each value counts until the next row (a null row ends it), the last one until ``end``. */
export function coveredTime(p: PortTrace, end: number): number {
  let sum = 0;
  for (let i = 0; i < p.t.length; i++) {
    const v = p.v[i] as unknown;
    if (nullish(v) || v === "") continue;
    sum += Math.max(0, (i + 1 < p.t.length ? p.t[i + 1] : end) - p.t[i]);
  }
  return sum;
}

const foldRank = (p: PortTrace): number => (p.meta ? 0 : p.dir === "out" ? (p.path ? 2 : 1) : 3);

/** Tracks that carry the same signal under the same base name (units such as ``links`` / ``rechts`` aside) are one fold. Unrelated names are never merged. */
export function foldDuplicates(b: BlockTrace, tracks: PortTrace[]): TrackFold[] {
  const units = adapterUnits(b);
  const buckets = new Map<string, PortTrace[][]>();
  const order: PortTrace[][] = [];
  for (const p of tracks) {
    const key = splitUnit(p, units).base.toLowerCase();
    let list = buckets.get(key);
    if (!list) buckets.set(key, (list = []));
    let g = list.find((m) => sameSignal(m[0], p));
    if (!g) {
      g = [];
      list.push(g);
      order.push(g);
    }
    g.push(p);
  }
  return order.map((g) => {
    // the same signal: keep the more complete track (fewer gaps), then adapter field, output, data leaf
    const end = Math.max(...g.map((x) => x.t[x.t.length - 1] ?? 0));
    const cover = new Map(g.map((x) => [x, coveredTime(x, end)] as const));
    const rep = g.reduce((a, c) => (cover.get(c)! > cover.get(a)! + 1 || (Math.abs(cover.get(c)! - cover.get(a)!) <= 1 && foldRank(c) < foldRank(a)) ? c : a));
    const un: string[] = [];
    for (const m of [rep, ...g.filter((x) => x !== rep)]) {
      const u = splitUnit(m, units).unit;
      if (u && !un.includes(u)) un.push(u);
    }
    return { rep, others: g.filter((x) => x !== rep), units: un };
  });
}

/** Tracks that can show up as rows: adapter fields and outputs of an adapter block, outputs and inputs of any other block (structural leaves excluded). */
export function rowCandidates(b: BlockTrace): PortTrace[] {
  const out: PortTrace[] = [];
  if (b.adapter) {
    for (const f of b.adapter.fields) if (f.meta?.kind !== "marker") out.push(f);
    for (const p of b.ports) if (p.dir === "out" && !isStructural(p)) out.push(p);
  } else {
    for (const p of b.ports) if ((p.dir === "out" || p.dir === "in") && !isStructural(p)) out.push(p);
  }
  return out;
}

interface FoldIndex {
  folds: TrackFold[];
  byKey: Map<string, TrackFold>;
}
const foldIndexes = new WeakMap<BlockTrace, FoldIndex>();
/** Folds over all candidates of a block (cached per block object). */
export function foldIndex(b: BlockTrace): FoldIndex {
  let ix = foldIndexes.get(b);
  if (!ix) {
    const folds = foldDuplicates(b, rowCandidates(b).filter((p) => !isEmptyTrack(p)));
    const byKey = new Map<string, TrackFold>();
    for (const f of folds) for (const m of [f.rep, ...f.others]) byKey.set(m.key, f);
    ix = { folds, byKey };
    foldIndexes.set(b, ix);
  }
  return ix;
}

/** Tracks shown at first: adapter fields, otherwise the outputs and the inputs that have data; constant tracks stay hidden, duplicates are shown once. */
export function defaultVisible(b: BlockTrace): Set<string> {
  const out = new Set<string>();
  const cand = rowCandidates(b).filter((p) => !hiddenAtFirst(p));
  let ins = 0;
  for (const f of foldDuplicates(b, cand)) {
    const p = f.rep;
    if (!b.adapter && p.dir === "in" && ins++ >= 8) continue;
    out.add(p.key);
  }
  // a constant number stays visible next to a changing member of its set (colour parts of one leaf, one chart group)
  const sets = new Set([...out].map((k) => trackIndex(b).byKey.get(k)!).map(setKey).filter((x): x is string => !!x));
  const sib = rowCandidates(b).filter((p) => isConstantTrack(p) && !isEmptyTrack(p) && !isStructural(p) && sets.has(setKey(p) ?? "\0"));
  for (const f of foldDuplicates(b, sib)) out.add(f.rep.key);
  return out;
}

/** The set a numeric track belongs to: the parts of one colour leaf, or the adapter group of a chart (``null`` for the rest). */
function setKey(p: PortTrace): string | null {
  if (p.meta) return p.meta.kind === "line" ? `g:${p.meta.group}` : null;
  if (p.enc !== "num" || p.type === "BOOL" || !p.path) return null;
  const m = /^(.*(?:^|\.)(?:rgb_color|rgb|rgbw_color|rgbw|rgbww_color|rgbww|hs_color|hs|xy_color|xy))\.\d+$/.exec(p.path);
  return m ? `c:${p.dir}|${p.port}|${m[1]}` : null;
}

/**
 * Visibility after a reload or a live update. ``manual`` = tracks the user switched by hand: they keep the choice. All other tracks
 * follow the defaults, so a hidden track that starts to change appears by itself. Without ``manual`` the choice of every known track is kept.
 */
export function reconcileVisible(prev: Set<string> | undefined, known: Set<string> | undefined, b: BlockTrace, manual?: Set<string>): { visible: Set<string>; known: Set<string> } {
  const keys = new Set(allTracks(b).map((p) => p.key));
  if (!prev || !known) return { visible: defaultVisible(b), known: keys };
  const def = defaultVisible(b);
  const visible = new Set<string>();
  for (const k of keys) {
    const sticky = known.has(k) && (manual ? manual.has(k) : true);
    if (sticky ? prev.has(k) : def.has(k)) visible.add(k);
  }
  const same = visible.size === prev.size && [...visible].every((k) => prev.has(k));
  const sameKnown = keys.size === known.size && [...keys].every((k) => known.has(k));
  return { visible: same ? prev : visible, known: sameKnown ? known : keys };
}

/* ------------------------------------------------------------------ tables */

export interface StateRow {
  key: string;
  kind: "colour" | "lane";
  /** Label without the unit and the port prefix; ``Hand (links, rechts)`` when the row stands for several units. */
  label: string;
  /** Raw technical name. */
  raw: string;
  /** The tracks that carry the same signal and are not shown: ``label`` (translated) and ``raw`` name of each. */
  stands: { label: string; raw: string }[];
  /** Units (``links``, ``rechts``) the row speaks for when it stands for the same field of several of them. */
  units: string[];
  /** Shown by hand (pinned): the row has a remove button. */
  pinned: boolean;
  /** One-line explanation of the port, when the backend sent one. */
  desc?: string;
}
export interface StateTable {
  id: string;
  title: string;
  rows: StateRow[];
}

/** Translated name of a track without its unit (``Hand pause`` for ``hand_links`` and ``links.hand``). */
function baseLabel(p: PortTrace, units: string[]): string {
  if (p.meta) return fieldLabel(p.meta.label);
  if (p.lname) return p.lname; // the backend names the leaf without its unit (``lunit``)
  const { base, unit } = splitUnit(p, units);
  if (!p.path) return p.name ?? (BLOCK_NAMES[base] ? t(BLOCK_NAMES[base]) : PORT_NAMES[base] ? t(PORT_NAMES[base]) : base);
  return leafName(unit && p.path.endsWith(`_${unit}`) ? p.path.slice(0, -unit.length - 1) : p.path);
}

/** Label of a row: the unit is dropped inside the table of its unit, kept elsewhere; units merged by a fold are listed. */
export function rowLabel(b: BlockTrace, p: PortTrace, fold: TrackFold | undefined, shown: Set<string>): { label: string; stands: StateRow["stands"]; merged: boolean; units: string[] } {
  const units = adapterUnits(b);
  const name = baseLabel(p, units);
  const stands = fold ? [fold.rep, ...fold.others].filter((m) => m !== p && !shown.has(m.key)) : [];
  // a leaf the backend named in full (``lname`` without ``lunit``) carries its side already
  const unitOf = (m: PortTrace) => (m.lname && !m.lunit ? null : splitUnit(m, units).unit);
  const us: string[] = [];
  for (const m of [p, ...stands]) {
    const u = unitOf(m);
    if (u && !us.includes(u)) us.push(u);
  }
  const own = unitOf(p);
  const label = us.length > 1 ? `${name} (${us.join(", ")})` : own && !p.meta ? `${name} (${own})` : name;
  return { label, merged: us.length > 1, units: us.length > 1 ? us : [], stands: stands.map((m) => ({ label: trackName(m), raw: trackRaw(m) })) };
}

/** The visible bool / text / colour rows split into small tables: one per adapter unit, adapter fields, outputs, status details (data leaves), inputs. */
export function stateTables(b: BlockTrace, visible: Set<string>, pinned: Set<string> = new Set()): StateTable[] {
  const g = chartGroups(b, visible);
  const ix = trackIndex(b).byKey;
  const fx = foldIndex(b);
  const order: string[] = [];
  const tables = new Map<string, StateTable>();
  const add = (id: string, title: string, row: StateRow) => {
    let tb = tables.get(id);
    if (!tb) {
      tb = { id, title, rows: [] };
      tables.set(id, tb);
      order.push(id);
    }
    tb.rows.push(row);
  };
  for (const [kind, keys] of [["colour", g.colours], ["lane", g.lanes]] as const) {
    for (const k of keys) {
      const p = ix.get(k);
      if (!p) continue;
      const { label, stands, units } = rowLabel(b, p, fx.byKey.get(k), visible);
      const row: StateRow = { key: k, kind, label, raw: trackRaw(p), stands, units, pinned: pinned.has(k) && isConstantTrack(p), ...(p.desc ? { desc: p.desc } : {}) };
      if (p.meta) {
        const u = splitUnit(p, adapterUnits(b)).unit;
        if (u) add(`u:${u}`, u, row);
        else add("fields", t("Block states"), row);
      } else if (p.dir === "out") {
        if (p.path) add("details", t("Status details"), row);
        else add("outputs", t("Outputs"), row);
      } else add("inputs", t("Inputs"), row);
    }
  }
  const rank = (id: string) => (id.startsWith("u:") ? 0 : id === "fields" ? 1 : id === "outputs" ? 2 : id === "details" ? 3 : 4);
  return order.map((id) => tables.get(id)!).sort((a, c) => rank(a.id) - rank(c.id));
}

export interface ConstEntry {
  /** Track to show or hide when the entry is clicked (the pinned member while pinned). */
  key: string;
  label: string;
  raw: string;
  /** The value that never changed. */
  value: string;
  stands: { label: string; raw: string }[];
  /** A member is shown by hand: the entry is marked and a click removes the row again. */
  pinned: boolean;
  desc?: string;
}

/**
 * The tracks that never changed in the window, duplicates folded, each with its value: the collapsed "without change" list.
 * ``pinned`` = tracks the user showed by hand: their entry stays in the list, marked; other members of its fold are never offered again.
 * Constants that are only visible because of their set (colour parts) are not listed.
 */
export function constantEntries(b: BlockTrace, visible: Set<string>, pinned: Set<string> = new Set()): ConstEntry[] {
  const cand = rowCandidates(b).filter((p) => isConstantTrack(p) && !isEmptyTrack(p) && (!visible.has(p.key) || pinned.has(p.key)));
  const all = foldDuplicates(b, rowCandidates(b).filter((p) => isConstantTrack(p) && !isEmptyTrack(p)));
  const listed = new Set(cand.map((p) => p.key));
  const out: ConstEntry[] = [];
  for (const f of all) {
    const members = [f.rep, ...f.others];
    if (!members.some((m) => listed.has(m.key))) continue;
    const pin = members.find((m) => pinned.has(m.key) && visible.has(m.key));
    if (!pin && members.some((m) => visible.has(m.key))) continue; // shown for another reason (set member): not an entry
    const head = pin ?? f.rep;
    const { label, stands } = rowLabel(b, head, { rep: f.rep, others: f.others, units: f.units }, visible);
    const v = constantValue(head);
    out.push({ key: head.key, label, raw: trackRaw(head), value: v === undefined ? "–" : laneText(head, v), stands, pinned: !!pin, ...(head.desc ? { desc: head.desc } : {}) });
  }
  return out;
}

/** Ports grouped by direction (inputs, outputs, hidden inputs); flattened DATA leaves share one entry. */
export function portTree(b: BlockTrace): { dir: "in" | "out" | "hidden"; port: string; keys: string[] }[] {
  const rank = { in: 0, out: 1, hidden: 2 } as const;
  const out: { dir: "in" | "out" | "hidden"; port: string; keys: string[] }[] = [];
  const seen = new Map<string, (typeof out)[number]>();
  for (const p of b.ports) {
    const id = `${p.dir}\0${p.port}`;
    const e = seen.get(id);
    if (e) e.keys.push(p.key);
    else {
      const n = { dir: p.dir, port: p.port, keys: [p.key] };
      seen.set(id, n);
      out.push(n);
    }
  }
  return out.sort((a, c) => rank[a.dir] - rank[c.dir]);
}

/** Adapter state at the cursor time (``null`` cursor = now: the fresh sample, else the last snapshot). */
export function stateAt<T>(st: { t: number[]; v: T[] }, tm: number | null, current: T | null): T | null {
  if (tm === null) return current ?? st.v[st.v.length - 1] ?? null;
  return stepAt(st.t, st.v, tm) ?? null;
}

/* ------------------------------------------------------------------ events */

export const STATUS_TEXT: Record<string, string> = { ok: "OK", invalid: "Invalid", error: "Error" };
export const EVENT_TEXT: Record<string, string> = {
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
  origin: "Origin: {origin}",
};

export const ORIGIN_TEXT: Record<string, string> = {
  yaac: "YAAC",
  user: "User",
  automation: "Automation",
  other: "Other",
};

/** Glyph and colour of an event marker; unknown kinds get the generic diamond. */
export function markerStyle(kind: string, data?: Record<string, unknown> | null): { glyph: string; colour: string } {
  switch (kind) {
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
      const o = String(data?.origin ?? "");
      return { glyph: "●", colour: o === "user" ? "#e15759" : o === "automation" ? "#b07aa1" : o === "yaac" ? "#76b7b2" : "#9c755f" };
    }
    default:
      return { glyph: "◆", colour: "" };
  }
}

const dataText = (x: unknown): string => (x === null || x === undefined ? "–" : typeof x === "object" ? JSON.stringify(x) : String(x));

function detailOf(data: Record<string, unknown> | null, kind = ""): string {
  if (!data) return "";
  if (kind === "write" && data.entity !== undefined) {
    const trig = data.trigger !== undefined && data.trigger !== null && data.trigger !== "" ? ` (${dataText(data.trigger)})` : "";
    return `${dataText(data.entity)} → ${dataText(data.new)}${trig}`;
  }
  if (kind === "tune" && data.param !== undefined) return `${dataText(data.param)}: ${dataText(data.old)} → ${dataText(data.new)}`;
  return Object.entries(data)
    .filter(([, x]) => x !== null && x !== undefined && typeof x !== "object")
    .map(([k, x]) => `${k}: ${x}`)
    .join(", ");
}

export interface EventMarker {
  t: number;
  kind: string;
  label: string;
  detail: string;
  glyph: string;
  colour: string;
}

/** Markers on the time axis: plan events and adapter events (writes, fired, origin, tune, hand changes …); the backend delivers them all. */
export function eventMarkers(p: DebugPayload, b: BlockTrace, start: number, end: number): EventMarker[] {
  const out: EventMarker[] = [];
  const add = (tm: number, kind: string, data: Record<string, unknown> | null) => {
    if (tm < start || tm > end) return;
    if (data && typeof data.plan === "string" && data.plan !== b.plan && kind !== "write") return;
    const text = EVENT_TEXT[kind];
    const scene = data?.scene ?? data?.name ?? "";
    const o = String(data?.origin ?? "");
    const origin = o ? t(ORIGIN_TEXT[o] ?? o) : "";
    out.push({ t: tm, kind, label: text ? t(text, { scene: String(scene), origin }) : kind, detail: detailOf(data, kind), ...markerStyle(kind, data) });
  };
  for (const [tm, kind, data] of p.events) add(tm, kind, data);
  for (const [tm, kind, data] of b.adapter?.events ?? []) add(tm, kind, data);
  return out.sort((a, c) => a.t - c.t);
}

export interface StatusNote {
  state: string | null;
  /** The reason text the block itself gives (``WHY`` / ``INFO``), empty when it gives none. */
  reason: string;
  /** Ports without a value at that time (what makes a block invalid: an input or an output with no value), by display name. */
  missing: string[];
  /** Optional outputs without a value (empty on purpose in most setups), by display name: not a fault. */
  optional: string[];
  /** Invalid only because of the ``optional`` outputs: normal operation, the lane is drawn neutral. */
  soft: boolean;
}

/** What the recording says about the block status at ``tm``: the reason the block states itself, else which ports have no value. Nothing is guessed. */
export function statusNote(b: BlockTrace, tm: number): StatusNote {
  const state = (stepAt(b.status.t, b.status.v, tm) as string | undefined) ?? null;
  let reason = "";
  for (const name of ["WHY", "INFO"]) {
    const p = b.ports.find((x) => x.dir === "out" && x.port === name && !x.path && x.enc === "text");
    const v = p ? stepAt(p.t, p.v as unknown[], tm) : undefined;
    if (typeof v === "string" && v) {
      reason = v;
      break;
    }
  }
  const missing: string[] = [];
  const optional: string[] = [];
  if (state === "invalid") {
    const seen = new Set<string>();
    for (const p of b.ports) {
      if (p.path || p.dir === "hidden" || seen.has(`${p.dir}|${p.port}`)) continue;
      const v = stepAt(p.t, p.v as unknown[], tm);
      const none = p.t.length ? v === null || v === undefined || (typeof v === "number" && Number.isNaN(v)) : p.dir === "in" && (p.const === null || p.const === undefined) && !p.source;
      if (none) {
        seen.add(`${p.dir}|${p.port}`);
        (p.optional ? optional : missing).push(portLabel(p));
      }
    }
  }
  return { state, reason, missing, optional, soft: state === "invalid" && !reason && !missing.length && optional.length > 0 };
}

/** The text that says why a block is invalid or in error: the same for the badge and the status lane (``errorText``: the last error of the block). */
export function statusLines(note: StatusNote, errorText = ""): string[] {
  if (note.state === "error") return errorText ? [errorText] : [];
  if (note.state !== "invalid") return [];
  if (note.reason) return [note.reason];
  if (note.missing.length) return [t("No value: {names}", { names: note.missing.join(", ") })];
  if (note.optional.length) return [t("Not a fault: only the optional output {names} has no value", { names: note.optional.join(", ") })];
  return [];
}

/** Intervals where the hand lane (hand pause) is on. */
export function handBands(b: BlockTrace, start: number, end: number, gaps: number[]): { t0: number; t1: number }[] {
  const f = b.adapter?.fields.find((x) => fieldName(x) === "hand");
  if (!f) return [];
  return laneSegments(f.t, f.v as (number | null)[], start, end, gaps)
    .filter((s) => !!s.value)
    .map((s) => ({ t0: s.t0, t1: s.t1 }));
}

/** Night intervals between sunset and the next sunrise inside [start, end] (``sun``: [rise, set] per local day). */
export function nightBands(sun: DebugPayload["sun"], start: number, end: number): { t0: number; t1: number }[] {
  const out: { t0: number; t1: number }[] = [];
  const band = (a: number, c: number) => {
    const t0 = Math.max(a, start);
    const t1 = Math.min(c, end);
    if (t1 > t0) out.push({ t0, t1 });
  };
  let prevSet = -Infinity;
  for (const [rise, set] of sun) {
    if (rise !== null) band(prevSet, rise);
    if (set !== null) prevSet = set;
  }
  if (prevSet > -Infinity) band(prevSet, end);
  return out;
}

/* ------------------------------------------------------------------ picker */

export const subjectKey = (s: Subject): string =>
  s.kind === "block" ? `block:${s.plan}/${s.block}` : s.kind === "entity" ? `entity:${s.entity}` : `blocks:${s.items.map((i) => `${i.plan}/${i.block}`).join(",")}`;

/** Validates a stored subject (localStorage may hold anything). */
export function parseSubject(raw: unknown): Subject | null {
  const s = raw as Record<string, unknown> | null;
  if (!s || typeof s !== "object") return null;
  const str = (x: unknown) => typeof x === "string" && x !== "";
  if (s.kind === "block") return str(s.plan) && str(s.block) ? { kind: "block", plan: s.plan as string, block: s.block as string } : null;
  if (s.kind === "entity") return str(s.entity) ? { kind: "entity", entity: s.entity as string } : null;
  if (s.kind === "blocks" && Array.isArray(s.items)) {
    const items = (s.items as SubjectItem[]).filter((i) => i && str(i.plan) && str(i.block)).slice(0, MAX_SUBJECT_BLOCKS).map((i) => ({ plan: i.plan, block: i.block }));
    return items.length ? { kind: "blocks", items } : null;
  }
  return null;
}

/** The subject with a block added (a single block or the blocks of an entity become a ``blocks`` list; duplicates and more than 6 are ignored). */
export function addToSubject(s: Subject, cur: SubjectItem[], add: SubjectItem): Subject {
  const items = s.kind === "blocks" ? s.items.slice() : cur.slice();
  if (!items.some((i) => i.plan === add.plan && i.block === add.block) && items.length < MAX_SUBJECT_BLOCKS) items.push({ plan: add.plan, block: add.block });
  return items.length === 1 ? { kind: "block", ...items[0] } : { kind: "blocks", items };
}

/** The subject without one block (a single remaining block becomes a ``block`` subject); ``null`` when nothing is left. */
export function removeFromSubject(s: Subject, rm: SubjectItem): Subject | null {
  if (s.kind !== "blocks") return s;
  const items = s.items.filter((i) => !(i.plan === rm.plan && i.block === rm.block));
  if (!items.length) return null;
  return items.length === 1 ? { kind: "block", ...items[0] } : { kind: "blocks", items };
}

/* ------------------------------------------------------------ picker tree */

/** One node of the picker tree: plan > sheet > block, plus groups (entities, deleted blocks). */
export interface PickNode {
  id: string;
  kind: "plan" | "sheet" | "group" | "block" | "entity";
  label: string;
  detail: string;
  /** Folded own names of a group node (plan name and id, sheet name, group title) or the searchable text of a leaf. */
  names: string[];
  subject?: Subject;
  /** Raw block type of a block leaf (the list shows the readable type name, the raw one goes into the title). */
  raw?: string;
  children: PickNode[];
  /** Number of blocks / entities below (1 for a leaf). */
  count: number;
}

/** Lower case, umlauts folded (ü = ue = u), other diacritics and ``ß`` dropped, so "küche" = "kueche" = "kuche". */
export function foldPick(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
}

const group = (id: string, kind: PickNode["kind"], label: string, children: PickNode[], extra: string[] = []): PickNode =>
  ({ id, kind, label, detail: "", names: [label, ...extra].map(foldPick), children, count: children.reduce((n, c) => n + c.count, 0) });

const leaf = (subject: Subject, label: string, detail: string, hay: (string | null | undefined)[], raw?: string): PickNode =>
  ({ id: subjectKey(subject), kind: subject.kind === "entity" ? "entity" : "block", label, detail, names: hay.filter(Boolean).map((x) => foldPick(x!)), subject, ...(raw ? { raw } : {}), children: [], count: 1 });

/** The whole tree of the index: plans (with sheets when a plan has more than one), then deleted plans, then the entity group. */
export function buildPickTree(idx: DebugIndex, typeNames: Record<string, string> = {}): PickNode[] {
  const out: PickNode[] = [];
  const tn = (type: string) => typeNames[type] || type;
  const known = new Set(idx.plans.map((p) => p.plan));
  const old = new Map<string, PickNode[]>();
  for (const r of idx.recorded_only) {
    const subject: Subject = { kind: "block", plan: r.plan, block: r.block };
    if (!old.has(r.plan)) old.set(r.plan, []);
    old.get(r.plan)!.push(leaf(subject, r.title || r.block, tn(r.type), [r.title, r.type, tn(r.type), r.block], r.type));
  }
  for (const p of idx.plans) {
    const name = p.name || p.plan;
    const blocks = p.blocks.map((b) => leaf({ kind: "block", plan: p.plan, block: b.block }, b.title || b.block, [tn(b.type), b.entity].filter(Boolean).join(" · "), [b.title, b.type, tn(b.type), b.block, b.entity], b.type));
    const sheets: string[] = [];
    for (const b of p.blocks) if (b.sheet && !sheets.includes(b.sheet)) sheets.push(b.sheet);
    let kids: PickNode[];
    if (sheets.length < 2) kids = blocks;
    else {
      const bySheet = new Map<string, PickNode[]>();
      let none: PickNode[] = [];
      p.blocks.forEach((b, i) => {
        if (!b.sheet) return none.push(blocks[i]);
        if (!bySheet.has(b.sheet)) bySheet.set(b.sheet, []);
        bySheet.get(b.sheet)!.push(blocks[i]);
      });
      kids = sheets.map((sh) => group(`sheet:${p.plan}/${sh}`, "sheet", sh, bySheet.get(sh)!));
      if (none.length) kids.push(group(`sheet:${p.plan}/`, "sheet", t("(no sheet)"), none));
    }
    const gone = old.get(p.plan);
    if (gone) kids = [...kids, group(`gone:${p.plan}`, "group", t("Deleted blocks"), gone)];
    out.push(group(`plan:${p.plan}`, "plan", name, kids, [p.plan]));
  }
  for (const [plan, items] of old) if (!known.has(plan)) out.push(group(`plan:${plan}`, "plan", `${plan} ${t("(deleted)")}`, items, [plan]));
  const ents = Object.entries(idx.entities)
    .sort(([a], [c]) => a.localeCompare(c))
    .map(([entity, users]) => leaf({ kind: "entity", entity }, entity, users.map((u) => u.type).join(", "), [entity]));
  if (ents.length) out.push(group("group:entities", "group", t("Entities"), ents));
  return out;
}

/** Most direct title hits of a group that are listed on their own (the rest of the group stays behind "Show all"). */
export const MAX_TITLE_HITS = 5;

/**
 * Applies a search text. Real blocks first: a group with matching blocks below is cut down to them and listed in ``open`` (to be
 * shown expanded). A group whose own name matches too is expanded only when it has 1 to ``MAX_TITLE_HITS`` direct blocks whose
 * own title matches (its other blocks stay behind a collapsed "Show all n" node); otherwise it stays whole and collapsed. Nodes
 * with a title hit are listed before nodes that match only by a name. No text: tree unchanged, nothing open.
 */
export function filterPickTree(tree: PickNode[], query: string): { nodes: PickNode[]; open: Set<string> } {
  const q = foldPick(query.trim());
  const open = new Set<string>();
  if (!q) return { nodes: tree, open };
  const isLeaf = (n: PickNode) => !n.children.length && n.kind !== "plan" && n.kind !== "sheet" && n.kind !== "group";
  const titleHit = (n: PickNode) => foldPick(n.label).includes(q);
  /** 0 = a real block (own title) is the hit, 1 = only a type / id / name match, 2 = the entity list. */
  const deepHit = (n: PickNode): boolean => (isLeaf(n) ? titleHit(n) : n.children.some(deepHit));
  const rank = (n: PickNode): number => (n.id === "group:entities" ? 2 : isLeaf(n) ? (titleHit(n) ? 0 : 1) : open.has(n.id) && deepHit(n) ? 0 : 1);
  const order = (list: PickNode[]) => list.map((n, i) => [n, i] as const).sort((a, c) => rank(a[0]) - rank(c[0]) || a[1] - c[1]).map((x) => x[0]);
  const rec = (n: PickNode): PickNode | null => {
    if (isLeaf(n)) return n.names.some((x) => x.includes(q)) ? n : null;
    if (n.names.some((x) => x.includes(q))) {
      const hits = n.children.filter((c) => isLeaf(c) && titleHit(c));
      if (!hits.length || hits.length > MAX_TITLE_HITS) return n;
      const rest = n.children.filter((c) => !hits.includes(c));
      open.add(n.id);
      if (!rest.length) return { ...n, children: hits };
      const all: PickNode = { id: `all:${n.id}`, kind: "group", label: t("Show all {n}", { n: rest.reduce((c, k) => c + k.count, 0) }), detail: "", names: [], children: rest, count: rest.reduce((c, k) => c + k.count, 0) };
      return { ...n, children: [...hits, all] };
    }
    const kids = n.children.map(rec).filter((x): x is PickNode => !!x);
    if (!kids.length) return null;
    open.add(n.id);
    return { ...n, children: order(kids), count: kids.reduce((c, k) => c + k.count, 0) };
  };
  return { nodes: order(tree.map(rec).filter((x): x is PickNode => !!x)), open };
}

/** Ids of the groups on the path to the selected blocks / entity: expanded by default without a search text. */
export function selectedPath(tree: PickNode[], subject: Subject | null): Set<string> {
  const keys = new Set<string>();
  if (subject?.kind === "blocks") for (const i of subject.items) keys.add(subjectKey({ kind: "block", plan: i.plan, block: i.block }));
  else if (subject) keys.add(subjectKey(subject));
  const path = new Set<string>();
  const rec = (n: PickNode): boolean => {
    if (!n.children.length && (n.kind === "block" || n.kind === "entity")) return keys.has(n.id);
    let hit = false;
    for (const c of n.children) if (rec(c)) hit = true;
    if (hit) path.add(n.id);
    return hit;
  };
  tree.forEach(rec);
  return path;
}

export interface PickRow {
  id: string;
  node: PickNode;
  level: number;
  /** ``null`` for a leaf. */
  open: boolean | null;
  parent: string | null;
  /** Set on the "n more" note row: number of leaves not listed. */
  more?: number;
}

/** Rows to render: expanded groups list their children; a group lists at most ``cap`` blocks / entities, then a note row. */
export function pickRows(nodes: PickNode[], isOpen: (id: string) => boolean, cap = 200): PickRow[] {
  const rows: PickRow[] = [];
  const walk = (list: PickNode[], level: number, parent: string | null) => {
    let leaves = 0;
    let skipped = 0;
    for (const n of list) {
      const isLeaf = n.kind === "block" || n.kind === "entity";
      if (isLeaf && ++leaves > cap) {
        skipped++;
        continue;
      }
      const open = isLeaf ? null : isOpen(n.id);
      rows.push({ id: n.id, node: n, level, open, parent });
      if (open) walk(n.children, level + 1, n.id);
    }
    if (skipped) rows.push({ id: `more:${parent ?? ""}`, node: { id: "", kind: "group", label: "", detail: "", names: [], children: [], count: 0 }, level, open: null, parent, more: skipped });
  };
  walk(nodes, 1, null);
  return rows;
}

export interface PickKeyResult {
  active: string | null;
  toggle?: { id: string; open: boolean };
  pick?: Subject;
}

/** Keyboard on the tree: up/down move, right expands (or goes to the first child), left collapses (or goes to the parent), Enter toggles / picks. */
export function pickKey(rows: PickRow[], active: string | null, key: string): PickKeyResult {
  const real = rows.filter((r) => !r.more);
  const i = real.findIndex((r) => r.id === active);
  const cur = i >= 0 ? real[i] : null;
  if (key === "ArrowDown") return { active: real[Math.min(real.length - 1, i + 1)]?.id ?? null };
  if (key === "ArrowUp") return { active: real[Math.max(0, i < 0 ? 0 : i - 1)]?.id ?? null };
  if (key === "Home") return { active: real[0]?.id ?? null };
  if (key === "End") return { active: real[real.length - 1]?.id ?? null };
  if (!cur) return { active };
  if (key === "ArrowRight") {
    if (cur.open === false) return { active, toggle: { id: cur.id, open: true } };
    if (cur.open && real[i + 1]?.parent === cur.id) return { active: real[i + 1].id };
  } else if (key === "ArrowLeft") {
    if (cur.open) return { active, toggle: { id: cur.id, open: false } };
    if (cur.parent) return { active: cur.parent };
  } else if (key === "Enter") {
    if (cur.open !== null) return { active, toggle: { id: cur.id, open: !cur.open } };
    if (cur.node.subject) return { active, pick: cur.node.subject };
  }
  return { active };
}

const safe = (s: string) => s.replace(/[^\w.-]+/g, "_");

/** Download name ``yaac-debug-<plan>-<block|entity>-<YYYYMMDD-HHMM>.json`` (local time). */
export function exportName(s: Subject, now: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}`;
  const who = s.kind === "block" ? `${safe(s.plan)}-${safe(s.block)}` : s.kind === "entity" ? `entity-${safe(s.entity)}` : `${s.items.length}blocks-${safe(s.items[0]?.block ?? "")}`;
  return `yaac-debug-${who}-${stamp}.json`;
}

/** Labels of adapter fields the backend sends (English), plus the generic texts of the view; looked up dynamically. */
const FIELD_LABELS = [
  "Brightness", "Set", "Read back", "Colour (set)", "Colour (read back)", "Owner", "Hand pause", "Locked", "Fading",
  "Presence", "Motion", "Automation on", "Present", "House mode", "Lux", "Scene", "Position", "Tilt", "Decided by", "Protection", "Privacy",
  "Cinema", "Shade", "Wind", "Rain", "Frost", "Ice", "Sun on the glass", "Hand", "Profile", "Automatic value", "Actual value", "Deviation",
  "Frozen", "Sunset", "Day / night", "Not driven", "Unavailable", "Central", "Sun",
  "States over time", "Brightness: set vs. read back (%)", "Colour channels (RGB / HS)", "Values", "{a}, {b} and {n} more",
  "Reason", "Dark", "Lowered", "Is open", "Slats tilted", "Sunlit share", "Ask to resume auto", "Profile ended", "Moving", "Privacy by hand", "(further values)",
  "Block states", "Status details", "on", "off", "not set", "Events", "Event (point to it for details)", "Night", "OK", "Invalid: a value is missing", "Error", "No value: {names}", "Presence input not wired", "Also active", "time of day", "Brightness set", "Brightness read back", "Colour set", "Colour read back", "Controlled by", "Requests", "Internal inputs", "Without change ({n})", "{n} without change (last {h} h)", "Pin this row", "Remove this row", "Not a fault: only the optional output {names} has no value", "since {from}, until {to}, {dur}", "since {from}, still going, {dur}", "interrupted briefly", "the start of the range", "Show all {n}", "Collapse", "Expand", "Applies to {units}", "State", "Pinch with two fingers to zoom · Drag sideways to pan · Double-tap: whole range",
  "Hue", "Saturation", "Red", "Green", "Blue", "White", "Cold white", "Warm white", "Colour temperature", "Effect", "x", "y", "On", "Mode",
  "Priority", "Owned", "Requests in effect", "Base · {name}", "{name} (number of values)", "(number of values)", "BRI (brightness output)",
  "Internal state", "Inputs", "Outputs", "Current state · now", "State at end of range",
];

export const DEBUG_LABELS: string[] = [
  ...new Set([...NEIGHBOUR_TEXTS, ...GLOSSARY_TEXTS, ...Object.values(STATUS_TEXT), ...Object.values(EVENT_TEXT), ...Object.values(ORIGIN_TEXT), ...FIELD_LABELS, ...ADAPTER_LABELS]),
];
