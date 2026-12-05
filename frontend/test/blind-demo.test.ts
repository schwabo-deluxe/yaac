import { describe, expect, it } from "vitest";
import {
  BlindMotion,
  ClockEstimator,
  clearSky,
  clockText,
  cutoffAngle,
  cutoffTilt,
  DAY_S,
  dayDurationText,
  dayMinutes,
  dayOver,
  dayStart,
  dayTime,
  defaultDate,
  defaultSetup,
  degToTilt,
  DEMO_SPEEDS,
  envAt,
  HEIGHT_MAX_SPEED,
  PRESET_SPEEDS,
  profileAngle,
  rayBlocked,
  RealDriver,
  realOptions,
  seekTo,
  sideScene,
  SLAT_DEFAULTS,
  slatCfg,
  speedAt,
  speedIndex,
  sunAt,
  sunPath,
  sunUpTimes,
  tiltToDeg,
  weatherAt,
  worthSending,
} from "../src/model/blind-demo";
import { sunlit } from "../src/model/facade";

const MUNICH = { lat: 48.14, lon: 11.58 };

describe("the demo day", () => {
  it("defaults to June 21, sunny, someone at home", () => {
    expect(defaultDate(new Date(2026, 11, 5))).toBe("2026-06-21");
    expect(defaultSetup(new Date(2027, 0, 2))).toEqual({ date: "2027-06-21", weather: "sunny", presence: true });
  });

  it("counts minutes from local midnight", () => {
    const d = "2026-06-21";
    expect(dayTime(d, 90) - dayStart(d)).toBe(5400);
    expect(dayMinutes(d, dayTime(d, 725))).toBeCloseTo(725);
    expect(new Date(dayStart(d) * 1000).getHours()).toBe(0);
    expect(clockText(0)).toBe("00:00");
    expect(clockText(14 * 60 + 5.7)).toBe("14:05");
    expect(clockText(5000)).toBe("24:00");
    expect(dayOver(d, dayStart(d) + DAY_S - 0.5)).toBe(true);
    expect(dayOver(d, dayStart(d) + 3600)).toBe(false);
  });
});

describe("sun position of the demo day", () => {
  const date = "2026-06-21";
  const path = sunPath(date, MUNICH, 5);

  it("peaks at the solstice elevation due south", () => {
    const top = path.reduce((a, b) => (b.elev > a.elev ? b : a));
    expect(top.elev).toBeCloseTo(90 - MUNICH.lat + 23.44, 0);
    expect(top.az).toBeGreaterThan(176);
    expect(top.az).toBeLessThan(184);
  });

  it("is up for about 16 hours and moves from east over south to west", () => {
    const up = sunUpTimes(path)!;
    expect((up.set - up.rise) / 60).toBeGreaterThan(15.5);
    expect((up.set - up.rise) / 60).toBeLessThan(16.7);
    const rise = path.find((p) => p.minutes === up.rise)!;
    const set = path.find((p) => p.minutes === up.set)!;
    expect(rise.az).toBeLessThan(70);
    expect(set.az).toBeGreaterThan(290);
    expect(sunAt(date, 0, MUNICH).elev).toBeLessThan(0);
  });

  it("matches the facade preview's almanac at one instant", () => {
    const s = sunAt(date, 13 * 60, MUNICH);
    expect(s.elev).toBeGreaterThan(55);
    expect(s.az).toBeGreaterThan(100);
    expect(s.az).toBeLessThan(260);
  });
});

