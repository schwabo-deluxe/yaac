/**
 * Python code block (PY): ports per instance from ``params.ports``, port list editing, limits and
 * server check results. Pure, no DOM; mirrors ``blocks/code.py``.
 */

import { PACK, packEntry, UNPACK, unpackEntry } from "./bundle";
import { CFG, cfgEntry } from "./cfg";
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
  /** Short description (port tooltip and block help). */
  desc?: string;
  /** DATA ports only: the value is a bundle of named values (own colour, type stays DATA). */
  bundle?: boolean;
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
  const lists = { in: portList(params, "in", reserved), out: portList(params, "out", reserved) };
  const side = (s: Side) => Object.fromEntries(lists[s].map((p) => [p.name, p.type]));
  const port_desc: Record<string, string> = {};
  for (const p of [...lists.in, ...lists.out]) if (typeof p.desc === "string" && p.desc.trim()) port_desc[p.name] = p.desc.trim();
  const bundled = (s: Side) => lists[s].filter((p) => p.type === "DATA" && p.bundle === true).map((p) => p.name);
  const bundles = { in: bundled("in"), out: bundled("out") };
  const entry: CatalogEntry = { ...base, inputs: side("in"), outputs: side("out"), port_desc, bundles };
  if (key && typeof key === "object") cache.set(key, { base, entry });
  return entry;
}

const optCache = new WeakMap<CatalogEntry, Map<string, CatalogEntry>>();

/** The entry with only the optional outputs whose param is set (like the engine's ``output_ports``). */
export function optionalEntry(e: CatalogEntry, params: Record<string, Value> = {}): CatalogEntry {
  const opt = e.optional_outputs;
  if (!opt) return e;
  const on = (port: string) => {
    const v = params[opt[port]] ?? e.params[opt[port]];
    return v !== null && v !== undefined && v !== 0 && v !== "" && v !== false;
  };
  const key = Object.keys(opt).map((p) => (on(p) ? "1" : "0")).join("");
  let byKey = optCache.get(e);
  if (!byKey) optCache.set(e, (byKey = new Map()));
  let hit = byKey.get(key);
  if (!hit) {
    const outputs = Object.fromEntries(Object.entries(e.outputs).filter(([p]) => !(p in opt) || on(p)));
    hit = Object.keys(outputs).length === Object.keys(e.outputs).length ? e : { ...e, outputs };
    byKey.set(key, hit);
  }
  return hit;
}

/** Catalog entry of a block: per instance for code blocks, else the catalog entry of its type. */
export function entryOf(catalog: ReadonlyMap<string, CatalogEntry>, b: Pick<BlockData, "type" | "params"> | undefined): CatalogEntry | undefined {
  if (!b) return undefined;
  const e = catalog.get(b.type);
  if (e?.type === PACK) return packEntry(e, b.params);
  if (e?.type === UNPACK) return unpackEntry(e, b.params);
  if (e?.type === CFG) return cfgEntry(e, b.params);
  if (e?.optional_outputs) return optionalEntry(e, b.params);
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

/** Stored form of edited ports: no ``from``, ``invalid``/``default``/``desc`` only where they matter. */
export function storedPorts(ports: { in: EditPort[]; out: EditPort[] }): CodePorts {
  const clean = (p: EditPort, input: boolean): CodePort => {
    const c: CodePort = { name: p.name, type: p.type };
    if (input && p.invalid && p.invalid !== "skip") c.invalid = p.invalid;
    if (input && p.invalid === "default" && p.default !== undefined && p.default !== null) c.default = p.default;
    const desc = typeof p.desc === "string" ? p.desc.trim() : "";
    if (desc) c.desc = desc;
    if (p.type === "DATA" && p.bundle === true) c.bundle = true;
    return c;
  };
  return { in: ports.in.map((p) => clean(p, true)), out: ports.out.map((p) => clean(p, false)) };
}

/** Choice of the type select: the port types plus ``BUNDLE`` (DATA marked as a bundle). */
export const BUNDLE_CHOICE = "BUNDLE";

/** The type select value of a port. */
export function typeChoice(p: Pick<CodePort, "type" | "bundle">): string {
  return p.type === "DATA" && p.bundle === true ? BUNDLE_CHOICE : p.type;
}

/** Port change for a type select value (``BUNDLE``: DATA with the bundle mark). */
export function choicePatch(choice: string): Pick<CodePort, "type" | "bundle"> {
  return choice === BUNDLE_CHOICE ? { type: "DATA", bundle: true } : { type: choice as PortType, bundle: undefined };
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

/**
 * Whether ``key`` is a soft limit (``chars``, ``ports``): it has no maximum and only the editor
 * enforces it. The runtime limits have a maximum and protect Home Assistant.
 */
export function softLimit(info: CodeInfo, key: string): boolean {
  return info.max[key] === undefined;
}

/** Effective limits: defaults with the block's overrides (clamped like the engine; soft limits only to the minimum). */
export function effectiveLimits(info: CodeInfo, raw: Value | undefined): Record<string, number> {
  const out = { ...info.limits };
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (k in out && typeof v === "number") out[k] = Math.round(Math.min(Math.max(v, info.min[k]), info.max[k] ?? Infinity));
    }
  }
  return out;
}

