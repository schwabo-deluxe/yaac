import { describe, expect, it } from "vitest";
import {
  PreviewThrottle,
  addCycleColour,
  addPoint,
  anchorOf,
  cardOf,
  curvePath,
  drawBri,
  duplicateScene,
  entryOfCard,
  favColours,
  handModeOf,
  hsToRgb,
  hsToWheel,
  movePoint,
  normalizeShort,
  overridesHand,
  parseTimeText,
  parseClock,
  patchCard,
  pointLevel,
  previewLevel,
  previewMsg,
  removeCycleColour,
  removePoint,
  rgbToHs,
  sceneSummary,
  setAnchor,
  setCard,
  setHandMode,
  setOverrideHand,
  setPointClock,
  setPointColour,
  setPointKeep,
  setWindow,
  shortToCurve,
  startCycle,
  timeText,
  wheelToHs,
  windowOf,
  type PreviewLevel,
} from "../src/model/scene-card";
import { curveFromText, curveProblems, curveText, hhmm, parseSet, problems, setKind, type CurveEntry, type SceneSet } from "../src/model/scenes";

const set = (scenes: unknown[]): SceneSet => parseSet(scenes, {})!;
const curveSet = (anchor?: string): SceneSet =>
  set([{ id: 1, name: "Evening", kind: "time", ...(anchor ? { anchor } : {}), lamps: { a: { curve: [{ t: 1080, bri: 80, ct: 2700 }, { t: 1260, bri: 20, ct: 2000 }] } } }]);
const curve = (s: SceneSet) => (s.scenes[0].lamps.a as CurveEntry).curve;

describe("colour helpers", () => {
  it("hs <-> rgb and the wheel", () => {
    expect(hsToRgb(0, 100)).toEqual([255, 0, 0]);
    expect(hsToRgb(120, 100)).toEqual([0, 255, 0]);
    expect(hsToRgb(200, 0)).toEqual([255, 255, 255]);
    expect(rgbToHs([0, 0, 255])).toEqual([240, 100]);
    const w = hsToWheel([90, 50], 100);
    expect(w.x).toBeCloseTo(0, 5);
    expect(w.y).toBeCloseTo(50, 5);
    expect(wheelToHs(0, 50, 100)).toEqual([90, 50]);
    expect(wheelToHs(500, 0, 100)).toEqual([0, 100]); // outside the wheel: full saturation
  });

  it("reads the favourite colours of a registry entry", () => {
    const entry = { options: { light: { favorite_colors: [{ color_temp_kelvin: 2700 }, { hs_color: [30, 60] }, { rgb_color: [1, 2, 3] }, { x: 1 }] } } };
    expect(favColours(entry)).toEqual([{ ct: 2700 }, { hs: [30, 60] }, { rgb: [1, 2, 3] }]);
    expect(favColours(entry, 2)).toHaveLength(2);
    expect(favColours(null)).toEqual([]);
  });
});

