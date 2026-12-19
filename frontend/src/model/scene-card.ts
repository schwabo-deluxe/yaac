/**
 * Logic of the scene editor window of LIGHT_SCENE_MGR (pure, no DOM): one card per lamp (card <-> entry), colour
 * helpers (wheel, favourite colours), colour cycles, time curves with the clock / sunset axis (add, move, remove,
 * short form), the live preview message and its throttle. Builds on model/scenes.ts, which holds the scene set and
 * the validation shared with the matrix editor.
 */

import { t } from "../i18n";
import {
  HAND_MODES,
  KEEP,
  MAX_CURVE_POINTS,
  SUNSET_EST,
  hhmm,
  isCurve,
  isLevel,
  nextId,
  resolvedT,
  rgbHex,
  shortToCurve,
  type CurveEntry,
  type CurvePoint,
  type Entry,
  type HandMode,
  type Level,
  type Scene,
  type SceneSet,
} from "./scenes";

export { shortToCurve };

const clone = <T>(v: T): T => structuredClone(v);
const fin = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

const update = (set: SceneSet, id: number, fn: (s: Scene) => void): SceneSet => {
  const next = clone(set);
  const s = next.scenes.find((x) => x.id === id);
  if (s) fn(s);
  return next;
};

// -- colours -------------------------------------------------------------------------------------------------

/** One colour of a level, curve point or favourite: exactly one key. */
export type Colour = { ct: number } | { hs: [number, number] } | { rgb: [number, number, number] };

export const colourOf = (e: { ct?: number; hs?: [number, number]; rgb?: [number, number, number] } | undefined): Colour | null =>
  !e ? null : e.ct !== undefined ? { ct: e.ct } : e.hs !== undefined ? { hs: [e.hs[0], e.hs[1]] } : e.rgb !== undefined ? { rgb: [e.rgb[0], e.rgb[1], e.rgb[2]] } : null;

export const sameColour = (a: Colour | null, b: Colour | null): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Hue 0..360 / saturation 0..100 (full value) to rgb 0..255. */
export function hsToRgb(h: number, s: number): [number, number, number] {
  const hh = (((h % 360) + 360) % 360) / 60;
  const sat = clamp(s, 0, 100) / 100;
  const c = sat;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const m = 1 - c;
  const [r, g, b] = hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

/** "#rrggbb" to rgb 0..255. */
export function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [255, 255, 255];
}

/** Always-available quick colours of the colour editor (red first: the recent colours rarely hold a pure one). */
export const QUICK_COLOURS: { rgb: [number, number, number] }[] = [{ rgb: [255, 0, 0] }, { rgb: [255, 120, 0] }, { rgb: [0, 200, 0] }, { rgb: [0, 80, 255] }];

/** rgb 0..255 to hue / saturation (value is dropped, as in Home Assistant's hs_color). */
export function rgbToHs(rgb: readonly number[]): [number, number] {
  const [r, g, b] = rgb.map((c) => clamp(c, 0, 255) / 255);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  let h = 0;
  if (d > 0) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = Math.round(((h * 60 + 360) % 360) * 10) / 10;
  return [h, Math.round((mx === 0 ? 0 : d / mx) * 1000) / 10];
}

/** A point of the colour wheel (``x``/``y`` from its centre, ``r`` its radius) as hue / saturation. */
export function wheelToHs(x: number, y: number, r: number): [number, number] {
  const sat = clamp((Math.hypot(x, y) / r) * 100, 0, 100);
  const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return [Math.round(hue * 10) / 10, Math.round(sat * 10) / 10];
}

/** Position of hue / saturation on the wheel (offset from the centre, radius ``r``). */
export function hsToWheel(hs: readonly [number, number], r: number): { x: number; y: number } {
  const a = (hs[0] * Math.PI) / 180;
  const d = (clamp(hs[1], 0, 100) / 100) * r;
  return { x: Math.cos(a) * d, y: Math.sin(a) * d };
}

