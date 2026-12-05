import { describe, expect, it } from "vitest";
import { CATALOG, MockApi } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { ports, type XY } from "../src/model/geometry";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { emptyPlan, type PlanData } from "../src/model/types";
import { ChangeWires, checkConnection, compatible, createsCycle, portAt, wireKey, type PortHit } from "../src/model/wiring";

const cat = catalogMap(CATALOG);

/** a: IN_BOOL, n: AND, r: IN_REAL, t: TON, o: OUT_BOOL; one wire a.OUT -> n.IN1. */
function plan(): PlanData {
  const p = emptyPlan("w", "W");
  p.blocks = [
    { id: "a", type: "IN_BOOL", x: 0, y: 0, params: {} },
    { id: "n", type: "AND", x: 200, y: 0, params: {} },
    { id: "r", type: "IN_REAL", x: 0, y: 200, params: {} },
    { id: "t", type: "TON", x: 400, y: 0, params: {} },
    { id: "o", type: "OUT_BOOL", x: 600, y: 0, params: {} },
  ];
  p.wires = [{ from: ["a", "OUT"], to: ["n", "IN1"] }];
  return p;
}

function port(m: PlanModel, id: string, name: string, dir: "in" | "out"): PortHit {
  const b = m.block(id)!;
  const p = ports(b, cat.get(b.type)).find((x) => x.name === name && x.dir === dir)!;
  return { ...p, id };
}

/** Screen point of a port with the default viewport (identity transform). */
function at(ed: Editor, id: string, name: string, dir: "in" | "out"): XY {
  const p = port(ed.model, id, name, dir);
  return ed.viewport.toScreen(p);
}

describe("wire rules", () => {
  it("matches the engine type rule", () => {
    expect(compatible("BOOL", "BOOL")).toBe(true);
    expect(compatible("INT", "REAL")).toBe(true);
    expect(compatible("REAL", "INT")).toBe(false);
    expect(compatible("BOOL", "REAL")).toBe(true); // read as 0/1
    expect(compatible("REAL", "BOOL")).toBe(false);
  });

  it("rejects type mismatch and same-direction ports, accepts either order", () => {
    const m = new PlanModel(plan(), cat);
    const bad = checkConnection(m, port(m, "r", "OUT", "out"), port(m, "n", "IN2", "in"));
    expect(bad.ok).toBe(false);
    expect(!bad.ok && bad.reason).toContain("conversion block");
    expect(checkConnection(m, port(m, "n", "IN2", "in"), port(m, "n", "IN1", "in")).ok).toBe(false);
    const ok = checkConnection(m, port(m, "n", "IN2", "in"), port(m, "a", "OUT", "out"));
    expect(ok.ok && ok.wire).toEqual({ from: ["a", "OUT"], to: ["n", "IN2"] });
  });

  it("replaces the existing driver of an input (one driver per input)", () => {
    const m = new PlanModel(plan(), cat);
    m.plan.blocks.push({ id: "b", type: "IN_BOOL", x: 0, y: 100, params: {} });
    const res = checkConnection(m, port(m, "b", "OUT", "out"), port(m, "n", "IN1", "in"));
    expect(res.ok && res.replaces).toEqual({ from: ["a", "OUT"], to: ["n", "IN1"] });
    const dup = checkConnection(m, port(m, "a", "OUT", "out"), port(m, "n", "IN1", "in"));
    expect(dup.ok).toBe(false);
  });

  it("marks feedback wires as delayed", () => {
    const m = new PlanModel(plan(), cat);
    m.plan.wires.push({ from: ["n", "OUT"], to: ["t", "IN"] });
    expect(createsCycle(m, "t", "n")).toBe(true);
    expect(createsCycle(m, "n", "o")).toBe(false);
    const res = checkConnection(m, port(m, "t", "Q", "out"), port(m, "n", "IN2", "in"));
    expect(res.ok && res.wire.delay).toBe(true);
    const self = checkConnection(m, port(m, "n", "OUT", "out"), port(m, "n", "IN2", "in"));
    expect(self.ok && self.wire.delay).toBe(true);
  });

  it("finds the nearest port within a radius", () => {
    const m = new PlanModel(plan(), cat);
    const p = port(m, "n", "IN2", "in");
    expect(portAt(m, { x: p.x + 3, y: p.y - 2 }, 8)).toMatchObject({ id: "n", name: "IN2", dir: "in" });
    expect(portAt(m, { x: p.x + 3, y: p.y }, 8, "out")).toBeNull();
    expect(portAt(m, { x: p.x + 30, y: p.y }, 8)).toBeNull();
  });

  it("ChangeWires undo restores order", () => {
    const m = new PlanModel(plan(), cat);
    m.plan.wires.push({ from: ["n", "OUT"], to: ["t", "IN"] });
    const before = structuredClone(m.plan.wires);
    const cmd = new ChangeWires([before[0]], [{ from: ["a", "OUT"], to: ["n", "IN2"] }]);
    cmd.do(m);
    expect(m.plan.wires.map(wireKey)).toEqual(["n.OUT>t.IN", "a.OUT>n.IN2"]);
    cmd.undo(m);
    expect(m.plan.wires).toEqual(before);
  });
});

