/** Block types ("My blocks"): an area saved as a block; instances are blocks of type ``USER:<id>``. */

import { typeDefault } from "./params";
import { entryOf } from "./code-block";
import type { BlockTypeData, CatalogEntry, PlanData, PortType, TypePort, Value } from "./types";

export const USER_PREFIX = "USER:";
/** Library category of block types. */
export const USER_CATEGORY = "user";
const USER_COLOR = "#5c6bc0";

export function isInstance(type: string): boolean {
  return type.startsWith(USER_PREFIX);
}

export function instanceType(typeId: string): string {
  return USER_PREFIX + typeId;
}

/** Ports of a type: from the backend (``ports``) or, for a type not saved yet, from its area connections. */
export function typePorts(t: BlockTypeData): { inputs: TypePort[]; outputs: TypePort[] } {
  if (t.ports) return t.ports;
  const byId = new Map(t.blocks.map((b) => [b.id, b]));
  const port = (id: string): TypePort => {
    const b = byId.get(id);
    const suffix = b?.type.slice(b.type.lastIndexOf("_") + 1);
    const type: PortType = suffix === "BOOL" || suffix === "TEXT" || suffix === "DATA" ? suffix : "REAL";
    return { id, label: String(b?.params.name ?? id), type };
  };
  return { inputs: t.inputs.map(port), outputs: t.outputs.map(port) };
}

/** Prefix of an instance param that overrides a type parameter: ``@<inner block>.<param>``. */
export const TP_PREFIX = "@";

/** A param of an inner block that the type offers to its instances. */
export interface TypeParam {
  /** The instance param (``@block.param``). */
  id: string;
  block: string;
  param: string;
  label: string;
}

/** Type parameters of a type, from the marks on its inner blocks (``tparams``), in block order. */
export function typeParams(t: BlockTypeData): TypeParam[] {
  return t.blocks.flatMap((b) =>
    Object.entries(b.tparams ?? {}).map(([param, label]) => ({ id: `${TP_PREFIX}${b.id}.${param}`, block: b.id, param, label: label.trim() || param })),
  );
}

type ParamParts = { [K in "params" | "meta" | "port_desc" | "labels"]-?: NonNullable<CatalogEntry[K]> };

/** Params, metadata and labels the type parameters add to the instance entry (value = the type's own). */
function paramEntries(t: BlockTypeData, catalog?: Map<string, CatalogEntry>): ParamParts {
  const out: ParamParts = { params: {}, meta: {}, port_desc: {}, labels: {} };
  const byId = new Map(t.blocks.map((b) => [b.id, b]));
  for (const p of typeParams(t)) {
    const b = byId.get(p.block);
    const inner = b && catalog?.get(b.type);
    const own = b?.params[p.param];
    out.params[p.id] = own !== undefined ? own : (inner?.params[p.param] ?? null);
    out.labels[p.id] = p.label;
    const meta = inner?.meta[p.param];
    if (meta) out.meta[p.id] = { ...meta };
    const desc = inner?.port_desc[p.param];
    if (desc) out.port_desc[p.id] = desc;
  }
  return out;
}

/**
 * Catalog entry of a block type: ports in order, labelled with the area connection names; the input
 * constant defaults to the constant of the area input inside the type.
 */
export function typeEntry(t: BlockTypeData, catalog?: Map<string, CatalogEntry>): CatalogEntry {
  const { inputs, outputs } = typePorts(t);
  const bundles = catalog ? typeBundles(t, inputs, outputs, catalog) : undefined;
  const byId = new Map(t.blocks.map((b) => [b.id, b]));
  const inDefault = (p: TypePort): Value => {
    const v = byId.get(p.id)?.params.IN;
    return v === undefined || v === null ? typeDefault(p.type) : v;
  };
  const tp = paramEntries(t, catalog);
  const labels = { ...Object.fromEntries([...inputs, ...outputs].map((p) => [p.id, p.label])), ...tp.labels };
  return {
    type: instanceType(t.id),
    category: USER_CATEGORY,
    symbol: t.name || t.id,
    color: USER_COLOR,
    doc: "",
    title: t.name || t.id,
    desc: t.desc ?? "",
    // the comment of the area connection inside the type describes the port
    port_desc: { ...Object.fromEntries([...inputs, ...outputs].flatMap((p) => { const c = byId.get(p.id)?.comment?.trim(); return c ? [[p.id, c]] : []; })), ...tp.port_desc },
    labels,
    inputs: Object.fromEntries(inputs.map((p) => [p.id, p.type])),
    outputs: Object.fromEntries(outputs.map((p) => [p.id, p.type])),
    params: tp.params,
    input_defaults: Object.fromEntries(inputs.map((p) => [p.id, inDefault(p)])),
    meta: tp.meta,
    ...(bundles ? { bundles } : {}),
    ...learnOf(t, new Set(inputs.map((p) => p.id)), new Set(outputs.map((p) => p.id))),
  };
}

