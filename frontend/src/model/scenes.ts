/**
 * Scene editor of LIGHT_SCENE_MGR (pure logic for the widget `yaac-scene-editor`): the scene list as a matrix
 * of scenes x lamps, the three cell states (not in the scene / off / level), colour modes, time curves, the
 * automatic mapping, validation mirroring the block's `check_params`, and the lamp list from the plans.
 * No DOM, no network.
 */

import { t } from "../i18n";
import { parseData } from "./data-text";
import type { Value } from "./types";

export const LIGHT_SCENE_MGR = "LIGHT_SCENE_MGR";
export const KINDS = ["base", "auto", "manual", "time"] as const;
export type Kind = (typeof KINDS)[number];
export const HOUSE_MODES = ["present", "sleep", "guests", "away", "vacation"] as const;
/** Claim priority of a lamp entry that automation may override (as the block). */
export const YIELD_PRIO = 15;

/** Default priority per kind (as the block). */
export const DEFAULT_PRIO: Record<string, number> = { manual: 50, auto: 20, time: 10 };
/** What a hand change at a lamp of a scheduled scene does (as the block): pause the schedule, or carry on from the hand value. */
export const HAND_MODES = ["pause", "rebase"] as const;
export type HandMode = (typeof HAND_MODES)[number];
export const COLOR_MODES = ["none", "ct", "hs", "rgb"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];
export type CellState = "none" | "off" | "level" | "curve";

export const CT_MIN = 1000;
export const CT_MAX = 20000;
export const MAX_CURVE_POINTS = 20;

/** A level of one lamp in one scene: brightness 0..100, at most one colour, optional own fade times. */
export interface Level {
  bri: number;
  ct?: number;
  hs?: [number, number];
  rgb?: [number, number, number];
  up_s?: number;
  down_s?: number;
  /** colour cycle (manual / auto scenes): >= 2 colour entries, each with an optional ``bri`` */
  cycle?: Array<{ bri?: number; ct?: number; hs?: [number, number]; rgb?: [number, number, number] }>;
  /** seconds per colour of the cycle (default 30, min 5) */
  period_s?: number;
  /** Manual scenes: an automatic scene may override this lamp entry (claim priority 15 instead of 50). */
  yield?: boolean;
  [extra: string]: unknown;
}

/** Brightness word of a colour-only point: the colour changes, the lamp keeps its brightness (and is never switched on). */
export const KEEP = "keep";

/** One point of a time curve: minutes after the start, brightness, optional colour. */
export interface CurvePoint {
  t: number;
  /** Local clock time ``HH:MM``: resolved every day instead of ``t`` (``t`` is then only the position in the editor). */
  at?: string;
  /** null (first point only) = start from the level the lamp has when the window starts; "keep" = colour only. */
  bri: number | "keep" | null;
  ct?: number;
  hs?: [number, number];
  rgb?: [number, number, number];
}

export interface CurveEntry {
  curve: CurvePoint[];
}

/** Shape of a lane segment (from a point to the next one of its lane); absent = linear. */
export const SHAPES = ["linear", "hold", "ease_in", "ease_out", "smooth"] as const;
export type Shape = (typeof SHAPES)[number];

/** A point of the brightness lane: ``bri`` as a curve point (number, "keep", or null on the first point). */
export interface BriPoint {
  t: number;
  at?: string;
  bri: number | "keep" | null;
  shape?: Shape;
}

/** A point of the colour lane: exactly one colour. */
export interface ColPoint {
  t: number;
  at?: string;
  ct?: number;
  hs?: [number, number];
  rgb?: [number, number, number];
  shape?: Shape;
}

/** Automation lanes of a lamp in a time scene: brightness and colour with their own points and times. */
export interface Lanes {
  bri?: BriPoint[];
  colour?: ColPoint[];
}

export interface LanesEntry {
  lanes: Lanes;
}

export type Entry = Level | CurveEntry | LanesEntry;

export interface Scene {
  id: number;
  name: string;
  kind: string;
  prio?: number;
  lamps: Record<string, Entry>;
  /** Keys the editor does not know (trigger, end, ...) stay as they are. */
  [extra: string]: unknown;
}

export type AutoMap = Record<string, number>;

export interface SceneSet {
  scenes: Scene[];
  auto_scene: AutoMap;
}

export const DEFAULT_AUTO: AutoMap = Object.fromEntries(HOUSE_MODES.map((m) => [m, 0]));

const obj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const fin = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
/** Minutes after midnight of ``HH:MM`` (0:00..23:59), null when it is none. */
export function hhmm(v: unknown): number | null {
  const m = typeof v === "string" ? /^(\d{1,2}):(\d{2})$/.exec(v.trim()) : null;
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}
const clone = <T>(v: T): T => structuredClone(v);

export const isCurve = (e: Entry | undefined): e is CurveEntry => !!e && Array.isArray((e as CurveEntry).curve);

/** A time entry with automation lanes (``{lanes: {bri, colour}}``). */
export const isLanes = (e: Entry | undefined): e is LanesEntry => !!e && !isCurve(e) && obj((e as LanesEntry).lanes);

/** A plain level entry (manual / auto scenes; also the short form of a time entry, which has no type of its own). */
export const isLevel = (e: Entry | undefined): e is Level => !!e && !isCurve(e) && !isLanes(e);

/** Short form of a time entry (``from`` / ``to`` / ``duration`` / ``start``) as the block accepts it. */
export const isShort = (e: unknown): boolean => obj(e) && !Array.isArray(e.curve) && obj(e.from);

/** Estimated sunset of "today" (18:00, minutes after midnight): maps clock times to the sunset axis in the editor only. */
export const SUNSET_EST = 1080;

