import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import {
  addDays,
  emptyForm,
  formFromEvent,
  groupByDay,
  houseModeTitles,
  listRange,
  parseLocal,
  quickTitles,
  readOnlyReason,
  setAllDay,
  spanLabel,
  toPayload,
  validateForm,
  type CalEvent,
  type CalFeatures,
} from "../src/model/calendar-events";

afterEach(() => setLang("en"));

const ALL: CalFeatures = { create: true, update: true, delete: true };

function ev(over: Partial<CalEvent>): CalEvent {
  return { uid: "u1", recurrence_id: null, rrule: null, recurring: false, summary: "Trip", description: "", location: "", start: "2026-12-24", end: "2026-12-25", all_day: true, ...over };
}

describe("calendar events", () => {
  it("parses local dates strictly", () => {
    expect(parseLocal("2026-12-24", "10:30")?.getHours()).toBe(10);
    expect(parseLocal("2026-02-30")).toBeNull();
    expect(parseLocal("24.12.2026")).toBeNull();
    expect(parseLocal("2026-12-24", "25:00")).toBeNull();
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("lists the next 60 days from the start of today", () => {
    const r = listRange(new Date(2026, 11, 7, 15, 30));
    expect(r).toEqual({ start: "2026-12-07T00:00:00", end: "2027-02-05T00:00:00" });
  });

  it("starts a new event at the next full hour for one hour", () => {
    const f = emptyForm(new Date(2026, 11, 7, 23, 20), "Vacation");
    expect(f).toMatchObject({ uid: null, summary: "Vacation", allDay: false, startDate: "2026-12-08", startTime: "00:00", endDate: "2026-12-08", endTime: "01:00" });
  });

  it("converts an all-day event between the exclusive wire end and the last day of the form", () => {
    const f = formFromEvent(ev({ start: "2026-12-24", end: "2026-12-27" }));
    expect(f).toMatchObject({ allDay: true, startDate: "2026-12-24", endDate: "2026-12-26" });
    expect(toPayload(f)).toMatchObject({ summary: "Trip", start: "2026-12-24", end: "2026-12-27" });
  });

  it("sends timed events as local date-times without an offset", () => {
    const f = formFromEvent(ev({ all_day: false, start: new Date(2026, 11, 24, 10, 0).toISOString(), end: new Date(2026, 11, 24, 11, 30).toISOString(), description: "x" }));
    expect(toPayload(f)).toEqual({ summary: "Trip", start: "2026-12-24T10:00:00", end: "2026-12-24T11:30:00", description: "x" });
  });

  it("keeps the dates when the all-day switch is toggled", () => {
    const f = emptyForm(new Date(2026, 11, 7, 9, 0));
    const day = setAllDay(f, true);
    expect(day).toMatchObject({ allDay: true, startDate: f.startDate });
    const back = setAllDay(day, false);
    expect(back).toMatchObject({ allDay: false, startTime: "08:00", endTime: "09:00", endDate: f.startDate });
    expect(setAllDay(f, false)).toBe(f);
  });

  it("validates title and order of start and end", () => {
    const f = { ...emptyForm(new Date(2026, 11, 7, 9, 0)), summary: "Trip" };
    expect(validateForm(f)).toEqual([]);
    expect(validateForm({ ...f, summary: "  " })).toEqual(["The title is empty."]);
    expect(validateForm({ ...f, endTime: f.startTime, endDate: f.startDate })).toEqual(["The end must be after the start."]);
    expect(validateForm({ ...f, startDate: "x" })).toEqual(["Start or end is not a valid date."]);
    const day = setAllDay({ ...f }, true);
    expect(validateForm({ ...day, endDate: day.startDate })).toEqual([]); // one day: last day = first day
    expect(validateForm({ ...day, endDate: addDays(day.startDate, -1) })).toEqual(["The end must be after the start."]);
  });

  it("translates the problems", () => {
    setLang("de");
    expect(validateForm({ ...emptyForm(new Date()), summary: "" })).toEqual(["Der Titel ist leer."]);
  });

  it("shows recurring and unsupported events read-only", () => {
    expect(readOnlyReason(ev({}), ALL)).toBeNull();
    expect(readOnlyReason(ev({ recurring: true, rrule: "FREQ=WEEKLY" }), ALL)).toMatch(/Recurring/);
    expect(readOnlyReason(ev({ uid: null }), ALL)).toMatch(/no id/);
    expect(readOnlyReason(ev({}), { create: false, update: false, delete: false })).toMatch(/read-only/);
    expect(readOnlyReason(ev({}), { create: false, update: false, delete: true })).toBeNull();
  });

  it("groups by start day, all-day first", () => {
    const a = ev({ uid: "a", all_day: false, start: new Date(2026, 11, 24, 9, 0).toISOString(), end: new Date(2026, 11, 24, 10, 0).toISOString() });
    const b = ev({ uid: "b", start: "2026-12-24", end: "2026-12-25" });
    const c = ev({ uid: "c", start: "2026-12-23", end: "2026-12-24" });
    const groups = groupByDay([a, b, c]);
    expect(groups.map((g) => g.day)).toEqual(["2026-12-23", "2026-12-24"]);
    expect(groups[1].events.map((e) => e.uid)).toEqual(["b", "a"]);
  });

  it("labels the span of an event", () => {
    expect(spanLabel(ev({}))).toBe("all day");
    expect(spanLabel(ev({ start: "2026-12-24", end: "2026-12-27" }))).toMatch(/^all day until /);
    const s = new Date(2026, 11, 24, 10, 0);
    const e = new Date(2026, 11, 24, 11, 0);
    expect(spanLabel(ev({ all_day: false, start: s.toISOString(), end: e.toISOString() }))).toBe("10:00–11:00");
  });

  it("offers the house modes as quick titles in the UI language", () => {
    const modes = [
      { id: "present", class: "present" },
      { id: "away", class: "away" },
      { id: "sleep", class: "sleep" },
      { id: "vacation", class: "vacation", label_de: "Ferien" },
      { id: "party", class: "present", label_en: "Party night", manual_only: true },
      { id: "guests", class: "present", guests: true },
    ];
    expect(quickTitles(modes, "en")).toEqual(["Away", "Vacation", "Guests"]);
    expect(quickTitles(JSON.stringify(modes), "de")).toEqual(["Abwesend", "Ferien", "Gäste"]);
    expect(quickTitles("not json")).toEqual([]);
  });

  it("takes the quick titles from the plan's HOUSE_MODE block, else the defaults", () => {
    const plan = { blocks: [{ id: "h", type: "HOUSE_MODE", x: 0, y: 0, params: { modes: [{ id: "trip", class: "vacation", label_en: "Trip" }] } }] };
    expect(houseModeTitles(plan as never)).toEqual(["Trip"]);
    expect(houseModeTitles({ blocks: [] })).toEqual(["Away", "Vacation", "Guests"]);
    expect(houseModeTitles(undefined)).toEqual(["Away", "Vacation", "Guests"]);
  });
});