/** A SETPOINT_LEARN inside with a curve as type param: how the instance reaches its curves (see ``CatalogEntry.learn``). */
function learnOf(t: BlockTypeData, ins: Set<string>, outs: Set<string>): Pick<CatalogEntry, "learn"> {
  const b = t.blocks.find((x) => x.type === "SETPOINT_LEARN" && x.tparams && ("curve_heat" in x.tparams || "curve_cool" in x.tparams));
  if (!b) return {};
  const outputs: Record<string, string> = {};
  for (const port of ["CURVE_HEAT", "CURVE_COOL"]) {
    const w = t.wires.find((x) => x.from[0] === b.id && x.from[1] === port && outs.has(x.to[0]));
    if (w) outputs[port] = w.to[0];
  }
  const at = t.wires.find((x) => x.to[0] === b.id && x.to[1] === "AT" && ins.has(x.from[0]))?.from[0];
  return { learn: { prefix: `${TP_PREFIX}${b.id}.`, ...(at ? { at } : {}), outputs } };
}

/**
 * DATA ports of a type that carry a bundle (drawn as one): an input whose area connection feeds a
 * bundle input inside, an output fed by a bundle output inside (e.g. a settings block).
 */
function typeBundles(
  t: BlockTypeData,
  inputs: TypePort[],
  outputs: TypePort[],
  catalog: Map<string, CatalogEntry>,
): { in?: string[]; out?: string[] } | undefined {
  const byId = new Map(t.blocks.map((b) => [b.id, b]));
  const flag = (id: string, dir: "in" | "out", port: string) => {
    const b = byId.get(id);
    return !!(b && catalog.get(b.type)?.bundles?.[dir]?.includes(port));
  };
  const ins = inputs
    .filter((p) => p.type === "DATA" && t.wires.some((w) => w.from[0] === p.id && flag(w.to[0], "in", w.to[1])))
    .map((p) => p.id);
  const outs = outputs
    .filter((p) => p.type === "DATA" && t.wires.some((w) => w.to[0] === p.id && flag(w.from[0], "out", w.from[1])))
    .map((p) => p.id);
  if (!ins.length && !outs.length) return undefined;
  return { ...(ins.length ? { in: ins } : {}), ...(outs.length ? { out: outs } : {}) };
}

/** The built-in catalog plus one entry per block type (types replace older entries of the same type). */
export function withTypes(catalog: CatalogEntry[], types: BlockTypeData[]): CatalogEntry[] {
  const map = new Map(catalog.map((e) => [e.type, e]));
  // nested types: the entries of the other types first, so a bundle passed through one is seen
  for (const t of types) map.set(instanceType(t.id), typeEntry(t, map));
  return [...catalog.filter((e) => !isInstance(e.type)), ...types.map((t) => typeEntry(t, map))];
}

/** Short symbol for lists (library, quick add): block types show the initials of their name. */
export function badge(e: CatalogEntry): string {
  if (!isInstance(e.type)) return e.symbol;
  const words = e.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const s = words.length > 1 ? words.map((w) => w[0]).join("") : (words[0] ?? e.symbol);
  return s.slice(0, 3).toUpperCase();
}

/**
 * Instance entry with its stale ports: ports the type no longer has but wires of ``plan`` still use
 * (on any instance of that type). They stay visible, marked, until the wires are removed.
 */
export function staleEntry(base: CatalogEntry, plan: PlanData, catalog: Map<string, CatalogEntry>): CatalogEntry {
  const ids = new Set(plan.blocks.filter((b) => b.type === base.type).map((b) => b.id));
  if (!ids.size) return base;
  const typeAt = (id: string, port: string, dir: "in" | "out"): PortType => {
    const e = entryOf(catalog, plan.blocks.find((b) => b.id === id));
    return (dir === "in" ? e?.inputs[port] : e?.outputs[port]) ?? "REAL";
  };
  const ins: Record<string, PortType> = {};
  const outs: Record<string, PortType> = {};
  for (const w of plan.wires) {
    if (ids.has(w.to[0]) && !(w.to[1] in base.inputs)) ins[w.to[1]] ??= typeAt(w.from[0], w.from[1], "out");
    if (ids.has(w.from[0]) && !(w.from[1] in base.outputs)) outs[w.from[1]] ??= typeAt(w.to[0], w.to[1], "in");
  }
  const stale = [...Object.keys(ins), ...Object.keys(outs)];
  if (!stale.length) return base;
  return { ...base, inputs: { ...base.inputs, ...ins }, outputs: { ...base.outputs, ...outs }, stale };
}
