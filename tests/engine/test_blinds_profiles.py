"""BLINDS profiles: overrides of the settings, hold closed (cinema), wind beats cinema, max_h
fallback with the profile_end pulse, the auto / profile_off edges, immediate effect of a profile
change, retain and validation (FakeClock, no HA)."""

from __future__ import annotations

import copy
from typing import Any

from custom_components.yaac.blocks.blind import Blinds, profile_problems
from custom_components.yaac.blocks.blind_texts import texts_for
from custom_components.yaac.engine.clock import FakeClock

from .test_blinds import CFG, FACADE, blinds, env, run
from .test_builtin_snippets import at, berlin  # noqa: F401 - fixture

ONE = [{"name": "a", "window": 1}]
COOL = {"t_max": 5.0, "t_room": 5.0}
PROFILES = [
    {"name": "away", "set": {"t_max_min": 5.0, "t_room_min": 5.0, "t_on_min": 0}},
    {"name": "cinema", "max_h": 4, "set": {"hold_closed": True}},
]


class Rig:
    def __init__(self, clock: FakeClock, cfg: dict[str, Any] | None = None, **params: Any) -> None:
        self.clock = clock
        self.cfg = cfg or CFG
        self.blk: Blinds = blinds(clock, **{"blinds": ONE, "profiles": PROFILES, **params})
        self.pos = 100.0
        self.last_cmd: float | None = None
        self.out: dict[str, Any] = {}
        self.ends = 0

    def step(self, dt: float = 30.0, **kw: Any) -> dict[str, Any]:
        self.clock.advance(dt)
        prof = {k: kw.pop(k) for k in ("profile", "profile_set", "profile_off") if k in kw}
        auto = kw.pop("auto", False)
        prof.update({k: kw.pop(k) for k in ("close", "privacy", "now") if k in kw})
        prof.setdefault("privacy", False)
        e = env(**{"pos_a": self.pos, **kw})
        for k in ("pos_links", "pos_rechts"):
            e.pop(k, None)
        self.out = run(self.blk, env=e, facade=FACADE, cfg=self.cfg, auto=auto, **prof)
        st = self.out["status"]
        if st["pos_a"] is not None and st["pos_a"] != self.last_cmd:
            self.pos = self.last_cmd = st["pos_a"]  # the cover follows a new command only
        self.ends += bool(self.out["profile_end"])
        return st

    def run(self, seconds: float, dt: float = 30.0, **kw: Any) -> dict[str, Any]:
        st: dict[str, Any] = {}
        for _ in range(int(round(seconds / dt))):
            st = self.step(dt, **kw)
        return st


def rig(berlin: None, cfg: dict[str, Any] | None = None, **params: Any) -> Rig:  # noqa: F811
    r = Rig(FakeClock(at(2026, 12, 3, 12, 0)), cfg, **params)
    r.step(1.0, **COOL)
    return r


def test_profile_overrides_the_thresholds(berlin: None) -> None:  # noqa: F811
    warm = {"t_max": 10.0, "t_room": 10.0}  # below CFG t_max_min 16 / t_room_min 23
    r = rig(berlin)
    st = r.run(1800, **warm)
    assert st["shade"] is False and r.pos == 100.0 and st["profile"] == 0
    st = r.run(60, profile=1, **warm)  # away: thresholds 5 °C, no delay
    assert st["profile"] == 1 and st["profile_name"] == "away" and st["shade"] is True
    assert r.pos == 0.0 and st["why_a"].startswith("[away] ")
    assert r.out["profile"] == 1.0
    st = r.run(3600, profile=0, **warm)  # back to the base settings: the shading ends
    assert st["shade"] is False and st["profile"] == 0


