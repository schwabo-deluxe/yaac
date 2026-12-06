/**
 * Logic of the house mode card (``yaac-house-card``): reads the state of the HOUSE_MODE select entity,
 * builds the texts (source, reason, end) and the duration choices and turns a choice into the call of the
 * action ``yaac.set_house_mode`` / ``yaac.house_mode_auto``. No DOM, no Home Assistant: tested with Vitest.
 */

import { t } from "../i18n";

export interface HouseModeInfo {
  id: string;
  cls: string;
  label: string;
  icon: string;
}

/** What the card shows, read from the select entity (state + attributes written by HOUSE_MODE). */
export interface HouseView {
  entity: string;
  /** Label of the current mode (the select's state), "" while the plan does not run. */
  label: string;
  mode: string;
  cls: string;
  source: string;
  why: string;
  /** Epoch ms of the last mode change / of the end (0 = none). */
  since: number;
  until: number;
  manual: boolean;
  modes: HouseModeInfo[];
  plan: string;
  block: string;
  available: boolean;
}

export interface EntityState {
  state: string;
  attributes: Record<string, unknown>;
}

const str = (v: unknown): string => (typeof v === "string" ? v : "");

function ms(v: unknown): number {
  const n = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isFinite(n) ? n : 0;
}

/** The card's view of a select entity, or null when it is not a house mode select (no ``modes`` attribute). */
export function parseHouse(entity: string, st: EntityState | undefined): HouseView | null {
  if (!st) return null;
  const a = st.attributes;
  if (!Array.isArray(a.modes)) return null;
  const modes: HouseModeInfo[] = [];
  for (const m of a.modes as Record<string, unknown>[]) {
    if (m && typeof m === "object" && typeof m.id === "string")
      modes.push({ id: m.id, cls: str(m.class), label: str(m.label) || m.id, icon: str(m.icon) });
  }
  const available = st.state !== "unavailable" && st.state !== "unknown";
  return {
    entity,
    label: available ? st.state : "",
    mode: str(a.mode),
    cls: str(a.mode_class),
    source: str(a.source),
    why: str(a.why),
    since: ms(a.since),
    until: ms(a.until),
    manual: a.manual === true,
    modes,
    plan: str(a.plan_id),
    block: str(a.block_id),
    available,
  };
}

/** The first entity that is a house mode select (for a new card without a configured entity). */
export function findHouseEntity(states: Record<string, EntityState>): string | undefined {
  return Object.keys(states)
    .filter((id) => id.startsWith("select."))
    .sort()
    .find((id) => parseHouse(id, states[id]) !== null);
}

const CLASS_ICONS: Record<string, string> = {
  present: "mdi:home-account",
  away: "mdi:home-export-outline",
  sleep: "mdi:sleep",
  vacation: "mdi:airplane",
};

/** Icon of a mode: its own ``icon`` or one of its class. */
export function modeIcon(m: HouseModeInfo): string {
  return m.icon || (m.cls === "present" && m.id === "guests" ? "mdi:account-group" : (CLASS_ICONS[m.cls] ?? "mdi:home"));
}

/** The source of the current mode as a short text. */
export function sourceText(source: string): string {
  switch (source) {
    case "manual":
      return t("Chosen manually");
    case "calendar":
      return t("Calendar");
    case "period":
      return t("Time period");
    case "presence":
      return t("Presence");
    case "dist":
      return t("Distance of the residents");
    case "sleep":
      return t("Sleep time");
    case "default":
      return t("Automatic");
    default:
      return source ? source : t("Automatic");
  }
}

const startOfDay = (d: Date): number => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** A moment as "18:00" today, "tomorrow 06:00" tomorrow, else "Mon 12/14, 18:00". */
export function formatWhen(at: number, now: number, locale: string): string {
  const d = new Date(at);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  const days = Math.round((startOfDay(d) - startOfDay(new Date(now))) / 86_400_000);
  if (days === 0) return time;
  if (days === 1) return `${t("tomorrow")} ${time}`;
  const date = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "numeric" }).format(d);
  return `${date}, ${time}`;
}

