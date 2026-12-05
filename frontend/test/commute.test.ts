import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { commutativePorts, composeSwaps, crossings, inputSwaps, inverseSwaps, PermuteInputs, wireEnds } from "../src/model/commute";
import { Editor } from "../src/model/editor";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { RASTER, wireOverlaps } from "../src/model/geometry";
import { emptyPlan, type BlockData, type PlanData, type WireData } from "../src/model/types";

/**
 * Interchangeable inputs: the wires on + × & ≥1 MIN MAX … are put in the order of their sources, so
 * they do not cross in front of the block; what belongs to an input (negation, stored constant) goes
 * with its wire.
 */

const cat = catalogMap(CATALOG);
const b = (id: string, type: string, x: number, y: number, params: Record<string, unknown> = {}, more: Partial<BlockData> = {}): BlockData =>
  ({ id, type, x, y, params, ...more }) as BlockData;
const w = (from: string, to: string): WireData => ({ from: from.split(".") as [string, string], to: to.split(".") as [string, string] });
const editor = (blocks: BlockData[], wires: WireData[]) => new Editor({ ...emptyPlan("p", "P"), blocks, wires } as PlanData, cat);
const cross = (ed: Editor) => crossings(ed.layout().lines);
/** "source>port" of every wire into ``id``, by port. */
const into = (ed: Editor, id: string) =>
  ed.model.plan.wires
    .filter((x) => x.to[0] === id)
    .map((x) => `${x.from.join(".")}>${x.to[1]}`)
    .sort((p, q) => p.split(">")[1].localeCompare(q.split(">")[1]));

/** The example of the request: the upper source on IN2, the lower one on IN1. */
const crossed = () =>
  editor(
    [b("up", "CONST", 0, 0), b("low", "CONST", 0, 100), b("sum", "ADD", 300, 30)],
    [w("up.OUT", "sum.IN2"), w("low.OUT", "sum.IN1")],
  );

describe("interchangeable inputs: metadata", () => {
  it("is set for the blocks whose inputs may change places, and only for those", () => {
    const names = CATALOG.filter((e) => e.commutative).map((e) => e.type).sort();
    expect(names).toEqual(["ADD", "AND", "AVG", "EQ", "HYPOT", "MAX", "MIN", "MUL", "OR", "XOR"]);
  });

  it("gives the used inputs of an instance", () => {
    expect(commutativePorts(cat.get("ADD"), {})).toEqual(["IN1", "IN2"]);
    expect(commutativePorts(cat.get("AND"), { n_inputs: 4 })).toEqual(["IN1", "IN2", "IN3", "IN4"]);
    expect(commutativePorts(cat.get("SUB"), {})).toEqual([]);
    expect(commutativePorts(undefined)).toEqual([]);
  });
});

