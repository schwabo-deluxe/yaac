// YAAC floor heating (FBH) PWM with local fallback - Shelly script (Gen2 Pro, Gen3, Gen4).
// Docs: shelly/README.md in the YAAC repository (https://github.com/schwabo-deluxe/yaac).
//
// YAAC writes a duty 0-100 % per channel and a heartbeat into virtual numbers; this script
// runs the PWM. Every ON carries toggle_after (a dead script never leaves a valve open).
// Heartbeat stale -> fallback: BLU H&T local PI, else thermostat input, else learned duty.
//
// mJS subset: let/var, functions defined before use, no arrow functions, const, template
// strings, classes, forEach.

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
function emitCount(ch, w, was) {
  Shelly.emitEvent("fbh_actuator_count_changed", { channel: ch.name, switch: ch.sw, apower: w, learned: was });
}
function emitOverload(ch, w, was) {
  Shelly.emitEvent("fbh_actuator_overload", { channel: ch.name, switch: ch.sw, apower: w, learned: was });
}
function emitBleOff() {
  Shelly.emitEvent("fbh_ble_off", { reason: "Bluetooth disabled, BLU H&T not heard" });
}

// Script version: YAAC (yaac.shelly_provision) compares it with the installed one.
let FBH_VERSION = "1.5.0";
// KVS keys (must not match CFG.kvs_match): learned duties {"<sw>": [avg %, hours]},
let LEARN_KEY = "yaac_fbh_learn";
// steady power {"<sw>": [W, samples, state, previous]}, setpoints {"<sw>": degC}.
let POWER_KEY = "yaac_fbh_power";
let SP_KEY = "yaac_fbh_sp";
// BTHome v2 object id -> data length (bytes); parsing stops at an unknown id.
let BTH_LEN = { "0": 1, "1": 1, "5": 3, "33": 1, "45": 1, "46": 1, "58": 1, "63": 2, "69": 2 };

