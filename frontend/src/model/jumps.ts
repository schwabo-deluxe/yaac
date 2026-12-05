/**
 * Jump marks: a named wire inside one plan (JUMP_OUT_* -> every JUMP_IN_* of the same name).
 * The engine resolves them into wires when the plan is expanded; the editor shows them like page
 * references and converts between wires and jump marks (pure logic, commands for the history).
 */

import { t } from "../i18n";
import { blockSize, ports, RASTER, ROW } from "./geometry";
import { entryOf } from "./code-block";
import { AddBlocks, RemoveBlocks, type Command, type PlanModel } from "./plan-model";
import { sheetOf, sheetsOf, type RefMenuEntry } from "./sheets";
import type { BlockData, PlanData, PortType, WireData } from "./types";
import { Batch, ChangeWires } from "./wiring";

export const JUMP_RE = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/;
export const isJump = (type: string) => JUMP_RE.test(type);
export const isJumpOut = (type: string) => type.startsWith("JUMP_OUT_");
export const isJumpIn = (type: string) => type.startsWith("JUMP_IN_");

export const jumpName = (b: BlockData) => String(b.params.name ?? "").trim();

/** Jump mark type for a port type (INT travels as a number). */
export function jumpKind(type: PortType | undefined): "REAL" | "BOOL" | "TEXT" | "DATA" {
  return type === "BOOL" || type === "TEXT" || type === "DATA" ? type : "REAL";
}

/** Names used by the jump mark sources of a plan (for the name picker: sources first). */
export function jumpNames(p: Pick<PlanData, "blocks">): string[] {
  const outs = p.blocks.filter((b) => isJumpOut(b.type)).map(jumpName);
  const all = p.blocks.filter((b) => isJump(b.type)).map(jumpName);
  return [...new Set([...outs.sort((a, b) => a.localeCompare(b)), ...all])].filter(Boolean);
}

/** Counterparts of a jump mark block in its plan: the source for a JUMP_IN, the targets for a JUMP_OUT. */
export function counterparts(p: Pick<PlanData, "blocks">, id: string): BlockData[] {
  const b = p.blocks.find((x) => x.id === id);
  if (!b || !isJump(b.type) || !jumpName(b)) return [];
  const want = isJumpOut(b.type) ? isJumpIn : isJumpOut;
  return p.blocks.filter((x) => x.id !== id && want(x.type) && jumpName(x) === jumpName(b));
}

/** Edges JUMP_OUT -> JUMP_IN of the same name (the engine wires them): for the editor's loop check. */
export function jumpEdges(p: Pick<PlanData, "blocks">): [string, string][] {
  const src = new Map<string, string>();
  for (const b of p.blocks) if (isJumpOut(b.type) && jumpName(b) && !src.has(jumpName(b))) src.set(jumpName(b), b.id);
  return p.blocks
    .filter((b) => isJumpIn(b.type) && src.has(jumpName(b)))
    .map((b) => [src.get(jumpName(b))!, b.id] as [string, string]);
}

/** One end of a traced wire: the block and the port it reaches. */
export interface Endpoint {
  block: BlockData;
  port: string;
}

/**
 * The block output that feeds input ``port`` of block ``id``, looking through jump marks (any number, across
 * sheets: a JUMP_IN is followed to the JUMP_OUT of its name and on to what feeds that). Undefined when the input is
 * unwired or the chain is broken (no source, loop).
 */
export function traceSource(p: Pick<PlanData, "blocks" | "wires">, id: string, port: string): Endpoint | undefined {
  const byId = new Map(p.blocks.map((b) => [b.id, b]));
  const seen = new Set<string>();
  let w = p.wires.find((x) => x.to[0] === id && x.to[1] === port);
  while (w) {
    const b = byId.get(w.from[0]);
    if (!b) return undefined;
    if (!isJumpIn(b.type)) return { block: b, port: w.from[1] };
    if (seen.has(b.id) || !jumpName(b)) return undefined;
    seen.add(b.id);
    const outs = p.blocks.filter((x) => isJumpOut(x.type) && jumpName(x) === jumpName(b));
    const jo = outs.find((x) => p.wires.some((v) => v.to[0] === x.id && v.to[1] === "IN"));
    if (!jo) return undefined;
    w = p.wires.find((x) => x.to[0] === jo.id && x.to[1] === "IN");
  }
  return undefined;
}

/**
 * Where output ``port`` of block ``id`` ends up, looking through jump marks (a JUMP_OUT continues at every
 * JUMP_IN of its name). ``through`` may name an output to follow past a pass-through block (given the block and the
 * input the value arrives at), e.g. SEL, ROUND; every other block is an endpoint.
 */
