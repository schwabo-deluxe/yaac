"""LIGHT_SCENE_MGR / LAMP time scene extensions: clock points (``at``) in a sunset curve, colour-only
points (``bri: "keep"``), trigger-started scenes (``START``, anchor ``trigger``) and the daily end
of the LAMP hand pause (``hand_reset_at``). Pure cores with explicit times plus end-to-end runs
with FakeClock."""

from __future__ import annotations

import zoneinfo
from datetime import date, timedelta
from typing import Any

import pytest

from custom_components.yaac.blocks import scene_mgr_core as sm
from custom_components.yaac.blocks.lamp import Lamp
from custom_components.yaac.blocks.lamp_core import Cfg as LampCfg
from custom_components.yaac.blocks.lamp_core import Ev as LampEv
from custom_components.yaac.blocks.lamp_core import LampLogic, parse_claim
from custom_components.yaac.blocks.light_scene_mgr import LightSceneMgr
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.manager import Manager

from .test_light_scene_mgr import (
    ACT,
    CLR,
    END,
    LUX,
    PRES,
    SCENES,
    SCN,
    TAP,
    FakeIO,
    lamp,
    mgr_params,
    other,
    owner,
    room,
    setup,
)
from .test_light_scene_yield import LAMP, T0, Rig

DAY0 = cal.local(T0).date()
MID = cal.at(DAY0, (0, 0))
M0 = (T0 - MID) / 60.0
SUN_E = "input_number.yaac_test_sun"
START_E = "input_boolean.yaac_test_start"


def at_ts(h: int, m: int = 0, day: date = DAY0) -> float:
    return cal.at(day, (h, m))


def mgr_of(scenes: list[dict[str, Any]], **kw: Any) -> sm.MgrLogic:
    assert sm.check_scenes(scenes) == []
    return sm.MgrLogic(sm.Cfg(scenes=sm.parse_scenes(scenes), time_gate="always", **kw))


def tscene(curve: list[dict[str, Any]], anchor: str = "clock", **kw: Any) -> dict[str, Any]:
    return {"id": 1, "name": "T", "kind": "time", "anchor": anchor,
            "lamps": {LAMP: {"curve": curve}}, **kw}  # fmt: skip


def bri_at(logic: sm.MgrLogic, now: float, **ev: Any) -> float | None:
    out = logic.step(sm.Ev(now=now, **ev))
    return out.claims[0]["level"].get("bri") if out.claims else None


# -- 1. clock points ------------------------------------------------------------------------
SUNSET_END_22 = [{"t": 0, "bri": 10, "ct": 2000}, {"at": "22:00", "bri": 50, "ct": 3000}]


def test_clock_point_end_stays_at_22_while_the_start_follows_the_sunset() -> None:
    lg = mgr_of([tscene(SUNSET_END_22, "sunset")])
    # sunset 18:00: 240 min to 22:00; at 19:00 (60 min in) the level is 10 + 40 * 60 / 240 = 20
    assert bri_at(lg, at_ts(19), sunset=18.0) == 20.0
    # sunset 19:00: 180 min; at 19:30 (30 in) 10 + 40 * 30 / 180 = 16.67 -> 17
    assert bri_at(lg, at_ts(19, 30), sunset=19.0) == 17.0
    # the end is 22:00 in both: released right after
    assert bri_at(lg, at_ts(21, 59), sunset=19.0) is not None
    assert lg.step(sm.Ev(now=at_ts(22), sunset=19.0)).claims == []


def test_clock_point_before_the_point_before_is_clamped_to_it() -> None:
    pts = sm.parse_scenes([tscene(SUNSET_END_22, "sunset")])[1].lamps[LAMP]["curve"]
    base = at_ts(22, 30)  # sunset 22:30: 22:00 lies 30 minutes before the first point
    res = sm.resolve_curve(pts, DAY0, base)
    assert [p["t"] for p in res] == [0.0, 0.0]
    lg = mgr_of([tscene(SUNSET_END_22, "sunset")])
    assert lg.step(sm.Ev(now=at_ts(22, 31), sunset=22.5)).claims == []  # an empty window


def test_clock_points_in_a_clock_curve_and_mixed_with_t() -> None:
    curve = [{"at": "10:00", "bri": 0}, {"t": 12 * 60, "bri": 40}, {"at": "14:00", "bri": 20}]
    lg = mgr_of([tscene(curve)])
    assert bri_at(lg, at_ts(11)) == 20.0
    assert bri_at(lg, at_ts(13)) == 30.0
    assert lg.step(sm.Ev(now=at_ts(14))).claims == []


