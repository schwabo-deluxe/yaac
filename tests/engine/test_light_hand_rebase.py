"""LIGHT_SCENE_MGR / LAMP: a hand change rebases a time scene (scene key ``hand: "rebase"``) and the
scene flag ``override_hand`` (a scene that starts ends a hand pause and ranks first). Pure cores
(MgrLogic -> LampLogic) with explicit times plus end-to-end runs with FakeClock."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as sm
from custom_components.yaac.blocks.lamp_core import Cfg as LampCfg
from custom_components.yaac.blocks.lamp_core import Ev as LampEv
from custom_components.yaac.blocks.lamp_core import LampLogic, parse_claim
from custom_components.yaac.engine import calendar as cal

from .test_light_scene_mgr import ACT, SCENES, boot, get, lamp, mg
from .test_light_scene_yield import LAMP, T0, Rig

MID = cal.at(cal.local(T0).date(), (0, 0))
M0 = (T0 - MID) / 60.0
DAY = 86400.0


def tscene(lamps: dict[str, Any] | None = None, **kw: Any) -> dict[str, Any]:
    """Time scene 1 with the lamp's entry (default: 30 % at M0 - 30 -> 5 % at M0 + 210, 2700 K)."""
    ent = {
        "curve": [
            {"t": M0 - 30, "bri": 30, "ct": 2700},
            {"t": M0 + 210, "bri": 5, "ct": 2700},
        ]
    }
    return {
        "id": 1, "name": "Evening", "kind": "time", "anchor": "clock",
        "lamps": lamps if lamps is not None else {LAMP: ent}, **kw,
    }  # fmt: skip


def mgr_of(scenes: list[dict[str, Any]], **kw: Any) -> sm.MgrLogic:
    assert sm.check_scenes(scenes) == []
    return sm.MgrLogic(sm.Cfg(scenes=sm.parse_scenes(scenes), time_gate="always", **kw))


def ct_state(bri: float, ct: int = 2700) -> dict[str, Any]:
    return {"on": bri > 0, "bri": bri, "mode": "ct", "ct": ct, "hs": None, "rgb": None}


def rig_of(scenes: list[dict[str, Any]], name: str = "m", **kw: Any) -> Rig:
    r = Rig((name, mgr_of(scenes, **kw)))
    r.lamp = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    return r


def start(r: Rig) -> Any:
    """Run into the scene (27 % at the start) and let the lamp settle on it."""
    out = r.run()
    r.show(out.bri, 2700)
    return r.run(dt=20.0)


def claim(r: Rig) -> dict[str, Any]:
    (c,) = [c for c in r.claims["m"] if c["kind"] == "time"]
    return c


def follow(r: Rig, dt: float) -> Any:
    """Let ``dt`` seconds pass; the lamp then shows what it was written to."""
    out = r.run(dt=dt)
    r.show(out.bri, r.state["ct"] if r.state else 2700)
    return out


def hand_ct(r: Rig, bri: float, ct: int | None = None) -> Any:
    r.show(bri, ct if ct is not None else (r.state or {}).get("ct", 2700))
    out = None
    for _ in range(4):
        out = r.run(dt=5.0)
    r.run(dt=1.0)  # (the manager takes the LEARN message of the last step)
    return out


REBASE = {"hand": "rebase"}


# -- A. rebase: brightness ---------------------------------------------------------------------
def test_hand_brightness_runs_from_the_hand_value_to_the_next_point() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    assert claim(r)["level"]["bri"] == 27.0 and claim(r)["rebase"] is True
    out = hand_ct(r, 60)
    # no hand pause, no question, nothing learned
    assert out.hand is False and out.ask is False and r.lamp.paused is False
    assert claim(r)["level"] == {"bri": 60.0, "ct": 2700}
    m = r.mgrs["m"]
    assert m.t_adapt == {} and m.t_learned == {} and m.learn_prev == {}
    assert m.rebase["1"][LAMP]["bri"]["v"] == 60.0
    # halfway to the next point (5 % at M0 + 210): linear from 60 %
    t_hand = m.rebase["1"][LAMP]["bri"]["t"]
    t_end = MID + (M0 + 210) * 60.0
    r.t = (t_hand + t_end) / 2 - 1
    out = follow(r, 1.0)
    assert abs(claim(r)["level"]["bri"] - 32.5) <= 1.0 and out.hand is False
    assert abs(out.bri - claim(r)["level"]["bri"]) <= 1.0  # (the lamp follows)
    # after the point the scene is over (its last point): released
    r.t = t_end + 5
    out = r.run(dt=1.0)
    assert r.claims["m"] == []