describe("wire gestures", () => {
  it("draws a wire from output to input with snapping and undo", () => {
    const ed = new Editor(plan(), cat);
    const from = at(ed, "n", "OUT", "out");
    const to = at(ed, "t", "IN", "in");
    ed.pointerDown({ kind: "port", id: "n", port: "OUT", dir: "out" }, from);
    ed.pointerMove({ x: to.x + 5, y: to.y + 4 });
    const pv = ed.wirePreview!;
    expect(pv.ok).toBe(true);
    expect(pv.b).toMatchObject({ x: to.x, y: to.y });
    expect(pv.targets.find((t) => t.id === "r")).toBeUndefined(); // r has no inputs
    expect(pv.targets.find((t) => t.id === "o" && t.name === "IN")?.ok).toBe(true);
    ed.pointerUp();
    expect(ed.model.plan.wires.map(wireKey)).toContain("n.OUT>t.IN");
    ed.undo();
    expect(ed.model.plan.wires.map(wireKey)).not.toContain("n.OUT>t.IN");
  });

  it("rejects an incompatible drop with a hint and changes nothing", () => {
    const ed = new Editor(plan(), cat);
    const to = at(ed, "n", "IN2", "in");
    ed.pointerDown({ kind: "port", id: "r", port: "OUT", dir: "out" }, at(ed, "r", "OUT", "out"));
    ed.pointerMove(to);
    expect(ed.wirePreview?.ok).toBe(false);
    ed.pointerUp();
    expect(ed.model.plan.wires).toHaveLength(1);
    expect(ed.hint).toContain("BOOL");
    expect(ed.history.canUndo).toBe(false);
  });

  it("picks up a driven input: re-route to another input or delete on empty canvas", () => {
    const ed = new Editor(plan(), cat);
    ed.pointerDown({ kind: "port", id: "n", port: "IN1", dir: "in" }, at(ed, "n", "IN1", "in"));
    ed.pointerMove(at(ed, "n", "IN2", "in"));
    expect(ed.detachedWire).toEqual({ from: ["a", "OUT"], to: ["n", "IN1"] });
    ed.pointerUp();
    expect(ed.model.plan.wires.map(wireKey)).toEqual(["a.OUT>n.IN2"]);

    ed.pointerDown({ kind: "port", id: "n", port: "IN2", dir: "in" }, at(ed, "n", "IN2", "in"));
    ed.pointerMove({ x: 900, y: 900 });
    ed.pointerUp();
    expect(ed.model.plan.wires).toHaveLength(0);
    ed.undo();
    ed.undo();
    expect(ed.model.plan.wires.map(wireKey)).toEqual(["a.OUT>n.IN1"]);
  });

  it("a click on a port without moving changes nothing", () => {
    const ed = new Editor(plan(), cat);
    ed.pointerDown({ kind: "port", id: "n", port: "IN1", dir: "in" }, at(ed, "n", "IN1", "in"));
    ed.pointerUp();
    expect(ed.model.plan.wires).toHaveLength(1);
    expect(ed.history.canUndo).toBe(false);
  });

  it("selects and deletes wires together with blocks in one undo step", () => {
    const ed = new Editor(plan(), cat);
    ed.model.plan.wires.push({ from: ["n", "OUT"], to: ["t", "IN"] });
    ed.pointerDown({ kind: "wire", key: "a.OUT>n.IN1" }, { x: 0, y: 0 });
    ed.pointerUp();
    expect(ed.wireSelection.list()).toEqual(["a.OUT>n.IN1"]);
    ed.pointerDown({ kind: "block", id: "o" }, { x: 0, y: 0 }, { shift: true });
    ed.pointerUp();
    ed.deleteSelection();
    expect(ed.model.plan.wires.map(wireKey)).toEqual(["n.OUT>t.IN"]);
    expect(ed.model.block("o")).toBeUndefined();
    ed.undo();
    expect(ed.model.plan.wires).toHaveLength(2);
    expect(ed.model.block("o")).toBeDefined();
  });

  it("toggles negation only on BOOL inputs", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.toggleNegation("n", "IN2")).toBe(true);
    expect(ed.model.block("n")!.neg).toEqual(["IN2"]);
    expect(ed.toggleNegation("t", "PT")).toBe(false);
    ed.undo();
    expect(ed.model.block("n")!.neg).toBeUndefined();
  });
});

