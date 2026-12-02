import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import {
  addPort,
  codeBlockIds,
  codeEntry,
  defaultText,
  editPorts,
  effectiveLimits,
  entryOf,
  errorLines,
  fitLimits,
  limitDeviations,
  limitProblems,
  movePort,
  needsLimitConfirm,
  parseDefault,
  portList,
  portMap,
  portProblems,
  removePort,
  runtimeDeviations,
  setPort,
  softLimit,
  storedPorts,
  validPortName,
  type EditPort,
} from "../src/model/code-block";
import { codeUpdate, scalar } from "../src/model/code-edit";
import { clip, formatLive, LIVE_TEXT, LiveState, parseForce, scopeLive } from "../src/model/live";
import { Editor } from "../src/model/editor";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { formatValue, paramFields, parseField, typeDefault } from "../src/model/params";
import { emptyPlan, type BlockData, type Value } from "../src/model/types";
import { portTip } from "../src/model/geometry";

const cat = catalogMap(CATALOG);
const PY = cat.get("PY")!;
const info = PY.code!;
const reserved = info.reserved;

function pyBlock(id: string, ports: Value, extra: Record<string, Value> = {}): BlockData {
  return { id, type: "PY", x: 0, y: 0, params: { code: "y = x", ports, ...extra } };
}

