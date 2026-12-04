"""BLINDS: the wall-switch gestures (4x down = privacy hold, 4x up = auto, now) move the blind
themselves; those moves must not leave a manual position behind (FakeClock, no HA)."""

from __future__ import annotations

from typing import Any

import pytest

from .test_blinds_hold import COOL, Room, room
from .test_builtin_snippets import berlin  # noqa: F401 - fixture

EVE = {**COOL, "elev": -10.0, "dark": True, "presence": True}


def evening(r: Room) -> dict[str, Any]:
    """Evening presence privacy is on (blind down)."""
    r.run(1800)  # warm and sunny: shading
    st = r.run(3600, **EVE)  # the sun is gone, somebody is home
    assert st["privacy"] is True
    return st


def gesture_moves(r: Room, edge: dict[str, Any], before: float, after: float) -> dict[str, Any]:
    """Position changes by hand ``before`` s ahead of the edge and ``after`` s behind it."""
    r.pos = 40.0
    r.step(before, **EVE)
    r.pos = 25.0
    r.step(max(0.0, 3.0 - before), **EVE, **edge)  # the edge
    r.pos = 10.0
    r.step(after / 2, **EVE, **edge)
    r.pos = 30.0
    return r.step(after / 2, **EVE, **edge)


@pytest.mark.parametrize("before", [0.0, 1.0, 3.0])
@pytest.mark.parametrize("after", [2.0, 6.0, 10.0])
def test_privacy_edge_wins_over_the_taps(before: float, after: float, berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    evening(r)
    st = gesture_moves(r, {"privacy": True}, before, after)
    assert st["privacy_hand"] is True and st["privacy"] is True and st["privacy_a"] is True
    assert st["hand"] is False and st["hand_a"] is False
    r.pos = 0.0
    st = r.run(60, privacy=True, **EVE)
    assert st["privacy_hand"] is True and st["hand"] is False and r.pos < 1.0
    r.run(120, privacy=True, **EVE)  # (a move counts as manual 120 s after the last command)
    r.pos = 70.0  # a real manual move later
    st = r.run(60, privacy=True, **EVE)
    assert st["hand"] is True and st["privacy_hand"] is True


@pytest.mark.parametrize("before", [0.0, 3.0])
def test_auto_edge_ignores_the_taps(before: float, berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    evening(r)
    st = gesture_moves(r, {"auto": True}, before, 10.0)
    assert st["hand"] is False and st["hand_a"] is False
    st = r.run(150, auto=True, **EVE)
    assert st["hand"] is False
