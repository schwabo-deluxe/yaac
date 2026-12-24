/**
 * Per-blind settings form of the BLINDS block: the known settings (from the catalog schema of kind
 * `blind`, nothing hard-coded here), the state of each one in a blind (own value or inherited),
 * edits and the undo entries of removals. Unknown keys in an override are preserved. No rendering.
 */

import { t } from "../i18n";
import { type BlindRow, parseSettingText, settingProblem } from "./blinds";
import { parseData } from "./data-text";
import type { CfgSchema, Value } from "./types";

export type FieldKind = "bool" | "select" | "number" | "text";

export interface SettingField {
  key: string;
  kind: FieldKind;
  unit: string;
  min?: number;
  max?: number;
  options: string[];
  /** Default of the schema (the room value when the Settings block does not set it); null = none. */
  def: Value;
  group: string;
  advanced: boolean;
  /** Description in the current language. */
  desc: string;
  /** Full name in the current language (``texts.names``): the label; absent in a catalog without names. */
  name?: string;
}

/** The setting fields of the schema in its order (groups as in the Settings block). */
export function settingFields(schema: CfgSchema | undefined): SettingField[] {
  if (!schema) return [];
  const out: SettingField[] = [];
  for (const [key, f] of Object.entries(schema.fields)) {
    const kind: FieldKind = typeof f.default === "boolean" ? "bool" : f.options?.length ? "select" : typeof f.default === "string" ? "text" : "number";
    out.push({
      key,
      kind,
      unit: f.unit ?? "",
      min: f.min,
      max: f.max,
      options: f.options ?? [],
      def: f.default,
      group: f.group ?? "",
      advanced: !!f.advanced,
      desc: schema.texts.fields[key] ?? f.desc ?? "",
      name: schema.texts.names?.[key],
    });
  }
  return out;
}

/** Title of a settings group in the current language. */
export function groupTitle(schema: CfgSchema | undefined, group: string): string {
  return schema?.texts.groups[group] ?? group;
}

/** Text of a default for the placeholder ("" for none). */
export function defaultText(f: Pick<SettingField, "def" | "kind">): string {
  if (f.def === null || f.def === undefined) return "";
  if (f.kind === "bool") return f.def ? t("on") : t("off");
  return String(f.def);
}

export const hasOwn = (row: BlindRow, key: string): boolean => !!row.override && Object.prototype.hasOwnProperty.call(row.override, key);

