/** Plan and catalog types; mirror engine/graph.py and blocks/base.py. */

/** TEXT: a string, DATA: a JSON value (dicts/lists, nested); both only on code block ports for now. */
export type PortType = "BOOL" | "REAL" | "INT" | "TEXT" | "DATA";
/** A JSON value: params, constants and live values (DATA ports carry dicts and lists). */
export type Value = boolean | number | string | null | Value[] | { [key: string]: Value };

export interface ParamMeta {
  unit?: string;
  min?: number;
  max?: number;
  desc?: string;
  kind?: string;
  /** Allowed values (select field). */
  options?: string[];
  /** Entity picker: only these domains. */
  domains?: string[];
  /** Entity picker: special filter ("forecast": weather entities and sensors with hourly ``data``). */
  filter?: string;
  /** Suggested values for a text field. */
  suggest?: string[];
  /** Only for entities of these domains (e.g. OUT_REAL ``cover``): the dialog hides it for others. */
  entity_domains?: string[];
  /** Group of the setting in the dialog (Settings block CFG). */
  group?: string;
  /** Values per preset name (Settings block ``preset``). */
  presets?: Record<string, Record<string, Value>>;
  /** Shown only after "Advanced" in the dialog (a parameter with a stored value always shows). */
  advanced?: boolean;
}

export interface CatalogEntry {
  type: string;
  category: string;
  symbol: string;
  color: string;
  doc: string;
  /** UI title and description (English from the backend, localized by ``localizeCatalog``). */
  title: string;
  desc: string;
  /** Description per input, output and param. */
  port_desc: Record<string, string>;
  /** The block has a state (timer, latch, ramp ...) that can be kept across a restart. */
  retain?: boolean;
  /** The block can be the target of a central block (``CENTRAL_*``): its domain and functions. */
  central?: { domain: string; features: string[] };
  /**
   * A block type (USER:<id>) with a SETPOINT_LEARN inside whose curves are type params: the param
   * prefix (``@<inner>.``), the instance input feeding AT and the instance outputs of the curves.
   */
  learn?: { prefix: string; at?: string; outputs: Record<string, string> };
  /** The block is a source of the central bus of this domain (CENTRAL_*, HOUSE_MODE): the target selection looks up this domain. */
  bus_domain?: string;
  /** Texts per language (``de`` from the backend, ``en`` = original kept by ``localizeCatalog``). */
  i18n?: Record<string, { title: string; desc: string; port_desc: Record<string, string>; labels?: Record<string, string> }>;
  inputs: Record<string, PortType>;
  outputs: Record<string, PortType>;
  params: Record<string, Value>;
  input_defaults: Record<string, Value>;
  meta: Record<string, ParamMeta>;
  /** Shown port names (default: the port name), e.g. the area connection names of a block type. */
  labels?: Record<string, string>;
  /** Full names of the parameters per language (``labels`` of the current language is made from it). */
  param_names?: Record<string, Record<string, string>>;
  /** DATA ports that carry a bundle of named values (PACK, CFG, FACADE; code blocks: ``bundle``
   * on the port); shown in their own colour, the type stays DATA. */
  bundles?: { in?: string[]; out?: string[] };
  /** Outputs that exist only while a param is set (not 0/empty): ``{port: param}``, e.g. VALID of an
   * input block with ``stale_min``; ``outputs`` lists them all (see ``entryOf``). */
  optional_outputs?: Record<string, string>;
  /** Block type instances: ports the type no longer has that wires still use (shown marked). */
  stale?: string[];
  /** Settings block (CFG): the schema of every kind (see ``model/cfg.ts``). */
  schemas?: Record<string, CfgSchema>;
  /** Block that reads a Settings block (CFG input): the kind it expects; its settings params
   * (``meta.group``) override the CFG values. */
  cfg?: string;
  /** Settings block: the kind this entry was derived for (``cfgEntry``). */
  cfgKind?: string;
  /** Python code block: ports come from ``params.ports`` per instance (see ``model/code-block.ts``). */
  code?: CodeInfo;
  /** Variable input count: instances use the first ``params.n_inputs`` (default ``min``) inputs. */
  variadic?: { min: number; max: number };
  /** Interchangeable inputs (+ × & ≥1 …): the editor may reorder the wires on them (``model/commute.ts``). */
  commutative?: string[];
  /** Arrange only: a stand-in of a fixed size with ports at fixed places (an area as one block). */
  box?: {
    w: number;
    h: number;
    ports: { name: string; dir: "in" | "out"; x: number; y: number }[];
    /** Shown port names (default: the port name). */
    labels?: Record<string, string>;
    /** A collapsed area: the header shows a button to expand it. */
    collapsed?: boolean;
    /** Size of the collapsed area itself (its space stays reserved and is outlined). */
    area?: { w: number; h: number };
  };
}

