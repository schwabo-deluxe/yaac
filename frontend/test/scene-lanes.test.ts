import { describe, expect, it } from "vitest";
import { previewLevel, cardOf, colourName } from "../src/model/scene-card";
import {
  addLaneLamp,
  addLanePoint,
  appendLanePoint,
  axisOf,
  blendColour,
  briArea,
  briAt,
  briSegments,
  clockTextOf,
  colourAt,
  colourStops,
  drawBriOf,
  durationText,
  editLanes,
  extendRange,
  entryOfLanes,
  fitRange,
  gapMiddle,
  ghosts,
  lampPrio,
  laneHit,
  lanesIn,
  lanesOf,
  lanesSpan,
  lanesUsable,
  levelAt,
  modesOf,
  moveLanePoint,
  overlapRange,
  panRange,
  placePointTime,
  placePointTimeLinked,
  moveLanePointLinked,
  linkedIndex,
  prioOf,
  prioStep,
  removeLamp,
  removeLanePoint,
  rivalCounts,
  rivals,
  sceneSpan,
  setLaneBri,
  setLaneClock,
  setLaneColour,
  setLaneOn,
  setLaneShape,
  convertsTimes,
  localMinutes,
  setLanesAnchor,
  thinLabels,
  setMode,
  shapeF,
  snap,
  snapBri,
  snapTime,
  standing,
  stepPrio,
  ticks,
  transitionOf,
  zoomRange,
} from "../src/model/scene-lanes";
import { cellState, isLanes, lanesProblems, levelText, problems, setCellState, setKind, swatch, uniqueSceneName, type Entry, type Lanes, type Scene, type SceneSet } from "../src/model/scenes";

const clock = axisOf("clock");
const time = (lamps: Record<string, Entry>, extra: Partial<Scene> = {}): Scene => ({ id: 1, name: "T", kind: "time", lamps, ...extra });
const setOf = (...scenes: Scene[]): SceneSet => ({ scenes, auto_scene: { present: 0, sleep: 0, guests: 0, away: 0, vacation: 0 } });
const entry = (set: SceneSet, lamp = "a", id = 1): Entry => set.scenes.find((s) => s.id === id)!.lamps[lamp];

const CURVE: Entry = { curve: [{ t: 0, bri: 60, ct: 2700 }, { t: 60, bri: 10, ct: 2000 }] };
const LANES: Lanes = {
  bri: [{ t: 0, bri: 0, shape: "smooth" }, { t: 40, bri: 80 }, { t: 120, bri: 20 }],
  colour: [{ t: 20, ct: 3000 }, { t: 100, ct: 2000, shape: "hold" }, { t: 120, hs: [20, 90] }],
};

describe("lanes <-> entry", () => {
  it("reads a curve as a brightness lane and a colour lane at the same times", () => {
    expect(lanesOf(CURVE)).toEqual({ bri: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }], colour: [{ t: 0, ct: 2700 }, { t: 60, ct: 2000 }] });
    expect(lanesOf(undefined)).toBeNull();
    expect(lanesOf({ bri: 50 })).toBeNull();
  });

  it("reads one colour on every point as a single constant stop, and writes it back as the same curve", () => {
    const e: Entry = { curve: [{ t: 0, bri: 60, ct: 2700 }, { t: 30, bri: 40, ct: 2700 }, { t: 60, bri: 10, ct: 2700 }] };
    const l = lanesOf(e)!;
    expect(l.colour).toEqual([{ t: 0, ct: 2700 }]);
    expect(entryOfLanes(l)).toEqual(e);
  });

  it("keeps clock points, start-from-current and colour-only points through a round trip", () => {
    const sun: Entry = { curve: [{ t: 0, bri: null }, { t: 30, bri: 30, ct: 2400 }, { t: 240, at: "22:00", bri: 5, ct: 2000 }] };
    expect(lanesOf(sun, "sunset")).toEqual({
      bri: [{ t: 0, bri: null }, { t: 30, bri: 30 }, { t: 240, at: "22:00", bri: 5 }],
      colour: [{ t: 30, ct: 2400 }, { t: 240, at: "22:00", ct: 2000 }],
    });
    expect(entryOfLanes(lanesOf(sun, "sunset")!)).toEqual(sun);
    const keep: Entry = { curve: [{ t: 0, bri: "keep", rgb: [255, 100, 0] }, { t: 60, bri: "keep", rgb: [255, 0, 0] }] };
    expect(lanesOf(keep)).toEqual({ colour: [{ t: 0, rgb: [255, 100, 0] }, { t: 60, rgb: [255, 0, 0] }] });
    expect(entryOfLanes(lanesOf(keep)!)).toEqual(keep);
    const mixed: Entry = { curve: [{ t: 0, bri: "keep", ct: 2700 }, { t: 30, bri: 30, ct: 2500 }, { t: 60, bri: 10, ct: 2000 }] };
    expect(entryOfLanes(lanesOf(mixed)!)).toEqual(mixed);
  });

  it("reads the short form without touching it", () => {
    const short = { from: { bri: 20, ct: 2200 }, to: { bri: 80, ct: 3000 }, duration: 30, start: 10 } as unknown as Entry;
    expect(lanesOf(short, "clock")).toEqual({ bri: [{ t: 10, bri: 20 }, { t: 40, bri: 80 }], colour: [{ t: 10, ct: 2200 }, { t: 40, ct: 3000 }] });
  });

  it("writes lanes only when a curve cannot say the same", () => {
    expect(entryOfLanes({ bri: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }] })).toEqual({ curve: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }] });
    expect(isLanes(entryOfLanes(LANES))).toBe(true);
    // own times in the colour lane
    expect(entryOfLanes({ bri: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }], colour: [{ t: 0, ct: 2700 }, { t: 30, ct: 2000 }] })).toEqual({
      lanes: { bri: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }], colour: [{ t: 0, ct: 2700 }, { t: 30, ct: 2000 }] },
    });
    // a shape
    expect(isLanes(entryOfLanes({ bri: [{ t: 0, bri: 60, shape: "hold" }, { t: 60, bri: 10 }] }))).toBe(true);
    // "linear" and a shape on the last point are not stored
    expect(entryOfLanes({ bri: [{ t: 0, bri: 60, shape: "linear" }, { t: 60, bri: 10, shape: "hold" }] })).toEqual({ curve: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }] });
    const stored = entryOfLanes({ bri: [{ t: 0, bri: 1, shape: "hold" }, { t: 5, bri: 2, shape: "linear" }, { t: 9, bri: 3, shape: "smooth" }] });
    expect(stored).toEqual({ lanes: { bri: [{ t: 0, bri: 1, shape: "hold" }, { t: 5, bri: 2 }, { t: 9, bri: 3 }] } });
    expect(lanesOf(entryOfLanes(LANES))).toEqual(LANES);
  });

  it("knows which lanes the block accepts", () => {
    expect(lanesUsable(LANES)).toBe(true);
    expect(lanesUsable({ bri: [{ t: 0, bri: 1 }], colour: [{ t: 0, ct: 2700 }] })).toBe(false);
    expect(lanesUsable({ bri: [{ t: 0, bri: "keep" }, { t: 9, bri: 5 }] })).toBe(false);
    expect(lanesUsable({ bri: [{ t: 0, bri: null }, { t: 9, bri: "keep" }], colour: [{ t: 0, ct: 2700 }] })).toBe(false);
    expect(lanesUsable({ colour: [{ t: 0, ct: 2700 }, { t: 9, ct: 2000 }] })).toBe(true);
  });

  it("leaves an entry alone that is not edited, and drops an edit that leaves no usable entry", () => {
    const short = { from: { bri: 20 }, to: { bri: 80 }, duration: 30 } as unknown as Entry;
    const set = setOf(time({ a: short, b: CURVE }));
    const next = moveLanePoint(set, 1, "b", "bri", 0, 5);
    expect(entry(next, "a")).toEqual(short);
    expect(editLanes(set, 1, "b", () => undefined)).toBe(set);
    expect(editLanes(set, 1, "b", (l) => void ((l.bri = [{ t: 0, bri: 5 }]), delete l.colour))).toBe(set);
    const manual = setOf({ id: 1, name: "m", kind: "manual", lamps: { b: { bri: 5 } } });
    expect(editLanes(manual, 1, "b", (l) => void l.bri?.pop())).toBe(manual);
  });
});

