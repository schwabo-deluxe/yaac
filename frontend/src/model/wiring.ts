/** Wire rules and commands: type check, one driver per input, cycles, negation. Pure, no DOM. */

import { t } from "../i18n";
import { inputsOf, ports, type PortPos, type XY } from "./geometry";
import { sameWire, type Command, type PlanModel } from "./plan-model";
import type { PortType, WireData } from "./types";
import { entryOf } from "./code-block";
import { isBundle } from "./bundle";
import { jumpEdges } from "./jumps";

export type PortDir = "in" | "out";

export interface PortHit extends PortPos {
  id: string;
}

/** Same rule as the engine: identical types, INT and BOOL (0/1) widen to REAL; REAL->BOOL needs a converter. */
export function compatible(src: PortType, dst: PortType): boolean {
  return src === dst || ((src === "INT" || src === "BOOL") && dst === "REAL");
}

export function portType(m: PlanModel, id: string, port: string, dir: PortDir): PortType | undefined {
  const b = m.block(id);
  const e = b && entryOf(m.catalog, b);
  return dir === "in" ? (b && inputsOf(e, b.params)[port]) : e?.outputs[port];
}

/** Whether a port carries a bundle (own colour; a wire takes the colour of its source). */
export function bundlePort(m: PlanModel, id: string, port: string, dir: PortDir): boolean {
  const b = m.block(id);
  return isBundle(b && entryOf(m.catalog, b), dir, port);
}

export function wireKey(w: WireData): string {
  return `${w.from[0]}.${w.from[1]}>${w.to[0]}.${w.to[1]}`;
}

/** Net id of a source port (all wires from one output form a net). */
export function netKey(from: [string, string]): string {
  return `${from[0]}.${from[1]}`;
}

/** Manual bus x of a net, if set. */
export function netX(m: PlanModel, net: string): number | undefined {
  return m.plan.wires.find((w) => netKey(w.from) === net && w.x !== undefined)?.x;
}

export function driverOf(m: PlanModel, id: string, port: string): WireData | undefined {
  return m.plan.wires.find((w) => w.to[0] === id && w.to[1] === port);
}

/** True if a wire src -> dst closes a loop over existing undelayed wires (``ignore`` excluded). */
export function createsCycle(m: PlanModel, src: string, dst: string, ignore?: WireData): boolean {
  const next = new Map<string, string[]>();
  for (const w of m.plan.wires) {
    if (w.delay || (ignore && sameWire(w, ignore))) continue;
    (next.get(w.from[0]) ?? next.set(w.from[0], []).get(w.from[0])!).push(w.to[0]);
  }
  // a jump mark is a wire too (JUMP_OUT -> each JUMP_IN of its name)
  for (const [a, b] of jumpEdges(m.plan)) (next.get(a) ?? next.set(a, []).get(a)!).push(b);
  const seen = new Set<string>();
  const stack = [dst];
  while (stack.length) {
    const id = stack.pop()!;
    if (id === src) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(next.get(id) ?? []));
  }
  return false;
}

export type Check =
  | { ok: true; wire: WireData; replaces?: WireData }
  | { ok: false; reason: string };

/**
 * Validate a connection between two ports given in any order (one in, one out).
 * ``ignore`` is a wire being re-routed (treated as absent).
 */
export function checkConnection(m: PlanModel, a: PortHit, b: PortHit, ignore?: WireData): Check {
  if (a.dir === b.dir) return { ok: false, reason: a.dir === "in" ? t("Two inputs") : t("Two outputs") };
  const [src, dst] = a.dir === "out" ? [a, b] : [b, a];
  const st = portType(m, src.id, src.name, "out");
  const dt = portType(m, dst.id, dst.name, "in");
  if (!st || !dt) return { ok: false, reason: t("Unknown port") };
  const stale = (h: PortHit) => !!m.catalog.get(m.block(h.id)?.type ?? "")?.stale?.includes(h.name);
  if (stale(src) || stale(dst)) return { ok: false, reason: t("no longer in the block type – remove the wire") };
  if (!compatible(st, dt)) return { ok: false, reason: t("{a} → {b} needs a conversion block", { a: st, b: dt }) };
  const wire: WireData = { from: [src.id, src.name], to: [dst.id, dst.name] };
  const existing = driverOf(m, dst.id, dst.name);
  const replaces = existing && !(ignore && sameWire(existing, ignore)) ? existing : undefined;
  if (replaces && sameWire(replaces, wire)) return { ok: false, reason: t("Already connected") };
  if (createsCycle(m, src.id, dst.id, replaces ?? ignore)) wire.delay = true;
  const x = netX(m, netKey(wire.from));
  if (x !== undefined) wire.x = x;
  return { ok: true, wire, replaces };
}

