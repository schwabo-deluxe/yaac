/** Home Assistant log entries (system_log) that concern the entities of a plan. Pure, no rendering. */

import type { BlockData } from "./types";

/** One entry of HA's ``system_log/list`` (times in seconds since epoch). */
export interface LogEntry {
  name: string;
  message: string[];
  level: string;
  source?: [string, number];
  timestamp: number;
  first_occurred?: number;
  count?: number;
  exception?: string;
}

export interface PlanLogHit {
  entry: LogEntry;
  /** Plan entities named in the entry. */
  entities: string[];
  /** Blocks using those entities. */
  blocks: string[];
}

/** entity_id -> ids of the blocks that read or write it. */
export function planEntities(blocks: BlockData[]): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const b of blocks) {
    const id = String(b.params?.entity_id ?? "").trim();
    if (!id.includes(".")) continue;
    (map.get(id) ?? map.set(id, []).get(id)!).push(b.id);
  }
  return map;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Full text of an entry (messages and exception), used for matching. */
export function entryText(e: LogEntry): string {
  return [...(e.message ?? []), e.exception ?? ""].join("\n");
}

/**
 * Entries mentioning at least one plan entity as a whole id (``climate.wz`` does not match
 * ``climate.wz_2``), newest first.
 */
export function planLog(entries: LogEntry[], blocks: BlockData[]): PlanLogHit[] {
  const ents = planEntities(blocks);
  if (!ents.size) return [];
  const pats = [...ents.keys()].map((id) => [id, new RegExp(`(?<![\\w.])${esc(id)}(?![\\w])`)] as const);
  const hits: PlanLogHit[] = [];
  for (const entry of entries) {
    const text = entryText(entry);
    const entities = pats.filter(([, re]) => re.test(text)).map(([id]) => id);
    if (entities.length) hits.push({ entry, entities, blocks: [...new Set(entities.flatMap((id) => ents.get(id)!))] });
  }
  return hits.sort((a, b) => b.entry.timestamp - a.entry.timestamp);
}

/** Number of hits newer than ``seen`` (timestamp of the newest entry already looked at). */
export function unseenCount(hits: PlanLogHit[], seen: number): number {
  return hits.filter((h) => h.entry.timestamp > seen).length;
}

/** Most severe level among the hits ("ERROR" before "WARNING" …), or "" if none. */
export function worstLevel(hits: PlanLogHit[]): string {
  const order = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let best = "";
  for (const h of hits) {
    const l = h.entry.level.toUpperCase();
    if (!best || order.indexOf(l) < order.indexOf(best)) best = l;
  }
  return best;
}
