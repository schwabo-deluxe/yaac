/** What the run view says about one block: current input and output values and the reason (WHY or error text). Pure. */

import { entryOf } from "./code-block";
import { inputsOf, portLabel } from "./geometry";
import { formatLive, type LiveState } from "./live";
import type { PlanModel } from "./plan-model";
import type { PortType, Value } from "./types";

export interface LiveRow {
  /** Port name as in the plan. */
  port: string;
  label: string;
  /** Formatted value, "?" while unknown. */
  text: string;
  dir: "in" | "out";
}

export interface BlockLiveInfo {
  inputs: LiveRow[];
  outputs: LiveRow[];
  /** Reason text: the WHY output or the error text of the block; null when there is none. */
  why: string | null;
  /** Error text of the block (the same text can also be the reason). */
  error: string | null;
}

const show = (v: Value | undefined, type: PortType | undefined): string => formatLive(v, type);

export function blockLiveInfo(model: PlanModel, id: string, live: LiveState): BlockLiveInfo | null {
  const b = model.block(id);
  const entry = b && entryOf(model.catalog, b);
  if (!b || !entry) return null;
  const inputs: LiveRow[] = [];
  const types = inputsOf(entry, b.params);
  const plan = model.plan;
  for (const [port, type] of Object.entries(types)) {
    const w = plan.wires.find((x) => x.to[0] === id && x.to[1] === port);
    let v: Value | undefined;
    if (w) v = live.value(w.from[0], w.from[1]);
    else if (port in b.params) v = b.params[port] as Value;
    else if (port in (entry.input_defaults ?? {})) v = entry.input_defaults[port];
    else continue; // nothing wired and no constant: nothing to show
    inputs.push({ port, label: portLabel(entry, port), text: show(v, type), dir: "in" });
  }
  const outputs: LiveRow[] = [];
  let why: string | null = null;
  for (const [port, type] of Object.entries(entry.outputs)) {
    const v = live.value(id, port);
    if (port === "WHY" && typeof v === "string" && v.trim()) {
      why = v.trim();
      continue; // the reason gets its own line
    }
    outputs.push({ port, label: portLabel(entry, port), text: show(v, type), dir: "out" });
  }
  const error = live.errors.get(id)?.trim() || null;
  if (!why && error) why = error;
  const cut = (s: string | null) => (s && s.length > 160 ? `${s.slice(0, 159)}…` : s);
  return { inputs, outputs, why: cut(why), error: cut(error) };
}
