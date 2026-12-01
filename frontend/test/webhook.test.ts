import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { pasteCommand } from "../src/model/clipboard";
import { triggerText } from "../src/model/eventlog";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { IN_TYPES, OUT_TYPES } from "../src/model/trend";
import { emptyPlan, type BlockData, type PlanData } from "../src/model/types";
import { adoptWebhookIds, freshWebhookIds, NET_IN_TYPES, newWebhookId, webhookUrl } from "../src/model/webhook";

const cat = catalogMap(CATALOG);

describe("webhook ids", () => {
  it("makes 32 hex digits from 16 random bytes", () => {
    const id = newWebhookId();
    expect(id).toMatch(/^[0-9a-f]{32}$/);
    expect(newWebhookId()).not.toBe(id);
    expect(newWebhookId((b) => b.fill(171))).toBe("ab".repeat(16));
  });

  it("builds the URL from the HA address or the page origin", () => {
    expect(webhookUrl("abc", "http://ha.local:8123/")).toBe("http://ha.local:8123/api/webhook/abc");
    expect(webhookUrl("a b", "https://x")).toBe("https://x/api/webhook/a%20b");
  });

  it("gives a new webhook block an id at once", () => {
    const model = new PlanModel(emptyPlan("p", "P"), cat);
    const b = model.createBlock("NET_WEBHOOK", 0, 0);
    expect(String(b.params.webhook_id)).toMatch(/^[0-9a-f]{32}$/);
    expect(model.createBlock("NET_UDP_IN", 0, 0).params).toEqual({});
  });

  it("gives pasted webhook blocks new ids", () => {
    const model = new PlanModel(emptyPlan("p", "P"), cat);
    const b = { id: "w1", type: "NET_WEBHOOK", x: 0, y: 0, params: { webhook_id: "x".repeat(32), methods: "GET" } };
    const cmd = pasteCommand(model, { yaac: 1, blocks: [b], wires: [] }, 20, 20);
    model.plan.blocks.push(...cmd.blocks);
    const pasted = model.plan.blocks[0];
    expect(pasted.params.webhook_id).not.toBe("x".repeat(32));
    expect(pasted.params.methods).toBe("GET");
    expect(b.params.webhook_id).toBe("x".repeat(32)); // the clipboard data is unchanged
    const blocks: BlockData[] = [{ ...b, params: { ...b.params } }, { id: "u", type: "NET_UDP_IN", x: 0, y: 0, params: { port: 5000 } }];
    freshWebhookIds(blocks, () => "new");
    expect([blocks[0].params.webhook_id, blocks[1].params]).toEqual(["new", { port: 5000 }]);
  });

  it("adopts the ids the server made for blocks without one", () => {
    const plan: PlanData = {
      ...emptyPlan("p", "P"),
      blocks: [
        { id: "a", type: "NET_WEBHOOK", x: 0, y: 0, params: {} },
        { id: "b", type: "NET_WEBHOOK", x: 0, y: 0, params: { webhook_id: "mine" } },
      ],
    };
    const saved: PlanData = {
      ...plan,
      blocks: [
        { id: "a", type: "NET_WEBHOOK", x: 0, y: 0, params: { webhook_id: "server" } },
        { id: "b", type: "NET_WEBHOOK", x: 0, y: 0, params: { webhook_id: "other" } },
      ],
    };
    expect(adoptWebhookIds(plan, saved)).toBe(1);
    expect(plan.blocks.map((b) => b.params.webhook_id)).toEqual(["server", "mine"]);
    expect(adoptWebhookIds(plan, undefined)).toBe(0);
  });
});

describe("network receivers", () => {
  it("are inputs, not outputs", () => {
    for (const type of ["NET_MQTT_IN", "NET_UDP_IN", "NET_WEBHOOK", "NET_SSE"]) {
      expect([IN_TYPES.test(type), OUT_TYPES.test(type), NET_IN_TYPES.test(type)]).toEqual([true, false, true]);
    }
    for (const type of ["NET_HTTP_POLL", "NET_MODBUS_READ"]) {
      expect([IN_TYPES.test(type), OUT_TYPES.test(type), NET_IN_TYPES.test(type)]).toEqual([true, false, false]);
    }
    for (const type of ["NET_MQTT", "NET_UDP", "NET_HTTP", "NET_MODBUS_WRITE", "NET_HTTP_POLLX", "OUT_REAL"]) {
      expect([IN_TYPES.test(type), OUT_TYPES.test(type), NET_IN_TYPES.test(type)]).toEqual([false, true, false]);
    }
  });

  it("are in the catalog with OUT as message port", () => {
    for (const type of ["NET_MQTT_IN", "NET_UDP_IN", "NET_WEBHOOK", "NET_SSE"]) {
      const e = cat.get(type);
      expect(e?.outputs.OUT).toBe("DATA");
      expect(e?.inputs).toEqual({});
    }
  });

  it("names the trigger of a network message in the event log", () => {
    expect(triggerText("net_in:r1")).toBe("message to r1");
    expect(triggerText("poll:p1")).toBe("poll of p1");
  });
});
