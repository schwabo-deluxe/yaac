/**
 * Event editor of the CALENDAR block (logic only, rendering is `widgets/yaac-calendar-editor.ts`):
 * the list range, the form of one event and its conversion to the websocket payload of
 * `yaac/calendar/*`, validation, grouping by day and the quick-pick titles from the modes of the
 * HOUSE_MODE block. Times are local; an all-day event has an inclusive last day in the form and
 * an exclusive end date on the wire (as Home Assistant has it).
 */

import { lang, t } from "../i18n";
import type { PlanData } from "./types";

/** Days of the list (from now). */
export const LOOKAHEAD_DAYS = 60;
/** Length of a new event (minutes). */
export const DEFAULT_MINUTES = 60;

export interface CalFeatures {
  create: boolean;
  update: boolean;
  delete: boolean;
}

/** An event as `yaac/calendar/events` delivers it (`start` / `end`: `YYYY-MM-DD` or an ISO date-time with offset). */
export interface CalEvent {
  uid: string | null;
  recurrence_id: string | null;
  rrule: string | null;
  recurring: boolean;
  summary: string;
  description: string;
  location: string;
  start: string;
  end: string;
  all_day: boolean;
}

export interface CalList {
  features: CalFeatures;
  events: CalEvent[];
}

/** What `yaac/calendar/create` and `update` take (`start`, `end`: `YYYY-MM-DD` or a local ISO date-time). */
export interface CalPayload {
  summary: string;
  start: string;
  end: string;
  description?: string;
}

/** The websocket calls of the editor (implemented by `YaacApi`). */
export interface CalendarApi {
  calendarEvents(entityId: string, start: string, end: string): Promise<CalList>;
  calendarCreate(entityId: string, event: CalPayload): Promise<void>;
  calendarUpdate(entityId: string, uid: string, event: CalPayload): Promise<void>;
  calendarDelete(entityId: string, uid: string): Promise<void>;
}

/** The form of one event. Dates `YYYY-MM-DD`, times `HH:MM`; for an all-day event `endDate` is the last day. */
export interface EventForm {
  uid: string | null;
  summary: string;
  allDay: boolean;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  description: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** `YYYY-MM-DD` of a local date. */
export function dayOf(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** `HH:MM` of a local date. */
export function timeOf(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Local date from `YYYY-MM-DD` (and `HH:MM`); null when it is not a real date. */
export function parseLocal(date: string, time = "00:00"): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const hm = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m || !hm) return null;
  const [y, mo, d, h, mi] = [+m[1], +m[2], +m[3], +hm[1], +hm[2]];
  const out = new Date(y, mo - 1, d, h, mi, 0, 0);
  const ok = out.getFullYear() === y && out.getMonth() === mo - 1 && out.getDate() === d && h < 24 && mi < 60;
  return ok ? out : null;
}

/** The day after `YYYY-MM-DD` (and `n` days later). */
export function addDays(date: string, n: number): string {
  const d = parseLocal(date);
  if (!d) return date;
  d.setDate(d.getDate() + n);
  return dayOf(d);
}

/** Start and end of the list: now until `days` later, as ISO strings with the local offset removed (the server reads them as local time). */
export function listRange(now: Date, days = LOOKAHEAD_DAYS): { start: string; end: string } {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 0, 0, 0, 0);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  return { start: `${dayOf(start)}T00:00:00`, end: `${dayOf(end)}T00:00:00` };
}

/** A new event: the next full hour, one hour long. */
export function emptyForm(now: Date, summary = ""): EventForm {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0, 0, 0);
  const end = new Date(start.getTime() + DEFAULT_MINUTES * 60000);
  return { uid: null, summary, allDay: false, startDate: dayOf(start), startTime: timeOf(start), endDate: dayOf(end), endTime: timeOf(end), description: "" };
}

/** The form of an existing event (an all-day event: the last day is the day before the exclusive end). */
export function formFromEvent(ev: CalEvent): EventForm {
  if (ev.all_day) {
    const last = addDays(ev.end.slice(0, 10), -1);
    const startDate = ev.start.slice(0, 10);
    return { uid: ev.uid, summary: ev.summary, allDay: true, startDate, startTime: "00:00", endDate: last < startDate ? startDate : last, endTime: "23:59", description: ev.description };
  }
  const s = new Date(ev.start);
  const e = new Date(ev.end);
  return { uid: ev.uid, summary: ev.summary, allDay: false, startDate: dayOf(s), startTime: timeOf(s), endDate: dayOf(e), endTime: timeOf(e), description: ev.description };
}

/** The form after the all-day switch was toggled: keeps what is possible. */
export function setAllDay(form: EventForm, allDay: boolean): EventForm {
  if (allDay === form.allDay) return form;
  return allDay
    ? { ...form, allDay, startTime: "00:00", endTime: "23:59" }
    : { ...form, allDay, startTime: "08:00", endTime: "09:00", endDate: form.startDate };
}