/** A favourite colour of Home Assistant (``{color_temp_kelvin}`` / ``{hs_color}`` / ``{rgb_color}``) as a colour; null when malformed. */
export function favColour(raw: unknown): Colour | null {
  if (typeof raw !== "object" || raw === null) return null;
  const o = raw as Record<string, unknown>;
  if (fin(o.color_temp_kelvin)) return { ct: Math.round(o.color_temp_kelvin) };
  const hs = o.hs_color;
  if (Array.isArray(hs) && hs.length === 2 && hs.every(fin)) return { hs: [hs[0], hs[1]] };
  const rgb = o.rgb_color;
  if (Array.isArray(rgb) && rgb.length === 3 && rgb.every(fin)) return { rgb: [rgb[0], rgb[1], rgb[2]] };
  return null;
}

/** The recent colours of an entity registry entry (``options.light.favorite_colors``), at most ``max``. */
export function favColours(entry: unknown, max = 12): Colour[] {
  const opts = (entry as { options?: { light?: { favorite_colors?: unknown } } } | null)?.options;
  const list = opts?.light?.favorite_colors;
  if (!Array.isArray(list)) return [];
  return list.map(favColour).filter((c): c is Colour => c !== null).slice(0, max);
}

/** CSS colour of a colour (ct as a warm to cold white). */
export function colourCss(c: Colour | null, ctColor: (k: number) => string): string {
  if (!c) return "transparent";
  if ("ct" in c) return ctColor(c.ct);
  if ("rgb" in c) return rgbHex(c.rgb);
  return rgbHex(hsToRgb(c.hs[0], c.hs[1]));
}

/** A plain name for a colour: "2700 K" for a white, the nearest colour word ("Green", "Orange") for a hue. */
export function colourName(c: Colour | null): string {
  if (!c) return "";
  if ("ct" in c) return `${Math.round(c.ct)} K`;
  const [h, sat] = "hs" in c ? c.hs : rgbToHs(c.rgb);
  if (sat < 12) return t("White");
  const x = ((h % 360) + 360) % 360;
  if (x < 8 || x >= 345) return t("Red");
  if (x < 24) return t("Orange red");
  if (x < 42) return t("Orange");
  if (x < 68) return t("Yellow");
  if (x < 95) return t("Yellow green");
  if (x < 165) return t("Green");
  if (x < 200) return t("Turquoise");
  if (x < 232) return t("Light blue");
  if (x < 262) return t("Blue");
  if (x < 290) return t("Purple");
  if (x < 322) return t("Magenta");
  return t("Pink");
}

// -- cards (one lamp of a scene) -----------------------------------------------------------------------------

/** A lamp entry of a manual / auto scene as the card shows it. */
export interface Card {
  state: "none" | "off" | "level";
  bri: number;
  colour: Colour | null;
  up_s?: number;
  down_s?: number;
  yield: boolean;
  cycle: Array<{ colour: Colour; bri?: number }> | null;
  period_s?: number;
}

export function cardOf(e: Entry | undefined): Card {
  if (!isLevel(e)) return { state: "none", bri: 60, colour: null, yield: false, cycle: null };
  const card: Card = { state: e.bri === 0 ? "off" : "level", bri: e.bri, colour: colourOf(e), yield: e.yield === true, cycle: null };
  if (e.up_s !== undefined) card.up_s = e.up_s;
  if (e.down_s !== undefined) card.down_s = e.down_s;
  if (Array.isArray(e.cycle)) {
    card.cycle = e.cycle.flatMap((c) => {
      const colour = colourOf(c);
      return colour ? [{ colour, ...(c.bri !== undefined ? { bri: c.bri } : {}) }] : [];
    });
    if (e.period_s !== undefined) card.period_s = e.period_s;
  }
  return card;
}

