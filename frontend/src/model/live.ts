/** Online mode state: live values, block status and forces from ``yaac/live/subscribe``. */

import type { PortType, Value } from "./types";

export type BlockStatus = "ok" | "invalid" | "error";

/** Message of ``yaac/live/subscribe``: first a full snapshot, then only changed keys. */
export interface LiveMessage {
  status?: string;
  error?: string | null;
  values?: Record<string, Value>;
  blocks?: Record<string, string>;
  forces?: Record<string, Value>;
  hands?: Record<string, Value>;
  /** Running timer blocks: wake-up (epoch seconds) and PT. */
  timers?: Record<string, LiveTimer>;
  /** Error text per block in error (e.g. the exception of a Python code block). */
  errors?: Record<string, string>;
  /** Server epoch seconds, sent with the first snapshot (clock offset for the timers). */
  now?: number;
  removed?: { values?: string[]; blocks?: string[]; forces?: string[]; hands?: string[]; timers?: string[]; errors?: string[] };
  deleted?: boolean;
  load?: PlanLoad | null;
  [key: string]: unknown;
}

/** Compute time of a running plan over the last minute (``LoadStats.as_dict``). */
export interface PlanLoad {
  runs_per_min: number;
  ms_per_min: number;
  avg_ms: number;
  max_ms: number;
  cpu_pct: number;
  total_runs: number;
}

/** Short chip text, e.g. "0.012 % CPU". */
export function formatLoad(l: PlanLoad): string {
  const p = l.cpu_pct;
  const txt = p >= 1 ? p.toFixed(1) : p >= 0.01 ? p.toFixed(3) : p > 0 ? "<0.01" : "0";
  return `${txt} % CPU`;
}