/** Minutes of ``p`` on the axis the way the block sorts them: a clock point on the sunset axis by its clock time. */
export const resolvedT = (p: CurvePoint, anchor: string): number => {
  const m = anchor === "sunset" && p.at !== undefined ? hhmm(p.at) : null;
  return m === null ? p.t : m - SUNSET_EST;
};

/** Short form as a curve; null when it is none or its duration is invalid (the entry then stays untouched). Keeps ``keep`` and ``at``. */
export function shortToCurve(e: unknown, anchor?: string): CurveEntry | null {
  if (!obj(e) || Array.isArray(e.curve) || !obj(e.from)) return null;
  if (e.duration !== undefined && !(fin(e.duration) && e.duration > 0)) return null;
  if (e.start !== undefined && !fin(e.start)) return null;
  const level = (v: unknown, tt: number): CurvePoint => {
    const x = (obj(v) ? v : {}) as Record<string, unknown>;
    const bri = fin(x.bri) ? x.bri : x.bri === null ? null : x.bri === KEEP ? KEEP : 50;
    const p: CurvePoint = { t: tt, bri };
    const m = hhmm(x.at);
    if (m !== null) {
      p.at = x.at as string;
      if (anchor === undefined || anchor === "clock") p.t = m;
    }
    if (bri !== null) {
      if (fin(x.ct)) p.ct = x.ct;
      else if (Array.isArray(x.hs) && x.hs.length === 2) p.hs = [Number(x.hs[0]), Number(x.hs[1])];
      else if (Array.isArray(x.rgb) && x.rgb.length === 3) p.rgb = [Number(x.rgb[0]), Number(x.rgb[1]), Number(x.rgb[2])];
    }
    return p;
  };
  const start = fin(e.start) ? e.start : 0;
  const dur = fin(e.duration) ? e.duration : 60;
  return { curve: [level(e.from, start), level(e.to ?? e.from, start + dur)] };
}

// -- parsing -------------------------------------------------------------------------------------------------

/** The `scenes` and `auto_scene` params (already parsed values, or the JSON text) as an editable set; null when they are no lists/objects. */
export function parseSet(scenes: unknown, auto: unknown): SceneSet | null {
  const s = typeof scenes === "string" ? safeJson(scenes) : scenes;
  const a = typeof auto === "string" ? safeJson(auto) : auto;
  if (s === undefined || s === "" || (typeof scenes === "string" && !scenes.trim())) return { scenes: [], auto_scene: autoOf(a) };
  if (!Array.isArray(s) || !s.every(obj)) return null;
  if (a !== undefined && a !== "" && !obj(a)) return null;
  const out = s.map((x) => {
    const sc = clone(x) as Scene;
    if (!obj(sc.lamps)) sc.lamps = {};
    return sc;
  });
  return { scenes: out, auto_scene: autoOf(a) };
}

function autoOf(a: unknown): AutoMap {
  const out: AutoMap = { ...DEFAULT_AUTO };
  if (obj(a)) for (const [k, v] of Object.entries(a)) if (typeof v === "number" && Number.isInteger(v)) out[k] = v;
  return out;
}

function safeJson(text: string): unknown {
  if (!text.trim()) return undefined;
  const p = parseData(text); // JSON, or the YAML-like text the dialog shows for dicts (dataText)
  return p.ok ? p.value : null;
}

/** Value of the `scenes` param (JSON-able). */
export function scenesValue(set: SceneSet): Value {
  return clone(set.scenes) as unknown as Value;
}

export function autoValue(set: SceneSet): Value {
  return { ...set.auto_scene };
}

export function scenesText(set: SceneSet): string {
  return JSON.stringify(set.scenes);
}

export function autoText(set: SceneSet): string {
  return JSON.stringify(set.auto_scene);
}

// -- cells ---------------------------------------------------------------------------------------------------

export function cellState(scene: Scene, lamp: string): CellState {
  const e = scene.lamps[lamp];
  if (!e) return "none";
  if (!isLevel(e) || isShort(e)) return "curve";
  return e.bri === 0 ? "off" : "level";
}

/** The kinds whose lamp entries the block evaluates as levels (base has none, time uses curves). */
export const usesLevels = (kind: string): boolean => kind === "auto" || kind === "manual";

export const DEFAULT_LEVEL: Level = { bri: 60, ct: 2700 };
export const DEFAULT_CURVE: CurvePoint[] = [
  { t: 0, bri: 60, ct: 2700 },
  { t: 60, bri: 10, ct: 2000 },
];

const update = (set: SceneSet, id: number, fn: (s: Scene) => void): SceneSet => {
  const next = clone(set);
  const s = next.scenes.find((x) => x.id === id);
  if (s) fn(s);
  return next;
};

/**
 * Set the state of a cell. "level" on a time scene makes a curve; "off" keeps the fade-down time, "level"
 * keeps what the cell had (and brings a stored level back to 60 % when it was off).
 */
export function setCellState(set: SceneSet, id: number, lamp: string, state: CellState): SceneSet {
  return update(set, id, (s) => {
    const cur = s.lamps[lamp];
    if (state === "none") {
      delete s.lamps[lamp];
    } else if (state === "off") {
      const down = isLevel(cur) ? cur.down_s : undefined;
      const off: Level = down === undefined ? { bri: 0 } : { bri: 0, down_s: down };
      if (isLevel(cur) && cur.yield === true) off.yield = true;
      s.lamps[lamp] = off;
    } else if (s.kind === "time" || state === "curve") {
      s.lamps[lamp] = cur && (!isLevel(cur) || isShort(cur)) ? cur : { curve: clone(DEFAULT_CURVE) };
    } else if (isLevel(cur) && cur.bri > 0) {
      s.lamps[lamp] = cur;
    } else {
      const keep: Level = { ...clone(DEFAULT_LEVEL) };
      if (isLevel(cur)) {
        if (cur.up_s !== undefined) keep.up_s = cur.up_s;
        if (cur.down_s !== undefined) keep.down_s = cur.down_s;
        if (cur.yield === true) keep.yield = true;
      }
      s.lamps[lamp] = keep;
    }
  });
}

