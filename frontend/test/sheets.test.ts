import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";
import { crossingWires, planTree, sheetOf } from "../src/model/sheets";
import { emptyPlan, type PlanData, type PlanSummary } from "../src/model/types";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("p", "P");
  p.blocks = [
    { id: "a", type: "IN_REAL", x: 0, y: 0, params: {} },
    { id: "b", type: "OUT_REAL", x: 200, y: 0, params: {} },
    { id: "c", type: "REF_IN_REAL", x: 0, y: 100, params: { name: "x" } },
  ];
  p.wires = [{ from: ["a", "OUT"], to: ["b", "IN"] }];
  return p;
}

describe("sheets", () => {
  it("defaults to one sheet holding all blocks", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.sheets).toHaveLength(1);
    expect(ed.blocks).toHaveLength(3);
    expect(ed.wires).toHaveLength(1);
  });

  it("adds sheets, places new blocks there, undo restores", () => {
    const ed = new Editor(plan(), cat);
    const id = ed.addSheet();
    expect(ed.sheet).toBe(id);
    expect(ed.blocks).toHaveLength(0);
    const nb = ed.addBlock("AND", { x: 0, y: 0 });
    expect(ed.model.block(nb)?.sheet).toBe(id);
    ed.setSheet(ed.sheets[0].id);
    expect(ed.blocks.map((b) => b.id)).toEqual(["a", "b", "c"]);
    while (ed.history.canUndo) ed.undo();
    expect(ed.model.plan.blocks.every((b) => !b.sheet)).toBe(true);
    expect(ed.model.plan.sheets).toBeUndefined();
  });

  it("moves blocks only when no wire would cross sheets", () => {
    const ed = new Editor(plan(), cat);
    const s2 = ed.addSheet();
    ed.setSheet("1");
    ed.selection.set(["a"]);
    expect(ed.moveSelectionToSheet(s2)).toMatch(/1 Draht/);
    ed.selection.set(["c"]);
    expect(ed.moveSelectionToSheet(s2)).toBeNull();
    expect(sheetOf(ed.model.plan, ed.model.block("c")!)).toBe(s2);
    expect(ed.sheet).toBe(s2);
    expect(crossingWires(ed.model.plan, new Set(["a", "b"]), s2)).toHaveLength(0);
  });

  it("renames, reorders, removes only empty sheets", () => {
    const ed = new Editor(plan(), cat);
    const s2 = ed.addSheet();
    expect(ed.renameSheet(s2, "Jalousie")).toBe(true);
    ed.moveSheet(s2, -1);
    expect(ed.sheets.map((s) => s.name)).toEqual(["Jalousie", "Blatt 1"]);
    expect(ed.removeSheet("1")).toBe("Blatt ist nicht leer");
    expect(ed.removeSheet(s2)).toBeNull();
    expect(ed.removeSheet("1")).toMatch(/letzte/);
  });

  it("groups plans for the navigator", () => {
    const s = (id: string, name: string, group?: string) =>
      ({ id, name, group, enabled: true, rev: 1, status: "running", error: null, warnings: [] }) as PlanSummary;
    const t = planTree([s("1", "Wohnzimmer", "Raumregelung"), s("2", "Sollwert AT", "Globale Regelungen"), s("3", "Test"), s("4", "Bad", "Raumregelung")]);
    expect(t.map((g) => g.group)).toEqual(["Allgemein", "Globale Regelungen", "Raumregelung"]);
    expect(t[2].plans.map((p) => p.name)).toEqual(["Bad", "Wohnzimmer"]);
  });
});

describe("page references", () => {
  it("labels targets across sheets and plans", async () => {
    const { planRefs, refLinks, refNames } = await import("../src/model/sheets");
    const src = emptyPlan("g", "Global");
    src.sheets = [{ id: "1", name: "Sollwert" }];
    src.blocks = [{ id: "o", type: "REF_OUT_REAL", x: 0, y: 0, params: { name: "sw" }, sheet: "1" }];
    const dst = plan();
    dst.blocks.push({ id: "d", type: "REF_IN_REAL", x: 0, y: 0, params: { name: "nope" } });
    dst.blocks[2].params.name = "sw";
    const refs = [...planRefs(src), ...planRefs(dst)];
    const links = refLinks(refs, dst);
    expect(links.get("c")).toMatchObject({ label: "← Global / Sollwert", ok: true });
    expect(links.get("d")).toMatchObject({ label: "← keine Quelle!", ok: false });
    expect(refLinks(refs, src).get("o")?.label).toBe("→ P / Blatt 1");
    expect(refNames(refs)).toEqual(["nope", "sw"]);
  });
});

describe("SEL live", () => {
  it("rounds and clamps the selector", async () => {
    const { selIndex } = await import("../src/model/live");
    expect([selIndex(1.4, 3), selIndex(7, 3), selIndex(-2, 3), selIndex(null as never, 3), selIndex(true, 2)]).toEqual([1, 2, 0, 0, 1]);
  });
});
