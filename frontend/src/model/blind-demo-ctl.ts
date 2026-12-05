/**
 * Blinds demo: the session behind the demo dialog. It starts the plan's own logic in a simulation session
 * (nothing is written to Home Assistant by it), gives it the weather of the chosen day and the presence as value
 * series at the places the logic reads them from, follows the commands of the BLINDS block with an animated blind
 * and, when asked, lets real covers follow through a server side demo session (which holds the live plan back and
 * gives the covers back at the end). No DOM: the dialog renders ``BlindDemo`` and calls its methods.
 */

import type { YaacApi } from "../api/api";
import {
  BlindMotion,
  ClockEstimator,
  dayMinutes,
  dayOver,
  dayStart,
  defaultSetup,
  HEIGHT_MAX_SPEED,
  realOptions,
  RealDriver,
  seekTo,
  type DemoSetup,
  type RealOption,
  type Site,
} from "./blind-demo";
import { blindWiring, daySeries, posActions, seriesFor, slatsOf, startActions, windowOf, type BlindWiring } from "./blind-demo-wiring";
import { SimState, type SimControl, type SimMessage } from "./sim";
import type { CatalogEntry, PlanData, Value } from "./types";
import { t } from "../i18n";

/** Events of ``yaac/demo/start``. */
export interface DemoEvent {
  demo?: string;
  saved?: Record<string, { position: number | null; tilt: number | null }>;
  timeout?: number;
  min_interval?: number;
  remaining?: number;
  ended?: string;
}

/** What the controller needs of the API (the real one and the mock both have it). */
export type DemoApi = Pick<YaacApi, "subscribeSim" | "simControl" | "simSet" | "demoStart" | "demoWrite" | "demoStop">;

/** The status of one blind as the logic reports it. */
export interface BlindStatus {
  pos: number | null;
  tilt: number | null;
  shade: boolean;
  privacy: boolean;
  wind: boolean;
  hand: boolean;
  lit: number | null;
  why: string;
}

/** Shortest wall time between two reports of the blinds' positions to the logic (ms). */
export const FEED_MS = 1000;

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const message = (err: unknown) => (err as { message?: string })?.message ?? String(err);

export class BlindDemo {
  readonly wiring: BlindWiring;
  setup: DemoSetup = defaultSetup();
  /** Index of the blind shown (the BLINDS block may drive several). */
  selected = 0;
  speed = 10;
  sim = new SimState();
  readonly clock = new ClockEstimator();
  /** One animated blind per name. */
  readonly motion = new Map<string, BlindMotion>();
  /** Seconds a blind needs for its whole way. */
  travel = 30;
  /** The session is starting (or starting again). */
  busy = false;
  error = "";
  /** Real device options (switched on by the user, checked against ``options``). */
  slats = false;
  height = false;
  /** Why the demo of real devices ended by itself (timeout, disconnect ...), "" while it runs or never ran. */
  realEnded = "";
  demoId = "";
  /** Seconds the demo session of real devices may still run (from the server). */
  realRemaining: number | null = null;
  private driver = new RealDriver();
  private realBlind = "";
  private unsub: (() => void) | null = null;
  private unsubDemo: (() => void) | null = null;
  private token = 0;
  private lastFeed = 0;
  private sentPos = new Map<string, number>();
  private closed = false;
  /** Called after every change the view has to show. */
  onChange: () => void = () => undefined;

  constructor(
    private readonly api: DemoApi,
    private readonly plan: PlanData,
    blindsId: string,
    catalog: Map<string, CatalogEntry>,
    private readonly site: Site,
    /** The plan exists on the server (real devices are driven through its saved outputs). */
    public readonly saved: boolean,
    private readonly wallNow: () => number = () => Date.now(),
  ) {
    const w = blindWiring(plan, blindsId, catalog);
    if (!w) throw new Error(`${blindsId} is not a BLINDS block`);
    this.wiring = w;
    this.resetMotion();
  }

  private resetMotion(): void {
    for (const r of this.wiring.blinds) this.motion.set(r.name, new BlindMotion(100, 50, this.travel));
  }

  // -- derived --------------------------------------------------------------------------------

  get blind() {
    return this.wiring.blinds[this.selected];
  }

  get slat() {
    return slatsOf(this.wiring, this.blind);
  }

  get window() {
    return windowOf(this.wiring, this.blind);
  }

  /** Simulated time now (epoch seconds), smooth between the server's messages. */
  now(): number {
    return this.sim.info ? this.clock.estimate(this.wallNow()) : dayStart(this.setup.date);
  }

  /** Minutes after midnight of the demo day. */
  minutes(): number {
    return dayMinutes(this.setup.date, this.now());
  }

  get playing(): boolean {
    return !!this.sim.info?.playing;
  }

