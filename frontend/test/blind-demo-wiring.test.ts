import { describe, expect, it } from "vitest";
import snippet from "../../custom_components/yaac/snippets/blind_auto_blinds.json";
import { CATALOG } from "../src/api/mock";
import { dayStart } from "../src/model/blind-demo";
import {
  blindsBlocks,
  blindWiring,
  daySeries,
  packKeys,
  posActions,
  seriesFor,
  slatsOf,
  startActions,
  staticKeys,
  windowOf,
} from "../src/model/blind-demo-wiring";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type PlanData } from "../src/model/types";

const cat = catalogMap(CATALOG);
const SETUP = { date: "2026-06-21", weather: "sunny" as const, presence: true };
const SITE = { lat: 48.14, lon: 11.58 };

/** The shipped blind template as a plan; with ``covers`` its outputs write cover entities. */
function templatePlan(covers = false): PlanData {
  const p = emptyPlan("room", "Room");
  p.blocks = structuredClone(snippet.blocks) as unknown as PlanData["blocks"];
  p.wires = structuredClone(snippet.wires) as unknown as PlanData["wires"];
  if (covers) {
    p.blocks.find((b) => b.id === "out_pos")!.params.entity_id = "cover.living_room";
    p.blocks.find((b) => b.id === "out_tilt")!.params.entity_id = "cover.living_room";
  }
  return p;
}

describe("finding the BLINDS blocks and the env sources", () => {
  it("lists the BLINDS blocks of a plan", () => {
    expect(blindsBlocks(templatePlan()).map((b) => b.id)).toEqual(["blinds"]);
    expect(blindWiring(templatePlan(), "sun", cat)).toBeNull();
  });

  it("names the keys of the PACK block in input order, IN<n> for gaps", () => {
    expect(packKeys({ keys: "elev, az, t_max" }, 4)).toEqual(["elev", "az", "t_max", "IN4"]);
    expect(packKeys({ keys: "a, a, 1x" }, 3)).toEqual(["a", "IN2", "IN3"]);
  });

  it("follows the env wire into the PACK block and finds the source of each key", () => {
    const w = blindWiring(templatePlan(), "blinds", cat)!;
    expect(w.env.kind).toBe("pack");
    if (w.env.kind !== "pack") throw new Error();
    const by = Object.fromEntries(w.env.sources.map((s) => [s.key, s]));
    expect(by.elev).toMatchObject({ block: "sun", port: "ELEV", type: "SUN", ptype: "REAL" });
    expect(by.t_max).toMatchObject({ block: "tmax", type: "FORECAST", port: "OUT" });
    expect(by.sun).toMatchObject({ block: "rad", type: "FORECAST" });
    expect(by.presence).toMatchObject({ block: "pres", type: "IN_BOOL", ptype: "BOOL" });
    expect(by.wind_ok).toMatchObject({ block: "gust", port: "VALID" });
    expect(by.pos_blind).toMatchObject({ block: "now", type: "IN_REAL" });
    expect(w.sunBlock).toBe(true);
    expect(w.posIn.blind?.block).toBe("now");
    expect(w.blinds.map((r) => r.name)).toEqual(["blind"]);
  });

  it("reads the settings (catalog defaults, preset, own values) and the geometry of the facade block", () => {
    const p = templatePlan();
    p.blocks.find((b) => b.id === "facade")!.params = {
      facade_az: 200,
      ovh_depth: 1.2,
      ovh_height: 2.4,
      windows: [{ name: "Door", win_x: 0, win_w: 1.5, win_bottom: 0, win_top: 2.1 }],
    };
    p.blocks.find((b) => b.id === "cfg")!.params = { kind: "blind", slat_ratio: 0.8 };
    const w = blindWiring(p, "blinds", cat)!;
    expect(w.geometry).toEqual({ ovh_depth: 1.2, ovh_height: 2.4, facade_az: 200 });
    expect(w.windows).toHaveLength(1);
    const slat = slatsOf(w, w.blinds[0]);
    expect(slat.slat_ratio).toBe(0.8);
    expect(slat.slat_deg_closed).toBe(80);
    expect(slat.facade_az).toBe(200); // the facade block wins
    expect(windowOf(w, w.blinds[0]).win_top).toBe(2.1);
    expect(windowOf(w, { name: "x", window: 0, door: false }).win_top).toBeGreaterThan(2);
  });

  it("a blind's own settings are laid over the shared ones", () => {
    const p = templatePlan();
    p.blocks.find((b) => b.id === "blinds")!.params.blinds = [{ name: "blind", window: 1, door: true, override: { tilt_max: 60 } }];
    const w = blindWiring(p, "blinds", cat)!;
    expect(slatsOf(w, w.blinds[0]).tilt_max).toBe(60);
  });

  it("finds the covers behind the status (position and slats) with their entities", () => {
    expect(blindWiring(templatePlan(), "blinds", cat)!.covers).toEqual({});
    const w = blindWiring(templatePlan(true), "blinds", cat)!;
    expect(w.covers.blind).toEqual({
      pos: { block: "out_pos", entity: "cover.living_room" },
      tilt: { block: "out_tilt", entity: "cover.living_room" },
    });
  });

  it("does not take a move output or a non-cover for a slat or height output", () => {
    const p = templatePlan(true);
    p.blocks.find((b) => b.id === "out_tilt")!.params.cover = "move";
    p.blocks.find((b) => b.id === "out_pos")!.params.entity_id = "input_number.x";
    expect(blindWiring(p, "blinds", cat)!.covers).toEqual({});
  });

  it("has nothing to feed when env does not come from a PACK block", () => {
    const p = templatePlan();
    p.wires = p.wires.filter((w) => !(w.to[0] === "blinds" && w.to[1] === "env"));
    const w = blindWiring(p, "blinds", cat)!;
    expect(w.env.kind).toBe("none");
    expect(seriesFor(w, daySeries(SETUP, SITE))).toEqual({});
    expect(startActions(w, SETUP, SITE)).toEqual([]);
    expect(staticKeys(w)).toEqual([]);
  });
});