/** Texts of a Settings block kind (one language). */
export interface CfgTexts {
  title: string;
  text: string;
  groups: Record<string, string>;
  presets: Record<string, string>;
  fields: Record<string, string>;
  /** Full name of each field (the label of the form field; the key stays in the title). */
  names?: Record<string, string>;
  /** Label of the preset choice (e.g. "Blind type (preset)"). */
  preset?: string;
}

/** Schema of a Settings block kind (catalog ``schemas``; mirrors blocks/cfg_schemas.py). */
export interface CfgSchema {
  groups: string[];
  fields: Record<string, ParamMeta & { default: Value }>;
  presets: Record<string, Record<string, Value>>;
  /** The settings of the simple mode (preset ``simple``): the dialog shows only these until Advanced is on. */
  simple?: string[];
  /** Texts in the current language (``localizeCatalog``); ``i18n.en`` keeps the original. */
  texts: CfgTexts;
  i18n?: Record<string, CfgTexts>;
}

/** Limits and options of the Python code block (catalog ``code``). */
export interface CodeInfo {
  limits: Record<string, number>;
  min: Record<string, number>;
  /** Maxima of the runtime limits; the soft limits (`chars`, `ports`) have none. */
  max: Partial<Record<string, number>>;
  types: PortType[];
  invalid: string[];
  reserved: string[];
}

/** Param holding the input count of a variadic block. */
export const N_INPUTS = "n_inputs";

export interface BlockData {
  id: string;
  type: string;
  x: number;
  y: number;
  params: Record<string, Value>;
  neg?: string[];
  /** Editor note shown under the block; the engine ignores it. */
  comment?: string;
  /** Outputs published as HA sensors (port -> optional name/unit). */
  expose?: Record<string, ExposeMeta>;
  /** Manual mode per output (persisted; live force still wins). */
  hand?: Record<string, HandEntry>;
  /** Sheet id inside the plan ("" / missing = first sheet). */
  sheet?: string;
  /** ``false``: the block's state is not kept across a Home Assistant restart (default: kept). */
  retain?: boolean;
  /** Block types only: params of this block offered as type parameters (param -> label; empty label = the param name). */
  tparams?: Record<string, string>;
}

export interface HandEntry {
  on: boolean;
  value: Value;
  /** Controllable from HA (switch "… Hand" + number/switch "… Handwert"). */
  ha?: boolean;
}

export interface ExposeMeta {
  name?: string;
  unit?: string;
}

export interface WireData {
  from: [string, string];
  to: [string, string];
  delay?: boolean;
  /** Editor layout: x of the shared vertical bus of this net (all wires of a net carry the same value). */
  x?: number;
  /** Editor layout: y of the horizontal middle segment of a backward wire (per wire). */
  y?: number;
  /** Editor layout: x of a backward wire's vertical segment next to the source / the target. */
  xa?: number;
  xb?: number;
}

export interface PlanData {
  id: string;
  name: string;
  version: number;
  mode: "event" | "cycle";
  cycle_ms: number;
  enabled: boolean;
  rev: number;
  blocks: BlockData[];
  wires: WireData[];
  /** Folder in the plan list ("" = Allgemein). */
  group?: string;
  /** Sheets (pages) of the plan; missing = one default sheet. */
  sheets?: SheetData[];
  /** Backtest/simulation settings; the live runtime ignores them. */
  sim?: SimSettings;
  /** Template or base plan the plan was created from (kept on save and export, named in the remote status report). */
  origin?: { template: string; rev: number };
}

