/** Backend interface: real (hass.callWS) and in-memory mock share this contract. */
import type { LogEntry } from "../model/halog";
import type { HandEntry } from "../model/types";

import type { LiveMessage } from "../model/live";
import type { CatalogEntry, PlanData, PlanSummary, RefInfo, SnippetData, Value } from "../model/types";

export interface HandChange {
  on?: boolean;
  value?: boolean | number;
  ha?: boolean;
}

export interface BlockTune {
  params: Record<string, unknown>;
  comment: string;
  expose: Record<string, unknown>;
  hand: Record<string, unknown>;
  retain?: boolean;
}

export interface YaacApi {
  catalog(): Promise<CatalogEntry[]>;
  listPlans(): Promise<PlanSummary[]>;
  /** Page references of all saved plans. */
  refs(): Promise<RefInfo[]>;
  snippets(): Promise<SnippetData[]>;
  /** Warnings and errors of the HA log (``system_log/list``). */
  systemLog(): Promise<LogEntry[]>;
  saveSnippet(s: SnippetData): Promise<SnippetData>;
  deleteSnippet(id: string): Promise<void>;
  getPlan(id: string): Promise<PlanData>;
  /** Saves with optimistic locking: ``rev`` must match the stored revision (0 for new plans). */
  savePlan(plan: PlanData, rev: number): Promise<PlanSummary & { plan: PlanData }>;
  deletePlan(id: string): Promise<void>;
  enablePlan(id: string, enabled: boolean): Promise<PlanSummary>;
  /** Rename or move a saved plan to another group without restarting it (bumps rev). */
  setPlanMeta(id: string, meta: { name?: string; group?: string }): Promise<PlanSummary>;
  /** Live values of a running plan; resolves to the unsubscribe function. */
  subscribeLive(id: string, cb: (msg: LiveMessage) => void): Promise<() => void>;
  /** Hold an output at ``value``; ``null`` releases it. Resolves to the active forces. */
  force(id: string, block: string, port: string, value: Value): Promise<Record<string, Value>>;
  /** Change the persisted manual mode of an output (only the given fields). Bumps the plan rev. */
  hand(id: string, block: string, port: string, change: HandChange): Promise<{ rev: number; hand: HandEntry | null }>;
  /** Change one block of the saved, running plan; ``live`` = applied without restart. */
  tune(id: string, block: string, patch: BlockTune, rev: number): Promise<{ rev: number; live: boolean }>;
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
  connection?: {
    subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void> | void>;
  };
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
  refs() {
    return this.ws<RefInfo[]>({ type: "yaac/refs" });
  }
  systemLog() {
    return this.ws<LogEntry[]>({ type: "system_log/list" });
  }
  snippets() {
    return this.ws<SnippetData[]>({ type: "yaac/snippets/list" });
  }
  saveSnippet(s: SnippetData) {
    return this.ws<SnippetData>({ type: "yaac/snippets/save", snippet: s });
  }
  async deleteSnippet(id: string) {
    await this.ws<null>({ type: "yaac/snippets/delete", snippet_id: id });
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
  setPlanMeta(id: string, meta: { name?: string; group?: string }) {
    return this.ws<PlanSummary>({ type: "yaac/plans/meta", plan_id: id, ...meta });
  }
  async subscribeLive(id: string, cb: (msg: LiveMessage) => void) {
    if (!this.hass.connection) throw new ApiError("unsupported", "Keine Websocket-Verbindung");
    try {
      const unsub = await this.hass.connection.subscribeMessage<LiveMessage>(cb, { type: "yaac/live/subscribe", plan_id: id });
      return () => void Promise.resolve(unsub()).catch(() => undefined);
    } catch (err) {
      const e = err as { code?: string; message?: string };
      throw new ApiError(e.code ?? "unknown", e.message ?? String(err));
    }
  }
  force(id: string, block: string, port: string, value: Value) {
    return this.ws<Record<string, Value>>({ type: "yaac/force", plan_id: id, block_id: block, port, value });
  }
  tune(id: string, block: string, patch: BlockTune, rev: number) {
    return this.ws<{ rev: number; live: boolean }>({ type: "yaac/tune", plan_id: id, block_id: block, rev, ...patch });
  }
  hand(id: string, block: string, port: string, change: HandChange) {
    return this.ws<{ rev: number; hand: HandEntry | null }>({ type: "yaac/hand", plan_id: id, block_id: block, port, ...change });
  }
}
