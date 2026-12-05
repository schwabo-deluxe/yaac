/** Generic parameter editing from catalog metadata: fields, parsing, constants, commands. Pure, no DOM. */

import { parseDuration } from "./duration";
import { t } from "../i18n";
import { parseData } from "./data-text";
import type { Command, PlanModel } from "./plan-model";
import { HEADER, inputCount, inputsOf, NOTE, FRAME, ROW } from "./geometry";
import { N_INPUTS, type BlockData, type CatalogEntry, type ParamMeta, type PlanData, type PortType, type Value, type ExposeMeta, type HandEntry } from "./types";
import { Batch, ChangeWires, driverOf } from "./wiring";
import { entryOf } from "./code-block";

/**
 * ``entity``: entity picker, ``bool``/``number``/``text``: plain inputs,
 * ``optional``: value or empty (= null), typed by ``type`` (e.g. OUT fallback).
 */
export type FieldKind = "entity" | "bool" | "number" | "text" | "optional" | "choice" | "json";

/** Params edited by the code editor of the Python block, not as plain fields. */
export const CODE_KINDS = new Set(["code", "ports", "limits"]);

export interface ParamField {
  key: string;
  kind: FieldKind;
  /** Value type for bool/number/optional fields. */
  type?: PortType;
  default: Value;
  meta: ParamMeta;
  desc: string;
  /** Constant of an input port (only used while the input is unwired). */
  input: boolean;
}

export function typeDefault(t: PortType): Value {
  if (t === "TEXT") return "";
  if (t === "DATA") return {};
  return t === "BOOL" ? false : 0;
}

/** Field kind of an input constant of ``type``. */
function constantKind(type: PortType): FieldKind {
  if (type === "BOOL") return "bool";
  if (type === "TEXT") return "text";
  if (type === "DATA") return "json";
  return "number";
}

function kindOf(key: string, def: Value, meta: ParamMeta): Pick<ParamField, "kind" | "type"> {
  if (meta.kind === "entity" || key === "entity_id") return { kind: "entity" };
  if (meta.options?.length) return { kind: "choice" };
  if (meta.kind === "json" || (def !== null && typeof def === "object")) return { kind: "json", type: "DATA" };
  if (typeof def === "boolean") return { kind: "bool", type: "BOOL" };
  if (typeof def === "number") return { kind: "number", type: "REAL" };
  if (def === null && meta.kind === "bool") return { kind: "optional", type: "BOOL" };
  if (def === null) return { kind: "optional" };
  return { kind: "text" };
}

/**
 * False when the field only applies to entities of other domains (``meta.entity_domains``, e.g. the
 * OUT_REAL param ``cover`` for ``cover.*``): the dialog hides it while ``entity_id`` is not one of them.
 */
export function fieldApplies(f: ParamField, params: Record<string, unknown>): boolean {
  const domains = f.meta.entity_domains;
  if (!domains?.length) return true;
  return domains.includes(String(params.entity_id ?? "").trim().split(".")[0]);
}

/** Editable fields of a block: parameters first, then constants of its inputs. */
export function paramFields(entry: CatalogEntry, params: Record<string, Value> = {}): ParamField[] {
  const valueType = (Object.values(entry.inputs)[0] ?? "REAL") as PortType;
  const fields: ParamField[] = Object.entries(entry.params).filter(([key]) => !CODE_KINDS.has(entry.meta[key]?.kind ?? "")).map(([key, def]) => {
    const meta = entry.meta[key] ?? {};
    const k = kindOf(key, def, meta);
    return {
      key,
      ...k,
      type: k.kind === "optional" ? (k.type ?? valueType) : k.type,
      default: def,
      meta,
      desc: entry.port_desc[key] ?? meta.desc ?? "",
      input: false,
    };
  });
  for (const [key, type] of Object.entries(inputsOf(entry, params))) {
    fields.push({
      key,
      kind: constantKind(type),
      type,
      default: entry.input_defaults[key] ?? typeDefault(type),
      meta: entry.meta[key] ?? {},
      desc: entry.port_desc[key] ?? "",
      input: true,
    });
  }
  return fields;
}

