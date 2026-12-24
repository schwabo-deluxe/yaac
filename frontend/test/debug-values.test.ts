import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import { DE } from "../src/i18n-de";
import { axisText, axisTexts, clockText, durationText, fmtNum, formatTrackValue, isFlagTrack, isTimeTrack, scaleOf, unitOf, withUnit } from "../src/model/debug-values";
import { ownerLabel, ownerText } from "../src/model/debug-adapters";
import { alignedData, coveredTime, chartColourIndex, chartGroups, groupTitle, sameSignal, portLabel, statusNote, trackLeaf, type BlockTrace, type PortTrace } from "../src/model/debug";
import { constText } from "../src/widgets/yaac-debug-ports";

afterEach(() => setLang("en"));

const port = (key: string, over: Partial<PortTrace> = {}): PortTrace =>
  ({ key, port: key.split("#")[1] ?? key, path: null, dir: "out", type: "REAL", enc: "num", t: [], v: [], ...over }) as PortTrace;
const block = (ports: PortTrace[], status: string[] = ["ok"]): BlockTrace =>
  ({
    plan: "p", plan_name: "P", block: "b", type: "T", title: "B", sheet: null, running: true, ports,
    status: { t: status.map((_, i) => i * 10), v: status }, errors: { t: [], v: [] },
    neighbours: { in: [], out: [], links: [], refs: [] }, adapter: null,
  }) as BlockTrace;

describe("formatTrackValue", () => {
  it("shows a missing value as a dash everywhere", () => {
    for (const v of [null, undefined, Number.NaN, ""]) expect(formatTrackValue({}, v)).toBe("–");
    expect(formatTrackValue({ fmt: "ts" }, 0)).toBe("–");
  });
  it("shows booleans and flags as on / off in both languages", () => {
    expect(formatTrackValue({ type: "BOOL" }, true)).toBe("on");
    expect(formatTrackValue({ type: "BOOL" }, 0)).toBe("off");
    expect(formatTrackValue({ type: "REAL", fmt: "bool" }, 1)).toBe("on");
    setLang("de");
    expect(formatTrackValue({ fmt: "bool" }, 0)).toBe("aus");
    expect(formatTrackValue({ type: "BOOL" }, true)).toBe("an");
    expect(isFlagTrack({ fmt: "bool" })).toBe(true);
  });
  it("uses the number format of the UI language", () => {
    expect(fmtNum(7.65)).toBe("7.65");
    setLang("de");
    expect(fmtNum(7.65)).toBe("7,65");
    expect(formatTrackValue({ unit: "°C" }, 7.65)).toBe("7,65 °C");
    expect(formatTrackValue({ unit: "%" }, 13)).toBe("13 %");
  });
  it("translates known code values only for tracks that carry the labels", () => {
    const p = { enc: "text", vmap: { hand: "Hand pause", auto: "Automatic" } };
    expect(formatTrackValue(p, "hand")).toBe("Hand pause");
    expect(formatTrackValue(p, "free text with hand inside")).toBe("free text with hand inside");
    expect(formatTrackValue({ enc: "text" }, "hand")).toBe("hand");
    expect(formatTrackValue({ vmap: { "1": "Heat" } }, 1)).toBe("Heat");
  });
  it("shows a share as percent, a Unix time as date and time, hours of the day as hh:mm", () => {
    expect(formatTrackValue({ fmt: "frac" }, 0.45)).toBe("45 %");
    expect(unitOf({ fmt: "frac" })).toBe("%");
    expect(scaleOf({ fmt: "frac" })).toBe(100);
    const ts = new Date(2020, 0, 5, 14, 32).getTime() / 1000;
    expect(formatTrackValue({ fmt: "ts" }, ts)).toMatch(/14:32$/);
    expect(isTimeTrack({ fmt: "ts" })).toBe(true);
    expect(clockText(16.4667)).toBe("16:28");
    expect(clockText(24)).toBe("00:00");
    expect(formatTrackValue({ fmt: "clock" }, 8.2)).toBe("08:12");
    expect(axisText(8.2, "clock", "")).toBe("08:12");
  });
  it("shows an unwired input (-1) as not set", () => {
    expect(formatTrackValue({ fmt: "unwired" }, -1)).toBe("not set");
    expect(formatTrackValue({ fmt: "unwired" }, 40)).toBe("40");
  });
  it("shows durations readable", () => {
    expect(durationText(45)).toBe("45 s");
    expect(durationText(1200)).toBe("20 min");
    expect(durationText(5400)).toBe("1 h 30 min");
    expect(durationText(2 * 86400 + 3 * 3600)).toBe("2 d 3 h");
    expect(formatTrackValue({ fmt: "dur_min" }, 90)).toBe("1 h 30 min");
    expect(formatTrackValue({ fmt: "dur_h" }, 2)).toBe("2 h");
    expect(withUnit(600, "s")).toBe("10 min");
    expect(withUnit(-46, "°")).toBe("-46°");
  });
});

