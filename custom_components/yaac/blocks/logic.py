from __future__ import annotations

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
MAX_INPUTS = 8
INS = [f"IN{i}" for i in range(1, MAX_INPUTS + 1)]


@register("AND", "logic", "&")
class And(Block):
    pure = True

    inputs = dict.fromkeys(INS, B)
    outputs = {"OUT": B}
    input_defaults = dict.fromkeys(INS, True)
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": all(inp.values())}


@register("OR", "logic", "≥1")
class Or(Block):
    pure = True

    inputs = dict.fromkeys(INS, B)
    outputs = {"OUT": B}
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": any(inp.values())}


@register("NOT", "logic", "1")
class Not(Block):
    pure = True

    inputs = {"IN": B}
    outputs = {"OUT": B}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": not inp["IN"]}


@register("XOR", "logic", "=1")
class Xor(Block):
    pure = True

    inputs = dict.fromkeys(INS, B)
    outputs = {"OUT": B}
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        # Parity: true for an odd number of true inputs (two inputs: exactly one).
        # Every change of any single input flips OUT, e.g. several switches -> one TAPS.
        return {"OUT": sum(bool(v) for v in inp.values()) % 2 == 1}
