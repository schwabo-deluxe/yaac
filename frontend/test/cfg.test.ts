import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { localizeCatalog } from "../src/i18n";
import { PACK, packEntry, packKeys } from "../src/model/bundle";
import { baseValue, CFG, cfgEntry, cfgGroups, consumerGroups, settingDefault, settingKeys, deviation, groupDeviations, kindTitle, migrateBlock, presetTitle, presetValues, schemaOf } from "../src/model/cfg";
import { pasteCommand } from "../src/model/clipboard";
import { entryOf } from "../src/model/code-block";
import { subtitle } from "../src/model/geometry";
import { paramFields } from "../src/model/params";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import type { PlanData } from "../src/model/types";

const cat = catalogMap(CATALOG);
const base = cat.get(CFG)!;
const cfg = cfgEntry(base, { kind: "blind" });

describe("Settings block (CFG), kind blind", () => {
  it("derives the entry of the kind: every setting with its default, preset with its values", () => {
    expect(cfg.cfgKind).toBe("blind");
    expect(Object.keys(cfg.params).slice(0, 2)).toEqual(["kind", "preset"]);
    expect(cfg.params.facade_az).toBe(180);
    expect(cfg.params.az_from).toBeNull();
    expect(cfg.meta.preset.options).toEqual(["", "two_way_80", "one_way_80", "simple", "south_window", "roof_window", "patio_door", "awning"]);
    expect(cfg.meta.facade_az).toMatchObject({ group: "sun", unit: "°", min: 0, max: 360 });
    expect(cfg.port_desc.facade_az).toBeTruthy();
    expect(cfg.port_desc.preset).toBe("Blind or window type (preset)");
    // the entry for the canvas and the dialog comes from entryOf
    expect(entryOf(cat, { type: CFG, params: { kind: "load" } })!.params.min_on_s).toBe(300);
    expect(entryOf(cat, { type: CFG, params: {} })!.cfgKind).toBe("blind");
    // an unknown kind keeps the generic entry (the validation reports it)
    expect(cfgEntry(base, { kind: "nope" })).toBe(base);
  });

  it("puts every setting except kind and preset into exactly one group", () => {
    const groups = cfgGroups(cfg);
    expect(groups.map((g) => g.group)).toEqual(["sun", "slats", "heat", "wind", "protect", "presence"]);
    expect(groups[0].title).toBe("Sun: when to shade");
    const keys = groups.flatMap((g) => g.keys);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.sort()).toEqual(Object.keys(cfg.params).filter((k) => k !== "preset" && k !== "kind").sort());
  });

  it("takes the base value from the preset, else the default", () => {
    expect(presetValues(cfg, "two_way_80").tilt_max).toBe(50);
    expect(presetValues(cfg, "nope")).toEqual({});
    expect(baseValue(cfg, "one_way_80", "tilt_max")).toBe(100);
    expect(baseValue(cfg, "", "facade_az")).toBe(180);
    expect(baseValue(cfg, "", "az_from")).toBeNull();
  });

  it("marks settings changed here or by the preset", () => {
    expect(deviation(cfg, {}, "facade_az")).toBeNull();
    expect(deviation(cfg, { facade_az: 200 }, "facade_az")).toBe("set");
    expect(deviation(cfg, { facade_az: 180 }, "facade_az")).toBeNull();
    expect(deviation(cfg, { preset: "one_way_80" }, "slat_deg_open")).toBe("preset");
    expect(deviation(cfg, { preset: "one_way_80" }, "slat_ratio")).toBeNull(); // same as the default
    expect(deviation(cfg, { preset: "two_way_80", tilt_max: cfg.params.tilt_max }, "tilt_max")).toBe("set");
    const sun = cfgGroups(cfg).find((g) => g.group === "sun")!.keys;
    expect(groupDeviations(cfg, { facade_az: 90, az_to: 200 }, sun)).toEqual(["facade_az", "az_to"]);
  });
});

describe("Settings block (CFG), other kinds", () => {
  it("has the energy kinds without presets", () => {
    const load = cfgEntry(base, { kind: "load" });
    expect(cfgGroups(load).map((g) => g.group)).toEqual(["timing", "safety"]);
    expect(load.meta.preset.options).toEqual([""]);
    expect(load.meta.kind.options).toEqual(expect.arrayContaining(["blind", "power_balance", "load"]));
    const fields = paramFields(load, { kind: "load" });
    expect(fields.find((f) => f.key === "measured")!.kind).toBe("bool");
    expect(fields.find((f) => f.key === "min_on_s")!.default).toBe(300);
    expect(schemaOf(base, { kind: "power_balance" })!.groups).toEqual(["measure", "battery", "safety"]);
  });

  it("shows kind, preset and field texts in the current language", () => {
    const de = new Map(localizeCatalog(CATALOG, "de").map((e) => [e.type, e])).get(CFG)!;
    expect(kindTitle(de, "blind")).toBe("Jalousie");
    expect(kindTitle(de, "load")).toBe("Verbraucher");
    const blindDe = cfgEntry(de, { kind: "blind" });
    expect(presetTitle(blindDe, "")).toBe("Keine (Standardwerte)");
    expect(cfgGroups(blindDe)[0].title).toBe("Sonne: wann beschatten");
    expect(blindDe.port_desc.preset).toBe("Jalousie- oder Fenstertyp (Vorlage)");
    expect(cfgEntry(de, { kind: "load" }).port_desc.min_on_s).toMatch(/Mindest/);
    // the English original stays available
    expect(de.schemas!.load.i18n!.en.title).toBe("Load");
    expect(kindTitle(cfg, "load")).toBe("Load");
  });

  it("shows the kind under the block", () => {
    expect(subtitle({ id: "c", type: CFG, x: 0, y: 0, params: { kind: "load" } })).toBe("load");
    expect(subtitle({ id: "c", type: CFG, x: 0, y: 0, params: {} })).toBe("blind");
  });
});

