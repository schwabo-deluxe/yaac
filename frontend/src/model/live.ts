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
  removed?: { values?: string[]; blocks?: string[]; forces?: string[]; hands?: string[] };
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

export const portKey = (block: string, port: string) => `${block}.${port}`;

export class LiveState {
  values = new Map<string, Value>();
  blocks = new Map<string, string>();
  forces = new Map<string, Value>();
  hands = new Map<string, Value>();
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
  return String(v);
}

/** BOOL wire class: "on"/"off" for valid values, "" when unknown. */
export function boolClass(v: Value | undefined): string {
  return v === true ? "on" : v === false ? "off" : "";
}

/** Parse a force value typed by the user; null when invalid. */
export function parseForce(text: string, type: PortType): Value {
  const t = text.trim().toLowerCase();
  if (type === "BOOL") {
    if (["1", "true", "an", "on", "ein"].includes(t)) return true;
    if (["0", "false", "aus", "off"].includes(t)) return false;
    return null;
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
