# Energy planner core

Shared building blocks for the planner blocks (THERMAL_PLAN, EV_PLAN, battery planning). All
of it is pure Python in `custom_components/yaac/engine/` and must not import Home Assistant.
Units: W, kWh, ct/kWh, epoch seconds. Grid power + = import, battery + = charging.

## Data on the wires

**Compact series**: `{"t0": epoch s, "step": s, "v": [value | null, ...]}`. Slot `i` covers
`[t0 + i·step, t0 + (i+1)·step)`. `null` = unknown.

| Source | Content |
|---|---|
| `PRICES.SERIES` | ct/kWh import, all-in, the step of the source (15 or 60 min), today and tomorrow when published |
| `FORECAST.SERIES` | the forecast hours (step 3600, `t0` = start of the current hour). The planner expects W (PV power, house load): use a forecast in W, or one in Wh per hour (same number). `sum` over several arrays adds them. An hour without data is `null`; later hours keep their time |
| planner `USED` / `TAKEN` | W per 15 minutes, 36 h (144 values, about 1 KB) |

## Stage grid — `engine/slots.py`

```python
st = slots.stages(now, fine_h=8, horizon_h=36)   # Stages(t0, dts)
```

* 15-minute stages from the quarter hour of `now` for `fine_h`, then hourly stages up to
  `horizon_h`. Both ends are rounded up to the full hour. The defaults give 32 + 28 = 60 stages.
* `Stages.starts`, `.end`, `.hours(k)` and `.index(t)` describe the grid.
* All planners of a plan use the same defaults, so their series line up.
* `slots.resample(series, st, how="mean"|"min"|"max")` returns one value per stage, weighted by
  time. A stage is `None` when the series does not fully cover it or has a gap inside it.
* `slots.emit(st, values)` turns the per-stage values into a compact series on a uniform
  15-minute grid, rounded to 0.1. This is the USED / TAKEN format.

## Ledger — what a planner sees

```python
led = slots.build(st, prices, pv=None, load=None, taken=None, feed_in=0.0,
                  cap_w=None, fallback=30.0, export_max_w=None)
```

Each field of the ledger holds one value per stage:

| Field | Meaning |
|---|---|
| `price` | ct/kWh |
| `feed_in` | ct/kWh |
| `net_w` | base load + TAKEN − PV, in W (+ = import, − = surplus) |
| `cap_w` | extra import allowed for controllable loads (§14a); `inf` = no limit |
| `taken_w` | power that higher planners have already committed |
| `assumed` | the fallbacks that were used (see below) |
| `export_max_w` | the export limit |
| `valid` | false when the ledger has no data |

The arguments `load`, `feed_in` and `cap_w` accept either a number or a series.

**Fallbacks** (`assumed`):

* `prices_repeated`: a stage beyond the price series takes the price of the same time one or
  two days earlier. Tomorrow repeats today.
* `flat_price`: there is no price at all, so every stage uses `fallback` ct/kWh.
* `no_pv`: there is no PV forecast, so the surplus is 0.
* `no_data`: both of the above apply. The ledger is not valid, and a planner should stay
  neutral and set `VALID` to false.

**Cost:** `slots.cost(led, k, extra_w)` returns the ct for drawing an extra `extra_w` in stage
`k`. A negative `extra_w` means feeding in.

* Energy that comes out of the surplus costs the feed-in it would have earned.
* Energy from the grid costs `price`.
* Export beyond `export_max_w` earns nothing.
* An extra import above `cap_w` returns `inf`, which means not allowed.

**Commit:** `slots.commit(led, own_w)` returns `USED = TAKEN + own` as the emitted series.

## Device settings

The device kinds of the `CFG` block hold what a planner and its driver need about a device:
`building`, `heat_pump`, `battery`, `ev_charger`, `sg_ready` and `stages` (multi-stage
drive); see `docs/llm-plan-authoring.md`. A device block takes them on its `CFG` input (`HP_SIM`:
`BUILDING` and `HP`); wiring a `CFG` of another kind is a plan error. A planner reads the same
settings value as the device it plans for, so model and plant agree.

**MiSpeL (battery):** the `battery` kind has the option `mispel` (`exclusive`,
`delimitation`, `flat`). `BATTERY_STRATEGY` charges from the grid only where the option allows
it: never with `exclusive`, with `delimitation`, and with `flat` only when `pv_kwp` is set. The
accounting (flat: the yearly budget of 500 kWh per kWp; delimitation: the green/grey share of
the stored energy) is not implemented yet; the battery DP uses the same rule (and exports only
with `allow_export`).

## Cascade

Planners are wired in priority order:

```
EV_PLAN.USED → THERMAL_PLAN.TAKEN, THERMAL_PLAN.USED → battery TAKEN
```

* An unwired TAKEN means nothing has been committed.
* Each planner builds its ledger with its own `taken` input and publishes `commit(...)`.
* A planner solves again only when one of these happens:
  * a new stage begins;
  * `slots.changed(old, new, now)` returns true for TAKEN, PV or load, i.e. the difference over
    the next 6 h exceeds 10 % of the energy;
  * the prices change.

  Small wobbles therefore do not ripple down the cascade.
* A planner that is off (`EN` false) or has no valid plan passes its TAKEN on unchanged, so the
  planners below it no longer see its device.
* **Base load:** `LOAD` is one number for the whole horizon (usually the load now). For a daily
  profile, feed a W series (e.g. `FORECAST.SERIES` of a load forecast sensor) into the TAKEN of
  the first planner and set `LOAD` 0 on all planners; it then reaches every planner below.
* `examples/energy_house.json` wires the whole chain on simulators (EV_SIM, HP_SIM, BAT_SIM);
  `tests/engine/test_energy_house.py` runs it for 24 h and checks that the heat pump is planned
  (locks in the evening peak), that the battery's TAKEN is car + planned heat-pump power stage
  by stage, and that the planned house costs less than plain operation after the end-state
  correction (room, screed, tank and battery charge).

