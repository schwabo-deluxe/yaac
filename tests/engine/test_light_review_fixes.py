"""LIGHT_SCENE_MGR / LAMP review fixes (FakeClock-style explicit times): the window anchor of a
sunset scene is latched past midnight (S1), an override claim only beats older claims (S2), a time
claim that ended at 0 % leaves the lamp off (B1), a rebase never dips to a lower claim (M1), a hand
change in a start-from-current segment is detected (M2), a refused rebase becomes a normal pause
(M3), an override does not fire again after a claim drop-out (M4), an override start discards what
the pause learned (M5) and the "adjusted by hand" reason ends with the rebase (minor)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import lamp_core
from custom_components.yaac.blocks import scene_mgr_core as sm
from custom_components.yaac.blocks.lamp_core import Cfg as LampCfg
from custom_components.yaac.blocks.lamp_core import Ev as LampEv
from custom_components.yaac.blocks.lamp_core import LampLogic

from .test_light_hand_rebase import DAY, M0, MID, claim, ct_state, follow, mgr_of, rig_of, tscene
from .test_light_scene_yield import LAMP, T0, Rig

SUN_D = 16.0  # sunset of the first day (hours)
SUN_N = 16.0 + 18.0 / 3600.0  # the next day's value: 18 s later (what the SUN block does at 00:00)


def sun_scene(**kw: Any) -> dict[str, Any]:
    """A sunset scene: 30 % until +300 min, then down to 5 % at +600 min (16:00 -> 02:00)."""
    ent = {
        "curve": [
            {"t": 0, "bri": 30, "ct": 2700},
            {"t": 300, "bri": 30, "ct": 2700},
            {"t": 600, "bri": 5, "ct": 2700},
        ]
    }
    return {
        "id": 1, "name": "Evening", "kind": "time", "anchor": "sunset",
        "lamps": {LAMP: ent}, **kw,
    }  # fmt: skip


def sun_at(t: float) -> float:
    return SUN_D if t < MID + DAY + 20.0 else SUN_N


def run_to(r: Rig, t: float, dt: float = 10.0) -> Any:
    """Run the rig to ``t`` in steps of ``dt``; the sun input changes at 00:00:20."""
    out = None
    while r.t < t - 1e-6:
        r.t = min(r.t + dt, t) - 1.0  # (Rig.step adds 1 s)
        out = r.run(dt=1.0, sunset=sun_at(r.t + 1.0))
        r.show(out.bri, 2700)
    return out


def hand_s(r: Rig, bri: float) -> None:
    r.show(bri, 2700)
    for _ in range(4):
        r.run(dt=5.0, sunset=sun_at(r.t))
    r.run(dt=1.0, sunset=sun_at(r.t))


# -- S1: the window anchor is latched ---------------------------------------------------------
def test_midnight_sun_update_keeps_the_rebase_of_a_running_window() -> None:
    r = rig_of([sun_scene(hand="rebase")])
    r.t = MID + 22.9 * 3600
    run_to(r, MID + 23.0 * 3600)
    ts0 = claim(r)["ts"]
    hand_s(r, 40)
    assert r.mgrs["m"].rebase["1"][LAMP]["bri"]["v"] == 40.0
    run_to(r, MID + DAY - 20.0)
    before = claim(r)["level"]["bri"]
    run_to(r, MID + DAY + 120.0)  # the sun input moves 18 s at 00:00:20
    assert claim(r)["ts"] == ts0  # (the same window)
    assert r.mgrs["m"].rebase["1"][LAMP]["bri"]["v"] == 40.0
    got = claim(r)["level"]["bri"]
    assert got > 25.0 and got <= before  # still on the rebased way down, not the curve (~15 %)
    assert r.lamp.paused is False


def test_midnight_sun_update_keeps_a_pause_and_the_adaptation_with_an_override_scene() -> None:
    r = rig_of([sun_scene(override_hand=True)])
    r.t = MID + 22.9 * 3600
    run_to(r, MID + 23.0 * 3600)
    hand_s(r, 50)  # a hand change in the evening: pause, curve scaled (t_adapt)
    assert r.lamp.paused is True and "1" in r.mgrs["m"].t_adapt
    ts0 = claim(r)["ts"]
    out = run_to(r, MID + DAY + 120.0)
    assert claim(r)["ts"] == ts0  # no new start: the override scene does not fire again
    assert out.hand is True and r.lamp.paused is True
    assert "1" in r.mgrs["m"].t_adapt


def test_the_latched_anchor_is_retained_and_dropped_when_the_window_ends() -> None:
    m = mgr_of([sun_scene()])
    now = MID + 23.0 * 3600
    m.step(sm.Ev(now=now, sunset=SUN_D))
    state = m.get_state()
    assert "win" in state and state["win"]["1"]["start"] == MID + SUN_D * 3600.0
    m2 = mgr_of([sun_scene()])
    m2.set_state(state)
    m2.step(sm.Ev(now=MID + DAY + 60.0, sunset=SUN_N))
    assert m2.win["1"]["start"] == MID + SUN_D * 3600.0  # (a restart keeps the window)
    m2.step(sm.Ev(now=MID + DAY + 3 * 3600.0, sunset=SUN_N))  # 03:00: the window is over
    assert "1" not in m2.win


# -- S2: override only beats older claims ------------------------------------------------------
def lamp_of() -> LampLogic:
    return LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))


def man(src: str, scene: int, prio: float, bri: float, ts: float, **kw: Any) -> dict[str, Any]:
    return {"src": src, "source": "manual", "scene": scene, "kind": "manual", "prio": prio,
            "level": {"bri": bri}, "ts": ts, **kw}  # fmt: skip


def test_override_claim_beats_older_claims_but_not_a_scene_picked_later() -> None:
    mine = man("m", 2, 50.0, 20.0, T0, override=True)
    older = man("o", 9, 80.0, 90.0, T0 - 10)
    newer = man("o", 9, 80.0, 90.0, T0 + 10)
    assert lamp_of().step(LampEv(now=T0 + 20, claims=[mine, older])).bri == 20
    out = lamp_of().step(LampEv(now=T0 + 20, claims=[mine, newer]))
    assert out.bri == 90 and out.owner == "o:9"  # picked afterwards: normal priority again
    # "Off" (priority 50) of another manager picked later takes the lamp
    off = man("o", 0, 50.0, 0.0, T0 + 30)
    assert lamp_of().step(LampEv(now=T0 + 40, claims=[mine, off])).bri == 0
    # a later claim with a lower priority stays below the override scene
    low = man("o", 7, 30.0, 70.0, T0 + 30)
    assert lamp_of().step(LampEv(now=T0 + 40, claims=[mine, low])).bri == 20


def test_override_time_claim_beats_older_manual_claims_only() -> None:
    tcl = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "prio": 10.0,
           "level": {"bri": 10.0}, "ts": T0, "override": True}  # fmt: skip
    old = man("o", 3, 50.0, 60.0, T0 - 5)
    new = man("o", 3, 50.0, 60.0, T0 + 5)
    assert lamp_of().step(LampEv(now=T0 + 20, claims=[tcl, old])).bri == 10
    assert lamp_of().step(LampEv(now=T0 + 20, claims=[tcl, new])).bri == 60


# -- B1: a time claim that ended at 0 % leaves the lamp off ---------------------------------------
def off_scene() -> dict[str, Any]:
    """Sunrise-off style: 30 % fading to 0 % at M0 + 30."""
    ent = {"curve": [{"t": M0 - 30, "bri": 30, "ct": 2700}, {"t": M0 + 30, "bri": 0, "ct": 2700}]}
    return {"id": 1, "name": "Off", "kind": "time", "anchor": "clock", "lamps": {LAMP: ent}}


def test_the_lamp_stays_off_when_a_time_claim_ended_at_zero() -> None:
    r = rig_of([off_scene()])
    r.show(40, 2700)  # the lamp was on before the scene took it over (hand-on earlier)
    out = r.run()
    r.show(out.bri, 2700)
    follow(r, 20.0)
    assert r.lamp.base is not None and r.lamp.base["bri"] == 40.0
    r.t = MID + (M0 + 29) * 60.0
    follow(r, 1.0)
    r.t = MID + (M0 + 31) * 60.0  # the curve ended at 0 %: all claims are gone
    out = r.run(dt=1.0)
    assert r.claims["m"] == []
    assert out.data is not None and out.data["brightness_pct"] == 0  # (not the old 40 %)
    for _ in range(5):
        out = follow(r, 20.0)
        assert (out.data or {}).get("brightness_pct", 0) == 0, out


def test_the_base_comes_back_when_the_last_claim_was_not_an_off_time_claim() -> None:
    ent = {"curve": [{"t": M0 - 30, "bri": 30, "ct": 2700}, {"t": M0 + 30, "bri": 10, "ct": 2700}]}
    r = rig_of([{"id": 1, "name": "Dim", "kind": "time", "anchor": "clock", "lamps": {LAMP: ent}}])
    r.show(40, 2700)
    out = r.run()
    r.show(out.bri, 2700)
    follow(r, 20.0)
    r.t = MID + (M0 + 31) * 60.0
    out = r.run(dt=1.0)
    assert out.data is not None and out.data["brightness_pct"] == 40  # (the old rule)


def test_an_off_manual_claim_still_restores_the_base() -> None:
    lg = lamp_of()
    lg.step(LampEv(now=T0, state=ct_state(40), claims=[]))
    off = man("m", 0, 50.0, 0.0, T0 + 1)
    out = lg.step(LampEv(now=T0 + 2, state=ct_state(40), claims=[off]))
    assert out.bri == 0.0
    out = lg.step(LampEv(now=T0 + 20, state=ct_state(0), claims=[]))
    assert out.data is not None and out.data["brightness_pct"] == 40  # back to the state before


def test_the_off_base_survives_a_restart_and_a_hand_on_clears_the_rule() -> None:
    tc = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "prio": 10.0,
          "level": {"bri": 0.0}, "ts": T0 + 1}  # fmt: skip
    lg = lamp_of()
    lg.step(LampEv(now=T0, state=ct_state(40), claims=[]))
    lg.step(LampEv(now=T0 + 2, state=ct_state(40), claims=[tc]))
    out = lg.step(LampEv(now=T0 + 3, state=ct_state(0), claims=[]))  # the claim ended
    assert out.data is not None and out.data["brightness_pct"] == 0
    # a lower claim that outlasts the off claim by a moment: still off in the end
    low = {"src": "n", "source": "time1", "scene": 1, "kind": "time", "prio": 10.0,
           "level": {"bri": 5.0}, "ts": T0 - 100}  # fmt: skip
    lg2 = lamp_of()
    lg2.step(LampEv(now=T0, state=ct_state(40), claims=[]))
    lg2.step(LampEv(now=T0 + 2, state=ct_state(40), claims=[low, tc]))  # the off claim is newer
    out = lg2.step(LampEv(now=T0 + 20, state=ct_state(0), claims=[low]))
    assert out.bri == 5  # (the lower claim shows for a moment, as before)
    lg3 = lamp_of()
    lg3.set_state(lg2.get_state())
    out = lg3.step(LampEv(now=T0 + 40, state=ct_state(5), claims=[]))
    assert out.data is not None and out.data["brightness_pct"] == 0  # the base is off now
    # the lamp switched on by hand while the off claim held it: not left off
    lg4 = lamp_of()
    lg4.step(LampEv(now=T0, state=ct_state(40), claims=[]))
    lg4.step(LampEv(now=T0 + 2, state=ct_state(40), claims=[tc]))
    for k in range(1, 8):
        lg4.step(LampEv(now=T0 + 20 + 5 * k, state=ct_state(70), claims=[tc]))
    assert not lg4.off_keys


# -- M1 / M3: rebase waits for the manager --------------------------------------------------------
def rebase_claims() -> tuple[dict[str, Any], dict[str, Any]]:
    a = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "prio": 20.0,
         "level": {"bri": 30.0, "ct": 2700}, "ts": T0, "rebase": True}  # fmt: skip
    b = {"src": "n", "source": "time2", "scene": 1, "kind": "time", "prio": 10.0,
         "level": {"bri": 5.0, "ct": 2700}, "ts": T0}  # fmt: skip
    return a, b


def hand_on_rebase(lg: LampLogic, claims: list[dict[str, Any]], bri: float = 70.0) -> Any:
    """Steps until the hand change is reported (returns that step's output and its time)."""
    t = T0 + 20.0
    for _ in range(12):
        t += 5.0
        out = lg.step(LampEv(now=t, state=ct_state(bri), claims=claims))
        if out.learn is not None:
            return out, t
    raise AssertionError("no hand change reported")


def test_a_rebase_with_a_lower_claim_holds_the_hand_value_while_the_manager_answers() -> None:
    a, b = rebase_claims()
    lg = lamp_of()
    assert lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[a, b])).bri == 30
    out, t = hand_on_rebase(lg, [a, b])
    assert out.learn is not None and "rebase" in out.learn and out.hand is False
    assert out.bri == 70 and out.why == "hand"  # (not the 5 % claim underneath)
    for k in range(1, 4):
        out = lg.step(LampEv(now=t + k, state=ct_state(70), claims=[a, b]))
        assert out.bri == 70 and out.hand is False
    a2 = {**a, "level": {"bri": 70.0, "ct": 2700}, "rb": t}  # the manager answers
    out = lg.step(LampEv(now=t + 4, state=ct_state(70), claims=[a2, b]))
    assert out.bri == 70 and out.why == "claim" and out.owner == "m:1"
    out = lg.step(LampEv(now=t + 60, state=ct_state(70), claims=[a2, b]))
    assert out.hand is False and lg.rebase_wait is None