def test_clock_point_is_dst_safe() -> None:
    old = cal.SITE.tz
    cal.SITE.tz = zoneinfo.ZoneInfo("Europe/Berlin")
    try:
        day = date(2026, 3, 29)  # 02:00 -> 03:00: the day has 23 hours
        curve = [{"t": 0, "bri": 10}, {"at": "22:00", "bri": 50}]
        pts = sm.parse_scenes([tscene(curve)])[1].lamps[LAMP]["curve"]
        res = sm.resolve_curve(pts, day, cal.at(day, (0, 0)))
        assert res[1]["t"] == 21 * 60.0  # 22:00 local is 21 hours after midnight on this day
        lg = mgr_of([tscene(curve)])
        assert lg.step(sm.Ev(now=cal.at(day, (21, 59)))).claims != []
        assert lg.step(sm.Ev(now=cal.at(day, (22, 0)))).claims == []
        # the sunset anchor lies at that clock time on the day the clocks change, too
        lg = mgr_of([tscene([{"t": 0, "bri": 10}, {"t": 60, "bri": 20}], "sunset")])
        assert lg.step(sm.Ev(now=cal.at(day, (19, 30)), sunset=19.0)).claims != []
        assert lg.step(sm.Ev(now=cal.at(day, (20, 1)), sunset=19.0)).claims == []
    finally:
        cal.SITE.tz = old


def test_clock_point_after_midnight_belongs_to_the_next_day() -> None:
    curve = [{"t": 0, "bri": 10, "ct": 2000}, {"at": "22:00", "bri": 40, "ct": 3000},
             {"at": "00:30", "bri": 5, "ct": 2200}]  # fmt: skip
    assert sm.check_scenes([tscene(curve, "sunset")]) == []
    pts = sm.parse_scenes([tscene(curve, "sunset")])[1].lamps[LAMP]["curve"]
    res = sm.resolve_curve(pts, DAY0, at_ts(19))  # sunset 19:00
    assert [p["t"] for p in res] == [0.0, 180.0, 330.0]  # 00:30 is 5.5 h after 19:00
    lg = mgr_of([tscene(curve, "sunset")])
    assert bri_at(lg, at_ts(23), sunset=19.0) == 26.0  # on the way down from 40 to 5 (not clamped)
    day2 = DAY0 + timedelta(days=1)
    assert lg.step(sm.Ev(now=at_ts(0, 31, day2), sunset=19.0)).claims == []  # over after 00:30
    # a step back of less than 12 h is still a clamp, and unsorted clock points are rejected
    assert sm.check_scenes([tscene([{"at": "21:00", "bri": 1}, {"at": "20:00", "bri": 1}])]) != []
    assert sm.check_scenes([tscene([{"at": "22:00", "bri": 1}, {"at": "00:30", "bri": 1},
                                    {"at": "00:10", "bri": 1}])]) != []  # fmt: skip


def test_keep_segment_between_different_colour_modes_wakes_in_colour_steps() -> None:
    curve = [{"t": M0 - 10, "bri": "keep", "ct": 2000},
             {"t": M0 + 110, "bri": "keep", "rgb": [255, 100, 0]},
             {"t": M0 + 120, "bri": 10}]  # fmt: skip
    lg = mgr_of([tscene(curve)])
    out = lg.step(sm.Ev(now=T0))
    assert out.wake is not None and out.wake < 600.0  # not an hourly wake


def test_learned_time_colour_holds_in_a_colour_only_segment_too() -> None:
    lg = mgr_of([tscene(KEEP_CURVE)])
    sc = lg.cfg.scenes[1]
    lg.t_learned = {"1": {LAMP: {"sig": sm.time_sig(sc.lamps[LAMP]), "scale": 2.0,
                                 "col": {"ct": 2700}}}}  # fmt: skip
    out = lg.step(sm.Ev(now=T0))
    c = out.claims[0]
    assert c["keep_bri"] is True and c["level"] == {"ct": 2700}
    out = lg.step(sm.Ev(now=T0 + 31 * 60 + 30))  # the numeric segment has the same colour
    assert out.claims[0]["level"]["ct"] == 2700


def test_checks_for_clock_points() -> None:
    def chk(curve: list[dict[str, Any]], anchor: str = "sunset") -> list[str]:
        return sm.check_scenes([tscene(curve, anchor)])

    assert chk(SUNSET_END_22) == []
    assert chk([{"t": 0, "bri": 1}, {"at": "25:00", "bri": 1}]) != []
    assert chk([{"t": 0, "bri": 1}, {"at": "x", "bri": 1}]) != []
    assert chk([{"t": 0, "at": "20:00", "bri": 1}, {"t": 5, "bri": 1}]) == []  # at wins over t
    assert chk([{"at": "21:00", "bri": 1}, {"at": "20:00", "bri": 1}]) != []  # unsorted at
    assert chk([{"t": 0, "bri": 1}, {"at": "20:00", "bri": 1}], "trigger") != []
    assert chk([{"at": "20:00", "bri": 1}, {"t": 30, "bri": 1}], "clock") == []


