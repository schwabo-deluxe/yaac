import { describe, expect, it } from "vitest";
import { isTimeUnit, parseDuration } from "../src/model/duration";
import { parseField, type ParamField } from "../src/model/params";

describe("parseDuration", () => {
  it("converts suffixes into seconds", () => {
    const p = (s: string) => parseDuration(s, "s");
    expect(p("15m")).toBe(900);
    expect(p("15min")).toBe(900);
    expect(p("6.5h")).toBe(23400);
    expect(p("6,5h")).toBe(23400);
    expect(p("1d")).toBe(86400);
    expect(p("30s")).toBe(30);
    expect(p("1h30m")).toBe(5400);
    expect(p("1h 30m")).toBe(5400);
    expect(p("2w")).toBe(1209600);
  });
  it("converts into the field unit", () => {
    expect(parseDuration("18h", "d")).toBe(0.75);
    expect(parseDuration("90m", "h")).toBe(1.5);
    expect(parseDuration("2h", "min")).toBe(120);
  });
  it("rejects invalid text and non-time units", () => {
    expect(parseDuration("15x", "s")).toBeNull();
    expect(parseDuration("h", "s")).toBeNull();
    expect(parseDuration("1h x", "s")).toBeNull();
    expect(parseDuration("", "s")).toBeNull();
    expect(parseDuration("15m", "°C")).toBeNull();
    expect(parseDuration("15m", undefined)).toBeNull();
    expect(isTimeUnit("s")).toBe(true);
    expect(isTimeUnit("W")).toBe(false);
  });
});

describe("parseField with durations", () => {
  const f = (unit?: string): ParamField =>
    ({ key: "t_pause_s", kind: "number", type: "REAL", default: 0, meta: unit ? { unit } : {}, desc: "", input: false }) as ParamField;
  it("converts in time fields, keeps plain numbers, errors otherwise", () => {
    expect(parseField(f("s"), "15m")).toEqual({ ok: true, value: 900 });
    expect(parseField(f("s"), "14400")).toEqual({ ok: true, value: 14400 });
    expect(parseField(f("s"), "1,5")).toEqual({ ok: true, value: 1.5 });
    expect(parseField(f("d"), "18h")).toEqual({ ok: true, value: 0.75 });
    expect(parseField(f("s"), "15x").ok).toBe(false);
    expect(parseField(f(), "15m").ok).toBe(false);
  });
});
