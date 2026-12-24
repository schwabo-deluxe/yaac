/**
 * Automation lanes of the scene window of LIGHT_SCENE_MGR (pure, no DOM): a lamp of a time scene as a brightness lane
 * and a colour lane with their own points over one shared time axis (lanes <-> stored entry, point editing, segment
 * shapes, evaluation, drawing paths and gradients), the other scenes of the manager that want the same lamp (ghosts,
 * who wins), the priority as "stronger / weaker", the house modes of an automatic scene and the view range of the
 * timeline (fit, zoom, pan, ticks). Builds on model/scenes.ts and model/scene-card.ts.
 */

import {
  T_RANGE,
  anchorOf,
  colourCss,
  colourOf,
  hsToRgb,
  type Anchor,
  type Colour,
  type PreviewLevel,
} from "./scene-card";
import {
  DEFAULT_PRIO,
  KEEP,
  MAX_CURVE_POINTS,
  SHAPES,
  SUNSET_EST,
  YIELD_PRIO,
  ctColor,
  hhmm,
  isCurve,
  isLanes,
  isLevel,
  resolvedT,
  setPrio,
  shortToCurve,
  type BriPoint,
  type ColPoint,
  type CurveEntry,
  type CurvePoint,
  type Entry,
  type Lanes,
  type LanesEntry,
  type Scene,
  type SceneSet,
  type Shape,
} from "./scenes";

export type LaneName = "bri" | "colour";
export const LANE_NAMES: readonly LaneName[] = ["bri", "colour"];
type AnyPoint = BriPoint | ColPoint;

const clone = <T>(v: T): T => structuredClone(v);
const fin = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const fmtHm = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** Minimum distance between two points of a lane (minutes). */
const GAP = 1;

// -- lanes <-> entry -----------------------------------------------------------------------------------------

const timeKey = (p: { t: number; at?: string }): string => (p.at !== undefined ? `@${p.at}` : `t${p.t}`);
const sameJson = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const shaped = (p: AnyPoint): boolean => p.shape !== undefined && p.shape !== "linear";

function fromCurve(curve: CurvePoint[]): Lanes {
  const out: Lanes = {};
  const time = (p: CurvePoint): { t: number; at?: string } => (p.at !== undefined ? { t: p.t, at: p.at } : { t: p.t });
  if (!curve.every((p) => p.bri === KEEP)) out.bri = curve.map((p) => ({ ...time(p), bri: p.bri }));
  const cols: ColPoint[] = [];
  for (const p of curve) {
    const c = p.bri === null ? null : colourOf(p);
    if (c) cols.push({ ...time(p), ...clone(c) });
  }
  // one colour on every point is one constant colour: a single stop
  const same = cols.length > 1 && cols.length === curve.filter((p) => p.bri !== null).length && cols.every((c) => sameJson(colourOf(c), colourOf(cols[0])));
  if (cols.length) out.colour = same && out.bri ? [cols[0]] : cols;
  return out;
}

/** The lanes of a time entry (curve, short form or lanes); null when it is none. */
export function lanesOf(e: Entry | undefined, anchor: Anchor = "clock"): Lanes | null {
  if (!e) return null;
  if (isLanes(e)) {
    const out: Lanes = {};
    if (Array.isArray(e.lanes.bri) && e.lanes.bri.length) out.bri = clone(e.lanes.bri);
    if (Array.isArray(e.lanes.colour) && e.lanes.colour.length) out.colour = clone(e.lanes.colour);
    return out;
  }
  if (isCurve(e)) return fromCurve(e.curve);
  const c = shortToCurve(e, anchor);
  return c ? fromCurve(c.curve) : null;
}

/**
 * The entry that stores lanes: the plain ``curve`` whenever it says the same (both lanes at the same times, or one
 * constant colour, no shapes), so entries stay readable by the matrix editor and keep what the block learned; else
 * ``lanes``.
 */
export function entryOfLanes(l: Lanes): CurveEntry | LanesEntry {
  const bri = l.bri ?? [];
  const col = l.colour ?? [];
  const time = (p: AnyPoint): CurvePoint => ({ t: p.t, ...(p.at !== undefined ? { at: p.at } : {}), bri: 0 });
  const colour = (p: ColPoint | undefined): Partial<CurvePoint> => clone(colourOf(p) ?? {});
  if (!bri.slice(0, -1).some(shaped) && !col.slice(0, -1).some(shaped)) {
    if (bri.length >= 2 && col.length === 0 && !bri.some((p) => p.bri === KEEP)) return { curve: bri.map((p) => ({ ...time(p), bri: p.bri })) };
    if (bri.length === 0 && col.length >= 2) return { curve: col.map((p) => ({ ...time(p), bri: KEEP, ...colour(p) })) };
    if (bri.length >= 2 && col.length >= 1) {
      const start = bri[0].bri === null;
      const keys = bri.map(timeKey);
      const colKeys = col.map(timeKey);
      // (one colour stop is a constant colour only while it has no clock pin: the curve form cannot keep one)
      const lone = col.length === 1 && col[0].at === undefined;
      const at = (i: number): ColPoint | undefined =>
        lone ? col[0] : col.length === 1 ? undefined : sameJson(colKeys, keys) ? col[i] : start && sameJson(colKeys, keys.slice(1)) ? col[i - 1] : undefined;
      if (at(bri.length - 1) !== undefined) return { curve: bri.map((p, i) => ({ ...time(p), bri: p.bri, ...(p.bri === null ? {} : colour(at(i))) })) };
    }
  }
  const strip = <P extends AnyPoint>(pts: P[]): P[] =>
    pts.map((p, i) => {
      const q = clone(p);
      if (!shaped(q) || i === pts.length - 1) delete q.shape;
      return q;
    });
  const lanes: Lanes = {};
  if (bri.length) lanes.bri = strip(bri);
  if (col.length) lanes.colour = strip(col);
  return { lanes };
}

/** True when the lanes are what the block accepts as an entry (one lane with two points, a colour for colour-only). */
export function lanesUsable(l: Lanes): boolean {
  const bri = l.bri ?? [];
  const col = l.colour ?? [];
  if (bri.length < 2 && col.length < 2) return false;
  if (bri[0]?.bri === null && (bri.length < 2 || bri[1].bri === KEEP)) return false;
  return col.length > 0 || (bri.length > 0 && !bri.some((p) => p.bri === KEEP));
}