describe("evaluation", () => {
  it("shapes the progress of a segment like the block", () => {
    expect(shapeF(undefined, 0.25)).toBe(0.25);
    expect(shapeF("ease_in", 0.25)).toBeCloseTo(0.0625);
    expect(shapeF("ease_out", 0.25)).toBeCloseTo(0.4375);
    expect(shapeF("smooth", 0.5)).toBeCloseTo(0.5);
    expect(shapeF("smooth", 0.25)).toBeCloseTo(0.15625);
  });

  it("gives the brightness of a lane with its shapes, holding the ends", () => {
    expect(briAt(LANES, -10, clock)).toEqual({ bri: 0, keep: false });
    expect(briAt(LANES, 20, clock)).toEqual({ bri: 40, keep: false }); // smooth, half way
    expect(briAt(LANES, 10, clock).bri).toBeCloseTo(12.5, 1);
    expect(briAt(LANES, 80, clock)).toEqual({ bri: 50, keep: false });
    expect(briAt(LANES, 500, clock)).toEqual({ bri: 20, keep: false });
    expect(briAt({}, 5, clock)).toEqual({ bri: 0, keep: true });
    const keep: Lanes = { bri: [{ t: 0, bri: "keep" }, { t: 30, bri: 40 }, { t: 60, bri: 10 }] };
    expect(briAt(keep, 10, clock).keep).toBe(true);
    expect(briAt(keep, 45, clock)).toEqual({ bri: 25, keep: false });
    const cur: Lanes = { bri: [{ t: 0, bri: null }, { t: 30, bri: 40 }] };
    expect(briAt(cur, 10, clock)).toEqual({ bri: 40, keep: false });
    expect(drawBriOf(cur.bri!, 0)).toBe(40);
    expect(drawBriOf(keep.bri!, 0)).toBe(40);
  });

  it("blends the colour of a lane: white and hue directly, mixed modes as rgb, a hold jumps", () => {
    expect(colourAt(LANES, 0, clock)).toEqual({ ct: 3000 });
    expect(colourAt(LANES, 60, clock)).toEqual({ ct: 2500 });
    expect(colourAt(LANES, 110, clock)).toEqual({ ct: 2000 });
    expect(colourAt(LANES, 120, clock)).toEqual({ hs: [20, 90] });
    expect(colourAt({}, 0, clock)).toBeNull();
    expect(blendColour({ hs: [350, 100] }, { hs: [10, 50] }, 0.5)).toEqual({ hs: [0, 75] });
    expect(blendColour({ rgb: [0, 0, 0] }, { hs: [0, 100] }, 0.5)).toEqual({ rgb: [128, 0, 0] });
    expect(blendColour({ ct: 2000 }, { ct: 2000 }, 0.5)).toEqual({ ct: 2000 });
  });

  it("gives the preview level of both lanes at a time", () => {
    expect(levelAt(LANES, 60, clock)).toEqual({ bri: 65, ct: 2500 });
    expect(levelAt({ colour: [{ t: 0, ct: 2700 }, { t: 60, ct: 2000 }] }, 0, clock, 33)).toEqual({ bri: 33, ct: 2700 });
    expect(levelAt({ bri: [{ t: 0, bri: 0 }, { t: 60, bri: 0 }], colour: [{ t: 0, ct: 2700 }] }, 5, clock)).toEqual({ bri: 0 });
    expect(lanesSpan(LANES, clock)).toEqual([0, 120]);
    expect(lanesSpan({}, clock)).toBeNull();
  });

  it("puts clock points of a sunset scene on the axis by their clock time", () => {
    const sun = axisOf("sunset");
    expect(sun({ t: 5, at: "22:00" })).toBe(240);
    expect(axisOf("sunset", 1080)({ t: 30 })).toBe(1110);
  });
});

describe("drawing", () => {
  const X = (t: number) => t;
  const Y = (b: number) => 100 - b;
  it("draws straight, held and curved segments and the held ends", () => {
    const pts: Lanes["bri"] = [{ t: 10, bri: 20, shape: "hold" }, { t: 30, bri: 60 }, { t: 50, bri: 0 }];
    const segs = briSegments(pts!, clock, X, Y, 0, 60);
    expect(segs.map((s) => s.d)).toEqual(["M0.0 80.0H10.0", "M10.0 80.0H30.0V40.0", "M30.0 40.0L50.0 100.0", "M50.0 100.0H60.0"]);
    expect(segs.every((s) => !s.soft)).toBe(true);
    const curved = briSegments([{ t: 0, bri: 0, shape: "smooth" }, { t: 12, bri: 100 }], clock, X, Y);
    expect(curved).toHaveLength(1);
    expect(curved[0].d.split("L")).toHaveLength(13);
    expect(curved[0].d.endsWith("L12.0 0.0")).toBe(true);
    expect(briSegments([], clock, X, Y)).toEqual([]);
    expect(briSegments([{ t: 0, bri: null }, { t: 10, bri: 50 }, { t: 20, bri: "keep" }], clock, X, Y).map((s) => s.soft)).toEqual([true, true]);
  });

  it("closes the area under the brightness down to zero", () => {
    const d = briArea([{ t: 10, bri: 20 }, { t: 30, bri: 60 }], clock, X, Y, 0, 40);
    expect(d).toBe("M0.0 80.0H10.0L30.0 40.0H40.0L40.0 100.0L0.0 100.0Z");
    expect(briArea([], clock, X, Y, 0, 1)).toBe("");
  });

  it("gives the colour lane as gradient stops with a hard edge at a hold", () => {
    const stops = colourStops([{ t: 0, rgb: [255, 0, 0], shape: "hold" }, { t: 50, rgb: [0, 0, 255] }], clock, 0, 100);
    expect(stops[0]).toEqual({ offset: 0, css: "#ff0000" });
    expect(stops.filter((s) => s.offset === 0.5).map((s) => s.css)).toEqual(["#ff0000", "#0000ff"]);
    expect(stops.at(-1)).toEqual({ offset: 1, css: "#0000ff" });
    const blend = colourStops([{ t: 0, rgb: [0, 0, 0] }, { t: 60, rgb: [120, 0, 0] }], clock, 0, 60);
    expect(blend.find((s) => s.offset === 0.5)?.css).toBe("#3c0000");
    expect(colourStops([], clock, 0, 1)).toEqual([]);
  });
});

