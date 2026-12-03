// YAAC floor heating (FBH) PWM with local fallback - Shelly script (Gen2 Pro, Gen3, Gen4).
// Docs: shelly/README.md in the YAAC repository (https://github.com/schwabo-deluxe/yaac).
//
// Home Assistant / YAAC writes a duty 0-100 % per channel and a heartbeat into virtual
// number components; this script runs the PWM on the device. Every ON is sent with
// toggle_after, so a stopped script or a dead device never leaves a valve open for long.
// Heartbeat stale -> fallback: follow a wired room thermostat input, else a fixed duty.
//
// Language subset for mJS: let/var, function declarations defined before use (no
// hoisting), no arrow functions, no const, no template strings, no classes, no forEach.

// Events for Home Assistant (event entity of the Shelly integration). Kept at the top:
// Home Assistant only scans the first 5 KB of a script for emitEvent names.
function emitMode(mode, why) {
  Shelly.emitEvent("fbh_mode", { mode: mode, reason: why });
}
function emitFault(ch, w) {
  Shelly.emitEvent("fbh_actuator_fault", { channel: ch.name, switch: ch.sw, apower: w });
}
function emitFaultOk(ch, w) {
  Shelly.emitEvent("fbh_actuator_ok", { channel: ch.name, switch: ch.sw, apower: w });
}

// Script version: YAAC (yaac.shelly_provision) compares it with the installed one.
let FBH_VERSION = "1.0.0";

// ---------------------------------------------------------------- configuration --
// YAAC's provisioning replaces this block (from "let CFG = {" to the first line "};")
// with the role of the device; keys it does not set keep these defaults.
let CFG = {
  // One entry per heating circuit (room). sw: Switch id. duty: virtual number id
  // (e.g. 200) or "kvs:<key>". input: Input id the channel follows in fallback
  // (room thermostat contact), or null = fixed fallback duty. name: for events/logs.
  channels: [
    { sw: 0, duty: 200, input: 0, name: "Room 1" },
    { sw: 1, duty: 201, input: 1, name: "Room 2" },
    { sw: 2, duty: 202, input: null, name: "Room 3" },
    { sw: 3, duty: 203, input: null, name: "Room 4" }
  ],
  heartbeat: 204, // virtual number id or "kvs:<key>"; any change counts as a beat
  mode_bool: 205, // virtual boolean set true in fallback, false otherwise; null = none
  cycle_s: 1200, // PWM period
  min_on_s: 120, // shortest ON pulse
  min_off_s: 120, // shortest OFF pause
  duty_off_pct: 5, // duty below this = OFF (no switching)
  duty_full_pct: 95, // duty above this = ON (no switching)
  hb_timeout_s: 600, // heartbeat older than this -> fallback
  boot_grace_s: 300, // after start: stored duties until the first heartbeat, then fallback
  fallback_duty_pct: 35, // fixed duty in fallback for channels without input
  tick_s: 10, // one timer drives everything
  margin_s: 30, // toggle_after = planned ON time + margin
  hold_s: 600, // toggle_after for steady ON (full duty, thermostat), refreshed
  kvs_match: "fbh_*", // KVS.GetMany pattern when a source is "kvs:..."
  power_check: true, // apower ~ 0 W while ON -> event (metering devices only)
  power_min_w: 0.5,
  power_delay_s: 120,
  auto_config: true, // initial_state off on used switches, detached inputs
  watchdog_min: 5, // install a Schedule that starts this script every N min; 0 = no
  debug: false
};

// ---------------------------------------------------------------------- state --
let S = {
  t0: 0, // uptime at start (s)
  mode: "",
  hbKey: null, // last seen heartbeat value
  hbAt: -1, // uptime of the last heartbeat change, -1 = none since start
  chans: [],
  q: [], // RPC queue, one call in flight
  qh: 0,
  busy: false,
  busyAt: 0,
  kvs: {},
  useKvs: false
};

