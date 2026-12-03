/**
 * Offset curves of the SETPOINT_LEARN block in its properties (pure logic): which text the curve
 * editor shows (online the learned curve, else the param or a flat curve on the grid) and how the
 * ``curve_heat``/``curve_cool`` params are checked (empty = not set by hand).
 */

import { formatValue, type Parsed } from "./params";
import { parsePoints } from "./curve";

export const LEARN_TYPE = "SETPOINT_LEARN";
/** Curve param → output with the learned curve and the flat-offset param of the same season. */
export const LEARN_CURVES = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" },
] as const;

export function isLearnCurve(type: string, key: string): boolean {
  return type === LEARN_TYPE && LEARN_CURVES.some((c) => c.key === key);
}

/** A curve param: empty is fine (only the learned curve), else checked like INTERP points. */
export function parseLearnCurve(text: string, def: string): Parsed {
  if (!text.trim()) return { ok: true, value: def === "" ? undefined : "" };
  return parsePoints(text, def);
}

function num(v: unknown, def: number): number {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) ? n : def;
}

/** Flat curve ``x:ofs`` on the grid ``lo``…``hi`` by ``step`` (as the block builds it, ≤ 20 points). */
export function flatCurve(lo: unknown, hi: unknown, step: unknown, ofs: unknown): string {
  let a = num(lo, -15);
  let b = num(hi, 25);
  let s = num(step, 5);
  if (!(b > a) || !(s > 0) || Math.floor((b - a) / s + 1e-6) + 1 > 20) [a, b, s] = [-15, 25, 5];
  const y = formatValue(num(ofs, 0));
  const xs: number[] = [];
  const n = Math.floor((b - a) / s + 1e-6);
  for (let i = 0; i <= n; i++) xs.push(Number((a + i * s).toFixed(6)));
  if (b - xs[xs.length - 1] > 1e-6) xs.push(b);
  return xs.map((x) => `${formatValue(x)}:${y}`).join("; ");
}

/**
 * Text the curve editor shows: what the user edited in this dialog, else the learned curve of
 * the running plan (online), else the param, else a flat curve from the grid and the flat offset.
 */
export function shownCurve(o: { param: string; touched: boolean; live: unknown; flat: string }): string {
  if (o.touched) return o.param;
  if (typeof o.live === "string" && o.live.trim()) return o.live;
  return o.param.trim() ? o.param : o.flat;
}
