"""Page references (Seitenverweise): REF_OUT publishes a value under a global name,
every REF_IN with that name receives it - on another sheet or in another plan.
TEXT and DATA references are message channels: any number of REF_OUT blocks may share a name,
each new message (a change after the sender started) is delivered. Routing lives in the manager,
the receive mode (what a receiver does with messages that arrive at once or while it is busy) in
the receiver block, so the simulation behaves the same."""

from __future__ import annotations

import math
from collections import deque
from typing import Any, ClassVar

from ..engine.types import PortType, Value, coerce
from .base import Block, Inputs, Outputs, register
from .inout import _In

R = PortType.REAL
B = PortType.BOOL
TX = PortType.TEXT
D = PortType.DATA

_META: dict[str, dict[str, Any]] = {
    "name": {"kind": "ref", "desc": "reference name, unique across all plans"}
}


class RefIn(_In):
    """Receives the value of the REF_OUT with the same name (None = no source)."""

    params: ClassVar[dict[str, Any]] = {"name": ""}
    meta = _META


#: receive modes of a channel receiver (REF_IN_TEXT/DATA), see ``RefInChannel``
RECEIVE_MODES = ("latest", "fifo", "pipeline", "first", "last_pending")
#: modes that use the busy time ``gap_s``
GAP_MODES = ("pipeline", "first", "last_pending")
#: largest ``max_queue``
MAX_QUEUE = 1000
#: a receiver this close to the end of its busy time is free (a timer may fire a bit early)
_EPS = 1e-3

_CHANNEL_META: dict[str, dict[str, Any]] = {
    "name": {"kind": "ref", "desc": "channel name"},
    "mode": {"options": list(RECEIVE_MODES), "desc": "what happens with messages at once"},
    "gap_s": {"unit": "s", "min": 0, "desc": "busy time after each message"},
    "max_queue": {"min": 1, "max": MAX_QUEUE, "desc": "most waiting messages"},
}


class RefOut(Block):
    """Publishes IN under ``name``; the runtime reports changes via ``on_output``."""

    handles_invalid = True
    is_output = True
    #: message channel: the name may be shared by several senders, only changes are sent
    channel: ClassVar[bool] = False
    params: ClassVar[dict[str, Any]] = {"name": ""}
    meta = _META

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {}


@register("REF_IN_REAL", "ref", "|>")
class RefInReal(RefIn):
    outputs = {"OUT": R}


@register("REF_IN_BOOL", "ref", "|>")
class RefInBool(RefIn):
    outputs = {"OUT": B}


@register("REF_OUT_REAL", "ref", "|>")
class RefOutReal(RefOut):
    inputs = {"IN": R}


@register("REF_OUT_BOOL", "ref", "|>")
class RefOutBool(RefOut):
    inputs = {"IN": B}


