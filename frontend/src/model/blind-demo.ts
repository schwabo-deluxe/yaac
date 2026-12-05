/**
 * Blinds demo (customer demo of the blind automation over a simulated day): the numbers behind
 * the drawings and the controls. Pure, no DOM, no API. The BLINDS logic itself runs in the
 * simulation session on the server; this file only prepares what is fed into it (weather of the
 * day, presence), what is drawn (sun on the sky arc, profile angle, slats, ray, blind height),
 * the clock and speed rules, the travel animation and the rules for driving real devices.
 */

import { t } from "../i18n";
import { dateText, localMs, relAzimuth, sunPosition, type FacadeWindow, type Geometry } from "./facade";
import type { Value } from "./types";

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// -- the simulated day -----------------------------------------------------------------------

export type Weather = "sunny" | "cloudy";

export interface DemoSetup {
  /** "YYYY-MM-DD" of the simulated day. */
  date: string;
  weather: Weather;
  presence: boolean;
}

/** June 21 of the year of ``now`` (the longest day: the sun path shows best). */
export function defaultDate(now: Date = new Date()): string {
  return dateText(new Date(now.getFullYear(), 5, 21));
}

export function defaultSetup(now: Date = new Date()): DemoSetup {
  return { date: defaultDate(now), weather: "sunny", presence: true };
}

/** Start of the day (local midnight) in epoch seconds; the simulation starts here. */
export function dayStart(date: string): number {
  return localMs(date, 0) / 1000;
}

/** Epoch seconds of ``minutes`` after local midnight of ``date``. */
export function dayTime(date: string, minutes: number): number {
  return dayStart(date) + minutes * 60;
}

/** Minutes after the start of the day of an epoch time (0..1440, may leave the day). */
export function dayMinutes(date: string, epoch: number): number {
  return (epoch - dayStart(date)) / 60;
}

/** Length of the demo day in simulated seconds (24 h; the clock stops there). */
export const DAY_S = 86400;

