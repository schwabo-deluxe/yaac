/**
 * Python code block (PY): ports per instance from ``params.ports``, port list editing, limits and
 * server check results. Pure, no DOM; mirrors ``blocks/code.py``.
 */

import type { BlockData, CatalogEntry, CodeInfo, PortType, Value } from "./types";

export type Side = "in" | "out";
export type InvalidMode = "skip" | "none" | "last" | "default";

/** One port definition as stored in ``params.ports``. */
export interface CodePort {
  name: string;
  type: PortType;
  /** Inputs only: what an invalid value does (default ``skip``). */
  invalid?: InvalidMode;
  /** Inputs only, mode ``default``: the value used instead. */
  default?: Value;
}

export interface CodePorts {
  in: CodePort[];
  out: CodePort[];
}

const PORT_TYPES: PortType[] = ["BOOL", "REAL", "INT", "TEXT", "DATA"];
const KEYWORDS = new Set(
  ("False None True and as assert async await break class continue def del elif else except finally for from global if " +
    "import in is lambda nonlocal not or pass raise return try while with yield").split(" "),
);

/** Port name rule of the engine: a Python name, not a keyword, not starting with ``_``, not reserved. */
export function validPortName(name: string, reserved: readonly string[]): boolean {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(name) && !KEYWORDS.has(name) && !reserved.includes(name);
}

/** Well-formed port definitions of one side (like ``port_list``: bad and duplicate ones are skipped). */
export function portList(params: Record<string, Value> | undefined, side: Side, reserved: readonly string[] = []): CodePort[] {
  const ports = params?.ports;
  const raw = ports && typeof ports === "object" && !Array.isArray(ports) ? ports[side] : undefined;
  const seen = new Set<string>();
  const out: CodePort[] = [];
  for (const p of Array.isArray(raw) ? raw : []) {
    if (!p || typeof p !== "object" || Array.isArray(p)) continue;
    const name = p.name;
    const type = (p.type ?? "REAL") as PortType;
    if (typeof name !== "string" || !validPortName(name, reserved) || seen.has(name) || !PORT_TYPES.includes(type)) continue;
    seen.add(name);
    out.push({ ...(p as unknown as CodePort), type });
  }
  return out;
}

const cache = new WeakMap<object, { base: CatalogEntry; entry: CatalogEntry }>();

/** Catalog entry of one code block instance: the base entry with the ports of ``params``. */
export function codeEntry(base: CatalogEntry, own: Record<string, Value> | undefined): CatalogEntry {
  const params = own && "ports" in own ? own : base.params; // like the engine: block params over the defaults
  const key = params?.ports;
  const hit = key && typeof key === "object" ? cache.get(key) : undefined;
  if (hit && hit.base === base) return hit.entry;
  const reserved = base.code?.reserved ?? [];
  const side = (s: Side) => Object.fromEntries(portList(params, s, reserved).map((p) => [p.name, p.type]));
  const entry: CatalogEntry = { ...base, inputs: side("in"), outputs: side("out") };
  if (key && typeof key === "object") cache.set(key, { base, entry });
  return entry;
}

/** Catalog entry of a block: per instance for code blocks, else the catalog entry of its type. */
export function entryOf(catalog: ReadonlyMap<string, CatalogEntry>, b: Pick<BlockData, "type" | "params"> | undefined): CatalogEntry | undefined {
  if (!b) return undefined;
  const e = catalog.get(b.type);
  return e?.code ? codeEntry(e, b.params) : e;
}

// -- port list editing --------------------------------------------------------

/** Ports as edited in the dialog: ``from`` is the stored name (undefined = new port). */
export interface EditPort extends CodePort {
  from?: string;
}

export function editPorts(params: Record<string, Value>, reserved: readonly string[]): { in: EditPort[]; out: EditPort[] } {
  const side = (s: Side) => portList(params, s, reserved).map((p) => ({ ...p, from: p.name }));
  return { in: side("in"), out: side("out") };
}

