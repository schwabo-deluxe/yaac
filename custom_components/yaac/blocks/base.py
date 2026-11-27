"""Block base class and registry. Must not import homeassistant."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any, ClassVar

from ..engine.types import PortType, Value
from .descriptions import describe

Inputs = dict[str, Value]
Outputs = dict[str, Value]

REGISTRY: dict[str, type[Block]] = {}

CATEGORY_COLORS: dict[str, str] = {
    "io": "#4caf50",
    "logic": "#2196f3",
    "compare": "#00bcd4",
    "math": "#ff9800",
    "select": "#9c27b0",
    "convert": "#607d8b",
    "timer": "#e91e63",
    "analog": "#795548",
    "control": "#f44336",
}

# Metadata shared by ports/params of the same name; ``Block.meta`` overrides per class.
COMMON_META: dict[str, dict[str, Any]] = {
    "PT": {"unit": "s", "min": 0, "desc": "time"},
    "TI": {"unit": "s", "min": 0, "desc": "integral time, 0 = off"},
    "TD": {"unit": "s", "min": 0, "desc": "derivative time"},
    "T": {"unit": "s", "min": 0, "desc": "time constant"},
    "RATE_UP": {"unit": "1/s", "min": 0, "desc": "max rise per second, 0 = jump"},
    "RATE_DOWN": {"unit": "1/s", "min": 0, "desc": "max fall per second, 0 = jump"},
    "cycle_s": {"unit": "s", "min": 0.01, "desc": "sample interval"},
    "step_s": {"unit": "s", "min": 0.01, "desc": "update interval while moving"},
    "entity_id": {"kind": "entity", "desc": "Home Assistant entity"},
    "attribute": {"desc": "read this attribute instead of the state"},
    "service": {"desc": "domain.service override, empty = by domain"},
    "deadband": {"min": 0, "desc": "write only if the change exceeds this"},
    "min_interval_s": {"unit": "s", "min": 0, "desc": "minimum time between writes"},
    "fallback": {"desc": "written when the value turns invalid, empty = hold"},
}


class Block:
    """Subclass, set ports/params, implement ``execute``.

    ``params`` holds non-port parameters with defaults. Unwired inputs take
    ``params[<port>]`` from the plan, else ``input_defaults``, else the type default.
    With ``handles_invalid`` False, any invalid (None) input makes all outputs invalid.
    """

    type_name: ClassVar[str] = ""
    category: ClassVar[str] = ""
    symbol: ClassVar[str] = ""
    meta: ClassVar[dict[str, dict[str, Any]]] = {}
    inputs: ClassVar[dict[str, PortType]] = {}
    outputs: ClassVar[dict[str, PortType]] = {}
    params: ClassVar[dict[str, Any]] = {}
    input_defaults: ClassVar[dict[str, Value]] = {}
    handles_invalid: ClassVar[bool] = False
    is_output: ClassVar[bool] = False

    def __init__(
        self,
        block_id: str,
        params: dict[str, Any] | None = None,
        scheduler: Callable[[float], None] | None = None,
    ) -> None:
        self.id = block_id
        self.p: dict[str, Any] = {**self.params, **(params or {})}
        self._scheduler = scheduler

    def schedule(self, seconds: float) -> None:
        """Wake this block (re-execute) after ``seconds``; replaces a pending wake-up."""
        if self._scheduler is not None:
            self._scheduler(seconds)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        raise NotImplementedError

    @classmethod
    def catalog(cls) -> dict[str, Any]:
        names = [*cls.inputs, *cls.outputs, *cls.params]
        meta = {n: {**COMMON_META.get(n, {}), **cls.meta.get(n, {})} for n in names}
        title, text, port_desc = describe(cls.type_name, names)
        return {
            "type": cls.type_name,
            "category": cls.category,
            "symbol": cls.symbol or cls.type_name,
            "color": CATEGORY_COLORS.get(cls.category, "#9e9e9e"),
            "doc": (cls.__doc__ or "").strip().split("\n")[0],
            "title": title,
            "desc": text,
            "port_desc": port_desc,
            "inputs": {k: v.value for k, v in cls.inputs.items()},
            "outputs": {k: v.value for k, v in cls.outputs.items()},
            "params": dict(cls.params),
            "input_defaults": dict(cls.input_defaults),
            "meta": {k: v for k, v in meta.items() if v},
        }


def register(
    name: str, category: str = "", symbol: str = ""
) -> Callable[[type[Block]], type[Block]]:
    def deco(cls: type[Block]) -> type[Block]:
        if name in REGISTRY:
            raise ValueError(f"block type {name!r} already registered")
        cls.type_name = name
        cls.category = category
        cls.symbol = symbol
        REGISTRY[name] = cls
        return cls

    return deco


def get_block_class(name: str) -> type[Block] | None:
    return REGISTRY.get(name)


def catalog() -> list[dict[str, Any]]:
    return [cls.catalog() for _, cls in sorted(REGISTRY.items())]
