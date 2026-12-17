// Tests for custom_components/yaac/shelly/fbh_pwm.js against the mocked device in harness.mjs.
// Run: node --test shelly/test/
import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { beat, defaultDevice, SCRIPT } from "./harness.mjs";

const CYCLE = 1200;
const ONE = { channels: [{ sw: 0, duty: 200, input: null, name: "A" }], watchdog_min: 0 };
// old behaviour: pulses raised to min_on_s, thresholds 5 % / 95 %, minimum times 120 s
const OLD = { ...ONE, quantize: false, min_on_s: 120, min_off_s: 120 };

// device + script with a heartbeat every 60 s
function normal(cfg, opts) {
  const d = defaultDevice(opts);
  d.start(cfg);
  d.advance(1);
  beat(d);
  return d;
}

function runHb(d, seconds) {
  d.run(seconds, 60, beat);
}

test("script uses only the conservative mJS subset", () => {
  const code = SCRIPT.replace(/\/\/.*$/gm, "").replace(/"(?:[^"\\]|\\.)*"/g, '""');
  for (const [re, what] of [
    [/=>/, "arrow function"],
    [/\bconst\b/, "const"],
    [/`/, "template literal"],
    [/\bclass\b/, "class"],
    [/\.(forEach|map|filter|reduce|find|some|every|splice|shift|includes)\(/, "array helper"],
    [/\.\.\./, "spread"],
    [/\basync\b|\bawait\b|Promise/, "async"],
    [/\bnew\b/, "new"],
  ]) {
    assert.ok(!re.test(code), "uses " + what);
  }
  assert.match(SCRIPT, /\ninit\(\);\s*$/, "init() is the last statement");
  assert.ok(/^[\x00-\x7f]*$/.test(SCRIPT), "ASCII only (upload splits by bytes)");
  // emitEvent names must be in the first 5 KB for Home Assistant
  const head = SCRIPT.slice(0, 5000);
  for (const name of [
    "fbh_mode",
    "fbh_actuator_fault",
    "fbh_actuator_ok",
    "fbh_actuator_count_changed",
    "fbh_actuator_overload",
  ]) {
    assert.ok(head.includes('Shelly.emitEvent("' + name + '"'), name);
  }
});

test("no hoisting: every function is defined before init() runs it", () => {
  const defs = [...SCRIPT.matchAll(/^function (\w+)\(/gm)].map((m) => [m[1], m.index]);
  const initAt = SCRIPT.lastIndexOf("\ninit();");
  for (const [name, at] of defs) assert.ok(at < initAt, name);
});

test("duty 0 never switches on", () => {
  const d = normal(ONE, { duty: 0 });
  runHb(d, 3 * CYCLE);
  assert.equal(d.onTime(0, 0, d.now()), 0);
  assert.equal(d.setCalls(0).filter((c) => c.p.on).length, 0);
});

test("duty 100 stays on without toggling, toggle_after refreshed", () => {
  const d = normal(ONE, { duty: 100 });
  const t0 = d.now();
  runHb(d, 3 * CYCLE);
  assert.ok(d.onTime(0, t0, d.now()) >= 3 * CYCLE - 15);
  assert.equal(d.log.filter((e) => e.id === 0 && !e.on).length, 0, "never off");
  const ons = d.setCalls(0).filter((c) => c.p.on);
  assert.ok(ons.length >= 5, "refreshed");
  for (const c of ons) assert.ok(c.p.toggle_after > 0);
});

test("duty 50 gives about half a cycle on per cycle", () => {
  const d = normal(ONE, { duty: 50 });
  runHb(d, CYCLE);
  const t0 = d.now();
  runHb(d, 3 * CYCLE);
  const on = d.onTime(0, t0, t0 + 3 * CYCLE);
  assert.ok(Math.abs(on - 1.5 * CYCLE) <= 30, "on " + on);
  // one ON and one OFF per cycle
  const ons = d.log.filter((e) => e.id === 0 && e.on && e.t >= t0).length;
  assert.ok(ons >= 2 && ons <= 4, "ons " + ons);
  assert.equal(d.log.filter((e) => e.by === "toggle_after").length, 0, "script switches off itself");
});

test("every ON carries toggle_after covering the planned pulse", () => {
  const d = normal(ONE, { duty: 30 });
  runHb(d, 4 * CYCLE);
  const ons = d.setCalls(0).filter((c) => c.p.on);
  assert.ok(ons.length >= 3);
  for (const c of ons) {
    assert.ok(c.p.toggle_after >= 30 && c.p.toggle_after <= 0.3 * CYCLE + 31, String(c.p.toggle_after));
  }
});

test("quantize false: small duty gives a pulse of min_on_s", () => {
  const d = normal(OLD, { duty: 6 }); // 72 s < 120 s
  runHb(d, CYCLE);
  const t0 = d.now();
  runHb(d, 2 * CYCLE);
  const on = d.onTime(0, t0, t0 + 2 * CYCLE);
  assert.ok(Math.abs(on - 240) <= 20, "on " + on);
});

test("quantize false: duty below 5 % is off, above 95 % is on", () => {
  let d = normal(OLD, { duty: 4 });
  runHb(d, 2 * CYCLE);
  assert.equal(d.onTime(0, 0, d.now()), 0);
  d = normal(OLD, { duty: 96 });
  runHb(d, 2 * CYCLE);
  assert.equal(d.log.filter((e) => e.id === 0 && !e.on).length, 0);
});

test("quantize false: high duty keeps a pause of min_off_s", () => {
  const d = normal(OLD, { duty: 94 }); // 72 s off < 120 s
  runHb(d, CYCLE);
  const t0 = d.now();
  runHb(d, 2 * CYCLE);
  const off = 2 * CYCLE - d.onTime(0, t0, t0 + 2 * CYCLE);
  assert.ok(Math.abs(off - 240) <= 20, "off " + off);
});

test("min on time holds when the duty drops to 0 right after switching on", () => {
  const d = normal(ONE, { duty: 50 });
  d.advance(15); // first tick switched on
  assert.equal(d.switches[0].output, true);
  d.setNumber(200, 0);
  runHb(d, 300);
  const onSpan = d.onTime(0, 0, d.now());
  assert.ok(onSpan >= 175 && onSpan <= 195, "on " + onSpan); // min_on_s 180
});

test("channels are staggered", () => {
  const cfg = { watchdog_min: 0 };
  const d = normal(cfg, { duty: 25 });
  runHb(d, 2 * CYCLE);
  const starts = [0, 1, 2, 3].map((id) => d.log.find((e) => e.id === id && e.on && e.t > CYCLE).t);
  const sorted = [...starts].sort((a, b) => a - b);
  for (let i = 1; i < 4; i++) assert.ok(sorted[i] - sorted[i - 1] >= CYCLE / 4 - 20, JSON.stringify(starts));
  // no two channels switch in the same tick
  const times = d.log.map((e) => Math.round(e.t));
  assert.equal(new Set(times).size, times.length);
});

test("one RPC in flight and one timer", () => {
  const d = normal({ watchdog_min: 5 }, { duty: 50 });
  runHb(d, 2 * CYCLE);
  assert.equal(d.maxInflight, 1);
  assert.equal(d.maxTimers, 1);
});

test("stopped script: the valve closes by toggle_after", () => {
  const d = normal(ONE, { duty: 40 });
  d.advance(15);
  assert.equal(d.switches[0].output, true);
  d.stop();
  d.advance(0.4 * CYCLE + 60);
  assert.equal(d.switches[0].output, false);
  assert.equal(d.log.at(-1).by, "toggle_after");
});

test("stopped script at full duty: off within hold_s + margin", () => {
  const d = normal(ONE, { duty: 100 });
  runHb(d, 900);
  d.stop();
  d.advance(600 + 31);
  assert.equal(d.switches[0].output, false);
});

test("heartbeat loss: input channels follow the thermostat, others run the configured duty (nothing learned yet)", () => {
  const cfg = {
    channels: [
      { sw: 0, duty: 200, input: 0, name: "A" },
      { sw: 1, duty: 201, input: null, name: "B" },
    ],
    watchdog_min: 0,
  };
  const d = normal(cfg, { duty: 0 });
  runHb(d, 600);
  assert.equal(d.booleans[205], false);
  const lost = d.now();
  d.advance(600 + 20); // no more beats
  assert.equal(d.booleans[205], true);
  const ev = d.events.filter((e) => e.name === "fbh_mode").at(-1);
  assert.equal(ev.data.mode, "fallback");
  assert.ok(ev.t - lost > 600 && ev.t - lost <= 620);
  // thermostat calls for heat
  d.inputs[0].state = true;
  d.advance(15);
  assert.equal(d.switches[0].output, true);
  const t1 = d.now();
  d.advance(2 * CYCLE);
  assert.ok(d.onTime(0, t1, d.now()) >= 2 * CYCLE - 1, "follows, refreshed");
  for (const c of d.setCalls(0).filter((c) => c.p.on)) assert.ok(c.p.toggle_after > 0);
  d.inputs[0].state = false;
  d.advance(15);
  assert.equal(d.switches[0].output, false);
  // channel B: 35 % fixed duty
  const t2 = d.now();
  d.advance(3 * CYCLE);
  const onB = d.onTime(1, t2, t2 + 3 * CYCLE);
  assert.ok(Math.abs(onB - 0.35 * 3 * CYCLE) <= 40, "B " + onB);
});

test("input with min times: a short thermostat blip is stretched to min_on_s", () => {
  const cfg = { channels: [{ sw: 0, duty: 200, input: 0, name: "A" }], watchdog_min: 0, boot_grace_s: 0 };
  const d = defaultDevice({ duty: 0 });
  d.start(cfg);
  d.advance(20);
  d.inputs[0].state = true;
  d.advance(10);
  d.inputs[0].state = false;
  d.advance(300);
  const on = d.onTime(0, 0, d.now());
  assert.ok(on >= 175 && on <= 195, "on " + on);
});

test("recovery: a fresh heartbeat returns to normal", () => {
  const d = normal(ONE, { duty: 0 });
  d.advance(1300);
  assert.equal(d.booleans[205], true);
  assert.ok(d.onTime(0, 0, d.now()) > 0, "fallback duty ran");
  beat(d);
  d.advance(15);
  assert.equal(d.booleans[205], false);
  assert.equal(d.events.at(-1).data.mode, "normal");
  runHb(d, 200);
  assert.equal(d.switches[0].output, false, "duty 0 again");
});

test("boot without heartbeat: stored duty during grace, then fallback", () => {
  const d = defaultDevice({ duty: 100 });
  d.start(ONE);
  assert.equal(d.events[0].data.mode, "boot");
  d.advance(20);
  assert.equal(d.switches[0].output, true, "stored duty 100");
  d.advance(300);
  const modes = d.events.filter((e) => e.name === "fbh_mode").map((e) => e.data.mode);
  assert.deepEqual(modes, ["boot", "fallback"]);
  assert.equal(d.events.at(-1).data.reason, "no heartbeat since start");
  const t1 = d.now();
  d.advance(3 * CYCLE);
  const on = d.onTime(0, t1, t1 + 3 * CYCLE);
  assert.ok(Math.abs(on - 0.35 * 3 * CYCLE) <= 40, "fallback duty " + on);
});

test("the heartbeat value found at start is not a beat", () => {
  const d = defaultDevice({ duty: 0 });
  d.setNumber(204, 123);
  d.start({ ...ONE, boot_grace_s: 30 });
  d.advance(45);
  assert.equal(d.events.at(-1).data.mode, "fallback");
});

test("script restart while ON re-arms toggle_after or switches off", () => {
  const d = defaultDevice({ duty: 50 });
  d.switches[0].output = true; // left on, no device timer known
  d.start(ONE);
  d.advance(1);
  const first = d.setCalls(0)[0];
  assert.equal(first.p.on, true);
  assert.ok(first.p.toggle_after > 0);
  const d2 = defaultDevice({ duty: 0 });
  d2.switches[0].output = true;
  d2.start(ONE);
  d2.advance(1);
  assert.equal(d2.switches[0].output, false);
});

test("output switched off from outside is switched on again after min_off_s", () => {
  const d = normal(ONE, { duty: 100 });
  runHb(d, 60);
  d.setOutput(0, false, "app");
  d.switches[0].timerAt = null;
  runHb(d, 60);
  assert.equal(d.switches[0].output, false, "min off");
  runHb(d, 60);
  assert.equal(d.switches[0].output, false, "min off 180 s");
  runHb(d, 120);
  assert.equal(d.switches[0].output, true);
});

test("actuator fault: no power while on raises an event, power back clears it", () => {
  const d = normal(ONE, { duty: 100, load: 0 });
  runHb(d, 200);
  const f = d.events.filter((e) => e.name === "fbh_actuator_fault");
  assert.equal(f.length, 1);
  assert.equal(f[0].data.channel, "A");
  d.switches[0].load = 1.4;
  d.switches[0].apower = 1.4;
  runHb(d, 60);
  assert.equal(d.events.filter((e) => e.name === "fbh_actuator_ok").length, 1);
});

test("no fault event with a working load or without metering", () => {
  let d = normal(ONE, { duty: 100 });
  runHb(d, 600);
  assert.equal(d.events.filter((e) => e.name === "fbh_actuator_fault").length, 0);
  d = normal(ONE, { duty: 100, metering: false });
  runHb(d, 600);
  assert.equal(d.events.filter((e) => e.name === "fbh_actuator_fault").length, 0);
});

test("auto config: initial_state off, detached inputs, script enabled, watchdog once", () => {
  const d = defaultDevice();
  d.start({});
  d.advance(5);
  for (const s of d.switches) assert.equal(s.cfg.initial_state, "off");
  assert.equal(d.switches[0].cfg.in_mode, "detached");
  assert.equal(d.switches[1].cfg.in_mode, "detached");
  assert.equal(d.switches[2].cfg.in_mode, "follow");
  assert.equal(d.scriptCfg.enable, true);
  assert.equal(d.schedules.length, 1);
  assert.equal(d.schedules[0].timespec, "0 */5 * * * *");
  assert.deepEqual(d.schedules[0].calls, [{ method: "Script.Start", params: { id: 1 } }]);
  // restart: no second schedule
  d.stop();
  d.start({});
  d.advance(5);
  assert.equal(d.schedules.length, 1);
});

test("KVS sources for duty and heartbeat", () => {
  const cfg = {
    channels: [{ sw: 0, duty: "kvs:fbh_duty_0", input: null, name: "A" }],
    heartbeat: "kvs:fbh_hb",
    watchdog_min: 0,
  };
  const d = defaultDevice();
  d.kvsSet("fbh_duty_0", 100);
  d.kvsSet("fbh_hb", 1);
  d.start(cfg);
  let n = 2;
  d.run(900, 60, (dev) => dev.kvsSet("fbh_hb", n++));
  assert.equal(d.events.filter((e) => e.name === "fbh_mode").at(-1).data.mode, "normal");
  assert.equal(d.switches[0].output, true);
  d.kvsSet("fbh_duty_0", "0"); // strings are accepted too
  d.run(200, 60, (dev) => dev.kvsSet("fbh_hb", n++));
  assert.equal(d.switches[0].output, false);
});

test("missing duty source uses the fallback duty", () => {
  const cfg = { channels: [{ sw: 0, duty: 250, input: null, name: "A" }], watchdog_min: 0 };
  const d = normal(cfg, {});
  runHb(d, CYCLE);
  const t0 = d.now();
  runHb(d, 2 * CYCLE);
  const on = d.onTime(0, t0, t0 + 2 * CYCLE);
  assert.ok(Math.abs(on - 0.35 * 2 * CYCLE) <= 40, "on " + on);
});

test("duty raised during a pulse extends toggle_after, the device timer never cuts in", () => {
  const d = normal(ONE, { duty: 20 });
  runHb(d, 120);
  assert.equal(d.switches[0].output, true);
  d.setNumber(200, 60);
  runHb(d, 900);
  assert.equal(d.log.filter((e) => e.by === "toggle_after").length, 0);
  const off = d.log.find((e) => e.id === 0 && !e.on);
  assert.ok(Math.abs(off.t - 5 - 0.6 * CYCLE) <= 15, "off at " + off.t);
  const ons = d.setCalls(0).filter((c) => c.p.on);
  assert.ok(ons.length >= 2, "re-sent with a longer toggle_after");
});

test("a CFG block rendered as JSON (YAAC provisioning) runs, version printed", () => {
  // custom_components/yaac/engine/shelly_fbh.py replaces the block like this
  const re = /^let CFG = \{[\s\S]*?\n\};/m;
  assert.ok(re.test(SCRIPT), "CFG block found");
  // all defaults plus the role (the block is replaced as a whole)
  const cfg = {
    ...vm.runInNewContext("(" + SCRIPT.match(re)[0].slice("let CFG = ".length, -1) + ")"),
    channels: [{ sw: 0, duty: 200, input: 0, name: "Bath" }],
    heartbeat: 201,
    mode_bool: 202,
    cycle_s: 900,
    watchdog_min: 0,
  };
  assert.match(SCRIPT, /^let FBH_VERSION = "\d+\.\d+\.\d+";$/m);
  const code = SCRIPT.replace(re, "let CFG = " + JSON.stringify(cfg, null, 2) + ";");
  const d = defaultDevice({ switches: 1, inputs: 1, duty: 50 });
  d.setNumber(201, 0);
  d.start({}, code);
  const started = d.prints.some((p) => /^FBH \d+\.\d+\.\d+ start, 1 channels$/.test(p));
  assert.ok(started, d.prints.join("|"));
  d.advance(1);
  d.run(3 * 900, 60, (dev) => dev.setNumber(201, dev.unix()));
  const on = d.onTime(0, 900, 3 * 900);
  assert.ok(on > 0.4 * 2 * 900 && on < 0.6 * 2 * 900, String(on));
  assert.equal(d.switches[0].cfg.in_mode, "detached");
});

// ------------------------------------------------------------- learned fallback duty --
const HOUR = 3600;
const TWO = {
  channels: [
    { sw: 0, duty: 200, input: null, name: "A" },
    { sw: 1, duty: 201, input: null, name: "B" },
  ],
  watchdog_min: 0,
};

function learned(d) {
  const e = d.kvs.yaac_fbh_learn;
  return e === undefined ? null : JSON.parse(e.value);
}

// ON share of switch `id` over three cycles once the heartbeat is gone
function fallbackShare(d, id) {
  d.advance(600 + 20);
  assert.equal(d.booleans[205], true, "fallback");
  d.advance(CYCLE);
  const t0 = d.now();
  d.advance(3 * CYCLE);
  return d.onTime(id, t0, t0 + 3 * CYCLE) / (3 * CYCLE);
}

test("learning: hourly means of the received duty, one KVS write per hour", () => {
  const d = normal(TWO, { duty: 20 });
  d.setNumber(201, 50);
  runHb(d, 13 * HOUR);
  const v = learned(d);
  assert.deepEqual(v["0"], [20, 13]);
  assert.deepEqual(v["1"], [50, 13]);
  assert.ok(d.kvsWrites >= 12 && d.kvsWrites <= 13, "writes " + d.kvsWrites);
  assert.ok(d.kvsPowerWrites <= 2, "power writes " + d.kvsPowerWrites);
  // the learned duties drive the fallback instead of the fixed 35 %
  d.advance(600 + 20);
  d.advance(CYCLE);
  const t0 = d.now();
  d.advance(3 * CYCLE);
  assert.ok(Math.abs(d.onTime(0, t0, t0 + 3 * CYCLE) - 0.2 * 3 * CYCLE) <= 40, "A");
  assert.ok(Math.abs(d.onTime(1, t0, t0 + 3 * CYCLE) - 0.5 * 3 * CYCLE) <= 40, "B");
  // nothing is learned or written in fallback
  const w = d.kvsWrites;
  d.advance(3 * HOUR);
  assert.equal(d.kvsWrites, w);
  assert.deepEqual(learned(d)["0"], [20, 13]);
});

test("warm-up: fewer than learn_min_h hours keep the configured fallback duty", () => {
  const d = normal(ONE, { duty: 20 });
  runHb(d, 6 * HOUR);
  assert.equal(learned(d)["0"][1], 6);
  const share = fallbackShare(d, 0);
  assert.ok(Math.abs(share - 0.35) <= 0.035, "share " + share);
});

test("learned duty is clamped to fallback_min_pct / fallback_max_pct", () => {
  let d = normal(ONE, { duty: 90 });
  runHb(d, 13 * HOUR);
  assert.equal(learned(d)["0"][0], 90);
  let share = fallbackShare(d, 0);
  assert.ok(Math.abs(share - 0.6) <= 0.035, "max " + share);
  d = normal({ ...ONE, fallback_min_pct: 25 }, { duty: 3 });
  runHb(d, 13 * HOUR);
  assert.equal(learned(d)["0"][0], 3);
  share = fallbackShare(d, 0);
  assert.ok(Math.abs(share - 0.25) <= 0.035, "min " + share);
});

test("a learned mean near 0 gives fallback duty 0 (heating off)", () => {
  const d = normal({ ...ONE, fallback_min_pct: 25 }, { duty: 0 });
  runHb(d, 13 * HOUR);
  assert.equal(fallbackShare(d, 0), 0);
});

test("learning survives a restart and goes on from the stored average", () => {
  const d = normal(ONE, { duty: 30 });
  runHb(d, 13 * HOUR);
  assert.deepEqual(learned(d)["0"], [30, 13]);
  d.stop();
  d.start(ONE);
  d.advance(1);
  assert.ok(d.prints.some((p) => p.startsWith("FBH learned fallback loaded")));
  // no heartbeat after the restart: boot grace, then the learned 30 %
  d.advance(300 + 20);
  assert.equal(d.booleans[205], true);
  d.advance(CYCLE);
  const t0 = d.now();
  d.advance(3 * CYCLE);
  assert.ok(Math.abs(d.onTime(0, t0, t0 + 3 * CYCLE) - 0.3 * 3 * CYCLE) <= 40);
  // heartbeat back with another duty: the stored hours count on
  d.setNumber(200, 60);
  beat(d);
  runHb(d, 3 * HOUR);
  const [avg, hours] = learned(d)["0"];
  assert.ok(hours >= 15 && hours <= 16, "hours " + hours);
  assert.ok(avg > 30 && avg < 40, "avg " + avg);
});

test("moving average follows a new level within learn_span_h", () => {
  const d = normal({ ...ONE, learn_span_h: 4 }, { duty: 20 });
  runHb(d, 13 * HOUR);
  d.setNumber(200, 60);
  runHb(d, 6 * HOUR);
  const [avg] = learned(d)["0"];
  assert.ok(avg > 50 && avg < 60, "avg " + avg);
});

test("learn false keeps the fixed fallback duty and never writes KVS", () => {
  const d = normal({ ...ONE, learn: false }, { duty: 20 });
  runHb(d, 13 * HOUR);
  assert.equal(d.kvsWrites, 0);
  assert.equal(learned(d), null);
  const share = fallbackShare(d, 0);
  assert.ok(Math.abs(share - 0.35) <= 0.035, "share " + share);
});

test("a corrupt stored value is ignored", () => {
  const d = defaultDevice({ duty: 20 });
  d.kvsSet("yaac_fbh_learn", "{nope");
  d.start(ONE);
  d.advance(1);
  beat(d);
  runHb(d, 2 * HOUR);
  assert.deepEqual(learned(d)["0"], [20, 2]);
});

// ---------------------------------------------------------------------- quantizer --
// ON pulses [start, length] of a switch from the transition log.
function pulses(d, id) {
  const out = [];
  let on = null;
  for (const e of d.log.filter((x) => x.id === id)) {
    if (e.on && on === null) on = e.t;
    else if (!e.on && on !== null) {
      out.push([on, e.t - on]);
      on = null;
    }
  }
  return out;
}

test("quantize: duty 5 % gives a 180 s pulse every third cycle (as the PWM block)", () => {
  const d = normal(ONE, { duty: 5 }); // 60 s per cycle < min_on_s
  runHb(d, 24 * CYCLE);
  const p = pulses(d, 0);
  assert.ok(p.length >= 7 && p.length <= 9, "pulses " + p.length);
  for (const [, len] of p) assert.ok(len >= 175 && len <= 200, "pulse " + len);
  for (let i = 1; i < p.length; i++) {
    const gap = p[i][0] - p[i - 1][0];
    assert.ok(Math.abs(gap - 3 * CYCLE) <= 30, "gap " + gap);
  }
  assert.ok(Math.abs(d.onTime(0, 0, d.now()) - 0.05 * 24 * CYCLE) <= 200, "mean duty");
});

test("quantize: small duties keep their mean over many cycles, no pulse below min_on_s", () => {
  for (const duty of [2, 7, 13]) {
    const d = normal(ONE, { duty });
    runHb(d, 40 * CYCLE);
    const on = d.onTime(0, 0, d.now());
    assert.ok(Math.abs(on - (duty / 100) * 40 * CYCLE) <= 250, "duty " + duty + " on " + on);
    for (const [, len] of pulses(d, 0)) assert.ok(len >= 175, "pulse " + len);
  }
});

test("quantize: duty 95 % runs full cycles and pays the pause back, mean stays", () => {
  const d = normal(ONE, { duty: 95 }); // pause 60 s < min_off_s
  runHb(d, 24 * CYCLE);
  const on = d.onTime(0, 0, d.now());
  assert.ok(Math.abs(on - 0.95 * 24 * CYCLE) <= 250, "on " + on);
  const offs = [];
  let last = null;
  for (const e of d.log.filter((x) => x.id === 0)) {
    if (!e.on) last = e.t;
    else if (last !== null) offs.push(e.t - last);
  }
  assert.ok(offs.length >= 5, "pauses " + offs.length);
  for (const o of offs) assert.ok(o >= 175, "pause " + o);
});

test("quantize: duty 0 drops the carried energy", () => {
  const d = normal({ ...ONE, start_pct: 0 }, { duty: 5 });
  runHb(d, 1.5 * CYCLE); // 120 s collected, no pulse yet
  d.setNumber(200, 0);
  runHb(d, 2 * CYCLE);
  d.setNumber(200, 5);
  runHb(d, 1.5 * CYCLE); // starts from zero again: still no pulse (without the reset there is)
  assert.equal(d.onTime(0, 0, d.now()), 0);
});

// ------------------------------------------------------------------ power learning --
function powerKvs(d) {
  const e = d.kvs["yaac_fbh_power"];
  return e ? JSON.parse(e.value) : null;
}

function setLoad(d, w) {
  d.switches[0].load = w;
  d.switches[0].apower = w;
}

test("power: the steady power is learned per channel and saved", () => {
  const d = normal(ONE, { duty: 100, load: 3.0 });
  runHb(d, 80 * 60);
  const v = powerKvs(d);
  assert.ok(v && Math.abs(v["0"][0] - 3.0) < 0.05, JSON.stringify(v));
  assert.equal(v["0"][2], "ok");
  assert.equal(d.events.filter((e) => e.name.startsWith("fbh_actuator")).length, 0);
});

test("power: a changed number of actuators (> 30 %) is reported once and re-learned", () => {
  const d = normal(ONE, { duty: 100, load: 4.0 });
  runHb(d, 20 * 60);
  setLoad(d, 2.0); // two of four actuators gone
  runHb(d, 10 * 60);
  const ev = d.events.filter((e) => e.name === "fbh_actuator_count_changed");
  assert.equal(ev.length, 1);
  assert.equal(ev[0].data.channel, "A");
  assert.equal(ev[0].data.learned, 4.0);
  assert.equal(ev[0].data.apower, 2.0);
  assert.equal(d.events.filter((e) => e.name === "fbh_actuator_fault").length, 0);
  runHb(d, 30 * 60);
  assert.equal(d.events.filter((e) => e.name === "fbh_actuator_count_changed").length, 1);
  const v = powerKvs(d);
  assert.equal(v["0"][2], "changed");
  assert.ok(Math.abs(v["0"][0] - 2.0) < 0.05 && v["0"][3] === 4.0);
});

test("power: a deviation within 30 % is no event", () => {
  const d = normal(ONE, { duty: 100, load: 4.0 });
  runHb(d, 20 * 60);
  setLoad(d, 3.0);
  runHb(d, 30 * 60);
  assert.equal(d.events.filter((e) => e.name.startsWith("fbh_actuator")).length, 0);
});

test("power: more than 3 times the learned power is an overload, ok when back", () => {
  const d = normal(ONE, { duty: 100, load: 2.0 });
  runHb(d, 20 * 60);
  setLoad(d, 7.0);
  runHb(d, 5 * 60);
  const ov = d.events.filter((e) => e.name === "fbh_actuator_overload");
  assert.equal(ov.length, 1);
  assert.equal(ov[0].data.learned, 2.0);
  assert.equal(powerKvs(d)["0"][2], "overload");
  setLoad(d, 2.0);
  runHb(d, 5 * 60);
  assert.equal(d.events.filter((e) => e.name === "fbh_actuator_ok").length, 1);
  assert.equal(powerKvs(d)["0"][2], "ok");
});

test("power: learned reference replaces the fixed 0.5 W (10 % of it is the fault limit)", () => {
  const d = normal(ONE, { duty: 100, load: 8.0 });
  runHb(d, 20 * 60);
  setLoad(d, 0.6); // above the old 0.5 W limit, far below 10 % of 8 W
  runHb(d, 5 * 60);
  const f = d.events.filter((e) => e.name === "fbh_actuator_fault");
  assert.equal(f.length, 1);
  assert.equal(powerKvs(d)["0"][2], "fault");
});

test("power: the learned value survives a script restart", () => {
  const d = normal(ONE, { duty: 100, load: 3.0 });
  runHb(d, 80 * 60);
  const saved = d.kvs["yaac_fbh_power"].value;
  d.stop();
  d.kvsSet("yaac_fbh_power", saved);
  d.start(ONE);
  d.advance(1);
  beat(d);
  runHb(d, 10 * 60);
  setLoad(d, 6.5); // > 2x but < 3x of 3 W would not be an event; count change needs steady power
  runHb(d, 20 * 60);
  assert.equal(d.events.filter((e) => e.name === "fbh_actuator_count_changed").length, 1);
});

// ------------------------------------------------------------------ BLU fallback --
const MAC = "aa:bb:cc:dd:ee:01";
const BLU = {
  channels: [{ sw: 0, duty: 200, input: 0, name: "A", sp: 206, blu: MAC }],
  watchdog_min: 0,
  boot_grace_s: 0,
};

// device with one beat, then silence
function lost(cfg, sp) {
  const d = defaultDevice({ duty: 0 });
  d.setNumber(206, sp ?? 0);
  d.start(cfg);
  d.advance(1);
  beat(d);
  d.advance(30);
  return d;
}

function bluOf(d) {
  return vm.runInContext("S.blu", d.ctx);
}

function lastMode(d) {
  return d.events.filter((e) => e.name === "fbh_mode").at(-1).data.mode;
}

test("BLU: fresh temperature and setpoint run the local PI in fallback_blu", () => {
  const d = lost(BLU, 21);
  d.advert(MAC, 19);
  d.advance(620); // heartbeat times out
  d.advert(MAC, 19);
  d.advance(30);
  assert.equal(lastMode(d), "fallback_blu");
  assert.equal(d.booleans[205], true, "mode bool true in any fallback");
  const t1 = d.now();
  d.run(2 * CYCLE, 300, () => d.advert(MAC, 19));
  const on = d.onTime(0, t1, d.now()) / (2 * CYCLE);
  assert.ok(on > 0.55 && on < 0.95, "2 K below setpoint, duty " + on);
  const t2 = d.now();
  d.run(CYCLE, 300, () => d.advert(MAC, 24));
  assert.ok(d.onTime(0, t2 + 400, d.now()) < 10, "above setpoint: off");
});

test("BLU: stale temperature falls back to the thermostat input, mode fallback", () => {
  const d = lost(BLU, 21);
  d.advert(MAC, 19);
  d.advance(620 + 3700); // no advert for > blu_timeout_s
  assert.equal(lastMode(d), "fallback");
  d.inputs[0].state = true;
  d.advance(15);
  assert.equal(d.switches[0].output, true);
});

test("BLU: without a setpoint the BLU is not used", () => {
  const d = lost(BLU);
  d.advert(MAC, 15);
  d.advance(640);
  d.advert(MAC, 15);
  d.advance(20);
  assert.equal(lastMode(d), "fallback");
});

test("BLU: setpoint is stored in KVS on change and restored after a restart", () => {
  const d = lost(BLU, 21);
  d.advance(30);
  assert.equal(JSON.parse(d.kvs.yaac_fbh_sp.value)["0"], 21);
  const writes = () => d.calls.filter((c) => c.m === "KVS.Set" && c.p.key === "yaac_fbh_sp").length;
  const w = writes();
  d.setNumber(206, 21.05); // below 0.1 K: no new write
  d.advance(1200);
  assert.equal(writes(), w);
  d.setNumber(206, 22);
  d.advance(1200);
  assert.equal(JSON.parse(d.kvs.yaac_fbh_sp.value)["0"], 22);
  // restart with the number unknown (0): KVS provides the setpoint
  d.stop();
  d.setNumber(206, 0);
  d.start(BLU);
  d.advance(5);
  d.advert(MAC, 19);
  d.advance(400);
  d.advert(MAC, 19);
  d.advance(20);
  assert.equal(lastMode(d), "fallback_blu");
});

test("BLU: BTHome parser handles negative values, unknown ids and encrypted packets", () => {
  const d = lost(BLU, 21);
  d.advert(MAC, -2.5);
  assert.equal(bluOf(d)[MAC].t, -2.5);
  d.advert(MAC, 18.3, { unknown: true });
  assert.equal(bluOf(d)[MAC].t, -2.5, "object after an unknown id is not parsed");
  d.advert(MAC, 20, { info: 0x45 });
  assert.equal(bluOf(d)[MAC].t, -2.5, "encrypted ignored");
  assert.ok(d.prints.some((p) => p.includes("encrypted")));
  d.advert("aa:bb:cc:dd:ee:99", 30);
  assert.equal(bluOf(d)["aa:bb:cc:dd:ee:99"], undefined, "other devices ignored");
});

test("BLU: timeout default is 60 minutes", () => {
  const d = lost(BLU, 21);
  assert.equal(vm.runInContext("CFG.blu_timeout_s", d.ctx), 3600);
});

test("BLU: Bluetooth disabled is logged and reported once, no crash", () => {
  const d = defaultDevice({ duty: 0 });
  d.bleCfg = { enable: false };
  d.setNumber(206, 21);
  d.start(BLU);
  d.advance(200);
  const ev = d.events.filter((e) => e.name === "fbh_ble_off");
  assert.equal(ev.length, 1);
  assert.ok(d.prints.some((l) => l.includes("Bluetooth is disabled")));
  assert.equal(d.bleRunning, undefined, "scanner not started");
  d.bleCfg = { enable: true };
  d.advance(100);
  assert.equal(d.bleRunning, true);
});

test("BLU: no BLU channel, no Bluetooth event", () => {
  const d = defaultDevice({ duty: 0 });
  d.bleCfg = { enable: false };
  d.start({ watchdog_min: 0 });
  d.advance(200);
  assert.equal(d.events.filter((e) => e.name === "fbh_ble_off").length, 0);
});

test("BLU: setpoint 0 clears the setpoint and the stored one", () => {
  const d = lost(BLU, 21);
  d.advance(30);
  assert.equal(JSON.parse(d.kvs.yaac_fbh_sp.value)["0"], 21);
  d.setNumber(206, 0);
  d.advance(1000);
  assert.equal(vm.runInContext("S.chans[0].sp", d.ctx), null);
  assert.equal(JSON.parse(d.kvs.yaac_fbh_sp.value)["0"], undefined);
  d.setNumber(206, 50); // out of range: ignored
  d.advance(30);
  assert.equal(vm.runInContext("S.chans[0].sp", d.ctx), null);
  // restart with 0: the cleared entry stays cleared
  d.stop();
  d.setNumber(206, 0);
  d.start(BLU);
  d.advance(30);
  assert.equal(vm.runInContext("S.chans[0].sp", d.ctx), null);
});

test("BLU: repeated packet id is skipped", () => {
  const d = lost(BLU, 21);
  d.advert(MAC, 20, { pid: 7 });
  const at = bluOf(d)[MAC].at;
  d.advance(50);
  d.advert(MAC, 25, { pid: 7 });
  assert.equal(bluOf(d)[MAC].t, 20);
  assert.equal(bluOf(d)[MAC].at, at);
  d.advert(MAC, 25, { pid: 8 });
  assert.equal(bluOf(d)[MAC].t, 25);
});
// ---------------------------------------------------------------------- late start --
const AZ = { ...ONE, cycle_s: 1800, min_on_s: 300, min_off_s: 300 };

test("late start: duty 0 -> 30 % in an idle cycle switches on at the next tick", () => {
  const d = normal(AZ, { duty: 0 });
  runHb(d, 700);
  d.setNumber(200, 30);
  const t0 = d.now();
  runHb(d, 3 * 1800);
  const p = pulses(d, 0);
  assert.ok(p[0][0] - t0 <= 15, "on after " + (p[0][0] - t0));
  assert.ok(Math.abs(p[0][1] - 540) <= 15, "pulse " + p[0][1]);
  assert.ok(Math.abs(p[1][0] - p[0][0] - 1800) <= 15, "next cycle one period after the late start");
  assert.ok(Math.abs(d.onTime(0, t0, t0 + 3 * 1800) - 3 * 540) <= 30, "mean duty");
});

test("late start: 0 -> 12.5 % pays a min_on_s pulse in advance, the mean stays", () => {
  const d = normal(AZ, { duty: 0 });
  runHb(d, 700);
  d.setNumber(200, 12.5);
  const t0 = d.now();
  runHb(d, 16 * 1800);
  const p = pulses(d, 0);
  assert.ok(p[0][0] - t0 <= 15, "on after " + (p[0][0] - t0));
  for (const [, len] of p) assert.ok(len >= 295 && len <= 600, "pulse " + len);
  assert.ok(Math.abs(d.onTime(0, t0, d.now()) - 0.125 * 16 * 1800) <= 320, "mean duty");
});

test("late start: the log of 2026-12-11 (0 -> 12.5 -> 27.4 %) heats within the first minutes", () => {
  const d = normal(AZ, { duty: 0 });
  runHb(d, 1712);
  const t0 = d.now();
  d.setNumber(200, 12.49);
  runHb(d, 600);
  d.setNumber(200, 27.37);
  runHb(d, 1260);
  assert.ok(d.onTime(0, t0, t0 + 60) >= 40, "on in the first minute");
  assert.ok(d.onTime(0, t0, d.now()) >= 590, "on " + d.onTime(0, t0, d.now()));
  for (const e of gaps(d)) assert.ok(e >= 295, "pause " + e);
});

test("late start: a rise below rise_pct or with rise_pct 0 waits for the next cycle", () => {
  for (const [cfg, duty] of [[{ ...AZ, start_pct: 0 }, 9], [{ ...AZ, start_pct: 0, rise_pct: 0 }, 50]]) {
    const d = normal(cfg, { duty: 0 });
    runHb(d, 700);
    d.setNumber(200, duty);
    runHb(d, 1000);
    assert.equal(d.onTime(0, 0, d.now()), 0);
  }
});

test("late start: a rise after the pulse waits min_off_s, at most one late start per half cycle", () => {
  const d = normal(AZ, { duty: 20 }); // pulse 0..360 s
  runHb(d, 420);
  d.setNumber(200, 60);
  runHb(d, 1500);
  const p = pulses(d, 0);
  assert.ok(Math.abs(p[1][0] - p[0][0] - 660) <= 15, "second pulse min_off_s after the first: " + p[1][0]);
  // sawtooth 0 <-> 60 % every 200 s for 4 h: starts stay within 1 per half cycle
  const e = normal(AZ, { duty: 0 });
  for (let i = 0; i < 72; i++) {
    e.setNumber(200, i % 2 ? 0 : 60);
    runHb(e, 200);
  }
  const ps = pulses(e, 0);
  for (let i = 1; i < ps.length; i++) assert.ok(ps[i][0] - ps[i - 1][0] >= 890, "starts " + (ps[i][0] - ps[i - 1][0]));
  for (const g of gaps(e)) assert.ok(g >= 295, "pause " + g);
});

test("late start: not in fallback (heartbeat lost), the cycle phase stays", () => {
  const d = defaultDevice({ duty: 0 });
  d.start({ ...AZ, fallback_duty_pct: 35, boot_grace_s: 300, learn: false });
  d.run(1000, 60, () => {}); // no heartbeat: fallback after 300 s, mid-cycle
  assert.equal(d.onTime(0, 0, d.now()), 0, "waits for the cycle start");
  d.run(1000, 60, () => {});
  assert.ok(d.onTime(0, 0, d.now()) > 0);
});

// ---------------------------------------------------------------------- first start --
test("first start: 0 -> 2 % switches on within ~15 s with a pulse of start_on_s", () => {
  const d = normal(AZ, { duty: 0 });
  runHb(d, 700);
  d.setNumber(200, 2);
  const t0 = d.now();
  runHb(d, 2 * 1800);
  const p = pulses(d, 0);
  assert.ok(p[0][0] - t0 <= 15, "on after " + (p[0][0] - t0));
  assert.ok(Math.abs(p[0][1] - 300) <= 15, "pulse " + p[0][1]);
});

test("first start: start_on_s is clamped to [min_on_s, cycle_s - min_off_s]", () => {
  for (const [so, want] of [[100, 300], [5000, 1500]]) {
    const d = normal({ ...AZ, start_on_s: so }, { duty: 0 });
    runHb(d, 700);
    d.setNumber(200, 2);
    runHb(d, 1800);
    const p = pulses(d, 0);
    assert.ok(Math.abs(p[0][1] - want) <= 15, so + " -> pulse " + p[0][1]);
  }
});

// 16.12.: 0 -> 5 % over 30 min, 10 % at 120 min
test("first start: slow ramp from 0 gives the first pulse within 10 min and keeps the mean", () => {
  const d = normal(AZ, { duty: 0 });
  runHb(d, 700);
  const t0 = d.now();
  let wanted = 0;
  for (let m = 0; m < 240; m++) {
    const duty = m < 30 ? (5 * m) / 30 : m < 120 ? 5 + (5 * (m - 30)) / 90 : 10;
    d.setNumber(200, duty);
    wanted += (duty / 100) * 60;
    runHb(d, 60);
  }
  const p = pulses(d, 0);
  assert.ok(p[0][0] - t0 < 12 * 60 + 60, "first pulse (2 % reached after 12 min) after " + (p[0][0] - t0));
  const on = d.onTime(0, t0, d.now());
  assert.ok(Math.abs(on - wanted) <= 300 + 30, "on " + on + " wanted " + wanted);
});

test("first start: oscillation 0 <-> 2 % every 200 s does not exceed the wanted energy by more than a pulse", () => {
  const d = normal(AZ, { duty: 0 });
  const t0 = d.now();
  for (let i = 0; i < 72; i++) {
    d.setNumber(200, i % 2 ? 0 : 2);
    runHb(d, 200);
  }
  const wanted = 0.02 * 36 * 200;
  assert.ok(d.onTime(0, t0, d.now()) <= wanted + 300 + 30, "on " + d.onTime(0, t0, d.now()));
  for (const g of gaps(d)) assert.ok(g >= 295, "pause " + g);
});

test("first start: the debt expires after the duty was 0 for 3 cycles", () => {
  const d = normal(AZ, { duty: 0 });
  runHb(d, 700);
  d.setNumber(200, 2);
  runHb(d, 600); // first pulse
  d.setNumber(200, 0);
  runHb(d, 2 * 1800);
  assert.ok(vm.runInContext("S.chans[0].def", d.ctx) < 0, "debt kept");
  runHb(d, 2 * 1800);
  assert.equal(vm.runInContext("S.chans[0].def", d.ctx), 0, "debt expired");
  const n = pulses(d, 0).length;
  d.setNumber(200, 2);
  runHb(d, 120);
  assert.equal(pulses(d, 0).length + (d.switches[0].output ? 1 : 0) > n, true, "starts at once again");
});

test("first start: start_pct 0 behaves as before (no pulse for a duty of 2 %)", () => {
  const d = normal({ ...AZ, start_pct: 0 }, { duty: 0 });
  runHb(d, 700);
  d.setNumber(200, 2);
  runHb(d, 1000);
  assert.equal(d.onTime(0, 0, d.now()), 0);
});

test("first start: not in fallback", () => {
  const d = defaultDevice({ duty: 0 });
  d.start({ ...AZ, fallback_duty_pct: 2, boot_grace_s: 300, learn: false });
  d.run(1000, 60, () => {});
  assert.equal(d.onTime(0, 0, d.now()), 0, "waits for the cycle start");
});

function gaps(d) {
  const out = [];
  let last = null;
  for (const e of d.log.filter((x) => x.id === 0)) {
    if (!e.on) last = e.t;
    else if (last !== null) out.push(e.t - last);
  }
  return out;
}