def test_a_refused_rebase_becomes_a_normal_pause() -> None:
    a, b = rebase_claims()
    lg = lamp_of()
    lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[a, b]))
    out, t = hand_on_rebase(lg, [a, b])
    assert out.hand is False  # (waiting for the manager)
    out = lg.step(LampEv(now=t + lamp_core.REBASE_WAIT_S + 1, state=ct_state(70), claims=[a, b]))
    assert out.hand is True and out.bri == 70  # no answer: the claims stay held back, with HAND
    out = lg.step(LampEv(now=t + 600, state=ct_state(70), claims=[a, b]))
    assert out.hand is True and out.bri == 70


# -- M2: a hand change in a start-from-current segment ----------------------------------------------
def fade_scene(**kw: Any) -> dict[str, Any]:
    lanes = {
        "bri": [
            {"t": M0 - 5, "bri": None},
            {"t": M0 + 25, "bri": 30},
            {"t": M0 + 200, "bri": 5},
        ],
        "colour": [{"t": M0 - 5, "ct": 2700}, {"t": M0 + 200, "ct": 2700}],
    }
    return {
        "id": 1, "name": "Fade", "kind": "time", "anchor": "clock",
        "lamps": {LAMP: {"lanes": lanes}}, **kw,
    }  # fmt: skip


