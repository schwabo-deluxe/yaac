import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { baseValue, BLIND_CFG, CFG_GROUPS, cfgGroups, deviation, groupDeviations, presetValues } from "../src/model/blind-cfg";
import { PACK, packEntry, packKeys } from "../src/model/bundle";
import { catalogMap } from "../src/model/plan-model";

const cat = catalogMap(CATALOG);
const cfg = cat.get(BLIND_CFG)!;

describe("blind settings (BLIND_CFG)", () => {
  it("puts every setting except the preset into exactly one group", () => {
    const groups = cfgGroups(cfg);
    expect(groups.map((g) => g.group)).toEqual([...CFG_GROUPS]);
    const keys = groups.flatMap((g) => g.keys);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.sort()).toEqual(Object.keys(cfg.params).filter((k) => k !== "preset").sort());
    expect(groups.find((g) => g.group === "sun")!.keys).toContain("facade_az");
  });

  it("takes the base value from the preset, else the default", () => {
    expect(presetValues(cfg, "two_way_80").tilt_max).toBe(50);
    expect(presetValues(cfg, "nope")).toEqual({});
    expect(baseValue(cfg, "two_way_80", "tilt_max")).toBe(50);
    expect(baseValue(cfg, "", "facade_az")).toBe(cfg.params.facade_az);
    expect(baseValue(cfg, "", "az_from")).toBeNull();
  });

  it("marks settings changed here or by the preset", () => {
    expect(deviation(cfg, {}, "facade_az")).toBeNull();
    expect(deviation(cfg, { facade_az: 200 }, "facade_az")).toBe("set");
    expect(deviation(cfg, { facade_az: cfg.params.facade_az }, "facade_az")).toBeNull();
    expect(deviation(cfg, { preset: "one_way_80" }, "slat_deg_open")).toBe("preset");
    expect(deviation(cfg, { preset: "one_way_80" }, "slat_ratio")).toBeNull(); // same as the default
    // explicit value of a key the preset sets counts as changed here, even when it equals the default
    expect(deviation(cfg, { preset: "two_way_80", tilt_max: cfg.params.tilt_max }, "tilt_max")).toBe("set");
    const sun = cfgGroups(cfg).find((g) => g.group === "sun")!.keys;
    expect(groupDeviations(cfg, { facade_az: 90, az_to: 200 }, sun)).toEqual(["facade_az", "az_to"]);
  });
});

describe("bundle (PACK)", () => {
  it("names inputs by the keys param, invalid or duplicate keys fall back to the port name", () => {
    expect(packKeys("temp, lux,lux, 1x,,wind", 7)).toEqual(["temp", "lux", "IN3", "IN4", "IN5", "wind", "IN7"]);
    expect(packKeys(undefined, 2)).toEqual(["IN1", "IN2"]);
    const pack = cat.get(PACK)!;
    expect(packEntry(pack, { keys: "temp,,lux" }).labels).toEqual({ IN1: "temp", IN3: "lux" });
    expect(packEntry(pack, { keys: "" })).toBe(pack);
  });
});
