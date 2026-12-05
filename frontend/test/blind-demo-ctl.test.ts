import { describe, expect, it } from "vitest";
import snippet from "../../custom_components/yaac/snippets/blind_auto_blinds.json";
import { CATALOG } from "../src/api/mock";
import { dayStart } from "../src/model/blind-demo";
import { BlindDemo, type DemoApi, type DemoEvent } from "../src/model/blind-demo-ctl";
import { catalogMap } from "../src/model/plan-model";
import type { SimControl, SimInfo, SimMessage, SimRequest, SimSet } from "../src/model/sim";
import { emptyPlan, type PlanData } from "../src/model/types";

const cat = catalogMap(CATALOG);
const SITE = { lat: 48.14, lon: 11.58 };
const DATE = "2026-06-21";
const T0 = dayStart(DATE);

function plan(covers: boolean): PlanData {
  const p = emptyPlan("room", "Room");
  p.blocks = structuredClone(snippet.blocks) as unknown as PlanData["blocks"];
  p.wires = structuredClone(snippet.wires) as unknown as PlanData["wires"];
  if (covers) for (const id of ["out_pos", "out_tilt"]) p.blocks.find((b) => b.id === id)!.params.entity_id = "cover.living_room";
  return p;
}

/** An API that records what is asked of it and lets the test play the server. */
class Fake implements DemoApi {
  subs: { req: SimRequest; cb: (m: SimMessage) => void; open: boolean }[] = [];
  controls: SimControl[] = [];
  sets: SimSet[] = [];
  demo: { cb: (e: DemoEvent) => void; req: { plan_id: string; blocks: string[] }; open: boolean } | null = null;
  demoWrites: [string, string, number][] = [];
  demoStops: string[] = [];
  now = T0;
  playing = false;
  speed = 1;
  failDemo = false;

  info(over: Partial<SimInfo> = {}): SimInfo {
    return { now: this.now, t0: T0, t1: T0 + 31 * 86400, playing: this.playing, speed: this.speed, target: null, slow: false, done: false, error: null, writes: {}, ...over };
  }

  async subscribeSim(req: SimRequest, cb: (m: SimMessage) => void) {
    const sub = { req, cb, open: true };
    this.subs.push(sub);
    this.now = req.t0 ?? T0;
    this.playing = req.playing ?? true;
    this.speed = req.speed ?? 1;
    cb({ values: {}, blocks: {}, session: `s${this.subs.length}`, sim: this.info() });
    return () => {
      sub.open = false;
    };
  }

  async simControl(_session: string, ctl: SimControl) {
    this.controls.push(ctl);
    if (ctl.action === "play") this.playing = true;
    if (ctl.action === "pause") this.playing = false;
    if (ctl.action === "speed") this.speed = ctl.speed;
    if (ctl.action === "jump") this.now += ctl.seconds;
    return this.info();
  }

  async simSet(_session: string, set: SimSet) {
    this.sets.push(set);
    return { sim: this.info(), forces: {} };
  }

  async demoStart(req: { plan_id: string; blocks: string[] }, cb: (e: DemoEvent) => void) {
    if (this.failDemo) throw new Error("cover already driven");
    this.demo = { cb, req, open: true };
    cb({ demo: "d1", timeout: 1800, min_interval: 5, remaining: 1800 });
    return () => {
      if (this.demo) this.demo.open = false;
    };
  }

  async demoWrite(demo: string, entity: string, kind: "position" | "tilt", value: number) {
    this.demoWrites.push([entity, kind, value]);
    return { status: "written", remaining: 1700, writes: this.demoWrites.length };
  }

  async demoStop(demo: string) {
    this.demoStops.push(demo);
    return { saved: {} };
  }

  /** The server tells the new state of the plan. */
  send(msg: SimMessage = {}, sub = this.subs[this.subs.length - 1]) {
    sub.cb({ sim: this.info(), ...msg });
  }

  status(values: Record<string, number | boolean | string>, now = this.now) {
    this.now = now;
    this.send({ values: { "blinds.status": values, "blinds.why": String(values.why_blind ?? "") } });
  }
}

function make(covers = false) {
  const api = new Fake();
  let wall = 1_000_000;
  const demo = new BlindDemo(api, plan(covers), "blinds", cat, SITE, true, () => wall);
  demo.setup = { date: DATE, weather: "sunny", presence: true };
  return { api, demo, tick: (ms: number) => (wall += ms) };
}

