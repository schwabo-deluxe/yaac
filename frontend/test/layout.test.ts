import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { demoPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { arrangeVariants } from "../src/model/layout";
import { blockRect, labelBox, ports } from "../src/model/geometry";
import { emptyPlan } from "../src/model/types";

const cat = catalogMap(CATALOG);

describe("arrange", () => {
  it("cycles distinct variants, left-to-right, undoable", () => {
    const ed = new Editor(demoPlan(CATALOG, 12), cat);
    const before = JSON.stringify(ed.model.plan.blocks);
    const first = ed.arrange()!;
    expect(first.i).toBe(0);
    expect(first.n).toBeGreaterThan(1);
    for (const w of ed.model.plan.wires) {
      const a = ed.model.block(w.from[0])!;
      const b = ed.model.block(w.to[0])!;
      if (a.id !== b.id) expect(b.x).toBeGreaterThanOrEqual(a.x);
    }
    expect(ed.arrange()!.i).toBe(1);
    ed.undo();
    ed.undo();
    expect(JSON.stringify(ed.model.plan.blocks)).toBe(before);
  });

  it("keeps cycling through all variants after the first round", () => {
    const ed = new Editor(demoPlan(CATALOG, 12), cat);
    const first = ed.arrange()!;
    let n = first.n;
    const seen: number[] = [first.i];
    for (let k = 0; k < 3 * first.n; k++) {
      const r = ed.arrange()!;
      seen.push(r.i);
      if (k < first.n) n = r.n; // the first round may still drop variants that end alike
    }
    expect(n).toBeGreaterThan(1);
    expect(seen.slice(-n)).toEqual([...Array(n).keys()].map((i) => (seen.at(-n)! + i) % n));
    expect(ed.arrange()!.n).toBe(n);
  });
});

describe("signal-flow layout", () => {
  it("keeps the data path straight on top, control logic below, sources left, output right", () => {
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} },
      { id: "sel", type: "SEL", x: 0, y: 0, params: {} },
      { id: "lim", type: "LIMIT", x: 0, y: 0, params: {} },
      { id: "src", type: "IN_REAL", x: 0, y: 0, params: {} },
      { id: "b", type: "IN_BOOL", x: 0, y: 0, params: {} },
      { id: "k", type: "B2R", x: 0, y: 0, params: {} },
    ];
    p.wires = [
      { from: ["src", "OUT"], to: ["lim", "IN"] },
      { from: ["lim", "OUT"], to: ["sel", "IN0"] },
      { from: ["b", "OUT"], to: ["k", "IN"] },
      { from: ["k", "OUT"], to: ["sel", "K"] },
      { from: ["sel", "OUT"], to: ["out", "IN"] },
    ];
    const ed = new Editor(p, cat);
    ed.selection.set(p.blocks.map((b) => b.id));
    ed.arrange();
    const at = (id: string) => ed.model.block(id)!;
    const port = (id: string, dir: "in" | "out", name: string) =>
      ports(at(id), cat.get(at(id).type)).find((q) => q.dir === dir && q.name === name)!;
    expect(port("lim", "out", "OUT").y).toBe(port("sel", "in", "IN0").y);
    expect(port("sel", "out", "OUT").y).toBe(port("out", "in", "IN").y);
    expect(at("k").y).toBeGreaterThan(at("lim").y);
    expect(at("src").x).toBe(at("b").x);
    expect(at("out").x).toBeGreaterThan(at("sel").x);
  });

  it("blocks under each other start at one left edge, wider ones stand out to the right", () => {
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "a", type: "IN_REAL", x: 0, y: 0, params: {} },
      { id: "b", type: "IN_REAL", x: 0, y: 0, params: {} },
      { id: "c", type: "COLOR", x: 0, y: 0, params: {} },
      { id: "n", type: "ABS", x: 0, y: 0, params: {} },
      { id: "s1", type: "ABS", x: 0, y: 0, params: {} },
      { id: "s2", type: "ABS", x: 0, y: 0, params: {} },
    ];
    p.wires = [
      { from: ["a", "OUT"], to: ["c", "R"] },
      { from: ["c", "RO"], to: ["s1", "IN"] },
      { from: ["b", "OUT"], to: ["n", "IN"] },
      { from: ["n", "OUT"], to: ["s2", "IN"] },
    ];
    const ed = new Editor(p, cat);
    ed.selection.set(p.blocks.map((b) => b.id));
    ed.arrange();
    const at = (id: string) => ed.model.block(id)!;
    expect(at("c").x).toBe(at("n").x);
    expect(at("s1").x).toBe(at("s2").x);
  });
});