describe("editing points", () => {
  const set = setOf(time({ a: CURVE }));

  it("adds a brightness point on the line and a colour point with the colour there", () => {
    const b = addLanePoint(set, 1, "a", "bri", 30)!;
    expect(b.index).toBe(1);
    expect(lanesIn(b.set, 1, "a")!.bri).toEqual([{ t: 0, bri: 60 }, { t: 30, bri: 35 }, { t: 60, bri: 10 }]);
    // the colour lane kept its two points: the lanes now have their own times
    expect(isLanes(entry(b.set))).toBe(true);
    const c = addLanePoint(set, 1, "a", "colour", 30)!;
    expect(lanesIn(c.set, 1, "a")!.colour![1]).toEqual({ t: 30, ct: 2350 });
    expect(addLanePoint(set, 1, "a", "bri", 60)).toBeNull(); // a point is there
    expect(addLanePoint(set, 1, "a", "bri", 20, 130)!.set).toHaveProperty("scenes");
    expect(lanesIn(addLanePoint(set, 1, "a", "bri", 20, 130)!.set, 1, "a")!.bri![1].bri).toBe(100);
    expect(addLanePoint(set, 1, "zz", "bri", 20)).toBeNull();
  });

  it("adds no more than 20 points to a lane", () => {
    let cur = set;
    for (let t = 1; t <= 18; t++) cur = addLanePoint(cur, 1, "a", "bri", t)!.set;
    expect(lanesIn(cur, 1, "a")!.bri).toHaveLength(20);
    expect(addLanePoint(cur, 1, "a", "bri", 30)).toBeNull();
  });

  it("a point in front of a start-from-current point becomes the first", () => {
    const s = setOf(time({ a: { curve: [{ t: 10, bri: null }, { t: 60, bri: 40 }] } }));
    expect(lanesIn(addLanePoint(s, 1, "a", "bri", 0, 5)!.set, 1, "a")!.bri).toEqual([{ t: 0, bri: 5 }, { t: 10, bri: 40 }, { t: 60, bri: 40 }]);
  });

  it("moves a point between its neighbours; the other lane stays", () => {
    const next = moveLanePoint(set, 1, "a", "bri", 1, 500, 130);
    expect(lanesIn(next, 1, "a")).toEqual({ bri: [{ t: 0, bri: 60 }, { t: 500, bri: 100 }], colour: [{ t: 0, ct: 2700 }, { t: 60, ct: 2000 }] });
    const three = addLanePoint(set, 1, "a", "bri", 30)!.set;
    expect(lanesIn(moveLanePoint(three, 1, "a", "bri", 1, 200), 1, "a")!.bri![1].t).toBe(59);
    expect(lanesIn(moveLanePoint(three, 1, "a", "bri", 1, -5), 1, "a")!.bri![1].t).toBe(1);
    expect(moveLanePoint(set, 1, "a", "bri", 7, 5)).toBe(set);
    // a colour point takes no brightness
    expect(lanesIn(moveLanePoint(set, 1, "a", "colour", 1, 90, 5), 1, "a")!.colour![1]).toEqual({ t: 90, ct: 2000 });
  });

  it("moves a clock point of a sunset scene with its clock time", () => {
    const s = setOf(time({ a: { curve: [{ t: 0, bri: 30 }, { t: 240, at: "22:00", bri: 5 }] } }, { anchor: "sunset" }));
    const next = moveLanePoint(s, 1, "a", "bri", 1, 270);
    expect(lanesIn(next, 1, "a")!.bri![1]).toEqual({ t: 270, at: "22:30", bri: 5 });
  });

  it("removes a point, the last point of a lane removes the lane, the last curve stays", () => {
    const three = addLanePoint(set, 1, "a", "bri", 30)!.set;
    expect(lanesIn(removeLanePoint(three, 1, "a", "bri", 1), 1, "a")!.bri).toHaveLength(2);
    const oneColour = removeLanePoint(set, 1, "a", "colour", 0);
    expect(lanesIn(oneColour, 1, "a")!.colour).toEqual([{ t: 0, ct: 2000 }]); // (one constant colour: stored on every point)
    const noColour = removeLanePoint(oneColour, 1, "a", "colour", 0);
    expect(entry(noColour)).toEqual({ curve: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }] });
    expect(removeLanePoint(noColour, 1, "a", "bri", 0)).toBe(noColour);
    // without a colour lane a colour-only point becomes a brightness again
    const keep = setOf(time({ a: { lanes: { bri: [{ t: 0, bri: 30 }, { t: 30, bri: "keep" }, { t: 60, bri: 10 }], colour: [{ t: 0, ct: 2700 }] } } }));
    expect(lanesIn(removeLanePoint(keep, 1, "a", "colour", 0), 1, "a")).toEqual({ bri: [{ t: 0, bri: 30 }, { t: 30, bri: 30 }, { t: 60, bri: 10 }] });
  });

  it("sets the shape of a segment (not of the last point)", () => {
    const next = setLaneShape(set, 1, "a", "bri", 0, "hold");
    expect(entry(next)).toEqual({ lanes: { bri: [{ t: 0, bri: 60, shape: "hold" }, { t: 60, bri: 10 }], colour: [{ t: 0, ct: 2700 }, { t: 60, ct: 2000 }] } });
    expect(entry(setLaneShape(next, 1, "a", "bri", 0, "linear"))).toEqual(CURVE);
    expect(setLaneShape(set, 1, "a", "bri", 1, "hold")).toBe(set);
    expect(setLaneShape(set, 1, "a", "bri", 0, "wave" as never)).toBe(set);
  });

  it("sets the colour and what a brightness point is", () => {
    expect(lanesIn(setLaneColour(set, 1, "a", 1, { hs: [10, 90] }), 1, "a")!.colour![1]).toEqual({ t: 60, hs: [10, 90] });
    expect(lanesIn(setLaneBri(set, 1, "a", 1, 150), 1, "a")!.bri![1].bri).toBe(100);
    const cur = setLaneBri(set, 1, "a", 0, null);
    expect(lanesIn(cur, 1, "a")!.bri![0].bri).toBeNull();
    expect(setLaneBri(set, 1, "a", 1, null)).toBe(set); // only the first point
    expect(setLaneBri(cur, 1, "a", 1, "keep")).toBe(cur); // not right after a start-from-current point
    const plain = setOf(time({ a: { curve: [{ t: 5, bri: 60 }, { t: 60, bri: 10 }] } }));
    const keep = setLaneBri(plain, 1, "a", 0, "keep");
    expect(lanesIn(keep, 1, "a")).toEqual({ bri: [{ t: 5, bri: "keep" }, { t: 60, bri: 10 }], colour: [{ t: 5, ct: 2700 }] });
    expect(problems(keep)).toEqual([]);
  });

  it("pins a point to a clock time and frees it again", () => {
    const s = setOf(time({ a: CURVE }, { anchor: "sunset" }));
    const pinned = setLaneClock(s, 1, "a", "bri", 1, "22:00");
    expect(lanesIn(pinned, 1, "a")!.bri![1]).toEqual({ t: 240, at: "22:00", bri: 10 });
    expect(lanesIn(setLaneClock(pinned, 1, "a", "bri", 1, null), 1, "a")!.bri![1]).toEqual({ t: 240, bri: 10 });
    expect(setLaneClock(s, 1, "a", "bri", 1, "nope")).toBe(s);
    const trig = setOf(time({ a: CURVE }, { anchor: "trigger" }));
    expect(setLaneClock(trig, 1, "a", "bri", 1, "22:00")).toBe(trig);
  });

  it("switches a lane off and on", () => {
    const noCol = setLaneOn(set, 1, "a", "colour", false);
    expect(entry(noCol)).toEqual({ curve: [{ t: 0, bri: 60 }, { t: 60, bri: 10 }] });
    expect(lanesIn(setLaneOn(noCol, 1, "a", "colour", true), 1, "a")!.colour).toEqual([{ t: 0, ct: 2700 }]);
    // colour only: the single colour gets a span
    const colourOnly = setLaneOn(setLaneOn(noCol, 1, "a", "colour", true), 1, "a", "bri", false);
    expect(entry(colourOnly)).toEqual({ curve: [{ t: 0, bri: "keep", ct: 2700 }, { t: 60, bri: "keep", ct: 2700 }] });
    expect(setLaneOn(colourOnly, 1, "a", "colour", false)).toBe(colourOnly); // nothing would be left
    expect(lanesIn(setLaneOn(colourOnly, 1, "a", "bri", true), 1, "a")!.bri).toEqual([{ t: 0, bri: 60 }, { t: 60, bri: 60 }]);
    expect(problems(colourOnly)).toEqual([]);
  });

  it("adds and removes a lamp of a time scene", () => {
    const next = addLaneLamp(set, 1, "b");
    expect(entry(next, "b")).toEqual({ curve: [{ t: 0, bri: 60, ct: 2700 }, { t: 60, bri: 10, ct: 2700 }] });
    expect(addLaneLamp(next, 1, "b")).toBe(next);
    const empty = addLaneLamp(setOf(time({}, { anchor: "sunset" })), 1, "x");
    expect(lanesSpan(lanesIn(empty, 1, "x")!, axisOf("sunset"))).toEqual([-30, 180]);
    expect(removeLamp(next, 1, "b").scenes[0].lamps).toEqual({ a: CURVE });
    expect(removeLamp(set, 1, "zz")).toBe(set);
    expect(problems(empty)).toEqual([]);
  });

  it("switches the axis of curves and lanes", () => {
    const s = setOf(time({ a: { lanes: { bri: [{ t: -30, bri: 0 }, { t: 240, at: "22:00", bri: 5 }], colour: [{ t: 0, ct: 2700 }, { t: 30, ct: 2000 }] } }, b: CURVE }, { anchor: "sunset" }));
    const clockSet = setLanesAnchor(s, 1, "clock");
    expect(clockSet.scenes[0].anchor).toBeUndefined();
    expect(lanesIn(clockSet, 1, "a")!.bri).toEqual([{ t: 1050, bri: 0 }, { t: 1320, bri: 5 }]); // -30 min = 17:30
    expect(lanesIn(clockSet, 1, "a")!.colour).toEqual([{ t: 1080, ct: 2700 }, { t: 1110, ct: 2000 }]);
    const back = setLanesAnchor(clockSet, 1, "sunset");
    expect(lanesIn(back, 1, "a")!.bri).toEqual([{ t: -30, bri: 0 }, { t: 240, bri: 5 }]);
    expect(lanesIn(back, 1, "a")!.colour).toEqual([{ t: 0, ct: 2700 }, { t: 30, ct: 2000 }]);
    const trig = setLanesAnchor(s, 1, "trigger");
    expect(lanesIn(trig, 1, "a")).toEqual({ bri: [{ t: 0, bri: 0 }, { t: 270, bri: 5 }], colour: [{ t: 30, ct: 2700 }, { t: 60, ct: 2000 }] });
    expect(problems(trig)).toEqual([]);
    expect(setLanesAnchor(s, 1, "sunset")).toBe(s);
    expect(convertsTimes("sunset", "clock") && convertsTimes("clock", "sunset") && !convertsTimes("sunset", "trigger") && !convertsTimes("clock", "clock")).toBe(true);
    const withWindow = setOf(time({ a: CURVE }, { anchor: "trigger", window: { from: "05:00" } }));
    expect(setLanesAnchor(withWindow, 1, "clock").scenes[0].window).toBeUndefined();
  });
});

