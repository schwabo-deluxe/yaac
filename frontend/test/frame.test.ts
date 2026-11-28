import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { demoPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { blockObstacles, blockSize, frameSize } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";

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
