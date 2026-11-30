import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import {
  CHANNEL_OUTPUTS,
  clampChannel,
  constantChannels,
  contrastText,
  hexToRgb,
  liveChannels,
  mixerChannels,
  parseChannelText,
  rawChannel,
  rgbToHex,
  setChannel,
  setHex,
  swatchColor,
  swatchRect,
} from "../src/model/color";
import { blockSize, glyphCenter } from "../src/model/geometry";
import { constantCommand, paramFields, parseField } from "../src/model/params";
import { catalogMap, History, PlanModel } from "../src/model/plan-model";
import { emptyPlan, type BlockData } from "../src/model/types";

const cat = catalogMap(CATALOG);
const entry = cat.get("COLOR")!;
const block = (params: BlockData["params"] = {}): BlockData => ({ id: "c", type: "COLOR", x: 0, y: 0, params });
const none = new Set<string>();

describe("COLOR catalog entry", () => {
  it("has R/G/B inputs 0..255 (default white) and clamped channels, light data and hex as outputs", () => {
    expect(entry.category).toBe("io");
    expect(entry.inputs).toEqual({ R: "REAL", G: "REAL", B: "REAL" });
    expect(entry.outputs).toEqual({ RO: "REAL", GO: "REAL", BO: "REAL", RGB: "DATA", HEX: "TEXT" });
    expect(entry.input_defaults).toEqual({ R: 255, G: 255, B: 255 });
    expect(entry.meta.G).toMatchObject({ min: 0, max: 255 });
    expect(Object.values(CHANNEL_OUTPUTS).every((p) => p in entry.outputs)).toBe(true);
    expect(entry.i18n?.de.title).toBe("Farbe");
  });
});

describe("channels and hex", () => {
  it("clamps and rounds channels like the engine, refuses non-numbers", () => {
    expect([-5, 0, 0.5, 1.49, 127.5, 254.6, 300, Infinity, -Infinity].map(clampChannel)).toEqual([0, 0, 1, 1, 128, 255, 255, 255, 0]);
    expect(clampChannel(NaN)).toBeNull();
    expect(clampChannel(null)).toBeNull();
    expect(clampChannel(undefined)).toBeNull();
    expect(clampChannel("12")).toBeNull();
    expect(clampChannel(true)).toBeNull();
  });

  it("converts between RGB and hex", () => {
    expect(rgbToHex([255, 128, 0])).toBe("#ff8000");
    expect(rgbToHex([1, 2, 3])).toBe("#010203");
    expect(rgbToHex([-4, 300, 12.6])).toBe("#00ff0d");
    expect(hexToRgb("#ff8000")).toEqual([255, 128, 0]);
    expect(hexToRgb(" FF8000 ")).toEqual([255, 128, 0]);
    expect(hexToRgb("#f80")).toEqual([255, 136, 0]);
    for (const bad of ["", "#", "#ff80", "#ff80001", "#gg0000", "red"]) expect(hexToRgb(bad), bad).toBeNull();
    for (const rgb of [[0, 0, 0], [255, 255, 255], [18, 52, 86]]) expect(hexToRgb(rgbToHex(rgb))).toEqual(rgb);
  });

  it("picks a readable text colour on a swatch", () => {
    expect(contrastText("#ffffff")).toBe("#000");
    expect(contrastText("#ffff00")).toBe("#000");
    expect(contrastText("#000080")).toBe("#fff");
    expect(contrastText("nope")).toBe("#000");
  });
});

