/** Backend interface: real (hass.callWS) and in-memory mock share this contract. */

import type { CatalogEntry, PlanData, PlanSummary } from "../model/types";

export interface YaacApi {
  catalog(): Promise<CatalogEntry[]>;
  listPlans(): Promise<PlanSummary[]>;
  getPlan(id: string): Promise<PlanData>;
  /** Saves with optimistic locking: ``rev`` must match the stored revision (0 for new plans). */
  savePlan(plan: PlanData, rev: number): Promise<PlanSummary & { plan: PlanData }>;
  deletePlan(id: string): Promise<void>;
  enablePlan(id: string, enabled: boolean): Promise<PlanSummary>;
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly errors: string[] = [],
  ) {
    super(message);
  }
}

interface Hass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}

export class HassApi implements YaacApi {
  constructor(private hass: Hass) {}

  private async ws<T>(msg: Record<string, unknown>): Promise<T> {
    try {
      return await this.hass.callWS<T>(msg);
    } catch (err) {
      const e = err as { code?: string; message?: string; errors?: string[] };
      throw new ApiError(e.code ?? "unknown", e.message ?? String(err), e.errors ?? []);
    }
  }

  catalog() {
    return this.ws<CatalogEntry[]>({ type: "yaac/blocks/catalog" });
  }
  listPlans() {
    return this.ws<PlanSummary[]>({ type: "yaac/plans/list" });
  }
  async getPlan(id: string) {
    return (await this.ws<{ plan: PlanData }>({ type: "yaac/plans/get", plan_id: id })).plan;
  }
  savePlan(plan: PlanData, rev: number) {
    return this.ws<PlanSummary & { plan: PlanData }>({ type: "yaac/plans/save", plan, rev: rev || null });
  }
  async deletePlan(id: string) {
    await this.ws({ type: "yaac/plans/delete", plan_id: id });
  }
  enablePlan(id: string, enabled: boolean) {
    return this.ws<PlanSummary>({ type: "yaac/plans/enable", plan_id: id, enabled });
  }
}