def test_profile_change_takes_effect_at_once_and_sends_again(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.run(1800, t_max=30.0, t_room=30.0)  # shading by the base settings
    assert r.pos == 0.0
    s = r.blk.states["a"]
    cycles, t_cmd = s["cycles"], s["t_cmd"]
    r.step(30.0, t_max=30.0, t_room=30.0)
    assert s["cycles"] == cycles  # nothing is sent without a change
    r.step(30.0, profile=1, t_max=30.0, t_room=30.0)
    assert s["cycles"] > cycles and s["t_cmd"] > t_cmd  # the profile change sent the target again
    assert r.blk.prev_active == 1


def test_cinema_holds_closed_over_sunset_and_the_end_brings_it_back(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    st = r.run(120, profile_set=2, **COOL)
    assert st["profile"] == 2 and st["profile_manual"] is True and st["cinema"] is True
    assert st["privacy_hand"] is False
    assert r.pos == 0.0 and st["why_a"] == "[cinema] " + texts_for("en")["why_hold_closed"]
    assert st["tilt_a"] in (0.0, 0.4) and st["shade"] is False
    # sunset, night, sun back in the morning: still down and closed
    st = r.run(2 * 3600, profile_set=2, elev=-20.0, az=300.0, **COOL)
    assert r.pos == 0.0 and st["cinema"] is True and st["profile"] == 2
    st = r.run(3600 // 2, profile_set=2, elev=30.0, az=216.0, t_max=30.0, t_room=30.0)
    assert r.pos == 0.0 and st["shade"] is False and st["cinema"] is True
    # auto ends it: the pulse, the base profile, the blind goes back to the automation
    st = r.step(30, profile_set=2, auto=True, **COOL)
    assert st["profile"] == 0 and st["profile_end"] is True and r.out["profile_end"] is True
    assert st["cinema"] is False
    st = r.step(30, profile_set=2, **COOL)  # the selector is still on 2: no restart, no pulse
    assert st["profile"] == 0 and st["profile_end"] is False
    r.run(120, profile_set=-1, **COOL)
    assert r.pos == 100.0 and r.ends == 1


def test_hold_pos_and_tilt_of_a_profile(berlin: None) -> None:  # noqa: F811
    prof = [{"name": "dim", "set": {"hold_closed": True, "hold_pos": 30, "hold_tilt": 50}}]
    r = rig(berlin, profiles=prof)
    st = r.run(180, profile=1, **COOL)  # an automatic choice holds as well
    assert r.pos == 30.0 and round(st["tilt_a"]) == 50 and st["profile_manual"] is False


def test_wind_beats_cinema_with_the_hold_behaviour(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, privacy_wind_delay_min=10.0)
    r.run(120, profile_set=2, **COOL)
    assert r.pos == 0.0
    r.step(1.0, profile_set=2, gust=50.0, **COOL)
    st = r.step(1.0, profile_set=2, gust=50.0, **COOL)
    assert st["wind"] is True and r.pos == 0.0  # the delay: the blind stays down
    st = r.run(660, dt=10.0, profile_set=2, gust=50.0, **COOL)
    assert r.pos == 100.0 and st["wind"] is True
    st = r.run(3600, profile_set=2, gust=0.0, **COOL)  # the wind is over: cinema again
    assert st["wind"] is False and r.pos == 0.0 and st["profile"] == 2


def test_max_h_falls_back_and_pulses_profile_end(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.run(3 * 3600, profile_set=2, **COOL)
    assert r.blk.ov == 2 and r.ends == 0
    st = r.run(3600 + 60, profile_set=2, **COOL)  # 4 h are over
    assert st["profile"] == 0 and r.ends == 1 and st["profile_manual"] is False
    assert r.out["profile_end"] is False  # a pulse of one evaluation
    r.run(1800, profile_set=2, **COOL)
    assert r.ends == 1 and r.pos == 100.0  # the stale selector does not restart it
    r.step(30, profile_set=-1, **COOL)
    st = r.step(30, profile_set=2, **COOL)  # a new selection starts again
    assert st["profile"] == 2


def test_max_h_zero_is_unlimited_and_the_automatic_choice_has_no_limit(berlin: None) -> None:  # noqa: F811
    prof = [{"name": "cinema", "max_h": 0, "set": {"hold_closed": True}}]
    r = rig(berlin, profiles=prof)
    r.run(48 * 3600, dt=600.0, profile_set=1, **COOL)
    assert r.blk.ov == 1 and r.ends == 0 and r.pos == 0.0


def test_profile_off_edge_ends_the_override_without_auto(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.run(120, profile_set=2, **COOL)
    st = r.step(30, profile_set=2, profile_off=True, **COOL)
    assert st["profile"] == 0 and st["profile_end"] is True
    r.step(30, profile_set=2, profile_off=True, **COOL)  # level, no new edge
    st = r.step(30, profile_set=-1, profile_off=False, **COOL)
    assert st["profile"] == 0 and r.ends == 1


def test_selector_back_to_none_clears_the_override_without_a_pulse(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.run(120, profile_set=2, **COOL)
    st = r.step(30, profile_set=-1, **COOL)
    assert st["profile"] == 0 and r.ends == 0


def test_the_automatic_choice_and_the_override_layers(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    st = r.run(120, profile=1, **COOL)
    assert st["profile"] == 1 and st["profile_manual"] is False
    st = r.run(120, profile=1, profile_set=2, **COOL)  # the override wins
    assert st["profile"] == 2
    r.step(30, profile=1, profile_set=2, auto=True, **COOL)
    st = r.step(30, profile=1, profile_set=2, **COOL)  # back to the automatic choice
    assert st["profile"] == 1
    st = r.step(30, profile=9, **COOL)  # an unknown index = base
    assert st["profile"] == 0


def test_profile_is_retained(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.run(3 * 3600, profile_set=2, **COOL)
    state = copy.deepcopy(r.blk.get_state())
    r2 = Rig(r.clock, **{})
    r2.blk.set_state(state)
    r2.pos = r.pos
    st = r2.step(30, profile_set=2, **COOL)  # no restart: the 4 h count from the first start
    assert st["profile"] == 2 and r2.blk.ov_since == r.blk.ov_since
    st = r2.run(3600, profile_set=2, **COOL)
    assert st["profile"] == 0 and r2.ends == 1


def test_profile_validation() -> None:
    assert profile_problems(PROFILES) == []
    assert profile_problems([]) == []
    assert any("not a setting" in p for p in profile_problems([{"name": "x", "set": {"nope": 1}}]))
    assert any(
        "t_max_min" in p for p in profile_problems([{"name": "x", "set": {"t_max_min": 99}}])
    )
    assert any("name" in p for p in profile_problems([{"set": {}}]))
    assert any("twice" in p for p in profile_problems([{"name": "x"}, {"name": "x"}]))
    assert any("max_h" in p for p in profile_problems([{"name": "x", "max_h": -1}]))
    assert any("unknown key" in p for p in profile_problems([{"name": "x", "foo": 1}]))
    assert any("at most" in p for p in profile_problems([{"name": str(i)} for i in range(9)]))
    assert Blinds.check_params({"profiles": [{"name": "x", "set": {"bad": 1}}]})
    assert Blinds.check_params({"profiles": PROFILES}) == []


# --- the layers: hand > wind > privacy (hold, close) > cinema > shading > night ----------------


def near(a: float, b: float) -> bool:
    return abs(a - b) < 0.5  # a repeated command is sent 0.4 off (the output sends again)


SHADE40 = [{"name": "a", "window": 1, "override": {"pos_shade": 40}}]
HOT = {"t_max": 30.0, "t_room": 30.0}
PROF30 = [
    {"name": "away", "set": {"t_on_min": 0}},
    {"name": "cinema", "max_h": 4, "set": {"hold_closed": True, "hold_pos": 30}},
]


def test_cinema_end_returns_to_the_shading_at_once_not_up(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, blinds=SHADE40)
    r.run(1800, **HOT)
    st = r.run(60, **HOT)
    assert st["shade"] is True and near(r.pos, 40.0)
    st = r.run(120, profile_set=2, **HOT)  # TV on: cinema (down, hold_pos 0)
    assert st["cinema"] is True and near(r.pos, 0.0)
    seen = []
    for off in (True, False, False):  # TV off: profile_off edge
        st = r.step(30, profile_set=2, profile_off=off, **HOT)
        seen.append(r.pos)
    assert st["profile"] == 0 and st["cinema"] is False and st["shade"] is True
    assert all(near(p, 40.0) for p in seen) and near(r.pos, 40.0)  # shading position, never up
    assert r.out["status"]["why_a"].startswith("Shading")


def test_cinema_end_keeps_the_shade_now_latch(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, blinds=SHADE40)
    r.step(30, now=True, **COOL)  # "shade now" with thresholds that are not met
    st = r.run(120, **COOL)
    assert st["now"] is True and st["shade"] is True and near(r.pos, 40.0)
    st = r.run(120, profile_set=2, **COOL)
    assert st["cinema"] is True and st["now"] is True and near(r.pos, 0.0)  # the latch lives on
    st = r.step(30, profile_set=2, profile_off=True, **COOL)
    assert st["now"] is True and st["shade"] is True and near(r.pos, 40.0)


def test_shading_logic_runs_behind_cinema(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, blinds=SHADE40)
    r.run(120, profile_set=2, **COOL)  # cinema while it is cool
    assert near(r.pos, 0.0)
    st = r.run(1800, profile_set=2, **HOT)  # the shading starts behind it (t_on_min)
    assert st["cinema"] is True and near(r.pos, 0.0) and r.blk.states["a"]["shade"] is True
    st = r.step(30, profile_set=2, profile_off=True, **HOT)
    assert st["shade"] is True and near(r.pos, 40.0)


def test_auto_keeps_a_running_shading(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, blinds=SHADE40)
    r.run(1800, **HOT)
    assert near(r.pos, 40.0)
    st = r.step(30, auto=True, **HOT)
    assert st["shade"] is True and near(r.pos, 40.0)
    r.run(120, profile_set=2, **HOT)
    assert near(r.pos, 0.0)
    st = r.step(30, profile_set=2, auto=True, **HOT)  # auto also ends the override
    assert st["profile"] == 0 and st["shade"] is True and near(r.pos, 40.0)


def test_privacy_hand_and_cinema_privacy_wins_and_stays(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, profiles=PROF30)
    r.step(1.0, **COOL)
    st = r.step(1.0, privacy=True, **COOL)
    r.run(120, privacy=True, **COOL)
    assert near(r.pos, 0.0) and r.out["status"]["privacy_hand"] is True
    st = r.run(120, privacy=True, profile_set=2, **COOL)  # cinema on top: privacy still wins
    assert st["cinema"] is True and st["privacy_hand"] is True and near(r.pos, 0.0)
    assert st["why_a"].endswith(texts_for("en")["why_privacy_hand"])
    st = r.step(30, privacy=True, profile_set=2, profile_off=True, **COOL)
    assert st["cinema"] is False and st["privacy_hand"] is True and near(r.pos, 0.0)
    st = r.run(120, privacy=True, **COOL)
    assert st["privacy_hand"] is True and near(r.pos, 0.0)
    st = r.step(30, privacy=True, auto=True, **COOL)  # auto is the end of the hold
    assert st["privacy_hand"] is False and near(r.pos, 100.0)


def test_evening_close_beats_cinema_and_stays_after_it(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, profiles=PROF30)
    r.step(30, close=False, **COOL)
    st = r.step(30, close=True, **COOL)
    r.run(120, close=True, **COOL)
    assert near(r.pos, 0.0) and r.blk.states["a"]["closed"] is True
    st = r.run(120, close=True, profile_set=2, **COOL)  # hold_pos 30 would be higher
    assert st["cinema"] is True and near(r.pos, 0.0)
    assert st["why_a"].endswith(texts_for("en")["why_closed"])
    st = r.step(30, close=True, profile_set=2, profile_off=True, **COOL)
    assert st["cinema"] is False and near(r.pos, 0.0) and r.blk.states["a"]["closed"] is True


def test_cinema_with_a_manual_move_hand_wins_then_cinema_again(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, profiles=PROF30)
    r.run(120, profile_set=2, **COOL)
    assert near(r.pos, 30.0)
    r.pos = 75.0  # moved by hand
    st = r.run(180, profile_set=2, **COOL)
    assert st["hand"] is True and st["cinema"] is True and st["pos_a"] is None and near(r.pos, 75.0)
    st = r.run(3700, profile_set=2, **COOL)  # the hand position is released
    assert st["hand"] is False and near(r.pos, 30.0) and st["cinema"] is True


def test_wind_during_cinema_and_after_it_cinema_again(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, profiles=PROF30, privacy_wind_delay_min=0.0)
    r.run(120, profile_set=2, **COOL)
    st = r.run(300, dt=10.0, profile_set=2, gust=60.0, **COOL)
    assert st["wind"] is True and near(r.pos, 100.0)
    st = r.run(3600, profile_set=2, gust=0.0, **COOL)
    assert st["wind"] is False and near(r.pos, 30.0) and st["cinema"] is True


def test_manual_position_ranks_above_the_wind_guard(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.run(120, gust=50.0, **COOL)  # wind: up
    assert r.out["status"]["wind"] is True and near(r.pos, 100.0)
    r.pos = 40.0  # moved by hand in the wind
    st = r.run(180, gust=50.0, **COOL)
    assert st["wind"] is True and st["hand"] is True and st["pos_a"] is None and near(r.pos, 40.0)
    assert st["why_a"] == texts_for("en")["why_wind_hand"]
    assert r.out["push"]["message"] == texts_for("en")["wind_hand"]
    st = r.step(30, gust=50.0, auto=True, **COOL)  # the hand position ends: wind applies at once
    assert st["hand"] is False and st["wind"] is True and near(r.pos, 100.0)


def test_hand_before_the_wind_is_kept_and_wind_applies_after_the_release(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.pos = 60.0
    st = r.run(180, **COOL)
    assert st["hand"] is True
    st = r.run(300, gust=50.0, **COOL)
    assert st["wind"] is True and st["hand"] is True and near(r.pos, 60.0)
    st = r.run(3700, gust=50.0, **COOL)  # released by the timer: the wind guard drives it up
    assert st["hand"] is False and st["wind"] is True and near(r.pos, 100.0)
    st = r.run(3600, gust=0.0, **COOL)
    assert st["wind"] is False and near(r.pos, 100.0)


# --- hand_wind_max_h / hand_end_on_leave -----------------------------------------------------
HW = {"gust": 60.0, "presence": True, **COOL}


def hand_in_wind(berlin: None, **extra: Any) -> Rig:  # noqa: F811
    r = rig(berlin, {**CFG, **extra})
    r.run(120, **HW)  # wind: up
    r.pos = 40.0  # moved by hand in the wind
    st = r.run(180, **HW)
    assert st["wind"] is True and st["hand"] is True and near(r.pos, 40.0)
    return r


def test_hand_ends_after_the_wind_limit_and_the_wind_guard_applies(berlin: None) -> None:  # noqa: F811
    r = hand_in_wind(berlin)  # default 4 h
    st = r.run(3 * 3600, **HW)
    assert st["hand"] is True and near(r.pos, 40.0)
    st = r.run(3600, **HW)
    assert st["hand"] is False and st["wind"] is True and near(r.pos, 100.0)
    assert r.out["push"]["message"] == texts_for("en")["wind"].replace("{gust}", "60")


def test_hand_wind_limit_zero_is_unlimited(berlin: None) -> None:  # noqa: F811
    r = hand_in_wind(berlin, hand_wind_max_h=0)
    st = r.run(10 * 3600, **HW)
    assert st["hand"] is True and near(r.pos, 40.0)


def test_hand_wind_counter_resets_when_the_wind_ends(berlin: None) -> None:  # noqa: F811
    r = hand_in_wind(berlin)
    r.run(3 * 3600, **HW)  # 3 h of wind
    r.run(2 * 3600, **{**HW, "gust": 0.0})  # wind guard over (hand kept)
    st = r.run(3 * 3600, **HW)  # 3 h more: counter started again
    assert st["hand"] is True and near(r.pos, 40.0)
    st = r.run(3600 + 60, **HW)
    assert st["hand"] is False and near(r.pos, 100.0)


def leave_setup(berlin: None, **extra: Any) -> Rig:  # noqa: F811
    r = rig(berlin, {**CFG, **extra})
    r.pos = 60.0
    st = r.run(180, presence=True, **COOL)
    assert st["hand"] is True and near(r.pos, 60.0)
    return r


def test_leaving_the_home_zone_ends_the_hand_position(berlin: None) -> None:  # noqa: F811
    r = leave_setup(berlin)
    warm = {"t_max": 30.0, "t_room": 30.0}
    st = r.run(2400, home=0.0, **warm)  # t_away_min 5, shading delay t_on_min
    assert st["hand"] is False and st["shade"] is True and near(r.pos, 0.0)


def test_leaving_keeps_the_hand_position_when_the_setting_is_off(berlin: None) -> None:  # noqa: F811
    r = leave_setup(berlin, hand_end_on_leave=False)
    st = r.run(900, home=0.0, **COOL)
    assert st["hand"] is True and near(r.pos, 60.0)


def test_leaving_does_not_end_the_privacy_hold(berlin: None) -> None:  # noqa: F811
    r = rig(berlin)
    r.step(1.0, privacy=True, **COOL)
    r.step(1.0, privacy=False, **COOL)
    r.step(1.0, privacy=True, **COOL)
    st = r.run(1200, privacy=True, home=0.0, **COOL)
    assert st["privacy_hand"] is True


def test_close_wins_over_the_profile_hold(berlin: None) -> None:  # noqa: F811
    """Unlike the manual privacy hold, a rising edge at ``close`` is not blocked by a profile
    hold (privacy / night close must work): down, slats closed, also with hold_pos > 0."""
    prof = [{"name": "dim", "set": {"hold_closed": True, "hold_pos": 30, "hold_tilt": 50}}]
    r = rig(berlin, profiles=prof)
    st = r.run(180, profile=1, **COOL)
    assert st["cinema"] is True and r.pos == 30.0
    r.step(30.0, profile=1, close=True, **COOL)
    st = r.run(60, profile=1, close=True, **COOL)
    assert st["cinema"] is True and r.pos == 0.0 and st["tilt_a"] in (0.0, 0.4)


# --- wind_hard_max: the hard gust limit wins over a manual position ---------------------------
def test_hard_limit_off_by_default_hand_stays(berlin: None) -> None:  # noqa: F811
    r = hand_in_wind(berlin)
    st = r.run(600, **{**HW, "gust": 200.0})
    assert st["hand"] is True and near(r.pos, 40.0)


def test_hard_limit_drives_up_over_a_manual_position_and_returns(berlin: None) -> None:  # noqa: F811
    r = hand_in_wind(berlin, wind_hard_max=80.0)
    st = r.run(120, **{**HW, "gust": 60.0})  # between wind and hard limit: hand stays
    assert st["hand"] is True and near(r.pos, 40.0)
    st = r.run(120, **{**HW, "gust": 90.0})
    assert st["hand"] is True and near(r.pos, 100.0)
    assert r.out["push"]["message"] == texts_for("en")["wind"].replace("{gust}", "90")
    r.run(600, **{**HW, "gust": 65.0})  # below the limit but above limit - 10: still up
    assert near(r.pos, 100.0)
    st = r.run(25 * 60, **{**HW, "gust": 30.0})  # gone for t_wind_min: back to the hand position
    assert st["hand"] is True and near(r.pos, 40.0)


def test_hard_limit_without_a_manual_position_is_just_the_wind_guard(berlin: None) -> None:  # noqa: F811
    r = rig(berlin, {**CFG, "wind_hard_max": 80.0})
    st = r.run(120, **{**HW, "gust": 90.0})
    assert st["wind"] is True and st["hand"] is False and near(r.pos, 100.0)
    st = r.run(40 * 60, **{**HW, "gust": 0.0})
    assert st["wind"] is False


def test_hard_limit_fires_without_the_normal_wind_limit(berlin: None) -> None:  # noqa: F811
    r = rig(
        berlin, {**CFG, "wind_max_present": 200.0, "wind_max_absent": 200.0, "wind_hard_max": 80.0}
    )
    r.pos = 40.0
    st = r.run(180, presence=True, gust=10.0, **COOL)
    assert st["hand"] is True and near(r.pos, 40.0)
    r.run(120, presence=True, gust=90.0, **COOL)
    assert near(r.pos, 100.0)


def test_limits_that_look_like_m_per_s_are_logged_once(berlin: None, caplog: Any) -> None:  # noqa: F811
    caplog.set_level("INFO")
    r = rig(berlin, {**CFG, "wind_max_present": 15.0, "wind_max_absent": 10.0})
    r.run(120, **COOL)
    assert sum("Wind unit?" in m for m in caplog.messages) == 1
    caplog.clear()
    r2 = rig(berlin, {**CFG, "wind_max_present": 55.0, "wind_max_absent": 40.0})
    r2.run(120, **COOL)
    assert not any("Wind unit?" in m for m in caplog.messages)


def _tilted_rig(berlin: None) -> Rig:  # noqa: F811
    r = rig(berlin)
    r.run(1800, t_max=30.0, t_room=30.0)  # shading
    st = r.run(3600, **COOL)  # shading over: stays down, slats tilt_after
    assert st["shade"] is False and r.blk.states["a"]["tilted"] is True
    return r


def test_profile_hold_beats_the_tilted_state_and_hands_back(berlin: None) -> None:  # noqa: F811
    r = _tilted_rig(berlin)
    shade_pos = r.pos
    st = r.run(120, profile_set=2, **COOL)
    assert st["cinema"] is True and st["why_a"] == "[cinema] " + texts_for("en")["why_hold_closed"]
    assert r.pos == 0.0 and st["tilt_a"] in (0.0, 0.4)
    st = r.run(120, profile_set=-1, **COOL)  # profile off: the tilted state resumes
    assert st["cinema"] is False and r.blk.states["a"]["tilted"] is True
    assert round(r.pos) == round(shade_pos) and round(st["tilt_a"]) == 50


def test_privacy_hand_still_beats_the_profile_hold(berlin: None) -> None:  # noqa: F811
    r = _tilted_rig(berlin)
    r.run(120, profile_set=2, **COOL)
    st = r.run(120, profile_set=2, privacy=True, **COOL)  # manual privacy hold
    assert st["why_a"].endswith(texts_for("en")["why_privacy_hand"])
