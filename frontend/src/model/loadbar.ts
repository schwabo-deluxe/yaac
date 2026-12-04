/** Compute load shown at the right end of the sheet tab bar (``yaac/load``). */

import { t } from "../i18n";
import type { PlanLoad } from "./live";

/** Result of ``yaac/load``: per running plan and total (shares are % of one CPU core). */
export interface LoadReport {
  plans: Record<string, PlanLoad>;
  total: { runs_per_min: number; ms_per_min: number; cpu_pct: number };
}

export type LoadLevel = "ok" | "warn" | "alarm";

export const LOAD_WARN_PCT = 5;
export const LOAD_ALARM_PCT = 20;
export const LOAD_POLL_MS = 10000;

/** Number without unit, e.g. "0.102", "2.3", "<0.01". */
export function formatPct(p: number): string {
  return p >= 1 ? p.toFixed(1) : p >= 0.01 ? p.toFixed(3) : p > 0 ? "<0.01" : "0";
}

export function loadLevel(totalPct: number): LoadLevel {
  return totalPct >= LOAD_ALARM_PCT ? "alarm" : totalPct >= LOAD_WARN_PCT ? "warn" : "ok";
}

export interface LoadBarModel {
  /** Plan share text, "–" when the plan does not run; null = plan part hidden. */
  plan: string | null;
  total: string;
  level: LoadLevel;
}

/** Content of the bar: ``planId`` null or ``showPlan`` false hides the plan part; ``live`` is fresher than the poll. */
export function loadBarModel(report: LoadReport | null, planId: string | null, showPlan: boolean, live?: PlanLoad | null): LoadBarModel | null {
  if (!report) return null;
  let plan: string | null = null;
  if (showPlan && planId) {
    const l = live ?? report.plans[planId];
    plan = l ? formatPct(l.cpu_pct) : "–";
  }
  return { plan, total: formatPct(report.total.cpu_pct), level: loadLevel(report.total.cpu_pct) };
}

function details(title: string, runs: number, ms: number, pct: number, avg?: number, max?: number): string[] {
  const out = [title, t("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs, ms, pct: formatPct(pct) })];
  if (avg !== undefined && max !== undefined) out.push(t("Avg {avg} ms, max {max} ms per run", { avg, max }));
  return out;
}

/** Tooltip with the figures of the plan (when shown and running) and of all plans. */
export function loadBarTooltip(report: LoadReport, planId: string | null, showPlan: boolean, live?: PlanLoad | null): string {
  const lines: string[] = [t("Compute load, last minute")];
  if (showPlan && planId) {
    const l = live ?? report.plans[planId];
    if (l) lines.push("", ...details(t("This plan"), l.runs_per_min, l.ms_per_min, l.cpu_pct, l.avg_ms, l.max_ms));
    else lines.push("", t("This plan"), t("Not running"));
  }
  const g = report.total;
  lines.push("", ...details(t("All plans"), g.runs_per_min, g.ms_per_min, g.cpu_pct));
  return lines.join("\n");
}

/** Poll state: runs ``fetch`` every ``LOAD_POLL_MS`` while started, never two requests at once. */
export class LoadPoller {
  report: LoadReport | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private busy = false;
  private gen = 0;

  constructor(
    private fetch: () => Promise<LoadReport>,
    private onChange: () => void,
    private every = LOAD_POLL_MS,
  ) {}

  get running(): boolean {
    return this.timer !== null;
  }

  start(): void {
    if (this.timer) return;
    void this.tick();
    this.timer = setInterval(() => void this.tick(), this.every);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.gen++;
  }

  async tick(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const gen = this.gen;
    try {
      const r = await this.fetch();
      if (gen === this.gen) {
        this.report = r;
        this.onChange();
      }
    } catch {
      // keep the last value (no admin rights, connection lost)
    } finally {
      this.busy = false;
    }
  }
}
