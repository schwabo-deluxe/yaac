# ruff: noqa: E501  (text data)
"""Documentation of the energy chain blocks (EV charging, load chain, prices, counter, forecast)
in English; German in ``de_energy2``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

#: hourly example prices of PRICE_WINDOW (ct/kWh): cheap at 03-04 and 13-14, expensive in the evening
_DAY_PRICES = [
    30,
    25,
    20,
    10,
    12,
    20,
    30,
    35,
    32,
    28,
    26,
    24,
    22,
    15,
    16,
    22,
    28,
    38,
    40,
    36,
    32,
    30,
    28,
    27,
]

DOCS: dict[str, dict[str, Any]] = {
    "POWER_BALANCE": {
        "description": "The power balance turns the reading of the grid meter into the **budget** for a chain of surplus loads (heating rod, wallbox, heat pump, ...). It adds back what the controlled loads draw themselves, so that switching a load does not change the balance, smooths the result over a time window and adds the grid import that the loads may use on top of the surplus. The budget goes to the first [[LOAD_SWITCH]] or [[EV_CHARGER]] of the chain.",
        "function": [
            {
                "title": "Sign convention",
                "text": "- Grid power: positive = import, negative = export (the total power of the meter, e.g. a Shelly Pro 3EM).\n- Battery power: positive = charging, negative = discharging.\n- Budgets and load powers are always 0 or more, all values in W.\n- A meter with the opposite sign is inverted with the setting `invert` (grid) or `bat_invert` (battery), never with a negative constant.",
            },
            {
                "title": "Surplus",
                "text": "RAW is the surplus without smoothing:",
                "sub": [
                    {
                        "text": "RAW = export + ALREADY + counted battery charging power - battery discharging power - RESERVE\n\n- export is the negated grid power (`invert` applied).\n- ALREADY is what the controlled loads draw now (the sum of their P_ON). It is added back so that a load which switches on does not reduce the surplus it is supplied from.\n- Battery charging power counts with `bat_share` percent (0 = the battery is ignored while charging, 100 = fully counted as surplus). Battery discharging power is subtracted, unless `allow_discharge` is set.\n- RESERVE is power that is kept free: it stays as export or goes to the battery.",
                    }
                ],
            },
            {
                "title": "Smoothing",
                "text": "SURPLUS is the time-weighted moving average of RAW over the last `avg_s` seconds. The sum is averaged, not the parts: when a load switches on, ALREADY rises at once and GRID a moment later, and the average shows no dip. The result is rounded to a multiple of `round_w`. With `avg_s` 0 the raw value is passed on.\n\nAfter a start or after GRID was invalid the window is empty: the first value counts at once and the average grows to `avg_s`.",
            },
            {
                "title": "Budget and grid import",
                "text": "BUDGET = max(SURPLUS, 0) + the allowed import. The allowed import is IMPORT_MAX (0 or more), for example while the electricity price is cheap; 0 = surplus only.\n\nWhile the signal LIMIT (§14a, contact of the control box) is on, the import part is capped at LIMIT_W. Only the grid power of the controlled loads is limited, the household demand is not.",
            },
            {
                "title": "Flags EXPORT and IMPORT",
                "text": "Both are derived from the smoothed grid power. EXPORT turns on when the export reaches the threshold `thresh_w` and off when it is 0 again; IMPORT behaves the same for the import. The two are never on at the same time.",
            },
            {
                "title": "Wiring of the chain",
                "text": "- BUDGET to the BUDGET input of the first load (surplus switch) of the chain; each load passes its REST on to the next.\n- The sum of all P_ON back to ALREADY with a delayed wire, or one meter per load.\n- The settings come from a Settings block of kind Power balance at CFG; a value set on this block wins.",
            },
        ],
        "timing": [
            {
                "title": "avg_s = 60 s: the export jumps to 1200 W, SURPLUS and BUDGET follow linearly",
                "unit": "s",
                "steps": 75,
                "signals": [
                    {"name": "RAW", "points": [[0, 0], [0, 1200], [75, 1200]], "max": 1200},
                    {"name": "SURPLUS", "points": [[0, 0], [60, 1200], [75, 1200]], "max": 1200},
                ],
                "marks": [{"t": 60, "text": "avg_s"}],
            }
        ],
        "example": [
            {
                "text": "Steady values with the default settings (`avg_s` 60, ALREADY, BAT, RESERVE and IMPORT_MAX 0 unless stated):",
                "table": {
                    "head": ["Situation", "GRID [W]", "RAW [W]", "BUDGET [W]"],
                    "rows": [
                        ["Export of 1500 W", "-1500", "1500", "1500"],
                        ["A 1000 W load has switched on (ALREADY = 1000)", "-500", "1500", "1500"],
                        ["Same, IMPORT_MAX = 800", "-500", "1500", "2300"],
                        ["Same, LIMIT on, LIMIT_W = 300", "-500", "1500", "1800"],
                        ["RESERVE = 200", "-1000", "800", "800"],
                        ["Battery charges with 800 W, `bat_share` 50", "-1000", "1400", "1400"],
                        ["Battery discharges with 800 W", "-1000", "200", "200"],
                        ["Same, `allow_discharge` on", "-1000", "1000", "1000"],
                        ["Import of 300 W", "300", "-300", "0"],
                    ],
                },
            }
        ],
        "port_notes": {
            "LIMIT_W": "Default 4200 W = 4.2 kW per device. With an energy management system (EMS) the guaranteed power is the pooled sum formula 4.2 kW + (n - 1) x simultaneity factor x 4.2 kW (n = number of devices), not 4.2 kW per device.",
        },
        "invalid": "GRID invalid, or unchanged for `stale_s` seconds (default 300, 0 = not checked; a frozen meter value is detected this way, and a plan that keeps GRID constant, e.g. a test value, needs `stale_s` 0): VALID is false, SURPLUS, RAW and BUDGET are invalid, EXPORT and IMPORT false, and the averaging window is cleared. The loads of the chain then shed after their off delays. BAT, ALREADY, RESERVE and IMPORT_MAX count as 0 when invalid and LIMIT_W as 4200 W. A wired LIMIT that is invalid counts as active with the setting `invalid_inputs` safe (default): the import part of BUDGET is capped at LIMIT_W; with `ignore` it counts as not active. An unwired LIMIT keeps its constant (not limited); a wired input that has no value yet at the start counts as invalid.",
        "start": "After a start the averaging window is empty (see Smoothing). The block is not retained: nothing has to be restored, the first meter value is enough.",
        "see": ["LOAD_SWITCH", "EV_CHARGER"],
    },
    "LOAD_SWITCH": {
        "description": "A load switch is one member of a **priority chain**: it switches a load (heating rod, pump, ...) on when the budget covers its power, and passes the rest of the budget to the next, lower-priority load. The order of the chain is the priority: a higher load that needs the power takes it, the lower ones shed after their delays.",
        "function": [
            {
                "title": "Budget and priority chain",
                "text": "- BUDGET is the power available for this and all lower loads, from [[POWER_BALANCE]] or from the REST of the load before.\n- REST = BUDGET - P_ON goes to the BUDGET of the next load. REST may be negative.\n- BUDGET includes what the chain draws now ([[POWER_BALANCE]] adds it back via ALREADY), so a running load does not switch itself off.\n- Sum the P_ON of all loads and wire them to ALREADY of the power balance.",
            },
            {
                "title": "Switching on",
                "text": "The load switches on when all of these hold:\n\n- BUDGET covers P (BUDGET >= P) without interruption for `on_delay_s`; a dip of the budget restarts the delay.\n- The minimum off time `min_off_s` has passed since the last switch-off.\n- EN is true.\n\nWhile the load waits for the delay or the minimum off time, REST = BUDGET - P: the load reserves its power, so the lower loads do not take it.",
            },
            {
                "title": "Switching off",
                "text": "The load is short when BUDGET is lower than P by more than `hyst_w`. It switches off when it was short for `off_delay_s` without interruption and has run at least `min_on_s`. Within the band `hyst_w` the load stays on. Then P_ON is 0 and REST = BUDGET.",
            },
            {
                "title": "Inputs EN, FORCE and LIMIT",
                "table": {
                    "head": ["Input", "Effect"],
                    "rows": [
                        [
                            "EN false",
                            "The load switches off at once (thermostat, tank full, time window). The delays are reset.",
                        ],
                        [
                            "FORCE true",
                            "The load switches on regardless of the budget (cheap price, manual, comfort), without on delay but only after the minimum off time `min_off_s`. While FORCE is true the load is never short; it still shows the nominal P in REST and P_ON.",
                        ],
                        [
                            "LIMIT true (§14a)",
                            "The load may draw at most max(BUDGET, LIMIT_W), also with FORCE: a load above this cap switches off at once, without delays and minimum times, and FORCE does not start it.",
                        ],
                    ],
                },
            },
            {
                "title": "Measured power",
                "text": 'With the setting `measured` the measured power P_ACT counts instead of P for REST, P_ON and the shortage check while the load is on. P_ACT unwired (-1) or negative means "not measured": P counts. The decision to switch on always uses the nominal P.',
            },
            {
                "title": "Settings",
                "text": "The settings come from a Settings block of kind Load at CFG (one for the whole chain); a value set on this block wins.",
                "table": {
                    "head": ["Setting", "Default", "Meaning"],
                    "rows": [
                        [
                            "`on_delay_s`",
                            "60 s",
                            "Time the budget must cover P before the load switches on",
                        ],
                        [
                            "`off_delay_s`",
                            "60 s",
                            "Time the budget must be short before the load switches off",
                        ],
                        ["`min_on_s`", "300 s", "Minimum on time"],
                        ["`min_off_s`", "300 s", "Minimum off time"],
                        [
                            "`hyst_w`",
                            "100 W",
                            "Shortage that is tolerated before the load counts as short",
                        ],
                        ["`measured`", "off", "Use P_ACT for REST and P_ON while the load is on"],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "P = 1000 W, on_delay_s = off_delay_s = 10 s, min_on_s = min_off_s = 60 s, hyst_w = 100 W",
                "unit": "s",
                "signals": [
                    {
                        "name": "BUDGET",
                        "points": [
                            [0, 1500],
                            [30, 1500],
                            [30, 800],
                            [80, 800],
                            [80, 1500],
                            [150, 1500],
                        ],
                        "max": 1500,
                    },
                    {"name": "Q", "wave": "0" * 10 + "1" * 60 + "0" * 60 + "1" * 20},
                ],
                "marks": [
                    {"t": 10, "text": "on_delay_s"},
                    {"t": 70, "text": "min_on_s"},
                    {"t": 130, "text": "min_off_s"},
                ],
            }
        ],
        "example": [
            {
                "text": "Load with P = 1000 W, default settings. BUDGET is 1500 W from t = 0 on; right after the switch-on at t = 61 s it drops to 850 W (short by 150 W, more than `hyst_w`). The table shows the BUDGET at the time of the reading:",
                "table": {
                    "head": ["t [s]", "BUDGET [W]", "Q", "REST [W]", "P_ON [W]"],
                    "rows": [
                        ["0", "1500", "false", "500", "0"],
                        ["30", "1500", "false", "500", "0"],
                        ["61", "1500", "true", "500", "1000"],
                        ["121", "850", "true", "-150", "1000"],
                        ["321", "850", "true", "-150", "1000"],
                        ["362", "850", "false", "850", "0"],
                    ],
                },
            },
            {
                "text": "At t = 121 s the off delay has passed, but the load switches off only after the minimum on time `min_on_s` (300 s after switching on). While waiting to switch on (t = 0 to 60) REST already is 500 W: the load keeps its 1000 W from the lower loads.",
            },
        ],
        "port_notes": {
            "REST": "BUDGET - P_ON. While the load waits to switch on (on delay, minimum off time) BUDGET - P: it reserves its power so lower loads do not take it. May be negative; invalid when BUDGET is invalid.",
        },
        "invalid": 'An invalid BUDGET counts as 0 W: a load that is on sheds after its delays and REST is invalid; a missing value never switches a load on. With `invalid_inputs` safe (default) a wired P that is invalid never switches the load on (it is not treated as 0 W) and a running load keeps its last valid P, so it neither flaps nor sheds because of a lost reading; with `ignore` an invalid P counts as 0 W. An invalid P_ACT means "not measured", FORCE counts as false and LIMIT_W as 4200 W. With `invalid_inputs` safe (default) an invalid LIMIT counts as active (the load is capped at max(BUDGET, LIMIT_W)) and an invalid EN as off (the load switches off at once); with `ignore` LIMIT counts as not active and EN as on. An unwired LIMIT or EN keeps its constant (not limited, enabled); a wired input that has no value yet at the start counts as invalid.',
        "start": "The state (on/off, running delays, time in the state) is retained. After a first start the minimum times count as met, so the load may switch on as soon as the on delay has passed.",
        "see": ["POWER_BALANCE", "EV_CHARGER"],
    },
    "EV_CHARGER": {
        "description": "The charger block controls a wallbox as a member of the load chain: it sets the charging current (AMPS, per phase) and switches between 1 and 3 phases according to the BUDGET it gets from the chain. Five modes cover PV-only charging, a guaranteed minimum, fast charging and charging by a plan. Like [[LOAD_SWITCH]] it passes the rest of the budget on (REST = BUDGET - P_ON).",
        "function": [
            {
                "title": "Modes",
                "text": "MODE is rounded to a whole number; an invalid MODE or a number outside 0 to 4 stops charging like mode 0.",
                "table": {
                    "head": ["MODE", "Name", "Wanted charging power"],
                    "rows": [
                        ["0", "off", "None: charging stops (STATE off)."],
                        ["1", "PV only", "BUDGET."],
                        [
                            "2",
                            "min + PV",
                            "BUDGET, but at least the minimum power (`amps_min` on one phase, or on the fixed number of phases).",
                        ],
                        ["3", "fast", "Maximum power (`amps_max` on all allowed phases)."],
                        [
                            "4",
                            "planned",
                            "Maximum power while PLAN is true (planner or price window), otherwise as mode 1.",
                        ],
                    ],
                },
            },
            {
                "title": "Start and stop",
                "text": "The minimum power is `amps_min` on one phase (with fixed phases on that number of phases), multiplied by the voltage `volt`.",
                "sub": [
                    {
                        "title": "Start",
                        "text": "- The wanted power reaches the minimum power for `on_delay_s` without interruption. Modes 2, 3 and an active plan (mode 4 with PLAN) start at once, without delay.\n- At least `min_off_min` minutes have passed since the last stop.\n- While waiting STATE is wait_surplus and REST = BUDGET - minimum power: the charger reserves its minimum power from the lower loads.\n- With phases `auto` the charger starts on 3 phases when the wanted power reaches the minimum power of 3 phases, otherwise on 1.",
                    },
                    {
                        "title": "Stop",
                        "text": "- The wanted power is lower than the minimum power by more than `hyst_w` for `off_delay_s` without interruption and the charger has run at least `min_on_min` minutes. STATE becomes wait_surplus.\n- At once, without delays and minimum times: CONNECTED false (STATE no_car), EN false or MODE 0 (STATE off), SOC >= SOC_MAX (STATE full).",
                    },
                ],
            },
            {
                "title": "Charging current",
                "text": "The wanted power gives the current: wanted power / (phases x `volt`), rounded down to a multiple of `amps_step` and limited to `amps_min` to `amps_max`. P_SET = AMPS x `volt` x PHASES.\n\nThe current changes at most every `amps_hold_s` seconds. A reduction under LIMIT (§14a) or after the car took more than the learnt phases applies at once, and so does the current of new phases after a phase change.",
            },
            {
                "title": "Phase switching (`phases` auto)",
                "text": "With `phases` 1 or 3 the number of phases is fixed and nothing is switched. With `auto` the charger switches between 1 and 3 phases, at most every `phase_hold_min` minutes:",
                "table": {
                    "head": ["Switch", "Condition", "Duration"],
                    "rows": [
                        [
                            "1 to 3 phases",
                            "Wanted power >= minimum power of 3 phases + `hyst_w`",
                            "`phase_up_s`",
                        ],
                        [
                            "3 to 1 phase",
                            "Wanted power < minimum power of 3 phases",
                            "`phase_down_s`",
                        ],
                    ],
                },
                "sub": [
                    {
                        "title": "Phase pause",
                        "text": "A switch interrupts charging: ENABLE is false and STATE phase_switch for `phase_pause_s` before and `phase_pause_s` after the new PHASES appear (2 x `phase_pause_s` in total; 0 = switch at once). During the pause REST = BUDGET - minimum power of the new phases, so the lower loads do not take it. The current of the new phases applies at once when charging resumes.",
                    }
                ],
            },
            {
                "title": "§14a limit (LIMIT)",
                "text": "LIMIT caps every mode to max(BUDGET, LIMIT_W). While LIMIT is on, every reduction applies at once. When the minimum power of the phases in use is above the cap, the charger acts at once, without delays and minimum times:\n\n- phases `auto` on 3 phases and the minimum power of 1 phase fits: it switches down to 1 phase (with the phase pause);\n- otherwise it pauses (STATE limit).\n\nWhile charging is capped by LIMIT, STATE is limit.",
            },
            {
                "title": "Measured power (`measured`)",
                "text": 'P_ACT is the measured charging power; negative or unwired means "not measured". With the setting `measured` P_ACT counts for P_ON and REST, and the block learns how many phases the car really uses:',
                "table": {
                    "head": ["Rule", "Meaning"],
                    "rows": [
                        [
                            "Learning",
                            "The ratio P_ACT / (AMPS x `volt`) must be close to a whole number of phases (tolerance 0.2); only P_ACT above 100 W counts. This lets a 1-phase car on a 3-phase wallbox be recognised.",
                        ],
                        [
                            "Settled measurement",
                            "The phases are learnt only from a settled measurement: at least `amps_hold_s` (and 20 s) after the last change of enable, current or phases, and with P_ACT moving by less than 5 % (50 W at least) since the last value. A car that is still ramping up is not taken for fewer phases.",
                        ],
                        [
                            "Reset",
                            "A car that takes more than the learnt phases resets them at once, and the current is reduced at once.",
                        ],
                        [
                            "Effect",
                            "The current is calculated for the learnt phases. The current is never raised in the evaluation that learnt fewer phases, only in the next one. The §14a check uses the learnt phases.",
                        ],
                        [
                            "Car full",
                            "P_ACT below 100 W for 10 minutes while the charger is enabled: the car counts as full (STATE full), P_ON is 0 and the budget is freed. It ends as soon as P_ACT is 100 W or more.",
                        ],
                    ],
                },
            },
            {
                "title": "Outputs",
                "text": "- ENABLE: charging allowed (switch of the wallbox). AMPS: current setpoint per phase. PHASES: 1 or 3. P_SET: power of the setpoint.\n- P_ON: power drawn by the plan: P_ACT with `measured`, otherwise P_SET; 0 while not charging or when the car is full.\n- REST = BUDGET - P_ON. Fast charging makes it negative, so lower loads shed. While waiting to start it is BUDGET - minimum power, during a phase switch BUDGET - minimum power of the new phases.\n- CHARGING: power is flowing (P_ACT > 100 W; without P_ACT: ENABLE).\n- E: energy of the session in kWh (P_ACT, or P_SET when P_ACT is not measured, integrated), reset when the car is plugged in (CONNECTED rises).",
                "sub": [
                    {
                        "title": "STATE",
                        "table": {
                            "head": ["STATE", "Meaning"],
                            "rows": [
                                ["off", "EN false or MODE 0 (or invalid): charging stopped."],
                                ["no_car", "CONNECTED false: no car plugged in."],
                                [
                                    "wait_surplus",
                                    "The charger waits for enough power (start) or stopped because the power was too short.",
                                ],
                                ["charging", "Charging with the setpoint AMPS and PHASES."],
                                [
                                    "phase_switch",
                                    "Phase pause: charging interrupted while the phases are switched.",
                                ],
                                [
                                    "full",
                                    "SOC >= SOC_MAX, or the car takes less than 100 W for 10 minutes.",
                                ],
                                [
                                    "limit",
                                    "§14a: charging is capped by LIMIT, or paused because the minimum power is above the cap.",
                                ],
                                [
                                    "limit_invalid",
                                    "Like limit, but the wired LIMIT is invalid (`invalid_inputs` safe).",
                                ],
                                [
                                    "en_invalid",
                                    "The wired EN is invalid (`invalid_inputs` safe): charging stopped.",
                                ],
                            ],
                        },
                    }
                ],
            },
            {
                "title": "Settings",
                "text": "The settings come from a Settings block of kind Wallbox (EV charger) at CFG; a value set on this block wins.",
                "table": {
                    "head": ["Setting", "Default", "Meaning"],
                    "rows": [
                        [
                            "`amps_min`, `amps_max`",
                            "6 A, 16 A",
                            "Lowest and highest current per phase",
                        ],
                        ["`amps_step`", "1 A", "Step of the current"],
                        [
                            "`amps_hold_s`",
                            "30 s",
                            "Shortest time between two changes of the current",
                        ],
                        ["`volt`", "230 V", "Voltage per phase"],
                        ["`phases`", "auto", "1, 3 or auto (switching between 1 and 3 phases)"],
                        [
                            "`phase_up_s`, `phase_down_s`",
                            "300 s, 180 s",
                            "Duration of the condition for 1 to 3 and 3 to 1 phases",
                        ],
                        ["`phase_hold_min`", "15 min", "Shortest time between two phase switches"],
                        [
                            "`phase_pause_s`",
                            "30 s",
                            "Charging pause before and after the new PHASES",
                        ],
                        ["`on_delay_s`, `off_delay_s`", "120 s, 300 s", "Delay for start and stop"],
                        ["`min_on_min`, `min_off_min`", "10 min, 5 min", "Minimum on and off time"],
                        ["`hyst_w`", "200 W", "Tolerated shortage of power"],
                        ["`measured`", "on", "Use P_ACT (and learn the phases of the car)"],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "Charging on 1 phase, at t = 0 the budget rises to 5000 W: current up, then phase switch",
                "unit": "s",
                "signals": [
                    {"name": "ENABLE", "wave": "1" * 301 + "0" * 60 + "1" * 39},
                    {"name": "PHASES", "points": [[0, 1], [331, 1], [331, 3], [400, 3]], "max": 3},
                    {"name": "AMPS", "points": [[0, 16], [361, 16], [361, 7], [400, 7]], "max": 16},
                ],
                "marks": [
                    {"t": 301, "text": "phase_up_s"},
                    {"t": 331, "text": "PHASES"},
                    {"t": 361, "text": "phase_pause_s"},
                ],
            }
        ],
        "example": [
            {
                "text": "Default settings (6 A to 16 A, 230 V, phases auto), MODE and BUDGET constant from the start of the block:",
                "table": {
                    "head": [
                        "MODE",
                        "BUDGET [W]",
                        "After",
                        "PHASES",
                        "AMPS [A]",
                        "P_SET [W]",
                        "REST [W]",
                    ],
                    "rows": [
                        ["1", "2000", "0 s: wait_surplus", "1", "8", "0", "620"],
                        ["1", "2000", "120 s: charging", "1", "8", "1840", "160"],
                        ["1", "6000", "120 s: charging", "3", "8", "5520", "480"],
                        ["2", "0", "at once", "1", "6", "1380", "-1380"],
                        ["3", "0", "at once", "3", "16", "11040", "-11040"],
                    ],
                },
            }
        ],
        "port_notes": {
            "STATE": "off, no_car, wait_surplus, charging, phase_switch, full, limit (see the table STATE).",
        },
        "invalid": 'An invalid BUDGET counts as 0 W and REST is invalid. An invalid MODE counts as 0 (off), CONNECTED as true, PLAN as false, LIMIT_W as 4200 W, SOC_MAX as 100 %. An invalid or negative P_ACT means "not measured"; an invalid SOC is ignored. With `invalid_inputs` safe (default) an invalid LIMIT counts as active (charging capped at max(BUDGET, LIMIT_W), STATE limit_invalid) and an invalid EN as off (charging stops, STATE en_invalid; with MODE 0 or an invalid MODE STATE stays off); with `ignore` LIMIT counts as not active and EN as on. An unwired LIMIT or EN keeps its constant (not limited, enabled); a wired input that has no value yet at the start counts as invalid.',
        "start": "The state is retained: on/off, phases, current, learnt phases, running delays and the energy E of the session. After a first start the minimum times count as met.",
        "see": ["LOAD_SWITCH", "POWER_BALANCE", "EV_PLAN"],
    },
    "EV_PLAN": {
        "description": "The planner plans the charging of a car over the price and PV forecast: it picks the cheapest stages that bring the car to TARGET by the departure. Its output ACTIVE (grid charging is planned now) drives mode 4 of the [[EV_CHARGER]] (input PLAN), and USED hands the planned power to lower planners.",
        "function": [
            {
                "title": "Energy need",
                "text": "NEED is the energy still to be charged from the grid connection, calculated by `target_kind`:",
                "table": {
                    "head": ["`target_kind`", "TARGET", "Need"],
                    "rows": [
                        [
                            "soc",
                            "State of charge in % (at most 100)",
                            "(TARGET - SOC) % x `capacity_kwh` / `efficiency`; SOC -1 = unknown: no plan, VALID false",
                        ],
                        [
                            "kwh",
                            "Energy in kWh",
                            "TARGET - E (energy of this session, from EV_CHARGER.E)",
                        ],
                    ],
                },
            },
            {
                "title": "Stages and costs",
                "text": "The plan covers the cheapest stages: 15 minutes for the next 8 hours, then hourly up to 36 hours. Each stage costs what its extra power costs on the ledger of the house, in this order:\n\n1. surplus beyond the feed-in limit (free);\n2. surplus (the lost feed-in tariff FEED_IN);\n3. grid energy (the price from PRICES).\n\nLimits and rules:\n\n- At most `p_plan_w` per stage (empty = `amps_max` on 3 phases, with `phases` 1 on one phase) and at most LIMIT_W of grid import (the §14a minimum power of GRID is a floor of LIMIT_W).\n- Stages below the minimum power (`amps_min`) are raised or dropped.\n- Every start costs `start_ct`, so close stages are preferred.\n- With `pv_first` off the PV forecast is ignored.\n- With zero feed-in at negative spot prices (GRID) the feed-in earns nothing in stages where SPOT_SERIES is below 0.",
            },
            {
                "title": "Departure",
                "text": "DEPART is a time of day in hours (7.5 = 07:30), meaning the next one after now. The plan must be done by the departure minus `reserve_min`; if that time has already passed the departure itself counts. DEPART -1 means no departure: surplus only. If the time is not enough, the planner charges everything possible, OK is false and WHY too_late.",
            },
            {
                "title": "Re-planning",
                "text": "The plan is calculated again:\n\n- at every stage change;\n- when an input, a setting, TAKEN or the PV forecast changes;\n- when the need differs from the planned course by more than 0.5 kWh or 10 %.\n\nWhile a new plan is calculated WHY is wait.",
            },
            {
                "title": "Outputs",
                "text": '- ACTIVE: grid charging is planned in the current stage (to EV_CHARGER.PLAN, mode 4). P_SET: planned power of the current stage.\n- FINISH: end of the last planned charging as a time of day in hours (not after the departure); -1 = none.\n- COST: cost of the plan in euro, starts included.\n- USED: TAKEN + the planned power as a series in W for lower planners; it also has the list `hold` with 15-minute flags 1/0 for "the car charges from the grid" (a battery below does not discharge then).\n- OK: the need fits before the departure.',
                "sub": [
                    {
                        "title": "PLAN",
                        "table": {
                            "head": ["Key", "Meaning"],
                            "rows": [
                                ["t0", "Start of the first stage (seconds)"],
                                [
                                    "n, step",
                                    "Number and length of the stages: n = [15-minute stages, hourly stages], step = [900, 3600]",
                                ],
                                ["now", "Time of the calculation"],
                                ["p, g", "Planned power and its grid share per stage (W)"],
                                ["need, depart", "Energy need (kWh) and departure (time)"],
                                [
                                    "cost, starts",
                                    "Cost in ct (starts included) and number of charging starts",
                                ],
                                ["why", "Same as WHY"],
                                [
                                    "assumed",
                                    "Assumptions made for missing data: flat_price (no prices: 30 ct/kWh), prices_repeated (prices of the day before repeated), no_pv (no PV forecast), no_data (neither prices nor PV: the plan is neutral)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "WHY",
                        "table": {
                            "head": ["WHY", "Meaning"],
                            "rows": [
                                ["plan", "A plan exists and fits before the departure."],
                                [
                                    "too_late",
                                    "Not enough time: everything possible is planned, OK is false.",
                                ],
                                ["done", "Nothing left to charge (need 0)."],
                                [
                                    "surplus_only",
                                    "No departure (DEPART -1): only PV surplus is used.",
                                ],
                                ["no_car", "CONNECTED false: no plan."],
                                [
                                    "no_soc",
                                    "State of charge unknown with a soc target: no plan, VALID false.",
                                ],
                                ["off", "EN false: no plan."],
                                ["wait", "A new plan is being calculated."],
                            ],
                        },
                    },
                ],
            },
            {
                "title": "Settings",
                "text": "The settings come from a Settings block of kind Wallbox (EV charger) at CFG; a value set on this block wins. The planner uses the charging settings of the wallbox together with:",
                "table": {
                    "head": ["Setting", "Default", "Meaning"],
                    "rows": [
                        [
                            "`target_kind`",
                            "soc",
                            "TARGET is a state of charge (soc) or an energy (kwh)",
                        ],
                        [
                            "`capacity_kwh`, `efficiency`",
                            "60 kWh, 0.9",
                            "Battery capacity and charging efficiency of the car",
                        ],
                        [
                            "`p_plan_w`",
                            "empty",
                            "Highest planned power (empty = `amps_max` on 3 phases)",
                        ],
                        ["`start_ct`", "3 ct", "Cost of one start"],
                        [
                            "`reserve_min`",
                            "30 min",
                            "The plan is finished this long before the departure",
                        ],
                        ["`pv_first`", "on", "Use the PV forecast"],
                    ],
                },
            },
        ],
        "example": [
            {
                "text": "Price 30 ct/kWh all day, 10 ct/kWh from 02:00 to 04:00. SOC 50 %, TARGET 80 %, `capacity_kwh` 60, `efficiency` 0.9, DEPART 7.0, wallbox 3 x 16 A (11040 W), no PV forecast:",
                "table": {
                    "head": ["Output", "Value", "Explanation"],
                    "rows": [
                        ["NEED", "20.0 kWh", "30 % x 60 kWh / 0.9"],
                        ["WHY, OK", "plan, true", "The need fits before the departure"],
                        [
                            "PLAN p",
                            "11040 W for 02:00 to 03:45, then 2720 W",
                            "Seven stages at full power, the last one only for the remainder",
                        ],
                        ["FINISH", "4.0", "The last stage ends at 04:00"],
                        ["COST", "2.03", "20 kWh x 10 ct + 3 ct for the start = 203 ct"],
                        ["ACTIVE", "true from 02:00", "Grid charging in these stages"],
                    ],
                },
            }
        ],
        "port_notes": {
            "SPOT_SERIES": "Market price series (PRICES.SPOT_SERIES, ct/kWh). With zero feed-in at negative prices (see GRID) the feed-in earns nothing in stages where it is below 0. Missing = no effect.",
            "GRID": "Grid rules (Settings block of kind Grid connection): the §14a minimum power as a floor of LIMIT_W, the feed-in limit and zero feed-in at negative spot prices. Unwired = none.",
        },
        "invalid": "An invalid EN or CONNECTED counts as true. Without usable prices a flat price of 30 ct/kWh is assumed (flat_price). An invalid or negative DEPART means no departure, an invalid SOC (or -1) means unknown, an invalid E counts as 0, TARGET as 80, LOAD as 400 W, FEED_IN as 8 ct/kWh. LIMIT_W invalid or negative = no cap.",
        "start": "The plan is not retained; it is calculated again right after a start (WHY is wait until it is ready).",
        "see": ["EV_CHARGER", "PRICES", "FORECAST"],
    },
    "PRICES": {
        "description": "The block reads the dynamic electricity prices of today and tomorrow from a price sensor (Tibber, Nord Pool, EPEX Spot, ENTSO-E, aWATTar, Octopus ...) and delivers them as one compact series in ct/kWh together with the current price and the daily statistics. Price series go on to [[PRICE_WINDOW]], [[EV_PLAN]] and other planners.",
        "function": [
            {
                "title": "The series",
                "text": "SERIES is a DATA value `{t0, step, v}`: `t0` is local midnight of today, `step` the slot length in seconds (900, 1800 or 3600 for 15-minute, half-hourly or hourly prices) and `v` the list of all-in prices in ct/kWh (null = unknown). The series covers at most four days. SPOT_SERIES has the same shape with the market price alone (before adders and VAT) and goes to the SPOT_SERIES input of the planners.",
            },
            {
                "title": "Price calculation",
                "text": "All-in price (NOW, SERIES) = (spot + `adder` + `adder_program`) x (1 + `vat_pct` / 100). SPOT, SPOT_SERIES and NEGATIVE use the market price alone.\n\n- `factor` converts the raw value of the sensor to ct/kWh. Empty = from the unit: /MWh x 0.1, EUR/kWh x 100, ct/kWh x 1.\n- `adder` is added before VAT (grid fee, levies) in ct/kWh.\n- `adder_program` is a time-dependent adder in SCHEDULE syntax, e.g. `Mo-So 17:00=5; Mo-So 21:00=0` (ct/kWh).\n- `vat_pct` is the VAT on price and adders.\n\nExample: spot 10 ct/kWh, `adder` 15, `vat_pct` 19: (10 + 15) x 1.19 = 29.75 ct/kWh.",
            },
            {
                "title": "Sources (`source`)",
                "table": {
                    "head": ["`source`", "Reads from"],
                    "rows": [
                        [
                            "auto",
                            "A Tibber or Nord Pool (core) sensor through the action of its integration (Nord Pool in 15-minute resolution), any other sensor from its attributes.",
                        ],
                        [
                            "attribute",
                            "The attribute(s) named in `attribute`, comma-separated (today, tomorrow); empty = the known names data, prices_today / prices_tomorrow, raw_today / raw_tomorrow, today / tomorrow, forecast, rates.",
                        ],
                        ["tibber", "The Tibber action."],
                        ["nordpool", "The Nord Pool action."],
                    ],
                },
                "sub": [
                    {
                        "text": "`select` chooses the Tibber home or the Nord Pool area (e.g. DE-LU); empty = the first one. Only the formats of Tibber and Nord Pool (core) are verified against the Home Assistant code; other attribute formats are parsed generically.",
                    }
                ],
            },
            {
                "title": "Fetching",
                "text": "The prices are fetched every `refresh_min` minutes on the clock (15 = :00, :15, :30, :45). A failed fetch keeps the series. The block reads the current slot by the wall clock and moves on at every slot boundary.\n\nIn a backtest the recorded sensor state is the series, with tomorrow known from 13:00 (Nord Pool and Tibber data are not recorded). In a simulation a hand-set number is a flat price.",
            },
            {
                "title": "Outputs",
                "text": "- NOW: all-in price of the current slot; SPOT: market price of the current slot.\n- MIN, MAX, AVG: lowest, highest and mean all-in price of today.\n- TOMORROW: the prices for tomorrow are known (up to at least the last hour of tomorrow).\n- NEGATIVE: the market price is negative now.\n- VALID: the current slot has a price.",
            },
        ],
        "example": [
            {
                "text": "Hourly prices of 100, 110, 120 EUR/MWh, `adder` 15, `vat_pct` 19, `factor` empty (EUR/MWh gives 0.1):",
                "table": {
                    "head": ["Hour", "Spot [ct/kWh]", "All-in [ct/kWh]"],
                    "rows": [["0", "10", "29.75"], ["1", "11", "30.94"], ["2", "12", "32.13"]],
                },
            }
        ],
        "invalid": "There are no inputs. Without a series (no fetch yet, or it never worked) NOW, SPOT, MIN, MAX and AVG are invalid and VALID is false, and the same applies after the end of the series. A failed fetch keeps the last series.",
        "start": "The block is not retained: after a start the series is empty until the first fetch has delivered the prices.",
        "see": ["PRICE_WINDOW", "EV_PLAN", "ENERGY_COUNTER"],
    },
    "PRICE_WINDOW": {
        "description": "The block switches a load on for DURATION hours in the cheapest chunks of a daily window, for example a dishwasher, a pool pump or a heating rod. It takes the price series of [[PRICES]] and delivers ACTIVE as the switch command.",
        "function": [
            {
                "title": "Period and window",
                "text": "The **period** is the window that contains now: `from` to `until` in local time. Both empty = the calendar day, `until` before `from` = over midnight, `until` equal to `from` = 24 h. Outside the window ACTIVE is false and PLAN and START describe the next period. A new period starts from scratch.",
            },
            {
                "title": "Selection of the chunks",
                "text": "The time already run in the period counts; the rest goes to the cheapest remaining chunks.\n\n- `slot_min` (15, 30 or 60 min) is the chunk length, but at least the step of the price series.\n- `contiguous`: one run of consecutive chunks with the lowest mean price; once started it is kept.\n- `max_price`: chunks above it are not used.\n- Chunks without a price (tomorrow not known yet) are used only with `ensure`: they rank after the known ones and as late as possible, so the load still runs.\n- `free_below`: ACTIVE is also true whenever the price is at or below it.\n- A DURATION that is as long as the window or longer: the load runs the whole window.\n- The chunk that is running stays selected until its end.",
            },
            {
                "title": "Outputs",
                "text": "- ACTIVE: run the load now. VALID: the current chunk has a price.\n- RANK: rank of the current chunk by price among the rest of the period (1 = cheapest). PRICE: mean price of the current chunk.\n- START: start of the next or current selected chunk as a decimal local hour (13.5 = 13:30).\n- REMAIN: run time still needed in this period (h).\n- PLAN: the chunks of the rest of the period as `{t0, step, p (prices), sel (selected), now}`.",
            },
            {
                "title": "Settings",
                "text": "The settings come from a Settings block of kind price_window at CFG; a value set on the block wins.",
                "table": {
                    "head": ["Setting", "Default", "Meaning"],
                    "rows": [
                        ["`from`, `until`", "empty", "Window start and end (HH:MM)"],
                        ["`slot_min`", "60 min", "Chunk length: 15, 30 or 60"],
                        ["`contiguous`", "off", "One block of consecutive chunks"],
                        ["`max_price`", "empty", "Never run above this price (ct/kWh)"],
                        ["`free_below`", "empty", "Also run at or below this price (ct/kWh)"],
                        [
                            "`ensure`",
                            "on",
                            "Use chunks without a known price so the run time is reached",
                        ],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "DURATION = 3 h over a day: the three cheapest hours (3, 4 and 13 o'clock)",
                "unit": "h",
                "signals": [
                    {
                        "name": "SERIES",
                        "points": [
                            pt for h, v in enumerate(_DAY_PRICES) for pt in ([h, v], [h + 1, v])
                        ],
                        "max": 40,
                    },
                    {"name": "ACTIVE", "wave": "0" * 3 + "11" + "0" * 8 + "1" + "0" * 10},
                ],
            }
        ],
        "example": [
            {
                "text": "Prices as in the diagram, DURATION = 3, no settings. The values are read at ten past the hour:",
                "table": {
                    "head": ["Time", "ACTIVE", "PRICE [ct/kWh]", "RANK", "START", "REMAIN [h]"],
                    "rows": [
                        ["00:10", "false", "30", "16", "3.0", "3.0"],
                        ["03:10", "true", "10", "1", "3.0", "3.0"],
                        ["04:10", "true", "12", "1", "4.0", "2.0"],
                        ["05:10", "false", "20", "3", "13.0", "1.0"],
                        ["13:10", "true", "15", "1", "13.0", "1.0"],
                    ],
                },
            },
            {
                "text": "With `contiguous` the same prices give one run of three hours: START = 2.0 (02:00 to 05:00, mean 14 ct/kWh; the equally cheap 03:00 to 06:00 comes later).",
            },
        ],
        "invalid": "Without a usable series the load is not active. Chunks without a price are used only with `ensure`. An invalid DURATION counts as 0, an invalid EN as true.",
        "start": "The time run in the period (and the started run) is retained; after a restart the load continues where it stopped, time while Home Assistant was off does not count.",
        "see": ["PRICES", "EV_PLAN"],
    },
    "ENERGY_COUNTER": {
        "description": "The energy counter integrates a power P (W) to energy (kWh) and, with a price, to costs. It keeps separate values since the last reset, since local midnight and for the previous day. Unlike the Home Assistant helpers it also works in a backtest.",
        "function": [
            {
                "title": "Integration",
                "text": "The power and price of the last update hold until the next one: energy = P x time, cost = energy x PRICE / 100 (currency units = ct / 100). The outputs are updated every `step_s` seconds on the wall clock and at midnight.\n\nNothing is counted while P is invalid or EN is false (pause). An invalid PRICE counts the energy without cost.",
                "table": {
                    "head": ["Outputs", "Period"],
                    "rows": [
                        ["E, COST", "Since the last reset (RESET)"],
                        ["E_DAY, COST_DAY", "Since local midnight"],
                        [
                            "E_PREV, COST_PREV",
                            "The previous day; invalid until one day change has passed",
                        ],
                    ],
                },
            },
            {
                "title": "What counts (`count`)",
                "table": {
                    "head": ["`count`", "Counted"],
                    "rows": [
                        ["both", "Signed sum: import positive, export negative."],
                        ["positive", "Only import (positive power)."],
                        ["negative", "Only export, as the positive amount of the negative power."],
                    ],
                },
            },
            {
                "title": "Reset and day change",
                "text": "A rising edge at RESET clears all values (also E_PREV and COST_PREV). The first RESET value after a start is only the reference. At local midnight (also found after a restart) the values of today become the values of the previous day.",
            },
        ],
        "example": [
            {
                "text": "A constant 1000 W for one hour at 30 ct/kWh:",
                "table": {
                    "head": ["Output", "Value"],
                    "rows": [
                        ["E", "1.0 kWh"],
                        ["COST", "0.30"],
                        ["E_DAY", "1.0 kWh"],
                        ["E_PREV", "invalid"],
                    ],
                },
            }
        ],
        "invalid": "The block handles invalid inputs itself: an invalid P pauses the counting, an invalid PRICE counts the energy without cost, an invalid EN counts as true, an invalid RESET gives no edge.",
        "start": "The values are retained over a restart; the time while Home Assistant was off is not counted.",
        "see": ["PRICES", "POWER_BALANCE"],
    },
    "FORECAST": {
        "description": "The block forms the mean, median, minimum, maximum or sum of hourly values: `hours_back` hours of history (recorder) and `hours_ahead` hours of hourly forecast. It delivers the forecast hours also as a series, e.g. for a planner block such as [[EV_PLAN]].",
        "function": [
            {
                "title": "Sources",
                "text": "The source is a weather entity (the quantity is chosen with `field`) or a forecast sensor:",
                "table": {
                    "head": ["Source", "Attribute", "Note"],
                    "rows": [
                        [
                            "Weather entity (weather.*)",
                            "-",
                            "`field`, e.g. temperature. wind_bearing accepts degrees or compass directions (N, SSW, O/E ...) and is averaged on the circle.",
                        ],
                        ["DWD", "data", "Forecast sensor"],
                        ["Solcast", "detailedHourly or detailedForecast", "In kW"],
                        [
                            "Open-Meteo Solar Forecast",
                            "wh_period or watts",
                            "wh_period: energy per period, summed",
                        ],
                    ],
                },
                "sub": [
                    {
                        "text": "Sub-hourly values are averaged per hour (energies per period, wh_period, are summed). `attribute` empty = the first one present. `more_entities` lists further sensors with the same attribute (comma-separated, merged by time), e.g. the tomorrow sensor of Solcast or Open-Meteo for a window past midnight. `history_entity` is a sensor for the history; empty = the attribute of the weather entity.",
                    }
                ],
            },
            {
                "title": "Time range and function",
                "text": "- `hours_back` and `hours_ahead` set the hours of history and forecast; 0 = none. With both 0 the block delivers the current value.\n- `function`: mean, median, min, max or sum (e.g. PV energy in Wh over the hours).\n- `until`: midnight = the forecast ends at local midnight (rest of today, e.g. the PV energy still to come today with `function` sum); empty = `hours_ahead` only.\n- Hours without data are not counted; N is the number of values used.",
            },
            {
                "title": "Solar correction",
                "text": "With `solar_factor` a correction is added to every forecast hour: irradiance (`solar_field` in W/m2, e.g. sun_irradiance of DWD) x `solar_factor` in K per W/m2. Example: with 0.0125, 20 degC at 800 W/m2 counts as 30 degC. 0 = off. History hours stay uncorrected. OUT includes the correction, BASE is the forecast only and SUN = OUT - BASE (the solar offset in K).",
            },
            {
                "title": "Fetching and validity",
                "text": "The values are fetched at the start and then every `refresh_min` minutes on the clock (15 = :00, :15, :30, :45; 60 = full hours). A fetch counts as failed (VALID false, the outputs hold their last value) when the source delivers nothing, or, with `max_age_min` above 0, when the source entity has not reported for that many minutes (an integration that stopped updating). The age is checked at every fetch.",
            },
            {
                "title": "SERIES",
                "text": "SERIES passes the forecast hours on as a DATA value `{t0, step: 3600, v}`: `t0` is the start of the hour of the fetch, the values are solar-corrected, history is left out. An hour without data is null, later hours keep their time. With `hours_ahead` 0 there is no series.",
            },
        ],
        "example": [
            {
                "text": "Forecast of three hours with the temperatures 20, 22 and 24 degC; in the first hour the irradiation correction is +10 K (800 W/m2 x 0.0125), `function` mean:",
                "table": {
                    "head": ["Output", "Value"],
                    "rows": [
                        ["BASE", "22.0"],
                        ["OUT", "25.33 (30, 22, 24)"],
                        ["SUN", "3.33"],
                        ["N", "3"],
                        ["SERIES v", "[30, 22, 24]"],
                    ],
                },
            }
        ],
        "port_notes": {
            "SERIES": "The forecast hours as a series for planner blocks: DATA `{t0, step: 3600, v}`, t0 = start of the hour of the fetch, solar-corrected, history left out.",
            "max_age_min": "Data check: a fetch counts as failed (VALID false) when the source entity has not reported for this many minutes, e.g. an integration that stopped updating; 0 = off. Checked at each fetch.",
            "field": "Quantity of the weather forecast, e.g. temperature; ignored for sensors. wind_bearing accepts degrees or compass directions (N, SSW, O/E ...) and is averaged on the circle.",
            "attribute": "Forecast attribute of a sensor: data (DWD), detailedHourly or detailedForecast (Solcast), wh_period or watts (Open-Meteo Solar Forecast); empty = the first one present.",
        },
        "invalid": "The block has no inputs; the values are fetched. Without values (failed fetch, or the source has not reported for `max_age_min`) VALID is false, N is 0 and OUT, BASE and SUN keep their last value. A wind direction that cancels out (calm) gives no value.",
        "start": "The block is not retained: it fetches the values at the start, until then VALID is false.",
        "see": ["EV_PLAN", "PRICES"],
    },
}