// ---------------------------------------------------------------- configuration --
// Provisioning replaces this block (from "let CFG = {" to the first line "};").
let CFG = {
  // Per room: sw Switch id, duty number id or "kvs:<key>", input thermostat Input id or
  // null, sp setpoint number id (degC, 0 = unknown), blu BLU H&T MAC (lower case) or null.
  channels: [
    { sw: 0, duty: 200, input: 0, name: "Room 1", sp: 206, blu: null },
    { sw: 1, duty: 201, input: 1, name: "Room 2", sp: 207, blu: null },
    { sw: 2, duty: 202, input: null, name: "Room 3", sp: 208, blu: null },
    { sw: 3, duty: 203, input: null, name: "Room 4", sp: 209, blu: null }
  ],
  heartbeat: 204, // virtual number id or "kvs:<key>"; any change counts as a beat
  mode_bool: 205, // virtual boolean set true in fallback, false otherwise; null = none
  cycle_s: 1200, // PWM period
  min_on_s: 180, // shortest ON pulse
  min_off_s: 180, // shortest OFF pause
  quantize: true, // carry energy a cycle cannot deliver to the next cycles (YAAC PWM block)
  duty_off_pct: 5, // quantize false: duty below this = OFF (no switching)
  duty_full_pct: 95, // quantize false: duty above this = ON (no switching)
  rise_pct: 10, // quantize, normal mode: duty risen by this many % points in the pause starts
  // a new cycle at once (at most one per cycle_s / 2); 0 = wait for the next cycle
  start_pct: 2, // quantize, normal mode: first duty >= this after 0 starts a cycle at once with a
  // prepaid pulse of start_on_s (repaid by later cycles); 0 = off
  start_on_s: 300, // length of that first pulse (at least min_on_s, at most cycle_s - min_off_s)
  hb_timeout_s: 600, // heartbeat older than this -> fallback
  boot_grace_s: 300, // after start: stored duties until the first heartbeat, then fallback
  fallback_duty_pct: 35, // fallback duty of channels without input until enough is learned
  blu_timeout_s: 3600, // BLU temperature older than this is not used
  blu_kp: 30, // local PI: gain in % duty per K
  blu_ti_s: 7200, // local PI: integral time
  sp_save_s: 900, // setpoint written to KVS at most this often
  learn: true, // learn the fallback duty from the duties received in normal mode
  learn_min_h: 12, // hours of normal mode before the learned duty is used
  learn_span_h: 72, // averaging span: moving average of the hourly means (~3 days)
  fallback_min_pct: 15, // learned fallback duty clamped to [min, max]
  fallback_max_pct: 60,
  tick_s: 10, // one timer drives everything
  margin_s: 30, // toggle_after = planned ON time + margin
  hold_s: 600, // toggle_after for steady ON (full duty, thermostat), refreshed
  kvs_match: "fbh_*", // KVS.GetMany pattern when a source is "kvs:..."
  power_check: true, // apower ~ 0 W while ON -> event (metering devices only)
  power_min_w: 0.5, // no-load limit until the steady power of a channel is learned
  power_delay_s: 120, // ON this long before fault / overload are judged
  power_learn_s: 300, // ON this long = steady: learn the power, judge the number of actuators
  power_tol_pct: 30, // steady power off the learned value by more than this: count changed
  power_over_x: 3, // power above this times the learned value: overload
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
  useKvs: false,
  lt: 0, // uptime of the last tick (learning)
  hAt: 0, // uptime when the current learning hour began
  lOk: false, // stored learning loaded (no save before)
  pOk: false, // stored power loaded
  pDirty: false, // learned power changed since the last save
  fb: false, // heartbeat lost (fallback)
  base: "", // mode without the BLU distinction: boot | normal | fallback
  why: "",
  anyBlu: false, // a channel is controlled by its BLU this tick
  blu: {}, // mac -> { t: degC, at: uptime of the last advert }
  enc: {}, // macs reported as encrypted
  bleAt: 0, // uptime of the last scanner check
  bleOff: false, // Bluetooth disabled (event sent once)
  pid: {}, // mac -> last BTHome packet id
  spOk: false, // stored setpoints loaded
  hasBlu: false, // a channel has a BLU sensor
  spAt: -1000000 // uptime of the last setpoint save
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
    rpc("Boolean.Set", { id: CFG.mode_bool, value: mode === "fallback" || mode === "fallback_blu" }, null, null);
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
  S.fb = false;
  S.anyBlu = false;
  if (S.hbAt >= 0 && t - S.hbAt <= CFG.hb_timeout_s) {
    S.base = "normal";
    S.why = "";
  } else if (S.hbAt < 0 && t - S.t0 < CFG.boot_grace_s) {
    S.base = "boot";
    S.why = "waiting for heartbeat";
  } else {
    S.fb = true;
    S.base = "fallback";
    S.why = S.hbAt < 0 ? "no heartbeat since start" : "heartbeat older than " + CFG.hb_timeout_s + " s";
  }
}

function finishMode() {
  if (S.fb && S.anyBlu) setMode("fallback_blu", S.why + ", local BLU control");
  else setMode(S.base, S.why);
}

// --------------------------------------------------------------------- channels --
function mod(x, m) {
  let r = x % m;
  return r < 0 ? r + m : r;
}

// ON time (s) for `on` seconds wanted in a cycle: a pulse shorter than min_on_s becomes 0, a
// pause shorter than min_off_s becomes a full cycle. Same as the PWM block of YAAC.
function shape(on, c) {
  if (on > c) on = c;
  if (on < 0.001 || on < CFG.min_on_s - 0.001) return 0;
  if (c - on < 0.001 || c - on < CFG.min_off_s - 0.001) return c;
  return on;
}

