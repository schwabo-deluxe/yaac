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
    ...(s.texts.names && Object.keys(s.texts.names).length ? { labels: { ...entry.labels, ...s.texts.names } } : {}),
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

/** Settings params of a block that reads a Settings block (``entry.cfg``): the ones with ``meta.group``. */
export function settingKeys(entry: CatalogEntry): string[] {
  return entry.cfg ? Object.keys(entry.params).filter((k) => entry.meta[k]?.group) : [];
}

/**
 * Settings params of a reading block grouped like the Settings block of its kind (schema order and
 * group titles of ``schema``, the CFG entry's ``schemas[entry.cfg]``); without a schema one group.
 */
export function consumerGroups(entry: CatalogEntry, schema: CfgSchema | undefined): { group: string; title: string; keys: string[] }[] {
  const keys = settingKeys(entry);
  if (!keys.length) return [];
  if (!schema) return [{ group: "", title: "", keys }];
  const extra = [...new Set(keys.map((k) => String(entry.meta[k].group)))].filter((g) => !schema.groups.includes(g));
  return [...schema.groups, ...extra]
    .map((group) => ({ group, title: schema.texts.groups[group] ?? group, keys: keys.filter((k) => entry.meta[k].group === group) }))
    .filter((g) => g.keys.length);
}

/** Default of a setting from the schema (undefined when the schema does not know it). */
export function settingDefault(schema: CfgSchema | undefined, key: string): Value | undefined {
  return schema?.fields[key]?.default;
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

/** Kind of the settings a BLINDS block reads at its `cfg` input (the catalog does not name it for this block). */
export const BLINDS_CFG_KIND = "blind";

/** Schema for the settings dialog of a block: its `cfg` kind, for BLINDS the kind `blind`; undefined for others. */
export function blockCfgSchema(entry: Pick<CatalogEntry, "type" | "cfg">, catalog: Map<string, CatalogEntry>): CfgSchema | undefined {
  const kind = entry.cfg ?? (entry.type === "BLINDS" ? BLINDS_CFG_KIND : undefined);
  return kind ? catalog.get(CFG)?.schemas?.[kind] : undefined;
}

/**
 * Entries of blocks that read a Settings block get the names of its fields as ``labels`` (the form label of a setting;
 * an own label of the block wins). The catalog must hold the CFG entry; other entries stay as they are.
 */
export function withSettingLabels(entries: CatalogEntry[]): CatalogEntry[] {
  const cfg = entries.find((e) => e.type === CFG);
  if (!cfg?.schemas) return entries;
  return entries.map((e) => {
    const names = e.cfg ? cfg.schemas?.[e.cfg]?.texts.names : undefined;
    if (!names) return e;
    const mine = Object.fromEntries(Object.entries(names).filter(([k]) => e.meta[k]?.group));
    return Object.keys(mine).length ? { ...e, labels: { ...mine, ...e.labels } } : e;
  });
}