/** Edit the lanes of a lamp in a time scene; the edit is dropped when it leaves no usable entry. */
export function editLanes(set: SceneSet, id: number, lamp: string, fn: (l: Lanes, anchor: Anchor) => void): SceneSet {
  const s = set.scenes.find((x) => x.id === id);
  if (!s || s.kind !== "time") return set;
  const anchor = anchorOf(s);
  const l = lanesOf(s.lamps[lamp], anchor);
  if (!l) return set;
  const before = JSON.stringify(l);
  fn(l, anchor);
  if (JSON.stringify(l) === before || !lanesUsable(l)) return set;
  const next = clone(set);
  next.scenes.find((x) => x.id === id)!.lamps[lamp] = entryOfLanes(l);
  return next;
}

/** The lanes of a lamp in a scene of the set (null: not in the scene, or no time entry). */
export function lanesIn(set: SceneSet, id: number, lamp: string): Lanes | null {
  const s = set.scenes.find((x) => x.id === id);
  return s && s.kind === "time" ? lanesOf(s.lamps[lamp], anchorOf(s)) : null;
}

// -- evaluation ----------------------------------------------------------------------------------------------

/** Position of a point on an axis. */
export type TOf = (p: { t: number; at?: string }) => number;
/** The axis of a scene with ``anchor`` (``offset`` shifts it onto another scene's axis). */
export const axisOf = (anchor: Anchor, offset = 0): TOf => (p) => resolvedT(p as CurvePoint, anchor) + offset;

/** Progress of a segment of ``shape`` at the linear progress ``f`` (as the block). */
export function shapeF(shape: Shape | undefined, f: number): number {
  if (shape === "ease_in") return f * f;
  if (shape === "ease_out") return 1 - (1 - f) * (1 - f);
  if (shape === "smooth") return f * f * (3 - 2 * f);
  return f;
}

function seg<P extends AnyPoint>(pts: P[], t: number, tOf: TOf): { a: P; b: P; f: number } {
  let i = -1;
  pts.forEach((p, j) => {
    if (tOf(p) <= t) i = j;
  });
  if (i < 0) return { a: pts[0], b: pts[0], f: 0 };
  if (i >= pts.length - 1) return { a: pts[pts.length - 1], b: pts[pts.length - 1], f: 0 };
  const a = pts[i];
  const b = pts[i + 1];
  if (a.shape === "hold") return { a, b, f: 0 };
  const span = tOf(b) - tOf(a);
  return { a, b, f: shapeF(a.shape, span > 0 ? clamp((t - tOf(a)) / span, 0, 1) : 1) };
}

const rgbOf = (c: Colour): [number, number, number] => {
  if ("rgb" in c) return c.rgb;
  if ("hs" in c) return hsToRgb(c.hs[0], c.hs[1]);
  const hex = ctColor(c.ct);
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
};

/** The colour ``f`` (0..1) of the way from ``a`` to ``b`` (as the block: white and hue blend directly, mixed modes as rgb). */
export function blendColour(a: Colour, b: Colour, f: number): Colour {
  if (f <= 0 || sameJson(a, b)) return clone(a);
  if (f >= 1) return clone(b);
  if ("ct" in a && "ct" in b) return { ct: Math.round(a.ct + (b.ct - a.ct) * f) };
  if ("hs" in a && "hs" in b) {
    const dh = ((b.hs[0] - a.hs[0] + 540) % 360) - 180;
    return { hs: [Math.round((((a.hs[0] + dh * f) % 360) + 360) % 360 * 10) / 10, Math.round((a.hs[1] + (b.hs[1] - a.hs[1]) * f) * 10) / 10] };
  }
  const ra = rgbOf(a);
  const rb = rgbOf(b);
  return { rgb: [0, 1, 2].map((k) => Math.round(ra[k] + (rb[k] - ra[k]) * f)) as [number, number, number] };
}

/** Brightness a point of the brightness lane is drawn at: its own; a start-from-current point at its successor's, a colour-only point at the one before. */
export function drawBriOf(pts: BriPoint[], i: number): number {
  const p = pts[i];
  if (typeof p?.bri === "number") return p.bri;
  const num = (q: BriPoint | undefined): number | null => (typeof q?.bri === "number" ? q.bri : null);
  const after = pts.slice(i + 1).map(num).find((v) => v !== null);
  if (p?.bri === KEEP) return [...pts.slice(0, i)].reverse().map(num).find((v) => v !== null) ?? after ?? 50;
  return after ?? 50;
}

/** The brightness of the lanes at ``t``: ``keep`` = the lamp keeps its own (no lane, or a colour-only segment). */
export function briAt(l: Lanes, t: number, tOf: TOf): { bri: number; keep: boolean } {
  const pts = l.bri ?? [];
  if (!pts.length) return { bri: 0, keep: true };
  const { a, b, f } = seg(pts, t, tOf);
  if (a.bri === KEEP || b.bri === KEEP) return { bri: drawBriOf(pts, pts.indexOf(a)), keep: true };
  const vb = drawBriOf(pts, pts.indexOf(b));
  const va = a.bri === null ? vb : (a.bri as number);
  return { bri: Math.round((va + (vb - va) * f) * 10) / 10, keep: false };
}

/** The colour of the lanes at ``t`` (null: no colour lane, the lamp keeps its colour). */
export function colourAt(l: Lanes, t: number, tOf: TOf): Colour | null {
  const pts = l.colour ?? [];
  if (!pts.length) return null;
  const { a, b, f } = seg(pts, t, tOf);
  const ca = colourOf(a);
  const cb = colourOf(b);
  return ca && cb ? blendColour(ca, cb, f) : (ca ?? cb);
}

/** What the lamp shows at ``t`` (the live preview); a colour-only moment takes ``keepBri`` as its brightness. */
export function levelAt(l: Lanes, t: number, tOf: TOf, keepBri = 50): PreviewLevel {
  const b = briAt(l, t, tOf);
  const lev: PreviewLevel = { bri: Math.round(b.keep ? keepBri : b.bri) };
  const c = colourAt(l, t, tOf);
  if (c && lev.bri > 0) Object.assign(lev, c);
  return lev;
}