// Quantized duty: wanted energy + carry (ch.def, s); sampled at cycle start, followed in the
// ON phase. In the OFF phase it waits, except for a late start (`late`, CFG.rise_pct): the
// duty rose by rise_pct points or more since the cycle was planned -> a new cycle starts now.
// First start (`late`, CFG.start_pct): the first duty >= start_pct after 0 also starts a cycle
// at once, with a pulse of start_on_s paid in advance (def < 0). A debt stays while the duty is
// 0 and expires after the duty was 0 and the relay off for 3 cycles.
function wantQuant(ch, d, t, late) {
  let c = CFG.cycle_s;
  let x = t - S.t0 - ch.off;
  let k = Math.floor(x / c);
  let p = x - k * c;
  if (d <= 0) {
    ch.k = k; // the cycle goes on; a duty coming back waits for the next one or a late start
    // first start: the prepaid pulse is a debt that survives a duty of 0 (until it expires)
    if (!(CFG.start_pct > 0 && ch.def < 0 && !(!ch.on && t - ch.at >= 3 * c && t - ch.dp >= 3 * c))) ch.def = 0;
    ch.carry = 0;
    ch.raw = 0;
    ch.ton = 0;
    ch.d0 = 0;
    return { on: false };
  }
  ch.dp = t; // last uptime with a duty > 0
  let part = d < 100;
  let want = (d / 100) * c;
  let ls = false;
  let mon = CFG.min_on_s;
  if (late && CFG.start_pct > 0 && ch.d0 === 0 && d >= CFG.start_pct && !ch.on) {
    if (t - ch.at >= CFG.min_off_s && t - ch.rs >= c / 2) {
      let owed = part && ch.def < 0 ? ch.def : 0;
      if (want + owed > 0) {
        ch.off = t - S.t0;
        k = 0;
        p = 0;
        ch.k = null;
        ch.def = Math.min(Math.max(owed, -c), c);
        ch.rs = t;
        ls = true;
        mon = Math.max(CFG.min_on_s, Math.min(CFG.start_on_s, c - CFG.min_off_s));
      }
    }
  }
  if (!ls && late && CFG.rise_pct > 0 && ch.k === k && !ch.on && p >= ch.ton && d - ch.d0 >= CFG.rise_pct) {
    // relay rested min_off_s, last late start at least half a cycle ago (relay wear)
    if (t - ch.at >= CFG.min_off_s && t - ch.rs >= c / 2) {
      // energy owed so far: carry + the elapsed share of this cycle - the pulse delivered
      let owed = ch.carry + ((ch.raw - ch.carry) * p) / c - ch.ton;
      if (!part) owed = 0;
      if (want + owed >= CFG.min_on_s / 2) {
        ch.off = t - S.t0; // the cycle of this channel starts now
        k = 0;
        p = 0;
        ch.k = null;
        ch.def = Math.min(Math.max(owed, -c), c);
        ch.rs = t;
        ls = true;
      }
    }
  }
  if (ch.k !== k) {
    ch.k = k;
    ch.d0 = d;
    ch.carry = part ? ch.def : 0;
    ch.raw = want + ch.carry;
    ch.ton = shape(ch.raw, c);
    // late / first start: a pulse of min_on_s (start_on_s) is paid in advance (def < 0)
    ch.mon = mon;
    if (ls && ch.ton < mon) ch.ton = mon;
    ch.def = Math.min(Math.max(ch.raw - ch.ton, -c), c);
  } else if (p < ch.ton - 0.001) {
    ch.d0 = d;
    ch.raw = want + ch.carry;
    let on = shape(ch.raw, c);
    if (on < p) on = p;
    if (on < ch.mon) on = ch.mon;
    if (c - on < CFG.min_off_s - 0.001) on = c;
    ch.ton = on;
    ch.def = Math.min(Math.max(ch.raw - on, -c), c);
  }
  if (!part) ch.def = 0; // 100 % owes nothing; the OFF phase keeps its value
  let ton = ch.ton;
  if (ton >= c - 0.001) return { on: true, need: 3 * CFG.tick_s, set: CFG.hold_s };
  if (p >= ton) return { on: false };
  // a pulse is not started for a short rest (start in mid-pulse, duty raised late)
  if (!ch.on && ton - p < CFG.min_on_s / 2) return { on: false };
  return { on: true, need: ton - p, set: ton - p };
}

