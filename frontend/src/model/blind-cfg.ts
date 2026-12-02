/**
 * Blind settings block (BLIND_CFG): its settings in groups, the value a setting has without an
 * explicit param (preset, else default) and what deviates. Pure, no DOM; mirrors blocks/blind_cfg.py.
 */
import { t } from "../i18n";
import type { CatalogEntry, Value } from "./types";

export const BLIND_CFG = "BLIND_CFG";
export const PRESET = "preset";

/** Groups in the order of the dialog (``meta.group`` of each setting). */
export const CFG_GROUPS = ["sun", "slats", "heat", "wind", "presence"] as const;
export type CfgGroup = (typeof CFG_GROUPS)[number];

export const GROUP_TITLES: Record<CfgGroup, () => string> = {
  sun: () => t("Sun: when to shade"),
  slats: () => t("Position and slats: how to shade"),
  heat: () => t("Heat and winter"),
  wind: () => t("Wind"),
  presence: () => t("Presence, door and manual"),
};

export const PRESET_TITLES: Record<string, () => string> = {
  "": () => t("None (defaults)"),
  two_way_80: () => t("Two-way slats 80 mm (closed at 0 % and 100 %)"),
  one_way_80: () => t("One-way slats 80 mm (closed at 0 %)"),
};

/** The settings of each group, in catalog order. */
export function cfgGroups(entry: CatalogEntry): { group: CfgGroup; keys: string[] }[] {
  return CFG_GROUPS.map((group) => ({
    group,
    keys: Object.keys(entry.params).filter((k) => entry.meta[k]?.group === group),
  })).filter((g) => g.keys.length);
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
