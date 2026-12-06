// Mocked Shelly device for custom_components/yaac/shelly/fbh_pwm.js: Timer, Shelly.call/getComponentStatus/
// getComponentConfig/emitEvent, switches with toggle_after, inputs, virtual numbers and
// booleans, KVS, schedules, scripts. Time is simulated (event driven, ms resolution).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

export const SCRIPT = readFileSync(fileURLToPath(new URL("../../custom_components/yaac/shelly/fbh_pwm.js", import.meta.url)), "utf8");

const RPC_LATENCY_MS = 40;

export class Device {
  constructor(opts = {}) {
    const n = opts.switches ?? 4;
    this.t = opts.uptimeMs ?? 5000;
    this.unixBase = 1_780_000_000;
    this.switches = [];
    for (let i = 0; i < n; i++) {
      this.switches.push({
        output: false,
        timerAt: null,
        apower: opts.metering === false ? undefined : 0,
        load: opts.load ?? 1.5, // W while on
        cfg: { id: i, initial_state: "restore_last", in_mode: "follow" },
      });
    }
    this.inputs = [];
    for (let i = 0; i < (opts.inputs ?? n); i++) {
      this.inputs.push({ state: false, cfg: { id: i, type: "switch" } });
    }
    this.numbers = {}; // id -> {value, last_update_ts}
    this.booleans = {};
    this.kvs = {};
    this.kvsRev = 0;
    this.kvsWrites = 0; // KVS.Set calls by the script (flash wear), without the power key
    this.kvsPowerWrites = 0;
    this.schedules = opts.schedules ?? [];
    this.scriptCfg = { id: 1, enable: false };
    this.timers = [];
    this.timerSeq = 0;
    this.pending = []; // {at, fn}
    this.calls = []; // log of all RPC calls {t, m, p}
    this.events = []; // emitted events {t, name, data}
    this.log = []; // switch transitions {t, id, on, by}
    this.inflight = 0;
    this.maxInflight = 0;
    this.maxTimers = 0;
    this.prints = [];
    this.running = false;
  }

  now() {
    return this.t / 1000;
  }

  unix() {
    return this.unixBase + Math.floor(this.t / 1000);
  }

  setNumber(id, value) {
    this.numbers[id] = { value, last_update_ts: this.unix() };
  }

  setOutput(id, on, by) {
    const sw = this.switches[id];
    if (sw.output !== on) this.log.push({ t: this.now(), id, on, by });
    sw.output = on;
    sw.apower = sw.apower === undefined ? undefined : on ? sw.load : 0;
  }

  handle(m, p) {
    switch (m) {
      case "Switch.Set": {
        const sw = this.switches[p.id];
        if (!sw) return [null, -103, "no switch"];
        this.setOutput(p.id, p.on, "rpc");
        sw.timerAt = p.toggle_after ? this.t + p.toggle_after * 1000 : null;
        return [{ was_on: !p.on }, 0, ""];
      }
      case "Switch.SetConfig":
        Object.assign(this.switches[p.id].cfg, p.config);
        return [{ restart_required: false }, 0, ""];
      case "Boolean.Set":
        this.booleans[p.id] = p.value;
        return [null, 0, ""];
      case "KVS.GetMany": {
        const re = new RegExp("^" + p.match.replace(/\*/g, ".*") + "$");
        const items = Object.keys(this.kvs)
          .filter((k) => re.test(k))
          .map((k) => ({ key: k, etag: this.kvs[k].etag, value: this.kvs[k].value }));
        return [{ items, offset: 0, total: items.length }, 0, ""];
      }
      case "KVS.Get":
        if (!(p.key in this.kvs)) return [null, -105, "Argument 'key', value '" + p.key + "' not found!"];
        return [{ etag: this.kvs[p.key].etag, value: this.kvs[p.key].value }, 0, ""];
      case "KVS.Set":
        this.kvsSet(p.key, p.value);
        if (p.key === "yaac_fbh_power") this.kvsPowerWrites++;
        else this.kvsWrites++;
        return [{ etag: this.kvs[p.key].etag, rev: this.kvsRev }, 0, ""];
      case "Schedule.List":
        return [{ jobs: this.schedules, rev: 1 }, 0, ""];
      case "Schedule.Create":
        this.schedules.push({ id: this.schedules.length + 1, ...p });
        return [{ id: this.schedules.length, rev: 2 }, 0, ""];
      case "Script.SetConfig":
        Object.assign(this.scriptCfg, p.config);
        return [{ restart_required: false }, 0, ""];
      default:
        return [null, -114, "method not found"];
    }
  }

