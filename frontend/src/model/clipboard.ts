/** Copy/paste of block selections with id remapping (pure). */

import { AddBlocks, type PlanModel } from "./plan-model";
import type { BlockData, WireData } from "./types";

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
    return data && data.yaac === 1 && Array.isArray(data.blocks) && Array.isArray(data.wires) ? data : null;
  } catch {
    return null;
  }
}

/** Command that inserts the clipboard with fresh ids, shifted by (dx, dy). */
export function pasteCommand(model: PlanModel, data: ClipboardData, dx: number, dy: number): AddBlocks {
  const taken = new Set<string>();
  const map = new Map<string, string>();
  const blocks = data.blocks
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
  const cmd = new AddBlocks(blocks, wires);
  cmd.label = "Einfügen";
  return cmd;
}