  /** Status values of a blind from the logic's ``status`` bundle. */
  status(name: string): BlindStatus {
    const b = this.sim.live.value(this.wiring.block, "status");
    const s: Record<string, Value> = b && typeof b === "object" && !Array.isArray(b) ? b : {};
    const flag = (k: string) => s[`${k}_${name}`] === true;
    const why = s[`why_${name}`];
    const whyAll = this.sim.live.value(this.wiring.block, "why");
    return {
      pos: num(s[`pos_${name}`]),
      tilt: num(s[`tilt_${name}`]),
      shade: flag("shade"),
      privacy: flag("privacy"),
      wind: flag("wind"),
      hand: flag("hand"),
      lit: num(s[`lit_${name}`]),
      why: typeof why === "string" ? why : typeof whyAll === "string" ? whyAll : "",
    };
  }

  /** The animated state of a blind at the simulated time now (height and slats in percent). */
  blindNow(name: string): { pos: number; tilt: number; moving: boolean } {
    return this.motion.get(name)?.step(this.now()) ?? { pos: 100, tilt: 50, moving: false };
  }

  /** The speed the server really runs at when it falls clearly short of the chosen one (else null). */
  get lagging(): number | null {
    const a = this.clock.achieved();
    return a !== undefined && this.sim.info?.playing && a < this.speed * 0.85 ? Math.max(0, Math.round(a)) : null;
  }

  get options(): { slats: RealOption; height: RealOption } {
    const c = this.wiring.covers[this.blind?.name ?? ""] ?? {};
    const o = realOptions({ speed: this.speed, hasTilt: !!c.tilt, hasPos: !!c.pos, saved: this.saved });
    if (this.wiring.unclear.includes(this.blind?.name ?? "")) {
      const reason = t("The height or slats of this blind reach more than one cover: the demo cannot tell which one to drive");
      return { slats: { enabled: false, reason }, height: { enabled: false, reason } };
    }
    return o;
  }

  // -- session ----------------------------------------------------------------------------------

  /** Start the session at midnight, run to ``minutes`` of the demo day and play. */
  async start(minutes = 0): Promise<void> {
    const my = ++this.token;
    this.busy = true;
    this.error = "";
    this.stopSim();
    this.sentPos.clear();
    this.sim = new SimState();
    this.resetMotion();
    this.onChange();
    try {
      const unsub = await this.api.subscribeSim(
        {
          plan: this.plan,
          start: "hand",
          t0: dayStart(this.setup.date),
          series: seriesFor(this.wiring, daySeries(this.setup, this.site)),
          speed: this.speed,
          playing: false,
          write_back: false,
        },
        (msg) => this.onMessage(my, msg),
      );
      if (this.token !== my || this.closed) {
        unsub();
        return;
      }
      this.unsub = unsub;
      // forces and constants on the bundle, then run to the wanted time and play
      for (const a of startActions(this.wiring, this.setup, this.site)) await this.api.simSet(this.sim.session, a);
      if (minutes > 0) await this.control({ action: "jump", seconds: minutes * 60 });
      if (this.token === my) await this.control({ action: "play" });
    } catch (err) {
      if (this.token === my) this.error = message(err);
    } finally {
      if (this.token === my) this.busy = false;
      this.onChange();
    }
  }

  private stopSim(): void {
    this.unsub?.();
    this.unsub = null;
  }

  private onMessage(token: number, msg: SimMessage): void {
    if (token !== this.token || this.closed) return;
    this.sim.apply(msg);
    const info = this.sim.info;
    if (info) this.clock.update(info.now, info.speed, info.playing, this.wallNow(), !!info.target);
    if (msg.ended) this.error = `ended: ${msg.ended}`;
    this.follow();
    this.onChange();
  }

  /** After a message: the animated blinds take the logic's commands, the positions are reported back and real
   * devices follow. */
  private follow(): void {
    const info = this.sim.info;
    if (!info) return;
    const now = this.clock.estimate(this.wallNow());
    for (const r of this.wiring.blinds) {
      const st = this.status(r.name);
      this.motion.get(r.name)?.command(now, st.pos, st.tilt);
    }
    if (info.playing && dayOver(this.setup.date, info.now)) void this.control({ action: "pause" });
    const wall = this.wallNow();
    void this.feedPos(wall, now);
    this.drive(wall);
  }

  /** The positions of the animated blinds back into the logic (like a cover reporting its position). */
  private async feedPos(wall: number, now: number): Promise<void> {
    if (wall - this.lastFeed < FEED_MS || !this.sim.session || this.sim.ended) return;
    const pos: Record<string, number> = {};
    for (const r of this.wiring.blinds) {
      const p = Math.round(this.motion.get(r.name)?.step(now).pos ?? 100);
      if (this.sentPos.get(r.name) !== p) pos[r.name] = p;
    }
    const actions = posActions(this.wiring, pos);
    if (!actions.length) return;
    this.lastFeed = wall;
    for (const [name, p] of Object.entries(pos)) this.sentPos.set(name, p);
    const my = this.token;
    for (const a of actions) {
      if (my !== this.token) return;
      try {
        await this.api.simSet(this.sim.session, a);
      } catch {
        // the next report tries again
      }
    }
  }

  private async control(ctl: SimControl): Promise<void> {
    if (!this.sim.session) return;
    try {
      const info = await this.api.simControl(this.sim.session, ctl);
      this.sim.setInfo(info);
      this.clock.update(info.now, info.speed, info.playing, this.wallNow(), !!info.target);
    } catch (err) {
      this.error = message(err);
    }
    this.onChange();
  }

