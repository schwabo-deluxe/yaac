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
    const type: PortType = b?.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id, label: String(b?.params.name ?? id), type };
  };
  return { inputs: t.inputs.map(port), outputs: t.outputs.map(port) };
}

/**
 * Catalog entry of a block type: ports in order, labelled with the area connection names; the input
 * constant defaults to the constant of the area input inside the type.
 */
export function typeEntry(t: BlockTypeData): CatalogEntry {
  const { inputs, outputs } = typePorts(t);
  const byId = new Map(t.blocks.map((b) => [b.id, b]));
  const inDefault = (p: TypePort): Value => {
    const v = byId.get(p.id)?.params.IN;
    return v === undefined || v === null ? typeDefault(p.type) : v;
  };
  const labels = Object.fromEntries([...inputs, ...outputs].map((p) => [p.id, p.label]));
  return {
    type: instanceType(t.id),
    category: USER_CATEGORY,
    symbol: t.name || t.id,
    color: USER_COLOR,
    doc: "",
    title: t.name || t.id,
    desc: t.desc ?? "",
    port_desc: {},
    labels,
    inputs: Object.fromEntries(inputs.map((p) => [p.id, p.type])),
    outputs: Object.fromEntries(outputs.map((p) => [p.id, p.type])),
    params: {},
    input_defaults: Object.fromEntries(inputs.map((p) => [p.id, inDefault(p)])),
    meta: {},
  };
}

/** The built-in catalog plus one entry per block type (types replace older entries of the same type). */
export function withTypes(catalog: CatalogEntry[], types: BlockTypeData[]): CatalogEntry[] {
  return [...catalog.filter((e) => !isInstance(e.type)), ...types.map(typeEntry)];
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
