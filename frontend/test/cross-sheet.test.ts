import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { blockRect } from "../src/model/geometry";
import { crossSheetWires, splitCrossSheetWires } from "../src/model/cross-sheet";
import { catalogMap } from "../src/model/plan-model";
import { sheetOf } from "../src/model/sheets";
import { emptyPlan, type PlanData } from "../src/model/types";
import { entryOf } from "../src/model/code-block";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("p", "P");
  p.sheets = [
    { id: "1", name: "Sheet 1" },
    { id: "2", name: "Kitchen" },
  ];
  p.blocks = [
    { id: "a", type: "IN_REAL", x: 0, y: 10, params: {}, sheet: "1" },
    { id: "b", type: "OUT_REAL", x: 300, y: 10, params: {}, sheet: "2" },
    { id: "c", type: "OUT_REAL", x: 300, y: 110, params: {}, sheet: "2" },
    { id: "d", type: "OUT_REAL", x: 300, y: 10, params: {}, sheet: "1" },
  ];
  p.wires = [
    { from: ["a", "OUT"], to: ["b", "IN"], delay: true },
    { from: ["a", "OUT"], to: ["c", "IN"] },
    { from: ["a", "OUT"], to: ["d", "IN"] },
  ];
  return p;
}

describe("splitCrossSheetWires", () => {
  it("replaces cross-sheet wires by one JUMP_OUT and one shared JUMP_IN per target sheet", () => {
    const q = splitCrossSheetWires(plan(), cat);
    expect(crossSheetWires(q)).toEqual([]);
    const outs = q.blocks.filter((b) => b.type === "JUMP_OUT_REAL");
    const ins = q.blocks.filter((b) => b.type === "JUMP_IN_REAL");
    expect(outs).toHaveLength(1);
    expect(ins).toHaveLength(1);
    expect(outs[0].params.name).toBe("a_out");
    expect(ins[0].params.name).toBe("a_out");
    expect(sheetOf(q, outs[0])).toBe("1");
    expect(sheetOf(q, ins[0])).toBe("2");
    expect(outs[0].comment).toBe("a.OUT → sheet Kitchen");
    expect(ins[0].comment).toBe("a.OUT from sheet Sheet 1");
    expect(q.wires.some((w) => w.from[0] === "a" && w.to[0] === "d")).toBe(true);
    expect(q.wires.filter((w) => w.from[0] === ins[0].id).map((w) => w.to[0]).sort()).toEqual(["b", "c"]);
  });

  it("keeps the delay flag on the target-side wire", () => {
    const q = splitCrossSheetWires(plan(), cat);
    const ji = q.blocks.find((b) => b.type === "JUMP_IN_REAL")!;
    expect(q.wires.find((w) => w.from[0] === ji.id && w.to[0] === "b")!.delay).toBe(true);
    expect(q.wires.find((w) => w.from[0] === ji.id && w.to[0] === "c")!.delay).toBeUndefined();
  });

  it("uses the mark type of the source port (BOOL)", () => {
    const p = plan();
    p.blocks[0] = { id: "a", type: "IN_BOOL", x: 0, y: 10, params: {}, sheet: "1" };
    p.blocks[1] = { id: "b", type: "OUT_BOOL", x: 300, y: 10, params: {}, sheet: "2" };
    p.wires = [{ from: ["a", "OUT"], to: ["b", "IN"] }];
    const q = splitCrossSheetWires(p, cat);
    expect(q.blocks.map((b) => b.type)).toContain("JUMP_OUT_BOOL");
    expect(q.blocks.map((b) => b.type)).toContain("JUMP_IN_BOOL");
  });

  it("reuses a JUMP_OUT that already follows the source and makes names unique", () => {
    const p = plan();
    p.blocks.push({ id: "jo", type: "JUMP_OUT_REAL", x: 100, y: 10, params: { name: "mine" }, sheet: "1" });
    p.wires.push({ from: ["a", "OUT"], to: ["jo", "IN"] });
    const q = splitCrossSheetWires(p, cat);
    expect(q.blocks.filter((b) => b.type === "JUMP_OUT_REAL")).toHaveLength(1);
    expect(q.blocks.find((b) => b.type === "JUMP_IN_REAL")!.params.name).toBe("mine");
    const r = plan();
    r.blocks.push({ id: "x", type: "JUMP_IN_REAL", x: 500, y: 10, params: { name: "a_out" }, sheet: "1" });
    const s = splitCrossSheetWires(r, cat);
    expect(s.blocks.find((b) => b.type === "JUMP_OUT_REAL")!.params.name).toBe("a_out_2");
  });

  it("makes one JUMP_IN per target sheet", () => {
    const p = plan();
    p.sheets!.push({ id: "3", name: "Hall" });
    p.blocks.push({ id: "e", type: "OUT_REAL", x: 300, y: 10, params: {}, sheet: "3" });
    p.wires.push({ from: ["a", "OUT"], to: ["e", "IN"] });
    const q = splitCrossSheetWires(p, cat);
    expect(q.blocks.filter((b) => b.type === "JUMP_IN_REAL").map((b) => sheetOf(q, b)).sort()).toEqual(["2", "3"]);
    expect(q.blocks.find((b) => b.type === "JUMP_OUT_REAL")!.comment).toBe("a.OUT → sheet Kitchen, Hall");
  });

  it("does not overlap other blocks and stays on the raster", () => {
    const p = plan();
    p.blocks.push({ id: "w1", type: "OUT_REAL", x: 200, y: 10, params: {}, sheet: "2" });
    p.blocks.push({ id: "w2", type: "OUT_REAL", x: 100, y: 0, params: {}, sheet: "1" });
    const q = splitCrossSheetWires(p, cat);
    for (const sheet of ["1", "2"]) {
      const bs = q.blocks.filter((b) => sheetOf(q, b) === sheet);
      for (const m of bs.filter((b) => b.type.startsWith("JUMP_")))
        for (const o of bs.filter((b) => b !== m)) {
          const r = blockRect(m, entryOf(cat, m));
          const s = blockRect(o, entryOf(cat, o));
          const overlap = r.x < s.x + s.w && s.x < r.x + r.w && r.y < s.y + s.h && s.y < r.y + r.h;
          expect(overlap, `${m.id} / ${o.id}`).toBe(false);
        }
    }
    for (const b of q.blocks.filter((x) => x.type.startsWith("JUMP_"))) expect(b.x % 20).toBe(0);
  });

  it("does not change a plan without cross-sheet wires and does not touch the input", () => {
    const p = plan();
    p.wires = [{ from: ["a", "OUT"], to: ["d", "IN"] }];
    expect(splitCrossSheetWires(p, cat)).toEqual(p);
    const r = plan();
    const before = JSON.stringify(r);
    splitCrossSheetWires(r, cat);
    expect(JSON.stringify(r)).toBe(before);
  });
});

describe("editor", () => {
  it("splits a wire across sheets as part of the same undo step", () => {
    const p = plan();
    p.wires = [{ from: ["a", "OUT"], to: ["d", "IN"] }];
    const ed = new Editor(p, cat);
    const n = ed.model.plan.blocks.length;
    ed.history.run({
      label: "wire",
      do: (m) => void m.plan.wires.push({ from: ["a", "OUT"], to: ["b", "IN"] }),
      undo: (m) => void m.plan.wires.pop(),
    });
    expect(crossSheetWires(ed.model.plan)).toEqual([]);
    expect(ed.model.plan.blocks.length).toBe(n + 2);
    expect(ed.history.undo()).toBe(true);
    expect(ed.model.plan.blocks.length).toBe(n);
    expect(ed.model.plan.wires).toHaveLength(1);
    expect(ed.history.redo()).toBe(true);
    expect(crossSheetWires(ed.model.plan)).toEqual([]);
  });
});
