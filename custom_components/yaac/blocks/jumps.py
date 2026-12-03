"""Jump marks (Sprungmarken): a named wire inside one plan.

JUMP_OUT takes a value under a name, every JUMP_IN of the same plan with that name delivers it.
Unlike page references they are resolved when the plan is expanded (``engine/jumps.py``): the
wire that feeds the JUMP_OUT also feeds each of its JUMP_IN blocks (hidden input ``IN``), so a
jump mark behaves exactly like a wire - same computation, held TEXT/DATA values, loop check,
simulation and backtest without routing. Names are unique per plan.
"""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
B = PortType.BOOL
TX = PortType.TEXT
D = PortType.DATA

_META: dict[str, dict[str, Any]] = {
    "name": {"kind": "jump", "desc": "jump mark name, unique in the plan"}
}


class JumpOut(Block):
    """Source of a jump mark: its input wire is copied to every JUMP_IN of the same name."""

    handles_invalid = True
    params: ClassVar[dict[str, Any]] = {"name": ""}
    meta = _META

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {}


class JumpIn(Block):
    """Target of a jump mark: OUT = IN, IN is wired when the plan is expanded."""

    pure = True
    handles_invalid = True
    params: ClassVar[dict[str, Any]] = {"name": ""}
    meta = _META
    #: the editor does not show IN: it is fed by the JUMP_OUT of the same name
    hidden_ports = ("IN",)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": inp.get("IN")}


@register("JUMP_OUT_REAL", "jump", "⚑")
class JumpOutReal(JumpOut):
    inputs = {"IN": R}


@register("JUMP_OUT_BOOL", "jump", "⚑")
class JumpOutBool(JumpOut):
    inputs = {"IN": B}


@register("JUMP_OUT_TEXT", "jump", "⚑")
class JumpOutText(JumpOut):
    inputs = {"IN": TX}


@register("JUMP_OUT_DATA", "jump", "⚑")
class JumpOutData(JumpOut):
    inputs = {"IN": D}


@register("JUMP_IN_REAL", "jump", "⚑")
class JumpInReal(JumpIn):
    inputs = {"IN": R}
    outputs = {"OUT": R}


@register("JUMP_IN_BOOL", "jump", "⚑")
class JumpInBool(JumpIn):
    inputs = {"IN": B}
    outputs = {"OUT": B}


@register("JUMP_IN_TEXT", "jump", "⚑")
class JumpInText(JumpIn):
    inputs = {"IN": TX}
    outputs = {"OUT": TX}


@register("JUMP_IN_DATA", "jump", "⚑")
class JumpInData(JumpIn):
    inputs = {"IN": D}
    outputs = {"OUT": D}
