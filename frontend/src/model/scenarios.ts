/** Simulation scenarios (``plan.sim.scenarios``): named lists of hand changes that a simulation
 * or backtest applies at their time after the start. A running simulation can be saved as one. */

import { t } from "../i18n";
import type { Command, PlanModel } from "./plan-model";
import { formatElapsed } from "./sim";
import type { PlanData, Scenario, ScenarioEntry, SimSettings } from "./types";

/** Most scenarios per plan (as checked by the server). */
export const MAX_SCENARIOS = 50;

/** The scenarios of the plan (none when missing or malformed). */
export function planScenarios(plan: PlanData): Scenario[] {
  const raw = plan.sim?.scenarios;
  return Array.isArray(raw) ? raw.filter((s) => s && typeof s.name === "string") : [];
}

/** ``list`` with the scenario ``name`` set to ``overrides`` (an existing one is replaced in place). */
export function withScenario(list: Scenario[], name: string, overrides: ScenarioEntry[]): Scenario[] {
  const next = { name, overrides: structuredClone(overrides) };
  const i = list.findIndex((s) => s.name === name);
  return i < 0 ? [...list, next] : list.map((s, k) => (k === i ? next : s));
}

/** ``list`` without the scenario ``name``. */
export function withoutScenario(list: Scenario[], name: string): Scenario[] {
  return list.filter((s) => s.name !== name);
}

/** A free name "Scenario n". */
export function nextScenarioName(list: Scenario[]): string {
  const taken = new Set(list.map((s) => s.name));
  let n = list.length + 1;
  while (taken.has(t("Scenario {n}", { n }))) n++;
  return t("Scenario {n}", { n });
}

/** Why ``name`` cannot be used for a new scenario ("" = fine; an existing name is replaced). */
export function scenarioNameError(list: Scenario[], name: string): string {
  if (!name.trim()) return t("Enter a name");
  if (!list.some((s) => s.name === name) && list.length >= MAX_SCENARIOS) return t("At most {n} scenarios per plan", { n: MAX_SCENARIOS });
  return "";
}

/** Short description, e.g. "3 changes within +1 h 05 min". */
export function scenarioSummary(s: Scenario): string {
  const n = s.overrides.length;
  if (!n) return t("No changes");
  const last = Math.max(...s.overrides.map((o) => Number(o.dt) || 0));
  return t("{n} changes within +{time}", { n, time: formatElapsed(last) });
}

/** One line per change, e.g. "+5 s  input b = true". */
export function scenarioLines(s: Scenario): string[] {
  return s.overrides.map((o) => `+${formatElapsed(o.dt)}  ${KIND_TEXT[o.kind] ? t(KIND_TEXT[o.kind]) : o.kind} ${o.key}${o.kind === "release" ? "" : ` = ${JSON.stringify(o.value)}`}`);
}

const KIND_TEXT: Record<string, string> = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer",
};

/** The chosen scenario if the plan still has it ("" = none). */
export function scenarioIn(plan: PlanData, name: string): string {
  return name && planScenarios(plan).some((s) => s.name === name) ? name : "";
}

/** Replace the plan's scenarios (undoable; empty = no ``scenarios`` entry, no ``sim`` entry when nothing is left). */
export class SetScenarios implements Command {
  label = t("Scenarios");
  private before: SimSettings | undefined;

  constructor(readonly scenarios: Scenario[]) {}

  do(m: PlanModel): void {
    this.before = m.plan.sim === undefined ? undefined : structuredClone(m.plan.sim);
    const rest = { ...(m.plan.sim ?? {}) };
    delete rest.scenarios;
    const next: SimSettings = this.scenarios.length ? { ...rest, scenarios: structuredClone(this.scenarios) } : rest;
    if (Object.keys(next).length) m.plan.sim = next;
    else delete m.plan.sim;
  }

  undo(m: PlanModel): void {
    if (this.before === undefined) delete m.plan.sim;
    else m.plan.sim = structuredClone(this.before);
  }
}
