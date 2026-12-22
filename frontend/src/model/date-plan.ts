/**
 * Events of the DATE_PLAN block (logic only, rendering is `widgets/yaac-date-plan-editor.ts`): the
 * param `EVENTS`, validation (the same rules as `engine/dateplan.py`), the recurrence maths, the
 * order of the list (by next occurrence, finished one-off events apart) and the texts of the
 * preview. Times are local to the browser; the block itself runs in the Home Assistant time zone.
 */

import { lang, t } from "../i18n";
import { addDays, dayOf, parseLocal, timeOf } from "./calendar-events";
import { parseData } from "./data-text";
import type { Value } from "./types";

export const MAX_EVENTS = 200;
export const REPEATS = ["none", "daily", "weekly", "monthly", "yearly"] as const;
export type Repeat = (typeof REPEATS)[number];

/** An event as it is stored in the param (`from`, `to` stay when the event is all-day). */
export interface PlanEvent {
  title: string;
  date: string;
  from: string;
  to: string;
  all_day: boolean;
  repeat: Repeat;
  /** Last day of a repeat (included), "" = no end. */
  until: string;
  enabled: boolean;
}

export type EventField = "title" | "date" | "from" | "to" | "until";
export type Problems = Partial<Record<EventField, string>>;

/** One run of an event. */
export interface Occurrence {
  start: Date;
  end: Date;
  allDay: boolean;
}

export interface Row {
  /** Index in the stored list. */
  index: number;
  event: PlanEvent;
  /** The next (or running) occurrence, null = none left. */
  next: Occurrence | null;
  running: boolean;
  problems: Problems;
}

export interface ListModel {
  upcoming: Row[];
  past: Row[];
  /** The next occurrence of any enabled event (running ones included). */
  next: Row | null;
}

/** The longest an occurrence lasts is 24 h (plus a DST hour): it started at most 2 days ago. */
const LOOKBACK_DAYS = 2;
/** A Feb 29 event needs up to 8 years. */
const HORIZON_DAYS = 9 * 366;

export function isRepeat(v: unknown): v is Repeat {
  return typeof v === "string" && (REPEATS as readonly string[]).includes(v);
}

/** Events of the param text (JSON or YAML); null when it is not a list. Unknown fields are dropped, missing ones get defaults. */
export function parseEvents(raw: string): PlanEvent[] | null {
  if (!raw.trim()) return [];
  const r = parseData(raw);
  if (!r.ok || !Array.isArray(r.value)) return null;
  return r.value.map(fromValue);
}

function fromValue(v: Value): PlanEvent {
  const o = typeof v === "object" && v !== null && !Array.isArray(v) ? v : {};
  const str = (k: string, d = "") => (typeof o[k] === "string" ? (o[k] as string) : d);
  const flag = (k: string, d: boolean) => (typeof o[k] === "boolean" ? (o[k] as boolean) : d);
  const repeat = o.repeat;
  return {
    title: str("title"),
    date: str("date"),
    from: str("from", "00:00"),
    to: str("to", "00:00"),
    all_day: flag("all_day", false),
    repeat: isRepeat(repeat) ? repeat : "none",
    until: str("until"),
    enabled: flag("enabled", true),
  };
}

/** The param value (`until` only when set). */
export function toValue(events: PlanEvent[]): Value {
  return events.map((e) => {
    const out: Record<string, Value> = { title: e.title.trim(), date: e.date, from: e.from, to: e.to, all_day: e.all_day, repeat: e.repeat };
    if (e.until && e.repeat !== "none") out.until = e.until;
    out.enabled = e.enabled;
    return out;
  });
}

/** The param text: compact JSON, one event per line. */
export function formatEvents(events: PlanEvent[]): string {
  const list = toValue(events) as Value[];
  return list.length ? `[\n${list.map((e) => "  " + JSON.stringify(e)).join(",\n")}\n]` : "[]";
}

const isTime = (s: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s);
  return !!m && +m[1] < 24 && +m[2] < 60;
};

/** Problems of one event by field (translated), empty = fine. */
export function eventProblems(e: PlanEvent): Problems {
  const out: Problems = {};
  if (!e.title.trim()) out.title = t("Enter a title.");
  if (!parseLocal(e.date)) out.date = t("Enter a real date.");
  if (!e.all_day) {
    if (!isTime(e.from)) out.from = t("Enter a start time.");
    if (!isTime(e.to)) out.to = t("Enter an end time.");
  }
  if (e.repeat !== "none" && e.until) {
    if (!parseLocal(e.until)) out.until = t("Enter a real date.");
    else if (parseLocal(e.date) && e.until < e.date) out.until = t("The last day is before the date.");
  }
  return out;
}