describe("card <-> entry", () => {
  it("round-trips a level with colour, fades and yield, keeps unknown keys", () => {
    const e = { bri: 40, hs: [10, 20] as [number, number], up_s: 3, yield: true, note: "x" };
    const card = cardOf(e);
    expect(card).toMatchObject({ state: "level", bri: 40, colour: { hs: [10, 20] }, up_s: 3, yield: true });
    expect(entryOfCard(card, e)).toEqual(e);
  });

  it("off, none and curve entries", () => {
    expect(cardOf({ bri: 0, down_s: 5 })).toMatchObject({ state: "off", down_s: 5 });
    expect(entryOfCard({ ...cardOf({ bri: 0, down_s: 5 }) }, undefined)).toEqual({ bri: 0, down_s: 5 });
    expect(cardOf(undefined).state).toBe("none");
    expect(entryOfCard(cardOf(undefined))).toBeNull();
    expect(cardOf({ curve: [] }).state).toBe("none");
  });

  it("a cycle needs 2 colours and a period; fewer drops it", () => {
    let c = startCycle(cardOf({ bri: 50, ct: 2700 }));
    expect(c.cycle).toHaveLength(2);
    expect(c.period_s).toBe(30);
    c = addCycleColour(c, { rgb: [1, 2, 3] });
    const e = entryOfCard(c)!;
    expect(e.cycle).toHaveLength(3);
    c = removeCycleColour(removeCycleColour(c, 2), 1);
    expect(c.cycle).toBeNull();
    expect(c.period_s).toBeUndefined();
    expect(entryOfCard(c)!.cycle).toBeUndefined();
  });

  it("setCard writes the entry; yield only on manual scenes; none removes it", () => {
    let s = set([{ id: 1, name: "a", kind: "manual", lamps: {} }, { id: 2, name: "b", kind: "auto", lamps: {} }]);
    const card = patchCard(cardOf({ bri: 30, ct: 2400 }), { yield: true });
    s = setCard(setCard(s, 1, "a", card), 2, "a", card);
    expect(s.scenes[0].lamps.a).toEqual({ bri: 30, ct: 2400, yield: true });
    expect(s.scenes[1].lamps.a).toEqual({ bri: 30, ct: 2400 });
    s = setCard(s, 1, "a", { ...card, state: "none" });
    expect(s.scenes[0].lamps.a).toBeUndefined();
    expect(problems(setCard(s, 1, "a", card))).toEqual([]);
  });

  it("duplicates a scene behind the original with a new id", () => {
    const s = duplicateScene(set([{ id: 1, name: "Cinema", kind: "manual", lamps: { a: { bri: 5, yield: true } } }, { id: 2, name: "x", kind: "auto", lamps: {} }]), 1);
    expect(s.scenes.map((x) => x.id)).toEqual([1, 3, 2]);
    expect(s.scenes[1].name).toBe("Cinema (copy)");
    expect(sceneSummary(s.scenes[1])).toEqual({ lamps: 1, yields: 1 });
    s.scenes[1].lamps.a = { bri: 1 };
    expect((s.scenes[0].lamps.a as { bri: number }).bri).toBe(5); // a real copy
  });
});