// Wanted state: on, need = s the device timer must still cover, set = toggle_after base.
function wantDuty(ch, d, t, late) {
  if (CFG.quantize) return wantQuant(ch, d, t, late);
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

// Fallback duty of a channel: the learned average once there is enough history.
function fallbackDuty(ch) {
  if (!CFG.learn || ch.nh < CFG.learn_min_h) return CFG.fallback_duty_pct;
  let d = ch.avg;
  // a learned mean below 2 % means "heating season off": no fallback pulses at all
  if (d < 2) return 0;
  if (d < CFG.fallback_min_pct) d = CFG.fallback_min_pct;
  if (d > CFG.fallback_max_pct) d = CFG.fallback_max_pct;
  return d;
}

// ------------------------------------------------------------------ BLU sensor --
// BTHome v2 service data (fcd2): info byte, then id + little-endian data objects.
// Returns { t, h, p }, "enc" (encrypted) or null.
function parseBth(s) {
  if (typeof s !== "string" || s.length < 2) return null;
  let info = s.at(0);
  if (info & 1) return "enc";
  if (info >> 5 !== 2) return null;
  let r = {};
  let i = 1;
  while (i < s.length) {
    let id = s.at(i);
    i++;
    let len = BTH_LEN[id];
    if (len === undefined || i + len > s.length) break; // unknown object: stop
    if (id === 0) r.p = s.at(i);
    else if (id === 69) {
      let v = s.at(i) | (s.at(i + 1) << 8);
      if (v >= 32768) v -= 65536;
      r.t = v / 10;
    } else if (id === 46) r.h = s.at(i);
    i += len;
  }
  return r;
}

function onBle(ev, res) {
  if (ev !== BLE.Scanner.SCAN_RESULT || !res || !res.service_data || !res.addr) return;
  let mac = res.addr;
  let known = false;
  for (let i = 0; i < S.chans.length; i++) if (S.chans[i].blu === mac) known = true;
  if (!known) return;
  let r = parseBth(res.service_data["fcd2"]);
  if (r === "enc") {
    if (!S.enc[mac]) {
      S.enc[mac] = true;
      print("FBH " + mac + ": encrypted BTHome packets are not supported");
    }
    return;
  }
  if (r === null || typeof r.t !== "number") return;
  if (r.p !== undefined) {
    if (S.pid[mac] === r.p) return; // repeated advert of the same packet
    S.pid[mac] = r.p;
  }
  S.blu[mac] = { t: r.t, at: now() };
  log("blu " + mac + " " + r.t);
}

function onBleStart(ev, res) {}

function startBle(t) {
  S.bleAt = t;
  if (typeof BLE === "undefined" || !BLE.Scanner) return;
  let bc = Shelly.getComponentConfig("ble");
  if (bc && bc.enable === false) {
    if (!S.bleOff) {
      S.bleOff = true;
      print("FBH Bluetooth is disabled, BLU H&T cannot be heard");
      emitBleOff();
    }
    return;
  }
  S.bleOff = false;
  if (!BLE.Scanner.isRunning()) BLE.Scanner.Start({ duration_ms: BLE.Scanner.INFINITE_SCAN, active: false }, onBleStart);
}

// Local PI duty from BLU temperature and setpoint, -1 = not usable. Anti-windup.
function bluDuty(ch, t) {
  if (typeof ch.blu !== "string" || ch.sp === null) return -1;
  let b = S.blu[ch.blu];
  if (!b || t - b.at > CFG.blu_timeout_s) {
    ch.pi = false;
    return -1;
  }
  let e = ch.sp - b.t;
  if (!ch.pi) {
    ch.pi = true;
    ch.ii = fallbackDuty(ch); // start where the fallback would be
    ch.pit = t;
  }
  let dt = t - ch.pit;
  ch.pit = t;
  if (dt < 0) dt = 0;
  if (dt > 3 * CFG.tick_s) dt = 3 * CFG.tick_s;
  let u = CFG.blu_kp * e + ch.ii;
  if (!((u >= 100 && e > 0) || (u <= 0 && e < 0))) {
    ch.ii += (CFG.blu_kp * e * dt) / CFG.blu_ti_s;
    if (ch.ii < 0) ch.ii = 0;
    if (ch.ii > 100) ch.ii = 100;
    u = CFG.blu_kp * e + ch.ii;
  }
  if (u < 0) u = 0;
  if (u > 100) u = 100;
  return u;
}

// Setpoints (number, 0 = unknown); saved to KVS on change.
function readSetpoints(t) {
  if (!S.hasBlu) return;
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    if (typeof ch.spId !== "number") continue;
    let r = readSrc(ch.spId);
    if (r === null) continue;
    let v = toNum(r.v);
    if (v === 0) {
      // 0 after a live value = unknown: drop the setpoint, also the stored one (a 0 at
      // start keeps the stored setpoint)
      if (ch.spLive) {
        ch.spLive = false;
        ch.sp = null;
        ch.spDirty = true;
      }
    } else if (v >= 5 && v <= 40) {
      ch.spLive = true;
      ch.sp = v;
      if (ch.spSaved === null || Math.abs(v - ch.spSaved) >= 0.1) ch.spDirty = true;
    }
  }
  if (!S.spOk || t - S.spAt < CFG.sp_save_s) return;
  let v = {};
  let dirty = false;
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    if (ch.sp !== null) v[ch.sw] = Math.round(ch.sp * 10) / 10;
    if (ch.spDirty) dirty = true;
  }
  if (!dirty) return;
  for (let i = 0; i < S.chans.length; i++) {
    S.chans[i].spDirty = false;
    S.chans[i].spSaved = S.chans[i].sp;
  }
  S.spAt = t;
  rpc("KVS.Set", { key: SP_KEY, value: JSON.stringify(v) }, null, null);
}