/** Problems of the whole list for the dialog (translated, one text per event with problems). */
export function listProblems(events: PlanEvent[]): string[] {
  const out: string[] = [];
  if (events.length > MAX_EVENTS) out.push(t("At most {n} events.", { n: MAX_EVENTS }));
  events.forEach((e, i) => {
    const p = Object.values(eventProblems(e));
    if (p.length) out.push(t("Event {n}{title}: {problem}", { n: i + 1, title: e.title.trim() ? ` (${e.title.trim()})` : "", problem: p.join(" ") }));
  });
  return out;
}

/** True when the event ends on the next day (`to` at or before `from`). */
export function endsNextDay(e: Pick<PlanEvent, "from" | "to" | "all_day">): boolean {
  return !e.all_day && isTime(e.from) && isTime(e.to) && hm(e.to) <= hm(e.from);
}

function hm(s: string): number {
  const [h, m] = s.split(":");
  return +h * 60 + +m;
}

/** A new event on `day` (a copy of the defaults). */
export function newEvent(now: Date, title = ""): PlanEvent {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0, 0, 0);
  const end = new Date(start.getTime() + 3600000);
  return { title, date: dayOf(start), from: timeOf(start), to: timeOf(end), all_day: false, repeat: "none", until: "", enabled: true };
}

/** A copy for "Duplicate": same data, the title marked as a copy. */
export function duplicate(e: PlanEvent): PlanEvent {
  return { ...e, title: t("{title} (copy)", { title: e.title.trim() }) };
}

/** The form after the all-day switch was toggled. */
export function setAllDay(e: PlanEvent, allDay: boolean): PlanEvent {
  if (allDay === e.all_day) return e;
  return allDay ? { ...e, all_day: true } : { ...e, all_day: false, from: isTime(e.from) && e.from !== "00:00" ? e.from : "08:00", to: isTime(e.to) && e.to !== "00:00" ? e.to : "09:00" };
}

// -- recurrence -------------------------------------------------------------------------------

