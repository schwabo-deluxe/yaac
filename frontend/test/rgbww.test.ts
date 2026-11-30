import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import {
  channelMax,
  COLOR_SPEC,
  constantChannels,
  lightColor,
  liveChannels,
  mixerChannels,
  mixSpec,
  parseChannelText,
  rgbPart,
  RGBWW_SPEC,
  setChannel,
  setHex,
  swatchColor,
  swatchLabel,
  swatchRect,
} from "../src/model/color";
import { blockSize } from "../src/model/geometry";
import { constantCommand, paramFields, parseField } from "../src/model/params";
import { catalogMap, History, PlanModel } from "../src/model/plan-model";
import { emptyPlan, type BlockData } from "../src/model/types";

const cat = catalogMap(CATALOG);
const entry = cat.get("RGBWW")!;
const spec = RGBWW_SPEC;
const block = (params: BlockData["params"] = {}): BlockData => ({ id: "c", type: "RGBWW", x: 0, y: 0, params });
const none = new Set<string>();

describe("RGBWW catalog entry and spec", () => {
  it("has R/G/B/CW/WW 0..255, BRI 0..100 and the clamped channels, light data and hex as outputs", () => {
    expect(entry.category).toBe("io");
    expect(entry.inputs).toEqual({ R: "REAL", G: "REAL", B: "REAL", CW: "REAL", WW: "REAL", BRI: "REAL" });
    expect(entry.outputs).toEqual({
      RO: "REAL", GO: "REAL", BO: "REAL", CWO: "REAL", WWO: "REAL", BRIO: "REAL", LIGHT: "DATA", HEX: "TEXT",
    });
    expect(entry.input_defaults).toEqual({ R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 });
    expect(entry.meta.WW).toMatchObject({ min: 0, max: 255 });
    expect(entry.meta.BRI).toMatchObject({ min: 0, max: 100 });
    expect(entry.i18n?.de.title).toBe("RGBWW-Lichtfarbe");
  });

  it("matches the catalog: channels are the inputs, outputs exist, ranges and defaults agree", () => {
    expect(mixSpec("RGBWW")).toBe(RGBWW_SPEC);
    expect(mixSpec("COLOR")).toBe(COLOR_SPEC);
    expect(mixSpec("ADD")).toBeUndefined();
    for (const s of [COLOR_SPEC, RGBWW_SPEC]) {
      const e = cat.get(s.type)!;
      expect([...s.channels]).toEqual(Object.keys(e.inputs));
      expect(Object.values(s.outputs).every((p) => p in e.outputs)).toBe(true);
      for (const c of s.channels) {
        expect(channelMax(c, s), c).toBe(e.meta[c].max);
        expect(s.defaults[c], c).toBe(e.input_defaults[c]);
      }
    }
  });
});

describe("light approximation", () => {
  it("adds cold and warm white tints to RGB and scales by brightness", () => {
    expect(lightColor([255, 128, 0, 0, 0, 100])).toBe("#ff8000");
    expect(lightColor([0, 0, 0, 255, 0, 100])).toBe("#cfe3ff");
    expect(lightColor([0, 0, 0, 0, 255, 100])).toBe("#ffd9a0");
    expect(lightColor([0, 0, 0, 0, 255, 50])).toBe("#806d50");
    expect(lightColor([255, 255, 255, 255, 255, 50])).toBe("#808080");
    expect(lightColor([255, 0, 0, 0, 0, 0])).toBe("#000000");
    expect(lightColor([0, 0, 0, 128, 0, 100])).toBe("#687280");
  });

  it("is the swatch once every channel is known, labelled with the brightness", () => {
    expect(swatchColor(constantChannels(block(), entry, none, spec), spec)).toBe("#ffffff");
    expect(swatchLabel(constantChannels(block(), entry, none, spec), spec)).toBe("100 %");
    const ch = constantChannels(block({ R: 0, G: 0, B: 0, WW: 255, BRI: 50 }), entry, none, spec);
    expect(ch).toEqual([0, 0, 0, 0, 255, 50]);
    expect(swatchColor(ch, spec)).toBe("#806d50");
    expect(swatchLabel(ch, spec)).toBe("50 %");
    expect(rgbPart(ch)).toBe("#000000");
    expect(constantChannels(block({ BRI: 140, CW: -3 }), entry, none, spec)).toEqual([255, 255, 255, 0, 0, 100]);
  });

  it("is unknown while a channel is wired (edit mode) or a live value is invalid", () => {
    const ch = constantChannels(block(), entry, new Set(["BRI"]), spec);
    expect(ch).toEqual([255, 255, 255, 0, 0, null]);
    expect(swatchColor(ch, spec)).toBeNull();
    expect(swatchLabel(ch, spec)).toBeNull();
    expect(rgbPart(ch)).toBe("#ffffff");
    expect(rgbPart([1, null, 3])).toBeNull();
    expect(swatchColor([255, 255, 255], spec)).toBeNull();
  });

  it("follows the live (backtest, simulation) values of the outputs", () => {
    const vals: Record<string, number | null> = { RO: 0, GO: 0, BO: 0, CWO: 255, WWO: 0, BRIO: 100, R: 9 };
    expect(swatchColor(liveChannels((p) => vals[p], spec), spec)).toBe("#cfe3ff");
    vals.BRIO = null;
    expect(swatchColor(liveChannels((p) => vals[p], spec), spec)).toBeNull();
  });

  it("sits inside the block between the port labels", () => {
    const { w, h } = blockSize(entry);
    const r = swatchRect(entry);
    expect(r.w).toBeGreaterThanOrEqual(30);
    expect(r.x).toBeGreaterThanOrEqual(3 * 6.2 + 8 - 2);
    expect(r.x + r.w).toBeLessThanOrEqual(w - (5 * 6.2 + 8) + 2);
    expect(r.y).toBeGreaterThan(20);
    expect(r.y + r.h).toBeLessThan(h);
  });
});

