/**
 * Balcony / facade block (FACADE): geometry, windows, sun position and the sunlit share of the glass.
 * Pure, no DOM. ``sunlitStrips`` is the model of the blind template's ``lit`` output (and of
 * ``blocks/facade.py: sunlit``): 16 vertical strips across the glass, each lit between the shadow of
 * the balcony ceiling (above) and the shadow of the side wall on the sun side (below).
 */

import { parseData } from "./data-text";
import { parseNumber } from "./params";
import type { Value } from "./types";

export const FACADE = "FACADE";

/** Balcony keys of the block (metres), as the blind template reads them. */
export const GEOMETRY = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"] as const;
export type GeoKey = (typeof GEOMETRY)[number];
export type Geometry = Partial<Record<GeoKey, number>> & { facade_az?: number | null; tilt_deg?: number | null };

export const WINDOW_KEYS = ["win_x", "win_w", "win_bottom", "win_top"] as const;
export type WindowKey = (typeof WINDOW_KEYS)[number];
export interface FacadeWindow {
  name: string;
  win_x: number;
  win_w: number;
  win_bottom: number;
  win_top: number;
}

/** Strips across the glass (same as the blind template). */
export const STRIPS = 16;
/** Facade azimuth of the preview when the block has none. */
export const DEFAULT_AZ = 180;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** Python's ``%`` (result has the sign of the divisor). */
const mod = (a: number, n: number) => ((a % n) + n) % n;

/**
 * Sun elevation and azimuth (degrees, azimuth from north clockwise) at ``ms`` (epoch milliseconds);
 * the low-precision almanac of ``engine/calendar.py: sun_position`` (~0.1°).
 */
export function sunPosition(ms: number, lat: number, lon: number): { elev: number; az: number } {
  const d = ms / 86400000 + 2440587.5 - 2451545.0;
  const g = rad(mod(357.529 + 0.98560028 * d, 360));
  const q = mod(280.459 + 0.98564736 * d, 360);
  const eclLon = rad(mod(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360));
  const eps = rad(23.439 - 0.00000036 * d);
  const ra = Math.atan2(Math.cos(eps) * Math.sin(eclLon), Math.cos(eclLon));
  const dec = Math.asin(Math.sin(eps) * Math.sin(eclLon));
  const gmst = mod(18.697374558 + 24.06570982441908 * d, 24);
  const ha = rad(gmst * 15 + lon) - ra;
  const phi = rad(lat);
  const s = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha);
  const elev = deg(Math.asin(Math.max(-1, Math.min(1, s))));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(ha));
  return { elev, az: mod(deg(az), 360) };
}

/** Sun azimuth relative to the facade normal, -180..180 (< 0 = from the left, seen from inside). */
export function relAzimuth(az: number, facadeAz: number): number {
  return mod(az - facadeAz + 180, 360) - 180;
}

/** Facade azimuth that counts: the block's, else ``fallback``. */
export function facadeAz(geo: Geometry, fallback = DEFAULT_AZ): number {
  const a = geo.facade_az;
  return typeof a === "number" && Number.isFinite(a) ? a : fallback;
}

/** Inclination of the glass (degrees from the horizontal): the block's, else 90 = a vertical wall. */
export function tiltDeg(geo: Geometry): number {
  const t = geo.tilt_deg;
  return typeof t === "number" && Number.isFinite(t) ? t : 90;
}

/** True for a sloped window (a roof window): the sun is judged by the angle to the glass, not by the wall model. */
export const isSloped = (geo: Geometry): boolean => Math.abs(tiltDeg(geo) - 90) > 1e-9;

/** Cosine of the angle between the sun and the glass normal (> 0 = in front of the glass); mirrors ``blocks/facade.py: incidence``. */
export function incidence(elev: number, az: number, facadeAzimuth: number, tilt: number): number {
  const t = rad(tilt);
  const g = rad(az - facadeAzimuth);
  const e = rad(elev);
  return Math.sin(t) * Math.cos(e) * Math.cos(g) + Math.cos(t) * Math.sin(e);
}

const COS_EDGE = Math.cos(rad(89.5));