describe("starting the day", () => {
  it("runs the plan's own logic in a simulation from midnight with the weather as series, and plays", async () => {
    const { api, demo } = make();
    demo.speed = 60;
    await demo.start();
    const req = api.subs[0].req;
    expect(req.start).toBe("hand");
    expect(req.t0).toBe(T0);
    expect(req.plan?.id).toBe("room");
    expect(req.plan?.blocks.some((b) => b.type === "BLINDS")).toBe(true);
    expect(req.speed).toBe(60);
    expect(req.playing).toBe(false);
    expect(req.write_back).toBe(false);
    expect(Object.keys(req.series!).sort()).toEqual(["door", "gust", "heating", "home", "pres", "rad", "tmax", "troom"]);
    expect(api.controls).toEqual([{ action: "play" }]);
    expect(demo.playing).toBe(true);
    expect(demo.busy).toBe(false);
    expect(demo.sim.session).toBe("s1");
  });

  it("does not run in the live plan: nothing real is written without the options", async () => {
    const { api, demo } = make(true);
    await demo.start();
    api.status({ pos_blind: 0, tilt_blind: 20 });
    expect(api.demo).toBeNull();
    expect(api.demoWrites).toEqual([]);
  });

  it("reports an error of the server", async () => {
    const { api, demo } = make();
    api.subscribeSim = async () => {
      throw new Error("too many simulations");
    };
    await demo.start();
    expect(demo.error).toMatch(/too many/);
    expect(demo.busy).toBe(false);
  });
});

describe("the blind follows the logic", () => {
  it("reads the status per blind and animates the travel in simulated time", async () => {
    const { api, demo } = make();
    await demo.start();
    api.status({ pos_blind: 100, tilt_blind: 50, why_blind: "Night" }, T0 + 3600);
    expect(demo.status("blind")).toMatchObject({ pos: 100, tilt: 50, shade: false, why: "Night" });
    api.status({ pos_blind: 0, tilt_blind: 20, shade_blind: true, why_blind: "Shading" }, T0 + 40000);
    const st = demo.status("blind");
    expect(st).toMatchObject({ pos: 0, tilt: 20, shade: true, why: "Shading" });
    // the clock does not run in this test: at the time of the command the blind is still up, 15 s later half way
    expect(demo.blindNow("blind").pos).toBe(100);
    api.status({ pos_blind: 0, tilt_blind: 20, shade_blind: true }, T0 + 40015);
    expect(demo.blindNow("blind").pos).toBeCloseTo(50, 0);
    api.status({ pos_blind: 0, tilt_blind: 20, shade_blind: true }, T0 + 40030);
    expect(demo.blindNow("blind").pos).toBe(0);
    expect(demo.blindNow("blind").tilt).toBe(20);
  });

  it("takes the travel time of the setting", async () => {
    const { api, demo } = make();
    await demo.start();
    demo.setTravel(10);
    api.status({ pos_blind: 0, tilt_blind: 50 }, T0 + 100);
    api.status({ pos_blind: 0, tilt_blind: 50 }, T0 + 105);
    expect(demo.blindNow("blind").pos).toBeCloseTo(50, 0);
    expect(demo.travel).toBe(10);
    demo.setTravel(9999);
    expect(demo.travel).toBe(300);
  });

  it("reports the positions of the blinds back to the logic, at most once a second", async () => {
    const { api, demo, tick } = make();
    await demo.start();
    api.sets.length = 0;
    api.status({ pos_blind: 100, tilt_blind: 50 }, T0 + 10);
    await Promise.resolve();
    api.status({ pos_blind: 0, tilt_blind: 50 }, T0 + 20);
    await new Promise((r) => setTimeout(r, 0));
    // the first report went out, the second is within a second
    expect(api.sets.filter((s) => s.action === "set_input" && s.block_id === "now").length).toBeLessThanOrEqual(1);
    tick(1500);
    api.status({ pos_blind: 0, tilt_blind: 50 }, T0 + 40);
    await new Promise((r) => setTimeout(r, 0));
    const reports = api.sets.filter((s) => s.action === "set_input" && s.block_id === "now");
    expect(reports.length).toBeGreaterThanOrEqual(1);
  });

  it("stops at the end of the day", async () => {
    const { api, demo } = make();
    await demo.start();
    api.playing = true;
    api.status({ pos_blind: 100, tilt_blind: 50 }, T0 + 86400);
    await new Promise((r) => setTimeout(r, 0));
    expect(api.controls.at(-1)).toEqual({ action: "pause" });
  });
});

describe("controls", () => {
  it("jumps ahead for a later time and starts the day again for an earlier one", async () => {
    const { api, demo } = make();
    await demo.start();
    api.status({ pos_blind: 100, tilt_blind: 50 }, T0 + 8 * 3600);
    await demo.seek(10 * 60);
    expect(api.controls.at(-1)).toEqual({ action: "jump", seconds: 2 * 3600 });
    expect(api.subs).toHaveLength(1);
    api.status({ pos_blind: 100, tilt_blind: 50 }, T0 + 10 * 3600);
    await demo.seek(6 * 60);
    expect(api.subs).toHaveLength(2);
    expect(api.subs[0].open).toBe(false);
    expect(api.subs[1].req.t0).toBe(T0);
    expect(api.controls.filter((c) => c.action === "jump").at(-1)).toEqual({ action: "jump", seconds: 6 * 3600 });
    expect(demo.playing).toBe(true);
  });

  it("plays again from midnight when the day is over", async () => {
    const { api, demo } = make();
    await demo.start();
    api.status({ pos_blind: 100, tilt_blind: 50 }, T0 + 86400);
    await demo.play();
    expect(api.subs).toHaveLength(2);
  });

  it("changing the day, the weather or the presence runs the day again with the new series", async () => {
    const { api, demo } = make();
    await demo.start();
    api.status({ pos_blind: 100, tilt_blind: 50 }, T0 + 5 * 3600);
    await demo.reconfigure({ weather: "cloudy", presence: false });
    expect(api.subs).toHaveLength(2);
    const s = api.subs[1].req.series!;
    expect(s.tmax[0][1]).toBeLessThan(20);
    expect(s.pres[0][1]).toBe(false);
    expect(api.controls.filter((c) => c.action === "jump").at(-1)).toEqual({ action: "jump", seconds: 5 * 3600 });
    await demo.reconfigure({ date: "2026-12-21" });
    expect(api.subs[2].req.t0).toBe(dayStart("2026-12-21"));
    expect(api.controls.filter((c) => c.action === "jump")).toHaveLength(1); // from midnight
  });

  it("sets the speed", async () => {
    const { api, demo } = make();
    await demo.start();
    await demo.setSpeed(720);
    expect(api.controls.at(-1)).toEqual({ action: "speed", speed: 720 });
    expect(demo.speed).toBe(720);
  });

  it("closing ends the session", async () => {
    const { api, demo } = make();
    await demo.start();
    await demo.close();
    expect(api.subs[0].open).toBe(false);
  });
});