describe("time curves", () => {
  it("adds a point sorted with the colour of the point before, up to 20", () => {
    const r = addPoint(curveSet(), 1, "a", 1170, 50)!;
    expect(r.index).toBe(1);
    expect(curve(r.set).map((p) => p.t)).toEqual([1080, 1170, 1260]);
    expect(curve(r.set)[1]).toEqual({ t: 1170, bri: 50, ct: 2700 });
    expect(addPoint(r.set, 1, "a", 1170, 10)).toBeNull(); // a point is there already
    let s = curveSet();
    for (let i = 1; i <= 18; i++) s = addPoint(s, 1, "a", 1080 + i * 5, 10)?.set ?? s;
    expect(curve(s)).toHaveLength(20);
    expect(addPoint(s, 1, "a", 1100.5, 10)).toBeNull();
  });

  it("moves a point between its neighbours and inside the axis; keeps the order valid", () => {
    let s = curveSet();
    s = movePoint(s, 1, "a", 0, 1500, 120); // past the next point: stops one minute before it
    expect(curve(s)[0]).toMatchObject({ t: 1259, bri: 100 });
    s = movePoint(s, 1, "a", 1, 9999, null);
    expect(curve(s)[1].t).toBe(2880);
    expect(curveProblems("x", curve(s))).toEqual([]);
    s = movePoint(s, 1, "a", 0, -50, null);
    expect(curve(s)[0].t).toBe(0);
  });

  it("a start-from-current point keeps its null brightness and takes no colour", () => {
    let s = curveSet();
    curve(s)[0].bri = null;
    delete curve(s)[0].ct;
    s = movePoint(s, 1, "a", 0, 1000, 50);
    expect(curve(s)[0]).toEqual({ t: 1000, bri: null });
    s = setPointColour(s, 1, "a", 0, { hs: [1, 2] });
    expect(curve(s)[0].hs).toBeUndefined();
    expect(pointLevel(curve(s)[0])).toBeNull();
  });

  it("removes a point but keeps 2; sets a point colour", () => {
    let s = addPoint(curveSet(), 1, "a", 1170, 50)!.set;
    s = removePoint(s, 1, "a", 1);
    expect(curve(s)).toHaveLength(2);
    expect(removePoint(s, 1, "a", 0)).toEqual(s);
    s = setPointColour(s, 1, "a", 1, { hs: [200, 70] });
    expect(curve(s)[1]).toEqual({ t: 1260, bri: 20, hs: [200, 70] });
    expect(pointLevel(curve(s)[1])).toEqual({ bri: 20, hs: [200, 70] });
    s = setPointColour(s, 1, "a", 1, null);
    expect(curve(s)[1]).toEqual({ t: 1260, bri: 20 });
  });

  it("the sunset axis allows negative minutes; switching the axis clamps; validation follows the axis", () => {
    let s = curveSet("sunset");
    expect(anchorOf(s.scenes[0])).toBe("sunset");
    s = movePoint(s, 1, "a", 0, -30, null);
    expect(curve(s)[0].t).toBe(-30);
    expect(problems(s)).toEqual([]);
    s = setAnchor(s, 1, "clock");
    expect(s.scenes[0].anchor).toBeUndefined();
    expect(curve(s)[0].t).toBe(0);
    expect(curveProblems("x", [{ t: -5, bri: 10 }, { t: 10, bri: 20 }])[0]).toContain("curve minutes");
    expect(curveProblems("x", [{ t: -5, bri: 10 }, { t: 10, bri: 20 }], "sunset")).toEqual([]);
    expect(curveProblems("x", [{ t: 10, bri: 10 }, { t: 10, bri: 20 }])).toHaveLength(1);
  });

  it("converts the short form from / to / duration / start into points", () => {
    const c = shortToCurve({ from: { bri: 80, ct: 2700 }, to: { bri: 0 }, duration: 30, start: 1200 })!;
    expect(c.curve).toEqual([{ t: 1200, bri: 80, ct: 2700 }, { t: 1230, bri: 0 }]);
    expect(shortToCurve({ curve: [] })).toBeNull();
    const s = normalizeShort(set([{ id: 1, name: "n", kind: "time", lamps: { a: { from: { bri: 10 }, to: { bri: 90 }, duration: 10 } } }]));
    expect(curve(s)).toEqual([{ t: 0, bri: 10 }, { t: 10, bri: 90 }]);
    expect(normalizeShort(s)).toBe(s); // nothing left to convert: the same set
  });

  it("short form keeps keep / at and is not converted when the duration is invalid", () => {
    const c = shortToCurve({ from: { bri: "keep", ct: 2200 }, to: { bri: 0, at: "22:30" }, duration: 30, start: 600 })!;
    expect(c.curve[0]).toEqual({ t: 600, bri: "keep", ct: 2200 });
    expect(c.curve[1]).toMatchObject({ bri: 0, at: "22:30", t: 1350 });
    expect(shortToCurve({ from: { bri: 5 }, duration: 0 })).toBeNull();
    const bad = set([{ id: 1, name: "n", kind: "time", lamps: { a: { from: { bri: 5 }, duration: -1 } } }]);
    expect(normalizeShort(bad)).toBe(bad);
    expect(problems(bad).join()).toContain("duration");
    expect(problems(set([{ id: 1, name: "n", kind: "time", lamps: { a: { from: { bri: 5 }, to: { bri: 50 }, duration: 10 } } }]))).toEqual([]);
  });

  it("switching sunset -> clock turns clock points into minutes and keeps them rising", () => {
    let s = setPointClock(curveSet("sunset"), 1, "a", 1, "22:00");
    s = movePoint(s, 1, "a", 0, -3000, null);
    s = setAnchor(s, 1, "clock");
    expect(curve(s)[1]).toEqual({ t: 1320, bri: 20, ct: 2000 });
    expect(problems(s)).toEqual([]);
    const neg = setAnchor(set([{ id: 1, name: "n", kind: "time", anchor: "sunset", lamps: { a: { curve: [{ t: -90, bri: 5 }, { t: -60, bri: 6 }, { t: 30, bri: 7 }] } } }]), 1, "clock");
    expect(curve(neg).map((p) => p.t)).toEqual([0, 1, 30]);
    expect(problems(neg)).toEqual([]);
    const back = setAnchor(s, 1, "sunset");
    expect(curve(back)[1].t).toBeGreaterThan(curve(back)[0].t);
  });

  it("dragging a clock point on the sunset axis moves its clock time; add sorts by resolved time", () => {
    let s = set([{ id: 1, name: "n", kind: "time", anchor: "sunset", lamps: { a: { curve: [{ t: -30, bri: 80 }, { t: 60, bri: 20 }] } } }]);
    s = setPointClock(s, 1, "a", 1, "22:00"); // 22:00 = sunset estimate + 240
    s = movePoint(s, 1, "a", 1, 300, null); // 18:00 + 300 min = 23:00
    expect(curve(s)[1]).toMatchObject({ at: "23:00", t: 300 });
    const added = addPoint(s, 1, "a", 100, 40)!;
    expect(added.index).toBe(1);
    expect(curve(added.set).map((p) => p.t)).toEqual([-30, 100, 300]);
  });

  it("window end sunrise: both spellings are valid", () => {
    let s = setAnchor(curveSet(), 1, "trigger");
    s = setWindow(s, 1, { from: "04:00", to: "sunrise" });
    expect(problems(s)).toEqual([]);
    expect(problems(setWindow(s, 1, { from: "", to: "sun" }))).toEqual([]);
  });

  it("time text of the axes", () => {
    expect(timeText(450, "clock")).toBe("07:30");
    expect(timeText(1500, "clock")).toBe("01:00 +1");
    expect(timeText(30, "sunset")).toBe("+30 min");
    expect(timeText(-45, "sunset")).toBe("−45 min");
    expect(parseTimeText("7:30", "clock")).toBe(450);
    expect(parseTimeText("−45 min", "sunset")).toBe(-45);
    expect(parseTimeText("abc", "clock")).toBeNull();
    expect(parseTimeText("2200", "clock")).toBe(1320);
    expect(parseTimeText("22.00", "clock")).toBe(1320);
    expect(parseTimeText("930", "clock")).toBe(570);
  });
});

