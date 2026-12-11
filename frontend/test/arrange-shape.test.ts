import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { entryOf } from "../src/model/code-block";
import { blockRect, intersects, ports, textRects, type Rect } from "../src/model/geometry";
import { arrangeVariants, extent, problems, routesAt, type Positions } from "../src/model/layout";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { emptyPlan, type BlockData, type PlanData, type WireData } from "../src/model/types";

const cat = catalogMap(CATALOG);

/**
 * A PY block ``id`` with ``n`` inputs, each fed by a source of its own: constants, or RGBWW blocks
 * where ``mixed`` says so (``true``: every third one).
 */
function fan(p: PlanData, id: string, n: number, mixed: boolean | ((i: number) => boolean) = false): void {
  const data = (i: number) => (typeof mixed === "function" ? mixed(i) : mixed && i % 3 === 1);
  const inputs = Array.from({ length: n }, (_, i) => ({ name: `i${i}`, type: data(i) ? "DATA" : "REAL" }));
  p.blocks.push({ id, type: "PY", x: 0, y: 0, params: { code: "y = 0", ports: { in: inputs, out: [{ name: "y", type: "REAL" }] } } });
  for (let i = 0; i < n; i++) {
    const src = `${id}${i}`;
    p.blocks.push(
      data(i)
        ? { id: src, type: "RGBWW", x: 0, y: 0, params: {}, comment: "colour and brightness" }
        : { id: src, type: "CONST", x: 0, y: 0, params: { value: i }, comment: `constant number ${i} with a comment of some length` },
    );
    p.wires.push({ from: [src, data(i) ? "LIGHT" : "OUT"], to: [id, `i${i}`] });
  }
}

function drop(p: PlanData, id: string): void {
  p.blocks = p.blocks.filter((b) => b.id !== id);
  p.wires = p.wires.filter((w) => w.from[0] !== id);
}

/** First variant of the arranged plan with what the tests look at. */
function arranged(p: PlanData) {
  const m = new PlanModel(p, cat);
  const [v] = arrangeVariants(p.blocks, p.wires, m);
  const at = (id: string) => ({ ...p.blocks.find((b) => b.id === id)!, ...v.pos.get(id)! });
  const rects = (b: BlockData) => [blockRect(b, entryOf(m.catalog, b)), ...textRects(b, entryOf(m.catalog, b))].filter((r): r is Rect => !!r);
  const overlaps: string[] = [];
  for (const a of p.blocks)
    for (const b of p.blocks)
      if (a.id < b.id && rects(at(a.id)).some((r) => rects(at(b.id)).some((q) => intersects(r, q)))) overlaps.push(`${a.id}/${b.id}`);
  // the wired output of a source
  const out = (id: string) => ports(at(id), entryOf(m.catalog, at(id))).find((q) => q.dir === "out" && p.wires.some((w) => w.from[0] === id && w.from[1] === q.name))!;
  const size = (id: string) => blockRect(at(id), entryOf(m.catalog, at(id)));
  const { w, h } = extent(v.pos, p.blocks, m);
  /** Bottom of a block and the texts below it. */
  const bottom = (id: string) => Math.max(...rects(at(id)).map((q) => q.y + q.h));
  return { m, pos: v.pos, at, out, size, bottom, overlaps, tall: h / w, left: problems(v.pos, p.blocks, p.wires, m) };
}

/** Crossings between the routed wires of different nets. */
function crossings(pos: Positions, blocks: BlockData[], wires: WireData[], m: PlanModel): number {
  const { routes, nets } = routesAt(pos, blocks, wires, m);
  const segs = routes.flatMap((pts, k) => pts.slice(1).map((q, i) => ({ net: nets[k], a: pts[i], b: q })));
  const inside = (c: number, p: number, q: number) => c > Math.min(p, q) + 1 && c < Math.max(p, q) - 1;
  let n = 0;
  for (const s of segs)
    for (const t of segs)
      if (s.net !== t.net && s.a.y === s.b.y && t.a.x === t.b.x && inside(t.a.x, s.a.x, s.b.x) && inside(s.a.y, t.a.y, t.b.y)) n++;
  return n;
}