/** First and last minute of the lanes on an axis (null without points). */
export function lanesSpan(l: Lanes, tOf: TOf): [number, number] | null {
  const ts = [...(l.bri ?? []), ...(l.colour ?? [])].map(tOf);
  return ts.length ? [Math.min(...ts), Math.max(...ts)] : null;
}

// -- drawing -------------------------------------------------------------------------------------------------

/** Pieces a curved segment is drawn with. */
const DRAW_STEPS = 12;

/** One segment of the brightness lane as an SVG path; ``soft`` = the lamp's own brightness (colour only / start from current). */
export interface BriSeg {
  d: string;
  soft: boolean;
}

/**
 * The brightness lane as SVG paths: the line before the first and after the last point (the lane holds its value over
 * the entry's span ``from``..``to``) and one path per segment with its shape.
 */
export function briSegments(pts: BriPoint[], tOf: TOf, X: (t: number) => number, Y: (bri: number) => number, from?: number, to?: number): BriSeg[] {
  if (!pts.length) return [];
  const out: BriSeg[] = [];
  const n = (v: number): string => v.toFixed(1);
  const first = tOf(pts[0]);
  const last = tOf(pts[pts.length - 1]);
  if (from !== undefined && from < first) out.push({ d: `M${n(X(from))} ${n(Y(drawBriOf(pts, 0)))}H${n(X(first))}`, soft: pts[0].bri === KEEP });
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const xa = X(tOf(a));
    const xb = X(tOf(b));
    const ya = drawBriOf(pts, i);
    const yb = drawBriOf(pts, i + 1);
    const soft = typeof a.bri !== "number" || b.bri === KEEP;
    let d = `M${n(xa)} ${n(Y(ya))}`;
    if (a.shape === "hold") d += `H${n(xb)}V${n(Y(yb))}`;
    else if (!shaped(a)) d += `L${n(xb)} ${n(Y(yb))}`;
    else for (let k = 1; k <= DRAW_STEPS; k++) d += `L${n(xa + ((xb - xa) * k) / DRAW_STEPS)} ${n(Y(ya + (yb - ya) * shapeF(a.shape, k / DRAW_STEPS)))}`;
    out.push({ d, soft });
  }
  if (to !== undefined && to > last) out.push({ d: `M${n(X(last))} ${n(Y(drawBriOf(pts, pts.length - 1)))}H${n(X(to))}`, soft: pts[pts.length - 1].bri === KEEP });
  return out;
}

/** The area under the brightness lane (closed path down to ``Y(0)``) between ``from`` and ``to``. */
export function briArea(pts: BriPoint[], tOf: TOf, X: (t: number) => number, Y: (bri: number) => number, from: number, to: number): string {
  const segs = briSegments(pts, tOf, X, Y, from, to);
  if (!segs.length) return "";
  const body = segs.map((s, i) => (i ? s.d.replace(/^M[^LHV]*/, "") : s.d)).join("");
  const lo = Math.min(from, tOf(pts[0]));
  const hi = Math.max(to, tOf(pts[pts.length - 1]));
  return `${body}L${X(hi).toFixed(1)} ${Y(0).toFixed(1)}L${X(lo).toFixed(1)} ${Y(0).toFixed(1)}Z`;
}

/** A stop of the colour lane's gradient: ``offset`` 0..1 between ``from`` and ``to``. */
export interface GradStop {
  offset: number;
  css: string;
}

/** The colour lane between ``from`` and ``to`` as gradient stops (blends sampled, a hold as a hard edge). */
export function colourStops(pts: ColPoint[], tOf: TOf, from: number, to: number): GradStop[] {
  if (!pts.length || !(to > from)) return [];
  const l: Lanes = { colour: pts };
  const out: GradStop[] = [];
  const put = (t: number, c: Colour | null): void => {
    if (t >= from && t <= to) out.push({ offset: Math.round(((t - from) / (to - from)) * 10000) / 10000, css: colourCss(c, ctColor) });
  };
  put(from, colourAt(l, from, tOf));
  pts.forEach((p, i) => {
    const ta = tOf(p);
    put(ta, colourOf(p));
    const b = pts[i + 1];
    if (!b) return;
    const tb = tOf(b);
    if (p.shape === "hold") put(tb, colourOf(p));
    else for (let k = 1; k < 6; k++) put(ta + ((tb - ta) * k) / 6, colourAt(l, ta + ((tb - ta) * k) / 6, tOf));
  });
  put(to, colourAt(l, to, tOf));
  return out;
}

// -- editing -------------------------------------------------------------------------------------------------

const laneOf = (l: Lanes, lane: LaneName): AnyPoint[] => (lane === "bri" ? (l.bri ??= []) : (l.colour ??= []));

const tidy = (l: Lanes): void => {
  if (l.bri && !l.bri.length) delete l.bri;
  if (l.colour && !l.colour.length) delete l.colour;
};

/**
 * Add a point to a lane at minute ``tt``: the brightness ``bri`` (else what the lane has there), the colour the lane
 * has there (2700 K on an empty lane). Null: no room (20 points, or a point is at that minute).
 */
export function addLanePoint(set: SceneSet, id: number, lamp: string, lane: LaneName, tt: number, bri?: number): { set: SceneSet; index: number } | null {
  let index = -1;
  const next = editLanes(set, id, lamp, (l, anchor) => {
    const tOf = axisOf(anchor);
    const pts = laneOf(l, lane);
    const [lo, hi] = T_RANGE[anchor];
    const at = Math.round(clamp(tt, lo, hi));
    if (pts.length >= MAX_CURVE_POINTS || pts.some((q) => tOf(q) === at)) return tidy(l);
    const k = pts.filter((q) => tOf(q) < at).length;
    if (lane === "bri") {
      const cur = pts.length ? briAt(l, at, tOf).bri : 60;
      (pts as BriPoint[]).splice(k, 0, { t: at, bri: Math.round(clamp(bri ?? cur, 0, 100)) });
      // (a point in front of a start-from-current point takes its place as the first)
      const moved = pts[1] as BriPoint | undefined;
      if (k === 0 && moved && moved.bri === null) moved.bri = drawBriOf(pts as BriPoint[], 1);
    } else {
      (pts as ColPoint[]).splice(k, 0, { t: at, ...clone(colourAt(l, at, tOf) ?? { ct: 2700 }) });
    }
    index = k;
  });
  return index < 0 || next === set ? null : { set: next, index };
}

