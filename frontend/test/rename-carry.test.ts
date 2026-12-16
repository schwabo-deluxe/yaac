import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { catalogMap, composeRenames } from "../src/model/plan-model";
import { emptyPlan } from "../src/model/types";

function editor(): Editor {
  const p = emptyPlan("p", "P");
  p.blocks = [
    { id: "a", type: "IN_REAL", x: 0, y: 0, params: {} },
    { id: "b", type: "RAMP", x: 200, y: 0, params: {} },
  ];
  p.wires = [{ from: ["a", "OUT"], to: ["b", "IN"] }];
  return new Editor(p, catalogMap(CATALOG));
}

describe("composeRenames", () => {
  it("chains and cancels", () => {
    expect(composeRenames([{ from: "a", to: "b" }, { from: "b", to: "c" }])).toEqual({ a: "c" });
    expect(composeRenames([{ from: "a", to: "b" }, { from: "b", to: "a" }])).toEqual({});
    expect(composeRenames([{ from: "a", to: "b" }, { from: "x", to: "y" }])).toEqual({ a: "b", x: "y" });
  });
  it("handles a swap through a free id", () => {
    const log = [{ from: "a", to: "t" }, { from: "b", to: "a" }, { from: "t", to: "b" }];
    expect(composeRenames(log)).toEqual({ a: "b", b: "a" });
  });
});

describe("editor rename log", () => {
  it("records renames, undo and redo", () => {
    const ed = editor();
    expect(ed.updateBlock("b", { id: "ramp_core" })).toBe(true);
    expect(composeRenames(ed.model.renameLog)).toEqual({ b: "ramp_core" });
    expect(ed.model.plan.wires[0].to[0]).toBe("ramp_core");
    ed.history.undo();
    expect(composeRenames(ed.model.renameLog)).toEqual({});
    ed.history.redo();
    expect(composeRenames(ed.model.renameLog)).toEqual({ b: "ramp_core" });
  });
  it("refuses an id that is already used", () => {
    const ed = editor();
    expect(ed.updateBlock("b", { id: "a" })).toBe(false);
    expect(ed.model.renameLog).toEqual([]);
  });
});
