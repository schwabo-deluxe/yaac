import { describe, expect, it } from "vitest";
import { flatCurve, isLearnCurve, learnAtPort, learnSlots, parseLearnCurve, shownCurve } from "../src/model/learn-curve";

describe("SETPOINT_LEARN curves in the properties", () => {
  it("knows its curve params", () => {
    const e = (type: string) => ({ type, params: {} });
    expect(isLearnCurve(e("SETPOINT_LEARN"), "curve_heat")).toBe(true);
    expect(isLearnCurve(e("SETPOINT_LEARN"), "curve_cool")).toBe(true);
    expect(isLearnCurve(e("SETPOINT_LEARN"), "question")).toBe(false);
    expect(isLearnCurve(e("INTERP"), "curve_heat")).toBe(false);
  });

  it("finds the curves of a block type instance by its type params", () => {
    const e = { type: "USER:learn_ask", params: { "@lrn.curve_heat": "" }, learn: { prefix: "@lrn.", at: "a_at", outputs: { CURVE_HEAT: "a_ch" } } };
    expect(learnSlots(e)).toEqual([{ key: "@lrn.curve_heat", output: "a_ch", ofs: "@lrn.ofs_heat", grid: { min: "@lrn.at_min", max: "@lrn.at_max", step: "@lrn.at_step" } }]);
    expect(isLearnCurve(e, "@lrn.curve_heat")).toBe(true);
    expect(isLearnCurve(e, "@lrn.curve_cool")).toBe(false);
    expect(learnAtPort(e)).toBe("a_at");
    expect(learnSlots({ type: "USER:x", params: {} })).toEqual([]);
  });

  it("checks a curve param, empty = not set by hand", () => {
    expect(parseLearnCurve("", "")).toEqual({ ok: true, value: undefined });
    expect(parseLearnCurve("  ", "")).toEqual({ ok: true, value: undefined });
    expect(parseLearnCurve("-10:1; 20:0", "")).toEqual({ ok: true, value: "-10:1; 20:0" });
    expect(parseLearnCurve("20:0; -10:1", "")).toEqual({ ok: true, value: "-10:1; 20:0" });
    expect(parseLearnCurve("1:2", "").ok).toBe(false);
    expect(parseLearnCurve("a:2; 3:4", "").ok).toBe(false);
  });

  it("builds the flat curve of the grid like the block", () => {
    expect(flatCurve(-15, 25, 5, 0)).toBe("-15:0; -10:0; -5:0; 0:0; 5:0; 10:0; 15:0; 20:0; 25:0");
    expect(flatCurve("0", "7", "5", "0,5")).toBe("0:0.5; 5:0.5; 7:0.5");
    // empty dialog fields = the defaults
    expect(flatCurve("", "", "", "")).toBe(flatCurve(-16, 32, 4, 0));
    // a bad grid falls back to the default one
    expect(flatCurve(0, 100, 1, 1).split(";")).toHaveLength(13);
  });

  it("shows the edit, else the learned curve, else the param, else the flat curve", () => {
    const flat = "-15:0; 25:0";
    const live = "-16:0.5; 32:0";
    expect(shownCurve({ param: "-15:1; 25:1", touched: true, live, flat })).toBe("-15:1; 25:1");
    expect(shownCurve({ param: "-15:1; 25:1", touched: false, live, flat })).toBe(live);
    expect(shownCurve({ param: "-15:1; 25:1", touched: false, live: undefined, flat })).toBe("-15:1; 25:1");
    expect(shownCurve({ param: "", touched: false, live: null, flat })).toBe(flat);
  });
});