/**
 * Limits raised to what the block already has: a block with more ports or longer code than its
 * limit (e.g. made with the old default of 8 ports) gets the limit raised to its port count or
 * code length instead of an error when the dialog opens.
 */
export function fitLimits(limits: Record<string, number>, ports: { in: unknown[]; out: unknown[] }, code: string): Record<string, number> {
  const out = { ...limits };
  const n = Math.max(ports.in.length, ports.out.length);
  if ("ports" in out && n > out.ports) out.ports = n;
  const len = codeLength(code);
  if ("chars" in out && len > out.chars) out.chars = len;
  return out;
}

/** Limits that differ from the defaults (what is stored in ``params.limits``). */
export function limitDeviations(info: CodeInfo, limits: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(limits).filter(([k, v]) => k in info.limits && v !== info.limits[k]));
}

/**
 * Problems per limit key (English, translated by the caller): ``range`` (outside min..max),
 * ``min`` (soft limit: not a whole number of at least min) and ``below`` (``off_ms < time_ms``).
 */
export function limitProblems(info: CodeInfo, limits: Record<string, number>): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(limits)) {
    const max = info.max[k] ?? Infinity;
    if (!Number.isInteger(v) || v < info.min[k] || v > max) out.set(k, softLimit(info, k) ? "min" : "range");
  }
  if (!out.has("off_ms") && limits.off_ms < limits.time_ms) out.set("off_ms", "below");
  return out;
}

/** Deviations of the runtime limits (the ones that protect Home Assistant and need the confirmation). */
export function runtimeDeviations(info: CodeInfo, limits: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(limitDeviations(info, limits)).filter(([k]) => !softLimit(info, k)));
}

/** Whether a change of the limits needs the confirmation (new or changed deviations of the runtime limits;
 *  the soft limits ``chars`` and ``ports`` change without one). */