/** Own settings of the row: known ones in schema order, then unknown ones in their order (kept as they are). */
export function ownKeys(row: BlindRow, schema: CfgSchema | undefined): { known: string[]; unknown: string[] } {
  const keys = Object.keys(row.override ?? {});
  const order = Object.keys(schema?.fields ?? {});
  const known = keys.filter((k) => order.includes(k)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return { known, unknown: keys.filter((k) => !order.includes(k)) };
}

/** Known settings the row does not set yet (what "add" offers). */
export function freeFields(row: BlindRow, schema: CfgSchema | undefined): SettingField[] {
  return settingFields(schema).filter((f) => !hasOwn(row, f.key));
}

/** The row with the own setting ``key`` = ``value``. */
export function setOwn(row: BlindRow, key: string, value: Value): BlindRow {
  return { ...row, override: { ...(row.override ?? {}), [key]: value } };
}

/** The row without the own setting ``key`` (it inherits again). */
export function resetOwn(row: BlindRow, key: string): BlindRow {
  if (!hasOwn(row, key)) return row;
  const o = { ...row.override };
  delete o[key];
  if (!Object.keys(o).length) return resetAllOwn(row);
  return { ...row, override: o };
}

/** The row without any own setting. */
export function resetAllOwn(row: BlindRow): BlindRow {
  const { override: _drop, ...rest } = row;
  return rest;
}

/** Starting value when a setting is added: its default, a number without default gets the lower limit or 0. */
export function startValue(f: SettingField): Value {
  if (f.def !== null && f.def !== undefined) return f.def;
  return f.kind === "number" ? (f.min ?? 0) : "";
}

/**
 * Value typed into the field of setting ``key``: empty text = inherit again (``reset``), else the
 * parsed value; ``bad`` when it does not parse or is out of range (the problem in the dialog's words).
 */
export function typedSetting(
  schema: CfgSchema | undefined,
  key: string,
  text: string,
): { kind: "reset" } | { kind: "set"; value: Value } | { kind: "bad"; problem: string } {
  const f = schema?.fields[key];
  if (!text.trim() && !(f?.options?.length || typeof f?.default === "string")) return { kind: "reset" };
  const p = parseSettingText(schema, key, text);
  if (!p.ok) return { kind: "bad", problem: settingProblem(schema, key, text as Value) ?? t("{key}: a number", { key }) };
  const problem = settingProblem(schema, key, p.value);
  return problem ? { kind: "bad", problem } : { kind: "set", value: p.value };
}

// --- undo of removals ------------------------------------------------------------------------

export type Undo =
  | { label: string; kind: "own"; blind: string; values: Record<string, Value> }
  | { label: string; kind: "blind"; index: number; row: BlindRow };

/** Undo entry for resetting own setting ``key`` of blind ``row`` (null when it had none). */
export function undoReset(row: BlindRow, key: string): Undo | null {
  if (!hasOwn(row, key)) return null;
  return { label: t("{key} of {name} reset to default", { key, name: row.name }), kind: "own", blind: row.name, values: { [key]: row.override![key] } };
}

/** Undo entry for resetting all own settings of ``row`` (null when it had none). */
export function undoResetAll(row: BlindRow): Undo | null {
  if (!row.override || !Object.keys(row.override).length) return null;
  return { label: t("All own settings of {name} reset", { name: row.name }), kind: "own", blind: row.name, values: { ...row.override } };
}

/** Undo entry for removing blind ``i`` from ``rows``. */
export function undoRemoveBlind(rows: BlindRow[], i: number): Undo {
  return { label: t("Blind {name} removed", { name: rows[i].name }), kind: "blind", index: i, row: rows[i] };
}

/** The rows with the change of ``u`` taken back; what cannot apply any more (blind gone, limit) leaves them as they are. */
export function applyUndo(rows: BlindRow[], u: Undo, max: number): BlindRow[] {
  if (u.kind === "blind") {
    if (rows.length >= max || rows.some((r) => r.name === u.row.name)) return rows;
    const out = [...rows];
    out.splice(Math.min(u.index, out.length), 0, u.row);
    return out;
  }
  return rows.map((r) => {
    if (r.name !== u.blind) return r;
    return { ...r, override: { ...(r.override ?? {}), ...u.values } };
  });
}

// --- labels, picker search, JSON text --------------------------------------------------------

/** Label of a setting: its name (current language), else the first clause of its description; the key when there is none. */
export function fieldLabel(f: Pick<SettingField, "key" | "desc"> & { name?: string }): string {
  if (f.name) return f.name;
  const d = f.desc.trim();
  if (!d) return f.key;
  const cut = d.search(/[:;]/);
  const s = (cut > 0 ? d.slice(0, cut) : d).trim();
  return s.length > 64 ? `${s.slice(0, 61).trimEnd()}…` : s;
}

/** The rest of the description after the label (second line), "" when the label is all of it. */
export function fieldDetail(f: Pick<SettingField, "key" | "desc"> & { name?: string }): string {
  const d = f.desc.trim();
  if (f.name) return d === f.name ? "" : d;
  const l = fieldLabel(f);
  if (l === d || l === f.key) return "";
  return l.endsWith("…") ? d : d.slice(l.length).replace(/^[:;.\s]+/, "");
}

/** "Room: 55 km/h" text of the default a blind inherits ("" when the schema has none). */
export function roomText(f: Pick<SettingField, "def" | "kind" | "unit">): string {
  const v = defaultText(f);
  if (!v) return "";
  return t("Room: {value}", { value: f.unit && f.kind === "number" ? `${v} ${f.unit}` : v });
}

export interface PickerGroup {
  group: string;
  title: string;
  fields: SettingField[];
}

/** The settings the picker offers for ``query`` (all words must occur in key, name, description or group title), grouped in schema order. */
export function pickerGroups(schema: CfgSchema | undefined, free: SettingField[], query: string): PickerGroup[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const out: PickerGroup[] = [];
  for (const group of [...new Set(free.map((f) => f.group))]) {
    const title = groupTitle(schema, group);
    const fields = free.filter((f) => {
      if (f.group !== group) return false;
      const hay = `${f.key} ${f.name ?? ""} ${f.desc} ${title}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    if (fields.length) out.push({ group, title, fields });
  }
  return out;
}

export type OwnJson = { ok: true; value: Record<string, Value> | undefined } | { ok: false; message: string };

/** Line and column (1-based) of character ``pos`` in ``text``. */
export function lineCol(text: string, pos: number): { line: number; col: number } {
  const head = text.slice(0, Math.max(0, pos));
  const line = head.split("\n").length;
  return { line, col: head.length - head.lastIndexOf("\n") };
}

/** Character position of the JSON syntax error in ``text`` (-1 when the engine does not tell). */
function jsonErrorPos(text: string, msg: string): number {
  const m = /position (\d+)/.exec(msg);
  if (m) return Number(m[1]);
  const tok = /Unexpected token '(.)'/.exec(msg);
  if (tok) {
    for (let n = 1; n <= text.length; n++) {
      try {
        JSON.parse(text.slice(0, n));
      } catch (e) {
        const mm = /Unexpected token '(.)'/.exec(String((e as Error).message));
        if (mm && mm[1] === text[n - 1]) return n - 1;
      }
    }
  }
  return -1;
}

/**
 * Text of the own settings of a blind (JSON object, or YAML like the other DATA fields; empty = none).
 * An error names the line and column of the first bad character.
 */
export function parseOwnJson(text: string): OwnJson {
  const s = text.trim();
  if (!s) return { ok: true, value: undefined };
  let err = "";
  try {
    const v = JSON.parse(s) as Value;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) return { ok: true, value: Object.keys(v).length ? (v as Record<string, Value>) : undefined };
    return { ok: false, message: t('Own settings must be a JSON object, e.g. {"pos_shade": 20}') };
  } catch (e) {
    err = String((e as Error).message);
  }
  const p = parseData(s);
  if (p.ok) {
    const v = p.value;
    if (v !== null && v !== undefined && typeof v === "object" && !Array.isArray(v)) return { ok: true, value: Object.keys(v).length ? (v as Record<string, Value>) : undefined };
    return { ok: false, message: t('Own settings must be a JSON object, e.g. {"pos_shade": 20}') };
  }
  const pos = jsonErrorPos(text, err);
  if (pos < 0) return { ok: false, message: t("Invalid JSON") };
  const { line, col } = lineCol(text, pos);
  const ch = text[pos] ?? "";
  return { ok: false, message: ch && ch.trim() ? t('Invalid JSON: line {line}, column {col}, unexpected "{ch}"', { line, col, ch }) : t("Invalid JSON: line {line}, column {col}", { line, col }) };
}