describe("untangle", () => {
  it("swaps two crossing wires on a sum block (one undo step)", () => {
    const ed = crossed();
    const before = JSON.stringify(ed.model.toJSON());
    expect(cross(ed)).toBe(1);
    expect(ed.untangle()).toBe(1);
    expect(into(ed, "sum")).toEqual(["up.OUT>IN1", "low.OUT>IN2"]);
    expect(cross(ed)).toBe(0);
    // nothing moved, the input count is the same
    expect(ed.model.block("sum")).toMatchObject({ x: 300, y: 30, params: {} });
    expect(ed.untangle()).toBe(0);
    expect(ed.history.undo()).toBe(true);
    expect(JSON.stringify(ed.model.toJSON())).toBe(before);
    expect(ed.history.canUndo).toBe(false);
    expect(ed.history.redo()).toBe(true);
    expect(into(ed, "sum")).toEqual(["up.OUT>IN1", "low.OUT>IN2"]);
  });

  it("sorts by the height of the sources across columns", () => {
    const ed = editor(
      [b("far", "CONST", 0, 200), b("mid", "CONST", 150, 100), b("near", "CONST", 300, 0), b("m", "MAX", 600, 80, { n_inputs: 3 })],
      [w("far.OUT", "m.IN1"), w("mid.OUT", "m.IN2"), w("near.OUT", "m.IN3")],
    );
    const before = cross(ed);
    expect(before).toBeGreaterThan(0);
    expect(ed.untangle()).toBe(1);
    expect(into(ed, "m")).toEqual(["near.OUT>IN1", "mid.OUT>IN2", "far.OUT>IN3"]);
    expect(cross(ed)).toBe(0);
    expect(ed.model.block("m")!.params.n_inputs).toBe(3);
  });

  it("takes the negation and the stored constant of an input along with its wire", () => {
    const ed = editor(
      [
        b("up", "CONST_BOOL", 0, 0),
        b("low", "CONST_BOOL", 0, 100),
        // IN2 is negated and keeps a constant from before it was wired
        b("and", "AND", 300, 30, { IN2: false }, { neg: ["IN2"] }),
      ],
      [w("up.OUT", "and.IN2"), w("low.OUT", "and.IN1")],
    );
    expect(ed.untangle()).toBe(1);
    expect(into(ed, "and")).toEqual(["up.OUT>IN1", "low.OUT>IN2"]);
    expect(ed.model.block("and")).toMatchObject({ neg: ["IN1"], params: { IN1: false } });
    expect("IN2" in ed.model.block("and")!.params).toBe(false);
    ed.history.undo();
    expect(ed.model.block("and")).toMatchObject({ neg: ["IN2"], params: { IN2: false } });
    expect(into(ed, "and")).toEqual(["low.OUT>IN1", "up.OUT>IN2"]);
  });

  it("leaves inputs with a constant where they are: the wires change places around them", () => {
    const ed = editor(
      [b("up", "CONST", 0, 0), b("low", "CONST", 0, 140), b("sum", "ADD", 300, 40, { n_inputs: 3, IN2: 5 })],
      [w("up.OUT", "sum.IN3"), w("low.OUT", "sum.IN1")],
    );
    expect(ed.untangle()).toBe(1);
    expect(into(ed, "sum")).toEqual(["up.OUT>IN1", "low.OUT>IN3"]);
    expect(ed.model.block("sum")!.params).toEqual({ n_inputs: 3, IN2: 5 });
  });

  it("keeps the two wires of one source in their order (the negation tells them apart)", () => {
    const ed = editor(
      [b("x", "CONST_BOOL", 0, 0), b("y", "CONST_BOOL", 0, 100), b("and", "AND", 300, 30, { n_inputs: 3 }, { neg: ["IN3"] })],
      [w("x.OUT", "and.IN1"), w("y.OUT", "and.IN2"), w("x.OUT", "and.IN3")],
    );
    // x above y: both wires of x go first, the negated one stays the second of them
    expect(ed.untangle()).toBe(1);
    expect(into(ed, "and")).toEqual(["x.OUT>IN1", "x.OUT>IN2", "y.OUT>IN3"]);
    expect(ed.model.block("and")!.neg).toEqual(["IN2"]);
  });

  it("does not touch blocks whose inputs differ, wires from the right and blocks outside the selection", () => {
    const sub = editor(
      [b("up", "CONST", 0, 0), b("low", "CONST", 0, 100), b("d", "SUB", 300, 30)],
      [w("up.OUT", "d.IN2"), w("low.OUT", "d.IN1")],
    );
    expect(sub.untangle()).toBe(0);
    expect(into(sub, "d")).toEqual(["low.OUT>IN1", "up.OUT>IN2"]);

    // the wire into IN1 comes back from a block on the right: the order of the sources says nothing about it
    const blocks = [b("up", "CONST", 0, 0), b("sum", "ADD", 300, 30), b("fb", "PT1", 500, 200)];
    const wires = [w("up.OUT", "sum.IN2"), w("sum.OUT", "fb.IN"), { ...w("fb.OUT", "sum.IN1"), delay: true }];
    expect(inputSwaps(blocks, { catalog: cat }, wireEnds(blocks, wires, { catalog: cat }))).toEqual([]);

    const ed = crossed();
    ed.selection.set(["up", "low"]);
    expect(ed.untangle()).toBe(0);
    ed.selection.set(["sum"]);
    expect(ed.untangle()).toBe(1);
  });

  it("orders jump marks like any other source", () => {
    const ed = editor(
      [b("j", "JUMP_IN_REAL", 0, 0, { name: "a" }), b("c", "CONST", 0, 120), b("mul", "MUL", 300, 40)],
      [w("j.OUT", "mul.IN2"), w("c.OUT", "mul.IN1")],
    );
    expect(ed.untangle()).toBe(1);
    expect(into(ed, "mul")).toEqual(["j.OUT>IN1", "c.OUT>IN2"]);
  });

  it("leaves a block alone whose inputs are parameters of a block type", () => {
    const blocks = [b("up", "CONST", 0, 0), b("low", "CONST", 0, 100), b("sum", "ADD", 300, 30, {}, { tparams: { IN1: "Offset" } })];
    const wires = [w("up.OUT", "sum.IN2"), w("low.OUT", "sum.IN1")];
    expect(inputSwaps(blocks, { catalog: cat }, wireEnds(blocks, wires, { catalog: cat }))).toEqual([]);
  });
});

