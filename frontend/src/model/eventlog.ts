/**
 * YAAC event log in the panel console: merge of backlog and live batches, filters, live tail with
 * pause and the texts of an entry. Pure, no rendering.
 */

import { t } from "../i18n";

export type EventKind =
  | "write"
  | "write_blocked"
  | "write_failed"
  | "hand"
  | "force"
  | "tune"
  | "plan"
  | "save"
  | "block_error"
  | "shelly";

export const EVENT_KINDS: EventKind[] = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error", "shelly"];

/** One entry of ``yaac/log/*`` (``ts`` in seconds since epoch). */
export interface EventEntry {
  seq: number;
  ts: number;
  kind: EventKind | string;
  plan: string;
  block: string;
  port: string;
  entity: string;
  old: unknown;
  new: unknown;
  trigger: string;
  text: string;
}

/** A message of ``yaac/log/subscribe``: the backlog first, then batches of new entries. */
export interface EventBatch {
  entries: EventEntry[];
  seq?: number;
  backlog?: boolean;
}

/** Entries the console keeps (the server keeps as many). */
export const MAX_EVENTS = 2000;

/** ``entries`` plus ``incoming``, without duplicates, ordered by ``seq``, the newest ``max``. */
export function mergeEvents(entries: EventEntry[], incoming: EventEntry[], max = MAX_EVENTS): EventEntry[] {
  if (!incoming.length) return entries;
  const bySeq = new Map<number, EventEntry>();
  for (const e of entries) bySeq.set(e.seq, e);
  for (const e of incoming) bySeq.set(e.seq, e);
  const out = [...bySeq.values()].sort((a, b) => a.seq - b.seq);
  return out.length > max ? out.slice(out.length - max) : out;
}

export interface EventFilter {
  /** Plan id, "" = all. */
  plan: string;
  /** Entity id, "" = all. */
  entity: string;
  /** Kinds to show; empty = all. */
  kinds: string[];
}

export const NO_FILTER: EventFilter = { plan: "", entity: "", kinds: [] };

/** Matching entries, newest first. */
export function filterEvents(entries: EventEntry[], f: EventFilter): EventEntry[] {
  const kinds = new Set(f.kinds);
  const out: EventEntry[] = [];
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i];
    if (f.plan && e.plan !== f.plan) continue;
    if (f.entity && e.entity !== f.entity) continue;
    if (kinds.size && !kinds.has(e.kind)) continue;
    out.push(e);
  }
  return out;
}

/** Plan ids and entity ids that occur in ``entries`` (choices of the filter), sorted. */
export function filterChoices(entries: EventEntry[]): { plans: string[]; entities: string[] } {
  const plans = new Set<string>();
  const entities = new Set<string>();
  for (const e of entries) {
    if (e.plan) plans.add(e.plan);
    if (e.entity) entities.add(e.entity);
  }
  return { plans: [...plans].sort(), entities: [...entities].sort() };
}

/**
 * Live tail: while paused, new entries are held back (counted) and the shown list stays as it
 * is; resuming adds them. ``clear`` empties both.
 */
export class EventTail {
  entries: EventEntry[] = [];
  held: EventEntry[] = [];
  paused = false;

  constructor(readonly max = MAX_EVENTS) {}

  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(batch: EventBatch): void {
    if (batch.backlog) {
      this.entries = mergeEvents([], batch.entries, this.max);
      this.held = [];
      return;
    }
    if (this.paused) this.held = mergeEvents(this.held, batch.entries, this.max);
    else this.entries = mergeEvents(this.entries, batch.entries, this.max);
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
    this.entries = mergeEvents(this.entries, this.held, this.max);
    this.held = [];
  }

  clear(): void {
    this.entries = [];
    this.held = [];
  }

  /** Entries waiting while paused. */
  get pending(): number {
    return this.held.length;
  }
}

/** "error", "warning" or "" (for the color of an entry). */
export function severity(e: EventEntry): "error" | "warning" | "" {
  if (e.kind === "write_failed" || e.kind === "block_error") return "error";
  if (e.kind === "plan" && e.text.startsWith("error")) return "error";
  if (e.kind === "write_blocked") return "warning";
  if (e.kind === "shelly" && e.text.includes("fallback since")) return "warning";
  if (e.kind === "plan" && e.text.startsWith("fallback")) return "warning";
  return "";
}

/** A value as shown: booleans as on/off, numbers with at most 3 decimals, none as "–". */
export function valueText(v: unknown): string {
  if (v === null || v === undefined) return "–";
  if (typeof v === "boolean") return v ? t("on") : t("off");
  if (typeof v === "number") return String(Math.round(v * 1000) / 1000);
  return String(v);
}

