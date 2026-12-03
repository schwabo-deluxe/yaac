/** Creating and editing block types: an area as a type, the area replaced by an instance, a type as a sheet. */

import { t } from "../i18n";
import { instanceType, isInstance, USER_PREFIX } from "./block-types";
import { frameContents, frameOwners } from "./frames";
import { AREA_IN, AREA_OUT, FRAME, RASTER } from "./geometry";
import { AddBlocks, type Catalog, type Command, PlanModel, RemoveBlocks } from "./plan-model";
import { emptyPlan, type BlockData, type BlockTypeData, type PlanData, type WireData } from "./types";
import { Batch } from "./wiring";

/** Blocks that read or write entities, page references or the network: not allowed inside a type. */
const FORBIDDEN = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/;
/** Allowed characters of a type id. */
export const TYPE_ID_RE = /^[A-Za-z0-9_]+$/;
/** Where the area lands in the type sheet. */
const ORIGIN = 2 * RASTER;

const isConn = (b: BlockData) => AREA_IN.test(b.type) || AREA_OUT.test(b.type);
const byPos = (a: BlockData, b: BlockData) => a.y - b.y || a.x - b.x;

/** A free type id derived from a name (``Smooth + limit`` -> ``smooth_limit``). */
export function typeIdFor(name: string, taken: Iterable<string>): string {
  const base =
    name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "block";
  const used = new Set(taken);
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}_${n}`)) n++;
  return `${base}_${n}`;
}

/** Problems of the type body: forbidden blocks, exposed or hand-operated inner outputs, connection names. */
function bodyProblems(blocks: BlockData[], ins: BlockData[], outs: BlockData[], ports: Set<string>): string[] {
  const out: string[] = [];
  for (const b of blocks) {
    if (FORBIDDEN.test(b.type)) out.push(t("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: b.id }));
    else if (!ports.has(b.id) && Object.keys(b.expose ?? {}).length) out.push(t("{id}: outputs inside a block type cannot be sensors", { id: b.id }));
    else if (!ports.has(b.id) && Object.keys(b.hand ?? {}).length) out.push(t("{id}: no hand values inside a block type", { id: b.id }));
  }
  if (!ins.length && !outs.length) out.push(t("A block type needs at least one area input or output"));
  for (const side of [ins, outs]) {
    const names = side.map((b) => String(b.params.name ?? "").trim());
    if (names.some((n) => !n)) out.push(t("Every area connection needs a name"));
    const dupes = [...new Set(names.filter((n, i) => n && names.indexOf(n) !== i))];
    if (dupes.length) out.push(t("Connection names used twice: {names}", { names: dupes.join(", ") }));
  }
  return out;
}

/** A copy of a block for a type: no sheet, no sensors or hand values (they stay with the instance). */
function inner(b: BlockData, dx: number, dy: number): BlockData {
  const c = structuredClone(b);
  delete c.sheet;
  delete c.expose;
  delete c.hand;
  c.x += dx;
  c.y += dy;
  return c;
}

function shiftWire(w: WireData, dx: number, dy: number): WireData {
  const c = structuredClone(w);
  if (c.x != null) c.x += dx;
  if (c.xa != null) c.xa += dx;
  if (c.xb != null) c.xb += dx;
  if (c.y != null) c.y += dy;
  return c;
}

export interface AreaType {
  type: BlockTypeData;
  /** Why the area cannot become a type (empty = it can). */
  problems: string[];
}

/** The area ``frameId`` (with everything inside) as block type ``meta``; its own connections are the ports. */
export function areaAsType(m: PlanModel, frameId: string, meta: { id: string; name: string; desc?: string }): AreaType {
  const frame = m.block(frameId);
  if (frame?.type !== FRAME) return { type: { ...meta, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [t("Not an area")] };
  const blocks = m.plan.blocks;
  const members = frameContents(blocks, m.catalog, [frameId]);
  const owners = frameOwners(blocks, m.catalog);
  const own = blocks.filter((b) => owners.get(b.id) === frameId && isConn(b));
  const ins = own.filter((b) => AREA_IN.test(b.type)).sort(byPos);
  const outs = own.filter((b) => AREA_OUT.test(b.type)).sort(byPos);
  const ports = new Set(own.map((b) => b.id));
  const body = blocks.filter((b) => members.has(b.id));
  const problems = bodyProblems(body, ins, outs, ports);
  // wires across the border only through the area's own connections
  const inPorts = new Set(ins.map((b) => b.id));
  const outPorts = new Set(outs.map((b) => b.id));
  for (const w of m.plan.wires) {
    const a = members.has(w.from[0]);
    const b = members.has(w.to[0]);
    if (a === b) continue;
    if (b && !(inPorts.has(w.to[0]) && w.to[1] === "IN"))
      problems.push(t("Wire {from} → {to} enters the area outside its connections", { from: w.from.join("."), to: w.to.join(".") }));
    if (a && !(outPorts.has(w.from[0]) && w.from[1] === "OUT"))
      problems.push(t("Wire {from} → {to} leaves the area outside its connections", { from: w.from.join("."), to: w.to.join(".") }));
  }
  if (!meta.name.trim()) problems.push(t("Name missing"));
  if (!TYPE_ID_RE.test(meta.id)) problems.push(t("Id: only letters, digits and _"));
  // the area moves to the top left of the type sheet, on the raster
  const dx = ORIGIN - Math.round(frame.x / RASTER) * RASTER;
  const dy = ORIGIN - Math.round(frame.y / RASTER) * RASTER;
  const type: BlockTypeData = {
    id: meta.id,
    name: meta.name.trim(),
    desc: meta.desc?.trim() ?? "",
    rev: 0,
    inputs: ins.map((b) => b.id),
    outputs: outs.map((b) => b.id),
    blocks: [inner(frame, dx, dy), ...body.map((b) => inner(b, dx, dy))],
    wires: m.plan.wires.filter((w) => members.has(w.from[0]) && members.has(w.to[0])).map((w) => shiftWire(w, dx, dy)),
  };
  return { type, problems };
}

/**
 * One undo step that replaces the area ``frameId`` with an instance of ``type``: wires into an area
 * input end at the instance port, wires out of an area output start there; negations, sensors and
 * hand values of the connections move to the instance ports.
 */
export function replaceAreaCommand(m: PlanModel, frameId: string, type: BlockTypeData): { cmd: Command; id: string } {
  const frame = m.block(frameId)!;
  const members = frameContents(m.plan.blocks, m.catalog, [frameId]);
  const gone = new Set([frameId, ...members]);
  const id = m.newId(instanceType(type.id));
  const inst: BlockData = { id, type: instanceType(type.id), x: frame.x, y: frame.y, params: {} };
  const neg: string[] = [];
  for (const pid of type.inputs) if (m.block(pid)?.neg?.includes("IN")) neg.push(pid);
  if (neg.length) inst.neg = neg;
  for (const pid of type.outputs) {
    const b = m.block(pid);
    if (b?.expose?.OUT) (inst.expose ??= {})[pid] = structuredClone(b.expose.OUT);
    if (b?.hand?.OUT) (inst.hand ??= {})[pid] = structuredClone(b.hand.OUT);
  }
  if (frame.sheet) inst.sheet = frame.sheet;
  const ins = new Set(type.inputs);
  const outs = new Set(type.outputs);
  const wires: WireData[] = [];
  for (const w of m.plan.wires) {
    const a = gone.has(w.from[0]);
    const b = gone.has(w.to[0]);
    if (a === b) continue;
    if (b && ins.has(w.to[0])) wires.push({ from: w.from, to: [id, w.to[0]], ...(w.delay ? { delay: true } : {}) });
    if (a && outs.has(w.from[0])) wires.push({ from: [id, w.from[0]], to: w.to, ...(w.delay ? { delay: true } : {}) });
  }
  const order = m.plan.blocks.filter((b) => gone.has(b.id)).map((b) => b.id);
  return { cmd: new Batch([new RemoveBlocks(order), new AddBlocks([inst], wires)], t("Replace area with block")), id };
}

/** Editor plan id of a type sheet. */
export const typeSheetId = (typeId: string) => `${USER_PREFIX}${typeId}`;
export const isTypeSheet = (planId: string) => isInstance(planId);

/** A block type as a plan for the editor (one sheet). */
export function typePlan(type: BlockTypeData): PlanData {
  const p = emptyPlan(typeSheetId(type.id), type.name);
  p.rev = type.rev;
  p.blocks = structuredClone(type.blocks);
  p.wires = structuredClone(type.wires);
  return p;
}

/**
 * The inside of instance ``inst`` for the online view: its area inputs carry the instance's
 * constants; ``fed`` lists the inputs (``"<area input>.IN"``) wired outside the instance in
 * ``wired`` (port names), which show no constant.
 */
export function instanceSheet(type: BlockTypeData, inst: BlockData, wired: Set<string>): { plan: PlanData; fed: Set<string> } {
  const plan = typePlan(type);
  const fed = new Set<string>();
  for (const b of plan.blocks) {
    if (!type.inputs.includes(b.id)) continue;
    if (wired.has(b.id)) fed.add(`${b.id}.IN`);
    else if (Object.prototype.hasOwnProperty.call(inst.params, b.id)) b.params = { ...b.params, IN: inst.params[b.id] };
  }
  return { plan, fed };
}

/**
 * The edited type sheet as block type ``base``: the ports are the connections of the outer area (or
 * the ones outside any area when there is no single outer area). Ports keep their order, new ones
 * follow from top to bottom.
 */
export function sheetAsType(plan: PlanData, catalog: Catalog, base: BlockTypeData): AreaType {
  const blocks = plan.blocks.map((b) => {
    const c = structuredClone(b);
    delete c.sheet;
    return c;
  });
  const owners = frameOwners(blocks, catalog);
  const outer = blocks.filter((b) => b.type === FRAME && !owners.has(b.id));
  const main = outer.length === 1 ? outer[0].id : undefined;
  const conns = blocks.filter((b) => isConn(b) && (!owners.has(b.id) || owners.get(b.id) === main));
  const order = (old: string[], side: BlockData[]) => {
    const ids = new Set(side.map((b) => b.id));
    const kept = old.filter((id) => ids.has(id));
    return [...kept, ...side.filter((b) => !kept.includes(b.id)).sort(byPos).map((b) => b.id)];
  };
  const ins = conns.filter((b) => AREA_IN.test(b.type));
  const outs = conns.filter((b) => AREA_OUT.test(b.type));
  const ports = new Set(conns.map((b) => b.id));
  const problems = bodyProblems(blocks, ins, outs, ports);
  if (blocks.some((b) => b.type === instanceType(base.id))) problems.push(t("A block type cannot contain itself"));
  for (const b of blocks) {
    if (ports.has(b.id)) {
      delete b.expose;
      delete b.hand;
    }
  }
  const type: BlockTypeData = {
    id: base.id,
    name: plan.name.trim() || base.name,
    desc: base.desc ?? "",
    rev: base.rev,
    inputs: order(base.inputs, ins),
    outputs: order(base.outputs, outs),
    blocks,
    wires: structuredClone(plan.wires),
  };
  return { type, problems };
}

/** Text of a breaking change for the confirm question: plans and types with their first error. */
export function impactText(impact: { plans: Record<string, string[]>; types: Record<string, string[]> }, planName: (id: string) => string): string {
  const lines = [
    ...Object.entries(impact.plans).map(([id, errs]) => `• ${t("Plan")} ${planName(id)}: ${errs[0] ?? ""}`),
    ...Object.entries(impact.types).map(([id, errs]) => `• ${t("Block type")} ${id}: ${errs[0] ?? ""}`),
  ];
  return lines.join("\n");
}
