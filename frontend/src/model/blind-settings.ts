/**
 * Per-blind settings form of the BLINDS block: the known settings (from the catalog schema of kind
 * `blind`, nothing hard-coded here), the state of each one in a blind (own value or inherited),
 * edits and the undo entries of removals. Unknown keys in an override are preserved. No rendering.
 */

import { t } from "../i18n";
import { type BlindRow, parseSettingText, settingProblem } from "./blinds";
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
