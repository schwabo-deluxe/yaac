/**
 * Table model of the BLINDS block: the `blinds` param (list of {name, window, door, override}) and
 * the `texts` param (own texts per key) as rows, checked like the engine (blocks/blind.py), plus
 * the reason texts per blind for the online view. No rendering here.
 */

import { t } from "../i18n";
import { parseData } from "./data-text";
import type { Value } from "./types";

export const BLINDS = "BLINDS";
export const MAX_BLINDS = 8;
/** Same pattern as the engine (blind.py `_NAME`). */
export const NAME_RE = /^[A-Za-z][A-Za-z0-9]{0,19}$/;

export interface BlindRow {
  name: string;
  /** Window number in the facade block, 0 = no glass geometry. */
  window: number;
  door: boolean;
  /** Own settings of this blind (partial settings of kind blind). */
  override?: Record<string, Value>;
}

export type Rows<T> = { ok: true; rows: T[] } | { ok: false };

const isObj = (v: unknown): v is Record<string, Value> => v !== null && typeof v === "object" && !Array.isArray(v);

/** Rows of the stored/typed `blinds` value; unparsable or not a list = not ok. */
export function blindRows(text: string): Rows<BlindRow> {
  const s = text.trim();
  if (!s) return { ok: true, rows: [] };
  const p = parseData(s);
  if (!p.ok || !Array.isArray(p.value)) return { ok: false };
  const rows: BlindRow[] = [];
  for (const raw of p.value as Value[]) {
    if (!isObj(raw)) return { ok: false };
    const row: BlindRow = {
      name: typeof raw.name === "string" ? raw.name : "",
      window: typeof raw.window === "number" ? raw.window : 0,
      door: raw.door === true,
    };
    if (isObj(raw.override) && Object.keys(raw.override).length) row.override = raw.override;
    rows.push(row);
  }
  return { ok: true, rows };
}

/** The value stored in the param (override only when it has settings). */
export function blindsValue(rows: BlindRow[]): Value {
  return rows.map((r) => {
    const o: Record<string, Value> = { name: r.name, window: r.window, door: r.door };
    if (r.override && Object.keys(r.override).length) o.override = r.override;
    return o;
  });
}

/** Problems of the rows, in the words of the dialog (empty = fine). */
export function blindProblems(rows: BlindRow[]): string[] {
  if (!rows.length) return [t("At least one blind is needed.")];
  const out: string[] = [];
  if (rows.length > MAX_BLINDS) out.push(t("At most {n} blinds.", { n: MAX_BLINDS }));
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    const n = i + 1;
    if (!NAME_RE.test(r.name)) out.push(t("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n }));
    else if (seen.has(r.name)) out.push(t("Blind {n}: the name {name} is used twice.", { n, name: r.name }));
    else seen.add(r.name);
    if (!Number.isInteger(r.window) || r.window < 0) out.push(t("Blind {n}: window must be a whole number from 0.", { n }));
  });
  return out;
}

/** Row indices with a problem in the name (empty, malformed or twice) – for marking the field. */
export function badNames(rows: BlindRow[]): Set<number> {
  const bad = new Set<number>();
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    if (!NAME_RE.test(r.name) || seen.has(r.name)) bad.add(i);
    seen.add(r.name);
  });
  return bad;
}

/** A new row with a free name (`blind`, `blind2`, ...); nothing at the limit. */
export function addBlind(rows: BlindRow[]): BlindRow[] {
  if (rows.length >= MAX_BLINDS) return rows;
  const names = new Set(rows.map((r) => r.name));
  let name = "blind";
  for (let i = 2; names.has(name); i++) name = `blind${i}`;
  return [...rows, { name, window: 1, door: false }];
}

export function removeBlind(rows: BlindRow[], i: number): BlindRow[] {
  return rows.length > 1 ? rows.filter((_, j) => j !== i) : rows;
}

