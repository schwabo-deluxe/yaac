import { describe, expect, it } from "vitest";
import { selectionBarActions, SELECTION_BAR_LABELS } from "../src/model/selection-bar";
import { t, setLang } from "../src/i18n";
import { toolbarMenu, TOOL_MENU_REASONS, type ToolState } from "../src/model/mobile";

const base = { editable: true, blocks: 0, wires: 0, sheets: 1 };

describe("selectionBarActions", () => {
  it("is empty without selection or when not editable", () => {
    expect(selectionBarActions(base)).toEqual([]);
    expect(selectionBarActions({ ...base, blocks: 2, editable: false })).toEqual([]);
  });
  it("offers delete for a selected wire", () => {
    expect(selectionBarActions({ ...base, wires: 1 })).toEqual(["deleteWire"]);
  });
  it("offers edit only for a single block and move only with several sheets", () => {
    expect(selectionBarActions({ ...base, blocks: 1 })).toEqual(["edit", "duplicate", "delete"]);
    expect(selectionBarActions({ ...base, blocks: 3, sheets: 2 })).toEqual(["duplicate", "move", "delete"]);
  });
  it("labels and reasons are translated", () => {
    setLang("de");
    for (const l of [...Object.values(SELECTION_BAR_LABELS), ...TOOL_MENU_REASONS]) expect(t(l), l).not.toBe(l);
    setLang("en");
  });
});

const st: ToolState = { editor: true, online: false, typeEdit: false, saved: true, canUndo: false, canRedo: false, single: false, selection: 0, theme: "x" };
describe("toolbarMenu reasons", () => {
  const by = (s: ToolState) => new Map(toolbarMenu(s).filter((i) => i).map((i) => [i!.action, i!]));
  it("enables delete for a selected wire", () => {
    expect(by(st).get("deleteSelection")!.disabled).toBe(true);
    expect(by({ ...st, wires: 1 }).get("deleteSelection")!.disabled).toBe(false);
  });
  it("every disabled entry says why, enabled ones do not", () => {
    for (const s of [st, { ...st, online: true }, { ...st, editor: false }]) {
      for (const i of toolbarMenu(s)) if (i) expect(!!i.why, `${i.action}`).toBe(!!i.disabled);
    }
  });
});
