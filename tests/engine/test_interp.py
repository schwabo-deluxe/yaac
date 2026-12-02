"""INTERP characteristic curve: up to 20 points, hold or extrapolate outside."""

from __future__ import annotations

import pytest

from custom_components.yaac.blocks.math_adv import MAX_POINTS, interpolate, parse_points
from custom_components.yaac.engine.graph import Plan, validate

from .helpers import Rig, calc, plan

# 20 points of y = x² for x = 0..19: every segment has its own slope
SQUARES = "; ".join(f"{x}:{x * x}" for x in range(20))


def _bad(points: str, **extra: str) -> list[str]:
    p = Plan.from_dict(
        {
            "id": "p",
            "blocks": [{"id": "k", "type": "INTERP", "params": {"POINTS": points, **extra}}],
        }
    )
    return validate(p)


def test_twenty_points_follow_every_segment() -> None:
    assert len(parse_points(SQUARES)) == MAX_POINTS == 20
    rig = Rig(plan([("i", "IN_REAL"), ("k", "INTERP", {"POINTS": SQUARES})], ["i.OUT>k.IN"]))
    for x, expected in [(0, 0), (0.5, 0.5), (7.5, 56.5), (18.25, 18 * 18 + 0.25 * 37), (19, 361)]:
        rig.set(i=x)
        rig.clock.advance(1)
        assert rig.out("k") == pytest.approx(expected)


def test_more_than_twenty_points_rejected() -> None:
    text = SQUARES + "; 20:400"
    with pytest.raises(ValueError, match="at most 20 points"):
        parse_points(text)
    assert any("at most 20 points" in e for e in _bad(text))
    assert not _bad(SQUARES)


@pytest.mark.parametrize(
    ("text", "message"),
    [("5:1", "at least 2"), ("0:1; 1", "missing ':'"), ("0:1; a:2", "not a number"),
     ("0:1; 1:nan", "finite"), ("0:1; 0:2", "increase")],
)  # fmt: skip
def test_bad_points(text: str, message: str) -> None:
    assert any(message in e for e in _bad(text))


def test_outside_hold_is_the_default() -> None:
    assert calc("INTERP", {"IN": -20}) == 55.0
    assert calc("INTERP", {"IN": 30}) == 25.0


def test_outside_extrapolate_continues_the_end_segments() -> None:
    pts = "0:0; 10:10; 20:0"
    assert calc("INTERP", {"POINTS": pts, "OUTSIDE": "extrapolate", "IN": -5}) == -5.0
    assert calc("INTERP", {"POINTS": pts, "OUTSIDE": "extrapolate", "IN": 25}) == -5.0
    assert calc("INTERP", {"POINTS": pts, "OUTSIDE": "extrapolate", "IN": 15}) == 5.0
    assert calc("INTERP", {"POINTS": pts, "OUTSIDE": "hold", "IN": 25}) == 0.0
    assert any("OUTSIDE" in e for e in _bad(pts, OUTSIDE="mirror"))


def test_param_change_at_runtime_is_picked_up() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("k", "INTERP", {"POINTS": "0:0; 10:10"})], ["i.OUT>k.IN"]))
    rig.set(i=5)
    rig.clock.advance(1)
    assert rig.out("k") == 5.0
    rig.rt.set_params("k", {"POINTS": "0:0; 10:20"})
    rig.clock.advance(1)
    assert rig.out("k") == 10.0


def test_interpolate_helper() -> None:
    pts = [(0.0, 1.0), (2.0, 3.0)]
    assert interpolate(pts, 1.0) == 2.0
    assert interpolate(pts, 4.0) == 3.0
    assert interpolate(pts, 4.0, extrapolate=True) == 5.0
    assert interpolate(pts, -1.0, extrapolate=True) == 0.0