describe("code block ports", () => {
  it("has the catalog info of the engine", () => {
    expect(info.limits.time_ms).toBe(20);
    expect(info.max.time_ms).toBe(1000);
    expect(info.limits.ports).toBe(4);
    expect(info.limits.chars).toBe(4000);
    expect(info.max.ports).toBeUndefined(); // soft limits: no maximum
    expect(info.max.chars).toBeUndefined();
    expect(info.types).toEqual(["BOOL", "REAL", "INT", "TEXT", "DATA"]);
    expect(info.invalid).toEqual(["skip", "none", "last", "default"]);
    expect(reserved).toContain("state");
  });

  it("checks port names like the engine", () => {
    expect(validPortName("temp_1", reserved)).toBe(true);
    for (const bad of ["_x", "1a", "for", "state", "a-b", "", "None"]) expect(validPortName(bad, reserved)).toBe(false);
  });

  it("builds the entry per instance from params.ports, skipping bad and duplicate ports", () => {
    const ports = {
      in: [{ name: "a", type: "BOOL" }, { name: "t", type: "TEXT" }, { name: "a", type: "REAL" }, { name: "now", type: "REAL" }, { name: "z", type: "FOO" }, 7],
      out: [{ name: "d", type: "DATA" }, { name: "n" }],
    } as unknown as Value;
    const e = entryOf(cat, pyBlock("c", ports))!;
    expect(e.inputs).toEqual({ a: "BOOL", t: "TEXT" });
    expect(e.outputs).toEqual({ d: "DATA", n: "REAL" });
    expect(portList(undefined, "in")).toEqual([]);
    // cached per ports object
    const b = pyBlock("c", ports);
    expect(entryOf(cat, b)).toBe(entryOf(cat, b));
    // without own ports: the defaults (like the engine)
    expect(codeEntry(PY, {}).inputs).toEqual({ x: "REAL" });
    expect(entryOf(cat, { type: "AND", params: {} })).toBe(cat.get("AND"));
    expect(entryOf(cat, undefined)).toBeUndefined();
  });

  it("new code blocks store code and ports", () => {
    const m = new PlanModel(emptyPlan("p"), cat);
    const b = m.createBlock("PY", 0, 0);
    expect(b.params.code).toBe(PY.params.code);
    expect(b.params.ports).toEqual(PY.params.ports);
    expect(b.params.ports).not.toBe(PY.params.ports);
    expect(m.createBlock("AND", 0, 0).params).toEqual({});
  });

  it("edits the port list: add, rename, type, remove, reorder", () => {
    let p = editPorts(pyBlock("c", { in: [{ name: "x", type: "REAL" }], out: [{ name: "y", type: "REAL" }] }).params, reserved);
    expect(p.in[0].from).toBe("x");
    p = addPort(p, "in", 8);
    p = addPort(p, "out", 8);
    expect(p.in.map((x) => x.name)).toEqual(["x", "x2"]);
    expect(p.out.map((x) => x.name)).toEqual(["y", "y2"]);
    expect(addPort({ in: p.in, out: p.out }, "in", 2)).toEqual(p); // at the maximum
    p = setPort(p, "in", 0, { name: "temp", type: "INT" });
    p = movePort(p, "in", 1, -1);
    expect(p.in.map((x) => x.name)).toEqual(["x2", "temp"]);
    expect(movePort(p, "in", 0, -1)).toBe(p);
    p = removePort(p, "out", 0);
    expect(p.out.map((x) => x.name)).toEqual(["y2"]);
    const before = editPorts(pyBlock("c", { in: [{ name: "x" }], out: [{ name: "y" }] }).params, reserved);
    expect(portMap(p, before)).toEqual({ in: { x: "temp" }, out: { y: null } });
    expect(storedPorts(p)).toEqual({ in: [{ name: "x2", type: "REAL" }, { name: "temp", type: "INT" }], out: [{ name: "y2", type: "REAL" }] });
  });

  it("stores invalid mode and default per input only where they matter", () => {
    const p = {
      in: [
        { name: "a", type: "REAL" as const, invalid: "skip" as const },
        { name: "b", type: "REAL" as const, invalid: "none" as const, default: 3 },
        { name: "c", type: "REAL" as const, invalid: "last" as const },
        { name: "d", type: "REAL" as const, invalid: "default" as const, default: 3 },
      ],
      out: [],
    };
    expect(storedPorts(p).in).toEqual([
      { name: "a", type: "REAL" },
      { name: "b", type: "REAL", invalid: "none" },
      { name: "c", type: "REAL", invalid: "last" },
      { name: "d", type: "REAL", invalid: "default", default: 3 },
    ]);
  });

  it("keeps port descriptions for the tooltip and the help", () => {
    const p = {
      in: [{ name: "t", type: "REAL" as const, desc: "  Room temperature " }, { name: "n", type: "INT" as const, desc: " " }],
      out: [{ name: "q", type: "BOOL" as const, desc: "Shading on" }],
    };
    const stored = storedPorts(p);
    expect(stored).toEqual({ in: [{ name: "t", type: "REAL", desc: "Room temperature" }, { name: "n", type: "INT" }], out: [{ name: "q", type: "BOOL", desc: "Shading on" }] });
    const e = entryOf(cat, pyBlock("c", stored as unknown as Value))!;
    expect(e.port_desc).toEqual({ t: "Room temperature", q: "Shading on" });
    expect(portTip(e, "t", "REAL")).toBe("t (REAL): Room temperature");
    expect(portTip(e, "n", "INT")).toBe("n (INT)");
  });

  it("reports port problems: bad name, used twice, default of the wrong type", () => {
    const p = {
      in: [
        { name: "a", type: "REAL" as const },
        { name: "state", type: "REAL" as const },
        { name: "t", type: "TEXT" as const, invalid: "default" as const, default: 5 },
      ],
      out: [{ name: "a", type: "REAL" as const }],
    };
    const probs = portProblems(p, reserved);
    expect([...probs]).toEqual([
      ["in:0", "twice"],
      ["in:1", "name"],
      ["in:2", "default"],
      ["out:0", "twice"],
    ]);
  });

  it("parses and shows default values per type", () => {
    expect(parseDefault("REAL", "1,5")).toEqual({ ok: true, value: 1.5 });
    expect(parseDefault("INT", "1.5")).toEqual({ ok: false });
    expect(parseDefault("INT", "")).toEqual({ ok: true, value: null });
    expect(parseDefault("BOOL", "on")).toEqual({ ok: true, value: true });
    expect(parseDefault("BOOL", "0")).toEqual({ ok: true, value: false });
    expect(parseDefault("BOOL", "x")).toEqual({ ok: false });
    expect(parseDefault("TEXT", " hi ")).toEqual({ ok: true, value: " hi " });
    expect(parseDefault("TEXT", "")).toEqual({ ok: true, value: null });
    expect(parseDefault("DATA", '{"a": [1, 2]}')).toEqual({ ok: true, value: { a: [1, 2] } });
    expect(parseDefault("DATA", "{a")).toEqual({ ok: false });
    expect(defaultText("DATA", { a: 1 })).toBe('{"a":1}');
    expect(defaultText("TEXT", "x")).toBe("x");
    expect(defaultText("BOOL", true)).toBe("1");
    expect(defaultText("REAL", null)).toBe("");
  });
});