function now() {
  return Shelly.getUptimeMs() / 1000;
}

function log(msg) {
  if (CFG.debug) print("FBH " + msg);
}

function isKvs(src) {
  return typeof src === "string" && src.slice(0, 4) === "kvs:";
}

function toNum(v) {
  if (typeof v === "number") return v;
  if (typeof v === "string" && v !== "") return v * 1;
  if (typeof v === "boolean") return v ? 100 : 0;
  return NaN;
}

// Value of a source plus a key that changes on every write.
function readSrc(src) {
  if (typeof src === "number") {
    let st = Shelly.getComponentStatus("number", src);
    if (st === null || st === undefined) return null;
    return { v: st.value, k: JSON.stringify(st.value) + "|" + st.last_update_ts };
  }
  if (isKvs(src)) {
    let e = S.kvs[src.slice(4)];
    if (e === undefined) return null;
    return { v: e.value, k: JSON.stringify(e.value) + "|" + e.etag };
  }
  return null;
}

// ------------------------------------------------------------------- RPC queue --
function onRpc(res, code, msg, job) {
  S.busy = false;
  if (code !== 0) log(job.m + " failed: " + code + " " + msg);
  if (job.cb) job.cb(res, code, msg, job.ud);
  pump();
}

function pump() {
  if (S.busy) {
    if (now() - S.busyAt < 30) return;
    S.busy = false; // lost callback, go on
  }
  if (S.qh >= S.q.length) {
    S.q = [];
    S.qh = 0;
    return;
  }
  let job = S.q[S.qh];
  S.q[S.qh] = null;
  S.qh++;
  S.busy = true;
  S.busyAt = now();
  Shelly.call(job.m, job.p, onRpc, job);
}

function rpc(method, params, cb, ud) {
  S.q.push({ m: method, p: params, cb: cb, ud: ud });
  pump();
}

function onSwitchDone(res, code, msg, ch) {
  ch.pending--;
  if (code !== 0) ch.exp = 0; // retried on the next tick
}

function sendSwitch(ch, on, ta) {
  let p = { id: ch.sw, on: on };
  if (on) p.toggle_after = ta;
  // replace a queued, not yet sent command for the same switch
  for (let i = S.qh; i < S.q.length; i++) {
    let j = S.q[i];
    if (j !== null && j.m === "Switch.Set" && j.p.id === ch.sw) {
      j.p = p;
      return;
    }
  }
  ch.pending++;
  rpc("Switch.Set", p, onSwitchDone, ch);
}

// ------------------------------------------------------------------------ mode --
function setMode(mode, why) {
  if (mode === S.mode) return;
  S.mode = mode;
  print("FBH mode " + mode + (why ? " (" + why + ")" : ""));
  emitMode(mode, why);
  if (CFG.mode_bool !== null && CFG.mode_bool !== undefined) {
    rpc("Boolean.Set", { id: CFG.mode_bool, value: mode === "fallback" }, null, null);
  }
}

function updateMode(t) {
  let hb = readSrc(CFG.heartbeat);
  if (hb !== null) {
    if (S.hbKey === null) S.hbKey = hb.k; // value found at start is no beat
    else if (hb.k !== S.hbKey) {
      S.hbKey = hb.k;
      S.hbAt = t;
    }
  }
  if (S.hbAt >= 0 && t - S.hbAt <= CFG.hb_timeout_s) setMode("normal", "");
  else if (S.hbAt < 0 && t - S.t0 < CFG.boot_grace_s) setMode("boot", "waiting for heartbeat");
  else if (S.hbAt < 0) setMode("fallback", "no heartbeat since start");
  else setMode("fallback", "heartbeat older than " + CFG.hb_timeout_s + " s");
}

// --------------------------------------------------------------------- channels --
function mod(x, m) {
  let r = x % m;
  return r < 0 ? r + m : r;
}