describe("untangle on the routed sheet", () => {
  const examples = (import.meta as unknown as { glob(p: string, o: object): Record<string, { plan: PlanData }> }).glob("../../examples/*.json", { eager: true, import: "default" });
  const plan = () => structuredClone(Object.entries(examples).find(([k]) => k.endsWith("/sollwert_aussentemperatur.json"))![1].plan);

  it("also swaps a wire coming back from the right when the sheet has fewer crossings after it", () => {
    const ed = new Editor(plan(), cat);
    const sources = (id: string) => ed.model.plan.wires.filter((x) => x.to[0] === id).map((x) => x.from.join(".")).sort();
    const before = { n: cross(ed), rst: into(ed, "rst"), src: sources("rst") };
    expect(before.rst).toEqual(["tout.Q>IN1", "mtrg.Q>IN2"]);
    expect(ed.untangle()).toBe(1);
    expect(cross(ed)).toBeLessThan(before.n);
    expect(into(ed, "rst")).toEqual(["mtrg.Q>IN1", "tout.Q>IN2"]);
    expect(sources("rst")).toEqual(before.src);
    // the delay mark stays on the wire that comes back
    expect(ed.model.plan.wires.find((x) => x.to[0] === "rst" && x.from[0] === "tout")!.delay).toBe(true);
    ed.history.undo();
    expect(into(ed, "rst")).toEqual(before.rst);
    expect(cross(ed)).toBe(before.n);
  });

  it("never leaves more crossings than before", () => {
    for (const [, d] of Object.entries(examples)) {
      const ed = new Editor(structuredClone(d.plan), cat);
      for (const sheet of ed.sheets) {
        ed.setSheet(sheet.id);
        const n = cross(ed);
        ed.untangle();
        expect(cross(ed)).toBeLessThanOrEqual(n);
      }
    }
  });
});

describe("PermuteInputs", () => {
  it("only takes permutations of interchangeable inputs", () => {
    const plan = { ...emptyPlan("p", "P"), blocks: [b("d", "SUB", 0, 0), b("s", "ADD", 0, 100), b("c", "CONST", 0, 200)], wires: [w("c.OUT", "d.IN1"), w("c.OUT", "s.IN1")] };
    const m = new PlanModel(plan as PlanData, cat);
    new PermuteInputs([
      { id: "d", map: { IN1: "IN2", IN2: "IN1" } }, // not interchangeable
      { id: "s", map: { IN1: "IN2" } }, // no permutation
      { id: "s", map: { IN1: "IN3", IN3: "IN1" } }, // IN3 does not exist (two inputs)
    ]).do(m);
    expect(m.plan.wires.map((x) => x.to.join("."))).toEqual(["d.IN1", "s.IN1"]);
  });

  it("composes and inverts swaps", () => {
    const a = [{ id: "s", map: { IN1: "IN2", IN2: "IN3", IN3: "IN1" } }];
    expect(composeSwaps(a, inverseSwaps(a))).toEqual([]);
    expect(composeSwaps(a, [{ id: "s", map: { IN1: "IN2", IN2: "IN1" } }])).toEqual([{ id: "s", map: { IN2: "IN3", IN3: "IN2" } }]);
    expect(composeSwaps([], a)).toEqual(a);
  });
});