class RefInChannel(RefIn):
    """Message channel receiver. ``mode`` decides what happens with messages that arrive at once
    (in one delivery) or while the receiver is busy (``gap_s`` after a delivered message):

    - ``latest``: the newest message wins, of several at once only the last is delivered.
    - ``fifo``: every message, in arrival order, each in its own computation (wave); waiting
      messages are delivered right after each other (``gap_s`` is not used).
    - ``pipeline``: like fifo, the next message only ``gap_s`` after the previous one.
    - ``first``: the first message is delivered, the others that arrive while busy are dropped.
    - ``last_pending``: while busy only the newest waiting message is kept, delivered when free.

    At most ``max_queue`` messages wait (fifo, pipeline); when full the oldest is dropped and
    counted (``dropped``), shown as block error until the queue is empty again. Every delivered
    message is an event: the blocks wired to OUT run again also when it equals the one before.
    Waiting messages live only in the block: a plan stop or a switched-off sheet drops them.
    """

    params: ClassVar[dict[str, Any]] = {
        "name": "",
        "mode": "latest",
        "gap_s": 0.0,
        "max_queue": 20,
    }
    meta = _CHANNEL_META
    events = True
    soft_error = True

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: messages not delivered yet, oldest first
        self.queue: deque[Value] = deque()
        #: clock time from which the receiver takes the next message (busy before)
        self.free_at = -math.inf
        #: messages dropped since the start (``first``/``last_pending``: by design)
        self.dropped = 0
        #: fifo/pipeline: the queue ran full since it was last empty (block error)
        self.overflow = False

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        errors: list[str] = []
        gap = params.get("gap_s")
        if gap not in (None, "") and (
            isinstance(gap, bool)
            or not isinstance(gap, int | float)
            or not math.isfinite(gap)
            or gap < 0
        ):
            errors.append("gap_s must be a number >= 0")
        size = params.get("max_queue")
        if size not in (None, "") and (
            isinstance(size, bool)
            or not isinstance(size, int | float)
            or not math.isfinite(size)
            or size != int(size)
            or not 1 <= size <= MAX_QUEUE
        ):
            errors.append(f"max_queue must be a whole number 1..{MAX_QUEUE}")
        return errors

    # -- params ------------------------------------------------------------
    def mode(self) -> str:
        mode = str(self.p.get("mode") or "latest")
        return mode if mode in RECEIVE_MODES else "latest"

    def gap(self) -> float:
        """Busy time after a delivered message (0 for latest and fifo)."""
        if self.mode() not in GAP_MODES:
            return 0.0
        try:
            return max(float(self.p.get("gap_s") or 0), 0.0)
        except (TypeError, ValueError):
            return 0.0

    def limit(self) -> int:
        try:
            return min(max(int(self.p.get("max_queue") or 20), 1), MAX_QUEUE)
        except (TypeError, ValueError, OverflowError):
            return 20

    def takes_every(self) -> bool:
        """Every message is handed over, also one that a newer message already follows."""
        return self.mode() != "latest"

    def _now(self) -> float:
        return float(self.clock.now()) if self.clock is not None else 0.0

    def _busy(self) -> bool:
        return self._now() < self.free_at - _EPS

    # -- messages ----------------------------------------------------------
    def accept(self, value: Any) -> None:
        """A message arrives (the runtime runs the block right after, a cycle in cycle mode)."""
        msg = coerce(type(self).outputs["OUT"], value)
        mode = self.mode()
        if mode == "latest":
            if self.queue:
                self.dropped += 1
            self.queue.clear()
            self.queue.append(msg)
            return
        if msg is None:
            return  # a channel has no "gone" message
        if mode == "first":
            if self.queue or self._busy():
                self.dropped += 1
            else:
                self.queue.append(msg)
        elif mode == "last_pending":
            # a free receiver takes the first message, after it only the newest one waits
            keep = 0 if self._busy() else 1
            while len(self.queue) > keep:
                self.queue.pop()
                self.dropped += 1
            self.queue.append(msg)
        else:  # fifo, pipeline
            self.queue.append(msg)
            while len(self.queue) > self.limit():
                self.queue.popleft()
                self.dropped += 1
                self.overflow = True

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        self.fired = False
        if self.queue and not self._busy():
            self.value = self.queue.popleft()
            self.fired = True
            gap = self.gap()
            if gap > 0:
                self.free_at = self._now() + gap
        if self.queue:
            # the next message in a computation of its own, once the receiver is free again
            self.schedule(self.free_at - self._now() if self._busy() else 0.0)
        else:
            self.overflow = False
        return {"OUT": self.value}

    def error(self) -> str | None:
        if self.overflow:
            return f"queue full (max_queue {self.limit()}): oldest messages dropped"
        return None

    def timer(self) -> float | None:
        """A message waits for the busy time to end (shown online with its delivery time)."""
        return self.gap() if self.queue and self._busy() else None

    def wake_trigger(self) -> str | None:
        return f"ref:{self.p.get('name', '')}"


@register("REF_IN_TEXT", "ref", "|>")
class RefInText(RefInChannel):
    outputs = {"OUT": TX}


@register("REF_IN_DATA", "ref", "|>")
class RefInData(RefInChannel):
    outputs = {"OUT": D}


@register("REF_OUT_TEXT", "ref", "|>")
class RefOutText(RefOut):
    inputs = {"IN": TX}
    channel = True


@register("REF_OUT_DATA", "ref", "|>")
class RefOutData(RefOut):
    inputs = {"IN": D}
    channel = True


def is_channel(cls: type) -> bool:
    """TEXT/DATA references: several senders per name, messages instead of a value."""
    if issubclass(cls, RefOut):
        return cls.channel
    return issubclass(cls, RefIn) and cls.outputs["OUT"] in (TX, D)
