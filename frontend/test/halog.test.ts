import { describe, expect, it } from "vitest";
import { planEntities, planLog, unseenCount, worstLevel, type LogEntry } from "../src/model/halog";
import type { BlockData } from "../src/model/types";

const blk = (id: string, entity?: string): BlockData => ({ id, type: "IN_REAL", x: 0, y: 0, params: entity ? { entity_id: entity } : {} });
const entry = (msg: string, ts: number, level = "WARNING", exception = ""): LogEntry => ({
  name: "x", message: [msg], level, timestamp: ts, exception,
});

const blocks = [blk("a", "climate.wz"), blk("b", "climate.wz"), blk("c", "sensor.t"), blk("d"), blk("e", "")];

describe("HA log per plan", () => {
  it("collects the entities of a plan with their blocks", () => {
    expect([...planEntities(blocks)]).toEqual([["climate.wz", ["a", "b"]], ["sensor.t", ["c"]]]);
  });

  it("matches whole entity ids in message and exception, newest first", () => {
    const log = [
      entry("set_temperature {'entity_id': 'climate.wz', 'temperature': 7.0} failed", 10),
      entry("climate.wz_2 unavailable", 20),
      entry("other", 30, "ERROR", "Traceback … sensor.t: bad unit"),
      entry("xclimate.wz.y", 40),
      entry("nothing", 50),
    ];
    const hits = planLog(log, blocks);
    expect(hits.map((h) => h.entry.timestamp)).toEqual([30, 10]);
    expect(hits[1]).toMatchObject({ entities: ["climate.wz"], blocks: ["a", "b"] });
    expect(hits[0].blocks).toEqual(["c"]);
    expect(planLog(log, [blk("d")])).toEqual([]);
  });

  it("counts unseen entries and finds the worst level", () => {
    const hits = planLog([entry("climate.wz", 10), entry("sensor.t", 20, "ERROR")], blocks);
    expect(unseenCount(hits, 0)).toBe(2);
    expect(unseenCount(hits, 15)).toBe(1);
    expect(worstLevel(hits)).toBe("ERROR");
    expect(worstLevel(hits.slice(1))).toBe("WARNING");
    expect(worstLevel([])).toBe("");
  });
});
