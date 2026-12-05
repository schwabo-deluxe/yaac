# ruff: noqa: E501  (text data)
"""Documentation of the energy blocks SG_READY, THERMAL_PLAN, BATTERY_STRATEGY, STAGES, HP_SIM,
BAT_SIM and EV_SIM (English); German in ``de_energy1``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "SG_READY": {
        "description": "Maps the requests **LOCK**, **BOOST** and **FORCE** to the two SG Ready contacts **SG1** / **SG2** of a heat pump and protects the compressor with hold times, lock limits and hard safety vetoes. Typical inputs: BOOST from a Load block in the surplus chain (its P is the extra power taken in boost), LOCK from an expensive price window, or all three from [[THERMAL_PLAN]].\n\nThe block is meant for economic locking only. The legally relevant lock of the utility (§14a) stays hardwired; it is only reported to **EXT_LOCK**.",
        "function": [
            {
                "title": "States and contacts",
                "text": "The four SG Ready states and their contacts SG1:SG2. `swap` (or `contacts` = swapped) exchanges the two contacts.",
                "table": {
                    "head": ["State", "Name", "SG1:SG2", "Meaning"],
                    "rows": [
                        ["1", "lock", "1:0", "Heat pump locked (compressor off)"],
                        ["2", "normal", "0:0", "Normal operation"],
                        [
                            "3",
                            "boost",
                            "0:1",
                            "Raised operation: heat is stored (room setpoint + `boost_room_k`, tank to its boost temperature)",
                        ],
                        ["4", "force", "1:1", "Forced operation, the strongest raise"],
                    ],
                },
            },
            {
                "title": "Priorities",
                "text": "The wanted state is the first rule that applies:\n\n1. EN false → 2.\n2. LOCK (if allowed, see Lock) → 1.\n3. LIMIT true → 2 (no boost / force).\n4. FORCE → 4 (3 without `use_force`).\n5. BOOST → 3.\n6. Otherwise → 2.",
            },
            {
                "title": "Hold times",
                "text": "- A state is kept at least `hold_min` (states 1 and 2) or `boost_hold_min` (states 3 and 4) to protect the compressor; a change waits until this time has passed.\n- 3 ↔ 4 changes at once; the hold time keeps running.\n- A short BOOST pulse still gives `boost_hold_min` of boost.\n- EN false, LIMIT and the vetoes against boost / force end boost / force at once, without `boost_hold_min`.",
            },
            {
                "title": "Lock",
                "text": "- A lock starts at once from normal (state 2); from boost / force it waits for `boost_hold_min`.\n- It ends at once when EN goes false (boost / force too), when a veto applies, when it has lasted `lock_max_min` (single lock) or when the daily budget `lock_day_max_min` is used up. The daily counter is reset at local midnight.\n- After a lock `lock_pause_min` must pass before the next one.\n- LOCK_LEFT shows the lock minutes still allowed today.",
            },
            {
                "title": "Safety vetoes",
                "text": "Hard vetoes end a lock at once and override any plan; an own lock cannot start while one applies. Boost and force are not affected by the room and tank minimum; stale or invalid data also ends them (see Boost / force vetoes). The room and tank vetoes end 0.3 K / 2 K above their minimum.",
                "table": {
                    "head": ["WHY code", "Condition"],
                    "rows": [
                        [
                            "veto_room",
                            "T_ROOM is below `room_min_c`. An unwired temperature is not checked.",
                        ],
                        [
                            "veto_dhw",
                            "T_DHW is below `dhw_min_c`. An unwired temperature is not checked.",
                        ],
                        [
                            "veto_stale",
                            "A wired temperature has not changed for `max_age_min` (frozen sensor; 0 = off).",
                        ],
                        [
                            "veto_data",
                            "DATA_OK is false (wire IN_REAL.VALID with `stale_min`, or THERMAL_PLAN.VALID).",
                        ],
                        [
                            "min_run",
                            "With RUN wired (compressor running): no lock starts within `min_run_min` of the compressor start.",
                        ],
                        [
                            "min_off",
                            "With RUN wired: FORCE waits `min_off_min` after the compressor stop (boost meanwhile).",
                        ],
                    ],
                },
            },
            {
                "title": "Utility lock (EXT_LOCK)",
                "text": "- EXT_LOCK is the lock of the utility / control box: state 1 at once, whatever the requests are (also inside `boost_hold_min`).\n- The contacts show the lock as well (OR, never released). Several brands share the lock terminal with the utility signal: wire that signal to the heat pump directly, in parallel to YAAC's relay, and only report it to EXT_LOCK.\n- Its time counts into the single lock, the daily budget and the pause; an own lock may continue it only within `lock_max_min`. Without an own LOCK request the lock ends together with the external one.",
            },
            {
                "title": "§14a dimming (LIMIT)",
                "text": "LIMIT ends boost / force at once (no `boost_hold_min`) and never makes a lock: the control box dims normal operation itself. An invalid wired LIMIT counts as active with `invalid_inputs` safe (WHY `limit_invalid`).",
            },
            {
                "title": "Vetos against boost / force",
                "text": "Some vetoes also end boost / force at once (like LIMIT, without `boost_hold_min`) and refuse them while they apply; a lock request still follows the lock rules.\n\n- `veto_stale` and `veto_data`: stale or invalid data (see Safety vetoes).\n- `veto_room_max`: T_ROOM is at or above `room_max_c` (default 26 °C); it ends 0.3 K below. Not checked while COOL is true, because a hot room is no reason against cooling boost.\n- `veto_dhw_max`: T_DHW is at or above `dhw_max_c` (default 65 °C); it ends 2 K below.\n- `room_max_c` / `dhw_max_c` 0 = off; an unwired or unknown temperature is not checked.\n\nThe reasons are listed in WHY while BOOST or FORCE is requested.",
            },
            {
                "title": "Boost / force budgets",
                "text": "- `boost_max_min` (default 240 min): boost and force together last at most this long in a row (state 3 / 4).\n- `force_max_min` (default 60 min): force alone lasts at most this long in a row.\n- 0 = no limit.\n- When a budget is used up the state ends at once: force falls back to boost (WHY `force_max`), boost to normal (WHY `boost_max`).\n- The state stays refused until the request has ended once: BOOST and FORCE both false for `boost_max_min`, FORCE false for `force_max_min`.",
            },
            {
                "title": "Downtime and restart",
                "text": 'The wall time of the last run is retained. After a stop of the plan or of Home Assistant (a gap of more than 5 s beyond the normal step) the lock, boost and pause times are accounted with the real elapsed time: a restart 5 h into a 30 min lock finds the lock over and the pause running.\n\nThe relays are not touched by a stopped plan. Device-side measures cover that case, see the energy planner documentation (`docs/energy-planner.md`, "Device-side measures for the SG Ready relays"): on both relay channels of the Shelly set the power-on default `initial_state` to off and `auto_off` with a time at most `lock_max_min` (lock) or `boost_max_min` (boost / force); contacts normally open. The template `sg_ready_relays` ("SG Ready relays (fail-safe)") wires the block with two OUT_BOOL relays with `fallback` false and lists these settings in its note.',
            },
            {
                "title": "Heat-pump capabilities",
                "text": "The brand presets of the Settings kind SG Ready set these values and the installer information. A lock is planned by [[THERMAL_PLAN]] only with its `use_lock` (off by default: normal ↔ boost only).",
                "table": {
                    "head": ["Setting", "Effect"],
                    "rows": [
                        [
                            "`contacts`",
                            "bwp (1:0 = lock) or swapped (Mitsubishi, Panasonic, Stiebel: the other contact locks).",
                        ],
                        [
                            "`sg_states`",
                            "The states the heat pump supports; another one is never set: no lock without 1, FORCE gives boost without 4, BOOST / FORCE give normal without 3 (WHY unsupported). An EXT_LOCK the contacts cannot show ends boost / force like LIMIT.",
                        ],
                        [
                            "`lock_is_evu`",
                            "State 1 shares the utility terminal (Viessmann, Vaillant, Bosch/Buderus): 1 always counts as supported, and EXT_LOCK must be wired (else WHY shows evu_unwired).",
                        ],
                        [
                            "`floor_heating`",
                            "Never sets state 4, because some heat pumps drive the flow to its maximum there (e.g. 74 °C): FORCE gives boost (WHY floor).",
                        ],
                        ["`use_force`", "Off by default: FORCE gives boost."],
                    ],
                },
            },
            {
                "title": "Room setpoint raise (ROOM_OFS)",
                "text": "- ROOM_OFS stores heat in the rooms during boost / force: +`boost_room_k` (default 1 K) for the setpoint of the room thermostats while heating, −`boost_room_k` with COOL true (cooling season; only with `boost_cool`), else 0.\n- `boost_room_k` is the one room raise setting: set it to what really happens in boost / force (raised by YAAC through ROOM_OFS, or by the heat pump itself). [[THERMAL_PLAN]] plans with it.\n- Wire ROOM_OFS to HP_SIM.ROOM_OFS, or publish it (REF_OUT_REAL) and add it to the room setpoints with a REF_IN_REAL with `default` 0 and an ADD, so a missing offset counts as 0.",
            },
            {
                "title": "WHY",
                "text": "WHY starts with the state name (lock, normal, boost, force), followed by the reasons in parentheses, e.g. `normal (off)`. The vetoes are listed while a lock is requested or an external lock runs.",
                "table": {
                    "head": ["Code", "Meaning"],
                    "rows": [
                        ["ext_lock", "A utility lock is reported on EXT_LOCK (state 1)."],
                        ["off", "EN is false."],
                        ["en_invalid", "EN is wired and invalid (`invalid_inputs` safe): state 2."],
                        ["limit", "LIMIT is active."],
                        [
                            "limit_invalid",
                            "LIMIT is wired and invalid: counts as active (`invalid_inputs` safe).",
                        ],
                        [
                            "ext_lock_invalid",
                            "EXT_LOCK is wired and invalid: boost / force end (`invalid_inputs` safe); no own lock follows.",
                        ],
                        ["veto_room", "Room veto (see Safety vetoes)."],
                        ["veto_dhw", "Tank veto."],
                        ["veto_stale", "Frozen sensor."],
                        [
                            "veto_data",
                            "DATA_OK is false or wired and invalid (`invalid_inputs` safe). Also ends boost / force.",
                        ],
                        ["veto_room_max", "T_ROOM at or above `room_max_c`: boost / force end."],
                        ["veto_dhw_max", "T_DHW at or above `dhw_max_c`: boost / force end."],
                        [
                            "boost_max",
                            "`boost_max_min` used up: refused until the request has ended.",
                        ],
                        [
                            "force_max",
                            "`force_max_min` used up: force gives boost until FORCE has ended.",
                        ],
                        [
                            "min_run",
                            "A lock may not start yet (minimum run time of the compressor).",
                        ],
                        ["min_off", "FORCE waits for the minimum off time of the compressor."],
                        ["floor", "FORCE with `floor_heating`: boost instead of 4."],
                        ["unsupported", "A request that `sg_states` cannot show."],
                        ["evu_unwired", "`lock_is_evu` is set but EXT_LOCK is not wired."],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "BOOST pulse of 5 min: boost stays for boost_hold_min = 20 min",
                "unit": "min",
                "steps": 30,
                "signals": [
                    {"name": "BOOST", "wave": "11111" + "0" * 25},
                    {
                        "name": "STATE",
                        "points": [[0, 2], [0, 3], [20, 3], [20, 2], [30, 2]],
                        "max": 4,
                    },
                ],
                "marks": [{"t": 20, "text": "boost_hold_min"}],
            },
            {
                "title": "LOCK permanently true: single lock, pause and daily budget",
                "unit": "10 min",
                "steps": 40,
                "signals": [
                    {"name": "LOCK", "wave": "000" + "1" * 37},
                    {
                        "name": "STATE",
                        "points": [
                            [0, 2],
                            [3, 2],
                            [3, 1],
                            [15, 1],
                            [15, 2],
                            [27, 2],
                            [27, 1],
                            [39, 1],
                            [39, 2],
                            [40, 2],
                        ],
                        "max": 4,
                    },
                ],
                "marks": [{"t": 15, "text": "lock_max_min"}, {"t": 27, "text": "lock_pause_min"}],
            },
        ],
        "example": [
            {
                "text": "Default settings (`hold_min` 10, `boost_hold_min` 20, `lock_max_min` 120, `lock_pause_min` 120, `lock_day_max_min` 360 min), `use_force` off, EN true:",
                "table": {
                    "head": ["t [min]", "Request", "STATE", "SG1:SG2", "Remark"],
                    "rows": [
                        ["0", "BOOST true", "3", "0:1", "Normal was held long ago: boost at once"],
                        ["5", "BOOST false", "3", "0:1", "Held for `boost_hold_min` = 20 min"],
                        ["20", "-", "2", "0:0", "Hold time over"],
                        ["30", "LOCK true", "1", "1:0", "A lock starts at once from normal"],
                        [
                            "150",
                            "LOCK still true",
                            "2",
                            "0:0",
                            "`lock_max_min` = 120 min used up; LOCK_LEFT = 240",
                        ],
                        [
                            "270",
                            "LOCK still true",
                            "1",
                            "1:0",
                            "`lock_pause_min` = 120 min over: second lock",
                        ],
                        [
                            "390",
                            "LOCK still true",
                            "2",
                            "0:0",
                            "Second lock used up; LOCK_LEFT = 120",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "EXT_LOCK": "Only report the utility signal here; wire the signal itself directly to the heat pump, in parallel to YAAC's relay.",
            "DATA_OK": "Wire IN_REAL.VALID (with `stale_min`) or THERMAL_PLAN.VALID.",
            "RUN": "Compressor feedback; it enables the minimum run / off time checks.",
            "ROOM_OFS": "Wire to HP_SIM.ROOM_OFS, or publish it (REF_OUT_REAL) and add it to the room setpoints.",
            "boost_max_min": "Boost + force in a row; used up = back to normal (WHY boost_max), refused until BOOST and FORCE have both ended once. 0 = no limit.",
            "force_max_min": "Force alone in a row; used up = boost (WHY force_max), refused until FORCE has ended once. 0 = no limit.",
            "room_max_c": "Upper veto with 0.3 K hysteresis (veto_room_max); not checked while COOL is true or T_ROOM is unwired. 0 = off.",
            "dhw_max_c": "Upper veto with 2 K hysteresis (veto_dhw_max); not checked while T_DHW is unwired. 0 = off.",
            "invalid_inputs": "safe: invalid LIMIT = dimming, invalid EXT_LOCK ends boost / force, invalid EN = off, invalid DATA_OK = veto_data. ignore: as if not limited, not locked, enabled, data ok.",
        },
        "invalid": "An invalid or unwired T_ROOM / T_DHW (−273) is not checked. An invalid LOCK, BOOST, FORCE or COOL counts as false (not requested); an invalid RUN is not checked. A wired but invalid LIMIT, EXT_LOCK, EN or DATA_OK is handled by the setting `invalid_inputs`:\n\n- `safe` (default): LIMIT counts as §14a dimming (WHY `limit_invalid`), EXT_LOCK as a possible utility lock (boost / force end, WHY `ext_lock_invalid`), EN as off (state 2, WHY `en_invalid`) and DATA_OK as not ok (WHY `veto_data`). An own lock is never derived from LIMIT or EXT_LOCK: the real lock is hardwired.\n- `ignore`: not limited, not locked, enabled, data ok (the earlier behaviour).\n\nAn unwired LIMIT, EXT_LOCK, EN or DATA_OK keeps its constant (not limited, not locked, enabled, data ok); a wired input that has no value yet at the start counts as invalid.",
        "start": "The state machine (state, time in the state, running lock, lock time of today, pause, external-lock flag) is retained: after a restart the hold times, the lock budget and the pause continue. The compressor times (RUN) and the temperature ages are not retained; an unknown RUN history counts as long ago.",
        "see": ["THERMAL_PLAN", "HP_SIM", "ROOM_RAISE"],
    },
    "THERMAL_PLAN": {
        "description": "Plans the SG Ready state of a heat pump for every stage over the price, PV and weather forecast. Heat is stored in cheap hours (boost) and the heat pump is locked in dear ones, as long as the room stays in its comfort band and the tank above its minimum. LOCK, BOOST and FORCE drive [[SG_READY]]; USED passes the planned power on to lower planners.",
        "function": [
            {
                "title": "Stages and goal",
                "text": "- One state per stage: 15 min for 8 h, then hourly up to 36 h.\n- Boost stores heat: room setpoint + `boost_room_k` of the SG Ready settings, tank to its boost temperature.\n- The room has to stay in its comfort band T_SET − `comfort_low_k` … T_SET + `comfort_high_k` and the tank above its minimum.",
            },
            {
                "title": "Model and rules",
                "text": "- The model is the building and heat-pump settings (BUILDING, HP, the same ones as HP_SIM).\n- The SG Ready rules (SG: hold times, single lock, pause, daily lock budget) are kept along the plan.\n- Only the states of SG `sg_states` are planned.\n- No state 4 with SG `floor_heating`, or when SG `force_flow_max_c` is above 45 °C and the HP heating curve is a floor heating one (`flow_at_m12` up to 35 °C).\n- FORCE is planned only with `use_force`, at a price up to `force_below_ct`. A lock is planned only with `use_lock` (off by default: normal ↔ boost only).",
            },
            {
                "title": "Cost",
                "text": "- Each stage costs what the heat-pump power costs on the ledger: surplus PV first, then grid.\n- Plus `penalty_ct_kh` per K·h outside the comfort band (`penalty_dhw_ct_kh` for the tank below its minimum) and `switch_ct` per change.\n- A plan saving less than `min_saving_ct` against plain operation stays all normal (WHY no_gain).",
            },
            {
                "title": "Season",
                "text": "The setting `season` is auto, heating, off or cooling. With `auto` the block takes the mean outdoor forecast (T_OUT_FC, else T_OUT) over the next `season_h` hours: heating below `heat_limit_c`, ending above heat_limit_c + `season_hyst_k`; with `cool_limit_c` cooling above it, ending below cool_limit_c − season_hyst_k. COOL forces cooling.",
                "table": {
                    "head": ["Season", "SEASON", "Planned"],
                    "rows": [
                        ["Heating", "1", "Hot water and rooms (comfort band)."],
                        [
                            "Hot water only",
                            "0",
                            "Between the limits: the rooms get no planned heat.",
                        ],
                        [
                            "Cooling",
                            "−1",
                            "Cooling itself is not modelled: the plan covers the hot water only.",
                        ],
                    ],
                },
            },
            {
                "title": "Re-planning",
                "text": "- At a new stage after `replan_min`.\n- When the room is more than `replan_dev_k` off the plan or the SG state is not the planned one.\n- At once on changed prices, settings, season, TAKEN or PV forecast.\n- A plan older than `plan_max_age_min` (solver failing) gives plain operation (WHY stale_plan, VALID false).",
            },
            {
                "title": "Safety",
                "text": "- EXT_LOCK (utility lock running) fixes the stages up to `lock_max_min` after its start to lock and counts them into the SG budget. With `use_lock` an own lock may only continue it within the SG limits.\n- LIMIT (§14a dimming) plans no boost / force for `limit_h` and caps the extra import of the heat pump there at LIMIT_W. Normal operation is never refused by the cap and never becomes a lock.",
            },
            {
                "title": "Outputs",
                "text": "- LOCK / BOOST / FORCE go to SG_READY; its STATE and LOCK_LEFT come back (SG_STATE, LOCK_LEFT).\n- USED = TAKEN + the planned heat-pump power (hold flags of TAKEN passed on) for lower planners.\n- BOOST_H tells how long the running boost block still lasts (for ROOM_RAISE).",
            },
            {
                "title": "WHY",
                "table": {
                    "head": ["Code", "Meaning"],
                    "rows": [
                        ["plan", "A plan with a saving exists (heating season)."],
                        ["no_gain", "The saving is below `min_saving_ct`: all normal."],
                        ["hot_water", "Plan (or no gain) in the hot-water-only season."],
                        ["cooling", "Plan (or no gain) in the cooling season."],
                        ["no_data", "The ledger has neither prices nor PV: all normal."],
                        ["infeasible", "No feasible plan was found: all normal."],
                        ["off", "EN is false: no plan, all requests off."],
                        ["no_model", "Building or heat-pump model missing."],
                        ["no_room", "Room temperature not known (VALID false)."],
                        ["no_weather", "Neither T_OUT nor a forecast."],
                        ["wait", "The first plan is still being computed."],
                        ["stale_plan", "The plan is older than `plan_max_age_min` (VALID false)."],
                    ],
                },
            },
            {
                "title": "PLAN fields",
                "table": {
                    "head": ["Field", "Content"],
                    "rows": [
                        ["t0", "Start of the first stage (s)."],
                        [
                            "n, step",
                            "Number of the fine and coarse stages and their lengths (900 s, 3600 s).",
                        ],
                        ["a", "SG state per stage."],
                        ["t_room, t_dhw", "Predicted room and tank temperature per stage."],
                        ["p", "Electric power of the heat pump per stage (W)."],
                        ["season", "Season (1, 0, −1)."],
                        ["money", "Energy cost (ct)."],
                        ["cost", "Cost including penalties, switching and end value (ct)."],
                        ["saving", "Saving against plain operation (ct)."],
                        ["why", "Reason as in WHY."],
                        ["assumed", "Assumptions made for missing inputs."],
                    ],
                },
            },
        ],
        "example": [
            {
                "title": "Season detection with the defaults",
                "text": "`season` auto, `heat_limit_c` 15 °C, `season_hyst_k` 1 K, no `cool_limit_c`:",
                "table": {
                    "head": ["Mean outdoor forecast [°C]", "Season before", "Season now"],
                    "rows": [
                        ["14", "any", "Heating"],
                        ["15.5", "Heating", "Heating (hysteresis up to 16 °C)"],
                        ["16.5", "Heating", "Hot water only"],
                        ["15.5", "Hot water only", "Hot water only"],
                        ["14.5", "Hot water only", "Heating"],
                    ],
                },
            },
            {
                "title": "Closed loop over 36 h (from a run of the blocks)",
                "text": "THERMAL_PLAN → [[SG_READY]] → [[HP_SIM]] with the presets house_10kw and hp_10kw, 0 °C outside, 300 W house load and `use_lock` on. The price per kWh is 18 ct from 01:00 to 05:00, 22 ct from 11:00 to 15:00, 45 ct from 17:00 to 21:00 and 30 ct otherwise. The energy cost of the heat pump over the 36 h:",
                "table": {
                    "head": ["Operation", "Energy cost [ct]", "Room temperature [°C]"],
                    "rows": [
                        ["Plain (EN false, always normal)", "2287", "20.86 … 21.01"],
                        ["Planned (EN true)", "2018", "20.77 … 21.02"],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "First 14 h of the planned run: the lock at 05:05 and the hot-water boost at 13:05 (the lock in the first hour is the start: the first plan is still being computed)",
                "unit": "h",
                "steps": 14,
                "signals": [
                    {
                        "name": "PRICE [ct]",
                        "points": [
                            [0, 30],
                            [1, 30],
                            [1, 18],
                            [5, 18],
                            [5, 30],
                            [11, 30],
                            [11, 22],
                            [14, 22],
                        ],
                        "max": 50,
                    },
                    {
                        "name": "SG STATE",
                        "points": [
                            [0, 2],
                            [0.25, 2],
                            [0.25, 1],
                            [1, 1],
                            [1, 2],
                            [5.083, 2],
                            [5.083, 1],
                            [7, 1],
                            [7, 2],
                            [10, 2],
                            [10, 1],
                            [11, 1],
                            [11, 2],
                            [13.083, 2],
                            [13.083, 3],
                            [13.583, 3],
                            [13.583, 2],
                            [14, 2],
                        ],
                        "max": 3,
                    },
                    {
                        "name": "P_EL [kW]",
                        "points": [
                            [0, 2.11],
                            [0.5, 0.01],
                            [1, 3.12],
                            [2, 3.66],
                            [3, 3.52],
                            [4, 3.07],
                            [5, 2.58],
                            [5.5, 0.01],
                            [6.5, 0.01],
                            [7, 3.1],
                            [8, 3.49],
                            [9, 3.43],
                            [9.5, 3.26],
                            [10, 0.01],
                            [10.5, 0.01],
                            [11, 3.03],
                            [13, 2.88],
                            [13.5, 4.61],
                            [14, 2.78],
                        ],
                        "max": 6,
                    },
                    {
                        "name": "T_DHW [°C]",
                        "points": [
                            [0, 50],
                            [6, 49],
                            [6.5, 47.2],
                            [7, 45.4],
                            [7.5, 43.6],
                            [8, 47.7],
                            [12, 47.1],
                            [13, 43.5],
                            [13.5, 56.3],
                            [14, 56.2],
                        ],
                        "max": 60,
                    },
                ],
                "marks": [{"t": 5.083, "text": "lock"}, {"t": 13.083, "text": "boost"}],
            }
        ],
        "port_notes": {
            "SPOT_SERIES": "With zero feed-in at negative prices the feed-in earns nothing in stages where the market price is below 0; missing = no effect.",
            "GRID": "§14a minimum power as a floor of LIMIT_W, feed-in limit and zero feed-in at negative spot prices; unwired = none.",
            "SG_STATE": "−1 = not known: the planner follows its own requests.",
        },
        "invalid": "T_ROOM or T_DHW of −273 means not known: without room temperature there is no plan (WHY no_room, VALID false); a missing tank temperature is taken at its lower switching point. Without T_OUT and T_OUT_FC there is no plan (no_weather). A missing SUN_FC counts as 0.",
        "start": "Only the season (with its hysteresis) is retained. The plan itself is computed again after a start (WHY wait until it is ready).",
        "see": ["SG_READY", "HP_SIM", "ROOM_RAISE", "BATTERY_STRATEGY"],
    },
    "BATTERY_STRATEGY": {
        "description": "Chooses the operating mode of a home battery from state of charge, price series and the expected demand: self-consumption, charge from the grid in cheap hours, hold the charge for an expensive peak and, in the planned strategy, no charge or export. With a PV forecast wired it plans by dynamic programming; without it a rule heuristic decides.\n\nThe block outputs a mode only: mapping it to an inverter (select entity, Modbus register) is wiring in the plan. It never regulates zero export (the storage does).",
        "function": [
            {
                "title": "Modes",
                "table": {
                    "head": ["MODE", "Name", "Meaning"],
                    "rows": [
                        ["0", "auto", "Self-consumption."],
                        [
                            "1",
                            "grid_charge",
                            "Charge from the grid (CHARGE), up to TARGET_SOC with P_SET.",
                        ],
                        ["2", "hold", "Hold the charge, no discharge (HOLD)."],
                        ["3", "no_charge", "Discharge only (NO_CHARGE); planned strategy only."],
                        [
                            "4",
                            "export",
                            "Export to the grid; planned strategy only, and only with `allow_export`.",
                        ],
                    ],
                },
            },
            {
                "title": "Planned strategy (PV forecast wired)",
                "text": "Dynamic programming over the planner stages: 15 min for 8 h, then hourly up to `horizon_h`. The modes 0 to 4 are planned on 41 SoC points from the floor (soc_min or soc_reserve) to soc_max.",
                "sub": [
                    {
                        "title": "Cost",
                        "text": "- Each stage costs its grid exchange on the ledger: LOAD + TAKEN − PV; surplus at the lost FEED_IN, import at the price, export at FEED_IN up to `export_max_w`.\n- Plus `cycle_ct` per discharged kWh and `switch_ct` per mode change.\n- Energy left at the end is worth the median price less `cycle_ct`.",
                    },
                    {
                        "title": "Constraints",
                        "text": "- Grid charging only where `grid_charge` and MiSpeL allow it.\n- In stages in which a higher planner (EV_PLAN) charges a car from the grid (`hold` flags of TAKEN) no discharge is allowed, unless `ev_from_battery`.\n- Under LIMIT the grid charge is capped at LIMIT_W.",
                    },
                    {
                        "title": "Re-planning",
                        "text": "Every stage, on changed inputs / settings, TAKEN or PV (`slots.changed`) and when the SoC is more than 3 % off the course. The mode of the current stage comes from a look-ahead on the solved values from the real SoC (WHY plan:auto, plan:grid_charge, plan:hold, plan:no_charge, plan:export).",
                    },
                ],
            },
            {
                "title": "Rule heuristic (no PV forecast)",
                "text": "Chunks of `slot_min` over `horizon_h`. The first rule that applies decides:\n\n1. Negative price (`neg_charge`): charge, or hold when grid charging is not allowed (rule:negative_price).\n2. Charge from the grid in the cheapest chunks before the expensive peak, when the price difference beats the losses (`efficiency`) plus `spread_min` and the demand until then is not covered by the battery and PV_REST: MODE 1 (rule:cheap_slot).\n3. Hold the charge through cheaper hours when it cannot cover all peak hours: MODE 2 (rule:hold_for_peak).\n4. Otherwise self-consumption: MODE 0.\n\nThe heuristic never discharges into the grid.",
            },
            {
                "title": "MiSpeL and grid charging",
                "text": "Grid charging needs `grid_charge` and the MiSpeL option below. The MiSpeL accounting (flat: yearly feed-in budget; delimitation: green / grey share) is not implemented yet.",
                "table": {
                    "head": ["MiSpeL option", "Grid charging"],
                    "rows": [
                        ["exclusive", "Never (default)."],
                        ["delimitation", "Yes."],
                        ["flat", "Only with `pv_kwp`; without it flat acts like exclusive."],
                    ],
                },
            },
            {
                "title": "Limits and hold time",
                "text": "- Under LIMIT (§14a) P_SET is at most LIMIT_W; below 100 W the block holds instead (MODE 2, WHY limit).\n- A mode is kept at least `mode_hold_min`. Negative price, HOLD_IN and missing data act at once.\n- HOLD_IN holds the charge (mode 2) at once, e.g. while an EV charges fast.",
            },
            {
                "title": "WHY",
                "table": {
                    "head": ["Code", "Meaning"],
                    "rows": [
                        [
                            "plan:auto",
                            "Planned: auto. Likewise plan:grid_charge, plan:hold, plan:no_charge and plan:export.",
                        ],
                        [
                            "rule:cheap_slot",
                            "Heuristic: grid charge in a cheap chunk before the peak.",
                        ],
                        ["rule:hold_for_peak", "Heuristic: hold the charge for the peak."],
                        [
                            "rule:negative_price",
                            "Heuristic: negative price (charge, or hold when grid charging is not allowed).",
                        ],
                        ["rule:self_consumption", "Heuristic: self-consumption."],
                        ["mode_hold", "The old mode is kept for `mode_hold_min`."],
                        ["hold_in", "HOLD_IN is true."],
                        ["limit", "LIMIT leaves less than 100 W for charging: hold."],
                        [
                            "limit_invalid",
                            "Like limit, but the wired LIMIT is invalid (`invalid_inputs` safe).",
                        ],
                        ["no_data", "SOC missing or fewer than two prices: MODE 0, VALID false."],
                        ["off", "EN is false: MODE 0."],
                        ["en_invalid", "The wired EN is invalid (`invalid_inputs` safe): MODE 0."],
                    ],
                },
            },
            {
                "title": "PLAN fields",
                "table": {
                    "head": ["Field", "Content"],
                    "rows": [
                        ["t0", "Start of the first stage (s)."],
                        [
                            "n, step",
                            "Number of the fine and coarse stages and their lengths (900 s, 3600 s).",
                        ],
                        ["a", "Mode per stage."],
                        ["p", "Battery power per stage (W)."],
                        ["s", "SoC at each stage start (%)."],
                        ["cost, saving", "Cost and saving against no battery (ct)."],
                        ["assumed", "Assumptions made for missing inputs."],
                    ],
                },
            },
        ],
        "example": [
            {
                "text": "Hourly prices from now: 10, 10, 40, 40, 40, 40 ct/kWh, then 20 ct/kWh; LOAD 1000 W, battery 10 kWh with the default settings (MiSpeL exclusive unless noted):",
                "table": {
                    "head": ["Case", "MODE", "TARGET_SOC [%]", "P_SET [W]", "WHY"],
                    "rows": [
                        ["SOC 10 %, MiSpeL delimitation", "1", "100", "3000", "rule:cheap_slot"],
                        ["SOC 10 %", "0", "10", "0", "rule:self_consumption"],
                        ["SOC 50 %", "2", "50", "0", "rule:hold_for_peak"],
                        [
                            "SOC 50 %, now is the first peak hour",
                            "0",
                            "50",
                            "0",
                            "rule:self_consumption",
                        ],
                        [
                            "SOC 50 %, price −5 ct now, delimitation",
                            "1",
                            "100",
                            "3000",
                            "rule:negative_price",
                        ],
                        ["SOC 50 %, price −5 ct now", "2", "50", "0", "rule:negative_price"],
                    ],
                },
            }
        ],
        "port_notes": {
            "LIMIT_W": "Default 4200 W = 4.2 kW per device. With an EMS the guaranteed power is the pooled sum formula (§14a), not 4.2 kW per device.",
            "SPOT_SERIES": "With zero feed-in at negative prices the feed-in earns nothing in stages where the market price is below 0; missing = no effect.",
            "GRID": "§14a minimum power as a floor of LIMIT_W, feed-in limit and zero feed-in at negative spot prices; unwired = none.",
        },
        "invalid": "A missing SOC (also unwired, −1) or fewer than two prices gives MODE 0 and VALID false (no_data). An unwired PV selects the rule heuristic. LIMIT_W below 100 W holds instead of grid charging. With `invalid_inputs` safe (default) an invalid LIMIT counts as active (P_SET capped at LIMIT_W; WHY limit_invalid when it holds) and an invalid EN as off (MODE 0, WHY en_invalid); with `ignore` LIMIT counts as not active and EN as on. An unwired LIMIT or EN keeps its constant (not limited, enabled); a wired input that has no value yet at the start counts as invalid.",
        "start": "The mode, the time in the mode and the target SoC are retained, so `mode_hold_min` continues after a restart. The plan is computed again.",
        "see": ["BAT_SIM", "THERMAL_PLAN"],
    },
    "STAGES": {
        "description": "Runs a drive with up to four stages: heating rod elements on contactors, pump or fan speeds, compressor or ventilation stages, or one stepless controller (**PCT**, mode analog). The power comes from a surplus budget (BUDGET, load chain) or from a demand (DEMAND). Delays, minimum times, a switch-on limit and a temperature limit protect the drive.",
        "function": [
            {
                "title": "Stages and switching",
                "text": "Settings `stages` (1–4), powers `p1`–`p4` and `switching`:",
                "table": {
                    "head": ["`switching`", "Stage k", "Example"],
                    "rows": [
                        ["cumulative", "Q1 … Qk are on.", "3×1 kW heating rod: 1, 2, 3 kW."],
                        [
                            "selector",
                            "Only Qk is on (a speed switch); p_k is the power at speed k.",
                            "Pump with 3 speeds.",
                        ],
                        [
                            "binary",
                            "Every combination; the stage is the bit mask Q1 = 1, Q2 = 2, Q3 = 4, Q4 = 8.",
                            "500 / 1000 / 2000 W → 0–3500 W in 500 W steps.",
                        ],
                    ],
                },
            },
            {
                "title": "Budget mode (DEMAND unwired)",
                "text": "- The largest stage that fits BUDGET is selected.\n- A small shortfall (`hyst_w`) keeps the stage.\n- REST = BUDGET − P_ON passes the rest on (load chain).\n- A negative BUDGET counts as 0 W.\n- With P_ACT (≥ 0) the measured power counts for P_ON and REST.",
            },
            {
                "title": "Demand mode (DEMAND wired)",
                "text": "For pumps and fans that are not driven by surplus.\n\n- DEMAND in % of the top stage: stage k from k/n × 100 %, down only `hyst_pct` below it.\n- Or as a stage number (`demand_unit`).\n- An invalid DEMAND switches off.",
            },
            {
                "title": "Delays and minimum times",
                "text": "- Up changes wait `up_delay_s`, down changes `down_delay_s`.\n- `hold_s` must have passed since the last change.\n- An output stays on at least `min_on_s` and off at least `min_off_s`.\n- `max_starts_h` limits the switch-ons per hour (wear; 0 = no limit).",
            },
            {
                "title": "Safety and overrides",
                "text": "- T ≥ T_MAX switches off at once, until T ≤ T_MAX − `t_hyst`.\n- An invalid T and EN false also switch off at once (minimum on times do not hold).\n- Unwired T = 0 °C: no temperature limit from YAAC. A heating rod's own thermostat must limit the tank.\n- FORCE = top stage / 100 % at once (no up delay); minimum times, T_MAX and LIMIT still hold.\n- LIMIT (§14a): at most max(BUDGET, LIMIT_W); a stage above it is reduced at once, without delays and minimum times.",
            },
            {
                "title": "Analog mode",
                "text": "PCT is calculated from BUDGET / top power or from DEMAND, rounded down to `pct_step`, 0 below `pct_min`, and changed at most every `hold_s`. Q1 is the enable contact.",
            },
            {
                "title": "Heating rod installation",
                "text": "- Use contactors (AC-1), never the relay of a smart plug.\n- The safety temperature limiter stays hardwired.\n- Single-phase elements above 4.6 kVA per phase are not allowed.\n- Use burst-fire controllers, not phase-angle ones.",
            },
        ],
        "timing": [
            {
                "title": "Cumulative 3 × 1 kW, up_delay_s = down_delay_s = 30 s, hyst_w = 100 W",
                "unit": "s",
                "steps": 180,
                "signals": [
                    {
                        "name": "BUDGET",
                        "points": [
                            [0, 0],
                            [0, 2500],
                            [40, 2500],
                            [40, 1950],
                            [100, 1950],
                            [100, 1800],
                            [180, 1800],
                        ],
                        "max": 3000,
                    },
                    {
                        "name": "STAGE",
                        "points": [[0, 0], [30, 0], [30, 2], [130, 2], [130, 1], [180, 1]],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 30, "text": "up_delay_s"}, {"t": 130, "text": "down_delay_s"}],
            }
        ],
        "example": [
            {
                "text": "Heating rod 3 × 1 kW, `switching` cumulative, default delays (`up_delay_s` 30, `down_delay_s` 30, `hold_s` 60, `hyst_w` 100), T below T_MAX:",
                "table": {
                    "head": ["t [s]", "BUDGET [W]", "STAGE", "P_ON [W]", "REST [W]", "Remark"],
                    "rows": [
                        ["0", "2500", "0", "0", "2500", "`up_delay_s` runs"],
                        ["30", "2500", "2", "2000", "500", "Largest stage that fits"],
                        [
                            "40",
                            "1950",
                            "2",
                            "2000",
                            "−50",
                            "Shortfall 50 W within `hyst_w`: stage kept",
                        ],
                        [
                            "100",
                            "1800",
                            "2",
                            "2000",
                            "−200",
                            "Shortfall above `hyst_w`: `down_delay_s` runs",
                        ],
                        ["130", "1800", "1", "1000", "800", "Stage 1 (Q1)"],
                    ],
                },
            }
        ],
        "port_notes": {
            "T": "Unwired = 0 °C (no limit from YAAC); an invalid T switches the drive off.",
            "LIMIT": "At most max(BUDGET, LIMIT_W); a stage above it is reduced at once, also with FORCE.",
        },
        "invalid": "An invalid BUDGET counts as 0 W and REST is invalid. A wired but invalid DEMAND switches the drive off. An invalid T or T_MAX switches off (temperature limit active). An invalid FORCE counts as false and an invalid P_ACT as not measured. With `invalid_inputs` safe (default) an invalid LIMIT counts as active (a stage above max(BUDGET, LIMIT_W) is reduced at once) and an invalid EN as off (switches off at once); with `ignore` LIMIT counts as not active and EN as on. An unwired LIMIT or EN keeps its constant (not limited, enabled); a wired input that has no value yet at the start counts as invalid.",
        "start": "The outputs, the running times of the outputs (minimum on / off times) and the switch-ons of the last hour are retained: after a restart the drive keeps its stage and the minimum times continue.",
        "see": ["SG_READY"],
    },
    "HP_SIM": {
        "description": "Simulated heat pump with hot-water tank and house. It is a simulation model, not a driver for a real device: the SG Ready contacts SG1 / SG2 (from [[SG_READY]]) select the state, power, heat and temperatures come out. Plants, backtests and test rigs use it in place of the real heat pump.",
        "function": [
            {
                "title": "SG Ready states",
                "text": "The contacts are decoded to a state (STATE); `swap` exchanges SG1 and SG2 as on SG_READY.",
                "table": {
                    "head": ["State", "Behaviour"],
                    "rows": [
                        ["1 lock", "Compressor off at once; a start is blocked."],
                        ["2 normal", "Normal setpoints."],
                        [
                            "3 boost",
                            "Raised setpoints: tank to dhw_set + boost_dhw_k, flow + boost_flow_k at a worse COP.",
                        ],
                        [
                            "4 force",
                            "As boost, with force_dhw_k and the electric heater force_heater_w.",
                        ],
                    ],
                },
            },
            {
                "title": "Hot water and rooms",
                "text": "- Hot water has priority: two-point control between dhw_set − dhw_hyst and dhw_set. In boost / force charging starts 1 K below the raised setpoint.\n- The rooms are heated to T_SET + ROOM_OFS. Wire SG_READY.ROOM_OFS here for the room raise in boost / force; an older plan's heat_pump `room_ofs_k` still raises them itself.\n- The heat modulates down to mod_min_pct of the capacity and cycles below it with min_run_min / min_off_min.\n- T_FLOW is the tank temperature + 5 K while charging, else the heating curve.",
            },
            {
                "title": "Model and time",
                "text": "- The building (Settings block of kind Building, tau_h and k_h required) and the heat pump (kind Heat pump) use the same model as the planner.\n- The block integrates in steps of `step_s` (simulated seconds); `time_scale` > 1 runs faster than the clock, for test rigs.\n- After a gap of more than 2000 steps the state is held.\n- `noise_k` adds noise to T_ROOM.",
            },
            {
                "title": "Operating mode (MODE)",
                "table": {
                    "head": ["MODE", "Meaning"],
                    "rows": [["0", "Off"], ["1", "Heating"], ["2", "Hot water"], ["3", "Heater"]],
                },
            },
        ],
        "timing": [
            {
                "title": "Step response (from a run): normal, boost at 1 h, lock at 3 h, normal again at 4 h; house_10kw, hp_10kw, 0 °C outside, tank 50 °C",
                "unit": "h",
                "steps": 6,
                "signals": [
                    {
                        "name": "STATE",
                        "points": [[0, 2], [1, 2], [1, 3], [3, 3], [3, 1], [4, 1], [4, 2], [6, 2]],
                        "max": 3,
                    },
                    {
                        "name": "P_EL [kW]",
                        "points": [
                            [0, 2.11],
                            [0.5, 2.59],
                            [1, 2.8],
                            [1, 5.44],
                            [1.25, 3.28],
                            [2, 3.5],
                            [2.75, 3.43],
                            [3, 3.43],
                            [3, 0.02],
                            [4, 0.02],
                            [4, 3.22],
                            [5, 3.33],
                            [6, 3.15],
                        ],
                        "max": 6,
                    },
                    {
                        "name": "T_FLOW [°C]",
                        "points": [
                            [0, 38.3],
                            [1, 38.3],
                            [1, 54.8],
                            [1.25, 43.3],
                            [3, 43.3],
                            [3, 38.3],
                            [6, 38.3],
                        ],
                        "max": 60,
                    },
                    {
                        "name": "T_DHW [°C]",
                        "points": [[0, 50], [1, 49.8], [1.25, 56.2], [3, 55.9], [6, 55.3]],
                        "max": 60,
                    },
                ],
                "marks": [
                    {"t": 1, "text": "boost"},
                    {"t": 3, "text": "lock"},
                    {"t": 4, "text": "normal"},
                ],
            }
        ],
        "example": [
            {
                "title": "Boost, lock and normal (the same run)",
                "text": "Heating mode (MODE 1) holds the room near 21 °C. The boost starts hot-water charging (MODE 2): the flow is the tank temperature + 5 K at a worse COP, the tank is charged to dhw_set + boost_dhw_k, then the heat pump heats the rooms again at the raised flow temperature (COP 2.47 instead of 2.70). The lock stops the compressor at once (MODE 0, only 15 W remain).",
                "table": {
                    "head": [
                        "t [h]",
                        "STATE",
                        "MODE",
                        "P_EL [W]",
                        "Q [W]",
                        "COP",
                        "T_FLOW [°C]",
                        "T_ROOM [°C]",
                        "T_DHW [°C]",
                    ],
                    "rows": [
                        ["0.00", "2 normal", "1", "2106", "5516", "2.70", "38.3", "21.00", "50.0"],
                        ["1.00", "3 boost", "2", "5437", "11250", "2.09", "54.8", "20.88", "49.8"],
                        ["1.25", "3 boost", "1", "3281", "7963", "2.47", "43.3", "20.86", "56.2"],
                        ["2.00", "3 boost", "1", "3500", "8504", "2.47", "43.3", "20.83", "56.1"],
                        ["3.00", "1 lock", "0", "15", "0", "0", "38.3", "20.85", "55.9"],
                        ["4.00", "2 normal", "1", "3216", "8511", "2.70", "38.3", "20.83", "55.7"],
                    ],
                },
            }
        ],
        "invalid": "With T_OUT invalid the outputs hold their last values and VALID is false. The same happens while the building model (tau_h, k_h) or the heat-pump settings are missing or invalid.",
        "start": "Room and tank temperature, compressor state and the tank charging state are retained: the simulation continues after a restart.",
        "see": ["SG_READY", "THERMAL_PLAN", "BAT_SIM", "EV_SIM"],
    },
    "BAT_SIM": {
        "description": "Simulated home battery. It is a simulation model, not a driver for a real device: it regulates self-consumption itself and follows the MODE of [[BATTERY_STRATEGY]]. GRID closes the household balance of a simulation.",
        "function": [
            {
                "title": "Modes",
                "text": "r = LOAD − PV is the residual (positive: the house needs power).",
                "table": {
                    "head": ["MODE", "Behaviour"],
                    "rows": [
                        ["0 auto", "Charge from surplus, discharge into demand."],
                        [
                            "1 grid charge",
                            "Charge with P_SET (or p_charge_w) up to TARGET_SOC, regardless of r. At the target: hold, surplus still charges.",
                        ],
                        ["2 hold", "No discharge; surplus still charges."],
                        ["3 no charge", "No charging; demand still discharges."],
                        [
                            "4 export",
                            "Discharge with P_SET (or p_discharge_w) regardless of demand.",
                        ],
                    ],
                },
            },
            {
                "title": "Regulation and limits",
                "text": "- The self-consumption control follows the residual LOAD − PV with a first-order response `tau_s`.\n- Limits soc_min / soc_reserve / soc_max, powers, efficiency (√ for charging and discharging) and standby loss come from a Settings block of kind Battery. No mode charges faster than p_charge_w.\n- P_SET is a magnitude in W: unwired (−1) = the maximum power of the mode, 0 = 0 W.\n- GRID = LOAD − PV + P_BAT (+ = import).\n- `time_scale` > 1 runs faster than the clock; the integration step is `step_s`.",
            },
        ],
        "example": [
            {
                "text": "10 kWh battery with the default settings (p_charge_w = p_discharge_w = 3000 W), `tau_s` 0, SOC 50 %:",
                "table": {
                    "head": ["PV [W]", "LOAD [W]", "MODE", "P_SET [W]", "P_BAT [W]", "GRID [W]"],
                    "rows": [
                        ["0", "1000", "0", "-", "−1000", "0"],
                        ["4000", "1000", "0", "-", "3000", "0"],
                        ["4000", "1000", "3", "-", "0", "−3000"],
                        ["0", "1000", "2", "-", "0", "1000"],
                        ["0", "1000", "1", "1500", "1500", "2500"],
                        ["4000", "1000", "4", "2000", "−2000", "−5000"],
                    ],
                },
            }
        ],
        "invalid": "With PV or LOAD invalid the battery goes on with 0 W for the missing value and VALID is false. An invalid MODE counts as 0.",
        "start": "State of charge, battery power and the energy counters E_IN / E_OUT are retained. After a gap of too many steps (restart) the state is held.",
        "see": ["BATTERY_STRATEGY", "HP_SIM", "EV_SIM"],
    },
    "EV_SIM": {
        "description": "Simulated car with wallbox. It is a simulation model, not a driver for a real device: it charges with the offered current and phases, drives away by a weekly program and comes back with less charge.",
        "function": [
            {
                "title": "Charging power",
                "text": "- The car takes min(AMPS, car_amps_max) × volt × min(PHASES, car_phases) after a ramp (`ramp_s`).\n- Nothing below 6 A or when full.\n- Above `taper_soc` the power falls linearly to 10 % at 100 %.\n- Capacity, efficiency and volt come from a Settings block of kind EV charger at CFG.",
            },
            {
                "title": "Trips and plug",
                "text": "- The car is away by `home_program` (weekly program, 1 = home, 0 = away; empty = always home) and comes back with `trip_kwh` less.\n- PLUG false unplugs it (CONNECTED false).\n- E counts the energy of the session since the car was plugged in.",
            },
            {
                "title": "Phase change",
                "text": "A change of PHASES while charging puts the box into FAULT for 60 s, as real boxes do. It tests the setting phase_pause_s of the charger.",
            },
            {
                "title": "Time",
                "text": "`time_scale` > 1 runs faster than the clock; the integration step is `step_s`.",
            },
        ],
        "example": [
            {
                "text": "Steady power after the ramp, `taper_soc` 90 %, 230 V:",
                "table": {
                    "head": ["AMPS", "PHASES", "car_phases", "SOC [%]", "P [W]"],
                    "rows": [
                        ["16", "3", "3", "50", "11040"],
                        ["10", "1", "3", "50", "2300"],
                        ["16", "3", "1", "50", "3680"],
                        ["5", "3", "3", "50", "0"],
                        ["16", "3", "3", "95", "6072"],
                    ],
                },
            }
        ],
        "invalid": "An invalid AMPS counts as 0 A, an invalid PHASES as 3, an invalid ENABLE as false and an invalid PLUG as true.",
        "start": "State of charge, power, session energy, home / plugged state and a running FAULT time are retained.",
        "see": ["BAT_SIM", "HP_SIM"],
    },
}