  kvsSet(key, value) {
    this.kvsRev++;
    this.kvs[key] = { value, etag: "e" + this.kvsRev };
  }

  globals() {
    const dev = this;
    const comp = (type, id) => {
      if (typeof type === "string" && type.includes(":")) {
        const [a, b] = type.split(":");
        type = a;
        id = Number(b);
      }
      return [type, id];
    };
    return {
      print: (...a) => dev.prints.push(a.join(" ")),
      Timer: {
        set(period, repeat, cb, ud) {
          const h = ++dev.timerSeq;
          dev.timers.push({ h, at: dev.t + period, period, repeat, cb, ud });
          dev.maxTimers = Math.max(dev.maxTimers, dev.timers.length);
          return h;
        },
        clear(h) {
          const i = dev.timers.findIndex((x) => x.h === h);
          if (i < 0) return false;
          dev.timers.splice(i, 1);
          return true;
        },
      },
      BLE: {
        Scanner: {
          SCAN_RESULT: 1,
          INFINITE_SCAN: -1,
          Subscribe: (cb) => {
            dev.bleCb = cb;
          },
          Start: () => {
            dev.bleRunning = true;
            return true;
          },
          isRunning: () => dev.bleRunning,
        },
      },
      Shelly: {
        getUptimeMs: () => dev.t,
        getCurrentScriptId: () => 1,
        emitEvent: (name, data) => dev.events.push({ t: dev.now(), name, data: JSON.parse(JSON.stringify(data)) }),
        call(m, p, cb, ud) {
          p = JSON.parse(JSON.stringify(p));
          dev.calls.push({ t: dev.now(), m, p });
          dev.inflight++;
          dev.maxInflight = Math.max(dev.maxInflight, dev.inflight);
          dev.pending.push({
            at: dev.t + RPC_LATENCY_MS,
            fn() {
              const [res, code, msg] = dev.handle(m, p);
              dev.inflight--;
              if (cb) cb(res, code, msg, ud);
            },
          });
        },
        getComponentStatus(type, id) {
          [type, id] = comp(type, id);
          if (type === "switch") {
            const s = dev.switches[id];
            if (!s) return null;
            const st = { id, output: s.output, source: "x" };
            if (s.apower !== undefined) st.apower = s.apower;
            return st;
          }
          if (type === "input") return dev.inputs[id] ? { id, state: dev.inputs[id].state } : null;
          if (type === "number") return dev.numbers[id] ? { ...dev.numbers[id] } : null;
          if (type === "boolean") return id in dev.booleans ? { value: dev.booleans[id] } : null;
          return null;
        },
        getComponentConfig(type, id) {
          [type, id] = comp(type, id);
          if (type === "switch") return dev.switches[id] ? { ...dev.switches[id].cfg } : null;
          if (type === "input") return dev.inputs[id] ? { ...dev.inputs[id].cfg } : null;
          if (type === "script") return { ...dev.scriptCfg };
          if (type === "ble") return dev.bleCfg ? { ...dev.bleCfg } : null;
          return null;
        },
      },
    };
  }

