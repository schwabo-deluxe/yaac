"""Constants and abstract IN/OUT blocks (HA binding lives in ha_io)."""

from __future__ import annotations

from typing import Any

from ..engine.types import PortType, Value, coerce
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
B = PortType.BOOL


@register("CONST")
class Const(Block):
    outputs = {"OUT": R}
    params = {"value": 0.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": coerce(R, self.p["value"])}


@register("CONST_BOOL")
class ConstBool(Block):
    outputs = {"OUT": B}
    params = {"value": False}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": bool(self.p["value"])}


class _In(Block):
    """External input; the runtime sets ``value`` (None = invalid/unavailable)."""

    handles_invalid = True
    params = {"entity_id": ""}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.value: Value = None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": self.value}


@register("IN_REAL")
class InReal(_In):
    outputs = {"OUT": R}


@register("IN_BOOL")
class InBool(_In):
    outputs = {"OUT": B}


class _Out(Block):
    """External output; the runtime reports changes of IN via ``on_output``."""

    handles_invalid = True
    is_output = True
    params = {"entity_id": ""}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {}


@register("OUT_REAL")
class OutReal(_Out):
    inputs = {"IN": R}


@register("OUT_BOOL")
class OutBool(_Out):
    inputs = {"IN": B}