/** Cycle of the cell button: not in the scene -> level -> off -> not in the scene. */
export function nextCellState(state: CellState): CellState {
  return state === "none" ? "level" : state === "level" || state === "curve" ? "off" : "none";
}

const level = (s: Scene, lamp: string): Level | null => {
  const e = s.lamps[lamp];
  return isLevel(e) ? e : null;
};

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export function setBrightness(set: SceneSet, id: number, lamp: string, bri: number): SceneSet {
  return update(set, id, (s) => {
    const l = level(s, lamp);
    if (l && fin(bri)) l.bri = Math.round(clamp(bri, 0, 100));
  });
}

export function colorModeOf(e: Entry | undefined): ColorMode {
  if (!e) return "none";
  const src = isCurve(e) ? (e.curve[0] ?? ({} as CurvePoint)) : isLanes(e) ? (e.lanes.colour?.[0] ?? ({} as ColPoint)) : e;
  return src.ct !== undefined ? "ct" : src.hs !== undefined ? "hs" : src.rgb !== undefined ? "rgb" : "none";
}

/** Switch the colour mode of a level; the old colour is dropped (a level has one colour), the new one starts at a default. */
export function setColorMode(set: SceneSet, id: number, lamp: string, mode: ColorMode): SceneSet {
  return update(set, id, (s) => {
    const l = level(s, lamp);
    if (!l) return;
    delete l.ct;
    delete l.hs;
    delete l.rgb;
    if (mode === "ct") l.ct = 2700;
    else if (mode === "hs") l.hs = [30, 60];
    else if (mode === "rgb") l.rgb = [255, 255, 255];
  });
}

/** Set the colour of a level to ``color`` of the mode (the mode follows the key set). */
export function setColor(set: SceneSet, id: number, lamp: string, color: { ct: number } | { hs: [number, number] } | { rgb: [number, number, number] }): SceneSet {
  return update(set, id, (s) => {
    const l = level(s, lamp);
    if (!l) return;
    delete l.ct;
    delete l.hs;
    delete l.rgb;
    Object.assign(l, color);
  });
}

/** Set ``up_s`` / ``down_s`` (null or NaN = back to the lamp's default). */
export function setFade(set: SceneSet, id: number, lamp: string, key: "up_s" | "down_s", seconds: number | null): SceneSet {
  return update(set, id, (s) => {
    const l = level(s, lamp);
    if (!l) return;
    if (seconds === null || !Number.isFinite(seconds)) delete l[key];
    else l[key] = Math.max(0, seconds);
  });
}

/** Set the flag "automation may override" of a level entry (false removes the key). */
export function setYield(set: SceneSet, id: number, lamp: string, on: boolean): SceneSet {
  return update(set, id, (s) => {
    const l = level(s, lamp);
    if (!l) return;
    if (on) l.yield = true;
    else delete l.yield;
  });
}

// -- curves --------------------------------------------------------------------------------------------------

/** The curve as the text of the curve editor (``t:bri; t:bri``, minutes and %). */
export function curveText(e: CurveEntry): string {
  return e.curve.map((p) => `${p.t}:${p.bri ?? "now"}`).join("; ");
}

/**
 * New curve from the rows of the curve editor (``t:bri``). A point keeps the colour of the old point at the same
 * time (else of the one at the same position); invalid or too few rows leave the curve as it was.
 */
export function curveFromText(old: CurveEntry, text: string): CurveEntry {
  const pts: CurvePoint[] = [];
  for (const part of text.split(";").map((x) => x.trim()).filter(Boolean)) {
    const i = part.indexOf(":");
    const tt = Number(part.slice(0, i).trim().replace(",", "."));
    const word = part.slice(i + 1).trim();
    const bri = Number(word.replace(",", "."));
    if (i >= 0 && Number.isFinite(tt) && word.toLowerCase() === "now") {
      pts.push({ t: tt, bri: null });
      continue;
    }
    if (i >= 0 && Number.isFinite(tt) && word.toLowerCase() === KEEP) {
      pts.push({ t: tt, bri: KEEP });
      continue;
    }
    if (i < 0 || !Number.isFinite(tt) || !Number.isFinite(bri)) return old;
    pts.push({ t: tt, bri: Math.round(clamp(bri, 0, 100)) });
  }
  if (pts.length < 2 || pts.length > MAX_CURVE_POINTS) return old;
  pts.sort((a, b) => a.t - b.t);
  pts.forEach((p, i) => {
    if (p.bri === null && i > 0) p.bri = 50; // only the first point can start from the current level
    const src = old.curve.find((o) => o.t === p.t) ?? old.curve[i];
    if (src?.at !== undefined && src.t === p.t) p.at = src.at; // (a clock point keeps its clock time)
    if (p.bri === null) return;
    if (src?.ct !== undefined) p.ct = src.ct;
    else if (src?.hs !== undefined) p.hs = [...src.hs];
    else if (src?.rgb !== undefined) p.rgb = [...src.rgb];
  });
  return { curve: pts };
}

export function setCurve(set: SceneSet, id: number, lamp: string, text: string): SceneSet {
  return update(set, id, (s) => {
    const e = s.lamps[lamp];
    if (isCurve(e)) s.lamps[lamp] = curveFromText(e, text);
  });
}

/** One colour temperature for all points of a curve (null = no colour). */
export function setCurveCt(set: SceneSet, id: number, lamp: string, ct: number | null): SceneSet {
  return update(set, id, (s) => {
    const e = s.lamps[lamp];
    if (!isCurve(e)) return;
    for (const p of e.curve) {
      delete p.ct;
      delete p.hs;
      delete p.rgb;
      if (ct !== null && Number.isFinite(ct)) p.ct = ct;
    }
  });
}