// Wanted state: on, need = s the device timer must still cover, set = toggle_after base.
function wantDuty(ch, d, t) {
  if (d < CFG.duty_off_pct) return { on: false };
  if (d > CFG.duty_full_pct) return { on: true, need: 3 * CFG.tick_s, set: CFG.hold_s };
  let c = CFG.cycle_s;
  let ton = (d / 100) * c;
  if (ton < CFG.min_on_s) ton = CFG.min_on_s;
  if (ton > c - CFG.min_off_s) ton = c - CFG.min_off_s;
  let p = mod(t - S.t0 - ch.off, c);
  if (p >= ton) return { on: false };
  // a pulse is not started for a short rest (start in mid-pulse, duty raised late)
  if (!ch.on && ton - p < CFG.min_on_s / 2) return { on: false };
  return { on: true, need: ton - p, set: ton - p };
}

function want(ch, t) {
  if (S.mode === "fallback") {
    if (ch.input !== null && ch.input !== undefined) {
      let ist = Shelly.getComponentStatus("input", ch.input);
      if (ist && typeof ist.state === "boolean") {
        if (ist.state) return { on: true, need: 3 * CFG.tick_s, set: CFG.hold_s };
        return { on: false };
      }
    }
    return wantDuty(ch, CFG.fallback_duty_pct, t);
  }
  let r = readSrc(ch.duty);
  let d = r === null ? NaN : toNum(r.v);
  if (!(d === d)) d = CFG.fallback_duty_pct; // missing or invalid source
  if (d < 0) d = 0;
  if (d > 100) d = 100;
  return wantDuty(ch, d, t);
}

function checkPower(ch, st, t) {
  if (!CFG.power_check || typeof st.apower !== "number") return;
  if (!ch.on || !st.output || t - ch.at < CFG.power_delay_s) return;
  if (st.apower < CFG.power_min_w) {
    if (!ch.fault) {
      ch.fault = true;
      print("FBH " + ch.name + ": no load (" + st.apower + " W)");
      emitFault(ch, st.apower);
    }
  } else if (ch.fault) {
    ch.fault = false;
    emitFaultOk(ch, st.apower);
  }
}

function runChannel(ch, t) {
  let st = Shelly.getComponentStatus("switch", ch.sw);
  if (st === null || st === undefined) return;
  if (ch.pending === 0) {
    // follow changes made outside the script (device timer, app, button)
    if (ch.on && !st.output) {
      ch.on = false;
      ch.at = t;
      ch.exp = 0;
    } else if (!ch.on && st.output) {
      ch.on = true;
      ch.at = t - CFG.min_on_s;
      ch.exp = t;
    }
  }
  let w = want(ch, t);
  if (ch.on && !w.on) {
    let left = ch.at + CFG.min_on_s - t;
    if (left > 0) w = { on: true, need: left, set: left };
  } else if (!ch.on && w.on && t - ch.at < CFG.min_off_s) {
    w = { on: false };
  }
  if (w.on) {
    if (!ch.on || ch.exp - t < w.need + CFG.margin_s / 2) {
      let ta = Math.ceil(w.set + CFG.margin_s);
      if (!ch.on) {
        ch.on = true;
        ch.at = t;
      }
      ch.exp = t + ta;
      log(ch.name + " on, toggle_after " + ta);
      sendSwitch(ch, true, ta);
    }
  } else if (ch.on) {
    ch.on = false;
    ch.at = t;
    ch.exp = 0;
    log(ch.name + " off");
    sendSwitch(ch, false, 0);
  }
  checkPower(ch, st, t);
}

// ------------------------------------------------------------------------- tick --
function onKvs(res, code) {
  if (code !== 0 || !res || !res.items) return;
  let it = res.items;
  if (typeof it.length === "number") {
    for (let i = 0; i < it.length; i++) S.kvs[it[i].key] = { value: it[i].value, etag: it[i].etag };
  } else {
    let ks = Object.keys(it);
    for (let i = 0; i < ks.length; i++) S.kvs[ks[i]] = { value: it[ks[i]].value, etag: it[ks[i]].etag };
  }
}

