import { describe, expect, it } from "vitest";
import {
  extent,
  geometryFromRaw,
  localMs,
  nextWindow,
  parseWindows,
  relAzimuth,
  sunlit,
  sunlitStrips,
  sunPosition,
  timeText,
  topViewDir,
  windowLabel,
  windowProblems,
  windowsText,
  type FacadeWindow,
  type Geometry,
} from "../src/model/facade";

/** Reference values from the Python model (blocks/facade.py: sunlit, engine/calendar.py: sun_position). */
const POS: [number, number, number, number, number][] = [
  [1797847200000.0, 48.14, 11.58, 16.639805, 162.86013],
  [1782041400000.0, 48.14, 11.58, 65.127954, 187.930301],
  [1773994500000.0, 52.52, 13.4, 25.521613, 128.757196],
  [1788281100000.0, -33.9, 151.2, -43.2131, 113.485525],
];

/** The README example: the balcony facing 216° and its two windows. */
const EX: Geometry = { facade_az: 216, ovh_depth: 2.62, ovh_height: 2.52, wall_l_depth: 1.18, wall_l_height: 0, wall_r_x: 3.39, wall_r_depth: 2.62, wall_r_height: 1.89 };
const L: FacadeWindow = { name: "left", win_x: 0, win_w: 1.05, win_bottom: 0, win_top: 2.1 };
const R: FacadeWindow = { name: "right", win_x: 1.05, win_w: 2.34, win_bottom: 0, win_top: 2.1 };
const W: FacadeWindow = { name: "", win_x: 0.2, win_w: 1.0, win_bottom: 0, win_top: 2.2 };

const LIT: [Geometry, FacadeWindow, number, number, number][] = [
  [EX, L, 16.6, 162.9, 0.0],
  [EX, R, 16.6, 162.9, 0.435411147],
  [EX, L, 16.3, 198.7, 0.511177524],
  [EX, R, 16.3, 198.7, 0.817884038],
  [EX, R, 9.1, 218.5, 0.951715125],
  [EX, R, 5.8, 224.6, 0.844555084],
  [EX, R, 13.3, 233.3, 0.615881771],
  [EX, L, 65.1, 187.9, 0.0],
  [{ ovh_depth: 1.0, ovh_height: 2.45 }, W, 18.4, 180.0, 0.962429216],
  [{ wall_l_depth: 1.5, wall_l_height: 1.0, facade_az: 180 }, W, 18.0, 120.0, 0.664831574],
  [{ wall_r_x: 1.4, wall_r_depth: 1.5, wall_r_height: 0.8, facade_az: 180 }, W, 25.0, 235.0, 0.817490717],
  [{ ovh_depth: 0.5, wall_l_depth: 0.4, wall_r_x: 3.0, wall_r_depth: 0.6, facade_az: 90 }, { name: "", win_x: 0.5, win_w: 2.0, win_bottom: 0.8, win_top: 2.0 }, 30.0, 60.0, 0.722222222],
];

describe("facade sun position", () => {
  it("matches the Python almanac", () => {
    for (const [ms, lat, lon, elev, az] of POS) {
      const p = sunPosition(ms, lat, lon);
      expect(p.elev).toBeCloseTo(elev, 4);
      expect(p.az).toBeCloseTo(az, 4);
    }
  });

  it("relative azimuth: < 0 = from the left, wraps around", () => {
    expect(relAzimuth(150, 216)).toBeCloseTo(-66);
    expect(relAzimuth(10, 350)).toBeCloseTo(20);
    expect(relAzimuth(350, 10)).toBeCloseTo(-20);
  });
});