/** The entry of a card (none = no entry); keys the card does not know are taken from ``old``. */
export function entryOfCard(card: Card, old?: Entry): Level | null {
  if (card.state === "none") return null;
  const keep = isLevel(old) ? old : ({} as Level);
  const extra: Level = { ...keep };
  for (const k of ["bri", "ct", "hs", "rgb", "up_s", "down_s", "yield", "cycle", "period_s"]) delete extra[k];
  const lev: Level = { ...extra, bri: card.state === "off" ? 0 : Math.round(clamp(card.bri, 0, 100)) };
  if (card.state === "level" && card.colour) Object.assign(lev, clone(card.colour));
  if (card.up_s !== undefined) lev.up_s = card.up_s;
  if (card.down_s !== undefined) lev.down_s = card.down_s;
  if (card.yield) lev.yield = true;
  if (card.state === "level" && card.cycle && card.cycle.length >= 2) {
    lev.cycle = card.cycle.map((c) => ({ ...clone(c.colour), ...(c.bri !== undefined ? { bri: c.bri } : {}) }));
    if (card.period_s !== undefined) lev.period_s = card.period_s;
  }
  return lev;
}

/** Replace the card of a lamp in a manual / auto scene (state none removes the entry). */
export function setCard(set: SceneSet, id: number, lamp: string, card: Card): SceneSet {
  return update(set, id, (s) => {
    const old = s.lamps[lamp];
    const e = entryOfCard({ ...card, yield: card.yield && s.kind === "manual" && !overridesHand(s) }, old);
    if (e === null) delete s.lamps[lamp];
    else s.lamps[lamp] = e;
  });
}

/** Patch a card (``colour: null`` drops the colour); the cycle needs 2 colours, else it is dropped. */
export function patchCard(card: Card, patch: Partial<Card>): Card {
  const next = { ...card, ...patch };
  if (next.cycle && next.cycle.length < 2) next.cycle = null;
  if (!next.cycle) delete next.period_s;
  return next;
}

export const DEFAULT_PERIOD_S = 30;
export const MIN_PERIOD_S = 5;
export const MAX_CYCLE = 12;

/** Start a colour cycle: the card's colour (or warm white) and a second colour. */
export function startCycle(card: Card): Card {
  const first: Colour = card.colour ?? { ct: 2700 };
  const second: Colour = "hs" in first ? { hs: [(first.hs[0] + 120) % 360, first.hs[1]] } : { hs: [240, 80] };
  return patchCard(card, { cycle: [{ colour: first }, { colour: second }], period_s: DEFAULT_PERIOD_S });
}

export function addCycleColour(card: Card, colour: Colour): Card {
  const cycle = [...(card.cycle ?? [])];
  if (cycle.length >= MAX_CYCLE) return card;
  cycle.push({ colour });
  return patchCard(card, { cycle });
}

export function setCycleColour(card: Card, i: number, colour: Colour): Card {
  if (!card.cycle?.[i]) return card;
  return patchCard(card, { cycle: card.cycle.map((c, j) => (j === i ? { ...c, colour } : c)) });
}

export function removeCycleColour(card: Card, i: number): Card {
  if (!card.cycle) return card;
  return patchCard(card, { cycle: card.cycle.filter((_, j) => j !== i) });
}

export function setCyclePeriod(card: Card, seconds: number): Card {
  return patchCard(card, { period_s: fin(seconds) ? Math.max(MIN_PERIOD_S, seconds) : DEFAULT_PERIOD_S });
}

// -- scenes --------------------------------------------------------------------------------------------------

/** Copy of a scene (new id, name with "(copy)") right behind the original. */
export function duplicateScene(set: SceneSet, id: number): SceneSet {
  const next = clone(set);
  const i = next.scenes.findIndex((s) => s.id === id);
  if (i < 0) return set;
  const copy = clone(next.scenes[i]);
  copy.id = nextId(set);
  copy.name = t("{name} (copy)", { name: copy.name || t("Scene {n}", { n: id }) });
  next.scenes.splice(i + 1, 0, copy);
  return next;
}

/** Set (or, with ``undefined``, remove) a scene key the editor otherwise leaves alone (``days``, ``active``). */
export function setSceneKey(set: SceneSet, id: number, key: "days" | "active", value: string | boolean | undefined): SceneSet {
  return update(set, id, (s) => {
    if (value === undefined || value === "" || (key === "active" && value === true)) delete s[key];
    else s[key] = value;
  });
}

