import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import * as jsyaml from "js-yaml";
import { dataText, setYaml } from "../src/model/data-text";
import {
  addScene,
  applyState,
  autoText,
  cellState,
  colorModeOf,
  clearLearnedMsg,
  columns,
  curveFromText,
  curveProblems,
  setPointFromCurrent,
  type CurveEntry,
  type CurvePoint,
  curveText,
  isLearned,
  lampsOf,
  learnedOf,
  levelFromState,
  levelProblems,
  levelText,
  moveScene,
  nextCellState,
  parseSet,
  parseTargetList,
  pointMode,
  problems,
  removeScene,
  renameScene,
  scenesText,
  setAuto,
  setBrightness,
  setCellState,
  setColor,
  setColorMode,
  setCurve,
  setCurveCt,
  setFade,
  setYield,
  setPoint,
  setPointColor,
  setPointColorMode,
  setKind,
  setPrio,
  type SceneSet,
} from "../src/model/scenes";

afterEach(() => setLang("en"));

const base = (): SceneSet => ({
  scenes: [
    { id: 1, name: "Idle", kind: "base", lamps: {} },
    { id: 2, name: "Motion", kind: "auto", lamps: { a: { bri: 60, ct: 2700, up_s: 5, down_s: 30 } } },
    { id: 3, name: "Cinema", kind: "manual", end: { timeout_min: 240 }, lamps: { a: { bri: 0, down_s: 10 }, b: { bri: 10, hs: [30, 90] } } },
    { id: 6, name: "Evening", kind: "time", lamps: { a: { curve: [{ t: 0, bri: 60, ct: 2700 }, { t: 120, bri: 10, ct: 2000 }] } } },
  ],
  auto_scene: { present: 2, sleep: 0, guests: 2, away: 0, vacation: 0 },
});

describe("parse / round trip", () => {
  it("round-trips the concept's example through the text", () => {
    const set = base();
    const again = parseSet(scenesText(set), autoText(set))!;
    expect(again).toEqual(set);
    expect(scenesText(again)).toBe(scenesText(set));
  });

  it("keeps unknown scene keys and fills missing lamps / auto modes", () => {
    const set = parseSet([{ id: 1, kind: "manual", name: "x", trigger: { input: "T1" } }], undefined)!;
    expect(set.scenes[0].trigger).toEqual({ input: "T1" });
    expect(set.scenes[0].lamps).toEqual({});
    expect(set.auto_scene).toEqual({ present: 0, sleep: 0, guests: 0, away: 0, vacation: 0 });
  });

  it("returns null for text that is no list or has a non-object auto map", () => {
    expect(parseSet("not json", "")).toBeNull();
    expect(parseSet({ a: 1 }, {})).toBeNull();
    expect(parseSet([], [1])).toBeNull();
    expect(parseSet("", "")!.scenes).toEqual([]);
  });

  it("does not change the input", () => {
    const set = base();
    const before = JSON.stringify(set);
    setCellState(set, 2, "a", "off");
    setBrightness(set, 2, "a", 10);
    expect(JSON.stringify(set)).toBe(before);
  });
});

