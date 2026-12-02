"""FACADE block: balcony geometry as DATA for the blind template, parameter checks and the
sunlit model shared with the template and the editor's sun preview."""

from __future__ import annotations

import copy
import math
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.blocks import get_block_class
from custom_components.yaac.blocks.facade import GEOMETRY, sunlit
from custom_components.yaac.builtin_snippets import load_builtin_snippets
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import CodePolicy

from .helpers import Rig, plan

BERLIN = ZoneInfo("Europe/Berlin")
#: the user's balcony of the README example (facing 216°)
EXAMPLE = {
    "facade_az": 216.0,
    "ovh_depth": 2.62,
    "ovh_height": 2.52,
    "wall_l_depth": 1.18,
    "wall_l_height": 0.0,
    "wall_r_x": 3.39,
    "wall_r_depth": 2.62,
    "wall_r_height": 1.89,
}
LEFT = {"name": "left", "win_x": 0.0, "win_w": 1.05, "win_bottom": 0.0, "win_top": 2.10}
RIGHT = {"name": "right", "win_x": 1.05, "win_w": 2.34, "win_bottom": 0.0, "win_top": 2.10}


def test_facade_outputs_the_balcony_value() -> None:
    rig = Rig(plan([("f", "FACADE", {**EXAMPLE, "windows": [LEFT, RIGHT]})], []))
    out = rig.out("f")
    assert out == {**EXAMPLE, "windows": [LEFT, RIGHT]}
    rig.clock.advance(3600)  # pure, no wake-ups: the value stays
    assert rig.out("f") == out


def test_facade_two_outputs() -> None:
    """FACADE: the facade only (facade_az, windows); OUT (shown as BALCONY, the port id of
    the first version, so older plans keep their wires) adds the balcony geometry."""
    rig = Rig(plan([("f", "FACADE", {**EXAMPLE, "windows": [LEFT, RIGHT]})], []))
    assert rig.out("f", "FACADE") == {"facade_az": 216.0, "windows": [LEFT, RIGHT]}
    assert rig.out("f") == {**EXAMPLE, "windows": [LEFT, RIGHT]}
    rig = Rig(plan([("f", "FACADE", {"windows": [LEFT]})], []))
    assert rig.out("f", "FACADE") == {"windows": [LEFT]}
    cls = get_block_class("FACADE")
    assert cls is not None
    entry = cls.catalog()
    assert list(entry["outputs"]) == ["OUT", "FACADE"] and entry["labels"] == {"OUT": "BALCONY"}


def test_facade_defaults_and_optional_azimuth() -> None:
    rig = Rig(
        plan([("f", "FACADE", {"ovh_depth": 1, "windows": [{"win_w": 1, "win_top": 2}]})], [])
    )
    out = rig.out("f")
    assert isinstance(out, dict)
    assert "facade_az" not in out  # empty: the blinds keep their own facade_az input
    assert out["ovh_depth"] == 1.0 and all(isinstance(out[k], float) for k in GEOMETRY)
    assert out["windows"] == [
        {"name": "", "win_x": 0.0, "win_w": 1.0, "win_bottom": 0.0, "win_top": 2.0}
    ]


@pytest.mark.parametrize(
    ("params", "problem"),
    [
        ({"ovh_depth": -1}, "ovh_depth"),
        ({"wall_r_x": "3"}, "wall_r_x"),
        ({"facade_az": 400}, "facade_az"),
        ({"windows": {}}, "windows: must be a list"),
        ({"windows": [1]}, "windows[1]: must be a dict"),
        ({"windows": [{"win_x": -1, "win_top": 2}]}, "windows[1].win_x"),
        ({"windows": [{"win_bottom": 2, "win_top": 1}]}, "win_top must be above"),
        ({"windows": [{"name": 3, "win_top": 1}]}, "windows[1].name"),
    ],
)
def test_facade_check_params(params: dict[str, Any], problem: str) -> None:
    cls = get_block_class("FACADE")
    assert cls is not None
    problems = cls.check_params({**cls.params, **params})
    assert any(problem in p for p in problems), problems


def test_facade_check_params_fine() -> None:
    cls = get_block_class("FACADE")
    assert cls is not None
    assert cls.check_params({**cls.params, **EXAMPLE, "windows": [LEFT, RIGHT]}) == []


