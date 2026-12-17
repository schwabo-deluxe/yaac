import { describe, expect, it } from "vitest";
import {
  PreviewThrottle,
  addCycleColour,
  addPoint,
  anchorOf,
  cardOf,
  duplicateScene,
  entryOfCard,
  favColours,
  hsToRgb,
  hsToWheel,
  movePoint,
  normalizeShort,
  parseTimeText,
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
  setPointColour,
  shortToCurve,
  startCycle,
  timeText,
  wheelToHs,
  type PreviewLevel,
} from "../src/model/scene-card";
import { curveProblems, parseSet, problems, type CurveEntry, type SceneSet } from "../src/model/scenes";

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

  it("time text of the axes", () => {
    expect(timeText(450, "clock")).toBe("07:30");
    expect(timeText(1500, "clock")).toBe("01:00 +1");
    expect(timeText(30, "sunset")).toBe("+30 min");
    expect(timeText(-45, "sunset")).toBe("−45 min");
    expect(parseTimeText("7:30", "clock")).toBe(450);
    expect(parseTimeText("−45 min", "sunset")).toBe(-45);
    expect(parseTimeText("abc", "clock")).toBeNull();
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