/** What a hand change at a lamp does in this scene: only a scheduled scene can carry on from the hand value. */
export const handModeOf = (s: Scene): HandMode => (s.kind === "time" && s.hand === "rebase" ? "rebase" : "pause");

/** Choose what a hand change does in a scheduled scene (``pause`` is the default and not stored). */
export function setHandMode(set: SceneSet, id: number, mode: HandMode): SceneSet {
  return update(set, id, (s) => {
    if (s.kind !== "time" || !HAND_MODES.includes(mode) || mode === "pause") delete s.hand;
    else s.hand = mode;
  });
}

/** True when the scene takes its lamps back from a change by hand when it starts (and wins over other scenes). */
export const overridesHand = (s: Scene): boolean => s.kind !== "base" && s.override_hand === true;

/** Switch "overrides manual changes" of a scene on or off (off is the default and not stored; a base scene has none). An overriding scene never gives way, so "automation may override" of its lamps is cleared (the block rejects the combination). */
export function setOverrideHand(set: SceneSet, id: number, on: boolean): SceneSet {
  return update(set, id, (s) => {
    if (on && s.kind !== "base") {
      s.override_hand = true;
      for (const e of Object.values(s.lamps)) if (isLevel(e)) delete e.yield;
    } else delete s.override_hand;
  });
}

/** Number of lamps of a scene and how many of them automation may override (manual scenes). */
export function sceneSummary(s: Scene): { lamps: number; yields: number } {
  const entries = Object.values(s.lamps);
  return { lamps: entries.length, yields: entries.filter((e) => isLevel(e) && e.yield === true).length };
}

// -- time curves ---------------------------------------------------------------------------------------------

/** ``trigger``: the curve starts (minute 0) at the first rising edge of the START input inside the scene's window. */
export type Anchor = "clock" | "sunset" | "trigger";
export const ANCHORS: readonly Anchor[] = ["clock", "sunset", "trigger"];
/** Range of the minutes per axis (as the block). */
export const T_RANGE: Record<Anchor, [number, number]> = { clock: [0, 2880], sunset: [-1440, 1440], trigger: [0, 2880] };

export const anchorOf = (s: Scene): Anchor => (s.anchor === "sunset" || s.anchor === "trigger" ? s.anchor : "clock");

/** The start window of a trigger scene as the editor shows it (empty = the whole day). */
export interface StartWindow {
  from: string;
  /** ``HH:MM``, ``sunrise`` (alias ``sun``: the time at the SUN input) or empty (end of the day). */
  to: string;
}

/** True when the window ends at the sunrise (``sunrise``, or the old alias ``sun``). */
export const windowToSun = (to: string): boolean => to === "sunrise" || to === "sun";

export function windowOf(s: Scene): StartWindow {
  const w = (s as { window?: { from?: unknown; to?: unknown } }).window;
  return { from: typeof w?.from === "string" ? w.from : "", to: typeof w?.to === "string" ? w.to : "" };
}

/** Set the start window of a trigger scene (both empty = no window). */
export function setWindow(set: SceneSet, id: number, w: StartWindow): SceneSet {
  return update(set, id, (s) => {
    if (anchorOf(s) !== "trigger") return;
    const out: Record<string, string> = {};
    if (w.from.trim()) out.from = w.from.trim();
    if (w.to.trim()) out.to = w.to.trim();
    if (Object.keys(out).length) (s as { window?: unknown }).window = out;
    else delete (s as { window?: unknown }).window;
  });
}

/** Switch a clock point on or off (``at`` as ``HH:MM``; null removes it). Without a given time it takes the point's own minute. */
export function setPointClock(set: SceneSet, id: number, lamp: string, i: number, at: string | null): SceneSet {
  return update(set, id, (s) => {
    const p = curveOf(s, lamp)?.[i];
    if (!p || anchorOf(s) === "trigger") return;
    if (at === null) {
      delete p.at;
      return;
    }
    const m = hhmm(at);
    if (m === null) return;
    p.at = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    if (anchorOf(s) === "clock") p.t = m; // (on the clock axis the time is the position)
  });
}