  // -- controls -----------------------------------------------------------------------------------

  play(): Promise<void> {
    if (this.sim.info && dayOver(this.setup.date, this.sim.info.now)) return this.start(0);
    return this.control({ action: "play" });
  }

  pause(): Promise<void> {
    return this.control({ action: "pause" });
  }

  /** The height of real devices goes off when the speed gets too fast for the motor. */
  async setSpeed(speed: number): Promise<void> {
    this.speed = speed;
    if (this.height && speed > HEIGHT_MAX_SPEED) await this.setReal(this.slats, false);
    await this.control({ action: "speed", speed });
  }

  /** Date, weather or presence changed: the day starts again from midnight and runs to where it was. */
  async reconfigure(patch: Partial<DemoSetup>): Promise<void> {
    const at = Math.max(0, this.minutes());
    const dateChanged = patch.date !== undefined && patch.date !== this.setup.date;
    this.setup = { ...this.setup, ...patch };
    await this.start(dateChanged ? 0 : at);
  }

  /** Go to ``minutes`` of the day: ahead by a jump of the running session, back by starting the day again (the
   * simulation cannot go back; the logic then has run through the morning like on a real day). */
  async seek(minutes: number): Promise<void> {
    const s = seekTo(this.setup.date, this.now(), minutes);
    if (s.kind === "none") return;
    if (s.kind === "restart") await this.start(s.seconds / 60);
    else await this.control({ action: "jump", seconds: s.seconds });
  }

  setBlind(i: number): void {
    if (i >= 0 && i < this.wiring.blinds.length) this.selected = i;
    this.onChange();
  }

  setTravel(seconds: number): void {
    this.travel = Math.max(1, Math.min(300, seconds));
    for (const m of this.motion.values()) m.travel = this.travel;
    this.onChange();
  }

  // -- real devices ------------------------------------------------------------------------------------

  /** Switch the real device options (the slats of the shown blind's cover, its height too). Starts or ends the
   * server side demo session; an option the rules (``options``) refuse stays off. */
  async setReal(slats: boolean, height: boolean): Promise<void> {
    const o = this.options;
    slats = slats && o.slats.enabled;
    height = height && o.height.enabled;
    this.realEnded = "";
    if ((slats || height) && !this.demoId) {
      const name = this.blind?.name ?? "";
      const c = this.wiring.covers[name] ?? {};
      const blocks = [c.pos?.block, c.tilt?.block].filter((b): b is string => !!b);
      this.realBlind = name;
      try {
        this.unsubDemo = await this.api.demoStart({ plan_id: this.plan.id, blocks }, (e) => this.onDemo(e));
        // the first event carries the id (a mock sends it before this returns)
        for (let i = 0; i < 100 && !this.demoId; i++) await new Promise((r) => setTimeout(r, 20));
        if (!this.demoId) throw new Error("the demo session did not start");
      } catch (err) {
        this.error = message(err);
        this.unsubDemo?.();
        this.unsubDemo = null;
        this.slats = this.height = false;
        this.driver.set(false, false);
        this.onChange();
        return;
      }
    }
    this.slats = slats;
    this.height = height;
    this.driver.set(slats, height);
    if (!slats && !height && this.demoId) await this.endReal();
    this.onChange();
  }

  private onDemo(e: DemoEvent): void {
    if (e.demo) this.demoId = e.demo;
    if (typeof e.remaining === "number") this.realRemaining = e.remaining;
    if (e.ended) {
      this.realEnded = e.ended;
      this.slats = this.height = false;
      this.driver.set(false, false);
      this.demoId = "";
      this.unsubDemo = null;
      this.realRemaining = null;
      this.onChange();
    }
  }

  /** Give the covers back (position and tilt as they were) and let the live plan write again. */
  async endReal(): Promise<void> {
    const id = this.demoId;
    this.slats = this.height = false;
    this.driver.set(false, false);
    this.demoId = "";
    this.realRemaining = null;
    if (id) {
      try {
        await this.api.demoStop(id);
      } catch {
        // already ended on the server
      }
    }
    this.unsubDemo?.();
    this.unsubDemo = null;
  }

  private drive(wall: number): void {
    if (!this.demoId || (!this.slats && !this.height)) return;
    const m = this.motion.get(this.realBlind);
    const c = this.wiring.covers[this.realBlind];
    if (!m || !c) return;
    const writes = this.driver.next(wall, m.step(this.clock.estimate(wall)).tilt, m.target.pos);
    for (const w of writes) {
      const entity = w.kind === "tilt" ? c.tilt?.entity : c.pos?.entity;
      if (!entity) continue;
      this.api
        .demoWrite(this.demoId, entity, w.kind, w.value)
        .then((r) => {
          if (typeof r?.remaining === "number") this.realRemaining = r.remaining;
        })
        .catch((err: unknown) => {
          this.error = message(err);
          this.onChange();
        });
    }
  }

  /** Leave: end the simulation and give real covers back. */
  async close(): Promise<void> {
    this.closed = true;
    this.token++;
    this.stopSim();
    await this.endReal();
  }
}