describe("arrange with notes and comments", () => {
  it("puts notes on top, above the block they describe, and keeps long comments apart", () => {
    const p = emptyPlan("p", "P");
    const long = "A rather long comment under the block";
    p.blocks = [
      { id: "n", type: "NOTE", x: 300, y: 300, params: { width: 300 }, comment: "Note\nwith two lines" },
      { id: "a", type: "IN_REAL", x: 0, y: 0, params: {}, comment: long },
      { id: "b", type: "PT1", x: 0, y: 0, params: {}, comment: long },
      { id: "c", type: "OUT_REAL", x: 0, y: 0, params: {}, comment: long },
    ];
    p.wires = [
      { from: ["a", "OUT"], to: ["b", "IN"] },
      { from: ["b", "OUT"], to: ["c", "IN"] },
    ];
    const ed = new Editor(p, cat);
    ed.arrange();
    const at = (id: string) => ed.model.block(id)!;
    const box = (id: string) => ({ ...blockRect(at(id), cat.get(at(id).type)), ...labelBox(at(id), blockRect(at(id), cat.get(at(id).type)).w) });
    // (left-aligned with the consumer, the note still within the sheet)
    expect(at("n").x).toBe(at("b").x);
    expect(at("n").y + box("n").h).toBeLessThan(Math.min(at("a").y, at("b").y, at("c").y));
    for (const [l, r] of [["a", "b"], ["b", "c"]]) {
      const L = box(l);
      const R = box(r);
      expect(R.x - R.ext).toBeGreaterThanOrEqual(L.x + L.w + L.ext);
    }
  });
});

describe("arrange in rows", () => {
  it("breaks a too wide chain: the feeding group starts a new row on the left", () => {
    const p = emptyPlan("p", "P");
    const B = (id: string, type: string) => ({ id, type, x: 0, y: 0, params: {} });
    p.blocks = [B("s1", "IN_REAL"), B("s2", "IN_REAL"), B("s3", "IN_REAL"), B("sel", "SEL"), B("out", "OUT_REAL")];
    for (let i = 1; i <= 7; i++) p.blocks.push(B(`p${i}`, "PT1"), B(`a${i}`, i === 1 ? "SEL" : "ADD"));
    p.wires = [
      { from: ["s1", "OUT"], to: ["sel", "IN0"] },
      { from: ["sel", "OUT"], to: ["out", "IN"] },
      { from: ["a7", "OUT"], to: ["sel", "K"] },
      { from: ["s2", "OUT"], to: ["p1", "IN"] },
      { from: ["s3", "OUT"], to: ["a1", "IN0"] },
      { from: ["p7", "OUT"], to: ["a1", "K"] }, // control input: the p chain is its own group
    ];
    for (let i = 2; i <= 7; i++)
      p.wires.push({ from: [`p${i - 1}`, "OUT"], to: [`p${i}`, "IN"] }, { from: [`a${i - 1}`, "OUT"], to: [`a${i}`, "IN1"] });
    const m = new PlanModel(p, cat);
    const [rows, flat] = arrangeVariants(p.blocks, p.wires, m);
    expect(rows.name).toBe("Signal flow, rows");
    expect(flat.name).toBe("Signal flow");
    const right = (v: typeof rows) => Math.max(...[...v.pos.values()].map((q) => q.x));
    expect(right(rows)).toBeLessThan(right(flat) * 0.75);
    expect(rows.pos.get("p7")!.x).toBeGreaterThan(rows.pos.get("a1")!.x); // backward wire into the a-row
    expect(rows.pos.get("p1")!.y).toBeGreaterThan(rows.pos.get("a1")!.y); // own row below
    expect(flat.pos.get("p7")!.x).toBeLessThan(flat.pos.get("a1")!.x);
  });
});

describe("wires around blocks", () => {
  it("routes around a block in the way instead of behind it", async () => {
    const { routeNets } = await import("../src/model/geometry");
    const w = [{ a: { x: 0, y: 100 }, b: { x: 400, y: 120 }, net: "a" }];
    const block = { x: 150, y: 60, w: 120, h: 100, hit: 300 };
    const free = routeNets(w).routes[0];
    const r = routeNets(w, undefined, [block]).routes[0];
    const inside = (pts: { x: number; y: number }[]) =>
      pts.slice(1).some((q, i) => {
        const p = pts[i];
        if (p.y === q.y) return p.y > block.y && p.y < block.y + block.h && Math.max(p.x, q.x) > block.x && Math.min(p.x, q.x) < block.x + block.w;
        return p.x > block.x && p.x < block.x + block.w && Math.max(p.y, q.y) > block.y && Math.min(p.y, q.y) < block.y + block.h;
      });
    expect(inside(free)).toBe(true);
    expect(inside(r)).toBe(false);
  });

  it("arrange drops a block whose side input would run behind the block before it", () => {
    // IN -> PT1 -> SUB.IN1 and IN -> SUB.IN2: SUB.IN2 must not be fed behind PT1
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "i", type: "IN_REAL", x: 0, y: 0, params: {} },
      { id: "f", type: "PT1", x: 0, y: 0, params: {} },
      { id: "d", type: "SUB", x: 0, y: 0, params: {} },
      { id: "o", type: "OUT_REAL", x: 0, y: 0, params: {} },
    ];
    p.wires = [
      { from: ["i", "OUT"], to: ["f", "IN"] },
      { from: ["f", "OUT"], to: ["d", "IN1"] },
      { from: ["i", "OUT"], to: ["d", "IN2"] },
      { from: ["d", "OUT"], to: ["o", "IN"] },
    ];
    const m = new PlanModel(p, cat);
    for (const v of arrangeVariants(p.blocks, p.wires, m)) {
      const at = (id: string) => ({ ...m.block(id)!, ...v.pos.get(id)! });
      const f = blockRect(at("f"), cat.get("PT1"));
      const in2 = ports(at("d"), cat.get("SUB")).find((q) => q.name === "IN2")!;
      expect(in2.y, v.name).toBeGreaterThan(f.y + f.h);
    }
  });
});