def test_the_lamp_follows_the_rebased_curve_without_a_pause() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    hand_ct(r, 60)
    for _ in range(6):
        out = follow(r, 600.0)
        assert out.hand is False and out.ask is False
    assert 5 <= out.bri < 60


def test_hand_value_after_a_next_point_follows_the_original_curve_again() -> None:
    lanes = {
        LAMP: {
            "lanes": {
                "bri": [
                    {"t": M0 - 30, "bri": 30},
                    {"t": M0 + 60, "bri": 10},
                    {"t": M0 + 120, "bri": 10},
                    {"t": M0 + 180, "bri": 0},
                ],
                "colour": [{"t": M0 - 30, "ct": 2700}, {"t": M0 + 180, "ct": 2700}],
            }
        }
    }
    r = rig_of([tscene(lanes, **REBASE)])
    start(r)
    hand_ct(r, 50)
    t_b = MID + (M0 + 60) * 60.0
    r.t = t_b - 1
    follow(r, 1.0)
    assert claim(r)["level"]["bri"] <= 12.0  # (nearly there)
    r.t = t_b + 30 * 60  # between the points at +60 and +120: the original 10 % again
    follow(r, 1.0)
    assert claim(r)["level"]["bri"] == 10.0
    assert (
        r.mgrs["m"].rebase["1"][LAMP]["bri"]["v"] == 50.0
    )  # (the entry stays until the window ends)


def test_shape_of_the_segment_is_kept() -> None:
    lanes = {
        LAMP: {
            "lanes": {
                "bri": [
                    {"t": M0 - 30, "bri": 30, "shape": "hold"},
                    {"t": M0 + 100, "bri": 10},
                    {"t": M0 + 200, "bri": 10},
                ],
                "colour": [{"t": M0 - 30, "ct": 2700}, {"t": M0 + 200, "ct": 2700}],
            }
        }
    }
    r = rig_of([tscene(lanes, **REBASE)])
    start(r)
    hand_ct(r, 60)
    r.t = MID + (M0 + 50) * 60.0
    follow(r, 1.0)
    assert claim(r)["level"]["bri"] == 60.0  # hold: the hand value stays until the next point
    r.t = MID + (M0 + 101) * 60.0
    follow(r, 1.0)
    assert claim(r)["level"]["bri"] == 10.0


# -- B. rebase: colour only, both, no next point -------------------------------------------------
COL_LANES = {
    LAMP: {
        "lanes": {
            "bri": [{"t": M0 - 30, "bri": 30}, {"t": M0 + 210, "bri": 30}],
            "colour": [{"t": M0 - 30, "ct": 2700}, {"t": M0 + 210, "ct": 2000}],
        }
    }
}


def test_hand_colour_change_rebases_the_colour_only() -> None:
    r = rig_of([tscene(COL_LANES, **REBASE)])
    start(r)
    out = hand_ct(r, 30, 4500)  # colour only (the brightness is what the curve says)
    assert out.hand is False and r.lamp.paused is False
    rb = r.mgrs["m"].rebase["1"][LAMP]
    assert "bri" not in rb and rb["col"]["v"] == {"ct": 4500}
    assert claim(r)["level"] == {"bri": 30.0, "ct": 4500}
    t_hand = rb["col"]["t"]
    t_end = MID + (M0 + 210) * 60.0
    r.t = (t_hand + t_end) / 2 - 1
    follow(r, 1.0)
    lev = claim(r)["level"]
    assert lev["bri"] == 30.0 and 3200 <= lev["ct"] <= 3300  # (halfway 4500 -> 2000)


def test_hand_brightness_leaves_the_colour_on_its_curve() -> None:
    r = rig_of([tscene(COL_LANES, **REBASE)])
    start(r)
    hand_ct(r, 70)  # the colour of the lamp is what the curve says
    rb = r.mgrs["m"].rebase["1"][LAMP]
    assert "col" not in rb and rb["bri"]["v"] == 70.0
    lev = claim(r)["level"]
    assert lev["bri"] == 70.0 and 2600 <= lev["ct"] <= 2700  # (the curve colour, going on)


def test_hand_change_of_brightness_and_colour_rebases_both() -> None:
    r = rig_of([tscene(COL_LANES, **REBASE)])
    start(r)
    hand_ct(r, 70, 4500)
    rb = r.mgrs["m"].rebase["1"][LAMP]
    assert rb["bri"]["v"] == 70.0 and rb["col"]["v"] == {"ct": 4500}
    assert claim(r)["level"] == {"bri": 70.0, "ct": 4500}
    assert r.lamp.paused is False