describe("code block soft limits (ports, chars)", () => {
  const ports = (n: number, m = 1): { in: EditPort[]; out: EditPort[] } => ({
    in: Array.from({ length: n }, (_, i) => ({ name: `i${i}`, type: "REAL" })),
    out: Array.from({ length: m }, (_, i) => ({ name: `o${i}`, type: "REAL" })),
  });

  it("allows 4 ports per side by default; a 5th needs a raised limit", () => {
    const lim = effectiveLimits(info, {});
    let p = ports(4);
    expect(addPort(p, "in", lim.ports)).toBe(p); // at the limit: refused
    const raised = { ...lim, ports: 5 };
    p = addPort(p, "in", raised.ports);
    expect(p.in).toHaveLength(5);
    expect(limitDeviations(info, raised)).toEqual({ ports: 5 });
  });

  it("has no maximum and only a minimum of 1", () => {
    expect(softLimit(info, "ports")).toBe(true);
    expect(softLimit(info, "chars")).toBe(true);
    expect(softLimit(info, "time_ms")).toBe(false);
    const lim = effectiveLimits(info, { ports: 500, chars: 1_000_000 });
    expect(lim.ports).toBe(500);
    expect(lim.chars).toBe(1_000_000);
    expect(effectiveLimits(info, { ports: 0 }).ports).toBe(1);
    expect(limitProblems(info, lim).size).toBe(0);
    expect([...limitProblems(info, { ...info.limits, ports: 0 })]).toEqual([["ports", "min"]]);
    expect([...limitProblems(info, { ...info.limits, chars: 2.5 })]).toEqual([["chars", "min"]]);
    expect([...limitProblems(info, { ...info.limits, ports: Number.NaN })]).toEqual([["ports", "min"]]);
  });

  it("raises the limits to an old block's port count and code length when the dialog opens", () => {
    // an old block: 6 inputs, 2 outputs, no override (the default used to be 8)
    const old = editPorts(pyBlock("c", ports(6, 2) as unknown as Value).params, reserved);
    const lim = fitLimits(effectiveLimits(info, {}), old, "y = x");
    expect(lim.ports).toBe(6);
    expect(limitDeviations(info, lim)).toEqual({ ports: 6 }); // stored on apply
    expect(addPort(old, "in", lim.ports)).toBe(old);
    const long = "x".repeat(100_000);
    expect(fitLimits(effectiveLimits(info, {}), ports(1), long).chars).toBe(100_000);
    // a block within its limits keeps them
    expect(fitLimits(effectiveLimits(info, { ports: 10 }), ports(3), "y = x")).toEqual(effectiveLimits(info, { ports: 10 }));
  });

  it("works with 60 ports and 100 000 characters", () => {
    const p = ports(60, 60);
    const lim = fitLimits(effectiveLimits(info, {}), p, "y".repeat(100_000));
    expect(lim.ports).toBe(60);
    expect(limitProblems(info, lim).size).toBe(0);
    expect(portProblems(p, reserved).size).toBe(0);
    const e = entryOf(cat, pyBlock("c", storedPorts(p) as unknown as Value))!;
    expect(Object.keys(e.inputs)).toHaveLength(60);
    expect(Object.keys(e.outputs)).toHaveLength(60);
  });

  it("changes without the confirmation the runtime limits need", () => {
    expect(needsLimitConfirm(info, {}, { ...info.limits, ports: 12, chars: 20_000 })).toBe(false);
    expect(runtimeDeviations(info, { ...info.limits, ports: 12, time_ms: 50 })).toEqual({ time_ms: 50 });
    expect(needsLimitConfirm(info, { ports: 12 }, { ...info.limits, ports: 12, time_ms: 50 })).toBe(true);
  });
});