describe("other scenes on the same lamp", () => {
  const manual: Scene = { id: 2, name: "Movie", kind: "manual", lamps: { a: { bri: 20, yield: true }, b: { bri: 30 } } };
  const auto: Scene = { id: 3, name: "Motion", kind: "auto", lamps: { a: { bri: 60 } } };
  const night: Scene = { id: 4, name: "Night", kind: "time", lamps: { a: { curve: [{ t: 1290, bri: 30 }, { t: 1410, bri: 3 }] } } };
  const wake: Scene = { id: 5, name: "Wake", kind: "time", anchor: "trigger", prio: 60, lamps: { a: CURVE } };
  const base: Scene = { id: 6, name: "Off", kind: "base", lamps: { a: { bri: 1 } } };
  const eve = time({ a: CURVE, c: CURVE }, { anchor: "sunset", name: "Evening" });
  const set = setOf(eve, manual, auto, night, wake, base);

  it("knows the priority of a scene and of a lamp entry that may be overridden", () => {
    expect([eve, manual, auto, wake].map(prioOf)).toEqual([10, 50, 20, 60]);
    expect(lampPrio(manual, "a")).toBe(15);
    expect(lampPrio(manual, "b")).toBe(50);
  });

  it("lists who wants the lamp too, the strongest first", () => {
    expect(rivals(set, 1, "a").map((r) => [r.scene.name, r.relation])).toEqual([["Wake", "loses"], ["Motion", "loses"], ["Movie", "loses"], ["Night", "tie"]]);
    expect(rivals(set, 3, "a").map((r) => [r.scene.name, r.relation])).toEqual([["Wake", "loses"], ["Movie", "wins"], ["Evening", "wins"], ["Night", "wins"]]);
    expect(rivals(set, 1, "c")).toEqual([]);
    expect(rivals(set, 6, "a")).toEqual([]);
  });

  it("flags a lamp relation that differs from the scene ranking because the entry may be overridden", () => {
    // Movie (50) beats Motion (20) as a scene, but its entry on lamp a yields to automation: on that lamp Motion wins
    expect(standing(set, 2).wins.map((s) => s.name)).toContain("Motion");
    const onA = rivals(set, 2, "a").find((r) => r.scene.name === "Motion")!;
    expect([onA.relation, onA.capped]).toEqual(["loses", true]);
    // the same pair seen from Motion: Motion wins on the lamp although the scene ranking says it loses
    const fromMotion = rivals(set, 3, "a").find((r) => r.scene.name === "Movie")!;
    expect([fromMotion.relation, fromMotion.capped]).toEqual(["wins", true]);
    // lamp b is not overridable: no cap
    expect(rivals(set, 2, "b")).toEqual([]);
    expect(rivals(set, 3, "a").find((r) => r.scene.name === "Wake")!.capped).toBe(false);
  });

  it("counts the rivals by relation", () => {
    expect(rivalCounts(rivals(set, 1, "a"))).toEqual({ wins: 0, loses: 3, tie: 1 });
    expect(rivalCounts([])).toEqual({ wins: 0, loses: 0, tie: 0 });
  });

  it("says who a scene wins over and loses to", () => {
    const st = standing(set, 2);
    expect(st.wins.map((s) => s.name)).toEqual(["Evening", "Motion", "Night"]);
    expect(st.loses.map((s) => s.name)).toEqual(["Wake"]);
    expect(standing(set, 1).tie.map((s) => s.name)).toEqual(["Night"]);
    expect(standing(setOf(eve, { ...manual, lamps: { z: { bri: 1 } } }), 1)).toEqual({ wins: [], loses: [], tie: [] });
  });

  it("makes a scene one step stronger or weaker", () => {
    expect(prioStep(set, 1, 1)).toBe(11); // above the other schedule
    expect(prioStep(set, 3, 1)).toBe(51);
    expect(prioStep(set, 3, -1)).toBe(9);
    expect(prioStep(set, 5, 1)).toBeNull();
    expect(prioStep(set, 6, 1)).toBeNull();
    expect(stepPrio(set, 1, 1).scenes[0].prio).toBe(11);
    expect(standing(stepPrio(set, 1, 1), 1).wins.map((s) => s.name)).toEqual(["Night"]);
    expect(stepPrio(set, 5, 1)).toBe(set);
    expect(prioStep(setOf({ ...eve, prio: 1 }, { ...night, prio: 1 }), 1, -1)).toBeNull();
  });

  it("draws the other schedules of a lamp over this scene's axis", () => {
    const g = ghosts(set, 1, "a");
    expect(g.map((x) => x.scene.name)).toEqual(["Night"]); // the trigger scene has no place on the sunset axis
    expect(g[0].span).toEqual([210, 330]); // 21:30..23:30 with the sunset at 18:00
    expect(g[0].approx).toBe(true);
    expect(g[0].relation).toBe("tie");
    expect(briAt(g[0].lanes, 270, g[0].tOf).bri).toBe(16.5);
    const fromNight = ghosts(set, 4, "a");
    expect(fromNight[0].span).toEqual([1080, 1140]);
    expect(ghosts(set, 2, "a")).toEqual([]);
    const same = ghosts(setOf(eve, { ...night, id: 9, anchor: "sunset" }), 1, "a");
    expect(same[0].approx).toBe(false);
    expect(same[0].span).toEqual([1290, 1410]);
  });

  it("maps house modes to an automatic scene, one scene per mode", () => {
    const other: Scene = { id: 7, name: "Guests", kind: "auto", lamps: {} };
    let s = setMode(setOf(auto, other, manual), 3, "present", true);
    s = setMode(s, 3, "guests", true);
    expect(modesOf(s, 3)).toEqual(["present", "guests"]);
    s = setMode(s, 7, "guests", true);
    expect(modesOf(s, 3)).toEqual(["present"]);
    expect(modesOf(s, 7)).toEqual(["guests"]);
    expect(setMode(s, 3, "guests", false)).toBe(s); // it is not this scene's mode
    expect(modesOf(setMode(s, 3, "present", false), 3)).toEqual([]);
    expect(setMode(s, 2, "present", true)).toBe(s); // not an automatic scene
    expect(problems(s)).toEqual([]);
  });
});

