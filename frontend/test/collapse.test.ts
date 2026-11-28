import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { collapsedView } from "../src/model/frames";
import { blockRect, frameSize, ports } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type PlanData } from "../src/model/types";
import { wireKey } from "../src/model/wiring";

const cat = catalogMap(CATALOG);

function plan(collapsed = true): PlanData {
  const p = emptyPlan("c", "C");
  p.blocks = [
    { id: "src", type: "IN_REAL", x: 0, y: 100, params: {} },
    { id: "F", type: "FRAME", x: 200, y: 0, params: { width: 400, height: 240, collapsed }, comment: "Filter\nsmooths the value" },
    { id: "ai", type: "AREA_IN_REAL", x: 220, y: 80, params: { name: "temp" } },
    { id: "b", type: "PT1", x: 360, y: 60, params: {} },
    { id: "ao", type: "AREA_OUT_REAL", x: 500, y: 80, params: { name: "smooth" } },
    { id: "o", type: "OUT_REAL", x: 800, y: 100, params: {} },
    { id: "o2", type: "OUT_REAL", x: 800, y: 400, params: {} },
  ];
  p.wires = [
    { from: ["src", "OUT"], to: ["ai", "IN"] },
    { from: ["ai", "OUT"], to: ["b", "IN"] },
    { from: ["b", "OUT"], to: ["ao", "IN"] },
    { from: ["ao", "OUT"], to: ["o", "IN"] },
  ];
  return p;
}