describe("cells", () => {
  it("distinguishes not in scene, off and level", () => {
    const set = base();
    expect(cellState(set.scenes[1], "zz")).toBe("none");
    expect(cellState(set.scenes[2], "a")).toBe("off");
    expect(cellState(set.scenes[1], "a")).toBe("level");
    expect(cellState(set.scenes[3], "a")).toBe("curve");
  });

  it("toggles the state: none -> level -> off -> none", () => {
    let set = base();
    expect(nextCellState("none")).toBe("level");
    expect(nextCellState("level")).toBe("off");
    expect(nextCellState("off")).toBe("none");
    set = setCellState(set, 2, "b", "level");
    expect(set.scenes[1].lamps.b).toEqual({ bri: 60, ct: 2700 });
    set = setCellState(set, 2, "b", "off");
    expect(set.scenes[1].lamps.b).toEqual({ bri: 0 });
    set = setCellState(set, 2, "b", "none");
    expect("b" in set.scenes[1].lamps).toBe(false);
  });

  it("keeps the fade-down time through off and the fades through level again", () => {
    let set = setCellState(base(), 2, "a", "off");
    expect(set.scenes[1].lamps.a).toEqual({ bri: 0, down_s: 30 });
    set = setCellState(set, 2, "a", "level");
    expect(set.scenes[1].lamps.a).toEqual({ bri: 60, ct: 2700, down_s: 30 });
  });

  it("a level cell of a time scene is a curve", () => {
    const set = setCellState(base(), 6, "b", "level");
    expect(cellState(set.scenes[3], "b")).toBe("curve");
  });

  it("sets brightness (rounded, clamped) and fades (empty removes)", () => {
    let set = setBrightness(base(), 2, "a", 140.4);
    expect((set.scenes[1].lamps.a as { bri: number }).bri).toBe(100);
    set = setBrightness(set, 2, "a", 33.6);
    expect((set.scenes[1].lamps.a as { bri: number }).bri).toBe(34);
    set = setFade(set, 2, "a", "up_s", null);
    expect("up_s" in set.scenes[1].lamps.a).toBe(false);
    set = setFade(set, 2, "a", "down_s", -4);
    expect((set.scenes[1].lamps.a as { down_s: number }).down_s).toBe(0);
  });
});

describe("automation may override (yield)", () => {
  it("sets, keeps and removes the flag", () => {
    let set = setYield(base(), 3, "b", true);
    expect(set.scenes[2].lamps.b).toMatchObject({ bri: 10, yield: true });
    set = setBrightness(set, 3, "b", 30);
    set = setColorMode(set, 3, "b", "hs");
    set = setFade(set, 3, "b", "down_s", 4);
    expect(set.scenes[2].lamps.b).toMatchObject({ bri: 30, yield: true });
    set = setCellState(set, 3, "b", "off");
    expect(set.scenes[2].lamps.b).toEqual({ bri: 0, down_s: 4, yield: true });
    set = setCellState(set, 3, "b", "level");
    expect(set.scenes[2].lamps.b).toMatchObject({ yield: true });
    set = applyState(set, 3, "b", { bri: 80 });
    expect(set.scenes[2].lamps.b).toMatchObject({ bri: 80, yield: true });
    set = setYield(set, 3, "b", false);
    expect("yield" in set.scenes[2].lamps.b).toBe(false);
  });
  it("survives parse and serialise, and a non-boolean is a problem", () => {
    const set = setYield(base(), 3, "b", true);
    const again = parseSet(scenesText(set), autoText(set))!;
    expect(again.scenes[2].lamps.b).toMatchObject({ yield: true });
    again.scenes[2].lamps.b = { bri: 10, yield: "yes" as unknown as boolean };
    expect(problems(again).join(" ")).toContain("automation may override");
    setLang("de");
    expect(problems(again).join(" ")).toContain("Automatik darf übersteuern");
  });
});

describe("colour modes", () => {
  it("switches ct -> hs -> rgb -> none keeping one colour", () => {
    let set = base();
    expect(colorModeOf(set.scenes[1].lamps.a)).toBe("ct");
    set = setColorMode(set, 2, "a", "hs");
    expect(set.scenes[1].lamps.a).toMatchObject({ bri: 60, hs: [30, 60], up_s: 5 });
    expect("ct" in set.scenes[1].lamps.a).toBe(false);
    set = setColorMode(set, 2, "a", "rgb");
    expect(set.scenes[1].lamps.a).toMatchObject({ rgb: [255, 255, 255] });
    expect("hs" in set.scenes[1].lamps.a).toBe(false);
    set = setColorMode(set, 2, "a", "none");
    expect(colorModeOf(set.scenes[1].lamps.a)).toBe("none");
    set = setColor(set, 2, "a", { ct: 3000 });
    expect(colorModeOf(set.scenes[1].lamps.a)).toBe("ct");
  });

  it("shows a level as text", () => {
    expect(levelText({ bri: 60, ct: 2700 })).toBe("60 % · 2700 K");
    expect(levelText({ bri: 80, rgb: [255, 0, 120] })).toBe("80 % · #ff0078");
    expect(levelText({ bri: 10, hs: [30, 90] })).toContain("30°");
    expect(levelText({ curve: [{ t: 0, bri: 1 }, { t: 5, bri: 2 }] })).toBe("Curve, 2 points");
  });
});

