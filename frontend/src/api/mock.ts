/// <reference types="vite/client" />
import type { CalList, CalPayload } from "../model/calendar-events";
import type { CentralCandidate, CentralLink } from "../model/central";
import type { LoadReport } from "../model/loadbar";
import type { EventBatch, EventEntry } from "../model/eventlog";
import type { LogEntry } from "../model/halog";
import type { SnippetData } from "../model/types";
import type { DeletedPlan, Revision, RevisionInfo, VersionHead } from "../model/history";
import { planRefs } from "../model/sheets";
/** In-memory backend with the same semantics as engine/manager.py (rev check, new plans disabled). */

import type { BlockTune, HandChange } from "./api";
import type { HandEntry } from "../model/types";
import type { LiveMessage } from "../model/live";
import { OUT_TYPES, type Point, type ReplayRequest, type ReplayResult } from "../model/trend";
import { DEMO_SPEEDS, clearSky, cutoffTilt, profileAngle, SLAT_DEFAULTS, FALLBACK_SITE } from "../model/blind-demo";
import { sunPosition } from "../model/facade";
import type { DemoEvent } from "../model/blind-demo-ctl";
import { isSimInput, jumpTarget, SIM_SPEEDS, type SimControl, type SimInfo, type SimMessage, type SimRequest, type SimScenarioResult, type SimSet } from "../model/sim";
import type { BlockTypeData, CatalogEntry, PlanData, PlanSummary, ScenarioEntry, SheetData, SignalSpec, Value } from "../model/types";
import { signalValue } from "../model/signals";
import { instanceType, isInstance, typeEntry, typePorts, USER_PREFIX } from "../model/block-types";
import { ApiError, type CodePolicyInfo, type TypeImpact, type YaacApi } from "./api";
import { optionalEntry } from "../model/code-block";
import catalogJson from "./catalog.json";
import { buildIndex, buildWorld, debugDelta, debugPayload } from "./debug-mock";
import type { DebugDelta, DebugExport, DebugIndex, DebugPayload, DebugStats, Subject } from "../model/debug";

/** Shipped templates, read like the backend does (``builtin_<file stem>``). */
const snippetFiles = import.meta.glob("../../../custom_components/yaac/snippets/*.json", { eager: true, import: "default" });
export const BUILTIN_SNIPPETS: SnippetData[] = Object.entries(snippetFiles)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, data]) => ({
    ...(data as Omit<SnippetData, "id">),
    id: `builtin_${path.split("/").pop()!.replace(/\.json$/, "")}`,
    builtin: true,
  }));

export const CATALOG = catalogJson as unknown as CatalogEntry[];

export class MockApi implements YaacApi {
  plans = new Map<string, PlanData>();
  /** Revision history like engine/history.py (archived versions oldest first; no coalescing or limits). */
  revisions = new Map<string, Revision[]>();
  heads = new Map<string, VersionHead>();
  /** Forces per plan (``"block.port"`` -> value), not persisted like in the engine. */
  forces = new Map<string, Map<string, Value>>();
  /** Live update interval in ms (tests use 0 = only the initial snapshot). */
  liveInterval = 250;
  /** Simulated time source for live values. */
  now = () => Date.now() / 1000;
  /** Running simulation sessions (``yaac/sim/*``). */
  sims = new Map<string, MockSim>();
  private simSeq = 0;

  constructor(
    plans: PlanData[] = [],
    private entries: CatalogEntry[] = CATALOG,
  ) {
    for (const p of plans) this.plans.set(p.id, structuredClone(p));
  }

  private summary(p: PlanData): PlanSummary {
    const writes = this.events.filter((e) => e.kind === "write" && e.plan === p.id);
    const hour = writes.filter((e) => e.ts > this.now() - 3600).length;
    return {
      id: p.id, name: p.name, group: p.group, sheets: p.sheets, enabled: p.enabled, rev: p.rev,
      status: p.enabled ? "running" : "stopped", error: null, warnings: [], writes: { total: writes.length, hour },
    };
  }

  private find(id: string): PlanData {
    const p = this.plans.get(id);
    if (!p) throw new ApiError("not_found", `unknown plan ${id}`);
    return p;
  }

  /** Integration options for code blocks (the dev UI allows code, not imports). */
  policy = { code: true, imports: false };

  async codePolicy(): Promise<CodePolicyInfo> {
    const info = this.entries.find((e) => e.code)?.code;
    return { ...this.policy, limits: { ...info?.limits }, min: { ...info?.min }, max: { ...info?.max } };
  }