def steps_rig(sc: dict[str, Any]) -> Rig:
    r = rig_of([sc])
    r.lamp = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0, fade_mode="steps"))
    return r


def wrote(r: Rig, out: Any, prev: float) -> float:
    """What the lamp shows after this step: a new write (OUT_DATA changes) moves it."""
    last = getattr(r, "last_data", None)
    r.last_data = out.data  # type: ignore[attr-defined]
    if out.data is not None and out.data is not last:
        return float(out.data["brightness_pct"])
    return prev


def ramp_until(r: Rig, secs: float, shown: float, dt: float = 10.0) -> tuple[Any, float]:
    out = None
    end = r.t + secs
    while r.t < end - 1e-6:
        out = r.run(dt=dt)
        shown = wrote(r, out, shown)
        r.show(shown, 2700)
    return out, shown


def test_a_hand_change_during_a_start_from_current_segment_pauses_by_default() -> None:
    r = steps_rig(fade_scene())
    r.show(10, 2700)
    out = r.run()
    assert claim(r)["up_s"] == 1800.0  # one claim, the lamp does the 30 minute fade
    out, shown = ramp_until(r, 575.0, 10.0)
    assert 10 < shown < 30
    r.show(60, 2700)  # somebody dims up by hand in the middle of the fade
    for _ in range(4):
        out = r.run(dt=5.0)
    out = r.run(dt=20.0)
    assert out.hand is True and out.bri == 60.0  # a normal pause: the fade does not overwrite it
    shown = wrote(r, out, 60.0)
    out, shown = ramp_until(r, 300.0, shown)
    assert out.hand is True and shown == 60.0


