"""Page references (Seitenverweise): REF_OUT publishes a value under a global name,
every REF_IN with that name receives it - on another sheet or in another plan.
Routing lives in the manager."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register
from .inout import _In

R = PortType.REAL
B = PortType.BOOL

_META: dict[str, dict[str, Any]] = {
    "name": {"kind": "ref", "desc": "reference name, unique across all plans"}
}


class RefIn(_In):
    """Receives the value of the REF_OUT with the same name (None = no source)."""

    params: ClassVar[dict[str, Any]] = {"name": ""}
    meta = _META


class RefOut(Block):
    """Publishes IN under ``name``; the runtime reports changes via ``on_output``."""

    handles_invalid = True
    is_output = True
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
