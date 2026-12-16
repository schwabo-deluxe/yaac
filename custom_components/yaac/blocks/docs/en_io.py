# ruff: noqa: E501  (text data)
"""Documentation of the input/output, code, color, bundle, reference, jump mark and area blocks (English); German in ``de_io``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

# -- entity inputs (IN_REAL, IN_BOOL) -------------------------------------------------------------

_STALE_TIMING: list[dict[str, Any]] = [
    {
        "title": "stale_min = 10: reports at minute 0, 6 and 22; VALID is false from 10 minutes after the last report until the next one",
        "unit": "min",
        "signals": [
            {"name": "HA", "wave": "1" + "0" * 5 + "1" + "0" * 15 + "1" + "0" * 7},
            {"name": "VALID", "wave": "1" * 16 + "0" * 6 + "1" * 8},
        ],
        "marks": [{"t": 16, "text": "6 + stale_min"}],
    }
]

_UNAVAIL_TABLE: dict[str, Any] = {
    "head": ["unavail", "Unreadable state (unavailable, unknown, other text)"],
    "rows": [
        ["`invalid`", "OUT becomes invalid (default)."],
        [
            "`hold`",
            "The unreadable state is ignored: the last valid value stays at OUT and the state does not count as a report. As long as no valid value is known (after a start or restart), OUT is invalid.",
        ],
    ],
}

_IN_DATA_CHECK: dict[str, Any] = {
    "title": "Data check (stale_min and VALID)",
    "text": "- With `stale_min` > 0 the block gets the output **VALID**. It is true while the entity delivers data and false while the entity is unavailable (OUT invalid) or has not reported for `stale_min` minutes.\n- An unchanged value written again counts as a report. OUT is not changed by the check: when reports stop, it keeps the last value.\n- At the plan start the age of the last report that Home Assistant knows counts, so an entity that has been silent for a long time is reported as not valid at once.\n- In `hold` mode an unreadable state is not a report, so VALID turns false after `stale_min` minutes at the latest.\n- Backtest and simulation check only `unavailable` (the history has no reports): VALID is true while OUT is valid.\n- With `stale_min` 0 there is no check and no VALID output.",
}

_IN_PORT_NOTES: dict[str, str] = {
    "VALID": "Only with `stale_min` > 0. OUT keeps the last value while VALID is false.",
    "stale_min": "An unchanged value written again counts as a report. Backtest and simulation check only `unavailable`.",
    "unavail": "Unreadable means `unavailable`, `unknown` or other text. `hold` is for integrations that drop out now and then: for example a TV integration that drops out must not count as off. After a restart the first valid value is awaited.",
}

_IN_INVALID = "The block handles invalid states itself: an unreadable state of the entity makes OUT invalid, or keeps the last value with `unavail` = `hold`; with `stale_min` the output VALID shows whether the entity still delivers data."

_IN_START = "At the plan start the block reads the current state of the entity (and, for the data check, the time of its last report); it has no state of its own to restore."

# -- outputs to entities (OUT_REAL, OUT_BOOL, OUT_DATA) -------------------------------------------

_OUT_START = "At the plan start the block starts with the value it can read from the entity: a value equal to it is not written again. A plan start (also a save of the plan or a sheet switched on) never moves a cover: the value computed at the start counts as written, and only later values are compared with it. Exception: with **SAFE** true the value is written at the start (see Safety value). A write put off by `min_interval_s` is dropped when the plan stops."

_OUT_DEV = "In development mode only entities named `<domain>.yaac_test_*` are written; other writes are refused and show up as write_blocked in the event log."

_OUT_SAFETY = (
    "- **Lost writes.** A write counts as done only when it went out. An unavailable target keeps the newest value pending and gets it as soon as it is back; a refused write is repeated after 5 s, 10 s, 20 s ... up to every 5 min. A newer value replaces the pending one. The event log shows write_failed and the retries.\n"
    "- **`on_stop`.** Written when the plan stops for good: disabled, deleted, stopped by an error without a last working version, its sheet switched off, Home Assistant shutdown or unload. A save or restart of a running plan does not write it. Set it for relays and heaters; leave it empty for covers.\n"
    "- **`fallback_after_s`.** With a time, `fallback` is written once IN has been invalid that long, also when IN is invalid from the plan start. Shorter dropouts do not switch.\n"
    "- **`verify_s`.** The entity is read back this many seconds after a write. If it does not show the value (numbers within the entity step, at least 1 %; cover position, slats and brightness within 5 %), the value is written once more; a second mismatch raises the repair issue verify_<plan>_<block>, which clears when the entity follows again.\n"
    "- **Plan warning.** An OUT_BOOL on `switch.*`, `valve.*` or `siren.*` without `fallback` and `on_stop` gets a warning."
)


_OUT_SAFE = (
    "**SAFE** (BOOL, optional) marks the value at IN as a safety value, for example the wind guard of a blind that wants it up. While SAFE is true:\n"
    "- The value is written at once, ignoring `deadband` and `min_interval_s`, and **also at the plan start**: a start, save or restart that normally never moves a cover moves it now. It is not taken over as already written.\n"
    "- A rising edge of SAFE writes the value again even when it is unchanged (a cover that was moved by hand during a storm goes up again).\n"
    "- With `repeat_s` (at least 10 s, 0 = off) the value is sent again every that many seconds while SAFE stays true, unless the entity is read back and already shows the value or is still moving to it (for a cover moved by direction, `cover: move`, it is sent again without a check). A newer value or the end of SAFE stops the repeat.\n"
    "- A blinds demo that holds the cover ends (reason wind) and the safety value goes out after the covers were set back.\n"
    "Unwired or invalid SAFE counts as false. When SAFE ends nothing is written: the plan goes on with its normal values."
)

_OUT_RULES_COMMON = "- **Only on change.** The value is compared with what the block wrote last, not with the state the entity reports. A cover that is still moving is therefore not sent the same value again.\n- **Not before the first valid value.** Nothing is written until IN has been valid once, so a restart of Home Assistant does not switch actuators.\n- **Invalid value.** The entity keeps its value (hold); with `fallback` set, that value is written once when IN turns invalid (not before the first valid value).\n- **Unwired IN.** An unwired IN writes nothing.\n- **Event log.** Every write, every refused (blocked) and every failed write is recorded in the event log; the Home Assistant logbook shows the state change as caused by the plan."

_REAL_TYPE_INPUT: dict[str, Any] = {
    "head": ["Entity", "Value written"],
    "rows": [
        [
            "`climate.*`",
            "Target temperature (`climate.set_temperature`), limited to the `min_temp` and `max_temp` of the thermostat.",
        ],
        [
            "`light.*`",
            "Brightness in % (rounded, 0 to 100): `light.turn_on` with `brightness_pct`; 0 switches the light off (`light.turn_off`).",
        ],
        ["`cover.*`", "Position, slat tilt or movement, see the cover modes below."],
        [
            "`number.*`, `input_number.*`",
            "`set_value`, limited to the `min` and `max` of the entity.",
        ],
        [
            "any entity with `service`",
            "The action named in `service` (`domain.service`) is called with the entity and the number as `value`.",
        ],
    ],
}

# -- page references and jump marks ---------------------------------------------------------------

_REF_CONCEPT = "A page reference carries a value from a **REF_OUT** block to every **REF_IN** block with the same name: to another sheet, or to another plan. The name is global."

_REF_VALUE_RULES = "- The name of a value reference is unique across all plans: a second REF_OUT with the same name is refused when saving.\n- A REF_OUT publishes whenever its value changes, an invalid value included (the receivers then turn invalid). An unwired IN publishes nothing.\n- A REF_IN without a running source is invalid. A source is not running while its plan is disabled, stopped or failed, or its sheet is switched off. A save (restart) of the sending plan publishes again at once, only a real stop invalidates the receivers.\n- Home Assistant shows a repair issue when an enabled plan reads a name that no running plan publishes (reasons: no publisher, plan disabled, stopped or in error).\n- In a simulation or backtest of a single plan a reference whose only sender is in that plan works like a jump mark; other plans are not part of it, so the receiver stays invalid there."

_JUMP_RULES = "- Jump marks are resolved when the plan is expanded: the wire (or constant or negation) that feeds the JUMP_OUT is copied to every JUMP_IN of the same name. They behave exactly like a wire: the value arrives in the same computation, TEXT and DATA keep their value, and the simulation, the backtest and the loop check see an ordinary wire.\n- A loop through jump marks needs a delay marker on a wire like any other loop.\n- The name is unique per plan (other plans may use it too). A second source with the same name is an error, as are a jump mark without a name, a JUMP_IN without a source in the plan and a type mismatch between source and target.\n- Jump marks work within one plan, on any sheet. For values between plans use page references."

_AREA_TEXT = "- The block passes its value through unchanged (OUT = IN). Use it inside an area ([[FRAME]]); the editor keeps it at the edge of its area.\n- `name` is the name of the connection. When the area is collapsed into one block, the connection appears as a port with this name and keeps its type."


_CHANNEL_CONCEPT = "A message channel carries messages from **REF_OUT_TEXT** or **REF_OUT_DATA** blocks to every **REF_IN_TEXT** or **REF_IN_DATA** block with the same name, on any sheet and in any plan. Unlike a value reference it holds no value: only a message that is sent now arrives."

_CHANNEL_OUT_RULES = "- Several outputs may share a name (for example one notification channel for all plans), if they have the same type (TEXT or DATA).\n- Only changes are sent: not the value at the plan start and not an invalid value. The same message twice in a row is sent once; an output wired directly to a message channel input forwards every message that input delivers.\n- Every message reaches every running receiver of the name; receivers on a switched-off sheet or in a stopped plan get nothing."

_CHANNEL_IN_RULES = "- A channel receiver is invalid until the first message after the plan start; messages from before are not delivered again.\n- Every delivered message is an event: the blocks wired to OUT run again even when the message equals the one before.\n- Waiting messages are not kept: they are dropped when the plan stops or the sheet is switched off, and nothing arrives while it is stopped or off."

_CHANNEL_MODES: dict[str, Any] = {
    "head": ["mode", "What happens with messages that arrive at once or while the input is busy"],
    "rows": [
        [
            "`latest` (default)",
            "Only the newest message counts: of several at once only the last arrives.",
        ],
        [
            "`fifo`",
            "Every message in arrival order, each in a computation of its own; none is lost (up to `max_queue`). `gap_s` is not used.",
        ],
        [
            "`pipeline`",
            "Like `fifo`, but the next message only `gap_s` seconds after the previous one; the others wait.",
        ],
        ["`first`", "Keeps the first message and drops all others that arrive within `gap_s`."],
        [
            "`last_pending`",
            "While busy (`gap_s`) only the newest waiting message is kept and delivered when the input is free.",
        ],
    ],
}

_CHANNEL_EXAMPLE: dict[str, Any] = {
    "text": "Three messages a, b and c arrive at the same moment (`gap_s` = 5):",
    "table": {
        "head": ["mode", "Delivered at OUT"],
        "rows": [
            ["`latest`", "c"],
            ["`fifo`", "a, b, c at once, one after the other"],
            ["`pipeline`", "a at 0 s, b at 5 s, c at 10 s"],
            ["`first`", "a (b and c are dropped)"],
            ["`last_pending`", "a at 0 s, c at 5 s (b is dropped)"],
        ],
    },
}

_CHANNEL_IN_NOTES: dict[str, str] = {
    "name": "Name of the message channel.",
    "mode": "See the table of receive modes below.",
    "gap_s": "Used by `pipeline`, `first` and `last_pending`, not by `latest` and `fifo`. 0 = busy only for messages that arrive at the same moment.",
    "max_queue": "Only `fifo` and `pipeline` queue messages. When the queue is full the oldest message is dropped and the block shows an error until the queue is empty again.",
}

_KINDS = {"REAL": "number", "BOOL": "binary", "TEXT": "text", "DATA": "data"}


def _channel_in(kind: str) -> dict[str, Any]:
    return {
        "description": f"The {_KINDS[kind]} message input delivers the messages that any message channel output of the same name sends, on any sheet and in any plan. The receive mode decides what happens with messages that arrive at the same time or while the input is still busy with the previous one.",
        "function": [
            {"title": "Message channels", "text": _CHANNEL_CONCEPT + "\n\n" + _CHANNEL_IN_RULES},
            {
                "title": "Receive modes",
                "text": "The busy time `gap_s` starts after each delivered message. At most `max_queue` messages wait (1 to 1000).",
                "table": _CHANNEL_MODES,
            },
        ],
        "example": [_CHANNEL_EXAMPLE],
        "port_notes": _CHANNEL_IN_NOTES,
        "invalid": "The block handles invalid values itself: it is invalid until the first message after the plan start; a message is always a valid value.",
        "start": "A channel keeps nothing across a restart and delivers no message from before the start. When the queue ran full, the block shows the error `queue full` until it is empty again.",
        "see": [f"REF_OUT_{kind}", "PY", f"JUMP_IN_{kind}"],
    }


def _channel_out(kind: str) -> dict[str, Any]:
    return {
        "description": f"The {_KINDS[kind]} message output sends **IN** as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name, for example one notification channel for all plans.",
        "function": [
            {"title": "Message channels", "text": _CHANNEL_CONCEPT + "\n\n" + _CHANNEL_OUT_RULES}
        ],
        "port_notes": {
            "name": "Name of the message channel; several outputs of the same type may share it."
        },
        "invalid": "The block handles invalid values itself: an invalid IN sends nothing; an unwired IN sends nothing either.",
        "see": [f"REF_IN_{kind}", "PY", f"JUMP_OUT_{kind}"],
    }


def _jump_in(kind: str) -> dict[str, Any]:
    return {
        "description": f"The {_KINDS[kind]} jump mark input delivers the value of the jump mark output **JUMP_OUT_{kind}** with the same name in this plan, as if the two were connected by a wire. Jump marks replace long wires across a sheet or between the sheets of one plan.",
        "function": [{"title": "Rules", "text": _JUMP_RULES}],
        "invalid": "The block passes the value on as it is; an invalid value stays invalid.",
        "see": [f"JUMP_OUT_{kind}", f"REF_IN_{kind}"],
    }


def _jump_out(kind: str) -> dict[str, Any]:
    return {
        "description": f"The {_KINDS[kind]} jump mark output takes **IN** under a name inside this plan. Every **JUMP_IN_{kind}** of this plan with the same name delivers the value, on any sheet.",
        "function": [{"title": "Rules", "text": _JUMP_RULES}],
        "invalid": "The block passes the value on as it is; an invalid value stays invalid.",
        "see": [f"JUMP_IN_{kind}", f"REF_OUT_{kind}"],
    }


def _area(direction: str, kind: str) -> dict[str, Any]:
    inbound = direction == "IN"
    return {
        "description": (
            f"The {_KINDS[kind]} area input is a named input of an area. Put it inside the area and wire the outside to its IN; Arrange keeps it at the left edge of the area, so the area reads like one block."
            if inbound
            else f"The {_KINDS[kind]} area output is a named output of an area. Put it inside the area and wire the outside to its OUT; Arrange keeps it at the right edge of the area, so the area reads like one block."
        ),
        "function": [{"title": "Rules", "text": _AREA_TEXT}],
        "invalid": "The value passes through unchanged; an invalid value stays invalid.",
        "see": ["FRAME", f"AREA_{'OUT' if inbound else 'IN'}_{kind}"],
    }


DOCS: dict[str, dict[str, Any]] = {
    "PY": {
        "description": "The Python block runs a few lines of Python code with inputs and outputs that you define yourself. Inputs and outputs have a type (BOOL, REAL, INT, TEXT or DATA) and appear in the code as variables of the same name. Use it for logic that no ready-made block provides: small calculations, building texts and messages, simple state machines. The code runs inside Home Assistant: the checks described below prevent accidents, they are **no sandbox**.",
        "function": [
            {
                "title": "Inputs, outputs and variables",
                "text": "- Every input is a variable with the value of the input; every output is a variable that the code assigns. An output that the code does not assign in a run keeps its last value.\n- The result is converted to the type of the output; a value that does not fit (for example text in a REAL output) is an error of the block.\n- TEXT and DATA are for messages and structured values: DATA is a dict or list with JSON values (not too large). A DATA port can be marked as a bundle; it is then drawn as a cyan square pin like the outputs of [[PACK]].\n- Port names are Python names. They must not start with `_`, be a Python keyword or one of the reserved names `state`, `dt`, `now`, `wake`, `log`, `print`, `math`, `code`, `ports`, `limits`.\n- Name, type, description and (inputs) the behaviour for invalid values of the ports are set in the port editor of the block.",
            },
            {
                "title": "Available names",
                "table": {
                    "head": ["Name", "Meaning"],
                    "rows": [
                        [
                            "`state`",
                            "A dict that survives restarts (JSON values, not too large). It must stay a dict.",
                        ],
                        ["`dt`", "Seconds since the last run of the block."],
                        ["`now`", "Epoch seconds of the engine clock (also in a simulation)."],
                        [
                            "`wake(seconds)`",
                            "Run the block again after this time (at least 0.1 s).",
                        ],
                        [
                            "`log(...)`, `print(...)`",
                            "Write a line to the Home Assistant log (`PY <block id>: ...`); at most 10 lines of 500 characters per run.",
                        ],
                        ["`math`", "The math module."],
                    ],
                },
                "text": "Without the import option only harmless built-in functions are available (no `open`, `eval`, `exec`, `getattr`, `setattr`, `globals`, ...); `print` writes to the log.",
            },
            {
                "title": "Invalid inputs",
                "text": "Each input has a mode that decides what the code sees when the input is invalid:",
                "table": {
                    "head": ["invalid", "The code sees"],
                    "rows": [
                        ["`skip`", "Default: the run is skipped and all outputs become invalid."],
                        ["`none`", "`None`."],
                        [
                            "`last`",
                            "The last valid value of this input (`None` before the first one).",
                        ],
                        [
                            "`default`",
                            "The default of the port (without a default: 0, false, empty text or an empty dict).",
                        ],
                    ],
                },
            },
            {
                "title": "Policy and limits",
                "sub": [
                    {
                        "title": "Integration options",
                        "table": {
                            "head": ["Option", "Effect"],
                            "rows": [
                                [
                                    "Allow Python code blocks",
                                    "Without it a plan with a Python block is refused and does not run.",
                                ],
                                [
                                    "Allow imports in Python blocks",
                                    "Needed for `import`, for names and attributes with double underscores and for the frame attributes (`gi_frame`, `f_globals`, ...); also `str.format` and `format_map` are only allowed with it (use f-strings otherwise). With the option the code gets the full Python built-ins.",
                                ],
                            ],
                        },
                        "text": "Modules for the network and other processes are refused also with the import option: `socket`, `_socket`, `ssl`, `http`, `urllib`, `urllib3`, `requests`, `aiohttp`, `httpx`, `websocket`, `websockets`, `paho`, `asyncio`, `subprocess`, `multiprocessing`, `concurrent`, `smtplib`, `ftplib`, `telnetlib`, `poplib`, `imaplib`, `nntplib`, `socketserver`, `xmlrpc`, `select`, `selectors`, `importlib` and others. Output the message as DATA and send it with a network block ([[NET_HTTP]], [[NET_UDP]], [[NET_MQTT]], [[NET_WS]], [[NET_TCP]]).",
                    },
                    {
                        "title": "Limits",
                        "text": "A run is checked against these limits; they can be changed per block under Limits (parameter `limits`).",
                        "table": {
                            "head": ["Limit", "Default", "Meaning"],
                            "rows": [
                                ["`time_ms`", "20", "A run longer than this (ms) is a strike."],
                                [
                                    "`strikes`",
                                    "3",
                                    "This many strikes in a row switch the block off.",
                                ],
                                [
                                    "`off_ms`",
                                    "200",
                                    "One run longer than this (ms) switches the block off at once; a run that exceeds it is aborted.",
                                ],
                                [
                                    "`loops`",
                                    "100 000",
                                    "Loop iterations and function calls per run.",
                                ],
                                ["`chars`", "4000", "Length of the program (editor only)."],
                                ["`ports`", "4", "Inputs and outputs each (editor only)."],
                            ],
                        },
                    },
                    {
                        "text": "- Switched off means: the block shows an error and calculates nothing until the plan is restarted.\n- The runtime limits have a minimum of 1 and hard maxima: `time_ms` 1000, `strikes` 100, `off_ms` 5000, `loops` 10 000 000. `off_ms` must not be below `time_ms`.\n- The editor limits `chars` and `ports` only keep a block readable; there is no maximum, raise them as needed. The engine never rejects a plan because of the port count or the code length.\n- A limit that is hit cannot be swallowed by `except` in the code.",
                    },
                    {
                        "title": "Backtest and simulation",
                        "text": "- `socket` is a dummy that sends and receives nothing.\n- Only modules without side effects can be imported: `array`, `base64`, `binascii`, `bisect`, `calendar`, `cmath`, `collections`, `colorsys`, `copy`, `dataclasses`, `datetime`, `decimal`, `enum`, `fractions`, `functools`, `hashlib`, `heapq`, `hmac`, `itertools`, `json`, `math`, `operator`, `random`, `re`, `statistics`, `string`, `struct`, `textwrap`, `time`, `typing`, `uuid`, `zlib`, `zoneinfo`.\n- No file can be opened.",
                    },
                ],
            },
            {
                "title": "Errors",
                "text": "A syntax error, a refused construct, an exception in the code or a hit limit is shown as the error of the block with the line of the program (`line 3: ...`); the outputs are invalid. A syntax error is already reported when the plan is saved.",
            },
        ],
        "example": [
            {
                "title": "Count rising edges",
                "text": 'Input `sw` (BOOL), output `n` (REAL). `state` keeps the count over restarts. The code has three lines:\n\n- `state["count"] = state.get("count", 0) + (1 if sw and not state.get("was") else 0)`\n- `state["was"] = bool(sw)`\n- `n = state["count"]`',
                "table": {
                    "head": ["sw", "n"],
                    "rows": [
                        ["false", "0"],
                        ["true", "1"],
                        ["true", "1"],
                        ["false", "1"],
                        ["true", "2"],
                    ],
                },
            },
            {
                "title": "Build a message",
                "text": 'Input `temp` (REAL), outputs `msg` (DATA) and `text` (TEXT); `msg` can be sent with a network block or [[REF_OUT_DATA]]. The code has two lines:\n\n- `msg = {"temp": round(temp, 1), "alarm": temp > 30}`\n- `text = f"{temp:.1f} C"`',
                "table": {
                    "head": ["temp", "msg", "text"],
                    "rows": [
                        ["21.46", '{"temp": 21.5, "alarm": false}', "21.5 C"],
                        ["31.0", '{"temp": 31.0, "alarm": true}', "31.0 C"],
                    ],
                },
            },
        ],
        "port_notes": {
            "code": "The program is checked when the plan is saved (syntax, refused constructs); the policy options above apply when it runs.",
            "ports": "Per input the behaviour for invalid values (`skip`, `none`, `last`, `default`) and a default; per port a description. DATA ports can be marked as a bundle.",
            "limits": "Only the limits that differ from the defaults are stored; see the table of limits.",
        },
        "invalid": "Each input decides itself (see Invalid inputs): with `skip` an invalid input skips the run and the outputs become invalid, with the other modes the code runs and sees `None`, the last valid value or the default. A run that fails (error, limit) makes the outputs invalid.",
        "start": "The retained state consists of `state`, the last valid value of every input (for the mode `last`) and the last value of every output (an output that the code does not assign keeps it). A block that was switched off for being too slow runs again after the plan is restarted.",
        "see": ["PACK", "UNPACK", "OUT_DATA", "REF_OUT_DATA"],
    },
    "IN_REAL": {
        "description": "The number input reads a number from a Home Assistant entity and delivers it at **OUT**. It brings measurements and positions (temperatures, brightness, cover positions, counters) into the plan. The plan calculates again whenever the entity reports a new value; in a plan in cycle mode the value is taken at the next cycle.",
        "function": [
            {
                "title": "What is read",
                "text": "Without `attribute` the state of the entity is read, otherwise that attribute. A number is taken as it is; any other text (`unavailable`, `unknown`, other text) gives an invalid value.",
                "table": {
                    "head": ["Entity", "OUT"],
                    "rows": [
                        ["any entity", "The state as a number."],
                        [
                            "`light.*`",
                            "Brightness in % (0 = off), as `OUT_REAL` writes it; a light that is on without a brightness reads 100.",
                        ],
                        [
                            "`cover.*`",
                            "Position in % (`current_position`, 0 = closed), also the intermediate positions while it moves. The slat tilt is read with `attribute` = `current_tilt_position`.",
                        ],
                        [
                            "with `attribute`",
                            "The value of that attribute instead of the state; `name.N` takes element N of a list attribute (`hs_color.0` = hue, `rgb_color.1` = green).",
                        ],
                    ],
                },
            },
            {
                "title": "Unreadable states",
                "text": "The parameter `unavail` decides what an unreadable state does:",
                "table": _UNAVAIL_TABLE,
            },
            _IN_DATA_CHECK,
        ],
        "timing": _STALE_TIMING,
        "example": [
            {
                "text": "What the entity delivers and what arrives at OUT:",
                "table": {
                    "head": ["Entity", "State and attributes", "OUT"],
                    "rows": [
                        ["sensor.temperature", "21.5", "21.5"],
                        [
                            "sensor.temperature",
                            "unavailable",
                            "invalid (with `hold`: the last valid value)",
                        ],
                        ["light.living", "on, brightness 128", "50.2"],
                        ["light.living", "off", "0"],
                        ["cover.blind", "open, current_position 40", "40"],
                        [
                            "cover.blind, attribute current_tilt_position",
                            "current_tilt_position 25",
                            "25",
                        ],
                    ],
                },
            }
        ],
        "port_notes": _IN_PORT_NOTES,
        "invalid": _IN_INVALID,
        "start": _IN_START,
        "see": ["IN_BOOL", "OUT_REAL", "REF_IN_REAL"],
    },
    "IN_LIGHT": {
        "description": "The light state input reads a `light.*` entity as one bundle at **OUT**: whether it is on, its brightness in %, its colour mode and the colour. It feeds the **STATE** inputs of [[LIGHT_CTRL]] (the state to restore after a presence override) and the **S** inputs of [[LIGHT_SCENES]]. The plan calculates again whenever the light reports a new state.",
        "function": [
            {
                "title": "The bundle",
                "text": "OUT is a DATA bundle with the fields `on`, `bri`, `mode`, `ct`, `hs` and `rgb`. Only the colour of the active mode is set, the others are `null`; it carries exactly what a restore needs.",
                "table": {
                    "head": ["Field", "Meaning"],
                    "rows": [
                        ["`on`", "true while the light is on."],
                        [
                            "`bri`",
                            "Brightness in % (0 = off; a light that is on without a brightness reads 100).",
                        ],
                        [
                            "`mode`",
                            "`ct` (colour temperature), `hs`, `rgb` (also rgbw and rgbww lights), `bri` (brightness only), `onoff`; `null` while off. The colour mode `xy` is given as `hs`.",
                        ],
                        [
                            "`ct`",
                            "Colour temperature in K in mode `ct` (from `color_temp_kelvin`, else from the mireds `color_temp`), else `null`.",
                        ],
                        ["`hs`", "[hue 0..360, saturation 0..100] in mode `hs`, else `null`."],
                        ["`rgb`", "[r, g, b] in mode `rgb`, else `null`."],
                    ],
                },
            },
            {
                "title": "Unreadable states",
                "text": "`unavailable`, `unknown` and a non-light entity give an invalid OUT (with `unavail` = `hold` the last valid bundle stays). The parameter works as with [[IN_REAL]].",
                "table": _UNAVAIL_TABLE,
            },
            _IN_DATA_CHECK,
        ],
        "timing": _STALE_TIMING,
        "example": [
            {
                "text": "What the light delivers and what arrives at OUT:",
                "table": {
                    "head": ["Light", "OUT"],
                    "rows": [
                        [
                            "on, brightness 26, hs_color [30, 100]",
                            '`{on: true, bri: 10.2, mode: "hs", ct: null, hs: [30, 100], rgb: null}`',
                        ],
                        [
                            "on, brightness 255, color_temp_kelvin 2700",
                            '`{on: true, bri: 100, mode: "ct", ct: 2700, hs: null, rgb: null}`',
                        ],
                        ["off", "`{on: false, bri: 0, mode: null, ct: null, hs: null, rgb: null}`"],
                        ["unavailable", "invalid (with `hold`: the last valid bundle)"],
                    ],
                },
            }
        ],
        "port_notes": _IN_PORT_NOTES,
        "invalid": _IN_INVALID,
        "start": _IN_START,
        "see": ["LIGHT_CTRL", "LIGHT_SCENES", "IN_REAL"],
    },
    "IN_BOOL": {
        "description": "The binary input reads an on/off state from a Home Assistant entity and delivers it at **OUT**. It brings switches, sensors, presence and button presses into the plan. The plan calculates again whenever the entity reports a new value; in a plan in cycle mode the value is taken at the next cycle.",
        "function": [
            {
                "title": "What is read",
                "text": "Without `attribute` the state of the entity is read, otherwise that attribute. Text is compared without regard to case; a text that is neither true nor false (`unavailable`, `unknown`, other text) gives an invalid value.",
                "table": {
                    "head": ["Entity", "OUT"],
                    "rows": [
                        [
                            "any entity",
                            "True for `on`, `true`, `home`, `open`, `unlocked`, `detected`, `active`, `1`; false for `off`, `false`, `not_home`, `closed`, `locked`, `clear`, `idle`, `0`. A number is false for 0 and true otherwise.",
                        ],
                        [
                            "`cover.*`",
                            "1 = open: every state but `closed` (also `opening` and `closing`).",
                        ],
                        [
                            "`input_button.*`, `button.*`, `event.*`",
                            "A pulse of 1 s per press, see below.",
                        ],
                        [
                            "with `match`",
                            "1 if the text equals `match` (for example `heat` for the mode of a climate), else 0; `unavailable` and `unknown` stay invalid. Empty = normal reading.",
                        ],
                        [
                            "with `attribute`",
                            "The value of that attribute instead of the state; `name.N` takes element N of a list attribute.",
                        ],
                    ],
                },
            },
            {
                "title": "Buttons and events",
                "text": "The state of a button or event entity (`input_button`, `button`, `event`) is the time of its last press, so there is no on/off state. OUT is false; every new press (a new event) makes OUT true for 1 s, then false again. For `event.*` entities `match` restricts this to one event type, for example `double_push`: other events are ignored. An entity that becomes available again with the old time stamp (after a restart) is no press.",
            },
            {
                "title": "Pulses in cycle mode",
                "text": "A plan in cycle mode samples its inputs only at the next cycle, so a pulse that goes back before that would be lost. The first change since the last sample is therefore held and shown at the next calculation, the current value at the one after: every change is seen for at least one calculation, delayed by at most one more cycle.",
            },
            {
                "title": "Unreadable states",
                "text": "The parameter `unavail` decides what an unreadable state does:",
                "table": _UNAVAIL_TABLE,
            },
            _IN_DATA_CHECK,
        ],
        "timing": _STALE_TIMING,
        "example": [
            {
                "text": "What the entity delivers and what arrives at OUT:",
                "table": {
                    "head": ["Entity", "State", "OUT"],
                    "rows": [
                        ["switch.pump", "on", "true"],
                        ["device_tracker.phone", "not_home", "false"],
                        ["cover.blind", "closing", "true"],
                        ["cover.blind", "closed", "false"],
                        ["climate.living with match `heat`", "heat", "true"],
                        ["climate.living with match `heat`", "cool", "false"],
                        [
                            "switch.pump",
                            "unavailable",
                            "invalid (with `hold`: the last valid value)",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            **_IN_PORT_NOTES,
            "match": "Compared with the state (or the attribute) without regard to case. For `event.*` entities it is the event type.",
        },
        "invalid": _IN_INVALID,
        "start": _IN_START,
        "see": ["IN_REAL", "OUT_BOOL", "REF_IN_BOOL"],
    },
    "OUT_REAL": {
        "description": "The number output writes the value at **IN** to a Home Assistant entity, for example a setpoint to a thermostat, a brightness to a light or a position to a blind. It writes only when the value changes; a dead band and a minimum interval limit how often.",
        "function": [
            {"title": "What is written", "table": _REAL_TYPE_INPUT},
            {
                "title": "Cover modes",
                "text": "The parameter `cover` applies to `cover.*` entities only (the editor hides it for others):",
                "table": {
                    "head": ["cover", "Action", "Value"],
                    "rows": [
                        [
                            "`position`",
                            "`cover.set_cover_position`",
                            "Position in %, rounded: 0 = closed, 100 = open.",
                        ],
                        ["`tilt`", "`cover.set_cover_tilt_position`", "Slat tilt in %."],
                        [
                            "`move`",
                            "`cover.open_cover`, `cover.close_cover`, `cover.stop_cover`",
                            "The sign moves the cover: > 0 opens, < 0 closes, 0 stops (for example from a [[SEQ]] block for a short jog).",
                        ],
                    ],
                },
            },
            {
                "title": "When is written",
                "text": _OUT_RULES_COMMON
                + "\n- **`deadband`.** A change smaller than this, compared with the value written last, is not written. The `fallback` value is exempt. 0 and the range limits are always written.\n- **`min_interval_s`.** At least this time lies between two writes. Values that arrive in between replace each other; the newest is written when the time is over (if it differs from the value written last).\n- **Cover.** A plan start never moves a cover, see Start and retention.\n- "
                + _OUT_DEV,
            },
            {"title": "Safety value: SAFE and repeat_s", "text": _OUT_SAFE},
            {"title": "Safety: retry, stop value, read-back", "text": _OUT_SAFETY},
        ],
        "example": [
            {
                "text": "`deadband` 0.5, `min_interval_s` 60, the entity already shows 20.0 at the start:",
                "table": {
                    "head": ["t [s]", "IN", "Written"],
                    "rows": [
                        ["0", "20.0", "- (the entity has this value)"],
                        ["10", "20.3", "- (change 0.3 is below the dead band)"],
                        ["20", "21.0", "21.0"],
                        ["30", "22.0", "- (put off: the last write was 10 s ago)"],
                        ["40", "23.0", "- (replaces the pending value)"],
                        ["80", "23.0", "23.0 (the minimum interval is over)"],
                    ],
                },
            }
        ],
        "port_notes": {
            "SAFE": "A true value makes IN a safety value: written at once, also at the plan start, repeated with `repeat_s`.",
            "repeat_s": "While SAFE is true: send the value again every this many seconds (at least 10, 0 = off), unless the entity already shows it.",
            "deadband": "Compared with the value written last; it does not apply to `fallback`. 0 and the range limits are always written.",
            "min_interval_s": "Newer values replace the pending one; the newest is written when the interval is over.",
            "cover": "Only for `cover.*` entities; see the cover modes.",
            "fallback": "A number written once when IN turns invalid (empty = hold the last value). Not before the first valid value.",
            "service": "Overrides the choice by domain: the action is called with the entity and the number as `value`.",
        },
        "invalid": "The block handles invalid values itself: an invalid IN writes nothing and the entity keeps its value; with `fallback` set, the fallback value is written once. This never happens before the first valid value.",
        "start": _OUT_START,
        "see": ["OUT_BOOL", "OUT_DATA", "IN_REAL"],
    },
    "OUT_BOOL": {
        "description": "The binary output switches a Home Assistant entity on or off according to **IN**, for example a light, a switch or a pump. It writes only when the value changes.",
        "function": [
            {
                "title": "What is written",
                "table": {
                    "head": ["Entity", "IN true", "IN false"],
                    "rows": [
                        [
                            "`input_boolean`, `switch`, `light`, `fan`, `automation`, `script`, `siren`",
                            "`turn_on`",
                            "`turn_off`",
                        ],
                        [
                            "`cover.*`",
                            "`cover.open_cover` (1 opens)",
                            "`cover.close_cover` (0 closes)",
                        ],
                        [
                            "any entity with `service`",
                            "The action is called with the entity and `value` true",
                            "The action is called with the entity and `value` false",
                        ],
                    ],
                },
            },
            {
                "title": "When is written",
                "text": _OUT_RULES_COMMON
                + "\n- **Cover.** A plan start never moves a cover, see Start and retention.\n- "
                + _OUT_DEV,
            },
            {"title": "Safety value: SAFE and repeat_s", "text": _OUT_SAFE},
            {"title": "Safety: retry, stop value, read-back", "text": _OUT_SAFETY},
        ],
        "port_notes": {
            "SAFE": "A true value makes IN a safety value: written at once, also at the plan start, repeated with `repeat_s`.",
            "repeat_s": "While SAFE is true: send the value again every this many seconds (at least 10, 0 = off), unless the entity already shows it.",
            "fallback": "A value written once when IN turns invalid (empty = hold). Not before the first valid value.",
            "service": "Overrides the choice by domain: the action is called with the entity and the value as `value`.",
        },
        "invalid": "The block handles invalid values itself: an invalid IN writes nothing and the entity keeps its state; with `fallback` set, the fallback value is written once. This never happens before the first valid value.",
        "start": _OUT_START,
        "see": ["OUT_REAL", "OUT_DATA", "IN_BOOL"],
    },
    "OUT_DATA": {
        "description": "The data output calls a Home Assistant action with the DATA value at **IN** as its data, only when the value changes. It is the way to set several properties at once, for example the color and brightness of a light (`light.turn_on`) or to send a notification (`notify.*`).",
        "function": [
            {
                "title": "The call",
                "text": '- `service` is the action (`domain.action`, for example `light.turn_on`); the data is the dict at IN, for example `{"rgb_color": [255, 0, 0], "brightness_pct": 40}`.\n- `entity_id` is the target. Empty means no target, for example for `notify.*`.\n- Target keys in the data (`entity_id`, `device_id`, `area_id`, `floor_id`, `label_id`, `target`) are refused: set the entity at the block.\n- A call is only made after IN has been valid once. A call without an action or with a value that is no dict is recorded as failed in the event log. An unwired IN sends nothing.\n- Changes of the data count exactly: `true` and 1 or 1 and 1.0 are different data.\n- `min_interval_s`: at least this time between two calls; the newest data is sent when the time is over.\n- In development mode only test entities (`<domain>.yaac_test_*`) are targeted, and the action must belong to the domain of the test entity; other calls are refused (write_blocked in the event log).',
            },
        ],
        "example": [
            {
                "text": "[[COLOR]] and `OUT_DATA` switch a light to orange at 40 %:",
                "table": {
                    "head": ["Parameter", "Value"],
                    "rows": [
                        ["`service`", "light.turn_on"],
                        ["`entity_id`", "light.desk"],
                        ["IN (data)", '{"rgb_color": [255, 120, 0], "brightness_pct": 40}'],
                        [
                            "Call",
                            "light.turn_on with entity_id light.desk, rgb_color [255, 120, 0] and brightness_pct 40",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "IN": "A dict. Target keys such as `entity_id` in it are refused.",
            "service": "For example `light.turn_on`.",
            "entity_id": "Empty = no target (for example `notify.*`).",
        },
        "invalid": "The block handles invalid values itself: an invalid IN sends nothing, the last data stays in effect.",
        "start": "The last data that was sent is retained together with its target: after a restart only data that differs is sent. Switch retaining off in the properties to send on every start.",
        "see": ["OUT_REAL", "OUT_BOOL", "COLOR", "RGBWW", "PY"],
    },
    "COLOR": {
        "description": "The color block mixes a color from red, green and blue (0 to 255 each) and delivers it as light data for `light.turn_on` and as a hex text. Wire the channels or set them as constants with the color mixer in the properties (color picker, sliders, hex code); the block shows the color as a swatch, online the current one.",
        "function": [
            {
                "title": "Outputs",
                "text": "The channels are limited to 0 to 255 and rounded half up (127.5 gives 128).",
                "table": {
                    "head": ["Output", "Value"],
                    "rows": [
                        ["`RO`, `GO`, `BO`", "The channels, limited to 0 to 255 and rounded."],
                        [
                            "`RGB`",
                            'Light data `{"rgb_color": [r, g, b]}`, ready for `light.turn_on` (via [[OUT_DATA]] or a Python block).',
                        ],
                        ["`HEX`", "The color as text `#rrggbb`, for example `#ff8000`."],
                    ],
                },
            }
        ],
        "example": [
            {
                "text": "R = 300, G = 127.5, B = -4 (default of an unwired channel: 255):",
                "table": {
                    "head": ["Output", "Value"],
                    "rows": [
                        ["RO", "255"],
                        ["GO", "128"],
                        ["BO", "0"],
                        ["RGB", '{"rgb_color": [255, 128, 0]}'],
                        ["HEX", "#ff8000"],
                    ],
                },
            }
        ],
        "invalid": "An invalid channel makes all outputs invalid (the block has no state).",
        "see": ["RGBWW", "OUT_DATA"],
    },
    "RGBWW": {
        "description": "The RGBWW block mixes a light color from red, green, blue, cold white and warm white (0 to 255 each) and a brightness in % (0 to 100), for lights with the color mode RGBWW. Wire the channels or set them as constants with the color mixer in the properties (color picker and hex code for RGB, sliders for every channel); the block shows an approximation of the light as a swatch, online the current one.",
        "function": [
            {
                "title": "Outputs",
                "text": "The channels are limited (0 to 255, brightness 0 to 100) and rounded half up.",
                "table": {
                    "head": ["Output", "Value"],
                    "rows": [
                        [
                            "`RO`, `GO`, `BO`, `CWO`, `WWO`",
                            "The channels, limited to 0 to 255 and rounded.",
                        ],
                        ["`BRIO`", "The brightness, limited to 0 to 100 % and rounded."],
                        [
                            "`LIGHT`",
                            'Light data `{"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri}`, ready for `light.turn_on` (via [[OUT_DATA]] or a Python block).',
                        ],
                        ["`HEX`", "The RGB part as text `#rrggbb`, for example `#ff8000`."],
                    ],
                },
            }
        ],
        "example": [
            {
                "text": "R = 255, G = 120, B = 0, CW = 0, WW = 200, BRI = 40:",
                "table": {
                    "head": ["Output", "Value"],
                    "rows": [
                        ["LIGHT", '{"rgbww_color": [255, 120, 0, 0, 200], "brightness_pct": 40}'],
                        ["HEX", "#ff7800"],
                    ],
                },
            }
        ],
        "invalid": "An invalid channel makes all outputs invalid (the block has no state).",
        "see": ["COLOR", "OUT_DATA"],
    },
    "PACK": {
        "description": "The bundle block combines several values into one DATA dict {key: value}, so that a single wire carries them all, for example the room sensors of the blind template as its `env` input. [[UNPACK]] takes a bundle apart again. The output is drawn as a bundle (cyan square pin).",
        "function": [
            {
                "title": "Keys and inputs",
                "text": "- `keys` names the inputs in order, separated by commas (`elev, az, sun`). An input without a name keeps its port name (`IN4`).\n- A name starts with a letter or `_` and consists of letters, digits and `_` (at most 40 characters); the names must be different. Names that do not fit are refused when the plan is saved.\n- The inputs are REAL. Use + and - at the block to add or remove inputs (1 to 16, parameter `n_inputs`).\n- An invalid input becomes its key with the value null (the receiver decides what that means). An unwired input is its constant.",
            }
        ],
        "example": [
            {
                "text": "Four inputs, `keys` = `elev, az, sun`, IN1 = 35, IN2 = 180, IN3 = 1, IN4 unwired (constant 0):",
                "table": {
                    "head": ["OUT"],
                    "rows": [['{"elev": 35.0, "az": 180.0, "sun": 1.0, "IN4": 0.0}']],
                },
            }
        ],
        "invalid": "The block handles invalid inputs itself: an invalid input becomes its key with the value null, the bundle itself is always valid.",
        "see": ["UNPACK", "PY"],
    },
    "UNPACK": {
        "description": "The unbundle block takes a bundle (a DATA dict, for example from [[PACK]]) apart: one output per key. Each output has the name of its key and can be wired and exposed like any output. The input is drawn as a bundle (cyan square pin).",
        "function": [
            {
                "title": "Keys and outputs",
                "text": "- `keys` lists the keys to take out, separated by commas, each optionally with a type: `name` or `name:TYPE`, for example `pos_left, shade:BOOL, why:TEXT`. Types are REAL, BOOL, INT and TEXT; default REAL. Up to 16 keys.\n- A name starts with a letter or `_` and consists of letters, digits and `_` (at most 40 characters); each key only once. Faulty entries are refused when the plan is saved.\n- A key that is missing in the bundle, a value null and a value that does not fit the type give an invalid output.",
            }
        ],
        "example": [
            {
                "text": '`keys` = `elev, az:REAL, on:BOOL, why:TEXT, miss`; IN = {"elev": 35, "az": null, "on": 1, "why": "sun"}:',
                "table": {
                    "head": ["Output", "Value"],
                    "rows": [
                        ["elev", "35"],
                        ["az", "invalid (null)"],
                        ["on", "true"],
                        ["why", "sun"],
                        ["miss", "invalid (missing)"],
                    ],
                },
            }
        ],
        "invalid": "The block handles invalid values itself: an invalid IN, or an IN that is no dict, makes all outputs invalid.",
        "see": ["PACK", "PY"],
    },
    "FRAME": {
        "description": 'The area is a transparent frame with a large title that labels a part of a sheet, for example "Outdoor temperature". It has no function in the plan; the engine ignores it.',
        "function": [
            {
                "title": "Operation",
                "text": "- The title is the comment field of the block.\n- Drag the area by its title or border and resize it at the bottom right corner.\n- Blocks that lie completely inside the area belong to it.\n- Area connections ([[AREA_IN_REAL]], [[AREA_OUT_REAL]] and the other types) inside the area are its inputs and outputs.\n- Collapsed (button left of the title) the area shows as one block with its area connections as ports and keeps its space.",
            }
        ],
        "see": ["AREA_IN_REAL", "AREA_OUT_REAL", "NOTE"],
    },
    "CONST_DATA": {
        "description": "The data constant delivers a fixed DATA value: a dict or a list, entered as JSON or YAML, for example the data of a light scene.",
        "function": [
            {
                "text": "The value is entered in the properties as JSON or YAML; it must be a dict or a list with JSON values (not too large). The same scene as YAML:\n\n- `rgb_color: [255, 120, 0]`\n- `brightness_pct: 40`",
            }
        ],
        "see": ["OUT_DATA", "COLOR"],
    },
    "REF_IN_REAL": {
        "description": "The number reference input delivers the value of the page reference output **REF_OUT_REAL** with the same name, from another sheet or another plan. Without a running source OUT is invalid, unless a `default` is set.",
        "function": [
            {"title": "Page references", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES},
            {
                "title": "Default",
                "text": "Without a running source OUT is invalid, unless `default` is set: then OUT is that value while the source is missing or invalid. Typical is 0 for an optional offset that is added to a setpoint and must never invalidate the sum. A `default` that is no number gives an invalid OUT.",
            },
        ],
        "example": [
            {
                "text": "`default` = 0 on a REF_IN_REAL that receives an optional offset:",
                "table": {
                    "head": ["Source", "OUT"],
                    "rows": [
                        ["publishes 2.5", "2.5"],
                        ["publishes an invalid value", "0"],
                        ["its plan is stopped or disabled", "0"],
                        ["without `default`: any of the last two", "invalid"],
                    ],
                },
            }
        ],
        "port_notes": {
            "name": "Global name of the reference. A value reference has exactly one source."
        },
        "invalid": "The block handles invalid values itself: without a running source or with an invalid source value OUT is invalid, or `default` if set.",
        "start": "A starting plan takes the value that the source published last; a source that is not running leaves the receiver invalid.",
        "see": ["REF_OUT_REAL", "JUMP_IN_REAL"],
    },
    "REF_IN_BOOL": {
        "description": "The binary reference input delivers the value of the page reference output **REF_OUT_BOOL** with the same name, from another sheet or another plan. Without a running source OUT is invalid, unless a `default` is set.",
        "function": [
            {"title": "Page references", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES},
            {
                "title": "Default",
                "text": "Without a running source OUT is invalid, unless `default` is set (true or false): then OUT is that value while the source is missing or invalid. Typical is false for a presence flag: when its plan is stopped, the receivers read 'nobody home' instead of an invalid value that holds their setpoint. Leave it empty where an invalid value is the safer answer.",
            },
            {
                "title": "Pulses in cycle mode",
                "text": "In a plan in cycle mode a pulse that goes back before the next cycle is still seen for one cycle: the first change since the last sample is held and shown at the next calculation, the current value at the one after.",
            },
        ],
        "port_notes": {
            "name": "Global name of the reference. A value reference has exactly one source."
        },
        "invalid": "The block handles invalid values itself: without a running source or with an invalid source value OUT is invalid, or `default`, if set.",
        "start": "A starting plan takes the value that the source published last; a source that is not running leaves the receiver invalid (or at its `default`).",
        "see": ["REF_OUT_BOOL", "JUMP_IN_BOOL"],
    },
    "REF_OUT_REAL": {
        "description": "The number reference output publishes **IN** under a name. Every page reference input with the same name receives the value, on any sheet and in any plan.",
        "function": [
            {"title": "Page references", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES}
        ],
        "port_notes": {"name": "Global name, unique across all plans."},
        "invalid": "The block handles invalid values itself: an invalid IN is published as invalid (the receivers turn invalid or use their `default`), an unwired IN publishes nothing.",
        "see": ["REF_IN_REAL", "JUMP_OUT_REAL"],
    },
    "REF_OUT_BOOL": {
        "description": "The binary reference output publishes **IN** under a name. Every page reference input with the same name receives the value, on any sheet and in any plan. An unwired IN publishes nothing.",
        "function": [
            {"title": "Page references", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES}
        ],
        "port_notes": {"name": "Global name, unique across all plans."},
        "invalid": "The block handles invalid values itself: an invalid IN is published as invalid (the receivers turn invalid), an unwired IN publishes nothing.",
        "see": ["REF_IN_BOOL", "JUMP_OUT_BOOL"],
    },
}

for _kind in ("TEXT", "DATA"):
    DOCS[f"REF_IN_{_kind}"] = _channel_in(_kind)
    DOCS[f"REF_OUT_{_kind}"] = _channel_out(_kind)
for _kind in _KINDS:
    DOCS[f"JUMP_IN_{_kind}"] = _jump_in(_kind)
    DOCS[f"JUMP_OUT_{_kind}"] = _jump_out(_kind)
    DOCS[f"AREA_IN_{_kind}"] = _area("IN", _kind)
    DOCS[f"AREA_OUT_{_kind}"] = _area("OUT", _kind)
