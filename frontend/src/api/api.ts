/** Backend interface: real (hass.callWS) and in-memory mock share this contract. */
import type { LoadReport } from "../model/loadbar";
import type { EventBatch, EventEntry } from "../model/eventlog";
import type { LogEntry } from "../model/halog";
import type { HandEntry } from "../model/types";
import type { DeletedPlan, HistoryResult, Revision } from "../model/history";

import type { LiveMessage } from "../model/live";
import type { DemoEvent } from "../model/blind-demo-ctl";
import type { CalList, CalPayload } from "../model/calendar-events";
import type { CentralCandidate, CentralLink } from "../model/central";
import type { SimControl, SimInfo, SimMessage, SimRequest, SimScenarioResult, SimSet, SimSetResult } from "../model/sim";
import type { ReplayRequest, ReplayResult } from "../model/trend";
import type { BlockTypeData, CatalogEntry, PlanData, PlanSummary, RefInfo, SheetData, SnippetData, Value } from "../model/types";
import { previewMsg, type PreviewLevel } from "../model/scene-card";
import { clearLearnedMsg } from "../model/scenes";
import { lang } from "../i18n";
import type { DebugDelta, DebugExport, DebugIndex, DebugPayload, DebugStats, Subject } from "../model/debug";

/** What saving a block type would break: errors per plan and per other type. */
export interface TypeImpact {
  plans: Record<string, string[]>;
  types: Record<string, string[]>;
}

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

/** Write counters of the event log: per plan and per entity, total and last hour. */
export interface WriteCounts {
  plans: Record<string, { total: number; hour: number }>;
  entities: Record<string, { total: number; hour: number }>;
}

/** What Python code blocks may do (integration options) and their limits. */
export interface CodePolicyInfo {
  code: boolean;
  imports: boolean;
  limits: Record<string, number>;
  min: Record<string, number>;
  /** Maxima of the runtime limits; the soft limits (`chars`, `ports`) have none. */
  max: Partial<Record<string, number>>;
}

