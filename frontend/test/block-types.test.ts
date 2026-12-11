import { describe, expect, it } from "vitest";
import { ApiError } from "../src/api/api";
import { CATALOG, MockApi } from "../src/api/mock";
import { groupCatalog } from "../src/canvas/yaac-library";
import { badge, instanceType, isInstance, typeEntry, typePorts, withTypes } from "../src/model/block-types";
import { blockSize, portLabel, ports } from "../src/model/geometry";
import { paramFields } from "../src/model/params";
import { AddBlocks, catalogMap, History, PlanModel } from "../src/model/plan-model";
import { Editor } from "../src/model/editor";
import { emptyPlan, type BlockTypeData } from "../src/model/types";
import { ChangeWires, checkConnection, type PortHit } from "../src/model/wiring";

/** Type "heat": inputs t (REAL, constant 20) and on (BOOL), output y (REAL). */
function heat(): BlockTypeData {
  return {
    id: "heat",
    name: "Heating curve",
    desc: "Setpoint from outdoor temperature",
    rev: 0,
    inputs: ["a_t", "a_on"],
    outputs: ["a_y"],
    blocks: [
      { id: "a_t", type: "AREA_IN_REAL", x: 0, y: 0, params: { name: "outdoor", IN: 20 } },
      { id: "a_on", type: "AREA_IN_BOOL", x: 0, y: 80, params: { name: "enable" } },
      { id: "k", type: "MUL", x: 200, y: 0, params: {} },
      { id: "a_y", type: "AREA_OUT_REAL", x: 400, y: 0, params: { name: "setpoint" } },
    ],
    wires: [
      { from: ["a_t", "OUT"], to: ["k", "IN1"] },
      { from: ["k", "OUT"], to: ["a_y", "IN"] },
    ],
  };
}

function model() {
  const cat = catalogMap(withTypes(CATALOG, [heat()]));
  const p = emptyPlan("p", "P");
  p.blocks = [{ id: "r", type: "IN_REAL", x: 0, y: 0, params: {} }];
  return new PlanModel(p, cat);
}

describe("block type entries", () => {
  it("has the ports in order, labelled with the area connection names", () => {
    const e = typeEntry(heat());
    expect(e.type).toBe("USER:heat");
    expect(e.category).toBe("user");
    expect(Object.entries(e.inputs)).toEqual([["a_t", "REAL"], ["a_on", "BOOL"]]);
    expect(e.outputs).toEqual({ a_y: "REAL" });
    expect(portLabel(e, "a_t")).toBe("outdoor");
    expect(portLabel(e, "a_y")).toBe("setpoint");
    expect(portLabel(e, "x")).toBe("x");
  });

  it("describes a port with the comment of its area connection", () => {
    const t = heat();
    t.blocks = t.blocks.map((b) => (b.id === "a_t" ? { ...b, comment: " Outdoor temperature " } : b));
    const e = typeEntry(t);
    expect(e.port_desc.a_t).toBe("Outdoor temperature");
    expect(e.port_desc.a_on).toBeUndefined();
  });

  it("takes the input constants from the area inputs inside the type", () => {
    const e = typeEntry(heat());
    expect(e.input_defaults).toEqual({ a_t: 20, a_on: false });
    const fields = paramFields(e).filter((f) => f.input);
    expect(fields.map((f) => [f.key, f.default])).toEqual([["a_t", 20], ["a_on", false]]);
  });

  it("prefers the ports from the backend", () => {
    const t = { ...heat(), ports: { inputs: [{ id: "a_on", label: "on", type: "BOOL" as const }], outputs: [] } };
    expect(typePorts(t).inputs.map((p) => p.id)).toEqual(["a_on"]);
    expect(Object.keys(typeEntry(t).inputs)).toEqual(["a_on"]);
  });

  it("takes TEXT and DATA ports; a DATA port feeding a bundle input is a bundle", () => {
    const t: BlockTypeData = {
      id: "blind",
      name: "Blind",
      rev: 0,
      inputs: ["cfg", "why"],
      outputs: ["dout"],
      blocks: [
        { id: "cfg", type: "AREA_IN_DATA", x: 0, y: 0, params: { name: "cfg" } },
        { id: "why", type: "AREA_IN_TEXT", x: 0, y: 80, params: { name: "why" } },
        { id: "bal", type: "POWER_BALANCE", x: 200, y: 0, params: {} },
        { id: "dout", type: "AREA_OUT_DATA", x: 400, y: 0, params: { name: "out" } },
      ],
      wires: [{ from: ["cfg", "OUT"], to: ["bal", "CFG"] }],
    };
    const e = withTypes(CATALOG, [t]).find((x) => x.type === "USER:blind")!;
    expect(e.inputs).toEqual({ cfg: "DATA", why: "TEXT" });
    expect(e.outputs).toEqual({ dout: "DATA" });
    expect(e.bundles).toEqual({ in: ["cfg"] });
    expect(catalogMap(CATALOG).get("AREA_IN_TEXT")?.inputs).toEqual({ IN: "TEXT" });
  });

  it("replaces the entries of older types and lists them under My blocks", () => {
    const old = withTypes(CATALOG, [{ ...heat(), id: "gone" }]);
    const now = withTypes(old, [heat()]);
    expect(now.filter((e) => isInstance(e.type)).map((e) => e.type)).toEqual(["USER:heat"]);
    expect(now.length).toBe(CATALOG.length + 1);
    expect(groupCatalog(now)[0][0]).toBe("user");
    expect(badge(typeEntry(heat()))).toBe("HC");
    expect(badge(typeEntry({ ...heat(), name: "smooth" }))).toBe("SMO");
    expect(badge(typeEntry({ ...heat(), name: "Smooth + limit" }))).toBe("SL");
  });

  it("is wide enough for the labels and the name", () => {
    const e = typeEntry(heat());
    const narrow = typeEntry({ ...heat(), name: "H", blocks: heat().blocks.map((b) => ({ ...b, params: { ...b.params, name: "x" } })) });
    expect(blockSize(e).w).toBeGreaterThan(blockSize(narrow).w);
    expect(blockSize(e).w).toBeGreaterThanOrEqual("Heating curve".length * 7 + 24);
  });
});