/** Minutes a point appended by a button lies after the last one of its lane. */
export const APPEND_STEP = 30;

/**
 * Add a point after the last point of a lane (``APPEND_STEP`` minutes later, at the end of the axis at the latest),
 * with the value the lane has there (``bri`` overrides the brightness). Null: no room.
 */
export function appendLanePoint(set: SceneSet, id: number, lamp: string, lane: LaneName, bri?: number, step = APPEND_STEP): { set: SceneSet; index: number } | null {
  const s = set.scenes.find((x) => x.id === id);
  const l = s && s.kind === "time" ? lanesOf(s.lamps[lamp], anchorOf(s)) : null;
  if (!s || !l) return null;
  const anchor = anchorOf(s);
  const tOf = axisOf(anchor);
  const pts = laneOf(l, lane);
  if (!pts.length) return null;
  const last = Math.max(...pts.map((q) => tOf(q)));
  const at = Math.min(T_RANGE[anchor][1], Math.round(last) + step);
  return at > last ? addLanePoint(set, id, lamp, lane, at, bri) : null;
}

/** Put a point at minute ``tt`` of the axis; a clock pin follows with its clock time. */
function setPointT(p: AnyPoint, tt: number, anchor: Anchor): void {
  p.t = Math.round(tt);
  if (p.at !== undefined && anchor === "sunset") {
    const m = clamp(p.t + SUNSET_EST, 0, 1439);
    p.at = fmtHm(m);
    p.t = m - SUNSET_EST;
  } else if (p.at !== undefined && anchor === "clock") {
    if (p.t < 1440) p.at = fmtHm(p.t);
    else delete p.at;
  } else if (p.at !== undefined) delete p.at;
}

/** How a typed time for a point turned out: placed in its gap, placed after re-sorting, a point is already there, off the axis. */
export type PlaceStatus = "ok" | "reordered" | "taken" | "range";

/**
 * Put point ``i`` of a lane at minute ``want``. Inside its gap it just moves; past a neighbour it is placed there and the
 * lane is re-sorted (``reordered``, the new place is ``index``); a minute that already holds a point (``taken``) or lies
 * off the axis (``range``) changes nothing.
 */
export function placePointTime(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number, want: number): { set: SceneSet; status: PlaceStatus; index: number } {
  const s = set.scenes.find((x) => x.id === id);
  const l = s && s.kind === "time" ? lanesOf(s.lamps[lamp], anchorOf(s)) : null;
  const pts = l ? laneOf(l, lane) : [];
  if (!s || !l || !pts[i] || !fin(want)) return { set, status: "range", index: i };
  const anchor = anchorOf(s);
  const tOf = axisOf(anchor);
  const [lo, hi] = T_RANGE[anchor];
  const at = Math.round(want);
  if (at < lo || at > hi) return { set, status: "range", index: i };
  if (pts.some((q, j) => j !== i && Math.round(tOf(q)) === at)) return { set, status: "taken", index: i };
  const prev = pts[i - 1] ? tOf(pts[i - 1]) : -Infinity;
  const nxt = pts[i + 1] ? tOf(pts[i + 1]) : Infinity;
  if (at > prev && at < nxt) return { set: moveLanePoint(set, id, lamp, lane, i, at), status: "ok", index: i };
  let index = i;
  const next = editLanes(set, id, lamp, (ls, anc) => {
    const arr = laneOf(ls, lane);
    const [p] = arr.splice(i, 1);
    setPointT(p, at, anc);
    index = arr.filter((q) => tOf(q) < at).length;
    arr.splice(index, 0, p);
    // (a start-from-current point is only valid as the first one)
    arr.forEach((q, k) => {
      if (k > 0 && (q as BriPoint).bri === null) (q as BriPoint).bri = drawBriOf(arr as BriPoint[], k);
    });
  });
  return next === set ? { set, status: "range", index: i } : { set: next, status: "reordered", index };
}

/** Index of the point on the other lane that sits at the same time as point ``i`` of ``lane`` (null when there is none). */
export function linkedIndex(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number): number | null {
  const s = set.scenes.find((x) => x.id === id);
  const l = s && s.kind === "time" ? lanesOf(s.lamps[lamp], anchorOf(s)) : null;
  if (!s || !l) return null;
  const tOf = axisOf(anchorOf(s));
  const p = (lane === "bri" ? l.bri : l.colour)?.[i];
  if (!p) return null;
  const at = Math.round(tOf(p));
  const j = ((lane === "bri" ? l.colour : l.bri) ?? []).findIndex((q) => Math.round(tOf(q)) === at);
  return j < 0 ? null : j;
}

/** The other lane of ``lane``. */
export const otherLane = (lane: LaneName): LaneName => (lane === "bri" ? "colour" : "bri");

/** Like ``placePointTime``, and the linked point on the other lane (``link``, from ``linkedIndex``) goes to the same minute. */
export function placePointTimeLinked(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number, want: number, link: number | null): { set: SceneSet; status: PlaceStatus; index: number } {
  const r = placePointTime(set, id, lamp, lane, i, want);
  if (link === null || (r.status !== "ok" && r.status !== "reordered")) return r;
  const o = placePointTime(r.set, id, lamp, otherLane(lane), link, want);
  return o.status === "ok" || o.status === "reordered" ? { ...r, set: o.set } : r;
}

/** Like ``moveLanePoint``, and the linked point of the other lane (``link``) follows the time. */
export function moveLanePointLinked(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number, tt: number | null, bri: number | null, link: number | null): SceneSet {
  const moved = moveLanePoint(set, id, lamp, lane, i, tt, bri);
  if (link === null || tt === null) return moved;
  const s = moved.scenes.find((x) => x.id === id);
  const l = s && s.kind === "time" ? lanesOf(s.lamps[lamp], anchorOf(s)) : null;
  const p = l ? (lane === "bri" ? l.bri : l.colour)?.[i] : undefined;
  if (!s || !p) return moved;
  return moveLanePoint(moved, id, lamp, otherLane(lane), link, axisOf(anchorOf(s))(p));
}

/** Snap a dragged brightness to 1 % (``coarse``: 5 %). */
export const snapBri = (v: number, coarse = false): number => clamp(coarse ? Math.round(v / 5) * 5 : Math.round(v), 0, 100);

