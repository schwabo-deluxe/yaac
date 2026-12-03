"""Area connections: named inputs and outputs at the edge of an area (FRAME).

They pass their value straight through; the editor keeps them at the left (input) or right (output)
edge of their area, so an area reads like one block made of blocks.
"""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
B = PortType.BOOL
T = PortType.TEXT
D = PortType.DATA


class _AreaPort(Block):
    """OUT = IN (invalid stays invalid)."""

    pure = True

    params: ClassVar[dict[str, Any]] = {"name": ""}
    meta: ClassVar[dict[str, dict[str, Any]]] = {"name": {"desc": "name of the connection"}}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": inp["IN"]}


@register("AREA_IN_REAL", "note", "▷")
class AreaInReal(_AreaPort):
    inputs = {"IN": R}
    outputs = {"OUT": R}


@register("AREA_IN_BOOL", "note", "▷")
class AreaInBool(_AreaPort):
    inputs = {"IN": B}
    outputs = {"OUT": B}


@register("AREA_IN_TEXT", "note", "▷")
class AreaInText(_AreaPort):
    inputs = {"IN": T}
    outputs = {"OUT": T}


@register("AREA_IN_DATA", "note", "▷")
class AreaInData(_AreaPort):
    inputs = {"IN": D}
    outputs = {"OUT": D}


@register("AREA_OUT_REAL", "note", "▷")
class AreaOutReal(_AreaPort):
    inputs = {"IN": R}
    outputs = {"OUT": R}


@register("AREA_OUT_BOOL", "note", "▷")
class AreaOutBool(_AreaPort):
    inputs = {"IN": B}
    outputs = {"OUT": B}


@register("AREA_OUT_TEXT", "note", "▷")
class AreaOutText(_AreaPort):
    inputs = {"IN": T}
    outputs = {"OUT": T}


@register("AREA_OUT_DATA", "note", "▷")
class AreaOutData(_AreaPort):
    inputs = {"IN": D}
    outputs = {"OUT": D}