export interface YaacApi {
  catalog(): Promise<CatalogEntry[]>;
  /** Integration options for Python code blocks and the limits. */
  codePolicy(): Promise<CodePolicyInfo>;
  /** Check the params of a code block (syntax, ports, limits, import rule); errors start with ``line N:``. */
  codeCheck(params: Record<string, Value>): Promise<{ errors: string[] }>;
  listPlans(): Promise<PlanSummary[]>;
  /** Compute load per running plan and in total (``yaac/load``). */
  load(): Promise<LoadReport>;
  /** Page references of all saved plans. */
  refs(): Promise<RefInfo[]>;
  /** Blocks of all plans a central block of ``domain`` can address (``yaac/central/candidates``); ``planId`` / ``blockId``: the central block being edited. */
  centralCandidates(domain: string, planId?: string, blockId?: string): Promise<CentralCandidate[]>;
  /** Central blocks that link a block, by ``plan/block`` (``yaac/central/links``). */
  centralLinks(): Promise<Record<string, CentralLink[]>>;
  /** Events of a calendar entity in a range and what it supports (`yaac/calendar/events`), create, update, delete (`yaac/calendar/*`). */
  calendarEvents(entityId: string, start: string, end: string): Promise<CalList>;
  calendarCreate(entityId: string, event: CalPayload): Promise<void>;
  calendarUpdate(entityId: string, uid: string, event: CalPayload): Promise<void>;
  calendarDelete(entityId: string, uid: string): Promise<void>;
  /** Drop the learned levels of a running LIGHT_SCENE_MGR (``yaac/scene_mgr/clear_learned``). */
  sceneClearLearned(plan: string, block: string, scene?: number, lamp?: string): Promise<void>;
  /** Show a level at a running LAMP block (scene editor preview); null ends it. */
  lampPreview(plan: string, block: string, level: PreviewLevel | null): Promise<void>;
  snippets(): Promise<SnippetData[]>;
  /** Warnings and errors of the HA log (``system_log/list``). */
  systemLog(): Promise<LogEntry[]>;
  /** YAAC event log (newest ``limit`` entries, oldest first) and its write counters. */
  eventLog(limit?: number): Promise<{ entries: EventEntry[]; seq: number; counts: WriteCounts }>;
  /** Event log live tail: first the backlog (``backlog: true``), then batches of new entries. */
  subscribeEvents(cb: (batch: EventBatch) => void, limit?: number): Promise<() => void>;
  /** Empty the event log. */
  clearEvents(): Promise<void>;
  saveSnippet(s: SnippetData): Promise<SnippetData>;
  /** Block types ("My blocks") with their ports and users. */
  types(): Promise<BlockTypeData[]>;
  /** Save a block type (``rev`` of the stored one, none for a new type). A breaking change fails
   * with code ``type_impact`` (``ApiError.impact``) unless ``force``. */
  saveType(t: BlockTypeData, rev: number | null, force?: boolean): Promise<BlockTypeData>;
  /** Dry run of ``saveType``: the plans and types the change would break. */
  typeImpact(t: BlockTypeData): Promise<TypeImpact>;
  /** Delete a block type no plan or type uses. */
  deleteType(id: string): Promise<void>;
  deleteSnippet(id: string): Promise<void>;
  getPlan(id: string): Promise<PlanData>;
  /**
   * Saves with optimistic locking: ``rev`` must match the stored revision (0 for new plans).
   * ``renames`` (old block id -> new id, ``composeRenames``): blocks renamed since the stored version;
   * their retained states and Home Assistant entities move to the new ids (nothing is lost).
   */
  savePlan(plan: PlanData, rev: number, renames?: Record<string, string>): Promise<PlanSummary & { plan: PlanData }>;
  deletePlan(id: string): Promise<void>;
  /** Revision history of a plan: archived versions (newest first, no plan data) and who made the current one. */
  planHistory(id: string): Promise<HistoryResult>;
  /** One archived revision with its plan data. */
  planRevision(id: string, rev: number): Promise<Revision>;
  /**
   * Restore revision ``rev`` as a new revision (undoable). Existing plan: ``currentRev`` must match
   * (conflict otherwise), ``enabled`` defaults to the current plan's. Deleted plan: ``rev`` defaults to
   * its last revision, the plan comes back disabled.
   */
  restorePlan(id: string, rev?: number, currentRev?: number, enabled?: boolean): Promise<PlanSummary & { plan: PlanData }>;
  /** Deleted plans that can be restored (their last revision), newest deletion first. */
  deletedPlans(): Promise<DeletedPlan[]>;
  enablePlan(id: string, enabled: boolean): Promise<PlanSummary>;
  /** Rename or move a saved plan to another group without restarting it (bumps rev). */
  setPlanMeta(id: string, meta: { name?: string; group?: string }): Promise<PlanSummary>;
  /** Replace the sheet list of a saved plan (names, order, on/off) without restarting it (bumps rev). */
  setSheets(id: string, sheets: SheetData[], rev: number): Promise<PlanSummary & { plan: PlanData }>;
  /** Live values of a running plan; resolves to the unsubscribe function. */
  subscribeLive(id: string, cb: (msg: LiveMessage) => void): Promise<() => void>;
  /** Hold an output at ``value``; ``null`` releases it. Resolves to the active forces. */
  force(id: string, block: string, port: string, value: Value): Promise<Record<string, Value>>;
  /** Change the persisted manual mode of an output (only the given fields). Bumps the plan rev. */
  hand(id: string, block: string, port: string, change: HandChange): Promise<{ rev: number; hand: HandEntry | null }>;
  /** Change one block of the saved, running plan; ``live`` = applied without restart. */
  tune(id: string, block: string, patch: BlockTune, rev: number): Promise<{ rev: number; live: boolean }>;
  /** Backtest: run a saved (``plan_id``) or unsaved (``plan``) plan on the recorder history. Writes nothing. */
  replay(req: ReplayRequest): Promise<ReplayResult>;
  /** Interactive simulation in a sandbox (also unsaved plans, never writes to HA); resolves to the unsubscribe
   * function, which also ends the session. The first event carries ``session``. */
  subscribeSim(req: SimRequest, cb: (msg: SimMessage) => void): Promise<() => void>;
  /** Play, pause, step, speed or jump; resolves to the new simulation state. */
  simControl(session: string, ctl: SimControl): Promise<SimInfo>;
  /** Set an input, force/release an output or change parameters in the simulation. */
  simSet(session: string, set: SimSet): Promise<SimSetResult>;
  /** The hand changes of the session so far (plus scripted ones still to come) as scenario entries. */
  simScenario(session: string): Promise<SimScenarioResult>;
  /** Debug mode (``yaac/debug/*``): subjects, 24 h recording of a block or entity, live deltas, export, statistics. */
  debugIndex(): Promise<DebugIndex>;
  debugGet(subject: Subject, start?: number, end?: number, ports?: string[]): Promise<DebugPayload>;
  /** First message is the full payload, then deltas; resolves to the unsubscribe function. */
  subscribeDebug(subject: Subject, cb: (msg: DebugPayload | DebugDelta) => void): Promise<() => void>;
  debugExport(subject: Subject): Promise<DebugExport>;
  debugStats(): Promise<DebugStats>;
  debugClear(subject?: Subject): Promise<void>;
  /** Blinds demo with real covers (``yaac/demo/start``): the live plan stops writing to the covers of the given OUT_REAL
   * blocks of the saved plan, their position and tilt are recorded and set back at the end (stop, closing the page,
   * shutdown, safety timeout). Resolves to the unsubscribe function, which also ends the demo. The first event carries
   * ``demo`` (the id), the last ``ended``. */
  demoStart(req: { plan_id: string; blocks: string[] }, cb: (e: DemoEvent) => void): Promise<() => void>;
  /** A demo position or tilt (%) for a cover of the demo; the server writes at most one change per cover and kind every 5 s. */
  demoWrite(demo: string, entity: string, kind: "position" | "tilt", value: number): Promise<{ status: string; remaining: number; writes: number }>;
  /** End the demo: the covers go back to what they were. */
  demoStop(demo: string): Promise<{ saved: Record<string, { position: number | null; tilt: number | null }> }>;
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly errors: string[] = [],
    /** ``type_impact``: the plans and types a block type change would break. */
    readonly impact?: TypeImpact,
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
      const e = err as { code?: string; message?: string; errors?: string[]; impact?: TypeImpact };
      throw new ApiError(e.code ?? "unknown", e.message ?? String(err), e.errors ?? [], e.impact);
    }
  }

  catalog() {
    return this.ws<CatalogEntry[]>({ type: "yaac/blocks/catalog" });
  }
  codePolicy() {
    return this.ws<CodePolicyInfo>({ type: "yaac/code/policy" });
  }
  codeCheck(params: Record<string, Value>) {
    return this.ws<{ errors: string[] }>({ type: "yaac/code/check", params });
  }
  listPlans() {
    return this.ws<PlanSummary[]>({ type: "yaac/plans/list" });
  }
  load() {
    return this.ws<LoadReport>({ type: "yaac/load" });
  }
  refs() {
    return this.ws<RefInfo[]>({ type: "yaac/refs" });
  }
  centralCandidates(domain: string, planId?: string, blockId?: string) {
    return this.ws<CentralCandidate[]>({ type: "yaac/central/candidates", domain, ...(planId && blockId ? { plan_id: planId, block_id: blockId } : {}) });
  }
  calendarEvents(entityId: string, start: string, end: string) {
    return this.ws<CalList>({ type: "yaac/calendar/events", entity_id: entityId, start, end });
  }
  async calendarCreate(entityId: string, event: CalPayload) {
    await this.ws<null>({ type: "yaac/calendar/create", entity_id: entityId, event });
  }
  async calendarUpdate(entityId: string, uid: string, event: CalPayload) {
    await this.ws<null>({ type: "yaac/calendar/update", entity_id: entityId, uid, event });
  }
  async lampPreview(plan: string, block: string, level: PreviewLevel | null) {
    await this.ws<null>(previewMsg(plan, block, level));
  }
  async sceneClearLearned(plan: string, block: string, scene?: number, lamp?: string) {
    await this.ws<null>(clearLearnedMsg(plan, block, scene, lamp));
  }
  async calendarDelete(entityId: string, uid: string) {
    await this.ws<null>({ type: "yaac/calendar/delete", entity_id: entityId, uid });
  }
  async centralLinks() {
    // blinds and heating centrals (the house mode has its own display)
    const [shading, heating] = await Promise.all(
      ["shading", "heating"].map((domain) => this.ws<Record<string, CentralLink[]>>({ type: "yaac/central/links", domain })),
    );
    const out: Record<string, CentralLink[]> = { ...shading };
    for (const [k, v] of Object.entries(heating)) out[k] = [...(out[k] ?? []), ...v];
    return out;
  }
  systemLog() {
    return this.ws<LogEntry[]>({ type: "system_log/list" });
  }
  eventLog(limit = 500) {
    return this.ws<{ entries: EventEntry[]; seq: number; counts: WriteCounts }>({ type: "yaac/log/get", limit });
  }
  subscribeEvents(cb: (batch: EventBatch) => void, limit = 500) {
    return this.subscribe<EventBatch>(cb, { type: "yaac/log/subscribe", limit });
  }
  async clearEvents() {
    await this.ws<null>({ type: "yaac/log/clear" });
  }
  snippets() {
    return this.ws<SnippetData[]>({ type: "yaac/snippets/list" });
  }
  saveSnippet(s: SnippetData) {
    return this.ws<SnippetData>({ type: "yaac/snippets/save", snippet: s });
  }
  types() {
    return this.ws<BlockTypeData[]>({ type: "yaac/types/list" });
  }
  saveType(t: BlockTypeData, rev: number | null, force = false) {
    return this.ws<BlockTypeData>({ type: "yaac/types/save", block_type: t, rev, force });
  }
  typeImpact(t: BlockTypeData) {
    return this.ws<TypeImpact>({ type: "yaac/types/impact", block_type: t });
  }
  async deleteType(id: string) {
    await this.ws<null>({ type: "yaac/types/delete", type_id: id });
  }
  async deleteSnippet(id: string) {
    await this.ws<null>({ type: "yaac/snippets/delete", snippet_id: id });
  }
  async getPlan(id: string) {
    return (await this.ws<{ plan: PlanData }>({ type: "yaac/plans/get", plan_id: id })).plan;
  }
  savePlan(plan: PlanData, rev: number, renames?: Record<string, string>) {
    const extra = renames && Object.keys(renames).length ? { renames } : {};
    return this.ws<PlanSummary & { plan: PlanData }>({ type: "yaac/plans/save", plan, rev: rev || null, ...extra });
  }
  async deletePlan(id: string) {
    await this.ws({ type: "yaac/plans/delete", plan_id: id });
  }
  planHistory(id: string) {
    return this.ws<HistoryResult>({ type: "yaac/plans/history", plan_id: id });
  }
  planRevision(id: string, rev: number) {
    return this.ws<Revision>({ type: "yaac/plans/revision", plan_id: id, rev });
  }
  restorePlan(id: string, rev?: number, currentRev?: number, enabled?: boolean) {
    const msg: Record<string, unknown> = { type: "yaac/plans/restore", plan_id: id };
    if (rev !== undefined) msg.rev = rev;
    if (currentRev !== undefined) msg.current_rev = currentRev;
    if (enabled !== undefined) msg.enabled = enabled;
    return this.ws<PlanSummary & { plan: PlanData }>(msg);
  }
  deletedPlans() {
    return this.ws<DeletedPlan[]>({ type: "yaac/plans/deleted" });
  }
  enablePlan(id: string, enabled: boolean) {
    return this.ws<PlanSummary>({ type: "yaac/plans/enable", plan_id: id, enabled });
  }
  setPlanMeta(id: string, meta: { name?: string; group?: string }) {
    return this.ws<PlanSummary>({ type: "yaac/plans/meta", plan_id: id, ...meta });
  }
  setSheets(id: string, sheets: SheetData[], rev: number) {
    return this.ws<PlanSummary & { plan: PlanData }>({ type: "yaac/plans/sheets", plan_id: id, sheets, rev });
  }
  subscribeLive(id: string, cb: (msg: LiveMessage) => void) {
    return this.subscribe<LiveMessage>(cb, { type: "yaac/live/subscribe", plan_id: id });
  }
  private async subscribe<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => void> {
    if (!this.hass.connection) throw new ApiError("unsupported", "no websocket connection");
    try {
      const unsub = await this.hass.connection.subscribeMessage<T>(cb, msg);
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
  replay(req: ReplayRequest) {
    return this.ws<ReplayResult>({ type: "yaac/replay", ...req });
  }
  subscribeSim(req: SimRequest, cb: (msg: SimMessage) => void) {
    return this.subscribe<SimMessage>(cb, { type: "yaac/sim/subscribe", ...req });
  }
  simControl(session: string, ctl: SimControl) {
    return this.ws<SimInfo>({ type: "yaac/sim/control", session, ...ctl });
  }
  simSet(session: string, set: SimSet) {
    return this.ws<SimSetResult>({ type: "yaac/sim/set", session, ...set });
  }
  simScenario(session: string) {
    return this.ws<SimScenarioResult>({ type: "yaac/sim/scenario", session });
  }
  debugIndex() {
    return this.ws<DebugIndex>({ type: "yaac/debug/index" });
  }
  debugGet(subject: Subject, start?: number, end?: number, ports?: string[]) {
    return this.ws<DebugPayload>({ type: "yaac/debug/get", subject, lang: lang(), ...(start !== undefined ? { start } : {}), ...(end !== undefined ? { end } : {}), ...(ports ? { ports } : {}) });
  }
  subscribeDebug(subject: Subject, cb: (msg: DebugPayload | DebugDelta) => void) {
    return this.subscribe<DebugPayload | DebugDelta>(cb, { type: "yaac/debug/subscribe", subject, lang: lang() });
  }
  debugExport(subject: Subject) {
    return this.ws<DebugExport>({ type: "yaac/debug/export", subject, lang: lang() });
  }
  debugStats() {
    return this.ws<DebugStats>({ type: "yaac/debug/stats" });
  }
  async debugClear(subject?: Subject) {
    await this.ws<null>({ type: "yaac/debug/clear", ...(subject ? { subject } : {}) });
  }
  demoStart(req: { plan_id: string; blocks: string[] }, cb: (e: DemoEvent) => void) {
    return this.subscribe<DemoEvent>(cb, { type: "yaac/demo/start", ...req });
  }
  demoWrite(demo: string, entity: string, kind: "position" | "tilt", value: number) {
    return this.ws<{ status: string; remaining: number; writes: number }>({ type: "yaac/demo/write", demo, entity_id: entity, kind, value });
  }
  demoStop(demo: string) {
    return this.ws<{ saved: Record<string, { position: number | null; tilt: number | null }> }>({ type: "yaac/demo/stop", demo });
  }
}
