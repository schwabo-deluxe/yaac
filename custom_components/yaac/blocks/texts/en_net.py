# ruff: noqa: E501  (text data)
"""English block texts of the family ``net`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

_NET_PORTS: dict[str, str] = {
    "IN": "Value to send (data or text)",
    "TRIG": "Rising edge sends IN again, also unchanged",
    "OK": "The last send worked",
    "mode": "change = send every change of IN, trigger = send only on a rising edge of TRIG",
    "min_interval_s": "Minimum time between two sends in seconds (a newer value waits)",
}

_NET_IN_PORTS: dict[str, str] = {
    "OUT": "Message delivered last: JSON as data, else text (see decode)",
    "DROPPED": "Messages dropped since the start (sender not allowed, too large, rate "
    "limit, cannot be decoded)",
    "decode": "How the payload becomes OUT: auto, text, json or hex",
    "rate_per_s": "Most messages per second (more are dropped and counted)",
    "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
    "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
    "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
}

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "NET_HTTP": {
        "title": "HTTP request",
        "text": "Sends an HTTP request with IN as body (GET: as query string) and shows the answer: OK true for 2xx, STATUS code, RESPONSE as JSON or text. Sends when IN changes or on a rising edge of TRIG and never waits for the answer.",
        "ports": {
            **_NET_PORTS,
            "STATUS": "HTTP status code (0 = no answer)",
            "RESPONSE": "Answer of the server (JSON as data, else text)",
            "url": "URL, `http://` or `https://`",
            "method": "HTTP method",
            "headers": "HTTP headers as a dict name: value, e.g. "
            '`{"Authorization": "Bearer …"}` (hidden in diagnostics)',
            "timeout_s": "Give up after this many seconds",
        },
    },
    "NET_UDP": {
        "title": "UDP send",
        "text": "Sends IN as UDP datagram to host:port: text as UTF-8, a dict as compact JSON, a list as one datagram per item. STATUS is the number of datagrams sent; with a reply wait time RESPONSE is the first reply. Sends when IN changes or on a rising edge of TRIG.",
        "ports": {
            **_NET_PORTS,
            "STATUS": "Datagrams sent (0 = failed)",
            "RESPONSE": "Reply within the wait time (JSON as data, else text)",
            "host": "Host name or IP address",
            "port": "UDP port",
            "encoding": "How text items become bytes: text (UTF-8), base64 or hex",
            "split_list": "A list is one datagram per item (off: the list as one JSON datagram)",
            "wait_reply_s": "Wait this long for a reply (0 = do not wait)",
        },
    },
    "NET_MQTT": {
        "title": "MQTT publish",
        "text": "Publishes IN to an MQTT topic through the Home Assistant MQTT integration: text as is, anything else as JSON. Sends when IN changes or on a rising edge of TRIG. STATUS is 1 after a publish.",
        "ports": {
            **_NET_PORTS,
            "STATUS": "1 = published, 0 = failed",
            "RESPONSE": "Empty, or the error",
            "topic": "MQTT topic (no wildcards)",
            "qos": "Quality of service 0, 1 or 2",
            "retain": "The broker keeps the message for new subscribers",
        },
    },
    "NET_WS": {
        "title": "WebSocket",
        "text": "Keeps one WebSocket connection to the URL while the plan runs and sends IN over it: text as text message, a dict as JSON, a list as one message per item. RESPONSE is the last message received. Sends when IN changes or on a rising edge of TRIG.",
        "ports": {
            **_NET_PORTS,
            "STATUS": "Messages sent (0 = failed)",
            "RESPONSE": "Last message received (JSON as data, else text)",
            "url": "URL, `ws://` or `wss://`",
            "headers": "HTTP headers of the connection as a dict name: value (hidden in "
            "diagnostics)",
            "encoding": "How text items are sent: text as text message, base64 or hex as "
            "binary message",
            "split_list": "A list is one message per item (off: the list as one JSON message)",
            "timeout_s": "Give up connecting or sending after this many seconds",
        },
    },
    "NET_TCP": {
        "title": "TCP send",
        "text": "Keeps one TCP connection to host:port while the plan runs and sends IN over it: text as UTF-8, a dict as JSON, a list as one message per item. RESPONSE is the last line received. Sends when IN changes or on a rising edge of TRIG.",
        "ports": {
            **_NET_PORTS,
            "STATUS": "Messages sent (0 = failed)",
            "RESPONSE": "Last line received (JSON as data, else text)",
            "host": "Host name or IP address",
            "port": "TCP port",
            "encoding": "How text items become bytes: text (UTF-8), base64 or hex",
            "split_list": "A list is one message per item (off: the list as one JSON message)",
            "newline": "Every message ends with a line break and replies are read as lines",
            "timeout_s": "Give up connecting or sending after this many seconds",
        },
    },
    "NET_MQTT_IN": {
        "title": "MQTT receive",
        "text": "Receives the messages of an MQTT topic (wildcards + and # allowed) through the Home Assistant MQTT integration. Every message is an event on OUT; the mode decides what happens with messages that arrive at once or while the block is busy.",
        "ports": {
            **_NET_IN_PORTS,
            "TOPIC": "Topic of the message (with wildcards: the actual topic)",
            "RETAIN": "The message was kept by the broker (retained, sent on subscribing)",
            "topic": "MQTT topic, wildcards `+` (one level) and `#` (all levels below, last) "
            "allowed",
            "qos": "Quality of service of the subscription 0, 1 or 2",
            "retained": "Deliver retained messages the broker sends on subscribing (off: "
            "ignore them)",
            "max_bytes": "Largest payload in bytes (larger messages are dropped and counted)",
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
            "decode": "How the payload becomes OUT: auto, text, json or hex",
        },
    },
    "NET_UDP_IN": {
        "title": "UDP receive",
        "text": "Listens for UDP datagrams on a port (1024–65535) of the Home Assistant host. Only senders in the allow list are taken (default: private networks). Every datagram is an event on OUT; FROM is the sender as ip:port.",
        "ports": {
            **_NET_IN_PORTS,
            "FROM": "Sender of the message as ip:port",
            "port": "UDP port to listen on (1024–65535)",
            "bind": "Local address to listen on: 0.0.0.0 = all IPv4 interfaces, :: = all "
            "IPv6, or one address of the host",
            "allow": "Allowed senders: IP addresses or networks (CIDR), comma-separated; empty = private networks",
            "max_bytes": "Largest datagram in bytes (larger ones are dropped and counted)",
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
            "decode": "How the payload becomes OUT: auto, text, json or hex",
        },
    },
    "NET_WEBHOOK": {
        "title": "Webhook receive",
        "text": "Receives HTTP requests to a Home Assistant webhook, URL `<HA address>/api/webhook/<webhook_id>`. OUT is the body (JSON as data, else text); a request without body gives the query parameters. The id is a secret: share it like a password.",
        "ports": {
            **_NET_IN_PORTS,
            "QUERY": "Query parameters of the URL as a dict",
            "METHOD": "HTTP method of the request",
            "webhook_id": "Secret part of the URL (16–128 letters, digits, _ or -), made at "
            "random; unique across all plans",
            "local_only": "Only take requests from the local network (off: also from the "
            "internet, e.g. through Nabu Casa)",
            "methods": "Allowed HTTP methods, comma-separated: POST, PUT, GET",
            "max_bytes": "Largest body in bytes (larger requests get 413 and are counted)",
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
            "decode": "How the payload becomes OUT: auto, text, json or hex",
        },
    },
    "NET_SSE": {
        "title": "Event stream receive (SSE)",
        "text": "Keeps one HTTP(S) connection to a Server-Sent Events stream while the plan runs and reconnects after a loss. Every event (or only events of one name) is a message: OUT is its data, EVENT its name.",
        "ports": {
            **_NET_IN_PORTS,
            "OUT": "Data of the event delivered last: JSON as data, else text (see decode)",
            "EVENT": "Name of the event (`message` when the server gives none)",
            "url": "URL of the event stream, `http://` or `https://`",
            "headers": "HTTP headers as a dict name: value, e.g. "
            '`{"Authorization": "Bearer …"}` (hidden in diagnostics)',
            "event": "Only take events of this name (e.g. `power`), empty = all events",
            "decode": "How the data becomes OUT: auto, text or json",
            "max_bytes": "Largest event data in bytes (larger events are dropped and counted)",
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
        },
    },
    "NET_HTTP_POLL": {
        "title": "HTTP poll",
        "text": "Asks an HTTP(S) API for a value at the plan start, every interval_s seconds and on a rising edge of TRIG. OUT is the answer or the part at path, VALUE the same as number. A failed request sets OK false and keeps the last good value (invalid_after_s: for that long).",
        "ports": {
            "TRIG": "Rising edge polls now (in addition to the interval)",
            "OUT": "The answer, or its part at path (JSON as data, else text)",
            "VALUE": "OUT as number (invalid when it is no number)",
            "OK": "The last poll worked",
            "STATUS": "HTTP status code of the last poll (0 = no answer)",
            "url": "URL, `http://` or `https://`; a query string may hold an API key (it is "
            "left out in diagnostics and the event log)",
            "method": "GET (default) or POST with body",
            "headers": "HTTP headers as a dict name: value, e.g. "
            '`{"Authorization": "Bearer …"}` (hidden in diagnostics)',
            "body": "Body of a POST: a dict or list is sent as JSON, text as plain text; "
            "empty = no body. Not used with GET",
            "path": "Part of the answer, e.g. `data.items[0].power`; empty = the whole answer (see Path)",
            "interval_s": "Seconds between two polls (at least 5, default 60)",
            "timeout_s": "Give up a poll after this many seconds",
            "emit": "change = an event only when OUT changes (default); every = every "
            "answer is an event, also when it is the same",
            "invalid_after_s": "Outputs invalid when no poll worked for this long (0 = keep the "
            "last values, default)",
        },
    },
    "NET_MODBUS_READ": {
        "title": "Modbus read",
        "text": "Reads registers or bits of a Modbus TCP device (heat pump, inverter, meter, wallbox) at the plan start, every interval_s seconds and on a rising edge of TRIG. OUT is the first value (raw × scale + offset), DATA all values. A failed read sets OK false and keeps the last values (invalid_after_s: for that long).",
        "ports": {
            "TRIG": "Rising edge reads now (in addition to the interval)",
            "OUT": "First value read, scaled (raw × scale + offset)",
            "DATA": "All values read as a list, scaled",
            "OK": "The last read worked",
            "STATUS": "Modbus exception code of the last read (0 = none, see Status codes)",
            "host": "Host name or IP address of the device or gateway",
            "port": "TCP port (Modbus TCP: 502)",
            "unit": "Unit id (slave id) of the device, often 1; behind a gateway the RS485 "
            "address of the device; some devices need 0 or 255",
            "table": "Which table to read: holding, input, coil or discrete",
            "address": "Address of the first register or bit, counted from 0 (holding 40001 "
            "in the manual = 0)",
            "count": "Number of values to read (1–125; a 32-bit type uses two registers per value)",
            "data_type": "How registers become numbers: uint16, int16, uint32, int32, float32 or bool",
            "word_order": "Order of the two registers of a 32-bit value: big = high word first, little = low word first",
            "scale": "Factor for the raw value: 0.1 turns 215 into 21.5 °C, 0.001 Wh into kWh",
            "offset": "Added after scaling (e.g. −273.15 for Kelvin)",
            "interval_s": "Seconds between two reads (at least 1, default 10)",
            "timeout_s": "Give up a read after this many seconds (the connection is opened "
            "again on the next read)",
            "emit": "change = an event only when a value changes (default); every = every "
            "read is an event, also when nothing changed",
            "invalid_after_s": "Outputs invalid when no read worked for this long (0 = keep the "
            "last values, default)",
        },
    },
    "NET_MODBUS_WRITE": {
        "title": "Modbus write",
        "text": "Writes IN to a holding register or coil of a Modbus TCP device (a number is divided by scale first). Writes when IN changes or on a rising edge of TRIG; OK and STATUS (Modbus exception code) show the result.",
        "ports": {
            **_NET_PORTS,
            "IN": "Value to write (number, or bool for a coil)",
            "OK": "The last write worked",
            "STATUS": "Modbus exception code of the last write (0 = none; 2 illegal data "
            "address, 3 illegal data value, 4 device failure)",
            "host": "Host name or IP address of the device or gateway",
            "port": "TCP port (Modbus TCP: 502)",
            "unit": "Unit id (slave id) of the device, often 1; behind a gateway the RS485 "
            "address of the device",
            "table": "holding = holding register (function 6/16, 4xxxx), coil = single bit "
            "(function 5/15, 0xxxx)",
            "address": "Address of the register or coil, counted from 0 (holding 40001 in the "
            "manual = 0)",
            "data_type": "How IN becomes registers: uint16, int16, uint32, int32, float32 or bool",
            "word_order": "Order of the two registers of a 32-bit value: big = high word first "
            '(AB CD), little = low word first (CD AB, "word swap")',
            "scale": "IN is divided by it before writing: 0.1 writes 21.5 as 215",
            "write_multiple": "Always use function 16 (coil: 15), also for one register; some "
            "devices accept only that",
            "timeout_s": "Give up a write after this many seconds",
        },
    },
}