/**
 * Colour-only point on or off. On: the point keeps its colour (else 2700 K) and the lamp's brightness; off: brightness
 * of the point before (else 50 %). A start-from-current point cannot be one.
 */
export function setPointKeep(set: SceneSet, id: number, lamp: string, i: number, keep: boolean): SceneSet {
  return update(set, id, (s) => {
    const c = curveOf(s, lamp);
    const p = c?.[i];
    if (!c || !p || p.bri === null) return;
    if (keep) {
      if (p.bri === KEEP) return;
      p.bri = KEEP;
      if (!colourOf(p)) p.ct = 2700;
    } else if (p.bri === KEEP) p.bri = Math.round(drawBri(c, i));
  });
}

/** Rising minutes again after clamping: forward pass keeps a gap, then a backward pass pulls back what exceeds the range. */
function fixRising(pts: CurvePoint[], lo: number, hi: number): void {
  pts.forEach((p, i) => {
    p.t = clamp(p.t, lo, hi);
    if (i > 0 && p.t <= pts[i - 1].t) p.t = pts[i - 1].t + MIN_GAP;
  });
  for (let i = pts.length - 1; i >= 0; i--) {
    const top = i === pts.length - 1 ? hi : pts[i + 1].t - MIN_GAP;
    if (pts[i].t > top) pts[i].t = top;
  }
}

/**
 * Switch the axis of a time scene. Clock points (``at``) become plain minutes on the clock axis (``t`` = their time,
 * ``at`` removed) and sit at their time minus the sunset estimate on the sunset axis; the other points are clamped into
 * the new range and kept rising (a trigger axis shifts a negative curve to start at 0).
 */
export function setAnchor(set: SceneSet, id: number, anchor: Anchor): SceneSet {
  return update(set, id, (s) => {
    const old = anchorOf(s);
    if (old === anchor) return;
    if (anchor === "clock") delete s.anchor;
    else s.anchor = anchor;
    if (anchor !== "trigger") delete (s as { window?: unknown }).window;
    const [lo, hi] = T_RANGE[anchor];
    for (const e of Object.values(s.lamps)) {
      if (!isCurve(e)) continue;
      for (const p of e.curve) {
        const m = p.at === undefined ? null : hhmm(p.at);
        if (m !== null && anchor === "clock") p.t = m;
        else if (m !== null && anchor === "sunset") p.t = m - SUNSET_EST;
        else if (m !== null) p.t = resolvedT(p, old); // (to trigger: the position the point had)
        if (anchor !== "sunset") delete p.at; // (clock axis: the time is t; trigger: clock times need a day anchor)
      }
      if (anchor === "trigger") {
        const lowest = Math.min(...e.curve.map((p) => p.t));
        if (lowest < 0) for (const p of e.curve) p.t -= lowest;
      }
      fixRising(e.curve, lo, hi);
    }
  });
}

/** Text of a time on the axis: ``07:30`` (clock, ``+1`` behind 24 h) or ``+30 min`` / ``-45 min`` (sunset). */
export function timeText(tt: number, anchor: Anchor): string {
  if (anchor !== "clock") return `${tt > 0 ? "+" : tt < 0 ? "−" : ""}${Math.abs(Math.round(tt))} min`;
  const m = Math.round(tt);
  const day = Math.floor(m / 1440);
  const r = m - day * 1440;
  return `${String(Math.floor(r / 60)).padStart(2, "0")}:${String(r % 60).padStart(2, "0")}${day > 0 ? ` +${day}` : ""}`;
}

/**
 * Minutes of a typed clock time: ``22:00``, ``22.00``, ``22h00``, ``2200``, ``930``, ``22`` (= 22:00). Null when it
 * is none; ``maxHour`` is the largest hour accepted (23 for a clock time, 47 on the two-day axis).
 */