/** Snap a dragged time to 5 minutes (``free``: to the minute). */
export const snapTime = (tt: number, free = false): number => snap(tt, free ? 1 : 5);

/** The overlap of two spans (null when they do not share a minute). */
export function overlapRange(a: Range, b: Range): Range | null {
  const lo = Math.max(a[0], b[0]);
  const hi = Math.min(a[1], b[1]);
  return lo < hi ? [lo, hi] : null;
}

/** Readable length of a number of minutes: "45 min", "4 h", "1 h 30 min". */
export function durationText(min: number): string {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}

/**
 * Where a pointer at (``x``, ``y``) hits a lane: the brightness line (within ``tol`` px, also where it jumps) or the
 * colour bar (``bar`` = its top and height). ``X``/``Y`` are the lane's scales; ``unX`` maps a pixel back to a minute.
 */
export function laneHit(
  lanes: Lanes,
  lane: LaneName,
  tOf: TOf,
  geo: { X: (t: number) => number; unX: (px: number) => number; Y: (bri: number) => number; bar: [number, number] },
  x: number,
  y: number,
  tol = 8,
): boolean {
  const span = lanesSpan(lanes, tOf);
  if (!span || x < geo.X(span[0]) - 1 || x > geo.X(span[1]) + 1) return false;
  if (lane === "colour") return (lanes.colour?.length ?? 0) > 0 && y >= geo.bar[0] - 2 && y <= geo.bar[0] + geo.bar[1] + 2;
  if (!lanes.bri?.length) return false;
  for (let dx = -tol; dx <= tol; dx += tol / 2) {
    const tt = geo.unX(x + dx);
    if (tt < span[0] || tt > span[1]) continue;
    if (Math.abs(geo.Y(briAt(lanes, tt, tOf).bri) - y) <= tol) return true;
  }
  return false;
}

/** A view that also holds ``span``: the view itself while it does (no jump), else widened just enough (plus a margin). */
export function extendRange(r: Range, span: Range | null, anchor: Anchor): Range {
  if (!span) return r;
  const pad = 20;
  const a = span[0] < r[0] ? span[0] - pad : r[0];
  const b = span[1] > r[1] ? span[1] + pad : r[1];
  return a === r[0] && b === r[1] ? r : within([a, b], anchor);
}

/** What the segment after point ``i`` of a lane does, for a sentence: its kind, the values and its length in minutes. */
export function transitionOf(lanes: Lanes, lane: LaneName, i: number, tOf: TOf): { kind: "glide" | "step"; shape: Shape; from: number | null; to: number | null; minutes: number } | null {
  const pts = (lane === "bri" ? lanes.bri : lanes.colour) ?? [];
  const a = pts[i];
  const b = pts[i + 1];
  if (!a || !b) return null;
  const shape = a.shape ?? "linear";
  const num = (idx: number): number | null => (lane === "bri" ? Math.round(drawBriOf(lanes.bri ?? [], idx)) : null);
  return { kind: shape === "hold" ? "step" : "glide", shape, from: num(i), to: num(i + 1), minutes: Math.round(tOf(b) - tOf(a)) };
}

/**
 * Move point ``i`` of a lane to minute ``tt`` (null keeps it; it stays between its neighbours and on the axis) and,
 * in the brightness lane, to ``bri`` (null keeps it). A clock point follows the drag with its clock time.
 */
export function moveLanePoint(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number, tt: number | null, bri: number | null = null): SceneSet {
  return editLanes(set, id, lamp, (l, anchor) => {
    const pts = laneOf(l, lane);
    const p = pts[i];
    if (!p) return tidy(l);
    const tOf = axisOf(anchor);
    const [lo, hi] = T_RANGE[anchor];
    if (tt !== null && fin(tt)) {
      const prev = pts[i - 1] ? tOf(pts[i - 1]) : lo - GAP;
      const nxt = pts[i + 1] ? tOf(pts[i + 1]) : hi + GAP;
      setPointT(p, clamp(tt, Math.max(lo, prev + GAP), Math.min(hi, nxt - GAP)), anchor);
    }
    if (lane === "bri" && bri !== null && fin(bri) && typeof (p as BriPoint).bri === "number") (p as BriPoint).bri = Math.round(clamp(bri, 0, 100));
  });
}

/** Remove point ``i`` of a lane (the last point of a lane removes the lane); no change when the lamp would have no curve left. */
export function removeLanePoint(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number): SceneSet {
  return editLanes(set, id, lamp, (l) => {
    const pts = laneOf(l, lane);
    if (!pts[i]) return tidy(l);
    pts.splice(i, 1);
    const first = l.bri?.[0];
    if (first && first.bri === null && (l.bri!.length < 2 || l.bri![1].bri === KEEP)) first.bri = drawBriOf(l.bri!, 0);
    tidy(l);
    if (!l.colour) for (const [k, p] of (l.bri ?? []).entries()) if (p.bri === KEEP) p.bri = drawBriOf(l.bri!, k);
  });
}

/** Shape of the segment from point ``i`` to the next point of its lane. */
export function setLaneShape(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number, shape: Shape): SceneSet {
  return editLanes(set, id, lamp, (l) => {
    const pts = laneOf(l, lane);
    const p = pts[i];
    if (!p || i >= pts.length - 1 || !(SHAPES as readonly string[]).includes(shape)) return tidy(l);
    if (shape === "linear") delete p.shape;
    else p.shape = shape;
  });
}

/** Colour of point ``i`` of the colour lane. */
export function setLaneColour(set: SceneSet, id: number, lamp: string, i: number, colour: Colour): SceneSet {
  return editLanes(set, id, lamp, (l) => {
    const p = l.colour?.[i];
    if (!p) return;
    delete p.ct;
    delete p.hs;
    delete p.rgb;
    Object.assign(p, clone(colour));
  });
}

/**
 * What point ``i`` of the brightness lane is: a number, ``"keep"`` (colour only: the lamp keeps its brightness; needs
 * a colour, so a missing colour lane starts at 2700 K) or null (first point: start from what the lamp shows).
 */