describe("curves", () => {
  it("shows t:bri and keeps the colour per time on edit", () => {
    const set = base();
    const e = set.scenes[3].lamps.a as { curve: { t: number; bri: number; ct?: number }[] };
    expect(curveText(e)).toBe("0:60; 120:10");
    const out = curveFromText(e, "0:60; 60:30; 120:10");
    expect(out.curve.map((p) => p.t)).toEqual([0, 60, 120]);
    expect(out.curve[0].ct).toBe(2700);
    expect(out.curve[2].ct).toBe(2000);
  });

  it("sorts, rounds, clamps and ignores invalid or too short text", () => {
    const e = { curve: [{ t: 0, bri: 1 }, { t: 5, bri: 2 }] };
    expect(curveFromText(e, "30:150; 0:20.4").curve).toEqual([{ t: 0, bri: 20 }, { t: 30, bri: 100 }]);
    expect(curveFromText(e, "0:5")).toBe(e);
    expect(curveFromText(e, "a:b; 1:2")).toBe(e);
  });

  it("edits through the set and sets one colour temperature for all points", () => {
    let set = setCurve(base(), 6, "a", "0:50; 30:20; 90:5");
    expect((set.scenes[3].lamps.a as { curve: unknown[] }).curve).toHaveLength(3);
    set = setCurveCt(set, 6, "a", 2200);
    expect((set.scenes[3].lamps.a as { curve: { ct: number }[] }).curve.every((p) => p.ct === 2200)).toBe(true);
    set = setCurveCt(set, 6, "a", null);
    expect((set.scenes[3].lamps.a as { curve: { ct?: number }[] }).curve.some((p) => p.ct !== undefined)).toBe(false);
  });

  it("converts levels to curves and back when the kind changes", () => {
    let set = setKind(base(), 2, "time");
    const c = set.scenes[1].lamps.a as { curve: { t: number; bri: number; ct?: number }[] };
    expect(c.curve).toEqual([{ t: 0, bri: 60, ct: 2700 }, { t: 60, bri: 60, ct: 2700 }]);
    set = setKind(set, 2, "manual");
    expect(set.scenes[1].lamps.a).toEqual({ bri: 60, ct: 2700 });
  });
});

describe("scenes", () => {
  it("adds with the next id, renames, moves and removes", () => {
    let set = addScene(base(), "manual");
    expect(set.scenes.at(-1)).toMatchObject({ id: 7, kind: "manual", lamps: {} });
    set = renameScene(set, 7, "Dinner");
    expect(set.scenes.at(-1)!.name).toBe("Dinner");
    set = moveScene(set, 4, -1);
    expect(set.scenes.map((s) => s.id)).toEqual([1, 2, 3, 7, 6]);
    expect(moveScene(set, 0, -1)).toBe(set);
    set = removeScene(set, 7);
    expect(set.scenes.map((s) => s.id)).toEqual([1, 2, 3, 6]);
  });

  it("clears the automatic mapping of a removed or re-kinded scene", () => {
    expect(removeScene(base(), 2).auto_scene.present).toBe(0);
    expect(setKind(base(), 2, "manual").auto_scene.guests).toBe(0);
  });

  it("stores a priority only when it differs from the default of the kind", () => {
    let set = setPrio(base(), 3, 60);
    expect(set.scenes[2].prio).toBe(60);
    set = setPrio(set, 3, 50);
    expect("prio" in set.scenes[2]).toBe(false);
    set = setPrio(set, 3, 70);
    set = setPrio(set, 3, null);
    expect("prio" in set.scenes[2]).toBe(false);
  });

  it("sets the automatic mapping", () => {
    expect(setAuto(base(), "away", 2).auto_scene.away).toBe(2);
  });
});

