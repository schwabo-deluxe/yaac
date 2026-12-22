import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import {
  duplicate,
  endsNextDay,
  eventProblems,
  formatEvents,
  listModel,
  listProblems,
  MAX_EVENTS,
  newEvent,
  nextLine,
  occurrences,
  parseEvents,
  repeatHint,
  repeatLine,
  setAllDay,
  spanOf,
  starts,
  whenLabel,
  type PlanEvent,
} from "../src/model/date-plan";

afterEach(() => setLang("en"));

const ev = (over: Partial<PlanEvent> = {}): PlanEvent => ({
  title: "Step test", date: "2026-12-24", from: "00:00", to: "03:00", all_day: false, repeat: "none", until: "", enabled: true, ...over,
});
const days = (e: PlanEvent, lo: string, hi: string) => [...starts(e, lo, hi)];
const NOW = new Date(2026, 11, 22, 12, 0); // Tue 22 Dec 2026, 12:00

describe("parse and format", () => {
  it("round-trips and fills defaults", () => {
    const list = [ev({ repeat: "weekly", until: "2027-03-01" }), ev({ title: "b", all_day: true })];
    expect(parseEvents(formatEvents(list))).toEqual(list);
    expect(parseEvents("")).toEqual([]);
    expect(parseEvents('[{"title":"x","date":"2026-12-24"}]')).toEqual([ev({ title: "x", from: "00:00", to: "00:00" })]);
    expect(parseEvents('{"a":1}')).toBeNull();
    expect(parseEvents("[ not")).toBeNull();
  });
  it("stores until only for a repeat", () => {
    expect(formatEvents([ev({ until: "2027-01-01" })])).not.toContain("until");
    expect(formatEvents([ev({ repeat: "daily", until: "2027-01-01" })])).toContain('"until":"2027-01-01"');
    expect(formatEvents([])).toBe("[]");
  });
});

describe("problems", () => {
  it("names the field", () => {
    expect(eventProblems(ev())).toEqual({});
    expect(Object.keys(eventProblems(ev({ title: " ", date: "2026-02-30", from: "", to: "25:00" })))).toEqual(["title", "date", "from", "to"]);
    expect(eventProblems(ev({ all_day: true, from: "", to: "" }))).toEqual({});
    expect(eventProblems(ev({ repeat: "daily", until: "2026-12-01" })).until).toBeTruthy();
    expect(eventProblems(ev({ repeat: "none", until: "garbage" }))).toEqual({});
  });
  it("lists problems per event and the count limit", () => {
    expect(listProblems([ev(), ev({ title: "Bad", date: "x" })])).toEqual(["Event 2 (Bad): Enter a real date."]);
    expect(listProblems(Array.from({ length: MAX_EVENTS + 1 }, () => ev()))[0]).toBe("At most 200 events.");
  });
});

describe("recurrence", () => {
  it("none, daily, weekly, until", () => {
    expect(days(ev(), "2026-12-01", "2027-01-31")).toEqual(["2026-12-24"]);
    expect(days(ev(), "2026-12-25", "2027-01-31")).toEqual([]);
    expect(days(ev({ repeat: "daily" }), "2026-12-23", "2026-12-26")).toEqual(["2026-12-24", "2026-12-25", "2026-12-26"]);
    expect(days(ev({ repeat: "daily", until: "2026-12-25" }), "2026-12-01", "2027-01-01")).toEqual(["2026-12-24", "2026-12-25"]);
    expect(days(ev({ repeat: "weekly" }), "2026-12-25", "2027-01-15")).toEqual(["2026-12-31", "2027-01-07", "2027-01-14"]);
  });
  it("monthly on day 31 skips short months", () => {
    expect(days(ev({ date: "2026-01-31", repeat: "monthly" }), "2026-01-01", "2026-12-31")).toEqual([
      "2026-01-31", "2026-03-31", "2026-05-31", "2026-07-31", "2026-08-31", "2026-10-31", "2026-12-31",
    ]);
    expect(days(ev({ date: "2026-11-15", repeat: "monthly" }), "2026-12-01", "2027-02-28")).toEqual(["2026-12-15", "2027-01-15", "2027-02-15"]);
  });
  it("yearly on Feb 29 only in leap years", () => {
    expect(days(ev({ date: "2024-02-29", repeat: "yearly" }), "2024-01-01", "2033-01-01")).toEqual(["2024-02-29", "2028-02-29", "2032-02-29"]);
    expect(days(ev({ repeat: "yearly" }), "2026-01-01", "2028-12-31")).toEqual(["2026-12-24", "2027-12-24", "2028-12-24"]);
  });
  it("overnight, equal times and all-day spans", () => {
    const night = spanOf(ev({ from: "22:00", to: "06:00" }), "2026-12-24")!;
    expect([night.start.getDate(), night.start.getHours(), night.end.getDate(), night.end.getHours()]).toEqual([24, 22, 25, 6]);
    expect(endsNextDay(ev({ from: "08:00", to: "08:00" }))).toBe(true);
    expect(endsNextDay(ev())).toBe(false);
    const all = spanOf(ev({ all_day: true }), "2026-12-24")!;
    expect(all.allDay).toBe(true);
    expect(all.end.getDate()).toBe(25);
  });
  it("occurrences: running first, then upcoming, none when over", () => {
    const e = ev({ repeat: "daily", from: "22:00", to: "06:00", date: "2026-12-01" });
    const at3 = occurrences(e, new Date(2026, 11, 22, 3, 0), 3);
    expect(at3).toHaveLength(3);
    expect(at3[0].start.getDate()).toBe(21); // the night that is running
    expect(occurrences(ev(), NOW, 3)).toHaveLength(1);
    expect(occurrences(ev({ date: "2026-12-01" }), NOW, 3)).toEqual([]);
  });
});