export function setLaneBri(set: SceneSet, id: number, lamp: string, i: number, bri: number | "keep" | null): SceneSet {
  return editLanes(set, id, lamp, (l) => {
    const pts = l.bri ?? [];
    const p = pts[i];
    if (!p) return;
    if (bri === null) {
      if (i === 0 && pts.length >= 2 && pts[1].bri !== KEEP) p.bri = null;
    } else if (bri === KEEP) {
      if (i === 1 && pts[0].bri === null) return;
      p.bri = KEEP;
      if (!l.colour?.length) l.colour = [{ t: pts[0].t, ct: 2700 }];
    } else if (fin(bri)) p.bri = Math.round(clamp(bri, 0, 100));
  });
}

/** The brightness of a point when it becomes a number again (after colour only / start from current). */
export function laneBriDefault(set: SceneSet, id: number, lamp: string, i: number): number {
  const pts = lanesIn(set, id, lamp)?.bri ?? [];
  return Math.round(drawBriOf(pts, i));
}

/** The clock time (``HH:MM``) a point at minute ``pos`` of the axis has now: what pinning it to the clock keeps. */
export function clockTextOf(pos: number, anchor: Anchor): string {
  const m = anchor === "sunset" ? pos + SUNSET_EST : pos;
  return fmtHm(Math.round(clamp(((m % 1440) + 1440) % 1440, 0, 1439)));
}

/**
 * Pin point ``i`` to a clock time (``HH:MM``; null removes the pin). Not on the trigger axis. The point stays between
 * its neighbours: a time that would jump over one is moved to the nearest free minute (and the pin follows).
 */
export function setLaneClock(set: SceneSet, id: number, lamp: string, lane: LaneName, i: number, at: string | null): SceneSet {
  return editLanes(set, id, lamp, (l, anchor) => {
    const pts = laneOf(l, lane);
    const p = pts[i];
    if (!p || anchor === "trigger") return tidy(l);
    const tOf = axisOf(anchor);
    if (at === null) {
      if (p.at !== undefined) p.t = Math.round(tOf(p));
      delete p.at;
      return;
    }
    const m = hhmm(at);
    if (m === null) return;
    const want = anchor === "clock" ? m : m - SUNSET_EST;
    const lo = pts[i - 1] ? tOf(pts[i - 1]) + GAP : -Infinity;
    const hi = pts[i + 1] ? tOf(pts[i + 1]) - GAP : Infinity;
    if (lo > hi) return;
    const t = Math.round(clamp(want, lo, hi));
    p.t = t;
    p.at = t === want ? fmtHm(m) : fmtHm(clamp(anchor === "clock" ? t : t + SUNSET_EST, 0, 1439));
  });
}

/**
 * Switch a lane on or off. Brightness off = colour only (the lamp keeps its brightness; the colour lane then needs
 * two points); colour off = the lamp keeps its colour. On: a flat lane over the span of the other one.
 */
export function setLaneOn(set: SceneSet, id: number, lamp: string, lane: LaneName, on: boolean): SceneSet {
  return editLanes(set, id, lamp, (l, anchor) => {
    const span = lanesSpan(l, axisOf(anchor));
    if (!span) return;
    const [a, b] = [Math.round(span[0]), Math.round(Math.max(span[1], span[0] + GAP))];
    if (lane === "bri" && !on) {
      const col = l.colour ?? [];
      if (col.length < 2) {
        const c: Colour = colourOf(col[0]) ?? { ct: 2700 };
        l.colour = [{ t: a, ...clone(c) }, { t: b, ...clone(c) }];
      }
      delete l.bri;
    } else if (lane === "bri") {
      if (!l.bri?.length) l.bri = [{ t: a, bri: 60 }, { t: b, bri: 60 }];
    } else if (!on) {
      if ((l.bri?.length ?? 0) < 2) return;
      l.bri!.forEach((p, k) => {
        if (p.bri === KEEP) p.bri = drawBriOf(l.bri!, k);
      });
      delete l.colour;
    } else if (!l.colour?.length) l.colour = [{ t: a, ct: 2700 }];
  });
}

/** Default span of a new lamp on an axis: the evening by the clock, around the sunset, the first hour after a start. */
export const DEFAULT_SPAN: Record<Anchor, [number, number]> = { clock: [1080, 1380], sunset: [-30, 180], trigger: [0, 60] };

/** First and last minute of all lamps of a time scene (null without curves). */
export function sceneSpan(s: Scene): [number, number] | null {
  const anchor = anchorOf(s);
  const spans = Object.values(s.lamps)
    .map((e) => lanesOf(e, anchor))
    .map((l) => (l ? lanesSpan(l, axisOf(anchor)) : null))
    .filter((x): x is [number, number] => x !== null);
  return spans.length ? [Math.min(...spans.map((x) => x[0])), Math.max(...spans.map((x) => x[1]))] : null;
}

/** Put a lamp into a time scene: a brightness lane that dims over the scene's span and one warm white. */
export function addLaneLamp(set: SceneSet, id: number, lamp: string): SceneSet {
  const s = set.scenes.find((x) => x.id === id);
  if (!s || s.kind !== "time" || lanesOf(s.lamps[lamp], anchorOf(s))) return set;
  const [a, b] = sceneSpan(s) ?? DEFAULT_SPAN[anchorOf(s)];
  const next = clone(set);
  next.scenes.find((x) => x.id === id)!.lamps[lamp] = entryOfLanes({
    bri: [{ t: Math.round(a), bri: 60 }, { t: Math.round(Math.max(b, a + 30)), bri: 10 }],
    colour: [{ t: Math.round(a), ct: 2700 }],
  });
  return next;
}

/** Take a lamp out of a scene. */
export function removeLamp(set: SceneSet, id: number, lamp: string): SceneSet {
  const next = clone(set);
  const s = next.scenes.find((x) => x.id === id);
  if (!s || !(lamp in s.lamps)) return set;
  delete s.lamps[lamp];
  return next;
}

function fixRising(pts: AnyPoint[], lo: number, hi: number): void {
  pts.forEach((p, i) => {
    p.t = clamp(p.t, lo, hi);
    if (i > 0 && p.t <= pts[i - 1].t) p.t = pts[i - 1].t + GAP;
  });
  for (let i = pts.length - 1; i >= 0; i--) {
    const top = i === pts.length - 1 ? hi : pts[i + 1].t - GAP;
    if (pts[i].t > top) pts[i].t = top;
  }
}

