/** Automatic arrangement ("Anordnen"): layered left-to-right layouts, several variants ranked by quality. */

import { blockSize, GRID, NOTE, ports, snap } from "./geometry";
import type { Command, PlanModel } from "./plan-model";
import type { BlockData, WireData } from "./types";

export type Positions = Map<string, { x: number; y: number }>;

export interface Variant {
  name: string;
  pos: Positions;
  score: number;
}

interface Options {
  name: string;
  gap: number;
  /** Initial order inside a layer. */
  order: "y" | "id" | "reverse";
  /** Place sinks (no outputs used) in the last layer. */
  sinksRight: boolean;
  /** Align a block with its sources (straight wires) or stack compactly. */
  align: boolean;
  sweeps: number;
}

const VARIANTS: Options[] = [
  { name: "ausgerichtet", gap: 80, order: "y", sinksRight: true, align: true, sweeps: 4 },
  { name: "kompakt", gap: 50, order: "y", sinksRight: false, align: false, sweeps: 4 },
  { name: "weit", gap: 130, order: "y", sinksRight: true, align: true, sweeps: 8 },
  { name: "ausgerichtet, Ausgänge mittig", gap: 80, order: "y", sinksRight: false, align: true, sweeps: 4 },
  { name: "nach Namen", gap: 80, order: "id", sinksRight: true, align: true, sweeps: 2 },
  { name: "umgekehrt", gap: 80, order: "reverse", sinksRight: true, align: true, sweeps: 6 },
  { name: "kompakt, Ausgänge rechts", gap: 50, order: "id", sinksRight: true, align: false, sweeps: 6 },
];

const VGAP = 30;

/** Layer per block: longest path from sources, cycles broken by DFS order. */
function layers(ids: string[], wires: WireData[], sinksRight: boolean): Map<string, number> {
  const succ = new Map(ids.map((id) => [id, [] as string[]]));
  for (const w of wires) if (w.from[0] !== w.to[0]) succ.get(w.from[0])?.push(w.to[0]);
  // remove back edges
  const state = new Map<string, number>();
  const dag = new Map(ids.map((id) => [id, [] as string[]]));
  const visit = (id: string) => {
    state.set(id, 1);
    for (const n of succ.get(id)!) {
      if (state.get(n) === 1) continue;
      dag.get(id)!.push(n);
      if (!state.has(n)) visit(n);
    }
    state.set(id, 2);
  };
  ids.forEach((id) => !state.has(id) && visit(id));
  const layer = new Map(ids.map((id) => [id, 0]));
  const topo: string[] = [];
  const seen = new Set<string>();
  const post = (id: string) => {
    seen.add(id);
    dag.get(id)!.forEach((n) => !seen.has(n) && post(n));
    topo.push(id);
  };
  ids.forEach((id) => !seen.has(id) && post(id));
  topo.reverse();
  for (const id of topo) for (const n of dag.get(id)!) layer.set(n, Math.max(layer.get(n)!, layer.get(id)! + 1));
  if (sinksRight) {
    const max = Math.max(0, ...layer.values());
    for (const id of ids) if (!dag.get(id)!.length && [...dag.values()].some((s) => s.includes(id))) layer.set(id, max);
  }
  return layer;
}

function layout(blocks: BlockData[], wires: WireData[], m: PlanModel, o: Options): Positions {
  const ids = blocks.map((b) => b.id);
  const byId = new Map(blocks.map((b) => [b.id, b] as const));
  const layer = layers(ids, wires, o.sinksRight);
  const n = Math.max(0, ...layer.values()) + 1;
  const cols: string[][] = Array.from({ length: n }, () => []);
  const init = [...blocks].sort((a, b) =>
    o.order === "id" ? a.id.localeCompare(b.id) : o.order === "reverse" ? b.y - a.y || b.x - a.x : a.y - b.y || a.x - b.x,
  );
  for (const b of init) cols[layer.get(b.id)!].push(b.id);
  const preds = new Map(ids.map((id) => [id, [] as string[]]));
  const succs = new Map(ids.map((id) => [id, [] as string[]]));
  for (const w of wires) {
    preds.get(w.to[0])?.push(w.from[0]);
    succs.get(w.from[0])?.push(w.to[0]);
  }
  // barycenter sweeps
  const index = () => new Map(cols.flatMap((c) => c.map((id, i) => [id, i] as const)));
  for (let s = 0; s < o.sweeps; s++) {
    const down = s % 2 === 0;
    const order = down ? cols.slice(1) : cols.slice(0, -1).reverse();
    for (const col of order) {
      const idx = index();
      const bary = (id: string) => {
        const ns = (down ? preds : succs).get(id)!.filter((x) => idx.has(x));
        return ns.length ? ns.reduce((a, x) => a + idx.get(x)!, 0) / ns.length : idx.get(id)!;
      };
      const val = new Map(col.map((id) => [id, bary(id)] as const));
      col.sort((a, b) => val.get(a)! - val.get(b)!);
    }
  }
  // coordinates
  const size = (id: string) => {
    const b = byId.get(id)!;
    return blockSize(m.catalog.get(b.type), b.params, b.comment);
  };
  const pos: Positions = new Map();
  let x = 0;
  for (const col of cols) {
    const w = Math.max(0, ...col.map((id) => size(id).w));
    let y = 0;
    for (const id of col) {
      const b = byId.get(id)!;
      let want = y;
      if (o.align) {
        // first wired input lines up with its source port (straight wire)
        const w0 = wires.find((wi) => wi.to[0] === id && pos.has(wi.from[0]));
        if (w0) {
          const src = byId.get(w0.from[0])!;
          const sp = pos.get(src.id)!;
          const so = ports({ ...src, ...sp }, m.catalog.get(src.type)).find((p) => p.dir === "out" && p.name === w0.from[1]);
          const ti = ports({ ...b, x: 0, y: 0 }, m.catalog.get(b.type)).find((p) => p.dir === "in" && p.name === w0.to[1]);
          if (so && ti) want = Math.max(y, so.y - ti.y);
        }
      }
      const yy = snap(want);
      pos.set(id, { x: snap(x), y: yy });
      y = yy + size(id).h + VGAP + (b.comment ? 30 : 14);
    }
    x += w + o.gap;
  }
  return pos;
}

