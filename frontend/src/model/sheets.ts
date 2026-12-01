/** Sheets (pages) of a plan, plan groups and page references - pure logic + undo commands. */

import { t } from "../i18n";
import type { Command, PlanModel } from "./plan-model";
import type { BlockData, PlanData, PlanSummary, RefInfo, SheetData, WireData } from "./types";

export const DEFAULT_SHEET: SheetData = { id: "1", name: "Sheet 1" };
export const DEFAULT_GROUP = "General";

export const REF_TYPES = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA",
];
export const isRef = (type: string) => REF_TYPES.includes(type);
export const isRefOut = (type: string) => type.startsWith("REF_OUT_");
/** TEXT/DATA references are message channels: several outputs may share one name. */
export const isChannel = (type: string) => isRef(type) && /_(TEXT|DATA)$/.test(type);

export function sheetsOf(p: Pick<PlanData, "sheets">): SheetData[] {
  return p.sheets?.length ? p.sheets : [DEFAULT_SHEET];
}

/** Sheet id a block is shown on (unknown/missing sheet = first sheet). */
export function sheetOf(p: Pick<PlanData, "sheets">, b: BlockData): string {
  const s = sheetsOf(p);
  return b.sheet && s.some((x) => x.id === b.sheet) ? b.sheet : s[0].id;
}

/** A switched-off sheet (``enabled: false``): its blocks do not run, as in a stopped plan. */
export const sheetOn = (s: Pick<SheetData, "enabled">): boolean => s.enabled !== false;

/** ``sheets`` with sheet ``id`` switched on or off (``enabled`` is only stored when off). */
export function withSheetOn(sheets: SheetData[], id: string, on: boolean): SheetData[] {
  return sheets.map((s) => {
    if (s.id !== id) return s;
    const { enabled: _, ...rest } = s;
    return on ? rest : { ...rest, enabled: false };
  });
}

/** Ids of the blocks on switched-off sheets (they do not run). */
export function offBlocks(p: Pick<PlanData, "sheets" | "blocks">): Set<string> {
  const off = new Set(sheetsOf(p).filter((s) => !sheetOn(s)).map((s) => s.id));
  return new Set(off.size ? p.blocks.filter((b) => off.has(sheetOf(p, b))).map((b) => b.id) : []);
}

/** Controls a sheet tab offers: move only on the shown sheet in edit mode, delete only when that
 * sheet is also empty (a click next to the name of a full sheet must never try to delete it). */
export function sheetTabActions(
  p: Pick<PlanData, "sheets" | "blocks">,
  id: string,
  shown: boolean,
  editable: boolean,
): { move: boolean; remove: boolean } {
  const move = editable && shown && sheetsOf(p).length > 1;
  return { move, remove: move && !p.blocks.some((b) => sheetOf(p, b) === id) };
}

export function newSheetId(p: Pick<PlanData, "sheets">): string {
  const ids = new Set(sheetsOf(p).map((s) => s.id));
  let n = ids.size + 1;
  while (ids.has(String(n))) n++;
  return String(n);
}

/** Wires that would cross sheets if ``ids`` moved to ``target``. */
export function crossingWires(p: PlanData, ids: Set<string>, target: string): WireData[] {
  const sheet = new Map(p.blocks.map((b) => [b.id, ids.has(b.id) ? target : sheetOf(p, b)] as const));
  return p.wires.filter((w) => sheet.get(w.from[0]) !== sheet.get(w.to[0]));
}

/** Plans grouped for the navigator: groups sorted (Allgemein first), plans by name. */
export function planTree(plans: PlanSummary[]): { group: string; plans: PlanSummary[] }[] {
  const groups = new Map<string, PlanSummary[]>();
  for (const p of plans) {
    const g = p.group?.trim() || DEFAULT_GROUP;
    (groups.get(g) ?? groups.set(g, []).get(g)!).push(p);
  }
  const name = (p: PlanSummary) => (p.name || p.id).toLocaleLowerCase();
  return [...groups.entries()]
    .sort(([a], [b]) => (a === DEFAULT_GROUP ? -1 : b === DEFAULT_GROUP ? 1 : a.localeCompare(b)))
    .map(([group, ps]) => ({ group, plans: ps.sort((a, b) => name(a).localeCompare(name(b))) }));
}

/** Replace the sheet list (add, rename, reorder, remove empty). */
export class SetSheets implements Command {
  private prev: SheetData[] | undefined;
  constructor(
    readonly sheets: SheetData[],
    public label = t("Change sheets"),
  ) {}
  do(m: PlanModel): void {
    this.prev = m.plan.sheets && structuredClone(m.plan.sheets);
    m.plan.sheets = structuredClone(this.sheets);
  }
  undo(m: PlanModel): void {
    if (this.prev) m.plan.sheets = this.prev;
    else delete m.plan.sheets;
  }
}

/** Move blocks to another sheet. */
export class MoveToSheet implements Command {
  label = t("Move to other sheet");
  private prev = new Map<string, string | undefined>();
  constructor(
    readonly ids: string[],
    readonly sheet: string,
  ) {}
  do(m: PlanModel): void {
    for (const id of this.ids) {
      const b = m.block(id);
      if (!b) continue;
      this.prev.set(id, b.sheet);
      b.sheet = this.sheet;
    }
  }
  undo(m: PlanModel): void {
    for (const [id, s] of this.prev) {
      const b = m.block(id);
      if (!b) continue;
      if (s === undefined) delete b.sheet;
      else b.sheet = s;
    }
  }
}