## EV planner — `EV_PLAN`, `engine/ev_plan.py`

The car has one state (energy still to charge) and no losses that depend on time, so the
problem separates per stage and needs no DP:

* **Need:** `(TARGET − SOC) % × capacity_kwh / efficiency` (`target_kind` soc) or
  `TARGET − E` kWh (`target_kind` kwh), energy at the grid connection.
* **Deadline:** the next local occurrence of `DEPART` (a time of day) minus `reserve_min`; when
  that has passed already, the departure itself. `DEPART` −1: no deadline, surplus only.
* **Cost per stage** is piecewise linear in the charging power, read from `slots.cost`:
  surplus beyond `export_max_w` (free), the rest of the surplus (lost feed-in), grid energy
  (price), capped by `p_plan_w` and `cap_w` (`LIMIT_W`). A later segment that is cheaper (a
  negative price) is merged into the one before, so each stage is convex. Partial first and last
  stages count with their usable share.
* **Greedy:** all segments of all stages sorted by unit cost (earlier first on ties), taken
  until the need is met. Optimal for this separable convex problem.
* **Fix-ups:** a stage with 0 < P < minimum power (amps_min on one phase, or three with
  `phases` 3) is raised to the minimum or dropped, whichever plan is cheaper; then a short run is
  dropped when the rest fits elsewhere for less than `start_ct` per start.
* **Not enough time:** everything that is possible, `OK` false, `WHY` too_late.

`ACTIVE` is true when the current stage has a grid share, i.e. `EV_CHARGER` mode 4 charges at
full power from the grid; a stage planned on surplus alone is left to the charger's PV
control. `USED` = TAKEN + planned power. Re-plan rules as in the cascade, plus a need that
differs from the planned course by more than max(0.5 kWh, 10 %). `slot_min` of the kind is not
used: the stage grid is fixed.

## Battery planner — `BATTERY_STRATEGY` with `PV`, `engine/battery_plan.py`

With the PV forecast wired the strategy plans by DP; unwired it keeps the rule heuristic
(`WHY` rule:..., old plans unchanged).

* **State:** SoC on 41 points from the floor (`soc_min` or `soc_reserve`) to `soc_max`.
* **Actions:** the modes of `engine/battery.py` (0 auto, 1 grid charge, 2 hold, 3 no charge,
  4 export with `allow_export`). The battery power of a mode follows from the ledger's residual
  `net_w` (load + TAKEN − PV) with `target_power`, `limit` and `soc_step` (efficiency, standby).
* **Cost:** `slots.cost` of the battery power (surplus at the lost feed-in, import at the price,
  export at the feed-in up to `export_max_w`) + `cycle_ct` per discharged kWh; `switch_ct` per
  mode change (the DP mode). Terminal value: stored energy above the floor × η × (median price −
  `cycle_ct`), at least 0.
* **Masks:** grid charge only with `grid_charge` and MiSpeL; no discharging modes in stages with
  `hold` flags in TAKEN (EV_PLAN marks its grid-charging quarters in `USED.hold`) unless
  `ev_from_battery`; under LIMIT the grid charge power is capped at LIMIT_W.
* **Live:** the policy is solved at a stage start (`offload`), the mode of the current stage
  comes from a one-step look-ahead on the stored values from the real SoC; the mode hold and
  the guards of the heuristic (HOLD_IN, EN, LIMIT below 100 W) stay. Re-plan also when the SoC is
  more than 3 % off the planned course.

A planner between EV_PLAN and the battery must pass `hold` on in its USED for the mask to work.

## DP — `engine/dp.py`

```python
pol = dp.solve(n_stages, grids, actions, step, terminal=None, mask=None, switch_cost=0.0)
path = dp.forward(pol, x0, mode0=None)
```

**`solve` arguments:**

* `grids`: one or two sorted node lists of the continuous state, for example room temperature
  × tank temperature, or SoC. Values between nodes are interpolated linearly (bilinearly with
  two grids) and clamped at the edges.
* `actions`: the number of discrete actions per stage.
* `step(k, x, a) -> (x_next, cost_ct)`: the model and the money for stage `k`. A cost of
  `math.inf` means the action is not allowed from `x`. Use `slots.cost(led, k, power)` for the
  money.
* `mask(k, a)`: whether action `a` exists in stage `k` at all, for example car not plugged in
  or SG-Ready blocked.
* `terminal(x)`: the value of the end state, for example a penalty for being below the target.
* `switch_cost`: added whenever the action differs from the one in the stage before. The
  previous action is the *mode*, so the solver tracks `actions` modes.

**`forward` behaviour:**

* It starts from the real, off-grid state.
* In each stage it does a one-step look-ahead on the stored values.
* It returns a `Path` with `actions`, `states` (n + 1), `costs`, `total` and `feasible`.
  An action of `-1` marks a stage without any allowed action.

**Receding horizon:** solve, apply `path.actions[0]`, and solve again at the next stage.

**Cost and size:** the solver calls `step` `stages × nodes × actions` times
(`pol.transitions`); the tests bound that instead of the wall-clock time. With switching cost
the choice per mode costs nothing extra (best and second-best action per node).

| Problem (dev PC, 36 h = 60 stages) | Time |
|---|---|
| 1 state, 41 nodes, 4 actions | 6 ms |
| 2 states 21×9, 3 actions, toy `step` | 25 ms |
| heat pump: 21×9, 4 SG states, `thermal.slot_step` per transition | 100 ms |
| heat pump: the same with `thermal.prepare_slot` per stage and action | 50 ms |

The test HA is 10–15× slower, so solve through `offload`. A heat-pump planner builds
`prepare_slot(model, action, drive)` once per stage and action (COP of the space heating,
capacity, decay factors, draw) and calls `slot.run(t_b, u_f, t_w)` per node. In simulations
and backtests the solve runs inline: re-plan per hour there, not per stage.

