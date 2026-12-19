import { describe, expect, it } from "vitest";
import { Viewport } from "../src/model/viewport";
import { defaultLocked, fitMinScale, keyboardInset, modeMenu, onlineClick, panelLayout, READABLE_SCALE, TOOL_MENU_LABELS, toolbarMenu, type ToolState } from "../src/model/mobile";
import { canvasMenu, CANVAS_MENU_LABELS, DoubleTap, moved, pinchStep, TouchTracker } from "../src/model/touch";
import { setLang, t } from "../src/i18n";

describe("panel layout", () => {
  it("picks full, compact and phone by panel width", () => {
    expect(panelLayout(1600, 900)).toEqual({ size: "full", short: false, drawers: false });
    expect(panelLayout(1000, 900)).toEqual({ size: "compact", short: false, drawers: false });
    expect(panelLayout(700, 900).drawers).toBe(true);
    expect(panelLayout(412, 915)).toEqual({ size: "phone", short: false, drawers: true });
    expect(panelLayout(844, 390)).toEqual({ size: "compact", short: true, drawers: true });
  });

  it("puts the file and edit buttons into the overflow menu with the desktop conditions", () => {
    const base: ToolState = { editor: true, online: false, typeEdit: false, saved: true, canUndo: false, canRedo: true, single: false, selection: 0, theme: "Theme: dark" };
    const by = (s: ToolState) => new Map(toolbarMenu(s).filter((i) => i).map((i) => [i!.action, i!]));
    let m = by(base);
    expect(m.get("undo")!.disabled).toBe(true);
    expect(m.get("redo")!.disabled).toBe(false);
    expect(m.get("deleteSelection")!.disabled).toBe(true);
    expect(m.get("theme")!.label).toBe("Theme: dark");
    m = by({ ...base, online: true, selection: 2 });
    expect(m.get("redo")!.disabled).toBe(true);
    expect(m.get("deleteSelection")!.disabled).toBe(true);
    expect(m.get("export")!.disabled).toBe(false);
    m = by({ ...base, typeEdit: true, saved: false });
    expect(m.get("delete")!.label).toBe("Delete block type");
    expect(m.get("versions")!.disabled).toBe(true);
  });

  it("uses a readable minimum zoom only on small canvases", () => {
    expect(fitMinScale(412, 700)).toBe(READABLE_SCALE);
    expect(fitMinScale(844, 300)).toBe(READABLE_SCALE);
    expect(fitMinScale(1400, 800)).toBe(0);
  });

  it("measures the on-screen keyboard", () => {
    expect(keyboardInset(800, null)).toBe(0);
    expect(keyboardInset(800, { height: 780, offsetTop: 0 })).toBe(0); // browser bar
    expect(keyboardInset(800, { height: 480, offsetTop: 0 })).toBe(320);
    expect(keyboardInset(800, { height: 480, offsetTop: 100 })).toBe(220);
  });

  it("locks editing by default on touch-only devices", () => {
    expect(defaultLocked(null, true, false)).toBe(true);
    expect(defaultLocked(null, true, true)).toBe(false);
    expect(defaultLocked(null, false, true)).toBe(false);
    expect(defaultLocked("0", true, false)).toBe(false);
    expect(defaultLocked("1", false, true)).toBe(true);
  });
});

describe("readable fit", () => {
  const wide = { x: 0, y: 0, w: 1720, h: 780 };

  it("fits the whole plan without a minimum", () => {
    const v = new Viewport();
    expect(v.fit(wide, 412, 700)).toBe(false);
    expect(v.scale).toBe(0.2); // MIN_SCALE, unreadable
  });

  it("keeps a readable zoom on a phone and starts at the top-left", () => {
    const v = new Viewport();
    expect(v.fit(wide, 412, 700, 40, READABLE_SCALE)).toBe(true);
    // the height fits at (700-80)/780 = 0.79 > 0.55: fill the height
    expect(v.scale).toBeCloseTo(620 / 780);
    expect(v.toScreen({ x: 0, y: 0 })).toEqual({ x: 40, y: 40 });
  });

  it("caps the zoom at 100 % and centres an axis that fits", () => {
    const v = new Viewport();
    v.fit({ x: 100, y: 50, w: 3000, h: 200 }, 400, 600, 40, READABLE_SCALE);
    expect(v.scale).toBe(1); // the height would fit at 2.6
    expect(v.toScreen({ x: 100, y: 50 }).x).toBe(40);
    expect(v.toScreen({ x: 100, y: 150 }).y).toBeCloseTo(300); // plan centre in the middle
  });

  it("is unchanged when the plan is readable anyway", () => {
    const a = new Viewport();
    const b = new Viewport();
    a.fit({ x: 0, y: 0, w: 300, h: 200 }, 412, 700);
    expect(b.fit({ x: 0, y: 0, w: 300, h: 200 }, 412, 700, 40, READABLE_SCALE)).toBe(false);
    expect([b.x, b.y, b.scale]).toEqual([a.x, a.y, a.scale]);
  });
});

