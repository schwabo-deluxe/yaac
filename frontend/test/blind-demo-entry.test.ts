import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import {
  compassPoint,
  facadeBand,
  sunSideText,
  skyPoint,
  SKY_MAX_ELEV,
  realOptions,
  type SkyBox,
} from "../src/model/blind-demo";
import { eventMessage, triggerText, type EventEntry } from "../src/model/eventlog";
import { toolbarMenu, type ToolState } from "../src/model/mobile";
import { canvasMenu } from "../src/model/touch";

afterEach(() => setLang("en"));

describe("entry points of the blinds demo", () => {
  it("the block menu of a BLINDS block offers the demo, others do not", () => {
    const blinds = canvasMenu({ kind: "block", selected: false, blinds: true }, 0, false);
    expect(blinds.map((i) => i.action)).toContain("blindsDemo");
    expect(blinds.find((i) => i.action === "blindsDemo")!.label).toBe("Blinds demo…");
    expect(canvasMenu({ kind: "block", selected: false }, 0, false).map((i) => i.action)).not.toContain("blindsDemo");
  });

  const state: ToolState = { editor: true, online: false, typeEdit: false, saved: true, canUndo: false, canRedo: false, single: false, selection: 0, theme: "Auto" };

  it("the toolbar menu offers the demo only when the plan has a BLINDS block", () => {
    const actions = (s: ToolState) => toolbarMenu(s).flatMap((i) => (i ? [i.action] : []));
    expect(actions(state)).not.toContain("blindsDemo");
    expect(actions({ ...state, blinds: 0 })).not.toContain("blindsDemo");
    expect(actions({ ...state, blinds: 2 })).toContain("blindsDemo");
    const item = toolbarMenu({ ...state, blinds: 1 }).find((i) => i?.action === "blindsDemo")!;
    expect(item.disabled).toBeFalsy();
    expect(toolbarMenu({ ...state, blinds: 1, typeEdit: true }).find((i) => i?.action === "blindsDemo")!.disabled).toBe(true);
  });

  it("the reasons of the real device options are translated", () => {
    setLang("de");
    expect(realOptions({ speed: 120, hasTilt: true, hasPos: true, saved: true }).height.reason).toContain("60×");
    expect(realOptions({ speed: 1, hasTilt: true, hasPos: true, saved: false }).slats.reason).toContain("speichern");
    expect(sunSideText(-35)).toBe("35° von links");
  });
});

describe("event log of the demo", () => {
  const entry = (over: Partial<EventEntry>): EventEntry => ({
    seq: 1, ts: 0, kind: "write", plan: "p", block: "b", port: "", entity: "cover.x", old: 50, new: 30, trigger: "demo", text: "", ...over,
  });

  it("marks the demo writes and what they block and restore", () => {
    expect(triggerText("demo")).toBe("blinds demo");
    expect(eventMessage(entry({}))).toBe("cover.x: 50 → 30");
    expect(eventMessage(entry({ text: "restore" }))).toBe("cover.x: 50 → 30 (set back after the blinds demo)");
    expect(eventMessage(entry({ kind: "write_blocked", trigger: "entity:x", text: "demo" }))).toContain("a blinds demo drives the cover");
    expect(eventMessage(entry({ kind: "write_blocked", text: "" }))).toContain("write protection");
    expect(eventMessage(entry({ kind: "plan", text: "demo started: cover.x", new: null }))).toBe("blinds demo started: cover.x");
    expect(eventMessage(entry({ kind: "plan", text: "demo ended: timeout", new: null }))).toBe("blinds demo ended: timeout");
  });
});

describe("sky arc and compass numbers", () => {
  const box: SkyBox = { x: 20, y: 150, w: 360, h: 100 };

  it("puts north at both ends, south in the middle and the elevation above the horizon", () => {
    expect(skyPoint(box, 0, 0)).toEqual({ x: 20, y: 150 });
    expect(skyPoint(box, 359.99, 0).x).toBeCloseTo(380, 0);
    expect(skyPoint(box, 180, 0).x).toBe(200);
    expect(skyPoint(box, 180, SKY_MAX_ELEV).y).toBe(50);
    expect(skyPoint(box, 90, 35).y).toBeCloseTo(100);
  });

  it("lets the sun sink a little below the horizon and stops there", () => {
    expect(skyPoint(box, 180, -9, 14).y).toBeCloseTo(157);
    expect(skyPoint(box, 180, -60, 14).y).toBe(164);
    expect(skyPoint(box, 180, 200).y).toBe(50);
  });

  it("takes the facade's half circle of azimuths, split where it wraps around north", () => {
    expect(facadeBand(box, 180)).toEqual([[110, 290]]);
    expect(facadeBand(box, 0)).toEqual([[290, 380], [20, 110]]);
    expect(facadeBand(box, 270)).toEqual([[200, 380]]);
  });

  it("places azimuths on the compass with north up and east to the right", () => {
    const n = compassPoint(100, 100, 50, 0);
    expect([Math.round(n.x), Math.round(n.y)]).toEqual([100, 50]);
    const e = compassPoint(100, 100, 50, 90);
    expect([Math.round(e.x), Math.round(e.y)]).toEqual([150, 100]);
    const s = compassPoint(100, 100, 50, 180);
    expect([Math.round(s.x), Math.round(s.y)]).toEqual([100, 150]);
  });
});