  // Load and start the script; cfg overrides parts of CFG before init().
  start(cfg = {}, code = SCRIPT) {
    const body = code.replace(/\ninit\(\);\s*$/, "\n");
    if (body === code) throw new Error("script must end with init();");
    this.ctx = vm.createContext(this.globals());
    // mJS: String.at(i) returns the byte value
    vm.runInContext("String.prototype.at = function (i) { return this.charCodeAt(i); };", this.ctx);
    vm.runInContext(body, this.ctx, { filename: "fbh_pwm.js" });
    this.ctx.__cfg = JSON.parse(JSON.stringify(cfg));
    vm.runInContext("Object.assign(CFG, __cfg); init();", this.ctx);
    this.running = true;
    this.settle();
  }

  // BLE advertisement of a BLU H&T (BTHome v2, unencrypted) seen by the scanner.
  advert(mac, tempC, opts = {}) {
    const raw = Math.round(tempC * 10) & 0xffff;
    this.pidSeq = ((this.pidSeq ?? 0) + 1) & 0xff; // a new packet id per advert unless opts.pid
    const bytes = [opts.info ?? 0x44, 0x00, opts.pid ?? this.pidSeq, 0x01, 0x64];
    if (opts.unknown) bytes.push(0x50, 0x01);
    bytes.push(0x45, raw & 0xff, raw >> 8, 0x2e, 50);
    const data = String.fromCharCode(...bytes);
    if (this.bleCb) this.bleCb(1, { addr: mac, rssi: -60, service_data: { fcd2: data } });
  }

  // Script stops (crash, Script.Stop): timers and pending callbacks are gone.
  stop() {
    this.timers = [];
    this.pending = [];
    this.inflight = 0;
    this.running = false;
  }

  settle() {
    // deliver RPC results that are due now
    for (;;) {
      this.pending.sort((a, b) => a.at - b.at);
      if (!this.pending.length || this.pending[0].at > this.t) return;
      this.pending.shift().fn();
    }
  }

  nextEvent() {
    let at = Infinity;
    for (const x of this.timers) at = Math.min(at, x.at);
    for (const x of this.pending) at = Math.min(at, x.at);
    for (const s of this.switches) if (s.timerAt !== null) at = Math.min(at, s.timerAt);
    return at;
  }

  advance(seconds) {
    const end = this.t + seconds * 1000;
    for (;;) {
      const at = this.nextEvent();
      if (at > end) break;
      this.t = at;
      this.switches.forEach((s, id) => {
        if (s.timerAt !== null && s.timerAt <= this.t) {
          s.timerAt = null;
          this.setOutput(id, !s.output, "toggle_after");
        }
      });
      this.settle();
      for (const x of [...this.timers]) {
        if (x.at <= this.t) {
          if (x.repeat) x.at += x.period;
          else this.timers.splice(this.timers.indexOf(x), 1);
          x.cb(x.ud);
          this.settle();
        }
      }
    }
    this.t = end;
    this.settle();
  }

  // Run for `seconds`, calling fn every `every` seconds (e.g. a heartbeat).
  run(seconds, every, fn) {
    let left = seconds;
    while (left > 0) {
      const step = Math.min(every, left);
      this.advance(step);
      left -= step;
      fn(this);
    }
  }

  // ON seconds of a switch within [from, to] (simulated time, s) from the transition log.
  onTime(id, from, to) {
    let on = false;
    let since = from;
    let total = 0;
    const evs = this.log.filter((e) => e.id === id);
    for (const e of evs) {
      if (e.t <= from) {
        on = e.on;
        continue;
      }
      if (e.t >= to) break;
      if (on && !e.on) total += e.t - since;
      if (!on && e.on) since = e.t;
      on = e.on;
    }
    if (on) total += to - Math.max(since, from);
    return total;
  }

  setCalls(id) {
    return this.calls.filter((c) => c.m === "Switch.Set" && c.p.id === id);
  }
}

// Device with four virtual duty numbers 200..203 and heartbeat 204 like the default CFG.
export function defaultDevice(opts = {}) {
  const d = new Device(opts);
  for (let i = 0; i < 4; i++) d.setNumber(200 + i, opts.duty ?? 0);
  d.setNumber(204, 0);
  d.booleans[205] = false;
  return d;
}

export function beat(d) {
  d.setNumber(204, d.unix());
}
