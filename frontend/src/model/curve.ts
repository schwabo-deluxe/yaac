/**
 * Characteristic curve of the INTERP block (pure logic for the curve editor): the POINTS text
 * "x:y; x:y" as editable rows, validation like the engine, evaluation, view, ticks, drag mapping.
 */

import { t } from "../i18n";
import { formatValue, parseNumber, type Parsed } from "./params";
import { niceTicks, type View } from "./scale";

export const MIN_POINTS = 2;
export const MAX_POINTS = 20;

/** One point as typed (strings, so "1." or "-" survive while typing). */
export interface Row {
  x: string;
  y: string;
}

export interface Pt {
  x: number;
  y: number;
}

/** Problem of one row: ``x``/``y`` not a number, ``dup`` x used twice. */
export type RowProblem = "x" | "y" | "dup";

export interface CurveCheck {
  /** Points sorted by x, null while anything is wrong. */
  points: Pt[] | null;
  problems: Map<number, RowProblem>;
  /** First problem as text for the user, null when the curve is valid. */
  error: string | null;
  /** The rows are valid but not sorted by x. */
  unsorted: boolean;
}

/** ``"-10:55; 0:45"`` (``;`` or line breaks) -> rows; a part without ``:`` keeps its text in x. */
export function parseRows(text: string): Row[] {
  return text
    .replace(/\n/g, ";")
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const i = p.indexOf(":");
      return i < 0 ? { x: p, y: "" } : { x: p.slice(0, i).trim(), y: p.slice(i + 1).trim() };
    });
}

export function rowsToText(rows: Row[]): string {
  return rows.map((r) => `${r.x.trim()}:${r.y.trim()}`).join("; ");
}

/** Number of a cell like the engine reads it (decimal comma or dot). */
function num(s: string): number | null {
  return parseNumber(s);
}

export function checkRows(rows: Row[]): CurveCheck {
  const problems = new Map<number, RowProblem>();
  rows.forEach((r, i) => {
    if (num(r.x) === null) problems.set(i, "x");
    else if (num(r.y) === null) problems.set(i, "y");
  });
  const seen = new Map<number, number>();
  rows.forEach((r, i) => {
    const x = num(r.x);
    if (x === null || problems.has(i)) return;
    if (seen.has(x)) {
      problems.set(i, "dup");
      if (!problems.has(seen.get(x)!)) problems.set(seen.get(x)!, "dup");
    } else seen.set(x, i);
  });
  let error: string | null = null;
  if (rows.length < MIN_POINTS) error = t("At least {n} points", { n: MIN_POINTS });
  else if (rows.length > MAX_POINTS) error = t("At most {n} points", { n: MAX_POINTS });
  else if ([...problems.values()].some((p) => p === "x" || p === "y")) error = t("Not a number");
  else if (problems.size) error = t("Each x value only once");
  const pts = rows.map((r) => ({ x: num(r.x) ?? NaN, y: num(r.y) ?? NaN }));
  const unsorted = pts.some((p, i) => i > 0 && p.x < pts[i - 1].x);
  const points = error ? null : [...pts].sort((a, b) => a.x - b.x);
  return { points, problems, error, unsorted };
}

/** Rows sorted by x (stable); rows whose x is not a number stay at the end. */
export function sortRows(rows: Row[]): Row[] {
  const key = (r: Row) => num(r.x) ?? Infinity;
  return rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => key(a.r) - key(b.r) || a.i - b.i)
    .map((e) => e.r);
}

/**
 * The dialog value of the POINTS text: an error, or the text to store (sorted by x when the
 * points were valid but out of order; ``undefined`` when it is the default).
 */
export function parsePoints(text: string, def: string): Parsed {
  const rows = parseRows(text);
  const c = checkRows(rows);
  if (c.error) return { ok: false, error: c.error };
  const value = c.unsorted ? rowsToText(sortRows(rows)) : text.trim();
  return { ok: true, value: value === def ? undefined : value };
}

/** Output for ``x`` exactly like the engine (points sorted by x, at least 2). */
export function evaluate(pts: Pt[], x: number, extrapolate = false): number {
  const n = pts.length;
  if (!extrapolate && x <= pts[0].x) return pts[0].y;
  if (!extrapolate && x >= pts[n - 1].x) return pts[n - 1].y;
  let i = 1;
  while (i < n - 1 && x > pts[i].x) i++;
  const a = pts[i - 1];
  const b = pts[i];
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
}