function onSp(res, code) {
  S.spOk = true;
  if (code !== 0 || !res) return;
  let v = res.value;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch (e) {
      v = null;
    }
  }
  if (v === null || typeof v !== "object") return;
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    let x = v[ch.sw];
    if (typeof x === "number" && x >= 5 && x <= 40) {
      ch.spSaved = x;
      if (ch.sp === null) ch.sp = x;
    }
  }
}

function want(ch, t) {
  ch.ld = -1;
  if (!S.fb) ch.pi = false;
  if (S.fb) {
    let bd = bluDuty(ch, t);
    if (bd >= 0) {
      S.anyBlu = true;
      return wantDuty(ch, bd, t);
    }
    if (ch.input !== null && ch.input !== undefined) {
      let ist = Shelly.getComponentStatus("input", ch.input);
      if (ist && typeof ist.state === "boolean") {
        if (ist.state) return { on: true, need: 3 * CFG.tick_s, set: CFG.hold_s };
        return { on: false };
      }
    }
    return wantDuty(ch, fallbackDuty(ch), t);
  }
  let r = readSrc(ch.duty);
  let d = r === null ? NaN : toNum(r.v);
  if (!(d === d)) return wantDuty(ch, fallbackDuty(ch), t); // missing or invalid source
  if (d < 0) d = 0;
  if (d > 100) d = 100;
  if (S.base === "normal") ch.ld = d; // sample for learning
  return wantDuty(ch, d, t, S.base === "normal");
}

// Power check: fault / count changed / overload against the learned steady power.
function setPstate(ch, st) {
  if (ch.pst !== st) {
    ch.pst = st;
    S.pDirty = true;
  }
}