def test_no_next_point_holds_the_hand_value_until_the_scene_ends() -> None:
    lanes = {
        LAMP: {
            "lanes": {
                "bri": [{"t": M0 - 30, "bri": 30}, {"t": M0 + 30, "bri": 5}],
                "colour": [{"t": M0 - 30, "ct": 2700}, {"t": M0 + 300, "ct": 2700}],
            }
        }
    }
    r = rig_of([tscene(lanes, **REBASE)])
    r.t = MID + (M0 + 40) * 60.0 - 1  # the brightness lane is over, the colour lane runs on
    out = r.run()
    r.show(out.bri, 2700)
    r.run(dt=20.0)
    assert claim(r)["level"]["bri"] == 5.0
    hand_ct(r, 40)
    assert claim(r)["level"]["bri"] == 40.0
    r.t = MID + (M0 + 250) * 60.0
    follow(r, 1.0)
    assert claim(r)["level"]["bri"] == 40.0  # held, not back to 5
    r.t = MID + (M0 + 301) * 60.0
    r.run(dt=1.0)
    assert r.claims["m"] == []  # the scene is over


# -- C. hand off, restart, learning, defaults ----------------------------------------------------
def test_hand_off_keeps_the_existing_pause_behaviour() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    out = hand_ct(r, 0)
    assert out.hand is True and out.bri == 0.0
    assert r.mgrs["m"].rebase == {}
    out = follow(r, 600.0)
    assert out.bri == 0.0 and out.hand is True  # stays off
    assert r.mgrs["m"].t_adapt == {}  # (no scale either: a rebase scene never learns)


def test_the_next_day_starts_from_the_original_curve() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    hand_ct(r, 60)
    r.t = MID + (M0 + 210) * 60.0 + 5
    r.run(dt=1.0)  # the window is over
    assert r.mgrs["m"].rebase == {}
    r.t += DAY - 3600.0  # one day later the window runs again, from its start
    out = r.run(dt=1.0)
    c = claim(r)
    assert c["level"]["bri"] == 5.0 + 0.0 or c["level"]["bri"] <= 30.0
    assert r.mgrs["m"].rebase == {} and out.hand is False
    r.t = MID + DAY + (M0 + 100) * 60.0
    r.run(dt=1.0)
    assert abs(claim(r)["level"]["bri"] - (30 - 25 * 130 / 240)) <= 1.0  # the original curve


def test_a_hand_change_in_the_next_window_rebases_again() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    hand_ct(r, 60)
    r.t = MID + DAY + (M0 - 20) * 60.0
    out = r.run(dt=1.0)
    r.show(out.bri, 2700)
    r.run(dt=20.0)
    hand_ct(r, 55)
    assert r.mgrs["m"].rebase["1"][LAMP]["bri"]["v"] == 55.0 and claim(r)["level"]["bri"] == 55.0


def test_rebase_survives_a_restart_of_the_manager() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    hand_ct(r, 60)
    state = r.mgrs["m"].get_state()
    m2 = mgr_of([tscene(**REBASE)])
    m2.set_state(state)
    assert m2.rebase == r.mgrs["m"].rebase
    r.mgrs["m"] = m2
    out = follow(r, 60.0)
    assert out.hand is False and 5 < claim(r)["level"]["bri"] <= 60.0


def test_nothing_is_learned_from_a_rebase_and_clear_learn_is_not_needed() -> None:
    r = rig_of([tscene(**REBASE)], learn=True)
    start(r)
    hand_ct(r, 60)
    m = r.mgrs["m"]
    assert m.learned == {} and m.t_learned == {} and m.t_adapt == {} and m.learn_prev == {}
    out = m.step(sm.Ev(now=r.t + 1))
    assert out.status["time_adapt"] == {} and out.why == "time_hand"
    assert out.status["rebase"] == {"1": {LAMP: {"bri": 60.0, "col": None}}}
    # the next day (learn on) it is the original curve again
    r.t = MID + DAY + (M0 + 100) * 60.0
    r.run(dt=1.0)
    assert abs(claim(r)["level"]["bri"] - (30 - 25 * 130 / 240)) <= 1.0