/**
 * Visible range: the points (and ``extra`` x, e.g. the live value) plus a margin; ``yRange`` is
 * always shown (points beyond it widen the view).
 */
export function curveView(pts: Pt[], extrapolate = false, extra?: number, yRange?: [number, number]): View {
  let lo = Math.min(...pts.map((p) => p.x));
  let hi = Math.max(...pts.map((p) => p.x));
  if (extra !== undefined && Number.isFinite(extra)) {
    lo = Math.min(lo, extra);
    hi = Math.max(hi, extra);
  }
  const span = hi - lo || Math.abs(lo) || 1;
  const xmin = lo - span * 0.08;
  const xmax = hi + span * 0.08;
  const ys = [...pts.map((p) => p.y), evaluate(pts, xmin, extrapolate), evaluate(pts, xmax, extrapolate)];
  let ymin = Math.min(...ys);
  let ymax = Math.max(...ys);
  const yspan = ymax - ymin || Math.abs(ymin) || 1;
  ymin -= yspan * 0.1;
  ymax += yspan * 0.1;
  if (yRange) {
    if (ys.every((y) => y >= yRange[0] && y <= yRange[1])) [ymin, ymax] = yRange;
    else [ymin, ymax] = [Math.min(ymin, yRange[0]), Math.max(ymax, yRange[1])];
  }
  return { xmin, xmax, ymin, ymax };
}

/** Step between the round ticks of [min, max] (about ``n`` ticks). */
export function tickStep(min: number, max: number, n: number): number {
  const ticks = niceTicks(min, max, n);
  return ticks.length > 1 ? ticks[1] - ticks[0] : Math.abs(max - min) / n || 1;
}

/** Plot area inside the SVG viewBox. */
export interface Frame {
  w: number;
  h: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function toPx(v: View, f: Frame, p: Pt): { x: number; y: number } {
  return {
    x: f.left + ((p.x - v.xmin) / (v.xmax - v.xmin)) * (f.w - f.left - f.right),
    y: f.top + (1 - (p.y - v.ymin) / (v.ymax - v.ymin)) * (f.h - f.top - f.bottom),
  };
}

/** Data point under viewBox coordinates (sx, sy). */
export function fromPx(v: View, f: Frame, sx: number, sy: number): Pt {
  return {
    x: v.xmin + ((sx - f.left) / (f.w - f.left - f.right)) * (v.xmax - v.xmin),
    y: v.ymin + (1 - (sy - f.top) / (f.h - f.top - f.bottom)) * (v.ymax - v.ymin),
  };
}

/** Snap steps of a view: a fifth of the tick step (``ySnap``: fixed y step). */
export function snapSteps(v: View, ySnap?: number): { x: number; y: number } {
  return { x: tickStep(v.xmin, v.xmax, 6) / 5, y: ySnap && ySnap > 0 ? ySnap : tickStep(v.ymin, v.ymax, 5) / 5 };
}

/**
 * Point ``i`` of ``start`` moved to ``p``, the neighbours pulled along so the curve stays monotonic
 * towards ``side``: with ``left`` (heating offset: colder = more) raising lifts the points on the
 * left to at least the new y and lowering drops the points on the right to at most it; ``right``
 * mirrored (cooling). Returns all points.
 */
export function pullAlong(start: Pt[], i: number, p: Pt, side: "left" | "right"): Pt[] {
  const up = p.y > start[i].y;
  const down = p.y < start[i].y;
  return start.map((q, j) => {
    if (j === i) return p;
    const before = side === "left" ? j < i : j > i;
    if (up && before && q.y < p.y) return { ...q, y: p.y };
    if (down && !before && q.y > p.y) return { ...q, y: p.y };
    return q;
  });
}

/** Round ``value`` to ``step`` without float noise (0.1 + 0.2). */
export function roundTo(value: number, step: number): number {
  if (!(step > 0)) return value;
  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1);
  return Number((Math.round(value / step) * step).toFixed(Math.min(decimals, 10)));
}