describe("branches (Abzweigungen)", () => {
  it("routes one net over a shared bus with a junction; manual x may pass nearer targets", async () => {
    const { routeNets } = await import("../src/model/geometry");
    const w = [
      { a: { x: 0, y: 0 }, b: { x: 200, y: 0 }, net: "a" },
      { a: { x: 0, y: 0 }, b: { x: 300, y: 100 }, net: "a" },
    ];
    const r = routeNets(w);
    expect(r.routes[1][1].x).toBe(r.routes[0][1]?.x ?? r.routes[1][1].x);
    expect(r.junctions).toEqual([{ x: r.routes[1][1].x, y: 0, net: "a" }]);
    const m = routeNets(w.map((x) => ({ ...x, x: 500 })));
    expect(m.routes[1][1].x).toBeLessThan(300);
    // a bus dragged past a nearer target: the far wire runs on along the output row
    const far = [
      { a: { x: 0, y: 100 }, b: { x: 100, y: 200 }, net: "a", x: 250 },
      { a: { x: 0, y: 100 }, b: { x: 400, y: 0 }, net: "a", x: 250 },
    ];
    const f = routeNets(far);
    expect(f.routes[1]).toEqual([{ x: 0, y: 100 }, { x: 250, y: 100 }, { x: 250, y: 0 }, { x: 400, y: 0 }]);
    expect(f.routes[0][1].x).toBeLessThan(100);
    expect(f.junctions.some((j) => j.y === 100 && j.x === f.routes[0][1].x)).toBe(true);
  });

  it("a fan-in moves buses before it bridges, also after the target block moved closer", async () => {
    const { routeNets } = await import("../src/model/geometry");
    const crossings = (routes: { x: number; y: number }[][]) => {
      let n = 0;
      const segs = routes.flatMap((pts, k) => pts.slice(1).map((q, i) => ({ k, p: pts[i], q })));
      for (const h of segs)
        for (const v of segs) {
          if (h.k === v.k || h.p.y !== h.q.y || v.p.x !== v.q.x) continue;
          const [x1, x2] = [Math.min(h.p.x, h.q.x), Math.max(h.p.x, h.q.x)];
          const [y1, y2] = [Math.min(v.p.y, v.q.y), Math.max(v.p.y, v.q.y)];
          if (v.p.x > x1 + 1 && v.p.x < x2 - 1 && h.p.y > y1 + 1 && h.p.y < y2 - 1) n++;
        }
      return n;
    };
    // nine sources stacked far below, each wired to the next input of one block
    for (const bx of [500, 380, 340]) {
      const w = Array.from({ length: 9 }, (_, i) => ({ a: { x: 140, y: 200 + 100 * i }, b: { x: bx, y: 40 + 20 * i }, net: `n${i}` }));
      expect(crossings(routeNets(w).routes)).toBe(0);
      // a bus dragged while the block stood further right is placed again instead of pinned to the edge
      const pinned = w.map((x, i) => (i === 8 ? { ...x, x: 540 } : x));
      expect(crossings(routeNets(pinned).routes)).toBe(0);
    }
  });

  it("a fan-in lines its buses up side by side; dragging one bus leaves the others in place", async () => {
    const { routeNets } = await import("../src/model/geometry");
    // sources stacked below the targets, ten inputs of one block (a straight wire on top needs no column)
    const ys = [100, 200, 320, 440, 540, 640, 740, 840, 860, 880];
    const mk = (manual: Record<number, number> = {}) => [
      { a: { x: 140, y: 40 }, b: { x: 420, y: 40 }, net: "top" },
      ...ys.map((y, i) => ({ a: { x: i >= 7 ? 160 : 140, y }, b: { x: 420, y: 60 + 20 * i }, net: `n${i}`, x: manual[i] })),
    ];
    const cols = (m?: Record<number, number>) => routeNets(mk(m)).routes.slice(1).map((pts) => pts[1].x);
    const stair = [160, 180, 200, 220, 240, 260, 280, 300, 320, 340]; // starts next to the sources
    expect(cols()).toEqual(stair);
    // the third bus dragged within its room: the ones before it stay, the ones after it stay or step aside
    expect(cols({ 2: 210 })).toEqual(stair.map((x, i) => (i === 2 ? 210 : x)));
    expect(cols({ 2: 230 })).toEqual([160, 180, 230, 240, 260, 280, 300, 320, 340, 360]);
    expect(cols({ 2: 260 })).toEqual([160, 180, 260, 280, 300, 320, 340, 360, 380, 400]);
    // dragged beyond the room of the buses after it: they keep their columns
    expect(cols({ 2: 340 }).slice(3)).toEqual(stair.slice(3));
  });

  it("click on a wire selects it, dragging it branches from its source", () => {
    const p = plan();
    p.blocks.find((b) => b.id === "o")!.y = 150;
    const ed = new Editor(p, cat);
    const line = ed.layout().lines[0];
    const mid = ed.viewport.toScreen({ x: line.pts[1].x, y: (line.pts[1].y + line.pts[2].y) / 2 });
    ed.pointerDown({ kind: "wire", key: line.key }, mid);
    ed.pointerUp();
    expect(ed.wireSelection.has(line.key)).toBe(true);
    expect(ed.model.plan.wires).toHaveLength(1);

    ed.pointerDown({ kind: "wire", key: line.key }, mid);
    const dst = at(ed, "o", "IN", "in");
    ed.pointerMove({ x: mid.x + 20, y: mid.y });
    ed.pointerMove(dst);
    expect(ed.wirePreview?.ok).toBe(true);
    ed.pointerUp();
    expect(ed.model.plan.wires.map(wireKey)).toEqual(["a.OUT>n.IN1", "a.OUT>o.IN"]);
    expect(ed.layout().junctions.length).toBeGreaterThan(0);
  });

  it("dragging from a free input onto a wire branches that wire's net", () => {
    const ed = new Editor(plan(), cat);
    const line = ed.layout().lines[0];
    const onWire = ed.viewport.toScreen(line.pts[1]);
    ed.pointerDown({ kind: "port", id: "o", port: "IN", dir: "in" }, at(ed, "o", "IN", "in"));
    ed.pointerMove({ x: onWire.x + 30, y: onWire.y + 30 });
    ed.pointerMove({ x: onWire.x + 2, y: onWire.y });
    expect(ed.wirePreview?.ok).toBe(true);
    ed.pointerUp();
    expect(ed.model.plan.wires.map(wireKey)).toContain("a.OUT>o.IN");
  });

  it("dragging a junction moves the bus of the whole net, undo and reset work", () => {
    const p = plan();
    p.blocks.find((b) => b.id === "o")!.y = 150;
    p.wires.push({ from: ["a", "OUT"], to: ["o", "IN"] });
    const ed = new Editor(p, cat);
    const j = ed.layout().junctions[0];
    expect(j).toBeDefined();
    const s = ed.viewport.toScreen(j);
    ed.pointerDown({ kind: "junction", net: "a.OUT" }, s);
    ed.pointerMove({ x: s.x + 40, y: s.y });
    expect(ed.layout().junctions[0].x).toBe(j.x + 40);
    ed.pointerUp();
    expect(ed.model.plan.wires.every((w) => w.x === j.x + 40)).toBe(true);
    // a new wire of that net inherits the bus position
    ed.model.plan.blocks.push({ id: "o2", type: "OUT_BOOL", x: 600, y: 200, params: {} });
    const res = checkConnection(ed.model, port(ed.model, "a", "OUT", "out"), port(ed.model, "o2", "IN", "in"));
    expect(res.ok && res.wire.x).toBe(j.x + 40);
    ed.history.undo();
    expect(ed.model.plan.wires.some((w) => w.x !== undefined)).toBe(false);
    ed.history.redo();
    ed.resetBus("a.OUT");
    expect(ed.model.plan.wires.some((w) => w.x !== undefined)).toBe(false);
  });
});