  /** Rough stand-in for the server check: unbalanced brackets and the import rule. */
  async codeCheck(params: Record<string, Value>) {
    const code = String(params.code ?? "");
    const errors: string[] = [];
    const NL = String.fromCharCode(10);
    let depth = 0;
    code.split(NL).forEach((line, i) => {
      if (!this.policy.imports && /^\s*(import|from)\s/.test(line)) errors.push(`line ${i + 1}: import is not allowed (needs the import option)`);
      for (const ch of line.replace(/#.*$/, "")) depth += "([{".includes(ch) ? 1 : ")]}".includes(ch) ? -1 : 0;
      if (depth < 0) {
        errors.push(`line ${i + 1}: unmatched bracket`);
        depth = 0;
      }
    });
    if (depth > 0) errors.push(`line ${code.split(NL).length}: '(' was never closed`);
    return { errors };
  }

  async catalog() {
    return structuredClone(this.entries);
  }

  /** Block types by id (no impact check: every save is compatible). */
  blockTypes = new Map<string, BlockTypeData>();

  private entryOf(type: string | undefined): CatalogEntry | undefined {
    const t = type?.startsWith("USER:") ? this.blockTypes.get(type.slice(5)) : undefined;
    return t ? typeEntry(t) : this.entries.find((e) => e.type === type);
  }

  private typeUsers(id: string): { plans: string[]; types: string[] } {
    const uses = (blocks: { type: string }[]) => blocks.some((b) => b.type === instanceType(id));
    return {
      plans: [...this.plans.values()].filter((p) => uses(p.blocks)).map((p) => p.id),
      types: [...this.blockTypes.values()].filter((t) => uses(t.blocks)).map((t) => t.id),
    };
  }

  private typeInfo(t: BlockTypeData): BlockTypeData {
    const { ports: _, used_by: __, ...plain } = structuredClone(t);
    return { ...plain, ports: typePorts(plain), used_by: this.typeUsers(t.id) };
  }

  async types() {
    return [...this.blockTypes.values()].sort((a, b) => a.name.localeCompare(b.name)).map((t) => this.typeInfo(t));
  }

  async saveType(t: BlockTypeData, rev: number | null, force = false) {
    const old = this.blockTypes.get(t.id);
    if (old && old.rev !== rev) throw new ApiError("conflict", "changed elsewhere, reload it");
    if (old && rev === null) throw new ApiError("conflict", `block type '${t.id}' exists`);
    const impact = this.impactOf(t);
    if (!force && Object.keys(impact.plans).length)
      throw new ApiError("type_impact", `block type '${t.id}': the change breaks plans`, [], impact);
    const { ports: _, used_by: __, ...plain } = structuredClone(t);
    const saved = { ...plain, rev: (old?.rev ?? 0) + 1 };
    this.blockTypes.set(t.id, saved);
    return this.typeInfo(saved);
  }

  async typeImpact(t: BlockTypeData) {
    return this.impactOf(t);
  }

  /** Plans whose wires end at a port the changed type no longer has (or with another type). */
  private impactOf(t: BlockTypeData): TypeImpact {
    const { inputs, outputs } = typePorts(t);
    const ins = new Map(inputs.map((p) => [p.id, p.type]));
    const outs = new Map(outputs.map((p) => [p.id, p.type]));
    const plans: Record<string, string[]> = {};
    for (const p of this.plans.values()) {
      const inst = new Set(p.blocks.filter((b) => b.type === instanceType(t.id)).map((b) => b.id));
      const errs: string[] = [];
      for (const w of p.wires) {
        if (inst.has(w.to[0]) && !ins.has(w.to[1])) errs.push(`wire to unknown port ${w.to.join(".")}`);
        if (inst.has(w.from[0]) && !outs.has(w.from[1])) errs.push(`wire from unknown port ${w.from.join(".")}`);
      }
      if (errs.length) plans[p.id] = errs;
    }
    return { plans, types: {} };
  }

  async deleteType(id: string) {
    if (!this.blockTypes.has(id)) throw new ApiError("invalid_plan", `unknown block type '${id}'`);
    const { plans, types } = this.typeUsers(id);
    if (plans.length || types.length) {
      const msg = `block type '${id}' is used by ${[...plans.map((p) => `plan ${p}`), ...types.map((x) => `type ${x}`)].join(", ")}`;
      throw new ApiError("invalid_plan", msg, [msg]);
    }
    this.blockTypes.delete(id);
  }

  async load(): Promise<LoadReport> {
    const plans: LoadReport["plans"] = {};
    for (const p of this.plans.values()) plans[p.id] = { runs_per_min: 6, ms_per_min: 0.6, avg_ms: 0.1, max_ms: 0.3, cpu_pct: 0.001, total_runs: 60 };
    return { plans, total: { runs_per_min: 6 * this.plans.size, ms_per_min: 0.6 * this.plans.size, cpu_pct: 0.001 * this.plans.size } };
  }

  async listPlans() {
    return [...this.plans.values()].map((p) => this.summary(p));
  }

  private snips = new Map<string, SnippetData>();
  /** Simulated HA log; tests and the dev page may replace it. */
  log: LogEntry[] = [
    {
      name: "custom_components.yaac.ha_io", level: "WARNING", source: ["custom_components/yaac/ha_io.py", 184],
      message: ["yaac: input_number.set_value {'entity_id': 'input_number.yaac_test_out', 'value': 120.0} failed: Invalid value 120.0 (range 0 - 100)"],
      timestamp: Date.now() / 1000 - 300, first_occurred: Date.now() / 1000 - 900, count: 3, exception: "",
    },
    {
      name: "homeassistant.components.sensor", level: "ERROR", source: ["components/sensor/__init__.py", 700],
      message: ["Entity sensor.other_room is using native unit of measurement 'C' which is not a valid unit"],
      timestamp: Date.now() / 1000 - 60, count: 1, exception: "",
    },
  ];
  async systemLog() {
    return structuredClone(this.log);
  }

  /** Simulated YAAC event log (``record`` adds an entry and sends it to the subscribers). */
  events: EventEntry[] = [];
  private eventSeq = 0;
  private eventSubs = new Set<(batch: EventBatch) => void>();

  record(e: Partial<EventEntry> & { kind: string }): EventEntry {
    const entry: EventEntry = {
      seq: ++this.eventSeq, ts: this.now(), plan: "", block: "", port: "", entity: "",
      old: null, new: null, trigger: "", text: "", ...e,
    };
    this.events = [...this.events, entry].slice(-2000);
    for (const cb of this.eventSubs) cb({ entries: [structuredClone(entry)] });
    return entry;
  }
  async eventLog(limit = 500) {
    const plans: Record<string, { total: number; hour: number }> = {};
    const entities: Record<string, { total: number; hour: number }> = {};
    for (const e of this.events.filter((x) => x.kind === "write")) {
      for (const [map, key] of [[plans, e.plan], [entities, e.entity]] as const) {
        const c = (map[key] ??= { total: 0, hour: 0 });
        c.total++;
        if (e.ts > this.now() - 3600) c.hour++;
      }
    }
    return { entries: structuredClone(this.events.slice(-limit)), seq: this.eventSeq, counts: { plans, entities } };
  }
  async subscribeEvents(cb: (batch: EventBatch) => void, limit = 500) {
    cb({ entries: structuredClone(this.events.slice(-limit)), seq: this.eventSeq, backlog: true });
    this.eventSubs.add(cb);
    return () => void this.eventSubs.delete(cb);
  }
  async clearEvents() {
    this.events = [];
  }
  async snippets() {
    const own = [...this.snips.values()].sort((a, b) => a.name.localeCompare(b.name));
    return [...structuredClone(BUILTIN_SNIPPETS), ...own];
  }
  async saveSnippet(s: SnippetData) {
    if (s.id.startsWith("builtin_")) throw new ApiError("builtin_snippet", "built-in snippets cannot be overwritten");
    this.snips.set(s.id, structuredClone(s));
    return s;
  }
  async deleteSnippet(id: string) {
    if (id.startsWith("builtin_")) throw new ApiError("builtin_snippet", "built-in snippets cannot be deleted");
    this.snips.delete(id);
  }

  async refs() {
    return [...this.plans.values()].flatMap((p) => planRefs(p));
  }

  /** Events of the mock calendars, by entity id (a read-only calendar has no features). */
  calendars = new Map<string, { features: CalList["features"]; events: CalList["events"] }>();
  private calSeq = 0;

  private calendar(entityId: string) {
    let c = this.calendars.get(entityId);
    if (!c) this.calendars.set(entityId, (c = { features: { create: true, update: true, delete: true }, events: [] }));
    return c;
  }

  async calendarEvents(entityId: string): Promise<CalList> {
    const c = this.calendar(entityId);
    return { features: c.features, events: structuredClone(c.events) };
  }

  async calendarCreate(entityId: string, event: CalPayload) {
    const allDay = event.start.length === 10;
    this.calendar(entityId).events.push({ uid: `u${++this.calSeq}`, recurrence_id: null, rrule: null, recurring: false, summary: event.summary, description: event.description ?? "", location: "", start: event.start, end: event.end, all_day: allDay });
  }

  async calendarUpdate(entityId: string, uid: string, event: CalPayload) {
    const ev = this.calendar(entityId).events.find((e) => e.uid === uid);
    if (!ev) throw new Error("no such event");
    Object.assign(ev, { summary: event.summary, description: event.description ?? "", start: event.start, end: event.end, all_day: event.start.length === 10 });
  }

  async lampPreview(_plan: string, _block: string, _level: unknown) {
    /* no lamps in the mock */
  }
  async sceneClearLearned(_plan: string, _block: string, _scene?: number, _lamp?: string) {
    // nothing runs in the mock
  }

  async calendarDelete(entityId: string, uid: string) {
    const c = this.calendar(entityId);
    c.events = c.events.filter((e) => e.uid !== uid);
  }

  async centralCandidates(domain: string, planId?: string, blockId?: string) {
    const out: CentralCandidate[] = [];
    for (const p of this.plans.values()) {
      for (const b of p.blocks) {
        const e = this.entries.find((x) => x.type === b.type);
        if (e?.central?.domain !== domain) continue;
        const room = typeof b.params.room === "string" ? b.params.room : "";
        const title = typeof b.params.title === "string" ? b.params.title : "";
        out.push({
          plan: p.id, plan_name: p.name || p.id, group: p.group ?? "", sheet: b.sheet ?? "", sheet_name: "", block: b.id, type: b.type,
          name: title || b.comment || b.id, room: room || title || p.name || p.id, features: [...e.central.features],
          state: p.enabled ? "ok" : "off",
          also_in: this.centralTargets()
            .filter((c) => c.targets.some((x) => x.plan === p.id && x.block === b.id) && !(c.plan === planId && c.block === blockId))
            .map((c) => ({ plan: c.plan, block: c.block, name: c.name })),
        });
      }
    }
    return out;
  }

  async centralLinks() {
    const out: Record<string, CentralLink[]> = {};
    for (const c of this.centralTargets()) {
      for (const t of c.targets) (out[`${t.plan}/${t.block}`] ??= []).push({ plan: c.plan, block: c.block, name: c.name, running: c.running, sheet: c.sheet, states: {} });
    }
    return out;
  }

  /** The central blocks of the saved plans with their stored targets. */
  private centralTargets(): { plan: string; block: string; sheet: string; name: string; running: boolean; targets: { plan: string; block: string }[] }[] {
    const out = [];
    for (const p of this.plans.values()) {
      for (const b of p.blocks) {
        if (b.type !== "CENTRAL_SHADE" && b.type !== "CENTRAL_HEAT") continue;
        const targets = Array.isArray(b.params.targets) ? (b.params.targets as { plan: string; block: string }[]) : [];
        out.push({ plan: p.id, block: b.id, sheet: b.sheet ?? p.sheets?.[0]?.id ?? "", name: String(b.params.title || `${p.name || p.id} / ${b.id}`), running: !!p.enabled, targets });
      }
    }
    return out;
  }

  async getPlan(id: string) {
    return structuredClone(this.find(id));
  }

  async savePlan(plan: PlanData, rev: number, _renames?: Record<string, string>) {
    return this.storePlan(plan, rev);
  }

  private async storePlan(plan: PlanData, rev: number, kind = "save", restoredFrom?: number) {
    const types = new Set([...this.entries.map((e) => e.type), ...[...this.blockTypes.keys()].map(instanceType)]);
    const errors = plan.blocks.filter((b) => !types.has(b.type)).map((b) => `${b.id}: unknown type ${b.type}`);
    if (errors.length) throw new ApiError("invalid_plan", "invalid plan", errors);
    const old = this.plans.get(plan.id);
    const stored = structuredClone(plan);
    if (old) {
      if (rev !== old.rev) throw new ApiError("conflict", `plan ${plan.id} was changed elsewhere`);
      if (!plan.blocks.length && old.blocks.length && kind !== "restore")
        throw new ApiError("empty_plan", "refused: the plan has no blocks but the stored one has");
      stored.rev = rev + 1;
    } else {
      stored.rev = this.lastRev(plan.id) + 1;
      stored.enabled = false;
    }
    this.plans.set(plan.id, stored);
    this.version(old, stored, kind, restoredFrom);
    this.record({ kind: "save", plan: plan.id, new: stored.rev, text: "plan" });
    return { ...this.summary(stored), plan: structuredClone(stored) };
  }

  async deletePlan(id: string) {
    const old = this.find(id);
    this.plans.delete(id);
    this.version(old, undefined, "delete");
  }

  /** Archive ``old`` (unless only rev/enabled differ) and remember who made ``cur``. */
  private version(old: PlanData | undefined, cur: PlanData | undefined, kind: string, restoredFrom?: number): void {
    const id = (cur ?? old)!.id;
    const now = this.now();
    const strip = (p: PlanData) => JSON.stringify({ ...p, rev: 0, enabled: false });
    if (old && !(cur && strip(old) === strip(cur))) {
      const made = this.heads.get(id);
      const head = made?.rev === old.rev ? made : undefined;
      const info: RevisionInfo = {
        rev: old.rev,
        ts: head?.ts ?? null,
        user: head?.user ?? null,
        kind: head?.kind ?? null,
        ...(head?.restored_from !== undefined ? { restored_from: head.restored_from } : {}),
        archived: now,
        by: "mock",
        change: kind,
        summary: { blocks: old.blocks.length, wires: old.wires.length, sheets: Math.max(1, old.sheets?.length ?? 0) },
        size: JSON.stringify(old).length,
      };
      const list = (this.revisions.get(id) ?? []).filter((r) => r.rev !== old.rev);
      list.push({ ...info, plan: structuredClone(old) });
      this.revisions.set(id, list);
    }
    if (cur)
      this.heads.set(id, { rev: cur.rev, ts: now, user: "mock", kind, ...(restoredFrom !== undefined ? { restored_from: restoredFrom } : {}) });
    else this.heads.delete(id);
  }

  private lastRev(id: string): number {
    return Math.max(0, this.heads.get(id)?.rev ?? 0, ...(this.revisions.get(id) ?? []).map((r) => r.rev));
  }

  async planHistory(id: string) {
    const revisions: RevisionInfo[] = [...(this.revisions.get(id) ?? [])].reverse().map(({ plan: _plan, ...info }) => info);
    return { revisions, current: this.heads.get(id) ?? null };
  }

  async planRevision(id: string, rev: number) {
    const r = this.revisions.get(id)?.find((x) => x.rev === rev);
    if (!r) throw new ApiError("not_found", `plan ${id} has no revision ${rev}`);
    return structuredClone(r);
  }

  async restorePlan(id: string, rev?: number, currentRev?: number, enabled?: boolean) {
    const list = this.revisions.get(id) ?? [];
    const cur = this.plans.get(id);
    if (cur && rev === undefined) throw new ApiError("invalid_format", "rev required");
    if (cur && currentRev !== cur.rev) throw new ApiError("conflict", `plan ${id} was changed elsewhere`);
    if (!cur && !list.length) throw new ApiError("invalid_format", `plan ${id} has no revisions`);
    const r = rev === undefined ? list.at(-1) : list.find((x) => x.rev === rev);
    if (!r) throw new ApiError("not_found", `plan ${id} has no revision ${rev}`);
    const plan = { ...structuredClone(r.plan), enabled: cur ? (enabled ?? cur.enabled) : false };
    return this.storePlan(plan, cur ? cur.rev : 0, "restore", r.rev);
  }

  async deletedPlans(): Promise<DeletedPlan[]> {
    return [...this.revisions]
      .filter(([id, list]) => !this.plans.has(id) && list.length > 0)
      .map(([id, list]) => {
        const { plan, ...info } = list.at(-1)!;
        return { ...info, id, name: plan.name || id, group: plan.group ?? "", revisions: list.length };
      })
      .sort((a, b) => b.archived - a.archived);
  }

  async enablePlan(id: string, enabled: boolean) {
    const p = this.find(id);
    p.enabled = enabled;
    this.record({ kind: "plan", plan: id, new: enabled ? p.rev : null, text: enabled ? "started" : "stopped" });
    return this.summary(p);
  }
  async setPlanMeta(id: string, meta: { name?: string; group?: string }) {
    const p = this.find(id);
    if (meta.name !== undefined) {
      if (!meta.name.trim()) throw new ApiError("invalid_plan", "name must not be empty");
      p.name = meta.name.trim();
    }
    if (meta.group !== undefined) p.group = meta.group.trim() || undefined;
    p.rev += 1;
    return this.summary(p);
  }

  /** Simulated snapshot: BOOL outputs blink, numbers follow a sine; forces override. */
  snapshot(id: string): LiveMessage {
    const p = this.find(id);
    const cat = new Map([...this.entries, ...[...this.blockTypes.values()].map((t) => typeEntry(t))].map((e) => [e.type, e]));
    const forces = this.forces.get(id) ?? new Map<string, Value>();
    const values: Record<string, Value> = {};
    const blocks: Record<string, string> = {};
    const t = this.now();
    if (!p.enabled) return { ...this.summary(p), values, blocks, forces: {} };
    p.blocks.forEach((b, i) => {
      const entry = cat.get(b.type);
      blocks[b.id] = entry ? "ok" : "error";
      for (const [port, type] of Object.entries(entry ? optionalEntry(entry, b.params).outputs : {})) {
        const key = `${b.id}.${port}`;
        const hand = b.hand?.[port];
        values[key] = forces.has(key)
          ? forces.get(key)!
          : hand?.on
            ? hand.value
            : type === "BOOL"
            ? Math.floor(t / (1 + (i % 3))) % 2 === 0
            : Math.round((50 + 40 * Math.sin(t / 4 + i)) * 100) / 100;
      }
    });
    // inside instances: values of the inner blocks under "<instance>/<inner>.<port>"
    p.blocks.forEach((b, i) => {
      const bt = isInstance(b.type) ? this.blockTypes.get(b.type.slice(USER_PREFIX.length)) : undefined;
      bt?.blocks.forEach((inner, j) => {
        const entry = cat.get(inner.type);
        blocks[`${b.id}/${inner.id}`] = entry ? "ok" : "error";
        for (const [port, type] of Object.entries(entry?.outputs ?? {}))
          values[`${b.id}/${inner.id}.${port}`] =
            type === "BOOL" ? Math.floor(t / (1 + (j % 3))) % 2 === 0 : Math.round((50 + 40 * Math.sin(t / 4 + i + j)) * 100) / 100;
      });
    });
    const hands: Record<string, Value> = {};
    for (const b of p.blocks) for (const [port, h] of Object.entries(b.hand ?? {})) if (h.on) hands[`${b.id}.${port}`] = h.value;
    // timer blocks run for PT out of every 1.5 PT (wall clock, so the wake-up stays put)
    const timers: Record<string, { due: number; pt: number }> = {};
    const wall = Date.now() / 1000;
    for (const b of p.blocks) {
      if (!["TON", "TOF", "TP"].includes(b.type)) continue;
      const pt = Math.max(1, Number(b.params.PT ?? 1) || 1);
      const phase = wall % (pt * 1.5);
      if (phase < pt) timers[b.id] = { due: wall - phase + pt, pt };
    }
    return { ...this.summary(p), values, blocks, forces: Object.fromEntries(forces), hands, timers };
  }

  async subscribeLive(id: string, cb: (msg: LiveMessage) => void) {
    cb(this.snapshot(id));
    const timer = this.liveInterval ? setInterval(() => (this.plans.has(id) ? cb(this.snapshot(id)) : cb({ deleted: true })), this.liveInterval) : 0;
    return () => clearInterval(timer);
  }

  /** Simulation: values follow the simulated clock like the live mock; inputs set by hand and forces win. */
  async subscribeSim(req: SimRequest, cb: (msg: SimMessage) => void) {
    if (this.sims.size >= 2) throw new ApiError("too_many_sessions", "at most 2 simulations at a time");
    const src = req.plan ?? (req.plan_id ? this.find(req.plan_id) : undefined);
    if (!src) throw new ApiError("invalid_format", "plan or plan_id required");
    if (typeof req.start === "object" && req.start.at >= this.now()) throw new ApiError("sim_failed", "the start must be in the past");
    if (typeof req.start === "object" && req.start.at < this.now() - 31 * 86400) throw new ApiError("sim_failed", "the start can be at most 31 days back");
    if (req.states === "live") {
      if ((req.start ?? "now") !== "now") throw new ApiError("sim_failed", "the states of the running plan need a start from now");
      if (!this.find(src.id)?.enabled) throw new ApiError("sim_failed", `plan ${src.id} is not running`);
    }
    const script = req.scenario === undefined ? [] : src.sim?.scenarios?.find((s) => s.name === req.scenario)?.overrides;
    if (!script) throw new ApiError("sim_failed", `unknown scenario ${req.scenario}`);
    const t0 = typeof req.start === "object" ? req.start.at : (req.t0 ?? Math.floor(this.now()));
    const session = `mock${++this.simSeq}`;
    const sim: MockSim = {
      plan: structuredClone(src),
      info: { now: t0, t0, t1: t0 + 31 * 86400, playing: req.playing ?? true, speed: req.speed ?? 1, target: null, slow: false, done: false, error: null, writes: {} },
      inputs: new Map(Object.entries(req.inputs ?? {})),
      forces: new Map(),
      signals: new Map(Object.entries(src.sim?.signals ?? {})),
      wall: Date.now(),
      overrides: [],
      script: structuredClone(script).sort((a, b) => a.dt - b.dt),
    };
    this.sims.set(session, sim);
    this.simScript(sim);
    const missing =
      req.start === "hand" ? sim.plan.blocks.filter((b) => isSimInput(b.type) && !sim.inputs.has(b.id) && !sim.signals.has(b.id)).map((b) => b.id) : [];
    const frozen = req.start === "now" ? sim.plan.blocks.filter((b) => (b.type === "FORECAST" || b.type === "PRICES") && !sim.signals.has(b.id)) : [];
    const assumed = Object.fromEntries([
      ...frozen.map((b) => [b.id, "forecast_frozen"]),
      ...[...sim.signals].map(([id, sig]) => [id, `signal:${sig.kind}`]),
    ]);
    const history_end = typeof req.start === "object" ? Math.floor(this.now()) : null;
    cb({ ...this.simSnapshot(sim), session, missing, assumed, history_end });
    const timer = this.liveInterval
      ? setInterval(() => {
          this.simAdvance(sim);
          cb(this.simSnapshot(sim));
        }, 100)
      : 0;
    return () => {
      clearInterval(timer);
      this.sims.delete(session);
    };
  }

  private simOf(session: string): MockSim {
    const sim = this.sims.get(session);
    if (!sim) throw new ApiError("not_found", "unknown simulation session");
    return sim;
  }

  /** Advance the simulated clock by the wall time since the last call (times the speed) or to the jump target. */
  simAdvance(sim: MockSim): void {
    const wall = Date.now();
    const dt = Math.min(1, (wall - sim.wall) / 1000);
    sim.wall = wall;
    const info = sim.info;
    const before = info.now;
    if (info.target !== null) {
      info.now = info.target;
      info.target = null;
    } else if (info.playing) info.now += info.speed * dt;
    info.now = Math.min(info.now, info.t1);
    this.simScript(sim);
    if (info.now >= info.t1) Object.assign(info, { done: true, playing: false });
    // outputs "write" once a simulated minute
    const n = Math.floor(info.now / 60) - Math.floor(before / 60);
    if (n > 0) for (const b of sim.plan.blocks) if (OUT_TYPES.test(b.type)) info.writes[b.id] = (info.writes[b.id] ?? 0) + n;
  }

  /** Apply the scripted hand changes due by now (a block that is gone is skipped). */
  private simScript(sim: MockSim): void {
    while (sim.script.length && sim.info.t0 + sim.script[0].dt <= sim.info.now) {
      const o = sim.script.shift()!;
      const id = o.kind === "force" || (o.kind === "release" && !sim.plan.blocks.some((b) => b.id === o.key)) ? o.key.slice(0, o.key.lastIndexOf(".")) : o.key;
      const b = sim.plan.blocks.find((x) => x.id === id);
      if (!b) continue;
      if (o.kind === "input") {
        sim.inputs.set(id, o.value as Value);
        sim.signals.delete(id);
      } else if (o.kind === "signal") {
        if (o.value === null) sim.signals.delete(id);
        else sim.signals.set(id, structuredClone(o.value) as SignalSpec);
      } else if (o.kind === "params") b.params = structuredClone(o.value) as typeof b.params;
      else if (o.kind === "answer") continue; // the mock asks nothing
      else if (o.kind === "force") sim.forces.set(o.key, o.value as Value);
      else for (const k of [...sim.forces.keys()]) if (k === o.key || k.startsWith(`${o.key}.`)) sim.forces.delete(k);
      sim.overrides.push({ ...structuredClone(o), dt: sim.info.now - sim.info.t0 });
    }
  }

  /** Blinds demo with real covers: remembers the writes (``demoLog``) so tests and the dev page can look at them. */
  demoLog: { demo: string; entity: string; kind: string; value: number }[] = [];
  private demoSeq = 0;
  private demos = new Map<string, (e: DemoEvent) => void>();

  async demoStart(req: { plan_id: string; blocks: string[] }, cb: (e: DemoEvent) => void) {
    this.find(req.plan_id);
    const demo = `mockdemo${++this.demoSeq}`;
    this.demos.set(demo, cb);
    cb({ demo, saved: {}, timeout: 1800, min_interval: 5, remaining: 1800 });
    return () => {
      if (this.demos.delete(demo)) cb({ ended: "stopped" });
    };
  }

  async demoWrite(demo: string, entity: string, kind: "position" | "tilt", value: number) {
    if (!this.demos.has(demo)) throw new ApiError("not_found", "unknown demo");
    this.demoLog.push({ demo, entity, kind, value });
    return { status: "written", remaining: 1800, writes: this.demoLog.length };
  }

  async demoStop(demo: string) {
    const cb = this.demos.get(demo);
    if (!cb) throw new ApiError("not_found", "unknown demo");
    this.demos.delete(demo);
    cb({ ended: "stopped" });
    return { saved: {} };
  }

  /** Debug mode: synthetic 24 h recordings (``debug-mock.ts``); live deltas every ``debugInterval`` ms (0 = only the first payload). */
  debugInterval = 2000;
  private debugRef = this.now();
  private debugWorld = buildWorld(this.debugRef);
  async debugIndex(): Promise<DebugIndex> {
    return buildIndex(this.debugWorld);
  }
  async debugGet(subject: Subject, start?: number, end?: number): Promise<DebugPayload> {
    return debugPayload(this.debugWorld, subject, this.now(), start, end);
  }
  async subscribeDebug(subject: Subject, cb: (msg: DebugPayload | DebugDelta) => void) {
    const first = debugPayload(this.debugWorld, subject, this.now());
    cb(first);
    if (!this.debugInterval) return () => undefined;
    const sent = new Map<string, number | string | null>();
    for (const b of first.blocks) for (const p of [...b.ports, ...(b.adapter?.fields ?? [])]) sent.set(p.key, p.v[p.v.length - 1] ?? null);
    let seq = first.seq;
    const timer = setInterval(() => cb(debugDelta(this.debugWorld, subject, this.now(), ++seq, sent)), this.debugInterval);
    return () => clearInterval(timer);
  }
  async debugExport(subject: Subject): Promise<DebugExport> {
    return { ...debugPayload(this.debugWorld, subject, this.now()), exported: this.now(), version: "mock", metas: {} };
  }
  async debugStats(): Promise<DebugStats> {
    return { bytes: 1_200_000, rows: 52_000, tracks: 40, top: [{ key: "demo/lamp#~cmd_bri", rows: 900, bytes: 20_000 }], saved: this.now() - 600, warnings: [] };
  }
  async debugClear(): Promise<void> {}

  async simScenario(session: string): Promise<SimScenarioResult> {
    const sim = this.simOf(session);
    const all = [...structuredClone(sim.overrides), ...structuredClone(sim.script)];
    return { overrides: all.sort((a, b) => a.dt - b.dt), full: false };
  }

  simSnapshot(sim: MockSim): SimMessage {
    const cat = new Map(this.entries.map((e) => [e.type, e]));
    const t = sim.info.now;
    const values: Record<string, Value> = {};
    const blocks: Record<string, string> = {};
    const timers: Record<string, { due: number; pt: number }> = {};
    sim.plan.blocks.forEach((b, i) => {
      const entry = cat.get(b.type);
      blocks[b.id] = entry ? "ok" : "error";
      for (const [port, type] of Object.entries(entry ? optionalEntry(entry, b.params).outputs : {})) {
        const key = `${b.id}.${port}`;
        const sig = port === "OUT" ? sim.signals.get(b.id) : undefined;
        values[key] = sim.forces.has(key)
          ? sim.forces.get(key)!
          : sig
            ? signalValue(sig, t - sim.info.t0, type)
          : port === "OUT" && sim.inputs.has(b.id)
            ? sim.inputs.get(b.id)!
            : type === "BOOL"
              ? Math.floor(t / (5 * (1 + (i % 3)))) % 2 === 0
              : Math.round((50 + 40 * Math.sin(t / 40 + i)) * 100) / 100;
      }
      if (["TON", "TOF", "TP"].includes(b.type)) {
        const pt = Math.max(1, Number(b.params.PT ?? 1) || 1);
        const phase = t % (pt * 1.5);
        if (phase < pt) timers[b.id] = { due: t - phase + pt, pt };
      }
      if (b.type === "BLINDS" && !sim.forces.has(`${b.id}.status`)) {
        const st = blindsStandIn(b, t);
        values[`${b.id}.status`] = st.status;
        values[`${b.id}.why`] = st.why;
      }
    });
    return { status: "running", error: null, values, blocks, forces: Object.fromEntries(sim.forces), hands: {}, timers, errors: {}, sim: structuredClone(sim.info) };
  }

  async simControl(session: string, ctl: SimControl): Promise<SimInfo> {
    const sim = this.simOf(session);
    const info = sim.info;
    if (ctl.action === "keepalive") return structuredClone(info);
    if (ctl.action === "pause") Object.assign(info, { playing: false, target: null });
    else if (ctl.action === "speed") {
      if (!(SIM_SPEEDS as readonly number[]).includes(ctl.speed) && !(DEMO_SPEEDS as readonly number[]).includes(ctl.speed)) throw new ApiError("sim_failed", "bad speed");
      info.speed = ctl.speed;
    } else if (info.done) throw new ApiError("sim_failed", "the simulation has ended");
    else if (ctl.action === "play") info.playing = true;
    else if (ctl.action === "step") Object.assign(info, { playing: false, target: Math.min(info.now + 10, info.t1) });
    else if (ctl.action === "jump") info.target = jumpTarget(info, ctl.seconds);
    return structuredClone(info);
  }

  async simSet(session: string, set: SimSet) {
    const sim = this.simOf(session);
    const b = sim.plan.blocks.find((x) => x.id === set.block_id);
    const entry = this.entryOf(b?.type);
    if (!b || !entry) throw new ApiError("sim_failed", `unknown block ${set.block_id}`);
    if (set.action === "set_input") {
      if (!isSimInput(b.type)) throw new ApiError("sim_failed", `${b.id} is not an input block`);
      sim.inputs.set(b.id, set.value);
      sim.signals.delete(b.id);
    } else if (set.action === "set_signal") {
      if (!isSimInput(b.type)) throw new ApiError("sim_failed", `${b.id} is not an input block`);
      if (set.value === null) sim.signals.delete(b.id);
      else sim.signals.set(b.id, structuredClone(set.value));
    } else if (set.action === "set_params") b.params = structuredClone(set.params) as typeof b.params;
    else if (set.action === "answer") {
      if (b.type !== "ASK") throw new ApiError("sim_failed", `${b.id} is not a question block (ASK)`);
    } else {
      const port = set.port ?? "";
      if (set.action === "force" && !(port in entry.outputs)) throw new ApiError("sim_failed", `${b.id}.${port} is not an output`);
      if (set.action === "release") {
        for (const k of [...sim.forces.keys()]) if (k === `${b.id}.${port}` || (!set.port && k.startsWith(`${b.id}.`))) sim.forces.delete(k);
      } else sim.forces.set(`${b.id}.${port}`, set.value);
    }
    const dt = sim.info.now - sim.info.t0;
    const key = set.action === "force" || (set.action === "release" && set.port) ? `${b.id}.${set.port}` : b.id;
    const kind = ({ set_input: "input", force: "force", release: "release", set_params: "params", set_signal: "signal", answer: "answer" } as const)[set.action];
    const value = set.action === "set_params" ? set.params : set.action === "release" ? null : set.value;
    sim.overrides.push({ dt, kind, key, value: structuredClone(value) });
    return { sim: structuredClone(sim.info), forces: Object.fromEntries(sim.forces) };
  }

  /** Simulated backtest: inputs follow a daily sine, BOOL outputs switch every few hours. */
  async replay(req: ReplayRequest): Promise<ReplayResult> {
    const p = req.plan ?? (req.plan_id ? this.find(req.plan_id) : undefined);
    if (!p) throw new ApiError("invalid_format", "plan or plan_id required");
    const { t0, t1 } = req;
    if (t1 <= t0) throw new ApiError("replay_failed", "t1 must be after t0");
    const cat = new Map(this.entries.map((e) => [e.type, e]));
    const n = Math.min(req.points ?? 1500, 600);
    const step = (t1 - t0) / n;
    const series: Record<string, Point[]> = {};
    const writes: Record<string, Point[]> = {};
    const wave = (t: number, i: number) => Math.round((20 + 2 * Math.sin((t / 86400) * 2 * Math.PI + i)) * 100) / 100;
    const bool = (t: number, i: number) => Math.floor(t / (3600 * (2 + (i % 3)))) % 2 === 0;
    const signals = p.sim?.signals ?? {};
    const script = req.scenario === undefined ? [] : p.sim?.scenarios?.find((s) => s.name === req.scenario)?.overrides;
    if (!script) throw new ApiError("replay_failed", `unknown scenario ${req.scenario}`);
    const assumed: Record<string, string> = {};
    p.blocks.forEach((b, i) => {
      const be = cat.get(b.type);
      for (const [port, type] of Object.entries(be ? optionalEntry(be, b.params).outputs : {})) {
        if (type !== "BOOL" && type !== "REAL" && type !== "INT") continue;
        const sig = port === "OUT" && isSimInput(b.type) ? signals[b.id] : undefined;
        if (sig) assumed[b.id] = `signal:${sig.kind}`;
        const pts: Point[] = [];
        for (let k = 0; k <= n; k++) {
          const t = t0 + k * step;
          const v = sig ? signalValue(sig, t - t0, type) : type === "BOOL" ? bool(t, i) : wave(t, i);
          if (!pts.length || pts[pts.length - 1][1] !== v) pts.push([t, v]);
        }
        // a scripted input value: shown as one point at its time
        for (const o of script) if (port === "OUT" && o.kind === "input" && o.key === b.id && o.dt <= t1 - t0) pts.push([t0 + o.dt, o.value as Value]);
        pts.sort((x, y) => x[0] - y[0]);
        series[`${b.id}.${port}`] = pts;
      }
    });
    for (const b of p.blocks) {
      if (!OUT_TYPES.test(b.type)) continue;
      const w = p.wires.find((x) => x.to[0] === b.id && x.to[1] === "IN");
      const src = w ? series[`${w.from[0]}.${w.from[1]}`] : undefined;
      if (src) series[`${b.id}.IN`] = writes[b.id] = src;
    }
    const status = Object.fromEntries(p.blocks.map((b) => [b.id, "ok"]));
    return { t0, t1, series, writes, status, error: null, error_t: null, missing: [], assumed };
  }

  async setSheets(id: string, sheets: SheetData[], rev: number) {
    const old = this.find(id);
    if (old.rev !== rev) throw new ApiError("conflict", "plan changed");
    const stored = structuredClone(old);
    if (sheets.length) stored.sheets = structuredClone(sheets);
    else delete stored.sheets;
    stored.rev = rev + 1;
    this.plans.set(id, stored);
    this.version(old, stored, "sheet");
    const was = new Set((old.sheets ?? []).filter((s) => s.enabled === false).map((s) => s.id));
    for (const s of sheets)
      if ((s.enabled === false) !== was.has(s.id))
        this.record({ kind: "plan", plan: id, new: stored.rev, text: `${s.enabled === false ? "sheet off" : "sheet on"}: ${s.name}` });
    return { ...this.summary(stored), plan: structuredClone(stored) };
  }

  async tune(id: string, block: string, patch: BlockTune, rev: number) {
    const p = this.find(id);
    if (p.rev !== rev) throw new ApiError("conflict", "plan changed");
    const b = p.blocks.find((x) => x.id === block);
    if (!b) throw new ApiError("invalid_plan", `unknown block ${block}`);
    b.params = structuredClone(patch.params) as typeof b.params;
    if (patch.comment) b.comment = patch.comment;
    else delete b.comment;
    if (patch.retain === false) b.retain = false;
    else if (patch.retain) delete b.retain;
    p.rev++;
    return { rev: p.rev, live: true };
  }

  async hand(id: string, block: string, port: string, change: HandChange) {
    const p = this.find(id);
    const b = p.blocks.find((x) => x.id === block);
    const entry = this.entryOf(b?.type);
    if (!b || !entry || !(port in entry.outputs)) throw new ApiError("invalid_plan", `${block}.${port} is not an output`);
    const h: HandEntry = { on: false, value: null, ha: false, ...b.hand?.[port] };
    if (change.on !== undefined) h.on = change.on;
    if (change.value !== undefined) h.value = change.value;
    if (change.ha !== undefined) h.ha = change.ha;
    if (h.on && h.value === null) h.value = entry.outputs[port] === "BOOL" ? false : 0;
    const hands = { ...b.hand };
    if (!h.on && !h.ha) delete hands[port];
    else hands[port] = h;
    if (Object.keys(hands).length) b.hand = hands;
    else delete b.hand;
    p.rev++;
    return { rev: p.rev, hand: b.hand?.[port] ?? null };
  }

  async force(id: string, block: string, port: string, value: Value) {
    const p = this.find(id);
    if (!p.enabled) throw new ApiError("engine_error", `plan ${id} is not running`);
    const entry = this.entryOf(p.blocks.find((b) => b.id === block)?.type);
    if (!entry || !(port in entry.outputs)) throw new ApiError("engine_error", `${block}.${port} is not an output`);
    const f = this.forces.get(id) ?? new Map<string, Value>();
    this.forces.set(id, f);
    const old = f.get(`${block}.${port}`) ?? null;
    if (value === null) f.delete(`${block}.${port}`);
    else f.set(`${block}.${port}`, value);
    this.record({ kind: "force", plan: id, block, port, old, new: value, text: value === null ? "released" : "forced" });
    return Object.fromEntries(f);
  }
}

/** A simulation session of the mock. */
export interface MockSim {
  plan: PlanData;
  info: SimInfo;
  inputs: Map<string, Value>;
  forces: Map<string, Value>;
  /** Test signal per input block (follows the simulated time from ``info.t0``). */
  signals: Map<string, SignalSpec>;
  /** Browser time (ms) of the last advance. */
  wall: number;
  /** Hand changes so far (``dt`` from the start), like the server records them. */
  overrides: ScenarioEntry[];
  /** Scripted hand changes of the chosen scenario still to come, in time order. */
  script: ScenarioEntry[];
}

/**
 * Stand-in for the BLINDS block in the dev page's simulation (the real logic runs on the server): the blind comes
 * down with the cut-off slat angle while the clear-sky sun is strong and in front of the facade, else it is up.
 * Only so the blinds demo has something to show without a server.
 */
function blindsStandIn(b: PlanData["blocks"][number], now: number): { status: Value; why: string } {
  const sun = sunPosition(now * 1000, FALLBACK_SITE.lat, FALLBACK_SITE.lon);
  const rows = Array.isArray(b.params.blinds) ? (b.params.blinds as { name?: string }[]) : [{ name: "blind" }];
  const p = profileAngle(sun.elev, sun.az, SLAT_DEFAULTS.facade_az);
  const shade = p !== null && sun.elev > 15 && clearSky(sun.elev) > 250;
  const status: Record<string, Value> = { shade, privacy: false, wind: false, hand: false };
  const why = shade ? "Shading: sun on the facade" : sun.elev <= 0 ? "Night" : "No shading";
  for (const r of rows) {
    const n = r.name ?? "blind";
    status[`pos_${n}`] = shade ? 0 : 100;
    status[`tilt_${n}`] = shade && p !== null ? Math.round(cutoffTilt(p, SLAT_DEFAULTS)) : 50;
    status[`shade_${n}`] = shade;
    status[`why_${n}`] = why;
  }
  return { status, why };
}
