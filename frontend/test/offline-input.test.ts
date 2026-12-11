import { describe, expect, it } from "vitest";
import { offlineInput } from "../src/model/offline-input";

const blk = (id: string, type: string, params: Record<string, unknown> = {}) => ({ id, type, x: 0, y: 0, params });
const plan = (blocks: ReturnType<typeof blk>[], wires: [string, string, string, string][]) =>
  ({ blocks, wires: wires.map(([a, b, c, d]) => ({ from: [a, b], to: [c, d] })) }) as never;

describe("offlineInput", () => {
  const states = { "sensor.at": { state: "4.5", attributes: { feels: 2 } }, "sensor.bad": { state: "unavailable" } };
  it("reads the entity of a feeding IN_REAL", () => {
    expect(offlineInput(plan([blk("i", "IN_REAL", { entity_id: "sensor.at" }), blk("l", "SETPOINT_LEARN")], [["i", "OUT", "l", "AT"]]), "l", "AT", states)).toBe(4.5);
  });
  it("reads an attribute", () => {
    expect(offlineInput(plan([blk("i", "IN_REAL", { entity_id: "sensor.at", attribute: "feels" }), blk("l", "X")], [["i", "OUT", "l", "AT"]]), "l", "AT", states)).toBe(2);
  });
  it("follows jump marks", () => {
    const p = plan(
      [blk("i", "IN_REAL", { entity_id: "sensor.at" }), blk("jo", "JUMP_OUT_REAL", { name: "at" }), blk("ji", "JUMP_IN_REAL", { name: "at" }), blk("l", "X")],
      [["i", "OUT", "jo", "IN"], ["ji", "OUT", "l", "AT"]],
    );
    expect(offlineInput(p, "l", "AT", states)).toBe(4.5);
  });
  it("gives nothing for other sources, unwired inputs or non-numbers", () => {
    expect(offlineInput(plan([blk("c", "ADD"), blk("l", "X")], [["c", "OUT", "l", "AT"]]), "l", "AT", states)).toBeUndefined();
    expect(offlineInput(plan([blk("l", "X")], []), "l", "AT", states)).toBeUndefined();
    expect(offlineInput(plan([blk("i", "IN_REAL", { entity_id: "sensor.bad" }), blk("l", "X")], [["i", "OUT", "l", "AT"]]), "l", "AT", states)).toBeUndefined();
  });
});