/** What started the evaluation, e.g. ``entity:sensor.x`` -> "sensor.x changed". */
export function triggerText(trigger: string): string {
  const i = trigger.indexOf(":");
  const kind = i < 0 ? trigger : trigger.slice(0, i);
  const id = i < 0 ? "" : trigger.slice(i + 1);
  switch (kind) {
    case "entity":
      return t("{id} changed", { id });
    case "timer":
      return t("timer of {id}", { id });
    case "cycle":
      return t("cycle");
    case "start":
      return t("plan start");
    case "hand":
      return t("manual mode");
    case "force":
      return t("force");
    case "tune":
      return t("online change");
    case "demo":
      return t("blinds demo");
    case "ref":
      return t("page reference {id}", { id });
    case "forecast":
      return t("forecast of {id}", { id });
    case "net":
      return t("answer to {id}", { id });
    case "net_in":
      return t("message to {id}", { id });
    case "poll":
      return t("poll of {id}", { id });
    case "ask":
      return t("answer to question {id}", { id });
    case "sheet":
      return t("sheet {id} switched on", { id });
    case "sheet_off":
      return t("sheet {id} switched off", { id });
    case "":
      return "";
    default:
      return trigger;
  }
}

export function kindText(kind: string): string {
  switch (kind) {
    case "write":
      return t("Write");
    case "write_blocked":
      return t("Blocked write");
    case "write_failed":
      return t("Failed write");
    case "hand":
      return t("Manual mode");
    case "force":
      return t("Force");
    case "tune":
      return t("Online change");
    case "plan":
      return t("Plan");
    case "save":
      return t("Saved");
    case "block_error":
      return t("Block error");
    case "shelly":
      return t("Shelly");
    default:
      return kind;
  }
}

/** Known English service errors shown in the user's language (anything else stays as the system wrote it). */
const KNOWN_ERRORS = ["value out of range"];

export function errorText(text: string): string {
  return KNOWN_ERRORS.reduce((acc, k) => (acc.includes(k) ? acc.replace(k, t(k)) : acc), text);
}

/** The plan state word of a ``plan`` entry (``text`` = "started", "error: …", …). */
function planText(text: string): string {
  const i = text.indexOf(":");
  const word = i < 0 ? text : text.slice(0, i);
  const rest = i < 0 ? "" : text.slice(i + 1).trim();
  const words: Record<string, string> = {
    started: t("started"),
    stopped: t("stopped"),
    deleted: t("deleted"),
    promoted: t("now the last working version"),
    error: t("stopped with an error"),
    fallback: t("runs its last working version"),
    "sheet off": t("sheet switched off"),
    "demo started": t("blinds demo started"),
    "demo ended": t("blinds demo ended"),
    "sheet on": t("sheet switched on"),
  };
  const head = words[word] ?? word;
  return rest ? `${head}: ${rest}` : head;
}

/** One line describing an entry (without time, plan and kind). */
export function eventMessage(e: EventEntry): string {
  const change = `${valueText(e.old)} → ${valueText(e.new)}`;
  const target = e.block ? (e.port ? `${e.block}.${e.port}` : e.block) : "";
  switch (e.kind) {
    case "write":
      if (e.text === "restore") return t("{entity}: {change} (set back after the blinds demo)", { entity: e.entity, change });
      return t("{entity}: {change}", { entity: e.entity, change });
    case "write_blocked":
      if (e.text === "demo") return t("{entity}: {value} not written (a blinds demo drives the cover)", { entity: e.entity, value: valueText(e.new) });
      return t("{entity}: {value} not written (write protection)", { entity: e.entity, value: valueText(e.new) });
    case "write_failed":
      return t("{entity}: {value} refused: {error}", { entity: e.entity, value: valueText(e.new), error: errorText(e.text) });
    case "hand":
      return e.new === null || e.new === undefined
        ? t("{target}: manual mode off", { target })
        : t("{target}: manual {value}", { target, value: valueText(e.new) });
    case "force":
      return e.new === null || e.new === undefined
        ? t("{target}: released", { target })
        : t("{target}: forced to {value}", { target, value: valueText(e.new) });
    case "tune":
      return t("{target}: {what} changed (rev {rev})", { target, what: e.text, rev: valueText(e.new) });
    case "plan":
      return e.new !== null && e.new !== undefined ? `${planText(e.text)} (rev ${valueText(e.new)})` : planText(e.text);
    case "save":
      return e.text === "type"
        ? t("block type {id} saved (rev {rev})", { id: e.block, rev: valueText(e.new) })
        : t("saved (rev {rev})", { rev: valueText(e.new) });
    case "block_error":
      return t("{target}: {error}", { target, error: errorText(e.text) });
    default:
      return e.text;
  }
}

/** Plan and block an entry is about; a block inside a block type instance selects the instance. */
export function eventTarget(e: EventEntry): { plan: string; block: string } | null {
  if (!e.plan) return null;
  return { plan: e.plan, block: e.block ? e.block.split("/")[0] : "" };
}