describe("validation (mirrors check_params)", () => {
  it("accepts the example", () => expect(problems(base())).toEqual([]));

  it("reports ids, kinds, brightness, colours, ranges and fades", () => {
    const set = base();
    set.scenes.push({ id: 2, name: "dup", kind: "manual", lamps: {} });
    set.scenes.push({ id: 0, name: "z", kind: "nope", lamps: {} });
    set.scenes.push({
      id: 9,
      name: "bad",
      kind: "manual",
      prio: Number.NaN,
      lamps: { a: { bri: 120, ct: 500, up_s: -1 }, b: { bri: 10, ct: 2700, hs: [1, 1] }, c: { bri: 5, rgb: [1, 2, 300] }, d: { bri: 5, hs: [400, 10] } },
    });
    const p = problems(set).join("\n");
    expect(p).toContain("used twice");
    expect(p).toContain("whole number");
    expect(p).toContain("unknown kind");
    expect(p).toContain("priority");
    expect(p).toContain("brightness must be 0..100");
    expect(p).toContain("1000..20000");
    expect(p).toContain("one colour only");
    expect(p).toContain("0..255");
    expect(p).toContain("hue 0..360");
    expect(p).toContain("fade times");
  });

  it("ignores lamps of base scenes (no claim) like the block", () => {
    const set = base();
    set.scenes[0].lamps = { a: { bri: 999 } };
    expect(problems(set)).toEqual([]);
  });

  it("checks curves: rising minutes, 2..20 points, brightness", () => {
    const set = base();
    set.scenes[3].lamps.a = { curve: [{ t: 10, bri: 5 }, { t: 5, bri: 200 }] };
    const p = problems(set).join("\n");
    expect(p).toContain("minutes");
    expect(p).toContain("brightness");
    set.scenes[3].lamps.a = { curve: [{ t: 0, bri: 5 }] };
    expect(problems(set).join()).toContain("2..20");
  });

  it("checks the automatic map: 0 or an automatic scene", () => {
    const set = setAuto(base(), "away", 3);
    expect(problems(set).join()).toContain("away");
    expect(problems(setAuto(base(), "away", 99)).length).toBe(1);
    expect(problems(setAuto(base(), "away", 0))).toEqual([]);
  });

  it("has a German translation of the messages", () => {
    setLang("de");
    const set = base();
    set.scenes[1].lamps.a = { bri: 120 };
    expect(problems(set)[0]).toContain("Helligkeit");
  });
});

