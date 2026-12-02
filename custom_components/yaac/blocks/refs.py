"""Page references (Seitenverweise): REF_OUT publishes a value under a global name,
every REF_IN with that name receives it - on another sheet or in another plan.
TEXT and DATA references are message channels: any number of REF_OUT blocks may share a name,
each new message (a change after the sender started) is delivered. Routing lives in the manager,
the receive mode (what a receiver does with messages that arrive at once or while it is busy) in
the receiver block, so the simulation behaves the same."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register
from .inout import _In
from .receive import RECEIVE_META, RECEIVE_PARAMS, Receiver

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


_CHANNEL_META: dict[str, dict[str, Any]] = {
    "name": {"kind": "ref", "desc": "channel name"},
    **RECEIVE_META,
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
    """``default`` (empty = none) stands in while there is no source or its value is invalid,
    e.g. 0 for an optional offset that must never invalidate a sum."""

    outputs = {"OUT": R}
    params: ClassVar[dict[str, Any]] = {"name": "", "default": None}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **_META,
        "default": {"desc": "value while there is no valid source (empty = invalid)"},
    }

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        d = self.p.get("default")
        if self.value is None and d is not None and d != "":
            try:
                return {"OUT": float(d)}
            except (TypeError, ValueError):
                return {"OUT": None}
        return {"OUT": self.value}


@register("REF_IN_BOOL", "ref", "|>")
class RefInBool(RefIn):
    outputs = {"OUT": B}


@register("REF_OUT_REAL", "ref", "|>")
class RefOutReal(RefOut):
    inputs = {"IN": R}


@register("REF_OUT_BOOL", "ref", "|>")
class RefOutBool(RefOut):
    inputs = {"IN": B}


class RefInChannel(Receiver, RefIn):
    """Message channel receiver: the receive queue of ``Receiver`` (modes latest, fifo,
    pipeline, first, last_pending with ``gap_s`` and ``max_queue``)."""

    params: ClassVar[dict[str, Any]] = {"name": "", **RECEIVE_PARAMS}
    meta = _CHANNEL_META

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
