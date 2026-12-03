// Tests for custom_components/yaac/shelly/fbh_pwm.js against the mocked device in harness.mjs.
// Run: node --test shelly/test/
import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { beat, defaultDevice, SCRIPT } from "./harness.mjs";

const CYCLE = 1200;
const ONE = { channels: [{ sw: 0, duty: 200, input: null, name: "A" }], watchdog_min: 0 };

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
  for (const name of ["fbh_mode", "fbh_actuator_fault", "fbh_actuator_ok"]) {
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

test("min on time: small duty gives a pulse of min_on_s", () => {
  const d = normal(ONE, { duty: 6 }); // 72 s < 120 s
  runHb(d, CYCLE);
  const t0 = d.now();
  runHb(d, 2 * CYCLE);
  const on = d.onTime(0, t0, t0 + 2 * CYCLE);
  assert.ok(Math.abs(on - 240) <= 20, "on " + on);
});

test("duty below 5 % is off, above 95 % is on", () => {
  let d = normal(ONE, { duty: 4 });
  runHb(d, 2 * CYCLE);
  assert.equal(d.onTime(0, 0, d.now()), 0);
  d = normal(ONE, { duty: 96 });
  runHb(d, 2 * CYCLE);
  assert.equal(d.log.filter((e) => e.id === 0 && !e.on).length, 0);
});

test("min off time: high duty keeps a pause of min_off_s", () => {
  const d = normal(ONE, { duty: 94 }); // 72 s off < 120 s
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
  assert.ok(onSpan >= 115 && onSpan <= 135, "on " + onSpan);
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
  assert.ok(on >= 115 && on <= 135, "on " + on);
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
  d = normal({ ...ONE, fallback_min_pct: 25 }, { duty: 0 });
  runHb(d, 13 * HOUR);
  assert.equal(learned(d)["0"][0], 0);
  share = fallbackShare(d, 0);
  assert.ok(Math.abs(share - 0.25) <= 0.035, "min " + share);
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