/** Problems of the form (translated), empty = can be saved. */
export function validateForm(form: EventForm): string[] {
  const out: string[] = [];
  if (!form.summary.trim()) out.push(t("The title is empty."));
  const s = parseLocal(form.startDate, form.allDay ? "00:00" : form.startTime);
  const e = parseLocal(form.endDate, form.allDay ? "00:00" : form.endTime);
  if (!s || !e) out.push(t("Start or end is not a valid date."));
  else if (form.allDay ? e < s : e <= s) out.push(t("The end must be after the start."));
  return out;
}

/** The payload of the form (all-day: the exclusive end date; timed: local date-times). */
export function toPayload(form: EventForm): CalPayload {
  const out: CalPayload = form.allDay
    ? { summary: form.summary.trim(), start: form.startDate, end: addDays(form.endDate, 1) }
    : { summary: form.summary.trim(), start: `${form.startDate}T${form.startTime}:00`, end: `${form.endDate}T${form.endTime}:00` };
  out.description = form.description;
  return out;
}

/** Recurring events are shown read-only. */
export function readOnlyReason(ev: CalEvent, features: CalFeatures): string | null {
  if (ev.recurring) return t("Recurring events are changed in Home Assistant.");
  if (!ev.uid) return t("This event has no id and cannot be changed.");
  if (!features.update && !features.delete) return t("This calendar is read-only.");
  return null;
}

/** Day (`YYYY-MM-DD`) an event starts on. */
export function startDay(ev: CalEvent): string {
  return ev.all_day ? ev.start.slice(0, 10) : dayOf(new Date(ev.start));
}

export interface DayGroup {
  day: string;
  events: CalEvent[];
}

/** The events grouped by their start day, in time order. */
export function groupByDay(events: CalEvent[]): DayGroup[] {
  const sorted = [...events].sort((a, b) => (startDay(a) === startDay(b) ? Number(b.all_day) - Number(a.all_day) || a.start.localeCompare(b.start) : startDay(a).localeCompare(startDay(b))));
  const out: DayGroup[] = [];
  for (const ev of sorted) {
    const day = startDay(ev);
    const last = out[out.length - 1];
    if (last?.day === day) last.events.push(ev);
    else out.push({ day, events: [ev] });
  }
  return out;
}

/** "Mon, 24 Dec" of `YYYY-MM-DD` in the UI language. */
export function dayLabel(day: string): string {
  const d = parseLocal(day);
  return d ? d.toLocaleDateString(lang() === "de" ? "de-DE" : "en-GB", { weekday: "short", day: "numeric", month: "short" }) : day;
}

/** The time span of an event: "all day", "all day until 27 Dec" or "10:00-11:00". */
export function spanLabel(ev: CalEvent): string {
  if (ev.all_day) {
    const last = addDays(ev.end.slice(0, 10), -1);
    return last > ev.start.slice(0, 10) ? t("all day until {day}", { day: dayLabel(last) }) : t("all day");
  }
  const s = new Date(ev.start);
  const e = new Date(ev.end);
  const end = dayOf(s) === dayOf(e) ? timeOf(e) : `${dayLabel(dayOf(e))} ${timeOf(e)}`;
  return `${timeOf(s)}–${end}`;
}

/** Titles worth a quick pick: the modes of the HOUSE_MODE block that are not the normal at-home mode (label in the UI language, else the id). */
export function quickTitles(modes: unknown, language: "en" | "de" = lang()): string[] {
  let list: unknown = modes;
  if (typeof modes === "string") {
    try {
      list = JSON.parse(modes);
    } catch {
      list = [];
    }
  }
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const m of list) {
    if (typeof m !== "object" || m === null) continue;
    const mode = m as Record<string, unknown>;
    const id = String(mode.id ?? "");
    if (!id || id === "present" || id === "sleep" || mode.manual_only === true) continue;
    const label = String(mode[`label_${language}`] ?? "") || DEFAULT_LABELS[language][id] || id;
    if (!out.includes(label)) out.push(label);
  }
  return out;
}

const DEFAULT_LABELS: Record<"en" | "de", Record<string, string>> = {
  en: { away: "Away", away_far: "Away (far)", vacation: "Vacation", guests: "Guests" },
  de: { away: "Abwesend", away_far: "Abwesend (weit)", vacation: "Urlaub", guests: "Gäste" },
};

/** Quick-pick titles of the plan: the modes of its HOUSE_MODE block, the defaults when it has none or no list. */
export function houseModeTitles(plan: Pick<PlanData, "blocks"> | undefined): string[] {
  const block = plan?.blocks.find((b) => b.type === "HOUSE_MODE");
  const modes = block?.params.modes;
  const own = quickTitles(modes ?? [{ id: "away" }, { id: "vacation" }, { id: "guests" }]);
  return own;
}