describe("code block limits", () => {
  it("applies overrides clamped to the maxima and lists deviations", () => {
    const lim = effectiveLimits(info, { time_ms: 50, loops: 1e12, nope: 3, chars: "x" } as unknown as Value);
    expect(lim.time_ms).toBe(50);
    expect(lim.loops).toBe(info.max.loops);
    expect(lim.chars).toBe(info.limits.chars);
    expect(limitDeviations(info, lim)).toEqual({ time_ms: 50, loops: info.max.loops });
    expect(effectiveLimits(info, undefined)).toEqual(info.limits);
  });

  it("checks ranges and off_ms >= time_ms", () => {
    expect([...limitProblems(info, { ...info.limits, time_ms: 0 })]).toEqual([["time_ms", "range"]]);
    expect([...limitProblems(info, { ...info.limits, time_ms: 300 })]).toEqual([["off_ms", "below"]]);
    expect([...limitProblems(info, { ...info.limits, strikes: 1.5 })]).toEqual([["strikes", "range"]]);
    expect(limitProblems(info, info.limits).size).toBe(0);
  });

  it("needs a confirmation only for new or changed deviations", () => {
    expect(needsLimitConfirm(info, {}, info.limits)).toBe(false);
    expect(needsLimitConfirm(info, {}, { ...info.limits, time_ms: 50 })).toBe(true);
    expect(needsLimitConfirm(info, { time_ms: 50 }, { ...info.limits, time_ms: 50 })).toBe(false);
    expect(needsLimitConfirm(info, { time_ms: 50 }, { ...info.limits, time_ms: 60 })).toBe(true);
    expect(needsLimitConfirm(info, { time_ms: 50 }, info.limits)).toBe(false); // back to the defaults
  });

  it("turns server check errors into line markers", () => {
    expect(errorLines(["line 3: NameError: x", "port name 'x' is used twice"])).toEqual([
      { line: 3, text: "NameError: x" },
      { line: 0, text: "port name 'x' is used twice" },
    ]);
  });
});

describe("TEXT and DATA values", () => {
  it("have neutral defaults, display and constant fields", () => {
    expect(typeDefault("TEXT")).toBe("");
    expect(typeDefault("DATA")).toEqual({});
    expect(formatValue({ a: [1, "x"] })).toBe('{"a":[1,"x"]}');
    expect(formatValue("hi")).toBe("hi");
    const e = codeEntry(PY, { ports: { in: [{ name: "t", type: "TEXT" }, { name: "d", type: "DATA" }], out: [] } });
    const fields = paramFields(e, {});
    expect(fields.map((f) => [f.key, f.kind, f.input])).toEqual([
      ["t", "text", true],
      ["d", "json", true],
    ]); // code, ports and limits are edited by the code editor
    const [t, d] = fields;
    expect(parseField(t, "  a b ")).toEqual({ ok: true, value: "  a b " });
    expect(parseField(t, "")).toEqual({ ok: true, value: undefined });
    expect(parseField(d, '{"k": 1}')).toEqual({ ok: true, value: { k: 1 } });
    expect(parseField(d, "{}")).toEqual({ ok: true, value: undefined });
    expect(parseField(d, "")).toEqual({ ok: true, value: undefined });
    expect(parseField(d, "{k").ok).toBe(false);
    expect(scalar("INT")).toBe(true);
    expect(scalar("TEXT")).toBe(false);
  });
});

