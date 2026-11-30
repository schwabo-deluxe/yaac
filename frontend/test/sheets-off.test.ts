import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { DE } from "../src/i18n-de";
import { Editor } from "../src/model/editor";
import { eventMessage, triggerText } from "../src/model/eventlog";
import { kindLabel } from "../src/model/history";
import { navMenu, type NavTarget } from "../src/model/nav";
import { catalogMap } from "../src/model/plan-model";
import { offBlocks, sheetOn, withSheetOn } from "../src/model/sheets";
import { emptyPlan, type PlanData } from "../src/model/types";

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

describe("sheets switched off", () => {
  it("switches a sheet off and on, one undo step each, enabled stored only when off", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.setSheetOn("1", false)).toBe(true);
    expect(ed.model.plan.sheets).toEqual([{ id: "1", name: "Sheet 1", enabled: false }]);
    expect(offBlocks(ed.model.plan)).toEqual(new Set(["a", "b", "c"]));
    expect(ed.setSheetOn("1", false)).toBe(false); // unchanged: no undo step
    ed.undo();
    expect(ed.history.canUndo).toBe(false);
    expect(ed.model.plan.sheets).toBeUndefined();
    ed.redo();
    expect(ed.history.dirty).toBe(true);
    expect(ed.setSheetOn("1", true)).toBe(true);
    expect(ed.model.plan.sheets).toEqual([{ id: "1", name: "Sheet 1" }]);
    expect(offBlocks(ed.model.plan).size).toBe(0);
    ed.undo();
    expect(sheetOn(ed.sheets[0])).toBe(false);
  });

  it("switches several sheets in one step and keeps names and order", () => {
    const ed = new Editor(plan(), cat);
    const s2 = ed.addSheet("Two");
    ed.model.block("c")!.sheet = s2;
    expect(ed.setSheetsOn({ "1": false, [s2]: false })).toBe(true);
    expect(ed.sheets.map((s) => s.enabled)).toEqual([false, false]);
    expect(ed.setSheetsOn({ "1": true })).toBe(true);
    expect(offBlocks(ed.model.plan)).toEqual(new Set(["c"]));
    expect(withSheetOn(ed.sheets, s2, true)).toEqual([
      { id: "1", name: "Sheet 1" },
      { id: s2, name: "Two" },
    ]);
    ed.undo();
    expect(ed.sheets.map((s) => sheetOn(s))).toEqual([false, false]);
    ed.undo();
    expect(ed.sheets.every((s) => sheetOn(s))).toBe(true);
    expect(ed.sheets.map((s) => s.name)).toEqual(["Sheet 1", "Two"]);
  });

  it("a block on an unknown sheet counts to the first sheet", () => {
    const p = plan();
    p.sheets = [{ id: "1", name: "A", enabled: false }, { id: "2", name: "B" }];
    p.blocks[0].sheet = "gone";
    p.blocks[1].sheet = "2";
    p.blocks[2].sheet = "2";
    expect(offBlocks(p)).toEqual(new Set(["a"]));
  });

  it("names the switch in the event log and the history", () => {
    expect(triggerText("sheet:Extra")).toBe("sheet Extra switched on");
    expect(kindLabel("sheet")).toBe("Sheet switched on/off");
    const e = { seq: 1, ts: 0, kind: "plan", plan: "p", block: "", port: "", entity: "", old: null, new: 3, trigger: "", text: "sheet off: Extra" };
    expect(eventMessage(e)).toBe("sheet switched off: Extra (rev 3)");
  });

  it("offers on/off in the sheet menu", () => {
    const sheet = { id: "1", name: "A" };
    const base = { kind: "sheet" as const, sheet, shown: true, editable: true, toggle: true, empty: false, last: false };
    const actions = (tg: NavTarget) => navMenu(tg).map((i) => (i ? `${i.action}${i.disabled ? "!" : ""}` : "-"));
    expect(actions(base)).toEqual(["open!", "rename", "sheet-off", "-", "delete!"]);
    expect(actions({ ...base, sheet: { ...sheet, enabled: false }, editable: false, shown: false })).toEqual([
      "open",
      "rename!",
      "sheet-on",
      "-",
      "delete!",
    ]);
    expect(actions({ ...base, empty: true, toggle: false })).toEqual(["open!", "rename", "sheet-off!", "-", "delete"]);
    for (const tg of [base, { ...base, sheet: { ...sheet, enabled: false } }])
      for (const i of navMenu(tg)) if (i) expect(DE, i.label).toHaveProperty([i.label]);
  });
});
