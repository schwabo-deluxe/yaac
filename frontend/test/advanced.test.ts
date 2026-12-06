import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { advancedKeys, getShowAdvanced, hiddenCount, isAdvanced, setShowAdvanced, SIMPLE_PRESET, simpleKeys, visibleKeys } from "../src/model/advanced";
import { applyWindowType, appliedWindowType, windowTypes, type BlindRow } from "../src/model/blinds";
import { cfgEntry, cfgGroups, deviation, schemaOf } from "../src/model/cfg";
import { catalogMap } from "../src/model/plan-model";

const cat = catalogMap(CATALOG);
const cfg = cfgEntry(cat.get("CFG")!, { kind: "blind" });
const schema = schemaOf(cfg, { kind: "blind" })!;
const keysOf = () => cfgGroups(cfg).flatMap((g) => g.keys);
const none = () => false;

describe("basic / advanced parameters", () => {
  it("reads the advanced flag of the catalog meta", () => {
    expect(isAdvanced({ advanced: true })).toBe(true);
    expect(isAdvanced({})).toBe(false);
    expect(isAdvanced(undefined)).toBe(false);
    const blinds = cat.get("BLINDS")!;
    expect(advancedKeys(blinds).sort()).toEqual(["elev_dark", "privacy_wind_delay_min", "privacy_wind_now", "profiles", "t_dark_min", "texts"]);
    expect(isAdvanced(blinds.meta.blinds)).toBe(false);
  });

  it("shows the basic parameters only, a set one always and everything with the switch", () => {
    const keys = ["a", "b", "c"];
    const meta = { a: {}, b: { advanced: true }, c: { advanced: true } };
    expect(visibleKeys(keys, meta, { showAdvanced: false, isSet: none })).toEqual(["a"]);
    expect(visibleKeys(keys, meta, { showAdvanced: false, isSet: (k) => k === "c" })).toEqual(["a", "c"]);
    expect(visibleKeys(keys, meta, { showAdvanced: true, isSet: none })).toEqual(keys);
    expect(hiddenCount(keys, meta, { isSet: none })).toBe(2);
    expect(hiddenCount(keys, meta, { isSet: (k) => k === "c" })).toBe(1);
    expect(hiddenCount(["a"], meta, { isSet: none })).toBe(0);
  });

  it("keeps catalog entries without any flag fully visible", () => {
    const ton = cat.get("TON")!;
    const keys = Object.keys(ton.params);
    expect(visibleKeys(keys, ton.meta, { showAdvanced: false, isSet: none })).toEqual(keys);
  });

  it("remembers the switch for the session", () => {
    expect(getShowAdvanced()).toBe(false);
    setShowAdvanced(true);
    expect(getShowAdvanced()).toBe(true);
    setShowAdvanced(false);
  });
});

describe("Settings block kind blind: basic list and simple mode", () => {
  it("shows a short basic list, the rest after the switch", () => {
    const keys = keysOf();
    const basic = visibleKeys(keys, cfg.meta, { showAdvanced: false, isSet: none });
    expect(basic.length).toBeGreaterThanOrEqual(10);
    expect(basic.length).toBeLessThan(keys.length / 2);
    expect(basic).toEqual(expect.arrayContaining(["facade_az", "tilt_deg", "t_max_min", "pos_shade", "t_frost", "rain_retract", "hand_day_end"]));
    expect(basic).not.toContain("slat_ratio");
    expect(visibleKeys(keys, cfg.meta, { showAdvanced: true, isSet: none })).toEqual(keys);
  });

  it("an explicitly set advanced setting shows, one only changed by a preset does not", () => {
    const keys = keysOf();
    const params = { slat_ratio: 0.8, preset: "roof_window" };
    const isSet = (k: string) => deviation(cfg, params, k) === "set";
    const shown = visibleKeys(keys, cfg.meta, { showAdvanced: false, isSet });
    expect(shown).toContain("slat_ratio");
    expect(shown).not.toContain("t_on_min"); // changed by the roof_window preset only
  });

  it("the simple preset narrows the basic list to the four settings of the schema", () => {
    expect(schema.simple).toEqual(["facade_az", "t_max_min", "pos_shade", "hand_day_end"]);
    expect(simpleKeys(schema, SIMPLE_PRESET)).toEqual(schema.simple);
    expect(simpleKeys(schema, "")).toBeNull();
    expect(simpleKeys(schema, "awning")).toBeNull();
    expect(simpleKeys(undefined, SIMPLE_PRESET)).toBeNull();
    const simple = simpleKeys(schema, SIMPLE_PRESET);
    const shown = visibleKeys(keysOf(), cfg.meta, { showAdvanced: false, isSet: none, simple });
    expect(shown.sort()).toEqual([...schema.simple!].sort());
    // set values still show, and the switch shows everything
    expect(visibleKeys(keysOf(), cfg.meta, { showAdvanced: false, isSet: (k) => k === "elev_min", simple })).toContain("elev_min");
    expect(visibleKeys(keysOf(), cfg.meta, { showAdvanced: true, isSet: none, simple })).toEqual(keysOf());
  });
});

describe("window types of the BLINDS editor", () => {
  const row: BlindRow = { name: "south", window: 1, door: false };

  it("lists the window types of the schema, titled in the current language", () => {
    expect(windowTypes(schema).map((w) => w.name)).toEqual(["south_window", "roof_window", "patio_door", "awning"]);
    expect(windowTypes(schema).every((w) => w.title && w.title !== w.name)).toBe(true);
    expect(windowTypes(undefined)).toEqual([]);
  });

  it("fills the own settings with the values of the type, keeping the other own settings", () => {
    const r = applyWindowType({ ...row, override: { pos_shade: 20, t_frost: 2 } }, schema, "awning");
    expect(r.override).toMatchObject({ rain_retract: true, tilt_track: false, wind_max_present: 30, t_frost: 2 });
    expect(r.override!.pos_shade).toBe(0); // the type's value wins
    expect(applyWindowType(row, schema, "roof_window").override!.tilt_deg).toBeLessThan(90);
    expect(applyWindowType(row, schema, "nope")).toBe(row);
    expect(applyWindowType(row, undefined, "awning")).toBe(row);
  });

  it("recognises an applied type again", () => {
    expect(appliedWindowType(row, schema)).toBe("");
    const done = applyWindowType(row, schema, "patio_door");
    expect(appliedWindowType(done, schema)).toBe("patio_door");
    expect(appliedWindowType({ ...done, override: { ...done.override, pos_shade: 99 } }, schema)).toBe("");
  });
});
