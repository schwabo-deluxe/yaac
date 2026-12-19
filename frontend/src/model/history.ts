/** Plan revision history (``yaac/plans/history``): types and the change summary of a revision vs. the current plan. Pure, no rendering. */

import { t } from "../i18n";
import type { BlockData, PlanData, WireData } from "./types";

/** Who made a version and when (``ts``/``user`` null: before the history existed). */
export interface VersionHead {
  rev: number;
  ts: number | null;
  user: string | null;
  user_id?: string | null;
  /** How the version was made: save, tune, hand, meta, restore. */
  kind: string | null;
  note?: string;
  /** Restored from this rev. */
  restored_from?: number;
}

/** An archived revision (without plan data). */
export interface RevisionInfo extends VersionHead {
  /** When it was replaced (or the plan deleted) and by whom. */
  archived: number;
  by: string | null;
  by_id?: string | null;
  /** What replaced it: save, tune, hand, meta, restore, delete. */
  change: string;
  summary: { blocks: number; wires: number; sheets: number };
  /** Size of the plan JSON (bytes). */
  size: number;
}

export interface HistoryResult {
  revisions: RevisionInfo[];
  current: VersionHead | null;
}

export interface Revision extends RevisionInfo {
  plan: PlanData;
}

/** A deleted plan that can be restored: its last revision. */
export interface DeletedPlan extends RevisionInfo {
  id: string;
  name: string;
  group: string;
  /** Number of stored revisions. */
  revisions: number;
}

export interface PlanChanges {
  blocksAdded: string[];
  blocksRemoved: string[];
  /** Params, type, comment, inputs ... changed (not only the position). */
  blocksChanged: string[];
  /** Only the position or the sheet changed. */
  blocksMoved: string[];
  wiresAdded: number;
  wiresRemoved: number;
  /** Wires that only got another route. */
  wiresRerouted: number;
  /** Plan fields that differ: name, group, mode, cycle_ms, sheets. */
  settings: string[];
  /** Only positions and wire routes differ. */
  layoutOnly: boolean;
  same: boolean;
}

/** JSON with sorted keys, so equal values give equal text. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v as object)
      .filter((k) => (v as Record<string, unknown>)[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  return JSON.stringify(v);
}

const LAYOUT_BLOCK = new Set(["x", "y", "sheet"]);
const SETTINGS = ["name", "group", "mode", "cycle_ms", "sheets"] as const;

function without(o: object, skip: Set<string>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(o).filter(([k]) => !skip.has(k)));
}

const wireKey = (w: WireData) => `${w.from[0]}.${w.from[1]}>${w.to[0]}.${w.to[1]}${w.delay ? "~" : ""}`;

/** What differs from plan ``from`` (e.g. a revision) to plan ``to`` (e.g. the current plan). */
export function planChanges(from: PlanData, to: PlanData): PlanChanges {
  const a = new Map<string, BlockData>(from.blocks.map((b) => [b.id, b]));
  const b = new Map<string, BlockData>(to.blocks.map((x) => [x.id, x]));
  const blocksAdded = [...b.keys()].filter((id) => !a.has(id));
  const blocksRemoved = [...a.keys()].filter((id) => !b.has(id));
  const blocksChanged: string[] = [];
  const blocksMoved: string[] = [];
  for (const [id, old] of a) {
    const cur = b.get(id);
    if (!cur) continue;
    if (stable(without(old, LAYOUT_BLOCK)) !== stable(without(cur, LAYOUT_BLOCK))) blocksChanged.push(id);
    else if (stable(old) !== stable(cur)) blocksMoved.push(id);
  }
  const wa = new Map(from.wires.map((w) => [wireKey(w), w]));
  const wb = new Map(to.wires.map((w) => [wireKey(w), w]));
  const wiresAdded = [...wb.keys()].filter((k) => !wa.has(k)).length;
  const wiresRemoved = [...wa.keys()].filter((k) => !wb.has(k)).length;
  const wiresRerouted = [...wa].filter(([k, w]) => wb.has(k) && stable(w) !== stable(wb.get(k))).length;
  const settings = SETTINGS.filter((k) => stable(from[k] ?? (k === "group" ? "" : null)) !== stable(to[k] ?? (k === "group" ? "" : null)));
  const content = blocksAdded.length + blocksRemoved.length + blocksChanged.length + wiresAdded + wiresRemoved + settings.length;
  const layout = blocksMoved.length + wiresRerouted;
  return {
    blocksAdded, blocksRemoved, blocksChanged, blocksMoved, wiresAdded, wiresRemoved, wiresRerouted, settings,
    layoutOnly: !content && layout > 0,
    same: !content && !layout,
  };
}