/** Tooltip with all figures. */
export function loadTooltip(l: PlanLoad): string {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${l.runs_per_min} Auswertungen/min, ${l.ms_per_min} ms/min`,
    `Ø ${l.avg_ms} ms, max ${l.max_ms} ms je Auswertung`,
  ].join(String.fromCharCode(10));
}

export interface LiveTimer {
  due: number;
  pt: number;
}

export const portKey = (block: string, port: string) => `${block}.${port}`;

/** Seconds as "42 s", "14:32" or "1:02:03". */
export function formatDuration(s: number): string {
  const n = Math.max(0, Math.ceil(s));
  if (n < 60) return `${n} s`;
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const sec = String(n % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

export class LiveState {
  values = new Map<string, Value>();
  blocks = new Map<string, string>();
  forces = new Map<string, Value>();
  hands = new Map<string, Value>();
  timers = new Map<string, LiveTimer>();
  errors = new Map<string, string>();
  /** Server clock minus browser clock (ms). */
  skew = 0;
  /** Simulation: the simulated time (epoch seconds) the timers count against, instead of the clock. */
  frozenNow: number | null = null;
  status = "";
  error: string | null = null;
  deleted = false;
  load: PlanLoad | null = null;
  /** Bumped on every change, for render guards. */
  version = 0;

  apply(msg: LiveMessage): void {
    if (msg.deleted) this.deleted = true;
    if (typeof msg.status === "string") this.status = msg.status;
    if (msg.error !== undefined) this.error = msg.error ?? null;
    if (msg.load !== undefined) this.load = msg.load ?? null;
    for (const [k, v] of Object.entries(msg.values ?? {})) this.values.set(k, v);
    for (const [k, v] of Object.entries(msg.blocks ?? {})) this.blocks.set(k, v);
    for (const [k, v] of Object.entries(msg.forces ?? {})) this.forces.set(k, v);
    for (const k of msg.removed?.values ?? []) this.values.delete(k);
    for (const k of msg.removed?.blocks ?? []) this.blocks.delete(k);
    for (const k of msg.removed?.forces ?? []) this.forces.delete(k);
    for (const [k, v] of Object.entries(msg.hands ?? {})) this.hands.set(k, v);
    for (const k of msg.removed?.hands ?? []) this.hands.delete(k);
    for (const [k, v] of Object.entries(msg.timers ?? {})) this.timers.set(k, v);
    for (const k of msg.removed?.timers ?? []) this.timers.delete(k);
    for (const [k, v] of Object.entries(msg.errors ?? {})) this.errors.set(k, v);
    for (const k of msg.removed?.errors ?? []) this.errors.delete(k);
    if (typeof msg.now === "number") this.skew = msg.now * 1000 - Date.now();
    this.version++;
  }

  value(block: string, port: string): Value | undefined {
    return this.values.get(portKey(block, port));
  }

  forced(block: string, port: string): boolean {
    return this.forces.has(portKey(block, port));
  }

  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(block: string, port: string): boolean {
    return this.hands.has(portKey(block, port)) && !this.forced(block, port);
  }

  /** Running timer of a block: seconds left (>= 0) and PT, or undefined. */
  timer(block: string, nowMs = Date.now()): { left: number; pt: number } | undefined {
    const tm = this.timers.get(block);
    if (!tm) return undefined;
    const now = this.frozenNow ?? (nowMs + this.skew) / 1000;
    return { left: Math.max(0, tm.due - now), pt: tm.pt };
  }

  blockStatus(block: string): BlockStatus | undefined {
    const s = this.blocks.get(block);
    return s === "ok" || s === "invalid" || s === "error" ? s : undefined;
  }
}

/** Label text of a live value: BOOL as 1/0, numbers with up to 3 significant decimals, invalid as "?". */
export function formatLive(v: Value | undefined, type?: PortType): string {
  if (v === null || v === undefined) return "?";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "number") {
    if (!Number.isFinite(v)) return String(v);
    if (type === "INT" || Number.isInteger(v)) return String(v);
    const a = Math.abs(v);
    const digits = a >= 100 ? 1 : a >= 1 ? 2 : 3;
    return String(Number(v.toFixed(digits)));
  }
  return clip(typeof v === "string" ? `"${v}"` : JSON.stringify(v), LIVE_TEXT);
}

/** Longest TEXT/DATA label on the canvas (the full value is in the tooltip / force editor). */
export const LIVE_TEXT = 24;

/** ``s`` cut to ``n`` characters with an ellipsis. */
export function clip(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

/** BOOL wire class: "on"/"off" for valid values, "" when unknown. */
export function boolClass(v: Value | undefined): string {
  return v === true ? "on" : v === false ? "off" : "";
}

/** Parse a force value typed by the user; null when invalid. */
export function parseForce(text: string, type: PortType): Value {
  const t = text.trim().toLowerCase();
  if (type === "BOOL") {
    if (["1", "true", "on", "an", "ein"].includes(t)) return true;
    if (["0", "false", "aus", "off"].includes(t)) return false;
    return null;
  }
  if (type === "TEXT") return text;
  if (type === "DATA") {
    try {
      return JSON.parse(text) as Value;
    } catch {
      return null;
    }
  }
  if (!t) return null;
  const n = Number(t.replace(",", "."));
  if (!Number.isFinite(n)) return null;
  return type === "INT" ? Math.round(n) : n;
}

/** Input chosen by SEL for selector value ``k`` with ``n`` inputs (rounded, clamped, invalid -> 0). */
export function selIndex(k: Value | undefined, n: number): number {
  const v = typeof k === "boolean" ? Number(k) : typeof k === "number" ? k : Number(k);
  return Number.isFinite(v) ? Math.min(n - 1, Math.max(0, Math.round(v))) : 0;
}

/**
 * Live state inside block type instance ``prefix`` (``inst`` or nested ``inst/inner``): its inner
 * blocks under their ids in the type. ``instances`` are the instances shown there, with their output
 * ports; their outputs and worst block status are added under the instance id.
 */
export function scopeLive(live: LiveState, prefix: string, instances: { id: string; outputs: string[] }[] = []): LiveState {
  const pre = `${prefix}/`;
  const s = new LiveState();
  const copy = <T>(from: Map<string, T>, to: Map<string, T>) => {
    for (const [k, v] of from) if (k.startsWith(pre)) to.set(k.slice(pre.length), v);
  };
  copy(live.values, s.values);
  copy(live.blocks, s.blocks);
  copy(live.forces, s.forces);
  copy(live.hands, s.hands);
  copy(live.timers, s.timers);
  copy(live.errors, s.errors);
  const order = ["error", "invalid", "ok"];
  for (const inst of instances) {
    for (const p of inst.outputs) {
      for (const m of [s.values, s.forces, s.hands]) {
        const v = m.get(portKey(`${inst.id}/${p}`, "OUT"));
        if (v !== undefined && !m.has(portKey(inst.id, p))) m.set(portKey(inst.id, p), v);
      }
    }
    let worst: string | undefined;
    for (const [k, v] of s.blocks) {
      if (!k.startsWith(`${inst.id}/`) || !order.includes(v)) continue;
      if (!worst || order.indexOf(v) < order.indexOf(worst)) worst = v;
    }
    if (worst && !s.blocks.has(inst.id)) s.blocks.set(inst.id, worst);
    const err = [...s.errors].find(([k]) => k.startsWith(`${inst.id}/`));
    if (err && !s.errors.has(inst.id)) s.errors.set(inst.id, err[1]);
  }
  s.skew = live.skew;
  s.frozenNow = live.frozenNow;
  s.status = live.status;
  s.error = live.error;
  s.load = live.load;
  s.version = live.version;
  return s;
}
