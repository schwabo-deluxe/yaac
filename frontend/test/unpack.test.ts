import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { isBundle, unpackEntry, unpackKeys } from "../src/model/bundle";
import { entryOf } from "../src/model/code-block";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { emptyPlan } from "../src/model/types";
import { checkConnection, portType } from "../src/model/wiring";

const cat = catalogMap(CATALOG);

describe("UNPACK keys", () => {
  it("parses name and optional type like the engine", () => {
    expect(unpackKeys("a, b:BOOL, c:text, d:INT")).toEqual([
      ["a", "REAL"],
      ["b", "BOOL"],
      ["c", "TEXT"],
      ["d", "INT"],
    ]);
    expect(unpackKeys("a, a, 9x, e:NOPE, f")).toEqual([
      ["a", "REAL"],
      ["f", "REAL"],
    ]);
    expect(unpackKeys(undefined)).toEqual([]);
    expect(unpackKeys(Array.from({ length: 30 }, (_, i) => `k${i}`).join(",")).length).toBe(16);
  });

  it("gives one output per key, typed, and reuses the entry", () => {
    const base = cat.get("UNPACK")!;
    expect(base.outputs).toEqual({});
    const e = entryOf(cat, { type: "UNPACK", params: { keys: "pos_links, shade:BOOL" } })!;
    expect(e.outputs).toEqual({ pos_links: "REAL", shade: "BOOL" });
    expect(e.inputs).toEqual({ IN: "DATA" });
    expect(entryOf(cat, { type: "UNPACK", params: { keys: "pos_links, shade:BOOL" } })).toBe(e);
    expect(unpackEntry(base, { keys: "x" }).outputs).toEqual({ x: "REAL" });
    expect(isBundle(e, "in", "IN")).toBe(true);
  });

  it("wires by the type of the key", () => {
    const p = emptyPlan("u", "U");
    p.blocks = [
      { id: "un", type: "UNPACK", x: 0, y: 0, params: { keys: "a, f:BOOL" } },
      { id: "add", type: "ADD", x: 300, y: 0, params: {} },
      { id: "not", type: "NOT", x: 300, y: 100, params: {} },
    ];
    const m = new PlanModel(p, cat);
    expect(portType(m, "un", "a", "out")).toBe("REAL");
    expect(portType(m, "un", "f", "out")).toBe("BOOL");
    const hit = (id: string, name: string, dir: "in" | "out") => ({ id, name, dir, x: 0, y: 0 }) as never;
    expect(checkConnection(m, hit("un", "f", "out"), hit("not", "IN", "in")).ok).toBe(true);
    expect(checkConnection(m, hit("un", "a", "out"), hit("not", "IN", "in")).ok).toBe(false);
  });
});

describe("new blind blocks in the catalog", () => {
  it("BLINDS has the bundle ports and the CONFIRM_JOG ports are there", () => {
    const b = cat.get("BLINDS")!;
    expect(Object.keys(b.inputs)).toEqual(["env", "facade", "cfg", "auto", "now", "close", "slats", "privacy", "tilt_ofs", "profile", "profile_set", "profile_off"]);
    expect(isBundle(b, "out", "status")).toBe(true);
    expect(isBundle(b, "in", "env")).toBe(true);
    const j = cat.get("CONFIRM_JOG")!;
    expect(Object.keys(j.outputs)).toEqual(["MOVE", "BUSY", "AUTO"]);
    expect(b.i18n?.de?.title).toBe("Jalousien");
    expect(j.i18n?.de?.title).toBe("Bestätigungsfahrt");
  });
});
