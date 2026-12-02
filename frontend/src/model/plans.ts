/** Plan list operations: new ids, duplicate, export/import as JSON. Pure, no rendering. */

import { t } from "../i18n";
import { instanceType, isInstance, USER_PREFIX } from "./block-types";
import { migrateBlock } from "./cfg";
import { codeAsLines, codeAsText } from "./code-block";
import type { BlockData, BlockTypeData, PlanData } from "./types";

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

/** The block types ``blocks`` use, also inside other types (dependencies first). */
export function usedTypes(blocks: BlockData[], types: BlockTypeData[]): BlockTypeData[] {
  const byId = new Map(types.map((bt) => [bt.id, bt]));
  const out: BlockTypeData[] = [];
  const seen = new Set<string>();
  const visit = (list: BlockData[]) => {
    for (const b of list) {
      if (!isInstance(b.type)) continue;
      const id = b.type.slice(USER_PREFIX.length);
      const bt = byId.get(id);
      if (!bt || seen.has(id)) continue;
      seen.add(id);
      visit(bt.blocks);
      out.push(bt);
    }
  };
  visit(blocks);
  return out;
}

/** JSON for download: plan without runtime fields (rev, enabled), with the block types it uses. */
export function exportPlan(plan: PlanData, types: BlockTypeData[] = []): string {
  const { rev: _rev, enabled: _enabled, ...rest } = structuredClone(plan);
  rest.blocks = codeAsLines(rest.blocks);
  const used = usedTypes(plan.blocks, types).map(({ id, name, desc, inputs, outputs, blocks, wires }) => ({ id, name, desc, inputs, outputs, blocks: codeAsLines(blocks), wires }));
  return JSON.stringify({ kind: EXPORT_KIND, plan: rest, ...(used.length ? { types: used } : {}) }, null, 2);
}

/** Block types contained in an exported plan file (none for older files or bare plans). */
export function importedTypes(text: string): BlockTypeData[] {
  try {
    const obj = JSON.parse(text) as { kind?: string; types?: unknown };
    if (obj?.kind !== EXPORT_KIND || !Array.isArray(obj.types)) return [];
    return (obj.types as BlockTypeData[])
      .filter((bt) => bt && typeof bt.id === "string" && Array.isArray(bt.blocks) && Array.isArray(bt.wires))
      .map((bt) => ({ ...bt, blocks: codeAsText(bt.blocks), desc: bt.desc ?? "", rev: 0, inputs: bt.inputs ?? [], outputs: bt.outputs ?? [] }));
  } catch {
    return [];
  }
}

/** Same type content (ports, blocks, wires); name and description do not count. */
export function sameTypeBody(a: BlockTypeData, b: BlockTypeData): boolean {
  const body = (bt: BlockTypeData) => JSON.stringify([bt.inputs, bt.outputs, bt.blocks, bt.wires]);
  return body(a) === body(b);
}

/** Use imported types under other ids: instances in the plan and inside the types follow. */
export function renameTypes(plan: PlanData, types: BlockTypeData[], ids: Map<string, string>): void {
  const fix = (list: BlockData[]) => {
    for (const b of list) {
      if (!isInstance(b.type)) continue;
      const to = ids.get(b.type.slice(USER_PREFIX.length));
      if (to) b.type = instanceType(to);
    }
  };
  fix(plan.blocks);
  for (const bt of types) {
    fix(bt.blocks);
    bt.id = ids.get(bt.id) ?? bt.id;
  }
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
  const defaults: Partial<PlanData> = { mode: "event", cycle_ms: 1000, version: 4 };
  return {
    ...(defaults as PlanData),
    ...(raw as unknown as PlanData),
    blocks: codeAsText(raw.blocks as PlanData["blocks"]).map(migrateBlock),
    id: uniqueId(id, taken),
    name: typeof raw.name === "string" ? raw.name : id,
    rev: 0,
    enabled: false,
  };
}