describe("instances in a plan", () => {
  it("get an id from the type id and ports like a block", () => {
    const m = model();
    const b = m.createBlock(instanceType("heat"), 200, 0);
    expect(b.id).toBe("heat1");
    const ps = ports(b, m.catalog.get(b.type));
    expect(ps.map((p) => `${p.dir}:${p.name}`)).toEqual(["in:a_t", "in:a_on", "out:a_y"]);
  });

  it("wire by port type and undo like other blocks", () => {
    const m = model();
    const h = new History(m);
    const b = m.createBlock(instanceType("heat"), 200, 0);
    h.run(new AddBlocks([b]));
    const hit = (id: string, name: string, dir: "in" | "out"): PortHit => {
      const blk = m.block(id)!;
      return { ...ports(blk, m.catalog.get(blk.type)).find((p) => p.name === name && p.dir === dir)!, id };
    };
    expect(checkConnection(m, hit("r", "OUT", "out"), hit("heat1", "a_t", "in")).ok).toBe(true);
    expect(checkConnection(m, hit("r", "OUT", "out"), hit("heat1", "a_on", "in")).ok).toBe(false);
    h.undo();
    expect(m.block("heat1")).toBeUndefined();
    h.redo();
    expect(m.block("heat1")?.type).toBe("USER:heat");
  });
});

describe("mock api block types", () => {
  it("saves with rev check, lists ports and users, refuses deleting a used type", async () => {
    const api = new MockApi();
    const saved = await api.saveType(heat(), null);
    expect(saved.rev).toBe(1);
    expect(saved.ports?.outputs).toEqual([{ id: "a_y", label: "setpoint", type: "REAL" }]);
    await expect(api.saveType(heat(), 0)).rejects.toMatchObject({ code: "conflict" });
    const p = emptyPlan("p", "P");
    p.enabled = true;
    p.blocks = [{ id: "h", type: "USER:heat", x: 0, y: 0, params: {} }];
    api.plans.set("p", p);
    expect((await api.types())[0].used_by).toEqual({ plans: ["p"], types: [] });
    const err = await api.deleteType("heat").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).errors[0]).toContain("used by plan p");
    api.liveInterval = 0;
    let values: Record<string, unknown> = {};
    await api.subscribeLive("p", (m) => (values = m.values ?? {}));
    expect(Object.keys(values).filter((k) => !k.includes("/"))).toEqual(["h.a_y"]);
    expect(values).toHaveProperty(["h/a_t.OUT"]);
    p.blocks = [];
    await api.deleteType("heat");
    expect(await api.types()).toEqual([]);
  });
});

describe("stale ports", () => {
  it("keeps ports a type lost while wires still use them, until the wires are gone", () => {
    const type: BlockTypeData = {
      id: "t", name: "T", rev: 1, inputs: ["a"], outputs: [],
      blocks: [{ id: "a", type: "AREA_IN_REAL", x: 0, y: 0, params: { name: "a" } }], wires: [],
    };
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "s", type: "USER:t", x: 200, y: 0, params: {} },
      { id: "k", type: "MUL", x: 0, y: 0, params: {} },
    ];
    p.wires = [{ from: ["k", "OUT"], to: ["s", "gone"] }, { from: ["s", "lost"], to: ["k", "IN1"] }];
    const ed = new Editor(p, catalogMap(withTypes(CATALOG, [type])));
    const e = () => ed.model.catalog.get("USER:t")!;
    expect(e().stale).toEqual(["gone", "lost"]);
    expect(Object.keys(e().inputs)).toEqual(["a", "gone"]);
    expect(e().outputs.lost).toBe("REAL");
    expect(checkConnection(ed.model, { id: "k", name: "OUT", dir: "out", x: 0, y: 0 }, { id: "s", name: "gone", dir: "in", x: 0, y: 0 }).ok).toBe(false);
    ed.history.run(new ChangeWires([...p.wires], []));
    expect(e().stale).toBeUndefined();
    expect(Object.keys(e().inputs)).toEqual(["a"]);
    ed.history.undo();
    expect(e().stale).toEqual(["gone", "lost"]);
  });
});

describe("typeEntry learn curves", () => {
  const blk = (id: string, type: string, extra: Record<string, unknown> = {}) => ({ id, type, x: 0, y: 0, params: {}, ...extra });
  const t = (tparams: Record<string, string>) =>
    ({
      id: "la", name: "LA", rev: 1, inputs: ["a_at"], outputs: ["a_ch"],
      blocks: [blk("a_at", "AREA_IN_REAL"), blk("lrn", "SETPOINT_LEARN", { tparams }), blk("a_ch", "AREA_OUT_TEXT")],
      wires: [{ from: ["a_at", "OUT"], to: ["lrn", "AT"] }, { from: ["lrn", "CURVE_HEAT"], to: ["a_ch", "IN"] }],
    }) as never;
  it("maps an inner SETPOINT_LEARN whose curve is a type param", () => {
    expect(typeEntry(t({ curve_heat: "Heizkurve" })).learn).toEqual({ prefix: "@lrn.", at: "a_at", outputs: { CURVE_HEAT: "a_ch" } });
  });
  it("has none without a curve type param", () => {
    expect(typeEntry(t({ room: "Raum" })).learn).toBeUndefined();
  });
});