/** "HH:MM" of minutes after midnight (rounded down; 1440 = "24:00"). */
export function clockText(minutes: number): string {
  const m = Math.max(0, Math.min(1440, Math.floor(minutes)));
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

// -- sun --------------------------------------------------------------------------------------

export interface Sun {
  elev: number;
  az: number;
}

export interface Site {
  lat: number;
  lon: number;
}

/** Fallback location when Home Assistant has none (as the facade preview). */
export const FALLBACK_SITE: Site = { lat: 48.14, lon: 11.58 };

/** Sun at ``minutes`` of ``date`` (the engine's almanac, ``engine/calendar.py: sun_position``). */
export function sunAt(date: string, minutes: number, site: Site): Sun {
  return sunPosition(dayTime(date, minutes) * 1000, site.lat, site.lon);
}

export interface PathPoint extends Sun {
  minutes: number;
}

/** The sun's path over the day, one point every ``stepMin`` minutes. */
export function sunPath(date: string, site: Site, stepMin = 10): PathPoint[] {
  const out: PathPoint[] = [];
  for (let m = 0; m <= 1440; m += stepMin) out.push({ minutes: m, ...sunAt(date, m, site) });
  return out;
}

/** First and last minute with the sun above the horizon (null at polar night). */
export function sunUpTimes(path: PathPoint[]): { rise: number; set: number } | null {
  const up = path.filter((p) => p.elev > 0);
  return up.length ? { rise: up[0].minutes, set: up[up.length - 1].minutes } : null;
}

/** Profile angle of the sun on the facade (degrees): tan p = tan(elev) / cos(az - facade_az); null when the sun is
 * below the horizon or not in front of the facade. Same formula as the blind logic. */
export function profileAngle(elev: number, az: number, facade: number): number | null {
  const c = Math.cos(rad(az - facade));
  if (elev <= 0 || c <= 0.01) return null;
  return deg(Math.atan(Math.tan(rad(elev)) / c));
}

// -- slats -------------------------------------------------------------------------------------

/** The settings of a blind that decide how its slats look (blind settings, see blind_core.DEFAULTS). */
export interface SlatCfg {
  slat_ratio: number;
  slat_deg_closed: number;
  slat_deg_open: number;
  tilt_max: number;
  tilt_min: number;
  tilt_margin: number;
  facade_az: number;
}

export const SLAT_DEFAULTS: SlatCfg = {
  slat_ratio: 0.9,
  slat_deg_closed: 80,
  slat_deg_open: -80,
  tilt_max: 50,
  tilt_min: 0,
  tilt_margin: 5,
  facade_az: 180,
};

/** Slat settings from resolved blind settings (anything not a number keeps the default). */
export function slatCfg(settings: Record<string, Value | undefined>): SlatCfg {
  const out = { ...SLAT_DEFAULTS };
  for (const k of Object.keys(out) as (keyof SlatCfg)[]) {
    const v = settings[k];
    if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
  }
  return out;
}

/** Slat angle in degrees for a tilt in percent: linear from ``slat_deg_closed`` (0 %) to ``slat_deg_open`` (100 %).
 * 0 deg = horizontal; > 0 = the outer edge lower (closed towards the sun). */
export function tiltToDeg(tilt: number, cfg: SlatCfg): number {
  return cfg.slat_deg_closed + ((cfg.slat_deg_open - cfg.slat_deg_closed) * clamp(tilt, 0, 100)) / 100;
}

/** Tilt in percent for a slat angle (the inverse of ``tiltToDeg``). */
export function degToTilt(angle: number, cfg: SlatCfg): number {
  return ((angle - cfg.slat_deg_closed) / (cfg.slat_deg_open - cfg.slat_deg_closed)) * 100;
}

/** The most open slat angle (degrees) that still blocks a ray at profile angle ``p`` (degrees):
 * asin(slat_ratio * cos p) - p; at 90 deg or more (closed) when the slats cannot overlap. */
export function cutoffAngle(p: number, cfg: SlatCfg): number {
  const x = cfg.slat_ratio * Math.cos(rad(p));
  return x >= 1 ? cfg.slat_deg_closed : deg(Math.asin(x)) - p;
}

/** Tilt in percent of the cut-off angle plus the margin, within the limits (what the logic aims for, tracking). */
export function cutoffTilt(p: number, cfg: SlatCfg): number {
  const angle = cutoffAngle(p, cfg) + cfg.tilt_margin;
  return clamp(degToTilt(Math.min(angle, cfg.slat_deg_closed), cfg), Math.max(cfg.tilt_min, 0), Math.min(cfg.tilt_max, 100));
}

/** The slats at ``tilt`` percent block a ray at profile angle ``p`` (they are closed at least up to the cut-off angle). */
export function rayBlocked(p: number, tilt: number, cfg: SlatCfg): boolean {
  return tiltToDeg(tilt, cfg) >= cutoffAngle(p, cfg) - 1e-9;
}

// -- the side section ----------------------------------------------------------------------------

/** One slat as a line (metres; x from the glass plane outwards = negative, y up from the floor). */
export interface SlatLine {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Everything the side section draws, in metres: x = 0 at the glass plane, outside to the left (x < 0), y up. */
export interface SideScene {
  glass: { bottom: number; top: number };
  /** Distance of the blind in front of the glass. */
  blindX: number;
  /** Extent of the blind in height: from ``top`` (the box) down to ``bottom`` (the lower rail), null when it is up. */
  blind: { top: number; bottom: number } | null;
  slats: SlatLine[];
  slatAngle: number;
  /** Ceiling slab of the balcony: depth (out from the glass) and height of its underside; null without one. */
  ceiling: { depth: number; height: number } | null;
  /** Side wall in the section plane's direction of view, as the geometry gives it (only as depth/height). */
  wall: { depth: number; height: number } | null;
  /** The ray to the middle of the covered glass (or the open glass): from the sun side to the point it ends in. */
  ray: { x0: number; y0: number; x1: number; y1: number } | null;
  /** Profile angle of the ray (degrees), null when the sun is not in front of the facade. */
  profile: number | null;
  /** The ray is stopped by the slats (the blind is down and they are closed at least to the cut-off angle). */
  blocked: boolean;
  /** Share of the glass in direct sun from the balcony geometry (without the blind). */
  lit: number;
}

/** Vertical gap between the slats of the drawing (m; larger than a real slat so the angle can be seen). */
export const SLAT_PITCH = 0.1;
/** Slat width in the drawing (m): the pitch times the slat ratio, drawn a little wider. */
const slatWidth = (cfg: SlatCfg) => SLAT_PITCH * cfg.slat_ratio * 1.7;

/**
 * The side section for the blind at ``pos`` percent (100 = up) and ``tilt`` percent for a sun at
 * (``elev``, ``az``). ``lit`` is passed in (sunlit share of the glass, see facade.ts) so this stays free of the
 * balcony model. ``maxY`` (m) is the top of the drawing: the ray starts below it.
 */
export function sideScene(geo: Geometry, win: FacadeWindow, elev: number, az: number, pos: number, tilt: number, cfg: SlatCfg, lit: number, maxY = Infinity): SideScene {
  const faz = typeof geo.facade_az === "number" ? geo.facade_az : cfg.facade_az;
  const height = Math.max(win.win_top - win.win_bottom, 0.1);
  const down = (1 - clamp(pos, 0, 100) / 100) * height;
  const blindX = -0.12;
  const blind = down > 0.005 ? { top: win.win_top, bottom: win.win_top - down } : null;
  const angle = tiltToDeg(tilt, cfg);
  const slats: SlatLine[] = [];
  if (blind) {
    const w = slatWidth(cfg);
    const a = rad(angle);
    for (let y = blind.top - SLAT_PITCH / 2; y > blind.bottom; y -= SLAT_PITCH) {
      slats.push({ x0: blindX - (w / 2) * Math.cos(a), y0: y - (w / 2) * Math.sin(a), x1: blindX + (w / 2) * Math.cos(a), y1: y + (w / 2) * Math.sin(a) });
    }
  }
  const p = profileAngle(elev, az, faz);
  let ray: SideScene["ray"] = null;
  let blocked = false;
  if (p !== null) {
    const aimY = blind ? (blind.top + blind.bottom) / 2 : win.win_bottom + height / 2;
    const aimX = blind ? blindX : 0;
    // 2.4 m long, shorter for a steep sun so its start stays in the drawing (below ``maxY``)
    const len = Math.max(0.9, Math.min(2.4, (maxY - aimY) / Math.sin(rad(p))));
    ray = { x0: aimX - len * Math.cos(rad(p)), y0: aimY + len * Math.sin(rad(p)), x1: aimX, y1: aimY };
    blocked = blind !== null && rayBlocked(p, tilt, cfg);
  }
  const n = (k: keyof Geometry) => {
    const v = geo[k];
    return typeof v === "number" && Number.isFinite(v) ? v : 0;
  };
  const side = relAzimuth(az, faz) < 0 ? "wall_l" : "wall_r";
  return {
    glass: { bottom: win.win_bottom, top: win.win_top },
    blindX,
    blind,
    slats,
    slatAngle: angle,
    ceiling: n("ovh_depth") > 0 ? { depth: n("ovh_depth"), height: n("ovh_height") || win.win_top } : null,
    wall: n(`${side}_depth` as keyof Geometry) > 0 ? { depth: n(`${side}_depth` as keyof Geometry), height: n(`${side}_height` as keyof Geometry) } : null,
    ray,
    profile: p,
    blocked,
    lit,
  };
}

// -- weather of the day ---------------------------------------------------------------------------

export interface WeatherNow {
  /** Highest temperature of the next hours (forecast, degC). */
  t_max: number;
  /** Radiation (W/m2). */
  sun: number;
  /** Room temperature (degC). */
  t_room: number;
  /** Gusts (km/h). */
  gust: number;
}

/** Clear-sky global radiation (W/m2) for a sun elevation (degrees). */
export function clearSky(elev: number): number {
  return elev > 0 ? 1000 * Math.sin(rad(elev)) ** 1.2 : 0;
}

/** Weather presets: sunny and hot (default: 30 degC, clear sky) or cloudy (cool, a fifth of the radiation). */
export const WEATHER: Record<Weather, { t_max: number; cloud: number; room: number; roomSun: number; gust: number }> = {
  sunny: { t_max: 30, cloud: 1, room: 22.5, roomSun: 3.5, gust: 12 },
  cloudy: { t_max: 17, cloud: 0.2, room: 21.5, roomSun: 1, gust: 25 },
};

/** The weather inputs of the blind logic for a sun elevation under a preset. */
export function weatherAt(weather: Weather, elev: number): WeatherNow {
  const w = WEATHER[weather];
  const clear = clearSky(elev);
  return {
    t_max: w.t_max,
    sun: Math.round(clear * w.cloud),
    t_room: Math.round((w.room + (w.roomSun * clear) / 1000) * 10) / 10,
    gust: w.gust,
  };
}

/** The values fed into the logic at one moment: weather, presence and the sun (when no SUN block makes it). */
export interface EnvNow extends WeatherNow {
  elev: number;
  az: number;
  presence: boolean;
  home: number;
}

export function envAt(setup: DemoSetup, minutes: number, site: Site): EnvNow {
  const sun = sunAt(setup.date, minutes, site);
  return { ...weatherAt(setup.weather, sun.elev), elev: round(sun.elev, 2), az: round(sun.az, 1), presence: setup.presence, home: setup.presence ? 1 : 0 };
}

const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

/** True when a value has moved far enough from the one last sent to be sent again (keeps the traffic low). */
export function worthSending(key: string, value: number | boolean, last: number | boolean | undefined): boolean {
  if (last === undefined || typeof value === "boolean" || typeof last === "boolean") return value !== last;
  const step: Record<string, number> = { sun: 10, t_room: 0.1, t_max: 0.1, gust: 1, elev: 0.1, az: 0.1 };
  return Math.abs(value - last) >= (step[key] ?? 0.5) - 1e-9;
}

// -- speed and the clock ----------------------------------------------------------------------------

/** Speeds of the slider (same list as the server, ``engine/sim_live.py: SPEEDS``). */
export const DEMO_SPEEDS = [1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720] as const;
/** Buttons: real time, 10x, 60x (an hour per minute), 720x (a day in two minutes). */
export const PRESET_SPEEDS = [1, 10, 60, 720] as const;
/** Real devices follow at this speed at the most: the motor needs its time. */
export const HEIGHT_MAX_SPEED = 60;

export function speedIndex(speed: number): number {
  let best = 0;
  DEMO_SPEEDS.forEach((s, i) => {
    if (Math.abs(Math.log(s / speed)) < Math.abs(Math.log(DEMO_SPEEDS[best] / speed))) best = i;
  });
  return best;
}

/** The speed of slider step ``i`` (clamped to the list). */
export function speedAt(i: number): number {
  return DEMO_SPEEDS[clamp(Math.round(i), 0, DEMO_SPEEDS.length - 1)];
}

/** How long a whole day lasts at ``speed``, e.g. "2 min", "24 h". */
export function dayDurationText(speed: number): string {
  const s = DAY_S / speed;
  if (s < 90) return `${Math.round(s)} s`;
  if (s < 5400) return `${Math.round(s / 60)} min`;
  return `${Math.round((s / 3600) * 10) / 10} h`;
}

/** The simulated clock between two messages of the server: now + elapsed wall time x speed while playing. */
export class ClockEstimator {
  private base = 0;
  private wall = 0;
  private speed = 1;
  private playing = false;
  /** Estimates run at most this far (wall ms) ahead of the last message: a stalled server does not run away. */
  static MAX_AHEAD_MS = 600;

  /** (wall ms, simulated s) of the last messages at an unchanged speed: the speed the server really achieves. */
  private samples: [number, number][] = [];
  /** The rate is measured over this much wall time (ms). */
  static WINDOW_MS = 3000;

  update(now: number, speed: number, playing: boolean, wallMs: number, jumping = false): void {
    if (!playing || jumping || speed !== this.speed || now < this.base) this.samples = [];
    else {
      this.samples.push([wallMs, now]);
      while (this.samples.length > 2 && wallMs - this.samples[0][0] > ClockEstimator.WINDOW_MS) this.samples.shift();
    }
    this.base = now;
    this.wall = wallMs;
    this.speed = speed;
    this.playing = playing;
  }

  /** Simulated seconds per wall second the server achieves while playing (undefined: not enough messages yet). */
  achieved(): number | undefined {
    const a = this.samples[0];
    const b = this.samples[this.samples.length - 1];
    if (!this.playing || !a || !b || b[0] - a[0] < 1500) return undefined;
    return (b[1] - a[1]) / ((b[0] - a[0]) / 1000);
  }

  estimate(wallMs: number): number {
    if (!this.playing) return this.base;
    return this.base + (Math.min(Math.max(wallMs - this.wall, 0), ClockEstimator.MAX_AHEAD_MS) / 1000) * this.speed;
  }
}

// -- timeline -----------------------------------------------------------------------------------------

/** What a click or drag on the timeline asks of the session: run on to the time (jump) or start again
 * at midnight and run there (the simulation cannot go back, and a restart keeps the logic's own history of the day). */
export type Seek = { kind: "jump"; seconds: number } | { kind: "restart"; seconds: number } | { kind: "none" };

/** ``minutes`` after midnight of the demo day, from the simulated clock ``now`` (epoch seconds). */
export function seekTo(date: string, now: number, minutes: number): Seek {
  const target = clamp(minutes, 0, 1440) * 60;
  const at = now - dayStart(date);
  if (Math.abs(target - at) < 1) return { kind: "none" };
  return target > at ? { kind: "jump", seconds: target - at } : { kind: "restart", seconds: target };
}

/** The clock reached the end of the day. */
export function dayOver(date: string, now: number): boolean {
  return now - dayStart(date) >= DAY_S - 1;
}

// -- travel of the blind ---------------------------------------------------------------------------------

/** Seconds a blind needs for the whole way (up to down); the demo's own setting (default 30 s). */
export const DEFAULT_TRAVEL_S = 30;
/** Seconds the slats need for the whole range. */
export const DEFAULT_TILT_S = 4;

/** Height (percent, 100 = up) and slats (percent) of a blind that follows commands at a motor speed. The
 * time is the simulated one, so at 1x the whole way takes ``travel`` real seconds. */
export class BlindMotion {
  pos: number;
  tilt: number;
  private axis: Record<"pos" | "tilt", { from: number; to: number; t0: number }>;

  constructor(
    pos = 100,
    tilt = 50,
    public travel = DEFAULT_TRAVEL_S,
    public tiltTravel = DEFAULT_TILT_S,
  ) {
    this.pos = pos;
    this.tilt = tilt;
    this.axis = { pos: { from: pos, to: pos, t0: 0 }, tilt: { from: tilt, to: tilt, t0: 0 } };
  }

  /** New targets (null = unchanged) given at simulated time ``now`` (seconds); the blind continues from where it is. */
  command(now: number, pos: number | null, tilt: number | null): void {
    this.step(now);
    if (pos !== null && pos !== this.axis.pos.to) this.axis.pos = { from: this.pos, to: clamp(pos, 0, 100), t0: now };
    if (tilt !== null && tilt !== this.axis.tilt.to) this.axis.tilt = { from: this.tilt, to: clamp(tilt, 0, 100), t0: now };
  }

  /** Position and slats at simulated time ``now`` (never earlier than the last command). */
  step(now: number): { pos: number; tilt: number; moving: boolean } {
    const at = (a: { from: number; to: number; t0: number }, full: number) => {
      const reach = (Math.abs(a.to - a.from) / 100) * Math.max(full, 0);
      const f = reach <= 0 ? 1 : clamp((now - a.t0) / reach, 0, 1);
      return a.from + (a.to - a.from) * f;
    };
    this.pos = at(this.axis.pos, this.travel);
    this.tilt = at(this.axis.tilt, this.tiltTravel);
    return { pos: this.pos, tilt: this.tilt, moving: this.pos !== this.axis.pos.to || this.tilt !== this.axis.tilt.to };
  }

  /** Where the blind is heading. */
  get target(): { pos: number; tilt: number } {
    return { pos: this.axis.pos.to, tilt: this.axis.tilt.to };
  }

  /** The target position was reached at ``now``. */
  arrived(now: number): boolean {
    return this.step(now).pos === this.axis.pos.to;
  }
}

// -- real devices -------------------------------------------------------------------------------------------

export interface RealState {
  speed: number;
  /** The blind has a cover entity for the slats / the height behind the logic's outputs. */
  hasTilt: boolean;
  hasPos: boolean;
  /** The plan is saved on the server (real devices are driven through the saved plan's outputs). */
  saved: boolean;
}

export interface RealOption {
  enabled: boolean;
  /** Reason when disabled (in the UI language), empty when enabled. */
  reason: string;
}

/** Which real-device options can be switched on: the slats need an entity and a saved plan, the height needs
 * the slats option's conditions and a speed the motor can follow. */
export function realOptions(s: RealState): { slats: RealOption; height: RealOption } {
  const base = !s.saved
    ? t("Save the plan first: real devices are driven through its outputs")
    : !s.hasTilt && !s.hasPos
      ? t("No cover entity found behind the status of this blind")
      : "";
  const slats: RealOption = base
    ? { enabled: false, reason: base }
    : !s.hasTilt
      ? { enabled: false, reason: t("No slats output (OUT_REAL, cover: tilt) found") }
      : { enabled: true, reason: "" };
  const height: RealOption = base
    ? { enabled: false, reason: base }
    : !s.hasPos
      ? { enabled: false, reason: t("No position output (OUT_REAL on a cover) found") }
      : s.speed > HEIGHT_MAX_SPEED
        ? { enabled: false, reason: t("Only up to 60×: the motor cannot follow faster") }
        : { enabled: true, reason: "" };
  return { slats, height };
}

/** Writes the demo wants to send to a real cover. */
export interface RealWrite {
  kind: "tilt" | "position";
  value: number;
}

/**
 * Decides which values of the animated blind go to the real cover: the slat tilt follows the animation
 * (a change of at least ``TILT_STEP`` percent, at most every ``MIN_WALL_MS``), the height only when its target
 * changes. The server limits the rate again; this only keeps the traffic down.
 */
export class RealDriver {
  static TILT_STEP = 2;
  static MIN_WALL_MS = 5000;
  slats = false;
  height = false;
  private lastTilt: { value: number; wall: number } | null = null;
  private lastPos: number | null = null;

  /** ``tilt`` = the tilt as animated now, ``pos`` = the position the logic commands. */
  next(wallMs: number, tilt: number, pos: number): RealWrite[] {
    const out: RealWrite[] = [];
    if (this.slats) {
      const t = this.lastTilt;
      if (!t || (Math.abs(tilt - t.value) >= RealDriver.TILT_STEP && wallMs - t.wall >= RealDriver.MIN_WALL_MS)) {
        out.push({ kind: "tilt", value: Math.round(tilt) });
        this.lastTilt = { value: tilt, wall: wallMs };
      }
    }
    if (this.height && (this.lastPos === null || Math.abs(pos - this.lastPos) >= 1)) {
      out.push({ kind: "position", value: Math.round(pos) });
      this.lastPos = pos;
    }
    return out;
  }

  /** The option was switched on or off (a fresh start sends the current values at once). */
  set(slats: boolean, height: boolean): void {
    if (slats !== this.slats) this.lastTilt = null;
    if (height !== this.height) this.lastPos = null;
    this.slats = slats;
    this.height = height;
  }
}

// -- drawing helpers -----------------------------------------------------------------------------------

/** The sky arc: x from the azimuth (north at both ends, south in the middle), y from the elevation above the horizon. */
export interface SkyBox {
  x: number;
  y: number;
  w: number;
  /** Height of the sky above the horizon line (``y`` is the horizon). */
  h: number;
}

/** Highest elevation the arc shows (degrees). */
export const SKY_MAX_ELEV = 70;

/** Point of a sun position in the sky arc; below the horizon the point sinks a little (at most ``below`` px). */
export function skyPoint(box: SkyBox, az: number, elev: number, below = 14): { x: number; y: number } {
  const a = ((az % 360) + 360) % 360;
  const up = clamp(elev, -18, SKY_MAX_ELEV);
  return { x: box.x + (a / 360) * box.w, y: box.y - (up >= 0 ? (up / SKY_MAX_ELEV) * box.h : (up / 18) * below) };
}

/** Where the facade looks at in the sky arc: the azimuth range of the sun in front of it as one or two x ranges
 * (it wraps around north). */
export function facadeBand(box: SkyBox, facade: number, half = 90): [number, number][] {
  const lo = (((facade - half) % 360) + 360) % 360;
  const hi = lo + 2 * half;
  const x = (a: number) => box.x + (a / 360) * box.w;
  return hi <= 360 ? [[x(lo), x(hi)]] : [[x(lo), x(360)], [x(0), x(hi - 360)]];
}

/** Point on a compass circle (north up, east right) for an azimuth. */
export function compassPoint(cx: number, cy: number, r: number, az: number): { x: number; y: number } {
  const a = rad(az);
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) };
}

/** Text for the sun's side relative to the facade, e.g. "35° from the left". */
export function sunSideText(g: number): string {
  const n = Math.round(Math.abs(g));
  return g < 0 ? t("{n}° from the left", { n }) : t("{n}° from the right", { n });
}