describe("bus arrows", () => {
  it("selected wire shows a handle and shifts its vertical segment", () => {
    const p = plan();
    p.blocks.find((b) => b.id === "o")!.y = 150;
    p.wires.push({ from: ["a", "OUT"], to: ["o", "IN"] });
    const ed = new Editor(p, cat);
    expect(ed.busHandle()).toBeNull();
    const line = ed.layout().lines.find((l) => l.pts.length === 4)!;
    ed.wireSelection.set([line.key]);
    const h = ed.busHandle()!;
    expect(h.x).toBe(line.pts[1].x);
    expect(ed.shiftBus(-20)).toBe(true);
    expect(ed.busHandle()!.x).toBe(h.x - 20);
    ed.history.undo();
    expect(ed.busHandle()!.x).toBe(h.x);
  });

  it("dragging the grip moves the vertical segment and keeps the wire selected", () => {
    const p = plan();
    p.blocks.find((b) => b.id === "o")!.y = 150;
    p.wires.push({ from: ["a", "OUT"], to: ["o", "IN"] });
    const ed = new Editor(p, cat);
    const line = ed.layout().lines.find((l) => l.pts.length === 4)!;
    ed.wireSelection.set([line.key]);
    const h = ed.busHandle()!;
    expect(h.len).toBeGreaterThan(0);
    ed.pointerDown({ kind: "busgrip", net: h.net }, { x: 100, y: 100 });
    ed.pointerMove({ x: 100 + 40 * ed.viewport.scale, y: 120 });
    expect(ed.busHandle()!.x).toBe(h.x + 40); // follows live during the drag
    ed.pointerUp();
    expect(ed.wireSelection.list()).toEqual([line.key]);
    expect(ed.busHandle()!.x).toBe(h.x + 40);
    ed.history.undo();
    expect(ed.busHandle()!.x).toBe(h.x);
  });
});