/**
 * Switch the time axis of a scene (all its lamps, curves and lanes). Clock times stay clock times between the clock and
 * the sunset axis: a point at 30 min after sunset becomes 18:30 (``sunset`` = minutes of today's sunset, default the estimate ``SUNSET_EST``) and back; a pinned
 * clock point keeps its time. A trigger axis takes no clock points and starts at 0. The points are clamped into the new
 * range and kept rising.
 */
export function setLanesAnchor(set: SceneSet, id: number, anchor: Anchor, sunset = SUNSET_EST): SceneSet {
  const cur = set.scenes.find((x) => x.id === id);
  if (!cur || cur.kind !== "time" || anchorOf(cur) === anchor) return set;
  const old = anchorOf(cur);
  const next = clone(set);
  const s = next.scenes.find((x) => x.id === id)!;
  if (anchor === "clock") delete s.anchor;
  else s.anchor = anchor;
  if (anchor !== "trigger") delete (s as { window?: unknown }).window;
  const [lo, hi] = T_RANGE[anchor];
  for (const [lamp, e] of Object.entries(s.lamps)) {
    const l = lanesOf(e, old);
    if (!l) continue;
    const all = [...(l.bri ?? []), ...(l.colour ?? [])];
    for (const p of all) {
      const m = p.at === undefined ? null : hhmm(p.at);
      if (m !== null && anchor === "clock") p.t = m;
      else if (m !== null && anchor === "sunset") p.t = m - sunset;
      else if (m !== null) p.t = resolvedT(p as CurvePoint, old);
      // (a point that is not pinned keeps its time of the day: sunset estimate added / taken off)
      else if (old === "sunset" && anchor === "clock") p.t += sunset;
      else if (old === "clock" && anchor === "sunset") p.t -= sunset;
      if (anchor !== "sunset") delete p.at;
    }
    if (anchor === "trigger" && all.length) {
      const lowest = Math.min(...all.map((p) => p.t));
      if (lowest < 0) for (const p of all) p.t -= lowest;
    }
    for (const pts of [l.bri, l.colour]) if (pts) fixRising(pts, lo, hi);
    s.lamps[lamp] = entryOfLanes(l);
  }
  return next;
}

// -- other scenes on the same lamp ---------------------------------------------------------------------------

/** Priority of a scene (its own, else the default of its kind). */
export const prioOf = (s: Scene): number => (fin(s.prio) ? s.prio : (DEFAULT_PRIO[s.kind] ?? 0));

/** Priority of the claim a scene sends for a lamp (an entry that automation may override is capped). */
export function lampPrio(s: Scene, lamp: string): number {
  const e = s.lamps[lamp];
  return s.kind === "manual" && isLevel(e) && e.yield === true ? Math.min(prioOf(s), YIELD_PRIO) : prioOf(s);
}

/** How this scene stands against another one: it wins, loses, or they tie (the one that started last wins). */
export type Relation = "wins" | "loses" | "tie";

const relate = (mine: number, theirs: number): Relation => (mine > theirs ? "wins" : mine < theirs ? "loses" : "tie");

export interface Rival {
  scene: Scene;
  relation: Relation;
  /** This scene's claim on the lamp is weakened ("Automation may override"), so the relation differs from the scene-level ranking. */
  capped: boolean;
}

/** How many rivals of each relation (for the one-chip summary of a lamp). */
export function rivalCounts(list: Rival[]): Record<Relation, number> {
  const out: Record<Relation, number> = { wins: 0, loses: 0, tie: 0 };
  for (const r of list) out[r.relation]++;
  return out;
}

/** The other scenes of the manager that want ``lamp`` too, the strongest first. */
export function rivals(set: SceneSet, id: number, lamp: string): Rival[] {
  const me = set.scenes.find((s) => s.id === id);
  if (!me || me.kind === "base") return [];
  return set.scenes
    .filter((s) => s.id !== id && s.kind !== "base" && lamp in s.lamps)
    .map((s) => ({ scene: s, relation: relate(lampPrio(me, lamp), lampPrio(s, lamp)), capped: relate(prioOf(me), prioOf(s)) !== relate(lampPrio(me, lamp), lampPrio(s, lamp)) }))
    .sort((a, b) => lampPrio(b.scene, lamp) - lampPrio(a.scene, lamp));
}

/** The other scenes that share at least one lamp with this one, by scene priority: who it wins over, loses to, ties with. */
export function standing(set: SceneSet, id: number): Record<Relation, Scene[]> {
  const out: Record<Relation, Scene[]> = { wins: [], loses: [], tie: [] };
  const me = set.scenes.find((s) => s.id === id);
  if (!me || me.kind === "base") return out;
  for (const s of set.scenes) {
    if (s.id === id || s.kind === "base" || !Object.keys(s.lamps).some((lamp) => lamp in me.lamps)) continue;
    out[relate(prioOf(me), prioOf(s))].push(s);
  }
  return out;
}

const others = (set: SceneSet, id: number): number[] => set.scenes.filter((s) => s.id !== id && s.kind !== "base").map(prioOf);

/** The priority one step stronger (above the next stronger scene) or weaker (below the next weaker one); null when there is none. */
export function prioStep(set: SceneSet, id: number, dir: 1 | -1): number | null {
  const me = set.scenes.find((s) => s.id === id);
  if (!me || me.kind === "base") return null;
  const mine = prioOf(me);
  const side = others(set, id).filter((p) => (dir > 0 ? p >= mine : p <= mine));
  if (!side.length) return null;
  const target = dir > 0 ? Math.min(...side) + 1 : Math.max(...side) - 1;
  return target < 1 ? null : target;
}

/** Make a scene one step stronger or weaker (see ``prioStep``). */
export function stepPrio(set: SceneSet, id: number, dir: 1 | -1): SceneSet {
  const p = prioStep(set, id, dir);
  return p === null ? set : setPrio(set, id, p);
}

/** Another time scene's lanes for the same lamp, shifted onto this scene's axis. */
export interface Ghost {
  scene: Scene;
  lanes: Lanes;
  tOf: TOf;
  span: [number, number];
  relation: Relation;
  /** Where this lamp's own lanes and the ghost really share minutes (null: they never overlap, nothing to win or lose). */
  overlap: Range | null;
  /** The position is an estimate (clock <-> sunset by an assumed sunset at 18:00). */
  approx: boolean;
}

