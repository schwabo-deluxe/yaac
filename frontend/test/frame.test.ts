import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { demoPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { frameContents, frameOwners } from "../src/model/frames";
import { blockObstacles, blockRect, blockSize, containsRect, frameSize, intersects, ports, subtitle } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type BlockData } from "../src/model/types";

const cat = catalogMap(CATALOG);

function withFrame() {
  const plan = demoPlan(CATALOG, 6);
  plan.blocks.push({ id: "area", type: "FRAME", x: -100, y: -100, params: { width: 3000, height: 2000 }, comment: "Outdoor temperature" });
  return new Editor(plan, cat);
}

describe("area (FRAME)", () => {
  it("is in the catalog, sized by its params and no obstacle for wires", () => {
    expect(cat.get("FRAME")?.category).toBe("note");
    expect(frameSize({ width: 333, height: 20 })).toEqual({ w: 330, h: 60 });
    const b = { id: "f", type: "FRAME", x: 0, y: 0, params: { width: 500, height: 300 } };
    expect(blockSize(cat.get("FRAME"), b.params)).toEqual({ w: 500, h: 300 });
    expect(blockObstacles(b, cat.get("FRAME"))).toEqual([]);
  });

  it("a marquee inside it selects the blocks, not the area", () => {
    const ed = withFrame();
    const inner = ed.model.blocksIn({ x: -50, y: -50, w: 2000, h: 1500 });
    expect(inner).not.toContain("area");
    expect(inner.length).toBeGreaterThan(0);
    expect(ed.model.blocksIn({ x: -200, y: -200, w: 4000, h: 3000 })).toContain("area");
  });

  it("resizes at its corner grip as one undo step", () => {
    const ed = withFrame();
    ed.selection.set(["area"]);
    ed.pointerDown({ kind: "frameresize", id: "area" }, { x: 0, y: 0 });
    ed.pointerMove({ x: -1003, y: 207 });
    expect(ed.frameResize).toEqual({ id: "area", w: 2000, h: 2210 });
    expect(ed.model.block("area")!.params.width).toBe(3000);
    ed.pointerUp();
    expect(ed.model.block("area")!.params).toEqual({ width: 2000, height: 2210 });
    ed.undo();
    expect(ed.model.block("area")!.params).toEqual({ width: 3000, height: 2000 });
  });

  it("stays where it is when the sheet is arranged", () => {
    const ed = withFrame();
    ed.arrange();
    expect(ed.model.block("area")).toMatchObject({ x: -100, y: -100 });
  });
});