/** Colour mode of one curve point. */
export function pointMode(p: CurvePoint | undefined): ColorMode {
  return !p ? "none" : p.ct !== undefined ? "ct" : p.hs !== undefined ? "hs" : p.rgb !== undefined ? "rgb" : "none";
}

const point = (s: Scene, lamp: string, i: number): CurvePoint | null => {
  const e = s.lamps[lamp];
  return isCurve(e) ? (e.curve[i] ?? null) : null;
};

/** Edit the time (minutes) and / or brightness of one curve point; the order of the list is kept (the check reports an unsorted curve). */
export function setPoint(set: SceneSet, id: number, lamp: string, index: number, change: { t?: number; bri?: number }): SceneSet {
  return update(set, id, (s) => {
    const p = point(s, lamp, index);
    if (!p) return;
    if (change.t !== undefined && fin(change.t)) p.t = change.t;
    if (change.bri !== undefined && fin(change.bri)) p.bri = Math.round(clamp(change.bri, 0, 100));
  });
}

/** The first point of a curve starts from the current level of the lamp (``bri`` null, no colour) or not (50 %). */
export function setPointFromCurrent(set: SceneSet, id: number, lamp: string, on: boolean): SceneSet {
  return update(set, id, (s) => {
    const p = point(s, lamp, 0);
    if (!p) return;
    if (on) {
      p.bri = null;
      delete p.ct;
      delete p.hs;
      delete p.rgb;
    } else if (p.bri === null) p.bri = 50;
  });
}

/** Switch the colour mode of one curve point; the old colour is dropped, the new one starts at a default. */
export function setPointColorMode(set: SceneSet, id: number, lamp: string, index: number, mode: ColorMode): SceneSet {
  return update(set, id, (s) => {
    const p = point(s, lamp, index);
    if (!p || p.bri === null) return; // (a start-from-current point takes no colour)
    delete p.ct;
    delete p.hs;
    delete p.rgb;
    if (mode === "ct") p.ct = 2700;
    else if (mode === "hs") p.hs = [30, 60];
    else if (mode === "rgb") p.rgb = [255, 255, 255];
  });
}

/** Set the colour of one curve point (the mode follows the key set). */
export function setPointColor(set: SceneSet, id: number, lamp: string, index: number, color: { ct: number } | { hs: [number, number] } | { rgb: [number, number, number] }): SceneSet {
  return update(set, id, (s) => {
    const p = point(s, lamp, index);
    if (!p) return;
    delete p.ct;
    delete p.hs;
    delete p.rgb;
    Object.assign(p, color);
  });
}

// -- scenes --------------------------------------------------------------------------------------------------

export function nextId(set: SceneSet): number {
  return set.scenes.reduce((m, s) => (fin(s.id) ? Math.max(m, s.id) : m), 0) + 1;
}

export function addScene(set: SceneSet, kind: Kind = "manual", name = ""): SceneSet {
  const next = clone(set);
  const id = nextId(set);
  next.scenes.push({ id, name: name || t("Scene {n}", { n: id }), kind, lamps: {} });
  return next;
}

/** ``base``, or ``base 2``, ``base 3`` ... when a scene has that name already. */
export function uniqueSceneName(set: SceneSet, base: string): string {
  const names = new Set(set.scenes.map((s) => s.name));
  if (!names.has(base)) return base;
  for (let n = 2; ; n++) if (!names.has(`${base} ${n}`)) return `${base} ${n}`;
}

/** Remove a scene; automatic mappings to it go back to 0 (no scene). */
export function removeScene(set: SceneSet, id: number): SceneSet {
  const next = clone(set);
  next.scenes = next.scenes.filter((s) => s.id !== id);
  for (const k of Object.keys(next.auto_scene)) if (next.auto_scene[k] === id) next.auto_scene[k] = 0;
  return next;
}

export function renameScene(set: SceneSet, id: number, name: string): SceneSet {
  return update(set, id, (s) => {
    s.name = name;
  });
}

/** Move the scene at ``index`` up (-1) or down (+1). */
export function moveScene(set: SceneSet, index: number, delta: -1 | 1): SceneSet {
  const j = index + delta;
  if (index < 0 || index >= set.scenes.length || j < 0 || j >= set.scenes.length) return set;
  const next = clone(set);
  [next.scenes[index], next.scenes[j]] = [next.scenes[j], next.scenes[index]];
  return next;
}

/**
 * Change the kind. Time scenes use curves: levels become a flat two-point curve; leaving "time" turns a curve into its
 * first point's level; a scene that becomes non-auto loses its mapping from the house modes.
 */
export function setKind(set: SceneSet, id: number, kind: Kind): SceneSet {
  const next = update(set, id, (s) => {
    const was = s.kind;
    s.kind = kind;
    if (kind === "time" && was !== "time") {
      for (const [lamp, e] of Object.entries(s.lamps)) {
        if (!isLevel(e)) continue;
        const { bri, ct, hs } = e;
        const p: CurvePoint = { t: 0, bri };
        if (ct !== undefined) p.ct = ct;
        else if (hs !== undefined) p.hs = hs;
        s.lamps[lamp] = { curve: [p, { ...p, t: 60 }] };
      }
    } else if (kind !== "time" && was === "time") {
      for (const [lamp, e] of Object.entries(s.lamps)) {
        if (isLevel(e)) continue;
        // (lanes: the first brightness and the first colour; a curve: its first point)
        const first: CurvePoint = isLanes(e)
          ? { t: 0, bri: e.lanes.bri?.find((p) => typeof p.bri === "number")?.bri ?? 50, ...(e.lanes.colour?.[0] ?? {}) }
          : (e.curve[0] ?? { t: 0, bri: 60 });
        const l: Level = { bri: typeof first.bri === "number" ? first.bri : 50 };
        if (first.ct !== undefined) l.ct = first.ct;
        else if (first.hs !== undefined) l.hs = first.hs;
        else if (first.rgb !== undefined) l.rgb = first.rgb;
        s.lamps[lamp] = l;
      }
    }
    if (kind !== "manual") for (const e of Object.values(s.lamps)) if (isLevel(e)) delete e.yield;
    if (kind !== "time") delete s.hand; // (a hand change rebasing the curve is for scheduled scenes only)
    if (kind === "base") delete s.override_hand; // (a base scene sends no claim)
  });
  if (kind !== "auto") for (const k of Object.keys(next.auto_scene)) if (next.auto_scene[k] === id) next.auto_scene[k] = 0;
  return next;
}

