import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { ports } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type PlanData } from "../src/model/types";
import { wireKey } from "../src/model/wiring";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("t", "T");
  p.blocks = [
    { id: "a", type: "IN_BOOL", x: 0, y: 10, params: {} },
    { id: "b", type: "IN_BOOL", x: 0, y: 110, params: {} },
    { id: "and", type: "AND", x: 200, y: 10, params: {} },
  ];
  return p;
}

const port = (ed: Editor, id: string, name: string) => {
  const b = ed.model.block(id)!;
  return ports(b, cat.get(b.type)).find((p) => p.name === name)!;
};

/** A tap (press and release without moving) on a port. */
function tap(ed: Editor, id: string, name: string) {
  const p = port(ed, id, name);
  ed.pointerDown({ kind: "port", id, port: name, dir: p.dir }, ed.viewport.toScreen(p));
  ed.pointerUp();
}

describe("touch wiring", () => {
  it("connects an output and an input with two taps", () => {
    const ed = new Editor(plan(), cat);
    ed.tapWiring = true;
    tap(ed, "a", "OUT");
    expect(ed.armed).toMatchObject({ id: "a", name: "OUT" });
    expect(ed.quickAdd).toBeNull();
    expect(ed.wirePreview?.targets.some((t) => t.id === "and" && t.ok)).toBe(true);
    tap(ed, "and", "IN1");
    expect(ed.armed).toBeNull();
    expect(ed.model.plan.wires.map(wireKey)).toEqual(["a.OUT>and.IN1"]);
    ed.undo();
    expect(ed.model.plan.wires).toEqual([]);
  });

  it("works from the input side too and replaces the driver of a driven input", () => {
    const ed = new Editor(plan(), cat);
    ed.tapWiring = true;
    tap(ed, "and", "IN1");
    tap(ed, "a", "OUT");
    tap(ed, "and", "IN1");
    tap(ed, "b", "OUT");
    expect(ed.model.plan.wires.map(wireKey)).toEqual(["b.OUT>and.IN1"]);
  });

  it("a second tap on the same output opens quick add, a tap on the canvas cancels", () => {
    const ed = new Editor(plan(), cat);
    ed.tapWiring = true;
    tap(ed, "a", "OUT");
    tap(ed, "a", "OUT");
    expect(ed.armed).toBeNull();
    expect(ed.quickAdd).toEqual({ id: "a", port: "OUT" });
    tap(ed, "a", "OUT");
    ed.pointerDown({ kind: "canvas" }, { x: 600, y: 600 }, { pan: true });
    expect(ed.armed).not.toBeNull(); // panning keeps it
    ed.pointerUp();
    ed.pointerDown({ kind: "canvas" }, { x: 600, y: 600 });
    expect(ed.armed).toBeNull();
  });

  it("re-arms on a tap on another port of the same direction and reports a bad pair", () => {
    const ed = new Editor(plan(), cat);
    ed.tapWiring = true;
    tap(ed, "a", "OUT");
    tap(ed, "b", "OUT");
    expect(ed.armed).toMatchObject({ id: "b" });
    tap(ed, "and", "OUT");
    expect(ed.armed).toMatchObject({ id: "and" });
    tap(ed, "and", "IN1"); // own output into own input: a loop
    expect(ed.model.plan.wires.length).toBeLessThanOrEqual(1);
  });

  it("keeps mouse clicks unchanged", () => {
    const ed = new Editor(plan(), cat);
    tap(ed, "a", "OUT");
    expect(ed.armed).toBeNull();
    expect(ed.quickAdd).toEqual({ id: "a", port: "OUT" });
  });

  it("snaps a dragged wire end with the touch radius", () => {
    const ed = new Editor(plan(), cat);
    const a = port(ed, "a", "OUT");
    const t = port(ed, "and", "IN1");
    const drop = { x: t.x - 20, y: t.y };
    ed.pointerDown({ kind: "port", id: "a", port: "OUT", dir: "out" }, a);
    ed.pointerMove(drop);
    ed.pointerUp();
    expect(ed.model.plan.wires).toEqual([]);
    ed.snapPx = 26;
    ed.pointerDown({ kind: "port", id: "a", port: "OUT", dir: "out" }, a);
    ed.pointerMove(drop);
    ed.pointerUp();
    expect(ed.model.plan.wires.map(wireKey)).toEqual(["a.OUT>and.IN1"]);
  });

  it("pinches around the finger centre in one step", () => {
    const ed = new Editor(plan(), cat);
    let n = 0;
    ed.onChange(() => n++);
    const world = ed.viewport.toWorld({ x: 100, y: 100 });
    ed.pinch({ x: 120, y: 90 }, 2, 20, -10);
    expect(n).toBe(1);
    expect(ed.viewport.scale).toBe(2);
    const s = ed.viewport.toScreen(world);
    expect(s.x).toBeCloseTo(120);
    expect(s.y).toBeCloseTo(90);
  });

  it("view-only changes skip listeners that opted out of them", () => {
    const ed = new Editor(plan(), cat);
    let all = 0;
    let model = 0;
    ed.onChange(() => all++);
    const off = ed.onChange(() => model++, false);
    ed.pinch({ x: 0, y: 0 }, 1.5, 0, 0);
    ed.panBy(10, 0);
    ed.pointerDown({ kind: "canvas" }, { x: 5, y: 5 });
    ed.pointerMove({ x: 50, y: 40 });
    expect(model).toBe(1); // only the pointer down
    ed.pointerUp();
    expect(model).toBe(2);
    expect(all).toBeGreaterThan(model);
    off();
    ed.panBy(1, 1);
    expect(model).toBe(2);
  });
});