/** Crossings + bends + total wire length (lower is better). */
export function score(blocks: BlockData[], wires: WireData[], m: PlanModel, pos: Positions): number {
  const at = new Map(blocks.map((b) => [b.id, { ...b, ...(pos.get(b.id) ?? {}) }] as const));
  const segs: { x1: number; y1: number; x2: number; y2: number }[] = [];
  let len = 0;
  let bends = 0;
  let back = 0;
  for (const w of wires) {
    const a = at.get(w.from[0]);
    const b = at.get(w.to[0]);
    if (!a || !b) continue;
    const p = ports(a, m.catalog.get(a.type)).find((q) => q.dir === "out" && q.name === w.from[1]);
    const q = ports(b, m.catalog.get(b.type)).find((r) => r.dir === "in" && r.name === w.to[1]);
    if (!p || !q) continue;
    segs.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y });
    len += Math.abs(q.x - p.x) + Math.abs(q.y - p.y);
    if (Math.abs(q.y - p.y) > 1) bends++;
    if (q.x < p.x) back++;
  }
  let cross = 0;
  for (let i = 0; i < segs.length; i++)
    for (let j = i + 1; j < segs.length; j++) {
      const s = segs[i];
      const t = segs[j];
      const ox = Math.min(s.x2, t.x2) - Math.max(s.x1, t.x1);
      if (ox > 0 && (s.y1 - t.y1) * (s.y2 - t.y2) < 0) cross++;
    }
  return cross * 1000 + back * 500 + bends * 40 + len / 10;
}

/** Distinct variants for the blocks, best first, anchored at the blocks' current top-left. */
export function arrangeVariants(blocks: BlockData[], wires: WireData[], m: PlanModel): Variant[] {
  const movable = blocks.filter((b) => b.type !== NOTE);
  if (movable.length < 2) return [];
  const ids = new Set(movable.map((b) => b.id));
  const inner = wires.filter((w) => ids.has(w.from[0]) && ids.has(w.to[0]));
  const x0 = Math.min(...movable.map((b) => b.x));
  const y0 = Math.min(...movable.map((b) => b.y));
  const seen = new Set<string>();
  const out: Variant[] = [];
  for (const o of VARIANTS) {
    const raw = layout(movable, inner, m, o);
    const pos: Positions = new Map([...raw].map(([id, p]) => [id, { x: snap(p.x + x0, GRID), y: snap(p.y + y0, GRID) }]));
    const key = [...pos].map(([id, p]) => `${id}:${p.x},${p.y}`).join(";");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name: o.name, pos, score: score(movable, inner, m, pos) });
  }
  return out.sort((a, b) => a.score - b.score);
}

/** Set absolute positions (one undo step). */
export class SetPositions implements Command {
  private prev: Positions = new Map();
  constructor(
    readonly pos: Positions,
    public label = "Anordnen",
  ) {}
  do(m: PlanModel): void {
    for (const [id, p] of this.pos) {
      const b = m.block(id);
      if (!b) continue;
      this.prev.set(id, { x: b.x, y: b.y });
      b.x = p.x;
      b.y = p.y;
    }
  }
  undo(m: PlanModel): void {
    for (const [id, p] of this.prev) {
      const b = m.block(id);
      if (b) Object.assign(b, p);
    }
  }
}
