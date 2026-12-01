"""Receive queue of message inputs: message channels (REF_IN_TEXT/DATA) and the network
receivers (NET_MQTT_IN, NET_UDP_IN, NET_WEBHOOK). Must not import homeassistant.

The receive mode decides what an input does with messages that arrive at once (in one delivery)
or while it is still busy with the previous one; it lives in the block, so a simulation behaves
like the running plan."""

from __future__ import annotations

import math
from collections import deque
from typing import Any, ClassVar

from ..engine.types import coerce
from .base import Inputs, Outputs
from .inout import _In

#: receive modes of a message input, see ``Receiver``
RECEIVE_MODES = ("latest", "fifo", "pipeline", "first", "last_pending")
#: modes that use the busy time ``gap_s``
GAP_MODES = ("pipeline", "first", "last_pending")
#: largest ``max_queue``
MAX_QUEUE = 1000
#: a receiver this close to the end of its busy time is free (a timer may fire a bit early)
_EPS = 1e-3

RECEIVE_PARAMS: dict[str, Any] = {"mode": "latest", "gap_s": 0.0, "max_queue": 20}
RECEIVE_META: dict[str, dict[str, Any]] = {
    "mode": {"options": list(RECEIVE_MODES), "desc": "what happens with messages at once"},
    "gap_s": {"unit": "s", "min": 0, "desc": "busy time after each message"},
    "max_queue": {"min": 1, "max": MAX_QUEUE, "desc": "most waiting messages"},
}


def check_receive(params: dict[str, Any]) -> list[str]:
    """Errors of ``gap_s`` and ``max_queue``."""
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


class Receiver(_In):
    """Message input. ``mode`` decides what happens with messages that arrive at once (in one
    delivery) or while the receiver is busy (``gap_s`` after a delivered message):

    - ``latest``: the newest message wins, of several at once only the last is delivered.
    - ``fifo``: every message, in arrival order, each in its own computation (wave); waiting
      messages are delivered right after each other (``gap_s`` is not used).
    - ``pipeline``: like fifo, the next message only ``gap_s`` after the previous one.
    - ``first``: the first message is delivered, the others that arrive while busy are dropped.
    - ``last_pending``: while busy only the newest waiting message is kept, delivered when free.

    At most ``max_queue`` messages wait (fifo, pipeline); when full the oldest is dropped and
    counted (``dropped``), shown as block error until the queue is empty again. Every delivered
    message is an event: the blocks wired to the outputs run again also when it equals the one
    before. Waiting messages live only in the block: a plan stop or a switched-off sheet drops
    them.

    Subclasses decide what a message is (``message``), what taking one means (``take``) and the
    outputs (``outputs_now``); by default a message is the value of OUT.
    """

    params: ClassVar[dict[str, Any]] = dict(RECEIVE_PARAMS)
    meta = RECEIVE_META
    events = True
    soft_error = True

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: messages not delivered yet, oldest first
        self.queue: deque[Any] = deque()
        #: clock time from which the receiver takes the next message (busy before)
        self.free_at = -math.inf
        #: messages dropped since the start (``first``/``last_pending``: by design)
        self.dropped = 0
        #: fifo/pipeline: the queue ran full since it was last empty (block error)
        self.overflow = False

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return check_receive(params)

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

    # -- what a message is (subclasses) --------------------------------------
    def message(self, value: Any) -> Any:
        """The queued form of an arriving ``value``; None is no message (in mode ``latest``:
        the value is gone, OUT turns invalid)."""
        return coerce(type(self).outputs["OUT"], value)

    def take(self, msg: Any) -> None:
        """Deliver a message from the queue: it becomes the current one."""
        self.value = msg

    def outputs_now(self) -> Outputs:
        return {"OUT": self.value}

    # -- messages ----------------------------------------------------------
    def accept(self, value: Any) -> None:
        """A message arrives (the runtime runs the block right after, a cycle in cycle mode)."""
        msg = self.message(value)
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
            self.take(self.queue.popleft())
            self.fired = True
            gap = self.gap()
            if gap > 0:
                self.free_at = self._now() + gap
        if self.queue:
            # the next message in a computation of its own, once the receiver is free again
            self.schedule(self.free_at - self._now() if self._busy() else 0.0)
        else:
            self.overflow = False
        return self.outputs_now()

    def error(self) -> str | None:
        if self.overflow:
            return f"queue full (max_queue {self.limit()}): oldest messages dropped"
        return None

    def timer(self) -> float | None:
        """A message waits for the busy time to end (shown online with its delivery time)."""
        return self.gap() if self.queue and self._busy() else None