describe("owners", () => {
  const sources = { "p/lamp": { title: "Evening", scenes: { "1": "Warm" } } };
  it("replaces an owner id by the block title and the scene name", () => {
    expect(ownerLabel("p/lamp:1", sources)).toContain("Evening");
    expect(ownerLabel("p/lamp:1", sources)).toContain("Warm");
    expect(ownerLabel("p/other", sources)).toBe("p/other");
  });
  it("replaces owner ids inside a longer text and leaves the rest alone", () => {
    expect(ownerText("p/lamp:1 (priority 10)", sources)).toContain("Evening");
    expect(ownerText("p/lamp:1 (priority 10)", sources)).toContain("(priority 10)");
    expect(ownerText("no owner here", sources)).toBe("no owner here");
    expect(formatTrackValue({ enc: "text", sources }, "p/lamp:1")).toContain("Evening");
  });
});

describe("names", () => {
  it("uses the backend port name, else the raw name (older payloads without names still render)", () => {
    expect(portLabel(port("p/b#POS_L", { name: "Position left" }))).toBe("Position left");
    expect(portLabel(port("p/b#POS_L"))).toBe("POS_L");
    expect(portLabel(port("p/b#BRI"))).toBe("BRI (brightness output)");
    expect(trackLeaf(port("p/b#STATUS.lit_rechts", { path: "lit_rechts", lname: "Sunlit share", lunit: "rechts" }))).toBe("Sunlit share (rechts)");
    expect(trackLeaf(port("p/b#STATUS.zzz", { path: "zzz" }))).toBe("zzz");
  });
  it("titles a chart by what it shows and never cuts it by a port prefix", () => {
    const b = block([
      port("p/b#T", { name: "Temperature", unit: "°C", t: [0, 1], v: [1, 2] }),
      port("p/b#H", { name: "Humidity", unit: "°C", t: [0, 1], v: [1, 2] }),
    ]);
    const g = chartGroups(b, new Set(b.ports.map((p) => p.key)));
    expect(groupTitle(g.charts[0], b.ports, "chart")).toBe("Temperature / Humidity (°C)");
    expect(groupTitle(null, [], "lanes")).toBe("States over time");
  });
});

describe("statusNote", () => {
  it("names the ports without a value and gives no invented reason", () => {
    const b = block([port("p/b#A", { dir: "in", name: "Valve gain", t: [0], v: [null] }), port("p/b#B", { dir: "in", name: "Room", t: [0], v: [21] })], ["invalid"]);
    expect(statusNote(b, 5)).toEqual({ state: "invalid", reason: "", missing: ["Valve gain"], optional: [], soft: false });
  });
  it("takes the reason from the block's own WHY text", () => {
    const b = block([port("p/b#WHY", { enc: "text", type: "TEXT", t: [0], v: ["No sensor"] })], ["invalid"]);
    expect(statusNote(b, 5).reason).toBe("No sensor");
  });
});

