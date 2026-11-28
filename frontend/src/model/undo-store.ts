/** Undo history that survives a reload: every step is kept as a small plan diff in browser storage. */

import type { Command, PlanModel } from "./plan-model";
import type { PlanData } from "./types";

type Pair = [unknown, unknown]; // [before, after]; null = absent
export interface PlanDiff {
  b?: Record<string, Pair>;
  w?: Record<string, Pair>;
  f?: Record<string, Pair>;
}

export interface StoredStep {
  label: string;
  d: PlanDiff;
  /** Hash of the plan after this step. */
  h: string;
  /** Time of the step (ms). */
  t: number;
}

interface Record_ {
  steps: StoredStep[];
  /** Rev and step count at the last save: a match after a reload even if the server normalized the plan. */
  saved?: { rev: number; n: number };
}

const PREFIX = "yaac-undo:";
const MAX_STEPS = 200;
const MAX_AGE = 30 * 24 * 3600 * 1000;
const MAX_CHARS = 600_000;
const MAX_PLANS = 20;
/** Top-level fields that change without an edit (server side). */
const SKIP = new Set(["blocks", "wires", "rev", "enabled"]);

const wireKey = (w: PlanData["wires"][number]) => `${w.from[0]}.${w.from[1]}>${w.to[0]}.${w.to[1]}`;

/** JSON with sorted keys, so equal plans give equal text. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v)
      .filter((k) => (v as Record<string, unknown>)[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  return JSON.stringify(v);
}

function hash(s: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36);
}

function fields(p: PlanData): Record<string, unknown> {
  return Object.fromEntries(Object.entries(p).filter(([k]) => !SKIP.has(k)));
}

/** Hash of a plan's content (order of blocks and wires, rev and enabled do not matter). */
export function planHash(p: PlanData): string {
  const blocks = Object.fromEntries(p.blocks.map((b) => [b.id, b]));
  const wires = Object.fromEntries(p.wires.map((w) => [wireKey(w), w]));
  return hash(stable({ f: fields(p), b: blocks, w: wires }));
}

function diffMap(a: Record<string, unknown>, b: Record<string, unknown>): Record<string, Pair> | undefined {
  const out: Record<string, Pair> = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k] === undefined ? null : a[k];
    const y = b[k] === undefined ? null : b[k];
    if (stable(x) !== stable(y)) out[k] = [structuredClone(x), structuredClone(y)];
  }
  return Object.keys(out).length ? out : undefined;
}

/** What changed from ``a`` to ``b``: blocks by id, wires by key, other fields by name. */
export function planDiff(a: PlanData, b: PlanData): PlanDiff {
  const d: PlanDiff = {};
  const bl = diffMap(Object.fromEntries(a.blocks.map((x) => [x.id, x])), Object.fromEntries(b.blocks.map((x) => [x.id, x])));
  const wi = diffMap(Object.fromEntries(a.wires.map((x) => [wireKey(x), x])), Object.fromEntries(b.wires.map((x) => [wireKey(x), x])));
  const fi = diffMap(fields(a), fields(b));
  if (bl) d.b = bl;
  if (wi) d.w = wi;
  if (fi) d.f = fi;
  return d;
}

/** Apply a diff in place; ``side`` 1 = forward (redo), 0 = backward (undo). Changed items keep their object. */
export function applyDiff(p: PlanData, d: PlanDiff, side: 0 | 1): void {
  const list = <T extends object>(arr: T[], key: (x: T) => string, changes: Record<string, Pair> | undefined) => {
    for (const [k, pair] of Object.entries(changes ?? {})) {
      const target = pair[side] as T | null;
      const i = arr.findIndex((x) => key(x) === k);
      if (!target) {
        if (i >= 0) arr.splice(i, 1);
      } else if (i >= 0) {
        const obj = arr[i] as Record<string, unknown>;
        for (const key_ of Object.keys(obj)) delete obj[key_];
        Object.assign(obj, structuredClone(target));
      } else arr.push(structuredClone(target));
    }
  };
  list(p.blocks, (b) => b.id, d.b);
  list(p.wires, wireKey, d.w);
  const rec = p as unknown as Record<string, unknown>;
  for (const [k, pair] of Object.entries(d.f ?? {})) {
    const v = pair[side];
    if (v === null) delete rec[k];
    else rec[k] = structuredClone(v);
  }
}

/** A step restored from storage. */
export class StoredCommand implements Command {
  label: string;
  constructor(readonly step: StoredStep) {
    this.label = step.label;
  }
  do(m: PlanModel): void {
    applyDiff(m.plan, this.step.d, 1);
  }
  undo(m: PlanModel): void {
    applyDiff(m.plan, this.step.d, 0);
  }
}

/** The stored steps of one plan. */
export class UndoStore {
  constructor(
    readonly planId: string,
    readonly storage: Storage,
  ) {}

  private get key(): string {
    return PREFIX + this.planId;
  }

  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(plan: PlanData): StoredStep[] {
    let rec: Record_;
    try {
      rec = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = rec.steps.map((s) => s.h).lastIndexOf(planHash(plan)) + 1;
    if (!n && rec.saved && rec.saved.rev === plan.rev) n = rec.saved.n;
    return rec.steps.slice(0, n);
  }

  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(steps: StoredStep[], saved?: { rev: number; n: number }): void {
    const now = Date.now();
    let keep = steps.filter((s) => now - s.t < MAX_AGE).slice(-MAX_STEPS);
    let cut = steps.length - keep.length;
    const text = () => {
      const sv = saved && saved.n - cut > 0 ? { ...saved, n: saved.n - cut } : undefined;
      return JSON.stringify({ steps: keep, saved: sv });
    };
    while (keep.length && text().length > MAX_CHARS) {
      const drop = Math.ceil(keep.length / 4);
      keep = keep.slice(drop);
      cut += drop;
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (!keep.length) this.storage.removeItem(this.key);
        else this.storage.setItem(this.key, text());
        this.prune();
        return;
      } catch {
        // quota: drop other plans' histories first, then half of this one
        if (attempt === 0) this.prune(1);
        else {
          const drop = Math.ceil(keep.length / 2);
          keep = keep.slice(drop);
          cut += drop;
        }
      }
    }
  }

  /** Keep the histories of the most recently edited plans only. */
  private prune(max = MAX_PLANS): void {
    const all: { key: string; t: number }[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (!key?.startsWith(PREFIX) || key === this.key) continue;
      try {
        const steps = (JSON.parse(this.storage.getItem(key)!) as Record_).steps;
        all.push({ key, t: steps.at(-1)?.t ?? 0 });
      } catch {
        all.push({ key, t: 0 });
      }
    }
    all.sort((a, b) => b.t - a.t);
    for (const { key } of all.slice(Math.max(0, max - 1))) this.storage.removeItem(key);
  }
}
