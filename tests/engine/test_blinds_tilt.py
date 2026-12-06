"""Glass inclination (``tilt_deg``, roof windows): the sun on the sloped glass in the FACADE helper
and in BLINDS; with 90 (a vertical wall) the results are exactly the old ones."""

from __future__ import annotations

import itertools
import math
from typing import Any

from custom_components.yaac.blocks.blind_core import DEFAULTS
from custom_components.yaac.blocks.facade import Facade, incidence, sunlit
from custom_components.yaac.engine.clock import FakeClock

from .test_blinds import FACADE, blinds, run
from .test_builtin_snippets import at, berlin  # noqa: F401 - fixture

WIN = FACADE["windows"][1]


def test_tilt_90_is_the_vertical_wall_for_the_whole_sky() -> None:
    for elev, az in itertools.product(range(-5, 90, 7), range(0, 360, 11)):
        old = sunlit(FACADE, WIN, elev, az)
        assert sunlit({**FACADE, "tilt_deg": 90.0}, WIN, elev, az) == old
        assert sunlit(
            {k: v for k, v in FACADE.items() if k != "facade_az"}, WIN, elev, az, 216
        ) == (sunlit({**FACADE, "tilt_deg": 90.0}, WIN, elev, az))


def test_incidence_is_the_cosine_of_the_angle_to_the_glass_normal() -> None:
    assert math.isclose(incidence(0.0, 180.0, 180.0, 90.0), 1.0)  # wall, sun straight on
    assert math.isclose(incidence(90.0, 0.0, 180.0, 0.0), 1.0)  # skylight, sun at the zenith
    assert math.isclose(incidence(60.0, 180.0, 180.0, 30.0), 1.0)  # normal 60 deg up to the south
    assert incidence(10.0, 0.0, 180.0, 90.0) < 0  # the sun behind a wall


def test_a_roof_window_sees_the_high_sun_that_a_wall_does_not() -> None:
    roof = {"facade_az": 180.0, "tilt_deg": 30.0}
    wall = {"facade_az": 180.0}
    win = {"win_x": 0, "win_w": 1.0, "win_bottom": 0, "win_top": 1.0}
    assert sunlit(wall, win, 50.0, 280.0) == 0.0  # from the west: beside a south wall
    assert sunlit(roof, win, 50.0, 280.0) == 1.0  # a 30 degree roof still sees it
    assert sunlit(roof, win, 20.0, 0.0) == 0.0  # low sun from the north: behind the roof
    assert sunlit(roof, win, -5.0, 180.0) == 0.0  # below the horizon


def test_a_sloped_window_ignores_the_balcony_geometry() -> None:
    geo = {**FACADE, "tilt_deg": 30.0}
    assert sunlit(geo, WIN, 40.0, 216.0) == 1.0  # (the vertical one is partly shaded)
    assert sunlit(FACADE, WIN, 40.0, 216.0) < 1.0


def test_the_facade_block_outputs_and_checks_tilt_deg() -> None:
    assert "tilt_deg" not in Facade("f", {}, lambda s: None).execute({}, 0.0)["FACADE"]
    out = Facade("f", {"tilt_deg": 35}, lambda s: None).execute({}, 0.0)
    assert out["FACADE"]["tilt_deg"] == 35.0 and out["OUT"]["tilt_deg"] == 35.0
    assert Facade.check_params({"tilt_deg": 95}) == ["tilt_deg: empty or 0 to 90 (°)"]
    assert Facade.check_params({"tilt_deg": None}) == []


def sun_state(tilt: float | None, cfg_tilt: float | None, az: float) -> dict[str, Any]:
    clock = FakeClock(at(2026, 6, 21, 12, 0))
    blk = blinds(clock, blinds=[{"name": "a", "window": 0}])
    facade: dict[str, Any] = {"facade_az": 180.0}
    if tilt is not None:
        facade["tilt_deg"] = tilt
    cfg: dict[str, Any] = {"t_max_min": 16.0, "tilt_track": False}
    if cfg_tilt is not None:
        cfg["tilt_deg"] = cfg_tilt
    env = {"elev": 50.0, "az": az, "t_max": 30.0, "sun": 800.0, "t_room": 20.0, "pos_a": 100.0}
    out = {}
    for _ in range(22):  # t_on_min 10
        clock.advance(30)
        out = run(blk, env=env, facade=facade, cfg=cfg)
    return out["status"]


def test_blinds_shade_a_roof_window_for_a_sun_a_wall_does_not_get() -> None:
    wall = sun_state(None, None, 280.0)  # from the west: not on a south facade
    assert wall["shade_a"] is False and wall["lit_a"] == 0.0
    roof = sun_state(30.0, None, 280.0)  # tilt_deg from the facade input
    assert roof["shade_a"] is True and roof["lit_a"] == 1.0
    assert sun_state(None, 30.0, 280.0)["shade_a"] is True  # ... or from the settings
    assert sun_state(90.0, 30.0, 280.0)["shade_a"] is False  # the facade value wins
    # an explicit sun range still decides where the sun counts
    assert sun_state(None, None, 180.0)["shade_a"] is True


def test_tilt_deg_default_is_a_vertical_wall() -> None:
    assert DEFAULTS["tilt_deg"] == 90.0
