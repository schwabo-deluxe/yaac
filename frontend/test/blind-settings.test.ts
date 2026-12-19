import { describe, expect, it } from "vitest";
import {
  applyUndo, defaultText, freeFields, ownKeys, resetAllOwn, resetOwn, setOwn, settingFields, startValue, typedSetting, undoRemoveBlind, undoReset, undoResetAll,
} from "../src/model/blind-settings";
import type { BlindRow } from "../src/model/blinds";
import type { CfgSchema } from "../src/model/types";

const schema = {
  groups: ["sun"],
  fields: {
    elev_min: { default: 15, unit: "°", min: -10, max: 90, group: "sun" },
    hold_closed: { default: false, group: "sun" },
    wind_present_by: { default: "room", options: ["room", "home"], group: "sun" },
    az_from: { default: null, unit: "°", min: 0, max: 360, group: "sun", advanced: true },
  },
  presets: {},
  texts: { title: "", text: "", groups: { sun: "Sun" }, presets: {}, fields: { elev_min: "Elevation" } },
} as unknown as CfgSchema;

const row = (o?: Record<string, never>): BlindRow => ({ name: "links", window: 1, door: false, ...(o ? { override: o } : {}) });

describe("blind settings", () => {
  it("derives field kinds from the schema", () => {
    const f = settingFields(schema);
    expect(f.map((x) => x.kind)).toEqual(["number", "bool", "select", "number"]);
    expect(f[0]).toMatchObject({ unit: "°", min: -10, max: 90, desc: "Elevation" });
    expect(f[3].advanced).toBe(true);
    expect(defaultText(f[0])).toBe("15");
    expect(defaultText(f[3])).toBe("");
    expect(settingFields(undefined)).toEqual([]);
  });

  it("keeps unknown keys and orders known ones by schema", () => {
    const r = { ...row(), override: { zzz: 1, hold_closed: true, elev_min: 20 } } as BlindRow;
    expect(ownKeys(r, schema)).toEqual({ known: ["elev_min", "hold_closed"], unknown: ["zzz"] });
    expect(freeFields(r, schema).map((f) => f.key)).toEqual(["wind_present_by", "az_from"]);
  });

  it("sets and resets own settings", () => {
    let r = setOwn(row(), "elev_min", 20);
    expect(r.override).toEqual({ elev_min: 20 });
    r = resetOwn(r, "elev_min");
    expect(r.override).toBeUndefined();
    expect(resetAllOwn(setOwn(row(), "a", 1)).override).toBeUndefined();
    expect(resetOwn(row(), "x")).toEqual(row());
  });

  it("start values", () => {
    const f = settingFields(schema);
    expect(startValue(f[0])).toBe(15);
    expect(startValue(f[3])).toBe(0);
  });

  it("typed text: empty resets, range checked", () => {
    expect(typedSetting(schema, "elev_min", " ")).toEqual({ kind: "reset" });
    expect(typedSetting(schema, "elev_min", "20")).toEqual({ kind: "set", value: 20 });
    expect(typedSetting(schema, "elev_min", "200").kind).toBe("bad");
    expect(typedSetting(schema, "elev_min", "abc").kind).toBe("bad");
  });

  it("undo of a reset restores exactly that setting", () => {
    const r = { ...row(), override: { elev_min: 20, hold_closed: true } } as BlindRow;
    const u = undoReset(r, "elev_min")!;
    expect(u.label).toContain("elev_min");
    expect(u.label).toContain("links");
    const after = resetOwn(r, "elev_min");
    // another change in between stays
    const later = setOwn(after, "hold_closed", false);
    expect(applyUndo([later], u, 8)[0].override).toEqual({ hold_closed: false, elev_min: 20 });
    expect(undoReset(row(), "elev_min")).toBeNull();
  });

  it("undo of reset all and of blind removal", () => {
    const r = { ...row(), override: { elev_min: 20, zzz: 3 } } as BlindRow;
    const u = undoResetAll(r)!;
    expect(applyUndo([resetAllOwn(r)], u, 8)[0].override).toEqual({ elev_min: 20, zzz: 3 });
    expect(undoResetAll(row())).toBeNull();
    const rows = [r, { ...row(), name: "rechts" }, { ...row(), name: "tuer" }];
    const rm = undoRemoveBlind(rows, 1);
    expect(rm.label).toContain("rechts");
    const left = [rows[0], rows[2]];
    expect(applyUndo(left, rm, 8).map((x) => x.name)).toEqual(["links", "rechts", "tuer"]);
    expect(applyUndo(left, rm, 2)).toBe(left);
    expect(applyUndo([...left, rows[1]], rm, 8)).toHaveLength(3);
  });
});

import { blockCfgSchema } from "../src/model/cfg";
describe("blockCfgSchema", () => {
  it("BLINDS gets the schema of kind blind", () => {
    const catalog = new Map([["CFG", { type: "CFG", schemas: { blind: schema } }]]) as never;
    expect(blockCfgSchema({ type: "BLINDS" }, catalog)).toBe(schema);
    expect(blockCfgSchema({ type: "PT1" }, catalog)).toBeUndefined();
    expect(blockCfgSchema({ type: "X", cfg: "blind" }, catalog)).toBe(schema);
  });
});
