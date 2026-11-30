/**
 * COLOR and RGBWW blocks: channel clamping, hex <-> RGB, the swatch colour from constants or live values and
 * the colour mixer state of the properties dialog. Pure, no DOM (rendering: block-view, canvas, block dialog).
 * Both blocks are described by a ``MixSpec``; the functions default to COLOR.
 */

import { blockSize, glyphCenter, HEADER } from "./geometry";
import { GLYPH_W } from "./glyphs";
import { parseNumber } from "./params";
import type { BlockData, CatalogEntry, Value } from "./types";

export const COLOR = "COLOR";
export const RGBWW = "RGBWW";
/** COLOR input channels; the clamped channels come out at ``RO``/``GO``/``BO``. */
export const CHANNELS = ["R", "G", "B"] as const;
export type Channel = string;
export const CHANNEL_OUTPUTS: Record<string, string> = { R: "RO", G: "GO", B: "BO" };
export type RGB = [number, number, number];

/** Default of an unwired channel without constant (white, as the engine). */
export const CHANNEL_DEFAULT = 255;

/** A colour block type: its channels (mixer order, the first three are R/G/B), outputs, ranges and swatch. */
export interface MixSpec {
  type: string;
  channels: readonly string[];
  /** Output of the clamped value per input channel. */
  outputs: Record<string, string>;
  /** Upper limit per channel (lower limit 0). */
  max: Record<string, number>;
  /** Default of an unwired channel without constant (as the engine). */
  defaults: Record<string, number>;
  /** Swatch colour ``#rrggbb`` of a full set of known channels. */
  swatch(ch: readonly number[]): string;
  /** Text on the swatch. */
  label(ch: readonly number[]): string;
}

/** Tints of cold and warm white at full channel value (approximation for the swatch). */
export const COLD_WHITE: RGB = [0xcf, 0xe3, 0xff];
export const WARM_WHITE: RGB = [0xff, 0xd9, 0xa0];

/**
 * Approximate colour of an RGBWW light: RGB plus the cold and warm white tints (each scaled by its channel),
 * clipped to 255, then scaled by the brightness in %.
 */
export function lightColor(ch: readonly number[]): string {
  const [r, g, b, cw, ww, bri] = ch;
  const mix = [r, g, b].map((c, i) => Math.min(255, c + (cw * COLD_WHITE[i]) / 255 + (ww * WARM_WHITE[i]) / 255) * (bri / 100));
  return rgbToHex(mix);
}

export const COLOR_SPEC: MixSpec = {
  type: COLOR,
  channels: CHANNELS,
  outputs: CHANNEL_OUTPUTS,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (ch) => rgbToHex(ch),
  label: (ch) => rgbToHex(ch),
};

export const RGBWW_SPEC: MixSpec = {
  type: RGBWW,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: lightColor,
  label: (ch) => `${ch[5]} %`,
};

const SPECS: Record<string, MixSpec> = { [COLOR]: COLOR_SPEC, [RGBWW]: RGBWW_SPEC };

/** The colour spec of a block type; undefined for blocks without colour mixer. */
export function mixSpec(type: string): MixSpec | undefined {
  return SPECS[type];
}

/** A channel clamped to 0..255 and rounded (as the engine); null for anything but a number (NaN too). */
export function clampChannel(v: Value | undefined): number | null {
  return clampTo(v, 255);
}

/** A value clamped to 0..``max`` and rounded (as the engine); null for anything but a number (NaN too). */
export function clampTo(v: Value | undefined, max: number): number | null {
  if (typeof v !== "number" || Number.isNaN(v)) return null;
  return Math.round(Math.min(max, Math.max(0, v)));
}

/** Upper limit of channel ``c``. */
export function channelMax(c: string, spec: MixSpec = COLOR_SPEC): number {
  return spec.max[c] ?? 255;
}

