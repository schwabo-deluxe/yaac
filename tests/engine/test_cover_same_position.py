"""A cover position/tilt write that the cover already shows is not sent (relay click)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.io import (
    COVER_POSITION,
    COVER_TILT,
    OutputGate,
    cover_at_target,
)
from custom_components.yaac.engine.types import PortType, Value


@pytest.mark.parametrize(
    ("service", "value", "state", "attrs", "expected"),
    [
        (COVER_POSITION, 0.4, "closed", {"current_position": 0}, True),
        ("", 0.4, "closed", {"current_position": 0}, True),
        (COVER_POSITION, 0.6, "closed", {"current_position": 0}, False),
        (COVER_POSITION, 0.4, "closed", {"current_position": 5}, False),
        (COVER_POSITION, 0.4, "opening", {"current_position": 0}, False),
        (COVER_POSITION, 0.4, "closing", {"current_position": 0}, False),
        (COVER_POSITION, 0.4, "unavailable", {"current_position": 0}, False),
        (COVER_POSITION, 0.4, "closed", {}, False),
        (COVER_TILT, 49.6, "open", {"current_tilt_position": 50}, True),
        (COVER_TILT, 49.6, "open", {"current_position": 50}, False),
        (COVER_POSITION, 120, "open", {"current_position": 100}, True),
        ("cover.move", 0, "open", {"current_position": 0}, False),
    ],
)
def test_cover_at_target(
    service: str, value: Value, state: str, attrs: dict[str, Any], expected: bool
) -> None:
    assert cover_at_target(service, value, state, attrs) is expected


def _gate(shown: dict[str, Any]) -> tuple[OutputGate, list[Value]]:
    sent: list[Value] = []
    gate = OutputGate(
        FakeClock(),
        lambda v: sent.append(v),
        PortType.REAL,
        at_target=lambda v: cover_at_target(COVER_POSITION, v, shown["state"], shown["attrs"]),
    )
    return gate, sent


def test_same_integer_position_is_counted_as_written_not_sent() -> None:
    shown: dict[str, Any] = {"state": "closed", "attrs": {"current_position": 0}}
    gate, sent = _gate(shown)
    gate.update(0.4)
    assert sent == [] and gate.last == 0.4
    gate.update(0.4)
    assert sent == []
    shown["attrs"] = {"current_position": 5}
    gate.update(0.6)  # a different value is compared with the skipped one and written
    assert sent == [0.6]


def test_other_position_and_moving_cover_are_written() -> None:
    shown: dict[str, Any] = {"state": "closed", "attrs": {"current_position": 5}}
    gate, sent = _gate(shown)
    gate.update(0.4)
    assert sent == [0.4]
    shown["state"], shown["attrs"] = "opening", {"current_position": 0}
    gate.update(0.2)
    assert sent == [0.4, 0.2]


def test_safe_is_always_written() -> None:
    shown: dict[str, Any] = {"state": "closed", "attrs": {"current_position": 0}}
    gate, sent = _gate(shown)
    gate.update(0.4, safe=True)
    assert sent == [0.4]