/** References of one (possibly unsaved) plan, in the shape the server reports. */
export function planRefs(p: PlanData): RefInfo[] {
  const sheets = sheetsOf(p);
  return p.blocks
    .filter((b) => isRef(b.type))
    .map((b) => {
      const sheet = sheetOf(p, b);
      return {
        name: String(b.params.name ?? ""),
        dir: isRefOut(b.type) ? "out" : "in",
        type: b.type.slice(b.type.lastIndexOf("_") + 1),
        plan_id: p.id,
        plan_name: p.name || p.id,
        group: p.group ?? "",
        sheet,
        sheet_name: sheets.find((s) => s.id === sheet)?.name ?? "",
        block_id: b.id,
      };
    });
}

/** Server refs with the open plan replaced by its current (edited) state. */
export function mergeRefs(server: RefInfo[], p: PlanData): RefInfo[] {
  return [...server.filter((r) => r.plan_id !== p.id), ...planRefs(p)];
}

export interface RefLink {
  /** Short text under the block, e.g. "→ Raum / Jalousie". */
  label: string;
  targets: RefInfo[];
  ok: boolean;
}

/** Where each reference block of plan ``p`` points to (counterpart(s) by name). */
export function refLinks(refs: RefInfo[], p: PlanData): Map<string, RefLink> {
  const out = new Map<string, RefLink>();
  const where = (r: RefInfo) =>
    r.plan_id === p.id ? (r.sheet_name || r.sheet) : `${r.plan_name} / ${r.sheet_name || r.sheet}`;
  for (const r of refs) {
    if (r.plan_id !== p.id) continue;
    const others = refs.filter((x) => x.name === r.name && x.dir !== r.dir && r.name);
    const arrow = r.dir === "out" ? "→" : "←";
    let label: string;
    if (!r.name) label = t("no name");
    else if (!others.length) label = r.dir === "out" ? t("→ (unused)") : t("← no source!");
    else if (others.length === 1) label = `${arrow} ${where(others[0])}`;
    else if (r.dir === "in") label = t("← {n} senders", { n: others.length });
    else label = t("{arrow} {n} targets", { arrow, n: others.length });
    out.set(r.block_id, { label, targets: others, ok: !!others.length || r.dir === "out" });
  }
  return out;
}

/** One counterpart in the jump menu of a reference block with several senders or targets. */
export interface RefMenuEntry {
  /** "plan / sheet / block" */
  label: string;
  plan_id: string;
  sheet: string;
  block_id: string;
  /** the counterpart is in the open plan */
  current: boolean;
}

/**
 * Counterparts of the reference block ``blockId`` of ``p`` for its jump menu: those in the open
 * plan first, then by plan, sheet and block name.
 */
export function refMenu(refs: RefInfo[], p: PlanData, blockId: string): RefMenuEntry[] {
  const link = refLinks(refs, p).get(blockId);
  if (!link) return [];
  const entries = link.targets.map((r) => ({
    label: `${r.plan_name || r.plan_id} / ${r.sheet_name || r.sheet} / ${r.block_id}`,
    plan_id: r.plan_id,
    sheet: r.sheet,
    block_id: r.block_id,
    current: r.plan_id === p.id,
  }));
  const cmp = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
  return entries.sort((a, b) => Number(b.current) - Number(a.current) || cmp(a.label, b.label));
}

/** Rename of a linked page reference input (``plan_id`` may be another plan). */
export interface RefRename {
  plan_id: string;
  block_id: string;
  from: string;
  to: string;
}

/**
 * Reference inputs (in any plan) linked to the reference output ``blockId`` of ``p`` by its
 * current name ``from`` - the candidates to rename along when the output gets a new name.
 */
export function linkedRefInputs(refs: RefInfo[], p: PlanData, blockId: string, from: string): RefInfo[] {
  const b = p.blocks.find((x) => x.id === blockId);
  // a channel has several senders: renaming one of them must not take the receivers along
  if (!b || !isRefOut(b.type) || isChannel(b.type) || !from) return [];
  return mergeRefs(refs, p).filter((r) => r.dir === "in" && r.name === from);
}

/**
 * Rename linked reference inputs: blocks of the open plan directly, other plans are queued in
 * ``m.pendingRefRenames`` and written when the open plan is saved (one undo step with the output).
 */
export class RenameRefs implements Command {
  label = t("Rename reference");
  private before = new Map<string, unknown>();

  constructor(readonly renames: RefRename[]) {}

  do(m: PlanModel): void {
    this.before.clear();
    for (const r of this.renames) {
      if (r.plan_id !== m.plan.id) {
        m.pendingRefRenames.push(r);
        continue;
      }
      const b = m.block(r.block_id);
      if (!b) continue;
      this.before.set(b.id, b.params.name);
      b.params = { ...b.params, name: r.to };
    }
  }

  undo(m: PlanModel): void {
    m.pendingRefRenames = m.pendingRefRenames.filter((p) => !this.renames.includes(p));
    for (const [id, name] of this.before) {
      const b = m.block(id);
      if (!b) continue;
      const params = { ...b.params };
      if (name === undefined) delete params.name;
      else params.name = name as string;
      b.params = params;
    }
  }
}

/** Apply queued renames to another plan's data; returns the number of renamed blocks. */
export function applyRefRenames(p: PlanData, renames: RefRename[]): number {
  let n = 0;
  for (const r of renames) {
    const b = p.blocks.find((x) => x.id === r.block_id && x.params.name === r.from);
    if (!b) continue;
    b.params = { ...b.params, name: r.to };
    n++;
  }
  return n;
}

/** Known reference names (for the name picker): sources first. */
export function refNames(refs: RefInfo[]): string[] {
  const outs = refs.filter((r) => r.dir === "out").map((r) => r.name);
  return [...new Set([...outs, ...refs.map((r) => r.name)])].filter(Boolean).sort((a, b) => a.localeCompare(b));
}
