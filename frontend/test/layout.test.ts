import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { demoPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";
import { ports } from "../src/model/geometry";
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
});