describe("timeline view", () => {
  const eve = time({ a: CURVE }, { anchor: "sunset" });
  it("fits the scene with a margin and at least an hour", () => {
    expect(sceneSpan(eve)).toEqual([0, 60]);
    expect(fitRange(eve)).toEqual([-20, 80]);
    expect(fitRange(time({}))).toEqual([1056, 1404]);
    expect(sceneSpan(time({}))).toBeNull();
    const short = time({ a: { curve: [{ t: 0, bri: 1 }, { t: 5, bri: 2 }] } });
    const r = fitRange(short);
    expect(r[1] - r[0]).toBeGreaterThanOrEqual(60);
  });

  it("zooms around a minute and pans inside the axis", () => {
    expect(zoomRange([0, 100], 0.5, 50, "clock")).toEqual([25, 75]);
    expect(zoomRange([0, 100], 0.5, 0, "clock")).toEqual([0, 50]);
    expect(zoomRange([0, 100], 0.01, 50, "clock")).toEqual([40, 60]);
    const all = zoomRange([0, 100], 1000, 50, "clock");
    expect(all).toEqual([-60, 2940]);
    expect(panRange([0, 100], 30, "clock")).toEqual([30, 130]);
    expect(panRange([0, 100], -500, "clock")).toEqual([-60, 40]);
    expect(panRange([0, 100], -5000, "sunset")).toEqual([-1500, -1400]);
  });

  it("picks ticks and snaps", () => {
    expect(ticks([0, 100], 10)).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect(ticks([-30, 300], 6)).toEqual([0, 60, 120, 180, 240, 300]);
    expect(ticks([0, 2880], 4)).toEqual([0, 720, 1440, 2160, 2880]);
    expect(snap(22)).toBe(20);
    expect(snap(23)).toBe(25);
    expect(snap(22.4, 1)).toBe(22);
  });

  it("finds the widest gap for a new point", () => {
    expect(gapMiddle([{ t: 0, bri: 1 }, { t: 10, bri: 1 }, { t: 60, bri: 1 }], clock, [0, 60])).toBe(35);
    expect(gapMiddle([{ t: 0, ct: 2700 }], clock, [0, 60])).toBe(30);
    expect(gapMiddle([{ t: 30, ct: 2700 }], clock, [0, 60])).toBe(60);
    expect(gapMiddle([], clock, [0, 60])).toBe(30);
  });
});

