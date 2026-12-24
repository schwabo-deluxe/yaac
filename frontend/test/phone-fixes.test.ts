import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { setLang } from "../src/i18n";
import { blockLiveInfo } from "../src/model/block-live";
import { Editor } from "../src/model/editor";
import { LiveState } from "../src/model/live";
import { toolbarMenu, WHY_LOCKED, type ToolState } from "../src/model/mobile";
import { planMark } from "../src/model/plan-mark";
import { catalogMap } from "../src/model/plan-model";
import { quickAddSpot } from "../src/model/quick-add";
import { deletedText } from "../src/model/selection-bar";
import { nearestPin, PIN_HIT_PX } from "../src/model/touch";
import { typeName } from "../src/model/type-label";
import { emptyPlan, type PlanData } from "../src/model/types";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("t", "T");
  p.blocks = [
    { id: "a", type: "IN_BOOL", x: 0, y: 10, params: {} },
    { id: "and", type: "AND", x: 200, y: 10, params: {} },
  ];
  p.wires = [{ from: ["a", "OUT"], to: ["and", "IN1"] }];
  return p;
}

describe("nearestPin", () => {
  const pins = [
    { x: 100, y: 100, w: 0, h: 0, id: "p1" },
    { x: 100, y: 118, w: 0, h: 0, id: "p2" },
    { x: 60, y: 90, w: 20, h: 12, id: "chip" },
  ];
  it("the nearest of overlapping pins wins", () => {
    expect(nearestPin({ x: 100, y: 112 }, pins)!.pin.id).toBe("p2");
    expect(nearestPin({ x: 101, y: 104 }, pins)!.pin.id).toBe("p1");
  });
  it("a chip counts by its rectangle, nothing beyond the radius", () => {
    expect(nearestPin({ x: 70, y: 96 }, pins)).toMatchObject({ pin: { id: "chip" }, dist: 0 });
    expect(nearestPin({ x: 300, y: 300 }, pins)).toBeNull();
    expect(nearestPin({ x: 100 + PIN_HIT_PX + 1, y: 100 }, [pins[0]])).toBeNull();
    expect(nearestPin({ x: 100 + PIN_HIT_PX, y: 100 }, [pins[0]])).not.toBeNull();
  });
});

describe("quickAddSpot", () => {
  const view = { w: 390, h: 700 };
  const size = { w: 280, h: 200 };
  it("never covers the block", () => {
    const block = { x: 100, y: 300, w: 80, h: 60 };
    const s = quickAddSpot(block, view, size)!;
    const overlap = s.left < block.x + block.w && s.left + size.w > block.x && s.top < block.y + block.h && s.top + size.h > block.y;
    expect(overlap).toBe(false);
  });
  it("uses the upper side for a block low on the screen", () => {
    const s = quickAddSpot({ x: 100, y: 500, w: 80, h: 60 }, view, size)!;
    expect(s.top + size.h).toBeLessThanOrEqual(500);
  });
  it("shrinks the list (scrolls) on the larger side when the whole list does not fit", () => {
    const s = quickAddSpot({ x: 100, y: 300, w: 80, h: 60 }, { w: 390, h: 500 }, { w: 280, h: 400, minH: 150 })!;
    expect(s.h).toBeLessThan(400);
    expect(s.h).toBeGreaterThanOrEqual(150);
    expect(s.top >= 360 || s.top + s.h <= 300).toBe(true);
  });
  it("is null when there is no room", () => {
    expect(quickAddSpot({ x: 5, y: 5, w: 380, h: 690 }, view, size)).toBeNull();
  });
});

describe("blockLiveInfo", () => {
  it("lists live inputs (wired and constant) and outputs", () => {
    const ed = new Editor(plan(), cat);
    const live = new LiveState();
    live.apply({ values: { "a.OUT": true, "and.OUT": false } });
    const i = blockLiveInfo(ed.model, "and", live)!;
    expect(i.inputs.find((r) => r.port === "IN1")).toMatchObject({ text: "1", dir: "in" });
    expect(i.outputs).toEqual([expect.objectContaining({ port: "OUT", text: "0" })]);
    expect(i.why).toBeNull();
  });
  it("shows the error text as the reason", () => {
    const ed = new Editor(plan(), cat);
    const live = new LiveState();
    live.apply({ errors: { and: "boom" } });
    expect(blockLiveInfo(ed.model, "and", live)!.why).toBe("boom");
  });
  it("takes a WHY output as the reason and not as a value row", () => {
    const and = CATALOG.find((e) => e.type === "AND")!;
    const c2 = catalogMap([...CATALOG, { ...and, type: "WHYB", outputs: { OUT: "BOOL", WHY: "TEXT" } }]);
    const p = emptyPlan("t", "T");
    p.blocks = [{ id: "w", type: "WHYB", x: 0, y: 0, params: {} }];
    const ed = new Editor(p, c2);
    const live = new LiveState();
    live.apply({ values: { "w.OUT": true, "w.WHY": "window open" } });
    const i = blockLiveInfo(ed.model, "w", live)!;
    expect(i.why).toBe("window open");
    expect(i.error).toBeNull();
    expect(i.outputs.map((r) => r.port)).toEqual(["OUT"]);
  });
  it("null for an unknown block", () => {
    expect(blockLiveInfo(new Editor(plan(), cat).model, "nope", new LiveState())).toBeNull();
  });
});