/** ``#rrggbb`` (lower case) of three channels, each clamped and rounded. */
export function rgbToHex(rgb: readonly number[]): string {
  return `#${rgb.map((c) => (clampChannel(c) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}

/** Channels of ``#rrggbb`` or ``#rgb`` (``#`` optional, any case, spaces around ignored); null if not a colour. */
export function hexToRgb(text: string): RGB | null {
  let s = text.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)) as RGB;
}

/** The constant of each channel (explicit or default); null for a wired channel (its value is not known here). */
export function constantChannels(
  b: BlockData,
  entry: CatalogEntry | undefined,
  wired: ReadonlySet<string> = new Set(),
  spec: MixSpec = COLOR_SPEC,
): (number | null)[] {
  return spec.channels.map((c) => {
    if (wired.has(c)) return null;
    const v = c in b.params ? b.params[c] : (entry?.input_defaults[c] ?? spec.defaults[c]);
    return clampTo(v, channelMax(c, spec));
  });
}

/** The channels at the outputs (``RO``/``GO``/``BO``, …; live, backtest or simulation values). */
export function liveChannels(value: (port: string) => Value | undefined, spec: MixSpec = COLOR_SPEC): (number | null)[] {
  return spec.channels.map((c) => clampTo(value(spec.outputs[c]), channelMax(c, spec)));
}

function complete(channels: readonly (number | null)[], spec: MixSpec): channels is number[] {
  return channels.length === spec.channels.length && channels.every((c) => c !== null);
}

/** Swatch colour (``#rrggbb``) when every channel is known, else null. */
export function swatchColor(channels: readonly (number | null)[], spec: MixSpec = COLOR_SPEC): string | null {
  return complete(channels, spec) ? spec.swatch(channels) : null;
}

/** Text on the swatch (COLOR: the hex code, RGBWW: the brightness) when every channel is known, else null. */
export function swatchLabel(channels: readonly (number | null)[], spec: MixSpec = COLOR_SPEC): string | null {
  return complete(channels, spec) ? spec.label(channels) : null;
}

/** ``#rrggbb`` of the R/G/B part (the HEX output) when those three channels are known, else null. */
export function rgbPart(channels: readonly (number | null)[]): string | null {
  const rgb = channels.slice(0, 3);
  return rgb.length === 3 && rgb.every((c) => c !== null) ? rgbToHex(rgb as number[]) : null;
}

/** Text colour readable on ``hex`` (black on light colours, white on dark ones). */
export function contrastText(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "#000";
  const [r, g, b] = rgb;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#000" : "#fff";
}

/** Block-local rectangle of the swatch on the block face: the free area between the port labels. */
export function swatchRect(entry: CatalogEntry): { x: number; y: number; w: number; h: number } {
  const { h } = blockSize(entry);
  const c = glyphCenter(entry);
  const w = Math.round(GLYPH_W * c.scale);
  const sh = Math.min(w, h - HEADER - 12);
  return { x: Math.round(c.x - w / 2), y: Math.round(c.y - sh / 2), w, h: sh };
}

// -- colour mixer (properties dialog) -----------------------------------------------------------

/** Raw texts of the dialog fields per channel ("" = default). */
export type MixerRaw = Partial<Record<string, string | boolean>>;

/** Channel value of a raw field text ("" = default); null if it is no number. Clamped and rounded. */
export function rawChannel(raw: string | boolean | undefined, def: number = CHANNEL_DEFAULT, max = 255): number | null {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return clampTo(def, max);
  const n = parseNumber(s);
  return n === null ? null : clampTo(n, max);
}

/** Channels the mixer shows: wired ones from ``live`` (null if unknown), the others from the raw fields. */
export function mixerChannels(
  raw: MixerRaw,
  wired: ReadonlySet<string>,
  live: Record<string, number | undefined> = {},
  defaults: Record<string, Value> = {},
  spec: MixSpec = COLOR_SPEC,
): (number | null)[] {
  return spec.channels.map((c) => {
    const max = channelMax(c, spec);
    if (wired.has(c)) return clampTo(live[c], max);
    const d = defaults[c];
    return rawChannel(raw[c], typeof d === "number" ? d : spec.defaults[c], max);
  });
}

/** New raw texts after setting one channel (clamped, rounded); wired channels are never changed. */
export function setChannel(raw: MixerRaw, wired: ReadonlySet<string>, c: Channel, v: number, spec: MixSpec = COLOR_SPEC): MixerRaw {
  if (wired.has(c)) return raw;
  const n = clampTo(v, channelMax(c, spec));
  return n === null ? raw : { ...raw, [c]: String(n) };
}

/**
 * New raw texts after typing ``text`` into the number field of a channel: a number is clamped and rounded,
 * anything else is kept as typed (the dialog shows the error); wired channels are never changed.
 */
export function parseChannelText(raw: MixerRaw, wired: ReadonlySet<string>, c: Channel, text: string, spec: MixSpec = COLOR_SPEC): MixerRaw {
  if (wired.has(c)) return raw;
  const n = parseNumber(text);
  return n === null ? { ...raw, [c]: text } : setChannel(raw, wired, c, n, spec);
}

/** New raw texts from a hex colour for the unwired R/G/B channels (other channels stay); null if ``hex`` is no colour. */
export function setHex(raw: MixerRaw, wired: ReadonlySet<string>, hex: string): MixerRaw | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  let next = raw;
  CHANNELS.forEach((c, i) => (next = setChannel(next, wired, c, rgb[i])));
  return next;
}