def test_a_scene_that_is_not_rebase_still_pauses_and_scales() -> None:
    r = rig_of([tscene()])  # default: pause
    start(r)
    assert "rebase" not in claim(r)
    out = hand_ct(r, 60)
    assert out.hand is True and "1" in r.mgrs["m"].t_adapt and r.mgrs["m"].rebase == {}
    assert claim(r)["follow"] is True


def test_the_manager_takes_no_rebase_message_for_a_pausing_scene() -> None:
    m = mgr_of([tscene()])
    m.step(sm.Ev(now=T0 + 1))
    msg = {"scene": 1, "lamp": LAMP, "level": {"bri": 60.0, "ct": 2700}, "rebase": {"bri": True}}
    out = m.step(sm.Ev(now=T0 + 2, learn=[msg]))
    assert m.rebase == {} and out.why != "rebased"


def test_status_and_why_say_that_it_was_adjusted_by_hand() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    m = r.mgrs["m"]
    seen: list[sm.Out] = []
    step = m.step
    m.step = lambda ev: seen.append(step(ev)) or seen[-1]  # type: ignore[method-assign, func-returns-value]
    hand_ct(r, 60, 2700)
    (got,) = [o for o in seen if o.why == "rebased"]
    assert got.args["lamp"] == LAMP and got.args["scene"] == "Evening"
    assert got.status["rebase"] == {"1": {LAMP: {"bri": 60.0, "col": None}}}
    assert seen[-1].why == "time_hand"  # (and it stays so while the scene runs adjusted)


def test_rebase_steps_wake_the_manager_on_the_way() -> None:
    r = rig_of([tscene(**REBASE)])
    start(r)
    hand_ct(r, 60)
    out = r.mgrs["m"].step(sm.Ev(now=r.t + 1))
    # 55 percent over (210 - minutes since the hand change): a step every few minutes at most
    assert out.wake is not None and out.wake < 600.0


# -- D. validation ---------------------------------------------------------------------------
def test_scene_keys_are_checked() -> None:
    assert sm.check_scenes([tscene(**REBASE)]) == []
    assert sm.check_scenes([tscene(hand="pause")]) == []
    assert sm.check_scenes([tscene(hand="sometimes")]) == ["scenes[1].hand: one of pause, rebase"]
    man = {"id": 2, "kind": "manual", "lamps": {"a": {"bri": 10}}, "hand": "rebase"}
    assert sm.check_scenes([man]) == ["scenes[1].hand: rebase only for time scenes"]
    assert sm.check_scenes([{**man, "hand": None, "override_hand": True}]) == []
    assert sm.check_scenes([{**man, "hand": None, "override_hand": "yes"}]) == [
        "scenes[1].override_hand must be true or false"
    ]
    yielding = {
        "id": 2,
        "kind": "manual",
        "override_hand": True,
        "lamps": {"a": {"bri": 10, "yield": True}},
    }
    assert "no effect" in sm.check_scenes([yielding])[0]
    sc = sm.parse_scenes(
        [tscene(**REBASE), {**man, "id": 2, "hand": "rebase", "override_hand": True}]
    )
    assert sc[1].hand == "rebase" and sc[2].hand == "pause" and sc[2].override_hand is True


# -- E. LAMP: claims -------------------------------------------------------------------------
def test_parse_claim_keeps_the_flags() -> None:
    raw = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "level": {"bri": 5.0},
           "rebase": True, "override": True}  # fmt: skip
    c = parse_claim(raw)
    assert c is not None and c.rebase is True and c.override is True
    assert c.to_dict()["rebase"] is True and c.to_dict()["override"] is True
    plain = parse_claim({**raw, "kind": "auto"})
    assert plain is not None and plain.rebase is False  # (only a time claim rebases)
    assert "rebase" not in parse_claim({k: v for k, v in raw.items() if k != "rebase"}).to_dict()  # type: ignore[union-attr]


# -- F. override_hand --------------------------------------------------------------------------
def manual_scene(**kw: Any) -> dict[str, Any]:
    return {
        "id": 2,
        "name": "Kino",
        "kind": "manual",
        "lamps": {LAMP: {"bri": 20, "ct": 2200}},
        **kw,
    }


def test_overriding_scene_picked_again_ends_the_hand_pause() -> None:
    for override in (False, True):
        sc = manual_scene(**({"override_hand": True} if override else {}))
        r = rig_of([sc], "room", learn=False)  # (a learned hand level would be the scene's)
        out = r.run(pick=2)
        assert out.bri == 20
        r.show(20, 2200)
        r.run(dt=20.0)
        out = r.hand(70, 2200)
        assert out.hand is True and out.bri == 70
        out = r.run(pick=2, dt=5.0)  # the same scene once more
        if override:
            assert out.hand is False and out.bri == 20 and out.owner == "room:2"
            assert claim_flag(r, "override")
            r.show(20, 2200)
            r.run(dt=20.0)
            out = r.hand(80, 2200)  # later hand changes behave as usual
            assert out.hand is True and out.bri == 80
        else:
            assert out.hand is True and out.bri == 70  # still the hand level