def test_a_hand_change_during_a_start_from_current_segment_rebases_with_hand_rebase() -> None:
    r = steps_rig(fade_scene(hand="rebase"))
    r.show(10, 2700)
    r.run()
    assert claim(r)["rebase"] is True
    out, shown = ramp_until(r, 575.0, 10.0)
    r.show(60, 2700)
    for _ in range(4):
        out = r.run(dt=5.0)
    r.run(dt=2.0)
    assert out.hand is False and r.lamp.paused is False
    rb = r.mgrs["m"].rebase["1"][LAMP]
    assert rb["bri"]["v"] == 60.0
    c = claim(r)
    assert c["up_s"] is None  # (the rebased curve is stepped by the manager, no long fade)
    assert 30.0 <= c["level"]["bri"] <= 60.0
    # the rebased curve runs on to the next point (30 % at M0 + 25) and then the original curve
    r.t = MID + (M0 + 26) * 60.0
    follow(r, 1.0)
    assert abs(claim(r)["level"]["bri"] - 30.0) <= 1.5 and r.lamp.paused is False


# -- M4: an override does not fire again after a claim drop-out ----------------------------------------
def test_override_does_not_fire_again_after_the_claim_dropped_out_and_came_back() -> None:
    tcl = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "prio": 10.0,
           "level": {"bri": 20.0}, "ts": T0, "override": True}  # fmt: skip
    lg = lamp_of()
    lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[tcl]))
    for k in range(1, 8):
        out = lg.step(LampEv(now=T0 + 20 + 5 * k, state=ct_state(70), claims=[tcl]))
    assert out.hand is True
    lg.step(LampEv(now=T0 + 100, state=ct_state(70), claims=[]))  # EN toggle / plan save
    out = lg.step(LampEv(now=T0 + 101, state=ct_state(70), claims=[tcl]))
    assert out.hand is True and out.why != "claim"  # the same start: the pause stays
    new = {**tcl, "ts": T0 + 500}  # a real new start still ends it
    out = lg.step(LampEv(now=T0 + 501, state=ct_state(70), claims=[new]))
    assert out.hand is False and out.bri == 20


