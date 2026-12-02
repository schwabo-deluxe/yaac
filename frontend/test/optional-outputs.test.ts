import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { entryOf } from "../src/model/code-block";
import { blockSize, noteFont, noteLines, noteSize } from "../src/model/geometry";

const catalog = new Map(CATALOG.map((e) => [e.type, e]));

describe("optional outputs", () => {
  it("IN_REAL shows VALID only with stale_min > 0", () => {
    const off = entryOf(catalog, { type: "IN_REAL", params: { entity_id: "sensor.x" } })!;
    expect(Object.keys(off.outputs)).toEqual(["OUT"]);
    expect(entryOf(catalog, { type: "IN_REAL", params: { stale_min: 0 } })).toBe(off);
    const on = entryOf(catalog, { type: "IN_BOOL", params: { stale_min: 30 } })!;
    expect(Object.keys(on.outputs)).toEqual(["OUT", "VALID"]);
    expect(entryOf(catalog, { type: "IN_BOOL", params: { stale_min: 45 } })).toBe(on);
  });

  it("an input block without the data check keeps its size", () => {
    const off = entryOf(catalog, { type: "IN_REAL", params: {} })!;
    const on = entryOf(catalog, { type: "IN_REAL", params: { stale_min: 30 } })!;
    expect(blockSize(off).h).toBe(40);
    expect(blockSize(on).h).toBe(60);
  });
});

describe("note font size", () => {
  it("defaults to 12 and is clamped", () => {
    expect(noteFont({})).toBe(12);
    expect(noteFont({ font_size: 100 })).toBe(48);
    expect(noteFont({ font_size: 2 })).toBe(8);
  });

  it("larger text wraps earlier and makes the note taller", () => {
    const text = "Wind data required: without a working wind source the blinds go up";
    expect(noteLines(text, 400, 24).length).toBeGreaterThan(noteLines(text, 400).length);
    expect(noteSize({ width: 400, font_size: 24 }, text).h).toBeGreaterThan(noteSize({ width: 400 }, text).h);
    expect(noteSize({}, "kurz").h).toBe(30); // unchanged for the default size
  });
});