def test_clock_point_scene_end_to_end_and_after_a_restart() -> None:
    end = cal.local(T0 + 70 * 60)
    end_hm = f"{end.hour:02d}:{end.minute:02d}"
    sc = [*SCENES, {"id": 4, "name": "E", "kind": "time", "anchor": "sunset",
                    "lamps": {"a": {"curve": [{"t": 0, "bri": 10, "ct": 2000},
                                              {"at": end_hm, "bri": 50, "ct": 3000}]}}}]  # fmt: skip
    sun_h = (M0 + 10) / 60.0
    mgr, io, clock = boot_ext(sc, sun=str(sun_h))
    clock.advance(11 * 60)
    assert lamp(mgr, "a")["brightness_pct"] in (10, 11)
    kept = {pid: mgr.plans[pid].runtime.retained_states(every=True) for pid in ("room", "other")}  # type: ignore[union-attr]
    mgr2, io2, clock2 = boot_ext(sc, sun=str(sun_h), retained=kept)
    clock2.advance(40 * 60)
    assert 25 <= lamp(mgr2, "a")["brightness_pct"] <= 36
    clock2.advance(35 * 60)  # past the clock end
    assert owner(mgr2, "a") == ""


# -- 2. colour-only points ------------------------------------------------------------------
KEEP_CURVE = [
    {"t": M0 - 10, "bri": "keep", "rgb": [255, 134, 44]},
    {"t": M0 + 30, "bri": "keep", "rgb": [255, 100, 0]},
    {"t": M0 + 31, "bri": 30, "rgb": [255, 100, 0]},
    {"t": M0 + 91, "bri": 10, "rgb": [255, 0, 0]},
]


def test_keep_point_gives_a_colour_only_claim() -> None:
    lg = mgr_of([tscene(KEEP_CURVE)])
    out = lg.step(sm.Ev(now=T0))
    (c,) = out.claims
    assert c["keep_bri"] is True and "bri" not in c["level"] and c["level"]["rgb"][1] < 134
    assert out.status["time"]["1"][LAMP]["keep"] is True
    out = lg.step(sm.Ev(now=T0 + 25 * 60))  # the colour moves on, still colour only
    assert out.claims[0]["keep_bri"] is True and 100 <= out.claims[0]["level"]["rgb"][1] < 120
    out = lg.step(sm.Ev(now=T0 + 31 * 60 + 30))  # numeric segment: brightness 30 -> 10
    c = out.claims[0]
    assert "keep_bri" not in c and c["level"]["bri"] == 30.0


def test_keep_point_checks() -> None:
    def chk(curve: list[dict[str, Any]]) -> list[str]:
        return sm.check_scenes([tscene(curve)])

    assert chk(KEEP_CURVE) == []
    assert chk([{"t": 0, "bri": "keep"}, {"t": 5, "bri": 10}]) != []  # no colour
    assert chk([{"t": 0, "bri": "keep", "ct": 2000, "rgb": [1, 2, 3]}, {"t": 5, "bri": 10}]) != []
    assert chk([{"t": 0, "bri": "kep", "ct": 2000}, {"t": 5, "bri": 10}]) != []
    assert chk([{"t": 0, "bri": None}, {"t": 5, "bri": "keep", "ct": 2000}]) != []
    manual = [{"id": 1, "kind": "manual", "lamps": {"a": {"bri": "keep", "ct": 2000}}}]
    assert sm.check_scenes(manual) != []  # only in a time curve


def test_keep_point_is_not_adopted_and_does_not_cap_the_automatic_scene() -> None:
    lg = mgr_of([tscene(KEEP_CURVE)])
    lg.step(sm.Ev(now=T0))
    msg = {"scene": 1, "lamp": LAMP, "level": {"bri": 50.0}}
    assert lg.step(sm.Ev(now=T0 + 1, learn=[msg])).why == "learn_time"
    assert lg.t_adapt == {}


def test_parse_claim_for_colour_only() -> None:
    base = {"src": "x", "source": "s", "scene": 1, "kind": "time", "keep_bri": True}
    assert parse_claim({**base, "level": {"bri": 50}}) is None  # a colour is needed
    assert parse_claim({**base, "level": {}}) is None
    c = parse_claim({**base, "level": {"bri": 70, "ct": 2200}})  # a brightness is dropped
    assert c is not None and c.level == {"ct": 2200}
    assert c.to_dict()["keep_bri"] is True


