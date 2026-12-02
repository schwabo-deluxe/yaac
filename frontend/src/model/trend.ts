/**
 * Backtest trend (phase 9a): the result of ``yaac/replay`` as chart series and as the live state at a
 * time cursor. Pure functions, no rendering.
 */
import { LiveState } from "./live";
import type { PlanData, Value } from "./types";

export type Point = [number, Value];

/** Result of ``yaac/replay`` (``ReplayResult.as_dict`` plus the input info). */
export interface ReplayResult {
  t0: number;
  t1: number;
  /** ``"block.port"`` -> change points, the first at ``t0`` (thinned to the requested points). */
  series: Record<string, Point[]>;
  /** OUT block -> values that would have been written to HA. */
  writes: Record<string, Point[]>;
  status: Record<string, string>;
  error: string | null;
  error_t: number | null;
  /** OUT block -> number of writes (``writes`` may be thinned). */
  write_counts?: Record<string, number>;
  /** The computation limit was hit: the run ended at ``t_end`` instead of ``t1``. */
  truncated?: boolean;
  t_end?: number | null;
  /** Blocks that turned to error (the first 100; the plan goes on like live) and how often that happened. */
  block_errors?: { t: number; block: string; text: string }[];
  block_error_count?: number;
  /** Input blocks without history (they stay invalid). */
  missing: string[];
  /** Input blocks fed by an assumption (reference replayed, forecast = measured values) and why. */
  assumed: Record<string, string>;
}

export interface ReplayRequest {
  plan?: PlanData;
  plan_id?: string;
  t0: number;
  t1: number;
  points?: number;
  /** Longest computing time (seconds); the run stops there with ``truncated``. */
  max_seconds?: number;
  /** Name of a scenario in ``plan.sim.scenarios``: its hand changes are applied. */
  scenario?: string;
}

/** Time ranges of the backtest (seconds back from now). */
export const RANGES: { id: string; s: number }[] = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 7 * 24 * 3600 },
];

/** Computing time limits of a backtest (seconds) the user can choose; 20 s is the default. */
export const LIMITS = [5, 20, 60, 180];
export const DEFAULT_LIMIT = 20;

/** Stored limit, or the default when unknown. */
export function parseLimit(raw: string | null): number {
  const n = Number(raw);
  return LIMITS.includes(n) ? n : DEFAULT_LIMIT;
}

/** Index of the last point at or before ``t`` (-1 when ``t`` is before the first). */
export function indexAt(points: Point[], t: number): number {
  let lo = 0;
  let hi = points.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid][0] <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

/** Value of a step series at ``t`` (undefined before its first point). */
export function valueAt(points: Point[] | undefined, t: number): Value | undefined {
  if (!points) return undefined;
  const i = indexAt(points, t);
  return i < 0 ? undefined : points[i][1];
}

/** Live state of the replay at ``t``: the canvas shows it like online values. */
export function liveAt(res: ReplayResult, t: number): LiveState {
  const s = new LiveState();
  for (const [k, pts] of Object.entries(res.series)) {
    const v = valueAt(pts, t);
    if (v !== undefined) s.values.set(k, v);
  }
  for (const [b, st] of Object.entries(res.status)) s.blocks.set(b, st);
  s.status = res.error && res.error_t !== null && t >= res.error_t ? "error" : "running";
  s.error = s.status === "error" ? res.error : null;
  s.version = Math.round(t);
  return s;
}

/** Only numbers, BOOLs and gaps can be charted. */
export function chartable(points: Point[] | undefined): boolean {
  return !!points?.length && points.every(([, v]) => v === null || typeof v === "number" || typeof v === "boolean");
}

export function isBoolSeries(points: Point[] | undefined): boolean {
  return !!points?.some(([, v]) => typeof v === "boolean") && points.every(([, v]) => v === null || typeof v === "boolean");
}

/** Input block types (fed from HA, a reference, a forecast or network messages). */
export const IN_TYPES = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/;
/** Output block types (write to HA or send over the network; not the network receivers). */
export const OUT_TYPES = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/;
export const MAX_DEFAULT_KEYS = 6;

/** What to chart first: the inputs and what the outputs write (chartable ones, at most 6). */
export function defaultKeys(plan: PlanData, res: ReplayResult): string[] {
  const keys: string[] = [];
  for (const b of plan.blocks) {
    if (IN_TYPES.test(b.type)) for (const k of Object.keys(res.series)) if (k.startsWith(`${b.id}.`)) keys.push(k);
  }
  for (const b of plan.blocks) if (OUT_TYPES.test(b.type)) keys.push(`${b.id}.IN`);
  return keys.filter((k) => chartable(res.series[k])).slice(0, MAX_DEFAULT_KEYS);
}

/** Series key of a port picked on the canvas: an output itself, an input the output feeding it. */
export function pickKey(plan: PlanData, block: string, port: string, dir: "in" | "out"): string {
  if (dir === "in") {
    const w = plan.wires.find((x) => x.to[0] === block && x.to[1] === port);
    if (w) return `${w.from[0]}.${w.from[1]}`;
  }
  return `${block}.${port}`;
}

/** Add or remove ``key`` from the charted keys. */
export function toggleKey(keys: string[], key: string): string[] {
  return keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key];
}

export interface Aligned {
  /** Common time axis (seconds), including ``t1``. */
  x: number[];
  /** Per key: value at each x (BOOL as 0/1, gaps as null). */
  ys: (number | null)[][];
  bool: boolean[];
}

/** Series of ``keys`` on one time axis (step values carried forward), as uPlot wants them. */
export function align(res: ReplayResult, keys: string[]): Aligned {
  const ts = new Set<number>([res.t0, res.t1]);
  for (const k of keys) for (const [t] of res.series[k] ?? []) if (t >= res.t0 && t <= res.t1) ts.add(t);
  const x = [...ts].sort((a, b) => a - b);
  const ys = keys.map((k) => {
    const pts = res.series[k] ?? [];
    const out: (number | null)[] = [];
    let i = -1;
    for (const t of x) {
      while (i + 1 < pts.length && pts[i + 1][0] <= t) i++;
      const v = i < 0 ? null : pts[i][1];
      out.push(typeof v === "boolean" ? Number(v) : typeof v === "number" && Number.isFinite(v) ? v : null);
    }
    return out;
  });
  return { x, ys, bool: keys.map((k) => isBoolSeries(res.series[k])) };
}

/**
 * Time axis labels: times of day for spans up to two days (with the date at the first tick and at
 * midnight), else dates. ``locale`` e.g. "de" or "en"; times in the browser's time zone.
 */
export function timeTicks(ticks: number[], span: number, locale: string): string[] {
  const d = (s: number) => new Date(s * 1000);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "numeric" });
  if (span > 2 * 86400) return ticks.map((s) => date.format(d(s)));
  return ticks.map((s, i) => {
    const x = d(s);
    const midnight = x.getHours() === 0 && x.getMinutes() === 0;
    return i === 0 || midnight ? `${time.format(x)}\n${date.format(x)}` : time.format(x);
  });
}

/** Number of changes of a series inside the range (shown in the legend, e.g. switching counts). */
export function changes(points: Point[] | undefined): number {
  return Math.max(0, (points?.length ?? 0) - 1);
}

/** Number of values written per OUT block. */
export function writeCount(res: ReplayResult, block: string): number {
  return res.write_counts?.[block] ?? res.writes[block]?.length ?? 0;
}
