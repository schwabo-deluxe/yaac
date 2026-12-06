import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import {
  autoCall,
  durationOptions,
  findHouseEntity,
  formatWhen,
  modeIcon,
  parseCustomUntil,
  parseHouse,
  setModeCall,
  sinceText,
  sourceText,
  statusLine,
  toInputValue,
  type EntityState,
} from "../src/model/house-model";

afterEach(() => setLang("en"));

const MODES = [
  { id: "present", class: "present", label: "At home", icon: "" },
  { id: "away", class: "away", label: "Away", icon: "" },
  { id: "vacation", class: "vacation", label: "Vacation", icon: "mdi:beach" },
  { id: "guests", class: "present", label: "Guests", icon: "" },
];

/** 2026-12-07 12:00 local. */
const NOW = new Date(2026, 11, 7, 12, 0, 0).getTime();

function select(attrs: Record<string, unknown> = {}, state = "At home"): EntityState {
  return {
    state,
    attributes: {
      plan_id: "house",
      block_id: "m",
      mode: "present",
      mode_class: "present",
      source: "presence",
      why: "At home: automatic, somebody is home",
      since: new Date(NOW - 3_600_000).toISOString(),
      until: null,
      manual: false,
      modes: MODES,
      ...attrs,
    },
  };
}

describe("parseHouse", () => {
  it("reads the select entity", () => {
    const v = parseHouse("select.house_mode", select())!;
    expect(v.mode).toBe("present");
    expect(v.label).toBe("At home");
    expect(v.manual).toBe(false);
    expect(v.until).toBe(0);
    expect(v.since).toBe(NOW - 3_600_000);
    expect(v.modes.map((m) => m.id)).toEqual(["present", "away", "vacation", "guests"]);
    expect(v.plan).toBe("house");
    expect(v.block).toBe("m");
    expect(v.available).toBe(true);
  });

  it("is null for other entities and unavailable while the plan does not run", () => {
    expect(parseHouse("select.x", undefined)).toBeNull();
    expect(parseHouse("select.x", { state: "a", attributes: { options: ["a"] } })).toBeNull();
    const v = parseHouse("select.house_mode", select({}, "unavailable"))!;
    expect(v.available).toBe(false);
    expect(v.label).toBe("");
  });

  it("finds the first house mode select", () => {
    const states = {
      "select.a_other": { state: "x", attributes: {} },
      "select.z_house": select(),
      "select.b_house": select(),
      "sensor.q": select(),
    };
    expect(findHouseEntity(states)).toBe("select.b_house");
    expect(findHouseEntity({})).toBeUndefined();
  });

  it("picks icons by mode and class", () => {
    const v = parseHouse("e", select())!;
    expect(v.modes.map(modeIcon)).toEqual([
      "mdi:home-account",
      "mdi:home-export-outline",
      "mdi:beach",
      "mdi:account-group",
    ]);
  });
});

describe("texts", () => {
  it("names the source in both languages", () => {
    expect(sourceText("calendar")).toBe("Calendar");
    expect(sourceText("manual")).toBe("Chosen manually");
    setLang("de");
    expect(sourceText("calendar")).toBe("Kalender");
    expect(sourceText("dist")).toBe("Entfernung der Bewohner");
    expect(sourceText("default")).toBe("Automatik");
  });

  it("formats a moment relative to today", () => {
    expect(formatWhen(new Date(2026, 11, 7, 18, 0).getTime(), NOW, "en-US")).toBe("18:00");
    expect(formatWhen(new Date(2026, 11, 8, 6, 0).getTime(), NOW, "en-US")).toBe("tomorrow 06:00");
    expect(formatWhen(new Date(2026, 11, 14, 18, 30).getTime(), NOW, "en-US")).toMatch(/Mon.*18:30$/);
    setLang("de");
    expect(formatWhen(new Date(2026, 11, 8, 6, 0).getTime(), NOW, "de-DE")).toBe("morgen 06:00");
  });

  it("builds the status line with the end", () => {
    const manual = parseHouse("e", select({ source: "manual", manual: true, until: new Date(2026, 11, 8, 6, 0).toISOString() }))!;
    expect(statusLine(manual, NOW, "en-US")).toBe("Chosen manually, until tomorrow 06:00");
    const open = parseHouse("e", select({ source: "manual", manual: true }))!;
    expect(statusLine(open, NOW, "en-US")).toBe("Chosen manually, until you go back to automatic");
    const auto = parseHouse("e", select())!;
    expect(statusLine(auto, NOW, "en-US")).toBe("Presence");
    setLang("de");
    expect(statusLine(manual, NOW, "de-DE")).toBe("Manuell gewählt, bis morgen 06:00");
    expect(sinceText(auto, NOW, "de-DE")).toBe("seit 11:00");
  });
});