function checkPower(ch, st, t) {
  if (!CFG.power_check || typeof st.apower !== "number") return;
  if (!ch.on || !st.output || t - ch.at < CFG.power_delay_s) return;
  let w = st.apower;
  let lo = ch.pw > 0 ? ch.pw * 0.1 : CFG.power_min_w;
  if (w < lo) {
    if (!ch.fault) {
      ch.fault = true;
      setPstate(ch, "fault");
      print("FBH " + ch.name + ": no load (" + w + " W)");
      emitFault(ch, w);
      savePower();
    }
    return;
  }
  if (ch.fault) {
    ch.fault = false;
    setPstate(ch, "ok");
    emitFaultOk(ch, w);
    savePower();
  }
  if (ch.pw > 0 && w > ch.pw * CFG.power_over_x) {
    if (!ch.ovl) {
      ch.ovl = true;
      setPstate(ch, "overload");
      print("FBH " + ch.name + ": overload (" + w + " W, learned " + ch.pw + " W)");
      emitOverload(ch, w, ch.pw);
      savePower();
    }
    return;
  }
  if (ch.ovl) {
    ch.ovl = false;
    setPstate(ch, "ok");
    emitFaultOk(ch, w);
    savePower();
  }
  if (t - ch.at < CFG.power_learn_s) return; // not steady yet
  if (ch.pw <= 0) {
    ch.pw = w;
    ch.pn = 1;
    S.pDirty = true;
    return;
  }
  let dev = Math.abs(w - ch.pw) / ch.pw;
  if (dev > CFG.power_tol_pct / 100) {
    ch.dn++;
    if (ch.dn >= 6) {
      // steady for a minute at another level: number of actuators changed
      let was = ch.pw;
      ch.pprev = Math.round(was * 100) / 100;
      ch.pw = w;
      ch.pn = 1;
      ch.dn = 0;
      setPstate(ch, "changed");
      print("FBH " + ch.name + ": steady power " + was + " -> " + w + " W");
      emitCount(ch, w, was);
      savePower();
    }
    return;
  }
  ch.dn = 0;
  ch.pw += (w - ch.pw) * 0.05;
  if (ch.pn < 100000) ch.pn++;
  if (Math.abs(w - ch.pw) > 0.02 * ch.pw) S.pDirty = true;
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

// --------------------------------------------------------------------- learning --
// Per channel the duty received in normal mode is integrated over each hour; an hour with
// at least 30 min of normal mode gives one hourly mean, averaged as
// avg += (mean - avg) / min(hours, learn_span_h). One KVS write per such hour.
function saveLearn() {
  let v = {};
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    if (ch.nh > 0) v[ch.sw] = [Math.round(ch.avg * 10) / 10, ch.nh];
  }
  rpc("KVS.Set", { key: LEARN_KEY, value: JSON.stringify(v) }, null, null);
}

function onLearn(res, code) {
  S.lOk = true;
  if (code !== 0 || !res) return;
  let v = res.value;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch (e) {
      v = null;
    }
  }
  if (v === null || typeof v !== "object") return;
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    let e = v[ch.sw];
    if (e && typeof e[0] === "number" && typeof e[1] === "number" && e[1] > 0) {
      ch.avg = e[0];
      ch.nh = Math.floor(e[1]);
    }
  }
  print("FBH learned fallback loaded " + JSON.stringify(v));
}

// Learned steady power per channel (KVS POWER_KEY): written on events and once an hour when
// it changed, so a restart keeps the reference.
function savePower() {
  if (!S.pOk) return;
  let v = {};
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    if (ch.pn > 0) v[ch.sw] = [Math.round(ch.pw * 100) / 100, ch.pn, ch.pst, ch.pprev];
  }
  S.pDirty = false;
  rpc("KVS.Set", { key: POWER_KEY, value: JSON.stringify(v) }, null, null);
}

function onPower(res, code) {
  S.pOk = true;
  if (code !== 0 || !res) return;
  let v = res.value;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch (e) {
      v = null;
    }
  }
  if (v === null || typeof v !== "object") return;
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    let e = v[ch.sw];
    if (e && typeof e[0] === "number" && e[0] > 0) {
      ch.pw = e[0];
      ch.pn = typeof e[1] === "number" ? Math.floor(e[1]) : 1;
      if (typeof e[2] === "string") ch.pst = e[2];
      if (typeof e[3] === "number") ch.pprev = e[3];
    }
  }
}

