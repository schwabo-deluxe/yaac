# ruff: noqa: E501  (text data)
"""Documentation of the network blocks (English); German in ``de_net``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

# ---- shared by the senders (NET_HTTP, NET_UDP, NET_MQTT, NET_WS, NET_TCP, NET_MODBUS_WRITE) --------

_SEND_WHEN: dict[str, Any] = {
    "title": "When the block sends",
    "text": "- **Change of IN** (`mode` = `change`): every change of IN is sent. An unwired or invalid IN sends nothing and leaves the outputs as they are.\n- **Rising edge of TRIG**: IN is sent again, also when it has not changed. A TRIG that is already true at the plan start does not send. With `mode` = `trigger` the block sends only on a rising edge of TRIG and never on a change of IN.\n- **`min_interval_s`**: minimum time between two sends. A value that arrives earlier waits; when the time is over, the newest value is sent and the values in between are skipped.\n- **Retained**: the last sent value is retained together with its target (URL, host and port, topic, register). After a restart only a different value is sent; with another target the value is sent again.",
}
_SEND_RESULT: dict[str, Any] = {
    "title": "Result",
    "text": 'The block never waits for the answer: the send runs in the background and its result arrives later. It then sets OK, STATUS and RESPONSE, and the blocks wired to them run again. Before the first result OK is false, STATUS is 0 and RESPONSE is empty.\n\nA failed send (no connection, timeout, refused, a value that cannot be sent in this form) sets OK to false and shows as block error. The error text is also in RESPONSE as `{"error": "…"}` and in the event log. The next successful send clears the error.',
}
_SEND_SIM: dict[str, Any] = {
    "title": "Simulation, backtest and dev mode",
    "text": '- In a backtest or simulation nothing is sent: the sends are recorded, OK stays false, STATUS is 0 and RESPONSE is `{"simulated": true}`.\n- In dev mode the block is blocked (no network): nothing is sent and the block shows an error.\n- With incomplete settings (no URL, host, port or topic) the plan shows a warning and nothing is sent.',
}
_SEND_SIM_MQTT: dict[str, Any] = {
    "title": "Simulation, backtest and dev mode",
    "text": '- In a backtest or simulation nothing is sent: the sends are recorded, OK stays false, STATUS is 0 and RESPONSE is `{"simulated": true}`.\n- In dev mode only topics starting with `yaac_test/` are published; any other topic is blocked and the block shows an error.\n- Without a topic the plan shows a warning and nothing is sent.',
}
_SEND_INVALID = "An invalid IN (no value yet, source unavailable) or an unwired IN sends nothing; the last result stays on the outputs. A value that cannot be sent in this form is a failed send with a block error, e.g. an empty list, a list with more than 64 items, or text that is not valid base64 or hex for the chosen `encoding`. An invalid TRIG counts as false."
_SEND_START = "The last sent value is retained with its target. After a restart (and with `mode` = `change`) the value of IN is sent only if it differs from the retained one; the outputs OK, STATUS and RESPONSE start empty (false, 0, empty) until the next result."


def _sequence(v1: str, v2: str, sent1: str, sent2: str, intro: str) -> list[dict[str, Any]]:
    """Example table of a sender: what each event sends."""
    return [
        {
            "text": intro,
            "table": {
                "head": ["Event", "Sent"],
                "rows": [
                    ["Plan start, IN invalid or not wired", "nothing"],
                    [f"IN becomes {v1}", sent1],
                    ["IN is computed again with the same value", "nothing"],
                    ["Rising edge of TRIG", f"{sent1} again (also unchanged)"],
                    [f"IN becomes {v2}", sent2],
                    [
                        "IN changes while `mode` = `trigger`",
                        "nothing (only a rising edge of TRIG sends)",
                    ],
                ],
            },
        }
    ]


_PAYLOAD_HEAD = ["IN", "`encoding`, `split_list`", "Sent"]


def _payload_table(unit: str) -> dict[str, Any]:
    return {
        "head": _PAYLOAD_HEAD,
        "rows": [
            ["text `hello`", "`text`", f"1 {unit} with the UTF-8 bytes of `hello`"],
            ["text `68656c6c6f`", "`hex`", f"1 {unit} with the 5 bytes of `hello`"],
            ["text `aGVsbG8=`", "`base64`", f"1 {unit} with the 5 bytes of `hello`"],
            ['dict `{"a": 1}`', "any", f'1 {unit} `{{"a":1}}` (compact JSON)'],
            ["number `5`", "any", f"1 {unit} `5`"],
            ['list `["a", "b"]`', "`split_list` on", f"2 {unit}s: `a` and `b`"],
            ['list `["a", "b"]`', "`split_list` off", f'1 {unit} `["a","b"]`'],
            ["text `xyz`", "`hex`", "failed send, error `not hex: 'xyz'`"],
        ],
    }


# ---- shared by the receivers (NET_MQTT_IN, NET_UDP_IN, NET_SSE, NET_WEBHOOK) --------------------

_IN_RECEIVE: dict[str, Any] = {
    "title": "Messages and events",
    "text": "- Every message that passes the filters is an event on OUT: the blocks wired to it run again, also when the message equals the one before.\n- OUT is invalid until the first message. Nothing is received while the plan is stopped or the sheet is switched off.\n- The block also listens in dev mode, it only receives.\n- A problem of the listener (port in use, MQTT integration not set up, …) shows as block error.\n- Messages that wait for the receive mode live only in the block: a plan stop or a switched-off sheet drops them.",
}
_IN_FILTERS: dict[str, Any] = {
    "title": "Filters and DROPPED",
    "text": "Every message is checked before it is queued, in this order. A message that fails a check is dropped and counted on DROPPED (since the start). DROPPED is updated at most once per second, so a flood of refused messages does not keep the plan computing. The messages that the receive mode drops (`first`, `last_pending`, a full queue) are not counted on DROPPED.",
    "table": {
        "head": ["Check", "Dropped when", "Setting"],
        "rows": [
            ["Sender (NET_UDP_IN only)", "the sender is not in the allow list", "`allow`"],
            ["Size", "the payload is larger than the limit", "`max_bytes`"],
            [
                "Rate",
                "more messages than allowed within one second (sliding window)",
                "`rate_per_s`",
            ],
            ["Decoding", "the payload cannot be decoded (`json`: no valid JSON)", "`decode`"],
        ],
    },
}
_IN_MODES: dict[str, Any] = {
    "title": "Receive modes",
    "text": "`mode` decides what happens with messages that arrive at once (in one delivery) or while the block is busy, like a message channel input. A block is busy for `gap_s` seconds after each delivered message (only the modes `pipeline`, `first` and `last_pending`). With `gap_s` = 0 it is busy only for messages that arrive at the same moment.\n\nIn the modes `fifo` and `pipeline` at most `max_queue` messages wait. When the queue is full the oldest message is dropped and the block shows the error `queue full (max_queue N): oldest messages dropped` until the queue is empty again. The next waiting message is delivered in a computation of its own as soon as the block is free again.",
}
_IN_TIMING: list[dict[str, Any]] = [
    {
        "title": "`gap_s` = 5: messages a, b, c arrive at 0, 1 and 2 s, d at 7 s; a delivery is one event on OUT",
        "unit": "s",
        "signals": [
            {"name": "message", "wave": "11100001000000000"},
            {"name": "latest, fifo", "wave": "11100001000000000"},
            {"name": "first", "wave": "10000001000000000"},
            {"name": "last_pending", "wave": "10000100001000000"},
            {"name": "pipeline", "wave": "10000100001000010"},
        ],
    }
]
_IN_EXAMPLE: list[dict[str, Any]] = [
    {
        "title": "Three messages at once",
        "text": "Messages a, b and c arrive in one delivery, `gap_s` = 5 (where used). The table shows what OUT delivers:",
        "table": {
            "head": ["`mode`", "OUT delivers"],
            "rows": [
                ["`latest`", "c (of several at once only the last arrives)"],
                ["`fifo`", "a, b, c, each in a computation of its own, at once"],
                ["`pipeline`", "a at 0 s, b at 5 s, c at 10 s"],
                ["`first`", "a (b and c are dropped)"],
                ["`last_pending`", "a at 0 s, c at 5 s (b is dropped)"],
            ],
        },
    },
    {
        "title": "Messages one after the other",
        "text": "Message a arrives at 0 s, b at 1 s, c at 2 s, d at 7 s, `gap_s` = 5 (where used):",
        "table": {
            "head": ["`mode`", "OUT delivers"],
            "rows": [
                ["`latest`", "a at 0 s, b at 1 s, c at 2 s, d at 7 s"],
                ["`fifo`", "a at 0 s, b at 1 s, c at 2 s, d at 7 s"],
                [
                    "`pipeline`",
                    "a at 0 s, b at 5 s, c at 10 s, d at 15 s (each message waits for its turn)",
                ],
                ["`first`", "a at 0 s, d at 7 s (b and c arrive while busy and are dropped)"],
                ["`last_pending`", "a at 0 s, c at 5 s, d at 10 s (c replaces b while waiting)"],
            ],
        },
    },
]

_NOTE_MODE = "- `latest`: only the newest message counts; of several at once only the last arrives (default).\n- `fifo`: every message in arrival order, each in a computation of its own, none is lost (up to `max_queue`).\n- `pipeline`: like `fifo`, but the next message is delivered only `gap_s` seconds after the previous one; the others wait.\n- `first`: the first message is kept, all others that arrive within `gap_s` are dropped.\n- `last_pending`: while the block is busy (`gap_s`) only the newest waiting message is kept and delivered when the block is free."
_NOTE_GAP = "Busy time in seconds after each delivered message (`pipeline`, `first`, `last_pending`; not used by `latest` and `fifo`). 0 = busy only for messages that arrive at the same moment."
_NOTE_QUEUE = "Most waiting messages (`fifo`, `pipeline`, 1–1000). When the queue is full, the oldest message is dropped and the block shows an error until the queue is empty again."
_NOTE_DECODE = "- `auto`: JSON if the payload parses, else text.\n- `text`: always text (UTF-8).\n- `json`: only JSON, anything else is dropped.\n- `hex`: the bytes as hex digits."
_NOTE_DECODE_SSE = "- `auto`: JSON if the data parses, else text.\n- `text`: always text.\n- `json`: only JSON, anything else is dropped."


def _decode_example(three: bool) -> dict[str, Any]:
    rows = [
        ['`{"p":1}`', 'dict `{"p": 1}`', 'text `{"p":1}`', 'dict `{"p": 1}`', "`7b2270223a317d`"],
        ["`21.5`", "number 21.5", "text `21.5`", "number 21.5", "`32312e35`"],
        ["`hello`", "text `hello`", "text `hello`", "dropped (cannot be decoded)", "`68656c6c6f`"],
    ]
    if three:
        return {
            "title": "Decoding",
            "text": "What OUT shows for a payload, depending on `decode`:",
            "table": {
                "head": ["Payload", "`auto`", "`text`", "`json`"],
                "rows": [r[:4] for r in rows],
            },
        }
    return {
        "title": "Decoding",
        "text": "What OUT shows for a payload, depending on `decode`:",
        "table": {"head": ["Payload", "`auto`", "`text`", "`json`", "`hex`"], "rows": rows},
    }


_IN_SIM = "In a simulation or backtest nothing is received: hand values, signals and scenarios are the messages. A value fed in this way is the message itself (OUT); the other outputs then hold their defaults."

# ---- shared by the pollers (NET_HTTP_POLL, NET_MODBUS_READ) --------------------------------------


def _poll_when(low: int, default: int, what: str) -> dict[str, Any]:
    return {
        "title": "When the block polls",
        "text": f"- A {what} starts at the plan start, every `interval_s` seconds (at least {low}, default {default}) and on a rising edge of TRIG. A TRIG that is already true at the plan start does not poll again.\n- One poll at a time: an interval that falls into a running poll is skipped; a rising edge of TRIG during a poll starts another one right after it.\n- TRIG does not restart the interval: the regular polls continue on their schedule.\n- Nothing is polled while the plan is stopped or the sheet is switched off. Changing the settings of the block restarts the poller.\n- `emit` decides when a poll is an event: `change` = only when a value changes (default), `every` = every successful poll, so the blocks wired to the outputs run again also when nothing changed.",
    }


_MB_EXCEPTIONS: dict[str, Any] = {
    "title": "Status codes",
    "text": "STATUS is the Modbus exception code of the device, 0 means none. A failure without an answer of the device (no connection, timeout) leaves STATUS at 0 and shows as block error.",
    "table": {
        "head": ["Code", "Meaning"],
        "rows": [
            ["1", "illegal function (the device does not know the function code)"],
            [
                "2",
                "illegal data address (register does not exist, check `address`, `table` and `count`)",
            ],
            ["3", "illegal data value"],
            ["4", "server device failure"],
            ["5", "acknowledge"],
            ["6", "server device busy"],
            ["8", "memory parity error"],
            ["10", "gateway path unavailable"],
            [
                "11",
                "gateway target device failed to respond (RS485 device behind a gateway does not answer)",
            ],
        ],
    },
}
_MB_ADDRESS: dict[str, Any] = {
    "title": "Addressing",
    "text": "`address` counts from 0. Many manuals count from 1 and put the table number in front (4xxxx = holding, 3xxxx = input, 1xxxx = discrete, 0xxxx = coil): then holding 40001 is address 0, 40002 is address 1. Other manuals list the plain register number, then it is the address itself. If the value looks wrong, try the address one lower or higher.",
    "table": {
        "head": ["Manual says", "`table`", "`address`"],
        "rows": [
            ["holding register 40001", "`holding`", "0"],
            ["holding register 40002", "`holding`", "1"],
            ["input register 30775 (plain register number)", "`input`", "30775"],
            ["input register 30775 (counted from 1 with table number 3xxxx)", "`input`", "774"],
        ],
    },
}
_MB_SHARED = "Blocks that read or write the same host and port share one connection. Requests are sent one at a time, because many devices and gateways allow only one or two connections. A lost connection is opened again with the next request; after a refused connection the next try waits 1 s, doubling up to 60 s (requests in between fail at once)."
_MB_NOTE_WORD = '- `big`: the high word is the first register (AB CD), the usual order.\n- `little`: the low word is the first register (CD AB, "word swap").\n\nIf a power of 1500 W reads as 98 304 000, switch the order.'

_COMMON_SEE = ["NET_HTTP", "NET_HTTP_POLL", "NET_WEBHOOK", "NET_SSE"]

DOCS: dict[str, dict[str, Any]] = {
    # ------------------------------------------------------------------------------ senders --
    "NET_HTTP": {
        "description": "Sends an HTTP request to a URL whenever IN changes or TRIG rises, e.g. to switch a device with a REST interface, to call the webhook of another system or to post a value to a service. The answer comes back asynchronously as OK, STATUS and RESPONSE.",
        "function": [
            {
                "title": "Request",
                "text": "The method is set with `method` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). With `GET` IN becomes the query string: a dict gives one parameter per key, values are sent as text (lists and dicts as compact JSON), keys with an invalid value are left out; any other IN gives no query. With every other method IN is the body:\n\n- a dict or list as JSON (`Content-Type: application/json`),\n- text as plain text (`text/plain; charset=utf-8`),\n- a number or bool as JSON,\n- an empty dict `{}` sends no body.\n\nA `Content-Type` that is set in `headers` is kept.",
                "table": {
                    "head": ["IN", "`GET`", "`POST`, `PUT`, `PATCH`, `DELETE`"],
                    "rows": [
                        [
                            'dict `{"a": 1, "b": [1, 2]}`',
                            "query `a=1&b=[1,2]`",
                            'body `{"a":1,"b":[1,2]}` as JSON',
                        ],
                        ["text `on`", "no query", "body `on` as plain text"],
                        ["number `5`", "no query", "body `5`"],
                        ["empty dict `{}`", "no query", "no body"],
                    ],
                },
            },
            {
                "title": "Answer",
                "text": "- STATUS is the HTTP status code, 0 when there was no answer.\n- OK is true for a status 2xx.\n- RESPONSE is the body of the answer: JSON as data when it parses, else text; an empty answer gives an empty dict.\n- Any other status (and a timeout after `timeout_s`) sets OK to false and shows as block error, e.g. `HTTP 404 Not Found`; RESPONSE then holds the body of the answer, for a timeout the error text.",
            },
            {
                "title": "Credentials",
                "text": "Values of `headers` whose name contains auth, token, key, secret, password, cookie or session, user and password in the URL and query values with names like key, token, appid or code are hidden in diagnostics. The event log shows the URL without query.",
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            '`{"on": true}`',
            '`{"on": false}`',
            '`POST` with body `{"on":true}`',
            '`POST` with body `{"on":false}`',
            "`method` = `POST`, `mode` = `change`. A server answering 200 gives OK true and STATUS 200; a 500 gives OK false, STATUS 500 and the error `HTTP 500 Internal Server Error`.",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_HTTP_POLL", "NET_WEBHOOK", "NET_MQTT", "NET_WS"],
    },
    "NET_UDP": {
        "description": "Sends IN as UDP datagram to a host and port, e.g. to a device that is controlled with short text commands or to a log or sensor gateway. UDP has no connection: the block cannot see whether the datagram arrives, unless the device answers and a reply wait time is set.",
        "function": [
            {
                "title": "Payload",
                "text": "Text items are sent as UTF-8; with `encoding` = `base64` or `hex` they are decoded to bytes first, so binary data can be sent. A dict, number, bool or list is always sent as compact JSON (`encoding` does not apply to it). A list becomes one datagram per item when `split_list` is on, up to 64 items; with `split_list` off the list is one JSON datagram.",
                "table": _payload_table("datagram"),
            },
            {
                "title": "Reply",
                "text": "STATUS is the number of datagrams sent, 0 when the send failed. Without a reply wait time (`wait_reply_s` = 0) the block does not wait for an answer and RESPONSE stays empty. With `wait_reply_s` above 0 the block waits that long for a reply: RESPONSE is the first reply (JSON as data, else text). When no reply arrives in time, the send counts as failed (OK false, error `no reply within … s`, STATUS still the number of datagrams sent).",
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            "`on`",
            "`off`",
            "1 datagram `on`",
            "1 datagram `off`",
            "`encoding` = `text`, `mode` = `change`; every send gives STATUS 1:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_UDP_IN", "NET_TCP", "NET_MQTT"],
    },
    "NET_MQTT": {
        "description": "Publishes IN to an MQTT topic through the MQTT integration of Home Assistant, which must be set up (otherwise the block shows an error). Use it to talk to devices and services that listen on a topic, without an extra entity in between.",
        "function": [
            {
                "title": "Payload",
                "text": "Text is published as it is, anything else as compact JSON. `qos` is the quality of service (0, 1 or 2) and `retain` lets the broker keep the message for new subscribers. The topic must not contain wildcards (`+`, `#`), this is reported as an error in the settings.",
                "table": {
                    "head": ["IN", "Payload"],
                    "rows": [
                        ["text `on`", "`on` (no quotes)"],
                        ["number `21.5`", "`21.5`"],
                        ["bool true", "`true`"],
                        ['dict `{"t": 1}`', '`{"t":1}`'],
                    ],
                },
            },
            {
                "title": "Result",
                "text": "STATUS is 1 after a publish and 0 when it failed. RESPONSE is empty, or the error text of a failed send.",
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM_MQTT,
        ],
        "example": _sequence(
            "`on`",
            "`off`",
            "publish `on` to the topic",
            "publish `off` to the topic",
            "`topic` = `home/lamp/set`, `mode` = `change`:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_MQTT_IN", "NET_HTTP", "NET_UDP"],
    },
    "NET_WS": {
        "description": "Keeps one WebSocket connection to a URL while the plan runs and sends IN over it. Messages that the server sends arrive as RESPONSE, also without a send of the block.",
        "function": [
            {
                "title": "Connection",
                "text": "- The block connects when the plan starts and reconnects after a loss with a growing pause (1 s, doubling up to 60 s). A lost connection sets OK to false and shows as block error.\n- A value sent while the connection is down waits for it; a newer value replaces one that is still waiting. When the connection attempt fails, the waiting send fails with it.\n- `timeout_s` limits connecting and sending. `headers` are sent with the connection and are hidden in diagnostics.\n- RESPONSE is the last message received (JSON as data, else text). Text messages and binary messages (read as UTF-8 text) both count.",
            },
            {
                "title": "Payload",
                "text": "Text items are sent as text message; with `encoding` = `base64` or `hex` they are decoded and sent as binary message. A dict, number, bool or list is always sent as compact JSON text message. A list becomes one message per item when `split_list` is on, up to 64 items. STATUS is the number of messages sent, 0 when the send failed.",
                "table": _payload_table("message"),
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            '`{"cmd": "on"}`',
            '`{"cmd": "off"}`',
            '1 text message `{"cmd":"on"}`',
            '1 text message `{"cmd":"off"}`',
            "`url` = `ws://host/socket`, `mode` = `change`; STATUS is 1 after each send:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_TCP", "NET_HTTP", "NET_SSE"],
    },
    "NET_TCP": {
        "description": "Keeps one TCP connection to host and port while the plan runs and sends IN over it, e.g. to a device with a text protocol. Whatever the device sends back arrives as RESPONSE.",
        "function": [
            {
                "title": "Connection",
                "text": "- The block connects when the plan starts and reconnects after a loss with a growing pause (1 s, doubling up to 60 s). A lost connection sets OK to false and shows as block error.\n- A value sent while the connection is down waits for it; a newer value replaces one that is still waiting. When the connection attempt fails, the waiting send fails with it.\n- `timeout_s` limits connecting and sending.\n- With `newline` on every message is followed by a line break and replies are read as lines (the line break is removed). With `newline` off nothing is added and RESPONSE is whatever chunk of bytes was received last: it may hold a part of a reply or several.\n- RESPONSE is the last line (or chunk) received (JSON as data, else text), also when it arrives without a send.",
            },
            {
                "title": "Payload",
                "text": "Text items are sent as UTF-8; with `encoding` = `base64` or `hex` they are decoded to bytes first. A dict, number, bool or list is always sent as compact JSON. A list becomes one message per item when `split_list` is on, up to 64 items. STATUS is the number of messages sent, 0 when the send failed.",
                "table": _payload_table("message"),
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            "`PWR ON`",
            "`PWR OFF`",
            "1 message `PWR ON` plus line break",
            "1 message `PWR OFF` plus line break",
            "`newline` on, `mode` = `change`; STATUS is 1 after each send, RESPONSE the last reply line:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_WS", "NET_UDP", "NET_MODBUS_WRITE"],
    },
    "NET_MODBUS_WRITE": {
        "description": "Writes IN to a holding register or coil of a Modbus TCP device, e.g. the set temperature of a heat pump or the power limit of an inverter. IN is a number (or a bool for a coil); the block converts it into registers according to the data type, scale and word order.",
        "function": [
            {
                "title": "From IN to registers",
                "text": "A number is divided by `scale` and rounded to a whole number first (`scale` 0.1 writes 21.5 °C as 215). Then it is written as `data_type`: `uint16`, `int16` one register, `uint32`, `int32` two registers; `float32` two registers without rounding; `bool` writes 1 or 0. A coil gets 1 for true or a number other than 0. The word order only matters for 32-bit types. A value that does not fit the range of the type is not written and shows as block error, e.g. `70000 is out of range for uint16 (0..65535)`.",
                "table": {
                    "head": ["Settings", "IN", "Registers written", "Function"],
                    "rows": [
                        ["`holding`, `uint16`, `scale` 0.1", "21.5", "215", "6"],
                        ["`holding`, `uint16`", "70000", "nothing, block error", "–"],
                        ["`holding`, `int16`", "−5", "65531", "6"],
                        ["`holding`, `int32`, `big`", "−2", "65535, 65534", "16"],
                        ["`holding`, `uint32`, `big`", "1500", "0, 1500", "16"],
                        ["`holding`, `float32`, `big`", "21.5", "16812, 0", "16"],
                        ["`holding`, `float32`, `little`", "21.5", "0, 16812", "16"],
                        ["`holding`, `uint16`, `write_multiple`, `scale` 0.1", "21.5", "215", "16"],
                        ["`coil`", "true or 3", "1 (on)", "5"],
                        ["`coil`", "false or 0", "0 (off)", "5"],
                    ],
                },
            },
            {
                "title": "Function codes",
                "text": "One register is written with function 6 (coil: 5). A 32-bit type, or `write_multiple`, uses function 16 (coil: 15). Some devices accept only the functions 15 and 16: switch on `write_multiple`. Check in the device manual how often a register may be written: some devices store every write in flash, then use `min_interval_s`.",
            },
            _MB_ADDRESS,
            {"title": "Connection", "text": _MB_SHARED},
            _MB_EXCEPTIONS,
            _SEND_WHEN,
            {
                "title": "Result",
                "text": "The block never waits for the answer of the device: the write runs in the background and its result arrives later. It then sets OK and STATUS (this block has no RESPONSE output). A refused write (Modbus exception), no connection, a timeout after `timeout_s` or a value that cannot be written sets OK to false and shows as block error. The next successful write clears the error. Before the first result OK is false and STATUS is 0.",
            },
            {
                "title": "Simulation, backtest and dev mode",
                "text": "- In a backtest or simulation nothing is written: the writes are only recorded and OK stays false.\n- In dev mode the block is blocked (no network): nothing is written and the block shows an error.\n- Without a host the plan shows a warning and nothing is written.",
            },
        ],
        "example": [
            {
                "text": "The set temperature of a heat pump is holding register 40101 (address 100), `int16`, in 0.1 °C: `scale` 0.1. IN comes from a setpoint block:",
                "table": {
                    "head": ["Event", "Written"],
                    "rows": [
                        ["Plan start, IN invalid or not wired", "nothing"],
                        ["IN becomes 21.5", "register 100 = 215"],
                        ["IN is computed again with 21.5", "nothing"],
                        ["Rising edge of TRIG", "register 100 = 215 again"],
                        ["IN becomes 22", "register 100 = 220"],
                        ["IN becomes 40000", "nothing (400000 does not fit `int16`), block error"],
                    ],
                },
            }
        ],
        "port_notes": {
            "table": "- `holding`: holding register (function 6/16, 4xxxx)\n- `coil`: single bit (function 5/15, 0xxxx)",
            "data_type": "- `uint16`: 0…65535, one register\n- `int16`: −32768…32767, one register\n- `uint32`, `int32`: 32 bit, two registers\n- `float32`: IEEE 754, two registers\n- `bool`: 1 or 0\n\nA value out of range is not written (block error). Not used for coils.",
        },
        "invalid": "An invalid IN (no value yet, source unavailable) or an unwired IN writes nothing; the last result stays on the outputs. A text, dict or list is not a number: the write fails with a block error. A value out of range of `data_type` is not written (block error).",
        "start": "The last written value is retained with its target (host, port, unit, table, address). After a restart only a different value is written; with another target the value is written again. OK and STATUS start with false and 0 until the next result.",
        "see": ["NET_MODBUS_READ", "NET_HTTP", "NET_MQTT"],
    },
    # ------------------------------------------------------------------------------ pollers --
    "NET_HTTP_POLL": {
        "description": "Asks an HTTP(S) API for a value at the plan start, at a fixed interval and on request, e.g. the weather, the price of electricity or the status of a device with a web interface. OUT is the answer or one part of it, VALUE the same as a number.",
        "function": [
            _poll_when(5, 60, "request"),
            {
                "title": "Request",
                "text": "`method` is `GET` (default) or `POST`. A POST sends `body`: a dict or list as JSON, text as plain text, empty = no body; with GET the body is not used. The answer is read up to 1 MiB (1048576 bytes). `timeout_s` limits a poll. `headers` are sent with every request and are hidden in diagnostics, as are credentials in the URL. A query string of `url` may hold an API key: it is left out in diagnostics and in the event log.",
            },
            {
                "title": "Answer, OUT and VALUE",
                "text": "OUT is the answer: JSON as data when it parses, else text. With `path` OUT is only the part of the JSON at that path. VALUE is OUT as number: numbers, numeric text and true/false (as 1/0); anything else makes VALUE invalid. OUT and VALUE are invalid until the first answer.\n\nSTATUS is the HTTP status code of the last poll (0 = no answer), OK is true when the last poll worked.",
            },
            {
                "title": "Path",
                "text": '`path` names the part of the answer: keys separated by dots, list items as `[n]` counted from 0 (`[-1]` is the last item; a number as key works as well). A key that contains dots or spaces is written in quotes in brackets. Empty = the whole answer. Example answer: `{"data": {"items": [{"power": 1500}, {"power": 20}]}, "sensor.temp": {"value": "21.5"}, "on": true}`.',
                "table": {
                    "head": ["`path`", "OUT", "VALUE"],
                    "rows": [
                        ["`data.items[0].power`", "1500", "1500"],
                        ["`data.items[-1].power`", "20", "20"],
                        ["`data.items.0.power`", "1500", "1500"],
                        ['`["sensor.temp"].value`', "text `21.5`", "21.5"],
                        ["`on`", "true", "1"],
                        ["`data.items`", "the list of two dicts", "invalid"],
                        [
                            "`data.items[5].power`",
                            "poll fails: `path: data.items[5] not found`",
                            "keeps the last value",
                        ],
                        ["empty", "the whole answer", "invalid"],
                    ],
                },
            },
            {
                "title": "Failed polls",
                "text": "A failed poll sets OK to false and STATUS, and shows as block error; OUT and VALUE keep the last good value, or become invalid when `invalid_after_s` (seconds, 0 = never, default) has passed without a good poll: the block wakes itself at that time, OK stays false and the next good poll brings the values back. Set it to a few intervals (at least `interval_s` + `timeout_s`, else the plan warns) for a value that drives a load, e.g. a meter reading, so a dead device does not leave a phantom value. In a simulation it has no effect. The next good poll sets OK to true and clears the error. A poll fails on:\n\n- no answer, a timeout (`timeout`) or a connection error,\n- an HTTP status other than 2xx (`HTTP 404 Not Found`),\n- an answer larger than 1048576 bytes,\n- a `path` that is not in the answer (`path: … not found`),\n- a part that is too large for a data value (`… pick a smaller part with path`).",
            },
            {
                "title": "Simulation, backtest and dev mode",
                "text": "- In a simulation or backtest nothing is polled: hand values, signals and scenarios are OUT (VALUE follows from it, OK is true while OUT is valid, STATUS 0).\n- In dev mode only `GET` is polled; a `POST` is blocked (`blocked (dev mode: pollers only GET)`).\n- Without a URL the plan shows a warning and nothing is polled.",
            },
        ],
        "example": [
            {
                "text": "`interval_s` = 60, `emit` = `change`, `path` = `data.items[0].power`; the API answers 1500, 1500, then 1520:",
                "table": {
                    "head": ["Time", "Event", "OUT", "OK", "Event on OUT"],
                    "rows": [
                        ["0 s", "plan start, first poll", "1500", "true", "yes"],
                        ["60 s", "poll, same answer", "1500", "true", "no"],
                        ["120 s", "poll, answer 1520", "1520", "true", "yes"],
                        [
                            "130 s",
                            "rising edge of TRIG: poll now, same answer",
                            "1520",
                            "true",
                            "no (with `emit` = `every`: yes)",
                        ],
                        [
                            "180 s",
                            "API unreachable",
                            "1520 (last good value)",
                            "false",
                            "no, block error",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "path": 'Keys with dots, list items with `[n]` (counted from 0, `[-1]` = the last), keys with dots or spaces in quotes, e.g. `data.items[0].power` or `["sensor.temp"].value`. Empty = the whole answer. See Path.',
        },
        "invalid": "The block has no value inputs; TRIG counts as false when invalid. A poll with a failing answer keeps the last good values (or turns them invalid after `invalid_after_s`), see Failed polls.",
        "start": "The block polls at the plan start (it has no retained state). OUT and VALUE are invalid until the first answer; after a restart they are invalid again until the first poll.",
        "see": ["NET_HTTP", "NET_WEBHOOK", "NET_SSE", "NET_MODBUS_READ"],
    },
    "NET_MODBUS_READ": {
        "description": "Reads values of a Modbus TCP device: a heat pump, an inverter, an energy meter, a battery, a wallbox or an RS485 gateway. The device manual lists the registers, e.g. an inverter with the AC power as `int32` in an input register, or a heat pump with the flow temperature as `int16` in a holding register in 0.1 °C.",
        "function": [
            _poll_when(1, 10, "read"),
            _MB_ADDRESS,
            {
                "title": "From registers to values",
                "text": "Registers are 16 bit. A 32-bit type (`uint32`, `int32`, `float32`) uses two registers per value, so `count` values read 2 × `count` registers (at most 125 registers per read, address and count must stay below register 65536). The value is then calculated as raw × `scale` + `offset`; a result without float noise is shown (0.1 × 215 is 21.5). A `float32` is rounded to its 7 significant digits first; NaN or infinity makes the value invalid.\n\nOUT is the first value as number, DATA all `count` values as a list. Bits of a coil or discrete input and the registers of `data_type` `bool` are false/true in DATA and 0/1 in OUT; `scale` and `offset` do not apply to them. `data_type` and `word_order` do not apply to coils and discrete inputs.",
                "table": {
                    "head": ["Settings", "Registers read", "OUT", "DATA"],
                    "rows": [
                        ["`int16`, `scale` 0.1", "215", "21.5", "[21.5]"],
                        ["`uint16`", "65535", "65535", "[65535]"],
                        ["`int16`", "65535", "−1", "[−1]"],
                        ["`int32`, `big`", "0, 1500", "1500", "[1500]"],
                        ["`int32`, `big`", "1500, 0", "98304000", "[98304000]"],
                        ["`int32`, `little`", "1500, 0", "1500", "[1500]"],
                        [
                            "`int32`, `big`, `count` 2",
                            "0, 1500, 65535, 65534",
                            "1500",
                            "[1500, −2]",
                        ],
                        ["`float32`, `big`", "16812, 0 (0x41AC, 0x0000)", "21.5", "[21.5]"],
                        [
                            "`uint16`, `scale` 0.1, `offset` −273.15 (Kelvin)",
                            "2931",
                            "19.95",
                            "[19.95]",
                        ],
                        ["`int16`, `scale` 0.1, `count` 2", "215, 224", "21.5", "[21.5, 22.4]"],
                        ["`bool`, `count` 2", "0, 7", "0", "[false, true]"],
                        ["`coil`, `count` 2", "bits 1, 0", "1", "[true, false]"],
                    ],
                },
            },
            {
                "title": "Failed reads",
                "text": "A failed read (no connection, timeout after `timeout_s`, a Modbus exception such as `Modbus exception 2: illegal data address`, an answer with the wrong number of values) sets OK to false and STATUS to the exception code, and shows as block error; OUT and DATA keep the last good value, or become invalid when `invalid_after_s` (seconds, 0 = never, default) has passed without a good read; the next good read brings them back (set it to at least `interval_s` + `timeout_s`, else the plan warns; no effect in a simulation). The connection is opened again on the next read. OUT and DATA are invalid until the first successful read.",
            },
            _MB_EXCEPTIONS,
            {"title": "Connection", "text": _MB_SHARED},
            {
                "title": "Simulation, backtest and dev mode",
                "text": "- In a simulation or backtest nothing is read: hand values, signals and scenarios are OUT (a list gives OUT = first item and DATA = the list; OK is true while OUT is valid, STATUS 0).\n- The block also reads in dev mode.\n- Without a host the plan shows a warning and nothing is read.",
            },
        ],
        "example": [
            {
                "text": "An inverter shows the AC power as `int32` in input register 30775, `interval_s` = 10, `emit` = `change`. The device sends the high word first (`word_order` = `big`):",
                "table": {
                    "head": ["Time", "Event", "Registers", "OUT", "OK", "Event"],
                    "rows": [
                        ["0 s", "plan start, first read", "0, 1500", "1500", "true", "yes"],
                        ["10 s", "read, same value", "0, 1500", "1500", "true", "no"],
                        ["20 s", "read", "0, 1620", "1620", "true", "yes"],
                        [
                            "30 s",
                            "device unreachable",
                            "–",
                            "1620 (last good value)",
                            "false",
                            "no, block error",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "table": "- `holding`: holding registers (read/write, function 3, 4xxxx)\n- `input`: input registers (read only, function 4, 3xxxx)\n- `coil`: coils (single bits, read/write, function 1, 0xxxx)\n- `discrete`: discrete inputs (single bits, read only, function 2, 1xxxx)",
            "data_type": "- `uint16`: 0…65535, one register\n- `int16`: −32768…32767, one register\n- `uint32`, `int32`: 32 bit, two registers\n- `float32`: IEEE 754, two registers\n- `bool`: register not 0\n\nNot used for coils and discrete inputs.",
            "word_order": _MB_NOTE_WORD,
        },
        "invalid": "The block has no value inputs; TRIG counts as false when invalid. A failed read keeps the last good values (or turns them invalid after `invalid_after_s`), see Failed reads.",
        "start": "The block reads at the plan start (it has no retained state). OUT and DATA are invalid until the first successful read; after a restart they are invalid again until the first read.",
        "see": ["NET_MODBUS_WRITE", "NET_HTTP_POLL", "NET_UDP_IN"],
    },
    # ---------------------------------------------------------------------------- receivers --
    "NET_MQTT_IN": {
        "description": "Receives the messages of an MQTT topic through the MQTT integration of Home Assistant, which must be set up (otherwise the block shows an error). The topic may contain the wildcards `+` and `#`; TOPIC then tells which topic the message came on.",
        "function": [
            {
                "title": "Topic",
                "text": "- `+` replaces exactly one level, `#` all levels below and only as the last level, e.g. `home/+/temp` or `home/#`. Other uses of the wildcards are reported as an error in the settings.\n- `qos` is the quality of service of the subscription (0, 1 or 2).\n- With `retained` on, the retained messages that the broker sends when subscribing are delivered, with `retained` off they are ignored. RETAIN is true for such a message.\n- TOPIC is the actual topic of the message (with wildcards the concrete one).",
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {
                "title": "Simulation and backtest",
                "text": _IN_SIM + " TOPIC then is the `topic` setting and RETAIN is false.",
            },
        ],
        "timing": _IN_TIMING,
        "example": [
            {
                "title": "Messages and outputs",
                "text": "`topic` = `home/+/temp`, `decode` = `auto`, `mode` = `latest`:",
                "table": {
                    "head": ["Message on topic", "OUT", "TOPIC", "RETAIN"],
                    "rows": [
                        ["`home/kitchen/temp`: `20`", "20", "`home/kitchen/temp`", "false"],
                        [
                            '`home/bath/temp`: `{"t": 21}`',
                            'dict `{"t": 21}`',
                            "`home/bath/temp`",
                            "false",
                        ],
                        [
                            "`home/bath/temp`: `warm` (broker sends it retained)",
                            "text `warm`",
                            "`home/bath/temp`",
                            "true",
                        ],
                    ],
                },
            },
            _decode_example(False),
            *_IN_EXAMPLE,
        ],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE,
        },
        "invalid": "The block has no inputs. A payload that cannot be decoded is dropped and counted on DROPPED.",
        "start": "The block subscribes when the plan starts. OUT is invalid until the first message; after a restart it is invalid again (a retained message of the broker arrives again when `retained` is on).",
        "see": ["NET_MQTT", "NET_UDP_IN", "NET_WEBHOOK"],
    },
    "NET_UDP_IN": {
        "description": "Listens for UDP datagrams on a port of the Home Assistant host, e.g. from a sensor, a script or another computer. Every datagram is a message on OUT, FROM tells who sent it.",
        "function": [
            {
                "title": "Port and senders",
                "text": "- `port` is a port from 1024 to 65535 of the Home Assistant host. `bind` is the local address to listen on: `0.0.0.0` = all IPv4 interfaces, `::` = all IPv6, or one address of the host.\n- `allow` lists the senders that are taken: IP addresses or networks (CIDR, e.g. `192.168.1.0/24`) separated by commas. Empty = private networks only (10/8, 172.16/12, 192.168/16, 127/8, IPv6 `::1`, link-local and ULA). Other senders are dropped and counted on DROPPED.\n- FROM is the sender as `ip:port` (`[ip]:port` for IPv6).\n- Several blocks may listen on the same address and port: they share the socket and each gets every datagram, with its own allow list and limits.\n- A port that is taken by another program shows as block error.",
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {"title": "Simulation and backtest", "text": _IN_SIM + " FROM is then empty."},
        ],
        "timing": _IN_TIMING,
        "example": [_decode_example(False), *_IN_EXAMPLE],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE,
            "allow": "Comma-separated IP addresses or networks (CIDR, e.g. `192.168.1.0/24`). Empty = private networks only (10/8, 172.16/12, 192.168/16, 127/8, IPv6 link-local and ULA).",
        },
        "invalid": "The block has no inputs. A datagram that cannot be decoded, is too large, comes from a sender that is not allowed or exceeds the rate is dropped and counted on DROPPED.",
        "start": "The block listens when the plan starts (a plan restart keeps the socket). OUT is invalid until the first datagram; after a restart it is invalid again.",
        "see": ["NET_UDP", "NET_MQTT_IN", "NET_WEBHOOK"],
    },
    "NET_SSE": {
        "description": "Keeps one HTTP(S) connection to a Server-Sent Events stream (`text/event-stream`) while the plan runs, e.g. the live data of a charger, an inverter gateway or a cloud API. Every event, or only the events of one name, is a message: OUT is its data, EVENT its name.",
        "function": [
            {
                "title": "Event stream",
                "text": "- The server must answer with HTTP 200 and the content type `text/event-stream`, otherwise the block shows an error and tries again. HTTP 204 ends the stream for good (block error).\n- A lost or refused stream reconnects with a growing pause (1 s, doubling up to 60 s). A `retry:` of the server sets the first pause. The block shows the error and the time to the next try meanwhile.\n- After a reconnect the id of the last event is sent as `Last-Event-ID`, so the server can resend what was missed.\n- `data:` lines of an event are joined with line breaks, lines starting with a colon (keep-alives) are ignored, an event without data is not delivered.\n- `event` limits the block to events of that name (e.g. `power`), empty = all events. EVENT is the name of the event, `message` when the server gives none.\n- `headers` are sent with the request and are hidden in diagnostics.",
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {"title": "Simulation and backtest", "text": _IN_SIM + " EVENT is then `message`."},
        ],
        "timing": _IN_TIMING,
        "example": [_decode_example(True), *_IN_EXAMPLE],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE_SSE,
        },
        "invalid": "The block has no inputs. Event data that cannot be decoded or is too large is dropped and counted on DROPPED.",
        "start": "The block connects when the plan starts. OUT is invalid until the first event; after a restart it is invalid again.",
        "see": ["NET_WS", "NET_HTTP_POLL", "NET_WEBHOOK"],
    },
    "NET_WEBHOOK": {
        "description": "Receives HTTP requests to a webhook of Home Assistant, URL `<HA address>/api/webhook/<webhook_id>` (shown with a copy button in the block dialog). Other systems and scripts can send a message to a plan with it. OUT is the body of the request, QUERY the query parameters, METHOD the HTTP method.",
        "function": [
            {
                "title": "Webhook",
                "text": "- The id is a random secret that is made when the block is created: anyone who knows it can send, so share it like a password. It must be unique across all plans; it consists of 16–128 letters, digits, `_` or `-`. An id that is already in use shows as block error.\n- OUT is the body (JSON as data, else text). A request without body (typically GET) gives the query parameters as dict.\n- `methods` lists the allowed HTTP methods, separated by commas (`POST`, `PUT`, `GET`); Home Assistant refuses any other with 405.\n- With `local_only` on, requests from outside the local network are ignored; off, also requests from the internet are taken (e.g. through Nabu Casa).",
            },
            {
                "title": "Answer to the sender",
                "text": "The sender gets an answer as JSON at once, independent of the receive mode:",
                "table": {
                    "head": ["Status", "Answer", "When"],
                    "rows": [
                        ["200", '`{"ok": true}`', "the message is taken"],
                        [
                            "400",
                            '`{"ok": false, "error": "cannot be decoded"}`',
                            "the body cannot be decoded",
                        ],
                        ["405", "(Home Assistant)", "method not allowed"],
                        [
                            "413",
                            '`{"ok": false, "error": "too large"}`',
                            "the body is larger than `max_bytes`",
                        ],
                        [
                            "429",
                            '`{"ok": false, "error": "rate limit"}`',
                            "more requests than `rate_per_s` per second",
                        ],
                        [
                            "503",
                            '`{"ok": false, "error": "stopped"}`',
                            "the plan or sheet is stopped",
                        ],
                    ],
                },
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {
                "title": "Simulation and backtest",
                "text": _IN_SIM
                + " QUERY is then an empty dict and METHOD the first allowed method.",
            },
        ],
        "timing": _IN_TIMING,
        "example": [
            {
                "title": "Requests and outputs",
                "text": "`methods` = `POST,GET`, `decode` = `auto`:",
                "table": {
                    "head": ["Request", "OUT", "QUERY", "METHOD", "Answer"],
                    "rows": [
                        [
                            '`POST`, body `{"temp": 21.5}`',
                            'dict `{"temp": 21.5}`',
                            "`{}`",
                            "`POST`",
                            "200",
                        ],
                        ["`POST`, body `on`", "text `on`", "`{}`", "`POST`", "200"],
                        ["`POST`, body `true`", "true", "`{}`", "`POST`", "200"],
                        [
                            "`GET ?room=bath&on=1`, no body",
                            'dict `{"room": "bath", "on": "1"}`',
                            '`{"room": "bath", "on": "1"}`',
                            "`GET`",
                            "200",
                        ],
                        [
                            '`POST ?src=x`, body `{"a": 1}`',
                            'dict `{"a": 1}`',
                            '`{"src": "x"}`',
                            "`POST`",
                            "200",
                        ],
                        [
                            "`POST`, body larger than `max_bytes`",
                            "unchanged",
                            "unchanged",
                            "unchanged",
                            "413, DROPPED + 1",
                        ],
                    ],
                },
            },
            _decode_example(False),
            *_IN_EXAMPLE,
        ],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE,
            "webhook_id": "16–128 letters, digits, `_` or `-`; made at random when the block is created; must be unique across all plans. Do not publish it: anyone who knows it can send.",
        },
        "invalid": "The block has no inputs. A body that cannot be decoded, is too large or exceeds the rate is dropped, counted on DROPPED and answered with 400, 413 or 429.",
        "start": "The webhook is registered when the plan starts and removed when it stops. OUT is invalid until the first request; after a restart it is invalid again.",
        "see": ["NET_HTTP", "NET_HTTP_POLL", "NET_MQTT_IN", "NET_UDP_IN"],
    },
}
