import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { overlapShifts, routesAt } from "../src/model/layout";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { emptyPlan, type BlockData } from "../src/model/types";

const cat = catalogMap(CATALOG);

describe("clean-up problems", () => {
  it("wires on top of each other are hard per pair, a close pair on the same line is not", () => {
    // a and b share y=0 over 0..100 (on top), c runs 10 below a further right (only close)
    const routes = [
      [{ x: 0, y: 0 }, { x: 100, y: 0 }],
      [{ x: 40, y: 0 }, { x: 100, y: 0 }],
      [{ x: 200, y: 0 }, { x: 300, y: 0 }],
      [{ x: 220, y: 10 }, { x: 300, y: 10 }],
    ];
    const s = overlapShifts(routes, ["a", "b", "c", "d"]);
    expect(s.filter((x) => x.hard).map((x) => x.at)).toEqual([40]);
    expect(s.find((x) => x.at === 220)?.hard).toBeUndefined();
  });

  it("a note is an obstacle for the routes checked, so they are the ones the editor shows", () => {
    const blocks: BlockData[] = [
      { id: "i", type: "IN_REAL", x: 0, y: 50, params: {} },
      { id: "o", type: "OUT_REAL", x: 400, y: 50, params: {} },
    ];
    const note: BlockData = { id: "n", type: "NOTE", x: 180, y: 40, params: { width: 100 }, comment: "in the way" };
    const plan = emptyPlan("p", "P");
    plan.blocks = [...blocks, note];
    plan.wires = [{ from: ["i", "OUT"], to: ["o", "IN"] }];
    const ed = new Editor(plan, cat);
    const shown = ed.layout().lines.map((l) => l.pts.map((q) => ({ x: q.x, y: q.y })));
    const pos = new Map(blocks.map((b) => [b.id, { x: b.x, y: b.y }]));
    const m = new PlanModel(plan, cat);
    const xy = (r: { x: number; y: number }[][]) => r.map((pts) => pts.map((q) => ({ x: q.x, y: q.y })));
    expect(xy(routesAt(pos, blocks, plan.wires, m).routes)).not.toEqual(shown);
    expect(xy(routesAt(pos, blocks, plan.wires, m, [note]).routes)).toEqual(shown);
  });
});
