/** Mutable plan state + undoable commands. No DOM, no rendering. */

import { t } from "../i18n";
import { blockRect, containsRect, FRAME, intersects, type Rect } from "./geometry";
import { isInstance, USER_PREFIX } from "./block-types";
import type { RefRename } from "./sheets";
import { planDiff, planHash, StoredCommand, type StoredStep, type UndoStore } from "./undo-store";
import type { BlockData, CatalogEntry, PlanData, WireData } from "./types";
import { entryOf } from "./code-block";
import { newWebhookId, WEBHOOK } from "./webhook";

export type Catalog = Map<string, CatalogEntry>;

export function catalogMap(entries: CatalogEntry[]): Catalog {
  return new Map(entries.map((e) => [e.type, e]));
}

export class PlanModel {
  plan: PlanData;
  /** Bumped on every change; views compare it to decide re-rendering. */
  version = 0;
  /** Renames of linked reference inputs in other plans, written on the next save. */
  pendingRefRenames: RefRename[] = [];
  /** Block id changes since the last save (undo adds the inverse), see ``composeRenames``. */
  renameLog: { from: string; to: string }[] = [];
  private listeners = new Set<() => void>();

  constructor(
    plan: PlanData,
    readonly catalog: Catalog,
  ) {
    this.plan = structuredClone(plan);
  }

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  changed(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  block(id: string): BlockData | undefined {
    return this.plan.blocks.find((b) => b.id === id);
  }

  /** New unique id like ``ton3`` for the given block type. */
  newId(type: string, taken: Set<string> = new Set()): string {
    // block types: the type id (``USER:heat_ctl`` -> ``heat_ctl1``)
    const base = isInstance(type) ? type.slice(USER_PREFIX.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : type.toLowerCase().replace(/[^a-z0-9]/g, "");
    const used = new Set([...this.plan.blocks.map((b) => b.id), ...taken]);
    let n = 1;
    while (used.has(`${base}${n}`)) n++;
    return `${base}${n}`;
  }

  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(type: string, x: number, y: number, taken?: Set<string>): BlockData {
    const entry = this.catalog.get(type);
    if (!entry) throw new Error(`unknown block type ${type}`);
    // code blocks store code and ports from the start (they are edited, not just overridden)
    const params: BlockData["params"] = entry.code ? structuredClone(entry.params) : {};
    // a webhook gets its secret id at once, so its URL is known before the first save
    if (type === WEBHOOK) params.webhook_id = newWebhookId();
    return { id: this.newId(type, taken), type, x, y, params };
  }

  wiresOf(ids: Set<string>): WireData[] {
    return this.plan.wires.filter((w) => ids.has(w.from[0]) || ids.has(w.to[0]));
  }

  blocksIn(rect: Rect): string[] {
    return this.plan.blocks
      .filter((b) => {
        const r = blockRect(b, entryOf(this.catalog, b));
        // an area (FRAME) only when it lies completely inside, so a marquee within it picks its blocks
        return b.type === FRAME ? containsRect(rect, r) : intersects(rect, r);
      })
      .map((b) => b.id);
  }

  bounds(ids?: Set<string>): Rect {
    const blocks = ids ? this.plan.blocks.filter((b) => ids.has(b.id)) : this.plan.blocks;
    if (!blocks.length) return { x: 0, y: 0, w: 0, h: 0 };
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const b of blocks) {
      const r = blockRect(b, entryOf(this.catalog, b));
      x1 = Math.min(x1, r.x); y1 = Math.min(y1, r.y);
      x2 = Math.max(x2, r.x + r.w); y2 = Math.max(y2, r.y + r.h);
    }
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }

  toJSON(): PlanData {
    return structuredClone(this.plan);
  }
}

/** Allowed block ids: letters, digits, underscore. */
export const BLOCK_ID_RE = /^[A-Za-z0-9_]+$/;

/** Why ``to`` cannot replace the id ``from`` (null = ok). */
export function blockIdError(m: PlanModel, from: string, to: string): string | null {
  if (!BLOCK_ID_RE.test(to)) return t("Only letters, digits and _");
  if (to !== from && m.block(to)) return t("Block id already used");
  return null;
}

// -- commands ---------------------------------------------------------------

export interface Command {
  label: string;
  do(m: PlanModel): void;
  undo(m: PlanModel): void;
}

/**
 * Net renames of a change log: ``{old id: new id}`` as the stored plan knew the blocks (a -> b -> c is
 * a -> c, a -> b -> a is nothing). The server moves retained states and Home Assistant entities with it.
 */
export function composeRenames(log: { from: string; to: string }[]): Record<string, string> {
  const net = new Map<string, string>(); // original id -> current id
  for (const { from, to } of log) {
    const origin = [...net].find(([, cur]) => cur === from)?.[0] ?? from;
    if (origin === to) net.delete(origin);
    else net.set(origin, to);
  }
  return Object.fromEntries(net);
}

/** Change a block id; its wires follow. */
export class RenameBlock implements Command {
  label = t("Rename block");

