/** Simulation mode: the plan runs in a sandbox on the server (``yaac/sim/*``), nothing is written to HA. */

import { t } from "../i18n";
import { formatDuration, LiveState, type LiveMessage } from "./live";
import { checkStart, fromLocalInput, type SimStart } from "./signals";
import { IN_TYPES, type ReplayResult } from "./trend";
import type { PlanData, ScenarioEntry, SignalSpec, Value } from "./types";

/** Simulated seconds per wall-clock second. */
export const SIM_SPEEDS = [1, 10, 60, 600] as const;
/** Jumps ahead offered in the simulation bar (seconds). */
export const SIM_JUMPS = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 },
] as const;

/** Target of a jump by ``seconds``: a jump while one is still running adds to its target (quick
 * clicks add up), never beyond the end of the simulated span. Same rule as the server. */
export function jumpTarget(info: SimInfo, seconds: number): number {
  const base = info.target === null ? info.now : Math.max(info.target, info.now);
  return Math.min(base + seconds, info.t1);
}

/** Simulated time still to run to the jump or step target, e.g. "+2:59:12" ("" without one). */
export function pendingJump(info: SimInfo): string {
  if (info.target === null || info.target <= info.now) return "";
  return `+${formatElapsed(info.target - info.now)}`;
}

/** A jump can add more time (not ended and the target is not yet the end of the span). */
export function canJump(info: SimInfo): boolean {
  return !info.done && (info.target ?? info.now) < info.t1;
}

/** Clock and play state of a simulation (``sim`` in every message that changes it). */
export interface SimInfo {
  now: number;
  t0: number;
  t1: number;
  playing: boolean;
  speed: number;
  /** Jump or step target the server runs towards, or null. */
  target: number | null;
  /** The plan could not keep up with the speed (computing time limit per tick). */
  slow: boolean;
  done: boolean;
  error: string | null;
  /** Values per output block its output gate would have written (nothing is written). */
  writes: Record<string, number>;
  /** More hand changes than the session records (a scenario saved from it misses the later ones). */
  overrides_full?: boolean;
  /** Inputs follow what the outputs write to the entity they read (a hand-set value holds until the next write). */
  write_back?: boolean;
  /** Write-back only from this simulated time on (start from a history point: the end of the history). */
  write_back_from?: number | null;
  /** Input updates from those writes so far. */
  fed_back?: number;
  /** Times a block turned to error (e.g. an exception in a PY block; the plan goes on like live). */
  block_errors?: number;
  /** The latest of them, with the text of the live block error and event log. */
  last_block_error?: BlockError | null;
}

/** A block turned to error at simulated time ``t``. */
export interface BlockError {
  t: number;
  block: string;
  text: string;
}

/** One line for a block error: block, simulated time and the error text (like the event log). */
export function blockErrorText(e: BlockError): string {
  return t("Block {block} failed at {time}: {text}", { block: e.block, time: formatSimTime(e.t), text: e.text });
}

/** Notice after a backtest whose blocks turned to error (null: none). */
export function backtestBlockErrors(result: ReplayResult): string | null {
  const first = result.block_errors?.[0];
  if (!first) return null;
  const n = result.block_error_count ?? result.block_errors!.length;
  return `${t("Block errors in the backtest: {n}", { n })}. ${blockErrorText(first)}`;
}

/** Chip of the simulation bar for block errors (null: none). */
export function blockErrorsChip(info: SimInfo): { label: string; title: string } | null {
  const n = info.block_errors ?? 0;
  if (!n || !info.last_block_error) return null;
  return { label: t("Block errors: {n}", { n }), title: blockErrorText(info.last_block_error) };
}

/** Interval of the keepalive the panel sends while it shows a simulation (the server ends a session after 10 min without a request). */
export const SIM_KEEPALIVE_MS = 60_000;

/** Send a keepalive now: a session is shown, has not ended and the page is visible. */
export function keepsAlive(sim: SimState | null, visible: boolean): boolean {
  return !!sim && sim.session !== "" && sim.ended === null && visible;
}