/** Priority of a scene (null or equal to the default of its kind = default, not stored). */
export function setPrio(set: SceneSet, id: number, prio: number | null): SceneSet {
  return update(set, id, (s) => {
    if (prio === null || !Number.isFinite(prio) || prio === DEFAULT_PRIO[s.kind]) delete s.prio;
    else s.prio = prio;
  });
}

export function setAuto(set: SceneSet, mode: string, id: number): SceneSet {
  const next = clone(set);
  next.auto_scene[mode] = id;
  return next;
}

/** The automatic scenes (candidates of the mapping). */
export const autoScenes = (set: SceneSet): Scene[] => set.scenes.filter((s) => s.kind === "auto");

// -- validation (mirrors check_params of LIGHT_SCENE_MGR) -----------------------------------------------------

/** The problems of the set as texts; empty = the block accepts it. */
export function problems(set: SceneSet): string[] {
  const out: string[] = [];
  const seen = new Set<number>();
  set.scenes.forEach((s, i) => {
    const where = t("Scene {n}", { n: i + 1 });
    if (!Number.isInteger(s.id) || s.id < 1) out.push(t("{where}: the id must be a whole number >= 1", { where }));
    else if (seen.has(s.id)) out.push(t("{where}: id {id} is used twice", { where, id: s.id }));
    else seen.add(s.id);
    if (!(KINDS as readonly string[]).includes(s.kind)) out.push(t("{where}: unknown kind", { where }));
    if (s.prio !== undefined && !fin(s.prio)) out.push(t("{where}: the priority must be a number", { where }));
    if (s.override_hand !== undefined && typeof s.override_hand !== "boolean") out.push(t("{where}: overriding manual changes must be true or false", { where }));
    if (s.hand !== undefined) {
      if (!(HAND_MODES as readonly unknown[]).includes(s.hand)) out.push(t("{where}: unknown reaction to a change by hand", { where }));
      else if (s.hand === "rebase" && s.kind !== "time") out.push(t("{where}: carrying on from the hand value is only for scheduled scenes", { where }));
    }
    if (s.kind === "base") return;
    if (s.kind === "time") out.push(...windowProblems(where, s));
    for (const [lamp, e] of Object.entries(s.lamps)) {
      const w = `${where} / ${lamp}`;
      const anchor = s.anchor === "sunset" || s.anchor === "trigger" ? s.anchor : "clock";
      if (isCurve(e)) out.push(...curveProblems(w, e.curve, anchor));
      else if (isLanes(e)) out.push(...lanesProblems(w, e.lanes, anchor));
      else if (isShort(e)) out.push(...shortProblems(w, e, anchor));
      else {
        out.push(...levelProblems(w, e));
        if (s.kind === "manual" && e.yield === true && fin(s.prio) && s.prio < YIELD_PRIO)
          out.push(t("{where}: automation may override has no effect, the scene priority is below {prio}", { where: w, prio: YIELD_PRIO }));
        if (s.kind === "manual" && e.yield === true && s.override_hand === true)
          out.push(t("{where}: automation may override has no effect, the scene overrides manual changes", { where: w }));
      }
    }
  });
  for (const [mode, id] of Object.entries(set.auto_scene)) {
    const sc = set.scenes.find((s) => s.id === id);
    if (!Number.isInteger(id) || (id !== 0 && (!sc || sc.kind !== "auto"))) out.push(t("House mode {mode}: 0 or an automatic scene", { mode }));
  }
  return out;
}

const briOk = (v: unknown): boolean => fin(v) && v >= 0 && v <= 100;

/** Level checks as the block: brightness 0..100, one colour, valid ranges, fades >= 0. */
export function levelProblems(where: string, e: Level): string[] {
  const out: string[] = [];
  if (!briOk(e.bri)) out.push(t("{where}: brightness must be 0..100", { where }));
  const cols = (["ct", "hs", "rgb"] as const).filter((k) => e[k] !== undefined);
  if (cols.length > 1) out.push(t("{where}: one colour only", { where }));
  if (e.ct !== undefined && !(fin(e.ct) && e.ct >= CT_MIN && e.ct <= CT_MAX)) out.push(t("{where}: colour temperature must be 1000..20000 K", { where }));
  if (e.hs !== undefined && !(Array.isArray(e.hs) && e.hs.length === 2 && fin(e.hs[0]) && fin(e.hs[1]) && e.hs[0] >= 0 && e.hs[0] <= 360 && e.hs[1] >= 0 && e.hs[1] <= 100))
    out.push(t("{where}: hue 0..360 and saturation 0..100 expected", { where }));
  if (e.rgb !== undefined && !(Array.isArray(e.rgb) && e.rgb.length === 3 && e.rgb.every((c) => fin(c) && c >= 0 && c <= 255))) out.push(t("{where}: red, green, blue 0..255 expected", { where }));
  for (const k of ["up_s", "down_s"] as const) if (e[k] !== undefined && !(fin(e[k]) && (e[k] as number) >= 0)) out.push(t("{where}: fade times must be >= 0", { where }));
  if (e.cycle !== undefined) {
    if (!Array.isArray(e.cycle) || e.cycle.length < 2) out.push(t("{where}: a colour cycle needs at least 2 colours", { where }));
    else if (e.cycle.some((c) => !c || typeof c !== "object" || [c.ct, c.hs, c.rgb].filter((x) => x !== undefined).length !== 1 || (c.bri !== undefined && !briOk(c.bri))))
      out.push(t("{where}: every cycle colour needs exactly one of ct, hs, rgb (brightness 0..100)", { where }));
  }
  if (e.period_s !== undefined && !(fin(e.period_s) && e.period_s >= 5)) out.push(t("{where}: cycle period must be >= 5 s", { where }));
  if (e.yield !== undefined && typeof e.yield !== "boolean") out.push(t("{where}: automation may override must be true or false", { where }));
  return out;
}