def test_override_done_is_retained_and_pruned_by_age() -> None:
    tcl = {"src": "m", "source": "time1", "scene": 1, "kind": "time", "prio": 10.0,
           "level": {"bri": 20.0}, "ts": T0, "override": True}  # fmt: skip
    lg = lamp_of()
    lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[tcl]))
    lg2 = lamp_of()
    lg2.set_state(lg.get_state())
    assert lg2.override_done == lg.override_done and lg2.override_done
    lg2.step(LampEv(now=T0 + 4 * DAY, state=ct_state(20), claims=[]))
    assert not lg2.override_done  # (aged out)


# -- M5: an override start discards what the pause learned ----------------------------------------------
def test_override_start_reverts_what_the_hand_pause_learned() -> None:
    first = man("m", 1, 50.0, 20.0, T0)
    lg = lamp_of()
    lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[first]))
    learn = None
    for k in range(1, 8):
        out = lg.step(LampEv(now=T0 + 20 + 5 * k, state=ct_state(70), claims=[first]))
        learn = out.learn or learn
    assert learn is not None and learn.get("revert") is None and out.hand is True
    boss = man("m", 2, 50.0, 40.0, T0 + 100, override=True)
    out = lg.step(LampEv(now=T0 + 101, state=ct_state(70), claims=[first, boss]))
    assert out.hand is False and out.bri == 40
    assert out.learn is not None and out.learn["revert"] is True and out.learn["scene"] == 1
    out = lg.step(LampEv(now=T0 + 102, state=ct_state(40), claims=[first, boss]))
    assert out.learn is None  # (reverted once, not committed afterwards)