/** Moves row ``i`` by ``d`` (-1 up, 1 down); out of range = unchanged. */
export function moveBlind(rows: BlindRow[], i: number, d: -1 | 1): BlindRow[] {
  const j = i + d;
  if (i < 0 || i >= rows.length || j < 0 || j >= rows.length) return rows;
  const out = [...rows];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

export function setBlind(rows: BlindRow[], i: number, patch: Partial<BlindRow>): BlindRow[] {
  return rows.map((r, j) => {
    if (j !== i) return r;
    const n = { ...r, ...patch };
    if (!n.override || !Object.keys(n.override).length) delete n.override;
    return n;
  });
}

/** Text of an override cell: an object (JSON) or empty. */
export function overrideResult(text: string): { ok: true; value: Record<string, Value> | undefined } | { ok: false } {
  const s = text.trim();
  if (!s) return { ok: true, value: undefined };
  const p = parseData(s);
  return p.ok && isObj(p.value) ? { ok: true, value: Object.keys(p.value).length ? p.value : undefined } : { ok: false };
}

/** Window number from the text of a cell (whole number >= 0), else NaN. */
export function windowNumber(text: string): number {
  const s = text.trim();
  return /^\d+$/.test(s) ? Number(s) : NaN;
}

// --- own texts -------------------------------------------------------------------------------

/** Keys of `texts` (blocks/blind_texts.py). */
export const TEXT_KEYS = [
  "title",
  "privacy",
  "wind",
  "wind_fail",
  "wind_hand",
  "ask_auto",
  "why_windy",
  "why_nodata",
  "why_door",
  "why_hand",
  "why_privacy",
  "why_privacy_eve",
  "why_privacy_hand",
  "why_windy_hold",
  "why_tilted",
  "why_closed",
  "why_wind_hand",
  "why_night",
  "why_wait_off",
  "why_shade",
  "why_heat",
  "why_wait_on",
  "why_low",
  "why_away",
  "why_dull",
  "why_cool",
  "why_glass",
];

export interface TextRow {
  key: string;
  value: string;
}

/** Rows of the `texts` value: keys in the order of the text. */
export function textRows(text: string): Rows<TextRow> {
  const s = text.trim();
  if (!s) return { ok: true, rows: [] };
  const p = parseData(s);
  if (!p.ok || !isObj(p.value)) return { ok: false };
  const rows: TextRow[] = [];
  for (const [key, v] of Object.entries(p.value)) {
    if (typeof v !== "string") return { ok: false };
    rows.push({ key, value: v });
  }
  return { ok: true, rows };
}

export function textsValue(rows: TextRow[]): Record<string, Value> {
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

/** Problems of the own texts: unknown or doubled keys. */
export function textProblems(rows: TextRow[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (!TEXT_KEYS.includes(r.key)) out.push(t("Unknown text key {key}.", { key: r.key || "?" }));
    else if (seen.has(r.key)) out.push(t("The text key {key} is used twice.", { key: r.key }));
    seen.add(r.key);
  }
  return out;
}

/** A new row with the first key that is still free (empty at the end of the list). */
export function addText(rows: TextRow[]): TextRow[] {
  const used = new Set(rows.map((r) => r.key));
  return [...rows, { key: TEXT_KEYS.find((k) => !used.has(k)) ?? "", value: "" }];
}

export function removeText(rows: TextRow[], i: number): TextRow[] {
  return rows.filter((_, j) => j !== i);
}

export function setText(rows: TextRow[], i: number, patch: Partial<TextRow>): TextRow[] {
  return rows.map((r, j) => (j === i ? { ...r, ...patch } : r));
}

// --- online view -----------------------------------------------------------------------------

export interface BlindWhy {
  name: string;
  why: string;
}

/** Longest reason line above the block (the full text is in the tooltip). */
export const WHY_CHARS = 64;

/**
 * Reason per blind from the live `status` bundle (`why_<name>`), in the order of the `blinds` param
 * (default: one blind named `blind`). Blinds without a text yet are left out.
 */
export function blindWhys(blinds: Value | undefined, status: Value | undefined): BlindWhy[] {
  if (!isObj(status)) return [];
  const names: string[] = [];
  if (Array.isArray(blinds)) {
    for (const b of blinds) if (isObj(b) && typeof b.name === "string") names.push(b.name);
  } else names.push("blind");
  const out: BlindWhy[] = [];
  for (const name of names) {
    const w = status[`why_${name}`];
    if (typeof w === "string" && w) out.push({ name, why: w });
  }
  return out;
}

/** The line shown above the block: the reason alone for one blind, `name: reason` for several. */
export function whyLine(w: BlindWhy, several: boolean): string {
  const s = several ? `${w.name}: ${w.why}` : w.why;
  return s.length > WHY_CHARS ? `${s.slice(0, WHY_CHARS - 1)}…` : s;
}