/** Checks of a short-form entry: a valid duration / start, then as the equivalent curve. */
export function shortProblems(where: string, e: unknown, anchor: "clock" | "sunset" | "trigger"): string[] {
  const o = e as Record<string, unknown>;
  if (o.duration !== undefined && !(fin(o.duration) && o.duration > 0)) return [t("{where}: the duration must be > 0 minutes", { where })];
  const c = shortToCurve(e, anchor);
  if (!c) return [t("{where}: the start must be a number", { where })];
  return curveProblems(where, c.curve, anchor);
}

/** The start window of a trigger scene (``{from, to}``, ``to`` may be ``sunrise`` / ``sun``): only with anchor trigger, times as ``HH:MM``. */
export function windowProblems(where: string, s: Scene): string[] {
  const w = (s as { window?: unknown }).window;
  if (w === undefined || w === null) return [];
  if (s.anchor !== "trigger") return [t("{where}: the start window only applies to a scene started by a trigger", { where })];
  if (!obj(w)) return [t("{where}: the start window must be from / to times", { where })];
  const bad = (w.from !== undefined && w.from !== "" && hhmm(w.from) === null) || (w.to !== undefined && w.to !== "" && w.to !== "sun" && w.to !== "sunrise" && hhmm(w.to) === null);
  return bad ? [t("{where}: the start window must be from / to times", { where })] : [];
}

/** Curve checks: 2..20 points, minutes >= 0 and strictly rising (clock points: HH:MM, rising among themselves), brightness 0..100 or keep, colour as a level. */
export function curveProblems(where: string, pts: CurvePoint[], anchor: "clock" | "sunset" | "trigger" = "clock"): string[] {
  const out: string[] = [];
  const [lo, hi] = anchor === "sunset" ? [-1440, 1440] : [0, 2880];
  if (pts.length < 2 || pts.length > MAX_CURVE_POINTS) out.push(t("{where}: a curve needs 2..20 points", { where }));
  let prevT: number | null = null;
  let prevAt = -1;
  pts.forEach((p, i) => {
    if (p.at !== undefined) {
      const m = hhmm(p.at);
      if (anchor === "trigger") out.push(t("{where}: clock times are not possible when the scene is started by a trigger", { where }));
      else if (m === null) out.push(t("{where}: a clock time must be HH:MM", { where }));
      else {
        if (m <= prevAt) out.push(t("{where}: clock times must rise", { where }));
        prevAt = m;
      }
    } else if (!fin(p.t) || p.t < lo || p.t > hi) out.push(t("{where}: curve minutes must be {lo}..{hi}", { where, lo, hi }));
    else {
      if (prevT !== null && p.t <= prevT) out.push(t("{where}: curve minutes must rise", { where }));
      prevT = p.t;
    }
    if (p.bri === KEEP) {
      const cols = (["ct", "hs", "rgb"] as const).filter((k) => p[k] !== undefined).length;
      if (cols !== 1) out.push(t("{where}: a colour-only point needs exactly one colour", { where }));
      else out.push(...levelProblems(where, { bri: 50, ct: p.ct, hs: p.hs, rgb: p.rgb }));
      if (i === 1 && pts[0].bri === null) out.push(t("{where}: a colour-only point cannot follow a start-from-current point", { where }));
      return;
    }
    if (p.bri === null) {
      if (i > 0) out.push(t("{where}: only the first point can start from the current level", { where }));
      else if ((["ct", "hs", "rgb"] as const).some((k) => p[k] !== undefined)) out.push(t("{where}: a point that starts from the current level has no colour", { where }));
      return;
    }
    if (!briOk(p.bri)) out.push(t("{where}: brightness must be 0..100", { where }));
    if ((["ct", "hs", "rgb"] as const).filter((k) => p[k] !== undefined).length > 1) out.push(t("{where}: one colour only", { where }));
    out.push(...levelProblems(where, { bri: 50, ct: p.ct, hs: p.hs, rgb: p.rgb }).filter((m) => !m.includes("one colour")));
  });
  return [...new Set(out)];
}

