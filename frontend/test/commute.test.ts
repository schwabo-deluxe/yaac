import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { approachY, commutativePorts, composeSwaps, crossings, inputSwaps, inverseSwaps, permutations, PermuteInputs, wireEnds } from "../src/model/commute";
import { Editor } from "../src/model/editor";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { RASTER, wireOverlaps } from "../src/model/geometry";
import { emptyPlan, type BlockData, type PlanData, type WireData } from "../src/model/types";
import fixture from "./fixtures/untangle_window_heating.json";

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
  // two sources feed two adders side by side, one a little higher: swapping their wires removes a
  // crossing but would bring wires closer than one raster step, unless the adders move apart
  const tightPlan = () =>
    editor(
      [b("s0", "CONST", 0, 0), b("s1", "CONST", 0, 40), b("a0", "ADD", 180, -40), b("a1", "ADD", 220, -20)],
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

describe("untangle by the way the wires arrive", () => {
  /** Wires into ``id`` as "source>port", sorted by port. */
  const wiresInto = (ed: Editor, id: string) => into(ed, id);
  const noOverlap = (ed: Editor) => {
    const ls = ed.layout().lines;
    return wireOverlaps(ls.map((l) => l.pts), ls.map((l) => l.net), RASTER).length;
  };

  it("the window/heating sheet: the wire of a net with several targets, coming up from a detour lane, and a negated input change places", () => {
    // AND with IN3 negated: IN2 comes from a block far left (same height as the rest), IN3 from a TOF whose
    // output also feeds a block right next to it; both wires run down, along a lane under the sheet and up
    // in front of the AND, and crossed there and at their start
    const fix = fixture as unknown as { blocks: BlockData[]; wires: WireData[] };
    const ed = editor(structuredClone(fix.blocks), structuredClone(fix.wires));
    const before = cross(ed);
    expect(wiresInto(ed, "rdet")).toEqual(["rdif.OUT>IN1", "rmode.OUT>IN2", "rkd.Q>IN3"]);
    expect(ed.untangle()).toBe(1);
    expect(wiresInto(ed, "rdet")).toEqual(["rdif.OUT>IN1", "rkd.Q>IN2", "rmode.OUT>IN3"]);
    // the negation went with the wire of rkd
    expect(ed.model.block("rdet")!.neg).toEqual(["IN2"]);
    expect(cross(ed)).toBeLessThan(before);
    expect(noOverlap(ed)).toBeLessThanOrEqual(0);
    // nothing else moved
    expect(ed.model.plan.blocks.map((x) => `${x.id}:${x.x},${x.y}`)).toEqual(fix.blocks.map((x) => `${x.id}:${x.x},${x.y}`));
    ed.history.undo();
    expect(wiresInto(ed, "rdet")).toEqual(["rdif.OUT>IN1", "rmode.OUT>IN2", "rkd.Q>IN3"]);
    expect(ed.model.block("rdet")!.neg).toEqual(["IN3"]);
    expect(cross(ed)).toBe(before);
  });

  it("Arrange leaves nothing for Untangle to do on that sheet", () => {
    const fix = fixture as unknown as { blocks: BlockData[]; wires: WireData[] };
    const ed = editor(structuredClone(fix.blocks), structuredClone(fix.wires));
    const before = cross(ed);
    ed.selection.clear();
    expect(ed.arrange()).not.toBeNull();
    expect(cross(ed)).toBeLessThan(before);
    expect(ed.untangle()).toBe(0);
  });

  it("a net with several targets: its wire to the block goes with the order of the detours, the negation with it", () => {
    const ed = editor(
      [
        b("kd", "TOF", 40, 250),
        b("kk", "B2R", 220, 250),
        b("dif", "OR", 1060, 250),
        b("mode", "IN_BOOL", 40, 350),
        b("m", "AND", 1200, 350, { n_inputs: 3 }, { neg: ["IN3"] }),
      ],
      [w("kd.Q", "kk.IN"), w("dif.OUT", "m.IN1"), w("mode.OUT", "m.IN2"), w("kd.Q", "m.IN3")],
    );
    expect(cross(ed)).toBeGreaterThan(0);
    expect(ed.untangle()).toBe(1);
    expect(into(ed, "m")).toEqual(["dif.OUT>IN1", "kd.Q>IN2", "mode.OUT>IN3"]);
    expect(ed.model.block("m")!.neg).toEqual(["IN2"]);
    expect(cross(ed)).toBe(0);
  });

  it("two detours into one block choose their columns knowing each other (no crossing that a swap leaves behind)", () => {
    const ed = editor(
      [
        b("kd", "TOF", 40, 250),
        b("kk", "B2R", 220, 250),
        b("dif", "OR", 1060, 250),
        b("mode", "IN_BOOL", 40, 350),
        b("m", "AND", 1200, 350, { n_inputs: 3 }, { neg: ["IN3"] }),
      ],
      [w("kd.Q", "kk.IN"), w("dif.OUT", "m.IN1"), w("mode.OUT", "m.IN3"), w("kd.Q", "m.IN2")],
    );
    // already in the right order: nothing to change, nothing crossing
    expect(cross(ed)).toBe(0);
    expect(ed.untangle()).toBe(0);
  });

  it("a block with up to 4 wired inputs tries every order (wires from the left, 4 inputs)", () => {
    const ed = editor(
      [b("m", "AND", 400, 140, { n_inputs: 4 }), b("s0", "IN_BOOL", 100, 40), b("s1", "IN_BOOL", 100, 0), b("s2", "IN_BOOL", 0, 0), b("s3", "IN_BOOL", 100, 160)],
      [w("s0.OUT", "m.IN1"), w("s1.OUT", "m.IN2"), w("s2.OUT", "m.IN3"), w("s3.OUT", "m.IN4")],
    );
    const before = cross(ed);
    expect(before).toBeGreaterThan(0);
    expect(ed.untangle()).toBe(1);
    expect(cross(ed)).toBe(0);
    expect(ed.model.plan.wires).toHaveLength(4);
    expect(new Set(into(ed, "m").map((x) => x.split(">")[1]))).toEqual(new Set(["IN1", "IN2", "IN3", "IN4"]));
  });

  it("wires coming back from the right on 3 inputs", () => {
    const ed = editor(
      [b("m", "AND", 400, 100, { n_inputs: 3 }), b("s0", "IN_BOOL", 700, 160), b("s1", "IN_BOOL", 700, 280), b("s2", "IN_BOOL", 800, 280)],
      [w("s0.OUT", "m.IN1"), w("s1.OUT", "m.IN2"), w("s2.OUT", "m.IN3")],
    );
    const before = cross(ed);
    expect(before).toBeGreaterThan(0);
    expect(ed.untangle()).toBeGreaterThanOrEqual(1);
    expect(cross(ed)).toBeLessThan(before);
    expect(cross(ed)).toBe(0);
  });

  it("mixed: wires from the left and from the right on a block with 4 inputs", () => {
    const ed = editor(
      [b("m", "AND", 400, 140, { n_inputs: 4 }), b("s0", "IN_BOOL", 800, 240), b("s1", "IN_BOOL", 700, 40), b("s2", "IN_BOOL", 200, 120), b("s3", "IN_BOOL", 0, 240)],
      [w("s0.OUT", "m.IN1"), w("s1.OUT", "m.IN2"), w("s2.OUT", "m.IN3"), w("s3.OUT", "m.IN4")],
    );
    const before = cross(ed);
    expect(before).toBeGreaterThan(0);
    ed.untangle();
    expect(cross(ed)).toBeLessThan(before);
    expect(cross(ed)).toBe(0);
  });

  it("jump marks and references as sources, negated input in the middle of 3", () => {
    const ed = editor(
      [
        b("j", "JUMP_IN_REAL", 0, 0, { name: "a" }),
        b("r", "REF_IN_REAL", 0, 100, { name: "x" }),
        b("c", "CONST", 0, 200),
        b("mx", "MAX", 400, 80, { n_inputs: 3 }),
        b("n", "AND", 400, 300, { n_inputs: 3 }, { neg: ["IN2"] }),
        b("j2", "JUMP_IN_BOOL", 0, 300, { name: "b" }),
        b("r2", "REF_IN_BOOL", 0, 400, { name: "y" }),
        b("c2", "CONST_BOOL", 0, 500),
      ],
      [w("c.OUT", "mx.IN1"), w("r.OUT", "mx.IN2"), w("j.OUT", "mx.IN3"), w("c2.OUT", "n.IN1"), w("j2.OUT", "n.IN2"), w("r2.OUT", "n.IN3")],
    );
    expect(cross(ed)).toBeGreaterThan(0);
    expect(ed.untangle()).toBe(2);
    expect(into(ed, "mx")).toEqual(["j.OUT>IN1", "r.OUT>IN2", "c.OUT>IN3"]);
    expect(into(ed, "n")).toEqual(["j2.OUT>IN1", "r2.OUT>IN2", "c2.OUT>IN3"]);
    // the negation stayed with the wire of j2
    expect(ed.model.block("n")!.neg).toEqual(["IN1"]);
    expect(cross(ed)).toBe(0);
  });

  it("never more than before, also when the sources are in no order the heuristics know", () => {
    const ed = editor(
      [b("m", "OR", 400, 100, { n_inputs: 3 }), b("a", "IN_BOOL", 800, 0), b("b", "IN_BOOL", 0, 300), b("c", "IN_BOOL", 100, 0)],
      [w("a.OUT", "m.IN1"), w("b.OUT", "m.IN2"), w("c.OUT", "m.IN3")],
    );
    const before = cross(ed);
    ed.untangle();
    expect(cross(ed)).toBeLessThanOrEqual(before);
  });
});

describe("how wires arrive at a block", () => {
  const p = (x: number, y: number) => ({ x, y });
  it("is the height where the last vertical part starts", () => {
    // bus: out row, column, in row
    expect(approachY([p(0, 0), p(20, 0), p(20, 100), p(40, 100)])).toBe(0);
    // detour lane below: the lane row
    expect(approachY([p(0, 0), p(20, 0), p(20, 200), p(100, 200), p(100, 100), p(120, 100)])).toBe(200);
    // detour lane above
    expect(approachY([p(0, 0), p(20, 0), p(20, -60), p(100, -60), p(100, 100), p(120, 100)])).toBe(-60);
    // straight in: the height of the input
    expect(approachY([p(0, 40), p(120, 40)])).toBe(40);
  });

  it("orders the wires of a block by it, the source heights break ties", () => {
    const blocks = [b("up", "CONST", 0, 0), b("low", "CONST", 0, 100), b("sum", "ADD", 300, 30)];
    const wires = [w("up.OUT", "sum.IN1"), w("low.OUT", "sum.IN2")];
    const ends = wireEnds(blocks, wires, { catalog: cat });
    // by the sources the order is right; the upper source comes in from far below, the lower one from above
    expect(inputSwaps(blocks, { catalog: cat }, ends)).toEqual([]);
    const via = ends.map((e) => ({ ...e, via: e.to[1] === "IN1" ? 300 : 20 }));
    expect(inputSwaps(blocks, { catalog: cat }, via, "approach")).toEqual([{ id: "sum", map: { IN1: "IN2", IN2: "IN1" } }]);
    // without it: the source height
    expect(inputSwaps(blocks, { catalog: cat }, ends, "approach")).toEqual([]);
    // equal approach: the source heights decide
    const same = ends.map((e) => ({ ...e, via: 50 }));
    expect(inputSwaps(blocks, { catalog: cat }, same, "approach")).toEqual([]);
  });

  it("all orders of some ports without the identity", () => {
    expect(permutations("x", ["A", "B"])).toEqual([{ id: "x", map: { A: "B", B: "A" } }]);
    expect(permutations("x", ["A", "B", "C"])).toHaveLength(5);
    expect(permutations("x", ["A", "B", "C", "D"])).toHaveLength(23);
    // each is a permutation of the ports
    for (const s of permutations("x", ["A", "B", "C", "D"])) expect(new Set(Object.values(s.map))).toEqual(new Set(Object.keys(s.map)));
  });
});