describe("collapsed area", () => {
  it("hides its contents and stands in as one block with its area connections as ports", () => {
    const v = collapsedView(plan().blocks, cat);
    expect([...v.hidden].sort()).toEqual(["ai", "ao", "b"]);
    const s = v.stand.get("F")!;
    expect(s.block).toMatchObject({ id: "F", x: 200, y: 0 });
    expect(s.entry.symbol).toBe("Filter");
    expect(s.entry.inputs).toEqual({ ai: "REAL" });
    expect(s.entry.outputs).toEqual({ ao: "REAL" });
    const box = s.entry.box!;
    expect(box.labels).toEqual({ ai: "temp", ao: "smooth" });
    // as wide as the area: outputs at its right edge; its space stays reserved
    expect(box.w).toBe(400);
    expect(box.area).toEqual({ w: 400, h: 240 });
    expect(box.h).toBeLessThan(240);
    expect(v.real.get("F|ao|out")).toEqual({ id: "ao", port: "OUT" });
    expect(v.shown.get("ai|IN|in")).toEqual({ id: "F", port: "ai" });
    expect(collapsedView(plan(false).blocks, cat).hidden.size).toBe(0);
  });

  it("shows wires to its connections at its ports and hides the ones inside", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.shownBlocks.map((b) => b.id).sort()).toEqual(["F", "o", "o2", "src"]);
    const lines = ed.layout().lines;
    expect(lines.map((l) => `${l.wire.from[0]}>${l.wire.to[0]}`).sort()).toEqual(["ao>o", "src>ai"]);
    const stand = ed.shownBlocks.find((b) => b.id === "F")!;
    const fp = ports(stand, ed.entryOf(stand));
    const into = lines.find((l) => l.wire.to[0] === "ai")!;
    expect(into.pts.at(-1)).toMatchObject({ x: fp.find((p) => p.dir === "in")!.x, y: fp.find((p) => p.dir === "in")!.y });
    const out = lines.find((l) => l.wire.from[0] === "ao")!;
    expect(out.pts[0]).toMatchObject({ x: 600, y: fp.find((p) => p.dir === "out")!.y });
  });

  it("a wire drawn from its port connects the area connection behind it", () => {
    const ed = new Editor(plan(), cat);
    const stand = ed.shownBlocks.find((b) => b.id === "F")!;
    const from = ports(stand, ed.entryOf(stand)).find((p) => p.dir === "out")!;
    const o2 = ed.model.block("o2")!;
    const to = ports(o2, cat.get(o2.type)).find((p) => p.dir === "in")!;
    ed.pointerDown({ kind: "port", id: "F", port: "ao", dir: "out" }, ed.viewport.toScreen(from));
    ed.pointerMove(ed.viewport.toScreen(to));
    // hidden blocks are no targets, the stand-in's ports are (under their real names)
    const targets = ed.wirePreview!.targets;
    expect(targets.some((t) => t.id === "b")).toBe(false);
    ed.pointerUp();
    expect(ed.model.plan.wires.map(wireKey)).toContain("ao.OUT>o2.IN");
  });

  it("toggles as one undo step, dragging it takes the contents along", () => {
    const ed = new Editor(plan(false), cat);
    ed.toggleCollapse("F");
    expect(ed.model.block("F")!.params.collapsed).toBe(true);
    expect(ed.view.hidden.has("b")).toBe(true);
    ed.undo();
    expect(ed.model.block("F")!.params.collapsed).toBe(false);
    expect(ed.view.hidden.size).toBe(0);
    ed.redo();
    ed.selection.set(["F"]);
    ed.pointerDown({ kind: "block", id: "F" }, { x: 210, y: 10 });
    ed.pointerMove({ x: 250, y: 50 });
    ed.pointerUp();
    expect(ed.model.block("F")).toMatchObject({ x: 240, y: 40 });
    expect(ed.model.block("b")).toMatchObject({ x: 400, y: 100 });
  });

  it("arrange after collapsing starts over (no variant of the open area) and keeps the insides", () => {
    const ed = new Editor(plan(false), cat);
    ed.arrange();
    ed.toggleCollapse("F");
    const rel = (id: string) => ed.model.block(id)!.x - ed.model.block("F")!.x;
    const before = ["ai", "b", "ao"].map(rel);
    expect(ed.arrange()!.i).toBe(0);
    expect(["ai", "b", "ao"].map(rel)).toEqual(before);
  });

  it("arrange keeps its insides and places it like one block", () => {
    const ed = new Editor(plan(), cat);
    const rel = (id: string) => {
      const b = ed.model.block(id)!;
      const f = ed.model.block("F")!;
      return { x: b.x - f.x, y: b.y - f.y };
    };
    const before = ["ai", "b", "ao"].map(rel);
    ed.arrange();
    expect(["ai", "b", "ao"].map(rel)).toEqual(before);
    const f = ed.model.block("F")!;
    expect(frameSize(f.params)).toEqual({ w: 400, h: 240 });
    const right = (id: string) => {
      const b = ed.model.block(id)!;
      const r = blockRect(b, cat.get(b.type));
      return r.x + r.w;
    };
    expect(right("src")).toBeLessThan(f.x);
    expect(f.x + 400).toBeLessThan(ed.model.block("o")!.x);
  });

  it("arrange: a second source of an area lines up with its area input; collapsed, the ports stay on the raster", () => {
    for (const collapsed of [false, true]) {
      const p = plan(collapsed);
      p.blocks.push({ id: "src2", type: "IN_REAL", x: 0, y: 200, params: {} }, { id: "ai2", type: "AREA_IN_REAL", x: 220, y: 160, params: { name: "gain" } });
      p.blocks.find((b) => b.id === "F")!.params.height = 260;
      p.wires.push({ from: ["src2", "OUT"], to: ["ai2", "IN"] }, { from: ["ai2", "OUT"], to: ["b", "T"] });
      const ed = new Editor(p, cat);
      ed.arrange();
      const y = (id: string, dir: "in" | "out", name: string) => ed.shownPort(id, name, dir)!.y;
      expect(y("src", "out", "OUT"), `collapsed ${collapsed}`).toBe(y("ai", "in", "IN"));
      if (!collapsed) expect(y("src2", "out", "OUT")).toBe(y("ai2", "in", "IN"));
      else expect(y("ai2", "in", "IN") % 20).toBe(0);
    }
  });
});