def claim_flag(r: Rig, key: str) -> Any:
    (c,) = r.claims["room"]
    return c.get(key)


def test_overriding_time_scene_ends_a_hand_pause_when_its_window_starts() -> None:
    sc = tscene({LAMP: {"curve": [{"t": M0 + 30, "bri": 40, "ct": 2700},
                                  {"t": M0 + 90, "bri": 20, "ct": 2700}]}}, override_hand=True)  # fmt: skip
    r = rig_of([sc])
    r.run()
    r.show(0)
    r.run(dt=5.0)
    r.show(60)  # somebody switches the lamp on by hand (no claim yet)
    for _ in range(4):
        r.run(dt=5.0)
    r.t = MID + (M0 + 31) * 60.0
    out = r.run(dt=1.0)
    assert out.bri == 40 and out.owner == "m:1"  # the window starts: the scene takes the lamp


def test_override_claim_beats_a_stronger_older_claim_of_another_manager() -> None:
    mine = {"src": "m", "source": "manual", "scene": 2, "kind": "manual", "prio": 50.0,
            "level": {"bri": 20.0}, "ts": T0, "override": True}  # fmt: skip
    other = {"src": "o", "source": "manual", "scene": 9, "kind": "manual", "prio": 80.0,
             "level": {"bri": 90.0}, "ts": T0 - 10}  # fmt: skip
    lg = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    out = lg.step(LampEv(now=T0 + 20, claims=[mine, other]))
    assert out.bri == 20 and out.owner == "m:2"
    plain = {k: v for k, v in mine.items() if k != "override"}
    lg2 = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    out = lg2.step(LampEv(now=T0 + 20, claims=[plain, other]))
    assert out.bri == 90 and out.owner == "o:9"
    # two override claims: the usual order among them (priority, then the newer one)
    both = {**other, "override": True}
    lg3 = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    assert lg3.step(LampEv(now=T0 + 20, claims=[mine, both])).bri == 90
    # (a claim that started after the override scene wins by priority again: see
    # test_light_review_fixes)


def test_override_stays_below_the_central_lock_off_and_the_preview() -> None:
    mine = {"src": "m", "source": "manual", "scene": 2, "kind": "manual", "prio": 50.0,
            "level": {"bri": 20.0}, "ts": T0, "override": True}  # fmt: skip
    lg = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    out = lg.step(
        LampEv(now=T0 + 1, claims=[mine], central={"lock": True, "off": False, "on": False})
    )
    assert out.why == "lock" and out.data is None
    out = lg.step(
        LampEv(now=T0 + 2, claims=[mine], central={"lock": False, "off": True, "on": False})
    )
    assert out.bri == 0.0 and out.why == "central_off"
    lg.set_preview({"bri": 75.0}, T0 + 100)
    out = lg.step(
        LampEv(now=T0 + 3, claims=[mine], central={"lock": False, "off": False, "on": False})
    )
    assert out.why == "preview" and out.bri == 75.0
    out = lg.step(
        LampEv(now=T0 + 200, claims=[mine], central={"lock": False, "off": False, "on": False})
    )
    assert out.why == "claim" and out.bri == 20.0  # (the preview expired)


def test_an_override_claim_ends_a_pause_once_and_a_restart_does_not_repeat_it() -> None:
    mine = {"src": "m", "source": "manual", "scene": 2, "kind": "manual", "prio": 50.0,
            "level": {"bri": 20.0}, "ts": T0, "override": True}  # fmt: skip
    lg = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[mine]))
    for k in range(1, 8):  # hand change to 70 %
        out = lg.step(LampEv(now=T0 + 20 + 5 * k, state=ct_state(70), claims=[mine]))
    assert out.hand is True
    state = lg.get_state()
    lg2 = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    lg2.set_state(state)
    out = lg2.step(LampEv(now=T0 + 100, state=ct_state(70), claims=[mine]))
    assert out.hand is True and out.bri == 70  # the same start: the pause stays
    new = {**mine, "ts": T0 + 200}
    out = lg2.step(LampEv(now=T0 + 201, state=ct_state(70), claims=[new]))
    assert out.hand is False and out.bri == 20