describe("duration choices", () => {
  it("offers rule, 2 h, tonight, tomorrow morning and open", () => {
    const o = durationOptions(NOW);
    expect(o.map((x) => x.id)).toEqual(["rule", "2h", "tonight", "morning", "open"]);
    expect(o[1].choice).toEqual({ kind: "minutes", minutes: 120 });
    expect(o[2].choice).toEqual({ kind: "until", at: new Date(2026, 11, 7, 22, 0).getTime() });
    expect(o[3].choice).toEqual({ kind: "until", at: new Date(2026, 11, 8, 6, 0).getTime() });
  });

  it("leaves tonight out when it is less than an hour away", () => {
    const late = new Date(2026, 11, 7, 21, 30).getTime();
    expect(durationOptions(late).map((x) => x.id)).toEqual(["rule", "2h", "morning", "open"]);
    // after midnight the morning is today's 06:00 or the next day's: always in the future
    const night = new Date(2026, 11, 7, 23, 30).getTime();
    const morning = durationOptions(night).find((x) => x.id === "morning")!;
    expect(morning.choice).toEqual({ kind: "until", at: new Date(2026, 11, 8, 6, 0).getTime() });
  });

  it("translates the labels", () => {
    setLang("de");
    expect(durationOptions(NOW).map((x) => x.label)).toEqual([
      "Bis Automatik",
      "2 Stunden",
      "Bis heute Abend",
      "Bis morgen früh",
      "Bis ich zurückschalte",
    ]);
  });

  it("parses the custom end", () => {
    expect(parseCustomUntil("2026-12-14T18:00", NOW)).toBe(new Date(2026, 11, 14, 18, 0).getTime());
    expect(parseCustomUntil("2026-12-07T11:00", NOW)).toBeNull(); // past
    expect(parseCustomUntil("", NOW)).toBeNull();
    expect(parseCustomUntil("2026-02-31T10:00", NOW)).toBeNull();
    expect(toInputValue(new Date(2026, 11, 14, 8, 5).getTime())).toBe("2026-12-14T08:05");
  });
});

describe("action calls", () => {
  const v = parseHouse("select.house_mode", select())!;

  it("sets a mode with a duration", () => {
    expect(setModeCall(v, "away", { kind: "minutes", minutes: 150 })).toEqual({
      domain: "yaac",
      service: "set_house_mode",
      data: { mode: "away", plan: "house", block: "m", duration: { hours: 2, minutes: 30 } },
    });
  });

  it("sets a mode until a local time", () => {
    const c = setModeCall(v, "vacation", { kind: "until", at: new Date(2026, 11, 14, 18, 5).getTime() });
    expect(c.data).toEqual({ mode: "vacation", plan: "house", block: "m", until: "2026-12-14 18:05:00" });
  });

  it("open-ended is duration 0, the rule names nothing", () => {
    expect(setModeCall(v, "guests", { kind: "open" }).data.duration).toEqual({ hours: 0, minutes: 0 });
    const r = setModeCall(v, "guests", { kind: "rule" }).data;
    expect(r).toEqual({ mode: "guests", plan: "house", block: "m" });
  });

  it("goes back to automatic", () => {
    expect(autoCall(v)).toEqual({ domain: "yaac", service: "house_mode_auto", data: { plan: "house", block: "m" } });
    const bare = { ...v, plan: "", block: "" };
    expect(autoCall(bare).data).toEqual({});
  });
});
