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
    expect(compatible("BOOL", "REAL")).toBe(false);
  });

  it("rejects type mismatch and same-direction ports, accepts either order", () => {
    const m = new PlanModel(plan(), cat);
    const bad = checkConnection(m, port(m, "r", "OUT", "out"), port(m, "n", "IN2", "in"));
    expect(bad.ok).toBe(false);
    expect(!bad.ok && bad.reason).toContain("Umwandlungsbaustein");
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
});