describe("backward wire grip", () => {
  it("drags the horizontal middle segment up/down, keys, undo and reset", () => {
    const p = plan();
    p.blocks.find((b) => b.id === "t")!.y = 200;
    p.wires.push({ from: ["t", "Q"], to: ["n", "IN2"] });
    const ed = new Editor(p, cat);
    const line = ed.layout().lines.find((l) => l.pts.length === 6)!;
    ed.wireSelection.set([line.key]);
    expect(ed.busHandle()).toBeNull();
    const h = ed.laneHandle()!;
    expect(h.y).toBe(line.pts[2].y);
    ed.pointerDown({ kind: "lanegrip", key: h.key }, { x: 50, y: 50 });
    ed.pointerMove({ x: 60, y: 50 + 60 * ed.viewport.scale });
    expect(ed.laneHandle()!.y).toBe(h.y + 60);
    ed.pointerUp();
    expect(ed.wireSelection.list()).toEqual([line.key]);
    expect(ed.model.plan.wires.find((w) => w.from[0] === "t")!.y).toBe(h.y + 60);
    expect(ed.shiftLane(-20)).toBe(true);
    expect(ed.laneHandle()!.y).toBe(h.y + 40);
    ed.history.undo();
    ed.history.undo();
    expect(ed.laneHandle()!.y).toBe(h.y);
    ed.shiftLane(20);
    ed.resetLane(h.key);
    expect(ed.model.plan.wires.find((w) => w.from[0] === "t")!.y).toBeUndefined();
  });

  it("drags both vertical segments sideways, clamped next to the ports, undo and reset", () => {
    const p = plan();
    p.blocks.find((b) => b.id === "t")!.y = 200;
    p.wires.push({ from: ["t", "Q"], to: ["n", "IN2"] });
    const ed = new Editor(p, cat);
    const line = ed.layout().lines.find((l) => l.pts.length === 6)!;
    ed.wireSelection.set([line.key]);
    const [ha, hb] = ed.sideHandles();
    expect([ha.side, hb.side, ha.x, hb.x]).toEqual(["a", "b", line.pts[1].x, line.pts[3].x]);
    const wire = () => ed.model.plan.wires.find((w) => w.from[0] === "t")!;
    const s = ed.viewport.scale;
    ed.pointerDown({ kind: "sidegrip", key: line.key, side: "a" }, { x: 50, y: 50 });
    ed.pointerMove({ x: 50 + 60 * s, y: 70 });
    const xa = ed.sideHandles()[0].x; // snapped to the grid
    expect(Math.abs(xa - (ha.x + 60))).toBeLessThanOrEqual(10);
    ed.pointerUp();
    expect(wire().xa).toBe(xa);
    ed.pointerDown({ kind: "sidegrip", key: line.key, side: "b" }, { x: 50, y: 50 });
    ed.pointerMove({ x: 50 - 40 * s, y: 50 });
    ed.pointerUp();
    const xb = wire().xb!;
    expect(Math.abs(xb - (hb.x - 40))).toBeLessThanOrEqual(10);
    const pts = ed.layout().lines.find((l) => l.key === line.key)!.pts;
    expect([pts[1].x, pts[2].x, pts[3].x, pts[4].x]).toEqual([xa, xa, xb, xb]);
    // target side cannot pass the input, source side not the output
    ed.pointerDown({ kind: "sidegrip", key: line.key, side: "b" }, { x: 0, y: 0 });
    ed.pointerMove({ x: 1000 * s, y: 0 });
    ed.pointerUp();
    expect(ed.sideHandles()[1].x).toBeLessThan(line.pts[5].x);
    ed.history.undo();
    ed.history.undo();
    expect(wire().xb).toBeUndefined();
    ed.resetSide(line.key, "a");
    expect(wire().xa).toBeUndefined();
    ed.history.undo();
    expect(wire().xa).toBe(xa);
  });
});

