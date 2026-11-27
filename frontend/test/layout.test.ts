import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { demoPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";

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
