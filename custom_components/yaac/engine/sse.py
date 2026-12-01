"""Server-Sent Events (``text/event-stream``) parser for NET_SSE. HA-free.

Follows the WHATWG event stream rules: lines end with CRLF, LF or CR; ``data:`` lines are
joined with line breaks; ``event:`` names the event (default ``message``); ``id:`` sets the
last event id (sent again as ``Last-Event-ID`` on reconnecting); ``retry:`` the reconnect pause
in milliseconds; lines starting with ``:`` are comments (keep-alives); an empty line ends an
event. An event without data is not delivered.
"""

from __future__ import annotations

import codecs
from dataclasses import dataclass

#: longest line or event data kept (a longer one is cut, its event dropped)
MAX_LINE = 1024 * 1024


@dataclass(frozen=True)
class SseEvent:
    event: str
    data: str
    id: str


class SseParser:
    """Feed the stream in chunks (``feed``), get the complete events."""

    def __init__(self, last_id: str = "") -> None:
        #: id of the last event (``Last-Event-ID``), kept across reconnects
        self.last_id = last_id
        #: reconnect pause the server asked for (seconds), None = not given
        self.retry_s: float | None = None
        self._buf = ""
        self._first = True
        self._cr = False  # the last chunk ended with CR (a following LF belongs to it)
        self._data: list[str] = []
        self._event = ""
        self._too_long = False
        self._size = 0
        # an UTF-8 sequence split between two chunks is decoded once complete
        self._decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")

    def reset(self) -> None:
        """A new connection: half-received lines and events are dropped, the id kept."""
        self._buf = ""
        self._first = True
        self._cr = False
        self._data = []
        self._event = ""
        self._too_long = False
        self._size = 0
        self._decoder.reset()

    def feed(self, chunk: bytes | str) -> list[SseEvent]:
        text = chunk if isinstance(chunk, str) else self._decoder.decode(chunk)
        if self._first and text:
            self._first = False
            text = text.removeprefix("﻿")
        if not text:
            return []
        if self._cr and text.startswith("\n"):
            text = text[1:]
        self._cr = text.endswith("\r")
        self._buf += text
        lines = self._buf.replace("\r\n", "\n").replace("\r", "\n").split("\n")
        self._buf = lines.pop()
        if len(self._buf) > MAX_LINE:
            self._buf = ""
            self._too_long = True
        events: list[SseEvent] = []
        for line in lines:
            ev = self._line(line)
            if ev is not None:
                events.append(ev)
        return events

    def _line(self, line: str) -> SseEvent | None:
        if not line:
            return self._dispatch()
        if line.startswith(":"):
            return None
        name, sep, value = line.partition(":")
        if sep and value.startswith(" "):
            value = value[1:]
        if name == "data":
            self._size += len(value) + 1
            if self._size > MAX_LINE:
                self._too_long = True
            else:
                self._data.append(value)
        elif name == "event":
            self._event = value
        elif name == "id":
            if "\x00" not in value:
                self.last_id = value
        elif name == "retry":
            if value.isdigit():
                self.retry_s = int(value) / 1000
        return None

    def _dispatch(self) -> SseEvent | None:
        data, event, too_long = self._data, self._event, self._too_long
        self._data, self._event, self._too_long, self._size = [], "", False, 0
        if not data or too_long:
            return None
        return SseEvent(event or "message", "\n".join(data), self.last_id)
