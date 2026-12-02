/** Copy/paste of block selections with id remapping (pure). */

import { t } from "../i18n";
import { AddBlocks, type PlanModel } from "./plan-model";
import { migrateBlock } from "./cfg";
import { codeAsText } from "./code-block";
import type { BlockData, SnippetData, WireData } from "./types";
import { freshWebhookIds } from "./webhook";

export interface ClipboardData {
  yaac: 1;
  blocks: BlockData[];
  wires: WireData[];
}

/** Selected blocks plus the wires running between them. */
export function copy(model: PlanModel, ids: Iterable<string>): ClipboardData {
  const set = new Set(ids);
  return {
    yaac: 1,
    blocks: structuredClone(model.plan.blocks.filter((b) => set.has(b.id))),
    wires: structuredClone(model.plan.wires.filter((w) => set.has(w.from[0]) && set.has(w.to[0]))),
  };
}

export function parseClipboard(text: string): ClipboardData | null {
  try {
    const data = JSON.parse(text);
    return data && data.yaac === 1 && Array.isArray(data.blocks) && Array.isArray(data.wires) ? { ...data, blocks: codeAsText(data.blocks) } : null;
  } catch {
    return null;
  }
}

/** Command that inserts the clipboard with fresh ids, shifted by (dx, dy). */
export function pasteCommand(model: PlanModel, data: ClipboardData, dx: number, dy: number): AddBlocks {
  const taken = new Set<string>();
  const map = new Map<string, string>();
  const blocks = data.blocks
    .map(migrateBlock) // BLIND_CFG from before format 4 -> Settings block
    .filter((b) => model.catalog.has(b.type))
    .map((b) => {
      const id = model.newId(b.type, taken);
      taken.add(id);
      map.set(b.id, id);
      return { ...structuredClone(b), id, x: b.x + dx, y: b.y + dy };
    });
  const wires = data.wires
    .filter((w) => map.has(w.from[0]) && map.has(w.to[0]))
    .map((w) => ({ ...w, from: [map.get(w.from[0])!, w.from[1]] as [string, string], to: [map.get(w.to[0])!, w.to[1]] as [string, string] }));
  freshWebhookIds(blocks);
  const cmd = new AddBlocks(blocks, wires);
  cmd.label = t("Paste");
  return cmd;
}

/** Snippet from selected blocks: wires between them, positions moved to start at 0/0. */
export function snippetFrom(model: PlanModel, ids: Iterable<string>, name: string, id: string): SnippetData {
  const c = copy(model, ids);
  const x0 = Math.min(...c.blocks.map((b) => b.x));
  const y0 = Math.min(...c.blocks.map((b) => b.y));
  for (const b of c.blocks) {
    b.x -= x0;
    b.y -= y0;
    delete b.sheet;
    delete b.hand;
  }
  return { id, name: name.trim(), blocks: c.blocks, wires: c.wires };
}

/** Free snippet id derived from the name. */
export function snippetId(name: string, taken: Iterable<string>): string {
  const base = `snip_${name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`;
  const t = new Set(taken);
  let id = base;
  for (let i = 2; t.has(id); i++) id = `${base}_${i}`;
  return id;
}