def lev(on: bool, bri: float = 40) -> dict[str, Any]:
    return {"on": on, "bri": bri if on else 0, "mode": "ct", "ct": 3000, "hs": None, "rgb": None}


def test_lamp_applies_a_colour_only_claim_only_while_on_and_keeps_the_brightness() -> None:
    lg = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    raw = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "prio": 10.0,
           "level": {"rgb": [255, 100, 0]}, "keep_bri": True, "ts": T0}  # fmt: skip
    out = lg.step(LampEv(now=T0, state=lev(False), claims=[raw]))
    assert out.data is None and out.owner == "" and lg.owned is False  # off lamp: not switched on
    out = lg.step(LampEv(now=T0 + 20, state=lev(True, 40), claims=[raw]))  # switched on by hand
    assert out.data["brightness_pct"] == 40 and out.data["rgb_color"] == [255, 100, 0]
    assert out.owner == "m:1"
    raw2 = {**raw, "level": {"rgb": [255, 50, 0]}}
    out = lg.step(LampEv(now=T0 + 40, state=lev(True, 40), claims=[raw2]))
    assert out.data["brightness_pct"] == 40 and out.data["rgb_color"] == [255, 50, 0]
    # switched off by hand: a hand change (the claim is paused), the lamp is not switched on again
    for k in range(1, 8):
        out = lg.step(LampEv(now=T0 + 40 + 10 * k, state=lev(False), claims=[raw2]))
    assert out.hand is True and out.owner == "" and out.why == "hand" and out.bri == 0.0


def test_keep_claim_end_to_end_waits_for_the_lamp_to_be_on() -> None:
    sc = [*SCENES, {"id": 4, "name": "K", "kind": "time", "lamps": {"a": {"curve": KEEP_CURVE}}}]
    mgr, io, clock = boot_ext(sc)
    io.set(ACT, "0")
    clock.advance(11 * 60)
    cl = [c for c in bus(mgr) if c["lamp"] == "a"]
    assert len(cl) == 1 and cl[0]["keep_bri"] is True
    assert lamp(mgr, "a") is None and owner(mgr, "a") == ""  # lamp off: nothing written
    io.set(ACT, "40")  # somebody switches the lamp on
    clock.advance(1)
    la = lamp(mgr, "a")
    assert la["brightness_pct"] == 40 and la["rgb_color"][1] < 134
    assert owner(mgr, "a") == "room/m:4"
    clock.advance(14 * 60)
    la = lamp(mgr, "a")
    assert la["brightness_pct"] == 40 and 100 <= la["rgb_color"][1] < 125  # colour moved on


# -- 3. start trigger ------------------------------------------------------------------------
TRIG = [{"t": 0, "bri": 10, "ct": 2000}, {"t": 30, "bri": 50, "ct": 3000}]


def trig_logic(**kw: Any) -> sm.MgrLogic:
    return mgr_of([tscene(TRIG, "trigger", **kw)])


def test_trigger_scene_waits_for_the_first_rising_edge_in_the_window() -> None:
    lg = trig_logic(window={"from": "04:00", "to": "07:00"})
    t = at_ts(5)
    assert lg.step(sm.Ev(now=t, start=False)).claims == []  # not started: no claim
    assert lg.step(sm.Ev(now=t + 600, start=False)).claims == []
    out = lg.step(sm.Ev(now=t + 3600, start=True))  # 06:00 edge
    assert out.claims[0]["level"]["bri"] == 10.0 and out.claims[0]["ts"] == t + 3600
    assert bri_at(lg, t + 3600 + 900, start=True) == 30.0
    # the second edge the same day does not restart the curve
    lg.step(sm.Ev(now=t + 3600 + 1000, start=False))
    out = lg.step(sm.Ev(now=t + 3600 + 1100, start=True))
    assert out.claims[0]["ts"] == t + 3600
    assert lg.step(sm.Ev(now=t + 3600 + 1801, start=True)).claims == []  # curve over


def test_trigger_start_true_at_the_first_run_inside_the_window_starts() -> None:
    lg = trig_logic(window={"from": "04:00", "to": "07:00"})
    assert lg.step(sm.Ev(now=at_ts(5), start=True)).claims != []  # level-triggered, once per day


def test_trigger_window_is_checked_and_nothing_is_consumed_outside() -> None:
    lg = trig_logic(window={"from": "04:00", "to": "07:00"})
    assert lg.step(sm.Ev(now=at_ts(3, 5), start=True)).claims == []  # before the window
    assert lg.step(sm.Ev(now=at_ts(7, 5), start=True)).claims == []  # after it
    lg2 = trig_logic(window={"from": "04:00", "to": "07:00"})
    # START is already true when the window opens: that is the start (not consumed before)
    assert lg2.step(sm.Ev(now=at_ts(3, 59), start=True)).claims == []
    out = lg2.step(sm.Ev(now=at_ts(4, 0), start=True))
    assert out.claims != [] and out.claims[0]["ts"] == at_ts(4, 0)