/** Second line of the card: the source and its end, e.g. "Manual, until tomorrow 06:00". */
export function statusLine(v: HouseView, now: number, locale: string): string {
  const src = sourceText(v.source);
  if (v.until > now) return t("{source}, until {when}", { source: src, when: formatWhen(v.until, now, locale) });
  if (v.manual && v.until === 0) return t("{source}, until you go back to automatic", { source: src });
  return src;
}

/** "since 14:05" for the last mode change (empty when unknown). */
export function sinceText(v: HouseView, now: number, locale: string): string {
  return v.since > 0 ? t("since {when}", { when: formatWhen(v.since, now, locale) }) : "";
}

// -- duration choices ---------------------------------------------------------------------------

export type Choice =
  | { kind: "rule" } // no end named: the rule of the HOUSE_MODE block decides
  | { kind: "minutes"; minutes: number }
  | { kind: "until"; at: number }
  | { kind: "open" }; // until the user goes back to automatic

export interface DurationOption {
  id: string;
  label: string;
  choice: Choice;
}

/** Hour of "until tonight" and of "tomorrow morning". */
export const TONIGHT_H = 22;
export const MORNING_H = 6;

function at(now: number, dayOffset: number, hour: number): number {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + dayOffset, hour, 0, 0, 0).getTime();
}

/** The quick choices for a mode tap at ``now`` (epoch ms). "Tonight" is left out when it is less than an hour away. */
export function durationOptions(now: number): DurationOption[] {
  const out: DurationOption[] = [
    { id: "rule", label: t("Until automatic"), choice: { kind: "rule" } },
    { id: "2h", label: t("2 hours"), choice: { kind: "minutes", minutes: 120 } },
  ];
  const tonight = at(now, 0, TONIGHT_H);
  if (tonight - now >= 3_600_000) out.push({ id: "tonight", label: t("Until tonight"), choice: { kind: "until", at: tonight } });
  const morning = at(now, 1, MORNING_H);
  out.push({ id: "morning", label: t("Until tomorrow morning"), choice: { kind: "until", at: morning } });
  out.push({ id: "open", label: t("Until I switch back"), choice: { kind: "open" } });
  return out;
}

/** ``<input type="datetime-local">`` value ("2026-12-14T18:00") as epoch ms; null when empty, invalid or not in the future. */
export function parseCustomUntil(value: string, now: number): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(value.trim());
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const at = new Date(y, mo - 1, d, h, mi, 0, 0);
  if (at.getMonth() !== mo - 1 || at.getDate() !== d) return null; // 31 February
  return at.getTime() > now ? at.getTime() : null;
}

/** Local "YYYY-MM-DDTHH:mm" of a moment (the value format of ``datetime-local``). */
export function toInputValue(ms: number): string {
  const d = new Date(ms);
  const p = (n: number): string => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

// -- the action calls ---------------------------------------------------------------------------

export interface ServiceCall {
  domain: string;
  service: string;
  data: Record<string, unknown>;
}

function target(v: HouseView): Record<string, unknown> {
  return v.plan && v.block ? { plan: v.plan, block: v.block } : {};
}

/** The call of ``yaac.set_house_mode`` for a mode and a choice (a named end is sent as local date and time). */
export function setModeCall(v: HouseView, modeId: string, choice: Choice): ServiceCall {
  const data: Record<string, unknown> = { mode: modeId, ...target(v) };
  if (choice.kind === "minutes") data.duration = { hours: Math.floor(choice.minutes / 60), minutes: choice.minutes % 60 };
  else if (choice.kind === "open") data.duration = { hours: 0, minutes: 0 };
  else if (choice.kind === "until") data.until = toInputValue(choice.at).replace("T", " ") + ":00";
  return { domain: "yaac", service: "set_house_mode", data };
}

/** The call of ``yaac.house_mode_auto`` (back to automatic). */
export function autoCall(v: HouseView): ServiceCall {
  return { domain: "yaac", service: "house_mode_auto", data: target(v) };
}
