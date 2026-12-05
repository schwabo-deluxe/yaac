"""Shared pieces of the energy blocks. Must not import homeassistant.

``CfgBlock``: a block that reads settings of one kind (``cfg_schemas``) from its last input
``CFG`` (a Settings block). Every field of the kind is also a param of the block with the
default ``None`` (= not set here); the effective settings are own param > ``CFG`` > default.
"""

from __future__ import annotations

import math
from typing import Any, ClassVar

from . import cfg_schemas
from .base import Block, Inputs

#: name of the settings input (always the last input of a CfgBlock)
CFG_PORT = "CFG"


def cfg_params(kind: str) -> dict[str, Any]:
    """The settings of ``kind`` as params of a consumer block (all ``None`` = not set here)."""
    return dict.fromkeys(cfg_schemas.SCHEMAS[kind].fields)


def cfg_meta(kind: str) -> dict[str, dict[str, Any]]:
    """Catalog metadata of the settings params (group, unit, range; ``kind: bool`` for on/off)."""
    out: dict[str, dict[str, Any]] = {}
    for k, f in cfg_schemas.SCHEMAS[kind].fields.items():
        meta = cfg_schemas.field_meta(f)
        if isinstance(f.default, bool):
            meta["kind"] = "bool"
        out[k] = meta
    return out


def num(inp: Inputs, port: str, default: float | None = None) -> float | None:
    """A finite number from input ``port``, else ``default``."""
    v = inp.get(port)
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return default
    return float(v)


#: ``invalid_inputs`` setting: how an invalid (unavailable / unknown) wired LIMIT, EXT_LOCK or EN
#: counts
INVALID_INPUTS = ("safe", "ignore")


def is_safe(c: dict[str, Any]) -> bool:
    """True with ``invalid_inputs`` = safe (the default): an invalid wired LIMIT / EXT_LOCK
    counts as active and an invalid EN as off, so a lost grid-operator or enable signal never
    frees a load."""
    return bool(c.get("invalid_inputs", "safe") != "ignore")


def limit_state(inp: Inputs, c: dict[str, Any], port: str = "LIMIT") -> tuple[bool, bool]:
    """(limited, invalid) of a LIMIT / EXT_LOCK input: invalid (None; an unwired input holds its
    constant) counts as limited unless ``invalid_inputs`` is ``ignore``."""
    v = inp.get(port)
    if v is None:
        return is_safe(c), True
    return bool(v), False


def enabled_state(inp: Inputs, c: dict[str, Any], port: str = "EN") -> tuple[bool, bool]:
    """(enabled, invalid) of an EN input: invalid counts as off unless ``invalid_inputs`` is
    ``ignore`` (then as on)."""
    v = inp.get(port)
    if v is None:
        return not is_safe(c), True
    return bool(v), False


def round_to(v: float, step: float) -> float:
    """``v`` rounded to a multiple of ``step`` (no rounding for ``step <= 0``), without ``-0.0``."""
    if step > 0:
        v = round(v / step) * step
        # keep the decimals of the step (10.0 -> 10, 0.1 -> one decimal)
        v = round(v, max(0, -math.floor(math.log10(step)) + 1))
    return v + 0.0


class CfgCache:
    """``cfg_schemas.resolve(kind, value, {})`` for a block without own settings params (the
    simulators), cached while the wired ``CFG`` value stays equal: they execute every step."""

    __slots__ = ("_src", "_val", "kind")

    def __init__(self, kind: str) -> None:
        self.kind = kind
        self._src: Any = None
        self._val: dict[str, Any] | None = None

    def changed(self, src: Any) -> bool:
        """True when ``src`` differs from the value of the last ``get``."""
        return self._val is None or src != self._src

    def get(self, src: Any) -> dict[str, Any]:
        """The effective settings (read-only: shared between executions)."""
        if self._val is None or src != self._src:
            self._val = cfg_schemas.resolve(self.kind, src, {})
            self._src = src
        return self._val


class CfgBlock(Block):
    """Base of a block with a ``CFG`` input: settings of ``cfg_kind``, own param > CFG > default."""

    cfg_kind: ClassVar[str] = ""
    handles_invalid = True

    def __init_subclass__(cls, **kwargs: Any) -> None:
        super().__init_subclass__(**kwargs)
        if cls.cfg_kind:
            cls.cfg_inputs = {**cls.cfg_inputs, CFG_PORT: cls.cfg_kind}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self._cfg_src: Any = None
        self._cfg: dict[str, Any] | None = None

    def update_params(self, params: dict[str, Any]) -> None:
        super().update_params(params)
        self._cfg = None

    def cfg(self, inp: Inputs) -> dict[str, Any]:
        """Effective settings (cached while the ``CFG`` value and the params stay the same)."""
        src = inp.get(CFG_PORT)
        if self._cfg is None or src != self._cfg_src:
            self._cfg = cfg_schemas.resolve(self.cfg_kind, src, self.p)
            self._cfg_src = src
        return self._cfg

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        schema = cfg_schemas.SCHEMAS[cls.cfg_kind]
        return [
            msg
            for k in schema.fields
            if params.get(k) is not None and (msg := cfg_schemas.check(schema, k, params[k]))
        ]

    @classmethod
    def catalog(cls) -> dict[str, Any]:
        """Adds ``cfg`` (the kind); the settings params are described by the kind's field texts."""
        from .descriptions import cfg_texts

        entry = {**super().catalog(), "cfg": cls.cfg_kind}
        entry["port_desc"] = {**cfg_texts(cls.cfg_kind, "en")["fields"], **entry["port_desc"]}
        for lang, texts in entry["i18n"].items():
            texts["port_desc"] = {**cfg_texts(cls.cfg_kind, lang)["fields"], **texts["port_desc"]}
        return entry