describe("arrange swaps interchangeable inputs", () => {
  /** One block gives both values; the order of its outputs is given, so the wires cross at the sum. */
  const fixedOrder = () =>
    editor(
      [
        b("in", "JUMP_IN_DATA", 0, 0, { name: "a" }),
        b("un", "UNPACK", 140, 0, { keys: "first, second" }),
        b("sum", "ADD", 400, 0),
        b("out", "OUT_REAL", 600, 0),
      ],
      [w("in.OUT", "un.IN"), w("un.first", "sum.IN2"), w("un.second", "sum.IN1"), w("sum.OUT", "out.IN")],
    );

  it("where the order of the sources is given, in the same undo step", () => {
    const ed = fixedOrder();
    const before = JSON.stringify(ed.model.toJSON());
    const r = ed.arrange();
    expect(r?.swapped).toBe(1);
    expect(into(ed, "sum")).toEqual(["un.first>IN1", "un.second>IN2"]);
    expect(cross(ed)).toBe(0);
    ed.history.undo();
    expect(JSON.stringify(ed.model.toJSON())).toBe(before);
    expect(ed.history.canUndo).toBe(false);
  });

  it("keeps every wire through all variants", () => {
    const ed = fixedOrder();
    const n = ed.arrange()!.n;
    for (let i = 0; i < n + 1; i++) {
      expect(into(ed, "sum")).toEqual(["un.first>IN1", "un.second>IN2"]);
      expect(cross(ed)).toBe(0);
      ed.arrange();
    }
  });

  it("does not swap where the sources are free to follow the inputs", () => {
    const ed = crossed();
    expect(ed.arrange()?.swapped).toBe(0);
    expect(into(ed, "sum")).toEqual(["low.OUT>IN1", "up.OUT>IN2"]);
    expect(cross(ed)).toBe(0);
  });
});

describe("untangle makes room", () => {
  // two sources on top of each other feed two adders side by side: swapping the second adder wires
  // removes a crossing but would bring wires closer than one raster step, unless the adders move apart
  const tightPlan = () =>
    editor(
      [b("s0", "CONST", 0, 0), b("s1", "CONST", 0, 0), b("a0", "ADD", 180, 0), b("a1", "ADD", 260, 0)],
      [w("s0.OUT", "a0.IN1"), w("s1.OUT", "a0.IN2"), w("s0.OUT", "a1.IN1"), w("s1.OUT", "a1.IN2")],
    );
  const close = (ed: Editor) => {
    const ls = ed.layout().lines;
    return wireOverlaps(ls.map((l) => l.pts), ls.map((l) => l.net), RASTER).length;
  };
  const places = (ed: Editor) => ed.model.plan.blocks.map((x) => `${x.id}:${x.x},${x.y}`);

  it("moves blocks apart by whole raster steps when that parts the wires, as one undo step", () => {
    const ed = tightPlan();
    const [n0, c0, p0, w0] = [cross(ed), close(ed), places(ed), JSON.stringify(ed.model.plan.wires)];
    expect(ed.untangle()).toBe(1);
    expect(cross(ed)).toBeLessThan(n0);
    expect(close(ed)).toBeLessThanOrEqual(c0);
    const home = tightPlan().model;
    for (const x of ed.model.plan.blocks) {
      const dx = x.x - home.block(x.id)!.x;
      expect(dx % RASTER).toBe(0);
      expect(dx).toBeGreaterThanOrEqual(0);
      expect(dx).toBeLessThanOrEqual(3 * RASTER);
    }
    expect(places(ed)).not.toEqual(p0);
    ed.history.undo();
    expect(places(ed)).toEqual(p0);
    expect(JSON.stringify(ed.model.plan.wires)).toBe(w0);
  });

  it("leaves the places alone when the swap does not need room", () => {
    const ed = crossed();
    const p0 = places(ed);
    expect(ed.untangle()).toBe(1);
    expect(places(ed)).toEqual(p0);
  });
});