describe("blind settings from before format 4 (BLIND_CFG)", () => {
  it("become the Settings block of kind blind when pasted", () => {
    expect(migrateBlock({ type: "BLIND_CFG", params: { preset: "one_way_80" } })).toEqual({ type: CFG, params: { kind: "blind", preset: "one_way_80" } });
    const b = { type: "ADD", params: {} };
    expect(migrateBlock(b)).toBe(b);
    const model = new PlanModel({ id: "p", name: "p", blocks: [], wires: [] } as unknown as PlanData, cat);
    const cmd = pasteCommand(
      model,
      {
        yaac: 1,
        blocks: [
          { id: "cfg", type: "BLIND_CFG", x: 0, y: 0, params: { elev_min: 10 } },
          { id: "s", type: "SEL", x: 0, y: 100, params: {} },
        ],
        wires: [{ from: ["cfg", "OUT"], to: ["s", "IN0"] }],
      },
      10,
      10,
    );
    expect(cmd.blocks.map((x) => [x.type, x.params])).toEqual([[CFG, { kind: "blind", elev_min: 10 }], ["SEL", {}]]);
    expect(cmd.wires).toHaveLength(1);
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

describe("blocks that read a Settings block (energy)", () => {
  const load = cat.get("LOAD_SWITCH")!;
  const bal = cat.get("POWER_BALANCE")!;
  it("lists the settings params (meta.group) only for blocks with cfg", () => {
    expect(load.cfg).toBe("load");
    expect(settingKeys(load)).toEqual(["on_delay_s", "off_delay_s", "min_on_s", "min_off_s", "hyst_w", "measured", "invalid_inputs"]);
    expect(settingKeys(cat.get("ADD")!)).toEqual([]);
  });
  it("groups them in schema order with the schema's titles", () => {
    const g = consumerGroups(bal, base.schemas!.power_balance);
    expect(g.map((x) => x.group)).toEqual(["measure", "battery", "safety"]);
    expect(g[0].title).toBe(base.schemas!.power_balance.texts.groups.measure);
    expect(g[1].keys).toEqual(["bat_invert", "bat_share", "allow_discharge"]);
    expect(consumerGroups(bal, undefined)).toHaveLength(1);
  });
  it("defaults come from the schema; empty settings are optional, bool ones a 3-way BOOL", () => {
    expect(settingDefault(base.schemas!.load, "min_on_s")).toBe(300);
    expect(settingDefault(base.schemas!.load, "nope")).toBeUndefined();
    const f = new Map(paramFields(load).map((x) => [x.key, x]));
    expect(f.get("measured")).toMatchObject({ kind: "optional", type: "BOOL", default: null });
    expect(f.get("min_on_s")).toMatchObject({ kind: "optional", type: "REAL" });
  });
});

describe("names of the settings fields (form labels)", () => {
  it("every field of every kind has a name in English and German", () => {
    for (const lang of ["en", "de"] as const) {
      const loc = localizeCatalog(CATALOG, lang).find((e) => e.type === CFG)!;
      for (const [kind, s] of Object.entries(loc.schemas!)) {
        for (const key of Object.keys(s.fields)) {
          const name = s.texts.names?.[key];
          expect(name, `${lang} ${kind}.${key}`).toBeTruthy();
          expect(name).not.toBe(key);
        }
      }
    }
  });

  it("the blind threshold says forecast maximum outdoor temperature; the CFG entry labels its fields", () => {
    const de = localizeCatalog(CATALOG, "de");
    const entry = cfgEntry(de.find((e) => e.type === CFG)!, { kind: "blind" });
    expect(entry.labels?.t_max_min).toMatch(/erwarteter Außentemperatur/);
    const en = cfgEntry(localizeCatalog(CATALOG, "en").find((e) => e.type === CFG)!, { kind: "blind" });
    expect(en.labels?.t_max_min).toMatch(/forecast maximum outdoor temperature/);
  });

  it("a block that reads settings gets the names of its settings as labels, in the current language, own labels win", () => {
    const reader = CATALOG.find((e) => e.cfg && Object.keys(e.params).some((k) => e.meta[k]?.group))!;
    const key = Object.keys(reader.params).find((k) => reader.meta[k]?.group)!;
    const de = localizeCatalog(CATALOG, "de").find((e) => e.type === reader.type)!;
    const en = localizeCatalog(localizeCatalog(CATALOG, "de"), "en").find((e) => e.type === reader.type)!;
    expect(de.labels?.[key]).toBeTruthy();
    expect(en.labels?.[key]).toBeTruthy();
    expect(de.labels?.[key]).not.toBe(en.labels?.[key]);
    const own = localizeCatalog(CATALOG.map((e) => (e.type === reader.type ? { ...e, labels: { [key]: "Mine" } } : e)), "de").find((e) => e.type === reader.type)!;
    expect(own.labels?.[key]).toBe("Mine");
  });
});

describe("names of block parameters (FACADE)", () => {
  it("labels the facade parameters in the current language", () => {
    const de = localizeCatalog(CATALOG, "de").find((e) => e.type === "FACADE")!;
    const en = localizeCatalog(localizeCatalog(CATALOG, "de"), "en").find((e) => e.type === "FACADE")!;
    expect(de.labels?.ovh_depth).toBe("Deckentiefe");
    expect(en.labels?.ovh_depth).toBe("Ceiling depth");
    expect(en.labels?.OUT).toBe("BALCONY"); // (own labels stay)
  });
});