export function parseClock(text: string, maxHour = 23): number | null {
  const s = text.trim();
  const sep = /^(\d{1,2})\s*[:.h]\s*(\d{1,2})$/.exec(s);
  const packed = /^(\d{3,4})$/.exec(s);
  const hour = /^(\d{1,2})$/.exec(s);
  let h: number;
  let m: number;
  if (sep) [h, m] = [Number(sep[1]), Number(sep[2])];
  else if (packed) [h, m] = [Math.floor(Number(packed[1]) / 100), Number(packed[1]) % 100];
  else if (hour) [h, m] = [Number(hour[1]), 0];
  else return null;
  return h > maxHour || m > 59 ? null : h * 60 + m;
}

/** Minutes from the text of a clock time (``7:30``, ``2200``) or a number (sunset); null when it is none. */
export function parseTimeText(text: string, anchor: Anchor): number | null {
  const s = text.trim().replace(",", ".");
  if (anchor === "clock") {
    const c = parseClock(s, 47);
    if (c !== null) return c;
  }
  const n = Number(s.replace(/\s*min$/i, "").replace("−", "-"));
  return s !== "" && Number.isFinite(n) ? n : null;
}

/** Convert every short-form entry of the time scenes to a curve (done when the editor opens or an entry is edited). */
export function normalizeShort(set: SceneSet): SceneSet {
  let changed = false;
  const next = clone(set);
  for (const s of next.scenes) {
    if (s.kind !== "time") continue;
    for (const [lamp, e] of Object.entries(s.lamps)) {
      const c = shortToCurve(e, anchorOf(s));
      if (c) {
        s.lamps[lamp] = c;
        changed = true;
      }
    }
  }
  return changed ? next : set;
}

const curveOf = (s: Scene, lamp: string): CurvePoint[] | null => {
  const e = s.lamps[lamp];
  return isCurve(e) ? e.curve : null;
};

const fmtHm = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Minimum distance between two points (minutes). */
export const MIN_GAP = 1;

/**
 * Move point ``i`` to minute ``tt`` and brightness ``bri`` (null keeps it). The time stays between the neighbours
 * (and inside the axis), a "start from the current level" point keeps its null brightness.
 */
export function movePoint(set: SceneSet, id: number, lamp: string, i: number, tt: number | null, bri: number | null): SceneSet {
  return update(set, id, (s) => {
    const c = curveOf(s, lamp);
    const p = c?.[i];
    if (!c || !p) return;
    const anchor = anchorOf(s);
    const [lo, hi] = T_RANGE[anchor];
    if (tt !== null && fin(tt)) {
      const prev = c[i - 1] ? resolvedT(c[i - 1], anchor) : lo - MIN_GAP;
      const next = c[i + 1] ? resolvedT(c[i + 1], anchor) : hi + MIN_GAP;
      p.t = Math.round(clamp(tt, Math.max(lo, prev + MIN_GAP), Math.min(hi, next - MIN_GAP)));
      // a clock point follows the drag: its clock time (HH:MM) is what the block uses, ``t`` only its position
      if (p.at !== undefined && anchor === "sunset") {
        const m = clamp(p.t + SUNSET_EST, 0, 1439);
        p.at = fmtHm(m);
        p.t = m - SUNSET_EST;
      } else if (p.at !== undefined && anchor === "clock") {
        if (p.t < 1440) p.at = fmtHm(p.t);
        else delete p.at;
      }
    }
    if (bri !== null && fin(bri) && typeof p.bri === "number") p.bri = Math.round(clamp(bri, 0, 100));
  });
}

/** Add a point at minute ``tt`` (colour of the point before); null result = no room (20 points or a point is there). */
export function addPoint(set: SceneSet, id: number, lamp: string, tt: number, bri: number): { set: SceneSet; index: number } | null {
  let index = -1;
  const next = update(set, id, (s) => {
    const c = curveOf(s, lamp);
    if (!c || c.length >= MAX_CURVE_POINTS) return;
    const [lo, hi] = T_RANGE[anchorOf(s)];
    const at = Math.round(clamp(tt, lo, hi));
    const anchor = anchorOf(s);
    if (c.some((q) => resolvedT(q, anchor) === at)) return;
    const before = [...c].reverse().find((q) => resolvedT(q, anchor) < at && q.bri !== null) ?? c.find((q) => q.bri !== null);
    const p: CurvePoint = { t: at, bri: Math.round(clamp(bri, 0, 100)) };
    const col = colourOf(before);
    if (col) Object.assign(p, clone(col));
    const k = c.filter((q) => resolvedT(q, anchor) < at).length;
    c.splice(k, 0, p);
    index = k;
  });
  return index < 0 ? null : { set: next, index };
}