describe("touch gestures", () => {
  it("computes pinch zoom and pan around the finger centre", () => {
    const s = pinchStep({ x: 100, y: 100 }, { x: 200, y: 100 }, { x: 80, y: 110 }, { x: 240, y: 110 });
    expect(s.factor).toBeCloseTo(1.6);
    expect(s.center).toEqual({ x: 160, y: 110 });
    expect([s.dx, s.dy]).toEqual([10, 10]);
  });

  it("tracks two fingers as a pinch and blocks the rest until all are up", () => {
    const tr = new TouchTracker();
    expect(tr.down(1, { x: 0, y: 0 })).toBe(false);
    expect(tr.move(1, { x: 5, y: 0 })).toBeNull();
    expect(tr.down(2, { x: 105, y: 0 })).toBe(true);
    expect(tr.pinching).toBe(true);
    expect(tr.move(2, { x: 205, y: 0 })!.factor).toBeCloseTo(2);
    tr.up(2);
    expect(tr.pinching).toBe(false);
    expect(tr.blocked).toBe(true);
    expect(tr.move(1, { x: 50, y: 0 })).toBeNull();
    tr.up(1);
    expect(tr.blocked).toBe(false);
    expect(tr.count).toBe(0);
  });

  it("detects double taps on the same target only", () => {
    const d = new DoubleTap();
    expect(d.hit("a", { x: 0, y: 0 }, 0)).toBe(false);
    expect(d.hit("a", { x: 5, y: 5 }, 200)).toBe(true);
    expect(d.hit("a", { x: 0, y: 0 }, 300)).toBe(false);
    expect(d.hit("b", { x: 0, y: 0 }, 400)).toBe(false);
    expect(d.hit("b", { x: 0, y: 0 }, 900)).toBe(false); // too late
    expect(d.hit("b", { x: 80, y: 0 }, 1000)).toBe(false); // too far
    expect(moved({ x: 0, y: 0 }, { x: 6, y: 6 })).toBe(false);
    expect(moved({ x: 0, y: 0 }, { x: 9, y: 9 })).toBe(true);
  });

  it("offers the right long-press actions", () => {
    const acts = (m: ReturnType<typeof canvasMenu>) => m.map((i) => i.action);
    expect(acts(canvasMenu({ kind: "block", selected: false }, 0, false))).toEqual(["edit", "toggleSelect", "copy", "duplicate", "delete"]);
    expect(canvasMenu({ kind: "block", selected: true }, 3, false)[4].label).toBe("Delete selection");
    expect(canvasMenu({ kind: "canvas" }, 0, false)[0].disabled).toBe(true);
    expect(acts(canvasMenu({ kind: "port", dir: "out", bool: true }, 0, false))).toEqual(["next"]);
    expect(canvasMenu({ kind: "port", dir: "in", bool: false }, 0, false)[0].disabled).toBe(true);
    expect(acts(canvasMenu({ kind: "wire" }, 0, false))).toEqual(["toJump", "deleteWire"]);
  });

  it("has German texts for every menu label", () => {
    setLang("de");
    try {
      for (const l of [...CANVAS_MENU_LABELS, ...TOOL_MENU_LABELS]) expect(t(l), l).not.toBe(l);
    } finally {
      setLang("en");
    }
  });
});

describe("mode menu (simulation, backtest, online toggle)", () => {
  const st: ToolState = { editor: true, online: false, typeEdit: false, saved: true, canUndo: false, canRedo: false, single: false, selection: 0, theme: "Auto" };
  it("offers simulation and backtest with their states", () => {
    let m = modeMenu(st);
    expect(m.map((i) => i.action)).toEqual(["simulation", "backtest"]);
    expect(m.every((i) => !i.disabled && !i.active && i.title)).toBe(true);
    m = modeMenu({ ...st, sim: true, backtest: true, simStarting: true });
    expect(m[0]).toMatchObject({ label: "Starting…", disabled: true, active: true });
    expect(m[1].active).toBe(true);
    expect(modeMenu({ ...st, typeEdit: true }).every((i) => i.disabled)).toBe(true);
    expect(modeMenu({ ...st, editor: false }).every((i) => i.disabled)).toBe(true);
  });
  it("the overflow menu contains them", () => {
    const a = toolbarMenu(st).flatMap((i) => (i ? [i.action] : []));
    expect(a).toContain("simulation");
    expect(a).toContain("backtest");
  });
  it("the overflow menu has the Debug entry", () => {
    const d = toolbarMenu(st).find((i) => i?.action === "debug");
    expect(d?.label).toBe("Debug");
    expect(d?.disabled).toBeFalsy();
  });
  it("online click toggles back to edit mode", () => {
    expect(onlineClick(false, false)).toBe("start");
    expect(onlineClick(true, false)).toBe("stop");
    expect(onlineClick(true, true)).toBe("start");
  });
});

describe("sheet entries of the overflow menu", () => {
  const st: ToolState = { editor: true, online: false, typeEdit: false, saved: true, canUndo: false, canRedo: false, single: false, selection: 0, theme: "Auto" };
  it("appear only with sheet state; delete only for an empty sheet", () => {
    const find = (s: ToolState, a: string) => toolbarMenu(s).find((i) => i?.action === a);
    expect(find(st, "renameSheet")).toBeUndefined();
    const on = { ...st, sheet: { rename: true, remove: false } };
    expect(find(on, "renameSheet")!.disabled).toBe(false);
    expect(find(on, "deleteSheet")!.disabled).toBe(true);
    expect(find({ ...st, sheet: { rename: true, remove: true } }, "deleteSheet")!.disabled).toBe(false);
  });
});
