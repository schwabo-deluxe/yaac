import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { ClockEstimator } from "../src/model/blind-demo";
import { blindWiring, daySeries, posActions, seriesFor, startActions } from "../src/model/blind-demo-wiring";
import { traceSinks, traceSource } from "../src/model/jumps";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type PlanData } from "../src/model/types";
import realFixture from "./fixtures/blinds-real-plan.json";

const cat = catalogMap(CATALOG);

/** A sanitized room plan with the blinds spread over sheets and wired through jump marks. */
export const realPlan = (): PlanData => {
  const p = emptyPlan("room", "Room");
  const f = realFixture as unknown as PlanData;
  p.blocks = structuredClone(f.blocks);
  p.wires = structuredClone(f.wires);
  p.sheets = structuredClone(f.sheets);
  return p;
};

describe("a real room plan: env, feedback and covers behind jump marks", () => {
  it("finds the env PACK through the jump pair on another sheet", () => {
    const w = blindWiring(realPlan(), "jal_blinds", cat)!;
    expect(w.env.kind).toBe("pack");
    if (w.env.kind !== "pack") throw new Error();
    expect(w.env.pack).toBe("jal_env");
    const by = Object.fromEntries(w.env.sources.map((s) => [s.key, s]));
    expect(by.elev).toMatchObject({ block: "jal_sun", port: "ELEV" });
    expect(by.t_max).toMatchObject({ block: "jal_tmax" });
    expect(by.gust).toMatchObject({ block: "jal_boe", port: "OUT" });
    expect(by.wind_ok).toMatchObject({ block: "jal_boe", port: "VALID" });
    expect(w.sunBlock).toBe(true);
    expect(w.posIn.links?.block).toBe("jal_pos_l");
    expect(w.posIn.rechts?.block).toBe("jal_pos_r");
  });

  it("finds both covers behind status -> jumps -> UNPACK -> COVER", () => {
    const w = blindWiring(realPlan(), "jal_blinds", cat)!;
    expect(w.covers.links).toEqual({
      pos: { block: "jal_cov_l/set_pos", entity: "cover.test_links" },
      tilt: { block: "jal_cov_l/set_tilt", entity: "cover.test_links" },
    });
    expect(w.covers.rechts?.pos?.entity).toBe("cover.test_rechts");
    expect(w.covers.rechts?.tilt?.block).toBe("jal_cov_r/set_tilt");
    expect(w.unclear).toEqual([]);
  });

  it("reports a value that reaches two covers as unclear", () => {
    const p = realPlan();
    p.blocks.push({ id: "dup", type: "OUT_REAL", x: 0, y: 0, params: { entity_id: "cover.test_x", cover: "position" } } as never);
    p.wires.push({ from: ["jal_out", "pos_links"], to: ["dup", "IN"] });
    const w = blindWiring(p, "jal_blinds", cat)!;
    expect(w.unclear).toEqual(["links"]);
    expect(w.covers.links).toBeUndefined();
  });

  it("follows jump marks in both directions", () => {
    const p = realPlan();
    expect(traceSource(p, "jal_blinds", "env")).toMatchObject({ block: { id: "jal_env" }, port: "OUT" });
    expect(traceSource(p, "jal_blinds", "tilt_ofs")?.block.id).toBeTruthy();
    expect(traceSource(p, "jal_blinds", "nope")).toBeUndefined();
    const sinks = traceSinks(p, "jal_env", "OUT").map((e) => e.block.id);
    expect(sinks).toEqual(expect.arrayContaining(["jal_blinds", "tap_pos", "prv_umg"]));
  });

  it("copes with a jump loop and an unwired jump", () => {
    const p = emptyPlan("x", "x");
    p.blocks = [
      { id: "a", type: "JUMP_IN_REAL", x: 0, y: 0, params: { name: "n" } },
      { id: "b", type: "JUMP_OUT_REAL", x: 0, y: 0, params: { name: "n" } },
      { id: "c", type: "ADD", x: 0, y: 0, params: {} },
    ] as never;
    p.wires = [
      { from: ["a", "OUT"], to: ["b", "IN"] },
      { from: ["a", "OUT"], to: ["c", "IN1"] },
    ];
    expect(traceSource(p, "c", "IN1")).toBeUndefined();
    expect(traceSource(p, "c", "IN2")).toBeUndefined();
    expect(traceSinks(p, "a", "OUT").map((e) => e.block.id)).toEqual(["c"]);
  });

  it("feeds every weather key of the bundle: wind data valid, nobody arriving, anyone = presence", () => {
    const w = blindWiring(realPlan(), "jal_blinds", cat)!;
    const setup = { date: "2026-06-21", weather: "sunny" as const, presence: true };
    const site = { lat: 48.14, lon: 11.58 };
    const series = seriesFor(w, daySeries(setup, site));
    for (const id of ["jal_tmax", "jal_sonne", "jal_boe", "jal_traum", "jal_anwesend", "jal_zuhause", "jal_heizung", "jal_balkon", "prv_jemand", "prv_ankunft"])
      expect(series[id], id).toBeTruthy();
    expect(series.jal_boe.every(([, v]) => typeof v === "number" && v < 40)).toBe(true);
    expect(series.prv_jemand[0][1]).toBe(true);
    expect(series.prv_ankunft.every(([, v]) => v === false)).toBe(true);
    // the sun block and the VALID output of the forecast make elev, az, day and wind_ok themselves
    expect(series.jal_sun).toBeUndefined();
    expect(startActions(w, setup, site).filter((a) => a.action === "force")).toEqual([]);
    expect(posActions(w, { links: 40 })).toEqual([{ action: "set_input", block_id: "jal_pos_l", value: 40 }]);
  });
});

describe("the speed the server really achieves", () => {
  it("is measured over the last seconds and falls short of the chosen speed", () => {
    const c = new ClockEstimator();
    for (let i = 0; i <= 30; i++) c.update(1000 + i * 36, 720, true, i * 100); // 36 s per 100 ms = 360x
    expect(c.achieved()).toBeCloseTo(360, 0);
    c.update(5000, 720, false, 4000);
    expect(c.achieved()).toBeUndefined();
  });

  it("needs a second and a half of messages and ignores jumps", () => {
    const c = new ClockEstimator();
    c.update(0, 60, true, 0);
    c.update(6, 60, true, 100);
    expect(c.achieved()).toBeUndefined();
    c.update(100000, 60, true, 200, true); // a jump
    c.update(100060, 60, true, 1000);
    c.update(100150, 60, true, 2500);
    expect(c.achieved()).toBeCloseTo(60, 0);
  });
});