describe("constants and German texts", () => {
  it("shows an empty constant as not set and a value in display form", () => {
    expect(constText(port("p/b#X", { const: null }))).toBe("not set");
    expect(constText(port("p/b#X", { const: "" }))).toBe("not set");
    expect(constText(port("p/b#X", { type: "BOOL", const: true }))).toBe("on");
    setLang("de");
    expect(constText(port("p/b#X", { const: null }))).toBe("nicht gesetzt");
  });
  it("has a German text for every new label", () => {
    for (const k of ["States over time", "Comes from", "Goes to", "Belongs to", "Invalid: a value is missing", "Presence input not wired", "Also active", "Hand pause", "Decided by", "Controlled by", "Requests", "not set", "on", "off"])
      expect(DE[k], k).toBeTruthy();
  });
});

describe("axis labels, colours, folds, neighbour names", () => {
  it("never labels two different ticks the same", () => {
    expect(axisTexts([158.5, 158.52, 158.54], undefined, "K")).toEqual(["158.5", "158.52", "158.54"]);
    expect(axisTexts([0, 50, 100], undefined, "%")).toEqual(["0", "50", "100"]);
    setLang("de");
    expect(axisTexts([158.5, 158.52], undefined, "K")).toEqual(["158,5", "158,52"]);
  });
  it("gives two series of one chart different colours", () => {
    const m = chartColourIndex([{ id: "x", unit: "%", series: [{ key: "a", label: "A", raw: "a" }, { key: "b", label: "B", raw: "b" }, { key: "c", label: "C", raw: "c" }] }], new Map([["a", 0], ["b", 8], ["c", 16]]), 8);
    expect(new Set(m.values()).size).toBe(3);
  });
  it("keeps the sunlit share in its own chart, apart from other percent values", () => {
    const b = block([
      port("p/b#POS", { unit: "%", t: [0, 1], v: [0, 100] }),
      port("p/b#LIT", { unit: "%", fmt: "frac", t: [0, 1], v: [0, 0.5] }),
    ]);
    expect(chartGroups(b, new Set(b.ports.map((p) => p.key))).charts.map((c) => c.id)).toEqual(["u:%", "u:%:share"]);
  });
  it("treats percent signals that differ only by rounding as the same", () => {
    const a = port("p/b#OUT", { unit: "%", t: [0, 10, 20, 30], v: [100, 99.6, 0.4, 100] });
    const c = port("p/b#OUT2", { unit: "%", t: [0, 20, 30], v: [100, 0, 100] });
    expect(sameSignal(a, c)).toBe(true);
    expect(sameSignal(a, port("p/b#OUT3", { unit: "%", t: [0, 10, 30], v: [100, 50, 100] }))).toBe(false);
  });
});

describe("held values are drawn", () => {
  const b = block([port("p/b#X", { t: [10, 20, 40], v: [1, 2, null] })]);
  const g = (bb: BlockTrace) => chartGroups(bb, new Set(bb.ports.map((p) => p.key))).charts[0];
  it("holds a value up to the null row that ends it, which itself stays a gap", () => {
    const d = alignedData(b, g(b), 0, 100);
    const at = (x: number) => d[1][d[0].indexOf(x)];
    expect(at(20)).toBe(2);
    const before = d[0].findIndex((x) => (x ?? 0) > 39.99 && (x ?? 0) < 40);
    expect(d[1][before]).toBe(2); // the line reaches 40 ...
    expect(at(40)).toBeNull(); // ... where the value ends
    expect(at(80 > 0 ? 100 : 0)).toBeNull();
  });
  it("holds a value up to a gap (restart) and shows a gap from then on", () => {
    const d = alignedData(b, g(b), 0, 100, [30]);
    const before = d[0].findIndex((x) => (x ?? 0) > 29.99 && (x ?? 0) < 30);
    expect(d[1][before]).toBe(2);
    expect(d[1][d[0].indexOf(30)]).toBeNull();
  });
  it("counts the time a track covers, not its number of rows", () => {
    const many = port("p/b#A", { t: [0, 1, 2, 3, 4], v: [1, 2, 3, 4, null] });
    const long = port("p/b#B", { t: [0, 100], v: [1, null] });
    expect(coveredTime(long, 200)).toBe(100);
    expect(coveredTime(many, 200)).toBe(4);
    expect(coveredTime(port("p/b#C", { t: [0, 50], v: [null, 7] }), 200)).toBe(150);
  });
});