/** The sun is on the glass: above the horizon and in front of it (a wall: within 89.5 degrees of the facade normal). */
export function sunOnGlass(geo: Geometry, elev: number, az: number, fallbackAz = DEFAULT_AZ): boolean {
  if (elev <= 0) return false;
  const faz = facadeAz(geo, fallbackAz);
  return isSloped(geo) ? incidence(elev, az, faz, tiltDeg(geo)) > COS_EDGE : Math.abs(relAzimuth(az, faz)) < 89.5;
}

/** One strip of the glass: lit between ``bot`` and ``top`` (nothing when ``top <= bot``). */
export interface Strip {
  x0: number;
  x1: number;
  bot: number;
  top: number;
}

export interface Sunlit {
  /** Share of the glass in direct sun, 0..1. */
  lit: number;
  strips: Strip[];
}

/** Sunlit share and the lit part of each strip; same model as the blind template's ``lit``. */
export function sunlitStrips(geo: Geometry, win: FacadeWindow, elev: number, az: number, fallbackAz = DEFAULT_AZ): Sunlit {
  const n = (k: GeoKey) => {
    const v = geo[k];
    return typeof v === "number" && Number.isFinite(v) ? v : 0;
  };
  const { win_x, win_w, win_bottom, win_top } = win;
  const strips = (bot: (x: number) => number, top: number): Strip[] =>
    Array.from({ length: STRIPS }, (_, i) => {
      const x = win_x + ((i + 0.5) / STRIPS) * win_w;
      return { x0: win_x + (i / STRIPS) * win_w, x1: win_x + ((i + 1) / STRIPS) * win_w, bot: bot(x), top };
    });
  const g = relAzimuth(az, facadeAz(geo, fallbackAz));
  // a sloped window (roof window): only the angle to the glass counts, no balcony geometry
  if (isSloped(geo)) {
    const on = sunOnGlass(geo, elev, az, fallbackAz);
    return on && win_top > win_bottom ? { lit: 1, strips: strips(() => win_bottom, win_top) } : { lit: on ? 1 : 0, strips: strips(() => win_bottom, win_bottom) };
  }
  if (elev <= 0 || Math.abs(g) >= 89.5) return { lit: 0, strips: strips(() => win_bottom, win_bottom) };
  // like the template: an empty geometry or no glass height = all lit while the sun is on the facade
  if (!Object.keys(geo).length || win_top <= win_bottom) return { lit: 1, strips: win_top > win_bottom ? strips(() => win_bottom, win_top) : [] };
  const te = Math.tan(rad(elev));
  let top = win_top;
  if (n("ovh_depth") > 0) top = Math.min(top, (n("ovh_height") || win_top) - (n("ovh_depth") * te) / Math.cos(rad(g)));
  const side = g < 0 ? "l" : "r";
  const depth = n(`wall_${side}_depth`);
  const high = n(`wall_${side}_height`);
  const wx = n("wall_r_x");
  const sg = Math.sin(rad(Math.abs(g)));
  const bottom = (x: number) => {
    const d = g < 0 ? x : wx - x;
    let bot = win_bottom;
    if (depth > 0 && (g < 0 || wx > 0) && sg > 0.01 && d < (depth * sg) / Math.cos(rad(g)))
      bot = Math.max(bot, (high || Infinity) - (Math.max(d, 0) * te) / sg);
    return bot;
  };
  const list = strips(bottom, top);
  const sum = list.reduce((s, st) => s + Math.max(0, st.top - st.bot), 0);
  return { lit: Math.min(sum / STRIPS / (win_top - win_bottom), 1), strips: list };
}

export function sunlit(geo: Geometry, win: FacadeWindow, elev: number, az: number, fallbackAz = DEFAULT_AZ): number {
  return sunlitStrips(geo, win, elev, az, fallbackAz).lit;
}

// -- editing ---------------------------------------------------------------------------

const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/** Windows of the ``windows`` param (a list of dicts; anything else is skipped). */
export function toWindows(v: Value | unknown): FacadeWindow[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((w): w is Record<string, unknown> => !!w && typeof w === "object" && !Array.isArray(w))
    .map((w) => ({ name: typeof w.name === "string" ? w.name : "", win_x: num(w.win_x), win_w: num(w.win_w), win_bottom: num(w.win_bottom), win_top: num(w.win_top) }));
}

