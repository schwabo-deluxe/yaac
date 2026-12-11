/**
 * The current value of a block input outside online mode: the input is traced back (through jump
 * marks) to the block feeding it; an IN_REAL reads its Home Assistant entity (or attribute) from
 * the HA states. Other sources give no value.
 */

import type { PlanData } from "./types";
import { traceSource } from "./jumps";

export type HaStates = Record<string, { state: string; attributes?: Record<string, unknown> } | undefined>;

export function offlineInput(plan: Pick<PlanData, "blocks" | "wires">, id: string, port: string, states: HaStates): number | undefined {
  const src = traceSource(plan, id, port);
  if (!src || src.block.type !== "IN_REAL" || src.port !== "OUT") return undefined;
  const entity = String(src.block.params.entity_id ?? "").trim();
  const st = entity ? states[entity] : undefined;
  if (!st) return undefined;
  const attr = String(src.block.params.attribute ?? "").trim();
  const raw = attr ? st.attributes?.[attr] : st.state;
  const v = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
  return Number.isFinite(v) ? v : undefined;
}
