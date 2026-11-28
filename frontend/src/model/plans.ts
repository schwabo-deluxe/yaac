/** Plan list operations: new ids, duplicate, export/import as JSON. Pure, no rendering. */

import { t } from "../i18n";
import type { PlanData } from "./types";

/** Slug of a name usable as plan id: lowercase a–z, 0–9 and "_". */
export function slug(name: string): string {
  const s = name
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return s || "plan";
}

/** ``base`` or ``base_2``, ``base_3`` … whichever is not in ``taken``. */
export function uniqueId(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let i = 2; ; i++) if (!used.has(`${base}_${i}`)) return `${base}_${i}`;
}

/** Copy of a plan under a new id/name; unsaved (rev 0) and disabled. */
export function duplicatePlan(plan: PlanData, taken: Iterable<string>): PlanData {
  const copy = structuredClone(plan);
  copy.id = uniqueId(`${plan.id}_copy`, taken);
  copy.name = t("{name} (copy)", { name: plan.name || plan.id });
  copy.rev = 0;
  copy.enabled = false;
  return copy;
}

export const EXPORT_KIND = "yaac-plan";

/** JSON for download: plan without runtime fields (rev, enabled). */
export function exportPlan(plan: PlanData): string {
  const { rev: _rev, enabled: _enabled, ...rest } = structuredClone(plan);
  return JSON.stringify({ kind: EXPORT_KIND, plan: rest }, null, 2);
}

export function exportFileName(plan: PlanData): string {
  return `yaac_${slug(plan.id)}.json`;
}

/**
 * Parse an exported plan (or a bare plan object). The result is a new, unsaved, disabled plan;
 * its id gets a suffix if it is already taken. Throws Error with a German message when invalid.
 */
export function importPlan(text: string, taken: Iterable<string>): PlanData {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(t("Not a valid JSON file"));
  }
  const obj = data as Record<string, unknown> | null;
  const raw = (obj && typeof obj === "object" && obj.kind === EXPORT_KIND ? obj.plan : obj) as Record<string, unknown> | null;
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.blocks) || !Array.isArray(raw.wires)) {
    throw new Error(t("File contains no YAAC plan"));
  }
  const id = slug(typeof raw.id === "string" && raw.id ? raw.id : String(raw.name ?? "plan"));
  const defaults: Partial<PlanData> = { mode: "event", cycle_ms: 1000, version: 3 };
  return {
    ...(defaults as PlanData),
    ...(raw as unknown as PlanData),
    id: uniqueId(id, taken),
    name: typeof raw.name === "string" ? raw.name : id,
    rev: 0,
    enabled: false,
  };
}