describe("lamps and live data", () => {
  const plans: Record<string, { id: string; blocks: { id: string; type: string; params: Record<string, string>; comment?: string }[] }> = {
    p1: {
      id: "p1",
      blocks: [
        { id: "l1", type: "LAMP", params: { lamp: "a", entity: "light.a" }, comment: "Kitchen" },
        { id: "l2", type: "LAMP", params: { lamp: "b", entity: "" } },
        { id: "x", type: "AND", params: {} },
      ],
    },
  };

  it("lists the LAMP blocks of the targets in target order", () => {
    const list = lampsOf(plans, [{ plan: "p1", block: "l2" }, { plan: "p1", block: "l1" }, { plan: "p1", block: "x" }, { plan: "p9", block: "l1" }]);
    expect(list.map((l) => [l.lamp, l.name, l.entity])).toEqual([["b", "b", ""], ["a", "Kitchen", "light.a"]]);
  });

  it("uses a short block comment as the name and a long one as a description", () => {
    const long = "Only writer of the retro lamp (RGB, Matter: hs/xy). Takes the claims of the scene managers and picks by priority.";
    const p = { p1: { id: "p1", blocks: [{ id: "a", type: "LAMP", params: { lamp: "retro", entity: "light.retro" }, comment: long }, { id: "b", type: "LAMP", params: { lamp: "x", entity: "" }, comment: "Floor lamp" }] } };
    const list = lampsOf(p, [{ plan: "p1", block: "a" }, { plan: "p1", block: "b" }]);
    expect(list.map((l) => [l.name, l.desc])).toEqual([["retro", long], ["Floor lamp", ""]]);
  });

  it("adds columns for lamp ids only the scenes know", () => {
    const set = base();
    set.scenes[1].lamps.ghost = { bri: 5 };
    const cols = columns(lampsOf(plans, [{ plan: "p1", block: "l1" }]), set);
    expect(cols.map((c) => [c.lamp, c.known])).toEqual([["a", true], ["ghost", false], ["b", false]]);
  });

  it("parses the targets list", () => {
    expect(parseTargetList('[{"plan":"p","block":"b"}]')).toEqual([{ plan: "p", block: "b" }]);
    expect(parseTargetList("")).toEqual([]);
    expect(parseTargetList("{}")).toBeNull();
    expect(parseTargetList([{ plan: 1 }])).toBeNull();
  });

  it("reads the learned levels of the STATUS", () => {
    const l = learnedOf(JSON.stringify({ learned: { "2": { a: { bri: 40, ct: 2500 } } } }));
    expect(isLearned(l, 2, "a")).toBe(true);
    expect(isLearned(l, 2, "b")).toBe(false);
    expect(learnedOf(null)).toEqual({});
    expect(learnedOf("{bad")).toEqual({});
  });

  it("turns a HA light state into a level", () => {
    expect(levelFromState({ state: "off" })).toEqual({ bri: 0 });
    expect(levelFromState({ state: "unavailable" })).toBeNull();
    expect(levelFromState(undefined)).toBeNull();
    expect(levelFromState({ state: "on", attributes: { brightness: 128, color_mode: "color_temp", color_temp_kelvin: 2700 } })).toEqual({ bri: 50, ct: 2700 });
    expect(levelFromState({ state: "on", attributes: { brightness: 255, color_mode: "hs", hs_color: [30.04, 90] } })).toEqual({ bri: 100, hs: [30, 90] });
    expect(levelFromState({ state: "on", attributes: { brightness: 1, color_mode: "rgb", rgb_color: [255, 0, 120] } })).toEqual({ bri: 1, rgb: [255, 0, 120] });
  });

  it("applies a state to a cell, keeping the fades; a time scene gets a flat curve", () => {
    let set = applyState(base(), 2, "a", { bri: 30, rgb: [1, 2, 3] });
    expect(set.scenes[1].lamps.a).toEqual({ bri: 30, rgb: [1, 2, 3], up_s: 5, down_s: 30 });
    set = applyState(set, 6, "a", { bri: 20, ct: 2400 });
    expect(set.scenes[3].lamps.a).toEqual({ curve: [{ t: 0, bri: 20, ct: 2400 }, { t: 60, bri: 20, ct: 2400 }] });
  });
});

