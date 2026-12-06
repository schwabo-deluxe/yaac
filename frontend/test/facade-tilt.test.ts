import { describe, expect, it } from "vitest";
import { geometryFromRaw, incidence, isSloped, sunlit, sunlitStrips, sunOnGlass, tiltDeg, type FacadeWindow, type Geometry } from "../src/model/facade";
import { FEATURES, featureLabel } from "../src/model/central";

const WIN: FacadeWindow = { name: "", win_x: 0, win_w: 1, win_bottom: 0, win_top: 1 };
const EX: Geometry = { facade_az: 216, ovh_depth: 2.62, ovh_height: 2.52, wall_l_depth: 1.18, wall_l_height: 0, wall_r_x: 3.39, wall_r_depth: 2.62, wall_r_height: 1.89 };
const EX_WIN: FacadeWindow = { name: "", win_x: 1.05, win_w: 2.34, win_bottom: 0, win_top: 2.1 };

describe("glass inclination (roof windows)", () => {
  it("defaults to a vertical wall", () => {
    expect(tiltDeg({})).toBe(90);
    expect(tiltDeg({ tilt_deg: null })).toBe(90);
    expect(isSloped({})).toBe(false);
    expect(isSloped({ tilt_deg: 90 })).toBe(false);
    expect(isSloped({ tilt_deg: 35 })).toBe(true);
  });

  it("tilt 90 gives exactly the results of the wall over the whole sky", () => {
    for (let elev = -5; elev < 90; elev += 7)
      for (let az = 0; az < 360; az += 11) {
        expect(sunlit({ ...EX, tilt_deg: 90 }, EX_WIN, elev, az)).toBe(sunlit(EX, EX_WIN, elev, az));
        expect(sunlitStrips({ ...EX, tilt_deg: 90 }, EX_WIN, elev, az)).toEqual(sunlitStrips(EX, EX_WIN, elev, az));
      }
  });

  it("mirrors the incidence of the Python model", () => {
    expect(incidence(0, 180, 180, 90)).toBeCloseTo(1, 12);
    expect(incidence(90, 0, 180, 0)).toBeCloseTo(1, 12);
    expect(incidence(60, 180, 180, 30)).toBeCloseTo(1, 12);
    expect(incidence(10, 0, 180, 90)).toBeLessThan(0);
  });

  it("a roof window sees the high sun beside the facade that a wall does not", () => {
    const wall: Geometry = { facade_az: 180 };
    const roof: Geometry = { facade_az: 180, tilt_deg: 30 };
    expect(sunOnGlass(wall, 50, 280)).toBe(false);
    expect(sunOnGlass(roof, 50, 280)).toBe(true);
    expect(sunlit(wall, WIN, 50, 280)).toBe(0);
    expect(sunlit(roof, WIN, 50, 280)).toBe(1);
    expect(sunlit(roof, WIN, 20, 0)).toBe(0); // low sun from the north: behind the roof
    expect(sunOnGlass(roof, -5, 180)).toBe(false);
  });

  it("a sloped window ignores the balcony geometry", () => {
    expect(sunlit({ ...EX, tilt_deg: 30 }, EX_WIN, 40, 216)).toBe(1);
    expect(sunlit(EX, EX_WIN, 40, 216)).toBeLessThan(1);
  });

  it("reads tilt_deg from the dialog fields (empty = none)", () => {
    expect(geometryFromRaw({ facade_az: "180", tilt_deg: "35" }).tilt_deg).toBe(35);
    expect(geometryFromRaw({ tilt_deg: "" }).tilt_deg).toBeNull();
  });
});

describe("central frost and rain", () => {
  it("are features of the shading domain with a label", () => {
    expect(FEATURES.shading).toEqual(expect.arrayContaining(["frost", "rain"]));
    expect(featureLabel("frost")).toBe("Frost protection");
    expect(featureLabel("rain")).toBe("Rain protection");
  });
});
