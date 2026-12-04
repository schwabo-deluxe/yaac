"""IN_BOOL on a button or event entity (input_button.*, button.*, event.*): each new press is a
short pulse; the plan start, unavailable and back, and other event types are none. FakeClock."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.io import entity_value, is_event_entity
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import PortType, Value

from .test_manager import FakeIO

B, T = PortType.BOOL, PortType.TEXT
BUTTON = "input_button.yaac_test_auto"
EVENT = "event.yaac_test_input_0"
T1, T2, T3 = (f"2026-12-02T10:0{i}:00.000+00:00" for i in (1, 2, 3))


class StateIO(FakeIO):
    """FakeIO with HA states and attributes, read like ha_io (entity_value)."""

    def __init__(self) -> None:
        super().__init__()
        self.attrs: dict[str, dict[str, Any]] = {}

    def read(self, entity_id: str, attribute: str, port_type: PortType, match: str = "") -> Value:
        raw = self.states.get(entity_id)
        if raw is None:
            return None
        return entity_value(
            entity_id, str(raw), self.attrs.get(entity_id, {}), attribute, port_type, match
        )

    def subscribe(
        self, entity_id: str, callback: Callable[[], None], reports: bool = False
    ) -> Callable[[], None]:
        return super().subscribe(entity_id, callback)

    def event(self, entity_id: str, stamp: str, event_type: str = "") -> None:
        self.attrs[entity_id] = {"event_type": event_type} if event_type else {}
        self.set(entity_id, stamp)


@pytest.mark.parametrize(
    ("entity", "state", "attrs", "ptype", "match", "expected"),
    [
        (BUTTON, T1, {}, B, "", False),  # a press is a pulse, never a lasting true
        (BUTTON, "unknown", {}, B, "", False),  # never pressed
        (BUTTON, "unavailable", {}, B, "", None),
        (BUTTON, T1, {}, T, "", T1),
        (BUTTON, "unknown", {}, T, "", ""),
        (BUTTON, "unavailable", {}, T, "", None),
        (EVENT, T1, {"event_type": "double_push"}, T, "double_push", T1),
        (EVENT, T1, {"event_type": "single_push"}, T, "double_push", ""),
        (EVENT, T1, {"event_type": "Double_Push"}, T, " double_push ", T1),
        (EVENT, T1, {"event_type": "single_push"}, B, "double_push", False),
    ],
)
def test_reading_a_button_or_event(
    entity: str, state: str, attrs: dict[str, Any], ptype: PortType, match: str, expected: Value
) -> None:
    assert entity_value(entity, state, attrs, "", ptype, match) == expected


def test_event_domains() -> None:
    assert is_event_entity(BUTTON) and is_event_entity("button.restart") and is_event_entity(EVENT)
    assert not is_event_entity("input_boolean.yaac_test_b1")
    assert not is_event_entity("binary_sensor.input_0")


def run(entity: str, match: str = "", state: str = "unknown") -> tuple[StateIO, FakeClock, Runtime]:
    clock, io = FakeClock(), StateIO()
    io.states[entity] = state
    mgr = Manager(clock, io)
    mgr.start()
    params: dict[str, Any] = {"entity_id": entity}
    if match:
        params["match"] = match
    mgr.save(
        {
            "id": "p",
            "name": "P",
            "blocks": [{"id": "b", "type": "IN_BOOL", "params": params}],
            "wires": [],
        }
    )
    mgr.set_enabled("p", True)
    rt = mgr.get("p").runtime
    assert rt is not None
    return io, clock, rt


def test_button_press_is_a_pulse() -> None:
    io, clock, rt = run(BUTTON, state=T1)  # pressed before the plan started: no press now
    assert rt.get_output("b") is False
    io.event(BUTTON, T2)
    assert rt.get_output("b") is True
    clock.advance(0.5)
    assert rt.get_output("b") is True
    clock.advance(0.6)
    assert rt.get_output("b") is False  # 1 s pulse
    io.event(BUTTON, T3)
    assert rt.get_output("b") is True
    clock.advance(1)
    assert rt.get_output("b") is False


def test_first_press_of_a_new_button() -> None:
    io, clock, rt = run(BUTTON)  # state unknown: never pressed
    assert rt.get_output("b") is False
    io.event(BUTTON, T1)
    assert rt.get_output("b") is True


def test_unavailable_and_back_is_no_press() -> None:
    io, clock, rt = run(BUTTON, state=T1)
    io.event(BUTTON, "unavailable")
    assert rt.get_output("b") is False
    io.event(BUTTON, T1)  # restored with the old time stamp (HA restart)
    assert rt.get_output("b") is False
    io.event(BUTTON, T2)
    assert rt.get_output("b") is True


def test_unavailable_at_start_then_back_is_no_press() -> None:
    io, clock, rt = run(BUTTON, state="unavailable")
    assert rt.get_output("b") is None
    io.event(BUTTON, T1)
    assert not rt.get_output("b")
    io.event(BUTTON, T2)
    assert rt.get_output("b") is True


def test_event_type_match() -> None:
    """match: only events of that event_type (e.g. a Shelly input's double_push)."""
    io, clock, rt = run(EVENT, match="double_push", state=T1)
    io.attrs[EVENT] = {"event_type": "double_push"}
    io.event(EVENT, T2, "single_push")
    assert rt.get_output("b") is False
    clock.advance(5)
    io.event(EVENT, T3, "double_push")
    assert rt.get_output("b") is True
    clock.advance(1)
    assert rt.get_output("b") is False


def test_attribute_index_reads_one_element_of_a_list_attribute() -> None:
    from custom_components.yaac.engine.io import entity_value as ev
    from custom_components.yaac.engine.types import PortType as PT

    attrs = {"hs_color": [12.5, 80.0], "rgb_color": [255, 0, 0]}
    assert ev("light.x", "on", attrs, "hs_color.0", PT.REAL) == 12.5
    assert ev("light.x", "on", attrs, "rgb_color.1", PT.REAL) == 0
    assert ev("light.x", "on", attrs, "hs_color.5", PT.REAL) is None
    assert ev("light.x", "on", attrs, "missing.0", PT.REAL) is None