def at(*args: int) -> float:
    return datetime(*args, tzinfo=BERLIN).timestamp()  # type: ignore[misc]


@pytest.fixture
def munich() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def template_lit(
    when: float, geo: dict[str, Any], win: dict[str, Any]
) -> tuple[float, float, float]:
    """(lit, elev, az) of the blind template fed by a FACADE block with ``geo`` at ``when``."""
    snips = {s["id"]: s for s in load_builtin_snippets()}
    snip = copy.deepcopy(snips["builtin_blind_auto"])
    fac = next(b for b in snip["blocks"] if b["id"] == "facade")
    assert fac["type"] == "FACADE"
    fac["params"] = {**geo, "windows": [win]}
    blind = next(b for b in snip["blocks"] if b["id"] == "blind")
    assert blind["params"]["window"] == 1
    clock = FakeClock(when)
    p = Plan.from_dict({"id": "t", "blocks": snip["blocks"], "wires": snip["wires"]})
    rt = Runtime(p, clock, lambda *_: None, policy=CodePolicy(code=True))
    rt.start()
    for bid, v in (("tmax", [30.0]), ("rad", [700.0]), ("troom", 22.0), ("now", 100.0)):
        rt.set_input(bid, v)
    clock.advance(60)
    lit, elev, az = (rt.get_output("blind", "lit"), rt.get_output("sun", "ELEV"),
                     rt.get_output("sun", "AZ"))  # fmt: skip
    rt.stop()
    return lit, elev, az


@pytest.mark.parametrize(
    ("when", "win"),
    [
        ((2026, 12, 21, 10, 30), LEFT),  # winter morning: the left wall shades the left window
        ((2026, 12, 21, 10, 30), RIGHT),
        ((2026, 12, 21, 13, 0), LEFT),
        ((2026, 12, 21, 13, 0), RIGHT),
        ((2026, 6, 21, 13, 30), RIGHT),  # summer: the deep ceiling keeps the sun off
        ((2026, 9, 21, 16, 30), RIGHT),  # afternoon: sun from the right, the right wall
    ],
)
def test_sunlit_model_matches_the_template(munich: None, when: tuple[int, ...], win: dict) -> None:
    lit, elev, az = template_lit(at(*when), EXAMPLE, win)
    assert lit == pytest.approx(sunlit(EXAMPLE, win, elev, az), abs=0.006)


def test_sunlit_example_balcony(munich: None) -> None:
    """The README example: on a winter morning the left wall shades the left window while
    the right one gets sun; at midday both are lit below the ceiling; summer noon: none."""
    elev, az = cal.sun_position(at(2026, 12, 21, 11, 0), 48.14, 11.58)
    assert sunlit(EXAMPLE, LEFT, elev, az) == 0.0 and 0.3 < sunlit(EXAMPLE, RIGHT, elev, az) < 0.6
    elev, az = cal.sun_position(at(2026, 12, 21, 14, 0), 48.14, 11.58)
    assert sunlit(EXAMPLE, LEFT, elev, az) > 0.5 and sunlit(EXAMPLE, RIGHT, elev, az) > 0.5
    elev, az = cal.sun_position(at(2026, 6, 21, 13, 30), 48.14, 11.58)
    assert sunlit(EXAMPLE, LEFT, elev, az) == sunlit(EXAMPLE, RIGHT, elev, az) == 0.0


def test_sunlit_edge_cases() -> None:
    win = {"win_x": 0.2, "win_w": 1.0, "win_bottom": 0.0, "win_top": 2.2}
    assert sunlit({}, win, 30, 180) == 1.0  # no geometry
    assert sunlit({"ovh_depth": 0.0}, win, -1, 180) == 0.0  # night
    assert sunlit({"ovh_depth": 0.0}, win, 30, 0) == 0.0  # sun behind the facade
    assert sunlit({"ovh_depth": 0.0}, {**win, "win_top": 0}, 30, 180) == 1.0
    te = math.tan(math.radians(20))
    assert sunlit({"ovh_depth": 1.0, "ovh_height": 2.45}, win, 20, 180) == pytest.approx(
        (2.45 - te) / 2.2
    )
    # facade_az of the geometry wins over the argument
    assert sunlit({"facade_az": 0.0, "ovh_depth": 0.0}, win, 30, 180, 180) == 0.0