def test_trigger_edge_while_the_gate_or_en_blocks_is_not_consumed() -> None:
    scenes = [tscene(TRIG, "trigger")]
    lg = sm.MgrLogic(sm.Cfg(scenes=sm.parse_scenes(scenes), time_gate="house"))
    away = {"known": True, "mode": "away", "class": "away"}
    t = at_ts(5)
    assert lg.step(sm.Ev(now=t, start=True, house=away)).claims == []  # gate blocks: no run
    assert lg.trig == {}
    out = lg.step(sm.Ev(now=t + 60, start=True))  # present again, START still true
    assert out.claims != [] and out.claims[0]["ts"] == t + 60


def test_trigger_run_past_midnight_is_not_restarted_by_the_next_day() -> None:
    curve = [{"t": 0, "bri": 10, "ct": 2000}, {"t": 120, "bri": 50, "ct": 3000}]
    lg = mgr_of([tscene(curve, "trigger")])
    t = at_ts(23)
    assert lg.step(sm.Ev(now=t, start=True)).claims[0]["ts"] == t
    # 00:30 the next day: the new local day, the run is still going (ends 01:00)
    out = lg.step(sm.Ev(now=t + 5400, start=True))
    assert out.claims != [] and out.claims[0]["ts"] == t
    # after it ended the next day's start is a new run
    out = lg.step(sm.Ev(now=t + 3 * 3600, start=True))
    assert out.claims != [] and out.claims[0]["ts"] == t + 3 * 3600


def test_trigger_window_until_sunrise_uses_the_rise_input_not_the_sunset() -> None:
    lg = trig_logic(window={"from": "04:00", "to": "sunrise"})
    kw = {"sunset": 21.0, "sunrise": 7.5}  # sunset input 21:00, sunrise 07:30
    assert lg.step(sm.Ev(now=at_ts(7, 32), start=True, **kw)).claims == []
    assert lg.step(sm.Ev(now=at_ts(7, 20), start=True, **kw)).claims != []
    lg = trig_logic(window={"from": "04:00", "to": "sun"})  # the old name is an alias
    assert sm.parse_window({"from": "04:00", "to": "sun"}) == (240.0, "sunrise")
    assert lg.step(sm.Ev(now=at_ts(7, 32), start=True, **kw)).claims == []
    assert lg.step(sm.Ev(now=at_ts(6, 0), start=True, **kw)).claims != []
    # without RISE the fallback is 07:00
    lg = trig_logic(window={"from": "04:00", "to": "sunrise"})
    assert lg.step(sm.Ev(now=at_ts(7, 10), start=True)).claims == []


def test_trigger_once_per_day_and_again_the_next_day_and_en_gate() -> None:
    lg = trig_logic()
    t = at_ts(5)
    lg.step(sm.Ev(now=t, start=False))
    lg.step(sm.Ev(now=t + 1, start=True, en=False))  # disabled: no start
    assert lg.trig == {}
    lg.step(sm.Ev(now=t + 2, start=False))
    assert lg.step(sm.Ev(now=t + 3, start=True)).claims != []
    lg.step(sm.Ev(now=t + 4000, start=False))
    assert lg.step(sm.Ev(now=t + 4001, start=True)).claims == []  # same day, curve over
    lg.step(sm.Ev(now=t + 86400, start=False))
    out = lg.step(sm.Ev(now=t + 86401, start=True))
    assert out.claims != [] and out.claims[0]["ts"] == t + 86401
    assert out.status["trigger"]["1"] == t + 86401


def test_trigger_days_filter_and_removed_scene() -> None:
    wd = cal.local(at_ts(5)).weekday()
    other_day = ("Mo", "Di", "Mi", "Do", "Fr", "Sa", "So")[(wd + 2) % 7]
    lg = trig_logic(days=other_day)
    lg.step(sm.Ev(now=at_ts(5), start=False))
    assert lg.step(sm.Ev(now=at_ts(5, 1), start=True)).claims == []
    lg = trig_logic()
    lg.step(sm.Ev(now=at_ts(5), start=False))
    lg.step(sm.Ev(now=at_ts(5, 1), start=True))
    assert "1" in lg.trig
    lg.cfg = sm.Cfg(scenes={}, time_gate="always")
    lg.step(sm.Ev(now=at_ts(5, 2), start=True))
    assert lg.trig == {}