describe("clock points, colour-only points and the start trigger", () => {
  it("a clock point is set on the sunset axis, validated and removed again", () => {
    let s = curveSet("sunset");
    s = setPointClock(s, 1, "a", 1, "22:00");
    expect(curve(s)[1].at).toBe("22:00");
    expect(curve(s)[1].t).toBe(1260); // (the editor position stays)
    expect(problems(s)).toEqual([]);
    s = setPointClock(s, 1, "a", 1, "9:05");
    expect(curve(s)[1].at).toBe("09:05");
    expect(setPointClock(s, 1, "a", 1, "25:00")).toEqual(s); // not a time: unchanged
    s = setPointClock(s, 1, "a", 1, null);
    expect(curve(s)[1].at).toBeUndefined();
    expect(hhmm("23:59")).toBe(1439);
    expect(hhmm("24:00")).toBeNull();
  });

  it("on the clock axis a clock point sets the minute; clock points must rise among themselves", () => {
    let s = curveSet();
    s = setPointClock(s, 1, "a", 0, "19:00");
    expect(curve(s)[0]).toMatchObject({ at: "19:00", t: 1140 });
    expect(curveProblems("x", [{ t: 0, at: "20:00", bri: 5 }, { t: 5, at: "19:00", bri: 5 }], "sunset")[0]).toContain("clock times must rise");
    expect(curveProblems("x", [{ t: 0, bri: 5 }, { t: 5, at: "7pm", bri: 5 }], "sunset")[0]).toContain("HH:MM");
    // a point with at is not judged by its t
    expect(curveProblems("x", [{ t: 0, bri: 5 }, { t: -9000, at: "22:00", bri: 5 }], "sunset")).toEqual([]);
  });

  it("clock points are not allowed (and are dropped) with the trigger anchor", () => {
    let s = setPointClock(curveSet("sunset"), 1, "a", 1, "22:00");
    s = setAnchor(s, 1, "trigger");
    expect(s.scenes[0].anchor).toBe("trigger");
    expect(curve(s)[1].at).toBeUndefined();
    expect(setPointClock(s, 1, "a", 1, "22:00")).toEqual(s);
    expect(curveProblems("x", [{ t: 0, bri: 5 }, { t: 5, at: "22:00", bri: 5 }], "trigger")[0]).toContain("trigger");
  });

  it("a colour-only point keeps its colour, is drawn at the level before and has no preview level", () => {
    let s = setPointColour(curveSet(), 1, "a", 1, { rgb: [255, 100, 0] });
    s = setPointKeep(s, 1, "a", 1, true);
    expect(curve(s)[1]).toMatchObject({ bri: "keep", rgb: [255, 100, 0] });
    expect(problems(s)).toEqual([]);
    expect(pointLevel(curve(s)[1])).toBeNull();
    expect(drawBri(curve(s), 1)).toBe(80);
    expect(curvePath(curve(s), 1080, 1260, 100, 100)).toContain("L100.0 20.0");
    s = movePoint(s, 1, "a", 1, 1200, 10); // dragging keeps it a colour-only point
    expect(curve(s)[1].bri).toBe("keep");
    s = setPointKeep(s, 1, "a", 1, false);
    expect(curve(s)[1].bri).toBe(80);
  });

  it("a colour-only point without a colour gets 2700 K; two colours, none or a start point are problems", () => {
    let s = setPointKeep(curveSet(), 1, "a", 0, true);
    expect(curve(s)[0]).toMatchObject({ bri: "keep", ct: 2700 });
    expect(curveProblems("x", [{ t: 0, bri: "keep" }, { t: 5, bri: 10 }])[0]).toContain("exactly one colour");
    expect(curveProblems("x", [{ t: 0, bri: "keep", ct: 2000, rgb: [1, 2, 3] }, { t: 5, bri: 10 }])[0]).toContain("exactly one colour");
    expect(curveProblems("x", [{ t: 0, bri: null }, { t: 5, bri: "keep", ct: 2000 }])[0]).toContain("start-from-current");
    s = curveSet();
    curve(s)[0].bri = null;
    delete curve(s)[0].ct;
    expect(setPointKeep(s, 1, "a", 0, true)).toEqual(s); // a start point cannot be one
  });

  it("the curve text keeps keep and clock points", () => {
    let s = setPointColour(curveSet("sunset"), 1, "a", 1, { rgb: [255, 100, 0] });
    s = setPointKeep(s, 1, "a", 1, true);
    s = setPointClock(s, 1, "a", 1, "22:00");
    const e = s.scenes[0].lamps.a as CurveEntry;
    expect(curveText(e)).toBe("1080:80; 1260:keep");
    const back = curveFromText(e, curveText(e));
    expect(back.curve[1]).toMatchObject({ t: 1260, bri: "keep", rgb: [255, 100, 0], at: "22:00" });
    expect(curveFromText(e, "1080:80; 1260:kee")).toEqual(e); // invalid text: unchanged
  });

  it("the start window of a trigger scene: set, read, validate; it goes when the axis changes", () => {
    let s = setAnchor(curveSet(), 1, "trigger");
    expect(anchorOf(s.scenes[0])).toBe("trigger");
    expect(windowOf(s.scenes[0])).toEqual({ from: "", to: "" });
    s = setWindow(s, 1, { from: "04:00", to: "sun" });
    expect(s.scenes[0]).toMatchObject({ window: { from: "04:00", to: "sun" } });
    expect(problems(s)).toEqual([]);
    s = setWindow(s, 1, { from: "4am", to: "" });
    expect(problems(s)[0]).toContain("from / to");
    s = setWindow(s, 1, { from: "", to: "" });
    expect(s.scenes[0].window).toBeUndefined();
    s = setWindow(s, 1, { from: "05:00", to: "07:30" });
    const clockAgain = setAnchor(s, 1, "clock");
    expect(clockAgain.scenes[0].window).toBeUndefined();
    expect(problems(setWindow(curveSet(), 1, { from: "04:00", to: "" }))).toEqual([]); // not a trigger scene: ignored
    const stray = curveSet();
    (stray.scenes[0] as { window?: unknown }).window = { from: "04:00" };
    expect(problems(stray)[0]).toContain("trigger");
  });

  it("the trigger axis starts at 0 and reads minutes after the start", () => {
    let s = setAnchor(curveSet("sunset"), 1, "trigger");
    expect(curve(s)[0].t).toBe(1080); // inside 0..2880
    s = movePoint(s, 1, "a", 0, -50, null);
    expect(curve(s)[0].t).toBe(0);
    expect(timeText(30, "trigger")).toBe("+30 min");
    expect(parseTimeText("+30 min", "trigger")).toBe(30);
    expect(curveProblems("x", [{ t: -5, bri: 10 }, { t: 10, bri: 20 }], "trigger")[0]).toContain("curve minutes");
    expect(problems(s)).toEqual([]);
  });
});