export function traceSinks(
  p: Pick<PlanData, "blocks" | "wires">,
  id: string,
  port: string,
  through?: (b: BlockData, inPort: string) => string | undefined,
): Endpoint[] {
  const byId = new Map(p.blocks.map((b) => [b.id, b]));
  const out: Endpoint[] = [];
  const seen = new Set<string>();
  const queue: [string, string][] = [[id, port]];
  while (queue.length) {
    const [bid, bport] = queue.shift()!;
    if (seen.has(`${bid}.${bport}`)) continue;
    seen.add(`${bid}.${bport}`);
    for (const w of p.wires) {
      if (w.from[0] !== bid || w.from[1] !== bport) continue;
      const t = byId.get(w.to[0]);
      if (!t) continue;
      if (isJumpOut(t.type)) {
        for (const ji of p.blocks) if (isJumpIn(ji.type) && jumpName(ji) === jumpName(t) && jumpName(t)) queue.push([ji.id, "OUT"]);
        continue;
      }
      const next = through?.(t, w.to[1]);
      if (next) queue.push([t.id, next]);
      else out.push({ block: t, port: w.to[1] });
    }
  }
  return out;
}

/** A free jump mark name built from ``base`` (letters, digits, _). */
export function freeJumpName(p: Pick<PlanData, "blocks">, base: string, taken: Set<string> = new Set()): string {
  const used = new Set([...p.blocks.filter((b) => isJump(b.type)).map(jumpName), ...taken]);
  const clean = base.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!used.has(clean)) return clean;
  let n = 2;
  while (used.has(`${clean}_${n}`)) n++;
  return `${clean}_${n}`;
}

const portOf = (m: PlanModel, id: string, name: string, dir: "in" | "out") => {
  const b = m.block(id);
  return b && ports(b, entryOf(m.catalog, b)).find((p) => p.name === name && p.dir === dir);
};

const typeOf = (m: PlanModel, id: string, port: string, dir: "in" | "out"): PortType | undefined => {
  const b = m.block(id);
  const e = b && entryOf(m.catalog, b);
  return dir === "out" ? e?.outputs[port] : e?.inputs[port];
};

/**
 * Replace ``wires`` by jump marks: one JUMP_OUT per source output (an existing one of that output
 * is reused) next to the source, one JUMP_IN per wire next to its target. ``sheetOf`` gives the
 * sheet each block will be on (for a move to another sheet). One undo step, behaviour unchanged.
 */
export function wiresToJumps(m: PlanModel, wires: WireData[], sheetOf: (id: string) => string | undefined): Command | null {
  if (!wires.length) return null;
  const blocks: BlockData[] = [];
  const add: WireData[] = [];
  const taken = new Set<string>();
  const names = new Set<string>();
  const outs = new Map<string, string>(); // net -> name
  for (const w of m.plan.wires) {
    const b = m.block(w.to[0]);
    if (b && isJumpOut(b.type) && jumpName(b)) outs.set(`${w.from[0]}.${w.from[1]}`, jumpName(b));
  }
  for (const w of wires) {
    const kind = jumpKind(typeOf(m, w.from[0], w.from[1], "out"));
    const net = `${w.from[0]}.${w.from[1]}`;
    let name = outs.get(net);
    if (!name) {
      name = freeJumpName(m.plan, `${w.from[0]}_${w.from[1]}`, names);
      names.add(name);
      outs.set(net, name);
      const at = portOf(m, w.from[0], w.from[1], "out");
      const jo = m.createBlock(`JUMP_OUT_${kind}`, 0, 0, taken);
      taken.add(jo.id);
      jo.params = { name };
      jo.x = (at?.x ?? 0) + 2 * RASTER;
      jo.y = (at?.y ?? ROW) - ROW;
      const s = sheetOf(w.from[0]);
      if (s) jo.sheet = s;
      blocks.push(jo);
      add.push({ from: [w.from[0], w.from[1]], to: [jo.id, "IN"] });
    }
    const at = portOf(m, w.to[0], w.to[1], "in");
    const ji = m.createBlock(`JUMP_IN_${kind}`, 0, 0, taken);
    taken.add(ji.id);
    ji.params = { name };
    const e = m.catalog.get(ji.type);
    ji.x = (at?.x ?? 0) - (e ? blockSize(e).w : 60) - 2 * RASTER;
    ji.y = (at?.y ?? ROW) - ROW;
    const s = sheetOf(w.to[0]);
    if (s) ji.sheet = s;
    blocks.push(ji);
    add.push({ from: [ji.id, "OUT"], to: [w.to[0], w.to[1]], ...(w.delay ? { delay: true } : {}) });
  }
  return new Batch([new ChangeWires(wires, []), new AddBlocks(blocks, add)], t("Replace with jump mark"));
}

