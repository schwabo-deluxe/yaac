import { afterEach, describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { groupCatalog } from "../src/canvas/yaac-library";
import { serverText, setLang } from "../src/i18n";
import { triggerText } from "../src/model/eventlog";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { defaultKeys, type ReplayResult } from "../src/model/trend";
import { areaAsType } from "../src/model/type-edit";
import { emptyPlan, type PlanData } from "../src/model/types";

const NET = ["NET_HTTP", "NET_UDP", "NET_MQTT", "NET_WS", "NET_TCP"];
const NET_IN = ["NET_MQTT_IN", "NET_UDP_IN", "NET_WEBHOOK", "NET_SSE"];
const POLL = ["NET_HTTP_POLL", "NET_MODBUS_READ"];

afterEach(() => setLang("en"));

describe("network blocks", () => {
  it("are their own library group, found by protocol and by the German group name", () => {
    const groups = new Map(groupCatalog(CATALOG));
    expect(groups.get("net")!.map((e) => e.type).sort()).toEqual([...NET, "NET_MODBUS_WRITE", ...NET_IN, ...POLL].sort());
    expect(groupCatalog(CATALOG, "mqtt").flatMap(([, l]) => l.map((e) => e.type))).toContain("NET_MQTT");
    setLang("de");
    expect(groupCatalog(CATALOG, "netzwerk").map(([c]) => c)).toEqual(["net"]);
  });

  it("have a DATA input, a trigger and OK/STATUS/RESPONSE outputs", () => {
    for (const type of NET) {
      const e = CATALOG.find((x) => x.type === type)!;
      expect(e.inputs).toEqual({ IN: "DATA", TRIG: "BOOL" });
      expect(e.outputs).toEqual({ OK: "BOOL", STATUS: "INT", RESPONSE: "DATA" });
      expect(e.params.mode).toBe("change");
    }
  });

  it("chart what they send in the backtest like outputs", () => {
    const plan = {
      ...emptyPlan("p", "P"),
      blocks: [
        { id: "k", type: "IN_REAL", x: 0, y: 0, params: {} },
        { id: "u", type: "NET_UDP", x: 200, y: 0, params: {} },
      ],
      wires: [{ from: ["k", "OUT"], to: ["u", "IN"] }],
    } as PlanData;
    const res = { series: { "k.OUT": [[0, 1]], "u.IN": [[0, 1]] } } as unknown as ReplayResult;
    expect(defaultKeys(plan, res)).toEqual(["k.OUT", "u.IN"]);
  });

  it("cannot be inside a block type", () => {
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "f", type: "FRAME", x: 100, y: 50, params: { width: 700, height: 300 }, comment: "Area" },
      { id: "u", type: "NET_HTTP", x: 300, y: 110, params: {} },
    ];
    const { problems } = areaAsType(new PlanModel(p, catalogMap(CATALOG)), "f", { id: "t", name: "T" });
    expect(problems.join("\n")).toMatch(/u: blocks with entities, references or network access/);
  });

  it("translate the Python import ban and the answer trigger", () => {
    const err = "line 3: import of 'socket' is not allowed: network and processes only through the network blocks (NET_HTTP, NET_UDP, NET_MQTT, NET_WS, NET_TCP)";
    expect(serverText(err)).toBe(err);
    expect(triggerText("net:u")).toBe("answer to u");
    setLang("de");
    expect(serverText(err)).toBe(
      "Zeile 3: Import von 'socket' ist nicht erlaubt: Netzwerk und Prozesse nur über die Netzwerk-Bausteine (NET_HTTP, NET_UDP, NET_MQTT, NET_WS, NET_TCP)",
    );
    expect(serverText(err.slice(8))).toMatch(/^Import von 'socket'/);
    expect(triggerText("net:u")).toBe("Antwort an u");
  });
});