/** Checks of automation lanes as the block: 1..20 points per lane, one lane with 2, rising times, valid values and shapes. */
export function lanesProblems(where: string, lanes: Lanes, anchor: "clock" | "sunset" | "trigger" = "clock"): string[] {
  const out: string[] = [];
  const [lo, hi] = anchor === "sunset" ? [-1440, 1440] : [0, 2880];
  if (!obj(lanes) || Object.keys(lanes).some((k) => k !== "bri" && k !== "colour")) return [t("{where}: the lanes must be brightness and / or colour", { where })];
  const bri: BriPoint[] | null = (lanes as Lanes).bri ?? null;
  const col: ColPoint[] | null = (lanes as Lanes).colour ?? null;
  for (const [name, pts] of [["bri", bri], ["colour", col]] as const) {
    if (pts === null) continue;
    if (!Array.isArray(pts) || pts.length < 1 || pts.length > MAX_CURVE_POINTS) {
      out.push(t("{where}: a lane needs 1..20 points", { where }));
      continue;
    }
    let prevT: number | null = null;
    let prevAt = -1;
    let dayOff = 0;
    pts.forEach((p: BriPoint | ColPoint, i: number) => {
      if (!obj(p)) return void out.push(t("{where}: a lane needs 1..20 points", { where }));
      if (p.at !== undefined) {
        let m = hhmm(p.at);
        if (anchor === "trigger") out.push(t("{where}: clock times are not possible when the scene is started by a trigger", { where }));
        else if (m === null) out.push(t("{where}: a clock time must be HH:MM", { where }));
        else {
          m += dayOff * 1440;
          if (prevAt >= 0 && prevAt - m > 720) {
            dayOff += 1; // (after midnight: the next day, as the block)
            m += 1440;
          }
          if (m <= prevAt) out.push(t("{where}: clock times must rise", { where }));
          prevAt = m;
        }
      } else if (!fin(p.t) || p.t < lo || p.t > hi) out.push(t("{where}: curve minutes must be {lo}..{hi}", { where, lo, hi }));
      else {
        if (prevT !== null && p.t <= prevT) out.push(t("{where}: curve minutes must rise", { where }));
        prevT = p.t;
      }
      if (p.shape !== undefined && !(SHAPES as readonly unknown[]).includes(p.shape)) out.push(t("{where}: unknown curve shape", { where }));
      const cp = p as ColPoint;
      const cols = (["ct", "hs", "rgb"] as const).filter((k) => cp[k] !== undefined).length;
      if (name === "bri") {
        const b = (p as BriPoint).bri;
        if (cols) out.push(t("{where}: a brightness point has no colour", { where }));
        else if (b === KEEP) return;
        else if (b === null) {
          if (i > 0 || pts.length < 2) out.push(t("{where}: only the first point can start from the current level", { where }));
          else if ((pts[1] as BriPoint).bri === KEEP) out.push(t("{where}: a colour-only point cannot follow a start-from-current point", { where }));
        } else if (!briOk(b)) out.push(t("{where}: brightness must be 0..100", { where }));
      } else if (cols !== 1 || (p as { bri?: unknown }).bri !== undefined) out.push(t("{where}: a colour point needs exactly one colour", { where }));
      else out.push(...levelProblems(where, { bri: 50, ct: cp.ct, hs: cp.hs, rgb: cp.rgb }));
    });
  }
  if (out.length) return [...new Set(out)];
  if (!(bri && bri.length >= 2) && !(col && col.length >= 2)) return [t("{where}: one lane needs at least 2 points", { where })];
  if (!col && (!bri || bri.some((p) => p.bri === KEEP))) out.push(t("{where}: without a brightness the lamp needs a colour lane", { where }));
  return out;
}

// -- lamps ---------------------------------------------------------------------------------------------------

/** A LAMP block as a column of the matrix. */
export interface LampInfo {
  plan: string;
  block: string;
  /** The lamp id the scenes address (param `lamp`). */
  lamp: string;
  entity: string;
  name: string;
  /** The block's long comment when it is too long to be a title (shown muted below the name), else empty. */
  desc: string;
  /** False for a column that only exists in the scenes (no LAMP block among the targets). */
  known: boolean;
}

interface PlanLike {
  id: string;
  blocks: { id: string; type: string; params: Record<string, Value>; comment?: string }[];
}

/** A block comment up to this length is the lamp's name; a longer one is a description (the lamp id is the name then). */
export const NAME_MAX = 32;

/** The LAMP blocks of the target list, in target order (a target that is no LAMP or has no id is skipped). */
export function lampsOf(plans: Record<string, PlanLike | undefined>, targets: { plan: string; block: string }[]): LampInfo[] {
  const out: LampInfo[] = [];
  for (const tg of targets) {
    const b = plans[tg.plan]?.blocks.find((x) => x.id === tg.block);
    if (!b || b.type !== "LAMP") continue;
    const lamp = String(b.params.lamp ?? "").trim();
    if (!lamp || out.some((l) => l.lamp === lamp)) continue;
    const comment = (b.comment ?? "").trim();
    const long = comment.length > NAME_MAX || comment.includes("\n");
    out.push({ plan: tg.plan, block: tg.block, lamp, entity: String(b.params.entity ?? ""), name: !comment || long ? lamp : comment, desc: long ? comment : "", known: true });
  }
  return out;
}

/** Columns: the target lamps plus lamp ids the scenes use that are not among them (marked unknown). */
export function columns(lamps: LampInfo[], set: SceneSet): LampInfo[] {
  const out = [...lamps];
  for (const s of set.scenes)
    for (const lamp of Object.keys(s.lamps))
      if (!out.some((l) => l.lamp === lamp)) out.push({ plan: "", block: "", lamp, entity: "", name: lamp, desc: "", known: false });
  return out;
}

/** The targets param as a list; null when it is no list of {plan, block}. */
export function parseTargetList(raw: unknown): { plan: string; block: string }[] | null {
  const v = typeof raw === "string" ? safeJson(raw) : raw;
  if (v === undefined || v === "") return [];
  if (!Array.isArray(v)) return null;
  const out: { plan: string; block: string }[] = [];
  for (const x of v) {
    if (!obj(x) || typeof x.plan !== "string" || typeof x.block !== "string") return null;
    out.push({ plan: x.plan, block: x.block });
  }
  return out;
}

// -- live: learned levels and the lamp's current state --------------------------------------------------------

