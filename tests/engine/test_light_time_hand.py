"""Time scenes: a hand change during a time claim is adopted into the curve (colour taken over,
brightness scaled), kept for the window or learned permanently (``learn``), and curve points with
``"bri": null`` start from the lamp's current level. Pure cores (MgrLogic -> LampLogic)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as sm
from custom_components.yaac.blocks.lamp_core import Cfg as LampCfg
from custom_components.yaac.blocks.lamp_core import LampLogic
from custom_components.yaac.blocks.light_scene_mgr import LightSceneMgr
from custom_components.yaac.engine import calendar as cal

from .test_light_scene_yield import LAMP, T0, Rig

M0 = (T0 - cal.at(cal.local(T0).date(), (0, 0))) / 60.0
DAY = 86400.0


def scene(curve: list[dict[str, Any]], learn: bool = True) -> sm.MgrLogic:
    sc = {
        "id": 1,
        "name": "Sun",
        "kind": "time",
        "anchor": "clock",
        "lamps": {LAMP: {"curve": curve}},
    }
    assert sm.check_scenes([sc]) == []
    return sm.MgrLogic(sm.Cfg(scenes=sm.parse_scenes([sc]), time_gate="always", learn=learn))


def evening() -> list[dict[str, Any]]:
    """Ramp 0 -> 15 % orange over 30 min, hold 15 % for 10 hours (we start in the hold)."""
    return [
        {"t": M0 - 60, "bri": 0, "ct": 2000},
        {"t": M0 - 30, "bri": 15, "ct": 2000},
        {"t": M0 + 600, "bri": 15, "ct": 2000},
    ]


def rig(learn: bool = True) -> Rig:
    r = Rig(("time", scene(evening(), learn)))
    r.lamp = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    return r


def claim(r: Rig) -> dict[str, Any]:
    (c,) = r.claims["time"]
    return c


def start_hold(r: Rig) -> None:
    out = r.run()
    assert out.bri == 15
    r.show(15, 2000)
    r.run(dt=20.0)


def test_hand_change_in_hold_scales_the_hold_and_takes_the_colour() -> None:
    r = rig()
    start_hold(r)
    out = r.hand(30, 2700)
    assert out.bri == 30 and out.why == "claim"  # (the lamp is there already: no echo write)
    c = claim(r)
    assert c["level"] == {"bri": 30.0, "ct": 2700} and c["follow"] is True
    r.run(dt=3600.0)  # an hour later: still the hand level (scaled hold, user's colour)
    assert claim(r)["level"] == {"bri": 30.0, "ct": 2700}
    assert r.mgrs["time"].get_state()["t_adapt"]["1"][LAMP]["scale"] == 2.0
    st = r.mgrs["time"].step(sm.Ev(now=r.t + 1)).status
    assert st["time_adapt"]["1"][LAMP]["scale"] == 2.0


def test_scale_is_clamped_to_100() -> None:
    r = rig()
    start_hold(r)
    r.hand(80, 2700)  # factor 5.33: the 15 % hold is 80 %
    assert claim(r)["level"]["bri"] == 80.0
    assert sm.MAX_SCALE >= 5.4


def test_learn_true_next_evening_uses_scale_and_colour() -> None:
    r = rig(learn=True)
    start_hold(r)
    r.hand(30, 2700)
    # one day later the curve window repeats (anchor clock, every day): scaled + coloured
    r.run(dt=DAY)
    c = claim(r)
    assert c["level"] == {"bri": 30.0, "ct": 2700}
    assert "follow" not in c  # (no hand pause to override in the new window)
    assert r.mgrs["time"].t_adapt == {} and "1" in r.mgrs["time"].t_learned


def test_learn_false_next_evening_is_the_original_curve() -> None:
    r = rig(learn=False)
    start_hold(r)
    r.hand(30, 2700)
    assert claim(r)["level"] == {"bri": 30.0, "ct": 2700}  # adopted for this window
    assert r.mgrs["time"].t_learned == {}
    r.run(dt=DAY)
    assert claim(r)["level"] == {"bri": 15.0, "ct": 2000}
    assert r.mgrs["time"].t_adapt == {}


def test_clear_learn_resets_and_a_changed_curve_invalidates() -> None:
    r = rig()
    start_hold(r)
    r.hand(30, 2700)
    r.run(clear=True)
    assert claim(r)["level"] == {"bri": 15.0, "ct": 2000}
    assert r.mgrs["time"].t_learned == {} and r.mgrs["time"].t_adapt == {}
    # a changed curve invalidates the permanent value
    r = rig()
    start_hold(r)
    r.hand(30, 2700)
    m = r.mgrs["time"]
    other = evening()
    other[1] = {**other[1], "bri": 20}
    other[2] = {**other[2], "bri": 20}
    m.cfg.scenes = sm.parse_scenes(
        [{"id": 1, "name": "Sun", "kind": "time", "lamps": {LAMP: {"curve": other}}}]
    )
    r.run(dt=DAY)
    assert m.t_learned == {} and claim(r)["level"]["bri"] == 20.0
    # the service form drops one lamp of one scene
    r = rig()
    start_hold(r)
    r.hand(30, 2700)
    r.mgrs["time"]._drop_learned(1, LAMP)
    assert r.mgrs["time"].t_learned == {} and r.mgrs["time"].t_adapt == {}


def test_retained_state_keeps_the_adaptation() -> None:
    r = rig()
    start_hold(r)
    r.hand(30, 2700)
    st = r.mgrs["time"].get_state()
    m2 = scene(evening())
    m2.set_state(st)
    assert m2.t_adapt == r.mgrs["time"].t_adapt and m2.t_learned == r.mgrs["time"].t_learned


def test_curve_near_zero_uses_the_next_point_as_reference_and_off_is_not_adopted() -> None:
    r = rig()
    # inside the ramp 0 -> 15 (first minute: curve ~0): the hand level becomes the 15 % point
    r.t = T0 - 29.9 * 60
    out = r.run()
    r.show(out.bri, 2000)
    r.run(dt=20.0)
    r.hand(30, 2700)
    assert r.mgrs["time"].t_adapt["1"][LAMP]["scale"] == 2.0
    # a switch-off is not adopted (plain hand pause as before)
    r = rig()
    start_hold(r)
    r.hand(0, 2000)
    assert r.mgrs["time"].t_adapt == {}
    assert "follow" not in claim(r)


def test_hand_pause_of_other_claims_is_unchanged() -> None:
    r = rig()
    start_hold(r)
    c = {**claim(r)}
    assert "follow" not in c  # no adaptation yet: the plain time claim gets paused by a hand change
    out = r.lamp.step(r.step(dt=1.0))
    assert out.bri == 15


def test_morning_curve_with_null_bri_fades_from_the_current_level() -> None:
    curve = [{"t": M0 + 5, "bri": None}, {"t": M0 + 35, "bri": 0}]
    r = Rig(("time", scene(curve)))
    r.lamp = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    r.show(40, 2700)  # the lamp is at 40 % when the window starts
    r.run(dt=1.0)
    assert r.claims["time"] == []  # not yet
    r.run(dt=5 * 60.0)
    c = claim(r)
    assert c["level"] == {"bri": 0.0} and c["up_s"] == c["down_s"] == 1800.0
    out = r.run(dt=1.0)
    assert out.bri == 0 and out.data["transition"] == 1800.0  # the lamp fades from its level
    assert out.args["claim"].startswith("time")
    r.run(dt=31 * 60.0)
    assert r.claims["time"] == []


def test_null_point_validation() -> None:
    def chk(curve: Any) -> list[str]:
        sc = {"id": 4, "kind": "time", "lamps": {"a": {"curve": curve}}}
        return LightSceneMgr.check_params(
            {"scenes": [sc], "auto_scene": {}, "targets": [{"plan": "p", "block": "b"}]}
        )

    assert chk([{"t": 0, "bri": None}, {"t": 30, "bri": 0}]) == []
    assert chk([{"t": 0, "bri": None}, {"t": 30, "bri": 10, "ct": 2700}]) == []
    assert chk([{"t": 0, "bri": None, "ct": None}, {"t": 30, "bri": 0}]) == []
    assert chk([{"t": 0, "bri": None, "ct": 2700}, {"t": 30, "bri": 0}]) != []  # no colour
    assert chk([{"t": 0, "bri": 10}, {"t": 30, "bri": None}]) != []  # first point only
    assert chk([{"t": 0}, {"t": 30, "bri": 5}]) != []  # missing is not null
    two = {
        "id": 4,
        "kind": "time",
        "lamps": {"a": {"from": {"bri": None}, "to": {"bri": 0}, "duration": 20}},
    }
    assert sm.check_scenes([two]) == []
