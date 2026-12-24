/**
 * Debug view: how a recorded value is shown (pure, display only: the payload, the export and the plan values stay as they are).
 * Missing value = "–" everywhere, booleans on / off, UI language number format, Unix time as local date and time, decimal hours of the day
 * as hh:mm, durations readable, units where the block defines them.
 */
import { locale, t } from "../i18n";
import { ownerText } from "./debug-adapters";

export const DASH = "–";

/** Display formats the backend names (``fmt`` of a track) besides plain unit strings. */
export type DebugFmt = "ts" | "clock" | "frac" | "dur_s" | "dur_min" | "dur_h" | "bool" | "unwired";

/** The part of a track the formatters need (``PortTrace`` satisfies it). */
export interface ValueSpec {
  type?: string;
  enc?: string;
  unit?: string;
  fmt?: string;
  vmap?: Record<string, string>;
  /** Owner field of a lamp: titles of the blocks that claim it. */
  sources?: Record<string, { title: string; scenes?: Record<string, string> }>;
  meta?: { kind?: string; unit?: string } | undefined;
}

const nullish = (x: unknown): boolean => x === null || x === undefined || (typeof x === "number" && Number.isNaN(x));

const nf = new Map<string, Intl.NumberFormat>();
function numberFormat(digits: number): Intl.NumberFormat {
  const k = `${locale()}|${digits}`;
  let f = nf.get(k);
  if (!f) nf.set(k, (f = new Intl.NumberFormat(locale(), { maximumFractionDigits: digits, useGrouping: false })));
  return f;
}

/** A number in the UI language (decimal comma in German): integers as they are, else 3 / 2 / 1 digits by size like the live values. */
export function fmtNum(v: number, integer = false): string {
  if (!Number.isFinite(v)) return DASH;
  if (integer || Number.isInteger(v)) return numberFormat(0).format(v);
  const a = Math.abs(v);
  return numberFormat(a >= 100 ? 1 : a >= 1 ? 2 : 3).format(v);
}

const two = (n: number) => String(n).padStart(2, "0");

/** Decimal hours of the day (``16.47``) as ``16:28`` (rounded to the minute, 24 h wraps to 00:00). */
export function clockText(h: number): string {
  if (!Number.isFinite(h)) return DASH;
  const total = Math.round((((h % 24) + 24) % 24) * 60) % 1440;
  return `${two(Math.floor(total / 60))}:${two(total % 60)}`;
}