describe("live preview", () => {
  it("level of a card / entry: off, colour, cycle shows its first colour, curve none", () => {
    expect(previewLevel(cardOf({ bri: 0 }))).toEqual({ bri: 0 });
    expect(previewLevel(cardOf({ bri: 40, ct: 2700 }))).toEqual({ bri: 40, ct: 2700 });
    expect(previewLevel(cardOf(undefined))).toBeNull();
    expect(previewLevel({ bri: 70, cycle: [{ hs: [10, 20] }, { hs: [30, 40] }], period_s: 10, up_s: 2, yield: true })).toEqual({ bri: 70, hs: [10, 20] });
    expect(previewLevel({ curve: [] })).toBeNull();
    expect(previewLevel(null)).toBeNull();
  });

  it("builds the websocket message", () => {
    expect(previewMsg("p", "b", { bri: 5 })).toEqual({ type: "yaac/lamp/preview", plan: "p", block: "b", level: { bri: 5 }, ttl_s: 60 });
    expect(previewMsg("p", "b", null)).toEqual({ type: "yaac/lamp/preview", plan: "p", block: "b", level: null });
  });

  function rig() {
    const sent: (PreviewLevel | null)[] = [];
    let now = 1000;
    const timers: { fn: () => void; at: number; id: number }[] = [];
    let id = 0;
    const th = new PreviewThrottle(
      (l) => sent.push(l),
      300,
      () => now,
      (fn, ms) => { timers.push({ fn, at: now + ms, id: ++id }); return id; },
      (h) => { const i = timers.findIndex((x) => x.id === h); if (i >= 0) timers.splice(i, 1); },
    );
    const tick = (ms: number) => {
      now += ms;
      for (const x of timers.filter((q) => q.at <= now)) { timers.splice(timers.indexOf(x), 1); x.fn(); }
    };
    return { th, sent, tick, timers };
  }

  it("sends the first level at once and then at most one per 300 ms, the newest wins", () => {
    const { th, sent, tick } = rig();
    th.push({ bri: 10 });
    th.push({ bri: 20 }); // within 300 ms: waits
    th.push({ bri: 30 });
    expect(sent).toEqual([{ bri: 10 }]);
    tick(299);
    expect(sent).toHaveLength(1);
    tick(1);
    expect(sent).toEqual([{ bri: 10 }, { bri: 30 }]);
  });

  it("does not repeat an unchanged level; refresh repeats it; release sends null once", () => {
    const { th, sent, tick, timers } = rig();
    th.push({ bri: 10 });
    tick(400);
    th.push({ bri: 10 });
    expect(sent).toHaveLength(1);
    th.refresh();
    expect(sent).toEqual([{ bri: 10 }, { bri: 10 }]);
    th.push({ bri: 50 });
    tick(400);
    th.push({ bri: 60 });
    th.release(); // the pending one is dropped, the lamp is released
    expect(timers).toHaveLength(0);
    expect(sent[sent.length - 1]).toBeNull();
    const n = sent.length;
    th.release();
    expect(sent).toHaveLength(n);
    expect(th.active).toBe(false);
  });

  it("a preview that never started sends nothing on release", () => {
    const { th, sent } = rig();
    th.push(null);
    th.release();
    expect(sent).toEqual([]);
  });
});

