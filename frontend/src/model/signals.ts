/**
 * Synthetic test signals for backtest and simulation (``plan.sim.signals``): an input block
 * follows a step, ramp, sine, pulse or constant instead of its history. The live runtime
 * ignores them. Mirrors ``engine/signals.py``; times are seconds from the start of the run.
 */

import { t } from "../i18n";
import type { Command, PlanModel } from "./plan-model";
import { parseNumber } from "./params";
import { IN_TYPES } from "./trend";
import type { CatalogEntry, PlanData, PortType, SignalSpec, SimSettings } from "./types";

export const SIGNAL_KINDS = ["constant", "step", "ramp", "sine", "pulse"] as const;
export type SignalKind = SignalSpec["kind"];
/** BOOL inputs can only switch. */
export const BOOL_KINDS: readonly SignalKind[] = ["constant", "step", "pulse"];

export type { SignalSpec, SimSettings };

const DAY = 86400;
export const MAX_TIME = 31 * DAY;
const EPS = 1e-6;

/** Fields per kind with their defaults (number inputs; BOOL inputs take false/true for the value fields). */
export const SIGNAL_DEFAULTS: Record<SignalKind, Record<string, number>> = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: DAY, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 },
};

/** Fields that hold a value of the input (the others are times in seconds, phase in degrees). */
export const VALUE_FIELDS = new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);

/** Field unit for the dialog. */
export function fieldUnit(field: string): string {
  if (VALUE_FIELDS.has(field)) return "";
  return field === "phase" ? "°" : "s";
}

export function kindLabel(kind: string): string {
  const labels: Record<string, string> = {
    constant: t("Constant"),
    step: t("Step"),
    ramp: t("Ramp"),
    sine: t("Sine"),
    pulse: t("Pulse"),
  };
  return labels[kind] ?? kind;
}

export function fieldLabel(field: string): string {
  const labels: Record<string, string> = {
    value: t("Value"),
    from: t("From"),
    to: t("To"),
    at: t("At"),
    start: t("Starts at"),
    duration: t("Duration"),
    offset: t("Offset"),
    amplitude: t("Amplitude"),
    period: t("Period"),
    phase: t("Phase"),
    low: t("Low"),
    high: t("High"),
    width: t("Width"),
  };
  return labels[field] ?? field;
}

/** Kinds an input of this output type can follow (none for TEXT/DATA). */
export function signalKinds(type: PortType | undefined): readonly SignalKind[] {
  if (type === "BOOL") return BOOL_KINDS;
  if (type === "REAL" || type === "INT") return SIGNAL_KINDS;
  return [];
}

/** A new signal of ``kind`` with default fields; ``keep`` carries matching value fields over. */
export function defaultSignal(kind: SignalKind, type: PortType, keep?: SignalSpec): SignalSpec {
  const out: SignalSpec = { kind };
  for (const [k, v] of Object.entries(SIGNAL_DEFAULTS[kind])) {
    const old = keep?.[k];
    if (old !== undefined && typeof old !== "string") out[k] = old;
    else out[k] = type === "BOOL" && VALUE_FIELDS.has(k) ? v !== 0 : v;
  }
  return out;
}

export interface SignalInput {
  id: string;
  type: PortType;
  /** HA entity or reference name, for the label. */
  source: string;
}

/** Input blocks of the plan that can follow a signal (number or BOOL output). */
export function signalInputs(plan: PlanData, catalog: Map<string, CatalogEntry>): SignalInput[] {
  const out: SignalInput[] = [];
  for (const b of plan.blocks) {
    if (!IN_TYPES.test(b.type)) continue;
    const outs = catalog.get(b.type)?.outputs;
    const type = outs?.OUT ?? outs?.NOW; // PRICES: a hand-set flat price
    if (!type || !signalKinds(type).length) continue;
    const src = b.params.entity_id ?? b.params.name ?? "";
    out.push({ id: b.id, type, source: typeof src === "string" ? src : "" });
  }
  return out;
}

export function planSignals(plan: PlanData): Record<string, SignalSpec> {
  return plan.sim?.signals ?? {};
}

const num = (spec: SignalSpec, k: string): number => {
  const v = spec[k] ?? SIGNAL_DEFAULTS[spec.kind]?.[k] ?? 0;
  return typeof v === "boolean" ? (v ? 1 : 0) : Number(v);
};