describe("profile angle and slats", () => {
  it("is the elevation for a sun straight in front, steeper when it comes from the side", () => {
    expect(profileAngle(40, 180, 180)).toBeCloseTo(40);
    const side = profileAngle(40, 240, 180)!;
    expect(side).toBeCloseTo((Math.atan(Math.tan((40 * Math.PI) / 180) / Math.cos((60 * Math.PI) / 180)) * 180) / Math.PI);
    expect(side).toBeGreaterThan(40);
  });

  it("is null at night and for a sun behind the facade", () => {
    expect(profileAngle(-5, 180, 180)).toBeNull();
    expect(profileAngle(30, 0, 180)).toBeNull();
    expect(profileAngle(30, 270, 180)).toBeNull();
  });

  it("converts tilt and angle both ways (0 % closed 80 deg, 50 % horizontal, 100 % -80 deg)", () => {
    expect(tiltToDeg(0, SLAT_DEFAULTS)).toBe(80);
    expect(tiltToDeg(50, SLAT_DEFAULTS)).toBe(0);
    expect(tiltToDeg(100, SLAT_DEFAULTS)).toBe(-80);
    expect(tiltToDeg(150, SLAT_DEFAULTS)).toBe(-80);
    for (const t of [0, 13, 50, 77, 100]) expect(degToTilt(tiltToDeg(t, SLAT_DEFAULTS), SLAT_DEFAULTS)).toBeCloseTo(t);
  });

  it("finds the cut-off angle like the logic (asin(ratio cos p) - p) and the tilt with the margin", () => {
    const a = cutoffAngle(20, SLAT_DEFAULTS);
    expect(a).toBeCloseTo((Math.asin(0.9 * Math.cos((20 * Math.PI) / 180)) * 180) / Math.PI - 20, 6);
    // 42.8 deg with the 5 deg margin = (42.8 - 80) / -160 = 23.3 %
    expect(cutoffTilt(20, SLAT_DEFAULTS)).toBeCloseTo(23.3, 1);
    // a high sun: the most open setting is limited to tilt_max (50 %)
    expect(cutoffTilt(60, SLAT_DEFAULTS)).toBe(50);
    // slats that cannot overlap: closed
    expect(cutoffAngle(0, { ...SLAT_DEFAULTS, slat_ratio: 1.2 })).toBe(80);
    expect(cutoffTilt(0, { ...SLAT_DEFAULTS, slat_ratio: 1.2 })).toBe(0);
  });

  it("the cut-off tilt blocks the ray, a more open one does not", () => {
    const t = cutoffTilt(25, SLAT_DEFAULTS);
    expect(rayBlocked(25, t, SLAT_DEFAULTS)).toBe(true);
    expect(rayBlocked(25, 0, SLAT_DEFAULTS)).toBe(true);
    expect(rayBlocked(25, 50, SLAT_DEFAULTS)).toBe(false);
    expect(rayBlocked(25, 100, SLAT_DEFAULTS)).toBe(false);
  });

  it("takes the numbers of resolved settings and keeps the defaults for the rest", () => {
    const c = slatCfg({ slat_ratio: 0.8, tilt_max: "x", facade_az: 200, other: 3 });
    expect(c.slat_ratio).toBe(0.8);
    expect(c.tilt_max).toBe(SLAT_DEFAULTS.tilt_max);
    expect(c.facade_az).toBe(200);
  });
});

