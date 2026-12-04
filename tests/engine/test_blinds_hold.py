"""BLINDS: the manual privacy hold (input ``privacy``): down and closed until auto, ask when the
shading would start, wind with warning twitches and a delay, retain (FakeClock, no HA)."""

from __future__ import annotations

import copy
from typing import Any

from custom_components.yaac.blocks.blind import Blinds
from custom_components.yaac.blocks.blind_texts import TEXTS, texts_for
from custom_components.yaac.engine.clock import FakeClock

from .test_blinds import CFG, FACADE, blinds, env, run
from .test_builtin_snippets import at, berlin  # noqa: F401 - fixture

ONE = [{"name": "a", "window": 1}]
COOL = {"t_max": 5.0, "t_room": 5.0}


class Room:
    """One blind that follows the commands of the block at once (a hand move = set ``pos``)."""

    def __init__(self, blk: Blinds, clock: FakeClock, cfg: dict[str, Any] | None = None) -> None:
        self.blk, self.clock, self.cfg = blk, clock, cfg or CFG
        self.pos = 100.0
        self.out: dict[str, Any] = {}
        self.moves: list[tuple[float, float]] = []  # (seconds, move) at every change
        self.asks = 0
        self.t = 0.0

    def step(self, dt: float, **kw: Any) -> dict[str, Any]:
        self.clock.advance(dt)
        self.t += dt
        auto = kw.pop("auto", False)
        priv = kw.pop("privacy", False)
        e = env(**{"pos_a": self.pos, **kw})
        for k in ("pos_links", "pos_rechts"):
            e.pop(k, None)
        self.out = run(self.blk, env=e, facade=FACADE, cfg=self.cfg, auto=auto, privacy=priv)
        st = self.out["status"]
        if st["pos_a"] is not None:
            self.pos = st["pos_a"]
        mv = st["move_a"]
        if mv is not None and (not self.moves or self.moves[-1][1] != mv):
            self.moves.append((round(self.t, 2), mv))
        self.asks += bool(st["ask_auto"])
        return st

    def run(self, seconds: float, dt: float = 30.0, **kw: Any) -> dict[str, Any]:
        st: dict[str, Any] = {}
        for _ in range(int(round(seconds / dt))):
            st = self.step(dt, **kw)
        return st

    def hold(self, **kw: Any) -> dict[str, Any]:
        """Tap: a rising edge of privacy, then two quiet minutes."""
        self.step(1.0, **kw)
        st = self.step(1.0, privacy=True, **kw)
        self.run(120, privacy=True, **kw)
        return st


def room(berlin: None, cfg: dict[str, Any] | None = None) -> Room:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    r = Room(blinds(clock, blinds=ONE), clock, cfg)
    r.step(1.0, **COOL)
    return r


