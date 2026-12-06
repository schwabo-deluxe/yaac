/**
 * Basic / advanced parameters: a block parameter or a setting of a Settings block can carry
 * ``meta.advanced`` (catalog). The dialog shows the basic ones and a switch "Advanced" that reveals the
 * rest; a parameter that has a value (stored, or typed) always shows, so nothing set is ever hidden. The
 * simple mode of a Settings kind (preset ``simple``, schema key ``simple``) narrows the basic list to the
 * few settings it names. Pure, no DOM; the dialog renders it.
 */

import type { CatalogEntry, CfgSchema, ParamMeta } from "./types";

/** Preset name that switches a Settings kind to its simple mode (``CfgSchema.simple``). */
export const SIMPLE_PRESET = "simple";

export const isAdvanced = (meta: ParamMeta | undefined): boolean => meta?.advanced === true;

/** The settings of the simple mode when ``preset`` selects it and the schema names them; else null. */
export function simpleKeys(schema: CfgSchema | undefined, preset: unknown): readonly string[] | null {
  return preset === SIMPLE_PRESET && schema?.simple?.length ? schema.simple : null;
}

export interface VisibleOptions {
  /** The Advanced switch is on: everything shows. */
  showAdvanced: boolean;
  /** True when the key has a value of its own (stored in the plan or typed in the dialog). */
  isSet: (key: string) => boolean;
  /** Simple mode: the only basic keys. */
  simple?: readonly string[] | null;
}

/** Keys that show now, in their order: basic ones (the simple list in simple mode), set ones, all with the switch on. */
export function visibleKeys(keys: string[], meta: Record<string, ParamMeta | undefined>, o: VisibleOptions): string[] {
  if (o.showAdvanced) return keys;
  return keys.filter((k) => (o.simple ? o.simple.includes(k) : !isAdvanced(meta[k])) || o.isSet(k));
}

/** How many of ``keys`` the switch would reveal (the number on the button; 0 = no switch needed). */
export function hiddenCount(keys: string[], meta: Record<string, ParamMeta | undefined>, o: Omit<VisibleOptions, "showAdvanced">): number {
  return keys.length - visibleKeys(keys, meta, { ...o, showAdvanced: false }).length;
}

/** Entry-level shortcut: the parameters of ``entry`` (keys) that are advanced. */
export function advancedKeys(entry: CatalogEntry): string[] {
  return Object.keys(entry.params).filter((k) => isAdvanced(entry.meta[k]));
}

// The switch survives closing and opening dialogs (one choice for the whole session).
let showAdvancedSession = false;
export const getShowAdvanced = (): boolean => showAdvancedSession;
export const setShowAdvanced = (on: boolean): void => {
  showAdvancedSession = on;
};