describe("arranging with areas (FRAME)", () => {
  /** Two areas with a chain each, and a loose chain below them. */
  function twoAreas() {
    const plan = emptyPlan("f", "F");
    plan.blocks = [
      { id: "F1", type: "FRAME", x: 0, y: 0, params: { width: 420, height: 200 } },
      { id: "a", type: "IN_REAL", x: 20, y: 60, params: {} },
      { id: "b", type: "PT1", x: 160, y: 50, params: {} },
      { id: "c", type: "OUT_REAL", x: 300, y: 60, params: {} },
      { id: "F2", type: "FRAME", x: 0, y: 300, params: { width: 420, height: 200 } },
      { id: "d", type: "IN_REAL", x: 20, y: 360, params: {} },
      { id: "e", type: "LIMIT", x: 160, y: 350, params: {} },
      { id: "f", type: "OUT_REAL", x: 300, y: 360, params: {} },
      { id: "g", type: "IN_REAL", x: 0, y: 560, params: {} },
      { id: "h", type: "OUT_REAL", x: 100, y: 560, params: {} },
    ];
    plan.wires = [
      { from: ["a", "OUT"], to: ["b", "IN"] },
      { from: ["b", "OUT"], to: ["c", "IN"] },
      { from: ["d", "OUT"], to: ["e", "IN"] },
      { from: ["e", "OUT"], to: ["f", "IN"] },
      { from: ["g", "OUT"], to: ["h", "IN"] },
    ];
    return new Editor(plan, cat);
  }
  const rect = (ed: Editor, id: string) => {
    const b = ed.model.block(id)!;
    return blockRect(b, cat.get(b.type));
  };
  const inside = (ed: Editor, frame: string, ids: string[]) => {
    for (const id of ids) expect(containsRect(rect(ed, frame), rect(ed, id)), `${id} in ${frame}`).toBe(true);
  };

  it("the sheet: each area's blocks stay inside it, the area fits them, the loose blocks keep clear", () => {
    const ed = twoAreas();
    ed.arrange();
    inside(ed, "F1", ["a", "b", "c"]);
    inside(ed, "F2", ["d", "e", "f"]);
    expect(intersects(rect(ed, "F1"), rect(ed, "F2"))).toBe(false);
    // fitted on the raster: wider than the 420 the chain did not fit in
    const p1 = ed.model.block("F1")!.params;
    expect((p1.width as number) % 20).toBe(0);
    expect(p1.width).toBeGreaterThan(420);
    for (const id of ["g", "h"]) for (const f of ["F1", "F2"]) expect(intersects(rect(ed, id), rect(ed, f)), `${id}/${f}`).toBe(false);
    // one undo step brings positions and sizes back
    ed.undo();
    expect(ed.model.block("F1")!.params).toEqual({ width: 420, height: 200 });
    expect(ed.model.block("c")).toMatchObject({ x: 300, y: 60 });
  });

  it("a selected area: only its blocks are arranged", () => {
    const ed = twoAreas();
    ed.selection.set(["F2"]);
    ed.arrange();
    inside(ed, "F2", ["d", "e", "f"]);
    expect(ed.model.block("a")).toMatchObject({ x: 20, y: 60 });
    expect(ed.model.block("F1")!.params).toEqual({ width: 420, height: 200 });
    expect(ed.model.block("g")).toMatchObject({ x: 0, y: 560 });
  });

  it("area connections: inputs in the left column, outputs at the right edge of their area", () => {
    const plan = emptyPlan("f", "F");
    plan.blocks = [
      { id: "src", type: "IN_REAL", x: -300, y: 60, params: {} },
      { id: "F", type: "FRAME", x: 0, y: 0, params: { width: 300, height: 200 } },
      { id: "ai", type: "AREA_IN_REAL", x: 140, y: 140, params: { name: "temp" } },
      { id: "k", type: "IN_REAL", x: 20, y: 60, params: {} },
      { id: "b", type: "ADD", x: 60, y: 60, params: {} },
      { id: "c", type: "PT1", x: 120, y: 60, params: {} },
      { id: "ao", type: "AREA_OUT_REAL", x: 20, y: 140, params: { name: "out" } },
      { id: "o2", type: "OUT_REAL", x: 600, y: 60, params: {} },
    ];
    plan.wires = [
      { from: ["src", "OUT"], to: ["ai", "IN"] },
      { from: ["ai", "OUT"], to: ["b", "IN1"] },
      { from: ["k", "OUT"], to: ["b", "IN2"] },
      { from: ["b", "OUT"], to: ["ao", "IN"] },
      { from: ["b", "OUT"], to: ["c", "IN"] },
      { from: ["ao", "OUT"], to: ["o2", "IN"] },
    ];
    const ed = new Editor(plan, cat);
    ed.selection.set(["F"]);
    ed.arrange();
    inside(ed, "F", ["ai", "k", "b", "c", "ao"]);
    const x = (id: string) => ed.model.block(id)!.x;
    const right = (id: string) => rect(ed, id).x + rect(ed, id).w;
    expect(x("ai")).toBe(Math.min(...["ai", "k", "b", "c", "ao"].map(x)));
    expect(right("ao")).toBe(Math.max(...["ai", "k", "b", "c", "ao"].map(right)));
    expect(x("ao")).toBeGreaterThan(x("c"));
  });

  it("an area connection shows its name under the block", () => {
    expect(subtitle({ id: "a", type: "AREA_IN_BOOL", x: 0, y: 0, params: { name: "window open" } })).toBe("window open");
  });

  it("dragging an area takes the blocks inside it along, one undo step", () => {
    const ed = twoAreas();
    expect([...frameContents(ed.blocks, cat, ["F1"])].sort()).toEqual(["a", "b", "c"]);
    ed.selection.set(["F1"]);
    ed.pointerDown({ kind: "block", id: "F1" }, { x: 10, y: 10 });
    ed.pointerMove({ x: 110, y: 50 });
    ed.pointerUp();
    expect(ed.model.block("F1")).toMatchObject({ x: 100, y: 40 });
    expect(ed.model.block("a")).toMatchObject({ x: 120, y: 100 });
    expect(ed.model.block("d")).toMatchObject({ x: 20, y: 360 });
    ed.undo();
    expect(ed.model.block("a")).toMatchObject({ x: 20, y: 60 });
  });

  it("the sheet: an area is placed like one block, its connections as its ports", () => {
    const plan = emptyPlan("f", "F");
    plan.blocks = [
      { id: "src", type: "IN_REAL", x: 0, y: 300, params: {} },
      { id: "F", type: "FRAME", x: 200, y: 0, params: { width: 300, height: 200 } },
      { id: "ai", type: "AREA_IN_REAL", x: 340, y: 140, params: { name: "temp" } },
      { id: "b", type: "PT1", x: 260, y: 60, params: {} },
      { id: "ao", type: "AREA_OUT_REAL", x: 220, y: 140, params: { name: "out" } },
      { id: "o", type: "OUT_REAL", x: 600, y: 400, params: {} },
      { id: "x", type: "IN_REAL", x: 0, y: 500, params: {} },
      { id: "y", type: "OUT_REAL", x: 300, y: 500, params: {} },
    ];
    plan.wires = [
      { from: ["src", "OUT"], to: ["ai", "IN"] },
      { from: ["ai", "OUT"], to: ["b", "IN"] },
      { from: ["b", "OUT"], to: ["ao", "IN"] },
      { from: ["ao", "OUT"], to: ["o", "IN"] },
      { from: ["x", "OUT"], to: ["y", "IN"] },
    ];
    const ed = new Editor(plan, cat);
    ed.arrange();
    inside(ed, "F", ["ai", "b", "ao"]);
    const right = (id: string) => rect(ed, id).x + rect(ed, id).w;
    // signal flow: source, area, output from left to right
    expect(right("src")).toBeLessThan(rect(ed, "F").x);
    expect(right("F")).toBeLessThan(rect(ed, "o").x);
    // the wires into and out of the area run straight
    const port = (id: string, dir: "in" | "out") => {
      const b = ed.model.block(id)!;
      return ports(b, cat.get(b.type)).find((p) => p.dir === dir)!.y;
    };
    expect(port("src", "out")).toBe(port("ai", "in"));
    expect(port("ao", "out")).toBe(port("o", "in"));
    for (const id of ["src", "o", "x", "y"]) expect(intersects(rect(ed, id), rect(ed, "F")), id).toBe(false);
    ed.undo();
    expect(ed.model.block("F")).toMatchObject({ x: 200, y: 0, params: { width: 300, height: 200 } });
  });

  it("the sheet with an area inside an area: the outer one takes the inner one along", () => {
    const plan = emptyPlan("f", "F");
    plan.blocks = [
      { id: "src", type: "IN_REAL", x: 0, y: 900, params: {} },
      { id: "outer", type: "FRAME", x: 100, y: 0, params: { width: 800, height: 600 } },
      { id: "ai", type: "AREA_IN_REAL", x: 140, y: 60, params: {} },
      { id: "inner", type: "FRAME", x: 300, y: 200, params: { width: 400, height: 300 } },
      { id: "p", type: "PT1", x: 340, y: 300, params: {} },
      { id: "q", type: "PT1", x: 500, y: 300, params: {} },
    ];
    plan.wires = [
      { from: ["src", "OUT"], to: ["ai", "IN"] },
      { from: ["ai", "OUT"], to: ["p", "IN"] },
      { from: ["p", "OUT"], to: ["q", "IN"] },
    ];
    const ed = new Editor(plan, cat);
    ed.arrange();
    inside(ed, "inner", ["p", "q"]);
    inside(ed, "outer", ["ai", "inner"]);
    expect(intersects(rect(ed, "src"), rect(ed, "outer"))).toBe(false);
  });

  it("a block belongs to the smallest area it lies completely inside", () => {
    const blocks: BlockData[] = [
      { id: "big", type: "FRAME", x: 0, y: 0, params: { width: 1000, height: 1000 } },
      { id: "small", type: "FRAME", x: 100, y: 100, params: { width: 300, height: 200 } },
      { id: "in", type: "IN_REAL", x: 150, y: 150, params: {} },
      { id: "out", type: "OUT_REAL", x: 600, y: 600, params: {} },
      { id: "half", type: "OUT_REAL", x: 380, y: 150, params: {} },
    ];
    const owners = frameOwners(blocks, cat);
    expect(Object.fromEntries(owners)).toEqual({ small: "big", in: "small", out: "big", half: "big" });
  });
});