describe("what is fed into the logic", () => {
  const w = blindWiring(templatePlan(), "blinds", cat)!;
  const day = daySeries(SETUP, SITE);

  it("gives the sun every 5 minutes, the weather constant and keeps only changes", () => {
    const t0 = dayStart(SETUP.date);
    expect(day.sun[0]).toEqual([t0, 0]);
    expect(day.sun.length).toBeGreaterThan(50);
    expect(day.sun.length).toBeLessThanOrEqual(289);
    expect(Math.max(...day.sun.map((p) => Number(p[1])))).toBeGreaterThan(850);
    expect(day.t_max).toEqual([[t0, 30]]);
    expect(day.presence).toEqual([[t0, true]]);
    expect(day.home).toEqual([[t0, 1]]);
    expect(day.elev.some((p) => Number(p[1]) > 60)).toBe(true);
  });

  it("cloudy and away give other values", () => {
    const d = daySeries({ ...SETUP, weather: "cloudy", presence: false }, SITE);
    expect(d.t_max[0][1]).toBeLessThan(20);
    expect(d.presence[0][1]).toBe(false);
    expect(d.home[0][1]).toBe(0);
    expect(Math.max(...d.sun.map((p) => Number(p[1])))).toBeLessThan(300);
  });

  it("makes one series per settable input block, with flags as booleans for BOOL inputs", () => {
    const s = seriesFor(w, day);
    expect(Object.keys(s).sort()).toEqual(["door", "gust", "heating", "home", "pres", "rad", "tmax", "troom"]);
    expect(s.pres[0][1]).toBe(true);
    expect(s.door[0][1]).toBe(false);
    expect(s.home[0][1]).toBe(1);
    expect(s.tmax[0][1]).toBe(30);
    expect(s.rad.length).toBe(day.sun.length);
  });

  it("leaves the sun to the SUN block and the data check to the forecast", () => {
    const s = seriesFor(w, day);
    expect(s.sun).toBeUndefined();
    // the gust forecast gets its gusts only (the VALID output follows)
    expect(s.gust[0][1]).toBe(12);
  });

  it("feeds the sun by itself when the elevation comes from an input", () => {
    const p = templatePlan();
    p.wires = p.wires.filter((x) => !(x.from[0] === "sun" && x.to[0] === "env"));
    p.blocks.push({ id: "el", type: "IN_REAL", x: 0, y: 0, params: {} }, { id: "azm", type: "IN_REAL", x: 0, y: 0, params: {} });
    p.wires.push({ from: ["el", "OUT"], to: ["env", "IN1"] }, { from: ["azm", "OUT"], to: ["env", "IN2"] });
    const w2 = blindWiring(p, "blinds", cat)!;
    expect(w2.sunBlock).toBe(false);
    const s = seriesFor(w2, day);
    expect(s.el.length).toBeGreaterThan(100);
    expect(s.azm.length).toBeGreaterThan(100);
  });

  it("sets constants on the PACK block's own inputs with all its params (set_params replaces them)", () => {
    const p = templatePlan();
    p.wires = p.wires.filter((x) => !(x.to[0] === "env" && x.to[1] === "IN3"));
    const w2 = blindWiring(p, "blinds", cat)!;
    const acts = startActions(w2, SETUP, SITE);
    expect(acts).toHaveLength(1);
    expect(acts[0]).toMatchObject({ action: "set_params", block_id: "env" });
    const params = (acts[0] as { params: Record<string, unknown> }).params;
    expect(params.keys).toBe(p.blocks.find((b) => b.id === "env")!.params.keys);
    expect(params.IN3).toBe(30);
    expect(params.IN4).toBe(1000);
  });

  it("forces a value on a source that is no input block (once at the start)", () => {
    const p = templatePlan();
    p.blocks = p.blocks.map((b) => (b.id === "heating" ? { ...b, type: "MUL", params: {} } : b));
    const acts = startActions(blindWiring(p, "blinds", cat)!, SETUP, SITE);
    expect(acts).toEqual([{ action: "force", block_id: "heating", port: "OUT", value: 0 }]);
  });

  it("reports the position of each blind back to the input that reads it", () => {
    expect(posActions(w, { blind: 40.4 })).toEqual([{ action: "set_input", block_id: "now", value: 40 }]);
    expect(posActions(w, { other: 5 })).toEqual([]);
  });

  it("tells which changing keys can only be set once (their source is no input and no SUN block)", () => {
    expect(staticKeys(w)).toEqual([]);
    const p = templatePlan();
    p.blocks = p.blocks.map((b) => (b.id === "rad" ? { ...b, type: "MUL", params: {} } : b));
    expect(staticKeys(blindWiring(p, "blinds", cat)!)).toEqual(["sun"]);
  });
});