/** A free port name (``x``, ``x2`` ... for inputs, ``y`` ... for outputs). */
export function freeName(ports: { in: EditPort[]; out: EditPort[] }, side: Side): string {
  const used = new Set([...ports.in, ...ports.out].map((p) => p.name));
  const stem = side === "in" ? "x" : "y";
  if (!used.has(stem)) return stem;
  for (let i = 2; ; i++) if (!used.has(`${stem}${i}`)) return `${stem}${i}`;
}

export function addPort(ports: { in: EditPort[]; out: EditPort[] }, side: Side, max: number): { in: EditPort[]; out: EditPort[] } {
  if (ports[side].length >= max) return ports;
  return { ...ports, [side]: [...ports[side], { name: freeName(ports, side), type: "REAL" }] };
}

export function removePort(ports: { in: EditPort[]; out: EditPort[] }, side: Side, i: number): { in: EditPort[]; out: EditPort[] } {
  return { ...ports, [side]: ports[side].filter((_, j) => j !== i) };
}

export function movePort(ports: { in: EditPort[]; out: EditPort[] }, side: Side, i: number, delta: number): { in: EditPort[]; out: EditPort[] } {
  const list = [...ports[side]];
  const j = i + delta;
  if (j < 0 || j >= list.length) return ports;
  [list[i], list[j]] = [list[j], list[i]];
  return { ...ports, [side]: list };
}

export function setPort(ports: { in: EditPort[]; out: EditPort[] }, side: Side, i: number, patch: Partial<CodePort>): { in: EditPort[]; out: EditPort[] } {
  return { ...ports, [side]: ports[side].map((p, j) => (j === i ? { ...p, ...patch } : p)) };
}

/** Problems of the edited ports, per ``side:index`` (English text, translated by the caller). */
export function portProblems(ports: { in: EditPort[]; out: EditPort[] }, reserved: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  const count = new Map<string, number>();
  for (const p of [...ports.in, ...ports.out]) count.set(p.name, (count.get(p.name) ?? 0) + 1);
  for (const side of ["in", "out"] as Side[]) {
    ports[side].forEach((p, i) => {
      const key = `${side}:${i}`;
      if (!validPortName(p.name, reserved)) out.set(key, "name");
      else if ((count.get(p.name) ?? 0) > 1) out.set(key, "twice");
      else if (side === "in" && p.invalid === "default" && p.default !== undefined && p.default !== null && !fitsType(p.type, p.default))
        out.set(key, "default");
    });
  }
  return out;
}

function fitsType(type: PortType, v: Value): boolean {
  if (type === "BOOL") return typeof v === "boolean" || typeof v === "number";
  if (type === "REAL" || type === "INT") return typeof v === "number" || typeof v === "boolean";
  if (type === "TEXT") return typeof v === "string";
  return true;
}

/** Stored form of edited ports: no ``from``, ``invalid``/``default`` only where they matter. */
export function storedPorts(ports: { in: EditPort[]; out: EditPort[] }): CodePorts {
  const clean = (p: EditPort, input: boolean): CodePort => {
    const c: CodePort = { name: p.name, type: p.type };
    if (input && p.invalid && p.invalid !== "skip") c.invalid = p.invalid;
    if (input && p.invalid === "default" && p.default !== undefined && p.default !== null) c.default = p.default;
    return c;
  };
  return { in: ports.in.map((p) => clean(p, true)), out: ports.out.map((p) => clean(p, false)) };
}

/** Old name -> new name (null = removed) per side, from the edited ports. */
export function portMap(ports: { in: EditPort[]; out: EditPort[] }, before: { in: EditPort[]; out: EditPort[] }): Record<Side, Record<string, string | null>> {
  const side = (s: Side) => {
    const map: Record<string, string | null> = {};
    for (const p of before[s]) map[p.name] = null;
    for (const p of ports[s]) if (p.from !== undefined && p.from in map) map[p.from] = p.name;
    return map;
  };
  return { in: side("in"), out: side("out") };
}

