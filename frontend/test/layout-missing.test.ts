import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { layoutMissing } from "../src/model/layout";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type BlockData, type WireData } from "../src/model/types";

const blk = (id: string, x = 0, y = 0, type = "NOT"): BlockData => ({ id, type, x, y, params: {} });

describe("layoutMissing", () => {
  it("detects blocks that all stand on one spot", () => {
    expect(layoutMissing([blk("a"), blk("b")])).toBe(true);
  });
  it("detects a group of 3+ on identical coordinates", () => {
    expect(layoutMissing([blk("a"), blk("b"), blk("c"), blk("d", 200, 100)])).toBe(true);
  });
  it("ignores hand-edit overlaps, small stacks and notes", () => {
    expect(layoutMissing([blk("a"), blk("b", 10, 0), blk("c", 20, 0)])).toBe(false);
    expect(layoutMissing([blk("a"), blk("b"), blk("c", 200, 100)])).toBe(false);
    expect(layoutMissing([blk("a")])).toBe(false);
    expect(layoutMissing([blk("a", 0, 0, "NOTE"), blk("b", 0, 0, "NOTE"), blk("c", 0, 0, "NOTE"), blk("d")])).toBe(false);
  });
});

describe("Editor.arrangeIfMissing", () => {
  const cat = catalogMap(CATALOG);
  const wires: WireData[] = [
    { from: ["a", "OUT"], to: ["b", "IN"] },
    { from: ["b", "OUT"], to: ["c", "IN"] },
  ];

  it("arranges stacked blocks, unsaved, once", () => {
    const ed = new Editor({ ...emptyPlan("p", "P"), blocks: [blk("a"), blk("b"), blk("c")], wires }, cat);
    expect(ed.history.dirty).toBe(false);
    expect(ed.arrangeIfMissing()).toBe(true);
    expect(ed.history.dirty).toBe(true);
    expect(new Set(ed.blocks.map((b) => `${b.x},${b.y}`)).size).toBe(3);
    expect(ed.arrangeIfMissing()).toBe(false);
  });

  it("leaves a laid-out sheet alone", () => {
    const ed = new Editor({ ...emptyPlan("p", "P"), blocks: [blk("a", 0, 10), blk("b", 0, 10), blk("c", 300, 10)], wires: [] }, cat);
    expect(ed.arrangeIfMissing()).toBe(false);
    expect(ed.history.dirty).toBe(false);
  });

  it("arranges a stacked sheet when it is shown", () => {
    const ed = new Editor(
      {
        ...emptyPlan("p", "P"),
        sheets: [{ id: "s1", name: "1" }, { id: "s2", name: "2" }],
        blocks: [{ ...blk("a", 0, 10), sheet: "s1" }, { ...blk("x"), sheet: "s2" }, { ...blk("y"), sheet: "s2" }],
        wires: [],
      },
      cat,
    );
    let called = 0;
    ed.onLayoutMissing = () => called++;
    ed.setSheet("s2");
    expect(called).toBe(1);
    expect(ed.history.dirty).toBe(true);
  });
});