/** Nearest port of the given direction within ``radius`` (world units) of ``p``. */
export function portAt(m: PlanModel, p: XY, radius: number, dir?: PortDir): PortHit | null {
  let best: PortHit | null = null;
  let bestD = radius;
  for (const b of m.plan.blocks) {
    for (const pp of ports(b, entryOf(m.catalog, b))) {
      if (dir && pp.dir !== dir) continue;
      const d = Math.hypot(pp.x - p.x, pp.y - p.y);
      if (d <= bestD) {
        bestD = d;
        best = { ...pp, id: b.id };
      }
    }
  }
  return best;
}

// -- commands -------------------------------------------------------------------

/** Replace a set of wires by another set (covers connect, re-route, delete). */
export class ChangeWires implements Command {
  private removedAt: { index: number; wire: WireData }[] = [];

  constructor(
    readonly remove: WireData[],
    readonly add: WireData[],
    readonly label = t("Change wires"),
  ) {}

  do(m: PlanModel): void {
    this.removedAt = [];
    m.plan.wires.forEach((wire, index) => {
      if (this.remove.some((r) => sameWire(r, wire))) this.removedAt.push({ index, wire });
    });
    m.plan.wires = m.plan.wires.filter((w) => !this.remove.some((r) => sameWire(r, w)));
    m.plan.wires.push(...structuredClone(this.add));
  }

  undo(m: PlanModel): void {
    m.plan.wires = m.plan.wires.filter((w) => !this.add.some((a) => sameWire(a, w)));
    for (const { index, wire } of this.removedAt) m.plan.wires.splice(index, 0, wire);
  }
}

/** Set (or clear with ``undefined``) the manual bus x of all wires of a net. */
export class SetNetX implements Command {
  label = t("Move junction");
  private prev: (number | undefined)[] = [];

  constructor(
    readonly net: string,
    readonly x: number | undefined,
  ) {}

  private wires(m: PlanModel): WireData[] {
    return m.plan.wires.filter((w) => netKey(w.from) === this.net);
  }

  do(m: PlanModel): void {
    const ws = this.wires(m);
    this.prev = ws.map((w) => w.x);
    for (const w of ws) {
      if (this.x === undefined) delete w.x;
      else w.x = this.x;
    }
  }

  undo(m: PlanModel): void {
    this.wires(m).forEach((w, i) => {
      if (this.prev[i] === undefined) delete w.x;
      else w.x = this.prev[i];
    });
  }
}

/** Per-wire layout coordinate of a backward wire: middle segment y, vertical next to source / target. */
export type WireCoord = "y" | "xa" | "xb";

/** Set (or clear with ``undefined``) a manual layout coordinate of one backward wire. */
export class SetWireCoord implements Command {
  label = t("Move wire");
  private prev: number | undefined;

  constructor(
    readonly key: string,
    readonly field: WireCoord,
    readonly value: number | undefined,
  ) {}

  private wire(m: PlanModel): WireData | undefined {
    return m.plan.wires.find((w) => wireKey(w) === this.key);
  }

  private set(w: WireData, v: number | undefined): void {
    if (v === undefined) delete w[this.field];
    else w[this.field] = v;
  }

  do(m: PlanModel): void {
    const w = this.wire(m);
    if (!w) return;
    this.prev = w[this.field];
    this.set(w, this.value);
  }

  undo(m: PlanModel): void {
    const w = this.wire(m);
    if (w) this.set(w, this.prev);
  }
}

/** Toggle the negation circle on a BOOL input. */
export class ToggleNegation implements Command {
  label = t("Negate");
  constructor(
    readonly id: string,
    readonly port: string,
  ) {}

  private flip(m: PlanModel): void {
    const b = m.block(this.id);
    if (!b) return;
    const neg = new Set(b.neg ?? []);
    if (neg.has(this.port)) neg.delete(this.port);
    else neg.add(this.port);
    if (neg.size) b.neg = [...neg].sort();
    else delete b.neg;
  }

  do(m: PlanModel): void {
    this.flip(m);
  }

  undo(m: PlanModel): void {
    this.flip(m);
  }
}

/** Run several commands as one undo step. */
export class Batch implements Command {
  constructor(
    readonly cmds: Command[],
    readonly label = t("Change"),
  ) {}

  do(m: PlanModel): void {
    for (const c of this.cmds) c.do(m);
  }

  undo(m: PlanModel): void {
    for (const c of [...this.cmds].reverse()) c.undo(m);
  }
}