def test_picking_an_overriding_scene_again_is_a_new_start_others_keep_their_ts() -> None:
    m = mgr_of([manual_scene(override_hand=True), manual_scene(id=3, name="Other")])
    a = m.step(sm.Ev(now=T0, pick=2)).claims[0]["ts"]
    b = m.step(sm.Ev(now=T0 + 10, pick=2)).claims[0]["ts"]
    assert a == T0 and b == T0 + 10
    c = m.step(sm.Ev(now=T0 + 20, pick=3)).claims[0]["ts"]
    d = m.step(sm.Ev(now=T0 + 30, pick=3)).claims[0]["ts"]
    assert c == d == T0 + 20


def test_overriding_auto_scene_claims_carry_the_flag_and_ignore_yield() -> None:
    scenes = [{"id": 1, "kind": "auto", "override_hand": True, "lamps": {LAMP: {"bri": 50}}},
              manual_scene(override_hand=True, lamps={LAMP: {"bri": 20, "yield": True}})]  # fmt: skip
    m = sm.MgrLogic(
        sm.Cfg(scenes=sm.parse_scenes(scenes), auto_scene={**sm.DEFAULT_AUTO, "present": 1})
    )
    out = m.step(sm.Ev(now=T0, pres=True, pick=2))
    by = {c["source"]: c for c in out.claims}
    assert by["auto"]["override"] is True and by["manual"]["override"] is True
    assert by["manual"]["prio"] == 50.0  # (yield is ignored)


# -- G. end to end (FakeClock, the real blocks and the bus) ---------------------------------------
def test_end_to_end_hand_change_with_override_scene_ends_the_pause() -> None:
    scenes = [
        *SCENES[:2],
        {"id": 3, "name": "Dinner", "kind": "manual", "override_hand": True,
         "lamps": {"a": {"bri": 45, "ct": 2400}}},
    ]  # fmt: skip
    mgr, io, clock = boot(scenes=scenes, learn=False)
    io.set("input_number.yaac_test_scene", "3")
    clock.advance(1)
    assert lamp(mgr, "a")["brightness_pct"] == 45
    io.set(ACT, "45")
    clock.advance(20)
    io.set(ACT, "80")
    clock.advance(6)  # a hand change that stays
    assert get(mgr, "room", "la", "STATUS")["hand"] is True
    assert get(mgr, "room", "la", "HAND") is True
    io.set("input_number.yaac_test_scene", "0")  # back to automatic
    clock.advance(1)
    io.set(ACT, "80")
    io.set("input_number.yaac_test_scene", "3")  # and the scene once more
    clock.advance(1)
    assert get(mgr, "room", "la", "HAND") is False
    assert lamp(mgr, "a")["brightness_pct"] == 45
    claims = mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"]  # type: ignore[union-attr]
    assert any(c.get("override") is True for c in claims)
    assert mg(mgr, "SCENE") == 3.0


def test_end_to_end_rebase_with_the_real_blocks_and_the_bus() -> None:
    scenes = [
        {"id": 4, "name": "Evening", "kind": "time", "anchor": "clock", "hand": "rebase",
         "lamps": {"a": {"curve": [{"t": M0 - 30, "bri": 30}, {"t": M0 + 210, "bri": 5}]}}},
    ]  # fmt: skip
    mgr, io, clock = boot(
        scenes=scenes, time_gate="always", auto_scene=dict.fromkeys(sm.HOUSE_MODES, 0)
    )
    io.set(ACT, "0")
    clock.advance(2)
    assert lamp(mgr, "a")["brightness_pct"] == 27
    io.set(ACT, "27")  # (the lamp follows)
    clock.advance(20)
    io.set(ACT, "60")  # a hand change that stays
    clock.advance(30)
    assert get(mgr, "room", "la", "HAND") is False and get(mgr, "room", "la", "ASK") is False
    assert get(mgr, "room", "la", "STATUS")["hand"] is False
    st = mg(mgr, "STATUS")
    assert st["rebase"]["4"]["a"]["bri"] == 60.0 and st["time_adapt"] == {}
    assert "adjusted by hand" in mg(mgr, "WHY")
    clock.advance(3600)  # an hour later: on its way down from 60 %, no pause
    got = lamp(mgr, "a")["brightness_pct"]
    assert 40 < got < 60 and get(mgr, "room", "la", "HAND") is False
    claims = mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"]  # type: ignore[union-attr]
    assert any(c.get("rebase") is True for c in claims)