describe("applying edited ports", () => {
  function setup() {
    const plan = emptyPlan("p");
    plan.blocks = [
      { id: "src", type: "CONST", x: 0, y: 0, params: {} },
      { id: "sw", type: "AND", x: 0, y: 0, params: {} },
      pyBlock("c", { in: [{ name: "x", type: "REAL" }, { name: "b", type: "BOOL" }], out: [{ name: "y", type: "REAL" }, { name: "q", type: "BOOL" }] }),
      { id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} },
      { id: "nb", type: "NOT", x: 0, y: 0, params: {} },
    ];
    plan.blocks[2].neg = ["b"];
    plan.blocks[2].expose = { y: { name: "Y" }, q: {} };
    plan.blocks[2].hand = { y: { on: true, value: 1, ha: true } };
    plan.wires = [
      { from: ["src", "OUT"], to: ["c", "x"] },
      { from: ["sw", "OUT"], to: ["c", "b"] },
      { from: ["c", "y"], to: ["out", "IN"] },
      { from: ["c", "q"], to: ["nb", "IN"] },
    ];
    return new Editor(plan, cat);
  }

  it("renames keep wires, removed and retyped ports lose them, as one undo step", () => {
    const ed = setup();
    const m = ed.model;
    const before = structuredClone(m.plan);
    const params = {
      ...m.block("c")!.params,
      ports: { in: [{ name: "temp", type: "REAL" }, { name: "b", type: "TEXT" }], out: [{ name: "val", type: "DATA" }] },
    };
    const map = { in: { x: "temp", b: "b" }, out: { y: "val", q: null } };
    const r = codeUpdate(m, "c", { params }, map);
    expect(r.add).toEqual([{ from: ["src", "OUT"], to: ["c", "temp"] }]);
    expect(r.remove.length).toBe(4); // x renamed, b retyped (BOOL wire), y retyped (DATA), q removed
    expect(r.patch.neg).toEqual([]); // b is no BOOL any more
    expect(r.patch.expose).toEqual({}); // DATA output cannot be exposed
    expect(r.patch.hand).toEqual({ val: { on: true, value: 1, ha: false } });
    expect(ed.updateBlock("c", { params }, [], map)).toBe(true);
    expect(m.plan.wires.map((w) => `${w.from.join(".")}>${w.to.join(".")}`)).toEqual(["src.OUT>c.temp"]);
    expect(entryOf(cat, m.block("c"))!.inputs).toEqual({ temp: "REAL", b: "TEXT" });
    ed.history.undo();
    expect(m.plan).toEqual(before);
  });

  it("keeps everything for unchanged ports and ignores other blocks", () => {
    const ed = setup();
    const m = ed.model;
    const params = { ...m.block("c")!.params, code: "y = x * 2" };
    const map = { in: { x: "x", b: "b" }, out: { y: "y", q: "q" } };
    const r = codeUpdate(m, "c", { params }, map);
    expect([r.add, r.remove]).toEqual([[], []]);
    expect(r.patch.neg).toEqual(["b"]);
    expect(r.patch.expose).toEqual({ y: { name: "Y" }, q: {} });
    const other = { params: {} };
    expect(codeUpdate(m, "sw", other, map)).toEqual({ patch: other, remove: [], add: [] });
  });
});

describe("TEXT/DATA live values and block errors", () => {
  it("formats, clips and parses TEXT and DATA", () => {
    expect(formatLive("on")).toBe('"on"');
    expect(formatLive({ a: [1, 2] })).toBe('{"a":[1,2]}');
    expect(formatLive("x".repeat(40)).length).toBe(LIVE_TEXT);
    expect(formatLive("x".repeat(40)).endsWith("…")).toBe(true);
    expect(clip("abc", 5)).toBe("abc");
    expect(parseForce(" hi ", "TEXT")).toBe(" hi ");
    expect(parseForce('{"k": true}', "DATA")).toEqual({ k: true });
    expect(parseForce("{k", "DATA")).toBeNull();
  });

  it("keeps the error text per block and in instances", () => {
    const live = new LiveState();
    live.apply({ errors: { c: "line 1: ZeroDivisionError: division by zero", "inst/py": "boom" } });
    expect(live.errors.get("c")).toMatch(/ZeroDivision/);
    live.apply({ removed: { errors: ["c"] } });
    expect(live.errors.has("c")).toBe(false);
    const outer = scopeLive(live, "x", []);
    expect(outer.errors.size).toBe(0);
    live.apply({ errors: { "x/inst/py": "boom" } });
    const s = scopeLive(live, "x", [{ id: "inst", outputs: [] }]);
    expect(s.errors.get("inst/py")).toBe("boom");
    expect(s.errors.get("inst")).toBe("boom");
  });
});

describe("code blocks in plans", () => {
  it("lists code blocks of a plan and of block types", () => {
    const blocks = [pyBlock("c1", {}), { id: "a", type: "AND" }];
    expect(codeBlockIds(blocks)).toEqual(["c1"]);
    expect(codeBlockIds([], [{ id: "t", blocks: [{ id: "p", type: "PY" }] }])).toEqual(["t/p"]);
  });
});
