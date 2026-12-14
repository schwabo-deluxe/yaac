"""LIGHT_SCENE_MGR time scenes (light scenes v2, phase 3) and the level-less room-empty claim,
end to end with LAMP blocks (FakeClock): clock and sunset curves, the two-point form, SUN input
and fallback, days / active, the motion cap, the end of the curve, restart mid-curve, learning
that is ignored, and the curve checks."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as mcore
from custom_components.yaac.blocks.light_scene_mgr import LightSceneMgr
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.manager import Manager

from .test_light_scene_mgr import (
    CLR,
    END,
    LUX,
    PRES,
    SCENES,
    SCN,
    START,
    TAP,
    FakeIO,
    get,
    hand_change,
    lamp,
    mg,
    mgr_params,
    other,
    owner,
    pulse,
    room,
    setup,
)

SUN_E = "input_number.yaac_test_sun"
MIDNIGHT = cal.at(cal.local(START).date(), (0, 0))
M0 = (START - MIDNIGHT) / 60.0  # minutes after midnight at START
DAYS = ("Mo", "Di", "Mi", "Do", "Fr", "Sa", "So")


def a_claims(mgr: Manager) -> list[dict[str, Any]]:
    cl = mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"]  # type: ignore[union-attr]
    return [c for c in cl if c["lamp"] == "a"]


def evening(anchor: str = "clock", t0: float = 10.0, **kw: Any) -> list[dict[str, Any]]:
    """Time scene 4: lamp a from 10 % / 2000 K to 50 % / 3000 K over an hour, lamp c 20 -> 0."""
    base = M0 if anchor == "clock" else 0.0
    return [
        *SCENES,
        {"id": 4, "name": "Evening", "kind": "time", "anchor": anchor, **kw,
         "lamps": {"a": {"curve": [{"t": base + t0, "bri": 10, "ct": 2000},
                                   {"t": base + t0 + 60, "bri": 50, "ct": 3000}]},
                   "c": {"curve": [{"t": base + t0, "bri": 20}, {"t": base + t0 + 60, "bri": 0}]}}},
    ]  # fmt: skip


def boot_time(
    scenes: list[dict[str, Any]], sun: str | None = None, retained: dict[str, Any] | None = None
) -> tuple[Manager, FakeIO, Any]:
    mgr, io, clock, _ = setup()
    clock.advance(START)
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
    mgr.retained = retained or {}
    mgr.load([plan, other()])
    mgr.start()
    return mgr, io, clock


# -- the room-empty claim has no level -----------------------------------------------------
def test_room_empty_claim_is_level_less_and_released_after_the_bus_delivery() -> None:
    mgr, io, clock, _ = setup()
    clock.advance(START)
    for e, v in ((PRES, "on"), (LUX, "10"), (TAP, "off"), (END, "off"), (CLR, "off"), (SCN, "0")):
        io.set(e, v)
    mgr.retained = {}
    mgr.load([room(), other()])
    mgr.start()
    clock.advance(1)
    io.set(PRES, "off")
    clock.advance(12)  # run-on (10 s) over
    (c,) = a_claims(mgr)
    assert c["room_empty"] is True and "level" not in c  # no bri-0 hold
    assert lamp(mgr, "a")["brightness_pct"] == 0  # the lamp goes back to its base at once
    clock.advance(5)
    assert a_claims(mgr) == [] and owner(mgr, "a") == ""


# -- clock curve ---------------------------------------------------------------------------
def test_clock_curve_dims_stepwise_and_the_end_releases() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(60)
    assert lamp(mgr, "a") is None and a_claims(mgr) == []  # not yet
    clock.advance(10 * 60)  # the curve starts: 10 %, 2000 K
    la = lamp(mgr, "a")
    assert la["brightness_pct"] == 10 and la["color_temp_kelvin"] == 2000
    assert owner(mgr, "a") == "room/m:4" and mg(mgr, "SCENE") == 0.0
    assert "Time scene" in mg(mgr, "WHY")
    seen = [la["brightness_pct"]]
    for _ in range(30):
        clock.advance(60)
        seen.append(lamp(mgr, "a")["brightness_pct"])
    assert seen == sorted(seen) and len(set(seen)) > 15  # many small steps, no jump
    assert max(b - a for a, b in zip(seen, seen[1:], strict=False)) <= 2
    assert 29 <= seen[-1] <= 31
    assert 2480 <= lamp(mgr, "a")["color_temp_kelvin"] <= 2520
    assert lamp(mgr, "c")["brightness_pct"] in (9, 10, 11)
    clock.advance(31 * 60)  # the end: released, the lamp goes back to its base (off)
    assert owner(mgr, "a") == "" and lamp(mgr, "a")["brightness_pct"] == 0
    assert a_claims(mgr) == []


def test_claim_is_resent_only_when_the_rounded_level_changes() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(11 * 60)
    seen: list[str] = []
    for _ in range(20):
        clock.advance(10)
        (c,) = a_claims(mgr)
        seen.append(repr(c["level"]))
    # 40 % in 60 min = one step per 90 s: 200 s show only a few different levels
    assert 2 <= len(set(seen)) <= 4


def test_two_point_form_from_to_over_a_duration() -> None:
    sc = [
        *SCENES,
        {"id": 4, "name": "Dim", "kind": "time",
         "lamps": {"a": {"from": {"bri": 80, "ct": 2700}, "to": {"bri": 20, "ct": 2700},
                         "start": M0, "duration": 30}}},
    ]  # fmt: skip
    mgr, io, clock = boot_time(sc)
    assert lamp(mgr, "a")["brightness_pct"] == 80
    clock.advance(15 * 60)
    assert lamp(mgr, "a")["brightness_pct"] == 50
    clock.advance(16 * 60)
    assert owner(mgr, "a") == ""


# -- sunset anchor -------------------------------------------------------------------------
def test_sunset_anchor_via_sun_input() -> None:
    sun_h = (M0 + 40) / 60.0  # sunset 40 minutes after START: curve (t = -30 .. +30) starts at +10
    mgr, io, clock = boot_time(evening("sunset", t0=-30), sun=str(sun_h))
    assert a_claims(mgr) == [] and mg(mgr, "STATUS")["sunset"] == "input"
    clock.advance(11 * 60)
    assert lamp(mgr, "a")["brightness_pct"] in (10, 11)
    io.set(SUN_E, str(sun_h + 0.5))  # sunset 30 minutes later: the curve shifts, lamp released
    clock.advance(1)
    assert a_claims(mgr) == []
    io.set(SUN_E, "unavailable")  # no valid value: the fallback 19:00
    clock.advance(1)
    assert mg(mgr, "STATUS")["sunset"] == "fallback"


def test_sunset_fallback_when_not_wired() -> None:
    mgr, io, clock = boot_time(evening("sunset", t0=-30))
    assert mg(mgr, "STATUS")["sunset"] == "fallback" and a_claims(mgr) == []
    to_1830 = cal.at(cal.local(START).date(), (18, 30)) - START
    clock.advance(to_1830 + 60)  # 18:31: the first point is 18:30 (19:00 - 30)
    assert lamp(mgr, "a")["brightness_pct"] in (10, 11)
    assert LightSceneMgr.check_params(mgr_params(sunset_fallback="25:00")) != []
    assert LightSceneMgr.check_params(mgr_params(sunset_fallback="20:15")) == []


def test_sunset_fallback_param_is_used() -> None:
    mgr, io, clock, _ = setup()
    clock.advance(START)
    for e, v in ((PRES, "off"), (LUX, "10"), (TAP, "off"), (END, "off"), (CLR, "off"), (SCN, "0")):
        io.set(e, v)
    mgr.retained = {}
    mgr.load([room(scenes=evening("sunset", t0=-30), sunset_fallback="20:00"), other()])
    mgr.start()
    clock.advance(cal.at(cal.local(START).date(), (19, 31)) - START)
    assert lamp(mgr, "a")["brightness_pct"] in (10, 11)  # 20:00 - 30 = 19:30


# -- priority and cap ----------------------------------------------------------------------
def test_motion_is_capped_by_the_curve_while_a_time_scene_is_active() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(11 * 60)
    io.set(PRES, "on")
    clock.advance(1)
    # the auto scene wants 60 % on lamp a: capped to the curve (about 10 %); lamp b has no curve
    assert lamp(mgr, "a")["brightness_pct"] <= 11
    assert owner(mgr, "a") == "room/m:1"
    assert lamp(mgr, "b")["brightness_pct"] == 40
    clock.advance(30 * 60)  # the curve rises: the cap rises with it
    assert 30 <= lamp(mgr, "a")["brightness_pct"] <= 33
    clock.advance(40 * 60)  # curve over: the full 60 %
    assert lamp(mgr, "a")["brightness_pct"] == 60


def test_manual_scene_is_not_capped() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(11 * 60)
    io.set(SCN, "3")  # Dinner, 45 % on lamp a, over the curve's 10 %
    clock.advance(1)
    assert lamp(mgr, "a")["brightness_pct"] == 45


def test_restart_mid_curve_resumes_at_the_right_level() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(40 * 60)
    kept = {pid: mgr.plans[pid].runtime.retained_states(every=True) for pid in ("room", "other")}  # type: ignore[union-attr]
    assert lamp(mgr, "a")["brightness_pct"] == 30
    mgr2, io2, clock2 = boot_time(evening(), retained=kept)
    clock2.advance(40 * 60)
    assert lamp(mgr2, "a")["brightness_pct"] == 30
    assert owner(mgr2, "a") == "room/m:4"


def test_days_and_active_window() -> None:
    wd = cal.local(START).weekday()
    mgr, io, clock = boot_time(evening(days=DAYS[(wd + 3) % 7]))
    clock.advance(20 * 60)
    assert a_claims(mgr) == []
    mgr, io, clock = boot_time(evening(days=DAYS[wd]))
    clock.advance(20 * 60)
    assert a_claims(mgr) != []
    mgr, io, clock = boot_time(evening(active=False))
    clock.advance(20 * 60)
    assert a_claims(mgr) == []


def test_learning_into_a_time_scene_scales_the_curve_and_off_is_refused() -> None:
    cfg = mcore.Cfg(scenes=mcore.parse_scenes(evening()))
    logic = mcore.MgrLogic(cfg)
    msg = {"scene": 4, "lamp": "a", "level": {"bri": 50.0}}
    res = logic.step(mcore.Ev(now=START + 11 * 60, learn=[msg]))
    assert res.why == "learned_time" and res.args["scene"] == "Evening"
    assert logic.learned == {} and res.status["learned"] == {}  # (not a fixed level)
    assert res.status["time_adapt"]["4"]["a"]["learned"] is True
    off = {**msg, "level": {"bri": 0.0}, "lamp": "c"}
    res = logic.step(mcore.Ev(now=START + 11 * 60 + 1, learn=[off]))
    assert res.why == "learn_time"
    # an auto scene still learns
    res = logic.step(mcore.Ev(now=START + 11 * 60 + 2, learn=[{**msg, "scene": 1}]))
    assert res.why == "learned" and logic.learned["1"]["a"]["level"] == {"bri": 50.0}


def test_hand_change_during_the_curve_is_adopted_and_the_curve_follows_it() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(11 * 60)
    hand_change(mgr, io, clock, 50)  # 10 % curve -> 50 %: factor 5
    assert mg(mgr, "STATUS")["learned"] == {}
    assert 4.0 < mg(mgr, "STATUS")["time_adapt"]["4"]["a"]["scale"] < 5.5
    assert get(mgr, "room", "la", "STATUS")["hand"] is True
    assert a_claims(mgr)[0]["follow"] is True
    clock.advance(10 * 60)  # the curve rises (about 17 %), scaled by 4.5: about 77 %
    assert 70 <= a_claims(mgr)[0]["level"]["bri"] <= 85
    assert 70 <= lamp(mgr, "a")["brightness_pct"] <= 85  # the lamp follows although hand-paused


def test_pulse_helper_is_importable() -> None:
    assert callable(pulse)


# -- checks --------------------------------------------------------------------------------
def test_check_params_for_curves() -> None:
    def chk(curve: Any, **kw: Any) -> list[str]:
        sc = {"id": 4, "kind": "time", "lamps": {"a": {"curve": curve}}, **kw}
        return LightSceneMgr.check_params(mgr_params(scenes=[*SCENES, sc]))

    ok = [{"t": 0, "bri": 10}, {"t": 30, "bri": 20, "ct": 2700}]
    assert chk(ok) == []
    assert chk([{"t": 0, "bri": 10}]) != []  # fewer than 2 points
    assert chk([{"t": i, "bri": 10} for i in range(21)]) != []  # more than 20
    assert chk([{"t": i, "bri": 10} for i in range(20)]) == []
    assert chk([{"t": 30, "bri": 10}, {"t": 10, "bri": 20}]) != []  # not sorted
    assert chk([{"t": 10, "bri": 10}, {"t": 10, "bri": 20}]) != []  # equal t
    assert chk([{"t": 0, "bri": 101}, {"t": 10, "bri": 20}]) != []
    assert chk([{"t": 0, "bri": -1}, {"t": 10, "bri": 20}]) != []
    assert chk([{"t": 0, "bri": 5, "ct": 2700, "hs": [1, 2]}, {"t": 10, "bri": 5}]) != []
    assert chk([{"t": "x", "bri": 5}, {"t": 10, "bri": 5}]) != []
    assert chk([{"t": -5, "bri": 5}, {"t": 10, "bri": 5}]) != []  # clock: no negative t
    assert chk([{"t": -5, "bri": 5}, {"t": 10, "bri": 5}], anchor="sunset") == []
    assert chk(ok, anchor="moon") != []
    assert chk(ok, days="Xx") != []
    assert chk(ok, active="yes") != []
    assert chk("x") != []
    two = {"from": {"bri": 50}, "to": {"bri": 10}, "duration": 20}
    good = {"id": 4, "kind": "time", "lamps": {"a": two}}
    assert LightSceneMgr.check_params(mgr_params(scenes=[*SCENES, good])) == []
    bad = {"id": 4, "kind": "time", "lamps": {"a": {**two, "duration": 0}}}
    assert LightSceneMgr.check_params(mgr_params(scenes=[*SCENES, bad])) != []


# -- presence gate (time_gate) --------------------------------------------------------------
def set_house(mgr: Manager, mode: str) -> None:
    rt = mgr.plans["room"].runtime
    assert rt is not None
    rt.set_hidden("m", "_house", {"mode": mode, "class": mode, "flags": {mode: True}})


def test_time_gate_house_runs_for_present_sleep_guests_and_stops_for_away_vacation() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(11 * 60)
    assert owner(mgr, "a") == "room/m:4"
    for mode in ("sleep", "guests", "present"):
        set_house(mgr, mode)
        clock.advance(1)
        assert owner(mgr, "a") == "room/m:4", mode
    for mode in ("away", "vacation"):
        set_house(mgr, mode)
        clock.advance(1)
        assert owner(mgr, "a") == "" and a_claims(mgr) == [], mode
        assert "Away or vacation" in mg(mgr, "WHY") and "Evening" in mg(mgr, "WHY")
    set_house(mgr, "present")
    clock.advance(1)
    assert owner(mgr, "a") == "room/m:4" and "Time scene" in mg(mgr, "WHY")


def test_time_gate_without_house_info_stays_active() -> None:
    mgr, io, clock = boot_time(evening())
    clock.advance(11 * 60)
    assert owner(mgr, "a") == "room/m:4"


def test_time_gate_always_ignores_the_house_mode() -> None:
    mgr, io, clock, _ = setup()
    clock.advance(START)
    for e, v in ((PRES, "off"), (LUX, "10"), (TAP, "off"), (END, "off"), (CLR, "off"), (SCN, "0")):
        io.set(e, v)
    mgr.retained = {}
    mgr.load([room(scenes=evening(), time_gate="always"), other()])
    mgr.start()
    set_house(mgr, "away")
    clock.advance(11 * 60)
    assert owner(mgr, "a") == "room/m:4"


def test_time_gate_check_params() -> None:
    assert LightSceneMgr.check_params({"time_gate": "sometimes"}) != []
    assert not [p for p in LightSceneMgr.check_params({"time_gate": "always"}) if "time_gate" in p]