describe("lanes in the shared scene model (matrix editor)", () => {
  const e = entryOfLanes(LANES);
  const set = setOf(time({ a: e }));

  it("validates lanes like the block", () => {
    expect(problems(set)).toEqual([]);
    const bad = (l: unknown): string[] => lanesProblems("x", l as Lanes);
    expect(bad({})).toHaveLength(1);
    expect(bad({ hue: [] })).toHaveLength(1);
    expect(bad({ bri: [] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: 5 }], colour: [{ t: 0, ct: 2700 }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 60, bri: 5 }, { t: 0, bri: 5 }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: 500 }, { t: 9, bri: 5 }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: 5, shape: "wave" }, { t: 9, bri: 5 }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: 5, ct: 2700 }, { t: 9, bri: 5 }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: 5 }, { t: 9, bri: null }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: "keep" }, { t: 9, bri: 5 }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: 5 }, { t: 9, bri: 5 }], colour: [{ t: 0 }] })).toHaveLength(1);
    expect(bad({ bri: [{ t: 0, bri: 5 }, { t: 9, bri: 5 }], colour: [{ t: 0, ct: 5 }] })).toHaveLength(1);
    expect(bad({ colour: [{ t: 0, ct: 2700 }, { t: 9, ct: 2000 }] })).toEqual([]);
    expect(lanesProblems("x", { bri: [{ t: 0, bri: 5 }, { t: 9, at: "22:00", bri: 5 }] }, "trigger")).toHaveLength(1);
    expect(lanesProblems("x", { bri: [{ t: 0, at: "22:00", bri: 5 }, { t: 9, at: "00:30", bri: 5 }] }, "sunset")).toEqual([]);
    expect(lanesProblems("x", { bri: [{ t: 0, at: "22:00", bri: 5 }, { t: 9, at: "21:00", bri: 5 }] }, "sunset")).toHaveLength(1);
  });

  it("is a curve cell that the matrix keeps", () => {
    expect(cellState(set.scenes[0], "a")).toBe("curve");
    expect(levelText(e)).toBe("Curve, 6 points");
    expect(swatch(e)).toBe(swatch({ bri: 50, ct: 3000 }));
    expect(entry(setCellState(set, 1, "a", "curve"))).toEqual(e);
    expect(cardOf(e).state).toBe("none");
    expect(previewLevel(e)).toBeNull();
  });

  it("becomes a level when the scene stops being a schedule", () => {
    expect(entry(setKind(set, 1, "manual"))).toEqual({ bri: 0, ct: 3000 }); // (the first brightness and the first colour)
  });
});

describe("usability fixes", () => {
  const sunset = (): SceneSet =>
    setOf(time({ a: { lanes: {
      bri: [{ t: -30, bri: 60 }, { t: 100, bri: 20 }],
      colour: [{ t: -30, ct: 2700 }, { t: 40, ct: 2000 }, { t: 100, hs: [0, 100] }],
    } } }, { anchor: "sunset" }));

  it("pins a colour point to the clock and keeps it (and the order of the lane)", () => {
    const s = sunset();
    for (const i of [0, 1, 2]) {
      const pos = lanesIn(s, 1, "a")!.colour![i].t;
      const next = setLaneClock(s, 1, "a", "colour", i, clockTextOf(pos, "sunset"));
      const col = lanesIn(next, 1, "a")!.colour!;
      expect(col).toHaveLength(3);
      expect(col[i].at).toBe(clockTextOf(pos, "sunset"));
      expect(col.map((p) => p.t)).toEqual([-30, 40, 100]); // same minutes, still rising
      expect(problems(next)).toEqual([]);
    }
    // a time that would jump over the neighbour stops next to it
    const far = lanesIn(setLaneClock(s, 1, "a", "colour", 1, "22:00"), 1, "a")!.colour!;
    expect(far.map((p) => p.t)).toEqual([-30, 99 - 1, 100].map((_, k) => far[k].t));
    expect(far[1].t).toBeLessThan(far[2].t);
    expect(far[1].at).toBe(clockTextOf(far[1].t, "sunset"));
    // and frees it again
    const pinned = setLaneClock(s, 1, "a", "colour", 1, "19:00");
    expect(lanesIn(setLaneClock(pinned, 1, "a", "colour", 1, null), 1, "a")!.colour![1].at).toBeUndefined();
  });

  it("keeps the clock pin of a lone colour stop", () => {
    const s = setOf(time({ a: { curve: [{ t: 0, bri: 60, ct: 2700 }, { t: 60, bri: 10, ct: 2700 }] } }, { anchor: "sunset" }));
    const next = setLaneClock(s, 1, "a", "colour", 0, "19:00");
    expect(next).not.toBe(s);
    expect(lanesIn(next, 1, "a")!.colour).toEqual([{ t: 60, at: "19:00", ct: 2700 }]);
    expect(clockTextOf(0, "sunset")).toBe("18:00");
    expect(clockTextOf(-30, "sunset")).toBe("17:30");
  });

  it("appends a point after the last one, with the value there, and extends the span", () => {
    const s = setOf(time({ a: { lanes: { bri: [{ t: 1080, bri: 60 }, { t: 1200, bri: 20 }], colour: [{ t: 1080, ct: 2700 }, { t: 1200, ct: 2200 }] } } }));
    const r = appendLanePoint(s, 1, "a", "bri")!;
    expect(lanesIn(r.set, 1, "a")!.bri).toEqual([{ t: 1080, bri: 60 }, { t: 1200, bri: 20 }, { t: 1230, bri: 20 }]);
    expect(r.index).toBe(2);
    expect(sceneSpan(r.set.scenes[0])).toEqual([1080, 1230]);
    const off = appendLanePoint(s, 1, "a", "bri", 0)!;
    expect(lanesIn(off.set, 1, "a")!.bri![2]).toEqual({ t: 1230, bri: 0 });
    expect(problems(off.set)).toEqual([]);
    const col = appendLanePoint(s, 1, "a", "colour")!;
    expect(lanesIn(col.set, 1, "a")!.colour![2]).toEqual({ t: 1230, ct: 2200 });
    // a click beyond the last point appends there too
    expect(addLanePoint(s, 1, "a", "bri", 1400, 0)!.index).toBe(2);
    // at the end of the axis there is no room
    const end = setOf(time({ a: { curve: [{ t: 2800, bri: 60 }, { t: 2880, bri: 20 }] } }));
    expect(appendLanePoint(end, 1, "a", "bri")).toBeNull();
  });

  it("stores an off value as brightness 0 and keeps it through the entry round trip", () => {
    const s = setOf(time({ a: { curve: [{ t: 1080, bri: 60, ct: 2700 }, { t: 1200, bri: 20, ct: 2200 }] } }));
    const r = appendLanePoint(s, 1, "a", "bri", 0)!;
    expect(lanesIn(r.set, 1, "a")).toEqual({ bri: [{ t: 1080, bri: 60 }, { t: 1200, bri: 20 }, { t: 1230, bri: 0 }], colour: [{ t: 1080, ct: 2700 }, { t: 1200, ct: 2200 }] });
    expect(problems(r.set)).toEqual([]);
    expect(lanesIn(setLaneBri(r.set, 1, "a", 2, 30), 1, "a")!.bri![2].bri).toBe(30);
  });

  it("names colours in plain words", () => {
    expect(colourName({ ct: 2700 })).toBe("2700 K");
    expect(colourName({ hs: [126, 94] })).toBe("Green");
    expect(colourName({ hs: [3, 90] })).toBe("Red");
    expect(colourName({ hs: [10, 90] })).toBe("Orange red");
    expect(colourName({ rgb: [255, 60, 0] })).toBe("Orange red");
    expect(colourName({ hs: [30, 90] })).toBe("Orange");
    expect(colourName({ hs: [220, 80] })).toBe("Light blue");
    expect(colourName({ hs: [240, 80] })).toBe("Blue");
    expect(colourName({ hs: [200, 5] })).toBe("White");
    expect(colourName({ rgb: [0, 255, 0] })).toBe("Green");
    expect(colourName(null)).toBe("");
  });

  it("gives new scenes a unique name", () => {
    const s = setOf(time({}, { name: "New scene" }), time({}, { id: 2, name: "New scene 2" }));
    expect(uniqueSceneName(s, "New scene")).toBe("New scene 3");
    expect(uniqueSceneName(s, "Other")).toBe("Other");
  });
});