export function needsLimitConfirm(info: CodeInfo, before: Value | undefined, after: Record<string, number>): boolean {
  const old = runtimeDeviations(info, effectiveLimits(info, before));
  const now = runtimeDeviations(info, after);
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

// -- code text in JSON files ----------------------------------------------------

/** Blocks with their code as a list of lines (readable JSON export); other blocks unchanged. */
export function codeAsLines<T extends { params?: Record<string, Value> }>(blocks: T[]): T[] {
  return blocks.map((b) => {
    const code = b.params?.code;
    return typeof code === "string" && code.includes("\n") ? { ...b, params: { ...b.params, code: code.split("\n") } } : b;
  });
}

/** Blocks with code given as a list of lines joined to one text (import, paste). */
export function codeAsText<T extends { params?: Record<string, Value> }>(blocks: T[]): T[] {
  return blocks.map((b) => {
    const code = b.params?.code;
    return Array.isArray(code) && code.every((l) => typeof l === "string") ? { ...b, params: { ...b.params, code: code.join("\n") } } : b;
  });
}

// -- code follows the port list -------------------------------------------------

const STR_PREFIX = /^(r|u|f|b|br|rb|fr|rf)$/i;

/** Apply ``fn`` to every name in Python ``code`` outside comments and strings (the ``{…}``
 *  parts of f-strings count as code); attribute names after ``.`` are left alone. */
function mapNames(code: string, fn: (name: string) => string): string {
  let out = "";
  let i = 0;
  let prev = ""; // last significant character before a name
  const expr = (s: string) => s.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (_m, pre: string, n: string) => pre + fn(n));
  while (i < code.length) {
    const c = code[i];
    if (c === "#") {
      const end = code.indexOf("\n", i);
      const j = end < 0 ? code.length : end;
      out += code.slice(i, j);
      i = j;
      continue;
    }
    let prefix = "";
    if (/[A-Za-z_]/.test(c)) {
      let j = i + 1;
      while (j < code.length && /\w/.test(code[j])) j++;
      const name = code.slice(i, j);
      if ((code[j] === '"' || code[j] === "'") && STR_PREFIX.test(name)) {
        prefix = name;
        out += name;
        i = j;
      } else {
        out += prev === "." ? name : fn(name);
        prev = "a";
        i = j;
        continue;
      }
    }
    const q = code[i];
    if (q === '"' || q === "'") {
      const triple = code.startsWith(q.repeat(3), i);
      const close = triple ? q.repeat(3) : q;
      let j = i + close.length;
      while (j < code.length && !code.startsWith(close, j)) {
        if (code[j] === "\\") j++;
        else if (!triple && code[j] === "\n") break;
        j++;
      }
      j = Math.min(j + close.length, code.length);
      let body = code.slice(i, j);
      if (/f/i.test(prefix)) body = body.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, e: string | undefined) => (e === undefined ? m : `{${expr(e)}}`));
      out += body;
      prev = "a";
      i = j;
      continue;
    }
    out += c;
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return out;
}

/** Python names used in ``code`` (outside comments and strings). */
export function codeNames(code: string): Set<string> {
  const names = new Set<string>();
  mapNames(code, (n) => (names.add(n), n));
  return names;
}

/** ``code`` with the variable ``from`` renamed to ``to``; unchanged when ``to`` is already
 *  used in the code (that would merge two variables). */
export function renameInCode(code: string, from: string, to: string): string {
  if (!from || from === to || codeNames(code).has(to)) return code;
  return mapNames(code, (n) => (n === from ? to : n));
}

const HEAD_IN = "# inputs:";
const HEAD_OUT = "# outputs:";

/** Header comment that lists the ports, e.g. ``# inputs: x (REAL)   outputs: y (REAL)``. */
export function portHeader(ports: CodePorts): string[] {
  const list = (ps: CodePort[]) => ps.map((p) => `${p.name} (${p.type})`).join(", ") || "–";
  const one = `${HEAD_IN} ${list(ports.in)}   outputs: ${list(ports.out)}`;
  return one.length <= 88 ? [one] : [`${HEAD_IN} ${list(ports.in)}`, `${HEAD_OUT} ${list(ports.out)}`];
}

/** ``code`` with its port header replaced (only when it starts with one, or ``insert``). */
export function withHeader(code: string, ports: CodePorts, insert = false): string {
  const lines = code.split("\n");
  let n = 0;
  if (lines[0]?.startsWith(HEAD_IN)) n = lines[1]?.startsWith(HEAD_OUT) ? 2 : 1;
  else if (!insert) return code;
  return [...portHeader(ports), ...lines.slice(n)].join("\n");
}

const TYPE_DEFAULT: Record<PortType, string> = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };

/** Code after a port was added: header updated or inserted; a new output gets an assignment
 *  of its type's default right below the header, ready to be changed. */
export function codeWithNewPort(code: string, ports: CodePorts, side: Side, name: string): string {
  const head = withHeader(code, ports, true);
  if (side === "in") return head;
  const port = ports.out.find((p) => p.name === name);
  if (!port || codeNames(code).has(name)) return head;
  const lines = head.split("\n");
  const at = lines[1]?.startsWith(HEAD_OUT) ? 2 : 1;
  lines.splice(at, 0, `${name} = ${TYPE_DEFAULT[port.type]}`);
  return lines.join("\n");
}