**Not for the heat pump.** A house with a time constant of 100 h moves 0.05–0.15 K per
15-minute stage, a fifth of a 0.25 K cell. Interpolation smears that drift (numerical
diffusion), the edge clamp makes the low edge free (a lock at 19.5 °C "costs" nothing), and the
floor lag is not a grid state at all. The grid DP therefore plans long locks that, simulated
exactly, take the room 2–13 K below the band (`test_thermal_plan.py`, first test). Use
`engine/thermal_plan.py` for SG-Ready schedules; `dp.py` stays for SoC-like states that move a
cell or more per stage.

## Heat-pump schedule — `engine/thermal_plan.py`

```python
plan = thermal_plan.solve(Problem(led, model, t_out, sun, t_set, draw_wh, x0, ...))
plan.actions, plan.t_b, plan.t_w, plan.p_w, plan.cost, plan.base_cost, plan.saving, plan.why
```

**Forward DP with exact states.** Every candidate carries its exact room, floor lag and tank
state plus its SG timing (state time, lock run, pause left, daily lock used). Per stage each
candidate tries every allowed state with the exact model (`prepare_slot(...).run`, once per
stage and action). Candidates are then merged per cell: room `cell_room_k` (0.1 K) × tank
`cell_dhw_k` (1 K) × SG state × timing tag. The survivor of a cell is the one with the lowest
cost minus the value of its stored heat (`λ_b·T_b + λ_f·u_f + λ_w·T_w`; λ = capacity × mean
price / mean COP, the same weights as the end value). There is no interpolation, so the cost of a
schedule is exactly the cost of re-simulating it, and no edge clamp: below the band costs
`penalty_ct_kh` per K·h.

**Stage cost:** marginal money from the ledger (`slots.cost`, an import above the cap is not
allowed), the comfort penalty outside `[t_set − comfort_low_k − extra_low, t_set +
comfort_high_k]`, a DHW penalty below `dhw_min` and `switch_ct` per change. End value:
`−λ_b(T_b − t_set) − λ_f·u_f − λ_w(T_w − (dhw_set − dhw_hyst))`.

**SG rules along each path** (`SgRules`): hold times (`hold_min`, `boost_hold_min`; an
economic lock from normal is immediate), `lock_max_min`, `lock_pause_min` and the daily budget
from `lock_left_min` that restarts at stage `day_k`. FORCE only with `use_force` and a price ≤
`force_below_ct`.

**After a lock: `heat_pump.lock_catchup`.** A locked slot delivers no heat, so the room cools;
what the first slot after the lock does about that is a setting of the heat pump:
`integrate` (default) = the compressor catches up within its capacity, which is what the model
did before the setting existed (the default therefore reproduces every earlier result);
`reset` = no catch-up, the first slot after the lock only holds the room temperature reached
(the electric heater stays blocked); `aux_after_lock` = the electric heater (`force_heater_w`,
COP 1) helps the compressor in that slot (without `force_heater_w` it equals `integrate`).
The setting changes the planner model only; `HP_SIM` keeps its own plant model. Only the first
slot after a lock is affected, later slots follow the set point again.

**Floor lag.** `tau_floor_h` is the time constant of the screed. The surface of 50-60 mm wet
screed responds in about 1-1.5 h (Ning / Schiavon / Bauman 2015); thick screed, wide pipe
spacing or carpet reach 3.5 h. The house presets use 1.5 h (were 3.5 h); an explicitly stored
value is never changed or clamped.

**Result:** if the plan saves less than `min_saving_ct` against all-normal, the result is
all-normal with `why = "no_gain"`; an invalid ledger gives `why = "no_data"`.

