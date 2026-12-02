/**
 * Settings block (CFG): one block, the ``kind`` param selects a schema from the catalog
 * (``schemas``: groups, fields with default/unit/range, presets, texts). ``cfgEntry`` derives the
 * catalog entry of one kind (its params, meta and texts), the rest says which value a setting has
 * without an explicit param (preset, else default) and what deviates. Pure, no DOM; mirrors
 * blocks/cfg.py and blocks/cfg_schemas.py.
 */
import type { BlockData, CatalogEntry, CfgSchema, Value } from "./types";

export const CFG = "CFG";
export const KIND = "kind";
export const PRESET = "preset";
/** Plans before format 4 had the blind settings as their own block type. */
export const LEGACY_BLIND_CFG = "BLIND_CFG";

/** Kind of a Settings block (default: the catalog default, ``blind``). */
export function kindOf(entry: CatalogEntry, params: Record<string, Value> | undefined): string {
  const k = params?.[KIND];
  return typeof k === "string" && k ? k : String(entry.params[KIND] ?? "blind");
}

/** Schema of the block's kind; undefined for an unknown kind or a catalog without schemas. */
export function schemaOf(entry: CatalogEntry, params?: Record<string, Value>): CfgSchema | undefined {
  return entry.schemas?.[kindOf(entry, params ?? entry.params)];
}

/**
 * The catalog entry of one kind: params = kind, preset and every field with its default; meta with
 * group, unit, range and the preset values; port_desc with the field texts (current language,
 * see ``localizeCatalog``). Unknown kinds keep the generic entry (the validation reports them).
 */
export function cfgEntry(entry: CatalogEntry, params: Record<string, Value> | undefined): CatalogEntry {
  const kind = kindOf(entry, params);
  const s = entry.schemas?.[kind];
  if (!s) return entry;
  const fieldParams: Record<string, Value> = {};
  const meta: CatalogEntry["meta"] = { [KIND]: entry.meta[KIND] ?? {} };
  meta[PRESET] = { options: ["", ...Object.keys(s.presets)], presets: s.presets };
  for (const [key, f] of Object.entries(s.fields)) {
    const { default: def, ...m } = f;
    fieldParams[key] = def;
    meta[key] = m;
  }
  return {
    ...entry,
    cfgKind: kind,
    params: { [KIND]: kind, [PRESET]: "", ...fieldParams },
    meta,
    port_desc: { ...entry.port_desc, ...(s.texts.preset ? { [PRESET]: s.texts.preset } : {}), ...s.texts.fields },
  };
}

/** The settings of each group in schema order (``meta.group`` of each field). */
export function cfgGroups(entry: CatalogEntry): { group: string; title: string; keys: string[] }[] {
  const s = schemaOf(entry);
  if (!s) return [];
  return s.groups
    .map((group) => ({
      group,
      title: s.texts.groups[group] ?? group,
      keys: Object.keys(entry.params).filter((k) => entry.meta[k]?.group === group),
    }))
    .filter((g) => g.keys.length);
}

/** Title of a preset in the current language (the empty one = "none"). */
export function presetTitle(entry: CatalogEntry, preset: string): string {
  return schemaOf(entry)?.texts.presets[preset] ?? preset;
}

/** Title of a kind in the current language. */
export function kindTitle(entry: CatalogEntry, kind: string): string {
  return entry.schemas?.[kind]?.texts.title ?? kind;
}

/** Values of a preset (``meta.preset.presets``); empty for none or an unknown name. */
export function presetValues(entry: CatalogEntry, preset: string): Record<string, Value> {
  return entry.meta[PRESET]?.presets?.[preset] ?? {};
}

/** Value of a setting without an explicit param: the preset's, else the default. */
export function baseValue(entry: CatalogEntry, preset: string, key: string): Value {
  const p = presetValues(entry, preset);
  return key in p ? p[key] : entry.params[key];
}

export type Deviation = "set" | "preset";

/**
 * How a setting deviates: ``set`` = an explicit param that differs from the default or from the preset,
 * ``preset`` = the preset changes it; null = the default applies.
 */
export function deviation(entry: CatalogEntry, params: Record<string, Value>, key: string): Deviation | null {
  const def = entry.params[key];
  const p = presetValues(entry, String(params[PRESET] ?? ""));
  if (Object.prototype.hasOwnProperty.call(params, key)) return params[key] !== def || key in p ? "set" : null;
  return key in p && p[key] !== def ? "preset" : null;
}

/** Deviating settings of a group (keys). */
export function groupDeviations(entry: CatalogEntry, params: Record<string, Value>, keys: string[]): string[] {
  return keys.filter((k) => deviation(entry, params, k) !== null);
}

/**
 * Blocks from before format 4 (pasted, from a snippet or an old export): the blind settings block
 * BLIND_CFG becomes the Settings block of kind blind (the backend migrates stored plans the same way).
 */
export function migrateBlock<B extends Pick<BlockData, "type" | "params">>(b: B): B {
  if (b.type !== LEGACY_BLIND_CFG) return b;
  return { ...b, type: CFG, params: { [KIND]: "blind", ...(b.params ?? {}) } };
}