/** A synthetic test signal of an input block (``model/signals.ts``): its kind plus the fields of that kind. */
export interface SignalSpec {
  kind: "constant" | "step" | "ramp" | "sine" | "pulse";
  [field: string]: number | boolean | string;
}

export interface SimSettings {
  /** Test signal per input block id: replaces the history in backtest and simulation. */
  signals?: Record<string, SignalSpec>;
  /** Named lists of hand changes a simulation or backtest can apply (``model/scenarios.ts``). */
  scenarios?: Scenario[];
}

/** One hand change of a scenario: at ``dt`` seconds after the start, ``kind`` is applied to ``key``
 * (input/params/signal/answer: a block id; force: "block.port"; release: "block" or "block.port"). */
export interface ScenarioEntry {
  dt: number;
  kind: "input" | "force" | "release" | "params" | "signal" | "answer";
  key: string;
  value: unknown;
}

export interface Scenario {
  name: string;
  overrides: ScenarioEntry[];
}

/** Reusable group of blocks (wires between them included), positions relative to 0/0. */
export interface SnippetData {
  id: string;
  name: string;
  desc?: string;
  blocks: BlockData[];
  wires: WireData[];
  /** Shipped template (read-only, ``builtin_*`` id). */
  builtin?: boolean;
  /** Other languages of name, description, block comments and exposure names (built-ins); ``en`` = original. */
  i18n?: Record<string, SnippetTexts>;
}

export interface SnippetTexts {
  name?: string;
  desc?: string;
  comments?: Record<string, string>;
  /** Names of exposed outputs per block id (the same name for every exposed port). */
  expose?: Record<string, string>;
  /** Parameters per block id that differ in this language (e.g. a PY block's port descriptions). */
  params?: Record<string, Record<string, Value>>;
}

/** A port of a block type: the id of its area connection, the connection's name and its value type. */
export interface TypePort {
  id: string;
  label: string;
  type: PortType;
}

/** Reusable block type (``yaac/types/list``): an area saved as a block, used as ``USER:<id>``. */
export interface BlockTypeData {
  id: string;
  name: string;
  desc?: string;
  rev: number;
  /** Ids of the AREA_IN_* / AREA_OUT_* blocks that are the ports, in port order. */
  inputs: string[];
  outputs: string[];
  blocks: BlockData[];
  wires: WireData[];
  /** From the backend: ports in order with label and type, and who uses the type. */
  ports?: { inputs: TypePort[]; outputs: TypePort[] };
  /** From the backend: the type parameters (``id`` is the instance param ``@block.param``). */
  params?: { id: string; block: string; param: string; label: string }[];
  used_by?: { plans: string[]; types: string[] };
}

/** One page reference block in some plan (yaac/refs). */
export interface RefInfo {
  name: string;
  dir: "in" | "out";
  type: string;
  plan_id: string;
  plan_name: string;
  group: string;
  sheet: string;
  sheet_name: string;
  block_id: string;
  value?: Value;
}

export interface SheetData {
  id: string;
  name: string;
  /** ``false``: switched off - the blocks do not run, as in a stopped plan. */
  enabled?: boolean;
}

export interface PlanSummary {
  group?: string;
  sheets?: SheetData[];
  id: string;
  name: string;
  enabled: boolean;
  rev: number;
  status: string;
  error: string | null;
  /** Rev of the last working version that runs while this one fails (status "fallback"). */
  fallback_rev?: number | null;
  warnings: string[];
  /** Writes of the plan to entities (event log counters): total and in the last hour. */
  writes?: { total: number; hour: number };
}

export function emptyPlan(id: string, name = ""): PlanData {
  return { id, name, version: 4, mode: "event", cycle_ms: 1000, enabled: false, rev: 0, blocks: [], wires: [] };
}
