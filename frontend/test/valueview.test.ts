import { describe, expect, it } from "vitest";
import { formatFull, isClipped } from "../src/model/valueview";

describe("formatFull", () => {
  it("pretty-prints DATA", () => {
    const r = formatFull({ on: true, bri: 60 }, "DATA");
    expect(r.text).toBe('{\n  "on": true,\n  "bri": 60\n}');
    expect(r.json).toBe(true);
  });
  it("parses DATA strings holding JSON", () => {
    expect(formatFull('{"a":1}', "DATA").text).toBe('{\n  "a": 1\n}');
  });
  it("falls back to raw text for invalid JSON", () => {
    const r = formatFull("not {json", "DATA");
    expect(r).toEqual({ text: "not {json", json: false, cut: false });
  });
  it("keeps TEXT unchanged", () => {
    expect(formatFull("Manuell: Lampen\nzwei", "TEXT").text).toBe("Manuell: Lampen\nzwei");
  });
  it("shows invalid as ?", () => {
    expect(formatFull(null, "DATA").text).toBe("?");
    expect(formatFull(undefined, "TEXT").text).toBe("?");
  });
  it("cuts at the size limit", () => {
    const r = formatFull("x".repeat(50), "TEXT", 10);
    expect(r.text).toBe("x".repeat(10));
    expect(r.cut).toBe(true);
  });
});

describe("isClipped", () => {
  it("is true for long DATA/TEXT only", () => {
    expect(isClipped("a".repeat(30), "TEXT")).toBe(true);
    expect(isClipped("abc", "TEXT")).toBe(false);
    expect(isClipped({ on: true, bri: 60, mode: "manual" }, "DATA")).toBe(true);
    expect(isClipped({ a: 1 }, "DATA")).toBe(false);
    expect(isClipped("a".repeat(30), "REAL")).toBe(false);
    expect(isClipped(null, "TEXT")).toBe(false);
  });
});
