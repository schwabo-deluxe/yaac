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


#: value types a key of ``UNPACK`` may have (the part after the colon)
UNPACK_TYPES = {t.value: t for t in (PortType.REAL, PortType.BOOL, PortType.INT, PortType.TEXT)}
MAX_OUTPUTS = 16


def unpack_keys(raw: Any) -> list[tuple[str, PortType]]:
    """The ``keys`` param of ``UNPACK`` as ``(key, type)``: ``"pos_a, shade:BOOL"`` (REAL when
    no type). Entries that are not a valid name or type, or repeat a name, are left out."""
    if not isinstance(raw, str):
        return []
    out: list[tuple[str, PortType]] = []
    for part in raw.split(","):
        name, _, kind = part.strip().partition(":")
        name, kind = name.strip(), kind.strip().upper() or "REAL"
        if _KEY.match(name) and kind in UNPACK_TYPES and all(name != k for k, _ in out):
            out.append((name, UNPACK_TYPES[kind]))
    return out[:MAX_OUTPUTS]


@register("UNPACK", "convert", "â€¦}")
class Unpack(Block):
    """Takes a bundle (DATA dict, e.g. from PACK) apart: one output per key of the ``keys``
    param (``name`` or ``name:TYPE``, TYPE = REAL, BOOL, INT or TEXT, default REAL); the output
    has the name of the key. A missing key or a null is an invalid output."""

    pure = True
    handles_invalid = True

    inputs = {"IN": PortType.DATA}
    #: the outputs depend on the ``keys`` param (``output_ports``)
    outputs: ClassVar[dict[str, PortType]] = {}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("IN",)}
    params: ClassVar[dict[str, Any]] = {KEYS: ""}

    @classmethod
    def output_ports(cls, params: dict[str, Any]) -> dict[str, PortType]:
        return dict(unpack_keys(params.get(KEYS, "")))

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        raw = params.get(KEYS, "")
        if not isinstance(raw, str):
            return ["keys: names separated by commas"]
        out: list[str] = []
        seen: list[str] = []
        parts = [p for p in raw.split(",") if p.strip()]
        for part in parts:
            name, _, kind = part.strip().partition(":")
            name, kind = name.strip(), kind.strip().upper() or "REAL"
            if not _KEY.match(name):
                out.append(f"keys: {name!r} is not a name (letters, digits, _)")
            elif name in seen:
                out.append(f"keys: {name!r} twice")
            else:
                seen.append(name)
            if kind not in UNPACK_TYPES:
                out.append(f"keys: type {kind!r} of {name!r}: one of {', '.join(UNPACK_TYPES)}")
        if len(parts) > MAX_OUTPUTS:
            out.append(f"keys: at most {MAX_OUTPUTS}")
        return out

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        data = inp.get("IN")
        result: Outputs = {}
        for key, ptype in self.out_ports.items():
            raw = data.get(key) if isinstance(data, dict) else None
            try:
                result[key] = coerce(ptype, raw)
            except (TypeError, ValueError, OverflowError):
                result[key] = None
        return result