/**
 * The other time scenes of the manager with ``lamp``, drawn over this scene's axis. Clock and sunset scenes are mapped
 * onto each other with the sunset estimate; a scene started by a trigger has no place on another axis.
 */
export function ghosts(set: SceneSet, id: number, lamp: string): Ghost[] {
  const me = set.scenes.find((s) => s.id === id);
  if (!me || me.kind !== "time") return [];
  const mine = anchorOf(me);
  const out: Ghost[] = [];
  const own = lanesOf(me.lamps[lamp], mine);
  const ownSpan = own ? lanesSpan(own, axisOf(mine)) : null;
  for (const r of rivals(set, id, lamp)) {
    const s = r.scene;
    if (s.kind !== "time") continue;
    const theirs = anchorOf(s);
    if (mine !== theirs && (mine === "trigger" || theirs === "trigger")) continue;
    const lanes = lanesOf(s.lamps[lamp], theirs);
    if (!lanes) continue;
    const offset = mine === theirs ? 0 : mine === "clock" ? SUNSET_EST : -SUNSET_EST;
    const tOf = axisOf(theirs, offset);
    const span = lanesSpan(lanes, tOf);
    if (span) out.push({ scene: s, lanes, tOf, span, overlap: ownSpan ? overlapRange(ownSpan, span) : null, relation: r.relation, approx: mine !== theirs || mine === "trigger" });
  }
  return out;
}

// -- house modes of an automatic scene -----------------------------------------------------------------------

/** The house modes in which ``id`` is the automatic scene. */
export const modesOf = (set: SceneSet, id: number): string[] => Object.keys(set.auto_scene).filter((m) => set.auto_scene[m] === id);

/** Use (or stop using) an automatic scene in a house mode; a mode has one scene, so it is taken from the scene that had it. */
export function setMode(set: SceneSet, id: number, mode: string, on: boolean): SceneSet {
  const s = set.scenes.find((x) => x.id === id);
  if (!s || s.kind !== "auto") return set;
  if (!on && set.auto_scene[mode] !== id) return set;
  const next = clone(set);
  next.auto_scene[mode] = on ? id : 0;
  return next;
}

// -- timeline view -------------------------------------------------------------------------------------------

export type Range = [number, number];
/** Shortest span the timeline zooms to (minutes). */
export const MIN_VIEW = 20;

const limits = (anchor: Anchor): Range => [T_RANGE[anchor][0] - 60, T_RANGE[anchor][1] + 60];

function within(r: Range, anchor: Anchor): Range {
  const [lo, hi] = limits(anchor);
  const span = clamp(r[1] - r[0], MIN_VIEW, hi - lo);
  const a = clamp(r[0], lo, hi - span);
  return [a, a + span];
}

/** The view that shows the whole scene with some margin (the default span of the axis when it has no curve). */
export function fitRange(s: Scene, extra: Range[] = []): Range {
  const anchor = anchorOf(s);
  const spans = [sceneSpan(s) ?? DEFAULT_SPAN[anchor], ...extra];
  const a = Math.min(...spans.map((x) => x[0]));
  const b = Math.max(...spans.map((x) => x[1]));
  const pad = Math.max(20, (b - a) * 0.08);
  return within([a - pad, Math.max(b + pad, a - pad + 60)], anchor);
}

/** Zoom by ``factor`` (< 1 = in) around minute ``centre``. */
export function zoomRange(r: Range, factor: number, centre: number, anchor: Anchor): Range {
  const c = clamp(centre, r[0], r[1]);
  const [lo, hi] = limits(anchor);
  const span = clamp((r[1] - r[0]) * factor, MIN_VIEW, hi - lo);
  const f = (c - r[0]) / (r[1] - r[0] || 1);
  return within([c - span * f, c - span * f + span], anchor);
}

/** Move the view by ``dt`` minutes. */
export const panRange = (r: Range, dt: number, anchor: Anchor): Range => within([r[0] + dt, r[1] + dt], anchor);

const TICK_STEPS = [5, 10, 15, 30, 60, 120, 180, 360, 720];

/** Minutes of the axis ticks: the finest step that gives at most ``max`` ticks. */
export function ticks(r: Range, max = 10): number[] {
  const step = TICK_STEPS.find((s) => (r[1] - r[0]) / s <= max) ?? 1440;
  const out: number[] = [];
  for (let v = Math.ceil(r[0] / step) * step; v <= r[1]; v += step) out.push(v || 0);
  return out;
}

/** Snap a minute to ``step`` minutes. */
export const snap = (t: number, step = 5): number => Math.round(t / step) * step;

/** Where a new point goes when it is added by a button: the middle of the widest gap of the lane (of the span without points). */
export function gapMiddle(pts: AnyPoint[], tOf: TOf, span: Range): number {
  if (pts.length < 2) {
    const mid = (span[0] + span[1]) / 2;
    return pts.length && Math.round(tOf(pts[0])) === Math.round(mid) ? span[1] : mid;
  }
  let best = 0;
  for (let i = 1; i < pts.length - 1; i++) if (tOf(pts[i + 1]) - tOf(pts[i]) > tOf(pts[best + 1]) - tOf(pts[best])) best = i;
  return (tOf(pts[best]) + tOf(pts[best + 1])) / 2;
}

/** Clock <-> sunset switch of an axis: the points are converted by the sunset estimate (the editor says so in a toast). */
export const convertsTimes = (from: Anchor, to: Anchor): boolean => from !== to && from !== "trigger" && to !== "trigger";

/**
 * The labels of a row of ticks that fit: ``items`` are in order (``x`` = anchor, ``w`` = label width); a label that would
 * touch the one before it (``gap`` px between) is left out, a label wider than the room is left out too.
 */
export function thinLabels<T extends { x: number; w: number }>(items: T[], room: number, gap = 6): T[] {
  const out: T[] = [];
  let end = -Infinity;
  for (const it of items) {
    if (it.x < end + gap || it.w > room) continue;
    out.push(it);
    end = it.x + it.w;
  }
  return out;
}

/** Minutes after local midnight of a Home Assistant time stamp (``sun.sun`` ``next_setting``, ISO text); null when it is none. */
export function localMinutes(iso: unknown): number | null {
  if (typeof iso !== "string") return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.getHours() * 60 + d.getMinutes();
}
