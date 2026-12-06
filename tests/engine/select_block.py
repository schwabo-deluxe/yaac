"""A test-only block that offers one select to Home Assistant (see ``blocks/select_expose``)."""

from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any, ClassVar

from custom_components.yaac.blocks import Block, register, unregister
from custom_components.yaac.blocks.base import Inputs, Outputs
from custom_components.yaac.blocks.select_expose import SelectHost, SelectSpec
from custom_components.yaac.engine.types import PortType

TYPE = "TEST_SELECT"
OPTIONS = ("Home", "Away", "Night")


class SelectDemo(SelectHost, Block):
    """Holds the chosen option; OUT is its index, WHY the option text."""

    inputs: ClassVar[dict[str, PortType]] = {"_select": PortType.DATA}
    hidden_ports: ClassVar[tuple[str, ...]] = ("_select",)
    outputs: ClassVar[dict[str, PortType]] = {"OUT": PortType.REAL, "WHY": PortType.TEXT}
    params: ClassVar[dict[str, Any]] = {"title": "", "expose": True}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.choice = OPTIONS[0]

    @classmethod
    def select_specs(cls, params: dict[str, Any]) -> list[SelectSpec]:
        return [SelectSpec("mode", str(params.get("title") or "Test mode"), OPTIONS, "mdi:home")]

    def select_current(self, key: str) -> str | None:
        return self.choice if key == "mode" else None

    def select_apply(self, key: str, option: str) -> None:
        self.choice = option

    def get_state(self) -> Any:
        return self.choice

    def set_state(self, state: Any) -> None:
        if state in OPTIONS:
            self.choice = state

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": float(OPTIONS.index(self.choice)), "WHY": self.choice}


@contextmanager
def registered() -> Iterator[type[SelectDemo]]:
    """Register the block for a test only (the completeness tests expect texts for every
    registered type)."""
    register(TYPE, "control", "SEL")(SelectDemo)
    try:
        yield SelectDemo
    finally:
        unregister(TYPE)