/** Learned levels of the block's STATUS (JSON text or object): scene id -> lamp -> level. */
export function learnedOf(status: unknown): Record<string, Record<string, Level>> {
  const st = typeof status === "string" ? safeJson(status) : status;
  const raw = obj(st) && obj(st.learned) ? st.learned : {};
  const out: Record<string, Record<string, Level>> = {};
  for (const [sid, lamps] of Object.entries(raw)) {
    if (!obj(lamps)) continue;
    for (const [lamp, lev] of Object.entries(lamps)) if (obj(lev) && fin(lev.bri)) (out[sid] ??= {})[lamp] = lev as Level;
  }
  return out;
}

export function isLearned(learned: Record<string, Record<string, Level>>, id: number, lamp: string): boolean {
  return learned[String(id)]?.[lamp] !== undefined;
}

/** A short text of a level (``60 % · 2700 K``). */
/** The websocket message that drops learned levels of a running scene manager (all, one scene, one lamp or one lamp of a scene). */
export function clearLearnedMsg(plan: string, block: string, scene?: number, lamp?: string): Record<string, unknown> {
  return { type: "yaac/scene_mgr/clear_learned", plan, block, ...(scene !== undefined ? { scene } : {}), ...(lamp ? { lamp } : {}) };
}

export function levelText(e: Entry | undefined): string {
  if (!e) return "";
  if (isCurve(e)) return t("Curve, {n} points", { n: e.curve.length });
  if (isLanes(e)) return t("Curve, {n} points", { n: (e.lanes.bri?.length ?? 0) + (e.lanes.colour?.length ?? 0) });
  if (isShort(e)) return t("Curve, {n} points", { n: 2 });
  const base = `${Math.round(e.bri)} %`;
  if (e.ct !== undefined) return `${base} · ${Math.round(e.ct)} K`;
  if (e.hs !== undefined) return `${base} · ${Math.round(e.hs[0])}°/${Math.round(e.hs[1])} %`;
  if (e.rgb !== undefined) return `${base} · ${rgbHex(e.rgb)}`;
  return base;
}

export function rgbHex(rgb: readonly number[]): string {
  return "#" + rgb.map((c) => Math.round(clamp(c, 0, 255)).toString(16).padStart(2, "0")).join("");
}

/** Colour of the swatch of a level (CSS colour; ct as a warm to cold white, hs by hue), null without colour. */
export function swatch(e: Entry | undefined): string | null {
  if (!e) return null;
  const l = isCurve(e) ? ({ ...(e.curve[0] ?? { bri: 0 }) } as Level) : isLanes(e) ? ({ bri: 50, ...(e.lanes.colour?.[0] ?? {}) } as Level) : e;
  if (l.rgb) return rgbHex(l.rgb);
  if (l.hs) return `hsl(${Math.round(l.hs[0])} ${Math.round(l.hs[1])}% 50%)`;
  if (l.ct !== undefined) return ctColor(l.ct);
  return null;
}

/** Approximate sRGB of a colour temperature in K (Tanner Helland). */
export function ctColor(k: number): string {
  const x = clamp(k, 1000, 20000) / 100;
  const r = x <= 66 ? 255 : 329.7 * Math.pow(x - 60, -0.1332);
  const g = x <= 66 ? 99.47 * Math.log(x) - 161.12 : 288.12 * Math.pow(x - 60, -0.0755);
  const b = x >= 66 ? 255 : x <= 19 ? 0 : 138.52 * Math.log(x - 10) - 305.04;
  return rgbHex([r, g, b]);
}

/** The level a HA light entity shows now (``null`` when it is unavailable or the state is not usable), as a scene level. */
export function levelFromState(st: { state: string; attributes?: Record<string, unknown> } | undefined): Level | null {
  if (!st || st.state === "unavailable" || st.state === "unknown") return null;
  if (st.state === "off") return { bri: 0 };
  const a = st.attributes ?? {};
  const b = a.brightness;
  const lev: Level = { bri: fin(b) ? Math.max(1, Math.round((b / 255) * 100)) : 100 };
  const mode = a.color_mode;
  const ct = a.color_temp_kelvin;
  const hs = a.hs_color;
  const rgb = a.rgb_color;
  if (mode === "color_temp" && fin(ct)) lev.ct = Math.round(ct);
  else if ((mode === "hs" || mode === "xy") && Array.isArray(hs) && hs.length === 2 && hs.every(fin)) lev.hs = [Math.round(hs[0] * 10) / 10, Math.round(hs[1] * 10) / 10];
  else if (Array.isArray(rgb) && rgb.length === 3 && rgb.every(fin)) lev.rgb = [Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2])];
  else if (fin(ct)) lev.ct = Math.round(ct);
  return lev;
}

/** Put the state of a lamp into a cell (keeps the fade times of the cell). Time scenes take it as a flat curve. */
export function applyState(set: SceneSet, id: number, lamp: string, lev: Level): SceneSet {
  return update(set, id, (s) => {
    const cur = s.lamps[lamp];
    const fades: Partial<Level> = {};
    if (isLevel(cur)) {
      if (cur.up_s !== undefined) fades.up_s = cur.up_s;
      if (cur.down_s !== undefined) fades.down_s = cur.down_s;
      if (cur.yield === true) fades.yield = true;
    }
    if (s.kind === "time") {
      const p: CurvePoint = { t: 0, bri: lev.bri };
      if (lev.ct !== undefined) p.ct = lev.ct;
      else if (lev.hs !== undefined) p.hs = lev.hs;
      s.lamps[lamp] = { curve: [p, { ...p, t: 60 }] };
    } else {
      const n: Level = { bri: lev.bri };
      if (lev.ct !== undefined) n.ct = lev.ct;
      if (lev.hs !== undefined) n.hs = lev.hs;
      if (lev.rgb !== undefined) n.rgb = lev.rgb;
      s.lamps[lamp] = { ...n, ...fades };
    }
  });
}
