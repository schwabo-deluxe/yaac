# ruff: noqa: E501  (text data)
"""Documentation of the timer, time-of-day, analog, random and selection blocks (English); German in ``de_timer``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

# one weekday-name table for SCHEDULE (the day names the program understands)
_DAYS_HEAD = ["Day", "Accepted names (not case sensitive)"]

DOCS: dict[str, dict[str, Any]] = {
    # ------------------------------------------------------------------ timers
    "TON": {
        "description": 'The on-delay delays a rising edge: **Q** only becomes true when **IN** has been true for the preset time **PT** without interruption. It is the basic block for "switch on only after the condition has lasted", e.g. to ignore short peaks of a sensor or to start a pump a few seconds after a valve.',
        "function": [
            {
                "title": "Operation",
                "text": "- While IN is false, Q is false and ET is 0.\n- A rising edge at IN starts the elapsed time ET. ET counts up in seconds, Q stays false.\n- When ET reaches PT, Q becomes true and ET stays at PT as long as IN is true.\n- When IN becomes false, Q becomes false at once and ET is reset to 0, also before PT has elapsed. A new rising edge starts again from 0.",
            },
            {
                "title": "Changing PT",
                "text": "PT is read at every evaluation. If PT is lowered below the time that has already elapsed, Q becomes true at once; if it is raised, the block waits for the new time (a Q that is already true goes false again until the new time has elapsed). PT of 0 or less switches Q on together with IN.",
            },
            {
                "title": "Output ET",
                "text": "ET is updated when the block is evaluated (an input changes, PT has elapsed), not continuously: while IN is true and nothing changes, ET keeps the value of the last evaluation and shows PT when Q turns true. The diagram draws ET as the ideal ramp. The online view shows a running timer separately.",
            },
        ],
        "timing": [
            {
                "title": "PT = 3 s: short pulses are suppressed, a long one is passed on delayed",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "0110011111100"},
                    {"name": "Q", "wave": "0000000011100"},
                    {
                        "name": "ET",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [3, 2],
                            [3, 0],
                            [5, 0],
                            [8, 3],
                            [11, 3],
                            [11, 0],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 8, "text": "PT"}],
            }
        ],
        "example": [
            {
                "text": "A presence sensor must be on for 10 s before the light switches on (PT = 10). The rows are the moments at which the block is evaluated; Q and ET are the values after that evaluation. At t = 24 IN drops after only 4 s: the delay is cancelled and Q never becomes true.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "ET [s]"],
                    "rows": [
                        ["0", "false", "false", "0"],
                        ["2", "true", "false", "0"],
                        ["12", "true", "true", "10"],
                        ["15", "false", "false", "0"],
                        ["20", "true", "false", "0"],
                        ["24", "false", "false", "0"],
                    ],
                },
            }
        ],
        "start": "The running time is part of the retained state: after a restart a running TON continues with the elapsed time ET it had.",
        "see": ["TOF", "TP"],
    },
    "TOF": {
        "description": "The off-delay stretches a falling edge: **Q** follows **IN** at once when it becomes true and stays true for the preset time **PT** after IN has become false. Typical uses are run-on times (fan, stairwell light, pump) and bridging short dropouts of a sensor.",
        "function": [
            {
                "title": "Operation",
                "text": "- While IN is true, Q is true and ET is 0. A running delay is cancelled.\n- When IN becomes false while Q is true, ET starts counting up in seconds; Q stays true.\n- When ET reaches PT, Q becomes false and ET stays at PT until IN becomes true again.\n- If IN becomes true again before PT has elapsed, the delay is cancelled: Q stays true and ET is 0. After the next fall of IN the full time PT runs again.\n- While IN is false and Q is already false, the block does nothing.",
            },
            {
                "title": "Changing PT",
                "text": "PT is read at every evaluation. If PT is lowered below the time that has already elapsed, Q becomes false at the next evaluation; if it is raised, the delay is extended. PT of 0 or less switches Q off together with IN, so Q equals IN.",
            },
            {
                "title": "Output ET",
                "text": "ET is updated when the block is evaluated (an input changes, PT has elapsed), not continuously. After the delay has run out ET stays at PT until the next rising edge of IN resets it to 0. The diagram draws ET as the ideal ramp.",
            },
        ],
        "timing": [
            {
                "title": "PT = 3 s: Q drops 3 s after IN; a new rising edge within the delay keeps Q true",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "01100001101100000"},
                    {"name": "Q", "wave": "01111101111111100"},
                    {
                        "name": "ET",
                        "points": [
                            [0, 0],
                            [3, 0],
                            [6, 3],
                            [7, 3],
                            [7, 0],
                            [9, 0],
                            [10, 1],
                            [10, 0],
                            [12, 0],
                            [15, 3],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 6, "text": "PT"}, {"t": 15, "text": "PT"}],
            }
        ],
        "example": [
            {
                "text": "A bathroom fan runs on for 60 s after the light has gone off (PT = 60). The rows are the moments at which the block is evaluated. At t = 50 the light is switched on again within the delay: the delay is cancelled and starts anew at t = 70.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "ET [s]"],
                    "rows": [
                        ["0", "false", "false", "0"],
                        ["5", "true", "true", "0"],
                        ["20", "false", "true", "0"],
                        ["50", "true", "true", "0"],
                        ["70", "false", "true", "0"],
                        ["130", "false", "false", "60"],
                    ],
                },
            }
        ],
        "start": "A running delay is part of the retained state: after a restart Q stays true and the delay continues with the elapsed time ET it had.",
        "see": ["TON", "TP"],
    },
    "TP": {
        "description": "The pulse generator turns a rising edge at **IN** into a pulse of fixed length: **Q** is true for the preset time **PT**, no matter how long IN stays true. It is not retriggerable: changes of IN during the pulse are ignored.",
        "function": [
            {
                "title": "Operation",
                "text": "- A rising edge at IN while no pulse is running sets Q true and starts ET.\n- ET counts up in seconds. When it reaches PT, Q becomes false.\n- Changes of IN during the pulse have no effect: a falling edge does not shorten the pulse, a further rising edge neither extends nor restarts it (the edge is used up).\n- A new pulse needs a new rising edge after the pulse has ended. If IN is still true when the pulse ends, no new pulse starts.\n- After the pulse ET stays at PT as long as IN is true; it is reset to 0 when IN is false (at once at the end of the pulse if IN is already false).",
            },
            {
                "title": "Start and PT",
                "text": "- The first valid value of IN after the start is only the reference: if IN is already true then, no pulse starts.\n- PT of 0 or less: no pulse at all, Q stays false.\n- PT is read at every evaluation: if it is lowered below the time that has already elapsed, a running pulse ends at the next evaluation; if it is raised, the pulse is extended.",
            },
        ],
        "timing": [
            {
                "title": "PT = 3 s: fixed pulse length, no retriggering",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "010111100100011110"},
                    {"name": "Q", "wave": "011100000111011100"},
                    {
                        "name": "ET",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [4, 3],
                            [7, 3],
                            [7, 0],
                            [9, 0],
                            [12, 3],
                            [12, 0],
                            [13, 0],
                            [16, 3],
                            [17, 3],
                            [17, 0],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 4, "text": "PT"}, {"t": 12, "text": "PT"}, {"t": 16, "text": "PT"}],
            }
        ],
        "example": [
            {
                "text": "A pulse of 5 s (PT = 5). The rising edge at t = 2 starts the pulse; the falling edge at t = 3 and the second rising edge at t = 4 change nothing. At t = 7 the pulse ends although IN is still true; ET stays at 5 until IN falls at t = 9. The rows are the moments at which the block is evaluated.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "ET [s]"],
                    "rows": [
                        ["0", "false", "false", "0"],
                        ["2", "true", "true", "0"],
                        ["3", "false", "true", "1"],
                        ["4", "true", "true", "2"],
                        ["7", "true", "false", "5"],
                        ["9", "false", "false", "0"],
                    ],
                },
            }
        ],
        "start": "A running pulse is part of the retained state: after a restart it continues with the elapsed time ET it had. The previous value of IN is retained too, so an edge that happened while Home Assistant was off is recognised at the first evaluation.",
        "see": ["TON", "TOF", "R_TRIG"],
    },
    "R_TRIG": {
        "description": "Detects a rising edge: **Q** is true for one evaluation when **IN** changes from false to true. It turns a level (button, presence, window contact) into a single event, e.g. to set a latch, to start a pulse or to trigger a counter.",
        "function": [
            {
                "title": "Operation",
                "text": "- Q is true in the evaluation in which IN is true and was false in the previous one.\n- In all other evaluations Q is false, also while IN stays true.\n- After an edge the block wakes itself once with zero delay, so Q is false again in the next evaluation. The blocks wired to Q see the true value once.\n- The first valid value of IN after the start is only the reference and gives no edge.",
            }
        ],
        "timing": [
            {
                "title": "Rising edges at t = 2 and t = 7 (the pulse of Q is drawn one step wide; it lasts one evaluation)",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "00111001100"},
                    {"name": "Q", "wave": "00100001000"},
                ],
            }
        ],
        "example": [
            {
                "text": "Successive evaluations of the block. Q is true only in the evaluation of the edge (2 and 5); evaluations 3 and 6 are the zero-delay wake-ups that reset Q.",
                "table": {
                    "head": ["Evaluation", "IN", "Q"],
                    "rows": [
                        ["1", "false", "false"],
                        ["2", "true", "true"],
                        ["3", "true", "false"],
                        ["4", "false", "false"],
                        ["5", "true", "true"],
                        ["6", "true", "false"],
                    ],
                },
            }
        ],
        "start": "The previous value of IN is retained: after a restart an edge that happened while Home Assistant was off is recognised at the first evaluation; if IN is unchanged, there is no pulse.",
        "see": ["F_TRIG", "TP", "RS", "SR"],
    },
    "F_TRIG": {
        "description": "Detects a falling edge: **Q** is true for one evaluation when **IN** changes from true to false. It turns the end of a state (button released, presence gone, window closed) into a single event.",
        "function": [
            {
                "title": "Operation",
                "text": "- Q is true in the evaluation in which IN is false and was true in the previous one.\n- In all other evaluations Q is false, also while IN stays false.\n- After an edge the block wakes itself once with zero delay, so Q is false again in the next evaluation. The blocks wired to Q see the true value once.\n- The first valid value of IN after the start is only the reference and gives no edge.",
            }
        ],
        "timing": [
            {
                "title": "Falling edges at t = 5 and t = 9 (the pulse of Q is drawn one step wide; it lasts one evaluation)",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "00111001100"},
                    {"name": "Q", "wave": "00000100010"},
                ],
            }
        ],
        "example": [
            {
                "text": "Successive evaluations of the block. Q is true only in the evaluation of the edge (3 and 6); evaluations 4 and 7 are the zero-delay wake-ups that reset Q.",
                "table": {
                    "head": ["Evaluation", "IN", "Q"],
                    "rows": [
                        ["1", "false", "false"],
                        ["2", "true", "false"],
                        ["3", "false", "true"],
                        ["4", "false", "false"],
                        ["5", "true", "false"],
                        ["6", "false", "true"],
                        ["7", "false", "false"],
                    ],
                },
            }
        ],
        "start": "The previous value of IN is retained: after a restart an edge that happened while Home Assistant was off is recognised at the first evaluation; if IN is unchanged, there is no pulse.",
        "see": ["R_TRIG", "TOF", "RS", "SR"],
    },
    "RS": {
        "description": "Reset-dominant flip-flop (latch): a true value at **S** sets **Q1**, a true value at **R1** resets it. Q1 keeps its state while both inputs are false. If S and R1 are true at the same time, reset wins and Q1 is false.",
        "function": [
            {
                "title": "Truth table",
                "text": "Q1 = NOT R1 AND (S OR Q1 before).",
                "table": {
                    "head": ["S", "R1", "Q1 (new)"],
                    "rows": [
                        ["false", "false", "unchanged"],
                        ["true", "false", "true"],
                        ["false", "true", "false"],
                        ["true", "true", "false (reset dominates)"],
                    ],
                },
            },
            {
                "title": "Levels, not edges",
                "text": "- The block reacts to the levels of S and R1, not to edges.\n- If S is still true when R1 falls, Q1 becomes true again at once. To set only with an edge, put an [[R_TRIG]] in front of S.",
            },
        ],
        "timing": [
            {
                "title": "Reset-dominant: at t = 8 both inputs are true, Q1 is false; at t = 9 S is still true and sets Q1 again",
                "unit": "s",
                "signals": [
                    {"name": "S", "wave": "01000011110000"},
                    {"name": "R1", "wave": "00001000100100"},
                    {"name": "Q1", "wave": "01110011011000"},
                ],
            }
        ],
        "example": [
            {
                "text": "A heating request is latched: S = start request, R1 = stop request; stop wins. The rows are the moments at which S or R1 changes (see the diagram).",
                "table": {
                    "head": ["t [s]", "S", "R1", "Q1"],
                    "rows": [
                        ["0", "false", "false", "false"],
                        ["1", "true", "false", "true"],
                        ["2", "false", "false", "true"],
                        ["4", "false", "true", "false"],
                        ["5", "false", "false", "false"],
                        ["6", "true", "false", "true"],
                        ["8", "true", "true", "false"],
                        ["9", "true", "false", "true"],
                        ["10", "false", "false", "true"],
                        ["11", "false", "true", "false"],
                    ],
                },
            }
        ],
        "start": "Q1 is part of the retained state: after a restart the latch keeps its state. At the very first start Q1 is false.",
        "see": ["SR", "R_TRIG"],
    },
    "SR": {
        "description": "Set-dominant flip-flop (latch): a true value at **S1** sets **Q1**, a true value at **R** resets it. Q1 keeps its state while both inputs are false. If S1 and R are true at the same time, set wins and Q1 is true.",
        "function": [
            {
                "title": "Truth table",
                "text": "Q1 = S1 OR (Q1 before AND NOT R).",
                "table": {
                    "head": ["S1", "R", "Q1 (new)"],
                    "rows": [
                        ["false", "false", "unchanged"],
                        ["true", "false", "true"],
                        ["false", "true", "false"],
                        ["true", "true", "true (set dominates)"],
                    ],
                },
            },
            {
                "title": "Levels, not edges",
                "text": "- The block reacts to the levels of S1 and R, not to edges.\n- If R is still true when S1 falls, Q1 becomes false at once. To reset only with an edge, put an [[R_TRIG]] in front of R.",
            },
        ],
        "timing": [
            {
                "title": "Set-dominant: at t = 8 both inputs are true, Q1 is true; at t = 9 S1 has fallen, R is still true and resets Q1",
                "unit": "s",
                "signals": [
                    {"name": "S1", "wave": "01000011100000"},
                    {"name": "R", "wave": "00001000111000"},
                    {"name": "Q1", "wave": "01110011100000"},
                ],
            }
        ],
        "example": [
            {
                "text": "A heating request is latched: S1 = start request, R = stop request; start wins. The rows are the moments at which S1 or R changes (see the diagram).",
                "table": {
                    "head": ["t [s]", "S1", "R", "Q1"],
                    "rows": [
                        ["0", "false", "false", "false"],
                        ["1", "true", "false", "true"],
                        ["2", "false", "false", "true"],
                        ["4", "false", "true", "false"],
                        ["5", "false", "false", "false"],
                        ["6", "true", "false", "true"],
                        ["8", "true", "true", "true"],
                        ["9", "false", "true", "false"],
                        ["11", "false", "false", "false"],
                    ],
                },
            }
        ],
        "start": "Q1 is part of the retained state: after a restart the latch keeps its state. At the very first start Q1 is false.",
        "see": ["RS", "R_TRIG"],
    },
    # ------------------------------------------------------------------ time of day
    "CLOCK": {
        "description": "Delivers the current local time of day as numbers: **HOUR** (decimal hours), **WDAY** (weekday) and **WEEKEND**. The time zone is the one configured in Home Assistant. Compare HOUR with limits to build your own time conditions; for fixed windows and weekly programs use [[TIME_WINDOW]] and [[SCHEDULE]].",
        "function": [
            {
                "title": "Outputs",
                "text": "- HOUR = hour + minute / 60 + second / 3600 of the local time, rounded to 4 decimals (6.5 = 06:30, 23.25 = 23:15).\n- WDAY: 1 = Monday ... 7 = Sunday.\n- WEEKEND: true on Saturday and Sunday.\n- The outputs are recalculated at the next multiple of `step_s` seconds (default 60, at least 1), so they change at most that often.",
            }
        ],
        "example": [
            {
                "text": "Outputs at some local times (time zone Europe/Berlin):",
                "table": {
                    "head": ["Local time", "HOUR", "WDAY", "WEEKEND"],
                    "rows": [
                        ["Sat 2026-12-05 06:30:00", "6.5", "6", "true"],
                        ["Mon 2026-12-07 23:15:36", "23.26", "1", "false"],
                        ["Sun 2026-12-06 00:00:00", "0", "7", "true"],
                    ],
                },
            }
        ],
        "see": ["TIME_WINDOW", "SCHEDULE", "SUN"],
    },
    "SCHEDULE": {
        "description": "A weekly program: a list of switch points “days time=value”. **OUT** has the value of the switch point reached last, **Q** is true while that value is not 0. Use it for set point profiles of a room (warmer by day, cooler at night, different at weekends) or for on/off times with the values 1 and 0.",
        "function": [
            {
                "title": "Syntax of PROGRAM",
                "text": "- A switch point is written `days time=value`; switch points are separated by `;` or by a new line. Example: `Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,So 08:00=21`.\n- `time` is `H` or `HH:MM` (0:00 to 23:59), `value` a number (decimal point or comma).\n- `days` is optional: a list separated by commas (`Sa,So`), a range (`Mo-Fr`; ranges that wrap around the weekend such as `Fr-Mo` work) or a mix. Without days the switch point applies every day (also written `daily`, `*` or `Mo-So`).",
                "sub": [
                    {
                        "title": "Day names",
                        "table": {
                            "head": _DAYS_HEAD,
                            "rows": [
                                ["Monday", "Mo, Mon, Montag, Monday"],
                                ["Tuesday", "Di, Tu, Tue, Dienstag, Tuesday"],
                                ["Wednesday", "Mi, We, Wed, Mittwoch, Wednesday"],
                                ["Thursday", "Do, Th, Thu, Donnerstag, Thursday"],
                                ["Friday", "Fr, Fri, Freitag, Friday"],
                                ["Saturday", "Sa, Sat, Samstag, Saturday"],
                                ["Sunday", "So, Su, Sun, Sonntag, Sunday"],
                            ],
                        },
                    }
                ],
            },
            {
                "title": "Evaluation",
                "text": "- OUT is the value of the last switch point at or before the current time. The program repeats every week: on Monday before the first switch point of the day the last point of the days before (e.g. Sunday night) is valid.\n- If two switch points have the same time, the later one in the text wins.\n- The block wakes itself at the next switch point (at least every hour, so that changes of daylight saving time are noticed).\n- Local time and time zone are those of Home Assistant.",
            },
        ],
        "timing": [
            {
                "title": "PROGRAM = 06:30=21; 22:00=0 (every day), OUT over one day",
                "unit": "h",
                "signals": [
                    {
                        "name": "OUT",
                        "points": [[0, 0], [6.5, 0], [6.5, 21], [22, 21], [22, 0], [24, 0]],
                        "max": 21,
                    },
                ],
                "marks": [{"t": 6.5, "text": "06:30"}, {"t": 22, "text": "22:00"}],
            }
        ],
        "example": [
            {
                "text": "PROGRAM = `Mo-Fr 06:30=21; Mo-Fr 22:00=0; Sa,So 08:00=21; Sa,So 23:00=0`. On Monday at 05:00 the last switch point is still Sunday 23:00.",
                "table": {
                    "head": ["Time", "OUT", "Q"],
                    "rows": [
                        ["Mon 05:00", "0", "false"],
                        ["Mon 06:30", "21", "true"],
                        ["Mon 22:00", "0", "false"],
                        ["Sat 07:59", "0", "false"],
                        ["Sat 08:00", "21", "true"],
                        ["Sat 23:30", "0", "false"],
                    ],
                },
            }
        ],
        "invalid": "A PROGRAM without any switch point makes OUT and Q invalid. A PROGRAM that cannot be read (unknown day, missing `=`, bad time or value) is reported when the plan is checked.",
        "start": "The block has no state of its own: at the start the value follows from the program and the clock (the last switch point of the past 8 days).",
        "see": ["TIME_WINDOW", "CLOCK"],
    },
    "TIME_WINDOW": {
        "description": "**Q** is true inside a time window of the day: from the switch-on time **ON** to the switch-off time **OFF**, only on the selected **DAYS**. A window with OFF before ON runs over midnight.",
        "function": [
            {
                "title": "Rules",
                "text": "ON and OFF are written `H` or `HH:MM` (0:00 to 23:59). DAYS uses the syntax of [[SCHEDULE]] (`Mo-Fr`, `Sa,So`, `Fr-Mo`); empty = every day.",
                "table": {
                    "head": ["Setting", "Q is true"],
                    "rows": [
                        [
                            "ON before OFF (e.g. 06:00 to 22:00)",
                            "from ON to OFF on every selected day",
                        ],
                        [
                            "OFF before ON (e.g. 22:00 to 06:00)",
                            "from ON on a selected day until OFF of the following day; the day counts from ON",
                        ],
                        [
                            "ON = OFF",
                            "for 24 hours from ON on every selected day; consecutive selected days join (whole day), without DAYS Q is always true",
                        ],
                    ],
                },
            },
            {
                "title": "Evaluation",
                "text": "The block wakes itself at the next switching time (at least every hour, so that changes of daylight saving time are noticed). Local time and time zone are those of Home Assistant.",
            },
        ],
        "timing": [
            {
                "title": "ON = 22:00, OFF = 06:00 (time of day in hours): the window runs over midnight",
                "unit": "h",
                "signals": [
                    {"name": "Q", "wave": "111111000000000000000011111111111111"},
                ],
                "marks": [{"t": 6, "text": "OFF"}, {"t": 22, "text": "ON"}],
            }
        ],
        "example": [
            {
                "text": "ON = 22:00, OFF = 06:00, DAYS = Mo-Fr. The night from Friday to Saturday still belongs to Friday; Saturday night does not count.",
                "table": {
                    "head": ["Time", "Q"],
                    "rows": [
                        ["Mon 05:00", "false"],
                        ["Mon 22:00", "true"],
                        ["Tue 05:59", "true"],
                        ["Tue 06:00", "false"],
                        ["Fri 23:00", "true"],
                        ["Sat 05:00", "true"],
                        ["Sat 06:00", "false"],
                        ["Sat 23:00", "false"],
                    ],
                },
            }
        ],
        "invalid": "An ON, OFF or DAYS that cannot be read is reported when the plan is checked.",
        "start": "The block has no state of its own: at the start Q follows from the times and the clock.",
        "see": ["SCHEDULE", "CLOCK", "SUN"],
    },
    "SUN": {
        "description": "Position and times of the sun at the Home Assistant location (latitude, longitude and time zone from the HA configuration). **DAY** is true between sunrise and sunset, each shifted by an offset; **ELEV** and **AZ** give the current position of the sun, **RISE** and **SET** today's times.",
        "function": [
            {
                "title": "Outputs",
                "text": "- DAY is true from sunrise + `RISE_OFFSET_MIN` to sunset + `SET_OFFSET_MIN`. A negative offset means earlier, a positive one later: 30 and -30 switch DAY on 30 min after sunrise and off 30 min before sunset.\n- ELEV: sun elevation in degrees (negative = below the horizon), rounded to 0.01. AZ: azimuth in degrees, 0 = north, 90 = east, 180 = south, 270 = west, rounded to 0.1.\n- RISE and SET: today's sunrise and sunset as local time in hours (6.5 = 06:30), without the offsets. Sunrise and sunset are the moments at which the sun's elevation passes -0.833 degrees (refraction and size of the sun's disc).\n- If the sun does not cross the horizon that day (polar day or night), RISE and SET are invalid and DAY is true while ELEV is above -0.833. If only one of the two events exists, DAY is open on the other side.",
            },
            {
                "title": "Accuracy and updates",
                "text": "The position is calculated with a simple almanac (about 0.1 degrees). ELEV and AZ are updated every `step_s` seconds (default 300, at least 10); DAY switches exactly at sunrise and sunset including the offsets.",
            },
        ],
        "example": [
            {
                "title": "Position and times",
                "text": "At 48.14 N, 11.58 E (Munich), time zone Europe/Berlin, at 12:00 local time:",
                "table": {
                    "head": ["Date", "ELEV", "AZ", "RISE", "SET"],
                    "rows": [
                        ["2026-06-21", "61.11", "142.1", "5.2236", "21.2925"],
                        ["2026-12-21", "18.38", "177.2", "8.0197", "16.3706"],
                    ],
                },
            },
            {
                "title": "Offsets",
                "text": "`RISE_OFFSET_MIN` = 30, `SET_OFFSET_MIN` = -30 on 2026-12-21 (sunrise 08:01, sunset 16:22):",
                "table": {
                    "head": ["Time", "DAY"],
                    "rows": [
                        ["08:30", "false"],
                        ["08:32", "true"],
                        ["15:50", "true"],
                        ["15:53", "false"],
                    ],
                },
            },
        ],
        "invalid": "RISE and SET are invalid on days without sunrise or sunset.",
        "see": ["TIME_WINDOW", "CLOCK"],
    },
    # ------------------------------------------------------------------ analog
    "PT1": {
        "description": "A first-order lag (PT1 element): **OUT** approaches **K · IN** along an exponential curve with the time constant **T**. Use it to smooth a noisy value or as a simple model of a process, e.g. the temperature of a room that follows the heating.",
        "function": [
            {
                "title": "Behaviour",
                "text": "T · dOUT/dt + OUT = K · IN. After a step of IN, OUT covers 63 % of the way to the new final value K · IN in the time T and 99 % in 5 T.",
                "table": {
                    "head": ["Time after the step", "Share of the step reached"],
                    "rows": [
                        ["T", "63.2 %"],
                        ["2 T", "86.5 %"],
                        ["3 T", "95.0 %"],
                        ["4 T", "98.2 %"],
                        ["5 T", "99.3 %"],
                    ],
                },
            },
            {
                "title": "Calculation",
                "text": "- The calculation is exact: OUT := OUT + (K · IN - OUT) · (1 - e^(-dt/T)) with dt = time since the last evaluation. A longer step only updates OUT less often, it does not change the curve.\n- The IN that was valid before applies over the elapsed time; a new IN acts from the moment of its change.\n- While OUT is not settled the block wakes every `step_s` seconds; without `step_s` every T/50, limited to 1 to 60 s. When OUT is closer than 1e-6 (relative, at least absolute) to K · IN it is set to K · IN and the block rests.",
            },
            {
                "title": "Special cases",
                "text": "- T of 0 or less: no lag, OUT = K · IN at once.\n- Start: without `init` OUT starts at K · IN of the first evaluation (no start-up transient). With `init` OUT starts at that value and approaches K · IN.\n- A change of K acts like a change of IN (the target is K · IN).",
            },
        ],
        "timing": [
            {
                "title": "T = 4 s, K = 1: step response; after T the output has covered 63 % of the way",
                "unit": "s",
                "signals": [
                    {
                        "name": "IN",
                        "points": [[0, 0], [2, 0], [2, 20], [14, 20], [14, 5], [20, 5]],
                        "max": 20,
                    },
                    {
                        "name": "OUT",
                        "points": [
                            [0, 0],
                            [2, 0],
                            [3, 4.42],
                            [4, 7.87],
                            [5, 10.55],
                            [6, 12.64],
                            [7, 14.27],
                            [8, 15.54],
                            [9, 16.52],
                            [10, 17.29],
                            [11, 17.89],
                            [12, 18.36],
                            [13, 18.72],
                            [14, 19],
                            [15, 15.91],
                            [16, 13.49],
                            [17, 11.62],
                            [18, 10.15],
                            [19, 9.01],
                            [20, 8.12],
                        ],
                        "max": 20,
                    },
                ],
                "marks": [{"t": 6, "text": "T"}, {"t": 18, "text": "T"}],
            }
        ],
        "example": [
            {
                "text": "K = 1, T = 10 s, IN jumps from 0 to 20. With `init` = 5 and a first IN of 20 the output starts at 5 and reaches 14.48 after 10 s and 17.97 after 20 s.",
                "table": {
                    "head": ["t after the step [s]", "OUT"],
                    "rows": [
                        ["0", "0.00"],
                        ["10 (T)", "12.64"],
                        ["20 (2 T)", "17.29"],
                        ["30 (3 T)", "19.00"],
                        ["40 (4 T)", "19.63"],
                        ["50 (5 T)", "19.87"],
                    ],
                },
            }
        ],
        "start": "OUT and the target value are part of the retained state: after a restart the lag continues from the retained OUT.",
        "see": ["RAMP"],
    },
    "RAMP": {
        "description": "Limits the speed of change of a value: **OUT** follows **IN**, but rises by at most **UP** within **T_UP** seconds and falls by at most **DOWN** within **T_DOWN** seconds. Use it for smooth dimming, soft changes of a set point or to avoid abrupt jumps.",
        "function": [
            {
                "title": "Rates",
                "text": '- Rising speed: UP / T_UP per second, falling speed: DOWN / T_DOWN per second (in units of IN). UP = 1 within T_UP = 2 s is 0.5 per second.\n- UP, DOWN or the time at 0 or less: no limit in this direction, OUT jumps to IN at once. The value 0 therefore means "jump immediately".\n- OUT reaches IN exactly and stays there. BUSY is true while OUT differs from IN.\n- If IN changes during a ramp, OUT goes on from its current value towards the new IN with the speed of the new direction.\n- The time at rest does not count: a ramp starts at the moment IN changes.',
            },
            {
                "title": "Start and RESET",
                "text": "- Start: OUT starts at the first value of IN, there is no ramp at the start.\n- RESET true: OUT jumps to IN at once.",
            },
            {
                "title": "Calculation steps",
                "text": "While moving, the block wakes every `step_s` seconds (or earlier, when it reaches IN); without `step_s` every 1/100 of the remaining ramp time, limited to 1 to 60 s.",
            },
        ],
        "timing": [
            {
                "title": "UP = 1 within T_UP = 2 s (0.5 per s), DOWN = 1 within T_DOWN = 1 s (1 per s)",
                "unit": "s",
                "signals": [
                    {
                        "name": "IN",
                        "points": [[0, 0], [1, 0], [1, 4], [11, 4], [11, 1], [16, 1]],
                        "max": 4,
                    },
                    {
                        "name": "OUT",
                        "points": [[0, 0], [1, 0], [9, 4], [11, 4], [14, 1], [16, 1]],
                        "max": 4,
                    },
                    {"name": "BUSY", "wave": "0111111110011100"},
                ],
            }
        ],
        "example": [
            {
                "text": "The ramp of the diagram. The rows are evaluations (at the change of IN and at the calculation steps of 1 s):",
                "table": {
                    "head": ["t [s]", "IN", "OUT", "BUSY"],
                    "rows": [
                        ["0", "0", "0", "false"],
                        ["1", "4", "0", "true"],
                        ["5", "4", "2", "true"],
                        ["9", "4", "4", "false"],
                        ["11", "1", "4", "true"],
                        ["14", "1", "1", "false"],
                    ],
                },
            }
        ],
        "start": "OUT and the busy state are part of the retained state: after a restart a ramp in progress continues.",
        "see": ["PT1"],
    },
    "HYST": {
        "description": "Two-point switch with hysteresis: **Q** switches on when **IN** reaches or exceeds **HIGH** and off when IN falls to or below **LOW**; between the thresholds Q keeps its state. The gap prevents chattering, e.g. for a heating, a fan or a dehumidifier.",
        "function": [
            {
                "title": "Rules",
                "text": "- IN at or above HIGH: Q is true.\n- IN at or below LOW: Q is false.\n- IN between LOW and HIGH: Q is unchanged.\n- At the first start Q is false: if IN is between the thresholds, Q stays false until HIGH is reached.\n- LOW greater than HIGH is not a valid setting: Q is invalid. With LOW = HIGH the block is a comparator (Q true for IN at or above HIGH).",
            }
        ],
        "timing": [
            {
                "title": "HIGH = 6, LOW = 3: Q switches on at 6 and off at 3, not in between",
                "unit": "s",
                "signals": [
                    {
                        "name": "IN",
                        "points": [[0, 3], [3, 6], [5, 8], [10, 3], [14, 5], [17, 6], [19, 4]],
                        "max": 8,
                    },
                    {"name": "Q", "wave": "00011111110000000111"},
                ],
            }
        ],
        "example": [
            {
                "text": "A fan starts at 22 °C and stops at 20 °C (HIGH = 22, LOW = 20). The rows are successive values of IN:",
                "table": {
                    "head": ["IN [°C]", "Q"],
                    "rows": [
                        ["19.5", "false"],
                        ["20.5", "false"],
                        ["21.9", "false"],
                        ["22.0", "true"],
                        ["21.0", "true"],
                        ["20.1", "true"],
                        ["20.0", "false"],
                        ["20.5", "false"],
                        ["23.0", "true"],
                    ],
                },
            }
        ],
        "start": "Q is part of the retained state: after a restart the switch keeps its state.",
        "see": ["LIMIT"],
    },
    # ------------------------------------------------------------------ logic / math
    "XOR": {
        "description": "Exclusive OR: **OUT** is true when an odd number of inputs is true (with two inputs: exactly one). Every change of any single input flips the output, so several switches can feed one [[TAPS]].",
        "function": [
            {
                "title": "Truth table (two inputs)",
                "table": {
                    "head": ["IN1", "IN2", "OUT"],
                    "rows": [
                        ["false", "false", "false"],
                        ["true", "false", "true"],
                        ["false", "true", "true"],
                        ["true", "true", "false"],
                    ],
                },
            },
            {
                "title": "More inputs",
                "text": "- OUT is the parity of the inputs: true for 1, 3, 5 ... true inputs (three inputs: true, true, true gives true; true, true, false gives false).\n- Open inputs count as false.\n- The order of the inputs does not matter.",
            },
        ],
        "see": ["TAPS"],
    },
    "LIMIT": {
        "description": "Limits **IN** to the range **MIN** ... **MAX**: values below MIN give MIN, values above MAX give MAX, values in between pass unchanged.",
        "function": [
            {
                "text": "OUT = min(max(IN, MIN), MAX). MIN greater than MAX is not a valid setting: OUT is invalid. With MIN = MAX the output is constant.",
            }
        ],
        "example": [
            {
                "text": "MIN = 0, MAX = 100:",
                "table": {
                    "head": ["IN", "OUT"],
                    "rows": [["-5", "0"], ["50", "50"], ["120", "100"]],
                },
            }
        ],
        "see": ["SCALE", "HYST"],
    },
    "ROUND": {
        "description": "Rounds **IN** to a multiple of **STEP**: 1 = whole numbers, 0.5 = half steps, 0.1 = one decimal. MODE selects the direction; an optional hysteresis keeps the output stable while IN hovers around a rounding limit.",
        "function": [
            {
                "title": "MODE",
                "text": "The results for STEP = 1:",
                "table": {
                    "head": ["MODE", "Rounding", "IN = 2.5", "IN = -2.5"],
                    "rows": [
                        ["nearest", "to the nearest multiple; halves away from zero", "3", "-3"],
                        ["up", "to the next multiple at or above IN", "3", "-2"],
                        ["down", "to the next multiple at or below IN", "2", "-3"],
                    ],
                },
            },
            {
                "title": "Hysteresis and special cases",
                "text": "- HYST greater than 0: the last output is kept as long as IN is not more than STEP/2 + HYST away from it; only beyond that the block rounds anew. A value hovering around a rounding limit does not flap (e.g. STEP 0.5, HYST 0.1 for thermostats with half-degree steps). HYST of 0 or less: no hysteresis.\n- STEP of 0 or less: no rounding, OUT = IN.\n- The result is rounded to a number of decimals that fits STEP, so no float artefacts such as 20.1000000001 occur.",
            },
        ],
        "example": [
            {
                "title": "Half steps",
                "text": "STEP = 0.5, MODE = nearest:",
                "table": {
                    "head": ["IN", "OUT"],
                    "rows": [
                        ["21.24", "21.0"],
                        ["21.26", "21.5"],
                        ["21.75", "22.0"],
                        ["22.25", "22.5"],
                    ],
                },
            },
            {
                "title": "With hysteresis",
                "text": "STEP = 0.5. IN hovers around the rounding limit 20.75; with HYST = 0.1 the output stays at 20.5 until IN is more than 0.35 away from it.",
                "table": {
                    "head": ["IN", "OUT without HYST", "OUT with HYST = 0.1"],
                    "rows": [
                        ["20.74", "20.5", "20.5"],
                        ["20.76", "21.0", "20.5"],
                        ["20.9", "21.0", "21.0"],
                        ["20.76", "21.0", "21.0"],
                        ["20.6", "20.5", "20.5"],
                    ],
                },
            },
        ],
        "start": "The last output (for the hysteresis) is retained.",
        "see": ["LIMIT"],
    },
    "INTERP": {
        "description": "Characteristic curve: **OUT** is read from a curve through 2 to 20 points x:y by linear interpolation, e.g. a heating curve (flow temperature as a function of the outdoor temperature). Outside the first and last point OUT holds the end value or continues the end segment (OUTSIDE).",
        "function": [
            {
                "title": "Points",
                "text": "- POINTS: 2 to 20 points `x:y`, separated by `;` or by a new line, e.g. the heating curve `-10:55; 0:45; 10:35; 20:25`. Decimal point or comma.\n- The x values must be strictly increasing. A list that cannot be read (fewer than 2 or more than 20 points, `:` missing, no number, x not increasing) is reported when the plan is checked.\n- Between two points OUT is interpolated linearly: y = y0 + (y1 - y0) · (x - x0) / (x1 - x0).\n- The dialog has a curve editor.",
            },
            {
                "title": "OUTSIDE",
                "table": {
                    "head": ["OUTSIDE", "IN below the first or above the last point"],
                    "rows": [
                        ["hold", "OUT is the y value of the first or last point"],
                        [
                            "extrapolate",
                            "the first or last segment is continued as a straight line",
                        ],
                    ],
                },
            },
        ],
        "example": [
            {
                "text": "POINTS = `-10:55; 0:45; 10:35; 20:25`:",
                "table": {
                    "head": ["IN", "OUT (hold)", "OUT (extrapolate)"],
                    "rows": [
                        ["-15", "55", "60"],
                        ["-10", "55", "55"],
                        ["-5", "50", "50"],
                        ["5", "40", "40"],
                        ["20", "25", "25"],
                        ["25", "25", "20"],
                    ],
                },
            }
        ],
        "see": ["SCALE", "LIMIT"],
    },
    "DEWPOINT": {
        "description": "Calculates the dew point in °C from the air temperature **T** and the relative humidity **RH** with the Magnus formula. Use it e.g. to control a ventilation or to warn when a surface is colder than the dew point (condensation, mould).",
        "function": [
            {
                "title": "Formula",
                "text": "g = ln(RH / 100) + a · T / (b + T); OUT = b · g / (a - g). The constants depend on the temperature:",
                "table": {
                    "head": ["Temperature T", "a", "b"],
                    "rows": [
                        ["0 °C and above", "17.62", "243.12"],
                        ["below 0 °C", "22.46", "272.62"],
                    ],
                },
            },
            {
                "title": "Invalid values",
                "text": "RH must be greater than 0 and at most 100. For RH outside this range, and for a result that is not a finite number, OUT is invalid.",
            },
        ],
        "example": [
            {
                "table": {
                    "head": ["T [°C]", "RH [%]", "OUT [°C]"],
                    "rows": [
                        ["20", "50", "9.26"],
                        ["20", "100", "20.00"],
                        ["25", "60", "16.69"],
                        ["5", "80", "1.83"],
                        ["-5", "70", "-9.11"],
                        ["20", "0", "invalid"],
                        ["20", "101", "invalid"],
                    ],
                },
            }
        ],
    },
    # ------------------------------------------------------------------ random
    "RANDOM": {
        "description": "Delivers a random number between **MIN** and **MAX** (evenly distributed) and changes it from time to time: every **PT** seconds and on every rising edge of **TRIG**, as long as **EN** is true. Typical uses are presence simulation (varying brightness or set points) and tests.",
        "function": [
            {
                "title": "Operation",
                "text": "- At the first evaluation after the start a value is drawn at once, also when EN is false.\n- While EN is true a new value is drawn every PT seconds (counted from the last draw) and on every rising edge of TRIG. A draw by TRIG restarts the time PT.\n- While EN is false OUT holds the last value; the running time is reset and TRIG has no effect.\n- PT of 0 or less: no periodic draw, only TRIG draws.\n- MIN greater than MAX: the limits are swapped.",
            },
            {
                "title": "Seed",
                "text": "With `seed` set, the random generator of the block starts from this text, so that the same sequence is drawn after every start (tests, backtest). Empty: a new random sequence on every start.",
            },
        ],
        "start": "The value, the elapsed time, the running state and the last state of TRIG are retained: after a restart the block continues its period where it stopped.",
        "see": ["RANDOM_DELAY", "RANDOM_SWITCH"],
    },
    "RANDOM_DELAY": {
        "description": "Delays every change of **IN** by a random time between **DMIN** and **DMAX** seconds: **Q** follows IN after the delay, which is drawn anew for every change. It keeps actions from happening in the same second every day, e.g. lights off at 22:30 plus 0 to 40 min (DMIN = 0, DMAX = 2400).",
        "function": [
            {
                "title": "Operation",
                "text": "- If IN differs from Q, a delay is drawn (evenly between DMIN and DMAX, swapped if DMIN is greater than DMAX, never below 0). REMAIN shows the seconds until Q follows IN. When the delay has run out, Q takes the value of IN.\n- If IN goes back to the value of Q before the delay has run out, the delay is cancelled and Q stays as it is. The next change draws a new delay.\n- `edges` = both: every change is delayed. `edges` = rising: only switching on is delayed; a falling IN switches Q off at once and cancels a running delay.\n- REMAIN = 0 means that nothing is pending; it is updated when the block is evaluated.\n- At the very first start the first value of IN is taken over at once, without delay.",
            },
            {
                "title": "Seed",
                "text": "With `seed` set, the random generator of the block starts from this text, so that the same sequence is drawn after every start. Empty: a new random sequence on every start.",
            },
        ],
        "timing": [
            {
                "title": "DMIN = 2 s, DMAX = 4 s, one possible run: delays drawn d1 = 3 s, d2 = 2 s, d4 = 4 s; the pulse at t = 10 is shorter than its delay and is swallowed",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "01111110001000111111"},
                    {"name": "Q", "wave": "00001111100000000011"},
                ],
                "marks": [{"t": 4, "text": "d1"}, {"t": 9, "text": "d2"}, {"t": 18, "text": "d4"}],
            }
        ],
        "example": [
            {
                "text": "DMIN = DMAX = 3 s (the delay is always 3 s). The rows are the moments at which the block is evaluated. At t = 6 IN goes back before the delay has run out: Q stays true.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "REMAIN [s]"],
                    "rows": [
                        ["0", "false", "false", "0"],
                        ["1", "true", "false", "3"],
                        ["4", "true", "true", "0"],
                        ["5", "false", "true", "3"],
                        ["6", "true", "true", "0"],
                        ["7", "false", "true", "3"],
                        ["10", "false", "false", "0"],
                    ],
                },
            }
        ],
        "start": "Q, the pending delay and the drawn delay are retained: a running delay continues after a restart where it stopped.",
        "see": ["RANDOM", "RANDOM_SWITCH", "TON"],
    },
    "RANDOM_SWITCH": {
        "description": "Presence simulation: while **EN** is true, **Q** switches on and off by itself. Each on phase lasts a random time between **ON_MIN** and **ON_MAX** seconds, each off phase between **OFF_MIN** and **OFF_MAX** seconds.",
        "function": [
            {
                "title": "Operation",
                "text": "- When EN becomes true, the block starts with an off phase of random length; then on and off phases alternate.\n- Every phase lasts at least 1 s, so that ranges of 0 cannot make Q toggle endlessly. If a minimum is greater than its maximum, the two are swapped.\n- When EN becomes false, Q is switched off at once and REMAIN is 0.\n- REMAIN is the time to the next switch at the last evaluation.",
            },
            {
                "title": "Seed",
                "text": "With `seed` set, the random generator of the block starts from this text, so that the same sequence is drawn after every start. Empty: a new random sequence on every start.",
            },
        ],
        "example": [
            {
                "text": "ON_MIN = ON_MAX = 10 s and OFF_MIN = OFF_MAX = 5 s (fixed lengths instead of random ones). EN turns on at t = 1 and off at t = 30.",
                "table": {
                    "head": ["t [s]", "EN", "Q", "REMAIN [s]"],
                    "rows": [
                        ["0", "false", "false", "0"],
                        ["1", "true", "false", "5"],
                        ["6", "true", "true", "10"],
                        ["16", "true", "false", "5"],
                        ["21", "true", "true", "10"],
                        ["30", "false", "false", "0"],
                    ],
                },
            }
        ],
        "start": "While EN is true, the running phase (Q, the remaining time and the phase length) is retained: after a restart it continues where it stopped. While EN is false nothing is retained.",
        "see": ["RANDOM", "RANDOM_DELAY"],
    },
    # ------------------------------------------------------------------ selection
    "MOVE": {
        "description": "Sample and hold: copies **IN** to **OUT** and keeps the value. In mode `edge` it copies at the moment **EN** turns on, in mode `level` it follows IN while EN is true. Use it to store a value at an event, e.g. the room temperature at the moment a window is opened.",
        "function": [
            {
                "title": "Modes",
                "table": {
                    "head": ["mode", "OUT"],
                    "rows": [
                        [
                            "edge",
                            "takes IN at every rising edge of EN and holds it until the next one",
                        ],
                        [
                            "level",
                            "follows IN while EN is true and holds the last value while EN is false",
                        ],
                    ],
                },
            },
            {
                "title": "Rules",
                "text": "- Until the first copy OUT follows IN, so that a block behind it (e.g. [[SEL]]) stays valid.\n- Mode edge: the first valid value of EN after the start is only the reference, so a restart with EN already true copies nothing.\n- An invalid EN does nothing (no copy, state unchanged). An invalid IN is not copied; OUT stays at the held value (before the first copy it is invalid, like IN).\n- The held value is retained across a restart.",
            },
        ],
        "example": [
            {
                "text": "The same inputs in both modes. In mode edge OUT is stored at t = 2 and t = 6 (rising edges of EN); in mode level OUT follows IN while EN is true.",
                "table": {
                    "head": ["t", "IN", "EN", "OUT (edge)", "OUT (level)"],
                    "rows": [
                        ["0", "1", "false", "1", "1"],
                        ["1", "5", "false", "5", "5"],
                        ["2", "5", "true", "5", "5"],
                        ["3", "8", "true", "5", "8"],
                        ["4", "8", "false", "5", "8"],
                        ["5", "9", "false", "5", "8"],
                        ["6", "9", "true", "9", "9"],
                        ["7", "3", "true", "9", "3"],
                        ["8", "3", "false", "9", "3"],
                    ],
                },
            }
        ],
        "start": "The held value is retained.",
        "see": ["SEL"],
    },
    "SEL": {
        "description": "Selector (multiplexer): **OUT** is the input with the number **K**: K = 0 selects IN0, K = 1 selects IN1 and so on. Use it to switch between several values, e.g. the set points of different operating modes.",
        "function": [
            {
                "title": "Selection",
                "text": "- K is rounded to a whole number (exactly .5 goes to the even number: 0.5 gives 0, 1.5 gives 2, 2.5 gives 2) and limited to the existing inputs: below 0 selects IN0, above the last input selects the last one. A K that is not a number selects IN0.\n- More inputs are added with `+` in the editor (up to IN7).\n- To select with a binary value, convert it with [[B2R]] (false = 0, true = 1).",
            },
            {
                "title": "Invalid inputs",
                "text": "Only K and the selected input have to be valid: an invalid input that is not selected does not make OUT invalid, so a fallback value stays usable while another branch has no value. If K or the selected input is invalid, OUT is invalid.",
            },
        ],
        "example": [
            {
                "text": "Four inputs, IN0 = 10, IN1 = 20, IN2 = 30, IN3 = 40:",
                "table": {
                    "head": ["K", "selected input", "OUT"],
                    "rows": [
                        ["-1", "IN0", "10"],
                        ["0.5", "IN0", "10"],
                        ["1", "IN1", "20"],
                        ["1.5", "IN2", "30"],
                        ["2.5", "IN2", "30"],
                        ["7", "IN3", "40"],
                    ],
                },
            }
        ],
        "see": ["SEL_DATA", "MOVE"],
    },
    "SEL_DATA": {
        "description": "Selector for data values: **OUT** is the DATA input with the number **K** (IN0, IN1, ...). Use it e.g. for one scene per input; the scenes can be typed into the unwired inputs as JSON or YAML.",
        "function": [
            {
                "text": "- K is rounded to a whole number (exactly .5 goes to the even number) and limited to the existing inputs, like in [[SEL]]; a K that is not a number selects IN0.\n- More inputs are added with `+` in the editor (up to IN7).\n- Only K and the selected input have to be valid: an invalid input that is not selected does not make OUT invalid.",
            }
        ],
        "see": ["SEL"],
    },
}