describe("side section", () => {
  const win = { name: "", win_x: 0, win_w: 1.5, win_bottom: 0.1, win_top: 2.1 };
  const geo = { ovh_depth: 1.2, ovh_height: 2.4, wall_l_depth: 1.5, wall_l_height: 1.1, facade_az: 180 };
  const cfg = SLAT_DEFAULTS;

  it("an open blind has no slats and a ray that falls at the profile angle", () => {
    const s = sideScene(geo, win, 40, 180, 100, 50, cfg, 1);
    expect(s.blind).toBeNull();
    expect(s.slats).toEqual([]);
    expect(s.profile).toBeCloseTo(40);
    const r = s.ray!;
    expect(Math.atan2(r.y0 - r.y1, r.x1 - r.x0) * (180 / Math.PI)).toBeCloseTo(40);
    expect(s.blocked).toBe(false);
    expect(s.ceiling).toEqual({ depth: 1.2, height: 2.4 });
  });

  it("a lowered blind hangs from the top of the glass, its length follows the position", () => {
    const half = sideScene(geo, win, 40, 180, 50, 50, cfg, 1);
    expect(half.blind!.top).toBe(2.1);
    expect(half.blind!.bottom).toBeCloseTo(1.1);
    const down = sideScene(geo, win, 40, 180, 0, 50, cfg, 1);
    expect(down.blind!.bottom).toBeCloseTo(0.1);
    expect(down.slats.length).toBeGreaterThan(half.slats.length);
    expect(down.slats.length).toBe(20); // 2 m of glass, one slat every 10 cm
  });

  it("draws the slats at the angle of the tilt (outer edge lower for a positive angle)", () => {
    const flat = sideScene(geo, win, 40, 180, 0, 50, cfg, 1).slats[3];
    expect(flat.y0).toBeCloseTo(flat.y1);
    const closed = sideScene(geo, win, 40, 180, 0, 0, cfg, 1);
    expect(closed.slatAngle).toBe(80);
    const sl = closed.slats[3];
    expect(sl.y0).toBeLessThan(sl.y1); // x0 is the outer end (left): lower
    expect(sl.x1 - sl.x0).toBeLessThan(flat.x1 - flat.x0);
    const opened = sideScene(geo, win, 40, 180, 0, 100, cfg, 1).slats[3];
    expect(opened.y0).toBeGreaterThan(opened.y1);
  });

  it("blocks the ray with the cut-off slats and lets it through when they are more open", () => {
    const p = profileAngle(30, 180, 180)!;
    expect(sideScene(geo, win, 30, 180, 0, cutoffTilt(p, cfg), cfg, 1).blocked).toBe(true);
    expect(sideScene(geo, win, 30, 180, 0, 50, cfg, 1).blocked).toBe(false);
    expect(sideScene(geo, win, 30, 180, 0, 100, cfg, 1).blocked).toBe(false);
    expect(sideScene(geo, win, 30, 180, 0, 100, cfg, 1).slats.length).toBeGreaterThan(0);
  });

  it("keeps the start of a steep ray inside the drawing", () => {
    const steep = sideScene(geo, win, 70, 180, 100, 50, cfg, 1, 2.8);
    expect(steep.ray!.y0).toBeLessThanOrEqual(2.8 + 1e-9);
    expect(steep.ray!.y0).toBeGreaterThan(steep.ray!.y1);
    const low = sideScene(geo, win, 20, 180, 100, 50, cfg, 1, 2.8);
    expect(Math.hypot(low.ray!.x1 - low.ray!.x0, low.ray!.y0 - low.ray!.y1)).toBeCloseTo(2.4);
  });

  it("has no ray for a sun behind the facade or below the horizon", () => {
    expect(sideScene(geo, win, 30, 20, 0, 50, cfg, 0).ray).toBeNull();
    expect(sideScene(geo, win, -4, 180, 0, 50, cfg, 0).ray).toBeNull();
    expect(sideScene(geo, win, -4, 180, 0, 50, cfg, 0).profile).toBeNull();
  });

  it("takes the side wall the sun comes from and the facade azimuth of the geometry", () => {
    expect(sideScene(geo, win, 30, 140, 100, 50, cfg, 1).wall).toEqual({ depth: 1.5, height: 1.1 });
    expect(sideScene(geo, win, 30, 220, 100, 50, cfg, 1).wall).toBeNull();
    const east = sideScene({ ...geo, facade_az: 90 }, win, 30, 90, 100, 50, cfg, 1);
    expect(east.profile).toBeCloseTo(30);
    expect(sideScene({}, win, 30, 180, 100, 50, cfg, 1).ceiling).toBeNull();
  });

  it("carries the lit share of the balcony model", () => {
    const lit = sunlit(geo, win, 60, 180);
    expect(sideScene(geo, win, 60, 180, 100, 50, cfg, lit).lit).toBe(lit);
  });
});