describe("arrange and manual wire routing", () => {
  it("resets manual wire coordinates between arranged blocks, undo restores them", () => {
    const p = demoPlan(CATALOG, 12);
    p.wires[0].x = 5;
    p.wires[1].y = 7;
    const ed = new Editor(p, cat);
    ed.arrange();
    expect(ed.model.plan.wires.some((w) => w.x !== undefined || w.y !== undefined)).toBe(false);
    ed.undo();
    expect(ed.model.plan.wires[0].x).toBe(5);
    expect(ed.model.plan.wires[1].y).toBe(7);
  });
});

describe("wire spacing", () => {
  it("backward wires run on the grid, at least one grid step from other nets", async () => {
    const { routeNets, wireOverlaps, GRID } = await import("../src/model/geometry");
    const w = [
      { a: { x: 300, y: 30 }, b: { x: 105, y: 80 }, net: "back" },
      { a: { x: 50, y: 50 }, b: { x: 400, y: 50 }, net: "fwd" },
    ];
    const { routes } = routeNets(w);
    for (const p of routes[0].slice(1, -1)) {
      expect(p.x % GRID).toBe(0);
      expect(p.y % GRID).toBe(0);
    }
    expect(wireOverlaps(routes, ["back", "fwd"])).toEqual([]);
    // closer than half a grid step counts as on top of each other
    const pair = (d: number) => wireOverlaps([[{ x: 0, y: 0 }, { x: 100, y: 0 }], [{ x: 0, y: d }, { x: 100, y: d }]], ["a", "b"]).length;
    expect(pair(4)).toBe(1);
    expect(pair(GRID / 2)).toBe(0);
  });
});

describe("dragging a forward detour", () => {
  it("keeps the dragged middle segment and both verticals", async () => {
    const { routeNets } = await import("../src/model/geometry");
    // a block sits on the straight path, so the wire takes a detour
    const obstacles = [{ x: 100, y: 0, w: 200, h: 200, hit: 300 }];
    const w = { a: { x: 50, y: 100 }, b: { x: 400, y: 120 }, net: "n" };
    const auto = routeNets([w], undefined, obstacles).routes[0];
    expect(auto.length).toBe(6);
    const moved = routeNets([{ ...w, y: auto[2].y + 20, xa: auto[1].x + 10, xb: auto[3].x - 10 }], undefined, obstacles).routes[0];
    expect(moved[2].y).toBe(auto[2].y + 20);
    expect(moved[1].x).toBe(auto[1].x + 10);
    expect(moved[3].x).toBe(auto[3].x - 10);
  });
});

describe("distance to blocks", () => {
  it("automatic wires keep one grid step from blocks they do not connect", async () => {
    const { routeNets, wireNearBlock, GRID } = await import("../src/model/geometry");
    const body = { x: 150, y: 50, w: 100, h: 100 };
    const w = { a: { x: 50, y: 60 }, b: { x: 400, y: 200 }, net: "n" };
    const r = routeNets([w], undefined, [{ ...body, hit: 300 }]).routes[0];
    expect(r[1].x).toBeLessThanOrEqual(body.x - GRID);
    expect(wireNearBlock([r], ["n"], [["s", "t"]], [{ id: "x", r: body }])).toBeUndefined();
    // along the block's edge: too close
    const edge = [w.a, { x: 150, y: 60 }, { x: 150, y: 200 }, w.b];
    expect(wireNearBlock([edge], ["n"], [["s", "t"]], [{ id: "x", r: body }])?.dir).toBe("v");
    // a block on the same net may be close
    expect(wireNearBlock([edge], ["n"], [["x", "t"]], [{ id: "x", r: body }])).toBeUndefined();
  });
});
