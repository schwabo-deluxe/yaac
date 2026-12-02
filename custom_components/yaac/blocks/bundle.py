"""Bundle block ``PACK``: several values as one DATA dict, so one wire carries them (e.g. the
room sensors of the blind template). Must not import homeassistant."""

from __future__ import annotations

import re
from typing import Any, ClassVar

from ..engine.types import PortType, coerce
from .base import Block, Inputs, Outputs, register

MAX_INPUTS = 16
INS = [f"IN{i}" for i in range(1, MAX_INPUTS + 1)]
KEYS = "keys"
_KEY = re.compile(r"^[A-Za-z_][A-Za-z0-9_]{0,39}$")


def key_list(raw: Any) -> list[str]:
    """The names of the ``keys`` param (comma separated text), in input order."""
    if not isinstance(raw, str):
        return []
    return [k.strip() for k in raw.split(",")]


def keys_of(raw: Any, n: int) -> list[str]:
    """Key of each of the first ``n`` inputs: its name from ``keys``, else the port name."""
    names = key_list(raw)
    out: list[str] = []
    for i in range(n):
        k = names[i] if i < len(names) else ""
        out.append(k if _KEY.match(k) and k not in out else INS[i])
    return out


@register("PACK", "convert", "{…}")
class Pack(Block):
    """Bundles its inputs into one DATA dict {key: value} (keys from the ``keys`` param)."""

    pure = True
    handles_invalid = True  # an invalid input is a key with null

    inputs = dict.fromkeys(INS, PortType.REAL)
    outputs = {"OUT": PortType.DATA}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("OUT",)}
    variadic = (1, MAX_INPUTS)
    params: ClassVar[dict[str, Any]] = {KEYS: ""}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        raw = params.get(KEYS, "")
        if not isinstance(raw, str):
            return ["keys: names separated by commas"]
        names = [k for k in key_list(raw) if k]
        bad = [k for k in names if not _KEY.match(k)]
        out = [f"keys: {k!r} is not a name (letters, digits, _)" for k in bad]
        dup = sorted({k for k in names if names.count(k) > 1})
        out += [f"keys: {k!r} twice" for k in dup]
        return out

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        names = keys_of(self.p.get(KEYS), len(self.in_ports))
        return {
            "OUT": coerce(
                PortType.DATA, {k: inp.get(p) for k, p in zip(names, self.in_ports, strict=True)}
            )
        }