def test_hold_drives_down_closed_and_sets_the_status(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    st = r.hold(**COOL)
    assert r.pos == 0.0 and st["privacy_hand"] is True and st["privacy_hand_a"] is True
    st = r.run(60, privacy=True, **COOL)
    assert st["tilt_a"] in (0.0, 0.4) and st["down"] is True and st["privacy"] is False
    assert st["why_a"] == texts_for("en")["why_privacy_hand"]
    assert r.out["why"] == st["why_a"]


def test_hold_survives_shading_away_presence_timeout_and_manual_move(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    st = r.run(3600, privacy=True)  # warm and sunny: shading starts
    assert st["privacy_hand"] is True and st["shade"] is False and r.pos == 0.0
    st = r.run(3600, privacy=True, **COOL)  # shading ends
    assert st["privacy_hand"] is True and st["tilted"] is False and r.pos == 0.0
    st = r.run(1800, privacy=True, home=0.0, **COOL)  # everybody away
    assert st["privacy_hand"] is True and r.pos == 0.0
    r.run(600, privacy=True, presence=True, **COOL)
    st = r.run(2 * 3600, privacy=True, **COOL)  # presence timeout
    assert st["privacy_hand"] is True and r.pos == 0.0
    r.pos = 70.0  # moved by hand: the position may change, the hold stays
    st = r.run(600, privacy=True, **COOL)
    assert st["hand_a"] is True and st["privacy_hand"] is True and st["pos_a"] is None
    st = r.run(4 * 3600, privacy=True, home=0.0, **COOL)  # no release, nothing drives it back
    assert st["privacy_hand"] is True and st["pos_a"] is None and r.pos == 70.0
    st = r.step(30, privacy=True, auto=True, **COOL)
    assert st["privacy_hand"] is False


def test_auto_releases_the_hold(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    st = r.step(30, privacy=True, auto=True, **COOL)
    assert st["privacy_hand"] is False and st["down"] is False
    r.run(60, privacy=True, **COOL)
    assert r.pos == 100.0  # back to the automation: open


def test_close_is_ignored_during_the_hold(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    out = run(r.blk, env=env(pos_a=0.0, **COOL), facade=FACADE, cfg=CFG, close=True, privacy=True)
    assert out["status"]["privacy_hand_a"] is True and out["privacy"] is False


def test_ask_auto_is_raised_once_when_the_shading_starts(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    pushes = []
    for _ in range(2 * 40):
        r.step(30, privacy=True)
        pushes.append(r.out["push"])
    assert r.asks == 1 and r.pos == 0.0
    assert any(p.get("message") == texts_for("en")["ask_auto"] for p in pushes)
    assert r.out["status"]["ask_auto"] is False  # a pulse
    r.step(30, privacy=True, auto=True)
    assert r.out["push"] == {}
    st = r.run(120, privacy=True)  # released: now it shades
    assert st["shade"] is True and r.asks == 1


def wind(r: Room, seconds: float, gust: float, dt: float = 0.1) -> dict[str, Any]:
    st: dict[str, Any] = {}
    for _ in range(int(round(seconds / dt))):
        st = r.step(dt, privacy=True, gust=gust, **COOL)
    return st


def test_wind_during_the_hold_twitches_then_goes_up_after_the_delay(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    r.moves.clear()
    r.t = 0.0
    up_at = None
    for _ in range(12120):
        st = r.step(0.05, privacy=True, gust=50.0, **COOL)
        if r.pos == 100.0 and up_at is None:
            up_at = r.t
    assert st["wind"] is True and r.pos == 100.0
    assert up_at is not None and 599.9 <= up_at <= 600.3  # after the 10 min delay, not before
    # twitch = +1 for 0.05 s, stop 0.2 s, -1 for 0.3 s, stop; 1 at 0, 2 at 5 min, 3 at 9 min
    assert r.moves[:4] == [(0.05, 1.0), (0.1, 0.0), (0.3, -1.0), (0.6, 0.0)]
    starts = [t for t, m in r.moves if m == 1.0]
    assert [round(t) for t in starts] == [0, 300, 301, 540, 541, 542]
    assert len([1 for t, m in r.moves if m == -1.0]) == 6
    assert r.moves[-1][1] == 0.0  # the last step is a stop


def test_wind_ending_before_the_delay_cancels_everything(berlin: None) -> None:  # noqa: F811
    r = room(berlin, {**CFG, "t_wind_min": 2.0})
    r.hold(**COOL)
    st = wind(r, 30, 50.0)
    assert st["wind"] is True and r.pos == 0.0
    st = r.run(400, dt=1.0, privacy=True, gust=0.0, **COOL)
    assert st["wind"] is False and st["privacy_hand"] is True and r.pos == 0.0
    st = r.run(900, privacy=True, gust=0.0, **COOL)
    assert r.pos == 0.0 and st["move_a"] is None  # it never went up


def test_gusts_from_the_limit_plus_20_go_up_after_one_twitch(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    r.moves.clear()
    r.t = 0.0
    st = wind(r, 3, 70.0)
    assert [m for _, m in r.moves] == [1.0, 0.0, -1.0, 0.0]
    assert r.pos == 100.0 and st["wind"] is True
    r2 = room(berlin)  # an own limit
    r2.blk.p["privacy_wind_now"] = 45.0
    r2.hold(**COOL)
    wind(r2, 3, 46.0)
    assert r2.pos == 100.0


def test_emergency_gusts_during_the_delay_cut_it_short(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    wind(r, 60, 50.0)
    assert r.pos == 0.0
    wind(r, 3, 80.0)
    assert r.pos == 100.0


def test_hold_resumes_after_the_wind(berlin: None) -> None:  # noqa: F811
    r = room(berlin, {**CFG, "t_wind_min": 2.0})
    r.hold(**COOL)
    wind(r, 5, 80.0)
    assert r.pos == 100.0
    st = r.run(600, privacy=True, gust=0.0, **COOL)
    assert st["wind"] is False and st["privacy_hand"] is True
    assert r.pos == 0.0 and st["tilt_a"] in (0.0, 0.4)  # down and closed again


def test_hold_is_retained_across_a_restart_also_during_the_wind_delay(berlin: None) -> None:  # noqa: F811
    r = room(berlin)
    r.hold(**COOL)
    wind(r, 20, 50.0, dt=1.0)
    again = blinds(r.clock, blinds=ONE)
    again.set_state(copy.deepcopy(r.blk.get_state()))
    assert again.states["a"]["privacy_hand"] is True
    r2 = Room(again, r.clock)
    r2.pos = r.pos
    st = r2.step(1.0, privacy=True, gust=50.0, **COOL)
    assert st["privacy_hand"] is True and st["wind"] is True and r2.pos == 0.0
    for _ in range(121):
        st = r2.step(5.0, privacy=True, gust=50.0, **COOL)
    assert r2.pos == 100.0  # the delay kept running across the restart


def test_hold_params_and_texts() -> None:
    assert Blinds.check_params({"privacy_wind_delay_min": 5, "privacy_wind_now": 50}) == []
    assert Blinds.check_params({"privacy_wind_delay_min": -1}) != []
    assert Blinds.check_params({"privacy_wind_now": 500}) != []
    for key in ("ask_auto", "why_privacy_hand", "why_windy_hold"):
        assert TEXTS["en"][key] and TEXTS["de"][key] and TEXTS["en"][key] != TEXTS["de"][key]
    assert "privacy" in Blinds.inputs


# -- tilt_ofs: shading correction of the slats (percent points, + = more shading = more closed)
def _shade_room(berlin: None, cfg: dict[str, Any] | None = None) -> Room:  # noqa: F811
    r = Room(blinds(FakeClock(at(2026, 12, 3, 12, 0)), blinds=ONE), FakeClock(0), cfg)
    r.clock = r.blk.clock
    return r


def _tilt(r: Room, ofs: float, seconds: float = 30.0, **kw: Any) -> float:
    r.clock.advance(seconds)
    e = env(**{"pos_a": r.pos, "t_max": 24.0})
    for k in ("pos_links", "pos_rechts"):
        e.pop(k, None)
    out = run(r.blk, env=e, facade=FACADE, cfg=r.cfg or CFG, tilt_ofs=ofs, **kw)
    st = out["status"]
    if st["pos_a"] is not None:
        r.pos = st["pos_a"]
    r.out = out
    return st["tilt_a"]


def _shading_tilt(
    berlin: None,  # noqa: F811
    ofs0: float = 0.0,
    cfg: dict[str, Any] | None = None,
) -> tuple[Room, float]:
    r = _shade_room(berlin, cfg)
    t = 0.0
    for _ in range(40):  # 20 min: down, slats
        t = _tilt(r, ofs0)
    assert r.out["status"]["shade_a"] is True and r.pos == 0.0
    return r, round(t)


def test_tilt_ofs_closes_the_slats_further_and_is_sent_at_once(berlin: None) -> None:  # noqa: F811
    r, base = _shading_tilt(berlin)
    assert 5 < base <= 50
    t = _tilt(r, 5.0)  # smaller than tilt_step, inside t_tilt_min: still sent
    assert round(t) == base - 5
    t = _tilt(r, -5.0)  # less shading: more open (not above tilt_max)
    assert round(t) == min(base + 5, 50)
    assert round(_tilt(r, 100.0)) == 0  # limit: closed
    assert round(_tilt(r, -100.0)) == 50  # limit: tilt_max (two-way slats)


def test_tilt_ofs_unwired_or_invalid_is_zero(berlin: None) -> None:  # noqa: F811
    r, base = _shading_tilt(berlin)
    assert round(_tilt(r, None)) == base  # type: ignore[arg-type]
    r2, with_ofs = _shading_tilt(berlin, 10.0)
    assert with_ofs == base - 10


def test_tilt_ofs_does_nothing_outside_the_shading(berlin: None) -> None:  # noqa: F811
    r = _shade_room(berlin)
    st = r.step(30.0, **COOL)
    assert st["tilt_a"] is None
    out = run(r.blk, env=env(pos_a=100.0, **COOL), facade=FACADE, cfg=CFG, tilt_ofs=20.0)
    assert out["status"]["tilt_a"] is None and out["status"]["shade_a"] is False