def test_trigger_run_survives_a_restart() -> None:
    lg = trig_logic()
    t = at_ts(5)
    lg.step(sm.Ev(now=t, start=False))
    lg.step(sm.Ev(now=t + 10, start=True))
    st = lg.get_state()
    lg2 = trig_logic()
    lg2.set_state(st)
    out = lg2.step(sm.Ev(now=t + 910, start=True))  # START still true: no new edge
    assert out.claims[0]["level"]["bri"] == 30.0 and out.claims[0]["ts"] == t + 10
    lg2.step(sm.Ev(now=t + 920, start=False))
    assert lg2.step(sm.Ev(now=t + 930, start=True)).claims[0]["ts"] == t + 10  # once a day


def test_trigger_checks() -> None:
    assert sm.check_scenes([tscene(TRIG, "trigger", window={"from": "04:00", "to": "sun"})]) == []
    assert sm.check_scenes([tscene(TRIG, "trigger")]) == []
    assert sm.check_scenes([tscene(TRIG, "trigger", window={"from": "4pm"})]) != []
    assert sm.check_scenes([tscene(TRIG, "clock", window={"from": "04:00"})]) != []
    assert sm.check_scenes([tscene([{"t": -5, "bri": 1}, {"t": 5, "bri": 1}], "trigger")]) != []


def test_trigger_end_to_end_with_the_start_input_and_a_restart() -> None:
    sc = [*SCENES, {"id": 4, "name": "M", "kind": "time", "anchor": "trigger",
                    "lamps": {"a": {"curve": TRIG}}}]  # fmt: skip
    mgr, io, clock = boot_ext(sc, start=True)
    clock.advance(60)
    assert bus(mgr) == [] and owner(mgr, "a") == ""  # before the trigger: no claim
    io.set(START_E, "on")
    clock.advance(1)
    assert lamp(mgr, "a")["brightness_pct"] == 10 and owner(mgr, "a") == "room/m:4"
    clock.advance(10 * 60)
    kept = {pid: mgr.plans[pid].runtime.retained_states(every=True) for pid in ("room", "other")}  # type: ignore[union-attr]
    clock.advance(5 * 60)
    assert 29 <= lamp(mgr, "a")["brightness_pct"] <= 31
    # restart with START still on: no new edge, the curve goes on from the retained start
    mgr2, io2, clock2 = boot_ext(sc, start=True, start_on=True, retained=kept)
    clock2.advance(16 * 60 + 1)  # (a new clock: 15 minutes after the retained start)
    assert 29 <= lamp(mgr2, "a")["brightness_pct"] <= 31
    clock2.advance(20 * 60)  # over
    assert owner(mgr2, "a") == ""
    io2.set(START_E, "off")
    clock2.advance(1)
    io2.set(START_E, "on")
    clock2.advance(1)
    assert bus(mgr2) == []  # once per day
    clock2.advance(86400)
    io2.set(START_E, "off")
    clock2.advance(1)
    io2.set(START_E, "on")
    clock2.advance(1)
    assert lamp(mgr2, "a")["brightness_pct"] == 10  # the next day it starts again


# -- 4. LAMP daily hand reset ----------------------------------------------------------------
HOLD = [{"t": M0 - 30, "bri": 15, "ct": 2000}, {"t": M0 + 20 * 60, "bri": 15, "ct": 2000}]


def hand_rig(reset: float | None, hand_bri: float = 0.0) -> Rig:
    r = Rig(("time", mgr_of([tscene(HOLD)])))
    r.lamp = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0, hand_reset=reset))
    out = r.run()
    assert out.bri == 15
    r.show(15, 2000)
    r.run(dt=20.0)
    r.hand(hand_bri)  # off / dimmed by hand: not adopted, the time claim is paused
    assert r.lamp.paused is True
    return r


def test_hand_pause_ends_at_the_reset_time_once_a_day() -> None:
    r = hand_rig(22.0, 30)  # changed to 30 % by hand
    out = r.run(dt=3600.0)  # 15:00 -> still paused
    assert out.hand is True
    out = r.run(dt=8 * 3600.0)  # past 22:00
    assert out.hand is False and r.lamp.paused is False and out.owner == "time:1"  # the claim again
    r.show(15, 2000)
    r.run(dt=20.0)
    r.hand(40)  # a new hand change the same evening stays until the next reset
    assert r.lamp.paused is True
    out = r.run(dt=3600.0)
    assert out.hand is True
    out = r.run(dt=23 * 3600.0)  # next day 22:00 passed
    assert out.hand is False and out.owner == "time:1"


def test_no_reset_without_the_parameter_and_a_restart_does_not_reset_early() -> None:
    r = hand_rig(None)
    assert r.run(dt=20 * 3600.0).hand is True
    r = hand_rig(22.0)
    state = r.lamp.get_state()
    lg2 = LampLogic(LampCfg(lamp=LAMP, hand_reset=22.0))
    lg2.set_state(state)
    r.lamp = lg2
    assert r.run(dt=3600.0).hand is True  # before 22:00: retained pause stays
    assert r.run(dt=9 * 3600.0).hand is False  # a restart does not forget the reset time