describe("colour per curve point", () => {
  const withCurve = () => base();
  const pts = (set: SceneSet) => (set.scenes[3].lamps.a as { curve: { t: number; bri: number; ct?: number; hs?: number[]; rgb?: number[] }[] }).curve;

  it("reads the mode of a point, rgb included", () => {
    expect(pointMode({ t: 0, bri: 10 })).toBe("none");
    expect(pointMode({ t: 0, bri: 10, ct: 2700 })).toBe("ct");
    expect(pointMode({ t: 0, bri: 10, hs: [1, 2] })).toBe("hs");
    expect(pointMode({ t: 0, bri: 10, rgb: [1, 2, 3] })).toBe("rgb");
    expect(pointMode(undefined)).toBe("none");
  });

  it("switches the mode of one point only and drops its old colour", () => {
    let set = setPointColorMode(withCurve(), 6, "a", 1, "rgb");
    expect(pts(set)[1]).toEqual({ t: 120, bri: 10, rgb: [255, 255, 255] });
    expect(pts(set)[0].ct).toBe(2700);
    set = setPointColorMode(set, 6, "a", 1, "hs");
    expect(pts(set)[1]).toEqual({ t: 120, bri: 10, hs: [30, 60] });
    set = setPointColorMode(set, 6, "a", 1, "none");
    expect(pts(set)[1]).toEqual({ t: 120, bri: 10 });
    expect(withCurve().scenes[3].lamps.a).toEqual(base().scenes[3].lamps.a); // input untouched
  });

  it("sets the colour value of a point and keeps one colour", () => {
    let set = setPointColor(withCurve(), 6, "a", 0, { rgb: [255, 0, 120] });
    expect(pts(set)[0]).toEqual({ t: 0, bri: 60, rgb: [255, 0, 120] });
    set = setPointColor(set, 6, "a", 1, { ct: 1800 });
    expect(pts(set)[1]).toEqual({ t: 120, bri: 10, ct: 1800 });
    expect(problems(set)).toEqual([]);
  });

  it("edits t and brightness of a point, clamps and ignores bad input", () => {
    let set = setPoint(withCurve(), 6, "a", 1, { t: 90, bri: 140.4 });
    expect(pts(set)[1]).toMatchObject({ t: 90, bri: 100, ct: 2000 });
    set = setPoint(set, 6, "a", 1, { t: Number.NaN, bri: -5 });
    expect(pts(set)[1]).toMatchObject({ t: 90, bri: 0 });
    expect(setPoint(set, 6, "a", 9, { t: 1 })).toEqual(set); // no such point
    expect(setPoint(set, 2, "a", 0, { t: 1 })).toEqual(set); // not a curve
  });

  it("keeps rgb through the curve editor and the check reports a bad colour", () => {
    const e = { curve: [{ t: 0, bri: 10, rgb: [1, 2, 3] as [number, number, number] }, { t: 5, bri: 20 }] };
    expect(curveFromText(e, "0:10; 5:30").curve[0].rgb).toEqual([1, 2, 3]);
    expect(colorModeOf(e)).toBe("rgb");
    const set = setPointColor(withCurve(), 6, "a", 0, { rgb: [300, 0, 0] });
    expect(problems(set).length).toBeGreaterThan(0);
  });

  it("clears the colour of all points including rgb", () => {
    let set = setPointColor(withCurve(), 6, "a", 0, { rgb: [1, 2, 3] });
    set = setCurveCt(set, 6, "a", null);
    expect(pts(set).some((p) => p.rgb !== undefined || p.ct !== undefined)).toBe(false);
  });
});

describe("clear learned message", () => {
  it("addresses the block and narrows by scene and lamp", () => {
    expect(clearLearnedMsg("room", "m")).toEqual({ type: "yaac/scene_mgr/clear_learned", plan: "room", block: "m" });
    expect(clearLearnedMsg("room", "m", 3, "a")).toEqual({ type: "yaac/scene_mgr/clear_learned", plan: "room", block: "m", scene: 3, lamp: "a" });
    expect(clearLearnedMsg("room", "m", 0)).toMatchObject({ scene: 0 });
    expect(clearLearnedMsg("room", "m", undefined, "a")).not.toHaveProperty("scene");
  });
});

describe("colour cycle", () => {
  const cyc = [{ rgb: [255, 0, 0] as [number, number, number] }, { ct: 3000, bri: 20 }];
  it("editing a lamp entry keeps cycle and period_s", () => {
    const set = parseSet([{ id: 1, name: "P", kind: "manual", lamps: { a: { bri: 50, cycle: cyc, period_s: 10 } } }], undefined)!;
    const out = setFade(setBrightness(set, 1, "a", 70), 1, "a", "up_s", 2);
    expect(out.scenes[0].lamps.a).toMatchObject({ bri: 70, up_s: 2, cycle: cyc, period_s: 10 });
  });
  it("checks the cycle", () => {
    expect(levelProblems("x", { bri: 50, cycle: cyc, period_s: 5 })).toEqual([]);
    expect(levelProblems("x", { bri: 50, cycle: [cyc[0]] })).toHaveLength(1);
    expect(levelProblems("x", { bri: 50, cycle: cyc, period_s: 4 })).toHaveLength(1);
    expect(levelProblems("x", { bri: 50, cycle: [cyc[0], { bri: 5 }] })).toHaveLength(1);
  });
});