describe("real covers", () => {
  it("cannot be switched on without cover outputs", async () => {
    const { api, demo } = make(false);
    await demo.start();
    expect(demo.options.slats.enabled).toBe(false);
    await demo.setReal(true, false);
    expect(api.demo).toBeNull();
    expect(demo.slats).toBe(false);
  });

  it("starts the demo session with the outputs of the blind and follows the slats", async () => {
    const { api, demo, tick } = make(true);
    await demo.start();
    expect(demo.options.slats.enabled && demo.options.height.enabled).toBe(true);
    await demo.setReal(true, false);
    expect(api.demo!.req).toEqual({ plan_id: "room", blocks: ["out_pos", "out_tilt"] });
    expect(demo.demoId).toBe("d1");
    expect(demo.slats).toBe(true);
    expect(demo.height).toBe(false);
    api.status({ pos_blind: 0, tilt_blind: 20 }, T0 + 1000);
    tick(6000);
    api.status({ pos_blind: 0, tilt_blind: 20 }, T0 + 1060);
    await new Promise((r) => setTimeout(r, 0));
    expect(api.demoWrites.every(([e, k]) => e === "cover.living_room" && k === "tilt")).toBe(true);
    expect(api.demoWrites.length).toBeGreaterThanOrEqual(1);
    expect(demo.realRemaining).toBe(1700);
  });

  it("drives the height too, but only up to 60x: faster switches it off", async () => {
    const { api, demo } = make(true);
    demo.speed = 60;
    await demo.start();
    await demo.setReal(true, true);
    expect(demo.height).toBe(true);
    api.status({ pos_blind: 0, tilt_blind: 20 }, T0 + 1000);
    await new Promise((r) => setTimeout(r, 0));
    expect(api.demoWrites.some(([, k, v]) => k === "position" && v === 0)).toBe(true);
    await demo.setSpeed(120);
    expect(demo.height).toBe(false);
    expect(demo.slats).toBe(true);
    expect(demo.options.height.enabled).toBe(false);
    await demo.setReal(true, true); // refused at this speed
    expect(demo.height).toBe(false);
  });

  it("switching both off gives the covers back", async () => {
    const { api, demo } = make(true);
    await demo.start();
    await demo.setReal(true, false);
    await demo.setReal(false, false);
    expect(api.demoStops).toEqual(["d1"]);
    expect(demo.demoId).toBe("");
    expect(api.demo!.open).toBe(false);
  });

  it("closing the demo gives the covers back", async () => {
    const { api, demo } = make(true);
    await demo.start();
    await demo.setReal(true, false);
    await demo.close();
    expect(api.demoStops).toEqual(["d1"]);
  });

  it("the server ending the demo (timeout, disconnect) switches the options off", async () => {
    const { api, demo } = make(true);
    await demo.start();
    await demo.setReal(true, true);
    api.demo!.cb({ ended: "timeout" });
    expect(demo.realEnded).toBe("timeout");
    expect(demo.slats || demo.height).toBe(false);
    expect(demo.demoId).toBe("");
    const before = api.demoWrites.length;
    api.status({ pos_blind: 0, tilt_blind: 20 }, T0 + 2000);
    expect(api.demoWrites.length).toBe(before);
  });

  it("a refused start (cover already driven) leaves the options off and shows the error", async () => {
    const { api, demo } = make(true);
    api.failDemo = true;
    await demo.start();
    await demo.setReal(true, false);
    expect(demo.slats).toBe(false);
    expect(demo.error).toMatch(/already driven/);
  });

  it("each blind uses its own cover; the unsaved plan has no real devices", async () => {
    const api = new Fake();
    const demo = new BlindDemo(api, plan(true), "blinds", cat, SITE, false);
    expect(demo.options.slats.enabled).toBe(false);
    expect(demo.options.slats.reason).toMatch(/Save the plan/);
  });
});