/** Tooltip of the write count: the writes per output and whether the inputs follow them. */
export function writesTip(info: SimInfo): string {
  const lines = Object.entries(info.writes).map(([o, n]) => `${o}: ${n}`);
  if (!lines.length) lines.push(t("Values the outputs would have written (nothing is written)"));
  if (info.write_back)
    lines.push(t("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: info.fed_back ?? 0 }));
  if (info.write_back && info.write_back_from != null && info.now < info.write_back_from)
    lines.push(t("Until the end of the recorded history the inputs play the history"));
  return lines.join("\n");
}

/** Event of ``yaac/sim/subscribe``: live snapshot/diff plus the simulation state. */
export interface SimMessage extends LiveMessage {
  sim?: SimInfo;
  /** First event: the session id for ``yaac/sim/control`` and ``yaac/sim/set``. */
  session?: string;
  /** First event: input blocks without a start value (they stay invalid until set). */
  missing?: string[];
  /** First event: input blocks not fed from HA, and why (``signal:<kind>`` = test signal, ``ref:<plan>``, ``perfect_forecast``). */
  assumed?: Record<string, string>;
  /** Last event: why the session ended (``idle``, ``unloaded``, ``error``). */
  ended?: string;
  /** First event, start from a history point: end of the recorded history (epoch s); later the inputs hold their last value. */
  history_end?: number | null;
}

export interface SimRequest {
  plan_id?: string;
  /** The plan as shown in the editor (also unsaved). */
  plan?: PlanData;
  /** Start values: the current HA states (``now``), only ``inputs`` (``hand``) or the recorder
   * history from a past time on, played forward (``{ at: epoch s }``). */
  start?: "now" | "hand" | { at: number };
  t0?: number;
  inputs?: Record<string, Value>;
  /** Value series per input block, ``[epoch s, value]``, fed at their times (the blinds demo plays the weather of a day). */
  series?: Record<string, [number, number | boolean][]>;
  /** Block states: fresh (default) or those of the running plan with the same id (start ``now`` only). */
  states?: SimStates;
  /** Name of a scenario in ``plan.sim.scenarios``: its hand changes are applied at their time. */
  scenario?: string;
  speed?: number;
  playing?: boolean;
  /** Inputs follow what the outputs write (default on). */
  write_back?: boolean;
}

export type SimControl =
  | { action: "play" | "pause" | "step" | "keepalive" }
  | { action: "speed"; speed: number }
  | { action: "jump"; seconds: number };

export type SimSet =
  | { action: "set_input"; block_id: string; value: Value }
  | { action: "force"; block_id: string; port: string; value: Value }
  | { action: "release"; block_id: string; port?: string }
  | { action: "set_params"; block_id: string; params: Record<string, Value> }
  /** The input follows a test signal from now on (times from the start); null = back to its history/start value. */
  | { action: "set_signal"; block_id: string; value: SignalSpec | null }
  /** Answer the open question of an ASK block with a button: yes, no or alt. */
  | { action: "answer"; block_id: string; value: string };

export interface SimSetResult {
  sim: SimInfo;
  forces: Record<string, Value>;
}

/** An input block: in the simulation its value is set by hand instead of forced. */
export function isSimInput(type: string | undefined): boolean {
  return !!type && IN_TYPES.test(type);
}

/** Button outputs of the question block ASK: forcing one true in the simulation answers its open question. */
const ASK_BUTTONS: Record<string, string> = { YES: "yes", NO: "no", ALT: "alt" };

/** What a click in the force popup means in the simulation: set an input, answer a question (ASK), force or release an output. */
export function simSetFor(type: string | undefined, block: string, port: string, value: Value): SimSet {
  if (type === "ASK" && value === true && ASK_BUTTONS[port]) return { action: "answer", block_id: block, value: ASK_BUTTONS[port] };
  if (isSimInput(type) && port === "OUT" && value !== null) return { action: "set_input", block_id: block, value };
  if (value === null) return { action: "release", block_id: block, port };
  return { action: "force", block_id: block, port, value };
}

/** Live state plus the simulation clock; timers count against the simulated time. */
export class SimState {
  live = new LiveState();
  info: SimInfo | null = null;
  session = "";
  missing: string[] = [];
  assumed: Record<string, string> = {};
  ended: string | null = null;
  /** End of the recorded history the inputs play (start from a history point), else null. */
  historyEnd: number | null = null;

  apply(msg: SimMessage): void {
    if (msg.session) this.session = msg.session;
    if (msg.history_end !== undefined) this.historyEnd = msg.history_end;
    if (msg.missing) this.missing = msg.missing;
    if (msg.assumed) this.assumed = msg.assumed;
    if (msg.ended) this.ended = msg.ended;
    if (msg.sim) this.setInfo(msg.sim);
    this.live.apply(msg);
  }

  /** Result of a control or set request (the next event confirms it). */
  setInfo(info: SimInfo): void {
    this.info = { ...info };
    this.live.frozenNow = info.now;
  }

  get version(): number {
    return this.live.version;
  }

  /** Can still run (not ended, failed or at the end of its span). */
  get active(): boolean {
    return !!this.info && !this.info.done && !this.ended;
  }

  /** Simulated time since the start, e.g. "+2 d 3:04:05". */
  elapsed(): string {
    if (!this.info) return "";
    return `+${formatElapsed(this.info.now - this.info.t0)}`;
  }

  /** Inputs without a start value that still have none (an input set by hand drops out). */
  stillMissing(): string[] {
    return this.missing.filter((id) => this.live.value(id, "OUT") == null);
  }

  /** The simulated time is past the recorded history: the inputs hold their last value. */
  get pastHistory(): boolean {
    return this.historyEnd !== null && !!this.info && this.info.now >= this.historyEnd;
  }

  /** Total values the outputs would have written. */
  writes(): number {
    return Object.values(this.info?.writes ?? {}).reduce((a, b) => a + b, 0);
  }
}

/** Seconds as "42 s", "3:04", "1:02:03" or "2 d 3:04:05". */
export function formatElapsed(s: number): string {
  const n = Math.max(0, Math.floor(s));
  const d = Math.floor(n / 86400);
  const rest = n % 86400;
  if (!d) return formatDuration(rest);
  const h = Math.floor(rest / 3600);
  const m = String(Math.floor((rest % 3600) / 60)).padStart(2, "0");
  const sec = String(rest % 60).padStart(2, "0");
  return `${d} d ${h}:${m}:${sec}`;
}

/** Simulated wall time (local), e.g. "2026-11-29 14:05:09". */
export function formatSimTime(epoch: number): string {
  const d = new Date(epoch * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** Start chosen in the simulation bar: the current HA states or the history from ``at`` (``datetime-local`` text) on;
 * the block states (timers, counters, ...) fresh or taken over from the running plan (start from now only). */
export interface SimStartChoice {
  from: "now" | "history";
  at: string;
  states: SimStates;
  /** Scenario to apply ("" = none). */
  scenario: string;
}

/** The hand changes of a session as scenario entries (``yaac/sim/scenario``). */
export interface SimScenarioResult {
  overrides: ScenarioEntry[];
  /** More changes than the session records: the later ones are missing. */
  full: boolean;
}

export type SimStates = "fresh" | "live";

/** The remembered start choice (``localStorage`` text), "now" with fresh states when missing or broken. */
export function parseStartChoice(raw: string | null | undefined): SimStartChoice {
  try {
    const v = JSON.parse(raw ?? "") as Partial<SimStartChoice>;
    if (v && (v.from === "now" || v.from === "history"))
      return {
        from: v.from,
        at: typeof v.at === "string" ? v.at : "",
        states: v.states === "live" ? "live" : "fresh",
        scenario: typeof v.scenario === "string" ? v.scenario : "",
      };
  } catch {
    // not JSON: start from now
  }
  return { from: "now", at: "", states: "fresh", scenario: "" };
}

/** The block states a start uses: those of the running plan only from now and while the plan runs. */
export function statesOf(choice: SimStartChoice, running: boolean): SimStates {
  return choice.from === "now" && choice.states === "live" && running ? "live" : "fresh";
}

/** The start a simulation uses for ``choice``, or the reason it cannot start (history point in the future, too old, empty). */
export function startOf(choice: SimStartChoice, now: number): { start: SimStart } | { error: string } {
  if (choice.from === "now") return { start: "now" };
  const at = fromLocalInput(choice.at);
  const error = checkStart(at, now);
  return error ? { error } : { start: { at: at! } };
}