# -- minor: the reason ends with the rebase ---------------------------------------------------------------
def test_why_is_not_adjusted_by_hand_once_the_channel_is_back_on_the_curve() -> None:
    lanes = {
        LAMP: {
            "lanes": {
                "bri": [
                    {"t": M0 - 30, "bri": 30},
                    {"t": M0 + 60, "bri": 10},
                    {"t": M0 + 180, "bri": 10},
                ],
                "colour": [{"t": M0 - 30, "ct": 2700}, {"t": M0 + 180, "ct": 2700}],
            }
        }
    }
    r = rig_of([tscene(lanes, hand="rebase")])
    r.show(27, 2700)
    r.run()
    r.run(dt=20.0)
    r.show(50, 2700)
    for _ in range(4):
        r.run(dt=5.0)
    r.run(dt=1.0)
    m = r.mgrs["m"]
    assert m.step(sm.Ev(now=r.t + 1)).why == "time_hand"
    r.t = MID + (M0 + 90) * 60.0  # past the next point: the curve is valid again
    out = m.step(sm.Ev(now=r.t))
    assert out.why == "time" and out.status["rebase"]["1"][LAMP]["bri"] == 50.0


# -- N1 / D2: every 0 % time claim that ends leaves the lamp off ------------------------------------
def tcl(src: str, prio: float, bri: float, ts: float, **kw: Any) -> dict[str, Any]:
    return {"src": src, "source": "time1", "scene": 1, "kind": "time", "prio": prio,
            "level": {"bri": bri, "ct": 2700}, "ts": ts, **kw}  # fmt: skip


def test_a_zero_percent_claim_that_is_not_the_winner_leaves_the_lamp_off_when_it_ends() -> None:
    hi, off = tcl("h", 20.0, 30.0, T0), tcl("o", 10.0, 0.0, T0 - 50)
    lg = lamp_of()
    lg.step(LampEv(now=T0 - 1, state=ct_state(40), claims=[]))  # on by hand: the old base
    out = lg.step(LampEv(now=T0 + 1, state=ct_state(40), claims=[hi, off]))
    assert out.bri == 30  # (the 30 % claim wins, the 0 % claim is only under it)
    lg.step(LampEv(now=T0 + 20, state=ct_state(30), claims=[hi]))  # the 0 % claim ended
    out = lg.step(LampEv(now=T0 + 40, state=ct_state(30), claims=[]))
    assert out.data is not None and out.data["brightness_pct"] == 0  # (not the old 40 %)
    assert lg.base == {"bri": 0.0}


def test_claims_ending_during_a_hand_pause_keep_the_hand_level_and_end_the_pause() -> None:
    hi, off = tcl("h", 20.0, 30.0, T0), tcl("o", 10.0, 0.0, T0 - 50)
    lg = lamp_of()
    lg.step(LampEv(now=T0 - 1, state=ct_state(40), claims=[]))
    lg.step(LampEv(now=T0 + 1, state=ct_state(40), claims=[hi, off]))
    out = None
    for k in range(1, 8):  # a hand change to 55 %
        out = lg.step(LampEv(now=T0 + 10 + 5 * k, state=ct_state(55), claims=[hi, off]))
    assert out is not None and out.hand is True and out.bri == 55
    out = lg.step(LampEv(now=T0 + 100, state=ct_state(55), claims=[]))  # all claims ended
    assert out.hand is True  # (a short drop-out keeps the pause)
    out = lg.step(LampEv(now=T0 + 100 + lamp_core.CLAIMS_GONE_S + 1, state=ct_state(55), claims=[]))
    assert out.hand is False and out.ask is False
    assert lg.base is not None and lg.base["bri"] == 55  # stays as the user set it
    assert lg.cur_level is not None and lg.cur_level["bri"] == 55
    out = lg.step(LampEv(now=T0 + 400, state=ct_state(55), claims=[]))
    assert out.hand is False and out.ask is False