/** Short text of ``planChanges`` (current language), e.g. "Blocks: +2 −1, 3 changed · Wires: +1". */
export function changeText(c: PlanChanges): string {
  if (c.same) return t("No differences");
  if (c.layoutOnly) return t("Only the layout differs");
  const parts: string[] = [];
  const blocks = [
    c.blocksAdded.length ? `+${c.blocksAdded.length}` : "",
    c.blocksRemoved.length ? `−${c.blocksRemoved.length}` : "",
    c.blocksChanged.length ? t("{n} changed", { n: c.blocksChanged.length }) : "",
  ].filter(Boolean);
  if (blocks.length) parts.push(`${t("Blocks")}: ${blocks.join(" ")}`);
  const wires = [c.wiresAdded ? `+${c.wiresAdded}` : "", c.wiresRemoved ? `−${c.wiresRemoved}` : ""].filter(Boolean);
  if (wires.length) parts.push(`${t("Wires")}: ${wires.join(" ")}`);
  if (c.settings.length) parts.push(t("Plan settings"));
  if (c.blocksMoved.length || c.wiresRerouted) parts.push(t("layout"));
  return parts.join(" · ");
}

const blocksText = (n: number): string => (n === 1 ? t("1 block") : t("{n} blocks", { n }));
const wiresText = (n: number): string => (n === 1 ? t("1 wire") : t("{n} wires", { n }));

/** The changes as a plain sentence part ("1 block and 1 wire added"); the panel puts "Since then" before it. */
export function changeSentence(c: PlanChanges): string {
  if (c.same) return t("No differences");
  if (c.layoutOnly) return t("Only the layout differs");
  const join = (a: string[]) => (a.length === 2 ? t("{a} and {b}", { a: a[0], b: a[1] }) : a.join(", "));
  const parts: string[] = [];
  const added = [
    c.blocksAdded.length ? blocksText(c.blocksAdded.length) : "",
    c.wiresAdded ? wiresText(c.wiresAdded) : "",
  ].filter(Boolean);
  if (added.length) parts.push(`${join(added)} ${t("added")}`);
  const removed = [
    c.blocksRemoved.length ? blocksText(c.blocksRemoved.length) : "",
    c.wiresRemoved ? wiresText(c.wiresRemoved) : "",
  ].filter(Boolean);
  if (removed.length) parts.push(`${join(removed)} ${t("removed")}`);
  if (c.blocksChanged.length) parts.push(`${blocksText(c.blocksChanged.length)} ${t("changed")}`);
  if (c.settings.length) parts.push(t("Plan settings"));
  if (c.blocksMoved.length || c.wiresRerouted) parts.push(t("layout"));
  return parts.join(", ");
}

/** Time column of a version without a stored time: the first version says so instead of a dash. */
export function unknownTime(rev: number): string {
  return rev === 1 ? t("first version") : "—";
}

/** Text of how a version was made or replaced. */
export function kindLabel(kind: string | null | undefined): string {
  switch (kind) {
    case "save":
      return t("Saved");
    case "tune":
      return t("Changed online");
    case "hand":
      return t("Manual mode");
    case "meta":
      return t("Renamed or moved");
    case "sheet":
      return t("Sheet switched on/off");
    case "restore":
      return t("Restored");
    case "delete":
      return t("Deleted");
    default:
      return "";
  }
}

/** Size in B / kB / MB. */
export function formatSize(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(bytes < 10_000 ? 1 : 0)} kB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