describe("parseClock", () => {
  it("reads the usual ways to type a time", () => {
    for (const v of ["22:00", "22.00", "2200", "22", "22h00", " 22:0 "]) expect(parseClock(v)).toBe(1320);
    expect(parseClock("7:05")).toBe(425);
    expect(parseClock("930")).toBe(570);
  });
  it("rejects what is no time", () => {
    for (const v of ["", "abc", "25:00", "22:60", "99", "12345"]) expect(parseClock(v)).toBeNull();
    expect(parseClock("24:30", 47)).toBe(1470);
  });
});

describe("hand change settings of a scene", () => {
  const mixed = () =>
    set([
      { id: 1, name: "Evening", kind: "time", lamps: { a: { curve: [{ t: 1080, bri: 80 }, { t: 1260, bri: 20 }] } } },
      { id: 2, name: "Cinema", kind: "manual", lamps: { a: { bri: 10 } } },
      { id: 3, name: "Base", kind: "base", lamps: {} },
    ]);

  it("reads the default as pause and no override", () => {
    const s = mixed();
    expect(handModeOf(s.scenes[0])).toBe("pause");
    expect(overridesHand(s.scenes[1])).toBe(false);
  });

  it("carrying on from the hand value is stored on a scheduled scene only, pause removes the key", () => {
    let s = setHandMode(mixed(), 1, "rebase");
    expect(s.scenes[0].hand).toBe("rebase");
    expect(handModeOf(s.scenes[0])).toBe("rebase");
    expect(problems(s)).toEqual([]);
    s = setHandMode(s, 1, "pause");
    expect("hand" in s.scenes[0]).toBe(false);
    s = setHandMode(mixed(), 2, "rebase"); // a manual scene has no such choice
    expect("hand" in s.scenes[1]).toBe(false);
  });

  it("override is stored as true and removed when off; a base scene has none", () => {
    let s = setOverrideHand(mixed(), 2, true);
    expect(s.scenes[1].override_hand).toBe(true);
    expect(overridesHand(s.scenes[1])).toBe(true);
    s = setOverrideHand(s, 2, false);
    expect("override_hand" in s.scenes[1]).toBe(false);
    s = setOverrideHand(mixed(), 3, true);
    expect("override_hand" in s.scenes[2]).toBe(false);
    s = setOverrideHand(mixed(), 1, true); // a scheduled scene can override too
    expect(s.scenes[0].override_hand).toBe(true);
  });

  it("does not change the input and keeps the other keys", () => {
    const s = mixed();
    const t = setOverrideHand(setHandMode(s, 1, "rebase"), 1, true);
    expect(s.scenes[0].hand).toBeUndefined();
    expect(t.scenes[0]).toMatchObject({ id: 1, kind: "time", hand: "rebase", override_hand: true });
  });

  it("changing the kind drops what no longer applies", () => {
    let s = setOverrideHand(setHandMode(mixed(), 1, "rebase"), 1, true);
    s = setKind(s, 1, "manual");
    expect("hand" in s.scenes[0]).toBe(false);
    expect(s.scenes[0].override_hand).toBe(true); // (a manual scene can override)
    s = setKind(s, 1, "base");
    expect("override_hand" in s.scenes[0]).toBe(false);
  });

  it("validates like the block", () => {
    const bad = (extra: Record<string, unknown>) => problems(set([{ id: 1, name: "x", kind: "manual", lamps: { a: { bri: 10 } }, ...extra }]));
    expect(bad({ override_hand: "yes" })).toHaveLength(1);
    expect(bad({ hand: "sometimes" })).toHaveLength(1);
    expect(bad({ hand: "rebase" })).toHaveLength(1); // not a scheduled scene
    expect(bad({ hand: "pause", override_hand: true })).toEqual([]);
  });

  it("turning override on clears automation may override of the lamps (the block rejects both)", () => {
    const yielding = set([{ id: 1, name: "x", kind: "manual", lamps: { a: { bri: 10, yield: true }, b: { bri: 20 } } }]);
    const withBoth = { ...yielding, scenes: [{ ...yielding.scenes[0], override_hand: true }] };
    expect(problems(withBoth).join()).toContain("overrides manual changes"); // a stored combination is reported
    const s = setOverrideHand(yielding, 1, true);
    expect(s.scenes[0].lamps.a).toEqual({ bri: 10 });
    expect(problems(s)).toEqual([]);
    expect(yielding.scenes[0].lamps.a).toEqual({ bri: 10, yield: true }); // (the input is untouched)
    // the card cannot bring it back while the scene overrides
    const card = { ...cardOf(s.scenes[0].lamps.a), yield: true };
    expect((setCard(s, 1, "a", card).scenes[0].lamps.a as { yield?: boolean }).yield).toBeUndefined();
    expect(problems(setCard(s, 1, "a", card))).toEqual([]);
  });
});