# -- N3 / N4: a rebase waits for the manager's answer only ---------------------------------------
def test_a_curve_step_is_no_answer_to_a_rebase() -> None:
    a, b = rebase_claims()
    lg = lamp_of()
    lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[a, b]))
    out, t = hand_on_rebase(lg, [a, b])
    step_a = {**a, "level": {"bri": 29.0, "ct": 2700}}  # the curve moved on, no rb
    out = lg.step(LampEv(now=t + 2, state=ct_state(70), claims=[step_a, b]))
    assert out.bri == 70 and out.why == "hand" and out.hand is False
    out = lg.step(LampEv(now=t + 5, state=ct_state(70), claims=[step_a, b]))
    assert out.bri == 70 and out.why == "hand"
    ans = {**a, "level": {"bri": 70.0, "ct": 2700}, "rb": t}
    out = lg.step(LampEv(now=t + 6, state=ct_state(70), claims=[ans, b]))
    assert out.why == "claim" and lg.rebase_wait is None
    # without an answer the pause starts after the wait, with the new content held back too
    lg2 = lamp_of()
    lg2.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[a, b]))
    out, t = hand_on_rebase(lg2, [a, b])
    lg2.step(LampEv(now=t + 2, state=ct_state(70), claims=[step_a, b]))
    out = lg2.step(
        LampEv(now=t + lamp_core.REBASE_WAIT_S + 1, state=ct_state(70), claims=[step_a, b])
    )
    assert out.hand is True and out.bri == 70


def test_a_higher_claim_that_starts_during_the_rebase_wait_wins() -> None:
    a, b = rebase_claims()
    lg = lamp_of()
    lg.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[a, b]))
    out, t = hand_on_rebase(lg, [a, b])
    kino = {"src": "k", "source": "manual", "scene": 5, "kind": "manual", "prio": 50.0,
            "level": {"bri": 12.0}, "ts": t + 1}  # fmt: skip
    out = lg.step(LampEv(now=t + 2, state=ct_state(70), claims=[a, b, kino]))
    assert out.bri == 12 and out.owner == "k:5"
    low = {**kino, "src": "l", "prio": 5.0, "ts": t + 3}
    lg2 = lamp_of()
    lg2.step(LampEv(now=T0 + 1, state=ct_state(0), claims=[a, b]))
    out, t = hand_on_rebase(lg2, [a, b])
    out = lg2.step(LampEv(now=t + 2, state=ct_state(70), claims=[a, b, low]))
    assert out.bri == 70 and out.why == "hand"  # (a lower claim does not show)


def test_the_manager_marks_a_rebased_claim_with_rb() -> None:
    r = rig_of([tscene(hand="rebase")])
    out = r.run()
    r.show(out.bri, 2700)
    r.run(dt=20.0)
    assert "rb" not in claim(r)
    r.show(60, 2700)
    for _ in range(4):
        r.run(dt=5.0)
    r.run(dt=1.0)
    assert claim(r).get("rb") is not None


# -- N5: a corrupt retained window is dropped ----------------------------------------------------
def test_a_corrupt_retained_window_does_not_fault_the_manager() -> None:
    m = mgr_of([sun_scene()])
    m.set_state(
        {"win": {"1": {"day": "garbage", "start": 100.0}, "2": {"day": "2026-12-04", "start": 1.0}}}
    )
    assert "1" not in m.win
    m.step(sm.Ev(now=MID + 3600.0, sunset=SUN_D))