| Scenario (dev PC, 60 stages, peak 45 / night 18 / noon 22 ct) | Result |
|---|---|
| τ 100 h, 0 °C | 50 ms, ≈ 23 000 transitions, saves ≈ 10 % (energy only, this 27 ct spread; see [How much does it save?](#how-much-does-it-save)) |
| τ 50–400 h, −8…8 °C, floor lag 0/3 h | 20–550 ms, always ≤ the grid DP, room ≥ band − 0.05 K |
| flat price | `no_gain`, all normal |

Brute-force tested over 8 stages × 3 states (within 1 %). The merge is a heuristic: a finer
cell is not always cheaper, but the costs differ by well under 1 %.

## Heat-pump planner block — `THERMAL_PLAN`

Wraps `engine/thermal_plan.py` (`blocks/energy_thermal_plan.py`). Settings kind `thermal_plan`
(the `Settings` fields plus season and re-plan settings); the model comes from the `BUILDING`
and `HP` settings (the same as `HP_SIM`), the SG rules and the room raise (`boost_room_k`) from
`SG` (kind `sg_ready`, the same as `SG_READY`).

* **State now:** `T_ROOM` (required), `T_DHW` (missing: the lower switching point,
  `assumed` `no_dhw`), floor lag = the steady-state heat that holds the room at the current
  weather. SG timing from `SG_STATE` (state time, lock run, pause left after the last lock) and
  `LOCK_LEFT` (daily budget); unwired, the block follows its own requests.
* **Forecasts per stage:** `T_OUT_FC` (gaps hold the last value, `T_OUT` first), `SUN_FC`
  (missing 0), `T_SET` constant, hot-water draw from the heat-pump profile (local hour).
* **Outputs:** `LOCK` / `BOOST` / `FORCE` of the current stage → `SG_READY`; `STATE`;
  `COST` (€, energy only over the horizon, `Plan.money`), `SAVING` (€, against all normal incl.
  comfort and end value); `USED` = TAKEN + planned power, TAKEN's `hold` flags passed on;
  `PLAN = {t0, n, step, now, a, t_room, t_dhw, p, season, money, cost, saving, why, assumed}`.
* **Re-plan:** at once on changed prices, T_SET, LOAD, FEED_IN, settings, model, season or
  `slots.changed` TAKEN/PV; at a new stage after `replan_min` (60), when the room is more than
  `replan_dev_k` (0.5 K) off the plan's course or the SG state is not the planned one.
  Solves via `offload`.

### Season

`season` setting: `auto` (default), `heating`, `off` (hot water only), `cooling`. `auto` takes
the time-weighted mean of the outdoor forecast over the next `season_h` (24) hours (the outdoor
temperature now when there is no forecast) and `engine.thermal_plan.season`:

* heating starts below `heat_limit_c` (15 °C, the *Heizgrenze*) and ends above
  `heat_limit_c + season_hyst_k` (1 K);
* with `cool_limit_c` (empty = never) cooling starts above it and ends below
  `cool_limit_c − season_hyst_k`;
* in between: hot water only. No temperature at all keeps the last season (heating at first).

The season is retained across restarts. The `COOL` input forces cooling (the detected season
is kept underneath and returns when COOL drops); `COOLING` → `SG_READY.COOL` flips the sign of
`ROOM_OFS`. Outside heating the planner sets the model's room setpoint to −100 °C (no room heat),
drops the room comfort band and the value of room heat (`Problem.heating = False`), so it plans
the hot water only (WHY `hot_water` / `cooling`). Cooling itself is not modelled.

Closed loop `THERMAL_PLAN → SG_READY → HP_SIM` (house_10kw / hp_10kw, 0 °C, peak prices
18–45 ct, 36 h, `tests/engine/test_thermal_plan_block.py`): ≈ 10 % less energy cost than plain
operation, room within 20.2 … 22.8 °C. That is the best case (27 ct spread, energy cost only);
see below for the fair range.

## How much does it save?

`scripts/energy_savings.py` runs `THERMAL_PLAN → SG_READY → HP_SIM` (house_10kw / hp_10kw, floor
heating) for 48 h once planned and once in plain operation (SG 2 throughout) and compares them.
Scenarios:

* **Prices:** all-in day-ahead days (incl. grid fee, levies, VAT; mean 30 ct) with a typical
  German winter-weekday shape (night trough, morning and evening peak), scaled to a spread
  (max − min) of 8, 12, 20 and 27 ct. 8–12 ct is an ordinary winter day, 20 ct a volatile one,
  27 ct (the unit test's curve) a rare dark-doldrums day. **Assumption:** the series are
  synthetic, shaped after the mean EPEX DE-LU winter profile; check the spread of your own
  tariff (Nord Pool / EPEX history in Home Assistant) before quoting a number.
* **Weather:** cold (−3 °C ± 3 K daily course) and mild (6 °C ± 3 K), perfect forecast.
* **Model error:** the planner's building is the plant, or off by ±20 % on `tau_h` and `k_h`.
* **Lock:** `use_lock` on (SG 1 allowed) or off (boost only, SG 2 ↔ 3).
* **PV:** 12 ct days with a clear winter day on 6 kWp and a base-load profile (W series in
  TAKEN); here the cost is the whole house's grid bill (import − export at 8 ct).

Counting (positive = planned is cheaper):

* **raw:** energy cost only.
* **end:** plus the end state. The heat that the plain run still holds at the end and the planned
  one does not (room, screed, tank) is bought back at the mean price and mean COP
  (`engine/savings.py`).
* **fair:** plus comfort. A room kept cooler on average saved heat loss (`UA · ΔT · h`). That is
  a lower setpoint, not load shifting, so it is charged back. A warmer room earns no credit.

Result (52 scenarios, fair saving of the heat-pump energy cost, min … max over weather and model
error):

| Spread (all-in) | with lock | boost only |
|---|---|---|
| 8 ct | +0.2 … +1.8 % | +0.0 … +0.5 % |
| 12 ct | +0.9 … +2.7 % | +0.1 … +0.8 % |
| 20 ct | +2.2 … +4.9 % | +1.4 … +3.3 % |
| 27 ct | +4.0 … +6.4 % | +4.0 … +5.4 % |
| 12 ct + PV 6 kWp (house bill) | +2.2 … +9.4 % | +1.0 … +10.1 % |

* **Raw overstates the saving by about half.** For example, the unit test's case (27 ct, cold,
  exact model, lock) shows +10.6 % raw, +6.5 % with the end state and +6.0 % fair. The planner
  ends with a cooler house and harvests the lower part of the comfort band.
* **On ordinary winter days (8–12 ct) it saves 1–3 % with lock and under 1 % without.** For
  4000 kWh/a at 30 ct (1200 €), that is about 10–35 €/a. Volatile days and PV surplus in the
  shoulder season bring more, and so does the planner's own PV path (up to ~10 % of the bill on
  a mild sunny day).
* **A ±20 % model error costs little here,** about ±1 percentage point. The 2-hour lock limit
  and the simulated heat pump's catch-up cap the damage.

Not in the numbers:

* **Ideal plant.** The simulated heat pump does exactly what the planner assumes. It catches up
  after a lock at its normal COP, with no heating rod, no extra defrost and no part-load effects.
  A real heat pump reacts less well.
* **Perfect weather forecast, one zone, constant `T_SET`** (no night setback, which
  `THERMAL_PLAN` cannot plan yet).
* **Prices from one day only.** The same-day fixed tariff (column *vs fixed* in the script) misses
  the winter effect: heat pumps draw most in cold weeks, which are often dear ones.
* **No measurement on a real heat pump.**

Quote the saving as a range, separated into "with lock", "boost only" and "PV surplus", and not
as a single number.

```
python scripts/energy_savings.py            # full table, ~3 min
python scripts/energy_savings.py --quick    # 12 ct cold, lock / boost only
```

### Safety and the utility lock

The plan is advice; `SG_READY` has the last word and overrides it:

* **Hard vetoes** (end a lock at once, also one in the middle of the plan): room below
  `room_min_c` (19 °C, hysteresis 0.3 K), tank below `dhw_min_c` (40 °C, hysteresis 2 K), a wired
  temperature unchanged for `max_age_min` (180 min, frozen sensor), `DATA_OK` false (e.g.
  `IN_REAL.VALID` with `stale_min`, or `THERMAL_PLAN.VALID`). Unwired temperatures are not checked.
  With `RUN` (compressor running) wired, a lock never starts within `min_run_min` of the compressor
  start and force waits `min_off_min` after its stop (boost meanwhile). `WHY` names the reason.
* **Vetoes against boost / force** (end them at once and refuse them, not only the lock): stale or
  invalid data (`veto_stale`, `veto_data`), and a too warm room or tank (`room_max_c` 26 °C,
  `dhw_max_c` 65 °C, 0 = off; hysteresis 0.3 K / 2 K; `veto_room_max`, `veto_dhw_max`; the room
  limit is not checked while `COOL` is true, a hot room is no reason against cooling boost).
  The cold limits (`room_min_c`, `dhw_min_c`) stay lock vetoes only: boost heats.
* **Boost / force budget:** boost + force last at most `boost_max_min` in a row (240 min, `WHY`
  `boost_max`) and force alone `force_max_min` (60 min, then boost, `force_max`); 0 = no limit.
  A used-up budget is refused until the request has ended once (the state does not restart by
  itself while `BOOST` / `FORCE` stay true). `THERMAL_PLAN` plans no such limit: a planned boost
  block longer than `boost_max_min` is cut by `SG_READY` (the plan re-plans, the state is not the
  planned one).
* **Downtime counts:** the wall time of the last run is retained. After a stop of the plan or of
  Home Assistant the lock, boost and pause times are accounted with the real elapsed time: a
  restart 5 h into a 30 min lock finds the lock over (2 h maximum) and the pause running. The
  relay is not touched by a stopped plan, see the device-side measures below.
* **Invalid inputs go the safe way** (setting `invalid_inputs`, `safe` by default; `ignore` gives
  the earlier behaviour): a wired `LIMIT` that is invalid (unavailable, unknown) counts as §14a
  dimming (`WHY` `limit_invalid`), an invalid `EXT_LOCK` ends boost / force (`ext_lock_invalid`;
  no lock is assumed, the real utility lock is hardwired and not ours to simulate), an invalid
  `EN` gives state 2 (`en_invalid`) and an invalid `DATA_OK` counts as `veto_data`. Invalid
  `LOCK` / `BOOST` / `FORCE` were always "not requested". The same setting exists for the other
  energy blocks: `POWER_BALANCE` (invalid `LIMIT` caps the import part at `LIMIT_W`),
  `LOAD_SWITCH`, `STAGES`, `EV_CHARGER` (STATE `limit_invalid`, `en_invalid`) and
  `BATTERY_STRATEGY` (WHY `limit_invalid`, `en_invalid`): invalid `LIMIT` = limited to `LIMIT_W`,
  invalid `EN` = off. An unwired input keeps its constant (not limited, enabled). Wire the control
  box contact as an input that really reads "unavailable" when the device is gone, and keep the
  real §14a / utility signal hardwired to the heat pump.
* **External lock** (`EXT_LOCK`, the utility / control-box signal): state 1 at once, inside any
  hold time. Several brands (Viessmann, Vaillant, Bosch) share the lock terminal with the utility
  signal, so YAAC only ever OR-s: the contacts show the lock too and YAAC never releases it. The
  utility signal itself is wired to the heat pump directly (in parallel to YAAC's relay, never
  through it); `EXT_LOCK` only reports it. Its time counts into the single lock, the daily budget
  and the pause; an own lock may continue it only up to `lock_max_min` in all. `THERMAL_PLAN`
  fixes the stages up to `lock_max_min` from its start to lock (`Problem.ext_lock_n`, outside the
  SG rules) and does not request it itself (`LOCK` stays false).
* **§14a dimming** (`LIMIT`): `SG_READY` ends boost / force at once (no `boost_hold_min`) and
  never locks; the control box dims normal operation itself. `THERMAL_PLAN` plans no boost / force
  for `limit_h` (`Problem.limit_n`) and caps the ledger's `cap_w` at `LIMIT_W` there; the cap
  only refuses boost / force (`_money(..., capped)`), normal and lock are never pushed by it.
* **Defaults:** `use_lock` off (customer default: normal ↔ boost only, states 2 ↔ 3),
  `use_force` off (Viessmann drives the flow to its maximum, default 74 °C, in state 4);
  `floor_heating` never sets state 4; `THERMAL_PLAN` plans no state 4 with `floor_heating` or when
  `force_flow_max_c` is above 45 °C and the heating curve is a floor one (`flow_at_m12` ≤ 35 °C).
  `contacts` = `swapped` for Mitsubishi, Panasonic and Stiebel (SG2 locks); see the brand presets.
* **Supported states** (`sg_states`: 1-2-3-4, 1-2-3, 2-3-4, 2-3): `SG_READY` never sets another
  state (no own lock without 1, FORCE → boost without 4, boost / force → normal without 3, an
  `EXT_LOCK` the contacts cannot show ends boost / force like `LIMIT`; WHY `unsupported`), and
  `THERMAL_PLAN` plans only these (`SgRules.states`, `_allowed_actions`). `lock_is_evu` (state 1
  shares the utility terminal) always counts 1 as supported; `EXT_LOCK` must be wired then (WHY
  `evu_unwired` otherwise).
* **Stale plan:** a plan older than `plan_max_age_min` (120 min, solver failing) gives plain
  operation (WHY `stale_plan`, VALID false); wire `THERMAL_PLAN.VALID` to `SG_READY.DATA_OK`.
* The daily lock budget resets at local midnight (not a sliding 24 h).

### Device-side measures for the SG Ready relays

YAAC, Home Assistant, the network and the Shelly can each fail while a relay is on. The heat pump
must then still end in **state 2 (normal)**, never stay in 1 (lock) or 4 (force). The chain, from
the inside out, and what each link covers:

| Level | Covers | Measure |
|---|---|---|
| 1 YAAC block `SG_READY` | invalid / stale inputs, budgets | invalid inputs, vetoes, `lock_max_min`, `boost_max_min`, `force_max_min`, downtime counted (see above) |
| 2 YAAC output | an invalid state of the block | `OUT_BOOL` `fallback: false` on both relays (written when the state turns invalid after a valid one) |
| 3 Home Assistant | – | not covered yet (heartbeat / watchdog automation is open) |
| 4 Relay (Shelly) | plan stopped, YAAC / HA / network dead, Shelly restart | **stage A**: `initial_state` off and `auto_off` on **both** channels, normally open contacts |
| 5 Heat pump | everything above fails | its own frost protection, limiters, maximum flow / tank temperature, utility lock hardwired in parallel |

**Stage A (do this on every SG Ready installation; no code needed):**

* Wire both SG contacts as **normally open**: a dead relay or Shelly is 0:0 = state 2.
* On **both** relay channels set power-on default **off** and **auto off**, in the web UI (Output
  → Timers → Auto off, Power-on default) or by RPC
  `Switch.SetConfig {"id":n,"config":{"initial_state":"off","auto_off":true,"auto_off_delay":s}}`
  for `id` 0 and 1. The lock channel: at most **7200 s (2 h)**, better `lock_max_min`; the boost /
  force channel: the longest planned boost, e.g. **14400 s (4 h)** = `boost_max_min`, a force-only
  channel `force_max_min` (3600 s). The relay drops out after that time even without a command from
  YAAC. Boost / force longer than the timer needs the relay switched on again before it runs out
  (the same value written again; whether `switch.turn_on` on a Shelly that is already on restarts the
  `auto_off` timer must be checked on the device); `boost_max_min` keeps a state shorter than any
  sensible timer, so there is nothing to refresh.
* When the plan is stopped (disabled, error, Home Assistant shutdown) YAAC does not touch the
  relays: `auto_off` is what ends the state. An output value for that case (`on_stop`) and a
  delayed fallback (`fallback_after_s`) belong to the output path and are not part of the block.
* The legally relevant utility / §14a lock stays hardwired from the control box to the heat pump;
  where it shares the terminal with SG state 1, both contacts are wired **in parallel** (OR).
* Keep the boost relay and the lock relay separate relays (or channels) so that each has its own
  timer.

The template **SG Ready relays (fail-safe)** (`sg_ready_relays`) wires this: `SG_READY` with
inputs for the control box and utility contacts, room and tank temperature (`stale_min` 90,
their `VALID` combined into `DATA_OK`), the compressor, the heat-pump settings and two `OUT_BOOL`
relays with `fallback: false`; its note lists the Shelly settings. Delete the control box /
utility blocks you do not have (unwired = not limited / not locked). In the plans you build
yourself wire `THERMAL_PLAN.VALID` (or `IN_REAL.VALID` with `stale_min`) to `SG_READY.DATA_OK`,
`T_ROOM`, `T_DHW` and `RUN` to the real sensors, and report the control box and utility contacts
to `LIMIT` and `EXT_LOCK`.

Not yet covered: a Shelly script that enforces the lock and force times on the device and falls
back on a missing heartbeat (like the floor heating script), a Home Assistant watchdog for a
hanging YAAC, and `on_stop` / `fallback_after_s` on the outputs.

### Heat-pump brand presets

Presets of the settings kind `sg_ready` (Settings block, kind SG Ready). They set the contact
mapping, the supported states, whether state 1 shares the utility terminal and, for the
installer, the information fields `accessory`, `needs_device_setting`, `p14a_iface`, `local_api`
(shown in the dialog, not used by the engine). Hold times stay at the BWP rules (10 min, single
lock 2 h, 6 h a day); `use_force` stays off. `unverified` lists the values not read in a
manufacturer document: check them in the manual before switching. Source: research 2026-12
(BWP SG Ready 2.0, manufacturer manuals, evcc). SG1 = the lock contact with `bwp`, the boost
contact with `swapped`.

| Preset | Wiring (SG1 / SG2) | States | Contacts | Lock = EVU | Accessory | §14a | Local API | Unverified |
|---|---|---|---|---|---|---|---|---|
| `generic_bwp` | lock / boost | 1-2-3-4 | bwp | no | – | – | – | – |
| `viessmann_vitocal` (150-A / 250-A) | 143.4 / 143.5 | 1-2-3-4 | bwp | **yes** | – | EEBUS + 2 DI | open3e (CAN) / cloud API (evcc viessmann) | contacts |
| `vaillant_arotherm_plus` | EVU X106/S21 / ME (X41 FB) | **1-2-3** | bwp | **yes** | VR 921 (§14a) | EEBUS | ebusd / EEBUS (evcc eebus-ohpcf-wolfvaillant) | boost_room_k (1.5); `boost_dhw_k` 0 |
| `bosch_buderus` | I13 Extern 1 / I16 Extern 4 (7800i: I1 / I4) | 1-2-3-4 (AWEi: 1-2-3) | bwp | **yes** | – | Extern 1 dimming 4.2 kW / EEBUS | EMS-ESP (evcc emsesp) / EEBUS (evcc eebus-ohpcf-bosch) | – |
| `nibe_s_f` | AUX SG Ready A / B (or Modbus: 7.5.9, 4.2.3, A / B unassigned) | 1-2-3-4 | bwp | no | – | own AUX / EEBUS | Modbus TCP (evcc nibe-s-series) | – |
| `mitsubishi_ecodan` | IN11 / IN12 (lock) | 1-2-3-4 | **swapped** | no | – (Mode 7 / 8 on) | ? | CN105 ESPHome | p14a_iface |
| `stiebel_isg_plus` | ISG input 1 / input 2 (lock) | 1-2-3-4 | **swapped** | no | **ISG plus** | Modbus (ISG) | Modbus TCP (evcc stiebel-wpm / -lwa) | lock_is_evu |
| `panasonic_aquarea` | Vcc-bit1 / Vcc-bit2 (lock) | 1-2-3-4 | **swapped** | no | **CZ-NS4P** | 0-10 V | HeishaMon | lock_is_evu |
| `daikin_altherma3` | smart-grid contacts 1 / 2 | 1-2-3-4 | bwp | no | EKRELSG (230 V) | [9.8.8] kW / EKRHH | ESPAltherma | contacts, lock_is_evu |
| `samsung_ehs` | MIM-E03 SG 1 (lock) / SG 2 | 1-2-3-4 | bwp | no | – | FSV 5041-5043 | ESPHome samsung_ac | sg_states, lock_is_evu, FSV numbers, local_api |
| `lg_therma_v` | DI ESS / smart grid | 1-2-3-4 | bwp | no | – | Modbus | Modbus RTU (reg. 9, ID 33) | contacts, lock_is_evu |
| `idm` | not confirmed | 2-3 | bwp | yes | – | – | Modbus TCP (reg. 74) | sg_states, contacts, lock_is_evu, p14a_iface |
| `lambda_eu_l` | not confirmed | 2-3 | bwp | yes | – | – | Modbus TCP (reg. 102) | sg_states, contacts, lock_is_evu, p14a_iface |
| `luxtronik` (Alpha Innotec, Novelan, Roth, Elco, Wolf BWL / BWS, Buderus HMC 20) | Modbus: LPC hard limit / heating + DHW offset | **1-2-3** | bwp | no | – | Modbus LPC (reg. 10040) | Modbus TCP | contacts, lock_is_evu, p14a_iface |
| `kermi_xcenter` (also Bösch x-change) | not confirmed | 2-3 | bwp | yes | – | – | Modbus TCP (reg. 301) | sg_states, contacts, lock_is_evu, needs_device_setting, p14a_iface |
| `ochsner_ote` (BWWP Genius 333) | not confirmed | 2-3 | bwp | yes | – | – | Modbus TCP (reg. 2201) | sg_states, contacts, lock_is_evu, p14a_iface |
| `wolf_eebus` (CHA / FHA monoblock) | not confirmed | 2-3 | bwp | yes | – | EEBUS | EEBUS OHPCF | sg_states, contacts, lock_is_evu, p14a_iface |

The new brands (`idm`, `lambda_eu_l`, `luxtronik`, `kermi_xcenter`, `ochsner_ote`, `wolf_eebus`)
come from the evcc heat-pump templates (MIT, github.com/evcc-io/evcc, `templates/definition/charger/`):
evcc confirms the interface and device settings, not the SG contact wiring, so those values are
listed as unverified. NIBE: the Modbus route (menu 7.5.9, "SG Ready via API" in 4.2.3) needs AUX
SG Ready A / B unassigned; the hardware route is the opposite. Stiebel: SG Ready only in DHW or
automatic / programme mode. Luxtronik: states 1-2-3 only (state 1 = LPC hard limit).

Notes: Viessmann heats to the maximum flow in state 4 (`force_flow_max_c` 74 °C) – with a floor
heating curve the planner never plans it. Vaillant state 3 (VRC 720) triggers one DHW charge to the **normal** setpoint, only while a DHW time program is active; there is no +K raise of the DHW setpoint (HTW Berlin WIDERA 2023, Tab. A-6), so the preset sets `boost_dhw_k` 0 for `THERMAL_PLAN` (the `sg_ready` setting overrides the heat pump one; `HP_SIM` reads `boost_dhw_k` from the heat pump settings: set 0 there for a Vaillant simulation). The 0–20 K offset exists only for the heating buffer tank and is set in the VRC 720.
Mitsubishi state 3 is inactive ex works (Mode 7 DHW +3/+5 K, Mode 8 heating +2/+3 K,
`boost_room_k` 2). Stiebel uses absolute setpoints (manufacturer: room at most +2 K) and only in
programme mode. A SG input alone does not meet §14a; the dimming goes through the control box
(`LIMIT`).

### Per-room raise — `ROOM_RAISE`

`SG_READY.ROOM_OFS` is the house-wide signal (+`boost_room_k` in boost / force), and
`boost_room_k` stays the planner's model value. The raise each room really gets is a
`ROOM_RAISE` block per room, placed **after** `SETPOINT_LEARN`:

```
base + SETPOINT_LEARN.OFS ─► ROOM_RAISE.SP     SG_READY.ROOM_OFS ─► ROOM_RAISE.OFS
THERMAL_PLAN.BOOST_H ─► ROOM_RAISE.BOOST_H     T_ROOM / sun ─► ROOM_RAISE.T_ROOM / SUN
ROOM_RAISE.OUT ─► thermostat and SETPOINT_LEARN.SP
ROOM_RAISE.LEARN ─► SETPOINT_LEARN.EN
```

`room_k` per room (0 = the room never takes part), capped at `room_max_c`; skipped for a boost
block shorter than `min_boost_h` (2 h), with sun ≥ `sun_max` or when the room is already
`margin_k` above its setpoint; ends for the rest of the block when the room reaches
setpoint + raise + margin. The learner sees the raised setpoint as YAAC's own write and is paused
(`LEARN` false) during the raise and `learn_pause_h` after, so neither the raise nor a resident
turning it back is learned. Cooling raise only with `cool` (off by default).

## Compute hook — long solves off the event loop

```python
self.offload(fn, done)   # in Block.execute
```

* `fn`: a pure function of an immutable snapshot (stages, ledger tuples, parameters). It must
  not touch the block, because it runs in an executor thread.
* `done(result)`: runs on the event loop. It stores the result on the block. `None` means the
  job raised; HassIO logs the exception once per plan and block until a job succeeds again.
  If `done` itself raises, the block goes to status error.
* One job per block runs at a time. Asking again while one runs queues the request; a newer
  request replaces the queued one, so only the newest snapshot is solved next.
* After `done`, the runtime executes the block again with the trigger `compute:<id>`, so its
  outputs follow.
* If the plan stops (also when it starts again before the job ends), the block is replaced or
  its sheet is switched off before the result arrives, the result is dropped.

Where `fn` runs:

* **Live:** `Runtime(..., compute=PlanIO.compute)`. The manager passes `io.compute`;
  `HassIO.compute` uses `hass.async_add_executor_job`.
* **Simulation, backtest and tests:** without a hook, `done(fn())` runs inline at once. This
  keeps the results deterministic and the same as live, only without the delay.

Typical planner pattern:

```python
def execute(self, inp, dt):
    key = (stage_t0, prices_rev, taken_rev, x_rounded)
    if key != self._asked:           # new stage or relevant change (slots.changed)
        self._asked = key
        snap = (st, led, params, x0, mode0)
        self.offload(lambda: plan_fn(*snap), self._got)
    return outputs_from(self._plan)  # the last finished plan; first action applies
```

## §14a EnWG — minimum power (`engine/p14a.py`)

Source: Bundesnetzagentur BK6-22-300, Anlage 1, Ziff. 4.5. `p14a_min_w(devices, ems)` takes
`Device(kind, power_w)` items (`heat_pump`, `ac`, `wallbox`, `battery`, `other`).

* Direct control (4.5.1): 4.2 kW per controllable device. A heat pump or air conditioner with a
  grid connection power above 11 kW gets 0.4 × connection power instead (presumption of
  appropriateness, not a hard number).
* Control via an EMS (4.5.2), n = number of controllable devices:
  * with a heat pump or air conditioner above 11 kW:
    `Pmin = max(0.4 × ΣP_HP, 0.4 × ΣP_AC) + (n − 1) × GZF × 4.2 kW`
  * otherwise: `Pmin = 4.2 kW + (n − 1) × GZF × 4.2 kW`
* GZF: n = 2 0.8, 3 0.75, 4 0.7, 5 0.65, 6 0.6, 7 0.55, 8 0.5, n ≥ 9 0.45.

Example: heat pump 6 kW + wallbox 11 kW via an EMS: n = 2, `4.2 + 0.8 × 4.2 = 7.56 kW`.

The `LIMIT_W` inputs of the load blocks default to 4200 W (4.2 kW per device, direct control).
The planners (`THERMAL_PLAN`, `BATTERY_STRATEGY`, `EV_PLAN`) take the minimum power from the
settings of kind `grid` (see "Grid rules in the planners" below) as a floor of `LIMIT_W`.

## Feed-in rules of new PV installations (`engine/feedin.py`)

`feed_in_rules(kwp, commissioned, today, imsys, imsys_year, control_tested, feed_in_tariff,
plug_in)` returns `export_max_w` (None = no limit) and `zero_on_negative`. Only installations
commissioned on or after 2025-02-25 (Solarspitzengesetz) are affected.

* Negative spot price, feed-in remuneration 0 (EEG §51,
  <https://www.gesetze-im-internet.de/eeg_2014/__51.html>): from 100 kW at once; 2 kW to below
  100 kW only from the end of the calendar year in which a smart meter (iMSys) was installed
  (no iMSys: not yet); below 2 kW only after a BNetzA determination (treated as not affected).
* Export cap (EEG §9 Abs. 2, <https://www.gesetze-im-internet.de/eeg_2014/__9.html>): new
  installations below 100 kW with a feed-in tariff may export 60 % of their peak power until
  iMSys and control device are installed and the remote control is tested. From 100 kW the
  installation must be remotely controllable instead (no cap here). Plug-in solar up to 2 kW /
  800 VA is exempt. Whether the cap also applies without a feed-in tariff is unclear (parameter
  `feed_in_tariff`). The cap is meant for `build(export_max_w=...)`.

`slots.build(..., spot=<series ct/kWh>, zero_feed_in_on_negative=True)` sets the ledger feed-in
to 0 in stages whose spot price is negative (`PRICES.SPOT` as a series; the ledger `price` is
all-in and cannot tell).

## Grid rules in the planners (`engine/grid_rules.py`, settings kind `grid`)

A Settings block of kind `grid` ("Grid connection") wired to the `GRID` input of `THERMAL_PLAN`,
`BATTERY_STRATEGY` and `EV_PLAN` (one block can feed all three) switches the rules on; with
nothing set (or `GRID` unwired) every planner behaves exactly as before.

| Field | Meaning |
|---|---|
| `p14a_ems` | EMS control (pooled minimum power, default) or direct control per device |
| `p14a_hp_w`, `p14a_ac_w` | connection power of the heat pump / air conditioner (W), empty = none |
| `p14a_wallboxes`, `p14a_batteries`, `p14a_other` | number of other controllable devices |
| `pv_kwp`, `commissioned` | PV peak power and commissioning date (`YYYY-MM-DD`); both needed for the feed-in rules |
| `imsys`, `imsys_year`, `control_tested`, `feed_in_tariff`, `plug_in` | arguments of `feed_in_rules` |
| `zero_negative` | `auto` (by the rules), `always` (e.g. direct marketing), `never` |

* **Floor:** while `LIMIT` is on, the cap of the ledger (`cap_w`, battery grid charge, EV
  import) is `max(LIMIT_W, p14a_min_w(devices))`, so the planners never plan below the
  guaranteed minimum power, whatever `LIMIT_W` says. The floor is the pooled value of all
  devices; each planner uses it for itself (no sharing between planners). `EV_PLAN` with
  `LIMIT_W` unwired (-1, no cap known) gets no cap from the floor.
* **Feed-in:** `export_max_w` of the rules (60 % cap) is the tighter one with the battery's own
  `export_max_w`; with zero feed-in the planners' `SPOT_SERIES` input (`PRICES.SPOT_SERIES`,
  the market price as a series) is passed as `spot`, so the feed-in is worth 0 in stages with a
  negative spot price. Without the series nothing is zeroed. The rules are evaluated for
  today's date and trigger a re-plan when they change.