/** Value of the signal ``s`` seconds after the start (BOOL: >= 0.5, INT: rounded). */
export function signalValue(spec: SignalSpec, s: number, type: PortType = "REAL"): number | boolean {
  const f = (k: string) => num(spec, k);
  let raw: number;
  switch (spec.kind) {
    case "step":
      raw = s >= f("at") - EPS ? f("to") : f("from");
      break;
    case "ramp": {
      const a = f("start");
      const d = f("duration");
      if (d <= 0) raw = s >= a - EPS ? f("to") : f("from");
      else if (s <= a) raw = f("from");
      else if (s >= a + d) raw = f("to");
      else raw = f("from") + ((f("to") - f("from")) * (s - a)) / d;
      break;
    }
    case "sine":
      raw = f("offset") + f("amplitude") * Math.sin((2 * Math.PI * s) / f("period") + (f("phase") * Math.PI) / 180);
      break;
    case "pulse": {
      const p = f("period");
      const phase = ((s + EPS) % p + p) % p;
      raw = phase < f("width") ? f("high") : f("low");
      break;
    }
    default:
      raw = f("value");
  }
  if (type === "BOOL") return raw >= 0.5;
  if (type === "INT") return Math.round(raw);
  return Math.round(raw * 1e6) / 1e6;
}

/** ``n + 1`` evenly spaced points over ``span`` seconds for a preview (BOOL as 0/1). */
export function signalPreview(spec: SignalSpec, type: PortType, span: number, n = 120): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const s = (span * i) / n;
    const v = signalValue(spec, s, type);
    out.push([s, typeof v === "boolean" ? Number(v) : v]);
  }
  return out;
}

/** A useful preview span: two periods, or past the step/ramp end; at least an hour, at most 31 days. */
export function previewSpan(spec: SignalSpec): number {
  const f = (k: string) => num(spec, k);
  let s = 3600;
  if (spec.kind === "sine" || spec.kind === "pulse") s = 2 * f("period");
  else if (spec.kind === "step") s = 2 * Math.max(f("at"), 1);
  else if (spec.kind === "ramp") s = f("start") + f("duration") * 1.5 + 1;
  return Math.min(MAX_TIME, Math.max(60, s || 3600));
}

/** SVG path of the preview points scaled into ``w`` × ``h`` (flat signals sit in the middle). */
export function sparkPath(points: [number, number][], w: number, h: number): string {
  if (!points.length) return "";
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const dx = Math.max(...xs) - x0 || 1;
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const pad = 2;
  const y = (v: number) => (hi === lo ? h / 2 : pad + ((hi - v) / (hi - lo)) * (h - 2 * pad));
  return points.map((p, i) => `${i ? "L" : "M"}${(((p[0] - x0) / dx) * w).toFixed(1)},${y(p[1]).toFixed(1)}`).join("");
}

/** Raw field texts of the dialog → signal, or errors per field. */
export function parseSignal(
  kind: SignalKind,
  type: PortType,
  raw: Record<string, string | boolean>,
): { spec: SignalSpec; errors: Record<string, string> } {
  const spec: SignalSpec = { kind };
  const errors: Record<string, string> = {};
  for (const k of Object.keys(SIGNAL_DEFAULTS[kind])) {
    const r = raw[k];
    if (typeof r === "boolean") {
      spec[k] = type === "BOOL" ? r : Number(r);
      continue;
    }
    const n = parseNumber(r ?? "");
    if (n === null) errors[k] = t("A number is needed");
    else spec[k] = n;
  }
  return { spec, errors: { ...validateSignal(spec, type), ...errors } };
}

/** Range checks of the server (``engine/signals.py``); errors per field. */
export function validateSignal(spec: SignalSpec, type: PortType): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!signalKinds(type).includes(spec.kind)) errors.kind = t("Not available for this input");
  const f = (k: string) => num(spec, k);
  if (spec.kind === "sine" || spec.kind === "pulse") {
    if (!(f("period") >= 2 && f("period") <= MAX_TIME)) errors.period = t("Between 2 s and 31 days");
  }
  if (spec.kind === "pulse" && !(f("width") >= 0 && f("width") <= f("period"))) errors.width = t("Between 0 and the period");
  if (spec.kind === "ramp" && !(f("duration") >= 0 && f("duration") <= MAX_TIME)) errors.duration = t("Between 0 and 31 days");
  for (const k of ["at", "start"])
    if (k in SIGNAL_DEFAULTS[spec.kind] && !(Math.abs(f(k)) <= MAX_TIME)) errors[k] = t("At most 31 days");
  return errors;
}

/** Field texts for the dialog from a stored signal. */
export function signalTexts(spec: SignalSpec): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {};
  for (const k of Object.keys(SIGNAL_DEFAULTS[spec.kind])) {
    const v = spec[k] ?? SIGNAL_DEFAULTS[spec.kind][k];
    out[k] = typeof v === "boolean" ? v : String(v);
  }
  return out;
}

/** Short description, e.g. "Step 18 → 22 at 600 s". */
export function signalSummary(spec: SignalSpec): string {
  const f = (k: string) => String(spec[k] ?? SIGNAL_DEFAULTS[spec.kind]?.[k] ?? "");
  switch (spec.kind) {
    case "step":
      return t("Step {from} → {to} at {at} s", { from: f("from"), to: f("to"), at: f("at") });
    case "ramp":
      return t("Ramp {from} → {to} in {duration} s", { from: f("from"), to: f("to"), duration: f("duration") });
    case "sine":
      return t("Sine {offset} ± {amplitude}, period {period} s", { offset: f("offset"), amplitude: f("amplitude"), period: f("period") });
    case "pulse":
      return t("Pulse {low}/{high}, period {period} s", { low: f("low"), high: f("high"), period: f("period") });
    default:
      return t("Constant {value}", { value: f("value") });
  }
}