  constructor(
    readonly from: string,
    readonly to: string,
  ) {}

  private swap(m: PlanModel, a: string, b: string): void {
    const blk = m.block(a);
    if (!blk) return;
    blk.id = b;
    m.renameLog.push({ from: a, to: b });
    for (const w of m.plan.wires) {
      if (w.from[0] === a) w.from = [b, w.from[1]];
      if (w.to[0] === a) w.to = [b, w.to[1]];
    }
    const signals = m.plan.sim?.signals; // the test signal follows the block
    if (signals && a in signals) {
      signals[b] = signals[a];
      delete signals[a];
    }
  }

  do(m: PlanModel): void {
    this.swap(m, this.from, this.to);
  }

  undo(m: PlanModel): void {
    this.swap(m, this.to, this.from);
  }
}

export class AddBlocks implements Command {
  label = t("Add blocks");
  constructor(
    readonly blocks: BlockData[],
    readonly wires: WireData[] = [],
  ) {}

  do(m: PlanModel): void {
    m.plan.blocks.push(...structuredClone(this.blocks));
    m.plan.wires.push(...structuredClone(this.wires));
  }

  undo(m: PlanModel): void {
    const ids = new Set(this.blocks.map((b) => b.id));
    m.plan.blocks = m.plan.blocks.filter((b) => !ids.has(b.id));
    m.plan.wires = m.plan.wires.filter((w) => !this.wires.some((x) => sameWire(x, w)));
  }
}

export class RemoveBlocks implements Command {
  label = t("Delete blocks");
  private removed: { index: number; block: BlockData }[] = [];
  private removedWires: { index: number; wire: WireData }[] = [];

  constructor(readonly ids: string[]) {}

  do(m: PlanModel): void {
    const ids = new Set(this.ids);
    this.removed = [];
    this.removedWires = [];
    m.plan.blocks.forEach((block, index) => ids.has(block.id) && this.removed.push({ index, block }));
    m.plan.wires.forEach(
      (wire, index) => (ids.has(wire.from[0]) || ids.has(wire.to[0])) && this.removedWires.push({ index, wire }),
    );
    m.plan.blocks = m.plan.blocks.filter((b) => !ids.has(b.id));
    m.plan.wires = m.plan.wires.filter((w) => !ids.has(w.from[0]) && !ids.has(w.to[0]));
  }

  undo(m: PlanModel): void {
    for (const { index, block } of this.removed) m.plan.blocks.splice(index, 0, block);
    for (const { index, wire } of this.removedWires) m.plan.wires.splice(index, 0, wire);
  }
}

export class MoveBlocks implements Command {
  label = t("Move");
  constructor(
    readonly ids: string[],
    readonly dx: number,
    readonly dy: number,
  ) {}

  private shift(m: PlanModel, dx: number, dy: number): void {
    const ids = new Set(this.ids);
    for (const b of m.plan.blocks) {
      if (ids.has(b.id)) {
        b.x += dx;
        b.y += dy;
      }
    }
  }

  do(m: PlanModel): void {
    this.shift(m, this.dx, this.dy);
  }