describe("acceptance: save and reload through the mock is identical", () => {
  it("round-trips a plan built with the editor", async () => {
    const api = new MockApi([]);
    const ed = new Editor(emptyPlan("acc", "Abnahme"), cat);
    const inId = ed.addBlock("IN_BOOL", { x: 0, y: 0 });
    const andId = ed.addBlock("AND", { x: 200, y: 0 });
    const outId = ed.addBlock("OUT_BOOL", { x: 400, y: 0 });
    const wire = (a: string, ap: string, b: string, bp: string) => {
      ed.pointerDown({ kind: "port", id: a, port: ap, dir: "out" }, at(ed, a, ap, "out"));
      ed.pointerMove(at(ed, b, bp, "in"));
      ed.pointerUp();
    };
    wire(inId, "OUT", andId, "IN1");
    wire(inId, "OUT", andId, "IN2");
    wire(andId, "OUT", outId, "IN");
    ed.toggleNegation(andId, "IN2");
    expect(ed.model.plan.wires).toHaveLength(3);

    const saved = await api.savePlan(ed.model.toJSON(), 0);
    const loaded = await api.getPlan("acc");
    const expected = { ...ed.model.toJSON(), rev: saved.rev, enabled: saved.enabled };
    expect(loaded).toEqual(expected);
    const again = new Editor(loaded, cat);
    expect(again.model.toJSON()).toEqual(expected);
  });

  it("online click selection: one block, shift toggles, canvas clears", () => {
    const ed = new Editor(plan(), cat);
    let n = 0;
    ed.onChange(() => n++);
    ed.viewSelect("a");
    ed.viewSelect("n");
    expect(ed.selection.list()).toEqual(["n"]);
    ed.viewSelect("a", true);
    expect(ed.selection.list().sort()).toEqual(["a", "n"]);
    ed.viewSelect("a", true);
    expect(ed.selection.list()).toEqual(["n"]);
    ed.viewSelect(null);
    expect(ed.selection.size).toBe(0);
    const before = n;
    ed.viewSelect(null);
    expect(n).toBe(before);
  });
});
