"""Block base class and registry. Must not import homeassistant."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any, ClassVar

from ..engine.types import PortType, Value

Inputs = dict[str, Value]
Outputs = dict[str, Value]

REGISTRY: dict[str, type[Block]] = {}


class Block:
    """Subclass, set ports/params, implement ``execute``.

    ``params`` holds non-port parameters with defaults. Unwired inputs take
    ``params[<port>]`` from the plan, else ``input_defaults``, else the type default.
    With ``handles_invalid`` False, any invalid (None) input makes all outputs invalid.
    """

    type_name: ClassVar[str] = ""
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
        return {
            "type": cls.type_name,
            "inputs": {k: v.value for k, v in cls.inputs.items()},
            "outputs": {k: v.value for k, v in cls.outputs.items()},
            "params": dict(cls.params),
            "input_defaults": dict(cls.input_defaults),
        }


def register(name: str) -> Callable[[type[Block]], type[Block]]:
    def deco(cls: type[Block]) -> type[Block]:
        if name in REGISTRY:
            raise ValueError(f"block type {name!r} already registered")
        cls.type_name = name
        REGISTRY[name] = cls
        return cls

    return deco


def get_block_class(name: str) -> type[Block] | None:
    return REGISTRY.get(name)


def catalog() -> list[dict[str, Any]]:
    return [cls.catalog() for _, cls in sorted(REGISTRY.items())]
