"""Device blocks: one block per device instead of several input and output blocks.

``COVER`` reads and writes one ``cover.*`` entity. It never runs itself: when the plan is
expanded (``engine/devices.py``) it becomes ordinary input and output blocks (IN_REAL,
OUT_REAL and the internal ``COVER_STATE``), so writing only on change, the write limits, the
start rule (a start never moves a cover), the dev rule (dev plans only write
``*.yaac_test_*``), the simulation with write-back and the backtest work as for those blocks.
"""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType, coerce
from .base import Block, Inputs, Outputs, register
from .inout import _In

R = PortType.REAL
B = PortType.BOOL
TX = PortType.TEXT


class Device(Block):
    """A block expanded into input and output blocks before the plan runs."""

    handles_invalid = True

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return dict.fromkeys(self.out_ports)


@register("COVER", "io", "▤")
class Cover(Device):
    inputs = {"POS": R, "TILT": R, "SAFE": B}
    outputs = {"STATE": TX, "POS": R, "TILT": R, "AVAILABLE": B}
    params: ClassVar[dict[str, Any]] = {
        "entity_id": "",
        "deadband": 0.0,
        "min_interval_s": 0.0,
        "repeat_s": 0.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "entity_id": {"kind": "entity", "domains": ["cover"], "desc": "cover entity"},
    }


@register("COVER_STATE", "io", "▤")
class CoverState(_In):
    """Internal reader of a ``COVER``: OUT = the state text (open, closed, opening, closing),
    AVAILABLE = the entity has a state (not unavailable/unknown)."""

    internal = True
    outputs = {"OUT": TX, "AVAILABLE": B}

    def accept(self, value: Any) -> None:
        self.value = None if value is None else coerce(TX, value)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": self.value, "AVAILABLE": self.value is not None}
