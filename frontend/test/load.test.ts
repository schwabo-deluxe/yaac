import { describe, expect, it } from "vitest";
import { LiveState, formatLoad, type PlanLoad } from "../src/model/live";

const l = (cpu_pct: number): PlanLoad => ({ runs_per_min: 60, ms_per_min: 1, avg_ms: 0.02, max_ms: 0.1, cpu_pct, total_runs: 5 });

describe("plan load", () => {
  it("formats the cpu share", () => {
    expect(formatLoad(l(0))).toBe("0 % CPU");
    expect(formatLoad(l(0.001))).toBe("<0.01 % CPU");
    expect(formatLoad(l(0.0123))).toBe("0.012 % CPU");
    expect(formatLoad(l(2.345))).toBe("2.3 % CPU");
  });
  it("is taken from live messages", () => {
    const s = new LiveState();
    s.apply({ load: l(0.5) });
    expect(s.load?.cpu_pct).toBe(0.5);
    s.apply({ values: {} });
    expect(s.load?.cpu_pct).toBe(0.5);
  });
});
