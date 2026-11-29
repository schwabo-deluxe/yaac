"""Page references (Seitenverweise): REF_OUT publishes a value under a global name,
every REF_IN with that name receives it - on another sheet or in another plan.
TEXT and DATA references are message channels: any number of REF_OUT blocks may share a name,
each new message (a change after the sender started) is delivered. Routing lives in the manager."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType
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


@register("REF_IN_TEXT", "ref", "|>")
class RefInText(RefIn):
    outputs = {"OUT": TX}


@register("REF_IN_DATA", "ref", "|>")
class RefInData(RefIn):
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