def test_hand_reset_param_checks_and_parse() -> None:
    assert Lamp.check_params({"lamp": "x", "hand_reset_at": "04:00"}) == []
    assert Lamp.check_params({"lamp": "x", "hand_reset_at": ""}) == []
    assert Lamp.check_params({"lamp": "x", "hand_reset_at": "25:00"}) != []
    assert Lamp._reset_hours("04:30") == 4.5 and Lamp._reset_hours("") is None


def test_daily_reset_keeps_a_lamp_switched_off_by_hand_off_until_a_new_start() -> None:
    r = hand_rig(22.0)
    out = r.run(dt=9 * 3600.0)  # 22:00 passed, the time claim (until the end of the window) runs
    assert out.hand is False and out.bri == 0.0 and out.owner == ""
    out = r.run(dt=3600.0)  # the claim changes nothing, the lamp stays off
    assert out.bri == 0.0 and r.lamp.owned is False
    # a new start of the scene (a new ts) holds the lamp again
    later = r.t + 7200.0
    r.mgrs["time"] = mgr_of([tscene([{"t": (later - MID) / 60.0 - 5, "bri": 20, "ct": 2000},
                                     {"t": (later - MID) / 60.0 + 600, "bri": 20, "ct": 2000}])])  # fmt: skip
    out = r.run(dt=7200.0)
    assert out.bri == 20.0


# -- 5. keep claims: ownership, hand changes, other claims -------------------------------------
def rgb_state(on: bool, bri: float = 40) -> dict[str, Any]:
    return {"on": on, "bri": bri if on else 0, "mode": "rgb", "ct": None, "hs": None,
            "rgb": [255, 100, 0] if on else None}  # fmt: skip


KEEP_RAW = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "prio": 10.0,
            "level": {"rgb": [255, 100, 0]}, "keep_bri": True, "ts": T0}  # fmt: skip


def keep_lamp() -> LampLogic:
    return LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))


def test_keep_claim_end_releases_the_lamp_without_writing_the_base_back() -> None:
    lg = keep_lamp()
    out = lg.step(LampEv(now=T0, state=lev(True, 80), claims=[KEEP_RAW]))
    assert out.owner == "m:1" and lg.owned and lg.keep_owned
    first = out.data
    out = lg.step(LampEv(now=T0 + 3600, state=rgb_state(True, 80), claims=[]))  # scene over
    assert lg.owned is False and out.owner == "" and out.data == first  # (no new write)


def test_keep_claim_end_after_the_user_dimmed_does_not_jump_back_to_the_old_level() -> None:
    lg = keep_lamp()
    first = lg.step(LampEv(now=T0, state=lev(True, 80), claims=[KEEP_RAW])).data
    for k in range(1, 8):  # the user dims to 30 %: taken over silently
        out = lg.step(LampEv(now=T0 + 10 * k, state=rgb_state(True, 30), claims=[KEEP_RAW]))
    assert out.hand is False and out.ask is False and lg.paused is False
    assert lg.exp_bri == 30.0
    out = lg.step(LampEv(now=T0 + 300, state=rgb_state(True, 30), claims=[]))
    assert lg.owned is False and out.data == first and lg.base != {"bri": 80.0}


def test_hand_off_during_a_keep_claim_stays_off_when_the_claim_ends() -> None:
    lg = keep_lamp()
    lg.step(LampEv(now=T0, state=lev(True, 80), claims=[KEEP_RAW]))
    for k in range(1, 9):
        out = lg.step(LampEv(now=T0 + 10 * k, state=rgb_state(False), claims=[KEEP_RAW]))
    assert out.hand is True and out.bri == 0.0 and lg.base == {"bri": 0.0}
    off = out.data
    out = lg.step(LampEv(now=T0 + 3600, state=rgb_state(False), claims=[]))
    assert out.bri == 0.0 and lg.owned is False and out.data == off  # (nothing is written)


def test_hand_off_during_a_keep_claim_is_not_undone_by_the_daily_reset() -> None:
    lg = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0, hand_reset=22.0))
    day = cal.local(T0).date()
    t = cal.at(day, (12, 0))
    raw = {**KEEP_RAW, "ts": t}
    lg.step(LampEv(now=t, state=lev(True, 80), claims=[raw]))
    lg.reset_done = cal.at(day, (4, 0))  # (the first run only notes the time)
    for k in range(1, 9):
        lg.step(LampEv(now=t + 10 * k, state=rgb_state(False), claims=[raw]))
    assert lg.paused is True
    out = lg.step(LampEv(now=cal.at(day, (22, 1)), state=rgb_state(False), claims=[raw]))
    assert out.hand is False and out.bri == 0.0 and lg.owned is False