describe("list", () => {
  it("sorts by next occurrence, finished one-off events apart", () => {
    const list = [
      ev({ title: "late", date: "2027-02-01" }),
      ev({ title: "old", date: "2026-11-01" }),
      ev({ title: "weekly", date: "2026-11-02", repeat: "weekly" }), // next: Mon 28 Dec
      ev({ title: "soon", date: "2026-12-23" }),
      ev({ title: "off", date: "2026-12-22", from: "20:00", to: "21:00", enabled: false }),
    ];
    const m = listModel(list, NOW);
    expect(m.upcoming.map((r) => r.event.title)).toEqual(["off", "soon", "weekly", "late"]);
    expect(m.past.map((r) => r.event.title)).toEqual(["old"]);
    expect(m.next?.event.title).toBe("soon"); // a disabled event is not "next"
  });
  it("marks a running event and keeps faulty ones in the list", () => {
    const m = listModel([ev({ date: "2026-12-22", from: "11:00", to: "13:00" }), ev({ title: "bad", date: "x" })], NOW);
    expect(m.upcoming[0].running).toBe(true);
    expect(nextLine(m)).toBe("Running: Tue 22 Dec, 11:00–13:00");
    expect(m.upcoming.find((r) => r.event.title === "bad")?.problems.date).toBeTruthy();
  });
});

describe("texts", () => {
  it("whenLabel and nextLine", () => {
    const m = listModel([ev()], NOW);
    expect(nextLine(m)).toBe("Next: Thu 24 Dec, 00:00–03:00");
    expect(whenLabel(spanOf(ev({ all_day: true }), "2026-12-24")!)).toBe("Thu 24 Dec, all day");
    expect(whenLabel(spanOf(ev({ from: "22:00", to: "06:00" }), "2026-12-24")!)).toBe("Thu 24 Dec 22:00 – Fri 25 Dec 06:00");
    expect(nextLine(listModel([], NOW))).toBe("No upcoming event.");
    setLang("de");
    expect(nextLine(m)).toMatch(/^Nächster: Do\.?,? 24\. Dez\.?, 00:00–03:00$/);
  });
  it("repeat hints", () => {
    expect(repeatHint(ev({ date: "2026-01-31", repeat: "monthly" }))).toContain("31");
    expect(repeatHint(ev({ date: "2024-02-29", repeat: "yearly" }))).toBe("Only in leap years.");
    expect(repeatHint(ev({ date: "2026-01-15", repeat: "monthly" }))).toBe("");
  });
});

describe("edit helpers", () => {
  it("newEvent starts at the next full hour, one hour long", () => {
    const e = newEvent(new Date(2026, 11, 22, 23, 20));
    expect([e.date, e.from, e.to]).toEqual(["2026-12-23", "00:00", "01:00"]);
    expect(eventProblems({ ...e, title: "x" })).toEqual({});
  });
  it("duplicate marks the copy; all-day toggle keeps sensible times", () => {
    expect(duplicate(ev()).title).toBe("Step test (copy)");
    const timed = setAllDay(ev({ all_day: true, from: "00:00", to: "00:00" }), false);
    expect([timed.all_day, timed.from, timed.to]).toEqual([false, "08:00", "09:00"]);
    expect(setAllDay(ev(), true).from).toBe("00:00");
  });
});

describe("repeat line of a list row", () => {
  it("names weekday, day, date and end", () => {
    expect(repeatLine(ev())).toBe("");
    expect(repeatLine(ev({ repeat: "daily" }))).toBe("Every day");
    expect(repeatLine(ev({ date: "2026-12-29", repeat: "weekly", until: "2027-03-31" }))).toBe("Every Tuesday, until 31 Mar 2027");
    expect(repeatLine(ev({ date: "2026-01-31", repeat: "monthly" }))).toBe("Every month on day 31");
    expect(repeatLine(ev({ date: "2020-12-24", repeat: "yearly" }))).toBe("Every year on 24 Dec");
    setLang("de");
    expect(repeatLine(ev({ date: "2026-12-29", repeat: "weekly", until: "2027-03-31" }))).toBe("Jeden Dienstag, bis 31.03.2027");
    expect(repeatLine(ev({ date: "2026-01-31", repeat: "monthly" }))).toBe("Jeden Monat am 31.");
    expect(repeatLine(ev({ date: "2020-12-24", repeat: "yearly" }))).toBe("Jedes Jahr am 24.12.");
  });
});
