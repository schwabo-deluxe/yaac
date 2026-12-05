/**
 * Interchangeable inputs (catalog ``commutative``, e.g. the inputs of + × & ≥1 MIN MAX): which wire
 * ends at which of them makes no difference to the plan, so the wires can be put in the order of
 * their sources (top down) and no longer cross in front of the block. Pure, no DOM.
 */

import { t } from "../i18n";
import { entryOf } from "./code-block";
import { inputsOf, isForward, ports, type XY } from "./geometry";
import type { Command, PlanModel } from "./plan-model";
import type { BlockData, CatalogEntry, Value, WireData } from "./types";

type Cat = Pick<PlanModel, "catalog">;

/** Inputs of one block that change places: old port -> new port (a permutation of these ports). */
export interface InputSwap {
  id: string;
  map: Record<string, string>;
}

/** A wire as drawn: its target input, the source port (``a``) and the target port (``b``). */
export interface WireEnd {
  to: [string, string];
  a: XY;
  b: XY;
  /** Where the wire comes in at the block's side (``approachY`` of its route), else the source height. */
  via?: number;
}

/**
 * The height the wire approaches its input from: where its last vertical part starts (the row of its
 * detour lane, of the trunk next to the block, of the source row for a bus), the input's own height
 * when it runs straight in. Wires that come in from below or above the block are ordered by this, not
 * by the height of their sources.
 */
export function approachY(pts: XY[]): number {
  const n = pts.length;
  if (n >= 4 && pts[n - 2].x === pts[n - 3].x && pts[n - 2].y !== pts[n - 3].y) return pts[n - 3].y;
  return pts[n - 1].y;
}

/** The interchangeable inputs an instance has (variadic blocks: the used ones), none when fewer than two. */
export function commutativePorts(entry: CatalogEntry | undefined, params: Record<string, Value> = {}): string[] {
  if (!entry?.commutative) return [];
  const have = inputsOf(entry, params);
  const group = entry.commutative.filter((p) => p in have);
  return group.length >= 2 ? group : [];
}

/** The ends of ``wires`` between ``blocks`` (at ``pos`` where given). */
export function wireEnds(blocks: BlockData[], wires: WireData[], m: Cat, pos?: Map<string, { x: number; y: number }>): WireEnd[] {
  const at = new Map(blocks.map((b) => [b.id, ports({ ...b, ...pos?.get(b.id) }, entryOf(m.catalog, b))] as const));
  const out: WireEnd[] = [];
  for (const w of wires) {
    const a = at.get(w.from[0])?.find((p) => p.dir === "out" && p.name === w.from[1]);
    const b = at.get(w.to[0])?.find((p) => p.dir === "in" && p.name === w.to[1]);
    if (a && b) out.push({ to: w.to, a, b });
  }
  return out;
}

/**
 * The swaps that put the wires on the interchangeable inputs of each block in the order of their
 * source ports, top down (equal heights keep their order); ``by`` "approach": in the order they come in
 * at the block (``WireEnd.via``, the source port height breaks ties). Only wires that come from the left change
 * places, and only among the inputs they use now: inputs without a wire (a constant, the default), a
 * wire coming back from the right and wires not in ``ends`` (hidden, from another selection) stay where
 * they are. A block whose inputs are type parameters is left alone.
 */
export function inputSwaps(blocks: BlockData[], m: Cat, ends: WireEnd[], by: "source" | "approach" = "source"): InputSwap[] {
  const into = new Map<string, WireEnd[]>();
  for (const e of ends) (into.get(e.to[0]) ?? into.set(e.to[0], []).get(e.to[0])!).push(e);
  const out: InputSwap[] = [];
  for (const b of blocks) {
    const es = into.get(b.id);
    if (!es || es.length < 2) continue;
    const group = commutativePorts(entryOf(m.catalog, b), b.params);
    if (!group.length || group.some((p) => b.tparams && p in b.tparams)) continue;
    const slots: { port: string; y: number; s: number; i: number }[] = [];
    for (const port of group) {
      const e = es.filter((x) => x.to[1] === port);
      if (e.length === 1 && isForward(e[0].a, e[0].b)) slots.push({ port, y: by === "approach" ? (e[0].via ?? e[0].a.y) : e[0].a.y, s: e[0].a.y, i: slots.length });
    }
    const sorted = [...slots].sort((p, q) => p.y - q.y || p.s - q.s || p.i - q.i);
    const map: Record<string, string> = {};
    sorted.forEach((s, k) => {
      if (s.port !== slots[k].port) map[s.port] = slots[k].port;
    });
    if (Object.keys(map).length) out.push({ id: b.id, map });
  }
  return out;
}

/** Copies of ``wires`` with the swaps applied (the originals stay as they are). */
export function swappedWires(wires: WireData[], swaps: InputSwap[]): WireData[] {
  const by = new Map(swaps.map((s) => [s.id, s.map] as const));
  return wires.map((w) => ({ ...w, to: [w.to[0], by.get(w.to[0])?.[w.to[1]] ?? w.to[1]] as [string, string] }));
}