/** Unix seconds as local date and time (``20.12.2026 14:32``; today only the time). */
export function dateTimeText(ts: number): string {
  if (!Number.isFinite(ts)) return DASH;
  const d = new Date(ts * 1000);
  const time = d.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString(locale(), { day: "2-digit", month: "2-digit", year: "numeric" })} ${time}`;
}

/** Seconds readable: ``45 s``, ``20 min``, ``1 h 30 min``, ``2 d 3 h`` (the unit letters are the same in both languages). */
export function durationText(sec: number): string {
  if (!Number.isFinite(sec)) return DASH;
  const neg = sec < 0 ? "-" : "";
  const n = Math.round(Math.abs(sec));
  if (n < 60) return `${neg}${fmtNum(Math.abs(sec) < 10 ? Math.abs(sec) : n)} s`;
  const d = Math.floor(n / 86400);
  const h = Math.floor((n % 86400) / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = n % 60;
  const parts = d ? [`${d} d`, ...(h ? [`${h} h`] : [])] : h ? [`${h} h`, ...(m ? [`${m} min`] : [])] : [`${m} min`, ...(s ? [`${s} s`] : [])];
  return neg + parts.join(" ");
}

/** A number with its unit (``13 %``, ``7,7 °C``, ``-46°``; seconds and minutes as a readable duration). */
export function withUnit(v: number, unit: string | undefined, integer = false): string {
  if (!unit) return fmtNum(v, integer);
  if (unit === "s") return durationText(v);
  if (unit === "min") return durationText(v * 60);
  if (unit === "°") return `${fmtNum(v, integer)}°`;
  return `${fmtNum(v, integer)} ${unit}`;
}

/** The unit shown with a track: a share (``frac``) is shown in percent. */
export function unitOf(p: ValueSpec): string {
  return p.fmt === "frac" ? "%" : (p.meta?.unit ?? p.unit ?? "");
}

/** Factor between the recorded and the displayed number (a share 0..1 is drawn and listed as percent). */
export const scaleOf = (p: ValueSpec): number => (p.fmt === "frac" ? 100 : 1);

/** The recorded numbers of a ``ts`` track are Unix times (no chart, they are listed as text). */
export const isTimeTrack = (p: ValueSpec): boolean => p.fmt === "ts";

/** A 0 / 1 number that is a yes / no flag: shown on / off and drawn as a lane. */
export const isFlagTrack = (p: ValueSpec): boolean => p.fmt === "bool";

/** Number as drawn on a chart axis or in a tooltip of a group with the given format / unit. */
export function axisText(v: number, fmt: string | undefined, unit: string): string {
  if (fmt === "clock") return clockText(v);
  if (fmt === "dur_s" || (!fmt && unit === "s")) return durationText(v);
  if (fmt === "dur_min" || (!fmt && unit === "min")) return durationText(v * 60);
  if (fmt === "dur_h") return durationText(v * 3600);
  return fmtNum(v);
}

/**
 * The labels of all ticks of one axis: like ``axisText``, but never two equal labels for different ticks (a nearly constant series
 * has ticks 158.52 / 158.54: more decimals instead of 158,5 twice).
 */
export function axisTexts(ticks: (number | null)[], fmt: string | undefined, unit: string): string[] {
  const out = ticks.map((v) => (v === null ? "" : axisText(v, fmt, unit)));
  const vals = ticks.filter((v): v is number => v !== null);
  const plain = !fmt && unit !== "s" && unit !== "min";
  if (!plain || new Set(out.filter(Boolean)).size === vals.length) return out;
  const steps = vals.slice(1).map((v, i) => Math.abs(v - vals[i])).filter((d) => d > 0);
  if (!steps.length) return out;
  const need = Math.min(6, Math.max(1, Math.ceil(-Math.log10(Math.min(...steps))) + 1));
  const f = new Intl.NumberFormat(locale(), { minimumFractionDigits: 0, maximumFractionDigits: need, useGrouping: false });
  return ticks.map((v) => (v === null ? "" : f.format(v)));
}

/** Text of one recorded value of a track: missing "–", booleans on / off, known code values by the track's labels, numbers with format and unit. */
export function formatTrackValue(p: ValueSpec, v: unknown): string {
  if (nullish(v)) return DASH;
  if (typeof v === "boolean") return t(v ? "on" : "off");
  if (typeof v === "string") {
    if (v === "") return DASH;
    if (p.sources) return ownerText(v, p.sources);
    return p.vmap && Object.prototype.hasOwnProperty.call(p.vmap, v) ? p.vmap[v] : v;
  }
  if (typeof v !== "number") return String(v);
  if (p.vmap && Object.prototype.hasOwnProperty.call(p.vmap, String(v))) return p.vmap[String(v)]; // numeric codes (an operating mode 0 / 1 / 2)
  if (p.type === "BOOL" || p.fmt === "bool" || (p.meta?.kind === "lane" && (v === 0 || v === 1) && p.enc !== "text" && !p.unit && !p.fmt)) return t(v ? "on" : "off");
  switch (p.fmt) {
    case "unwired":
      return v < 0 ? t("not set") : fmtNum(v);
    case "ts":
      return v > 0 ? dateTimeText(v) : DASH; // 0 = none / open end
    case "clock":
      return clockText(v);
    case "frac":
      return `${fmtNum(v * 100)} %`;
    case "dur_s":
      return durationText(v);
    case "dur_min":
      return durationText(v * 60);
    case "dur_h":
      return durationText(v * 3600);
  }
  return withUnit(v, p.meta?.unit ?? p.unit, p.type === "INT");
}
