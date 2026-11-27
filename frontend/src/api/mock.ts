/** In-memory backend with the same semantics as engine/manager.py (rev check, new plans disabled). */

import type { CatalogEntry, PlanData, PlanSummary } from "../model/types";
import { ApiError, type YaacApi } from "./api";
import catalogJson from "./catalog.json";

export const CATALOG = catalogJson as unknown as CatalogEntry[];

export class MockApi implements YaacApi {
  plans = new Map<string, PlanData>();

  constructor(
    plans: PlanData[] = [],
    private entries: CatalogEntry[] = CATALOG,
  ) {
    for (const p of plans) this.plans.set(p.id, structuredClone(p));
  }

  private summary(p: PlanData): PlanSummary {
    return { id: p.id, name: p.name, enabled: p.enabled, rev: p.rev, status: p.enabled ? "running" : "stopped", error: null, warnings: [] };
  }

  private find(id: string): PlanData {
    const p = this.plans.get(id);
    if (!p) throw new ApiError("not_found", `unknown plan ${id}`);
    return p;
  }

  async catalog() {
    return structuredClone(this.entries);
  }

  async listPlans() {
    return [...this.plans.values()].map((p) => this.summary(p));
  }

  async getPlan(id: string) {
    return structuredClone(this.find(id));
  }

  async savePlan(plan: PlanData, rev: number) {
    const types = new Set(this.entries.map((e) => e.type));
    const errors = plan.blocks.filter((b) => !types.has(b.type)).map((b) => `${b.id}: unknown type ${b.type}`);
    if (errors.length) throw new ApiError("invalid_plan", "invalid plan", errors);
    const old = this.plans.get(plan.id);
    const stored = structuredClone(plan);
    if (old) {
      if (rev !== old.rev) throw new ApiError("conflict", `plan ${plan.id} was changed elsewhere`);
      stored.rev = rev + 1;
    } else {
      stored.rev = 1;
      stored.enabled = false;
    }
    this.plans.set(plan.id, stored);
    return { ...this.summary(stored), plan: structuredClone(stored) };
  }

  async deletePlan(id: string) {
    this.find(id);
    this.plans.delete(id);
  }

  async enablePlan(id: string, enabled: boolean) {
    const p = this.find(id);
    p.enabled = enabled;
    return this.summary(p);
  }
}
