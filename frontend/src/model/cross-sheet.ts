/**
 * Wires across sheets: a wire whose ends lie on different sheets is not drawn by the editor, so it is invisible.
 * ``splitCrossSheetWires`` replaces every such wire by a jump mark pair (JUMP_OUT next to the source, JUMP_IN next
 * to the target), the same behaviour as the wire. The editor runs it after every change (see ``History.fixup``).
 */

import { t } from "../i18n";
import { entryOf } from "./code-block";
import { blockRect, GRID, ports, RASTER, ROW } from "./geometry";
import { freeJumpName, isJumpIn, isJumpOut, jumpKind, jumpName } from "./jumps";
import { AddBlocks, PlanModel, type Catalog, type Command } from "./plan-model";
import { sheetOf, sheetsOf } from "./sheets";
import type { BlockData, PlanData, WireData } from "./types";
import { Batch, ChangeWires } from "./wiring";

/** Wires whose two ends are on different sheets. */
export function crossSheetWires(p: PlanData): WireData[] {
  const sheet = new Map(p.blocks.map((b) => [b.id, sheetOf(p, b)]));
  return p.wires.filter((w) => {
    const a = sheet.get(w.from[0]);
    const b = sheet.get(w.to[0]);
    return a !== undefined && b !== undefined && a !== b;
  });
}

/** Command that replaces the cross-sheet wires of the model by jump marks (null = none). One undo step. */
export function splitCrossSheetCommand(m: PlanModel): Command | null {
  const wires = crossSheetWires(m.plan);
  if (!wires.length) return null;
  const p = m.plan;
  const sheets = sheetsOf(p);
  const sheetName = (id: string) => sheets.find((s) => s.id === id)?.name || id;
  const sheetById = new Map(p.blocks.map((b) => [b.id, sheetOf(p, b)]));
  const blocks: BlockData[] = [];
  const add: WireData[] = [];
  const taken = new Set<string>();
  const names = new Set<string>();
  const sheetIs = (b: BlockData) => sheetById.get(b.id) ?? sheetOf(p, b);
  /** rectangles in use per sheet (existing and new blocks) */
  const used = new Map<string, { x: number; y: number; w: number; h: number }[]>();
  for (const b of p.blocks) {
    const s = sheetIs(b);
    if (!used.has(s)) used.set(s, []);
    used.get(s)!.push(blockRect(b, entryOf(m.catalog, b)));
  }
  const free = (sheet: string, b: BlockData, dir: 1 | -1): void => {
    const rects = used.get(sheet) ?? [];
    const clash = () => {
      const r = blockRect(b, entryOf(m.catalog, b));
      return rects.some((o) => r.x < o.x + o.w + GRID && o.x < r.x + r.w + GRID && r.y < o.y + o.h && o.y < r.y + r.h);
    };
    for (let i = 0; i < 200 && clash(); i++) b.x += dir * RASTER;
    rects.push(blockRect(b, entryOf(m.catalog, b)));
    used.set(sheet, rects);
  };
  const portAt = (id: string, name: string, dir: "in" | "out") => {
    const b = m.block(id);
    return b && ports(b, entryOf(m.catalog, b)).find((q) => q.name === name && q.dir === dir);
  };
  // existing JUMP_OUT fed by a net on the source's own sheet
  const outs = new Map<string, { name: string; src: string; port: string; block?: BlockData }>();
  for (const w of p.wires) {
    const b = m.block(w.to[0]);
    const s = m.block(w.from[0]);
    if (b && s && isJumpOut(b.type) && jumpName(b) && sheetIs(b) === sheetIs(s)) outs.set(`${w.from[0]}.${w.from[1]}`, { name: jumpName(b), src: w.from[0], port: w.from[1] });
  }
  // existing JUMP_IN per (name, sheet)
  const ins = new Map<string, string>();
  for (const b of p.blocks) if (isJumpIn(b.type) && jumpName(b)) ins.set(`${jumpName(b)}\0${sheetIs(b)}`, b.id);
  const targetSheets = new Map<string, Set<string>>(); // new JUMP_OUT id -> target sheet names

  for (const w of wires) {
    const src = m.block(w.from[0])!;
    const dst = m.block(w.to[0])!;
    const srcSheet = sheetIs(src);
    const dstSheet = sheetIs(dst);
    const net = `${w.from[0]}.${w.from[1]}`;
    const kind = jumpKind(entryOf(m.catalog, src)?.outputs[w.from[1]]);
    let o = outs.get(net);
    if (!o) {
      const name = freeJumpName(p, `${w.from[0]}_${w.from[1]}`, names);
      names.add(name);
      const jo = m.createBlock(`JUMP_OUT_${kind}`, 0, 0, taken);
      taken.add(jo.id);
      jo.params = { name };
      const at = portAt(w.from[0], w.from[1], "out");
      jo.x = Math.ceil(((at?.x ?? 0) + 2 * RASTER) / RASTER) * RASTER;
      jo.y = (at?.y ?? ROW) - ROW;
      jo.sheet = srcSheet;
      free(srcSheet, jo, 1);
      blocks.push(jo);
      sheetById.set(jo.id, srcSheet);
      add.push({ from: [w.from[0], w.from[1]], to: [jo.id, "IN"] });
      o = { name, src: w.from[0], port: w.from[1], block: jo };
      outs.set(net, o);
      targetSheets.set(jo.id, new Set());
    }
    if (o.block) targetSheets.get(o.block.id)!.add(sheetName(dstSheet));
    const key = `${o.name}\0${dstSheet}`;
    let jiId = ins.get(key);
    if (!jiId) {
      const ji = m.createBlock(`JUMP_IN_${kind}`, 0, 0, taken);
      taken.add(ji.id);
      ji.params = { name: o.name };
      const at = portAt(w.to[0], w.to[1], "in");
      const width = blockRect(ji, entryOf(m.catalog, ji)).w;
      ji.x = Math.floor(((at?.x ?? 0) - width - 2 * RASTER) / RASTER) * RASTER;
      ji.y = (at?.y ?? ROW) - ROW;
      ji.sheet = dstSheet;
      ji.comment = t("{src}.{port} from sheet {sheet}", { src: w.from[0], port: w.from[1], sheet: sheetName(srcSheet) });
      free(dstSheet, ji, -1);
      blocks.push(ji);
      sheetById.set(ji.id, dstSheet);
      ins.set(key, ji.id);
      jiId = ji.id;
    }
    add.push({ from: [jiId, "OUT"], to: [w.to[0], w.to[1]], ...(w.delay ? { delay: true } : {}) });
  }
  for (const o of outs.values())
    if (o.block) o.block.comment = t("{src}.{port} → sheet {sheet}", { src: o.src, port: o.port, sheet: [...targetSheets.get(o.block.id)!].join(", ") });
  return new Batch([new ChangeWires(wires, []), new AddBlocks(blocks, add)], t("Replace cross-sheet wires by jump marks"));
}

/** The plan with every cross-sheet wire replaced by jump marks (new plan; the input stays unchanged). */
export function splitCrossSheetWires(plan: PlanData, catalog: Catalog): PlanData {
  const m = new PlanModel(plan, catalog);
  splitCrossSheetCommand(m)?.do(m);
  return m.plan;
}