/** Remove point ``i`` (a curve keeps at least 2 points). Removing the first point makes the next one the start. */
export function removePoint(set: SceneSet, id: number, lamp: string, i: number): SceneSet {
  return update(set, id, (s) => {
    const c = curveOf(s, lamp);
    if (!c || c.length <= 2 || !c[i]) return;
    c.splice(i, 1);
  });
}

/** Colour of one point (null removes it; a start-from-current point takes none). */
export function setPointColour(set: SceneSet, id: number, lamp: string, i: number, colour: Colour | null): SceneSet {
  return update(set, id, (s) => {
    const p = curveOf(s, lamp)?.[i];
    if (!p || p.bri === null) return;
    delete p.ct;
    delete p.hs;
    delete p.rgb;
    if (colour) Object.assign(p, clone(colour));
  });
}

/** Point ``i`` of the curve of a lamp in a scene (undefined when there is none). */
export function pointAt(set: SceneSet, id: number, lamp: string, i: number): CurvePoint | undefined {
  const e = set.scenes.find((s) => s.id === id)?.lamps[lamp];
  return isCurve(e) ? e.curve[i] : undefined;
}

/** The level a curve point shows (what the live preview sends); null for a start-from-current point. */
export function pointLevel(p: CurvePoint | undefined): PreviewLevel | null {
  if (!p || p.bri === null || p.bri === KEEP) return null; // (colour only: there is no level of its own to show)
  const lev: PreviewLevel = { bri: p.bri };
  const c = colourOf(p);
  if (c) Object.assign(lev, clone(c));
  return lev;
}

/** Brightness a point is drawn at: its own; a start-from-current point at its successor's level, a colour-only point at the level of the point before (the lamp keeps it). */
export function drawBri(c: CurvePoint[], i: number): number {
  const p = c[i];
  if (typeof p?.bri === "number") return p.bri;
  const num = (q: CurvePoint | undefined): number | null => (typeof q?.bri === "number" ? q.bri : null);
  if (p?.bri === KEEP) return [...c.slice(0, i)].reverse().map(num).find((v) => v !== null) ?? c.slice(i + 1).map(num).find((v) => v !== null) ?? 50;
  return c.slice(i + 1).map(num).find((v) => v !== null) ?? 50;
}

/** Path of the curve in an SVG of ``w`` x ``h`` over the axis range [``x0``, ``x1``] (brightness 0..100 top-down); null points are drawn at their successor's level. */
export function curvePath(c: CurvePoint[], x0: number, x1: number, w: number, h: number): string {
  const span = x1 - x0 || 1;
  return c
    .map((p, i) => {
      const bri = drawBri(c, i);
      return `${i ? "L" : "M"}${(((p.t - x0) / span) * w).toFixed(1)} ${(h - (clamp(bri, 0, 100) / 100) * h).toFixed(1)}`;
    })
    .join("");
}

/** The x range shown for a curve: the points with some margin, at least an hour, inside the axis. */
export function viewRange(c: CurvePoint[], anchor: Anchor): [number, number] {
  const [lo, hi] = T_RANGE[anchor];
  const a = Math.min(...c.map((p) => p.t));
  const b = Math.max(...c.map((p) => p.t));
  const pad = Math.max(30, (b - a) * 0.15);
  let x0 = Math.max(lo, a - pad);
  let x1 = Math.min(hi, b + pad);
  if (x1 - x0 < 60) x1 = Math.min(hi, x0 + 60);
  if (x1 - x0 < 60) x0 = Math.max(lo, x1 - 60);
  return [x0, x1];
}

// -- live preview --------------------------------------------------------------------------------------------