def test_keep_claim_does_not_keep_a_lamp_that_another_claim_switched_on() -> None:
    lg = keep_lamp()
    auto = {"src": "m", "source": "auto", "scene": 2, "kind": "auto", "prio": 20.0,
            "level": {"bri": 60}, "ts": T0}  # fmt: skip
    out = lg.step(LampEv(now=T0, state=lev(False), claims=[auto, KEEP_RAW]))
    assert out.owner == "m:2" and out.bri == 60.0
    out = lg.step(LampEv(now=T0 + 30, state=lev(True, 60), claims=[auto, KEEP_RAW]))
    assert out.owner == "m:2"
    out = lg.step(LampEv(now=T0 + 600, state=lev(True, 60), claims=[KEEP_RAW]))  # motion over
    assert out.bri == 0.0 and out.owner == ""  # back to the base (off), not kept on at 60 %
    # a preview does not make the lamp "on without us" either
    lg2 = keep_lamp()
    lg2.set_preview({"bri": 50}, T0 + 10)
    lg2.step(LampEv(now=T0, state=lev(False), claims=[KEEP_RAW]))
    out = lg2.step(LampEv(now=T0 + 20, state=lev(True, 50), claims=[KEEP_RAW]))
    assert out.bri == 0.0


# -- helpers for the end-to-end tests ------------------------------------------------------------
def bus(mgr: Manager) -> list[dict[str, Any]]:
    return mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"]  # type: ignore[union-attr, no-any-return]


def boot_ext(
    scenes: list[dict[str, Any]],
    sun: str | None = None,
    retained: dict[str, Any] | None = None,
    start: bool = False,
    start_on: bool = False,
) -> tuple[Manager, FakeIO, Any]:
    mgr, io, clock, _ = setup()
    clock.advance(T0)
    io.set(PRES, "off")
    io.set(LUX, "10")
    for e in (TAP, END, CLR):
        io.set(e, "off")
    io.set(SCN, "0")
    plan = room(scenes=scenes)
    if sun is not None:
        io.set(SUN_E, sun)
        plan["blocks"].append({"id": "sun", "type": "IN_REAL", "params": {"entity_id": SUN_E}})
        plan["wires"].append({"from": ["sun", "OUT"], "to": ["m", "SUN"]})
    if start:
        io.set(START_E, "on" if start_on else "off")
        plan["blocks"].append({"id": "st", "type": "IN_BOOL", "params": {"entity_id": START_E}})
        plan["wires"].append({"from": ["st", "OUT"], "to": ["m", "START"]})
    mgr.retained = retained or {}
    mgr.load([plan, other()])
    mgr.start()
    return mgr, io, clock


def test_manager_params_accept_the_new_scene_forms() -> None:
    sc = [*SCENES, {"id": 4, "kind": "time", "anchor": "trigger",
                    "window": {"from": "04:00", "to": "sun"},
                    "lamps": {"a": {"curve": [{"t": 0, "bri": "keep", "ct": 2000},
                                              {"t": 1, "bri": 10}]}}}]  # fmt: skip
    assert LightSceneMgr.check_params(mgr_params(scenes=sc)) == []
    assert "START" in LightSceneMgr.inputs and "RISE" in LightSceneMgr.inputs


@pytest.mark.parametrize("hm", ["00:00", "23:59"])
def test_clock_point_range(hm: str) -> None:
    assert sm.check_scenes([tscene([{"t": 0, "bri": 1}, {"at": hm, "bri": 1}], "sunset")]) == []


def test_learn_list_from_several_lamps_is_processed_once_per_message() -> None:
    mgr, _io, _clock = boot_ext(SCENES)
    blk: Any = mgr.plans["room"].runtime.blocks["m"]
    blk._in = lambda inp, name: inp.get(name)  # (the test feeds the port directly)
    mine = f"{blk.plan_id}/{blk.id}"
    a = {"src": mine, "scene": 1, "lamp": "a", "level": {"bri": 30.0}, "ts": 1.0}
    b = {"src": mine, "scene": 1, "lamp": "b", "level": {"bri": 40.0}, "ts": 2.0}
    assert blk._learn_msgs({"LEARN": [a, b]}) == [a, b]
    assert blk._learn_msgs({"LEARN": [a, b]}) == []  # the same list again: nothing new
    c = {**b, "level": {"bri": 50.0}, "ts": 3.0}
    assert blk._learn_msgs({"LEARN": [a, c]}) == [c]