/** Parse a German or English number ("1,5" or "1.5"); null if not a finite number. */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(",", ".");
  if (!s || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export type Parsed = { ok: true; value: Value | undefined } | { ok: false; error: string };

/**
 * Convert raw dialog input to a stored value. ``undefined`` means "use the default"
 * (the key is dropped from ``params``), so plans only store what differs.
 */
export function parseField(f: ParamField, raw: string | boolean): Parsed {
  let value: Value;
  if (f.kind === "bool") value = !!raw;
  else if (f.kind === "entity" || (f.kind === "text" && f.type !== "TEXT")) value = String(raw).trim();
  else if (f.kind === "text") value = String(raw);
  else if (f.kind === "json") {
    const s = String(raw).trim();
    if (!s) return { ok: true, value: undefined };
    const parsed = parseData(s);
    if (!parsed.ok) return { ok: false, error: t("Not valid JSON or YAML") };
    value = parsed.value;
    if (JSON.stringify(value) === JSON.stringify(f.default)) return { ok: true, value: undefined };
  }
  else if (f.kind === "choice") {
    value = String(raw);
    if (!f.meta.options!.includes(value)) return { ok: false, error: t("Invalid choice") };
  }
  else {
    const s = String(raw).trim();
    if (f.kind === "optional" && !s) return { ok: true, value: undefined };
    if (f.kind === "optional" && f.type === "BOOL") value = s === "true" || s === "1";
    else {
      if (!s && f.kind === "number") return { ok: true, value: undefined };
      const n = parseNumber(s) ?? parseDuration(s, f.meta.unit);
      if (n === null) return { ok: false, error: t("Not a number") };
      if (f.meta.min !== undefined && n < f.meta.min) return { ok: false, error: t("At least {n}", { n: f.meta.min }) };
      if (f.meta.max !== undefined && n > f.meta.max) return { ok: false, error: t("At most {n}", { n: f.meta.max }) };
      value = n;
    }
  }
  return { ok: true, value: value === f.default ? undefined : value };
}

/** Display text of a value in an input (German decimal comma is accepted on input, dot shown). */
export function formatValue(v: Value | undefined): string {
  if (v === undefined || v === null) return "";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "number") return String(Number(v.toPrecision(6)));
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

/** Effective constant of an input port and whether it is set explicitly on the block. */
export function constantOf(m: PlanModel, id: string, port: string): { value: Value; explicit: boolean; type: PortType } | null {
  const b = m.block(id);
  const e = b && entryOf(m.catalog, b);
  const type = b && inputsOf(e, b.params)[port];
  if (!b || !e || !type) return null;
  const explicit = Object.prototype.hasOwnProperty.call(b.params, port);
  const value = explicit ? b.params[port] : (e.input_defaults[port] ?? typeDefault(type));
  return { value, explicit, type };
}

/** A constant shown as a small field left of its (unwired) input port; block-local coordinates. */
export interface ConstantBox {
  name: string;
  type: PortType;
  /** Set on the block (else the default of the input). */
  explicit: boolean;
  /** The whole value as text and what fits into the field. */
  full: string;
  text: string;
  /** The field; its text ends at ``x + w - 3``. */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Longest text shown in a constant field. */
const CONST_CHARS = 16;

/**
 * The constant fields drawn left of a block for its ``open`` (unwired) inputs. They are part of what the
 * block takes up on the sheet: Arrange keeps other blocks and their texts clear of them.
 */
export function constantBoxes(b: BlockData, entry: CatalogEntry | undefined, open: ReadonlySet<string>): ConstantBox[] {
  if (!entry || entry.box || entry.category === "ref" || entry.category === "jump" || b.type === NOTE || b.type === FRAME) return [];
  const out: ConstantBox[] = [];
  Object.entries(inputsOf(entry, b.params)).forEach(([name, type], i) => {
    if (!open.has(name)) return;
    const explicit = Object.prototype.hasOwnProperty.call(b.params, name);
    const v = explicit ? b.params[name] : (entry.input_defaults[name] ?? typeDefault(type));
    const full = type === "TEXT" ? JSON.stringify(v) : formatValue(v);
    const text = full.length > CONST_CHARS ? `${full.slice(0, CONST_CHARS - 1)}…` : full;
    const right = b.neg?.includes(name) ? -11 : -7; // a negated input has its circle in between
    const w = text.length * 6 + 6;
    out.push({ name, type, explicit, full, text, x: right - w, y: HEADER + i * ROW + ROW / 2 - 7, w, h: 14 });
  });
  return out;
}

/** How far the constant fields of a block reach out left of its body (0 without any). */
export function constantsExt(b: BlockData, entry: CatalogEntry | undefined, open: ReadonlySet<string>): number {
  return Math.max(0, ...constantBoxes(b, entry, open).map((c) => -c.x));
}

/** Unwired inputs of a block (where a constant applies). */
export function openInputs(m: PlanModel, b: BlockData): string[] {
  const e = entryOf(m.catalog, b);
  return Object.keys(inputsOf(e, b.params)).filter((p) => !driverOf(m, b.id, p));
}

// -- commands ---------------------------------------------------------------

export interface BlockPatch {
  /** New block id (wires follow); ignored by ``UpdateBlock``. */
  id?: string;
  params?: Record<string, Value>;
  comment?: string;
  neg?: string[];
  expose?: Record<string, ExposeMeta>;
  hand?: Record<string, HandEntry>;
  /** Keep the state across restarts (``false`` is stored, ``true`` removes the field). */
  retain?: boolean;
  /** Block types: params of the block offered as type parameters (param -> label). */
  tparams?: Record<string, string>;
}

/** Replace params and/or comment of one block. */
export class UpdateBlock implements Command {
  label = t("Properties");
  private before: BlockPatch = {};

  constructor(
    readonly id: string,
    readonly patch: BlockPatch,
  ) {}

  private apply(m: PlanModel, p: BlockPatch): void {
    const b = m.block(this.id);
    if (!b) return;
    if (p.params) b.params = structuredClone(p.params);
    if (p.comment !== undefined) {
      if (p.comment) b.comment = p.comment;
      else delete b.comment;
    }
    if (p.neg) {
      if (p.neg.length) b.neg = [...p.neg];
      else delete b.neg;
    }
    if (p.expose) {
      if (Object.keys(p.expose).length) b.expose = structuredClone(p.expose);
      else delete b.expose;
    }
    if (p.hand) {
      if (Object.keys(p.hand).length) b.hand = structuredClone(p.hand);
      else delete b.hand;
    }
    if (p.retain !== undefined) {
      if (p.retain) delete b.retain;
      else b.retain = false;
    }
    if (p.tparams) {
      if (Object.keys(p.tparams).length) b.tparams = structuredClone(p.tparams);
      else delete b.tparams;
    }
  }

  do(m: PlanModel): void {
    const b = m.block(this.id);
    if (!b) return;
    this.before = {};
    if (this.patch.params) this.before.params = structuredClone(b.params);
    if (this.patch.comment !== undefined) this.before.comment = b.comment ?? "";
    if (this.patch.neg) this.before.neg = [...(b.neg ?? [])];
    if (this.patch.expose) this.before.expose = structuredClone(b.expose ?? {});
    if (this.patch.hand) this.before.hand = structuredClone(b.hand ?? {});
    if (this.patch.retain !== undefined) this.before.retain = b.retain !== false;
    if (this.patch.tparams) this.before.tparams = structuredClone(b.tparams ?? {});
    this.apply(m, this.patch);
  }

  undo(m: PlanModel): void {
    this.apply(m, this.before);
  }
}

/** Set (``value``) or reset (``undefined``) the constant of an input port. */
export function constantCommand(m: PlanModel, id: string, port: string, value: Value | undefined): UpdateBlock | null {
  const b = m.block(id);
  if (!b) return null;
  const params = { ...b.params };
  if (value === undefined) delete params[port];
  else params[port] = value;
  const cmd = new UpdateBlock(id, { params });
  cmd.label = t("Constant");
  return cmd;
}

/**
 * Change the input count of a variadic block; removed inputs lose their wire, constant and
 * negation (one undo step). Null if the block is not variadic or ``n`` is out of range.
 */
export function inputCountCommand(m: PlanModel, id: string, n: number): Batch | null {
  const b = m.block(id);
  const e = b && entryOf(m.catalog, b);
  const v = e?.variadic;
  if (!b || !e || !v || n < v.min || n > v.max || n === inputCount(e, b.params)) return null;
  const keep = new Set(Object.keys(inputsOf(e, { [N_INPUTS]: n })));
  const gone = (p: string) => p in e.inputs && !keep.has(p);
  const params = Object.fromEntries(Object.entries(b.params).filter(([k]) => !gone(k)));
  if (n === v.min) delete params[N_INPUTS];
  else params[N_INPUTS] = n;
  const cmds = [];
  const wires = m.plan.wires.filter((w) => w.to[0] === id && gone(w.to[1]));
  if (wires.length) cmds.push(new ChangeWires(wires, []));
  cmds.push(new UpdateBlock(id, { params, neg: (b.neg ?? []).filter((p) => !gone(p)) }));
  return new Batch(cmds, n > inputCount(e, b.params) ? t("Add input") : t("Remove input"));
}

export type PlanSettings = Pick<PlanData, "name" | "mode" | "cycle_ms" | "enabled"> & { group?: string };

export class SetPlanSettings implements Command {
  label = "Planeinstellungen";
  private before: Partial<PlanSettings> = {};

  constructor(readonly patch: Partial<PlanSettings>) {}

  do(m: PlanModel): void {
    const p = m.plan as unknown as Record<string, unknown>;
    this.before = Object.fromEntries(Object.keys(this.patch).map((k) => [k, p[k]]));
    Object.assign(m.plan, this.patch);
  }

  undo(m: PlanModel): void {
    Object.assign(m.plan, this.before);
  }
}

/** Check plan settings; returns German error per field. */
export function validateSettings(s: { name: string; mode: string; cycle_ms: number }): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!s.name.trim()) errors.name = t("Name missing");
  if (s.mode !== "event" && s.mode !== "cycle") errors.mode = t("Unknown mode");
  if (!Number.isInteger(s.cycle_ms) || s.cycle_ms < 10) errors.cycle_ms = "Ganze Zahl ab 10 ms";
  return errors;
}

/** Block that reads or writes an HA entity (``entity_id`` param) but has none chosen yet. */
export function missingEntity(b: BlockData, entry: CatalogEntry | undefined): boolean {
  if (!entry || !("entity_id" in entry.params)) return false;
  if (isActionOutput(entry)) return !String(b.params.service ?? "").includes("."); // entity optional

  const e = b.params.entity_id;
  return typeof e !== "string" || !e.trim();
}

/** OUT_DATA: calls the action in ``service`` with the DATA value as its data. */
export function isActionOutput(entry: CatalogEntry | undefined): boolean {
  return !!entry && entry.inputs.IN === "DATA" && "service" in entry.params && "entity_id" in entry.params;
}

/** Number of blocks still waiting for an entity. */
export function countMissingEntities(blocks: BlockData[], catalog: ReadonlyMap<string, CatalogEntry>): number {
  return blocks.filter((b) => missingEntity(b, entryOf(catalog, b))).length;
}