/** ``b`` after ``a`` (both relative to the state before ``a``); ports that end where they started drop out. */
export function composeSwaps(a: InputSwap[], b: InputSwap[]): InputSwap[] {
  const first = new Map(a.map((s) => [s.id, s.map] as const));
  const then = new Map(b.map((s) => [s.id, s.map] as const));
  const out: InputSwap[] = [];
  for (const id of new Set([...first.keys(), ...then.keys()])) {
    const f = first.get(id) ?? {};
    const g = then.get(id) ?? {};
    const map: Record<string, string> = {};
    for (const p of new Set([...Object.keys(f), ...Object.keys(g)])) {
      const mid = f[p] ?? p;
      const q = g[mid] ?? mid;
      if (q !== p) map[p] = q;
    }
    if (Object.keys(map).length) out.push({ id, map });
  }
  return out;
}

/** The swaps that take everything back. */
export function inverseSwaps(swaps: InputSwap[]): InputSwap[] {
  return swaps.map((s) => ({ id: s.id, map: Object.fromEntries(Object.entries(s.map).map(([a, b]) => [b, a])) }));
}

/** Whether ``map`` only exchanges interchangeable inputs of ``b`` among themselves. */
function valid(m: PlanModel, b: BlockData, map: Record<string, string>): boolean {
  const group = new Set(commutativePorts(entryOf(m.catalog, b), b.params));
  const from = Object.keys(map);
  const to = new Set(Object.values(map));
  return from.every((p) => group.has(p) && to.has(p)) && to.size === from.length;
}

/**
 * Move what sits on interchangeable inputs to other inputs of the same block: the wire, and with it
 * the negation and the constant stored for that input (hidden while the wire is there). The plan
 * computes the same as before. A swap that is no permutation of interchangeable inputs is skipped.
 */
export class PermuteInputs implements Command {
  private prev: { b: BlockData; params: Record<string, Value>; neg: string[] | undefined }[] = [];
  private prevTo = new Map<WireData, [string, string]>();

  constructor(
    readonly swaps: InputSwap[],
    public label = t("Untangle inputs"),
  ) {}

  do(m: PlanModel): void {
    this.prev = [];
    this.prevTo.clear();
    for (const { id, map } of this.swaps) {
      const b = m.block(id);
      if (!b || !valid(m, b, map)) continue;
      this.prev.push({ b, params: b.params, neg: b.neg });
      const params: Record<string, Value> = {};
      for (const [k, v] of Object.entries(b.params)) if (!(k in map)) params[k] = v;
      for (const [k, v] of Object.entries(b.params)) if (k in map) params[map[k]] = v;
      b.params = params;
      if (b.neg?.some((p) => p in map)) b.neg = b.neg.map((p) => map[p] ?? p).sort();
      for (const w of m.plan.wires) {
        if (w.to[0] !== id || !(w.to[1] in map)) continue;
        this.prevTo.set(w, w.to);
        w.to = [id, map[w.to[1]]];
      }
    }
  }

  undo(): void {
    for (const { b, params, neg } of this.prev) {
      b.params = params;
      if (neg) b.neg = neg;
      else delete b.neg;
    }
    for (const [w, to] of this.prevTo) w.to = to;
  }
}

/** Crossings of wires of different nets (a horizontal part over a vertical one), shared parts of a net once. */
export function crossings(lines: { net: string; pts: XY[] }[]): number {
  const hs = new Map<string, { net: string; c: number; lo: number; hi: number }>();
  const vs = new Map<string, { net: string; c: number; lo: number; hi: number }>();
  for (const { net, pts } of lines)
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const h = p.y === q.y;
      const s = h ? { net, c: p.y, lo: Math.min(p.x, q.x), hi: Math.max(p.x, q.x) } : { net, c: p.x, lo: Math.min(p.y, q.y), hi: Math.max(p.y, q.y) };
      if (s.hi - s.lo >= 0.5) (h ? hs : vs).set(`${net}|${s.c}|${s.lo}|${s.hi}`, s);
    }
  let n = 0;
  const seen = new Set<string>();
  for (const h of hs.values())
    for (const v of vs.values()) {
      if (h.net === v.net || !(v.c > h.lo + 1 && v.c < h.hi - 1 && h.c > v.lo + 1 && h.c < v.hi - 1)) continue;
      const key = `${h.net}|${v.net}|${v.c}|${h.c}`;
      if (!seen.has(key)) {
        seen.add(key);
        n++;
      }
    }
  return n;
}

/** All orders of ``ports`` as swaps of one block (old port -> new port), the identity left out. */
export function permutations(id: string, ports: string[]): InputSwap[] {
  const out: InputSwap[] = [];
  const walk = (rest: string[], taken: string[]) => {
    if (!rest.length) {
      const map: Record<string, string> = {};
      taken.forEach((to, k) => {
        if (to !== ports[k]) map[ports[k]] = to;
      });
      if (Object.keys(map).length) out.push({ id, map });
      return;
    }
    rest.forEach((p, k) => walk([...rest.slice(0, k), ...rest.slice(k + 1)], [...taken, p]));
  };
  walk(ports, []);
  return out;
}