describe("second usability round", () => {
  const evening = (): SceneSet =>
    setOf(time({ a: { lanes: { bri: [{ t: 1080, bri: 30 }, { t: 1320, bri: 5 }, { t: 1500, bri: 0 }], colour: [{ t: 1080, ct: 2700 }] } } }));
  const briTimes = (set: SceneSet): number[] => lanesIn(set, 1, "a")!.bri!.map((p) => p.t);

  it("places a typed time inside the gap without re-sorting", () => {
    const r = placePointTime(evening(), 1, "a", "bri", 1, 1300);
    expect(r.status).toBe("ok");
    expect(briTimes(r.set)).toEqual([1080, 1300, 1500]);
  });

  it("re-sorts when the typed time lies past the neighbour (no silent clamp)", () => {
    const r = placePointTime(evening(), 1, "a", "bri", 1, 1560);
    expect(r.status).toBe("reordered");
    expect(r.index).toBe(2);
    expect(lanesIn(r.set, 1, "a")!.bri!.map((p) => p.bri)).toEqual([30, 0, 5]);
    const back = placePointTime(evening(), 1, "a", "bri", 1, 1000);
    expect(back.index).toBe(0);
    expect(briTimes(back.set)).toEqual([1000, 1080, 1500]);
  });

  it("refuses a minute that is taken or off the axis and changes nothing", () => {
    const set = evening();
    expect(placePointTime(set, 1, "a", "bri", 1, 1500)).toMatchObject({ status: "taken", set });
    expect(placePointTime(set, 1, "a", "bri", 1, 5000)).toMatchObject({ status: "range", set });
    expect(placePointTime(set, 1, "a", "bri", 9, 100)).toMatchObject({ status: "range", set });
  });

  it("moves the colour point at the same time along (linked)", () => {
    const set = setOf(time({ a: { lanes: { bri: [{ t: 0, bri: 50 }, { t: 180, bri: 5 }], colour: [{ t: 0, ct: 2700 }, { t: 180, rgb: [255, 0, 0] }] } } }, { anchor: "sunset" }));
    const link = linkedIndex(set, 1, "a", "bri", 1);
    expect(link).toBe(1);
    const r = placePointTimeLinked(set, 1, "a", "bri", 1, 240, link);
    expect(lanesIn(r.set, 1, "a")!.bri![1].t).toBe(240);
    expect(lanesIn(r.set, 1, "a")!.colour![1].t).toBe(240);
    const m = moveLanePointLinked(set, 1, "a", "bri", 1, 120, null, link);
    expect(lanesIn(m, 1, "a")!.colour![1].t).toBe(120);
    expect(lanesIn(placePointTimeLinked(set, 1, "a", "bri", 1, 240, null).set, 1, "a")!.colour![1].t).toBe(180);
    expect(linkedIndex(set, 1, "a", "bri", 0)).toBe(0);
  });

  it("keeps a start-from-current point only as the first one", () => {
    const set = setOf(time({ a: { lanes: { bri: [{ t: 0, bri: null }, { t: 60, bri: 50 }], colour: [{ t: 0, ct: 2700 }] } } }));
    const r = placePointTime(set, 1, "a", "bri", 0, 120);
    expect(r.status).toBe("reordered");
    expect(lanesIn(r.set, 1, "a")!.bri).toEqual([{ t: 60, bri: 50 }, { t: 120, bri: 50 }]);
  });

  it("moves a pinned clock point with its pin on the sunset axis", () => {
    const set = setOf(time({ a: { lanes: { bri: [{ t: 0, bri: 50 }, { t: 240, at: "22:00", bri: 5 }], colour: [{ t: 0, ct: 2700 }] } } }, { anchor: "sunset" }));
    const r = placePointTime(set, 1, "a", "bri", 1, 100);
    expect(r.status).toBe("ok");
    expect(lanesIn(r.set, 1, "a")!.bri![1].at).toBeDefined();
  });

  it("snaps brightness to 1 % (Shift: 5 %) and time to 5 min (Alt: 1 min)", () => {
    expect(snapBri(33.6)).toBe(34);
    expect(snapBri(33.6, true)).toBe(35);
    expect(snapBri(-4)).toBe(0);
    expect(snapBri(104, true)).toBe(100);
    expect(snapTime(1103)).toBe(1105);
    expect(snapTime(1103, true)).toBe(1103);
  });

  it("finds the overlap of two spans", () => {
    expect(overlapRange([0, 100], [50, 200])).toEqual([50, 100]);
    expect(overlapRange([0, 100], [100, 200])).toBeNull();
    expect(overlapRange([0, 100], [300, 400])).toBeNull();
  });

  it("marks a ghost with its real overlap only", () => {
    const set = setOf(
      time({ a: { curve: [{ t: 1080, bri: 30, ct: 2700 }, { t: 1320, bri: 5, ct: 2000 }] } }),
      { ...time({ a: { curve: [{ t: 360, bri: 10, ct: 2000 }, { t: 480, bri: 80, ct: 4000 }] } }), id: 2, name: "Morning" },
      { ...time({ a: { curve: [{ t: 1200, bri: 10, ct: 2000 }, { t: 1400, bri: 80, ct: 4000 }] } }), id: 3, name: "Late" },
    );
    const g = ghosts(set, 1, "a");
    expect(g.find((x) => x.scene.id === 2)!.overlap).toBeNull();
    expect(g.find((x) => x.scene.id === 3)!.overlap).toEqual([1200, 1320]);
  });

  it("formats a duration", () => {
    expect(durationText(45)).toBe("45 min");
    expect(durationText(240)).toBe("4 h");
    expect(durationText(90)).toBe("1 h 30 min");
  });

  it("hits the brightness line within 8 px and the colour bar, nothing else", () => {
    const l = lanesOf({ curve: [{ t: 0, bri: 100, ct: 2700 }, { t: 100, bri: 0, ct: 2000 }] })!;
    const geo = { X: (t: number) => t * 4, unX: (x: number) => x / 4, Y: (b: number) => 100 - b, bar: [9, 22] as [number, number] };
    expect(laneHit(l, "bri", clock, geo, 200, 50)).toBe(true);
    expect(laneHit(l, "bri", clock, geo, 200, 55)).toBe(true);
    expect(laneHit(l, "bri", clock, geo, 200, 80)).toBe(false);
    expect(laneHit(l, "bri", clock, geo, 500, 50)).toBe(false);
    expect(laneHit(l, "colour", clock, geo, 200, 20)).toBe(true);
    expect(laneHit(l, "colour", clock, geo, 200, 60)).toBe(false);
  });

  it("extends a view only as far as a point needs, never jumps", () => {
    const r: [number, number] = [1000, 1400];
    expect(extendRange(r, [1100, 1300], "clock")).toBe(r);
    expect(extendRange(r, null, "clock")).toBe(r);
    expect(extendRange(r, [1100, 1500], "clock")).toEqual([1000, 1520]);
    expect(extendRange(r, [900, 1300], "clock")).toEqual([880, 1400]);
  });

  it("describes the segment after a point", () => {
    const l = lanesOf({ lanes: { bri: [{ t: 1080, bri: 30, shape: "hold" }, { t: 1320, bri: 5 }], colour: [{ t: 1080, ct: 2700 }] } })!;
    expect(transitionOf(l, "bri", 0, clock)).toEqual({ kind: "step", shape: "hold", from: 30, to: 5, minutes: 240 });
    expect(transitionOf(l, "bri", 1, clock)).toBeNull();
    const g = lanesOf({ curve: [{ t: 0, bri: 30, ct: 2700 }, { t: 60, bri: 5, ct: 2000 }] })!;
    expect(transitionOf(g, "colour", 0, clock)).toMatchObject({ kind: "glide", minutes: 60 });
  });
});