/** Days since 1970 of `YYYY-MM-DD` (no time zone, no DST). */
function dayNo(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** `YYYY-MM-DD` when the day exists (a monthly event on the 31st skips short months, Feb 29 skips common years). */
function realDay(y: number, m: number, d: number): string | null {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? `${pad(y, 4)}-${pad(m)}-${pad(d)}` : null;
}

/** Days (ascending) between `lo` and `hi` (both `YYYY-MM-DD`, included) on which the event starts. */
export function* starts(e: PlanEvent, lo: string, hi: string): Generator<string> {
  if (!parseLocal(e.date)) return;
  const last = e.repeat !== "none" && e.until && e.until < hi ? e.until : hi;
  const first = lo > e.date ? lo : e.date;
  if (first > last) return;
  if (e.repeat === "none") {
    if (e.date >= first) yield e.date;
  } else if (e.repeat === "daily") {
    for (let d = first; d <= last; d = addDays(d, 1)) yield d;
  } else if (e.repeat === "weekly") {
    const gap = dayNo(first) - dayNo(e.date);
    for (let d = addDays(e.date, Math.ceil(gap / 7) * 7); d <= last; d = addDays(d, 7)) yield d;
  } else if (e.repeat === "monthly") {
    const day = +e.date.slice(8);
    const month = (s: string) => +s.slice(0, 4) * 12 + +s.slice(5, 7) - 1;
    for (let m = month(first); m <= month(last); m++) {
      const d = realDay(Math.floor(m / 12), (m % 12) + 1, day);
      if (d && d >= first && d <= last) yield d;
    }
  } else {
    const [, mo, day] = e.date.split("-").map(Number);
    for (let y = +first.slice(0, 4); y <= +last.slice(0, 4); y++) {
      const d = realDay(y, mo, day);
      if (d && d >= first && d <= last) yield d;
    }
  }
}

/** Start and end of the occurrence that starts on `day`. */
export function spanOf(e: PlanEvent, day: string): Occurrence | null {
  if (e.all_day) {
    const s = parseLocal(day);
    const n = parseLocal(addDays(day, 1));
    return s && n ? { start: s, end: n, allDay: true } : null;
  }
  const s = parseLocal(day, e.from);
  const n = parseLocal(endsNextDay(e) ? addDays(day, 1) : day, e.to);
  return s && n ? { start: s, end: n, allDay: false } : null;
}

/** The next `n` occurrences that have not ended at `now` (a running one comes first). */
export function occurrences(e: PlanEvent, now: Date, n = 3): Occurrence[] {
  const today = dayOf(now);
  const out: Occurrence[] = [];
  for (const d of starts(e, addDays(today, -LOOKBACK_DAYS), addDays(today, HORIZON_DAYS))) {
    const o = spanOf(e, d);
    if (o && o.end > now) {
      out.push(o);
      if (out.length >= n) break;
    }
  }
  return out;
}

/** The list of the dialog: events with a next occurrence by that time (disabled ones too), finished one-off events apart in stored order. */
export function listModel(events: PlanEvent[], now: Date): ListModel {
  const upcoming: Row[] = [];
  const past: Row[] = [];
  events.forEach((event, index) => {
    const problems = eventProblems(event);
    const next = Object.keys(problems).length ? null : (occurrences(event, now, 1)[0] ?? null);
    const row: Row = { index, event, next, running: next !== null && next.start <= now, problems };
    (next || Object.keys(problems).length ? upcoming : past).push(row);
  });
  const by = (a: Row, b: Row) => (a.next && b.next ? a.next.start.getTime() - b.next.start.getTime() || a.index - b.index : a.next ? -1 : b.next ? 1 : a.index - b.index);
  upcoming.sort(by);
  const first = upcoming.find((r) => r.next && r.event.enabled) ?? null;
  return { upcoming, past, next: first };
}

// -- texts ------------------------------------------------------------------------------------

/** "Thu 24 Dec" (English) / "Do., 24. Dez." (German). */
export function dayName(d: Date): string {
  if (lang() === "de") return d.toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" });
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.weekday} ${p.day} ${p.month}`;
}

/** "Thu 24 Dec, 00:00–03:00", "Thu 24 Dec, all day" or "Thu 24 Dec 22:00 – Fri 25 Dec 06:00". */
export function whenLabel(o: Occurrence): string {
  if (o.allDay) return `${dayName(o.start)}, ${t("all day")}`;
  if (dayOf(o.start) === dayOf(o.end)) return `${dayName(o.start)}, ${timeOf(o.start)}–${timeOf(o.end)}`;
  return `${dayName(o.start)} ${timeOf(o.start)} – ${dayName(o.end)} ${timeOf(o.end)}`;
}

/** Plain name of a repeat for the list and the select. */
export function repeatName(r: Repeat): string {
  switch (r) {
    case "daily":
      return t("Every day");
    case "weekly":
      return t("Every week");
    case "monthly":
      return t("Every month");
    case "yearly":
      return t("Every year");
    default:
      return t("Does not repeat");
  }
}

/** "24.12." / "24 Dec" (day and month, no year). */
function dayMonth(d: Date): string {
  if (lang() === "de") return `${d.getDate()}.${d.getMonth() + 1}.`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** "31.03.2027" / "31 Mar 2027". */
function fullDate(d: Date): string {
  if (lang() === "de") return d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Repeat line of a list row: what repeats (weekday / day / date) and until when, e.g. "Every Tuesday, until 31 Mar 2027". */
export function repeatLine(e: PlanEvent): string {
  if (e.repeat === "none") return "";
  const first = parseLocal(e.date);
  let base = repeatName(e.repeat);
  if (first) {
    if (e.repeat === "weekly") {
      const weekday = first.toLocaleDateString(lang() === "de" ? "de-DE" : "en-GB", { weekday: "long" });
      base = t("Every {weekday}", { weekday });
    } else if (e.repeat === "monthly") base = t("Every month on day {day}", { day: first.getDate() });
    else if (e.repeat === "yearly") base = t("Every year on {date}", { date: dayMonth(first) });
  }
  const end = e.until ? parseLocal(e.until) : null;
  return end ? `${base}, ${t("until {date}", { date: fullDate(end) })}` : base;
}

/** The line "Next: Thu 24 Dec, 00:00–03:00" (or "Running: ..." / "No upcoming event"); the title is shown next to it. */
export function nextLine(model: ListModel): string {
  const r = model.next;
  if (!r?.next) return t("No upcoming event.");
  return r.running ? t("Running: {when}", { when: whenLabel(r.next) }) : t("Next: {when}", { when: whenLabel(r.next) });
}

/** Hint under the date field for dates that not every month or year has. */
export function repeatHint(e: PlanEvent): string {
  if (!parseLocal(e.date)) return "";
  const day = +e.date.slice(8);
  if (e.repeat === "monthly" && day > 28) return t("Months without a day {day} are skipped.", { day });
  if (e.repeat === "yearly" && e.date.slice(5) === "02-29") return t("Only in leap years.");
  return "";
}