describe("weather of the day", () => {
  it("clear sky follows the elevation", () => {
    expect(clearSky(-3)).toBe(0);
    expect(clearSky(90)).toBeCloseTo(1000);
    expect(clearSky(30)).toBeLessThan(clearSky(60));
  });

  it("sunny and hot at noon, a fifth of the sun and cool when cloudy, nothing at night", () => {
    const s = weatherAt("sunny", 60);
    expect(s.t_max).toBe(30);
    expect(s.sun).toBeGreaterThan(800);
    expect(s.t_room).toBeGreaterThan(24);
    const c = weatherAt("cloudy", 60);
    expect(c.sun).toBeCloseTo(s.sun * 0.2, -1);
    expect(c.t_max).toBeLessThan(20);
    expect(c.gust).toBeGreaterThan(s.gust);
    expect(weatherAt("sunny", -10).sun).toBe(0);
  });

  it("the env of a moment carries sun, weather and presence", () => {
    const e = envAt({ date: "2026-06-21", weather: "sunny", presence: false }, 13 * 60, MUNICH);
    expect(e.elev).toBeGreaterThan(55);
    expect(e.presence).toBe(false);
    expect(e.home).toBe(0);
    expect(envAt(defaultSetup(new Date(2026, 0, 1)), 13 * 60, MUNICH).home).toBe(1);
  });

  it("only sends a value again when it moved enough", () => {
    expect(worthSending("sun", 100, undefined)).toBe(true);
    expect(worthSending("sun", 105, 100)).toBe(false);
    expect(worthSending("sun", 110, 100)).toBe(true);
    expect(worthSending("presence", false, true)).toBe(true);
    expect(worthSending("presence", true, true)).toBe(false);
  });
});

describe("speed and clock", () => {
  it("offers the presets 1, 10, 60 and 720 and the slider steps include them", () => {
    expect([...PRESET_SPEEDS]).toEqual([1, 10, 60, 720]);
    for (const p of PRESET_SPEEDS) expect(DEMO_SPEEDS).toContain(p);
    expect(DEMO_SPEEDS[0]).toBe(1);
    expect(DEMO_SPEEDS[DEMO_SPEEDS.length - 1]).toBe(720);
  });

  it("snaps to the nearest slider step and back", () => {
    expect(speedAt(0)).toBe(1);
    expect(speedAt(99)).toBe(720);
    expect(speedAt(-4)).toBe(1);
    expect(speedAt(speedIndex(60))).toBe(60);
    expect(speedAt(speedIndex(700))).toBe(720);
    expect(speedAt(speedIndex(45))).toBe(60);
  });

  it("says how long a day takes", () => {
    expect(dayDurationText(720)).toBe("2 min");
    expect(dayDurationText(60)).toBe("24 min");
    expect(dayDurationText(1)).toBe("24 h");
  });

  it("estimates the clock between messages and stops when paused or when the server stalls", () => {
    const c = new ClockEstimator();
    c.update(1000, 60, true, 10_000);
    expect(c.estimate(10_000)).toBe(1000);
    expect(c.estimate(10_300)).toBeCloseTo(1018);
    expect(c.estimate(20_000)).toBeCloseTo(1000 + 0.6 * 60); // at most 600 ms ahead
    c.update(2000, 60, false, 30_000);
    expect(c.estimate(30_500)).toBe(2000);
  });
});

describe("timeline", () => {
  const d = "2026-06-21";
  it("jumps ahead, starts again for a time in the past, does nothing for the same time", () => {
    const now = dayTime(d, 8 * 60);
    expect(seekTo(d, now, 10 * 60)).toEqual({ kind: "jump", seconds: 2 * 3600 });
    expect(seekTo(d, now, 6 * 60)).toEqual({ kind: "restart", seconds: 6 * 3600 });
    expect(seekTo(d, now, 8 * 60)).toEqual({ kind: "none" });
    expect(seekTo(d, now, -50)).toEqual({ kind: "restart", seconds: 0 });
    expect(seekTo(d, now, 5000)).toEqual({ kind: "jump", seconds: 16 * 3600 });
  });
});