/** Signals that differ between ``a`` and ``b``: the new signal or null (removed). */
export function changedSignals(a: Record<string, SignalSpec>, b: Record<string, SignalSpec>): Record<string, SignalSpec | null> {
  const out: Record<string, SignalSpec | null> = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (JSON.stringify(a[id] ?? null) !== JSON.stringify(b[id] ?? null)) out[id] = b[id] ?? null;
  }
  return out;
}

/** Replace the plan's signals (undoable; empty = no ``sim`` entry). */
export class SetSignals implements Command {
  label = t("Test signals");
  private before: SimSettings | undefined;

  constructor(readonly signals: Record<string, SignalSpec>) {}

  do(m: PlanModel): void {
    this.before = m.plan.sim === undefined ? undefined : structuredClone(m.plan.sim);
    const rest = { ...(m.plan.sim ?? {}) };
    delete rest.signals;
    const next: SimSettings = Object.keys(this.signals).length ? { ...rest, signals: structuredClone(this.signals) } : rest;
    if (Object.keys(next).length) m.plan.sim = next;
    else delete m.plan.sim;
  }

  undo(m: PlanModel): void {
    if (this.before === undefined) delete m.plan.sim;
    else m.plan.sim = structuredClone(this.before);
  }
}

/** Why an input of a backtest or simulation was not fed from its history. */
export function assumedText(why: string): string {
  if (why.startsWith("signal:")) return t("test signal ({kind})", { kind: kindLabel(why.slice(7)) });
  if (why.startsWith("ref:")) return t("replayed from plan {id}", { id: why.slice(4) });
  if (why === "perfect_forecast") return t("forecast = the measured values (perfect forecast)");
  if (why === "forecast_frozen") return t("forecast fetched at the start, not refreshed during the simulation");
  return why;
}

// -- simulation start ------------------------------------------------------------------

/** Where a simulation starts: current HA states, set by hand, or the history from a past time on. */
export type SimStart = "now" | "hand" | { at: number };

/** ``<input type="datetime-local">`` value of an epoch time (local, minutes). */
export function toLocalInput(epoch: number): string {
  const d = new Date(epoch * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Epoch seconds of a ``datetime-local`` value, or null. */
export function fromLocalInput(s: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(s)) return null;
  const ms = new Date(s).getTime();
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
}

/** Error text for a history start point, or "" when it can be used (in the past, at most 31 days back). */
export function checkStart(at: number | null, now: number): string {
  if (at === null) return t("Choose a date and time");
  if (at >= now) return t("The start must be in the past");
  if (at < now - MAX_TIME) return t("The start can be at most 31 days back");
  return "";
}

// -- signal dialog ---------------------------------------------------------------------

/** One input in the signal dialog: no signal ("") or a kind with its raw field texts. */
export interface SignalRow {
  kind: SignalKind | "";
  raw: Record<string, string | boolean>;
}

/** Dialog rows for the plan's inputs from the stored signals. */
export function signalRows(inputs: SignalInput[], signals: Record<string, SignalSpec>): Record<string, SignalRow> {
  const out: Record<string, SignalRow> = {};
  for (const inp of inputs) {
    const s = signals[inp.id];
    out[inp.id] = s && signalKinds(inp.type).includes(s.kind) ? { kind: s.kind, raw: signalTexts(s) } : { kind: "", raw: {} };
  }
  return out;
}

/** A row switched to ``kind``: default fields, value fields of the same name kept. */
export function rowWithKind(row: SignalRow, kind: SignalKind | "", type: PortType): SignalRow {
  if (!kind) return { kind: "", raw: {} };
  const keep: SignalSpec = { kind };
  for (const [k, v] of Object.entries(row.raw)) {
    if (!VALUE_FIELDS.has(k)) continue;
    const n = typeof v === "boolean" ? v : parseNumber(v);
    if (n !== null) keep[k] = n;
  }
  return { kind, raw: signalTexts(defaultSignal(kind, type, keep)) };
}

/** Signals and errors of all rows (only inputs that still exist are kept). */
export function rowsResult(
  inputs: SignalInput[],
  rows: Record<string, SignalRow>,
): { signals: Record<string, SignalSpec>; errors: Record<string, Record<string, string>> } {
  const signals: Record<string, SignalSpec> = {};
  const errors: Record<string, Record<string, string>> = {};
  for (const inp of inputs) {
    const row = rows[inp.id];
    if (!row?.kind) continue;
    const res = parseSignal(row.kind, inp.type, row.raw);
    signals[inp.id] = res.spec;
    if (Object.keys(res.errors).length) errors[inp.id] = res.errors;
  }
  return { signals, errors };
}
