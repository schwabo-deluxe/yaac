/**
 * Offset curves of the SETPOINT_LEARN block in its properties (pure logic): which text the curve
 * editor shows (online the learned curve, else the param or a flat curve on the grid) and how the
 * ``curve_heat``/``curve_cool`` params are checked (empty = not set by hand).
 */

import { formatValue, type Parsed } from "./params";
import type { CatalogEntry } from "./types";
import { parsePoints } from "./curve";

export const LEARN_TYPE = "SETPOINT_LEARN";
/** Curve param → output with the learned curve and the flat-offset param of the same season. */
export const LEARN_CURVES = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" },
] as const;

/** One curve in the dialog: its param key, the output with the learned curve, the grid and offset params. */
export interface LearnSlot {
  key: string;
  output: string | undefined;
  ofs: string;
  grid: { min: string; max: string; step: string };
}

/**
 * The learn curves a block shows: the SETPOINT_LEARN itself, or a block type instance whose inner
 * learner has its curves as type params (``@<inner>.curve_heat``); empty otherwise.
 */
export function learnSlots(e: Pick<CatalogEntry, "type" | "params" | "learn">): LearnSlot[] {
  const pre = e.type === LEARN_TYPE ? "" : e.learn?.prefix;
  if (pre === undefined) return [];
  return LEARN_CURVES.filter((c) => pre === "" || `${pre}${c.key}` in e.params).map((c) => ({
    key: `${pre}${c.key}`,
    output: pre === "" ? c.output : e.learn?.outputs[c.output],
    ofs: `${pre}${c.ofs}`,
    grid: { min: `${pre}at_min`, max: `${pre}at_max`, step: `${pre}at_step` },
  }));
}

/** The input with the outdoor temperature (x of the curves). */
export function learnAtPort(e: Pick<CatalogEntry, "type" | "learn">): string | undefined {
  return e.type === LEARN_TYPE ? "AT" : e.learn?.at;
}

export function isLearnCurve(e: Pick<CatalogEntry, "type" | "params" | "learn">, key: string): boolean {
  return learnSlots(e).some((c) => c.key === key);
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