describe("RGBWW mixer", () => {
  it("shows defaults, raw constants (BRI clamped to 100) and live values of wired channels", () => {
    expect(mixerChannels({}, none, {}, entry.input_defaults, spec)).toEqual([255, 255, 255, 0, 0, 100]);
    expect(mixerChannels({ CW: "300", BRI: "250" }, none, {}, entry.input_defaults, spec)).toEqual([255, 255, 255, 255, 0, 100]);
    expect(mixerChannels({ WW: "x" }, none, {}, entry.input_defaults, spec)).toEqual([255, 255, 255, 0, null, 100]);
    expect(mixerChannels({}, new Set(["BRI"]), { BRI: 180 }, entry.input_defaults, spec)).toEqual([255, 255, 255, 0, 0, 100]);
    expect(mixerChannels({}, new Set(["WW"]), {}, entry.input_defaults, spec)).toEqual([255, 255, 255, 0, null, 100]);
  });

  it("sets channels within their range; wired channels stay", () => {
    expect(setChannel({}, none, "BRI", 150, spec)).toEqual({ BRI: "100" });
    expect(setChannel({}, none, "CW", 150, spec)).toEqual({ CW: "150" });
    expect(setChannel({}, none, "BRI", 49.5, spec)).toEqual({ BRI: "50" });
    const raw = { WW: "3" };
    expect(setChannel(raw, new Set(["WW"]), "WW", 99, spec)).toBe(raw);
    expect(parseChannelText({}, none, "BRI", "120", spec)).toEqual({ BRI: "100" });
    expect(parseChannelText({}, none, "WW", "abc", spec)).toEqual({ WW: "abc" });
  });

  it("the picker / hex code set only R, G, B", () => {
    expect(setHex({ CW: "40", BRI: "20" }, none, "#ff8000")).toEqual({ R: "255", G: "128", B: "0", CW: "40", BRI: "20" });
    expect(setHex({ G: "7" }, new Set(["G"]), "#ff8000")).toEqual({ R: "255", G: "7", B: "0" });
  });

  it("writes the input constants through the dialog fields and the undo stack", () => {
    const fields = paramFields(entry).filter((f) => f.input);
    expect(fields.map((f) => f.key)).toEqual(["R", "G", "B", "CW", "WW", "BRI"]);
    const bri = fields.find((f) => f.key === "BRI")!;
    expect(parseField(bri, "40")).toEqual({ ok: true, value: 40 });
    expect(parseField(bri, "101")).toMatchObject({ ok: false });
    expect(parseField(bri, "")).toEqual({ ok: true, value: undefined });

    const plan = emptyPlan("p", "P");
    plan.blocks.push(block());
    const m = new PlanModel(plan, cat);
    const undo = new History(m);
    undo.run(constantCommand(m, "c", "WW", 255)!);
    expect(m.block("c")!.params).toEqual({ WW: 255 });
    undo.undo();
    expect(m.block("c")!.params).toEqual({});
  });
});
