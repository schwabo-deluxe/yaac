/**
 * COLOR block: channel clamping, hex <-> RGB, the swatch colour from constants or live values and the
 * colour mixer state of the properties dialog. Pure, no DOM (rendering: block-view, canvas, block dialog).
 */

import { blockSize, glyphCenter, HEADER } from "./geometry";
import { GLYPH_W } from "./glyphs";
import { parseNumber } from "./params";
import type { BlockData, CatalogEntry, Value } from "./types";

export const COLOR = "COLOR";
/** Input channels; the clamped channels come out at ``RO``/``GO``/``BO``. */
export const CHANNELS = ["R", "G", "B"] as const;
export type Channel = (typeof CHANNELS)[number];
export const CHANNEL_OUTPUTS: Record<Channel, string> = { R: "RO", G: "GO", B: "BO" };
export type RGB = [number, number, number];

/** Default of an unwired channel without constant (white, as the engine). */
export const CHANNEL_DEFAULT = 255;

/** A channel clamped to 0..255 and rounded (as the engine); null for anything but a number (NaN too). */
export function clampChannel(v: Value | undefined): number | null {
  if (typeof v !== "number" || Number.isNaN(v)) return null;
  return Math.round(Math.min(255, Math.max(0, v)));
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
export function constantChannels(b: BlockData, entry: CatalogEntry | undefined, wired: ReadonlySet<string> = new Set()): (number | null)[] {
  return CHANNELS.map((c) => {
    if (wired.has(c)) return null;
    const v = c in b.params ? b.params[c] : (entry?.input_defaults[c] ?? CHANNEL_DEFAULT);
    return clampChannel(v);
  });
}

/** The channels at the outputs ``RO``/``GO``/``BO`` (live, backtest or simulation values). */
export function liveChannels(value: (port: string) => Value | undefined): (number | null)[] {
  return CHANNELS.map((c) => clampChannel(value(CHANNEL_OUTPUTS[c])));
}

/** Swatch colour (``#rrggbb``) when every channel is known, else null. */
export function swatchColor(channels: readonly (number | null)[]): string | null {
  return channels.length === 3 && channels.every((c) => c !== null) ? rgbToHex(channels as number[]) : null;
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
export function rawChannel(raw: string | boolean | undefined, def: number = CHANNEL_DEFAULT): number | null {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return clampChannel(def);
  const n = parseNumber(s);
  return n === null ? null : clampChannel(n);
}

/** Channels the mixer shows: wired ones from ``live`` (null if unknown), the others from the raw fields. */
export function mixerChannels(
  raw: MixerRaw,
  wired: ReadonlySet<string>,
  live: Record<string, number | undefined> = {},
  defaults: Record<string, Value> = {},
): (number | null)[] {
  return CHANNELS.map((c) => {
    if (wired.has(c)) return clampChannel(live[c]);
    const d = defaults[c];
    return rawChannel(raw[c], typeof d === "number" ? d : CHANNEL_DEFAULT);
  });
}

/** New raw texts after setting one channel (clamped, rounded); wired channels are never changed. */
export function setChannel(raw: MixerRaw, wired: ReadonlySet<string>, c: Channel, v: number): MixerRaw {
  if (wired.has(c)) return raw;
  const n = clampChannel(v);
  return n === null ? raw : { ...raw, [c]: String(n) };
}

/**
 * New raw texts after typing ``text`` into the number field of a channel: a number is clamped and rounded,
 * anything else is kept as typed (the dialog shows the error); wired channels are never changed.
 */
export function parseChannelText(raw: MixerRaw, wired: ReadonlySet<string>, c: Channel, text: string): MixerRaw {
  if (wired.has(c)) return raw;
  const n = parseNumber(text);
  return n === null ? { ...raw, [c]: text } : setChannel(raw, wired, c, n);
}

/** New raw texts from a hex colour for the unwired channels; null if ``hex`` is no colour. */
export function setHex(raw: MixerRaw, wired: ReadonlySet<string>, hex: string): MixerRaw | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  let next = raw;
  CHANNELS.forEach((c, i) => (next = setChannel(next, wired, c, rgb[i])));
  return next;
}