  undo(m: PlanModel): void {
    this.shift(m, -this.dx, -this.dy);
  }
}

export function sameWire(a: WireData, b: WireData): boolean {
  return a.from[0] === b.from[0] && a.from[1] === b.from[1] && a.to[0] === b.to[0] && a.to[1] === b.to[1];
}

/** Commands that are one undo step (the Batch of wiring.ts, which cannot be imported here). */
class Steps implements Command {
  constructor(
    readonly cmds: Command[],
    readonly label: string,
  ) {}
  do(m: PlanModel): void {
    for (const c of this.cmds) c.do(m);
  }
  undo(m: PlanModel): void {
    for (const c of [...this.cmds].reverse()) c.undo(m);
  }
}

// -- history ----------------------------------------------------------------

export class History {
  private done: Command[] = [];
  private undone: Command[] = [];
  private store?: UndoStore;
  private steps = new WeakMap<Command, StoredStep>();
  private savedRev?: number;

  constructor(
    readonly model: PlanModel,
    readonly limit = 200,
  ) {
    this.savedHash = planHash(model.plan);
  }

  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(store: UndoStore): void {
    for (const step of store.load(this.model.plan)) {
      const cmd = new StoredCommand(step);
      this.steps.set(cmd, step);
      this.done.push(cmd);
    }
    this.store = store;
    this.markSaved();
  }

  /** Called after every command: a follow-up change that joins the same undo step (e.g. jump marks for cross-sheet wires). */
  fixup?: (m: PlanModel) => Command | null;

  run(cmd: Command): void {
    const before = this.store ? structuredClone(this.model.plan) : null;
    cmd.do(this.model);
    const fix = this.fixup?.(this.model);
    if (fix) {
      fix.do(this.model);
      cmd = new Steps([cmd, fix], cmd.label);
    }
    if (before)
      this.steps.set(cmd, { label: cmd.label, d: planDiff(before, this.model.plan), h: planHash(this.model.plan), t: Date.now() });
    this.done.push(cmd);
    if (this.done.length > this.limit) this.done.shift();
    this.undone = [];
    this.stamp++;
    this.flush();
    this.model.changed();
  }

  undo(): boolean {
    const cmd = this.done.pop();
    if (!cmd) return false;
    cmd.undo(this.model);
    this.undone.push(cmd);
    this.stamp++;
    this.flush();
    this.model.changed();
    return true;
  }

  redo(): boolean {
    const cmd = this.undone.pop();
    if (!cmd) return false;
    cmd.do(this.model);
    this.done.push(cmd);
    this.stamp++;
    this.flush();
    this.model.changed();
    return true;
  }

  /** Write the steps that lead to the current plan to the store. */
  private flush(): void {
    if (!this.store) return;
    let start = this.done.length;
    while (start > 0 && this.steps.has(this.done[start - 1])) start--;
    const cmds = this.done.slice(start);
    const n = this.savedAt ? cmds.indexOf(this.savedAt) + 1 : 0;
    this.store.save(
      cmds.map((c) => this.steps.get(c)!),
      this.savedRev !== undefined && n ? { rev: this.savedRev, n } : undefined,
    );
  }

  get canUndo(): boolean {
    return this.done.length > 0;
  }

  get canRedo(): boolean {
    return this.undone.length > 0;
  }

  /** The last step is a move of blocks (online only such steps can be undone). */
  get canUndoMove(): boolean {
    return this.done.at(-1) instanceof MoveBlocks;
  }

  /** The next redo step is a move of blocks. */
  get canRedoMove(): boolean {
    return this.undone.at(-1) instanceof MoveBlocks;
  }

  /**
   * True when there are changes since the last ``markSaved``. Changes that cancel out (add + delete, a value
   * set back) leave the plan as saved: when the undo position differs, the content is compared (hash, cached
   * per step).
   */
  get dirty(): boolean {
    if (this.done.at(-1) === this.savedAt) return false;
    if (this.savedHash === undefined) return true;
    if (this.hashAt !== this.stamp) {
      this.hashAt = this.stamp;
      this.hashDirty = planHash(this.model.plan) !== this.savedHash;
    }
    return this.hashDirty;
  }

  private savedAt: Command | undefined;
  private savedHash: string | undefined;
  /** Counts every step done, undone or redone (cache key of ``dirty``). */
  private stamp = 0;
  private hashAt = -1;
  private hashDirty = false;

  markSaved(): void {
    this.savedAt = this.done.at(-1);
    this.savedRev = this.model.plan.rev;
    this.savedHash = planHash(this.model.plan);
    this.hashAt = -1;
    this.flush();
  }
}