describe("travel animation", () => {
  it("takes the travel time for the whole way and half of it for half the way", () => {
    const m = new BlindMotion(100, 50, 30);
    m.command(100, 0, null);
    expect(m.step(100).pos).toBe(100);
    expect(m.step(115).pos).toBeCloseTo(50);
    expect(m.step(115).moving).toBe(true);
    expect(m.step(130).pos).toBe(0);
    expect(m.step(130).moving).toBe(false);
    expect(m.step(500).pos).toBe(0);
  });

  it("goes up again from where it is and a part way takes a part of the time", () => {
    const m = new BlindMotion(100, 50, 30);
    m.command(0, 0, null);
    m.command(15, 100, null); // half way down, back up
    expect(m.pos).toBeCloseTo(50);
    expect(m.step(30).pos).toBeCloseTo(100);
    const n = new BlindMotion(100, 50, 30);
    n.command(0, 40, null); // 60 % of the way
    expect(n.step(17.9).pos).toBeGreaterThan(40);
    expect(n.step(18).pos).toBe(40);
  });

  it("keeps the slats on their own pace", () => {
    const m = new BlindMotion(100, 50, 30, 4);
    m.command(0, null, 0);
    expect(m.step(1).tilt).toBeCloseTo(25); // half of the range takes half of 4 s
    expect(m.step(2).tilt).toBe(0);
    expect(m.step(4).pos).toBe(100);
    expect(m.target).toEqual({ pos: 100, tilt: 0 });
  });

  it("a travel time of 1 s over a day at 720x is a single jump of the model (simulated seconds)", () => {
    const m = new BlindMotion(100, 50, 30);
    m.command(0, 0, null);
    expect(m.arrived(29.9)).toBe(false);
    expect(m.arrived(30)).toBe(true);
    m.travel = 0.5;
    m.command(40, 100, null);
    expect(m.step(40.5).pos).toBe(100);
  });

  it("ignores commands to where it already goes", () => {
    const m = new BlindMotion(100, 50, 30);
    m.command(0, 0, null);
    m.command(10, 0, null);
    expect(m.step(30).pos).toBe(0);
  });
});

describe("real devices", () => {
  const ok = { speed: 10, hasTilt: true, hasPos: true, saved: true };

  it("can be switched on for a saved plan with the outputs, up to 60x for the height", () => {
    const o = realOptions(ok);
    expect(o.slats.enabled && o.height.enabled).toBe(true);
    expect(realOptions({ ...ok, speed: HEIGHT_MAX_SPEED })).toMatchObject({ height: { enabled: true } });
  });

  it("refuses the height above 60x but keeps the slats", () => {
    const o = realOptions({ ...ok, speed: 120 });
    expect(o.slats.enabled).toBe(true);
    expect(o.height.enabled).toBe(false);
    expect(o.height.reason).toMatch(/60×/);
    expect(realOptions({ ...ok, speed: 720 }).slats.enabled).toBe(true);
  });

  it("needs a saved plan and the cover outputs", () => {
    const unsaved = realOptions({ ...ok, saved: false });
    expect(unsaved.slats.enabled || unsaved.height.enabled).toBe(false);
    expect(unsaved.slats.reason).toMatch(/Save the plan/);
    const noTilt = realOptions({ ...ok, hasTilt: false });
    expect(noTilt.slats.enabled).toBe(false);
    expect(noTilt.height.enabled).toBe(true);
    const none = realOptions({ ...ok, hasTilt: false, hasPos: false });
    expect(none.slats.enabled || none.height.enabled).toBe(false);
  });

  it("sends the slats at most every 5 s and only for a real change", () => {
    const d = new RealDriver();
    d.set(true, false);
    expect(d.next(0, 50, 100)).toEqual([{ kind: "tilt", value: 50 }]); // at once on start
    expect(d.next(1000, 30, 100)).toEqual([]); // too soon
    expect(d.next(4999, 30, 100)).toEqual([]);
    expect(d.next(5000, 30, 100)).toEqual([{ kind: "tilt", value: 30 }]);
    expect(d.next(11000, 30.5, 100)).toEqual([]); // less than 2 %
    expect(d.next(12000, 20.4, 100)).toEqual([{ kind: "tilt", value: 20 }]);
  });

  it("sends the height only when its target changes and only when switched on", () => {
    const d = new RealDriver();
    d.set(true, false);
    expect(d.next(0, 50, 0).map((w) => w.kind)).toEqual(["tilt"]);
    d.set(true, true);
    expect(d.next(1, 50, 0)).toEqual([{ kind: "position", value: 0 }]);
    expect(d.next(2, 50, 0)).toEqual([]);
    expect(d.next(3, 50, 100)).toEqual([{ kind: "position", value: 100 }]);
    d.set(false, false);
    expect(d.next(60000, 10, 0)).toEqual([]);
  });
});
