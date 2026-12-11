"""BLINDS: wind guard on-delay ``t_wind_on_min`` (0 = off, same step as before), FakeClock, no HA."""

from __future__ import annotations

from typing import Any

from .test_blinds import CFG
from .test_blinds_hold import COOL, Room, room
from .test_builtin_snippets import berlin  # noqa: F401 - fixture


def go(r: Room, seconds: float, gust: float | None, dt: float = 10.0, **kw: Any) -> dict[str, Any]:
    st: dict[str, Any] = {}
    for _ in range(int(round(seconds / dt))):
        st = r.step(dt, gust=gust, **{**COOL, **kw})
    return st


def test_on_delay_0_switches_on_in_the_same_step(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    go(r, 30, 10.0)
    st = r.step(1.0, gust=50.0, **COOL)
    assert st["wind"] is True


def test_gust_shorter_than_the_delay_does_not_trigger(berlin: None) -> None:  # noqa: F811
    r = room(berlin, {**CFG, "t_wind_on_min": 2.0})
    go(r, 30, 10.0)
    st = go(r, 110, 50.0)
    assert st["wind"] is False
    st = go(r, 20, 10.0)
    assert st["wind"] is False


def test_gust_held_for_the_delay_triggers(berlin: None) -> None:  # noqa: F811
    r = room(berlin, {**CFG, "t_wind_on_min": 2.0})
    go(r, 30, 10.0)
    st = go(r, 110, 50.0)
    assert st["wind"] is False
    st = go(r, 20, 50.0)
    assert st["wind"] is True


def test_dip_below_the_limit_resets_the_timer(berlin: None) -> None:  # noqa: F811
    r = room(berlin, {**CFG, "t_wind_on_min": 2.0})
    go(r, 30, 10.0)
    go(r, 100, 50.0)
    go(r, 10, 30.0)  # below the limit: the timer starts again
    st = go(r, 100, 50.0)
    assert st["wind"] is False
    st = go(r, 30, 50.0)
    assert st["wind"] is True


def test_no_data_path_ignores_the_on_delay(berlin: None) -> None:  # noqa: F811
    r = room(berlin, {**CFG, "t_wind_on_min": 30.0, "t_wind_fail_min": 5.0})
    go(r, 30, 10.0)
    st = go(r, 240, None)
    assert st["wind"] is False
    st = go(r, 90, None)
    assert st["wind"] is True


# --- wind_present_by -----------------------------------------------------------------------


def by(mode: str) -> dict[str, Any]:
    return {**CFG, "wind_present_by": mode, "t_away_min": 5.0}


def test_by_home_nobody_in_the_room_but_home_uses_the_present_limit(berlin: None) -> None:  # noqa: F811
    r = room(berlin, by("home"))
    st = go(r, 60, 50.0, home=1.0, presence=False)  # 40 < 50 < 55
    assert st["wind"] is False
    st = go(r, 10, 60.0, home=1.0, presence=False)
    assert st["wind"] is True


def test_by_home_away_longer_than_t_away_min_uses_the_absent_limit(berlin: None) -> None:  # noqa: F811
    r = room(berlin, by("home"))
    st = go(r, 120, 45.0, home=0.0, presence=False)  # away for 2 min only: still home
    assert st["wind"] is False
    st = go(r, 240, 45.0, home=0.0, presence=False)  # > 5 min: absent limit 40
    assert st["wind"] is True


def test_by_room_is_unchanged(berlin: None) -> None:  # noqa: F811
    r = room(berlin, by("room"))
    st = go(r, 60, 50.0, home=1.0, presence=False)  # nobody in the room: absent limit 40
    assert st["wind"] is True
    r2 = room(berlin, by("room"))
    st = go(r2, 60, 50.0, home=1.0, presence=True)  # presence: limit 55
    assert st["wind"] is False