describe("thinLabels", () => {
  it("drops labels that would touch the one before and labels wider than the room", () => {
    const items = [{ x: 0, w: 50 }, { x: 40, w: 50 }, { x: 60, w: 50 }, { x: 120, w: 50 }];
    expect(thinLabels(items, 300).map((i) => i.x)).toEqual([0, 60, 120]);
    expect(thinLabels(items, 40)).toEqual([]);
    expect(thinLabels([], 100)).toEqual([]);
  });
});

describe("clock <-> sunset conversion with today's sunset", () => {
  const SUN = 988; // 16:28
  const mk = (pts: { t: number; bri: number }[]) => setOf(time({ a: { lanes: { bri: pts } } }, { anchor: "sunset" }));
  it("uses the given sunset in both directions and the round trip gives the same points", () => {
    const s = mk([{ t: -60, bri: 0 }, { t: 0, bri: 40 }, { t: 180, bri: 5 }]);
    const clock = setLanesAnchor(s, 1, "clock", SUN);
    expect(lanesIn(clock, 1, "a")!.bri!.map((p) => p.t)).toEqual([928, 988, 1168]);
    const back = setLanesAnchor(clock, 1, "sunset", SUN);
    expect(lanesIn(back, 1, "a")!.bri).toEqual([{ t: -60, bri: 0 }, { t: 0, bri: 40 }, { t: 180, bri: 5 }]);
  });
  it("keeps points after midnight (clock axis counts to +1 day)", () => {
    const s = mk([{ t: 0, bri: 40 }, { t: 600, bri: 5 }]); // 26:28 = 02:28 the next day
    const clock = setLanesAnchor(s, 1, "clock", SUN);
    expect(lanesIn(clock, 1, "a")!.bri!.map((p) => p.t)).toEqual([988, 1588]);
    expect(lanesIn(setLanesAnchor(clock, 1, "sunset", SUN), 1, "a")!.bri!.map((p) => p.t)).toEqual([0, 600]);
  });
  it("a pinned point keeps its clock time", () => {
    const s = setOf(time({ a: { lanes: { bri: [{ t: 0, bri: 40 }, { t: 300, at: "22:00", bri: 5 }] } } }, { anchor: "sunset" }));
    expect(lanesIn(setLanesAnchor(s, 1, "clock", SUN), 1, "a")!.bri!.map((p) => p.t)).toEqual([988, 1320]);
  });
});

describe("localMinutes", () => {
  it("reads a Home Assistant time stamp as local time of day, null for anything else", () => {
    const d = new Date(2026, 11, 24, 16, 28, 0);
    expect(localMinutes(d.toISOString())).toBe(988);
    expect(localMinutes("nonsense")).toBeNull();
    expect(localMinutes(undefined)).toBeNull();
  });
});