/**
 * Wire a jump mark again: every JUMP_IN of the name on the sheet of the source block is replaced by
 * wires from the source; the JUMP_OUT goes too when no JUMP_IN is left. Returns an error text when
 * nothing can be wired (no source wire, or every target is on another sheet).
 */
export function jumpToWires(m: PlanModel, id: string): Command | string {
  const sheet = (x: BlockData) => sheetOf(m.plan, x);
  const b = m.block(id);
  if (!b || !isJump(b.type)) return t("Not a jump mark");
  const name = jumpName(b);
  const jo = isJumpOut(b.type) ? b : m.plan.blocks.find((x) => isJumpOut(x.type) && jumpName(x) === name);
  const feed = jo && m.plan.wires.find((w) => w.to[0] === jo.id && w.to[1] === "IN");
  if (!jo || !feed) return t("The jump mark has no wired source");
  const src = m.block(feed.from[0]);
  const home = sheet(src ?? jo);
  const ins = m.plan.blocks.filter((x) => isJumpIn(x.type) && jumpName(x) === name);
  const here = ins.filter((x) => sheet(x) === home);
  // a JUMP_IN rewires only itself, a JUMP_OUT all its targets on its sheet
  const pick = isJumpIn(b.type) ? here.filter((x) => x.id === b.id) : here;
  if (!pick.length) return t("The targets are on other sheets: move them to the sheet of the source first");
  const ids = new Set(pick.map((x) => x.id));
  const add: WireData[] = m.plan.wires
    .filter((w) => ids.has(w.from[0]))
    .map((w) => ({ from: [feed.from[0], feed.from[1]], to: [w.to[0], w.to[1]], ...(w.delay || feed.delay ? { delay: true } : {}) }));
  const remove = [...ids];
  if (ins.length === pick.length) remove.push(jo.id);
  return new Batch([new RemoveBlocks(remove), new ChangeWires([], add)], t("Wire jump mark"));
}

export interface JumpLink {
  /** Short text under the block, e.g. "→ 2 targets" or "← jal_sun". */
  label: string;
  ok: boolean;
  /** the counterparts (source for a JUMP_IN, targets for a JUMP_OUT) */
  targets: BlockData[];
}

/** What each jump mark block of ``p`` is linked to (counterparts by name, in this plan only). */
export function jumpLinks(p: PlanData): Map<string, JumpLink> {
  const out = new Map<string, JumpLink>();
  const sheets = sheetsOf(p);
  const sheetName = (b: BlockData) => {
    const s = sheetOf(p, b);
    return sheets.find((x) => x.id === s)?.name || s;
  };
  for (const b of p.blocks) {
    if (!isJump(b.type)) continue;
    const others = counterparts(p, b.id);
    const isOut = isJumpOut(b.type);
    const arrow = isOut ? "→" : "←";
    const same = (o: BlockData) => sheetOf(p, o) === sheetOf(p, b);
    let label: string;
    if (!jumpName(b)) label = t("no name");
    else if (!others.length) label = isOut ? t("→ (unused)") : t("← no source!");
    else if (isOut && others.length > 1) label = t("{arrow} {n} targets", { arrow, n: others.length });
    else if (!isOut && others.length > 1) label = t("← {n} senders", { n: others.length });
    else if (!same(others[0])) label = `${arrow} ${sheetName(others[0])}`;
    else if (isOut) label = `${arrow} ${others[0].id}`;
    else {
      // same sheet: name the block that feeds the source
      const feed = p.wires.find((w) => w.to[0] === others[0].id && w.to[1] === "IN");
      label = `${arrow} ${feed ? feed.from[0] : others[0].id}`;
    }
    out.set(b.id, { label, ok: !!jumpName(b) && (isOut || others.length === 1), targets: others });
  }
  return out;
}

/** Counterparts of jump mark ``id`` for the jump menu: those on the shown sheet first. */
export function jumpMenu(p: PlanData, id: string, shown: string): RefMenuEntry[] {
  const sheets = sheetsOf(p);
  return counterparts(p, id)
    .map((b) => {
      const s = sheetOf(p, b);
      return { label: `${sheets.find((x) => x.id === s)?.name || s} / ${b.id}`, plan_id: p.id, sheet: s, block_id: b.id, current: s === shown };
    })
    .sort((a, b) => Number(b.current) - Number(a.current) || a.label.localeCompare(b.label, undefined, { numeric: true }));
}

/** Blocks to highlight: the counterparts of the jump marks among ``ids`` (selected or hovered). */
export function hotJumps(p: Pick<PlanData, "blocks">, ids: Iterable<string>): Set<string> {
  const out = new Set<string>();
  for (const id of ids) for (const b of counterparts(p, id)) out.add(b.id);
  return out;
}

/** Hue (0..359) from a jump mark name: the blocks of one mark share a colour. */
export function jumpHue(name: string): number {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}