/** Windows from the raw dialog text (JSON or YAML); null when it does not parse. */
export function parseWindows(raw: string): FacadeWindow[] | null {
  const s = raw.trim();
  if (!s) return [];
  const p = parseData(s);
  return p.ok && Array.isArray(p.value) ? toWindows(p.value) : null;
}

/** Raw dialog text of a window list (JSON, one line). */
export function windowsText(list: FacadeWindow[]): string {
  return JSON.stringify(list);
}

/** Geometry from the raw dialog fields (numbers as typed, empty = default 0 / no azimuth). */
export function geometryFromRaw(raw: Record<string, string | boolean>): Geometry {
  const geo: Geometry = {};
  for (const k of GEOMETRY) geo[k] = parseNumber(String(raw[k] ?? "")) ?? 0;
  const az = parseNumber(String(raw.facade_az ?? ""));
  geo.facade_az = az;
  geo.tilt_deg = parseNumber(String(raw.tilt_deg ?? ""));
  return geo;
}

/** Label of window ``i`` (0-based) in the drawings and the preview: its number (1 = first, the
 *  blind template's ``window`` input) and its name. */
export function windowLabel(w: FacadeWindow, i: number): string {
  const name = w.name.trim();
  return name ? `${i + 1} ${name}` : String(i + 1);
}

/** A new window right of the last one (or at the reference corner). */
export function nextWindow(list: FacadeWindow[], name: string): FacadeWindow {
  const last = list[list.length - 1];
  if (!last) return { name, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
  return { name, win_x: round(last.win_x + last.win_w), win_w: last.win_w, win_bottom: last.win_bottom, win_top: last.win_top };
}

const round = (v: number) => Math.round(v * 1000) / 1000;

/** Problems of one window (keys of WINDOW_KEYS or "top"), empty = fine; matches the server check. */
export function windowProblems(w: FacadeWindow): string[] {
  const out: string[] = WINDOW_KEYS.filter((k) => !(w[k] >= 0));
  if (w.win_top <= w.win_bottom) out.push("top");
  return out;
}

// -- drawing ---------------------------------------------------------------------------

/** Extent of the drawing in metres: x range, depth out from the glass, height. */
export interface Extent {
  x0: number;
  x1: number;
  depth: number;
  height: number;
}

export function extent(geo: Geometry, windows: FacadeWindow[]): Extent {
  const n = (k: GeoKey) => Math.max(0, num(geo[k]));
  const rights = windows.map((w) => w.win_x + w.win_w);
  const x0 = Math.min(0, ...windows.map((w) => w.win_x));
  const x1 = Math.max(x0 + 1, n("wall_r_x"), ...rights);
  const depth = Math.max(0.5, n("ovh_depth"), n("wall_l_depth"), n("wall_r_depth"));
  const height = Math.max(2, n("ovh_height"), n("wall_l_height"), n("wall_r_height"), ...windows.map((w) => w.win_top));
  return { x0, x1, depth, height };
}

/**
 * Screen direction of an azimuth in the top view (outward = up, x to the right): unit vector
 * (dx, dy) with y down. The facade normal ``facadeAz`` points up; right = facadeAz + 90.
 */
export function topViewDir(az: number, facadeAzimuth: number): { dx: number; dy: number } {
  const a = rad(az - facadeAzimuth);
  return { dx: Math.sin(a), dy: -Math.cos(a) };
}

/** Local time of a date ("YYYY-MM-DD") plus minutes after midnight, as epoch milliseconds. */
export function localMs(date: string, minutes: number): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, Math.floor(minutes / 60), minutes % 60).getTime();
}

/** "YYYY-MM-DD" of a local date. */
export function dateText(dt: Date): string {
  const p = (v: number) => String(v).padStart(2, "0");
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}

/** "HH:MM" of minutes after midnight. */
export function timeText(minutes: number): string {
  const p = (v: number) => String(v).padStart(2, "0");
  return `${p(Math.floor(minutes / 60))}:${p(minutes % 60)}`;
}