/** The level sent to the lamp for a preview: brightness and at most one colour (no fades, flags or cycles). */
export type PreviewLevel = { bri: number } & Partial<{ ct: number; hs: [number, number]; rgb: [number, number, number] }>;

/** Seconds after which the backend ends a preview that is not refreshed. */
export const PREVIEW_TTL_S = 60;
/** The window repeats an unchanged preview this often (a third of the time to live). */
export const PREVIEW_REFRESH_MS = 20000;
/** Shortest time between two preview messages. */
export const PREVIEW_THROTTLE_MS = 300;

const isCard = (e: Entry | Card): e is Card => typeof (e as Card).state === "string" && "colour" in e;

/** The level of an entry for the preview (a cycle shows its first colour; a curve is not an entry level). */
export function previewLevel(e: Entry | Card | undefined | null): PreviewLevel | null {
  if (!e) return null;
  if (isCard(e)) {
    if (e.state === "none") return null;
    if (e.state === "off") return { bri: 0 };
    const first = e.cycle?.[0];
    const lev: PreviewLevel = { bri: first?.bri ?? e.bri };
    const c = first?.colour ?? e.colour;
    if (c) Object.assign(lev, clone(c));
    return lev;
  }
  if (!isLevel(e)) return null;
  const lev: PreviewLevel = { bri: e.bri };
  const c = colourOf((e.cycle?.[0] as Parameters<typeof colourOf>[0]) ?? e);
  if (c) Object.assign(lev, clone(c));
  return lev;
}

/** The websocket message of a preview (``level`` null ends it). */
export function previewMsg(plan: string, block: string, level: PreviewLevel | null, ttl = PREVIEW_TTL_S): Record<string, unknown> {
  return { type: "yaac/lamp/preview", plan, block, level, ...(level ? { ttl_s: ttl } : {}) };
}

export const levelKey = (l: PreviewLevel | null): string => (l ? JSON.stringify(l) : "");

/**
 * Throttle of the preview of one lamp: at most one message per ``ms``, the newest level wins (leading and trailing
 * edge), an unchanged level is not sent again (``refresh`` repeats it so the backend keeps the preview), ``release``
 * ends the preview at once.
 */
export class PreviewThrottle {
  private last = 0;
  private sentKey: string | null = null;
  private pending: { level: PreviewLevel | null } | null = null;
  private timer: unknown = null;
  private current: PreviewLevel | null = null;

  constructor(
    private readonly send: (level: PreviewLevel | null) => void,
    private readonly ms = PREVIEW_THROTTLE_MS,
    private readonly now: () => number = () => Date.now(),
    private readonly setTimer: (fn: () => void, ms: number) => unknown = (fn, m) => setTimeout(fn, m),
    private readonly clearTimer: (h: unknown) => void = (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
  ) {}

  /** The lamp should show ``level`` (null = no preview). */
  push(level: PreviewLevel | null): void {
    this.current = level;
    if (levelKey(level) === (this.pending ? levelKey(this.pending.level) : this.sentKey ?? "")) return;
    this.pending = { level };
    const wait = this.last + this.ms - this.now();
    if (wait <= 0) this.flush();
    else if (this.timer === null) this.timer = this.setTimer(() => this.flush(), wait);
  }

  private flush(): void {
    if (this.timer !== null) this.clearTimer(this.timer);
    this.timer = null;
    const p = this.pending;
    this.pending = null;
    if (!p) return;
    this.last = this.now();
    this.sentKey = levelKey(p.level);
    this.send(p.level);
  }

  /** Repeat the last level (keeps the backend preview alive). */
  refresh(): void {
    if (this.current !== null && this.pending === null) {
      this.last = this.now();
      this.send(this.current);
    }
  }

  /** End the preview now. */
  release(): void {
    if (this.timer !== null) this.clearTimer(this.timer);
    this.timer = null;
    this.pending = null;
    this.current = null;
    if (this.sentKey !== null && this.sentKey !== "") {
      this.sentKey = "";
      this.last = this.now();
      this.send(null);
    }
    this.sentKey = null;
  }

  get active(): boolean {
    return this.current !== null;
  }
}
