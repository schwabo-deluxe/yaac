"""Pure light core: scenes, tap cycle, circuit data, constant light, night programme, parameters."""

from __future__ import annotations

from datetime import date
from typing import Any

import pytest

from custom_components.yaac.blocks import light_core as core
from custom_components.yaac.blocks.light import LightCtrl
from custom_components.yaac.engine import calendar as cal

SCENES = core.parse_scenes(
    [
        {"id": 1, "name": "Bright", "l": [{"bri": 80, "ct": 3000}]},
        {"id": 2, "name": "Night", "l": [{"bri": 5}]},
        {"id": 3, "name": "Colour", "l": [{"bri": 40, "rgb": [255, 0, 0]}]},
        {"id": 98, "name": "Wake", "l": [{"bri": 60}]},
    ]
)


@pytest.mark.parametrize(
    ("cur", "nxt"),
    [(0, 1), (1, 2), (2, 3), (3, 0), (-1, 1), (99, 1), (98, 1), (42, 1)],
)
def test_tap_cycle(cur: int, nxt: int) -> None:
    assert core.next_tap(SCENES, cur) == nxt


def test_tap_cycle_without_scenes_is_off() -> None:
    assert core.next_tap({core.SCENE_ALL: [{"bri": 100}]}, 0) == 0


def test_scene_all_default_and_override() -> None:
    assert SCENES[99][0]["bri"] == 100
    own = core.parse_scenes([{"id": 99, "name": "x", "l": [{"bri": 70}]}])
    assert own[99] == [{"bri": 70}]


@pytest.mark.parametrize(
    ("level", "fade", "cap", "bri", "expect"),
    [
        (
            {"bri": 80, "ct": 3000},
            1.0,
            100,
            None,
            {"brightness_pct": 80, "color_temp_kelvin": 3000, "transition": 1},
        ),
        (
            {"bri": 40, "rgb": [255, 0, 0]},
            0.0,
            100,
            None,
            {"brightness_pct": 40, "rgb_color": [255, 0, 0]},
        ),
        ({"bri": 0, "ct": 3000}, 0.0, 100, None, {"brightness_pct": 0}),
        (None, 2.5, 100, None, {"brightness_pct": 0, "transition": 2.5}),
        ({"bri": 80, "ct": 3000}, 0.0, 20, None, {"brightness_pct": 20, "color_temp_kelvin": 3000}),
        ({"bri": 80}, 0.0, 100, 33.4, {"brightness_pct": 33}),
        ({"bri": 80}, 0.0, 100, 150, {"brightness_pct": 100}),
    ],
)
def test_circuit_data(
    level: Any, fade: float, cap: float, bri: Any, expect: dict[str, Any]
) -> None:
    assert core.circuit_data(level, fade, cap, bri) == expect


def test_constant_light_is_bumpless_and_limited() -> None:
    pi = core.ConstLight()
    pi.start(50.0, 0.0)
    # at the target nothing changes
    assert pi.step(10.0, 300.0, 300.0, 0.05, 120.0, 5.0) == 50.0
    # too dark: brightness rises, stays at most 100
    first = pi.step(20.0, 200.0, 300.0, 0.05, 120.0, 5.0)
    assert first > 50.0
    for i in range(200):
        pi.step(30.0 + 10 * i, 0.0, 300.0, 0.05, 120.0, 5.0)
    assert pi.bri == 100.0
    # too bright: falls to the lowest value
    for i in range(400):
        pi.step(3000.0 + 10 * i, 2000.0, 300.0, 0.05, 120.0, 5.0)
    assert pi.bri == 5.0


def test_program_value_and_next_switch() -> None:
    pts = cal.parse_program("22:00=1; 06:00=0")
    day = date(2026, 12, 7)
    assert core.program_value(pts, cal.at(day, (23, 0)))[0] is True
    assert core.program_value(pts, cal.at(day, (12, 0)))[0] is False
    on, nxt = core.program_value(pts, cal.at(day, (12, 0)))
    assert nxt == cal.at(day, (22, 0)) and on is False


@pytest.mark.parametrize(
    ("params", "ok"),
    [
        ({}, True),
        ({"circuits": 0}, False),
        ({"circuits": 5}, False),
        ({"scenes": []}, False),
        ({"scenes": [{"id": 1, "l": [{"bri": 120}]}]}, False),
        ({"scenes": [{"id": 1, "l": [{"bri": 5, "ct": 3000, "rgb": [1, 2, 3]}]}]}, False),
        ({"scenes": [{"id": 1, "l": [{"bri": 5}]}, {"id": 1, "l": []}]}, False),
        ({"scenes": [{"id": 1, "l": [{}, {}]}]}, False),
        ({"auto_scene": {"present": 7}}, False),
        ({"night": "x"}, False),
        ({"night": "program", "night_program": "nonsense"}, False),
        ({"night": "program", "night_program": "22:00=1; 06:00=0"}, True),
        ({"night_scene": 9}, False),
        ({"on_leave": "x"}, False),
        ({"t_run_on_s": -1}, False),
        ({"const_ti_s": 0}, False),
        ({"night_max_pct": 0}, False),
        ({"lang": "fr"}, False),
    ],
)
def test_check_params(params: dict[str, Any], ok: bool) -> None:
    assert (LightCtrl.check_params(params) == []) is ok


def test_ct_range_of_the_engine_matches_the_blocks() -> None:
    from custom_components.yaac.blocks import light_core
    from custom_components.yaac.engine import io

    assert (io.LIGHT_CT_MIN, io.LIGHT_CT_MAX) == (light_core.CT_MIN, light_core.CT_MAX)


def test_circuit_data_drops_a_garbage_ct() -> None:
    from custom_components.yaac.blocks import light_core

    assert "color_temp_kelvin" not in light_core.circuit_data({"bri": 50, "ct": 15}, 0)
    assert light_core.circuit_data({"bri": 50, "ct": 2700}, 0)["color_temp_kelvin"] == 2700