/** Parse the default value text of an input of ``type`` (DATA: JSON). Null = empty (type default). */
export function parseDefault(type: PortType, text: string): { ok: true; value: Value } | { ok: false } {
  const s = text.trim();
  if (type === "TEXT") return { ok: true, value: text === "" ? null : text };
  if (!s) return { ok: true, value: null };
  if (type === "BOOL") {
    if (/^(1|true|on)$/i.test(s)) return { ok: true, value: true };
    if (/^(0|false|off)$/i.test(s)) return { ok: true, value: false };
    return { ok: false };
  }
  if (type === "DATA") {
    try {
      return { ok: true, value: JSON.parse(s) as Value };
    } catch {
      return { ok: false };
    }
  }
  const n = Number(s.replace(",", "."));
  if (!Number.isFinite(n) || (type === "INT" && !Number.isInteger(n))) return { ok: false };
  return { ok: true, value: n };
}

/** Text of a default value in its input. */
export function defaultText(type: PortType, v: Value | undefined): string {
  if (v === undefined || v === null) return "";
  if (type === "TEXT" && typeof v === "string") return v;
  if (type === "BOOL") return v ? "1" : "0";
  return JSON.stringify(v);
}

// -- limits -------------------------------------------------------------------

/** Effective limits: defaults with the block's overrides (clamped like the engine). */
export function effectiveLimits(info: CodeInfo, raw: Value | undefined): Record<string, number> {
  const out = { ...info.limits };
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (k in out && typeof v === "number") out[k] = Math.round(Math.min(Math.max(v, info.min[k]), info.max[k]));
    }
  }
  return out;
}

/** Limits that differ from the defaults (what is stored in ``params.limits``). */
export function limitDeviations(info: CodeInfo, limits: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(limits).filter(([k, v]) => k in info.limits && v !== info.limits[k]));
}

/** Problems per limit key (English, translated by the caller): range and ``off_ms >= time_ms``. */
export function limitProblems(info: CodeInfo, limits: Record<string, number>): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(limits)) {
    if (!Number.isInteger(v) || v < info.min[k] || v > info.max[k]) out.set(k, "range");
  }
  if (!out.has("off_ms") && limits.off_ms < limits.time_ms) out.set("off_ms", "below");
  return out;
}

/** Whether a change of the limits needs the confirmation (new or changed deviations from the defaults). */
export function needsLimitConfirm(info: CodeInfo, before: Value | undefined, after: Record<string, number>): boolean {
  const old = limitDeviations(info, effectiveLimits(info, before));
  const now = limitDeviations(info, after);
  return Object.entries(now).some(([k, v]) => old[k] !== v);
}

// -- server check -------------------------------------------------------------

/** ``line N: text`` errors of ``yaac/code/check`` as line markers; others have line 0. */
export function errorLines(errors: string[]): { line: number; text: string }[] {
  return errors.map((e) => {
    const m = /^line (\d+): (.*)$/s.exec(e);
    return m ? { line: Number(m[1]), text: m[2] } : { line: 0, text: e };
  });
}

/** Length as Python counts it (code points), for the character limit. */
export function codeLength(code: string): number {
  return [...code].length;
}

/**
 * Ids of the Python code blocks in a plan and in block types (as ``type id/block id``), e.g. to warn
 * when importing a plan or when code blocks are turned off.
 */
export function codeBlockIds(blocks: Pick<BlockData, "id" | "type">[], types: { id: string; blocks: Pick<BlockData, "id" | "type">[] }[] = []): string[] {
  return [
    ...blocks.filter((b) => b.type === CODE_TYPE).map((b) => b.id),
    ...types.flatMap((ty) => ty.blocks.filter((b) => b.type === CODE_TYPE).map((b) => `${ty.id}/${b.id}`)),
  ];
}

/** Block type of the Python code block. */
export const CODE_TYPE = "PY";