describe("swatch colour", () => {
  it("comes from the constants in edit mode, defaults white", () => {
    expect(swatchColor(constantChannels(block(), entry))).toBe("#ffffff");
    expect(swatchColor(constantChannels(block({ R: 255, G: 128, B: 0 }), entry))).toBe("#ff8000");
    expect(swatchColor(constantChannels(block({ R: 999, G: -1, B: 12.4 }), entry))).toBe("#ff000c");
  });

  it("is unknown while a channel is wired (edit mode) or a value is invalid", () => {
    expect(constantChannels(block({ R: 10 }), entry, new Set(["G"]))).toEqual([10, null, 255]);
    expect(swatchColor(constantChannels(block(), entry, new Set(["G"])))).toBeNull();
    expect(swatchColor([1, 2])).toBeNull();
  });

  it("follows the live (backtest, simulation) values of RO/GO/BO", () => {
    const vals: Record<string, number | null> = { RO: 0, GO: 128, BO: 255, R: 99 };
    expect(swatchColor(liveChannels((p) => vals[p]))).toBe("#0080ff");
    vals.GO = null;
    expect(swatchColor(liveChannels((p) => vals[p]))).toBeNull();
    expect(swatchColor(liveChannels(() => undefined))).toBeNull();
  });

  it("sits in the free area between the port labels, inside the block", () => {
    const { w, h } = blockSize(entry);
    const r = swatchRect(entry);
    const c = glyphCenter(entry);
    expect(r.w).toBeGreaterThanOrEqual(30);
    expect(r.h).toBe(r.w);
    expect(r.x).toBeGreaterThanOrEqual(1 * 6.2 + 8 - 2);
    expect(r.x + r.w).toBeLessThanOrEqual(w - (3 * 6.2 + 8) + 2);
    expect(r.y).toBeGreaterThan(20);
    expect(r.y + r.h).toBeLessThan(h);
    expect(Math.abs(r.x + r.w / 2 - c.x)).toBeLessThanOrEqual(1);
  });
});

describe("colour mixer", () => {
  it("shows raw constants, defaults for empty fields and live values for wired channels", () => {
    expect(mixerChannels({}, none, {}, entry.input_defaults)).toEqual([255, 255, 255]);
    expect(mixerChannels({ R: "10", G: "", B: "300" }, none)).toEqual([10, 255, 255]);
    expect(mixerChannels({ R: "x" }, none)).toEqual([null, 255, 255]);
    expect(mixerChannels({ R: "10" }, new Set(["R"]), { R: 42.4 })).toEqual([42, 255, 255]);
    expect(mixerChannels({}, new Set(["R"]))).toEqual([null, 255, 255]);
    expect(rawChannel("1,6")).toBe(2);
    expect(rawChannel(true)).toBe(255);
  });

  it("sets one channel from a slider or number field, clamped; wired channels stay", () => {
    expect(setChannel({ R: "1" }, none, "G", 300)).toEqual({ R: "1", G: "255" });
    expect(setChannel({}, none, "B", 12.5)).toEqual({ B: "13" });
    const raw = { R: "1" };
    expect(setChannel(raw, new Set(["R"]), "R", 50)).toBe(raw);
    expect(setChannel(raw, none, "R", NaN)).toBe(raw);
    expect(parseChannelText({}, none, "R", "77")).toEqual({ R: "77" });
    expect(parseChannelText({}, none, "R", "-3")).toEqual({ R: "0" });
    expect(parseChannelText({ R: "5" }, none, "R", "")).toEqual({ R: "" });
    expect(parseChannelText({}, none, "R", "abc")).toEqual({ R: "abc" });
    expect(parseChannelText(raw, new Set(["R"]), "R", "9")).toBe(raw);
  });

  it("sets the unwired channels from a hex code or the picker", () => {
    expect(setHex({}, none, "#ff8000")).toEqual({ R: "255", G: "128", B: "0" });
    expect(setHex({ G: "7" }, new Set(["G"]), "#ff8000")).toEqual({ R: "255", G: "7", B: "0" });
    expect(setHex({}, none, "#ff80")).toBeNull();
  });

  it("writes the input constants through the dialog fields (default dropped) and the undo stack", () => {
    const fields = paramFields(entry).filter((f) => f.input);
    expect(fields.map((f) => [f.key, f.kind])).toEqual([["R", "number"], ["G", "number"], ["B", "number"]]);
    const raw = setHex({}, none, "#ff8000")!;
    const parsed = Object.fromEntries(fields.map((f) => [f.key, parseField(f, raw[f.key] ?? "")]));
    expect(parsed).toEqual({ R: { ok: true, value: undefined }, G: { ok: true, value: 128 }, B: { ok: true, value: 0 } });
    expect(parseField(fields[0], "256")).toMatchObject({ ok: false });

    const plan = emptyPlan("p", "P");
    plan.blocks.push(block());
    const m = new PlanModel(plan, cat);
    const undo = new History(m);
    undo.run(constantCommand(m, "c", "G", 128)!);
    expect(m.block("c")!.params).toEqual({ G: 128 });
    expect(swatchColor(constantChannels(m.block("c")!, entry))).toBe("#ff80ff");
    undo.undo();
    expect(m.block("c")!.params).toEqual({});
  });
});