describe("arrange keeps the sheet in shape", () => {
  it("a big fan-in is folded into staggered columns instead of one tall stack", () => {
    for (const mixed of [false, true]) {
      const p = emptyPlan("p", "P");
      fan(p, "a", 25, mixed);
      p.blocks.push({ id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} });
      p.wires.push({ from: ["a", "y"], to: ["out", "IN"] });
      const r = arranged(p);
      expect(r.tall, `mixed ${mixed}`).toBeLessThanOrEqual(2);
      expect(r.tall).toBeGreaterThan(0.5);
      expect(r.overlaps).toEqual([]);
      expect(r.left).toEqual([]);
      expect(crossings(r.pos, p.blocks, p.wires, r.m)).toBe(0);
      const srcs = Array.from({ length: 25 }, (_, i) => `a${i}`);
      // several columns, all left of the block they feed
      expect(new Set(srcs.map((id) => r.at(id).x)).size).toBeGreaterThan(1);
      for (const id of srcs) expect(r.at(id).x).toBeLessThan(r.at("a").x);
      // the outputs keep the order of the inputs top-down, so the buses form one staircase
      const ys = srcs.map((id) => r.out(id).y);
      expect(ys).toEqual([...ys].sort((x, y) => x - y));
      // the block stays on top, right of its sources (level with the first one)
      expect(r.at("a").y).toBeLessThanOrEqual(Math.min(...srcs.map((id) => r.at(id).y)));
    }
  });

  it("the folded stack of a second block stands below the block before it", () => {
    const p = emptyPlan("p", "P");
    fan(p, "a", 14);
    fan(p, "b", 16);
    drop(p, "b0");
    p.wires.push({ from: ["a", "y"], to: ["b", "i0"] });
    p.blocks.push({ id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} });
    p.wires.push({ from: ["b", "y"], to: ["out", "IN"] });
    const r = arranged(p);
    expect(r.tall).toBeLessThanOrEqual(2);
    expect(r.overlaps).toEqual([]);
    expect(r.left).toEqual([]);
    expect(crossings(r.pos, p.blocks, p.wires, r.m)).toBe(0);
    // a feeds b straight; b's sources between the two, below a
    expect(r.out("a").y).toBe(ports(r.at("b"), entryOf(r.m.catalog, r.at("b"))).find((q) => q.name === "i0")!.y);
    for (let i = 1; i < 16; i++) {
      expect(r.at(`b${i}`).x, `b${i}`).toBeGreaterThanOrEqual(r.at("a").x);
      expect(r.at(`b${i}`).x).toBeLessThan(r.at("b").x);
      expect(r.at(`b${i}`).y).toBeGreaterThan(r.at("a").y);
    }
    for (let i = 0; i < 14; i++) expect(r.at(`a${i}`).x).toBeLessThan(r.at("a").x);
  });

  it("sources of one size zigzag in two interlocking columns, each run of a size in a pair of its own", () => {
    // like a hand-drawn sheet: seven light colours, then six constants into one block, which feeds the next one
    const p = emptyPlan("p", "P");
    fan(p, "a", 13, (i) => i < 7);
    fan(p, "b", 17);
    drop(p, "b0");
    p.wires.push({ from: ["a", "y"], to: ["b", "i0"] });
    p.blocks.push({ id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} });
    p.wires.push({ from: ["b", "y"], to: ["out", "IN"] });
    const r = arranged(p);
    expect(r.tall).toBeLessThanOrEqual(1.25);
    expect(r.tall).toBeGreaterThan(0.45);
    expect(r.overlaps).toEqual([]);
    expect(r.left).toEqual([]);
    expect(crossings(r.pos, p.blocks, p.wires, r.m)).toBe(0);
    const ids = Array.from({ length: 13 }, (_, i) => `a${i}`);
    const [lights, consts] = [ids.slice(0, 7), ids.slice(7)];
    for (const run of [lights, consts]) {
      // two columns, the sources in them by turns
      const xs = [...new Set(run.map((id) => r.at(id).x))];
      expect(xs.length, run[0]).toBe(2);
      for (let i = 1; i < run.length; i++) expect(r.at(run[i]).x, run[i]).not.toBe(r.at(run[i - 1]).x);
      // like a zip: each one starts before the one before it (texts included) ends, its output below that one's
      for (let i = 1; i < run.length; i++) {
        expect(r.at(run[i]).y, run[i]).toBeLessThan(r.bottom(run[i - 1]));
        expect(r.out(run[i]).y, run[i]).toBeGreaterThan(r.out(run[i - 1]).y);
      }
    }
    // less high than the bare blocks one below the other (let alone their texts)
    const top = Math.min(...lights.map((id) => r.at(id).y));
    const bottom = Math.max(...lights.map((id) => r.at(id).y + r.size(id).h));
    expect(bottom - top).toBeLessThan(0.8 * lights.reduce((s, id) => s + r.size(id).h, 0));
    // the constants: below the lights, in columns of their own closer to the block they feed
    for (const id of consts) expect(r.at(id).y, id).toBeGreaterThan(Math.max(...lights.map((l) => r.at(l).y)));
    const right = (run: string[]) => Math.max(...run.map((id) => r.at(id).x + r.size(id).w));
    expect(right(consts)).toBeGreaterThan(right(lights));
    expect(right(consts)).toBeLessThan(r.at("a").x);
    // every wire of a far column runs through a gap of the near one
    for (const run of [lights, consts]) {
      const near = Math.max(...run.map((id) => r.at(id).x));
      for (const far of run.filter((id) => r.at(id).x < near))
        for (const id of run.filter((n) => r.at(n).x === near)) {
          const y = r.out(far).y;
          expect(y < r.at(id).y || y > r.at(id).y + r.size(id).h, `${far} past ${id}`).toBe(true);
        }
    }
  });

  it("leaves at least 120 px between a block and the next column", () => {
    const p = emptyPlan("p", "P");
    fan(p, "a", 3);
    p.blocks.push({ id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} });
    p.wires.push({ from: ["a", "y"], to: ["out", "IN"] });
    const r = arranged(p);
    for (const id of ["a0", "a1", "a2"]) expect(r.at("a").x - (r.at(id).x + r.size(id).w), id).toBeGreaterThanOrEqual(120);
    expect(r.at("out").x - (r.at("a").x + r.size("a").w)).toBeGreaterThanOrEqual(120);
  });

  it("of the layouts in shape the best one wins: no more columns than it takes", () => {
    const p = emptyPlan("p", "P");
    fan(p, "a", 12);
    p.blocks.push({ id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} });
    p.wires.push({ from: ["a", "y"], to: ["out", "IN"] });
    const r = arranged(p);
    const srcs = Array.from({ length: 12 }, (_, i) => `a${i}`);
    expect(r.tall).toBeLessThanOrEqual(1.25);
    expect(r.tall).toBeGreaterThan(0.45);
    expect(new Set(srcs.map((id) => r.at(id).x)).size).toBeLessThanOrEqual(3);
    expect(r.overlaps).toEqual([]);
    expect(r.left).toEqual([]);
  });

  it("a small fan-in keeps its one column of sources with the block among them", () => {
    const p = emptyPlan("p", "P");
    fan(p, "a", 6);
    p.blocks.push({ id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} });
    p.wires.push({ from: ["a", "y"], to: ["out", "IN"] });
    const r = arranged(p);
    const srcs = Array.from({ length: 6 }, (_, i) => `a${i}`);
    expect(r.tall).toBeLessThanOrEqual(2);
    expect(new Set(srcs.map((id) => r.at(id).x)).size).toBe(1);
    expect(r.at("a").y).toBeGreaterThan(r.at("a0").y);
    expect(r.left).toEqual([]);
  });
});