describe("type names", () => {
  it("plain English and German names, raw type left to the title attribute", () => {
    expect(["REAL", "INT", "BOOL", "TEXT", "DATA"].map((x) => typeName(x))).toEqual(["Number", "Number", "On-off", "Text", "Data bundle"]);
    expect(typeName("DATA", true)).toBe("Data bundle");
    setLang("de");
    expect(["REAL", "BOOL", "TEXT", "DATA"].map((x) => typeName(x))).toEqual(["Zahl", "An-Aus", "Text", "Datenbündel"]);
    setLang("en");
  });
});

describe("unsaved dot (dirty)", () => {
  it("changes that cancel out leave the plan clean", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.history.dirty).toBe(false);
    const id = ed.addBlockFree("NOT", { x: 100, y: 100 }, { width: 400, height: 400 });
    expect(ed.history.dirty).toBe(true);
    ed.selection.set([id!]);
    ed.deleteSelection();
    expect(ed.history.dirty).toBe(false);
  });
  it("undo back to the saved state and a value set back are clean, a real change is dirty", () => {
    const ed = new Editor(plan(), cat);
    ed.selection.set(["and"]);
    ed.nudge(20, 0);
    expect(ed.history.dirty).toBe(true);
    ed.nudge(-20, 0);
    expect(ed.history.dirty).toBe(false);
    ed.nudge(20, 0);
    ed.history.markSaved();
    expect(ed.history.dirty).toBe(false);
    ed.nudge(0, 20);
    expect(ed.history.dirty).toBe(true);
    ed.undo();
    expect(ed.history.dirty).toBe(false);
  });
});

describe("overflow menu", () => {
  const st: ToolState = { editor: true, online: false, typeEdit: false, saved: true, canUndo: true, canRedo: true, single: true, selection: 1, theme: "Auto" };
  const items = (s: ToolState) => toolbarMenu(s);
  it("Delete plan has a divider above and is not next to Versions", () => {
    const m = items(st);
    const i = m.findIndex((x) => x?.action === "delete");
    expect(m[i - 1]).toBeNull();
    expect(m[m.findIndex((x) => x?.action === "versions") + 1]).toBeNull();
  });
  it("locked: entries that change the plan are disabled with the reason, the rest stays", () => {
    const m = new Map(items({ ...st, locked: true, sheet: { rename: true, remove: true } }).filter((x) => x).map((x) => [x!.action, x!]));
    for (const a of ["settings", "undo", "redo", "arrange", "untangle", "deleteSelection", "renameSheet", "deleteSheet"] as const) {
      expect(m.get(a)!.disabled, a).toBe(true);
      expect(m.get(a)!.why, a).toBe(WHY_LOCKED);
    }
    for (const a of ["properties", "versions", "export", "debug", "theme"] as const) expect(m.get(a)!.disabled, a).toBeFalsy();
    expect(new Map(items({ ...st, locked: false }).filter((x) => x).map((x) => [x!.action, x!])).get("arrange")!.disabled).toBeFalsy();
  });
});

describe("plan list marker", () => {
  const base = { status: "running", error: null, warnings: [] as string[] };
  it("error, fallback and warnings are marked, a clean plan is not", () => {
    expect(planMark(base)).toBeNull();
    expect(planMark({ ...base, status: "error", error: "x" })).toEqual({ kind: "error", count: 0 });
    expect(planMark({ ...base, status: "fallback", error: "x", fallback_rev: 2 })).toEqual({ kind: "warn", count: 0 });
    expect(planMark({ ...base, warnings: ["a", "b"] })).toEqual({ kind: "warn", count: 2 });
  });
});

describe("deleted toast text", () => {
  it("says what was deleted", () => {
    expect(deletedText(1, 0)).toBe("Block deleted");
    expect(deletedText(3, 0)).toBe("3 blocks deleted");
    expect(deletedText(0, 1)).toBe("Wire deleted");
    expect(deletedText(0, 2)).toBe("2 wires deleted");
    expect(deletedText(2, 2)).toBe("Selection deleted");
  });
});