describe("yield on kind change and low priority", () => {
  it("drops the flag when a scene leaves manual", () => {
    let set = setYield(base(), 3, "b", true);
    set = setKind(set, 3, "auto");
    expect("yield" in set.scenes[2].lamps.b).toBe(false);
  });
  it("warns when the scene priority is below 15", () => {
    let set = setYield(base(), 3, "b", true);
    set.scenes[2].prio = 12;
    expect(problems(set).join(" ")).toContain("has no effect");
    set.scenes[2].prio = 15;
    expect(problems(set).join(" ")).not.toContain("has no effect");
    set.scenes[2].prio = 12;
    setLang("de");
    expect(problems(set).join(" ")).toContain("wirkt nicht");
  });
});

describe("start from the current level (bri null)", () => {
  const base = (curve: CurvePoint[]): SceneSet => ({
    scenes: [{ id: 4, name: "Morning", kind: "time", lamps: { a: { curve } } }],
    auto_scene: {},
  } as unknown as SceneSet);

  it("accepts a null first point and rejects it elsewhere or with a colour", () => {
    expect(curveProblems("w", [{ t: 0, bri: null }, { t: 30, bri: 0 }])).toEqual([]);
    expect(curveProblems("w", [{ t: 0, bri: 10 }, { t: 30, bri: null }]).length).toBeGreaterThan(0);
    expect(curveProblems("w", [{ t: 0, bri: null, ct: 2700 }, { t: 30, bri: 0 }]).length).toBeGreaterThan(0);
  });

  it("toggles the first point and round-trips through the curve text", () => {
    const on = setPointFromCurrent(base([{ t: 0, bri: 15, ct: 2700 }, { t: 30, bri: 0 }]), 4, "a", true);
    const e = on.scenes[0].lamps.a as CurveEntry;
    expect(e.curve[0]).toEqual({ t: 0, bri: null });
    expect(curveText(e)).toBe("0:now; 30:0");
    expect(curveFromText(e, "0:now; 30:0").curve[0].bri).toBeNull();
    expect(curveFromText(e, "0:5; 30:now").curve[1].bri).toBe(50);
    const off = setPointFromCurrent(on, 4, "a", false);
    expect((off.scenes[0].lamps.a as CurveEntry).curve[0].bri).toBe(50);
  });
});

describe("parseSet with the dialog's text form", () => {
  const scenes = [
    { id: 1, name: "Kino", kind: "manual", lamps: { kuche_retro: { bri: 20, rgb: [100, 50, 255], up_s: 5, down_s: 10, yield: true } } },
    { id: 2, name: "Party", kind: "manual", lamps: { kuche_retro: { bri: 70, period_s: 30, cycle: [{ rgb: [255, 0, 120] }, { rgb: [140, 0, 255] }] } } },
  ];
  afterEach(() => setYaml(null));
  it("accepts auto_scene as dataText (YAML) and scenes as text", () => {
    setYaml(jsyaml as never);
    const auto = dataText({ present: 0, sleep: 0, away: 1 } as never);
    expect(auto).toContain("\n");
    const set = parseSet(dataText(scenes as never), auto);
    expect(set).not.toBeNull();
    expect(set!.scenes).toHaveLength(2);
    expect(set!.auto_scene.away).toBe(1);
  });
});

describe("short form in the matrix editor", () => {
  const short = () => parseSet([{ id: 1, name: "n", kind: "time", lamps: { a: { from: { bri: "keep", ct: 2200 }, to: { bri: 10 }, duration: 20 } } }], {})!;
  it("is valid, shown as a curve and kept by a cell click", () => {
    const s = short();
    expect(problems(s)).toEqual([]);
    expect(cellState(s.scenes[0], "a")).toBe("curve");
    expect(levelText(s.scenes[0].lamps.a)).toBe("Curve, 2 points");
    expect(setCellState(s, 1, "a", "level").scenes[0].lamps.a).toEqual(s.scenes[0].lamps.a);
  });
  it("an invalid duration is a problem", () => {
    const s = parseSet([{ id: 1, name: "n", kind: "time", lamps: { a: { from: { bri: 5 }, duration: 0 } } }], {})!;
    expect(problems(s).join()).toContain("duration");
  });
});
