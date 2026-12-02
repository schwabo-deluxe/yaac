import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { onlineMovable, toolbarMenu, type OnlineView, type ToolState } from "../src/model/mobile";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type PlanData } from "../src/model/types";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("t", "T");
  p.blocks = [
    { id: "area", type: "FRAME", x: -40, y: -40, params: { width: 600, height: 300 } },
    { id: "a", type: "IN_BOOL", x: 0, y: 10, params: {} },
    { id: "and", type: "AND", x: 200, y: 10, params: { IN2: true } },
    { id: "far", type: "IN_BOOL", x: 0, y: 610, params: {} },
    { id: "note", type: "NOTE", x: 400, y: 610, params: {}, comment: "hi" },
  ];
  p.wires = [{ from: ["a", "OUT"], to: ["and", "IN1"], x: 150 }];
  return p;
}

/** Press on a block online, drag by (dx, dy) screen pixels and release. */
function drag(ed: Editor, id: string, dx: number, dy: number, additive = false) {
  const b = ed.model.block(id)!;
  const at = ed.viewport.toScreen({ x: b.x + 5, y: b.y + 5 });
  ed.viewPress(id, at, additive);
  ed.pointerMove({ x: at.x + dx, y: at.y + dy });
  ed.pointerUp();
}

describe("moving blocks online", () => {
  it("moves a block and changes nothing but its position", () => {
    const ed = new Editor(plan(), cat);
    const before = structuredClone(ed.model.plan);
    drag(ed, "far", 100, 40);
    const far = ed.model.block("far")!;
    expect(far.x).not.toBe(0);
    expect(far.y).not.toBe(610);
    expect(ed.history.dirty).toBe(true);
    const strip = (p: PlanData) => ({ ...p, blocks: p.blocks.map(({ x: _x, y: _y, ...b }) => b) });
    expect(strip(ed.model.plan)).toEqual(strip(before));
    expect(ed.selection.list()).toEqual(["far"]);
  });

  it("takes the blocks inside an area along and moves notes", () => {
    const ed = new Editor(plan(), cat);
    drag(ed, "area", 200, 0);
    const dx = ed.model.block("area")!.x + 40;
    expect(dx).toBeGreaterThan(0);
    expect(ed.model.block("a")!.x).toBe(dx);
    expect(ed.model.block("and")!.x).toBe(200 + dx);
    expect(ed.model.block("far")!.x).toBe(0);
    drag(ed, "note", 0, 100);
    expect(ed.model.block("note")!.y).toBeGreaterThan(610);
  });

  it("keeps a multi selection when a selected block is grabbed; a toggled-off block does not move", () => {
    const ed = new Editor(plan(), cat);
    ed.viewSelect("far");
    ed.viewSelect("note", true);
    drag(ed, "far", 0, 100);
    expect(ed.model.block("far")!.y).toBeGreaterThan(610);
    expect(ed.model.block("note")!.y).toBeGreaterThan(610);
    const y = ed.model.block("note")!.y;
    drag(ed, "note", 0, 100, true); // shift: deselects it, nothing moves
    expect(ed.model.block("note")!.y).toBe(y);
    expect(ed.selection.list()).toEqual(["far"]);
  });

  it("a press without a drag only selects", () => {
    const ed = new Editor(plan(), cat);
    drag(ed, "a", 0, 0);
    expect(ed.history.canUndo).toBe(false);
    expect(ed.history.dirty).toBe(false);
    expect(ed.selection.list()).toEqual(["a"]);
  });

  it("undoes and redoes moves only, structural steps wait for edit mode", () => {
    const ed = new Editor(plan(), cat);
    ed.deleteWire("a.OUT>and.IN1");
    expect(ed.history.canUndoMove).toBe(false);
    expect(ed.undoMove()).toBe(false);
    expect(ed.model.plan.wires).toEqual([]);
    drag(ed, "far", 100, 0);
    const x = ed.model.block("far")!.x;
    expect(ed.history.canUndoMove).toBe(true);
    expect(ed.undoMove()).toBe(true);
    expect(ed.model.block("far")!.x).toBe(0);
    expect(ed.history.canUndoMove).toBe(false); // the wire deletion is next
    expect(ed.undoMove()).toBe(false);
    expect(ed.model.plan.wires).toEqual([]);
    expect(ed.history.canRedoMove).toBe(true);
    expect(ed.redoMove()).toBe(true);
    expect(ed.model.block("far")!.x).toBe(x);
    expect(ed.redoMove()).toBe(false);
  });
});

describe("online move rules", () => {
  const live: OnlineView = { live: true, drill: false, backtest: false, revision: false, locked: false };

  it("allows moving online and in a simulation only", () => {
    expect(onlineMovable(live)).toBe(true);
    expect(onlineMovable({ ...live, live: false })).toBe(false);
    expect(onlineMovable({ ...live, drill: true })).toBe(false);
    expect(onlineMovable({ ...live, backtest: true })).toBe(false);
    expect(onlineMovable({ ...live, revision: true })).toBe(false);
    expect(onlineMovable({ ...live, locked: true })).toBe(false);
  });

  it("offers undo and redo of moves in the overflow menu online", () => {
    const base: ToolState = { editor: true, online: true, typeEdit: false, saved: true, canUndo: true, canRedo: true, single: true, selection: 1, theme: "Theme: dark" };
    const by = (s: ToolState) => new Map(toolbarMenu(s).filter((i) => i).map((i) => [i!.action, i!]));
    let m = by(base);
    expect(m.get("undo")!.disabled).toBe(true);
    m = by({ ...base, movable: true });
    expect(m.get("undo")!.disabled).toBe(false);
    expect(m.get("redo")!.disabled).toBe(false);
    expect(m.get("properties")!.disabled).toBe(true);
    expect(m.get("deleteSelection")!.disabled).toBe(true);
    expect(m.get("arrange")!.disabled).toBe(true);
    m = by({ ...base, movable: true, canUndo: false });
    expect(m.get("undo")!.disabled).toBe(true);
  });
});
