# Shelly script: floor heating PWM with fallback

[Deutsch](README.de.md)

`fbh_pwm.js` runs on a Shelly relay in the floor heating (FBH) manifold cabinet and drives
the thermal actuators of up to as many heating circuits as the device has switches.
Home Assistant / YAAC computes a duty (0–100 %) per room, e.g. with a PID controller, and
writes it to the Shelly. The script does the PWM on the device. When Home Assistant is
gone, the device keeps heating on its own.

The script ships with YAAC: `custom_components/yaac/shelly/fbh_pwm.js` (version constant
`FBH_VERSION`). YAAC installs it with the action `yaac.shelly_provision` and restores it on a
new device with `yaac.shelly_replace` (see [Setup with YAAC](#setup-with-yaac-recommended) and
[Replace a device](#replace-a-device)). Standard hardware: one Shelly 1PM Gen4 per room next to
the manifold (one channel, input SW1 = wired room thermostat for the fallback); a Pro 4PM
serves up to four rooms.

Status: tested against a mocked device (`shelly/test/`, `tests/engine/test_shelly_fbh.py`,
`tests/integration/test_shelly_provision.py`), **not yet on a real device**. See
[Check on a real device](#check-on-a-real-device) before relying on it.

## How it works

- **Normal mode:** a heartbeat (a virtual number that Home Assistant changes every minute)
  is fresh. Each channel follows its duty: cycle `cycle_s` (1200 s), ON for duty × cycle at
  the start of its phase. ON and OFF last at least `min_on_s` / `min_off_s` (180 s). With
  `quantize` (default, the same algorithm as the YAAC `PWM` block) nothing is cut: the energy
  a cycle cannot deliver (a pulse below `min_on_s`, a pause below `min_off_s`) is carried to
  the next cycles, so 5 % gives a 180 s pulse every third cycle and 95 % full cycles with a
  longer pause now and then; the mean duty is right and there is no dead zone. Duty 0 =
  OFF, 100 = ON (no switching at all) and both drop the carried energy. It is kept in the
  script's RAM only (a script restart loses at most one `min_on_s` of energy). With
  `quantize: false` (old behaviour) duty < 5 % = OFF, > 95 % = ON and shorter pulses are
  raised to `min_on_s`. A pulse is not started for a short rest of the window (e.g. right
  after a start in mid-cycle).
- **Late start:** a duty that rises while the relay is off would wait for the next cycle (up
  to `cycle_s`). With `rise_pct` (10) a rise of that many % points over the duty the cycle was
  planned with restarts the channel's cycle at once, if the pulse of the cycle is over (or
  was 0), the relay rested `min_off_s` and the last late start is at least `cycle_s` / 2 ago.
  The energy owed so far (carry + elapsed share of the cycle - delivered) is carried, so the
  mean duty is kept; a plan of at least `min_on_s` / 2 but below `min_on_s` pays a `min_on_s`
  pulse in advance. Not in fallback or after a boot; `toggle_after` stays on every ON. 0 = off.
- **First start:** a slow ramp from 0 (e.g. 0 to 5 % over 30 min) would plan no pulse for
  hours. With `start_pct` (2) the first duty >= `start_pct` after 0 starts a cycle at once with
  a pulse of `start_on_s` (300), paid in advance (repaid by later cycles; same locks as the late
  start). The debt survives a duty of 0 and expires after 3 cycles of duty 0 with the relay
  off. Not in fallback or after a boot. 0 = off.
- **Staggered phases:** channel *i* starts its cycle at *i* × cycle / channels (+ *i* ticks),
  so the relays do not click and draw inrush current at the same moment.
- **Fail-safe ON:** every ON is sent as `Switch.Set` with `toggle_after` = the planned ON
  time + `margin_s` (30 s). Continuous ON (full duty, thermostat) uses `hold_s` (600 s) and is
  refreshed before it runs out. If the script stops, crashes or is deleted, the output
  switches off by itself; with normally closed actuators the valve closes (risk: too cold,
  never too warm).
- **Fallback:** the heartbeat is older than `hb_timeout_s` (600 s), or none has come since
  the script started and `boot_grace_s` (300 s) is over. Per channel:
  - with a **BLU H&T** (`blu` = MAC, Shelly BLU H&T, BTHome v2 over BLE, unencrypted) whose
    temperature is fresher than `blu_timeout_s` (3600 s; a BLU H&T may advertise only every ~30 min) and a known setpoint: a local PI
    controller (`blu_kp` 30 %/K, `blu_ti_s` 7200 s, integral part clamped to 0-100 % and frozen
    while the output saturates) sets the duty, which then runs through the normal PWM. The
    setpoint is the virtual number `FBH setpoint n` (degC, 0 = unknown) that YAAC writes in
    normal mode; the script keeps the last one in the KVS key `yaac_fbh_sp` (written on a
    change of at least 0.1 K, at most every `sp_save_s` = 900 s). Mode `fallback_blu`. The sensor
    needs no pairing: the script listens to its advertisements (needs Bluetooth enabled on the
    Shelly: provisioning enables it; if it is off the script logs once and emits `fbh_ble_off`, and
    `yaac.shelly_check` reports `ble_off` as a repair issue). Encrypted BTHome packets are ignored
    (one log line); repeated packet ids are skipped. A setpoint of 0 written by YAAC after a
    valid one clears it (also the stored one). Else, per channel:
  - with `input` set: the channel follows that input. A wired room thermostat switches the
    Shelly input (`SW1`…`SW4`); the thermostat's own hysteresis regulates. ON still carries
    `toggle_after` (refreshed); min on/off times still apply.
  - without `input`: PWM with the **learned fallback duty** (see below); until enough is
    learned the fixed `fallback_duty_pct` (35 %).
  - a fresh heartbeat returns to normal mode at the next tick (10 s).
- **Start:** outputs are assumed off (set `initial_state` off). Until the first heartbeat
  (at most `boot_grace_s`) the channels run the stored duties (the duty numbers are
  persisted); then fallback. The heartbeat value found at start does not count as a beat.
  An output that is on when the script starts is re-armed with `toggle_after` or switched
  off at once.
- **Learned fallback duty:** in normal mode the script averages the duty it receives per
  channel: one mean per hour (an hour counts when it had at least 30 min of normal mode),
  folded into a moving average over `learn_span_h` (72 h, about three days:
  `avg += (mean - avg) / min(hours, 72)`). After `learn_min_h` (12) such hours the fallback
  runs this average, clamped to `fallback_min_pct` … `fallback_max_pct` (15 … 60 %); a mean below 2 % (heating off)
  gives fallback duty 0; a room
  that needed 25 % over the last days keeps about 25 % instead of a fixed 35 %. Boot and
  fallback hours are not learned. The averages are stored once per learned hour in the KVS
  key `yaac_fbh_learn` (`{"<switch id>": [average %, hours]}`, ~24 small flash writes a day)
  and survive a restart or reboot (at most the current hour is lost). No time-of-day
  profile: it would not fit the KVS value and memory budget. `learn: false` keeps the fixed
  duty; `fallback_min_pct` = `fallback_max_pct` pins it.
- **Mode for Home Assistant:** virtual boolean `mode_bool` (true = fallback) and event
  `fbh_mode` (`mode`: `boot` / `normal` / `fallback` / `fallback_blu`, `reason`); the boolean is
  true in both fallback modes.
- **Actuator check:** on devices with power metering (Pro 4PM, 2PM, 1PM) the script learns the
  steady power of every channel (moving average of `apower` once the output has been ON for
  `power_learn_s`, 300 s; kept in the KVS key `yaac_fbh_power`). An output that has been ON
  for `power_delay_s` (120 s) raises `fbh_actuator_fault` once when `apower` is below
  `power_min_w` (0.5 W) as long as nothing is learned, afterwards below 10 % of the learned
  value (open wire, dead actuator, blown fuse); `fbh_actuator_overload` above `power_over_x`
  (3) times it (short circuit, wrong actuator); `fbh_actuator_ok` when it is normal again.
  A steady power more than `power_tol_pct` (30 %) off the learned one for a minute means the
  number of actuators changed: `fbh_actuator_count_changed` once (`learned` = old, `apower` =
  new watts), the new level becomes the reference. Events carry `channel`, `switch`,
  `apower`. `yaac.shelly_check` returns the learned power and state per channel (`power`); a
  fault or overload creates the repair issue "actuator problem" (EN/DE); a changed number is
  information only. Devices without metering (Pro 3) skip the check.
- **Outside changes:** if someone switches an output in the app, the script takes it over
  at the next tick (ON gets `toggle_after`, then the normal plan; OFF waits `min_off_s`).
- **Limits:** one 10 s timer, no subscriptions, one RPC call in flight (queued; a queued
  `Switch.Set` for the same switch is replaced). All logic in one script, ~17 KB of source.

## Devices

Any Gen2 Pro, Gen3 or Gen4 Shelly with switches, scripting and virtual components:

| Device | Channels | Notes |
| --- | --- | --- |
| Pro 4PM | 4 | 230 V actuators, common L, power metering per channel, inputs SW1–SW4 |
| Pro 3 | 3 | potential-free contacts (24 V actuators or own supply), no metering |
| Pro 2 / Pro 2PM | 2 | Pro 2PM must be in **switch** profile, not cover |
| 2PM Gen3 / Gen4 | 2 | flush-mount; **switch** profile; inputs SW1/SW2 |
| 1PM Gen3 / Gen4 | 1 | one circuit |

Virtual components are documented for Gen2 Pro and Gen3 (Gen4 has them too in current
firmware). Without them, use KVS keys as sources (see [Configuration](#configuration)).

## Wiring

- Actuators (NC, normally closed) on the switch outputs `O1`… (Pro 4PM: common L at the
  device, N of the actuators to the N bar). Two actuators of one room on one channel are fine.
- Fallback thermostats: the switched output of a room thermostat (230 V on the Pro 4PM, as
  any switch on `SW` inputs; check the device's input voltage) to the input you map to the
  channel, usually the same number (`SW1` → channel 1). The script sets the matching switch's
  input mode to **detached** (`in_mode: detached`), so the input no longer switches the output
  directly; it only feeds the fallback. The input must be of type **switch** (not button).
- Set the thermostats to a reasonable setpoint (e.g. 21 °C); in normal mode they are ignored.

## Setup with YAAC (recommended)

1. Wire the Shelly, connect it to the WLAN (Shelly app or its access point) and pin a tested
   firmware. Authentication may stay on.
2. Add it to the Home Assistant **Shelly** integration (with its password if one is set).
3. Developer tools → Actions → **YAAC: Shelly: install floor heating script**
   (`yaac.shelly_provision`):

   ```yaml
   action: yaac.shelly_provision
   data:
     role: Bath              # name of the role, usually the room
     device_id: 0123abcd...  # the Shelly (device picker)
     # Pro 4PM: one room per output, thermostat input per room (null = none)
     # rooms: [Bath, Kitchen, Bedroom, Hall]
     # inputs: [0, 1, null, null]
     # cycle_s: 1200, min_on_s: 180, min_off_s: 180, fallback_duty_pct: 35,
     # fallback_min_pct: 15, fallback_max_pct: 60, learn_min_h: 12,
     # hb_timeout_s: 600, boot_grace_s: 300, watchdog_min: 5
   ```

   The response lists what changed. YAAC creates the virtual components (duty per room from
   `number:200`, then the heartbeat and the fallback boolean), sets `initial_state: off` and
   detached thermostat inputs, uploads the script with the role's `CFG`, enables and starts
   it and adds the watchdog schedule. Running it again changes nothing; after a YAAC update
   with a new script version (`FBH_VERSION`) it uploads the new script.
4. Reload the Shelly integration entry if the new number entities do not show up, then wire
   the plan (see [Home Assistant and YAAC](#home-assistant-and-yaac)).

YAAC stores the role (outputs, room names, inputs, timings, device, script version; no
password) in `.storage/yaac.shelly_devices` and in the diagnostics. It checks every Shelly
2 minutes after the start and then every 12 hours; a stopped or outdated script raises a
repair issue. `yaac.shelly_check` checks on demand, `yaac.shelly_export` writes a device
list for the documentation (`config/yaac_shelly/devices.md` and `devices.json`).

YAAC also watches the "FBH fallback" boolean of every device that is in the Shelly integration
(entity of the virtual boolean, `binary_sensor`). When it stays `on` (heartbeat missing, the
room follows its thermostat input) or `unavailable` for more than 5 minutes, YAAC raises the
repair issue "fallback mode" or "not reachable" and writes an entry (kind `shelly`) to the
event log; the issue goes when the Shelly is back in normal mode. The 5 minutes cover a restart
of Home Assistant or YAAC. Devices that are not in the Shelly integration are not watched.

The check also reads the learned fallback duties (`fallback` in the response, per channel:
`average`, `hours`, `learned`, `fallback_duty` = what the script would run now, `thermostat`)
and keeps the last result in the store; the export shows it in the column *Fallback duty*
(e.g. `27.4 % learned (27.4 % avg, 40 h)` or `35 % fixed (learning 4 h)`). A new device after
a replace starts learning from zero.

## Replace a device

For a defective Shelly (or a 1PM swapped for a newer one); nothing has to be noted down:

1. Wire the new Shelly like the old one and connect it to the WLAN.
2. Add it to the Home Assistant Shelly integration (with its password if one is set).
3. Developer tools → Actions → **YAAC: Shelly: replace device** (`yaac.shelly_replace`):
   `role` = the role of the old device (e.g. `Bath`), `device_id` = the new Shelly.
4. Check the response: `uploaded: true`, `entities` lists the moved entity ids. Or run
   `yaac.shelly_check` – `problems` must be empty.
5. Delete the old device in Settings → Devices → Shelly.

YAAC uploads the script with the stored role, recreates the virtual components and
settings, and gives the new device's duty, heartbeat and fallback entities the entity ids of
the old ones, so the plans keep working without a change. Old entities that are still
there are removed. The role's history keeps the old and new MAC.

## Setup by hand

Without YAAC (or to see what the action does):

```sh
python shelly/upload_fbh.py 192.168.1.50 --role Bath                       # 1PM, input SW1
python shelly/upload_fbh.py 192.168.1.50 --role Manifold \
    --rooms Bath Kitchen Bed Hall --inputs 0 1 - -                          # Pro 4PM
python shelly/upload_fbh.py 192.168.1.50 --role Bath --check
```

The tool (standard library only, `--password` for digest authentication, timings as
`--cycle-s 900` etc.) runs the same code as the YAAC action
(`custom_components/yaac/engine/shelly_fbh.py`) but stores no role.

## Setup details

### 1. Virtual components

Default layout for 4 channels (ids 200–209):

| Component | Name | Config | Written by |
| --- | --- | --- | --- |
| `number:200`…`203` | FBH duty 1…4 | 0–100, `persisted: true`, view field, unit % | Home Assistant (duty) |
| `number:204` | FBH heartbeat | `persisted: false`, view field | Home Assistant, every 60 s |
| `boolean:205` | FBH fallback | view label | script (true = fallback) |
| `number:206`…`209` | FBH setpoint 1…4 | 0–40 degC, `persisted: true`, step 0.1 | Home Assistant (effective setpoint) |

`yaac.shelly_provision` and `upload_fbh.py` create them. By hand:

```sh
SHELLY=192.168.1.50
for i in 0 1 2 3; do
curl -s -X POST http://$SHELLY/rpc -d '{"id":1,"method":"Virtual.Add","params":{"type":"number","id":'$((200+i))',
 "config":{"name":"FBH duty '$((i+1))'","min":0,"max":100,"persisted":true,"default_value":0,
 "meta":{"ui":{"view":"field","unit":"%","step":1}}}}}'
done
curl -s -X POST http://$SHELLY/rpc -d '{"id":1,"method":"Virtual.Add","params":{"type":"number","id":204,
 "config":{"name":"FBH heartbeat","min":0,"max":4294967295,"persisted":false,"default_value":0,
 "meta":{"ui":{"view":"field","step":0.001}}}}}'
curl -s -X POST http://$SHELLY/rpc -d '{"id":1,"method":"Virtual.Add","params":{"type":"boolean","id":205,
 "config":{"name":"FBH fallback","meta":{"ui":{"view":"label"}}}}}'
```

The setpoint numbers (ids `202+n`…, after the fallback boolean) were added in script 1.3.0. A device holds at most 10 virtual components (firmware 2.2 counts a device-wide budget).

### 2. Configuration

YAAC and `upload_fbh.py` write the `CFG` block at the top of `fbh_pwm.js` from the role; by hand edit it:

```js
channels: [
  { sw: 0, duty: 200, input: 0, name: "Bath", sp: 206, blu: "aa:bb:cc:dd:ee:01" }, // BLU PI, else SW1
  { sw: 1, duty: 201, input: 1, name: "Kitchen" },
  { sw: 2, duty: 202, input: null, name: "Bedroom" }, // learned duty in fallback
  { sw: 3, duty: "kvs:fbh_duty_3", input: null, name: "Hall" } // duty from KVS
],
heartbeat: 204,   // or "kvs:fbh_hb"
mode_bool: 205,   // or null
```

Keep the script ASCII (no umlauts in names; the upload splits it by bytes).

| Key | Default | Meaning |
| --- | --- | --- |
| `cycle_s` | 1200 | PWM period (thermal actuators need 2–4 min to open; 15–30 min cycles) |
| `min_on_s` / `min_off_s` | 180 / 180 | shortest pulse / pause (thermal actuators need 1.5 min dead time and 2–4 min to open) |
| `quantize` | true | carry energy below the minimum times to the next cycles (false = old: raise to `min_on_s`) |
| `rise_pct` | 10 | normal mode, `quantize`: a duty that rose by this many % points since the cycle was planned starts a new cycle at once when the relay is off (rested `min_off_s`, at most one per `cycle_s` / 2); 0 = wait for the next cycle |
| `start_pct` | 2 | normal mode, `quantize`: first duty >= this after 0 starts a cycle at once with a prepaid pulse of `start_on_s`; 0 = off |
| `start_on_s` | 300 | length of that first pulse (clamped to `min_on_s` .. `cycle_s` - `min_off_s`), repaid by later cycles |
| `duty_off_pct` / `duty_full_pct` | 5 / 95 | `quantize` false only: below = off, above = on, no switching |
| `hb_timeout_s` | 600 | heartbeat age that starts the fallback |
| `boot_grace_s` | 300 | after a start: stored duties until the first heartbeat |
| `fallback_duty_pct` | 35 | duty of channels without input in fallback until enough is learned |
| `blu_timeout_s` | 3600 | age of a BLU temperature after which it is not used |
| `blu_kp` / `blu_ti_s` | 30 / 7200 | local PI (BLU fallback): gain in % per K / integral time (s) |
| `sp_save_s` | 900 | setpoint saved to the KVS at most this often |
| `learn` | true | learn the fallback duty from the duties received in normal mode |
| `learn_min_h` | 12 | learned hours before the learned duty is used |
| `learn_span_h` | 72 | span of the moving average (hours) |
| `fallback_min_pct` / `fallback_max_pct` | 15 / 60 | clamp of the learned fallback duty |
| `tick_s` | 10 | timer interval |
| `margin_s` / `hold_s` | 30 / 600 | `toggle_after` margin / steady-ON hold |
| `kvs_match` | `fbh_*` | KVS keys read per tick when a source is `kvs:` (must match) |
| `power_check`, `power_min_w`, `power_delay_s` | true, 0.5, 120 | actuator check; `power_min_w` only until the power is learned |
| `power_learn_s`, `power_tol_pct`, `power_over_x` | 300, 30, 3 | steady after (s) / count changed beyond (%) / overload at (x learned) |
| `auto_config` | true | `initial_state: off` on used switches, detached mapped inputs, script enabled |
| `watchdog_min` | 5 | installs a schedule `Script.Start` every N min (0 = none) |

A missing or invalid duty source counts as the fallback duty (learned or `fallback_duty_pct`). KVS sources (`kvs:<key>`,
no dots in the key) are read with one `KVS.GetMany` per tick; KVS values can be numbers
or numeric strings. Home Assistant can write them with a `rest_command` calling
`/rpc/KVS.Set?key=fbh_duty_3&value=40`.

### 3. Upload by hand

`python shelly/upload_fbh.py HOST --role NAME …` (see above) or with curl
(`--digest -u admin:PASSWORD`): `Script.Create` (`{"name":"yaac_fbh_pwm"}`),
`Script.PutCode` (`{"id":1,"code":"…","append":false}`, then chunks of ≤ 1 KB with
`"append":true`), `Script.SetConfig` (`{"id":1,"config":{"enable":true}}`), `Script.Start`
(`{"id":1}`). The web UI (Scripts → Create script → paste → Save → Start, "Run on startup")
works too.

### 4. Watchdog

With `watchdog_min` > 0 the script installs once a schedule that calls `Script.Start` for
itself every 5 minutes (`timespec` `0 */5 * * * *`). A running script is not affected; a
stopped one (crash, out of memory) is started again. Check with `Schedule.List`. To install
it by hand:

```sh
curl -s -X POST http://$SHELLY/rpc -d '{"id":1,"method":"Schedule.Create","params":{"enable":true,
 "timespec":"0 */5 * * * *","calls":[{"method":"Script.Start","params":{"id":1}}]}}'
```

A script that crashes the whole device is disabled by the firmware at the next boot; the
schedule then cannot help, the outputs stay off (valves closed).

Also: `initial_state: off` on every used switch (set by `auto_config`), automatic firmware
updates off, pin a tested firmware.

## Home Assistant and YAAC

The Home Assistant Shelly integration (local, no cloud) shows the virtual components:

| On the Shelly | In Home Assistant (example names) |
| --- | --- |
| `number:200`…`203` | `number.fbh_manifold_fbh_duty_1` … |
| `number:204` | `number.fbh_manifold_fbh_heartbeat` |
| `boolean:205` (label) | `binary_sensor.fbh_manifold_fbh_fallback` |
| `Shelly.emitEvent` | event entity of the script with types `fbh_mode`, `fbh_actuator_fault`, `fbh_actuator_ok`, `fbh_actuator_count_changed`, `fbh_actuator_overload`, `fbh_ble_off` |
| script | `switch.fbh_manifold_script_yaac_fbh_pwm` (disabled by default) |

Suggested YAAC plan per room:

```
IN_REAL room temperature ─┐
IN_REAL setpoint ─────────┴─ PID (OUT_MIN 0, OUT_MAX 100, cycle_s 60, TI ~ 3600) ─ OUT_REAL number.…_fbh_duty_1
                                                                                     (deadband 1)
CLOCK (step_s 60) HOUR ─ OUT_REAL number.…_fbh_heartbeat
```

- One `CLOCK` → `OUT_REAL` heartbeat per Shelly. `HOUR` changes every minute, so the output
  writes every minute; any change counts as a beat. When YAAC, the plan or Home Assistant
  stops, the beats stop and the Shelly falls back after 10 minutes.
- The duty is a plain number; the PWM, the minimum times and the staggering are on the
  device, so the PID's `cycle_s` can be long (60 s) and `OUT_REAL` `deadband` 1 % keeps
  writes rare.
- Dev plans write only to `*.yaac_test_*` entities: test with test helpers first.

Alarm when the fallback starts (Home Assistant automation):

```yaml
triggers:
  - trigger: state
    entity_id: binary_sensor.fbh_manifold_fbh_fallback
    to: "on"
    for: "00:01:00"
actions:
  - action: notify.notify
    data:
      message: "Floor heating: Shelly runs on its own (no heartbeat from Home Assistant)."
```

`binary_sensor … unavailable` (Shelly offline) deserves an alarm too. For the actuator check
trigger on the event entity with `event_type` `fbh_actuator_fault`. In YAAC: `IN_BOOL` on
the binary sensor → `OUT_DATA` `notify.…` or the `ASK` block.

## Tests

```sh
node --test shelly/test/fbh_pwm.test.mjs
```

`test/harness.mjs` loads the script into a Node VM with a mocked Shelly (timers, RPC with
latency, switches with `toggle_after`, inputs, virtual numbers and booleans, KVS,
schedules, simulated uptime). The tests cover duty 0/50/100 %, minimum on/off times, the
5 %/95 % limits (`quantize` false), the quantizer (small and large duties keep their mean), power learning and actuator events, staggering, `toggle_after` on every ON and the valve closing after the
script stops, heartbeat loss with input following and fixed duty, the learned fallback
duty (hourly means, warm-up, clamp, moving average, KVS writes, restart), recovery, start
without heartbeat, KVS sources, the actuator check, outside changes, auto config and the watchdog
schedule, one RPC in flight and one timer, and the mJS language subset (no arrow functions,
`const`, template strings, classes, array helpers; functions defined before use; ASCII).
CI runs them in the frontend job.

## Check on a real device

Not verified yet; please check on a bench device before a customer install:

1. The script parses and runs on the target firmware (`Script.GetStatus`: `running`,
   no `errors`, `mem_free`). Pin the firmware.
2. `Switch.Set` with `toggle_after` on an output that is already on restarts the timer
   with the new duration (status `timer_duration`), and `on:false` clears it.
3. `Shelly.getComponentStatus("number", 204)` has `last_update_ts`, and it changes when
   Home Assistant writes the same value again (the script also accepts a changed value).
4. The schedule calling `Script.Start` for a running script does no harm; after
   `Script.Stop` it starts the script within 5 minutes.
5. `apower` of a 1–2 W actuator reads clearly above 0.5 W (Pro 4PM metering at low load);
   adjust `power_min_w` / `power_delay_s`.
6. Fallback inputs: in detached mode the input state follows the thermostat contact;
   thermostat with 230 V output on `SW` inputs of the Pro 4PM.
7. `KVS.GetMany` answer shape (`items` as list or object; both are handled).
8. Home Assistant creates the event entity for `fbh_mode` and shows `boolean:205` as a
   binary sensor; the HA number entity accepts the heartbeat values (step 0.001).
9. What a running `toggle_after` does across a reboot (with `initial_state: off` the output
   starts off anyway).
10. Relay noise and cycles: ~3 switchings per hour per channel at 1200 s.
11. Provisioning on a 1PM Gen4 (`yaac.shelly_provision` with authentication on): digest
    login, `Shelly.GetComponents` paging, `Virtual.Add` ids 200–202, `Input.SetConfig`
    type switch, `Switch.SetConfig` `in_mode: detached`, the KVS string `yaac_fbh_meta`,
    a second run changes nothing, a stopped script is started.
12. `yaac.shelly_replace` on a second 1PM: the new device's entities get the old entity ids
    (unique ids `<mac>-number:200-…`), the plan writes on without a change.
13. `KVS.Set` / `KVS.Get` of the string `yaac_fbh_learn` from the script, and its value
    after a power cycle (flash); `try`/`catch` around `JSON.parse` on the firmware.