function tick() {
  let t = now();
  if (S.useKvs) rpc("KVS.GetMany", { match: CFG.kvs_match }, onKvs, null);
  updateMode(t);
  for (let i = 0; i < S.chans.length; i++) runChannel(S.chans[i], t);
  pump();
}

// ------------------------------------------------------------------------ setup --
function autoConfig() {
  let cfgs = {};
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    let c = Shelly.getComponentConfig("switch", ch.sw);
    if (c && c.initial_state !== "off") {
      if (!cfgs[ch.sw]) cfgs[ch.sw] = {};
      cfgs[ch.sw].initial_state = "off";
    }
    if (ch.input !== null && ch.input !== undefined) {
      let ic = Shelly.getComponentConfig("input", ch.input);
      if (ic && ic.type !== "switch") print("FBH input:" + ch.input + " should be type switch");
      let sc = Shelly.getComponentConfig("switch", ch.input);
      if (sc && sc.in_mode !== "detached") {
        if (!cfgs[ch.input]) cfgs[ch.input] = {};
        cfgs[ch.input].in_mode = "detached";
      }
    }
  }
  let ks = Object.keys(cfgs);
  for (let i = 0; i < ks.length; i++) {
    print("FBH switch:" + ks[i] + " config " + JSON.stringify(cfgs[ks[i]]));
    rpc("Switch.SetConfig", { id: ks[i] * 1, config: cfgs[ks[i]] }, null, null);
  }
  let me = Shelly.getCurrentScriptId();
  let sc2 = Shelly.getComponentConfig("script", me);
  if (sc2 && !sc2.enable) rpc("Script.SetConfig", { id: me, config: { enable: true } }, null, null);
}

function onSchedules(res, code) {
  if (code !== 0 || !res || !res.jobs) return;
  let me = Shelly.getCurrentScriptId();
  for (let i = 0; i < res.jobs.length; i++) {
    let calls = res.jobs[i].calls || [];
    for (let k = 0; k < calls.length; k++) {
      let m = calls[k].method;
      if ((m === "Script.Start" || m === "script.start") && calls[k].params && calls[k].params.id === me) return;
    }
  }
  print("FBH installing watchdog schedule");
  rpc(
    "Schedule.Create",
    {
      enable: true,
      timespec: "0 */" + CFG.watchdog_min + " * * * *",
      calls: [{ method: "Script.Start", params: { id: me } }]
    },
    null,
    null
  );
}

function init() {
  S.t0 = now();
  print("FBH " + FBH_VERSION + " start, " + CFG.channels.length + " channels");
  let n = CFG.channels.length;
  if (isKvs(CFG.heartbeat)) S.useKvs = true;
  for (let i = 0; i < n; i++) {
    let c = CFG.channels[i];
    let ch = {
      sw: c.sw,
      duty: c.duty,
      input: c.input,
      name: c.name || "switch:" + c.sw,
      off: (i * CFG.cycle_s) / n + i * CFG.tick_s, // staggered, edges in different ticks
      on: false,
      at: S.t0 - 100000, // assumed off long ago
      exp: 0, // uptime when the device timer switches off
      pending: 0,
      fault: false
    };
    if (isKvs(c.duty)) S.useKvs = true;
    let st = Shelly.getComponentStatus("switch", c.sw);
    if (st === null || st === undefined) print("FBH switch:" + c.sw + " not found");
    else if (st.output) {
      ch.on = true; // e.g. script restarted while ON: re-arm or switch off at once
      ch.at = S.t0 - CFG.min_on_s;
      ch.exp = S.t0;
    }
    S.chans.push(ch);
  }
  if (CFG.auto_config) autoConfig();
  if (CFG.watchdog_min > 0) rpc("Schedule.List", {}, onSchedules, null);
  Timer.set(CFG.tick_s * 1000, true, tick, null);
  tick();
}

init();