function learnStep(t) {
  let dt = t - S.lt;
  S.lt = t;
  if (!CFG.learn) return;
  if (dt > 3 * CFG.tick_s) dt = 3 * CFG.tick_s;
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    if (ch.ld >= 0) {
      ch.lsum += ch.ld * dt;
      ch.ldt += dt;
    }
  }
  if (t - S.hAt < 3600) return;
  S.hAt = t;
  if (S.pDirty) savePower();
  let changed = false;
  for (let i = 0; i < S.chans.length; i++) {
    let ch = S.chans[i];
    if (ch.ldt >= 1800) {
      if (ch.nh < 100000) ch.nh++;
      let k = ch.nh < CFG.learn_span_h ? ch.nh : CFG.learn_span_h;
      ch.avg += (ch.lsum / ch.ldt - ch.avg) / k;
      changed = true;
    }
    ch.lsum = 0;
    ch.ldt = 0;
  }
  if (changed && S.lOk) saveLearn();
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
  readSetpoints(t);
  if (S.hasBlu && t - S.bleAt >= 60) startBle(t);
  for (let i = 0; i < S.chans.length; i++) runChannel(S.chans[i], t);
  finishMode();
  learnStep(t);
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
  S.lt = S.t0;
  S.hAt = S.t0;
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
      fault: false,
      ld: -1, // duty sampled this tick for learning, -1 = none
      lsum: 0, // duty x seconds in the current hour
      ldt: 0, // seconds sampled in the current hour
      avg: 0, // learned average duty (%)
      nh: 0, // hourly means learned
      k: null, // PWM cycle index (quantize)
      raw: 0, // energy wanted in this cycle (s)
      carry: 0, // energy carried in from earlier cycles (s)
      def: 0, // raw - delivered, carried to the next cycle (s)
      ton: 0, // planned ON time of this cycle (s)
      dp: S.t0, // uptime of the last duty > 0 (a first-start debt expires after 3 cycles of 0)
      mon: CFG.min_on_s, // shortest pulse of this cycle (min_on_s, start_on_s after a first start)
      d0: 0, // duty (%) this cycle was planned with
      rs: S.t0 - 100000, // uptime of the last late start
      pw: 0, // learned steady power (W), 0 = not yet
      pn: 0, // samples of pw
      pst: "ok", // ok | fault | overload | changed
      pprev: 0, // learned power before the last "changed"
      dn: 0, // consecutive ticks off the learned power
      ovl: false,
      blu: typeof c.blu === "string" && c.blu !== "" ? c.blu : null,
      spId: typeof c.sp === "number" ? c.sp : null,
      sp: null, // last known setpoint (degC)
      spSaved: null, // setpoint stored in KVS
      spDirty: false,
      spLive: false, // sp comes from the live number
      pi: false, // local PI active
      ii: 0, // PI integral part (%)
      pit: 0 // uptime of the last PI step
    };
    if (ch.blu !== null) S.hasBlu = true;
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
  if (CFG.learn) rpc("KVS.Get", { key: LEARN_KEY }, onLearn, null);
  if (CFG.power_check) rpc("KVS.Get", { key: POWER_KEY }, onPower, null);
  if (S.hasBlu) {
    rpc("KVS.Get", { key: SP_KEY }, onSp, null);
    if (typeof BLE !== "undefined" && BLE.Scanner) BLE.Scanner.Subscribe(onBle);
    startBle(S.t0);
  }
  if (CFG.auto_config) autoConfig();
  if (CFG.watchdog_min > 0) rpc("Schedule.List", {}, onSchedules, null);
  Timer.set(CFG.tick_s * 1000, true, tick, null);
  tick();
}

init();
