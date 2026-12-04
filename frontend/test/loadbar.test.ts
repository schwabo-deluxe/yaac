import { describe, expect, it, vi } from "vitest";
import type { PlanLoad } from "../src/model/live";
import { LoadPoller, formatPct, loadBarModel, loadBarTooltip, loadLevel, type LoadReport } from "../src/model/loadbar";

const pl = (cpu_pct: number): PlanLoad => ({ runs_per_min: 60, ms_per_min: 1, avg_ms: 0.02, max_ms: 0.1, cpu_pct, total_runs: 5 });
const rep = (total: number, plans: Record<string, PlanLoad> = {}): LoadReport => ({ plans, total: { runs_per_min: 120, ms_per_min: 2, cpu_pct: total } });

describe("load bar", () => {
  it("formats and rates", () => {
    expect(formatPct(0)).toBe("0");
    expect(formatPct(0.1023)).toBe("0.102");
    expect(formatPct(2.34)).toBe("2.3");
    expect(loadLevel(4.9)).toBe("ok");
    expect(loadLevel(5)).toBe("warn");
    expect(loadLevel(20)).toBe("alarm");
  });
  it("model: plan value, dash, hidden, live override", () => {
    const r = rep(0.131, { a: pl(0.102) });
    expect(loadBarModel(null, "a", true)).toBeNull();
    expect(loadBarModel(r, "a", true)).toEqual({ plan: "0.102", total: "0.131", level: "ok" });
    expect(loadBarModel(r, "b", true)?.plan).toBe("–");
    expect(loadBarModel(r, "a", false)?.plan).toBeNull();
    expect(loadBarModel(r, "a", true, pl(1.5))?.plan).toBe("1.5");
  });
  it("tooltip names both parts", () => {
    const tip = loadBarTooltip(rep(0.131, { a: pl(0.102) }), "a", true);
    expect(tip).toContain("This plan");
    expect(tip).toContain("All plans");
    expect(loadBarTooltip(rep(1), "a", false)).not.toContain("This plan");
    expect(loadBarTooltip(rep(1), "x", true)).toContain("Not running");
  });
});

describe("LoadPoller", () => {
  it("polls, never overlaps, stops", async () => {
    vi.useFakeTimers();
    let resolve!: (r: LoadReport) => void;
    const fetch = vi.fn(() => new Promise<LoadReport>((r) => (resolve = r)));
    const changed = vi.fn();
    const p = new LoadPoller(fetch, changed, 1000);
    p.start();
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(3000);
    expect(fetch).toHaveBeenCalledTimes(1); // still pending
    resolve(rep(1));
    await vi.advanceTimersByTimeAsync(0);
    expect(p.report?.total.cpu_pct).toBe(1);
    expect(changed).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(fetch).toHaveBeenCalledTimes(2);
    p.stop();
    resolve(rep(9));
    await vi.advanceTimersByTimeAsync(5000);
    expect(p.report?.total.cpu_pct).toBe(1); // late answer after stop ignored
    expect(fetch).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