describe("facade sunlit share", () => {
  it("matches the Python model of the blind template", () => {
    for (const [geo, win, elev, az, lit] of LIT) expect(sunlit(geo, win, elev, az)).toBeCloseTo(lit, 8);
  });

  it("no sun on the facade, no geometry, no glass height", () => {
    expect(sunlit({}, W, -1, 180)).toBe(0);
    expect(sunlit({}, W, 30, 0)).toBe(0);
    expect(sunlit({}, W, 30, 180)).toBe(1);
    expect(sunlit({}, { ...W, win_top: 0 }, 30, 180)).toBe(1);
    // facade_az of the block wins over the fallback; without it the fallback counts
    expect(sunlit({ facade_az: 0 }, W, 30, 180, 180)).toBe(0);
    expect(sunlit({ facade_az: null }, W, 30, 0, 0)).toBeCloseTo(1, 12);
  });

  it("strips cover the glass; the left wall shades the left window on a winter morning", () => {
    const s = sunlitStrips(EX, L, 16.6, 162.9);
    expect(s.strips).toHaveLength(16);
    expect(s.strips[0].x0).toBe(0);
    expect(s.strips[15].x1).toBeCloseTo(1.05);
    expect(s.strips.every((st) => st.top <= st.bot)).toBe(true);
    const r = sunlitStrips(EX, R, 16.6, 162.9);
    // the wall's shadow falls towards the right: more glass lit further from the wall
    const lit = r.strips.map((st) => Math.max(0, st.top - st.bot));
    expect(lit[15]).toBeGreaterThan(lit[0]);
    // the ceiling cuts every strip at the same height
    expect(new Set(r.strips.map((st) => st.top.toFixed(6))).size).toBe(1);
  });
});

describe("facade editing", () => {
  it("windows from JSON, skipping what is not a window", () => {
    expect(parseWindows(windowsText([L, R]))).toEqual([L, R]);
    expect(parseWindows('[{"win_w": 1}, 3]')).toEqual([{ name: "", win_x: 0, win_w: 1, win_bottom: 0, win_top: 0 }]);
    expect(parseWindows("")).toEqual([]);
    expect(parseWindows("{")).toBeNull();
    expect(parseWindows('{"a": 1}')).toBeNull();
  });

  it("geometry from the raw fields", () => {
    const g = geometryFromRaw({ ovh_depth: "2,62", wall_r_x: "3.39", facade_az: "" });
    expect(g.ovh_depth).toBe(2.62);
    expect(g.wall_r_x).toBe(3.39);
    expect(g.wall_l_depth).toBe(0);
    expect(g.facade_az).toBeNull();
    expect(geometryFromRaw({ facade_az: "216" }).facade_az).toBe(216);
  });

  it("a new window follows the last one", () => {
    expect(nextWindow([], "a")).toEqual({ name: "a", win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 });
    expect(nextWindow([L], "b")).toEqual({ ...L, name: "b", win_x: 1.05 });
  });

  it("window labels: number (1 = first) and name", () => {
    expect(windowLabel({ ...L, name: "left" }, 0)).toBe("1 left");
    expect(windowLabel({ ...L, name: "  " }, 1)).toBe("2");
    expect(windowLabel({ ...L, name: "" }, 4)).toBe("5");
  });

  it("window problems", () => {
    expect(windowProblems(L)).toEqual([]);
    expect(windowProblems({ ...L, win_x: -1 })).toEqual(["win_x"]);
    expect(windowProblems({ ...L, win_top: 0 })).toEqual(["top"]);
  });
});

describe("facade drawing helpers", () => {
  it("extent covers walls, windows and ceiling", () => {
    expect(extent(EX, [L, R])).toEqual({ x0: 0, x1: 3.39, depth: 2.62, height: 2.52 });
    expect(extent({}, [])).toEqual({ x0: 0, x1: 1, depth: 0.5, height: 2 });
  });

  it("top view: the facade normal points up, its right side to the right", () => {
    const up = topViewDir(216, 216);
    expect(up.dx).toBeCloseTo(0);
    expect(up.dy).toBeCloseTo(-1);
    const right = topViewDir(306, 216);
    expect(right.dx).toBeCloseTo(1);
    expect(right.dy).toBeCloseTo(0);
  });

  it("local time", () => {
    const ms = localMs("2026-12-21", 11 * 60 + 5);
    const d = new Date(ms);
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 21, 11, 5]);
    expect(timeText(605)).toBe("10:05");
  });
});