/**
 * Point ``i`` dragged to ``to``: x stays strictly between its neighbours (the order never
 * changes), with ``snap`` both coordinates go to the snap steps, else to a hundredth of them.
 */
export function dragPoint(pts: Pt[], i: number, to: Pt, steps: { x: number; y: number }, snap: boolean): Pt {
  const sx = snap ? steps.x : steps.x / 100;
  const sy = snap ? steps.y : steps.y / 100;
  let x = roundTo(to.x, sx);
  const prev = pts[i - 1]?.x;
  const next = pts[i + 1]?.x;
  // the nearest allowed x on the step raster inside (prev, next), or the old x if there is none
  if (prev !== undefined && x <= prev) x = roundTo(prev + sx, sx);
  if (next !== undefined && x >= next) x = roundTo(next - sx, sx);
  if ((prev !== undefined && x <= prev) || (next !== undefined && x >= next)) x = pts[i].x;
  return { x, y: roundTo(to.y, sy) };
}

/** Rows with row ``i`` set to point ``p`` (numbers as short text). */
export function setRow(rows: Row[], i: number, p: Pt): Row[] {
  return rows.map((r, j) => (j === i ? { x: formatValue(p.x), y: formatValue(p.y) } : r));
}

/**
 * A new point: in the middle of the widest x gap on the curve (the shape stays), or after the
 * last point when there are fewer than 2 valid points. Null at the maximum.
 */
export function addRow(rows: Row[], steps = { x: 1, y: 1 }): Row[] | null {
  if (rows.length >= MAX_POINTS) return null;
  const c = checkRows(rows);
  const pts = c.points;
  if (!pts) {
    const xs = rows.map((r) => num(r.x)).filter((x): x is number => x !== null);
    const x = xs.length ? Math.max(...xs) + 1 : 0;
    return [...rows, { x: formatValue(x), y: rows.length ? rows[rows.length - 1].y || "0" : "0" }];
  }
  let best = 1;
  for (let i = 2; i < pts.length; i++) if (pts[i].x - pts[i - 1].x > pts[best].x - pts[best - 1].x) best = i;
  const x = roundTo((pts[best].x + pts[best - 1].x) / 2, steps.x / 100);
  const y = roundTo(evaluate(pts, x), steps.y / 100);
  return sortRows([...rows, { x: formatValue(x), y: formatValue(y) }]);
}

/** Rows with the point at (x, y) added in x order; null at the maximum or when x is taken. */
export function insertAt(rows: Row[], p: Pt): Row[] | null {
  if (rows.length >= MAX_POINTS || rows.some((r) => num(r.x) === p.x)) return null;
  return sortRows([...rows, { x: formatValue(p.x), y: formatValue(p.y) }]);
}

export function removeRow(rows: Row[], i: number): Row[] {
  return rows.length <= MIN_POINTS ? rows : rows.filter((_, j) => j !== i);
}

/** Sparkline of the curve for the block face: path in the 24x16 pictogram box (y down). */
export function curveGlyph(text: string): string | null {
  const pts = checkRows(parseRows(text)).points;
  if (!pts) return null;
  const x0 = pts[0].x;
  const x1 = pts[pts.length - 1].x;
  const ys = pts.map((p) => p.y);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const px = (x: number) => 4 + ((x - x0) / (x1 - x0)) * 18;
  const py = (y: number) => (y1 === y0 ? 8 : 13 - ((y - y0) / (y1 - y0)) * 10);
  const r = (n: number) => Math.round(n * 10) / 10;
  return pts.map((p, i) => `${i ? "L" : "M"}${r(px(p.x))} ${r(py(p.y))}`).join("");
}

/**
 * The points that make the output at input ``x`` (sorted points): the two around it, one when
 * ``x`` sits on a point or outside the curve. Empty without points or a finite ``x``.
 */
export function liveSegment(pts: Pt[], x: number | null | undefined): number[] {
  if (!pts.length || x === null || x === undefined || !Number.isFinite(x)) return [];
  if (x <= pts[0].x) return [0];
  const last = pts.length - 1;
  if (x >= pts[last].x) return [last];
  const j = pts.findIndex((p) => p.x >= x);
  return pts[j].x === x ? [j] : [j - 1, j];
}
