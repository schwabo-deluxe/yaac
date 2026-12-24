import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { ports, RASTER } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import { quickMatches, QUICK_MAX } from "../src/model/quick-add";
import { emptyPlan, type PlanData } from "../src/model/types";
import { wireKey } from "../src/model/wiring";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("q", "Q");
  p.blocks = [
    { id: "a", type: "IN_BOOL", x: 0, y: 10, params: {} },
    { id: "r", type: "IN_REAL", x: 0, y: 210, params: {} },
    { id: "busy", type: "AND", x: 160, y: 170, params: {} },
  ];
  return p;
}

const out = (ed: Editor, id: string) => {
  const b = ed.model.block(id)!;
  return ports(b, cat.get(b.type)).find((p) => p.dir === "out")!;
};

/** Press and release on an output without moving (screen = world at scale 1). */
function click(ed: Editor, id: string) {
  const p = out(ed, id);
  ed.pointerDown({ kind: "port", id, port: p.name, dir: "out" }, ed.viewport.toScreen(p));
  ed.pointerUp();
}

describe("quick add", () => {
  it("lists only blocks with an input for the signal type, best hits first", () => {
    const bool = quickMatches(CATALOG, "BOOL", "ton");
    expect(bool[0].type).toBe("TON");
    expect(quickMatches(CATALOG, "REAL", "and").map((e) => e.type)).not.toContain("AND");
    expect(quickMatches(CATALOG, "REAL", "").length).toBe(QUICK_MAX);
    expect(quickMatches(CATALOG, "BOOL", "").some((e) => e.type === "NOTE" || e.type === "CONST")).toBe(false);
    expect(quickMatches(CATALOG, "BOOL", "zzzz")).toEqual([]);
  });

  it("a click on an output opens it, a drag or another click does not", () => {
    const ed = new Editor(plan(), cat);
    click(ed, "a");
    expect(ed.quickAdd).toEqual({ id: "a", port: "OUT" });
    ed.pointerDown({ kind: "canvas" }, { x: 500, y: 500 });
    expect(ed.quickAdd).toBeNull();
  });

  it("adds the block right of the output on the raster, wired, in one undo step", () => {
    const ed = new Editor(plan(), cat);
    click(ed, "a");
    const id = ed.addAfter("TON")!;
    const b = ed.model.block(id)!;
    expect(ed.model.plan.wires.map(wireKey)).toEqual([`a.OUT>${id}.IN`]);
    const inp = ports(b, cat.get("TON")).find((p) => p.name === "IN")!;
    expect(inp.y).toBe(out(ed, "a").y);
    expect(b.x % RASTER).toBe(0);
    expect(b.x).toBeGreaterThan(out(ed, "a").x + 40);
    expect(ed.selection.list()).toEqual([id]);
    expect(ed.quickAdd).toEqual({ id, port: "Q", auto: true }); // the search moves on to the new block
    ed.undo();
    expect(ed.model.block(id)).toBeUndefined();
    expect(ed.model.plan.wires).toEqual([]);
  });

  it("moves the new block down past a block in the way", () => {
    const ed = new Editor(plan(), cat);
    click(ed, "r");
    const id = ed.addAfter("ABS")!;
    const b = ed.model.block(id)!;
    expect(b.y).toBeGreaterThan(170 + 60);
    expect(ed.model.plan.wires.map(wireKey)).toEqual([`r.OUT>${id}.IN`]);
  });

  it("a block dropped from the library offers the search at its first output, not without outputs", () => {
    const ed = new Editor(plan(), cat);
    const id = ed.addBlock("GT", { x: 400, y: 400 });
    expect(ed.quickAdd).toEqual({ id, port: "OUT", auto: true });
    ed.closeQuickAdd();
    ed.addBlock("OUT_BOOL", { x: 400, y: 600 });
    expect(ed.quickAdd).toBeNull();
  });

  it("Shift+Enter opens the search at the first output of the selected block", () => {
    const ed = new Editor(plan(), cat);
    ed.openQuickAdd("busy");
    expect(ed.quickAdd).toEqual({ id: "busy", port: "OUT", auto: false });
  });
});
